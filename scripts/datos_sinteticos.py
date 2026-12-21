"""Genera data/calidad_SINTETICA.csv: series mensuales de prueba con el
formato largo que espera riosim.data. NO son datos reales de la DGA; solo
sirven para probar el flujo mientras conectamos la descarga real.
"""
import csv
import numpy as np

rng = np.random.default_rng(7)
# estación: (pH medio, alcalinidad mg/L CaCO3)
BASE = {"MA-1": (8.35, 90), "MA-2": (8.35, 95), "MA-3": (8.30, 100), "MA-4": (8.10, 115),
        "MA-5": (8.00, 130), "AN-1": (7.95, 110), "MP-1": (8.00, 80), "MP-2": (7.80, 125),
        "LA-1": (8.20, 160), "PU-1": (8.00, 120), "PU-2": (7.95, 135)}

with open("data/calidad_SINTETICA.csv", "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(["codigo_estacion", "fecha", "parametro", "valor", "unidad"])
    for est, (ph0, alk0) in BASE.items():
        for y in range(2020, 2026):
            for m in range(1, 13):
                s = np.sin(2 * np.pi * (m - 1) / 12)
                ph = ph0 + 0.15 * s + rng.normal(0, 0.12)
                alk = alk0 * (1 + 0.15 * s) + rng.normal(0, 6)
                w.writerow([est, f"{y}-{m:02d}-15", "pH", f"{ph:.2f}", "unidad de pH"])
                w.writerow([est, f"{y}-{m:02d}-15", "Alcalinidad total", f"{alk:.1f}", "mg/L CaCO3"])
print("wrote data/calidad_SINTETICA.csv")
