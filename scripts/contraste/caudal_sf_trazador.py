"""Caudal del estero San Francisco estimado con el sulfato como trazador, sin usar su sensor de caudal.

Durante el derrame el San Francisco llega al Mapocho con mucho más sulfato que el Molina, así que la
mezcla en Los Almendros dice qué fracción del caudal aporta cada uno:

    SO4_LA = f·SO4_SF + (1 − f)·SO4_MOL   ->   f = (SO4_LA − SO4_MOL) / (SO4_SF − SO4_MOL)
    Q_SF = f · Q_LA (caudal DGA en línea de Los Almendros, que no está en discusión)

SO4_SF: muestra SMA en SF-AYL, antes del Yerba Loca. SO4_LA: estimado desde la conductividad DGA en
línea (ajuste log-log del propio evento), que es la señal mejor mezclada que hay, y también medido
por la SMA en RM-LA. SO4_MOL: fondo del Molina (mediana DGA de los últimos 10 años, meses de
deshielo). El sulfato no se pierde en el trayecto, así que f no depende de la química.

Contrasta Q_SF así estimado con el caudal DGA en línea del San Francisco (issue #18).
"""
import sys
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
from riosim.evento import Evento, estimar_mn_desde_ce   # noqa: E402

ev = Evento(RAIZ)
SO4_MOL = ev.fondo("mol")["so4"]
SO4_YL = ev.fondo("yl")["so4"]
import json
Q_YL = json.loads((RAIZ / "data/calibracion.json").read_text())["mejor"]["Q_yl"]
print(f"fondo Molina SO4 {SO4_MOL:.1f} mg/L · fondo Yerba Loca SO4 {SO4_YL:.1f} mg/L · Q_YL calibrado {Q_YL:.2f} m³/s")

# ---- series diarias de caudal DGA
def diario(csvf, col):
    import csv as _csv
    d = {}
    for r in _csv.DictReader(open(RAIZ / csvf, encoding="utf-8")):
        v = r.get(col, "").strip()
        if v:
            d.setdefault(r["fecha_hora"][:10], []).append(float(v))
    return {k: float(np.median(v)) for k, v in d.items()}

Q_LA = diario("data/dga_linea/los_almendros.csv", "q_m3s")
Q_SF_DGA = diario("data/dga_linea/san_francisco.csv", "q_m3s")
CE_LA = diario("data/dga_linea/los_almendros.csv", "ce_uScm")

# ---- SO4 estimado desde la CE de Los Almendros, con el ajuste del propio evento
est = estimar_mn_desde_ce(ev, ["RM-LA"], par="so4")["RM-LA"]
a, b = est["a"], est["b"]
print(f"SO4 desde CE en Los Almendros: log10(SO4) = {a:.3f} + {b:.3f}·log10(CE), r² {est['r2']:.2f}, n {est['n']}")

so4_sf = {m["fecha"]: m["valor"] for m in ev.serie("SF-AYL", "so4", "laboratorio") if not m["censurado"]}
so4_la = {m["fecha"]: m["valor"] for m in ev.serie("RM-LA", "so4", "laboratorio") if not m["censurado"]}

print(f"\n{'fecha':12} {'SO4 SF':>8} {'SO4 LA':>8} {'SO4 LA':>8} {'f(CE)':>6} {'f(SMA)':>7} "
      f"{'Q_LA':>6} {'Q_SF tr.':>9} {'Q_SF DGA':>9} {'razón':>6}")
print(f"{'':12} {'(SMA)':>8} {'(CE)':>8} {'(SMA)':>8}")
fs, qs, qd = [], [], []
for f in sorted(so4_sf):
    if f not in Q_LA or f not in CE_LA:
        continue
    s_sf = so4_sf[f]
    if s_sf < SO4_MOL * 2:            # sin contraste: no se puede despejar
        continue
    s_ce = 10 ** (a + b * np.log10(CE_LA[f]))
    # balance de tres fuentes: SO4_LA·Q_LA = SO4_SF·Q_SF + SO4_YL·Q_YL + SO4_MOL·(Q_LA − Q_SF − Q_YL)
    q_tr = (Q_LA[f] * (s_ce - SO4_MOL) - Q_YL * (SO4_YL - SO4_MOL)) / (s_sf - SO4_MOL)
    fr_ce = q_tr / Q_LA[f]
    fr_sma = ((Q_LA[f] * (so4_la[f] - SO4_MOL) - Q_YL * (SO4_YL - SO4_MOL)) / (s_sf - SO4_MOL) / Q_LA[f]) if f in so4_la else np.nan
    q_dga = Q_SF_DGA.get(f, np.nan)
    print(f"{f:12} {s_sf:8.0f} {s_ce:8.0f} {so4_la.get(f, np.nan):8.0f} {fr_ce:6.2f} {fr_sma:7.2f} "
          f"{Q_LA[f]:6.1f} {q_tr:9.2f} {q_dga:9.2f} {q_tr / q_dga if q_dga == q_dga else np.nan:6.2f}")
    fs.append(fr_ce); qs.append(q_tr)
    if q_dga == q_dga:
        qd.append((q_tr, q_dga))

fs, qs = np.array(fs), np.array(qs)
print(f"\nn = {len(fs)} días con contraste")
print(f"fracción del caudal de Los Almendros que viene del San Francisco: mediana {np.median(fs):.2f} "
      f"(p10 {np.percentile(fs, 10):.2f}, p90 {np.percentile(fs, 90):.2f})")
print(f"Q_SF por trazador: mediana {np.median(qs):.2f} m³/s (p10 {np.percentile(qs, 10):.2f}, p90 {np.percentile(qs, 90):.2f})")
if qd:
    r = np.array([x / y for x, y in qd])
    print(f"Q_SF trazador / Q_SF DGA en línea: mediana ×{np.median(r):.2f} (n {len(r)}, p10 ×{np.percentile(r, 10):.2f}, p90 ×{np.percentile(r, 90):.2f})")
    print(f"Q_SF DGA en línea en esos días: mediana {np.median([y for _, y in qd]):.2f} m³/s")
cal = json.loads((RAIZ / "data/calibracion.json").read_text())["parametros"]["Q_SF"]
print(f"\nQ_SF calibrado por GLUE: {cal['mejor']:.2f} m³/s (p05 {cal['p05']:.2f}, p95 {cal['p95']:.2f})")
# sensibilidad al caudal supuesto del Yerba Loca
for q in (0.0, 0.8, 1.5):
    alt = [(Q_LA[f] * (10 ** (a + b * np.log10(CE_LA[f])) - SO4_MOL) - q * (SO4_YL - SO4_MOL)) / (so4_sf[f] - SO4_MOL)
           for f in sorted(so4_sf) if f in Q_LA and f in CE_LA and so4_sf[f] >= SO4_MOL * 2]
    print(f"  con Q_YL = {q:.1f} m³/s: Q_SF mediana {np.median(alt):.2f} m³/s")
