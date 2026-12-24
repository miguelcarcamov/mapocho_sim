"""Arma data/dga_laboratorio desde el catálogo del Laboratorio Ambiental de la DGA.

    python scripts/importar_dga_laboratorio.py            # baja el catálogo y los PDF que falten
    python scripts/importar_dga_laboratorio.py --local    # usa data/dga_laboratorio/catalogo.json ya guardado

El botón «Descargar todos los resultados (CSV)» de https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/ arma
el CSV en el navegador desde api/datos/informes.json (formato LADGA-5.10-01-01). Este script lee ese mismo JSON, lo
guarda como catalogo.json y escribe:

- parametros.csv: una fila por muestra y parámetro, con el resultado como texto, tal como figura en el informe;
- muestras.csv: una fila por muestra con Mn, Mn disuelto, Cu, Cu disuelto, sulfato y pH;
- informes/<n>.pdf y meta.json, con la URL, el sha256 y la fecha de emisión de cada informe.

Ámbito de cada muestra: «canal» para las bocatomas y canales de riego, «rio» para el cauce desde el inicio del
evento (25-11-2026) y «base» para el monitoreo de rutina anterior, que sirve como nivel de fondo.

Informes que repiten muestras: el 412/26 (red de monitoreo NSCA) trae las mismas tres muestras del 10-12 que el
412-A/26 (incidencia ambiental). Solo se toman de él la muestra del estero Manzanito y los parámetros que el 412-A no
tiene. Sus columnas «Ni» y «Ni Disuelto» repiten cifra a cifra el Mn y el Mn disuelto del 412-A, así que se omiten
(ver ROTULO_DUDOSO).
"""
from __future__ import annotations

import csv
import hashlib
import json
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
D = RAIZ / "data/dga_laboratorio"
SITIO = "https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/"
CATALOGO = SITIO + "api/datos/informes.json"
AGENTE = "riosim (investigacion)"
INICIO_EVENTO = "2026-11-25"
# Muestras de canales y bocatomas (sin caudal): se listan aparte en el panel.
CANALES = {"407/26": None, "408/26": None, "424/26": ("COLINA EN COMPUERTA VARGAS",)}
# Informe repetido: (informe, el que ya trae esas muestras). Del repetido se toman solo las muestras y los
# parámetros nuevos.
REPETIDOS = {"412/26": "412-A/26"}
# Parámetros que no se importan porque el rótulo no corresponde a la cifra.
ROTULO_DUDOSO = {"412/26": {"Ni": "repite el Mn del 412-A/26 en las tres muestras comunes (5,550; 0,541; 0,113)",
                            "Ni-d": "repite el Mn disuelto del 412-A/26 (5,430; 0,493; 0,011)"}}
NOTA = ("Los valores se conservan como texto, tal como figuran en el informe, con coma decimal y el indicador «<» del "
        "límite de detección. Las muestras de canales no tienen caudal: no indican cuánto metal entró a cada canal. Las "
        "muestras «base» son del monitoreo de rutina anterior al evento y dan el nivel de fondo. Estas muestras no se usan "
        "en la calibración.")
COLUMNAS = {"mn": "Mn", "mn_dis": "Mn-d", "cu": "Cu", "cu_dis": "Cu-d", "so4": "SO4-2", "ph": "ph"}


