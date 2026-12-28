"""Lector de planillas SMA y armado de la descarga del evento."""
import datetime as dt
from pathlib import Path

import numpy as np
import openpyxl
import pytest

from riosim import sma
from riosim.evento import Evento, horas

RAIZ = Path(__file__).resolve().parents[1]


def _planilla(path):
    wb = openpyxl.Workbook()
    ws = wb.active; ws.title = "PuntosMonitoreo"
    ws.append(["PuntoMonitoreo", "CuerpoDeAgua", "CoordenadaUTMEste", "CoordenadaUTMNorte", "Huso", "Observaciones"])
    ws.append(["RM-LA", "Río o quebrada", 369942, 6306389, 19, "(9-28)"])
    ws = wb.create_sheet("DatosMonitoreo")
    ws.append(["PuntoMonitoreo", "ProfundidadMuestra", "TipoMuestra", "Parametro", "ParametroId", "Valor", "ValorTipo",
               "Fecha", "Grupo", "UnidadMedida", "IdETFAMedicion", "IdETFAMuestreo", "IdETFAAnalisis", "Observaciones"])
    ws.append(["RM-LA", "No aplica", "Puntual", "Manganeso Total", 88, 35.13, "Igual", dt.datetime(2026, 12, 4, 11, 4),
               "Cationes Mayoritarios", "mg/L", "017-01", "017-01", "017-01", "1/2026"])
    ws.append(["RM-LA", "No aplica", "Puntual", "Cobre Total", "#N/A", "0,5", "Menor a", "04-12-26 11:04",
               "Cationes Mayoritarios", "mg/L", "017-01", "017-01", "017-01", "1/2026"])
    ws.append(["RM-LA", "No aplica", "Puntual", "Potencial de Hidrógeno", 114, 5.194, "Igual", "2026-12-04",
               "Parámetros de Terreno", "unidad pH", "017-01", "017-01", "017-01", "1/2026"])
    wb.save(path)


def test_lee_planilla_sma(tmp_path):
    p = tmp_path / "x.xlsx"
    _planilla(p)
    assert sma.es_planilla_sma(p)
    meds, puntos = sma.lee(p)
    assert puntos["RM-LA"]["lat"] == pytest.approx(-33.3739, abs=1e-3) and puntos["RM-LA"]["lon"] == pytest.approx(-70.3981, abs=1e-3)
    mn, cu, ph = meds
    assert (mn.parametro, mn.valor, mn.fecha, mn.hora, mn.grupo, mn.censurado) == ("mn", 35.13, "2026-12-04", "11:04", "laboratorio", False)
    assert (cu.parametro, cu.valor, cu.hora, cu.indicador) == ("cu", 0.5, "11:04", "<")      # id '#N/A' -> por nombre; coma decimal
    assert (ph.parametro, ph.grupo, ph.hora) == ("ph", "terreno", "")


@pytest.fixture(scope="module")
def ev():
    if not (RAIZ / "data/sma/mediciones.csv").exists():
        pytest.skip("faltan los datos SMA (scripts/extraer_sma.py)")
    return Evento(RAIZ)


def test_bloques_horarios_conservan_el_volumen(ev):
    """Los bloques horarios suman exactamente el volumen informado × factor más el estimado."""
    p = dict(factor=0.8, rebalse_inicio_h=9.3, rebalse_duracion_h=2.4, rebalse_Q=0.3, no_informada_Q=0.05,
             residual_Q=0.02, residual_tau_h=100.0)
    serie = ev.serie_descarga(p)
    vol = sum(float(x["Q"]) for x in serie) * 3600
    H = ev.cfg["horas"]
    informado = sum(max(0.0, min(H, horas(ev.t0, *r["fin"].split("T"))) - horas(ev.t0, *r["inicio"].split("T"))) * float(r["descarga_sf"] or 0) / 1000
                    for r in ev.descargas) * 3600 * p["factor"]   # recortado al horizonte del modelo
    w1 = horas(ev.t0, *ev.cfg["rebalse"]["ventana"][1].split("T"))
    tr = horas(ev.t0, *ev.cfg["residual"]["desde"].split("T"))
    rebalse = p["rebalse_Q"] * p["rebalse_duracion_h"] * 3600
    no_inf = p["no_informada_Q"] * (w1 - p["rebalse_inicio_h"] - p["rebalse_duracion_h"]) * 3600
    # residual: suma por bloques del exponencial evaluado al centro de cada hora
    res = sum(p["residual_Q"] * np.exp(-(h + 0.5 - tr) / p["residual_tau_h"]) for h in range(int(np.ceil(tr)), ev.cfg["horas"])) * 3600
    supuesta = sum((horas(ev.t0, *r["fin"].split("T")) - horas(ev.t0, *r["inicio"].split("T"))) * r["descarga_sf"] / 1000
                   for r in ev.cfg.get("descarga_supuesta", [])) * 3600 * p["factor"]
    assert vol == pytest.approx(informado + rebalse + no_inf + res + supuesta, rel=1e-9)
    # la composición de cada bloque es la mezcla ponderada por caudal
    for x in serie:
        assert sum(float(v) for v in x["partes"].values()) == pytest.approx(float(x["Q"]))


