"""¿Acierta el modelo 60 km más abajo del último punto medido?

La SEREMI de Salud midió el 02-12 en la bocatoma del canal Las Mercedes, que riega el valle de
Mallarauco. Es la única medición que conocemos aguas abajo de la junta con el Molina (km 29), donde
el modelo deja de interpolar entre puntos medidos y pasa a extrapolar, y no entró en la calibración:
sirve como prueba independiente de los 60 km que nadie más verificó.

Fuente: Radio ADN, 16-12-2026 (documento de la Asociación de Canalistas Canales de Mallarauco).

    uv run python scripts/contraste/bocatoma_mercedes.py
"""
import json, sys
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C                      # noqa: E402
from riosim.evento import Evento, horas   # noqa: E402

# km_trazado se cuenta desde la junta con el Molina, no desde la descarga: son 30,48 km de
# diferencia. El punto está en el km 91,12 del cauce, o sea en el km 60,64 del trazado.
KM_TRAZADO, KM_CAUCE, TRAMO, DIA = 60.64, 91.12, "mb-3", "2026-12-02"
MEDIDO = {"mn": 5.56, "cu": 3.98}         # mg/L totales; la nota no da la hora de la muestra
LIM_RIEGO = 0.2                           # NCh 1333, mg/L, para Mn y Cu

ev = Evento(RAIZ)
cal = json.loads((RAIZ / "data/calibracion.json").read_text())
p = {k: np.asarray(v, dtype=float) for k, v in cal["conjunto"].items()}
n = len(next(iter(p.values())))
punto = dict(punto_sma="MERCEDES", tramo=TRAMO, km_trazado=KM_TRAZADO, corto="Bocatoma Las Mercedes")
t, y = C.simular(ev, p, n, None, [punto])

h0, h1 = horas(ev.t0, DIA, "00:00"), horas(ev.t0, DIA, "23:59")
sel = (t >= h0) & (t <= h1)
print(f"Bocatoma del canal Las Mercedes, km {KM_CAUCE} del cauce (el último punto medido está en el km 29)")
print(f"Muestra de la SEREMI de Salud del {DIA[8:]}-{DIA[5:7]}; la hora no se conoce, así que el modelo se "
      f"resume sobre el día entero.\n")
print(f"{'':4} {'medido':>9} {'modelo p05':>11} {'p50':>9} {'p95':>9} {'rango del día (p50)':>22}")
for par, med in MEDIDO.items():
    i = C.ESPECIES.index(par)
    dia = y[sel][:, 0, :, i]                       # (horas del día, miembros)
    pico = dia.max(axis=0)                         # máximo del día de cada miembro
    p05, p50, p95 = np.percentile(pico, [5, 50, 95])
    med50 = np.percentile(dia, 50, axis=1)
    print(f"{par:4} {med:9.2f} {p05:11.2f} {p50:9.2f} {p95:9.2f}   {med50.min():6.2f} a {med50.max():6.2f}")
    print(f"{'':4} {'':9} razón modelo/medido p50 ×{p50 / med:.2f}; ambos muy sobre el límite de riego "
          f"({LIM_RIEGO} mg/L): medido ×{med / LIM_RIEGO:.0f}, modelo ×{p50 / LIM_RIEGO:.0f}")
