"""Ajuste del final del evento (scripts/ajuste_cierre.py): solo actúa después del cese informado del 20-12 y no usa las
lecturas del 25-12, que permiten comprobar la proyección."""
import json
import sys
from pathlib import Path

import numpy as np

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


def test_la_lectura_de_hoy_no_entra_al_ajuste():
    obs = Z.observaciones(Evento(RAIZ))
    hoy = [o for o in obs if o["grupo"] == "hoy"]
    limite = horas(Evento(RAIZ).t0, "2026-12-25", "00:00")
    assert [(o["h"] - limite, o["medido"]) for o in hoy] == [(7, 0.693), (19, 0.601)]
    assert all(o["h"] < limite for o in obs if o["grupo"] in Z.GRUPOS)
    e = np.zeros((len(obs), 3))
    e[[i for i, o in enumerate(obs) if o["grupo"] == "hoy"]] = 9.0
    assert np.allclose(Z.puntaje(obs, e), 0.0)                        # un error enorme hoy no mueve el puntaje


def test_el_conjunto_trae_los_parametros_del_ajuste():
    M = len(CAL["conjunto"]["k_mn"])
    for k, r in Z.RANGOS.items():
        v = np.asarray(CAL["conjunto"][k], float)
        assert len(v) == M and np.all((v >= r["min"] * 0.999) & (v <= r["max"] * 1.001))
        assert np.allclose(v, AJ["conjunto"][k], rtol=2e-3)
    assert AJ["puntaje"]["con_ajuste"] < AJ["puntaje"]["sin_ajuste"]
