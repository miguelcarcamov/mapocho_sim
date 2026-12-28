"""Ajuste del final del evento (scripts/ajuste_cierre.py): solo actúa después del cese informado del 20-12 y deja fuera casi
todas las lecturas de la SISS en San Enrique, que permiten comprobar la proyección."""
import json
import sys
from pathlib import Path

import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import ajuste_cierre as Z                 # noqa: E402
from riosim.evento import Evento, horas   # noqa: E402

CAL = json.loads((RAIZ / "data/calibracion.json").read_text())
AJ = json.loads((RAIZ / "data/ajuste_cierre.json").read_text())


def _residual(ev, con):
    p = dict(ev.cfg["fijos"], **{k: v for k, v in CAL["mejor"].items() if con or k not in Z.RANGOS})
    q = next(f["q"] for f in ev.fuentes_descarga({k: np.asarray([v], float) for k, v in p.items()}) if f["nombre"] == "residual")
    return np.array([float(np.asarray(q(h)).ravel()[0]) for h in range(int(ev.cfg["horas"]))])


def test_nada_cambia_antes_del_cese():
    ev = Evento(RAIZ)
    sin, con = _residual(ev, False), _residual(ev, True)
    tc = horas(ev.t0, *ev.cfg["cierre"]["desde"].split("T"))
    antes = np.arange(len(sin)) + 0.5 <= tc
    assert np.array_equal(sin[antes], con[antes])
    cola = con[~antes]
    assert np.all(np.diff(cola) < 0)                                  # después del cese el aporte solo baja
    tau, tau_dic = CAL["mejor"]["cierre_tau_h"], CAL["mejor"]["residual_tau_h"]
    assert np.allclose(cola[1:] / cola[:-1], np.exp(-1 / tau - 1 / tau_dic))


def test_las_lecturas_de_prueba_no_entran_al_ajuste():
    """Solo la lectura de la SISS del 24-12 a las 12:00 entró al ajuste. Las demás, del 23 al 27-12, comprueban la proyección."""
    ev = Evento(RAIZ)
    obs = Z.observaciones(ev)
    esperadas = [("2026-12-23", "07:00", .95), ("2026-12-23", "19:00", .921), ("2026-12-24", "07:00", .828), ("2026-12-24", "09:00", .8222),
                 ("2026-12-25", "07:00", .693), ("2026-12-25", "19:00", .601), ("2026-12-27", "07:00", .47)]
    prueba = sorted((o["h"], o["medido"]) for o in obs if o["grupo"] == "prueba")
    assert prueba == [(horas(ev.t0, f, h), v) for f, h, v in esperadas]
    e = np.zeros((len(obs), 3))
    e[[i for i, o in enumerate(obs) if o["grupo"] == "prueba"]] = 9.0
    assert np.allclose(Z.puntaje(obs, e), 0.0)                        # un error enorme en ellas no mueve el puntaje


def test_la_comparacion_con_las_lecturas_corresponde_a_la_simulacion_vigente():
    """data/ajuste_cierre.json se evalúa con los mismos caudales y parámetros que las bandas publicadas (--evaluar)."""
    ev = Evento(RAIZ)
    assert AJ["caudales_hasta"] == ev.dga_linea[-1]["fecha_hora"]
    mn = CAL["bandas"]["C-ARR"]["mn"]
    filas = [f for f in AJ["observaciones"] if f["grupo"] == "prueba"]
    assert len(filas) == 7      # seis hasta el 26 y la lectura del 27 a las 07:00
    for f in filas:
        i = int(f["h"]); w = f["h"] - i
        for k, q in enumerate(("p05", "p50", "p95")):
            assert f["despues"][k] == pytest.approx(mn[q][i] * (1 - w) + mn[q][min(i + 1, len(mn[q]) - 1)] * w, rel=.03)
    c = AJ["comprobacion"]
    assert c["n"] == 7 and 1 < c["razon"][0] < c["razon"][1] < 2      # el modelo queda sobre la SISS, menos del doble
    assert c["laboratorio"][0]["razon"] == pytest.approx(1.40, abs=.02)   # y el laboratorio también, ese mismo día
    assert abs(c["mitad_modelo_d"] / c["mitad_medida_d"] - 1) < .30   # la rapidez con que baja, dentro de un 30 %
    # (17 % con seis lecturas; 25 % al sumar la del 27, que el modelo sobrestima en 7 %):
    # con una sola exponencial después del cese, el modelo baja algo más rápido que la SISS (validacion.js lo dice)


def test_el_conjunto_trae_los_parametros_del_ajuste():
    M = len(CAL["conjunto"]["k_mn"])
    for k, r in Z.RANGOS.items():
        v = np.asarray(CAL["conjunto"][k], float)
        assert len(v) == M and np.all((v >= r["min"] * 0.999) & (v <= r["max"] * 1.001))
        assert np.allclose(v, AJ["conjunto"][k], rtol=2e-3)
    assert AJ["puntaje"]["con_ajuste"] < AJ["puntaje"]["sin_ajuste"]
