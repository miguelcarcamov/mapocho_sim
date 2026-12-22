import json, sys
import numpy as np
from pathlib import Path
RAIZ = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C
from riosim.evento import Evento
ev = Evento(RAIZ); cal = json.loads((RAIZ / "data/calibracion.json").read_text())
ks = np.array([0.0, 0.002, 0.005, 0.01, 0.02, 0.0346, 0.05, 0.075, 0.1])
p = {k: np.full(len(ks), v) for k, v in cal["mejor"].items()}; p["k_mn"] = ks
puntos = ev.cfg["puntos_control"]
t, y = C.simular(ev, p, len(ks), "C-MOL", puntos)
s, det = C.puntaje(ev, t, y, puntos)
for i, k in enumerate(ks):
    print(f"k_mn {k:6.4f} 1/h  puntaje {s[i]:.4f} (×{10**s[i]:.2f})  " + "  ".join(f"{kk[1]} {v[i]:.3f}" for kk, v in det.items() if kk[0] == "mn"))
