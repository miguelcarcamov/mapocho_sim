"""Masa de Mn que pasó por Los Almendros según la conductividad DGA, y la del mejor ajuste con y sin pérdida.

Usa las mismas observaciones que la carga integrada de la calibración (riosim/observaciones.py: Mn desde la
conductividad, caudal DGA, fondo de 0,6 mg/L), en las ventanas de la calibración y en la intermedia.

    python scripts/contraste/carga_los_almendros.py
"""
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C                              # noqa: E402
from riosim import observaciones as O             # noqa: E402
from riosim.evento import Evento                  # noqa: E402
from riosim.red import ESPECIES                   # noqa: E402

DT = 1800   # s: la conductividad DGA viene cada 30 min
VENTANAS = [O.VENTANAS_CARGA[0], ("2026-12-08T00:00", "2026-12-19T00:00"), O.VENTANAS_CARGA[1]]

ev = Evento(RAIZ)


def toneladas(mn, q):
    return float((np.maximum(mn - O.FONDO_LA_MN, 0) * q).sum() * DT / 1e6)     # g/m³ · m³/s · s = g → t


for a, b in VENTANAS:
    tt, qq, vv = O.carga_obs(ev, a, b)
    print(f"{a[:10]} → {b[:10]}: {toneladas(vv, qq):6.1f} t de Mn pasaron por Los Almendros "
          f"({len(tt)} datos de 30 min, {len(tt) / 48:.1f} días)")

cal = json.loads((RAIZ / "data/calibracion.json").read_text())
ks = [cal["mejor"]["k_mn"], 0.0]
p = {k: np.full(2, v) for k, v in cal["mejor"].items()}
p["k_mn"] = np.array(ks)
pts = [pc for pc in ev.cfg["puntos_control"] if pc["punto_sma"] == "DGA-LA"]
t, y = C.simular(ev, p, 2, "C-MOL", pts)
i = ESPECIES.index("mn")
for a, b in O.VENTANAS_CARGA:
    tt, qq, vv = O.carga_obs(ev, a, b)
    obs = toneladas(vv, qq)
    for j, k in enumerate(ks):
        mod = toneladas(np.interp(tt, t, y[:, 0, j, i]), qq)
        print(f"{a[:10]}→{b[:10]} k_mn={k:.4f}: modelo {mod:6.1f} t vs observado {obs:6.1f} t "
              f"(modelo/obs {mod / obs:.2f}) en los mismos instantes")
