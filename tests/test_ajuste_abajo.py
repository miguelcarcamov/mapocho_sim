"""Ajuste del Mapocho bajo Los Almendros (scripts/ajuste_abajo.py): los parámetros solo actúan donde deben y las cifras
publicadas salen de los archivos de la corrida."""
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(RAIZ / "scripts"), str(RAIZ / "scripts/contraste")]
import ajuste_abajo as A                  # noqa: E402
from riosim.evento import Evento, horas   # noqa: E402

CAL = json.loads((RAIZ / "data/calibracion.json").read_text())
AJ = json.loads((RAIZ / "data/ajuste_abajo.json").read_text())
BAJO = tuple(A.RANGOS)


def _p(ev, con):
    p = dict(ev.cfg["fijos"], **{k: v for k, v in CAL["mejor"].items() if con or k not in BAJO})
    return {k: np.asarray([v], float) for k, v in p.items()}


def test_los_parametros_solo_valen_en_el_mapocho_bajo_los_almendros():
    ev = Evento(RAIZ)
    sin, con = ev.modelo(_p(ev, False), lote=1), ev.modelo(_p(ev, True), lote=1)
    arriba, cambiados = set(ev.cfg["tramos_fU"]), []
    for a, b in zip(sin["tramos"], con["tramos"]):
        if a["id"] in arriba or a["id"].startswith("my-"):
            assert a == b                                          # ni río arriba ni el Maipo cambian
            continue
        cambiados.append(a["id"])
        assert float(b["f_vel"][0]) == CAL["mejor"]["fU_bajo"]
        assert b["f_vel_desde"] == horas(ev.t0, "2026-12-19", "00:00")       # desde el cierre de las bocatomas
        # la pérdida de Cu actúa igual sobre el cobre de la descarga y sobre el natural
        assert float(b["decaimiento"]["cu"][0]) == float(b["decaimiento_fondo"]["cu"][0]) == CAL["mejor"]["k_cu_bajo"]
        # la pérdida de Mn es la de la calibración: el tramo no trae una propia o es la misma
        assert np.array_equal(b["decaimiento"].get("mn", con["decaimiento"]["mn"]), a.get("decaimiento", {}).get("mn", sin["decaimiento"]["mn"]))
    assert cambiados
    for nodo in ("COL", "ZAN", "MAI", "PUA", "C-ARR"):
        assert np.allclose(con["aportes"][nodo]["Q"], sin["aportes"][nodo]["Q"])


def test_el_caudal_del_modelo_coincide_con_el_aforo_de_rinconada_de_maipu():
    """El caudal bajo el Zanjón, sin ajustar, queda a menos de 10 % del que mide la DGA (mediana de cada día)."""
    import caudal_rinconada as Q
    r = Q.comparar(Evento(RAIZ), CAL)
    assert r["dias"] >= 25 and abs(r["razon"] - 1) < 0.10
    guardado = json.loads((RAIZ / "data/contraste_caudal_rinconada.json").read_text())
    assert np.isclose(guardado["razon"], r["razon"], rtol=1e-6)


def test_el_conjunto_trae_los_parametros_dentro_de_su_rango():
    assert set(BAJO) == {k for k in CAL["conjunto"] if k.endswith("_bajo")}      # no quedan restos de un ajuste anterior
    M = len(CAL["conjunto"]["k_mn"])
    for k, r in A.RANGOS.items():
        v = np.asarray(CAL["conjunto"][k], float)
        assert len(v) == M and np.all((v >= r["min"] * 0.999) & (v <= r["max"] * 1.001))
        assert np.allclose(CAL["conjunto"][k], AJ["conjunto"][k], rtol=2e-3)     # calibracion.json guarda el conjunto redondeado


def test_error_y_puntaje_por_grupos():
    obs = [dict(grupo="mn_merc", medido=1.0), dict(grupo="mn_merc", medido=1.0), dict(grupo="cu_merc", medido=2.0)]
    z = np.array([[10.0, 1.0], [1.0, 1.0], [2.0, 20.0]])
    e = A.errores(obs, z)
    assert np.allclose(e, [[1, 0], [0, 0], [0, 1]])
    # cada grupo pesa lo mismo: (media(1,0) + 0)/2 y (0 + 1)/2
    assert np.allclose(A.puntaje(obs, e), np.sqrt([0.25, 0.5]))
    assert np.allclose(A.puntaje(obs, e, sin_grupo="cu_merc"), np.sqrt([0.5, 0.0]))
    assert np.allclose(A.puntaje(obs, e, sin_obs=(0,)), np.sqrt([0.0, 0.5]))


def test_el_ajuste_no_usa_las_muestras_del_maipo_ni_datos_de_hoy():
    """El Maipo bajo es la prueba independiente y la lectura oficial del 25-12 no entra al cálculo."""
    assert {o["punto"] for o in AJ["observaciones"]} <= {"MERC", "C-ARR", "PFA", "EBAJO"}
    assert max(o["fecha"] for o in AJ["observaciones"]) <= "2026-12-23"
    assert all(o["en_calibracion"] == (o["grupo"] == "mn_prensa") for o in AJ["observaciones"])


