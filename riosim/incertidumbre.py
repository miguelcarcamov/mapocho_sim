"""Rango que muestra la página: dispersión del conjunto aceptado más el error del modelo frente a las muestras.

El rango p05–p95 del conjunto solo recoge la incertidumbre de los parámetros y deja fuera muchas más muestras que el
10 % esperado. Hay dos maneras de agregar el error del modelo, según la calibración:

1. Con σ por serie (calibración bayesiana, scripts/calibrar_nautilus.py). La verosimilitud supone
   log10(medido) = log10(modelo) + e, e ~ Normal(0, σ_j), y guarda σ_j de cada serie en `error_por_punto`.
   El rango es el predictivo del posterior: en escala logarítmica se suman en cuadratura la dispersión del
   conjunto y el error del modelo, a cada lado de la mediana:

       log alto = log p50 + √((log p95 − log p50)² + (z·σ)²)      z = 1,645 (90 % central)
       log bajo = log p50 − √((log p50 − log p05)² + (z·σ)²)

   Se aplica a Mn, Cu y sulfato. Un punto sin serie propia usa la σ del punto calibrado más cercano aguas
   arriba (aguas abajo de Los Almendros no hay muestras con que estimarla).

2. Sin σ (GLUE, data/calibracion.json actual). Se ensancha con un factor F, el mismo en todos los puntos, sobre el
   exceso respecto del nivel previo:

       alto = previo + (p95 − previo) · F        bajo = previo + (p05 − previo) / F

   F es el cuantil conformal del 90 %: el menor factor con que cada muestra de laboratorio quedaría dentro. Se usan
   solo las muestras de la SMA; el Mn estimado desde la conductividad no entra. `validar` lo repite dejando fuera un
   punto cada vez.
"""
import math

import numpy as np

NIVEL = 0.90
ENSANCHAR = ("mn", "cu")
ENSANCHAR_SIGMA = ("mn", "cu", "so4")
Z = 1.6448536269514722          # cuantil 95 % de la normal: rango del 90 % central
# Puntos del cauce principal, de aguas arriba hacia aguas abajo.
CAUCE = ("SF-VTO", "SF-PMS", "SF-AYL", "RM-LA", "NIL", "DGA-LA", "C-ARR", "HUA", "PFA", "COL", "MAI", "CAB", "MAR")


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


def bayesiana(cal) -> bool:
    """La calibración viene de un muestreo del posterior (nautilus), con σ por serie en la verosimilitud.
    GLUE también guarda `error_por_punto`, pero la página publicada usa el factor F hasta que se decida otra cosa."""
    return "nautilus" in str(cal.get("metodo", ""))


def sigmas(cal):
    """σ (log10) de cada serie que la calibración estimó, {par: {punto: σ}}; vacío si no es bayesiana."""
    if not bayesiana(cal):
        return {}
    out = {}
    for k, v in (cal.get("error_por_punto") or {}).items():
        if "|" not in k or not isinstance(v, dict) or "mediana" not in v:
            continue
        par, pu = k.split("|", 1)
        if par in ENSANCHAR_SIGMA and pu in CAUCE:
            out.setdefault(par, {})[pu] = float(v["mediana"])
    return out


def sigma_en(sig, punto):
    """σ de un punto: la suya o la del punto calibrado más cercano aguas arriba. Fuera del cauce principal
    (canales, esteros), la del último punto calibrado."""
    orden = [p for p in CAUCE if p in sig]
    if not orden:
        return None
    if punto not in CAUCE:
        return sig[orden[-1]]
    i = CAUCE.index(punto)
    arriba = [p for p in orden if CAUCE.index(p) <= i]
    return sig[arriba[-1]] if arriba else sig[orden[0]]


def _r3(x, hacia):
    """Tres cifras significativas, redondeando hacia afuera."""
    if x <= 0:
        return 0.0
    q = 10.0 ** (math.floor(math.log10(x)) - 2)
    return float(f"{hacia(round(x / q, 9)) * q:.3g}")


def ensanchar_sigma(b, s):
    """Rango predictivo del 90 %: dispersión del conjunto y error del modelo σ (log10), en cuadratura."""
    lo, hi = [], []
    for a, m, c in zip(b["p05"], b["p50"], b["p95"]):
        if m <= 0:
            lo.append(a); hi.append(c); continue
        lm = math.log10(m)
        da = lm - math.log10(a) if a > 0 else 0.0
        dc = math.log10(c) - lm if c > 0 else 0.0
        lo.append(_r3(10 ** (lm - math.hypot(max(da, 0.0), Z * s)), math.floor))
        hi.append(_r3(10 ** (lm + math.hypot(max(dc, 0.0), Z * s)), math.ceil))
    return [min(a, m) for a, m in zip(lo, b["p50"])], [max(a, m) for a, m in zip(hi, b["p50"])]


