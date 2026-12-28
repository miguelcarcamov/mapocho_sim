"""El solver del navegador (web/riosim.js) y el de Python dan lo mismo."""
import json
import shutil
import subprocess
from pathlib import Path

import numpy as np
import pytest

from riosim.quimica import ph_desde_alk_dic
from riosim.red import ESPECIES, Red, comp_descarga

RAIZ = Path(__file__).resolve().parents[1]
pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="node no está instalado")

NODE = """
const r = require(process.argv[1]);
const m = JSON.parse(require('fs').readFileSync(0, 'utf8'));
const out = r.simular(m);
const c = {}; for (const k in out.c) c[k] = Array.from(out.c[k]);
const ph = [[7.5, 1.0, 0.9], [3.0, -0.5, 0.01], [9.0, 2.0, 1.5]].map(([_, a, d]) => r.phDesdeAlkDic(a, d, 12));
process.stdout.write(JSON.stringify({t_h: out.t_h, c, ph, desc: r.compDescarga(4.2, 900, 3, 1500, 0.5)}));
"""


def modelo(horas=8):
    d = json.loads((RAIZ / "web/datos.json").read_text())
    m = dict(d["modelo"], horas=horas, salida_min=10)
    m["descarga"] = dict(nodo=d["nodo_descarga"], Q=0.3, inicio_h=0.5, duracion_h=2.0,
                         comp=comp_descarga(2.5, mn=1000, cu=200, so4=5000))
    return m


def test_paridad_python_js():
    m = modelo()
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    t, c, _ = Red(m).simular()
    assert np.allclose(js["t_h"], t)
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo
    ph_py = [float(ph_desde_alk_dic(a, d, 12)) for a, d in [(1.0, 0.9), (-0.5, 0.01), (2.0, 1.5)]]
    assert np.allclose(js["ph"], ph_py, atol=1e-12)
    assert js["desc"] == pytest.approx(comp_descarga(4.2, 900, 3, 1500, 0.5))


def test_la_pluma_de_mn_llega_a_los_almendros():
    m = modelo(horas=16)        # ~30 km a ~0,9 m/s: unas 9 h de viaje
    t, c, _ = Red(m).simular()
    i = ESPECIES.index("mn")
    fondo = c["map-2"][0, i, 0]
    assert c["map-2"][:, i, 0].max() > 10 * fondo


def test_paridad_con_serie_y_decaimiento():
    m = modelo(horas=10)
    nodo = m["descarga"]["nodo"]
    m["descarga"] = dict(nodo=nodo, factor=1.3, serie=[
        dict(inicio_h=0.5, fin_h=2.0, Q=0.2, comp=comp_descarga(5.0, mn=1400, cu=600)),
        dict(inicio_h=2.0, fin_h=3.5, Q=0.6, comp=comp_descarga(3.0, mn=1000, cu=2200, so4=50000)),
        dict(inicio_h=5.0, fin_h=6.0, Q=0.05, comp=comp_descarga(5.0, mn=1400, cu=600))])
    m["decaimiento"] = dict(mn=0.02, cu=0.15)
    m["geom"] = dict(m.get("geom", {}), fK=0.5)
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    t, c, _ = Red(m).simular()
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo


def test_paridad_con_decaimiento_por_tramo():
    """Un tramo con su propio decaimiento (k_mn_abajo, #9): el navegador lo aplica igual que Python."""
    m = modelo(horas=10)
    m["decaimiento"] = dict(mn=0.05, cu=0.15)
    mitad = len(m["tramos"]) // 2
    m["tramos"] = [dict(t, decaimiento=dict(mn=0.005)) if i >= mitad else t for i, t in enumerate(m["tramos"])]
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    t, c, _ = Red(m).simular()
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo


