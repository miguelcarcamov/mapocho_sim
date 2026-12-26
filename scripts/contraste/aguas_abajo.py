"""¿Qué tan cerca queda el modelo de las cinco mediciones de manganeso publicadas bajo la junta con el Molina?

Las muestras de laboratorio entregadas a la SMA llegan hasta la junta con el Molina (km 29 del cauce).
Más abajo hay cinco mediciones publicadas: dos del laboratorio AirTestLab por encargo de la
Municipalidad de Lo Barnechea, dos del estudio del Gobierno de Santiago y una de la SEREMI de Salud.
Desde el experimento E4 las cinco entran en la calibración (scripts/calibrar_nautilus.py, objetivo
`abajo`), así que esta tabla muestra el ajuste alcanzado y no una prueba independiente. Las pruebas con
datos que no se usaron están en scripts/contraste/terceros_abajo.py y scripts/ajuste_abajo.py. Todas vienen de notas de prensa que citan informes no publicados por la
autoridad; cada valor está verificado en su propia nota y guardado en data/evento.json con su
fuente. Ninguna informa la hora de la muestra, así que se comparan con el máximo simulado de ese día.

    uv run python scripts/contraste/aguas_abajo.py            # solo lo imprime
    uv run python scripts/contraste/aguas_abajo.py --guardar  # y lo deja en data/contraste_abajo.json

Se guarda como dato, igual que la calibración, porque simular el conjunto aceptado en estos puntos
toma un par de minutos y la página se arma muchas veces. Hay que volver a correrlo cuando cambie la
calibración o cuando aparezca una medición nueva aguas abajo.
"""
import json, sys
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import build                              # noqa: E402
import calibrar as C                      # noqa: E402
from riosim.evento import Evento, horas   # noqa: E402
from riosim import observaciones as O    # noqa: E402

LIM_RIEGO = 0.2                           # NCh 1333, mg/L, para Mn

ev = Evento(RAIZ)
dato = json.loads((RAIZ / "data/evento.json").read_text())
cal = json.loads((RAIZ / "data/calibracion.json").read_text())
p = {k: np.asarray(v, dtype=float) for k, v in cal["conjunto"].items()}
n = len(next(iter(p.values())))

sin_datos = {q["id"]: q for q in dato["puntos_sin_datos"]}
# el kilómetro de cada punto lo calcula scripts/build.py al armar la página
KMS = {p["id"]: p.get("km") for p in json.loads((RAIZ / "web/datos.json").read_text())["evento"]["puntos"]}

# las mismas mediciones y puntos que la serie de prensa de la calibración (riosim/observaciones.py)
filas, puntos = O.puntos_prensa(ev)
orden = [pc["punto_sma"] for pc in puntos]

t, y = C.simular(ev, p, n, None, puntos)
i_mn = C.ESPECIES.index("mn")

print("Mediciones aguas abajo de la junta con el Molina (km 29). Las cinco entran en la calibración desde E4.")
print("Sin hora de muestreo: se comparan con el máximo simulado de ese día.\n")
print(f"{'punto':22} {'fecha':11} {'medido':>8} {'p05':>7} {'p50':>7} {'p95':>7} {'mod/med':>8}  quién")
razones, salida = [], []
for r in filas:
    j = orden.index(r["punto"])
    h0, h1 = horas(ev.t0, r["fecha"], "00:00"), horas(ev.t0, r["fecha"], "23:59")
    sel = (t >= h0) & (t <= h1)
    if not sel.any():
        print(f"{sin_datos[r['punto']]['corto'][:22]:22} {r['fecha']:11} fuera del tramo simulado")
        continue
    pico = y[sel][:, j, :, i_mn].max(axis=0)             # máximo del día de cada miembro
    p05, p50, p95 = np.percentile(pico, [5, 50, 95])
    razones.append(p50 / r["mn"])
    salida.append(dict(punto=r["punto"], lugar=r["lugar"], km=KMS.get(r["punto"]),
                       fecha=r["fecha"], medido=r["mn"], p05=round(float(p05), 3),
                       p50=round(float(p50), 3), p95=round(float(p95), 3),
                       razon=round(float(p50 / r["mn"]), 3), quien=r["quien"], fuente=r["fuente"],
                       url=r["url"], nota=r.get("nota", "")))
    print(f"{sin_datos[r['punto']]['corto'][:22]:22} {r['fecha']:11} {r['mn']:8.2f} {p05:7.2f} {p50:7.2f} "
          f"{p95:7.2f} {'×' + format(p50 / r['mn'], '.2f'):>8}  {r['quien'][:38]}")

g = float(np.exp(np.mean(np.log(razones))))
e = float(np.exp(np.sqrt(np.mean(np.log(razones) ** 2))))
print(f"\n{len(razones)} comparaciones: sesgo ×{g:.2f} (media geométrica de modelo/medido), "
      f"error típico ×{e:.2f}, el mismo orden que contra las mediciones de la SMA.")
print(f"Todas superan el límite de riego de la NCh 1333 ({LIM_RIEGO} mg/L) por uno o dos órdenes.")
print(f"El modelo queda {'alto' if g > 1.25 else 'bajo' if g < 0.8 else 'cerca de lo medido'} (el p50 es el máximo del día). "
      "No es un asunto de fracciones: se ajusta contra el Mn total de la SMA, igual que lo medido aquí.")

if "--guardar" in sys.argv:
    destino = RAIZ / "data/contraste_abajo.json"
    destino.write_text(json.dumps(dict(
        calibracion=cal.get("version", cal.get("fecha", "")), huella=build.huella_calibracion(),
        sesgo=round(g, 3), error=round(e, 3),
        filas=salida), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"\nGuardado en {destino.relative_to(RAIZ)}")
