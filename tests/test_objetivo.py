"""Las observaciones se arman una vez (riosim/observaciones.py) y las dos funciones objetivo salen de los
mismos residuos (riosim/objetivo.py, #34).

La equivalencia con el código anterior se comprobó bit a bit al hacer el cambio: el puntaje de GLUE y la
verosimilitud de nautilus, en seis configuraciones (con y sin prensa, laboratorio DGA, carga, exclusiones
y la red completa), y el puntaje_mejor de la calibración publicada. Aquí quedan las propiedades.
"""
import math
import sys
from pathlib import Path

import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))

from riosim import objetivo as F          # noqa: E402
from riosim import observaciones as O     # noqa: E402
from riosim.evento import Evento          # noqa: E402


@pytest.fixture(scope="module")
def ev():
    return Evento(RAIZ)


def test_series_de_glue(ev):
    obs = O.armar(ev)
    nombres = [s.nombre for s in obs]
    assert len(nombres) == len(set(nombres))
    assert nombres[-1] == "carga|DGA-LA"
    assert [pc["punto_sma"] for pc in obs.puntos] == [pc["punto_sma"] for pc in ev.cfg["puntos_control"]]
    assert obs.hasta == "C-MOL"
    for s in obs:
        if s.tipo == "puntual":
            assert len(s.t) == len(s.v) > 0 and np.all(np.diff(s.t) >= 0) and np.all(s.v > 0)
            assert 1 <= s.dias <= len(s.t)
            pc = obs.puntos[s.j]
            assert s.nombre.endswith(pc["punto_sma"])
            assert s.entra == pc.get("puntaje", True)
    # el sulfato solo mientras se descargó agua neutralizada
    corte = O._corte_pls(ev)
    assert all(np.all(s.t < corte) for s in obs if s.nombre.startswith("so4|"))


def test_exclusiones(ev):
    obs = O.armar(ev, excluir={"SF-AYL"})
    assert all(not s.entra for s in obs if s.nombre.endswith("|SF-AYL"))
    assert [s.nombre for s in O.armar(ev, excluir={"DGA-LA"})][-1] != "carga|DGA-LA"
    assert all(s.tipo != "carga" for s in O.armar(ev, carga=False))
    solo = O.armar(ev, solo_objetivo=True)
    assert all(s.entra for s in solo)


def test_prensa_y_dga(ev):
    obs = O.armar(ev, dga_lab=True, prensa=True)
    prensa = [s for s in obs if s.tipo == "prensa"]
    assert len(prensa) == 1 and len(prensa[0].filas) == len(prensa[0].v) == prensa[0].dias
    ids = [pc["punto_sma"] for pc in obs.puntos]
    for j, h0, h1, pid, _ in prensa[0].filas:
        assert ids[j] == pid and h1 > h0
    assert obs.hasta != "C-MOL"
    dga = [s for s in obs if s.nombre.endswith("·DGA")]
    assert dga and all(s.grupo == s.nombre.split("|")[0] + "|DGA" for s in dga)
    sin = O.armar(ev, prensa=True, sin_prensa={"C-ARR"})
    assert "C-ARR" not in [pc["punto_sma"] for pc in sin.puntos]


def _res_sinteticos():
    """Residuos inventados con la forma de los de verdad: dos series puntuales, una que no entra y la carga."""
    rng = np.random.default_rng(1)
    s1 = O.Serie("mn|A", "puntual", 0, 2, np.arange(5.0), np.ones(5), 3)
    s2 = O.Serie("cu|A", "puntual", 0, 3, np.arange(4.0), np.ones(4), 2)
    s3 = O.Serie("mn|B", "puntual", 1, 2, np.arange(3.0), np.ones(3), 1, entra=False)
    s4 = O.Serie("carga|DGA-LA", "carga", 0, 2, np.array([]), np.ones(2), 2, filas=[("DGA-LA 12-01",), ("DGA-LA 12-19",)])
    return [(s, rng.normal(size=(len(s.v), 3))) for s in (s1, s2, s3, s4)]