def test_paridad_con_fondo_que_se_pierde():
    """El fondo que se pierde a lo largo de un tramo (`decaimiento_fondo`, #84): el navegador lo aplica igual que Python,
    con la velocidad del tramo cambiada y un caudal escalonado."""
    m = modelo(horas=10)
    m["decaimiento"] = dict(mn=0.05, cu=0.02)
    mitad = len(m["tramos"]) // 2
    m["tramos"] = [dict(t, decaimiento=dict(cu=0.12), decaimiento_fondo=dict(cu=0.12), f_vel=1.6) if i >= mitad else t
                   for i, t in enumerate(m["tramos"])]
    n = next(iter(m["aportes"]))
    m["aportes"][n] = dict(m["aportes"][n], Q_t=[[4.0, 1.5 * float(m["aportes"][n]["Q"])]])
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    _, c, _ = Red(m).simular()
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo
    sin = dict(m, tramos=[{k: v for k, v in t.items() if k != "decaimiento_fondo"} for t in m["tramos"]])
    _, c2, _ = Red(sin).simular()
    ultimo, cu = m["tramos"][-1]["id"], ESPECIES.index("cu")
    assert c[ultimo][0, cu, -1] < c2[ultimo][0, cu, -1]           # el fondo sí bajó


def test_paridad_con_decaimiento_del_fondo():
    """Tramos donde el fondo de Cu también se pierde (#84): el navegador lo aplica igual que Python."""
    m = modelo(horas=10)
    m["decaimiento"] = dict(mn=0.05, cu=0.01)
    mitad = len(m["tramos"]) // 2
    m["tramos"] = [dict(t, decaimiento_fondo=dict(cu=0.4)) if i >= mitad else t for i, t in enumerate(m["tramos"])]
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    t, c, _ = Red(m).simular()
    cambia = False
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo
    _, c0, _ = Red(dict(m, tramos=[{k: v for k, v in t.items() if k != "decaimiento_fondo"} for t in m["tramos"]])).simular()
    cambia = any(not np.allclose(c0[k], v) for k, v in c.items())
    assert cambia                      # y la clave sí hace algo


def test_paridad_con_multiplicador_de_velocidad():
    """`f_vel` acelera el agua sin cambiar la dispersión: ambos motores deben dar lo mismo."""
    m = modelo(horas=10)
    m["tramos"] = [dict(t, f_vel=1.4) for t in m["tramos"]]
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    _, c, _ = Red(m).simular()
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo
    _, base, _ = Red(modelo(horas=10)).simular()
    assert any(b.shape != c[k].shape or not np.allclose(b, c[k]) for k, b in base.items())   # el factor sí actúa


def test_paridad_con_velocidad_que_cambia_desde_una_hora():
    """`f_vel_desde`: el multiplicador actúa solo desde esa hora, igual en ambos motores."""
    m = modelo(horas=10)
    m["tramos"] = [dict(t, f_vel=1.7, f_vel_desde=5.0) for t in m["tramos"]]
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    t, c, _ = Red(m).simular()
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo
    # antes de esa hora es la red sin multiplicador, salvo el error del paso de tiempo, que depende de la velocidad mayor
    red = Red(dict(m, tramos=[dict(x, f_vel_desde=1e6) for x in m["tramos"]]))
    _, sin, _ = red.simular()
    antes = np.asarray(t) <= 5.0
    assert all(np.abs(c[k][antes] - sin[k][antes]).max() < 1e-3 * sin[k].max() for k in c)
    assert any(np.abs(c[k][~antes] - sin[k][~antes]).max() > 0.1 * sin[k].max() for k in c)
    # con la hora en cero es el multiplicador de siempre
    _, uno, _ = Red(dict(m, tramos=[dict(x, f_vel_desde=0.0) for x in m["tramos"]])).simular()
    _, dos, _ = Red(dict(m, tramos=[{k: v for k, v in x.items() if k != "f_vel_desde"} for x in m["tramos"]])).simular()
    assert all(np.array_equal(uno[k], dos[k]) for k in uno)


