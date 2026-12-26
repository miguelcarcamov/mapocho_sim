"""Regresión para la instantánea documental del 24 de diciembre."""
from pathlib import Path
import json
import re
import pytest
from riosim.evento import Evento

RAIZ = Path(__file__).resolve().parents[1]

def test_balance_23():
    ev=Evento()
    if ev.doc_descarga!=53:
        pytest.skip('otra versión del balance')
    pulse=ev.descargas[-1]
    assert pulse['inicio']=='2026-12-23T11:00'
    assert pulse['fin']=='2026-12-23T18:18'
    assert float(pulse['horas'])*float(pulse['descarga_sf'])*3.6==pytest.approx(26.28)
    assert sum(float(d['descarga_sf'] or '0')*float(d['horas'])*3.6 for d in ev.descargas)==pytest.approx(340280.77911)
    assert all(a['fin']<=b['inicio'] for a,b in zip(ev.descargas,ev.descargas[1:]))

def test_well_inventory():
    w=json.loads((Path(__file__).resolve().parents[1]/'data/pozos/pozos.json').read_text())
    assert len(set(x['id'] for x in w))==len(w)==180
    assert len(set((x['lat'],x['lon']) for x in w))==178
    assert sum(len(x['levels']) for x in w)==22711
    assert sum(len(x['lab']) for x in w)==31921
    assert max(row[0] for x in w for row in x['lab'])=='2025-10-15'
    assert all(x['dist']>0 and 0<=x['km']<=220 for x in w)


def test_la_cronologia_del_25_usa_las_lecturas_oficiales():
    """Las dos lecturas de San Enrique que cita la cronología salen de data/estado_oficial.json."""
    texto = (RAIZ / "panel/fuentes/cronologia.js").read_text(encoding="utf-8")
    linea = next(x for x in texto.splitlines() if x.strip().startswith("['12-25'"))
    e = json.loads((RAIZ / "data/estado_oficial.json").read_text(encoding="utf-8"))
    for lectura in (e, e["ultima"]):
        assert f"{lectura['mn_mg_L']:.3f}".replace(".", ",") + " mg/L" in linea and lectura["hora"] in linea


def test_la_apertura_de_las_bocatomas_tiene_fuente_y_se_dice_igual_en_todas_partes():
    """El 25 de diciembre se ordenó abrir todas las bocatomas: ningún texto puede seguir diciendo que Mallarauco es la única."""
    b = json.loads((RAIZ / "data/estado_oficial.json").read_text(encoding="utf-8"))["bocatomas"]
    a = b["apertura_total"]
    assert a["fecha"] == "2026-12-25" > b["fecha"] and a["url"].startswith("https://")
    fuentes = RAIZ / "panel/fuentes"
    assert a["url"] in (fuentes / "cronologia.js").read_text(encoding="utf-8")
    for f in ("mapa.js", "pozos.js", "red.js", "plantilla.html", "cronologia.js"):
        texto = (fuentes / f).read_text(encoding="utf-8")
        assert re.search(r"orden(ó|aron) abrir(las)? tod[ao]s", texto), f
        assert "única abierta" not in texto, f


def test_los_reportes_del_observatorio_son_los_mismos_en_el_mapa_y_en_impacto():
    """Cada folio del mapa de observaciones tiene su caso en Impacto, sin repetirse."""
    import csv
    import re
    mapa = {r["id"] for r in json.loads((RAIZ / "panel/analisis/data/observaciones24.json").read_text(encoding="utf-8")) if r["tipo"] == "reporte"}
    filas = list(csv.DictReader(open(RAIZ / "data/evidencia_ambiental.csv", encoding="utf-8")))
    folios = [m[0] for r in filas for m in re.finditer(r"R-[A-Z0-9]{5}", r["quien_informa"])]
    assert len(folios) == len(set(folios)) and set(folios) == mapa
    assert all(r["nivel_evidencia"] in "CDF" for r in filas if "folio R-" in r["quien_informa"])
