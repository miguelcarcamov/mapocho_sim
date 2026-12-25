"""Ponderación de los campos en el mar (#63), con una respuesta de deriva sintética (sin OpenDrift)."""
import json
import sys
from pathlib import Path

import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts/mar"))
import ponderar as PM  # noqa: E402


class EvFalso:
    def __init__(self, k=(0.0, 0.0), H=(5.0, 5.0)):
        self.cfg = dict(mar_deriva=dict(espesor_m=list(H), semilla=1, nota="prueba",
                                        remocion_dia={e: list(k) for e in ("mn", "cu", "so4")},
                                        umbral_mg_L={e: 1e-6 for e in ("mn", "cu", "so4")}),
                        otros_metales=dict(simulables=[]))

    def otros_metales(self):
        return {}


def respuesta(tmp, bloque_h=3):
    """Dos bloques de sueltas, 10 partículas cada uno; todas en la malla durante 7 horas de salida."""
    lats, lons = np.arange(-34.0, -33.0, 0.02), np.arange(-72.4, -71.6, 0.02)
    it, celda, bloque, cuenta = [], [], [], []
    for t in range(7):
        for b in range(2):
            if t >= b * bloque_h:                       # el bloque b ya salió
                it += [t, t]
                celda += [100 + t, 400 + b]
                bloque += [b, b]
                cuenta += [4, 6]                       # 10 partículas por bloque, repartidas en dos celdas
    np.savez_compressed(tmp / "respuesta_base.npz", t_salida_h=np.arange(7, dtype=np.float32), it=np.array(it),
                        celda=np.array(celda), bloque=np.array(bloque), cuenta=np.array(cuenta),
                        soltadas=np.array([10, 10]), lats=lats, lons=lons, bloque_h=bloque_h,
                        t0_local="2026-11-24T14:00", utc_local=-3, variante="base",
                        parametros=json.dumps({}), fuentes=json.dumps({}), suelta=json.dumps({}))
    return lats, lons


