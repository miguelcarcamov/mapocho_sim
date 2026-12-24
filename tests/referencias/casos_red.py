"""Escenarios con resultado de referencia del simulador (tests/test_red_referencia.py).

`generar` los corre y guarda t, concentraciones y balance en red.npz. Se regeneran solo cuando un
cambio al modelo cambia los resultados a propósito:

    python tests/referencias/casos_red.py

Los resultados de esta primera versión se generaron con riosim/red_nb.py (hoy riosim/red.py) y se
compararon bit a bit con riosim/red_sequential.py, la versión en numpy, antes de borrarla (#34).
"""
import sys
from pathlib import Path

import numpy as np

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parents[1]))
sys.path.insert(0, str(AQUI.parent))

from riosim.red import comp_descarga   # noqa: E402

ARCHIVO = AQUI / "red.npz"


def serie(maipo, lote=None, q_t=False, observar=False, sin_descarga=False, q_hid_t=False, por_tramo=False):
    m = dict(maipo("MA-1"), horas=12)
    m["descarga"] = None if sin_descarga else dict(nodo=m["descarga"]["nodo"], serie=[
        dict(inicio_h=0.5, fin_h=1.5, Q=0.05, comp=comp_descarga(3.0, mn=900, cu=500, so4=4000)),
        dict(inicio_h=1.5, fin_h=3.0, Q=0.2, comp=comp_descarga(5.0, mn=1400, cu=600, so4=8000))])
    m["decaimiento"] = dict(mn=0.05, cu=0.3)
    m["aportes"] = {n: dict(a) for n, a in m["aportes"].items()}
    if lote:
        m["lote"] = lote
        cab = next(n for n, a in m["aportes"].items() if a["Q"] == 40)
        m["aportes"][cab]["Q"] = np.linspace(30.0, 55.0, lote)
        m["geom"] = dict(fK=np.linspace(0.5, 2.0, lote))
    if q_t:   # dos cambios de régimen de caudal
        cab = next(iter(m["aportes"]))
        m["aportes"][cab]["Q_t"] = [[2.0, 25.0], [5.0, 60.0]]
    if q_hid_t:   # caudal hidráulico de la descarga escalonado: 0,2 mientras descarga, 0,05 después
        m["descarga"]["Q_hid"] = 0.2
        m["descarga"]["Q_hid_t"] = [[0.0, 0.2], [4.0, 0.05]]
    if observar:
        tr = [t["id"] for t in m["tramos"]]
        m["observar"] = [[tr[0], 0], [tr[-1], -1], [tr[len(tr) // 2], 3]]
    if por_tramo:   # decaimiento propio en la mitad de aguas abajo (k_mn_abajo, #9)
        tr = [t["id"] for t in m["tramos"]]
        abajo = set(tr[len(tr) // 2:])
        k = np.linspace(0.0, 0.2, lote) if lote else 0.01
        m["tramos"] = [dict(t, decaimiento=dict(mn=k)) if t["id"] in abajo else t for t in m["tramos"]]
    return m


CASOS = {
    "base": dict(),
    "lote": dict(lote=4),
    "lote_observar": dict(lote=4, observar=True),
    "lote_qt": dict(lote=3, q_t=True),
    "qt_observar": dict(q_t=True, observar=True),
    "sin_descarga": dict(sin_descarga=True),
    "qhid_observar": dict(q_hid_t=True, observar=True),
    "lote_qt_qhid": dict(lote=3, q_t=True, q_hid_t=True),
    "por_tramo": dict(por_tramo=True),
    "lote_por_tramo": dict(lote=3, por_tramo=True),
}
PULSOS = ("MA-1", "LA-1")   # el pulso ácido de conftest, 40 h, en dos nodos


def modelos():
    from conftest import modelo_maipo
    out = {k: serie(modelo_maipo, **v) for k, v in CASOS.items()}
    out.update({f"pulso_{n}": modelo_maipo(n) for n in PULSOS})
    return out


def _muestra(a, cada_t=6, cada_x=5):
    """Cada hora (salida cada 10 min) y una celda de cada cinco, más la última de cada eje: un cambio
    real del cálculo se ve en todas, y el archivo queda chico."""
    it = sorted(set(range(0, a.shape[0], cada_t)) | {a.shape[0] - 1})
    ix = sorted(set(range(0, a.shape[-1], cada_x)) | {a.shape[-1] - 1})
    return a[it][..., ix]


def aplanar(nombre, t, c, info):
    d = {f"{nombre}|t": np.asarray(t), f"{nombre}|dt": np.asarray(info["dt"])}
    if isinstance(c, dict):
        d.update({f"{nombre}|c|{k}": _muestra(v) for k, v in c.items()})
    else:   # con observar, un arreglo (tiempo, [lote], especies, puntos): se guarda entero
        d[f"{nombre}|c"] = np.asarray(c)
    d.update({f"{nombre}|balance|{k}": np.asarray(v) for k, v in info["balance"].items()})
    return d


def generar():
    from riosim.red import Red
    datos = {}
    for nombre, m in modelos().items():
        datos.update(aplanar(nombre, *Red(m).simular()))
    np.savez_compressed(ARCHIVO, **datos)
    print(f"{len(datos)} arreglos en {ARCHIVO} ({ARCHIVO.stat().st_size / 1e6:.1f} MB)")


if __name__ == "__main__":
    generar()