def validar_sigma(ev, cal, par="mn"):
    """Cobertura de las muestras de laboratorio de la SMA con el rango del conjunto y con el rango predictivo.
    Es una comprobación dentro de la muestra: las σ se estimaron con estas mismas muestras."""
    sig = sigmas(cal).get(par, {})
    th = np.array(cal["t_h"], float)
    # Junta Molina se muestrea antes de que el San Francisco termine de mezclarse con el Molina: la muestra se
    # compara, igual que en la verosimilitud, con mezclada + β·(aguas arriba − mezclada).
    mezcla = {p["punto_sma"]: p["mezcla"] for p in ev.cfg.get("puntos_control", []) if p.get("mezcla")}
    n = sin = con = 0
    por_punto = {}
    for pu, t, v, censurado in ev.observaciones(par):
        if pu == "DGA-LA" or pu not in cal["bandas"] or censurado or v <= 0 or not th[0] <= t <= th[-1]:
            continue
        b = cal["bandas"][pu][par]
        if pu in mezcla and mezcla[pu]["desde"] in cal["bandas"]:
            a, beta = cal["bandas"][mezcla[pu]["desde"]][par], mezcla[pu]["beta"]
            b = {k: [m + beta * (x - m) for m, x in zip(b[k], a[k])] for k in ("p05", "p50", "p95")}
        s = sigma_en(sig, pu)
        lo, hi = ensanchar_sigma(b, s)
        a, c = (float(np.interp(t, th, b[k])) for k in ("p05", "p95"))
        x, y = float(np.interp(t, th, lo)), float(np.interp(t, th, hi))
        n += 1; sin += a <= v <= c; con += x <= v <= y
        q = por_punto.setdefault(pu, dict(n=0, dentro=0, sigma=round(s, 3), factor=round(10 ** s, 2)))
        q["n"] += 1; q["dentro"] += x <= v <= y
    return dict(metodo="sigma", n=n, dentro_sin=sin, dentro_con=con, por_punto=por_punto)


def vista_pagina(ev, cal):
    """Copia de la calibración como la lee el panel, que usa las claves `mejor`, `p05` y `p95`:

    - `mejor`: la mediana del conjunto, en las series y en la masa al mar;
    - `p05`, `p95`: el rango ampliado (con σ en Mn, Cu y sulfato; con F en Mn y Cu), el del conjunto en lo demás;
    - parámetros `mejor`: los de la simulación representativa (la más cercana a la mediana), para el simulador
      y para la descarga hora a hora, que necesitan una sola corrida coherente.
    """
    sig = sigmas(cal)
    if sig:
        val = {par: validar_sigma(ev, cal, par) for par in ENSANCHAR_SIGMA if par in sig}
    else:
        val = {par: validar(ev, cal, par) for par in ENSANCHAR}
    bandas = {}
    for p, pars in cal["bandas"].items():
        bandas[p] = {}
        for par, b in pars.items():
            if sig and par in sig:
                lo, hi = ensanchar_sigma(b, sigma_en(sig[par], p))
            elif not sig and par in val:
                lo, hi = ensanchar(b, val[par]["factor"])
            else:
                lo, hi = b["p05"], b["p95"]
            bandas[p][par] = dict(mejor=b["p50"], p05=lo, p95=hi, **({"fondo": b["fondo"]} if "fondo" in b else {}))
    mar = {}
    for esp, m in cal["mar"].items():
        # los cuantiles con la mediana como cifra principal; los números sueltos (k_alto, #70) pasan tal cual
        mar[esp] = {k: dict(v, mejor=v["p50"]) if isinstance(v, dict) else v for k, v in m.items() if k != "acum_kg"}
        a = m["acum_kg"]
        mar[esp]["acum_kg"] = dict(a, mejor=a["p50"], sin_perdida=a["sin_perdida_p50"])
    rep = cal["representativo"]
    parametros = {k: dict(v, mejor=rep["parametros"][k]) for k, v in cal["parametros"].items()}
    return dict(cal, bandas=bandas, mar=mar, mejor=rep["parametros"], parametros=parametros, incertidumbre=val)
