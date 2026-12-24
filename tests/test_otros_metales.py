"""Otros metales estimados con el Mn de la descarga (#13)."""
import pytest

from riosim.evento import Evento


@pytest.fixture(scope="module")
def om():
    return Evento().otros_metales()


def test_siguen_a_la_descarga(om):
    """Zn, Cd y Ni mantienen su cociente con el Mn de SF-VTO a RM-LA; As, Mo, Pb y Fe crecen aguas abajo
    (tienen otras fuentes en el camino) y no se estiman."""
    for m in ("zn", "cd", "ni"):
        assert om[m]["conservativo"], m
    for m in ("as", "mo", "pb", "fe"):
        assert not om[m]["conservativo"], m
        assert om[m]["deriva"]["RM-LA"] > 1.5, m


def test_cocientes_dentro_de_su_dispersion(om):
    for m, x in om.items():
        assert x["p25"] <= x["r"] <= x["p75"], m
        assert x["n"] >= 8, m
        lo, hi = x["deriva_ic"]
        assert lo <= x["deriva"]["RM-LA"] <= hi, m


def test_razones_del_ph_no_cambian():
    """La química del pH (#60) sigue usando Al y Fe por ΔSO₄ en SF-VTO, con los mismos valores."""
    r = Evento().razones_metales()
    assert r["al"] == pytest.approx(0.0743863, rel=1e-6) and r["n_al"] == 24
    assert r["fe"] == pytest.approx(0.0099508, rel=1e-5) and r["n_fe"] == 24
