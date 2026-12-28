"""El pozo medido del mapa repite los datos del informe, y el mapa de pozos abre con el supuesto que declara."""
import csv
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
MEDIDOS = json.loads((RAIZ / "data/pozos/pozos_medidos.json").read_text(encoding="utf-8"))
FUENTE = (RAIZ / "panel/fuentes/pozos.js").read_text(encoding="utf-8")


def test_los_valores_son_los_del_registro_de_mediciones():
    with open(RAIZ / "data/mediciones_terceros.csv", encoding="utf-8-sig") as f:
        filas = [r for r in csv.DictReader(f) if r["matriz"] == "pozo"]
    for pozo in MEDIDOS:
        assert pozo["fecha"] == "2026-12-20" and pozo["fuente"]["url"] in {r["url"] for r in filas}
        for v in pozo["valores"]:
            propias = [r for r in filas if r["parametro"] == v["parametro"] and v["laboratorio"] in r["institucion"]]
            assert len(propias) == 1, v
            columna = "limite_deteccion" if v["signo"] == "<" else "valor"
            assert float(propias[0][columna]) == pytest.approx(v["valor"])


def test_cada_antecedente_tiene_enlace_fecha_y_traduccion():
    for pozo in MEDIDOS:
        assert pozo["ubicacion_aproximada"] and pozo["ubicacion_url"].startswith("https://")
        for a in pozo["antecedentes"]:
            assert a["url"].startswith("https://") and re.fullmatch(r"2026-12-\d\d", a["fecha"])
            assert a["es"] and a["en"] and a["pt"]


def test_el_mapa_abre_en_verde_y_con_la_velocidad_medida_en_santiago():
    assert "let escenario='rapido'" in FUENTE
    m = re.search(r"rapido:\{K:([\d.]+),i:([\d.]+),ne:([\d.]+)", FUENTE)
    k, i, ne = (float(x) for x in m.groups())
    assert 3 <= k * i / ne <= 4 + 1e-9
    colores = re.search(r"const swatches=\[([^\]]+)\]", FUENTE)[1].replace("'", "").split(",")
    assert colores[:4] == ["#4ac69e", "#ffca28", "#ff8427", "#cf1646"]


@pytest.mark.skipif(not shutil.which("node"), reason="requiere Node para el motor del navegador")
def test_un_pozo_junto_al_rio_parte_sin_cambio_y_despues_sube():
    motor = RAIZ / "panel/fuentes/acuifero.js"
    codigo = f"""const G=require({json.dumps(str(motor))}).GWphysics;
    const src=Array.from({{length:745}},(_,h)=>[h/24,h<24?0:h<400?10:1]);
    const rapido={{K:75,i:.008,ne:.15,a:20,mix:.3,R:1}},central={{K:25,i:.004,ne:.1,a:5,mix:.1,R:362}};
    const A=G.profile(79,src,rapido),B=G.profile(79,src,central),L=G.profile(16000,src,rapido);
    console.log(JSON.stringify([A.at(0),A.at(1),A.at(31),B.at(31),L.at(31)]))"""
    inicio, dia1, dia31, central, lejano = json.loads(subprocess.check_output(["node", "-e", codigo], text=True))
    assert inicio == 0 and dia1 < 0.01
    assert dia31 > 0.1
    assert central < 0.01 and lejano < 0.01
