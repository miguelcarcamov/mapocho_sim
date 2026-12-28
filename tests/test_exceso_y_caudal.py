"""El aporte del derrame se mide contra el río sin derrame y con el caudal de cada día.

Regresión de la auditoría del 25-12-2026. Hasta la versión 2026.12.25.2 la masa al mar usaba el caudal del primer
día y restaba la concentración inicial, aunque el río Molina bajó de 13 a 3,6 m³/s y el fondo subió con esa baja.
Sin ninguna pérdida «llegaban» 577 t al mar de 561 t descargadas.
"""
import copy
import json
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import calibrar as C                                # noqa: E402
from riosim.red import ESPECIES, Red                # noqa: E402

MN = ESPECIES.index("mn")
CAL = json.loads((RAIZ / "data/calibracion.json").read_text())
DATOS = json.loads((RAIZ / "web/datos.json").read_text())


def modelo_variable(k=0.0):
    """Dos aportes: uno sucio y constante, otro limpio que baja a la tercera parte."""
    return dict(nodos={"A": {}, "B": {}, "C": {}},
                tramos=[dict(id="ab", de="A", a="B", pendiente=.01, largo_m=8000.0),
                        dict(id="bc", de="B", a="C", pendiente=.005, largo_m=12000.0)],
                aportes={"A": dict(Q=3.0, comp=dict(mn=1.0)),
                         "B": dict(Q=12.0, comp=dict(mn=.05), Q_t=[[0, 12.0], [20, 8.0], [40, 4.0]])},
                descarga=dict(nodo="A", serie=[dict(inicio_h=10, fin_h=30, Q=.2, comp=dict(mn=1000.0))]),
                decaimiento=dict(mn=k), dx=200.0, horas=90, salida_min=10, lote=1)


@pytest.mark.parametrize("k", [0.0, 0.1])
def test_masa_que_sale_contra_el_balance_exacto(k):
    m = modelo_variable(k)
    red, red0 = Red(m), Red(C.modelo_sin_descarga(m))
    t, y, i = red.simular()
    _, y0, i0 = red0.simular()
    exacta = (i["balance"]["sale"] - i0["balance"]["sale"])[0, MN] / 1000
    exceso = y["bc"][:, :, MN, -1] - y0["bc"][:, :, MN, -1]
    masa = C.masa_acumulada(C.caudal_en(red, "bc", t), exceso, 600.0)[-1, 0]
    vertida = .2 * 1000 * 20 * 3600 / 1000
    assert masa == pytest.approx(exacta, rel=5e-3)
    assert masa <= vertida * 1.001
    if k == 0:
        # Hidráulica cuasi permanente: al cambiar el caudal se conserva la concentración y cambia el volumen del
        # tramo, así que una parte de la masa en tránsito desaparece. Aquí se pierde un 3,6 %.
        assert .95 * vertida < masa
        # la cuenta antigua (caudal inicial y concentración inicial) no cierra ni de lejos
        vieja = float(15.2 * (y["bc"][:, 0, MN, -1] - y["bc"][0, 0, MN, -1]).sum() * 600 / 1000)
        assert vieja > 1.05 * masa


def test_el_rio_sin_descarga_no_recibe_masa():
    m = modelo_variable()
    _, _, i = Red(C.modelo_sin_descarga(m)).simular()
    q = 3 * 1.0 * 90 * 3600 + .05 * (12 * 20 + 8 * 20 + 4 * 50) * 3600
    assert i["balance"]["entra"][0, MN] - i["balance"]["descarga"][0, MN] == pytest.approx(q, rel=1e-9)
    assert m["descarga"]["serie"][0]["Q"] == .2                # no modifica el modelo que recibe


@pytest.mark.parametrize("especie", ["mn", "cu"])
def test_al_mar_no_llega_mas_de_lo_vertido(especie):
    m = CAL["mar"][especie]
    for p in ("p05", "p50", "p95", "mejor"):
        assert 0 <= m["kg_mar"][p] <= m["kg_mar_sin_perdida"][p] <= m["kg_descargado"][p]