def test_conserva_la_masa(tmp_path, monkeypatch):
    lats, lons = respuesta(tmp_path)
    monkeypatch.setattr(PM, "RESPUESTAS", tmp_path)
    t_h = np.arange(0, 7, 0.5)
    f = np.ones((len(t_h), 3))                          # 1 kg/s, 3 miembros iguales
    PM.guardar_flujo(t_h, {"mn": f, "cu": f, "so4": f}, 0, tmp_path / "flujo.npz")
    out = PM.ponderar(EvFalso(), flujo=tmp_path / "flujo.npz", salida=tmp_path / "campos.json", mapas_cada_h=1)
    m = out["especies"]["mn"]["mapas"][6]               # hora 6: los dos bloques ya salieron
    assert m["t_h"] == 6.0
    n = out["niveles_por_decada"]
    dlat, dlon = 0.02 * 111e3, 0.02 * 111e3
    masa = 0.0
    c = np.array(m["c"]).reshape(-1, 3)                 # [Δcelda, nivel p50, % de miembros sobre el límite]
    c[:, 0] = np.cumsum(c[:, 0])
    for cel, n50, _prob in c:
        lat = lats[cel // len(lons)]
        masa += 10 ** (n50 / n) * 1e-3 * (dlat * dlon * np.cos(np.radians(lat))) * 5.0
    # masa soltada por bloque = ∫ flujo en las horas del bloque (gradient: medio paso en los extremos)
    esperado = PM.masa_por_bloque(t_h, f[:, :1], 3, 2).sum()
    # niveles de 1/20 de década: cada celda queda a ±6 % (10^(1/40) − 1)
    assert masa == pytest.approx(esperado, rel=0.06)


def test_mapas_cada_3_h_y_umbral(tmp_path, monkeypatch):
    respuesta(tmp_path)
    monkeypatch.setattr(PM, "RESPUESTAS", tmp_path)
    t_h = np.arange(0, 7, 0.5)
    f = np.ones((len(t_h), 3))
    PM.guardar_flujo(t_h, {"mn": f, "cu": f, "so4": f}, 0, tmp_path / "flujo.npz")
    ev = EvFalso()
    out = PM.ponderar(ev, flujo=tmp_path / "flujo.npz", salida=tmp_path / "a.json")
    assert [m["t_h"] for m in out["especies"]["mn"]["mapas"]] == [0.0, 3.0, 6.0]
    ev.cfg["mar_deriva"]["umbral_mg_L"]["mn"] = 1e3         # nada supera el umbral: solo quedan celdas con
    out = PM.ponderar(ev, flujo=tmp_path / "flujo.npz", salida=tmp_path / "b.json")   # algún miembro sobre el límite
    for m in out["especies"]["mn"]["mapas"]:
        assert all(np.array(m["c"]).reshape(-1, 3)[:, 2] > 0)


def test_remocion_reduce_con_la_edad(tmp_path, monkeypatch):
    respuesta(tmp_path)
    monkeypatch.setattr(PM, "RESPUESTAS", tmp_path)
    t_h = np.arange(0, 7, 0.5)
    f = np.ones((len(t_h), 3))
    PM.guardar_flujo(t_h, {"mn": f, "cu": f, "so4": f}, 0, tmp_path / "flujo.npz")
    sin = PM.ponderar(EvFalso(), flujo=tmp_path / "flujo.npz", salida=tmp_path / "a.json", mapas_cada_h=1)
    con = PM.ponderar(EvFalso(k=(5.0, 5.0)), flujo=tmp_path / "flujo.npz", salida=tmp_path / "b.json", mapas_cada_h=1)
    a, b = sin["especies"]["mn"]["max_mg_L"]["p50"][6], con["especies"]["mn"]["max_mg_L"]["p50"][6]
    assert 0 < b < a


def test_balance_cierra(tmp_path, monkeypatch):
    """entrada = disuelto + removido + salió, en cada hora y percentil (sin remoción, removido = 0)."""
    respuesta(tmp_path)
    monkeypatch.setattr(PM, "RESPUESTAS", tmp_path)
    t_h = np.arange(0, 7, 0.5)
    f = np.ones((len(t_h), 3))
    PM.guardar_flujo(t_h, {"mn": f, "cu": f, "so4": f}, 0, tmp_path / "flujo.npz")
    b = PM.ponderar(EvFalso(k=(2.0, 2.0)), flujo=tmp_path / "flujo.npz", salida=tmp_path / "a.json",
                    mapas_cada_h=1)["especies"]["mn"]["balance"]
    e, d, r, s = (np.array(b[k]["p50"]) for k in ("entrada_t", "disuelto_t", "removido_t", "salio_t"))
    # al final ya salió todo lo soltado (la respuesta sintética pone cada bloque entero en su primera hora)
    assert e[-1] == pytest.approx(d[-1] + r[-1] + s[-1], rel=1e-2)
    assert r[-1] > 0 and np.all(np.array(b["dist_p90_km"]["p50"]) >= 0)


def test_probabilidad_de_superar_el_limite(tmp_path, monkeypatch):
    """La tercera columna es el % de miembros sobre el límite de riego: 0 con flujo ínfimo, 100 con uno enorme."""
    respuesta(tmp_path)
    monkeypatch.setattr(PM, "RESPUESTAS", tmp_path)
    t_h = np.arange(0, 7, 0.5)
    for escala, esperado in ((1e-9, 0), (1e3, 100)):
        f = escala * np.ones((len(t_h), 3))
        PM.guardar_flujo(t_h, {"mn": f, "cu": f, "so4": f}, 0, tmp_path / "flujo.npz")
        out = PM.ponderar(EvFalso(), flujo=tmp_path / "flujo.npz", salida=tmp_path / "a.json", mapas_cada_h=1)
        c = np.array(out["especies"]["mn"]["mapas"][6]["c"]).reshape(-1, 3)
        assert set(c[:, 2]) <= {esperado} and (esperado == 0 or len(c))


# --- el campos.json versionado, el que lee el panel (rehacerlo toma ~8 min: aquí solo se revisa) ---
CAMPOS = RAIZ / "data/mar/campos.json"


@pytest.fixture(scope="module")
def campos():
    return json.loads(CAMPOS.read_text())


def test_campos_versionados_coherentes(campos):
    """Columnas, malla, percentiles ordenados y probabilidades entre 0 y 100 en todas las especies."""
    from riosim import normas
    assert campos["columnas"] == ["dcelda", "nivel_p50", "prob_limite_pct"] and campos["celdas_delta"]
    assert set(campos["corrientes"]) == {"HYCOM", "SMOC"} and campos["miembros"] >= 50
    g = campos["malla"]
    ncel = g["nlat"] * g["nlon"]
    assert {"mn", "cu", "so4"} <= set(campos["especies"])
    for esp, e in campos["especies"].items():
        lim = next(u["max"] for u in normas.UMBRALES[esp] if u["id"] == "nch1333")
        assert e["limite_riego_mg_L"] == pytest.approx(lim), esp
        nt = len(e["balance"]["entrada_t"]["p50"])
        for k, v in e["balance"].items():
            a = np.array([v["p05"], v["p50"], v["p95"]])
            assert a.shape == (3, nt) and np.all(a >= 0), (esp, k)
            assert np.all(a[0] <= a[1] + 1e-9) and np.all(a[1] <= a[2] + 1e-9), (esp, k)
        assert np.all(np.diff(e["balance"]["entrada_t"]["p50"]) >= -1e-9), esp   # lo que entra solo se acumula
        horas = [m["t_h"] for m in e["mapas"]]
        assert horas == sorted(horas) and set(np.diff(horas)) == {3.0}, esp
        for m in e["mapas"]:
            c = np.array(m["c"], dtype=np.int64).reshape(-1, 3)
            cel = np.cumsum(c[:, 0])
            assert np.all(np.diff(cel) > 0) and (len(cel) == 0 or (cel[0] >= 0 and cel[-1] < ncel)), esp
            assert np.all((c[:, 2] >= 0) & (c[:, 2] <= 100)), esp


def test_campos_al_dia_con_el_flujo(campos):
    """La masa que entra en campos.json sale del flujo_mar.npz versionado: si se recalibra y no se repondera, falla."""
    f = np.load(RAIZ / "data/mar/flujo_mar.npz")
    for esp in ("mn", "cu", "so4"):
        masa = np.trapezoid(np.maximum(f["f_" + esp], 0), f["t_h"] * 3600, axis=0)   # solo el exceso
        m = campos["especies"][esp]["masa_entrada_kg"]
        assert m["p50"] == pytest.approx(float(np.median(masa)), rel=1e-6), esp
        assert m["p95"] == pytest.approx(float(np.percentile(masa, 95)), rel=1e-6), esp


def test_sulfato_con_el_fondo_del_mar(campos):
    """El agua de mar ya trae ~2,8 g/L de SO₄ (Millero et al. 2008), sobre el límite de riego: el panel no da
    probabilidad para esa especie. El fondo sale de la composición de referencia en evento.json, no a mano."""
    so4 = campos["especies"]["so4"]
    assert so4["fondo_mar_mg_L"] == pytest.approx(2779, abs=5) and "Millero" in so4["fondo_mar_fuente"]
    assert so4["fondo_mar_mg_L"] > so4["limite_riego_mg_L"]
    assert all("fondo_mar_mg_L" not in campos["especies"][e] for e in ("mn", "cu"))


def test_remocion_log_uniforme():
    """#64: el Mn se sortea log-uniforme entre 0,002 y 0,30 por día; las demás especies, uniforme."""
    cfg = dict(remocion_dia={"mn": [0.002, 0.3], "cu": [0.01, 0.1]}, remocion_log=["mn"])
    k = PM.sortear_remocion(np.random.default_rng(0), cfg, "mn", 20000)
    assert k.min() >= 0.002 and k.max() <= 0.3
    assert abs(np.median(k) - np.sqrt(0.002 * 0.3)) / np.sqrt(0.002 * 0.3) < 0.05   # mediana geométrica
    c = PM.sortear_remocion(np.random.default_rng(0), cfg, "cu", 20000)
    assert abs(np.median(c) - 0.055) < 0.003
    with pytest.raises(ValueError):
        PM.sortear_remocion(np.random.default_rng(0), dict(remocion_dia={"zn": [0.0, 0.02]}, remocion_log=["zn"]), "zn", 5)


def test_supuestos_del_mar_con_fuente():
    """#64: cada especie y el espesor declaran su fuente o que no la tienen."""
    cfg = json.loads((RAIZ / "data/evento.json").read_text())["mar_deriva"]
    for k in ["espesor_m", *cfg["remocion_dia"]]:
        assert cfg["fuentes"].get(k), k
    campos = json.loads((RAIZ / "data/mar/campos.json").read_text())
    assert campos["remocion_dia"] == cfg["remocion_dia"] and campos["remocion_log"] == cfg["remocion_log"]
    assert campos["fuentes_supuestos"] == cfg["fuentes"]
