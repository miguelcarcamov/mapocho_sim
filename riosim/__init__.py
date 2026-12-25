"""riosim: transporte 1D de metales en una red de ríos, con los datos del derrame de Los Bronces (2026).

La versión es una sola para el paquete, la página y el release (CalVer AAAA.M.D.N, #80); su fuente es
pyproject.toml y se cambia con scripts/version.py. Desde una copia del repositorio se lee de ahí (una
instalación editable guarda la versión del momento en que se instaló); instalado desde PyPI, de sus metadatos.
"""
import tomllib as _tomllib
from importlib.metadata import PackageNotFoundError as _NoInstalado, version as _version
from pathlib import Path as _Path

_pp = _Path(__file__).resolve().parents[1] / "pyproject.toml"
_proyecto = _tomllib.loads(_pp.read_text(encoding="utf-8")).get("project", {}) if _pp.exists() else {}
if _proyecto.get("name") == "riosim":
    __version__ = _proyecto["version"]
else:
    try:
        __version__ = _version("riosim")
    except _NoInstalado:
        __version__ = "desconocida"