def test_paridad_con_caudal_escalonado():
    """Un aporte con caudal que cambia en el tiempo (Q_t): ambos motores recalculan la hidráulica igual."""
    m = modelo(horas=10)
    n = next(iter(m["aportes"]))
    q0 = float(m["aportes"][n]["Q"])
    m["aportes"][n] = dict(m["aportes"][n], Q_t=[[3.0, 2.0 * q0], [6.5, 0.5 * q0]])
    otro = list(m["aportes"])[1]
    m["aportes"][otro] = dict(m["aportes"][otro], carga=True, Q_t=[[4.0, 0.05]],
                              comp=comp_descarga(5.0, mn=1100, cu=300, so4=3000))
    m["decaimiento"] = dict(mn=0.03)
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    t, c, _ = Red(m).simular()
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo
    m2 = dict(m, aportes={k: {q: v for q, v in a.items() if q != "Q_t"} for k, a in m["aportes"].items()})
    _, c2, _ = Red(m2).simular()
    assert any(not np.allclose(c[k], c2[k]) for k in c)    # el escalón cambia el resultado


def test_paridad_con_q_hid_escalonado():
    """La descarga con caudal hidráulico por régimen (Q_hid_t): ambos motores recalculan la hidráulica igual."""
    m = modelo(horas=10)
    m["descarga"] = dict(nodo=m["descarga"]["nodo"], Q_hid=0.3, Q_hid_t=[[0.0, 0.3], [5.0, 0.05]], serie=[
        dict(inicio_h=0.5, fin_h=2.5, Q=0.3, comp=comp_descarga(2.5, mn=1000, cu=200, so4=5000)),
        dict(inicio_h=6.0, fin_h=8.0, Q=0.04, comp=comp_descarga(4.0, mn=800, cu=100, so4=4000))])
    r = subprocess.run(["node", "-e", NODE, str(RAIZ / "web/riosim.js")], input=json.dumps(m),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    t, c, _ = Red(m).simular()
    for tramo, arr in c.items():
        a = np.array(js["c"][tramo]).reshape(arr.shape)
        assert np.allclose(a, arr, rtol=1e-9, atol=1e-12), tramo
    m2 = dict(m, descarga={k: v for k, v in m["descarga"].items() if k != "Q_hid_t"})
    _, c2, _ = Red(m2).simular()
    assert any(not np.allclose(c[k], c2[k]) for k in c)    # el escalón cambia el resultado


QUIM = """
const r = require(process.argv[1]);
const casos = JSON.parse(require('fs').readFileSync(0, 'utf8'));
process.stdout.write(JSON.stringify(casos.map(([ph, dic, cu, so4, al, fe, alk]) => [
  r.alkMineralMeq(ph, dic, cu, so4, al, fe, 12), r.phMineral(alk, dic, cu, so4, al, fe, 12),
  r.phEstado({quimica: {al: 0.07, fe: 0.01}, temperatura_c: 12}, alk, dic, cu, so4, so4)])));
"""


def test_paridad_acidez_mineral():
    """La química con Al, Fe, Cu y HSO₄⁻ (#31) da lo mismo en el navegador, incluido el PLS (I fuera de Davies)."""
    from riosim.quimica import alk_mineral_meq, ph_mineral
    casos = [(2.7, 0.0, 2500, 45000, 3300, 450, -40.0), (4.2, 0.1, 150, 3000, 200, 30, 0.5),
             (5.5, 0.4, 20, 800, 40, 5, 1.2), (7.4, 1.1, 2, 150, 0, 0, 0.9), (6.0, 0.6, 0, 0, 0, 0, 0.3)]
    r = subprocess.run(["node", "-e", QUIM, str(RAIZ / "web/riosim.js")], input=json.dumps(casos),
                       capture_output=True, text=True, check=True)
    js = json.loads(r.stdout)
    for (ph, dic, cu, so4, al, fe, alk), (a_js, ph_js, est_js) in zip(casos, js):
        assert a_js == pytest.approx(float(alk_mineral_meq(ph, dic, cu, so4, al, fe, 12)), rel=1e-12, abs=1e-12)
        assert ph_js == pytest.approx(float(ph_mineral(alk, dic, cu, so4, al, fe, 12)), abs=1e-12)
        assert est_js == pytest.approx(float(ph_mineral(alk, dic, cu, so4, 0.07 * so4, 0.01 * so4, 12)), abs=1e-12)
