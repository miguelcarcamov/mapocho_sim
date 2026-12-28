"""Corte del 27 de diciembre: lectura de la SISS posterior a la ventana, visor de la DGA y reportes del Observatorio."""
import csv
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
lee = lambda f: (RAIZ / f).read_text(encoding="utf-8")
filas = lambda f: list(csv.DictReader(open(RAIZ / f, encoding="utf-8")))


def test_la_lectura_del_27_se_dice_igual_en_todas_partes():
    e = json.loads(lee("data/estado_oficial.json"))
    v = e["vigente"]
    assert (v["fecha"], v["hora"], v["mn_mg_L"]) == ("2026-12-27", "07:00", 0.47) and v["mn_mg_L"] < v["linea_captacion_mg_L"]
    assert e["dato_26"]["fecha"] == "2026-12-26" and v["url_medio"].startswith("https://")
    valor = f"{v['mn_mg_L']:.3f}".replace(".", ",") + " mg/L"
    linea = next(x for x in lee("panel/fuentes/cronologia.js").splitlines() if x.strip().startswith("['12-27'"))
    assert valor in linea and f"{v['perez_caldera_pct']} %" in linea and "39 %" in linea and "95,5 %" in linea
    t = [r for r in filas("data/mediciones_terceros.csv") if r["fecha"] == v["fecha"]]
    assert [(r["hora"], float(r["valor"])) for r in t] == [(v["hora"], v["mn_mg_L"])]
    o = [r for r in json.loads(lee("panel/analisis/data/observaciones24.json")) if r["fecha"] == v["fecha"] and r["tipo"] == "puntual"]
    assert [(r["hora"], r["MnP"]) for r in o] == [(v["hora"], v["mn_mg_L"])]


def test_la_ventana_llega_al_27_y_el_panel_compara_la_lectura_con_el_modelo():
    import datetime as dt
    ev = json.loads(lee("data/evento.json"))
    assert dt.datetime.fromisoformat(ev["t0"]) + dt.timedelta(hours=ev["horas"]) == dt.datetime(2026, 12, 27, 23)
    assert "el modelo estima ${mod} mg/L" in lee("panel/fuentes/pozos.js") and "[O.vigente,O.ultima,O]" in lee("panel/fuentes/mapa.js")
    assert "posterior al fin de la simulación" not in lee("panel/fuentes/pozos.js") + lee("panel/fuentes/mapa.js")
    # Caudales medidos hasta el 27-12 a las 08:44 (recopilación de Minería Transparente); desde ahí el modelo proyecta.
    serie = list(csv.DictReader(open(RAIZ / "data/dga_linea/los_almendros.csv", encoding="utf-8")))
    meta = json.loads(lee("data/dga_linea/los_almendros.meta.json"))
    assert serie[-1]["fecha_hora"] == "2026-12-27T08:44" and meta["agregado"]["lecturas"] == 44 and meta["agregado_26"]["lecturas"] == 124
    empalme = next(r for r in serie if r["fecha_hora"] == "2026-12-26T10:44")
    nuevo = next(r for r in csv.DictReader(open(RAIZ / "data/dga_linea/los_almendros_mt_26a27dic.csv", encoding="utf-8")) if r["fecha_hora"] == "2026-12-26T10:44")
    assert float(empalme["q_m3s"]) == float(nuevo["q_m3s"]) and float(empalme["ph"]) == float(nuevo["ph"])


def test_el_visor_de_la_dga_entra_completo_y_con_su_fuente():
    meta = json.loads(lee("data/dga_visor/meta.json"))
    v = filas("data/dga_visor/mn_cu_visor.csv")
    t = [r for r in filas("data/mediciones_terceros.csv") if "Visor" in r["quien_informa"] and "muestras DGA" not in r["quien_informa"]]
    assert len(v) == len(t) == meta["filas"] == 425
    assert {r["institucion"] for r in t} == {"SISS", "Aguas Andinas"} and all(r["url"] == meta["url"] and r["confiabilidad"] == "alta" for r in t)
    assert min(r["fecha"] for r in t) == "2026-11-19" and max(r["fecha"] for r in t) == meta["ultima_medicion_del_visor"]
    assert sorted((r["fecha"], r["hora"], r["lugar"], r["parametro"], r["fraccion"], float(r["valor"])) for r in v) == sorted(
        (r["fecha"], r["hora"], r["lugar"], r["parametro"], r["fraccion"], float(r["valor"])) for r in t)
    # El máximo de la SISS en el San Francisco antes del Yerba Loca es del 3 de diciembre a las 14:00.
    sf = [r for r in t if r["institucion"] == "SISS" and "Yerba Loca" in r["lugar"] and r["lugar"].startswith("Río San Francisco")]
    m = max(sf, key=lambda r: float(r["valor"]))
    assert (m["fecha"], m["hora"], float(m["valor"])) == ("2026-12-03", "14:00", 81.72)


def test_los_reportes_anteriores_al_derrame_no_entran_a_impacto():
    """El Observatorio publicó cuatro folios con fecha anterior al 25-11 (R-M4BEV, R-J4F3P, R-4ZWG6 y R-32VTY): quedan fuera."""
    fuera = ("R-M4BEV", "R-J4F3P", "R-4ZWG6", "R-32VTY")
    assert not any(f in r["quien_informa"] for r in filas("data/evidencia_ambiental.csv") for f in fuera)
    assert not any(r.get("id") in fuera for r in json.loads(lee("panel/analisis/data/observaciones24.json")))


def test_las_muestras_de_la_dga_del_2_de_diciembre_estan_en_la_tabla():
    """El visor trae cuatro muestras de la DGA del 2-12 que no estaban entre los informes de laboratorio importados."""
    m = filas("data/dga_visor/muestras_dga_2dic.csv")
    t = [r for r in filas("data/mediciones_terceros.csv") if "muestras DGA" in r["quien_informa"]]
    assert len(m) == 4 and len(t) == 15 and {r["fecha"] for r in t} == {"2026-12-02"}
    bollo = {(r["parametro"], r["fraccion"]): float(r["valor"]) for r in t if r["lugar"] == "Canal El Bollo"}
    assert bollo[("mn", "total")] == 11.3 and bollo[("cu", "total")] == 5.19
    lab = lee("data/dga_laboratorio/muestras.csv")
    assert ",2026-12-02," not in lab          # si algún día se importa el informe, esta copia sobra
