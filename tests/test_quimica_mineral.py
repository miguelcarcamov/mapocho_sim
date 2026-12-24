"""Química con acidez mineral (#31): Al, Fe(III) y Cu(II) se hidrolizan según el pH y el HSO₄⁻ cuenta."""
import numpy as np
import pytest

from riosim.quimica import METALES, alk_mineral_meq, oh_unidos, ph_mineral


def test_monotona_en_ph():
    ph = np.linspace(1, 12, 800)
    a = alk_mineral_meq(ph, 0.5, cu=200, so4=45000, al=3000, fe=400, T_c=12)
    assert np.all(np.diff(a) > 0)        # la bisección encuentra un único pH


@pytest.mark.parametrize("ph", [2.5, 3.3, 4.2, 5.0, 5.8, 6.7, 7.6, 8.5])
def test_ida_y_vuelta(ph):
    args = (0.4, 150, 20000, 1500, 200)
    assert float(ph_mineral(alk_mineral_meq(ph, *args, T_c=12), *args, T_c=12)) == pytest.approx(ph, abs=1e-9)


def test_solubilidad_del_aluminio():
    """Con Al(OH)₃ amorfo, el Al disuelto en el río del evento: ~11 mg/L a pH 4,8 y ~0,3 a 5,7 (SMA, RM-LA)."""
    for ph, lo, hi in [(4.8, 5, 30), (5.7, 0.1, 1.0)]:
        h = 10.0 ** -ph
        _, z, logb, logks = METALES["al"]
        disuelto = 10.0 ** logks * h ** z * (1 + sum(10.0 ** b / h ** (j + 1) for j, b in enumerate(logb))) * 26982
        assert lo < disuelto < hi


def test_oh_unidos_al_precipitar():
    """Sobre pH 6 el Al está como Al(OH)₃: 3 OH por Al; a pH 2 casi nada."""
    tot = 1e-3
    assert float(oh_unidos(10.0 ** -7, tot, "al")) == pytest.approx(3 * tot, rel=0.02)
    assert float(oh_unidos(10.0 ** -2, tot, "al")) < 0.01 * tot


def test_mezcla_con_aluminio():
    """Mezclar agua ácida con Al y agua de río: el Al disuelto precipita y libera H⁺ (es acidez), y fija el pH
    de la mezcla en la meseta del Al(OH)₃, ~4–5, en un rango amplio de diluciones."""
    acido = dict(ph=3.0, dic_mmol=0.0, cu=300, so4=8000, al=600, fe=80)
    rio = dict(ph=7.6, dic_mmol=1.0, cu=0.01, so4=100, al=0, fe=0)

    def mezcla(w, con_al=True):
        a = acido if con_al else dict(acido, al=0)
        m = {k: w * a[k] + (1 - w) * rio[k] for k in ("dic_mmol", "cu", "so4", "al", "fe")}
        alk = w * alk_mineral_meq(**a, T_c=12) + (1 - w) * alk_mineral_meq(**rio, T_c=12)
        return float(ph_mineral(alk, m["dic_mmol"], m["cu"], m["so4"], m["al"], m["fe"], T_c=12))

    for w in (0.01, 0.02, 0.05):
        assert 3.0 < mezcla(w) < 7.6
        assert mezcla(w) < mezcla(w, con_al=False)
    assert all(3.8 < mezcla(w) < 5.2 for w in (0.02, 0.05))


def test_evento_fondo_da_el_ph_medido():
    """La alcalinidad de fondo incluye los metales y el HSO₄⁻: el pH de la fuente sola es el medido."""
    from riosim.evento import Evento
    from riosim.red import ESPECIES
    ev = Evento()
    for k in ev.cfg["aportes"]:
        f = ev.fondo(k)
        y = np.array([[f[s] for s in ESPECIES]])
        assert float(ev.ph(y)[0]) == pytest.approx(f["ph"], abs=1e-6), k