def bajar(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": AGENTE})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def iso(f: str) -> str:
    d, m, a = f.split("-")
    return f"{a}-{m}-{d}"


def hora(h: str) -> str:
    return h if len(h) == 5 else "0" + h


def clave(s: str) -> str:
    """Nombre de estación sin tildes ni mayúsculas, para reconocer la misma muestra en dos informes."""
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    for pre in ("fra nsca obs- ", "eyl nsca obs- ", "mol nsca obs- "):
        s = s.removeprefix(pre)
    return " ".join(s.split()[:3])


def ambito(informe: str, est: dict) -> str:
    if informe in CANALES and (CANALES[informe] is None or any(c in est["corto"].upper() for c in CANALES[informe])):
        return "canal"
    return "rio" if iso(est["fecha"]) >= INICIO_EVENTO else "base"


def main(local: bool) -> None:
    ruta = D / "catalogo.json"
    if not local:
        ruta.write_bytes(bajar(CATALOGO))
    texto = ruta.read_bytes()
    cat = json.loads(texto)
    previo = json.loads((D / "meta.json").read_text(encoding="utf-8"))
    informes = sorted(cat["informes"], key=lambda i: i["numero"])
    por_numero = {i["numero"]: i for i in informes}

    parametros, muestras, meta_inf = [], [], {}
    for inf in informes:
        n = inf["numero"]
        base = por_numero.get(REPETIDOS.get(n, ""))
        ya = {(clave(e["corto"]), e["fecha"], hora(e["hora"])) for e in base["estaciones"]} if base else set()
        pars_ya = {p["clave"] for p in base["parametros"]} if base else set()
        omitir = ROTULO_DUDOSO.get(n, {})
        filas_inf = 0
        for k, e in enumerate(inf["estaciones"]):
            repetida = (clave(e["corto"]), e["fecha"], hora(e["hora"])) in ya
            comun = dict(informe=n, emision=iso(inf["fechaEmision"]), fecha=iso(e["fecha"]), hora=hora(e["hora"]))
            vals = {}
            for p in inf["parametros"]:
                if p["clave"] in omitir or (repetida and p["clave"] in pars_ya):
                    continue
                v = p["valores"][k]
                vals[p["clave"]] = v
                parametros.append(dict(comun, lugar=e["nombre"], grupo=p["grupo"], parametro=p["nombre"], resultado=v, unidad=p["unidad"]))
                filas_inf += 1
            if not repetida:
                muestras.append(dict(comun, ambito=ambito(n, e), lugar=e["nombre"], **{c: vals.get(k2, "") for c, k2 in COLUMNAS.items()}))

        archivo = D / "informes" / f"{n.replace('/', '-')}.pdf"
        url = urllib.parse.urljoin(SITIO, urllib.parse.quote(inf["archivo"]))
        if not archivo.exists():
            archivo.write_bytes(bajar(url))
            time.sleep(1)
        assert archivo.read_bytes()[:5] == b"%PDF-", archivo
        meta_inf[n] = dict(url=url, archivo=str(archivo.relative_to(D)), sha256=hashlib.sha256(archivo.read_bytes()).hexdigest(),
                           emision=iso(inf["fechaEmision"]), tipo=inf["tipoMuestra"], muestras=len(inf["estaciones"]),
                           validacion=inf.get("validacion", ""),
                           **({"repite": f"muestras del 10-12 ya incluidas en {REPETIDOS[n]}; se toman solo las nuevas"} if n in REPETIDOS else {}),
                           **({"omitidos": omitir} if omitir else {}))
        viejo = previo["informes"].get(n)
        if viejo and viejo["sha256"] != meta_inf[n]["sha256"]:
            sys.exit(f"{n}: el PDF cambió respecto del guardado ({viejo['sha256'][:12]} → {meta_inf[n]['sha256'][:12]})")

    cab_p = ["informe", "emision", "fecha", "hora", "lugar", "grupo", "parametro", "resultado", "unidad"]
    cab_m = ["informe", "emision", "fecha", "hora", "ambito", "lugar", *COLUMNAS]
    for nombre, cab, filas in (("parametros.csv", cab_p, parametros), ("muestras.csv", cab_m, muestras)):
        with open(D / nombre, "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=cab, lineterminator="\r\n")
            w.writeheader()
            w.writerows(filas)

    meta = dict(previo)
    meta.update(
        consultado=time.strftime("%Y-%m-%d"),
        catalogo=dict(url=CATALOGO, formato=cat["formato"], generado=cat["generado"], archivo="catalogo.json",
                      sha256=hashlib.sha256(texto).hexdigest(), informes=len(informes)),
        recopilacion=f"Los {len(informes)} informes del catálogo DGA ({cat['generado'][:10]}), con sus PDF.",
        nota=NOTA,
        informes=meta_inf, filas=dict(muestras=len(muestras), parametros=len(parametros)))
    (D / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(informes)} informes, {len(muestras)} muestras, {len(parametros)} resultados")


if __name__ == "__main__":
    main("--local" in sys.argv)
