"""La versión del proyecto: una sola, CalVer AAAA.M.D.N, para el paquete, la página y el tag (#80).

N cuenta las versiones publicadas el mismo día (fecha de Chile continental) y parte en 1. Se escribe en la forma
canónica de PEP 440, sin ceros a la izquierda (2027.1.5.1, no 2027.01.05.1), para que el tag, PyPI y la página
digan exactamente lo mismo. La fuente es `pyproject.toml`; este guion la cambia también en `uv.lock` y en el
encabezado del README, y panel/generar.py la copia en la página.

    python scripts/version.py              # muestra la versión actual y la siguiente
    python scripts/version.py --escribir   # escribe la siguiente (en una rama, para un PR «versión X»)
    python scripts/version.py --escribir 2026.12.26.2   # una versión dada
    python scripts/version.py --comprobar v2026.12.26.1 # falla si el tag no coincide (lo usa el workflow)
"""
from __future__ import annotations

import argparse
import datetime as dt
import re
import subprocess
import sys
import tomllib
from pathlib import Path
from zoneinfo import ZoneInfo

RAIZ = Path(__file__).resolve().parents[1]
PATRON = re.compile(r"^(\d{4})\.(\d{1,2})\.(\d{1,2})\.(\d+)$")
ZONA = ZoneInfo("America/Santiago")


def partes(v: str) -> tuple[int, int, int, int]:
    """(año, mes, día, n) de una versión válida y canónica; ValueError si no lo es."""
    m = PATRON.match(v)
    if not m:
        raise ValueError(f"{v!r} no tiene la forma AAAA.M.D.N")
    a, me, d, n = map(int, m.groups())
    dt.date(a, me, d)   # fecha válida
    if v != f"{a}.{me}.{d}.{n}" or n < 1:
        raise ValueError(f"{v!r} no es canónica: se escribe {a}.{me}.{d}.{max(n, 1)} (sin ceros a la izquierda, N ≥ 1)")
    return a, me, d, n


def fecha(v: str) -> dt.date:
    a, me, d, _ = partes(v)
    return dt.date(a, me, d)


def siguiente(actual: str, hoy: dt.date, tags=()) -> str:
    """La versión que sigue a `actual` publicada `hoy`, sin repetir ninguna de `tags` (con o sin «v»)."""
    usadas = [actual] + [t.removeprefix("v") for t in tags]
    n = [partes(v)[3] for v in usadas if PATRON.match(v) and fecha(v) == hoy]
    if fecha(actual) > hoy:
        raise ValueError(f"la versión actual {actual} es posterior a hoy ({hoy})")
    return f"{hoy.year}.{hoy.month}.{hoy.day}.{max(n, default=0) + 1}"


def actual(raiz: Path = RAIZ) -> str:
    return tomllib.loads((raiz / "pyproject.toml").read_text(encoding="utf-8"))["project"]["version"]


def _reemplazar_una(texto: str, patron: str, nuevo: str, archivo: str) -> str:
    salida, n = re.subn(patron, nuevo, texto, count=1, flags=re.MULTILINE)
    if n != 1:
        raise ValueError(f"no encontré la versión en {archivo}")
    return salida


MESES = ("enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
         "noviembre", "diciembre")


def encabezado(v: str, ahora=None) -> str:
    """La primera línea del README y de panel/LEEME.txt: la versión, su fecha y la hora de Chile en que se escribe."""
    import datetime as dt
    from zoneinfo import ZoneInfo
    a, m, d, _ = partes(v)
    ahora = ahora or dt.datetime.now(ZoneInfo("America/Santiago"))
    return f"**Versión {v} · {d} de {MESES[m - 1]} de {a} a las {ahora:%H:%M} de Chile.**"


def escribir(v: str, raiz: Path = RAIZ, ahora=None) -> None:
    partes(v)
    linea = encabezado(v, ahora)
    archivos = {
        "pyproject.toml": (r'^version = "[^"]*"', f'version = "{v}"'),
        "uv.lock": (r'(^name = "riosim"\nversion = )"[^"]*"', rf'\g<1>"{v}"'),
        "README.md": (r"^\*\*Versión [0-9.]+[^\n]*", linea),
        "panel/LEEME.txt": (r"^\*\*Versión [0-9.]+[^\n]*", linea),
    }
    for nombre, (patron, nuevo) in archivos.items():
        p = raiz / nombre
        if nombre == "panel/LEEME.txt" and not p.exists():
            continue
        p.write_text(_reemplazar_una(p.read_text(encoding="utf-8"), patron, nuevo, nombre), encoding="utf-8")


def tags_git(raiz: Path = RAIZ) -> list[str]:
    try:
        r = subprocess.run(["git", "tag", "--list", "v*"], cwd=raiz, capture_output=True, text=True, check=True)
    except (OSError, subprocess.CalledProcessError):
        return []
    return r.stdout.split()


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--escribir", nargs="?", const="", default=None, metavar="VERSION",
                    help="escribe la versión dada, o la siguiente si no se da")
    ap.add_argument("--comprobar", metavar="TAG", help="sale con error si TAG no es v<versión actual>")
    a = ap.parse_args(argv)
    v = actual()
    if a.comprobar is not None:
        if a.comprobar != f"v{v}":
            print(f"el tag {a.comprobar} no coincide con la versión de pyproject.toml (v{v})", file=sys.stderr)
            return 1
        partes(v)
        print(f"tag {a.comprobar} = versión {v}")
        return 0
    hoy = dt.datetime.now(ZONA).date()
    sig = siguiente(v, hoy, tags_git())
    if a.escribir is None:
        print(f"actual {v} · siguiente {sig}")
        return 0
    nueva = a.escribir or sig
    if nueva == v or nueva in {t.removeprefix("v") for t in tags_git()}:
        print(f"la versión {nueva} ya existe", file=sys.stderr)
        return 1
    escribir(nueva)
    print(f"{v} → {nueva}: pyproject.toml, uv.lock, README.md, panel/LEEME.txt")
    return 0


if __name__ == "__main__":
    sys.exit(main())
