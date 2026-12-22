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
