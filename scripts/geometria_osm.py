"""Trazado del Mapocho y del Maipo hasta el mar desde OpenStreetMap (Nominatim).

    uv run python scripts/geometria_osm.py            # baja y guarda data/osm/*.json
    uv run python scripts/geometria_osm.py --local    # solo rearma data/osm/trazado.json

Datos © colaboradores de OpenStreetMap, licencia ODbL (https://www.openstreetmap.org/copyright).
Se usa Nominatim (https://nominatim.openstreetmap.org) respetando su política de uso:
una consulta por segundo, identificación genérica y resultados guardados para no repetir.
Overpass, la otra vía habitual, estaba saturado (502/500) al escribir esto.

Escribe:
  data/osm/<relación>.json  respuesta original de Nominatim (con su hash en trazado.json)
  data/osm/trazado.json     polilínea desde la junta San Francisco–Molina hasta la
                            desembocadura del Maipo, con la distancia acumulada en km.
"""
import hashlib
import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

from pyproj import Geod

RAIZ = Path(__file__).resolve().parents[1]
DIR = RAIZ / "data/osm"
G = Geod(ellps="WGS84")
UA = "riosim (trazado de rios para simulacion, uso no comercial)"
RELACIONES = {"mapocho": 7548664, "maipo": 7548612}   # waterway=river en OSM


def baja(nombre, rel):
    q = urllib.parse.urlencode(dict(osm_ids=f"R{rel}", format="jsonv2", polygon_geojson=1))
    req = urllib.request.Request(f"https://nominatim.openstreetmap.org/lookup?{q}", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        datos = r.read()
    json.loads(datos)   # debe ser JSON válido
    (DIR / f"{nombre}.json").write_bytes(datos)
    time.sleep(1.5)


def largo(x):
    return G.line_length([p[0] for p in x], [p[1] for p in x])


def cadenas(path):
    """Une los trozos de la relación por extremos coincidentes; el más largo primero."""
    d = json.loads(path.read_text())[0]["geojson"]
    segs = [list(map(tuple, s)) for s in (d["coordinates"] if d["type"] == "MultiLineString" else [d["coordinates"]])]
    while True:
        for i in range(len(segs)):
            for j in range(len(segs)):
                if i == j:
                    continue
                a, b = segs[i], segs[j]
                if a[-1] == b[0]:
                    nuevo = a + b[1:]
                elif a[-1] == b[-1]:
                    nuevo = a + b[::-1][1:]
                elif a[0] == b[0]:
                    nuevo = a[::-1] + b[1:]
                else:
                    continue
                segs = [s for k, s in enumerate(segs) if k not in (i, j)] + [nuevo]
                break
            else:
                continue
            break
        else:
            return sorted(segs, key=lambda s: -largo(s))


def mas_cercano(linea, lon, lat):
    return min(range(len(linea)), key=lambda k: G.inv(lon, lat, *linea[k])[2])


def main():
    DIR.mkdir(parents=True, exist_ok=True)
    if "--local" not in sys.argv:
        for n, r in RELACIONES.items():
            baja(n, r)
    mapocho = cadenas(DIR / "mapocho.json")[0]          # junta SF–Molina -> confluencia con el Maipo
    if mapocho[0][0] < mapocho[-1][0]:                   # asegurar sentido aguas abajo (de este a oeste)
        mapocho = mapocho[::-1]
    fin = mapocho[-1]
    # el Maipo bajo es el trozo que contiene la confluencia y llega al mar (lon más al oeste)
    maipo = next(s for s in cadenas(DIR / "maipo.json") if min(G.inv(fin[0], fin[1], *p)[2] for p in s) < 50)
    if maipo[0][0] < maipo[-1][0]:
        maipo = maipo[::-1]
    i = mas_cercano(maipo, *fin)
    linea = mapocho + maipo[i + 1:]
    km = [0.0]
    for a, b in zip(linea, linea[1:]):
        km.append(km[-1] + G.inv(a[0], a[1], b[0], b[1])[2] / 1000)
    out = dict(
        fuente="OpenStreetMap vía Nominatim, relaciones " + ", ".join(f"{n} R{r}" for n, r in RELACIONES.items()),
        licencia="© colaboradores de OpenStreetMap, ODbL",
        sha256={n: hashlib.sha256((DIR / f"{n}.json").read_bytes()).hexdigest() for n in RELACIONES},
        km_mapocho=round(km[len(mapocho) - 1], 2), km_total=round(km[-1], 2),
        coords=[[round(x, 6), round(y, 6)] for x, y in linea], km=[round(k, 4) for k in km])
    (DIR / "trazado.json").write_text(json.dumps(out, ensure_ascii=False) + "\n")
    print(f"trazado: {len(linea)} vértices, Mapocho {out['km_mapocho']} km + Maipo {out['km_total'] - out['km_mapocho']:.1f} km = {out['km_total']} km")


if __name__ == "__main__":
    main()
