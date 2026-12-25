"""Reconstruye el flujo de masa de la descarga, s(t), como problema inverso lineal (#45).

    python scripts/fuente_inversa.py --especie mn                       # mejor miembro, λ por validación cruzada
    python scripts/fuente_inversa.py --especie mn --miembros 200        # + conjunto del posterior
    python scripts/fuente_inversa.py --especie so4 --bloque 12 --regularizador suave --figura /tmp/s.png

1. Mejor miembro de una calibración de nautilus: su hidráulica (caudales, velocidad, dispersión, pérdida)
   fija c = c₀ + G·s (riosim/inversa.py). Se resuelve s ≥ 0 para una serie de λ y se elige λ por
   validación cruzada dejando días fuera, con el error del modelo por serie que estimó la calibración y la
   regla de un error estándar (o por el codo de la curva L, con --criterio curva).
2. Conjunto (--miembros N): N miembros sorteados del posterior (el .npz de la calibración, con sus pesos).
   Cada uno trae su hidráulica y su G; con el λ del paso 1 se reconstruye su s(t). La dispersión entre
   miembros es la incertidumbre que viene de no conocer bien caudales, velocidad y pérdida.

Las mediciones son las de calibrar_nautilus.Problema, con la prensa aguas abajo salvo --sin-prensa.
Compara con dos fuentes conocidas: la del miembro (balance del titular × factores, más el rebalse y el
residual calibrados) y la informada (solo el balance del titular).

Salida: data/experimentos/inversa_<especie>.json (o --salida).
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import math
import os
import sys
import time
from dataclasses import dataclass
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))

ESTIMADAS = ("rebalse", "residual", "no_informada")   # fuentes que no están en el balance del titular
PERCENTILES = (5, 50, 95)


def argumentos():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--especie", default="mn", choices=("mn", "cu", "so4"))
    ap.add_argument("--referencia", default="data/experimentos/E4_caudal_diario.json",
                    help="calibración de nautilus: el .json da el mejor miembro y el .npz el posterior")
    ap.add_argument("--bloque", type=float, default=6.0, help="horas por bloque de la base")
    ap.add_argument("--regularizador", default="tv", choices=("tv", "suave"))
    ap.add_argument("--lambdas", default="1e-2:1e2:25", help="min:max:n, en escala log")
    ap.add_argument("--criterio", default="cv", choices=("cv", "curva"), help="cómo se elige λ")
    ap.add_argument("--pliegues", type=int, default=5, help="grupos de días de la validación cruzada")
    ap.add_argument("--miembros", type=int, default=0, help="miembros del posterior para el conjunto")
    ap.add_argument("--semilla", type=int, default=2026)
    ap.add_argument("--sin-prensa", action="store_true", help="sin las mediciones de prensa aguas abajo")
    ap.add_argument("--salida", default=None)
    ap.add_argument("--figura", default=None, help="PNG con s(t), la curva L y la validación cruzada")
    return ap.parse_args()


# ── Un miembro ────────────────────────────────────────────────────────────────────────────────────────

@dataclass
class Miembro:
    """Un miembro listo para invertir: su transporte, la base, c₀, G y el desajuste afín en s."""
    p: dict
    transporte: object
    base: object
    y0: np.ndarray
    G: np.ndarray
    desajuste: object

    @property
    def fuente(self) -> np.ndarray:
        """La s(t) que supone la calibración paramétrica para este miembro, por bloque."""
        return self.base.promediar(self.transporte.fuente_modelo())


def preparar(ev, prob, obs, p, especie, bloque, nucleos, base=None) -> Miembro:
    from riosim.inversa import Base, Desajuste, Transporte
    tr = Transporte(ev, p, especie, prob.puntos, prob.hasta, nucleos=nucleos)
    if base is None:   # desde que la descarga tiene caudal hasta la última muestra: después el río no ve nada
        base = Base(float(np.flatnonzero(tr.q_hid > 0)[0]), min(float(tr.horas), math.ceil(obs.ultima_hora)), bloque)
    y0 = tr.sin_descarga()
    G = tr.respuesta(base.horaria(tr.horas))
    return Miembro(p, tr, base, y0, G, Desajuste(obs.lineal(tr.t, y0, G)))


def sortear(referencia: Path, p_mejor: dict, n: int, semilla: int) -> list[dict]:
    """n miembros del posterior según sus pesos; los parámetros que no se muestrearon, los del mejor."""
    z = np.load(referencia.with_suffix(".npz"))
    w = z["peso"] / z["peso"].sum()
    idx = np.random.default_rng(semilla).choice(len(w), size=n, replace=True, p=w)
    return [p_mejor | dict(zip(z["nombres"].tolist(), map(float, z["valores"][i]))) for i in idx]


# ── λ y conjunto ──────────────────────────────────────────────────────────────────────────────────────

def elegir_lambda(m: Miembro, a, escala, x0):
    """La curva de reconstrucciones por λ, su puntaje de validación cruzada y el λ elegido."""
    from riosim.inversa import curva_l, esquina, un_error_estandar, validacion_cruzada
    lo, hi, n = a.lambdas.split(":")
    lams = np.logspace(math.log10(float(lo)), math.log10(float(hi)), int(n))
    curva = curva_l(m.desajuste, lams, m.base.n, a.regularizador, escala, x0)
    sigma = {k: e["mediana"] for k, e in json.load(open(RAIZ / a.referencia))["error_modelo"].items()}
    _, cv = validacion_cruzada(m.desajuste.series, sigma, lams, m.base.n, a.pliegues, a.regularizador, escala, x0)
    indices = dict(cv=un_error_estandar(cv), cv_minimo=int(np.argmin(cv.mean(axis=0))), curva=esquina(curva))
    k = indices[a.criterio]
    print(f"  λ: validación cruzada {curva[indices['cv']].lam:.3g} (mínimo en {curva[indices['cv_minimo']].lam:.3g}),"
          f" codo de la curva L {curva[indices['curva']].lam:.3g}"
          f" → {curva[k].lam:.3g}")
    return curva, cv, k, indices


def conjunto(ev, prob, obs, a, mejor: Miembro, lam, escala, x0, nucleos) -> dict:
    """Reconstruye s(t) con el mismo λ para cada miembro sorteado del posterior."""
    from riosim.inversa import reconstruir
    s, fuente, ajuste = [], [], []
    t_ini = time.time()
    for i, p in enumerate(sortear(RAIZ / a.referencia, mejor.p, a.miembros, a.semilla)):
        m = preparar(ev, prob, obs, p, a.especie, a.bloque, nucleos, base=mejor.base)
        r = reconstruir(m.desajuste, lam, m.base.n, a.regularizador, escala, x0)
        s.append(r.s)
        fuente.append(m.fuente)
        ajuste.append(dict(menos_log_l=r.desajuste, menos_log_l_parametrica=m.desajuste(m.fuente)[0], convergio=r.convergio))
        if (i + 1) % 10 == 0 or i + 1 == a.miembros:
            print(f"  conjunto: {i + 1}/{a.miembros} miembros, {time.time() - t_ini:.0f} s", flush=True)
    s, fuente = np.array(s), np.array(fuente)
    return dict(s=s, fuente=fuente, ajuste=ajuste,
                masa=np.array([mejor.base.masa_kg(x) for x in s]),
                masa_fuente=np.array([mejor.base.masa_kg(x) for x in fuente]))


def percentiles(x) -> dict:
    return {f"p{q:02d}": np.percentile(x, q, axis=0).tolist() for q in PERCENTILES}


# ── Programa ──────────────────────────────────────────────────────────────────────────────────────────

def main():
    a = argumentos()
    os.environ.setdefault("RIOSIM_ABAJO", "0" if a.sin_prensa else "1")   # lo lee calibrar_nautilus al importarse
    import calibrar as C                                                   # noqa: E402
    from calibrar_nautilus import Problema                                 # noqa: E402
    from riosim.evento import Evento                                       # noqa: E402
    from riosim.inversa import Observaciones                               # noqa: E402

    t_ini = time.time()
    ev = Evento()
    prob = Problema(ev)
    obs = Observaciones(prob, a.especie)
    p_mejor = json.load(open(RAIZ / a.referencia))["mejor"]

    # 1. el mejor miembro: superposición, λ y la reconstrucción de referencia
    mejor = preparar(ev, prob, obs, p_mejor, a.especie, a.bloque, C.NUCLEOS)
    base, des = mejor.base, mejor.desajuste
    print(f"{a.especie}: {base.n} bloques de {a.bloque:g} h entre las horas {base.inicio_h:g} y {base.fin_h:g}; "
          f"series: {', '.join(s.nombre for s in des.series)}")
    superposicion = mejor.transporte.prueba_superposicion(obs, base, mejor.y0, mejor.G)
    print(f"  superposición: error relativo máximo {max(e['maximo'] for v in superposicion.values() for e in v.values()):.1e}")

    p_inf = {k: v for k, v in p_mejor.items() if not k.startswith(ESTIMADAS)} | dict(factor=1.0, factor_pls=1.0)
    conocidas = dict(miembro=mejor.fuente,
                     informada=base.promediar(mejor.transporte.flujo_horario(ev.serie_descarga(p_inf))))
    escala = float(np.mean(conocidas["miembro"])) or 1.0
    curva, cv, k, indices = elegir_lambda(mejor, a, escala, conocidas["miembro"] / escala)
    elegida = curva[k]

    def resumen(s):
        return dict(s=s.tolist(), masa_kg=base.masa_kg(s), menos_log_l=des(s)[0], sigmas=des.sigmas(s))

    out = dict(especie=a.especie, referencia=a.referencia, regularizador=a.regularizador, criterio=a.criterio,
               bloque_h=a.bloque, t0=ev.t0.isoformat(), bordes_h=base.bordes.tolist(), escala_g_s=escala,
               superposicion=superposicion, conocidas={n: resumen(s) for n, s in conocidas.items()},
               curva=[dict(lam=r.lam, menos_log_l=r.desajuste, rugosidad=r.rugosidad, cv=c.tolist(),
                           masa_kg=base.masa_kg(r.s), convergio=r.convergio) for r, c in zip(curva, cv.T)],
               indices=indices, elegida=dict(lam=elegida.lam, indice=k, **resumen(elegida.s)))
    for n, s in [("reconstruida", elegida.s), *conocidas.items()]:
        print(f"  {n:12} masa {base.masa_kg(s) / 1000:8.1f} t   −log L {des(s)[0]:8.2f}")

    # 2. el conjunto del posterior
    ens = None
    if a.miembros:
        ens = conjunto(ev, prob, obs, a, mejor, elegida.lam, escala, elegida.s / escala, C.NUCLEOS)
        out["conjunto"] = dict(miembros=a.miembros, semilla=a.semilla, s=percentiles(ens["s"]),
                               fuente=percentiles(ens["fuente"]), masa_kg=percentiles(ens["masa"]),
                               masa_fuente_kg=percentiles(ens["masa_fuente"]), ajuste=ens["ajuste"])
        q = lambda x: " – ".join(f"{v / 1000:.0f}" for v in np.percentile(x, PERCENTILES))   # noqa: E731
        print(f"  masa (p05 – p50 – p95): reconstruida {q(ens['masa'])} t; paramétrica {q(ens['masa_fuente'])} t")

    out["segundos"] = round(time.time() - t_ini)
    salida = Path(a.salida or RAIZ / "data" / "experimentos" / f"inversa_{a.especie}.json")
    salida.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"listo en {out['segundos']} s -> {salida}")
    if a.figura:
        figura(a.figura, base, curva, cv, k, indices, conocidas, ens, a.especie, ev.t0)


def figura(ruta, base, curva, cv, k, indices, conocidas, ens, especie, t0):
    """s(t) (con las bandas del conjunto si lo hay), la curva L y la validación cruzada."""
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.dates
    import matplotlib.pyplot as plt
    fig, (ax, axl, axc) = plt.subplots(1, 3, figsize=(16, 4.4), gridspec_kw=dict(width_ratios=[3.2, 1, 1]))
    b = matplotlib.dates.date2num([t0 + dt.timedelta(hours=float(h)) for h in base.bordes])
    kg = lambda s: base.masa_kg(s) / 1000   # noqa: E731
    if ens is not None:
        for S, color, nombre in ((ens["fuente"], "C0", "paramétrica"), (ens["s"], "C3", "reconstruida")):
            lo, me, hi = np.percentile(S, PERCENTILES, axis=0)
            ax.stairs(hi / 1000, b, baseline=lo / 1000, fill=True, color=color, alpha=0.2, lw=0)
            ax.stairs(me / 1000, b, color=color, lw=1.6,
                      label=f"{nombre}, mediana de {len(S)} miembros: {np.median([kg(x) for x in S]):.0f} t")
        ax.stairs(conocidas["informada"] / 1000, b, color="0.4", lw=1,
                  label=f"informada (titular): {kg(conocidas['informada']):.0f} t")
    else:
        for nombre, s, estilo in [("informada (titular)", conocidas["informada"], dict(color="0.55", lw=1)),
                                  ("miembro (paramétrica)", conocidas["miembro"], dict(color="C0", lw=1.2)),
                                  (f"reconstruida, λ = {curva[k].lam:.2g}", curva[k].s, dict(color="C3", lw=1.8))]:
            ax.stairs(s / 1000, b, label=f"{nombre}: {kg(s):.0f} t", **estilo)
    ax.set(ylabel=f"{especie} que agrega la descarga (kg/s)", ylim=(0, None))
    ax.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%d-%m"))
    ax.legend(frameon=False)

    f, rr, lams = [r.desajuste for r in curva], [r.rugosidad for r in curva], [r.lam for r in curva]
    axl.plot(f, rr, "o-", ms=3, color="0.4")
    for nombre, i, marca in (("codo", indices["curva"], "s"), ("validación cruzada", indices["cv"], "o")):
        axl.plot(f[i], rr[i], marca, mfc="none", ms=9, color="C3" if i == k else "0.2", label=nombre)
    axl.set(xlabel="−log L", ylabel="R(s)", yscale="log", title="curva L")
    axl.legend(frameon=False, fontsize=8)
    media, ee = cv.mean(axis=0), cv.std(axis=0, ddof=1) / np.sqrt(len(cv))
    axc.errorbar(lams, media, ee, fmt="o-", ms=3, color="0.4", lw=1, capsize=2)
    axc.plot(lams[indices["cv"]], media[indices["cv"]], "o", color="C3", label="elegido (1 error estándar)")
    axc.legend(frameon=False, fontsize=8)
    axc.set(xscale="log", yscale="log", xlabel="λ", ylabel="−log p por grupo (días dejados fuera)", title="validación cruzada")
    fig.tight_layout()
    fig.savefig(ruta, dpi=130)


if __name__ == "__main__":
    main()
