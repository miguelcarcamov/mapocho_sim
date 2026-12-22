"""Balance de un trazador casi conservativo (conductividad en exceso sobre el fondo) entre el
San Francisco antes del Yerba Loca (CE de terreno SMA en SF-AYL × caudal DGA en el mismo lugar) y
Los Almendros (CE y caudal DGA en línea, ~3 h después). Si el exceso de CE también crece, la
diferencia está en los caudales o en la representatividad de las muestras, no en el Mn."""
from pathlib import Path
import numpy as np
from riosim.evento import Evento

ev = Evento(Path(__file__).resolve().parents[2])
qsf = {r["fecha_hora"]: float(r["q_m3s"]) for r in ev.dga_linea_sf if r["q_m3s"]}
la = {r["fecha_hora"]: r for r in ev.dga_linea}
fondo_la = float(np.median([r["ce_uScm"] for r in ev.dga_linea if "2026-12-08" <= r["fecha_hora"] < "2026-12-11" and r["ce_uScm"]]))
fondo_sf = float(np.median([m["valor"] for m in ev.serie("SF-AYL", "ce", "terreno", "2026-11-21", "2026-11-24")]))
mn = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie("SF-AYL", "mn") if not m["censurado"]}

def cerca(d, t, tol=45):
    best = None
    for k, v in d.items():
        dt = abs(int((np.datetime64(k) - t) / np.timedelta64(1, "m")))
        if dt <= tol and (best is None or dt < best[0]):
            best = (dt, v)
    return None if best is None else best[1]

print(f"fondo CE: SF-AYL {fondo_sf:.0f}, Los Almendros {fondo_la:.0f} µS/cm")
print(f"{'muestra SF-AYL':17} {'CE SF':>6} {'Q SF':>5} {'CE LA':>6} {'Q LA':>5} {'exceso CE LA/SF':>15} {'Mn LA/SF (CE)':>13}")
rs = []
for m in ev.serie("SF-AYL", "ce", "terreno", "2026-11-28", "2026-12-22"):
    if not m["hora"]:
        continue
    t = np.datetime64(f"{m['fecha']}T{m['hora']}")
    q1, r2 = cerca(qsf, t), cerca(la, t + np.timedelta64(3, "h"))
    if q1 is None or r2 is None or not r2["ce_uScm"] or not r2["q_m3s"]:
        continue
    e1 = (m["valor"] - fondo_sf) * q1; e2 = (r2["ce_uScm"] - fondo_la) * r2["q_m3s"]
    if e1 <= 0:
        continue
    rs.append(e2 / e1)
    print(f"{m['fecha']}T{m['hora']:5} {m['valor']:6.0f} {q1:5.2f} {r2['ce_uScm']:6.0f} {r2['q_m3s']:5.1f} {e2/e1:15.2f}")
print(f"n={len(rs)}  mediana {np.median(rs):.2f}  (P25 {np.percentile(rs,25):.2f}, P75 {np.percentile(rs,75):.2f})")
