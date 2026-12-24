"""Mediciones que el panel muestra aparte del ajuste, y el historial de versiones del modelo.

- muestras_dga, dga_parametros: informes del Laboratorio Ambiental de la DGA (data/dga_laboratorio).
- muestras_enrique, san_enrique: muestras de la empresa aguas arriba de la planta San Enrique,
  tomadas de la misma tabla de la SMA que usa el modelo (data/sma/mediciones.csv).
- cambios_modelo: extremos de cada serie horaria en la versión anterior y en la vigente. La versión
  anterior es la última foto de data/versiones; la vigente se calcula con los datos de esta página.

Los valores de las muestras se conservan como texto con coma decimal y el indicador «<», como en
los informes.
"""
from __future__ import annotations

import csv
import datetime as dt
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
VERSIONES = RAIZ / "data/versiones"
PARAM = {"mn": ("Manganeso total", "mg/L"), "cu": ("Cobre total", "mg/L"), "so4": ("Sulfato", "mg/L"), "ph": ("pH", "pH")}
LUGAR = {"SF-VTO": "Túnel Ortiga", "SF-PMS": "Paso Marchant", "SF-AYL": "Antes de Yerba Loca", "RM-LA": "Junta Molina",
         "DGA-LA": "Los Almendros", "C-ARR": "Junta Arrayán", "PFA": "Parque de la Familia", "MAI": "Confluencia con Maipo",
         "MAR": "Desembocadura en Llolleo"}


def _texto(v: float) -> str:
    s = f"{v:.10f}".rstrip("0")
    s = s + "0" if s.endswith(".") else s
    return s.replace(".", ",")


def _sig(v: float, n: int = 3) -> float:
    return float(f"{v:.{n}g}")


# Punto del cauce principal de cada estación DGA (las demás son afluentes o canales y no tienen punto del modelo).
PUNTO_DGA = (("SAN FRANCISCO ANTES", "SF-AYL"), ("FRA NSCA", "SF-AYL"), ("LOS ALMENDROS", "DGA-LA"), ("HUALTATAS", "HUA"))


def _punto_dga(lugar: str) -> str | None:
    u = lugar.upper().replace("Á", "A").replace("Í", "I")
    return next((pt for clave, pt in PUNTO_DGA if clave in u), None)


def dga_laboratorio() -> tuple[list[dict], list[dict]]:
    d = RAIZ / "data/dga_laboratorio"
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
    url = {k: v["url"] for k, v in meta["informes"].items()}
    m = [dict(ambito=r["ambito"], informe=r["informe"], emision=r["emision"], t=f"{r['fecha']}T{r['hora']}", lugar=r["lugar"],
              punto=_punto_dga(r["lugar"]) if r["ambito"] == "rio" else None,
              **{k: r[k] for k in ("mn", "mn_dis", "cu", "cu_dis", "so4", "ph")}, url=url[r["informe"]])
         for r in csv.DictReader(open(d / "muestras.csv", encoding="utf-8"))]
    p = [dict(r, url=url[r["informe"]]) for r in csv.DictReader(open(d / "parametros.csv", encoding="utf-8"))]
    return m, p


def san_enrique() -> tuple[list[dict], list[dict]]:
    docs = {str(x["n"]): x["url"] for x in json.loads((RAIZ / "data/sma/documentos.json").read_text(encoding="utf-8"))["documentos"]}
    filas = [r for r in csv.DictReader(open(RAIZ / "data/sma/mediciones.csv", encoding="utf-8")) if r["punto"] == "Aguas arriba planta San Enrique"]
    val = lambda r: ("< " if r["indicador"] == "<" else "") + _texto(float(r["valor"]))
    todas = [dict(fecha=r["fecha"], hora=r["hora"], lugar=r["punto"], grupo=r["grupo"], parametro=r["nombre"], resultado=val(r),
                  unidad=r["unidad"], informe=r["informe"], documento=r["documento"], url=docs[r["documento"]]) for r in filas]
    resumen = []
    for (f, h, doc) in sorted({(r["fecha"], r["hora"], r["documento"]) for r in filas}):
        de = {r["parametro"]: val(r) for r in filas if (r["fecha"], r["hora"]) == (f, h)}
        resumen.append(dict(ambito="enrique", lugar="Aguas arriba planta San Enrique", t=f"{f}T{h}", informe="SNIFA " + doc, url=docs[doc],
                            **{k: de[k] for k in ("cu", "mn", "mn_dis", "ph") if k in de}))
    return resumen, todas