def test_qc_marca_el_digito_perdido(ev):
    assert any(q["punto"].startswith("PLS") and q["fecha"] == "2026-12-04" and q["parametro"] == "ce" for q in ev.qc)


def test_el_efluente_cambia_con_las_muestras_no_en_el_borde_del_balance(ev):
    """El Mn del PLS pasaba de 1.183 a 2.032 mg/L a las 14:00 del 20-12, sin cambio de caudal: inventaba un máximo."""
    p = dict(factor=1.0, factor_pls=1.0, residual_Q=0.0, residual_tau_h=100.0, cierre_frac=0.3)
    a, b = horas(ev.t0, "2026-12-19", "02:00"), horas(ev.t0, "2026-12-20", "23:00")
    mn = [float(x["comp"]["mn"]) for x in ev.serie_descarga(p) if a <= x["inicio_h"] < b]
    assert max(abs(v - u) for u, v in zip(mn, mn[1:])) < 60
    assert ev.composicion_interpolada("pls", horas(ev.t0, "2026-12-20", "08:02"))["mn"] == pytest.approx(2050)


def test_balance_del_20_sustituye_caudal_supuesto(ev):
    """SNIFA 49, Destino PLS y Neutralizada, fila 50. Sin duplicar el resumen diario."""
    ini = horas(ev.t0, "2026-12-20", "14:00")
    assert ev.doc_descarga == 53 and not ev.cfg["descarga_supuesta"]
    for fn, fp, expected in [(1., 1., .175), (1., 0., .045), (0., 1., .130)]:
        p = dict(factor=fn, factor_pls=fp, residual_Q=0.0, residual_tau_h=100.0)
        q = {x["inicio_h"]: float(x["Q"]) for x in ev.serie_descarga(p)}
        tramo = [q[ini+i] for i in range(10)]
        assert tramo == pytest.approx([expected]*10)
        assert sum(tramo)*3600 == pytest.approx(expected*36000)
        assert q.get(ini+10, 0) == 0
    assert sum(float(r["horas"])*float(r["descarga_sf"] or 0)*3.6 for r in ev.descargas) == pytest.approx(340280.779,abs=.01)


def test_muestras_del_21_y_22(ev):
    assert [(m['fecha'],m['hora'],m['valor']) for m in ev.serie('RM-LA','mn',desde='2026-12-21')] == [
        ('2026-12-21','10:59',4.8), ('2026-12-22','10:13',3.3), ('2026-12-23','11:35',2.34)]
    assert ev.dga_linea[-1]['fecha_hora'] == '2026-12-27T08:44'
    from datetime import datetime, timedelta
    fin = datetime.fromisoformat(ev.cfg['t0']) + timedelta(hours=ev.cfg['horas'])
    assert fin == datetime(2026, 12, 27, 23)


def test_nada_cambia_en_el_rio_antes_del_primer_rebalse():
    """El valor aguas abajo se lee en el futuro: el borde difuso del frente no puede adelantarse al derrame."""
    import json
    import sys
    sys.path.insert(0, str(RAIZ / "panel" / "analisis"))
    from interpolar import TRAMOS, en_rio, preparar
    c = json.loads((RAIZ / "data" / "calibracion.json").read_text())
    viaje, _ = preparar(c["bandas"], "", c["mejor"]["rebalse_inicio_h"])
    for par in ("mn", "cu", "so4", "ph"):
        db = dict(tiempo_viaje=viaje, serie_horaria=[dict(serie="mejor", punto=q, mn=c["bandas"][q][par]["mejor"]) for q, _ in TRAMOS])
        for km in np.arange(0.5, 216.5, 0.5):
            previo = en_rio(db, km, 0)
            assert all(en_rio(db, km, h) == pytest.approx(previo, rel=1e-9) for h in range(0, 13, 2)), (par, km)


def test_rango_ampliado_cubre_las_muestras():
    """La página muestra la mediana y un rango que contiene cerca del 90 % de las muestras de Mn."""
    import json
    from riosim.incertidumbre import validar, vista_pagina
    ev = Evento()
    cal = json.loads((ev.raiz / "data/calibracion.json").read_text()) if hasattr(ev, "raiz") else json.loads(open("data/calibracion.json").read())
    v = validar(ev, cal, "mn")
    assert v["dentro_con"] / v["n"] >= 0.90 and v["dentro_validacion"] / v["n"] >= 0.80
    for b in (p["mn"] for p in vista_pagina(ev, cal)["bandas"].values()):
        assert all(a <= m <= c for a, m, c in zip(b["p05"], b["mejor"], b["p95"]))


