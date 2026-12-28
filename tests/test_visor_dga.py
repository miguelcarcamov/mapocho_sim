"""Visor ciudadano de calidad de aguas de la DGA y cronología del 27-12 (tomados del PR #108)."""
import csv
import hashlib
import json
import shutil
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import importar_dga_visor as V  # noqa: E402

lee = lambda f: (RAIZ / f).read_text(encoding="utf-8")
filas = lambda f: list(csv.DictReader(open(RAIZ / f, encoding="utf-8")))
VISOR = "DGA, Visor ciudadano de calidad de aguas"


def test_las_copias_del_visor_son_las_que_dice_el_meta():
    meta = json.loads(lee("data/dga_visor/meta.json"))
    assert meta["licencia"].startswith("Datos públicos de la DGA")
    for ruta, huella in meta["sha256"].items():
        assert hashlib.sha256((RAIZ / "data/dga_visor/crudo" / ruta).read_bytes()).hexdigest() == huella, ruta


def test_regenerar_desde_las_copias_no_cambia_nada(tmp_path, monkeypatch):
    """Las tablas salen del script y de las copias del visor, no de una transcripción."""
    d = tmp_path / "dga_visor"
    shutil.copytree(RAIZ / "data/dga_visor", d)
    t = tmp_path / "terceros.csv"
    shutil.copy(RAIZ / "data/mediciones_terceros.csv", t)
    monkeypatch.setattr(V, "DIR", d)
    monkeypatch.setattr(V, "CRUDO", d / "crudo")
    monkeypatch.setattr(V, "TERCEROS", t)
    V.main(["--sin-red"])
    assert t.read_text(encoding="utf-8") == lee("data/mediciones_terceros.csv")
    assert (d / "mn_cu_visor.csv").read_text(encoding="utf-8") == lee("data/dga_visor/mn_cu_visor.csv")
    assert json.loads((d / "meta.json").read_text(encoding="utf-8")) == json.loads(lee("data/dga_visor/meta.json"))


def test_el_visor_entra_completo_y_con_su_fuente():
    meta = json.loads(lee("data/dga_visor/meta.json"))
    v = [r for r in filas("data/dga_visor/mn_cu_visor.csv") if r["institucion"] != "DGA"]
    t = [r for r in filas("data/mediciones_terceros.csv") if r["quien_informa"] == VISOR]
    assert len(v) == len(t) == meta["filas"] and {r["institucion"] for r in t} == {"SISS", "Aguas Andinas"}
    assert all(r["url"] == meta["url"] and r["confiabilidad"] == "alta" and "No entra al modelo" in r["nota"] for r in t)
    clave = lambda r: (r["fecha"], r["hora"], r["lugar"], r["parametro"], r["fraccion"], r["valor"], r["limite_deteccion"])
    assert sorted(map(clave, v)) == sorted(map(clave, t))
    # El máximo de la SISS en el San Francisco antes del Yerba Loca es del 3 de diciembre a las 14:00.
    sf = [r for r in t if r["institucion"] == "SISS" and r["lugar"] == "Río San Francisco antes del estero Yerba Loca"]
    m = max(sf, key=lambda r: float(r["valor"]))
    assert (m["fecha"], m["hora"], float(m["valor"])) == ("2026-12-03", "14:00", 81.72)
    # Las lecturas repetidas un minuto después en la estación 1 no se cuentan dos veces.
    uno = [(r["fecha"], r["parametro"], r["fraccion"], r["valor"]) for r in v if r["estacion_visor"] == "1"]
    horas = [r["hora"] for r in v if r["estacion_visor"] == "1" and r["fecha"] == "2026-11-24" and r["parametro"] == "mn" and r["fraccion"] == "disuelto"]
    assert len(horas) == len(set(h[:4] for h in horas)) and len(uno) >= 170


def test_las_muestras_de_la_dga_del_2_de_diciembre_estan_en_la_tabla():
    """El visor trae cuatro muestras de la DGA del 2-12 que no estaban entre los informes de laboratorio importados."""
    t = [r for r in filas("data/mediciones_terceros.csv") if r["quien_informa"] == VISOR + " (muestras DGA)"]
    assert len(t) == 16 and {r["fecha"] for r in t} == {"2026-12-02"}
    bollo = {(r["parametro"], r["fraccion"]): float(r["valor"]) for r in t if r["lugar"] == "Canal El Bollo"}
    assert bollo[("mn", "total")] == 11.3 and bollo[("cu", "total")] == 5.19
    molina = [r for r in t if r["lugar"].startswith("Río Molina") and r["parametro"] == "cu" and r["fraccion"] == "disuelto"]
    assert [(r["valor"], r["limite_deteccion"]) for r in molina] == [("", "0.007")]      # «< 0,007» en el visor
    assert ",2026-12-02," not in lee("data/dga_laboratorio/muestras.csv")      # si se importa el informe, esta copia sobra


def test_la_entrada_del_27_de_la_cronologia_cita_sus_fuentes():
    linea = next(x for x in lee("panel/fuentes/cronologia.js").splitlines() if x.strip().startswith("['12-27'"))
    assert "0,470 mg/L" in linea and "36 litros por segundo" in linea and "39 %" in linea and "95,5 %" in linea
    # BioBioChile (lectura y bocatomas), Reporte Mapocho (piscinas y Sernageomin) y La Tercera (bombeo).
    assert linea.rstrip(",]").endswith("'reporte24','voceria27','tercera27'")
    t = [r for r in filas("data/mediciones_terceros.csv") if r["fecha"] == "2026-12-27"]
    assert [(r["hora"], float(r["valor"])) for r in t] == [("07:00", 0.47)] and "posterior al fin de la simulación" in t[0]["nota"]
    assert json.loads(lee("data/evento.json"))["horas"] == 777      # esta versión no cambia la ventana
