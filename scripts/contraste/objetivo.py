"""Compara funciones objetivo de la calibración con validación fuera de muestra (issue #20).

El puntaje actual mezcla, con pesos elegidos a mano, el error de Mn, Cu y SO4 en cada punto más dos
términos de carga integrada en Los Almendros. Subir el muestreo a N = 10.000 mejoró ese puntaje y
empeoró la predicción (sección 13 de docs/contraste_geociencias_sig.md): señal de que el puntaje y
la calidad del modelo no apuntan al mismo lado.

Para decidirlo con algo que no sea el propio puntaje, se calibra **dejando puntos fuera** y se mide el
error en ellos. Ese error no entra en ninguna de las funciones objetivo que se comparan, así que es
comparable entre todas.

    uv run python scripts/contraste/objetivo.py archivo.json [archivo2.json ...]
"""
import json, math, sys
from pathlib import Path
import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
from riosim.evento import Evento   # noqa: E402

FUERA = ["SF-AYL", "RM-LA"]      # puntos de validación
PARES = [("mn", p) for p in FUERA] + [("cu", p) for p in FUERA]

def error(cal, ev, par, punto):
    """Error típico (×) y sesgo del mejor ajuste contra las muestras de la SMA en ese punto."""
    b = cal["bandas"].get(punto, {}).get(par)
    if not b:
        return None
    serie = np.array(b["mejor"], dtype=float)
    t0 = np.datetime64(cal.get("t0") or ev.cfg["t0"])
    obs = [(m["fecha"], m["hora"], m["valor"]) for m in ev.serie(punto, par) if not m["censurado"] and m["valor"] > 0]
    r = []
    for f, h, v in obs:
        tt = np.datetime64(f"{f}T{h or '12:00'}")
        i = (tt - t0) / np.timedelta64(1, "h")
        if 0 <= i <= len(serie) - 1:
            s = np.interp(i, np.arange(len(serie)), serie)
            if s > 0:
                r.append(math.log10(s / v))
    if len(r) < 5:
        return None
    return dict(n=len(r), error=10 ** math.sqrt(sum(x * x for x in r) / len(r)),
                sesgo=10 ** float(np.median(r)))

ev = Evento(RAIZ)
print(f"{'calibración':30} {'objetivo':34}", end="")
for par, pu in PARES:
    print(f"{par + ' ' + pu:>14}", end="")
print(f"{'media':>9}")
for arg in sys.argv[1:]:
    cal = json.loads(Path(arg).read_text())
    o = cal.get("objetivo", {})
    desc = ",".join(f"{k}{v:g}" for k, v in o.get("pesos", {}).items()) + f" carga{o.get('peso_carga', 1):g}"
    if o.get("excluidos"):
        desc += " sin " + "+".join(o["excluidos"])
    print(f"{Path(arg).stem[:30]:30} {desc[:34]:34}", end="")
    es = []
    for par, pu in PARES:
        e = error(cal, ev, par, pu)
        print(f"{('×%.2f' % e['error']) if e else '—':>14}", end="")
        if e:
            es.append(math.log10(e["error"]))
    print(f"{'×%.2f' % (10 ** (sum(es) / len(es))) if es else '—':>9}")
print(f"\nPuntos de validación: {', '.join(FUERA)} (no entran al puntaje en ninguna de las corridas).")
print("Error típico: se lee como «se equivoca en un factor de».")
