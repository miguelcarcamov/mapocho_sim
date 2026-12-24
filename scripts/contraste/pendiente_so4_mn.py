"""Cociente de pendientes SO4/Mn respecto de SF-VTO: medido, su IC y cómo responde el modelo a la pérdida de Mn (#46).

El SO4 no se pierde. La pendiente de SO4 contra Mn (Theil–Sen) en un punto no cambia con la masa
descargada ni con la dilución, pero sube si el Mn se pierde en el camino. Dividida por la de SF-VTO,
el primer punto bajo la descarga, cancela además la composición del efluente.

- Robustez: el cociente medido con Mn > 0,3, 0,5 y 1 mg/L, en todo el período con SO4 (hasta el PLS)
  y solo en el pulso principal (1 al 8-12), con IC 95 % por bootstrap.
- Respuesta del modelo: el cociente simulado en las mismas muestras con el mejor miembro de
  data/calibracion.json y k_mn de 0 a 0,1 1/h.

    python scripts/contraste/pendiente_so4_mn.py
"""
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C                              # noqa: E402
from riosim import objetivo as F                  # noqa: E402
from riosim import observaciones as O             # noqa: E402
from riosim.evento import Evento, horas           # noqa: E402

UMBRALES = (0.3, 0.5, 1.0)
KS = (0.0, 0.01, 0.025, 0.05, 0.1)

ev = Evento(RAIZ)
puntos = [pc["punto_sma"] for pc in ev.cfg["puntos_control"]]
con = [pu for pu in puntos if pu != O.REF_PENDIENTE and len(O.pares_so4_mn(ev, pu)[0]) >= 3]
pulso = (horas(ev.t0, "2026-12-01", "00:00"), horas(ev.t0, "2026-12-08", "00:00"))


def fmt(c):
    if c is None:
        return f"{'—':>24}"
    lo, hi = np.percentile(c["boot"], [2.5, 97.5])
    return f"{c['cociente']:6.2f} [{lo:5.2f}–{hi:5.2f}] n={len(c['t']):3d}"


print(f"Cociente medido pendiente(punto)/pendiente({O.REF_PENDIENTE}), IC 95 % por bootstrap ({O.N_BOOTSTRAP})\n")
print(f"{'variante':28}" + "".join(f"{pu:>26}" for pu in con))
for u in UMBRALES:
    print(f"{'Mn > %.1f mg/L' % u:28}" + "".join(f"  {fmt(O.cociente_pendiente(ev, pu, u))}" for pu in con))
print(f"{'pulso principal (1–8-12)':28}" + "".join(f"  {fmt(O.cociente_pendiente(ev, pu, 0.5, *pulso))}" for pu in con))

# respuesta del modelo: el mejor miembro con k_mn variable, en las mismas muestras que la serie
cal = json.loads((RAIZ / "data/calibracion.json").read_text())
n = len(KS)
p = {k: np.full(n, v) for k, v in cal["mejor"].items()}
p["k_mn"] = np.array(KS)
obs = O.armar(ev, especies=(), carga=False, pendiente=True)
serie = next(s for s in obs if s.tipo == "pendiente")
t, y = C.simular(ev, p, n, obs.hasta, obs.puntos)
(_, r), = [(s, r) for s, r in F.residuos(ev, obs, t, y) if s.tipo == "pendiente"]
print(f"\nSimulado con el mejor miembro de la calibración publicada (Mn > {O.UMBRAL_PENDIENTE} mg/L):\n")
print(f"{'punto':10}{'medido':>8}{'σ log10':>9}" + "".join(f"{'k=%g' % k:>9}" for k in KS) + "   k_mn compatible (±2σ)")
for (_, _, _, _, pu), fila, v, sg in zip(serie.filas, r, serie.v, serie.sigma):
    mod = v * 10 ** fila
    dentro = [k for k, e in zip(KS, fila) if abs(e) <= 2 * sg]
    print(f"{pu:10}{v:8.2f}{sg:9.3f}" + "".join(f"{m:9.2f}" for m in mod)
          + f"   {', '.join(f'{k:g}' for k in dentro) or 'ninguno'}")
print("\nCorrelación entre filas (comparten SF-VTO):", np.round(serie.cov / np.outer(serie.sigma, serie.sigma), 2).tolist())
ll = F.log_l_sigma([(s, r_) for s, r_ in F.residuos(ev, obs, t, y) if s.tipo == "pendiente"])
print("\nTérmino en la log L (−½ eᵀ C⁻¹ e, con la covarianza del bootstrap conjunto) por k_mn: " + ", ".join(f"{k:g}: {x:+.2f}" for k, x in zip(KS, ll)))
