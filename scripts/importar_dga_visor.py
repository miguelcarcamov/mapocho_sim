"""Mn y Cu del Visor ciudadano de calidad de aguas de la DGA, para la tabla de mediciones de otras instituciones.

El visor (https://snia.mop.gob.cl/calidad-de-las-aguas/) reúne los reportes entregados a la DGA. Publica un índice,
`data/meta.json`, y una serie por estación, `data/h/<id>.json`. Este script baja el índice y las series que usa, las
guarda tal cual en data/dga_visor/crudo/ con su SHA-256, y desde esas copias escribe:

- data/dga_visor/mn_cu_visor.csv: el Mn y el Cu, total y disuelto, de todas las estaciones de la SISS y de Aguas
  Andinas, más las cuatro muestras de la DGA del 2-12 que no están entre los informes de laboratorio importados;
- las filas del visor en data/mediciones_terceros.csv. Primero se borran las anteriores y luego se agregan las nuevas.

Ninguna entra al modelo. Los datos son públicos y el sitio no declara licencia.

Cómo lee el visor:
- el instante viene en días desde 1970-01-01 con cuatro decimales, que equivalen a unos 9 s. Se toma como hora de Chile
  y se redondea al minuto. La muestra de Lo Barnechea del 26-11 a las 15:21, conocida por otra fuente, cae a esa hora;
- el tercer valor de cada registro vale 1 cuando el resultado es «menor que». Esa cifra va a limite_deteccion;
- la estación 1 repite algunas lecturas con un minuto de diferencia y el mismo valor. Se conserva la primera.

    python scripts/importar_dga_visor.py            # baja el visor y regenera
    python scripts/importar_dga_visor.py --sin-red  # regenera desde data/dga_visor/crudo/
"""
import argparse
import csv
import datetime as dt
import hashlib
import json
import sys
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
DIR = RAIZ / "data" / "dga_visor"
CRUDO = DIR / "crudo"
URL = "https://snia.mop.gob.cl/calidad-de-las-aguas/"
UA = "riosim (investigacion)"
TERCEROS = RAIZ / "data" / "mediciones_terceros.csv"
QUIEN = "DGA, Visor ciudadano de calidad de aguas"
QUIEN_DGA = QUIEN + " (muestras DGA)"
PARAMETROS = {"Manganeso Total": ("mn", "total"), "Manganeso Disuelto": ("mn", "disuelto"),
              "Cobre Total": ("cu", "total"), "Cobre Disuelto": ("cu", "disuelto")}
INSTITUCIONES = ("SISS", "Aguas Andinas")
# Estaciones y nombres en el estilo de la tabla. El visor no da coordenadas para ninguna de estas estaciones.
LUGARES = {
    "1": ("Agua cruda, llegada a planta", "El visor no dice a qué planta llega esta agua. "),
    "2": ("Agua cruda, llegada a planta", "El visor no dice a qué planta llega esta agua. "),
    "135": ("Estero Yerba Loca", ""), "136": ("Estero Yerba Loca", ""),
    "138": ("Estero Yerba Loca antes de la junta con el San Francisco", ""),
    "188": ("Río Mapocho en Hidroeléctrica", ""), "189": ("Río Mapocho en Hidroeléctrica", ""),
    "192": ("Río Mapocho en San Enrique", ""),
    "193": ("Río Molina", ""), "194": ("Río Molina", ""),
    "196": ("Río Molina antes del río San Francisco", ""),
    "201": ("Río San Francisco antes del estero Yerba Loca", ""), "202": ("Río San Francisco antes del estero Yerba Loca", ""),
    "205": ("Río San Francisco antes del río Molina", ""), "206": ("Río San Francisco antes del río Molina", ""),
    "212": ("Río San Francisco en entrada minera", ""),
}
# Muestras de la DGA del 2-12 que no figuran en data/dga_laboratorio/muestras.csv.
MUESTRAS_DGA = {"108": ("Canal El Bollo", "", "canal"),
                "137": ("Estero Yerba Loca antes de la junta con el San Francisco", "Lo Barnechea", "rio"),
                "190": ("Río Mapocho en Los Almendros", "Lo Barnechea", "rio"),
                "195": ("Río Molina antes del río San Francisco", "Lo Barnechea", "rio")}
