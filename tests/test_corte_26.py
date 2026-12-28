"""Corte del 26 de diciembre: ventana, estado oficial y lecturas agregadas de la DGA."""
import csv
import json
import re
import shutil
import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
FUENTES = RAIZ / "panel/fuentes"
sys.path.insert(0, str(RAIZ / "scripts"))
lee = lambda f: (RAIZ / f).read_text(encoding="utf-8")


def test_la_barra_de_tiempo_y_los_textos_siguen_a_la_ventana_simulada():
    """El largo de la barra sale de data/evento.json y ningún texto del panel fija a mano el último día simulado."""
    plantilla = lee("panel/fuentes/plantilla.html")
    assert plantilla.count('max="__HORAS__"') == plantilla.count('value="__HORAS__"') == 3
    assert "replace('__HORAS__'" in lee("panel/generar.py")
    for f in ("analisis.js", "ecologia.js", "metodo.js", "simulador.js", "validacion.js"):
        assert not re.search(r"2\d de diciembre (de 2026 )?a las 23:00|\(2\d/12 23:00\)|→ 2\d-12", lee(f"panel/fuentes/{f}")), f


def test_el_dato_del_26_se_dice_igual_en_todas_partes():
    v = json.loads(lee("data/estado_oficial.json"))["dato_26"]      # desde el corte del 27, «vigente» es la lectura del 27
    u = json.loads(lee("data/estado_oficial.json"))["ultima"]
    assert v["fecha"] == "2026-12-26" and v["mn_mg_L"] == u["mn_mg_L"]      # sin hora: se cuenta como la misma lectura
    valor = f"{v['mn_mg_L']:.3f}".replace(".", ",") + " mg/L"
    linea = next(x for x in lee("panel/fuentes/cronologia.js").splitlines() if x.strip().startswith("['12-26'"))
    assert valor in linea and f"{v['perez_caldera_pct']} %" in linea
    t = [r for r in csv.DictReader(open(RAIZ / "data/mediciones_terceros.csv", encoding="utf-8")) if r["fecha"] == v["fecha"]]
    assert [(r["hora"], float(r["valor"])) for r in t] == [("", v["mn_mg_L"])]
    o = [r for r in json.loads(lee("panel/analisis/data/observaciones24.json")) if r["fecha"] == v["fecha"] and r["tipo"] == "puntual"]
    assert [(r["hora"], r["MnP"]) for r in o] == [("", v["mn_mg_L"])]


def test_agregar_lecturas_de_la_dga(tmp_path, monkeypatch):
    """--agregar alarga la serie sin tocar lo que ya estaba y se detiene si la descarga no coincide con lo guardado."""
    import importar_dga_linea as I
    for f in ("los_almendros.csv", "los_almendros.meta.json"):
        shutil.copy(RAIZ / "data/dga_linea" / f, tmp_path / f)
    monkeypatch.setattr(I, "SALIDA", tmp_path)
    antes = (tmp_path / "los_almendros.csv").read_text(encoding="utf-8")
    ult = list(csv.DictReader(antes.splitlines()))[-1]
    fila = lambda t, q: f"{t},{q},{ult['ce_uScm']},{ult['ph']}\n"
    cab = "fecha_hora,q_m3s,ce_us_cm,ph\n"
    (tmp_path / "mala.csv").write_text(cab + fila(ult["fecha_hora"], float(ult["q_m3s"]) + 1) + fila("2026-12-27T09:14", 7.6))
    with pytest.raises(SystemExit):
        I.agregar(tmp_path / "mala.csv")
    assert (tmp_path / "los_almendros.csv").read_text(encoding="utf-8") == antes
    (tmp_path / "buena.csv").write_text(cab + fila(ult["fecha_hora"], ult["q_m3s"]) + fila("2026-12-27T09:14", 7.6))
    I.agregar(tmp_path / "buena.csv")
    despues = (tmp_path / "los_almendros.csv").read_text(encoding="utf-8")
    assert despues.replace("\r\n", "\n").startswith(antes.replace("\r\n", "\n"))
    assert list(csv.DictReader(despues.splitlines()))[-1]["q_m3s"] == "7.6"
    assert json.loads((tmp_path / "los_almendros.meta.json").read_text(encoding="utf-8"))["agregado"]["lecturas"] == 1
