"""Una sola versión (#80): pyproject.toml manda; uv.lock, el README, el paquete y la página dicen lo mismo."""
import datetime as dt
import json
import re
import shutil
import subprocess
import sys
import tomllib
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts"))
import version as V  # noqa: E402


def test_version_canonica_y_en_todos_lados():
    v = V.actual()
    V.partes(v)   # CalVer canónica
    lock = (RAIZ / "uv.lock").read_text(encoding="utf-8")
    assert re.search(rf'^name = "riosim"\nversion = "{re.escape(v)}"$', lock, re.M), "uv.lock con otra versión"
    assert (RAIZ / "README.md").read_text(encoding="utf-8").startswith(f"**Versión {v}")
    import riosim
    assert riosim.__version__ == v


def test_la_pagina_no_lleva_la_version_a_mano():
    html = (RAIZ / "panel/fuentes/plantilla.html").read_text(encoding="utf-8")
    assert html.count("__RIOSIM_VERSION__") == 4   # meta, título, «Cómo citar» y pie
    assert "__RIOSIM_FECHA__" in html
    assert not re.search(r"\b20\d\d\.\d{1,2}\.\d{1,2}\.\d+\b", html), "versión escrita a mano en la plantilla"


@pytest.mark.parametrize("v", ["2026.12.24.2", "2027.1.5.1", "2028.2.29.12"])
def test_validas(v):
    V.partes(v)


@pytest.mark.parametrize("v", ["2.0.0", "2027.01.05.1", "2026.12.24.0", "2027.2.30.1", "2026.12.24", "v2026.12.24.1"])
def test_invalidas(v):
    with pytest.raises(ValueError):
        V.partes(v)


def test_siguiente():
    hoy = dt.date(2026, 12, 26)
    assert V.siguiente("2026.12.24.2", hoy) == "2026.12.26.1"
    assert V.siguiente("2026.12.26.1", hoy, ["v2026.12.26.1", "v2026.12.26.3"]) == "2026.12.26.4"
    assert V.siguiente("2026.12.24.2", dt.date(2027, 1, 5)) == "2027.1.5.1"
    with pytest.raises(ValueError):
        V.siguiente("2026.12.27.1", hoy)


def test_escribir_y_comprobar(tmp_path):
    import datetime as dt
    (tmp_path / "panel").mkdir()
    for f in ("pyproject.toml", "uv.lock", "README.md", "panel/LEEME.txt"):
        shutil.copy(RAIZ / f, tmp_path / f)
    V.escribir("2026.12.30.1", tmp_path, ahora=dt.datetime(2026, 12, 30, 9, 5))
    linea = "**Versión 2026.12.30.1 · 30 de diciembre de 2026 a las 09:05 de Chile.**"
    for f in ("README.md", "panel/LEEME.txt"):
        assert (tmp_path / f).read_text(encoding="utf-8").splitlines()[0] == linea, f
    assert V.actual(tmp_path) == "2026.12.30.1"
    assert 'name = "riosim"\nversion = "2026.12.30.1"' in (tmp_path / "uv.lock").read_text(encoding="utf-8")
    assert (tmp_path / "README.md").read_text(encoding="utf-8").startswith("**Versión 2026.12.30.1")
    # el resto de uv.lock y pyproject no cambia
    assert (tmp_path / "uv.lock").read_text(encoding="utf-8").replace("2026.12.30.1", V.actual()) == \
        (RAIZ / "uv.lock").read_text(encoding="utf-8")
    r = subprocess.run([sys.executable, str(RAIZ / "scripts/version.py"), "--comprobar", f"v{V.actual()}"], cwd=RAIZ)
    assert r.returncode == 0
    r = subprocess.run([sys.executable, str(RAIZ / "scripts/version.py"), "--comprobar", "v2000.1.1.1"], cwd=RAIZ,
                       capture_output=True)
    assert r.returncode == 1


def test_metadatos_de_cita():
    texto = (RAIZ / "CITATION.cff").read_text(encoding="utf-8")
    assert texto.startswith("cff-version: 1.2.0\n")
    fam = re.findall(r'^  - family-names: "([^"]+)"$', texto, re.M)
    giv = re.findall(r'^    given-names: "([^"]+)"$', texto, re.M)
    cff = dict(authors=[{"family-names": f, "given-names": g} for f, g in zip(fam, giv, strict=True)],
               license=re.search(r"^license: (\S+)$", texto, re.M)[1])
    assert not re.search(r"^version:", texto, re.M)
    zen = json.loads((RAIZ / ".zenodo.json").read_text(encoding="utf-8"))
    pp = tomllib.loads((RAIZ / "pyproject.toml").read_text(encoding="utf-8"))["project"]
    autores = [f"{a['given-names']} {a['family-names']}" for a in cff["authors"]]
    assert autores == [a["name"] for a in pp["authors"]]
    assert [c["name"] for c in zen["creators"]] == [f"{a['family-names']}, {a['given-names']}" for a in cff["authors"]]
    assert cff["license"] == zen["license"] == pp["license"]
    assert "version" not in zen   # la pone el release; así no queda vieja


def test_evento_sin_datos_explica_que_hacer(tmp_path):
    from riosim.evento import Evento
    with pytest.raises(FileNotFoundError, match="RIOSIM_RAIZ"):
        Evento(raiz=tmp_path)
