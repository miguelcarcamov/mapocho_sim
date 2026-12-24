"""Zn, Cd y Ni estimados contra lo medido (#13).

El modelo no transporta estos metales: se estiman como r · ΔMn, con ΔMn el Mn simulado sobre el de la celda al
inicio (lo que trajo la descarga) y r el cociente metal/ΔMn medido en SF-VTO (Evento.otros_metales). Para comparar con lo medido, que es total, se suma
el fondo del punto: la mediana de sus muestras de la ventana del fondo (21 al 24-11).

Simula el mejor miembro de data/calibracion.json en los puntos de control y, en RM-LA, usa lo que leería la
muestra con mezcla incompleta (Evento.observable). Para cada metal y punto informa:
- el sesgo: mediana de log10(estimado / medido), y el factor que representa;
- la fracción de muestras dentro de la banda que da la dispersión del cociente (p25–p75 en SF-VTO).

SF-VTO es el punto donde se mide el cociente: allí el contraste prueba la simulación del Mn, no el cociente.
La banda solo refleja la dispersión del cociente, no el error del transporte: las bandas del conjunto calibrado
(calibrar.py) son las que cuentan ambos.

    python scripts/contraste/otros_metales.py
    python scripts/contraste/otros_metales.py --so4   # además, el SO₄ y el Mn simulados contra lo medido
"""
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C                              # noqa: E402
from riosim.evento import Evento, horas           # noqa: E402
from riosim.red import ESPECIES                   # noqa: E402

FONDO = ("2026-11-21", "2026-11-24")


def fondo_punto(ev, punto, met):
    v = [m["valor"] for m in ev.serie(punto, met, desde=FONDO[0], hasta=FONDO[1]) if not m["censurado"]]
    return float(np.median(v)) if v else 0.0


def comparar(ev):
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    puntos = [pc for pc in ev.cfg["puntos_control"] if pc["punto_sma"] != "DGA-LA"]
    p = {k: np.array([v]) for k, v in cal["mejor"].items()}
    t, y = C.simular(ev, p, 1, None, puntos)
    idx = ev.indices_observados(puntos)
    s = ESPECIES.index("mn")
    obs = {pc["punto_sma"]: ev.observable(pc, y[:, a, 0, :], None if b is None else y[:, b, 0, :])
           for pc, (a, b) in zip(puntos, idx)}
    exc = {pu: np.maximum(yo[:, s] - yo[0, s], 0.0) for pu, yo in obs.items()}
    om = ev.otros_metales()
    filas = []
    for met in ev.cfg["otros_metales"]["simulables"]:
        x = om.get(met)
        if not x or not x["conservativo"]:
            continue
        for pu, sd in exc.items():
            f0 = fondo_punto(ev, pu, met)
            for m in ev.serie(pu, met, desde=FONDO[1]):
                if m["censurado"] or not m["hora"]:
                    continue
                tt = horas(ev.t0, m["fecha"], m["hora"])
                if not 0 <= tt <= t[-1]:
                    continue
                d = float(np.interp(tt, t, sd))
                filas.append(dict(metal=met, punto=pu, t=tt, medido=m["valor"], est=f0 + x["r"] * d,
                                  lo=f0 + x["p25"] * d, hi=f0 + x["p75"] * d))
    return filas, t, obs


def base_contra_medido(ev, t, obs):
    """Sesgo del SO₄ y del Mn simulados contra lo medido en las mismas muestras."""
    for pu, yo in obs.items():
        for esp in ("so4", "mn"):
            s = ESPECIES.index(esp)
            e = [np.log10(np.interp(tt, t, yo[:, s]) / m["valor"]) for m in ev.serie(pu, esp, desde=FONDO[1])
                 if not m["censurado"] and m["hora"] and 0 <= (tt := horas(ev.t0, m["fecha"], m["hora"])) <= t[-1]]
            print(f"{esp:6}{pu:9}{len(e):4d}{np.median(e):+13.2f}{10 ** np.median(e):8.2f}")


if __name__ == "__main__":
    ev = Evento(RAIZ)
    filas, t, obs = comparar(ev)
    print(f"{'metal':6}{'punto':9}{'n':>4}{'sesgo log10':>13}{'factor':>8}{'en banda':>10}")
    for met in dict.fromkeys(f["metal"] for f in filas):
        for pu in dict.fromkeys(f["punto"] for f in filas if f["metal"] == met):
            g = [f for f in filas if f["metal"] == met and f["punto"] == pu]
            e = np.log10([f["est"] / f["medido"] for f in g])
            dentro = np.mean([f["lo"] <= f["medido"] <= f["hi"] for f in g])
            print(f"{met:6}{pu:9}{len(g):4d}{np.median(e):+13.2f}{10 ** np.median(e):8.2f}{dentro:10.0%}")
    if "--so4" in sys.argv:
        print("\nbase simulada contra medida")
        base_contra_medido(ev, t, obs)
