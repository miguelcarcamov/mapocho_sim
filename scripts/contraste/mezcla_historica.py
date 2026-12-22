"""Fracción del caudal de Los Almendros que viene del San Francisco, desde la mezcla de trazadores
(conductividad y sulfato) en muestras DGA históricas tomadas el mismo día en el San Francisco antes
del Yerba Loca, el Yerba Loca, el Molina y Los Almendros. Sin derrame: sirve para contrastar la razón
de caudales DGA en línea (Q_SF/Q_LA ≈ 2,8/22 ≈ 0,13) usada por el modelo (issue #18).

    C_LA = f_sf·C_SF + f_yl·C_YL + (1 − f_sf − f_yl)·C_MOL
Con f_yl ≈ 0,7/Q_LA pequeño, se despeja f_sf por trazador y por fecha."""
import csv, collections, sys
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
EST = {"05721002-8": "SF", "05721001-K": "YL", "05720001-4": "MOL", "05722002-3": "LA"}
PAR = {"Conductividad Especifica": "ce", "Sulfato": "so4"}
d = collections.defaultdict(dict)
for r in csv.DictReader(open(RAIZ / "data/dga_mapocho_alto.csv", encoding="utf-8")):
    e, p = EST.get(r["COD. ESTACIÓN"]), PAR.get(r["PARAMETRO"])
    if not e or not p or not r["VALOR"].strip():
        continue
    dd, mm, aa = r["FECHA MEDICION"].strip().split("-")
    d[(aa, mm, dd, p)][e] = float(r["VALOR"])
F_YL = 0.04     # ~0,8 m³/s del Yerba Loca sobre ~20 m³/s
filas = []
for (aa, mm, dd, p), v in sorted(d.items()):
    if not {"SF", "MOL", "LA"} <= v.keys():
        continue
    yl = v.get("YL", v["MOL"])
    den = v["SF"] - v["MOL"]
    if abs(den) < 0.2 * v["MOL"]:      # sin contraste entre las fuentes: no se puede despejar
        continue
    f = (v["LA"] - v["MOL"] - F_YL * (yl - v["MOL"])) / den
    filas.append((f"{aa}-{mm}-{dd}", p, int(mm), v["SF"], v["MOL"], v["LA"], f))
for p in ("ce", "so4"):
    for nombre, meses in (("todo el año", set(range(1, 13))), ("nov a feb (deshielo)", {11, 12, 1, 2})):
        f = np.array([x[6] for x in filas if x[1] == p and x[2] in meses and -0.2 < x[6] < 1.2])
        if len(f):
            print(f"{p:3} {nombre:22} n={len(f):3}  fracción SF mediana {np.median(f):.2f}  (P25 {np.percentile(f, 25):.2f}, P75 {np.percentile(f, 75):.2f})")
if "-v" in sys.argv:
    for x in filas:
        if x[2] in (11, 12, 1, 2):
            print(*x[:2], f"SF {x[3]:7.0f} MOL {x[4]:6.0f} LA {x[5]:6.0f} f {x[6]:.2f}")