def extremos(evento: dict) -> dict:
    """Extremo (mínimo para el pH) de la mediana horaria, primera hora en que se alcanza y último valor."""
    b, t0 = evento["calibracion"]["bandas"], dt.datetime.fromisoformat(evento["t0"])
    out = {}
    for pt in LUGAR:
        for par in PARAM:
            s = b[pt][par]["mejor"]
            v = (min if par == "ph" else max)(s)
            out[f"{pt}|{par}"] = dict(valor=_sig(v), hora=(t0 + dt.timedelta(hours=s.index(v))).strftime("%Y-%m-%d %H:%M"), fin=_sig(s[-1]))
    return out


def guardar_version(commit: str, fecha: str, nota: str) -> None:
    """Foto de los extremos de una versión publicada, leída de su web/datos.json en git."""
    import subprocess
    datos = json.loads(subprocess.run(["git", "show", f"{commit}:web/datos.json"], cwd=RAIZ, capture_output=True, check=True).stdout)
    VERSIONES.mkdir(exist_ok=True)
    (VERSIONES / f"{commit}.json").write_text(json.dumps(dict(commit=commit, fecha=fecha, nota=nota, modelo=datos["procedencia"]["commit"],
                                                               extremos=extremos(datos["evento"])), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def cambios_modelo(evento: dict) -> tuple[list[dict], dict]:
    fotos = sorted((json.loads(p.read_text(encoding="utf-8")) for p in VERSIONES.glob("*.json")), key=lambda x: x["fecha"])
    ant = fotos[-1]
    hoy = extremos(evento)
    filas = []
    for k, a in ant["extremos"].items():
        pt, par = k.split("|"); v = hoy[k]
        filas.append(dict(lugar=LUGAR[pt], punto=pt, parametro=PARAM[par][0], unidad=PARAM[par][1], extremo="Mínimo" if par == "ph" else "Máximo",
                          anterior=a["valor"], hora_anterior=a["hora"], vigente=v["valor"], hora_vigente=v["hora"], fin_anterior=a["fin"], fin_vigente=v["fin"]))
    return filas, dict(anterior=ant["commit"], fecha_anterior=ant["fecha"], nota_anterior=ant["nota"])


def ph_revision(db: dict) -> list[dict]:
    """Muestras en que dos documentos de la SMA informan valores distintos (riosim.evento las deja fuera
    de las series en vez de promediarlas). Se listan todos los valores, con su documento."""
    import sys
    sys.path.insert(0, str(RAIZ))
    from riosim.evento import Evento
    ev = Evento(RAIZ)
    lugar = {r["punto"]: r["lugar"] for r in db["mediciones"]}
    claves = {(m["punto"], m["fecha"], m["hora"], m["parametro"], m["grupo"]) for m in ev.qc if m["motivo"].startswith("documentos discrepan")}
    out = []
    for r in csv.DictReader(open(RAIZ / "data/sma/mediciones.csv", encoding="utf-8")):
        k = (r["punto"], r["fecha"], r["hora"], r["parametro"], r["grupo"])
        if k in claves and r["punto"] in lugar and r["parametro"] in ("mn", "cu", "so4", "ph"):
            out.append(dict(punto=r["punto"], lugar=lugar[r["punto"]], t=f"{r['fecha']}T{r['hora']}", param=r["parametro"], valor=float(r["valor"]),
                            documento=r["documento"], informe=r["informe"], archivo=r["archivo"], estado="en_revision"))
    return out


def cargar(db: dict, evento: dict) -> None:
    db["muestras_dga"], db["dga_parametros"] = dga_laboratorio()
    db["muestras_enrique"], db["san_enrique"] = san_enrique()
    db["cambios_modelo"], db["cambios_meta"] = cambios_modelo(evento)
    db["ph_revision"] = ph_revision(db)


if __name__ == "__main__":
    import sys
    # python panel/analisis/mediciones_nuevas.py <commit> <fecha ISO> "<nota>"
    guardar_version(*sys.argv[1:4])
