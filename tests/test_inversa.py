"""riosim/inversa.py: base temporal, gradientes del desajuste y de los regularizadores, y una
reconstrucción con respuesta conocida."""
import numpy as np
import pytest

pytest.importorskip("scipy")
from riosim.inversa import (Agua, Base, Desajuste, FuenteAguas, FuenteMasa, Serie, acota_por_abajo,  # noqa: E402
                            elegir_lambda, por_tramos, reconstruir, suavidad, un_error_estandar,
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
    assert np.all(r.x >= 0)
    assert np.allclose(r.x, verdad, atol=0.05)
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


def test_fuente_aguas_reparte_masa_por_especie_y_volumen_por_tipo():
    b = Base(0.0, 24.0, 6.0)
    H = 30
    neutra = Agua("neutralizada", {"mn": np.full(H, 50.0), "so4": np.full(H, 2000.0)}, np.arange(4))
    pls = Agua("pls", {"mn": np.full(H, 1000.0), "so4": np.full(H, 40000.0)}, np.array([0, 3]))
    f = FuenteAguas(b, [neutra, pls])
    assert f.n == 6 and f.especies == ["mn", "so4"]
    assert f.tramos == [slice(0, 4), slice(4, 5), slice(5, 6)]   # el PLS en dos ventanas no contiguas
    x = np.array([0.1, 0.2, 0.0, 0.1, 0.05, 0.3])
    partes = f.partes(x)
    assert partes["pls"].tolist() == [0.05, 0, 0, 0.3]
    assert np.allclose(f.desde_partes(partes), x)
    flujo = f.flujo(x, H)
    assert flujo["mn"][2] == pytest.approx(0.1 * 50 + 0.05 * 1000)    # g/s = m³/s · mg/L
    assert flujo["mn"][8] == pytest.approx(0.2 * 50) and flujo["mn"][25] == 0
    t = f.totales(x, H)
    assert t["neutralizada_m3"] == pytest.approx(0.4 * 6 * 3600)
    assert t["mn_kg"] == pytest.approx(flujo["mn"].sum() * 3.6)
    assert FuenteMasa(b, "mn").columnas(H)["mn"].shape == (H, 4)


def test_regularizador_por_tramos_no_une_los_tramos():
    R = por_tramos("tv", [slice(0, 3), slice(3, 5)])
    x = np.array([1.0, 1.0, 1.0, 5.0, 5.0])
    assert R(x)[0] == pytest.approx(0.0)                     # el salto entre tramos no cuesta
    z = np.random.default_rng(5).uniform(0, 2, 5)
    assert np.allclose(R(z)[1], gradiente_numerico(lambda v: R(v)[0], z), atol=1e-6)


def test_elegir_lambda_usa_el_codo_si_la_validacion_es_plana():
    from riosim.inversa import Reconstruccion
    curva = [Reconstruccion(lam, np.zeros(1), f, r, True) for lam, f, r in
             zip(range(6), [0, 0.1, 0.3, 1, 3, 9], [9, 3, 1, 0.3, 0.1, 0.03])]
    con_cota = np.array([[9, 5, 2, 2.1, 2.2, 8], [9.5, 5, 2.2, 2, 2.3, 9], [8, 5.5, 1.9, 2.2, 2, 8]], float)
    assert acota_por_abajo(con_cota) and elegir_lambda(curva, con_cota)[0] == un_error_estandar(con_cota)
    plana = np.array([[2, 2.1, 2, 2.05, 2.1, 9], [2.1, 2, 2.1, 2, 2.2, 9], [2, 2.05, 2, 2.1, 2, 8]], float)
    assert not acota_por_abajo(plana)
    k, motivo = elegir_lambda(curva, plana)
    assert "codo" in motivo and k <= un_error_estandar(plana)
