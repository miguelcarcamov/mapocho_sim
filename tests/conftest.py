import csv, json
from pathlib import Path

import pytest
from pyproj import Transformer

FIX = Path(__file__).parent / "fixtures"
FONDO = dict(alk=1.5, dic=1.6, mn=0.0, cu=0.0, so4=0.0)
# Caudales de cabecera y afluentes de la red esquemática del Maipo (ilustrativos).
# C-LAM y PU-2 reciben aportes laterales: así el caudal aguas abajo cuadra
# (antes el modelo creaba masa ahí).
APORTES = {"MA-1": 40, "AN-1": 6, "MP-1": 8, "LA-1": 2, "C-LAM": 4, "PU-1": 2, "PU-2": 1}


def modelo_maipo(nodo_derrame, horas=40):
    cfg = json.loads((FIX / "red_maipo.json").read_text())
    tr = Transformer.from_crs("EPSG:32719", "EPSG:4326", always_xy=True)
    nodos = {}
    for r in csv.DictReader(open(FIX / "estaciones_nsca_maipo.csv")):
        lon, lat = tr.transform(float(r["utm_este"]), float(r["utm_norte"]))
        nodos[r["codigo"]] = dict(lon=lon, lat=lat)
    for k, v in cfg["nodos"].items():
        if "lon" in v:
            nodos[k] = dict(lon=v["lon"], lat=v["lat"])
    tramos = [dict(id=t["id"], de=t["de"], a=t["a"], pendiente=t["pendiente"],
                   coords=[[nodos[t["de"]]["lon"], nodos[t["de"]]["lat"]]] + t.get("vertices", [])
                   + [[nodos[t["a"]]["lon"], nodos[t["a"]]["lat"]]]) for t in cfg["tramos"]]
    # 10 t de H2SO4 (2,04e5 eq) en 10 min, como un caudal pequeño muy ácido
    Qd, dur = 0.01, 10 / 60
    alk = -2.04e5 / (Qd * dur * 3600)          # eq/m3 == meq/L
    return dict(nodos=nodos, tramos=tramos, sinuosidad=1.25, dx=250.0, horas=horas, salida_min=10,
                aportes={k: dict(Q=q, comp=FONDO) for k, q in APORTES.items()},
                descarga=dict(nodo=nodo_derrame, Q=Qd, inicio_h=0.0, duracion_h=dur,
                              comp=dict(alk=alk, dic=0.0, mn=500.0, cu=0.0, so4=0.0)))


@pytest.fixture
def maipo():
    return modelo_maipo
