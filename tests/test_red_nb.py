"""red_nb.py (bucle compilado con numba) debe dar lo mismo, bit a bit, que red_sequential.py (numpy),
que queda como referencia legible del cálculo. La única excepción es la masa perdida del balance: numpy
suma las celdas por bloques y el bucle en orden, así que puede diferir en el último decimal (~1e-16)."""
import numpy as np
import pytest

from riosim import red_nb, red_sequential
from riosim.red_nb import comp_descarga


def _serie(maipo, lote=None, q_t=False, observar=False, sin_descarga=False, q_hid_t=False):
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
    return m


def _igual(a, b):
    if isinstance(a, dict):
        assert a.keys() == b.keys()
        for k in a:
            if k == "perdido":
                np.testing.assert_allclose(b[k], a[k], rtol=1e-12, atol=0)
            else:
                _igual(a[k], b[k])
    else:
        assert np.array_equal(np.asarray(a), np.asarray(b)), np.max(np.abs(np.asarray(a) - np.asarray(b)))


@pytest.mark.parametrize("caso", [
    dict(),
    dict(lote=4),
    dict(lote=4, observar=True),
    dict(lote=3, q_t=True),
    dict(q_t=True, observar=True),
    dict(sin_descarga=True),
    dict(q_hid_t=True, observar=True),
    dict(lote=3, q_t=True, q_hid_t=True),
])
def test_numba_igual_a_numpy(maipo, caso):
    m = _serie(maipo, **caso)
    ta, ca, ia = red_sequential.Red(m).simular()
    tb, cb, ib = red_nb.Red(m).simular()
    _igual(ta, tb)
    _igual(ca, cb)
    assert ia["dt"] == ib["dt"]
    _igual(ia["balance"], ib["balance"])


@pytest.mark.parametrize("nodo", ["MA-1", "LA-1"])
def test_numba_igual_a_numpy_escenarios(maipo, nodo):
    ra, rb = red_sequential.Red(maipo(nodo)), red_nb.Red(maipo(nodo))
    _, ca, ia = ra.simular()
    _, cb, ib = rb.simular()
    _igual(ca, cb)
    _igual(ia["balance"], ib["balance"])


def test_q_hid_t_cambia_el_caudal_bajo_la_descarga(maipo):
    """Con Q_hid escalonado, la hidráulica bajo la descarga cambia de régimen; la descarga no puede superar
    el Q_hid de un régimen que toca."""
    m = _serie(maipo, q_hid_t=True)
    r = red_nb.Red(m)
    assert r.reg_ini == [0.0, 4.0]
    t = next(t["id"] for t in r.orden if t["de"] == m["descarga"]["nodo"])
    assert r.reg_h[0][t]["Q"][0] - r.reg_h[1][t]["Q"][0] == pytest.approx(0.15)
    m["descarga"]["Q_hid_t"] = [[0.0, 0.2], [2.0, 0.05]]
    with pytest.raises(red_nb.ErrorRed):
        red_nb.Red(m)


def test_decaimiento_por_tramo(maipo):
    """Un tramo puede traer su propio decaimiento (#9). Repetir el general da lo mismo bit a bit; uno
    distinto en la mitad de aguas abajo cambia el resultado y numba sigue igual a numpy."""
    m = _serie(maipo, lote=3)
    tr = [t["id"] for t in m["tramos"]]
    _, c0, i0 = red_nb.Red(m).simular()
    mismo = dict(m, tramos=[dict(t, decaimiento=dict(mn=0.05)) for t in m["tramos"]])
    _, c1, i1 = red_nb.Red(mismo).simular()
    _igual(c0, c1)
    _igual(i0["balance"], i1["balance"])
    abajo = set(tr[len(tr) // 2:])
    otro = dict(m, tramos=[dict(t, decaimiento=dict(mn=np.array([0.0, 0.01, 0.2]))) if t["id"] in abajo else t for t in m["tramos"]])
    ta, ca, ia = red_sequential.Red(otro).simular()
    tb, cb, ib = red_nb.Red(otro).simular()
    _igual(ca, cb)
    _igual(ia["balance"], ib["balance"])
    # el decaimiento del tramo sí actúa: sin pérdida en ningún tramo, el primer miembro no pierde Mn
    nulo = dict(m, tramos=[dict(t, decaimiento=dict(mn=np.array([0.0, 0.05, 0.05]))) for t in m["tramos"]])
    _, _, i2 = red_nb.Red(nulo).simular()
    mn = red_nb.ESPECIES.index("mn")
    assert i2["balance"]["perdido"][0, mn] == 0 < i0["balance"]["perdido"][0, mn]
    assert i2["balance"]["perdido"][1, mn] == pytest.approx(i0["balance"]["perdido"][1, mn], rel=1e-12)
