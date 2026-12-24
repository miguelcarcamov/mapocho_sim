"""Una sola copia del simulador (#34): sus resultados se fijan contra referencias guardadas, en vez de
compararlo con una segunda implementación.

- Referencias: tests/referencias/red.npz guarda t, dt, concentraciones (cada hora, una celda de cada
  cinco) y balance de los escenarios de tests/referencias/casos_red.py. En la máquina que las generó
  coinciden bit a bit; en otro procesador (el runner de CI) numpy.exp y la potencia de la hidráulica
  pueden diferir en un ulp, que en miles de pasos llega a ~1e-11. Por eso t y dt se exigen exactos y
  el resto con rtol 1e-10: un cambio real del cálculo es muchos órdenes mayor. Si un cambio al modelo
  cambia los resultados a propósito, se regeneran con `python tests/referencias/casos_red.py` y el
  cambio se explica en el commit.
- Sin compilar: el mismo código con NUMBA_DISABLE_JIT=1 da lo mismo que compilado.
- Física: balance de masa con pérdida por tramo, sulfato conservativo.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
import pytest

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI / "referencias"))
import casos_red  # noqa: E402

from riosim.red import ESPECIES, Red  # noqa: E402

REF = np.load(casos_red.ARCHIVO)
MODELOS = casos_red.modelos()


def _comparar(nombre, obtenido):
    esperadas = {k for k in REF.files if k.startswith(nombre + "|")}
    assert set(obtenido) == esperadas, set(obtenido) ^ esperadas
    for k, v in obtenido.items():
        if k.endswith(("|t", "|dt")):
            assert np.array_equal(v, REF[k]), k
        else:
            escala = float(np.max(np.abs(REF[k]))) if REF[k].size else 0.0
            np.testing.assert_allclose(v, REF[k], rtol=1e-10, atol=1e-13 * escala, err_msg=k)


@pytest.mark.parametrize("nombre", sorted(MODELOS))
def test_igual_a_la_referencia(nombre):
    _comparar(nombre, casos_red.aplanar(nombre, *Red(MODELOS[nombre]).simular()))


SIN_JIT = """
import json, sys
import numpy as np
sys.path[:0] = [sys.argv[1], sys.argv[2], sys.argv[3]]
import casos_red
from riosim.red import Red
m = dict(casos_red.modelos()["{caso}"], horas=2)
t, c, info = Red(m).simular()
print(json.dumps(dict(t=np.asarray(t).tolist(), c=np.asarray(c).tolist(), perdido=np.asarray(info["balance"]["perdido"]).tolist())))
"""


@pytest.mark.parametrize("caso", ["lote_observar", "qhid_observar"])
def test_sin_compilar_da_lo_mismo(caso):
    """La versión legible es el mismo código sin compilar: con NUMBA_DISABLE_JIT=1 da lo mismo bit a bit."""
    m = dict(MODELOS[caso], horas=2)
    t, c, info = Red(m).simular()
    env = dict(os.environ, NUMBA_DISABLE_JIT="1")
    r = subprocess.run([sys.executable, "-c", SIN_JIT.replace("{caso}", caso), str(AQUI / "referencias"), str(AQUI),
                        str(AQUI.parent)], env=env, capture_output=True, text=True, check=True)
    py = json.loads(r.stdout)
    assert np.array_equal(np.asarray(py["t"]), np.asarray(t))
    assert np.array_equal(np.asarray(py["c"]), np.asarray(c))
    np.testing.assert_allclose(py["perdido"], info["balance"]["perdido"], rtol=1e-12, atol=0)


@pytest.mark.parametrize("nombre", ["por_tramo", "lote_por_tramo"])
def test_balance_con_perdida_por_tramo(nombre):
    """entra − sale − perdido = Δmasa también con un decaimiento propio por tramo (k_mn_abajo)."""
    _, _, info = Red(MODELOS[nombre]).simular()
    b = info["balance"]
    lhs = b["entra"] - b["sale"] - b["perdido"]
    assert np.allclose(lhs, b["masa"] - b["masa0"], rtol=1e-9, atol=1e-6)


@pytest.mark.parametrize("nombre", ["base", "lote", "sin_descarga", "lote_por_tramo"])
def test_sulfato_conservativo(nombre):
    """El sulfato no decae: no se pierde nada y su balance cierra con lo que entró, sin término de pérdida.
    Sin cambios de régimen de caudal (Q_t, Q_hid_t): al cambiar de régimen se conservan las concentraciones y no
    la masa (cuasi permanente, ver Red), así que ahí el balance no cierra por construcción."""
    _, _, info = Red(MODELOS[nombre]).simular()
    b, s = info["balance"], ESPECIES.index("so4")
    assert np.all(np.asarray(b["perdido"])[..., s] == 0)
    err = np.asarray(b["masa"])[..., s] - (np.asarray(b["masa0"])[..., s] + np.asarray(b["entra"])[..., s] - np.asarray(b["sale"])[..., s])
    escala = np.abs(np.asarray(b["masa0"])[..., s]) + np.abs(np.asarray(b["entra"])[..., s]) + 1.0
    assert np.all(np.abs(err) / escala < 1e-10)
