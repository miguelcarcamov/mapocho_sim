"""riosim/inversa.py: base temporal, gradientes del desajuste y de los regularizadores, y una
reconstrucción con respuesta conocida."""
import numpy as np
import pytest

pytest.importorskip("scipy")
from riosim.inversa import (Base, Desajuste, Serie, reconstruir, suavidad, un_error_estandar,  # noqa: E402
                            validacion_cruzada, variacion_total)


def gradiente_numerico(f, x, h=1e-6):
    g = np.zeros_like(x)
    for i in range(len(x)):
        d = np.zeros_like(x)
        d[i] = h
        g[i] = (f(x + d) - f(x - d)) / (2 * h)
    return g


def test_base_reparte_las_horas_y_conserva_la_masa():
    b = Base(10.0, 31.0, 6.0)
    assert b.n == 4 and b.duracion_h.tolist() == [6, 6, 6, 3]
    H = b.horaria(40)
    assert H.shape == (40, 4)
    assert np.allclose(H.sum(axis=0), b.duracion_h)          # cada bloque recibe sus horas
    assert H[:10].sum() == 0 and H[31:].sum() == 0            # fuera de la base no hay nada
    s = np.array([1.0, 2.0, 0.0, 4.0])
    assert np.allclose(b.promediar(H @ s), s)
    assert b.masa_kg(s) == pytest.approx((6 + 12 + 0 + 12) * 3.6)


@pytest.mark.parametrize("R", [variacion_total, suavidad])
def test_gradiente_de_los_regularizadores(R):
    x = np.random.default_rng(1).uniform(0, 2, 12)
    assert np.allclose(R(x)[1], gradiente_numerico(lambda z: R(z)[0], x), atol=1e-6)


def series_sinteticas(rng, s_verdad, ruido=0.0):
    out = []
    for nombre, n, dias in (("mn|A", 30, 8), ("mn|B", 12, 5)):
        A = rng.uniform(0, 1, (n, len(s_verdad))) * (rng.uniform(size=(n, len(s_verdad))) < 0.4)
        a0 = rng.uniform(0.05, 0.2, n)
        medido = (a0 + A @ s_verdad) * 10 ** (ruido * rng.standard_normal(n))
        out.append(Serie(nombre, np.repeat(np.arange(dias), -(-n // dias))[:n], a0, A, medido))
    return out


def test_gradiente_del_desajuste():
    rng = np.random.default_rng(2)
    d = Desajuste(series_sinteticas(rng, rng.uniform(0, 3, 8), ruido=0.1))
    s = rng.uniform(0.1, 3, 8)
    assert np.allclose(d(s)[1], gradiente_numerico(lambda z: d(z)[0], s), rtol=1e-5, atol=1e-7)


def test_reconstruye_una_fuente_por_tramos():
    rng = np.random.default_rng(3)
    verdad = np.array([0, 0, 4, 4, 4, 1, 1, 0, 0, 2.5])
    d = Desajuste(series_sinteticas(rng, verdad, ruido=0.0))
    r = reconstruir(d, lam=1e-4, n=len(verdad), regularizador="tv", escala=1.0)
    assert r.convergio
    assert np.all(r.s >= 0)
    assert np.allclose(r.s, verdad, atol=0.05)
    assert all(v < 1.01 for v in r.sigmas.values())


def test_validacion_cruzada_prefiere_un_lambda_intermedio_con_ruido():
    rng = np.random.default_rng(4)
    verdad = np.repeat([0.0, 3.0, 1.0, 0.0, 2.0], 4)
    series = []
    for nombre, n in (("mn|A", 120), ("mn|B", 60)):
        A = rng.uniform(0, 1, (n, len(verdad))) * (rng.uniform(size=(n, len(verdad))) < 0.3)
        a0 = rng.uniform(0.05, 0.2, n)
        series.append(Serie(nombre, np.arange(n) // 3, a0, A, (a0 + A @ verdad) * 10 ** (0.15 * rng.standard_normal(n))))
    lams, puntaje = validacion_cruzada(series, {"mn|A": 0.15, "mn|B": 0.15}, np.logspace(-4, 3, 8), len(verdad),
                                       pliegues=4)
    assert puntaje.shape == (4, len(lams)) and np.all(np.isfinite(puntaje))
    k = int(np.argmin(puntaje.sum(axis=0)))
    assert 0 < k < len(lams) - 1                          # ni sin regularizar ni aplanado
    assert k <= un_error_estandar(puntaje) < len(lams) - 1
