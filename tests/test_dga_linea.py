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
    if "Q_LA" not in p and "escala_Q_LA" not in p:
        pytest.skip("calibración anterior a Q_LA")
    m = ev.modelo(p, hasta="C-MOL")
    if "escala_Q_LA" in p:   # cada día: aportes + caudal hidráulico de la descarga = caudal diario medido × escala
        qla = dict(ev.caudal_la_diario())
        qh = dict((h, float(q)) for h, q in m["descarga"]["Q_hid_t"])
        qt = {k: dict((h, float(q)) for h, q in a["Q_t"]) for k, a in m["aportes"].items() if "Q_t" in a}
        for h in qla:
            suma = sum(qt[k][h] if k in qt else float(a["Q"]) for k, a in m["aportes"].items())
            assert abs(suma + qh[h] - float(p["escala_Q_LA"]) * qla[h]) < 1e-9, h
        p["Q_LA"] = float(p["escala_Q_LA"]) * qla[0.0]
    else:
        q_hid = max(float(x["Q"]) for x in ev.serie_descarga(p))
        suma = sum(float(a["Q"]) for a in m["aportes"].values())
        assert abs(suma + q_hid - p["Q_LA"]) < 1e-9
    if "Q_SF" in p:
        assert 0.5 * p["Q_SF"] <= float(m["aportes"]["DESC"]["Q"]) <= p["Q_SF"]