def test_el_fondo_cambia_con_el_caudal():
    jm = CAL["bandas"]["RM-LA"]["mn"]
    assert len(jm["fondo"]) == len(jm["p50"]) == len(CAL["t_h"])
    assert jm["fondo"][0] == pytest.approx(jm["p50"][0], rel=.02)
    assert jm["fondo"][-1] > 1.5 * jm["fondo"][0]
    for b in CAL["bandas"].values():                             # la descarga suma, nunca resta
        for e in ("mn", "so4"):
            f, v = np.array(b[e]["fondo"]), np.array(b[e]["p50"])
            assert np.all(v >= .97 * f)


def test_episodios_con_composicion_medida():
    for k, p in DATOS["presets"].items():
        for e in ("mn", "cu", "so4", "Q_ls", "duracion_h"):
            assert p[e]["v"] > 0, (k, e)
    pls, neu = DATOS["presets"]["pls"], DATOS["presets"]["neutralizada"]
    assert pls["ph"]["v"] < neu["ph"]["v"] and pls["cu"]["v"] > neu["cu"]["v"]
    assert pls["duracion_h"]["v"] == 48


@pytest.mark.skipif(shutil.which("node") is None, reason="node no está instalado")
def test_el_navegador_usa_el_mismo_fondo_y_caudal():
    m = modelo_variable(.1)
    m.pop("lote")
    out = json.loads(subprocess.run(["node", "-e", """
      const r=require(process.argv[1]),m=JSON.parse(require('fs').readFileSync(0,'utf8'));
      const S=r.simular(m),F=r.simular(r.sinDescarga(m)),n=S.h.bc.nx,g=X=>X.t_h.map((_,k)=>X.c.bc[(k*r.ESPECIES.length+2)*n+n-1]);
      console.log(JSON.stringify({s:g(S),f:g(F),q:S.t_h.map(t=>S.caudal('bc',t))}))""", str(RAIZ / "web/riosim.js")],
        input=json.dumps(m), capture_output=True, text=True, check=True).stdout)
    t, y, _ = Red(m).simular()
    _, y0, _ = Red(C.modelo_sin_descarga(m)).simular()
    assert np.allclose(out["s"], y["bc"][:, MN, -1], rtol=1e-9)
    assert np.allclose(out["f"], y0["bc"][:, MN, -1], rtol=1e-9)
    assert np.allclose(out["q"], C.caudal_en(Red(m), "bc", t)[:, 0])


def test_el_flujo_al_mar_usa_el_caudal_de_cada_hora_y_el_exceso(monkeypatch):
    """Los campos del mar reciben caudal de la hora × (concentración − río sin descarga a esa hora).

    Hasta el 25-12-2026 el flujo que alimentaba la deriva usaba el caudal del primer día y restaba la primera
    concentración de la serie, así que contaba como derrame la subida natural del fondo cuando bajó el caudal."""
    import types
    visto = {}
    falso = types.ModuleType("ponderar")
    falso.guardar_flujo = lambda th, flujos, mejor: visto.update(th=th, flujos=flujos, mejor=mejor)
    falso.ponderar = lambda ev: None
    monkeypatch.setitem(sys.modules, "ponderar", falso)
    q = np.array([[10.0, 20.0], [30.0, 40.0], [5.0, 6.0]])               # m³/s por hora y miembro
    exceso = np.zeros((3, 2, len(ESPECIES)))
    exceso[:, :, MN] = [[1.0, 2.0], [3.0, 4.0], [-0.5, 0.0]]            # mg/L sobre el río sin descarga
    C.campos_mar(None, np.array([0.0, 1.0, 2.0]), q, exceso, 0)
    assert set(visto["flujos"]) == {"mn", "cu", "so4"}
    assert np.allclose(visto["flujos"]["mn"], q * exceso[:, :, MN] / 1000.0)   # kg/s
    assert np.allclose(visto["flujos"]["cu"], 0.0)


def test_el_codigo_del_mar_no_usa_el_caudal_del_primer_dia():
    fuente = (RAIZ / "scripts/calibrar.py").read_text(encoding="utf-8")
    assert "q_out" not in fuente
    assert fuente.count("sin_descarga=True") >= 3      # bandas, masa al mar y campos del mar
