"""Residuos del modelo contra las observaciones y las dos funciones objetivo que se arman con ellos (#34).

    obs = observaciones.armar(ev, ...)
    t, y = calibrar.simular(ev, p, n, obs.hasta, obs.puntos)
    res = residuos(ev, obs, t, y)
    puntaje, detalle = rmse_ponderado(res, pesos)     # GLUE
    log_l = log_l_sigma(res)                          # nautilus

Un residuo es log10(modelo) − log10(medido). Para cada serie, `residuos` entrega una matriz
(filas, miembros): una fila por muestra (puntual), por ventana (carga) o por medición (prensa).

- rmse_ponderado: media cuadrática con pesos fijos. Cada (parámetro, punto) pesa su peso, tenga 30
  muestras u 800; cada ventana de carga pesa `peso_carga`. Es el puntaje de GLUE.
- log_l_sigma: verosimilitud log-normal con una σ por grupo integrada con el prior de Jeffreys,
  log L = −Σ_g (n_g / 2) · log(media de e² en el grupo g), con n_g = días con muestra (unidades
  independientes, no muestras). Es la de nautilus. Las series con error conocido (el cociente de
  pendientes SO4/Mn de #46, covarianza del bootstrap) suman en cambio −½ eᵀ C⁻¹ e.
"""
from __future__ import annotations

import math

import numpy as np

from .observaciones import FONDO_LA_MN, theil_sen
from .red import ESPECIES


def serie_observable(ev, t, y, par_idx, pc, especie, tt):
    """La serie simulada en un punto, interpolada a las horas de muestreo (miembros, muestras).

    par_idx es (celda del punto, celda del brazo o None). Donde hay brazo, lo que se compara con
    la muestra no es el agua mezclada sino la combinación que mide el operador de observación.
    """
    j, jb = par_idx
    serie = lambda col: np.stack([np.interp(tt, t, y[:, col, k, especie]) for k in range(y.shape[2])], axis=0)
    return ev.observable(pc, serie(j), None if jb is None else serie(jb))


def residuos(ev, obs, t, y, orden=None):
    """[(serie, residuos (filas, miembros))] para todas las series de `obs`.

    Las columnas de y siguen el orden con que se simuló (`orden`, por defecto obs.puntos), que puede
    traer más puntos que los observados: los de fuera de muestra van después."""
    idx = ev.indices_observados(orden or obs.puntos)
    out = []
    for s in obs.series:
        if s.tipo == "puntual":
            sim = serie_observable(ev, t, y, idx[s.j], obs.puntos[s.j], s.especie, s.t)
            out.append((s, (np.log10(np.maximum(sim, 1e-6)) - np.log10(s.v)[None, :]).T))
        elif s.tipo == "carga":
            r = []
            for (_, tt, qq, _), o in zip(s.filas, s.v):
                sim = serie_observable(ev, t, y, idx[s.j], obs.puntos[s.j], s.especie, tt)
                mod = (np.maximum(sim - FONDO_LA_MN, 0) * qq[None, :]).sum(axis=1)
                r.append(np.log10(np.maximum(mod, 1e-9)) - math.log10(o))
            out.append((s, np.array(r)))
        elif s.tipo == "prensa":
            r = []
            for (j, h0, h1, *_), v in zip(s.filas, s.v):
                sel = (t >= h0) & (t <= h1)
                r.append(np.log10(np.maximum(np.median(y[sel, j, :, s.especie], axis=0), 1e-6)) - math.log10(v))
            out.append((s, np.array(r)))
        elif s.tipo == "pendiente":
            i_mn, i_so4 = ESPECIES.index("mn"), ESPECIES.index("so4")
            r = []
            for (j, tt, jr, tr, _), v in zip(s.filas, s.v):
                pend = lambda jj, t_: theil_sen(serie_observable(ev, t, y, idx[jj], obs.puntos[jj], i_mn, t_),
                                                serie_observable(ev, t, y, idx[jj], obs.puntos[jj], i_so4, t_))
                q = pend(j, tt) / pend(jr, tr)
                r.append(np.log10(np.maximum(q, 1e-6)) - math.log10(v))
            out.append((s, np.array(r)))
        else:
            raise ValueError(f"tipo de serie desconocido: {s.tipo}")
    return out


def rmse_ponderado(res, pesos, peso_carga=1.0):
    """Puntaje de GLUE (miembros,) y el error típico en log10 de cada serie, por (parámetro, punto) o
    (carga, ventana). Solo las series con `entra` cuentan en el puntaje; las demás se informan."""
    total, peso, detalle = 0.0, 0.0, {}
    for s, r in res:
        par, punto = s.nombre.split("|", 1)
        if s.tipo == "puntual":
            if par not in pesos:
                continue
            r2 = r.T ** 2                       # (miembros, muestras)
            detalle[(par, punto)] = np.sqrt(r2.mean(axis=1))
            if s.entra:
                total = total + pesos[par] * r2.mean(axis=1)
                peso += pesos[par]
        elif s.tipo == "carga":
            if peso_carga <= 0:
                continue
            for (etiqueta, *_), fila in zip(s.filas, r):
                r2 = fila ** 2
                detalle[("carga", etiqueta)] = np.sqrt(r2)
                total = total + peso_carga * r2
                peso += peso_carga
        # la prensa no entra al puntaje de GLUE
    return np.sqrt(total / peso), detalle


def agrupados(res, solo_objetivo=True):
    """Residuos por grupo de σ común: [(grupo, residuos (filas, miembros), días)], en orden de aparición.
    Las series con σ conocida (pendiente) no van aquí: ver conocidas."""
    g = {}
    for s, r in res:
        if (solo_objetivo and not s.entra) or s.sigma is not None:
            continue
        a = g.get(s.grupo)
        g[s.grupo] = (r, s.dias) if a is None else (np.concatenate([a[0], r]), a[1] + s.dias)
    return [(k, r, d) for k, (r, d) in g.items()]


def conocidas(res, solo_objetivo=True):
    """Las series con error conocido, blanqueadas: [(nombre, z (filas, miembros))] con z = L⁻¹ e y la
    covarianza = L Lᵀ (o e/σ si solo hay σ). Σ z² es entonces eᵀ C⁻¹ e."""
    out = []
    for s, r in res:
        if s.sigma is None or (solo_objetivo and not s.entra):
            continue
        if s.cov is not None:
            out.append((s.nombre, np.linalg.solve(np.linalg.cholesky(s.cov), r)))
        else:
            out.append((s.nombre, r / s.sigma[:, None]))
    return out


def log_l_sigma(res):
    """Verosimilitud (miembros,) con una σ por grupo integrada (prior de Jeffreys) y n = días con muestra.
    Las series con error conocido suman su término normal, −½ eᵀ C⁻¹ e (con la covarianza entre filas)."""
    total = 0.0
    for _, r, dias in agrupados(res):
        total = total - 0.5 * dias * np.log(np.mean(r ** 2, axis=0) + 1e-12)
    for _, z in conocidas(res):
        total = total - 0.5 * np.sum(z ** 2, axis=0)
    return total
