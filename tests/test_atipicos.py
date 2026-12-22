"""Control de calidad por estación: marca sin borrar."""
from datetime import date

from riosim.calidad import Medicion, atipicos


def _m(v, par="mn", ind="="):
    return Medicion(codigo="X", fecha=date(2000, 1, 1), parametro=par, fraccion="total", valor=v, unidad="mg/l", indicador=ind)


def test_limite_informado_como_medicion():
    meds = [_m(0.3) for _ in range(25)] + [_m(0.001), _m(0.05), _m(0.001, ind="<")]
    atipicos(meds)
    assert meds[25].qc and not meds[26].qc and not meds[27].qc


def test_ph_lejos_de_la_mediana():
    meds = [_m(7.5, "ph") for _ in range(25)] + [_m(11.0, "ph"), _m(9.0, "ph")]
    atipicos(meds)
    assert meds[25].qc and not meds[26].qc


def test_pocas_mediciones_no_marca():
    meds = [_m(0.3) for _ in range(5)] + [_m(0.001)]
    atipicos(meds)
    assert not any(m.qc for m in meds)
