"""Repartir la calibración entre procesos no puede cambiar el resultado."""
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def test_paralelo_da_lo_mismo_que_serie():
    """Las mismas combinaciones, en un núcleo y en todos, bit a bit iguales.

    El paso de tiempo lo fija el miembro más restrictivo, así que antes el resultado de una
    combinación dependía de con quiénes compartiera lote; ahora se fija una vez para todas."""
    r = subprocess.run([sys.executable, str(RAIZ / "scripts/calibrar.py"), "--verificar-paralelo", "24"],
                       capture_output=True, text=True, cwd=RAIZ, timeout=900)
    assert r.returncode == 0, r.stdout + r.stderr
    assert "idéntico bit a bit" in r.stdout, r.stdout
