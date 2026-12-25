"""Tabla de las variantes del problema inverso del #77, con las mismas métricas para todas.

    uv run python scripts/variantes_descarga_rio.py

Por variante: log L de la calibración publicada (sin pesos) en el modelo directo, el RMSE en log10 de
cada serie (mediana de los miembros), el volumen de cada tipo de agua y, de las bandas, la masa al mar y
el máximo de Mn en Los Almendros y en el mar."""
import json
from pathlib import Path

import numpy as np

E = Path(__file__).resolve().parents[1] / "data" / "experimentos"
VARIANTES = {"6 h": "", "1 h en PLS": "_fino", "pesos": "_pesos", "1 h + pesos": "_fino_pesos"}


def cargar(suf):
    inv, cal = E / f"descarga_desde_rio{suf}.json", E / f"calibracion_descarga_rio{suf}.json"
    return (json.loads(inv.read_text()), json.loads(cal.read_text())) if inv.exists() and cal.exists() else None


datos = {k: v for k, v in ((k, cargar(s)) for k, s in VARIANTES.items()) if v}
pub = json.loads((E.parent / "calibracion.json").read_text())
med = lambda v: float(np.median(v))   # noqa: E731
cols = ["paramétrica", *datos]
print(f"{'':24s}" + "".join(f"{c:>13s}" for c in cols))
primero = next(iter(datos.values()))[0]
fila = lambda nombre, vals: print(f"{nombre:24s}" + "".join(f"{v:>13s}" for v in vals))   # noqa: E731
fila("λ", ["–", *(f"{d['lam']:.3g}" for d, _ in datos.values())])
fila("incógnitas", ["–", *(str(d["incognitas"]) for d, _ in datos.values())])
fila("log L (p50)", [f"{med([a['log_l_parametrica'] for a in primero['ajuste']]):.0f}",
                     *(f"{med([a['log_l_reconstruida'] for a in d['ajuste']]):.0f}" for d, _ in datos.values())])
series = next((d["rmse_log10"]["parametrica"] for d, _ in datos.values() if "rmse_log10" in d), {})
for s in series:
    par = next(d["rmse_log10"]["parametrica"][s] for d, _ in datos.values() if "rmse_log10" in d)
    fila(f"RMSE {s}", [f"{med(par):.3f}", *(f"{med(d['rmse_log10']['reconstruida'][s]):.3f}" if "rmse_log10" in d else "–"
                                              for d, _ in datos.values())])
for t in ("neutralizada", "pls"):
    fila(f"volumen {t} (mil m³)", [f"{med(primero['volumen_m3'][t]['parametrica']) / 1e3:.0f}",
                                   *(f"{med(d['volumen_m3'][t]['reconstruida']) / 1e3:.0f}" for d, _ in datos.values())])
for e in ("mn", "cu"):
    fila(f"{e} al mar (t)", [f"{pub['mar'][e]['kg_mar']['p50'] / 1e3:.0f}", *(f"{c['mar'][e]['kg_mar']['p50'] / 1e3:.0f}" for _, c in datos.values())])
for pto in ("SF-VTO", "DGA-LA", "MAR"):
    fila(f"máx Mn {pto} (mg/L)", [f"{max(pub['bandas'][pto]['mn']['p50']):.3g}", *(f"{max(c['bandas'][pto]['mn']['p50']):.3g}" for _, c in datos.values())])