def test_el_contraste_publicado_corresponde_a_la_calibracion_vigente():
    import build
    import terceros_abajo as T
    guardado = json.loads((RAIZ / "data/contraste_terceros_abajo.json").read_text())
    assert guardado["huella"] == build.huella_calibracion()
    nuevo = T.comparar(Evento(RAIZ), CAL)
    for e in ("mn", "cu"):
        assert np.allclose(nuevo["maipo"][e]["modelo"], guardado["vigente"]["maipo"][e]["modelo"])
        assert nuevo["maipo"][e]["n"] == 6
    assert nuevo["dentro"] == guardado["vigente"]["dentro"]


def test_cobre_decantado_compara_con_la_muestra_rio_abajo_mas_cercana_en_hora():
    from riosim.observaciones import cobre_decantado
    ms = [dict(km=91, fecha="2026-12-21", hora="05:45", mn=5.0, cu=1.0),      # 0,2 frente a 1,0: decantó
          dict(km=119, fecha="2026-12-21", hora="06:00", mn=2.0, cu=2.0),
          dict(km=119, fecha="2026-12-21", hora="20:00", mn=2.0, cu=0.2),     # más lejos en hora: no se usa
          dict(km=91, fecha="2026-12-22", hora="05:45", mn=5.0, cu=1.0),      # sin muestra río abajo ese día
          dict(km=91, fecha="2026-12-21", hora="06:10", mn=1.0, cu=0.6),      # 0,6 frente a 1,0: no llega a la mitad
          dict(km=91, fecha="2026-12-21", hora="06:10", mn=1.0, cu=None)]     # sin cobre medido
    r = cobre_decantado(ms)
    assert [x[2] for x in r] == [True, False, False, False, False, False]
    assert np.isclose(r[0][0], 0.2) and np.isclose(r[0][1], 1.0) and r[3][1] is None and r[5][0] is None


def test_la_muestra_decantada_se_informa_y_no_entra_al_puntaje():
    fuera = [o for o in AJ["observaciones"] if o.get("decantada")]
    assert [(o["especie"], o["punto"], o["fecha"], o["hora"]) for o in fuera] == [("cu", "MERC", "2026-12-21", "05:45")]
    assert AJ["grupos"]["cu_merc"]["antes"]["n"] == sum(o["grupo"] == "cu_merc" for o in AJ["observaciones"]) - 1
    obs = [dict(grupo="cu_merc", medido=1.0), dict(grupo="cu_merc", medido=1.0, decantada=dict(cociente=0.1, cociente_rio_abajo=1.0))]
    assert np.allclose(A.puntaje(obs, A.errores(obs, np.array([[1.0], [100.0]]))), 0)


def test_el_contraste_con_los_canales_corresponde_a_la_calibracion_vigente():
    import build
    guardado = json.loads((RAIZ / "data/contraste_canales_dga.json").read_text())
    assert guardado["huella"] == build.huella_calibracion()
    fuera = {(f["lugar"], f["fecha"]) for f in guardado["vigente"]["filas"] if f["decantada"]}
    assert fuera == {("Las Mercedes", "2026-12-07"), ("Las Manresas", "2026-12-09")}
    # ninguna de estas muestras está en el ajuste
    assert not {(o["fecha"], o["hora"], o["medido"]) for o in AJ["observaciones"]} & {(f["fecha"], f["hora"], f["medido"]) for f in guardado["vigente"]["filas"]}


def test_los_ajustes_descartados_estan_en_los_tres_idiomas():
    d = json.loads((RAIZ / "data/ajuste_abajo_pruebas.json").read_text())
    assert [b["id"] for b in d["pruebas"]] == ["A", "B", "C", "D", "E", "F", "G"]
    assert all(b[k] for b in d["pruebas"] for k in ("que", "que_en", "que_pt", "motivo", "motivo_en", "motivo_pt"))


def test_los_parametros_del_maipo_solo_valen_en_el_maipo():
    """#144: fU_maipo y k_cu_maipo cambian solo los tramos my-; k_cu_maipo no toca la pérdida del fondo."""
    ev = Evento(RAIZ)
    p = _p(ev, True)
    sin = ev.modelo(p, lote=1)
    con = ev.modelo({**p, "fU_maipo": np.asarray([1.7]), "k_cu_maipo": np.asarray([0.03]), "fK_maipo": np.asarray([4.0])}, lote=1)
    for a, b in zip(sin["tramos"], con["tramos"]):
        if not a["id"].startswith("my-"):
            assert a == b
        else:
            assert float(b["f_vel"][0]) == 1.7 and float(b["decaimiento"]["cu"][0]) == 0.03 and float(b["f_K"][0]) == 4.0
            assert a.get("decaimiento_fondo") == b.get("decaimiento_fondo")