def test_rango_con_sigma_para_calibracion_bayesiana():
    """Con una calibración de nautilus, el rango predictivo (conjunto + σ por serie) cubre cerca del 90 % de las
    muestras de la SMA; la calibración publicada (GLUE) sigue con el factor F."""
    import json
    from pathlib import Path
    from riosim.incertidumbre import validar_sigma, vista_pagina
    ruta = Path(__file__).resolve().parents[1] / "data/experimentos/E1_base.json"
    if not ruta.exists():
        pytest.skip("sin E1_base.json")
    ev = Evento()
    cal = json.loads(ruta.read_text())
    for par in ("mn", "cu", "so4"):
        v = validar_sigma(ev, cal, par)
        assert 0.85 <= v["dentro_con"] / v["n"] <= 0.97, (par, v["dentro_con"], v["n"])
    vp = vista_pagina(ev, cal)
    assert vp["incertidumbre"]["mn"]["metodo"] == "sigma"
    for p in vp["bandas"].values():
        for par in ("mn", "cu", "so4"):
            b = p[par]
            assert all(a <= m <= c for a, m, c in zip(b["p05"], b["mejor"], b["p95"]))
    # la calibración publicada (E4, nautilus) usa el mismo rango predictivo y cubre ~90 % de las muestras
    publicada = json.loads((Path(__file__).resolve().parents[1] / "data/calibracion.json").read_text())
    inc = vista_pagina(ev, publicada)["incertidumbre"]["mn"]
    assert inc["metodo"] == "sigma" and 0.85 <= inc["dentro_con"] / inc["n"] <= 0.97


def test_calibracion_publicada_es_nautilus_con_el_objetivo_por_defecto(monkeypatch):
    """#73: data/calibracion.json es de nautilus y `python scripts/calibrar_nautilus.py`, sin variables de
    entorno, calibra con el mismo objetivo; GLUE no la sobrescribe sin --glue-publicar."""
    import importlib
    import json
    import sys as _sys
    raiz = Path(__file__).resolve().parents[1]
    for k in ("RIOSIM_ABAJO", "RIOSIM_RESIDUAL_DIAS", "RIOSIM_RESIDUAL_M", "RIOSIM_K_ABAJO", "RIOSIM_VIVOS",
              "RIOSIM_FLIVE", "RIOSIM_NEF", "RIOSIM_SIN_PRENSA", "RIOSIM_SALIDA", "RIOSIM_PENDIENTE", "RIOSIM_DGA_LAB", "RIOSIM_CORTE", "RIOSIM_CANALES"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.syspath_prepend(str(raiz / "scripts"))
    for m in ("calibrar_nautilus", "calibrar"):
        _sys.modules.pop(m, None)
    CN = importlib.import_module("calibrar_nautilus")
    C = importlib.import_module("calibrar")
    cal = json.loads((raiz / "data/calibracion.json").read_text())
    assert "nautilus" in cal["metodo"] and cal.get("nautilus", {}).get("log_z") is not None
    obj = cal["objetivo"]
    assert obj["abajo"] == CN.ABAJO and obj["residual_dias"] == CN.RESIDUAL_DIAS
    assert obj["k_abajo"] == CN.K_ABAJO and obj["sin_prensa"] == sorted(CN.SIN_PRENSA)
    assert obj.get("pendiente", False) == CN.PENDIENTE and obj.get("dga_lab", False) == CN.DGA_LAB
    assert obj.get("corte", False) == CN.CORTE and obj.get("canales", False) == CN.CANALES
    assert tuple(obj["residual_m"]) == CN.RESIDUAL_M
    assert (obj["n_vivos"], obj["f_live"], obj["n_ef"]) == (CN.N_VIVOS, CN.F_LIVE, CN.N_EF)
    assert C.protegida(rehacer=False, publicar=False, salida=C.PUBLICADA)
    assert not C.protegida(rehacer=True, publicar=False, salida=C.PUBLICADA)
    assert not C.protegida(rehacer=False, publicar=True, salida=C.PUBLICADA)
    assert not C.protegida(rehacer=False, publicar=False, salida=raiz / "data/experimentos/x.json")


def test_corte_de_la_descarga_conserva_el_volumen_del_bloque():
    """#86: con fin_descarga_h, el bloque del balance que empieza en corte_descarga.inicio cabe en [a, a + L]
    con el mismo volumen; sin el parámetro, la descarga no cambia."""
    import numpy as np
    from riosim.evento import Evento, horas
    ev = Evento()
    a = horas(ev.t0, *ev.cfg["corte_descarga"]["inicio"].split("T"))
    base = {"factor": 1.0}
    def vol(p):
        f = [x for x in ev.fuentes_descarga(p) if x["nombre"] == "informada" and x["inicio_h"] == a]
        return sum(float(np.sum(x["q"](h))) for x in f for h in range(int(a), int(a) + 24)), \
               sum(float(np.sum(x["q"](h))) for x in f for h in range(int(a) + 12, int(a) + 24))
    v0, cola0 = vol(base)
    v1, cola1 = vol({**base, "fin_descarga_h": 12.0})
    assert v1 == pytest.approx(v0, rel=1e-9) and cola0 > 0 and cola1 == 0
