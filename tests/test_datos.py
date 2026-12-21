"""Lectura de la base DGA, control de calidad y resúmenes."""
from datetime import date
from pathlib import Path

import pytest

from riosim.calidad import Medicion, alcalinidad_meq, control, resumen
from riosim.dga import gms, lee
from riosim.quimica import alk_dic_desde_ph_pco2, dic_desde_ph_alk, ph_desde_alk_dic

FIX = Path(__file__).parent / "fixtures"


def test_lee_base_nacional():
    meds, est = lee(FIX / "dga_muestra.csv")
    assert est["05722002"]["lat"] == pytest.approx(-(33 + 22 / 60 + 14 / 3600))
    assert est["05722002"]["lon"] == pytest.approx(-(70 + 27 / 60 + 4 / 3600))
    # el código 9912 (cobalto) no se usa; el 8284 sin nombre es Mn disuelto
    assert len(meds) == 6
    mn = [m for m in meds if m.parametro == "mn"]
    assert mn[0].fraccion == "disuelto" and mn[0].valor == 2.17 and not mn[0].qc


def test_ph_imposible_queda_marcado_no_borrado():
    meds, _ = lee(FIX / "dga_muestra.csv")
    ph = [m for m in meds if m.parametro == "ph"]
    malo = [m for m in ph if m.valor == 686.0]
    assert len(malo) == 1 and "rango físico" in malo[0].qc
    assert sum(not m.qc for m in ph) == 2


def test_censurado_se_conserva_y_el_resumen_lo_declara():
    meds, _ = lee(FIX / "dga_muestra.csv")
    cu = [m for m in meds if m.parametro == "cu"]
    assert cu[0].censurado and cu[0].valor == 0.01
    r = resumen(cu)
    assert r["n_cens"] == 1 and r["cota_superior"] and r["max_detectado"] is None


def test_unidad_inesperada_se_marca():
    m = control(Medicion("x", date(2020, 1, 1), "so4", "", 100.0, "µS/cm"))
    assert "unidad" in m.qc


def test_alcalinidad():
    caco3 = Medicion("x", date(2020, 1, 1), "alcalinidad", "", 50.04, "mg/l")
    hco3 = Medicion("x", date(2020, 1, 1), "bicarbonato", "", 61.02, "mg/l")
    assert alcalinidad_meq(caco3) == pytest.approx(1.0)
    assert alcalinidad_meq(hco3) == pytest.approx(1.0)


def test_gms():
    assert gms("332214.0") == pytest.approx(33.370555, abs=1e-6)


@pytest.mark.parametrize("ph", [4.5, 6.0, 7.3, 8.4])
def test_quimica_ida_y_vuelta(ph):
    alk = 1.2
    assert ph_desde_alk_dic(alk, dic_desde_ph_alk(ph, alk, 12), 12) == pytest.approx(ph, abs=1e-6)
    a, d = alk_dic_desde_ph_pco2(ph, 1e-3, 12)
    assert ph_desde_alk_dic(a, d, 12) == pytest.approx(ph, abs=1e-6)


def test_ph_de_agua_pura_saturada_de_co2_atmosferico():
    # pCO2 actual ~10^-3.4 atm: el agua de lluvia queda en pH ~5,6
    a, d = alk_dic_desde_ph_pco2(5.6, 10**-3.4, 25)
    assert abs(a) < 0.01
