"""pH simulado contra todo el pH medido (#31): SMA de terreno, DGA en línea en Los Almendros, laboratorio DGA
y lecturas ciudadanas de Talagante.

Simula el mejor miembro de data/calibracion.json en toda la red y compara, por fase:
- fondo: antes de que la descarga llegue al punto (t < 0) y lo medido con el Mn cerca del fondo;
- neutralizada: la descarga de agua neutralizada (hasta el inicio del PLS);
- ácida: desde el inicio del PLS (18-12 22:00) hasta el 22-12.

    python scripts/contraste/ph_modelo.py                 # química vigente
    python scripts/contraste/ph_modelo.py --pco2-general  # un solo pCO2 para todas las fuentes (antes de #31)
    python scripts/contraste/ph_modelo.py --sin-mineral   # solo carbonatos y H⁺ libre (antes de #31)

En RM-LA, con mezcla incompleta, se compara lo que leería la muestra: la alcalinidad, el DIC y los metales
del observable (Evento.observable), y con eso el pH. El fondo se compara en la ventana del fondo de cada
fuente (21 al 24-11), no en todo el año.
"""
import csv
import json
import math
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C                              # noqa: E402
from riosim import observaciones as O             # noqa: E402
from riosim.evento import Evento, horas           # noqa: E402
from riosim.red import ESPECIES                   # noqa: E402

TALAGANTE = "Talagante"
FONDO_DESDE = "2026-11-21"   # la ventana del fondo de las fuentes SMA


def evento(pco2_general=False, sin_mineral=False):
    ev = Evento(RAIZ)
    if sin_mineral:
        ev.cfg["acidez_mineral"]["activa"] = False
    if pco2_general:
        ev.pco2_fuente = lambda aporte: (float(ev.cfg["log10_pco2_atm"]), 0, "general")
    return ev


def punto_en_trazado(ev, lon, lat, nombre):
    """Un punto del modelo en el vértice del trazado más cercano a (lon, lat), en el tramo que lo contiene."""
    xy = np.asarray(ev.trazado["coords"])
    i = int(np.argmin((xy[:, 0] - lon) ** 2 + ((xy[:, 1] - lat) * 1.2) ** 2))
    km = float(ev.trazado["km"][i])
    con_km = [q for q in ev.cfg["puntos_sin_datos"] if "km_trazado" in q]
    tramo = min(con_km, key=lambda q: abs(q["km_trazado"] - km))["tramo"]
    return dict(punto_sma=nombre, id=nombre, tramo=tramo, km_trazado=km, corto=nombre, puntaje=False)


def mediciones(ev):
    """[(punto del modelo, t_h, pH, fuente)]."""
    out = []
    for pc in ev.cfg["puntos_control"]:
        if pc["punto_sma"] == "DGA-LA":
            continue
        for m in ev.serie(pc["punto_sma"], "ph", "terreno", desde=FONDO_DESDE):
            if m["hora"]:
                out.append((pc["punto_sma"], horas(ev.t0, m["fecha"], m["hora"]), m["valor"], "SMA terreno"))
    for r in ev.dga_linea:
        if r.get("ph") is not None:
            out.append(("DGA-LA", horas(ev.t0, *r["fecha_hora"].split("T")), r["ph"], "DGA en línea"))
    with open(RAIZ / "data/dga_laboratorio/muestras.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            pid = next((v for k, v in O.SITIOS_DGA.items() if k in r["lugar"].lower()), None)
            if r["ambito"] == "rio" and pid and r["ph"].strip() and r["hora"]:
                out.append((pid, horas(ev.t0, r["fecha"], r["hora"]), float(r["ph"].replace(",", ".")), "DGA laboratorio"))
    obs = json.loads((RAIZ / "panel/analisis/data/observaciones24.json").read_text())
    for x in obs:
        if x.get("lugar") == TALAGANTE and "pH" in x and x.get("hora"):
            out.append((TALAGANTE, horas(ev.t0, x["fecha"], x["hora"]), float(x["pH"]), "ciudadana"))
    return out


def fase(ev, t):
    corte = horas(ev.t0, *ev.cfg["intervalos_pls"][0]["desde"].split("T"))
    return "fondo" if t < 0 else ("neutralizada" if t < corte else "ácida")


def comparar(ev):
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    med = mediciones(ev)
    tal = next(((x["lon"], x["lat"]) for x in json.loads((RAIZ / "panel/analisis/data/observaciones24.json").read_text())
                if x.get("lugar") == TALAGANTE and "pH" in x), None)
    puntos = list(ev.cfg["puntos_control"]) + ([punto_en_trazado(ev, *tal, TALAGANTE)] if tal else [])
    p = {k: np.array([v]) for k, v in cal["mejor"].items()}
    t, y = C.simular(ev, p, 1, None, puntos)
    # lo que leería una muestra en cada punto (operador de mezcla), y su pH
    idx = ev.indices_observados(puntos)
    yo = np.stack([ev.observable(pc, y[:, j, 0, :], None if jb is None else y[:, jb, 0, :]) for pc, (j, jb) in zip(puntos, idx)], axis=1)
    ph = ev.ph(yo)
    ids = [pc["punto_sma"] for pc in puntos]
    filas = []
    for pu, tt, v, fuente in med:
        if pu not in ids:
            continue
        if tt < 0:   # antes de t0 el modelo está en su estado inicial, el fondo
            mod = float(ph[0, ids.index(pu)])
        elif tt <= t[-1]:
            mod = float(np.interp(tt, t, ph[:, ids.index(pu)]))
        else:
            continue
        filas.append((pu, fuente, fase(ev, tt), tt, v, mod))
    return filas, t, ph, ids


def resumen(filas):
    g = {}
    for pu, fuente, fa, _, v, mod in filas:
        g.setdefault((fa, pu, fuente), []).append(mod - v)
    print(f"{'fase':13}{'punto':11}{'fuente':17}{'n':>5}{'sesgo':>8}{'RMSE':>7}   (sesgo = mediana de modelo − medido)")
    for (fa, pu, fuente), e in sorted(g.items(), key=lambda kv: (["fondo", "neutralizada", "ácida"].index(kv[0][0]), kv[0][1])):
        e = np.array(e)
        print(f"{fa:13}{pu:11}{fuente:17}{len(e):5d}{np.median(e):+8.2f}{math.sqrt(np.mean(e ** 2)):7.2f}")
    return g


if __name__ == "__main__":
    ev = evento("--pco2-general" in sys.argv, "--sin-mineral" in sys.argv)
    filas, t, ph, ids = comparar(ev)
    resumen(filas)
    if "DGA-LA" in ids:
        j = ids.index("DGA-LA")
        dga = [(tt, v) for pu, f, _, tt, v, _ in filas if pu == "DGA-LA" and f == "DGA en línea"]
        tm, vm = min(dga, key=lambda x: x[1])
        print(f"\nMínimo DGA en línea en Los Almendros: {vm:.2f} (t = {tm:.1f} h); modelo a esa hora "
              f"{np.interp(tm, t, ph[:, j]):.2f}, mínimo del modelo {ph[:, j].min():.2f}")
