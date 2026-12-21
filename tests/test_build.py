"""La construcción es reproducible: dos corridas dan archivos idénticos."""
import hashlib
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def _hash():
    return {p: hashlib.sha256((RAIZ / p).read_bytes()).hexdigest() for p in ("web/datos.json", "web/index.html")}


def test_build_determinista():
    subprocess.run([sys.executable, "scripts/build.py"], cwd=RAIZ, check=True, capture_output=True)
    a = _hash()
    subprocess.run([sys.executable, "scripts/build.py"], cwd=RAIZ, check=True, capture_output=True)
    assert _hash() == a
