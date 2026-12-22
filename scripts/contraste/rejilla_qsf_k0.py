"""Rejilla: pérdida de Mn fija en 0 (el balance de conductividad no muestra pérdida entre el San Francisco
y Los Almendros), variando el caudal del San Francisco y el factor; el resto en el mejor ajuste vigente."""
import json, sys
from itertools import product
from pathlib import Path
import numpy as np
RAIZ = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C
from riosim.evento import Evento
ev = Evento(RAIZ); cal = json.loads((RAIZ / "data/calibracion.json").read_text())
combos = list(product([2.5, 3.5, 4.5, 5.5, 7.0], [0.6, 0.8, 1.0, 1.3]))
p = {k: np.full(len(combos), v) for k, v in cal["mejor"].items()}
p["Q_SF"], p["factor"] = (np.array(x) for x in zip(*combos)); p["k_mn"] = np.zeros(len(combos))
puntos = ev.cfg["puntos_control"]
t, y = C.simular(ev, p, len(combos), "C-MOL", puntos)
s, det = C.puntaje(ev, t, y, puntos)
for i in np.argsort(s)[:8]:
    print(f"Q_SF {combos[i][0]:3.1f} factor {combos[i][1]:3.1f}: ×{10**s[i]:.3f}  " + " ".join(f"{kk[0][:2]}|{kk[1]} {10**v[i]:.2f}" for kk, v in det.items() if kk[0] != "cu"))
