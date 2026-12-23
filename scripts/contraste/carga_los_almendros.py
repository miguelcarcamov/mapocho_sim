import numpy as np
from pathlib import Path
from riosim.evento import Evento
ev = Evento(Path(__file__).resolve().parents[2])
q = {r["fecha_hora"]: float(r["q_m3s"]) for r in ev.dga_linea if r["q_m3s"]}
mn = ev.mn_desde_ce_dga()
print("Mn desde CE:", mn[0]["fecha_hora"], "→", mn[-1]["fecha_hora"], len(mn), "claves", list(mn[0].keys()))
fondo = 0.6   # mg/L, fondo Mn en Los Almendros antes del evento (panel)
def carga(a, b):
    tot, n = 0.0, 0
    for e in mn:
        if a <= e["fecha_hora"] < b and e["fecha_hora"] in q:
            tot += max(e["mn"] - fondo, 0) * q[e["fecha_hora"]] * 1800 / 1e6; n += 1     # g/m3·m3/s·s = g → t
    return tot, n
for a, b in [("2026-12-01T00:00", "2026-12-08T00:00"), ("2026-12-08T00:00", "2026-12-19T00:00"), ("2026-12-19T00:00", "2026-12-22T07:00")]:
    t_, n = carga(a, b); print(f"{a[:10]} → {b[:10]}: {t_:6.1f} t de Mn pasaron por Los Almendros ({n} datos de 30 min, {n/48:.1f} días)")
import json, sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1])); import calibrar as C
from riosim.evento import horas
from riosim.red_nb import ESPECIES
cal = json.loads(Path(__file__).resolve().parents[2] / "data/calibracion.json".read_text())
ks = [cal["mejor"]["k_mn"], 0.0]
p = {k: np.full(2, v) for k, v in cal["mejor"].items()}; p["k_mn"] = np.array(ks)
pts = [pc for pc in ev.cfg["puntos_control"] if pc["punto_sma"] == "DGA-LA"]
t, y = C.simular(ev, p, 2, "C-MOL", pts); i = ESPECIES.index("mn")
for a, b in [("2026-12-01T00:00", "2026-12-08T00:00"), ("2026-12-19T00:00", "2026-12-22T07:00")]:
    sel = [e for e in mn if a <= e["fecha_hora"] < b and e["fecha_hora"] in q]
    th = np.array([horas(ev.t0, *e["fecha_hora"].split("T")) for e in sel]); Q = np.array([q[e["fecha_hora"]] for e in sel])
    obs = sum(max(e["mn"] - fondo, 0) * q[e["fecha_hora"]] for e in sel) * 1800 / 1e6
    for j, k in enumerate(ks):
        sim = np.interp(th, t, y[:, 0, j, i]); mod = (np.maximum(sim - fondo, 0) * Q).sum() * 1800 / 1e6
        print(f"{a[:10]}→{b[:10]} k_mn={k:.4f}: modelo {mod:6.1f} t vs observado {obs:6.1f} t (modelo/obs {mod/obs:.2f}) en los mismos instantes")
