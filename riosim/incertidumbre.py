"""Rango que muestra la página: dispersión del conjunto aceptado más el error del modelo frente a las muestras.

El rango p05–p95 del conjunto solo recoge la incertidumbre de los parámetros y deja fuera muchas más muestras que el
10 % esperado. Aquí se ensancha con un factor F, el mismo en todos los puntos, sobre el exceso respecto del nivel previo:

    alto = previo + (p95 − previo) · F        bajo = previo + (p05 − previo) / F

F es el cuantil conformal del 90 %: el menor factor con que cada muestra de laboratorio quedaría dentro. Se usan solo las
muestras de la SMA; el Mn estimado desde la conductividad no entra. `validar` lo repite dejando fuera un punto cada vez.
"""
import math

import numpy as np

NIVEL = 0.90
ENSANCHAR = ("mn", "cu")


def _pares(ev, cal, par):
    """(punto, medido, p05, p95, nivel previo) de cada muestra de laboratorio no censurada."""
    th = np.array(cal["t_h"], float)
    out = []
    for pu, t, v, censurado in ev.observaciones(par):
        if pu == "DGA-LA" or pu not in cal["bandas"] or censurado or v <= 0 or not th[0] <= t <= th[-1]:
            continue
        b = cal["bandas"][pu][par]
        out.append((pu, v, *(float(np.interp(t, th, b[k])) for k in ("p05", "p95")), b["p50"][0]))
    return out


def factor_necesario(v, lo, hi, previo):
    """El menor F con que v queda dentro del rango; infinito si ningún F alcanza."""
    if lo <= v <= hi:
        return 1.0
    if v > hi:
        return (v - previo) / (hi - previo) if hi > previo else math.inf
    return (lo - previo) / (v - previo) if v > previo else math.inf


def _cuantil(fs):
    fs = sorted(fs)
    return fs[min(len(fs) - 1, math.ceil(NIVEL * (len(fs) + 1)) - 1)]


def validar(ev, cal, par="mn"):
    """F, cobertura sin y con F, y cobertura de cada punto con el F calculado sin sus muestras."""
    filas = _pares(ev, cal, par)
    need = [(f[0], factor_necesario(*f[1:])) for f in filas]
    F = _cuantil([x for _, x in need])
    if not math.isfinite(F):
        raise ValueError(f"más del 10 % de las muestras de {par} no caben con ningún factor")
    fuera, dentro = {}, 0
    for p in sorted({p for p, _ in need}):
        Fp = _cuantil([x for q, x in need if q != p])
        propios = [x for q, x in need if q == p]
        n = sum(x <= Fp for x in propios)
        dentro += n
        fuera[p] = dict(n=len(propios), factor=round(Fp, 3) if math.isfinite(Fp) else None, dentro=n)
    # Se redondea hacia arriba: F es justo el factor que necesita una muestra, y redondearlo hacia abajo la
    # dejaría fuera de la franja publicada. La cobertura se cuenta con el mismo F que usa la página.
    F = math.ceil(F * 1e4) / 1e4
    return dict(factor=F, n=len(need), dentro_sin=sum(x <= 1 for _, x in need),
                dentro_con=sum(x <= F for _, x in need), dentro_validacion=dentro, por_punto=fuera)


def ensanchar(b, F):
    """Rango ampliado de una serie. Si el percentil ya está del otro lado del nivel previo, se aleja igual."""
    c = b["p50"][0]
    # tres cifras significativas, redondeando hacia afuera: hacia abajo el borde inferior y hacia arriba el
    # superior, para que el redondeo no deje fuera las muestras que el factor F deja justo en el borde
    def r3(x, hacia):
        if x <= 0:
            return 0.0
        q = 10.0 ** (math.floor(math.log10(x)) - 2)
        y = hacia(round(x / q, 9)) * q
        return float(f"{y:.3g}")
    lo = [r3(c + (x - c) / F if x >= c else max(0.0, c - (c - x) * F), math.floor) for x in b["p05"]]
    hi = [r3(c + (x - c) * F if x >= c else c - (c - x) / F, math.ceil) for x in b["p95"]]
    # al redondear, el rango no puede dejar fuera al valor central
    return [min(a, m) for a, m in zip(lo, b["p50"])], [max(a, m) for a, m in zip(hi, b["p50"])]


def vista_pagina(ev, cal):
    """Copia de la calibración como la lee el panel, que usa las claves `mejor`, `p05` y `p95`:

    - `mejor`: la mediana del conjunto, en las series y en la masa al mar;
    - `p05`, `p95`: el rango ampliado en Mn y Cu, el del conjunto en lo demás;
    - parámetros `mejor`: los de la simulación representativa (la más cercana a la mediana), para el simulador
      y para la descarga hora a hora, que necesitan una sola corrida coherente.
    """
    val = {par: validar(ev, cal, par) for par in ENSANCHAR}
    bandas = {}
    for p, pars in cal["bandas"].items():
        bandas[p] = {}
        for par, b in pars.items():
            lo, hi = ensanchar(b, val[par]["factor"]) if par in val else (b["p05"], b["p95"])
            bandas[p][par] = dict(mejor=b["p50"], p05=lo, p95=hi)
    mar = {}
    for esp, m in cal["mar"].items():
        mar[esp] = {k: dict(v, mejor=v["p50"]) for k, v in m.items() if k != "acum_kg"}
        a = m["acum_kg"]
        mar[esp]["acum_kg"] = dict(a, mejor=a["p50"], sin_perdida=a["sin_perdida_p50"])
    rep = cal["representativo"]
    parametros = {k: dict(v, mejor=rep["parametros"][k]) for k, v in cal["parametros"].items()}
    return dict(cal, bandas=bandas, mar=mar, mejor=rep["parametros"], parametros=parametros, incertidumbre=val)