FECHA_DGA = "2026-12-02"


def bajar(ruta):
    req = urllib.request.Request(URL + ruta, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def guardar(ruta, datos):
    p = CRUDO / ruta
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_bytes(datos)


def instante(x):
    d = dt.datetime(1970, 1, 1) + dt.timedelta(days=x)
    return (d + dt.timedelta(seconds=30)).replace(second=0, microsecond=0)


def filas_estacion(serie, nombres, solo=None):
    """(instante, parámetro, fracción, valor, censurado), sin las lecturas repetidas al minuto siguiente."""
    out = []
    for p in serie["p"]:
        clave = PARAMETROS.get(nombres[p["k"]])
        if not clave:
            continue
        previas = []
        for x, v, f in sorted(p["r"]):
            t = instante(x)
            if solo and t.strftime("%Y-%m-%d") != solo:
                continue
            if any(abs((t - t0).total_seconds()) <= 120 and v == v0 and f == f0 for t0, v0, f0 in previas):
                continue
            previas.append((t, v, f))
            out.append((t, *clave, float(v), int(f) == 1))
    return out


def main(argv=None):
    a = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    a.add_argument("--sin-red", action="store_true", help="usar las copias de data/dga_visor/crudo/")
    o = a.parse_args(argv)

    if o.sin_red:
        meta_b = (CRUDO / "meta.json").read_bytes()
    else:
        meta_b = bajar("data/meta.json")
        guardar("meta.json", meta_b)
    meta = json.loads(meta_b)
    nombres = {p["i"]: p["name"] for p in meta["params"]}
    faltan = set(PARAMETROS) - set(nombres.values())
    if faltan:
        sys.exit(f"El visor ya no publica {sorted(faltan)}: revisar PARAMETROS.")
    est = {s["id"]: s for s in meta["stations"]}
    ids = sorted((s["id"] for s in meta["stations"] if s["o"] in INSTITUCIONES), key=int)
    nuevas = sorted(set(ids) - set(LUGARES), key=int)
    if nuevas:
        sys.exit(f"Estaciones de la SISS o Aguas Andinas sin nombre en LUGARES: {nuevas}")
    series, huellas = {}, {"meta.json": hashlib.sha256(meta_b).hexdigest()}
    for i in ids + sorted(MUESTRAS_DGA, key=int):
        ruta = f"h/{i}.json"
        if o.sin_red:
            b = (CRUDO / ruta).read_bytes()
        else:
            b = bajar("data/" + ruta)
            guardar(ruta, b)
        huellas[ruta] = hashlib.sha256(b).hexdigest()
        series[i] = json.loads(b)

    filas = []
    for i in ids:
        lugar, extra = LUGARES[i]
        for t, par, fr, v, cens in filas_estacion(series[i], nombres):
            filas.append(dict(estacion_visor=i, lugar=lugar, institucion=est[i]["o"], fecha=t.strftime("%Y-%m-%d"),
                              hora=t.strftime("%H:%M"), parametro=par, fraccion=fr, valor="" if cens else f"{v:g}",
                              limite_deteccion=f"{v:g}" if cens else "", unidad="mg/L", _extra=extra, _quien=QUIEN,
                              _comuna="Lo Barnechea", _matriz="rio"))
    for i, (lugar, comuna, matriz) in sorted(MUESTRAS_DGA.items(), key=lambda kv: int(kv[0])):
        if est[i]["o"] != "DGA":
            sys.exit(f"La estación {i} ya no es de la DGA en el visor.")
        for t, par, fr, v, cens in filas_estacion(series[i], nombres, solo=FECHA_DGA):
            filas.append(dict(estacion_visor=i, lugar=lugar, institucion="DGA", fecha=t.strftime("%Y-%m-%d"),
                              hora=t.strftime("%H:%M"), parametro=par, fraccion=fr, valor="" if cens else f"{v:g}",
                              limite_deteccion=f"{v:g}" if cens else "", unidad="mg/L", _extra="", _quien=QUIEN_DGA,
                              _comuna=comuna, _matriz=matriz))
    filas.sort(key=lambda r: (r["_quien"], int(r["estacion_visor"]), r["fecha"], r["hora"], r["parametro"], r["fraccion"]))

    cols = ["estacion_visor", "lugar", "institucion", "fecha", "hora", "parametro", "fraccion", "valor", "limite_deteccion", "unidad"]
    with open(DIR / "mn_cu_visor.csv", "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, cols, extrasaction="ignore", lineterminator="\n")
        w.writeheader()
        w.writerows(filas)

    # Una fila por línea. Las demás filas se dejan tal cual; las nuevas van con el mismo estilo de comillas.
    lineas = TERCEROS.read_text(encoding="utf-8").splitlines()
    cab = next(csv.reader([lineas[0]]))
    iq = cab.index("quien_informa")
    quedan = [lineas[0]] + [l for l in lineas[1:] if not next(csv.reader([l]))[iq].startswith(QUIEN)]
    sin_comillas = {"lat", "lon", "valor", "limite_deteccion"}
    linea = lambda d: ",".join(d[c] if c in sin_comillas else '"' + d[c].replace('"', '""') + '"' for c in cab)
    for r in filas:
        nota = (f"Estación {r['estacion_visor']} del visor, que reúne los reportes entregados a la DGA. {r['_extra']}"
                if r["_quien"] == QUIEN else
                f"Estación {r['estacion_visor']} del visor. Muestra de la DGA del 2-12 que no figura entre los informes de laboratorio ya importados. ")
        if r["limite_deteccion"]:
            nota += "Resultado censurado: menor que el límite indicado en limite_deteccion. "
        quedan.append(linea(dict(fecha=r["fecha"], hora=r["hora"], lugar=r["lugar"], comuna=r["_comuna"], lat="", lon="",
                           matriz=r["_matriz"], parametro=r["parametro"], fraccion=r["fraccion"], valor=r["valor"],
                           unidad="mg/L", metodo="", limite_deteccion=r["limite_deteccion"], institucion=r["institucion"],
                           quien_informa=r["_quien"], url=URL, confiabilidad="alta", nota=nota + "No entra al modelo.")))
    TERCEROS.write_text("\n".join(quedan) + "\n", encoding="utf-8")

    m = json.loads((DIR / "meta.json").read_text(encoding="utf-8")) if (DIR / "meta.json").exists() else {}
    vis = [r for r in filas if r["_quien"] == QUIEN]
    m.update({
        "fuente": "DGA, Visor ciudadano de calidad de aguas",
        "url": URL,
        "licencia": "Datos públicos de la DGA; el sitio no declara licencia.",
        "archivo_de_origen": meta.get("source"),
        "consultado": m.get("consultado") if o.sin_red else dt.datetime.now().strftime("%Y-%m-%dT%H:%M"),
        "lectura": "scripts/importar_dga_visor.py baja data/meta.json y data/h/<estación>.json del visor y los guarda sin cambios en data/dga_visor/crudo/.",
        "instituciones": list(INSTITUCIONES),
        "estaciones": ids,
        "muestras_dga": {"fecha": FECHA_DGA, "estaciones": sorted(MUESTRAS_DGA, key=int)},
        "filas": len(vis),
        "filas_muestras_dga": len(filas) - len(vis),
        "por_institucion": {k: sum(r["institucion"] == k for r in vis) for k in INSTITUCIONES},
        "desde": min(r["fecha"] for r in vis), "hasta": max(r["fecha"] for r in vis),
        "censuradas": sum(bool(r["limite_deteccion"]) for r in filas),
        "sha256": huellas,
        "uso": "No entran a la calibración. Se muestran entre las mediciones de otras instituciones.",
    })
    for k in ("omitidas", "revision_completa", "no_importado", "horas", "estaciones_del_visor", "filas_del_visor", "ultima_medicion_del_visor"):
        m.pop(k, None)
    m["ultima_medicion"] = m["hasta"]
    (DIR / "meta.json").write_text(json.dumps(m, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(vis)} filas del visor ({m['por_institucion']}), {len(filas) - len(vis)} de muestras DGA, "
          f"{m['censuradas']} censuradas; {m['desde']} a {m['hasta']}")


if __name__ == "__main__":
    main()