def test_rmse_ponderado_a_mano():
    res = _res_sinteticos()
    s, det = F.rmse_ponderado(res, {"mn": 1.0, "cu": 0.5}, peso_carga=1.0)
    (_, r1), (_, r2), (_, r3), (_, r4) = res
    esperado = np.sqrt((np.mean(r1 ** 2, 0) + 0.5 * np.mean(r2 ** 2, 0) + r4[0] ** 2 + r4[1] ** 2) / 3.5)
    np.testing.assert_allclose(s, esperado, rtol=1e-14)
    np.testing.assert_allclose(det[("mn", "B")], np.sqrt(np.mean(r3 ** 2, 0)), rtol=1e-14)   # se informa, no entra
    assert set(det) == {("mn", "A"), ("cu", "A"), ("mn", "B"), ("carga", "DGA-LA 12-01"), ("carga", "DGA-LA 12-19")}
    s0, det0 = F.rmse_ponderado(res, {"mn": 1.0, "cu": 0.5}, peso_carga=0)
    assert not any(k[0] == "carga" for k in det0)


def test_log_l_sigma_a_mano():
    res = _res_sinteticos()
    (_, r1), (_, r2), _, (_, r4) = res
    ll = F.log_l_sigma(res)
    esperado = sum(-0.5 * d * np.log(np.mean(r ** 2, 0) + 1e-12) for r, d in ((r1, 3), (r2, 2), (r4, 2)))
    np.testing.assert_allclose(ll, esperado, rtol=1e-14)
    # un grupo compartido junta los residuos y suma los días
    a, b = O.Serie("mn|X·DGA", "puntual", 0, 2, np.arange(2.0), np.ones(2), 2, grupo="mn|DGA"), \
        O.Serie("mn|Y·DGA", "puntual", 0, 2, np.arange(3.0), np.ones(3), 1, grupo="mn|DGA")
    ra, rb = np.ones((2, 3)), 2 * np.ones((3, 3))
    (g, r, d), = F.agrupados([(a, ra), (b, rb)])
    assert g == "mn|DGA" and r.shape == (5, 3) and d == 3
    np.testing.assert_allclose(F.log_l_sigma([(a, ra), (b, rb)]), -1.5 * math.log((2 + 12) / 5 + 1e-12))


def test_glue_y_nautilus_sobre_la_misma_simulacion(ev):
    """Con dos miembros simulados: sin grupos compartidos, la verosimilitud es la de las mismas series que el
    puntaje informa, con mean(e²) = detalle²."""
    import calibrar as C
    obs = O.armar(ev, solo_objetivo=True)
    p = {k: np.asarray([v, v], float) for k, v in C.desde_unidad(ev, {k: 0.5 for k in C.rangos(ev)}).items()}
    p.update({k: np.full(2, v) for k, v in ev.cfg["fijos"].items()})
    p["factor"] = np.array([0.7, 1.4])
    t, y = C.simular(ev, p, 2, obs.hasta, obs.puntos)
    res = F.residuos(ev, obs, t, y)
    s, det = F.rmse_ponderado(res, C.PESOS, 1.0)
    assert s.shape == (2,) and np.all(np.isfinite(s)) and s[0] != s[1]
    np.testing.assert_array_equal(s, C.puntaje(ev, t, y, ev.cfg["puntos_control"])[0])
    a_mano = 0.0
    for serie, _ in res:
        par, punto = serie.nombre.split("|", 1)
        if serie.tipo == "puntual":
            a_mano = a_mano - 0.5 * serie.dias * np.log(det[(par, punto)] ** 2 + 1e-12)
        else:
            e2 = np.mean([det[("carga", f[0])] ** 2 for f in serie.filas], axis=0)
            a_mano = a_mano - 0.5 * serie.dias * np.log(e2 + 1e-12)
    np.testing.assert_allclose(F.log_l_sigma(res), a_mano, rtol=1e-12)
