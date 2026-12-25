"""Compara las bandas publicadas (descarga paramétrica) con las de la descarga estimada desde el río (#77).

    uv run python scripts/comparar_descarga_rio.py [data/experimentos/calibracion_descarga_rio.json]

Por punto: el máximo de la mediana de Mn y Cu, el pH mínimo de la mediana y el ancho de la banda en el
máximo; y la masa descargada y la que llega al mar."""
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
a = json.loads((RAIZ / "data" / "calibracion.json").read_text())
b = json.loads(Path(sys.argv[1] if len(sys.argv) > 1 else RAIZ / "data" / "experimentos" / "calibracion_descarga_rio.json").read_text())


def pico(c, punto, v):
    bd = c["bandas"][punto][v]
    p50 = np.array(bd["p50"])
    k = int(np.argmin(p50) if v == "ph" else np.argmax(p50))
    return p50[k], bd["p05"][k], bd["p95"][k], c["t_h"][k]


print(f"{'punto':8s} {'var':4s} {'paramétrica: p50 [p05–p95] @h':>34s}   {'desde el río':>30s}   cambio")
for punto in a["bandas"]:
    for v in ("mn", "cu", "ph"):
        x, y = pico(a, punto, v), pico(b, punto, v)
        cambio = f"{y[0] - x[0]:+.2f}" if v == "ph" else f"{100 * (y[0] / x[0] - 1):+.0f} %"
        print(f"{punto:8s} {v:4s} {x[0]:9.3g} [{x[1]:.3g}–{x[2]:.3g}] @{x[3]:5.0f}   {y[0]:9.3g} [{y[1]:.3g}–{y[2]:.3g}] @{y[3]:5.0f}   {cambio}")
for e in ("mn", "cu"):
    for k in ("kg_descargado", "kg_mar", "kg_mar_sin_perdida", "kg_retenido_jm"):
        if k in a["mar"][e]:
            x, y = a["mar"][e][k], b["mar"][e][k]
            print(f"{e} {k:20s} {x['p50'] / 1e3:7.1f} t [{x['p05'] / 1e3:.1f}–{x['p95'] / 1e3:.1f}]   {y['p50'] / 1e3:7.1f} t [{y['p05'] / 1e3:.1f}–{y['p95'] / 1e3:.1f}]")
