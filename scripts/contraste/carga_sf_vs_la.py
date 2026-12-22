import csv, json
import numpy as np
from pathlib import Path
from riosim.evento import Evento
RAIZ = Path(__file__).resolve().parents[2]
ev = Evento(RAIZ)
sf = {r["fecha_hora"]: float(r["q_m3s"]) for r in ev.dga_linea_sf if r["q_m3s"]}
la = {r["fecha_hora"]: float(r["q_m3s"]) for r in ev.dga_linea if r["q_m3s"]}
mnla = {e["fecha_hora"]: e["mn"] for e in ev.mn_desde_ce_dga()}
def cerca(d, iso, tol_min=45):
    t = np.datetime64(iso); best = None
    for k, v in d.items():
        dt = abs((np.datetime64(k) - t).astype("timedelta64[m]").astype(int))
        if dt <= tol_min and (best is None or dt < best[0]): best = (dt, v)
    return None if best is None else best[1]
filas = []
for m in ev.serie("SF-AYL", "mn", "laboratorio", "2026-11-28", "2026-12-19"):
    if m["censurado"] or not m["hora"]: continue
    iso = f"{m['fecha']}T{m['hora']}"
    t3 = str(np.datetime64(iso) + np.timedelta64(3, "h"))[:16]       # ~3 h de viaje hasta Los Almendros
    qs, ql, cl = cerca(sf, iso), cerca(la, t3), cerca(mnla, t3, 30)
    if None in (qs, ql, cl): continue
    filas.append((iso, m["valor"], qs, cl, ql, cl * ql / (m["valor"] * qs)))
print(f"{'muestra SF-AYL':17} {'Mn SF':>6} {'Q SF':>5} {'Mn LA':>6} {'Q LA':>5} {'carga LA/SF':>11}")
for f in filas: print(f"{f[0]:17} {f[1]:6.1f} {f[2]:5.2f} {f[3]:6.2f} {f[4]:5.1f} {f[5]:11.2f}")
r = np.array([f[5] for f in filas]); print(f"n={len(r)} mediana {np.median(r):.2f}  (P25 {np.percentile(r,25):.2f}, P75 {np.percentile(r,75):.2f})")
cal = json.loads((RAIZ / "data/calibracion.json").read_text())
print("k_mn mejor", cal["mejor"]["k_mn"], "-> en 3 h sobreviviría", round(float(np.exp(-cal["mejor"]["k_mn"] * 3)), 2))
