"""Verificación del modelo de red. Los escenarios 'Cajón' y 'Lampa' de la
versión 1 quedan aquí como casos de prueba."""
import numpy as np
import pytest

from riosim.red import ESPECIES, ErrorRed, Red
from riosim.quimica import ph_desde_alk_dic


@pytest.mark.parametrize("nodo", ["MA-1", "LA-1"])   # Cajón del Maipo, Estero Lampa
def test_balance_de_masa_exacto(maipo, nodo):
    red = Red(maipo(nodo))
    _, _, info = red.simular()
    b = info["balance"]
    # masa final = inicial + lo que entró - lo que salió, para cada especie
    err = b["masa"] - (b["masa0"] + b["entra"] - b["sale"])
    escala = np.maximum(np.abs(b["masa0"]) + np.abs(b["entra"]), 1.0)
    assert np.all(np.abs(err) / escala < 1e-10), dict(zip(ESPECIES, err))
    # el Mn (fondo cero) que entró es exactamente el del derrame
    i = ESPECIES.index("mn")
    assert b["descarga"][i] == pytest.approx(0.01 * 600 * 500.0, rel=1e-9)


def test_continuidad_de_caudal(maipo):
    red = Red(maipo("MA-1"))
    for t in red.tramos:
        n = t["de"]
        esperado = sum(red.h[u["id"]]["Q"] for u in red.llegan[n]) \
            + red.m["aportes"].get(n, {}).get("Q", 0) + (0.01 if n == "MA-1" else 0)
        assert red.h[t["id"]]["Q"] == pytest.approx(esperado)


def test_cajon_el_ph_se_recupera_aguas_abajo(maipo):
    """La pluma se diluye: el pH mínimo sube de MA-2 a MA-5."""
    red = Red(maipo("MA-1"))
    _, c, _ = red.simular()
    a, d = ESPECIES.index("alk"), ESPECIES.index("dic")
    def ph_min(tramo, celda):
        return ph_desde_alk_dic(c[tramo][:, a, celda], c[tramo][:, d, celda]).min()
    minimos = [ph_min("maipo-2", 0), ph_min("maipo-3", 0), ph_min("maipo-5", 0), ph_min("maipo-8", 0)]
    assert minimos[0] < 6.5                       # el derrame sí afecta
    assert all(x < y for x, y in zip(minimos, minimos[1:]))


def test_pulso_contra_solucion_analitica():
    """Un pulso corto en un tramo uniforme llega a x con tiempo medio x/U y
    varianza temporal 2Kx/U^3 (advección-dispersión con fuente instantánea)."""
    lon0, lat0 = -70.5, -33.4
    lon1 = lon0 + 0.5                              # ~46 km
    m = dict(nodos={"A": dict(lon=lon0, lat=lat0), "B": dict(lon=lon1, lat=lat0)},
             tramos=[dict(id="t", de="A", a="B", pendiente=0.004, coords=[[lon0, lat0], [lon1, lat0]])],
             sinuosidad=1.0, dx=100.0, horas=14, salida_min=2,
             aportes={"A": dict(Q=20.0, comp={})},
             descarga=dict(nodo="A", Q=0.001, inicio_h=0, duracion_h=0.05, comp=dict(mn=1e5)))
    red = Red(m)
    t, c, _ = red.simular()
    h = red.h["t"]
    i = int(30_000 / h["dx"])                      # punto a ~30 km
    x = (i + 0.5) * h["dx"]
    s = c["t"][:, ESPECIES.index("mn"), i]
    ts = t * 3600 - 0.5 * 0.05 * 3600              # centro del pulso
    media = (ts * s).sum() / s.sum()
    var = ((ts - media) ** 2 * s).sum() / s.sum()
    assert media == pytest.approx(x / h["U"], rel=0.02)
    assert var == pytest.approx(2 * h["K"] * x / h["U"] ** 3, rel=0.25)


def test_errores_de_topologia(maipo):
    m = maipo("MA-1")
    m["tramos"][0]["a"] = "NO-EXISTE"
    with pytest.raises(ErrorRed, match="no existe"):
        Red(m)
    m = maipo("MA-1")
    m["tramos"].append(dict(id="vuelta", de="MAR", a="MA-1", pendiente=0.001,
                            coords=[[-71.6, -33.6], [-70.3, -33.6]]))
    with pytest.raises(ErrorRed, match="ciclo"):
        Red(m)


def test_cabecera_sin_aporte(maipo):
    m = maipo("MA-1")
    del m["aportes"]["AN-1"]
    with pytest.raises(ErrorRed, match="caudal nulo"):
        Red(m)
