# -*- coding: utf-8 -*-
"""¿Cuánto del manganeso que pasa Santiago llega al mar, y cuánto podrían llevarse los canales?

La cifra publicada supone que nadie saca agua entre la descarga y el mar: el modelo solo suma
afluentes, no tiene extracciones. Eso la convierte en un techo por ese lado. Aquí se mide el
balance punto a punto y cuánto lo movería la única bocatoma con caudal documentado.
"""
import json
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
E = json.loads((RAIZ / "web/datos.json").read_text())["evento"]
th = np.array(E["calibracion"]["t_h"]); B = E["calibracion"]["bandas"]
km = {p["id"]: p.get("km") for p in E["puntos"]}
ap = E["modelo"]["aportes"]
KM_AP = {"DESC": 0.0, "C-YL": 23.34, "C-MOL": 29.39, "C-ARR": 39.75, "COL": 81.25,
         "ZAN": 88.06, "MAI": 128.78, "PUA": 163.32}

def caudal(k, incluir_maipo=True):
    """Caudal del modelo en el kilómetro k: todo lo que ya entró aguas arriba."""
    return sum(a["Q"] for n, a in ap.items()
               if KM_AP[n] <= k + 1e-9 and (incluir_maipo or n != "MAI"))

def masa_t(punto, q):
    """Masa de Mn que pasa por el punto durante el evento, por encima de lo que ya llevaba.

    Mismo criterio que usa el modelo para la desembocadura (calibrar.py): el exceso se mide contra
    el valor inicial del propio punto, que es estacionario.
    """
    c = np.array(B[punto]["mn"]["mejor"])
    return np.trapezoid(np.maximum(c - c[0], 0) * q, th) * 3600 / 1000 / 1000

mar = E["mar"]["mn"]["acum_kg"]
print(f"El modelo publica al mar {mar['mejor'][-1]/1000:.1f} t "
      f"(90 % central: {mar['p05'][-1]/1000:.1f} a {mar['p95'][-1]/1000:.1f})\n")
print(f"  {'punto':7} {'km':>7} {'Q m³/s':>7} {'masa t':>8} {'queda':>7}")
ref = None
for p in ("RM-LA", "C-ARR", "COL", "MERC", "MAI", "CAB", "MAR"):
    # En la confluencia, la banda de MAI es el brazo del Mapocho: todavía no se mezcló con el Maipo.
    q = caudal(km[p], incluir_maipo=(p not in ("MAI",)))
    m = masa_t(p, q)
    ref = m if ref is None else ref
    print(f"  {p:7} {km[p]:7.1f} {q:7.2f} {m:8.1f} {m/ref:7.0%}")

QLM, KMLM = 10.16, 91.06
q90 = caudal(KMLM)
phi = QLM / q90
sea = mar["mejor"][-1] / 1000
print(f"\nCanal de las Mercedes, km {KMLM}: {QLM} m³/s (media histórica en Carena) sobre los "
      f"{q90:.1f} m³/s del modelo")
print(f"  = {phi:.0%} del caudal, y con él otro tanto de la masa que pasa por ahí.")
print(f"  Si la toma estuvo abierta todo el evento, al mar llegan {sea*(1-phi):.1f} t y no {sea:.1f}.")
print(f"\nPeso relativo: el ajuste ya deja la cifra entre {mar['p05'][-1]/1000:.1f} y "
      f"{mar['p95'][-1]/1000:.1f} t, un factor {mar['p95'][-1]/mar['p05'][-1]:.0f};")
print(f"  esta bocatoma la mueve un {phi:.0%}. La incertidumbre del ajuste domina sobre la extracción.")
