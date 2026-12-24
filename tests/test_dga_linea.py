"""Serie DGA en línea de Los Almendros y su uso en el evento."""
import json
from pathlib import Path

import pytest

from riosim.evento import Evento

RAIZ = Path(__file__).resolve().parents[1]
pytestmark = pytest.mark.skipif(not (RAIZ / "data/dga_linea/los_almendros.csv").exists(), reason="sin datos DGA en línea")


def test_serie_y_meta():
    ev = Evento()
    meta = json.loads((RAIZ / "data/dga_linea/los_almendros.meta.json").read_text())
    assert len(ev.dga_linea) == meta["filas"]
    q = ev.caudal_medido_la("2026-11-24T14:00", "2026-12-19T14:00")
    # la DGA revisó la serie preliminar hacia abajo (24-12-2026): p05 9,7, mediana 15,8, p95 21,6
    assert 5 < q["p05"] < q["mediana"] < q["p95"] < 30


def test_mn_estimado_dentro_del_rango_ajustado():
    ev = Evento()
    est = ev.mn_desde_ce_dga()
    assert est and all(e["min"] < e["mn"] < e["max"] for e in est)


def test_caudales_cierran_en_los_almendros():
    """San Francisco natural + Yerba Loca + Molina + descarga = caudal medido en Los Almendros."""
    ev = Evento()
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    p = {**ev.cfg["fijos"], **cal["mejor"]}
    if "Q_LA" not in p:
        pytest.skip("calibración anterior a Q_LA")
    m = ev.modelo(p, hasta="C-MOL")
    q_hid = max(float(x["Q"]) for x in ev.serie_descarga(p))
    suma = sum(float(a["Q"]) for a in m["aportes"].values())
    assert abs(suma + q_hid - p["Q_LA"]) < 1e-9
    if "Q_SF" in p:
        assert 0.5 * p["Q_SF"] <= float(m["aportes"]["DESC"]["Q"]) <= p["Q_SF"]
