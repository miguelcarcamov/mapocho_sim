"""Prueba: ¿mejora el ajuste un caudal efectivo del San Francisco mayor que el DGA, sin pérdida de Mn?
Parte del mejor ajuste y varía Q_SF, k_mn y el factor; informa el puntaje y la carga de Mn en Los Almendros."""
import json, sys
from itertools import product
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C
from riosim.evento import Evento, horas
from riosim.red_nb import ESPECIES

ev = Evento(RAIZ); ev.cfg["rangos"]["Q_SF"]["max"] = 8.0
cal = json.loads((RAIZ / "data/calibracion.json").read_text())
combos = [(3.19, 0.0346, 1.347)] + list(product([3.2, 4.5, 5.5], [0.0], [0.7, 0.9, 1.1, 1.35]))
p = {k: np.full(len(combos), v) for k, v in cal["mejor"].items()}
p["Q_SF"], p["k_mn"], p["factor"] = (np.array(x) for x in zip(*combos))
puntos = ev.cfg["puntos_control"]
t, y = C.simular(ev, p, len(combos), "C-MOL", puntos)
s, det = C.puntaje(ev, t, y, puntos)
j = [i for i, pc in enumerate(puntos) if pc["punto_sma"] == "DGA-LA"][0]; im = ESPECIES.index("mn")
q = {r["fecha_hora"]: r["q_m3s"] for r in ev.dga_linea if r["q_m3s"]}
sel = [e for e in ev.mn_desde_ce_dga() if "2026-12-01" <= e["fecha_hora"] < "2026-12-08" and e["fecha_hora"] in q]
th = np.array([horas(ev.t0, *e["fecha_hora"].split("T")) for e in sel]); Q = np.array([q[e["fecha_hora"]] for e in sel])
obs = sum(max(e["mn"] - 0.6, 0) * q[e["fecha_hora"]] for e in sel) * 1800 / 1e6
for i, (qs, k, f) in enumerate(combos):
    mod = (np.maximum(np.interp(th, t, y[:, j, i, im]) - 0.6, 0) * Q).sum() * 1800 / 1e6
    print(f"Q_SF {qs:4.2f} k_mn {k:.4f} factor {f:4.2f}: error ×{10**s[i]:.2f}  carga LA modelo/obs {mod/obs:.2f}  "
          + " ".join(f"{kk[1]} {v[i]:.2f}" for kk, v in det.items() if kk[0] == "mn"))
