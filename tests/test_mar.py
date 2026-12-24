"""Ponderación de los campos en el mar (#63), con una respuesta de deriva sintética (sin OpenDrift)."""
import json
import sys
from pathlib import Path

import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts/mar"))
import ponderar as PM  # noqa: E402


class EvFalso:
    def __init__(self, k=(0.0, 0.0), H=(5.0, 5.0)):
        self.cfg = dict(mar_deriva=dict(espesor_m=list(H), semilla=1, nota="prueba",
                                        remocion_dia={e: list(k) for e in ("mn", "cu", "so4")}),
                        otros_metales=dict(simulables=[]))

    def otros_metales(self):
        return {}


def respuesta(tmp, bloque_h=3):
    """Dos bloques de sueltas, 10 partículas cada uno; todas en la malla durante 7 horas de salida."""
    lats, lons = np.arange(-34.0, -33.0, 0.02), np.arange(-72.4, -71.6, 0.02)
    it, celda, bloque, cuenta = [], [], [], []
    for t in range(7):
        for b in range(2):
            if t >= b * bloque_h:                       # el bloque b ya salió
                it += [t, t]
                celda += [100 + t, 400 + b]
                bloque += [b, b]
                cuenta += [4, 6]                       # 10 partículas por bloque, repartidas en dos celdas
    np.savez_compressed(tmp / "respuesta_base.npz", t_salida_h=np.arange(7, dtype=np.float32), it=np.array(it),
                        celda=np.array(celda), bloque=np.array(bloque), cuenta=np.array(cuenta),
                        soltadas=np.array([10, 10]), lats=lats, lons=lons, bloque_h=bloque_h,
                        t0_local="2026-11-24T14:00", utc_local=-3, variante="base",
                        parametros=json.dumps({}), fuentes=json.dumps({}), suelta=json.dumps({}))
    return lats, lons


def test_conserva_la_masa(tmp_path, monkeypatch):
    lats, lons = respuesta(tmp_path)
    monkeypatch.setattr(PM, "RESPUESTAS", tmp_path)
    t_h = np.arange(0, 7, 0.5)
    f = np.ones((len(t_h), 3))                          # 1 kg/s, 3 miembros iguales
    PM.guardar_flujo(t_h, {"mn": f, "cu": f, "so4": f}, 0, tmp_path / "flujo.npz")
    out = PM.ponderar(EvFalso(), flujo=tmp_path / "flujo.npz", salida=tmp_path / "campos.json", mapas_cada_h=1)
    m = out["especies"]["mn"]["mapas"][6]               # hora 6: los dos bloques ya salieron
    dlat, dlon = 0.02 * 111e3, 0.02 * 111e3
    masa = 0.0
    for c, _p05, p50, _p95 in m["celdas"]:
        lat = lats[c // len(lons)]
        masa += p50 * 1e-3 * (dlat * dlon * np.cos(np.radians(lat))) * 5.0
    # masa soltada por bloque = ∫ flujo en las horas del bloque (gradient: medio paso en los extremos)
    esperado = PM.masa_por_bloque(t_h, f[:, :1], 3, 2).sum()
    assert masa == pytest.approx(esperado, rel=2e-3)    # 3 cifras significativas en el JSON


def test_remocion_reduce_con_la_edad(tmp_path, monkeypatch):
    respuesta(tmp_path)
    monkeypatch.setattr(PM, "RESPUESTAS", tmp_path)
    t_h = np.arange(0, 7, 0.5)
    f = np.ones((len(t_h), 3))
    PM.guardar_flujo(t_h, {"mn": f, "cu": f, "so4": f}, 0, tmp_path / "flujo.npz")
    sin = PM.ponderar(EvFalso(), flujo=tmp_path / "flujo.npz", salida=tmp_path / "a.json", mapas_cada_h=1)
    con = PM.ponderar(EvFalso(k=(5.0, 5.0)), flujo=tmp_path / "flujo.npz", salida=tmp_path / "b.json", mapas_cada_h=1)
    a, b = sin["especies"]["mn"]["max_mg_L"]["p50"][6], con["especies"]["mn"]["max_mg_L"]["p50"][6]
    assert 0 < b < a
