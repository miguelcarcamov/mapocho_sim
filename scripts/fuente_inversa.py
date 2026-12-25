"""Reconstruye la fuente de la descarga como problema inverso lineal (#45).

    python scripts/fuente_inversa.py --especies mn                      # flujo de masa de Mn, mejor miembro
    python scripts/fuente_inversa.py --especies mn --miembros 200       # + conjunto del posterior
    python scripts/fuente_inversa.py --agua --miembros 200              # caudal por tipo de agua, Mn+Cu+SO4
    python scripts/fuente_inversa.py --agua --miembros 200 --lambda-por-miembro 20

Dos incógnitas posibles (riosim/inversa.py):

- flujo de masa (por omisión): s(t) de una especie, en exceso sobre el fondo del San Francisco.
- --agua: el caudal de cada tipo de agua, neutralizada y PLS, q_τ(t). Cada tipo lleva a cada especie su
  composición medida sobre el fondo, así que Mn, Cu y SO4 se ajustan juntos con una sola fuente, y el
  resultado se compara directo con el caudal informado. El PLS solo puede aparecer en sus ventanas (el
  rebalse del 25-11 y el 19 al 20-12); el agua neutralizada, en toda la base.

1. Mejor miembro de una calibración de nautilus: su hidráulica (caudales, velocidad, dispersión, pérdida)
   fija c = c₀ + G·x. Se resuelve x ≥ 0 para una serie de λ y se elige λ por validación cruzada dejando
   días fuera, con el error del modelo por serie que estimó la calibración y la regla de un error estándar.
   Si la validación es plana (no distingue el mejor λ de uno más chico) se usa el codo de la curva L.
2. Conjunto (--miembros N): N miembros sorteados del posterior (el .npz de la calibración, con sus pesos).
   Cada uno trae su hidráulica y su G; con el λ del paso 1 se reconstruye su fuente. La dispersión entre
   miembros es la incertidumbre que viene de no conocer bien caudales, velocidad y pérdida.
   Con --lambda-por-miembro K, los primeros K eligen además su propio λ: si cambia mucho, el λ común
   no basta y la incertidumbre del conjunto queda corta.

Las mediciones son las de calibrar_nautilus.Problema, con la prensa aguas abajo salvo --sin-prensa.
Compara con dos fuentes conocidas: la del miembro (balance del titular × factores, más el rebalse y el
residual calibrados) y la informada (solo el balance del titular).

Salida: data/experimentos/inversa_<especies>[_agua].json (o --salida).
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
from functools import cached_property
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))

ESTIMADAS = ("rebalse", "residual", "no_informada")   # fuentes que no están en el balance del titular
PERCENTILES = (5, 50, 95)
VISTA = {"g/s": ("kg/s", 1e-3), "m³/s": ("L/s", 1e3)}   # unidad de la fuente → unidad y factor para mostrar


def argumentos():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--especies", default=None, help="mn, cu, so4 separadas por comas (por omisión: mn, o las tres con --agua)")
    ap.add_argument("--agua", action="store_true", help="incógnita: caudal por tipo de agua, no flujo de masa")
    ap.add_argument("--referencia", default="data/experimentos/E4_caudal_diario.json",
                    help="calibración de nautilus: el .json da el mejor miembro y el .npz el posterior")
    ap.add_argument("--bloque", type=float, default=6.0, help="horas por bloque de la base")
    ap.add_argument("--regularizador", default="tv", choices=("tv", "suave"))
    ap.add_argument("--lambdas", default="1e-2:1e2:25", help="min:max:n, en escala log")
    ap.add_argument("--criterio", default="auto", choices=("auto", "cv", "cv_minimo", "curva"),
                    help="auto: un error estándar, o el codo si la validación cruzada es plana")
    ap.add_argument("--pliegues", type=int, default=5, help="grupos de días de la validación cruzada")
    ap.add_argument("--miembros", type=int, default=0, help="miembros del posterior para el conjunto")
    ap.add_argument("--lambda-por-miembro", type=int, default=0, help="cuántos miembros del conjunto eligen su propio λ")
    ap.add_argument("--semilla", type=int, default=2026)
    ap.add_argument("--sin-prensa", action="store_true", help="sin las mediciones de prensa aguas abajo")
    ap.add_argument("--salida", default=None)
    ap.add_argument("--figura", default=None, help="PNG con la fuente, la curva L y la validación cruzada")
    a = ap.parse_args()
    a.especies = (a.especies or ("mn,cu,so4" if a.agua else "mn")).split(",")
    if not a.agua and len(a.especies) != 1:
        ap.error("el flujo de masa es de una especie: varias especies juntas van con --agua")
    return a


# ── Un miembro ────────────────────────────────────────────────────────────────────────────────────────

@dataclass
class Miembro:
    """Un miembro listo para invertir: su transporte, la fuente, c₀, G y el desajuste afín en x."""
    p: dict
    transporte: object
    fuente: object
    y0: np.ndarray
    G: np.ndarray
    desajuste: object
    parametrica: np.ndarray     # la x que supone la calibración paramétrica para este miembro


@dataclass
class Eleccion:
    """La curva de reconstrucciones por λ, su validación cruzada y el λ elegido."""
    curva: list
    cv: np.ndarray
    indices: dict
    k: int
    motivo: str

    @property
    def elegida(self):
        return self.curva[self.k]


class Inversion:
    """El evento, sus mediciones y las opciones: arma cada miembro y lo resuelve."""

    def __init__(self, a):
        os.environ.setdefault("RIOSIM_ABAJO", "0" if a.sin_prensa else "1")   # lo lee calibrar_nautilus al importarse
        import calibrar as C
        from calibrar_nautilus import Problema
        from riosim.evento import Evento
        from riosim.inversa import Observaciones
        self.a, self.nucleos = a, C.NUCLEOS
        self.ev = Evento()
        self.prob = Problema(self.ev)
        self.obs = [Observaciones(self.prob, e) for e in a.especies]
        self.referencia = json.load(open(RAIZ / a.referencia))
        self.sigma = {k: e["mediana"] for k, e in self.referencia["error_modelo"].items()}
        lo, hi, n = a.lambdas.split(":")
        self.lams = np.logspace(math.log10(float(lo)), math.log10(float(hi)), int(n))
        self.base = None

    # la fuente

    def _horas(self, x: str) -> float:
        from riosim.evento import horas
        return horas(self.ev.t0, *x.split("T"))

    @cached_property
    def ventanas_pls(self) -> list[tuple[float, float]]:
        cfg = self.ev.cfg
        return ([tuple(map(self._horas, cfg["rebalse"]["ventana"]))]
                + [(self._horas(x["desde"]), self._horas(x["hasta"])) for x in cfg["intervalos_pls"]])

    @cached_property
    def composiciones(self) -> dict[str, dict[str, np.ndarray]]:
        """Composición horaria (mg/L) de cada tipo de agua en la base, como la toma Evento.fuentes_descarga:
        la muestra interpolada en el tiempo; el PLS del rebalse, la fija del control de proceso."""
        from riosim.red_nb import comp_descarga
        ev, b = self.ev, self.base
        rebalse = self.ventanas_pls[0]

        def comp(tipo, h):
            c = ev.composicion("pls_rebalse", h) if tipo == "pls" and rebalse[0] <= h < rebalse[1] \
                else ev.composicion_interpolada(tipo, h)
            return comp_descarga(c["ph"], c["mn"], c["cu"], c["so4"], ev.acidez_metales(c))

        H = int(ev.cfg["horas"])
        out = {}
        for tipo in ("neutralizada", "pls"):
            v = {e: np.zeros(H) for e in self.a.especies}
            for h in range(int(b.inicio_h), min(H, math.ceil(b.fin_h))):
                c = comp(tipo, h + 0.5)
                for e in v:
                    v[e][h] = c[e]
            out[tipo] = v
        return out

    def fuente(self, tr):
        from riosim.inversa import Agua, FuenteAguas, FuenteMasa
        if not self.a.agua:
            return FuenteMasa(self.base, self.a.especies[0])
        pls = np.unique(np.concatenate([self.base.tocan(*w) for w in self.ventanas_pls]))
        exceso = {t: {e: np.where(c > 0, c - tr.fondo_descarga[e], 0.0) for e, c in v.items()}
                  for t, v in self.composiciones.items()}
        return FuenteAguas(self.base, [Agua("neutralizada", exceso["neutralizada"], np.arange(self.base.n)),
                                       Agua("pls", exceso["pls"], pls)])

    def caudales(self, p: dict) -> dict[str, np.ndarray]:
        """Caudal por tipo de agua (m³/s) por bloque, según las fuentes de Evento con los parámetros p."""
        H = int(self.ev.cfg["horas"])
        q = {"neutralizada": np.zeros(H), "pls": np.zeros(H)}
        for fu in self.ev.fuentes_descarga(p):
            for h in range(H):
                q[fu["tipo"]][h] += float(np.ravel(fu["q"](float(h)))[0])
        return {t: self.base.promediar(v[:self.transporte_horas]) for t, v in q.items()}

    def conocida(self, m: Miembro, p: dict):
        """La x de una fuente paramétrica (la del miembro o la informada) en la parametrización elegida."""
        if self.a.agua:
            return m.fuente.desde_partes(self.caudales(p))
        e = self.a.especies[0]
        return self.base.promediar(m.transporte.flujo_horario(self.ev.serie_descarga(p), e))

    def preparar(self, p: dict) -> Miembro:
        from riosim.inversa import Base, Desajuste, Transporte
        tr = Transporte(self.ev, p, self.prob.puntos, self.prob.hasta, nucleos=self.nucleos)
        self.transporte_horas = tr.horas
        if self.base is None:   # desde que la descarga tiene caudal hasta la última muestra: después el río no ve nada
            ultima = max(o.ultima_hora for o in self.obs)
            self.base = Base(float(np.flatnonzero(tr.q_hid > 0)[0]), min(float(tr.horas), math.ceil(ultima)), self.a.bloque)
        fuente = self.fuente(tr)
        y0 = tr.sin_descarga()
        G = tr.green(fuente)
        series = [s for o in self.obs for s in o.lineal(tr.t, y0, G)]
        m = Miembro(p, tr, fuente, y0, G, Desajuste(series), parametrica=None)
        m.parametrica = self.conocida(m, p)
        return m

    def escala(self, m: Miembro) -> np.ndarray:
        """Una escala por componente: la media de lo que supone el miembro donde no es cero."""
        x, f = m.parametrica, m.fuente
        general = float(np.mean(x[x > 0])) if np.any(x > 0) else 1.0
        out, i = np.empty(f.n), 0
        for b in f.componentes.values():
            v = x[i:i + len(b)]
            out[i:i + len(b)] = float(np.mean(v[v > 0])) if np.any(v > 0) else general
            i += len(b)
        return out

    # λ y conjunto

    def elegir(self, m: Miembro, escala, x0, verbose=True) -> Eleccion:
        from riosim.inversa import curva_l, elegir_lambda, esquina, por_tramos, un_error_estandar, validacion_cruzada
        a, R = self.a, por_tramos(self.a.regularizador, m.fuente.tramos)
        curva = curva_l(m.desajuste, self.lams, m.fuente.n, R, escala, x0)
        _, cv = validacion_cruzada(m.desajuste.series, self.sigma, self.lams, m.fuente.n, a.pliegues, R, escala, x0)
        k_auto, motivo = elegir_lambda(curva, cv)
        indices = dict(auto=k_auto, cv=un_error_estandar(cv), cv_minimo=int(np.argmin(cv.mean(axis=0))), curva=esquina(curva))
        k = indices[a.criterio]
        if verbose:
            lam = {n: f"{curva[i].lam:.3g}" for n, i in indices.items()}
            print(f"  λ: un error estándar {lam['cv']} (mínimo en {lam['cv_minimo']}), codo {lam['curva']};"
                  f" {motivo} → {curva[k].lam:.3g}")
        return Eleccion(curva, cv, indices, k, motivo if a.criterio == "auto" else a.criterio)

    def sortear(self, p_mejor: dict) -> list[dict]:
        """Miembros del posterior según sus pesos; los parámetros que no se muestrearon, los del mejor."""
        z = np.load((RAIZ / self.a.referencia).with_suffix(".npz"))
        w = z["peso"] / z["peso"].sum()
        idx = np.random.default_rng(self.a.semilla).choice(len(w), size=self.a.miembros, replace=True, p=w)
        return [p_mejor | dict(zip(z["nombres"].tolist(), map(float, z["valores"][i]))) for i in idx]

    def conjunto(self, mejor: Miembro, lam: float, escala, x0) -> dict:
        """Reconstruye la fuente con el mismo λ para cada miembro sorteado del posterior; los primeros
        `lambda_por_miembro` eligen además el suyo."""
        from riosim.inversa import por_tramos, reconstruir
        a, H = self.a, mejor.transporte.horas
        x, param, ajuste, propio = [], [], [], []
        t_ini = time.time()
        for i, p in enumerate(self.sortear(mejor.p)):
            m = self.preparar(p)
            r = reconstruir(m.desajuste, lam, m.fuente.n, por_tramos(a.regularizador, m.fuente.tramos), escala, x0)
            x.append(r.x)
            param.append(m.parametrica)
            ajuste.append(dict(menos_log_l=r.desajuste, menos_log_l_parametrica=m.desajuste(m.parametrica)[0],
                               convergio=r.convergio))
            if i < a.lambda_por_miembro:
                el = self.elegir(m, escala, x0, verbose=False)
                propio.append(dict(lam=el.elegida.lam, motivo=el.motivo, totales=m.fuente.totales(el.elegida.x, H),
                                   totales_lam_comun=m.fuente.totales(r.x, H)))
            if (i + 1) % 10 == 0 or i + 1 == a.miembros:
                print(f"  conjunto: {i + 1}/{a.miembros} miembros, {time.time() - t_ini:.0f} s", flush=True)
        return dict(x=np.array(x), parametrica=np.array(param), ajuste=ajuste, propio=propio)


# ── Resúmenes ─────────────────────────────────────────────────────────────────────────────────────────

def percentiles(x) -> dict:
    return {f"p{q:02d}": np.percentile(x, q, axis=0).tolist() for q in PERCENTILES}


def tabla_totales(fuente, X, H) -> dict[str, dict]:
    """Percentiles de cada total (masa por especie, volumen por tipo) sobre los miembros."""
    tot = [fuente.totales(x, H) for x in X]
    return {k: percentiles([t[k] for t in tot]) for k in tot[0]}


def mostrar_totales(nombre, tabla):
    def fmt(k, v):
        cifras = " – ".join(f"{v['p%02d' % q] / 1e3:.0f}" for q in PERCENTILES)
        return f"{k.rsplit('_', 1)[0]} {cifras} {'t' if k.endswith('_kg') else 'mil m³'}"
    print(f"  {nombre:12} " + "; ".join(fmt(k, v) for k, v in tabla.items()))


# ── Programa ──────────────────────────────────────────────────────────────────────────────────────────

def main():
    a = argumentos()
    t_ini = time.time()
    inv = Inversion(a)
    ev = inv.ev
    p_mejor = inv.referencia["mejor"]

    # 1. el mejor miembro: superposición, λ y la reconstrucción de referencia
    mejor = inv.preparar(p_mejor)
    base, des, fuente, H = inv.base, mejor.desajuste, mejor.fuente, mejor.transporte.horas
    print(f"{'+'.join(a.especies)}, {'caudal por tipo de agua' if a.agua else 'flujo de masa'}: {fuente.n} incógnitas,"
          f" bloques de {a.bloque:g} h entre las horas {base.inicio_h:g} y {base.fin_h:g};"
          f" series: {', '.join(s.nombre for s in des.series)}")
    superposicion = mejor.transporte.prueba_superposicion(inv.obs, fuente, mejor.parametrica, mejor.y0, mejor.G)
    print(f"  superposición: error relativo máximo {max(e['maximo'] for v in superposicion.values() for e in v.values()):.1e}")

    p_inf = {k: v for k, v in p_mejor.items() if not k.startswith(ESTIMADAS)} | dict(factor=1.0, factor_pls=1.0)
    conocidas = dict(miembro=mejor.parametrica, informada=inv.conocida(mejor, p_inf))
    escala = inv.escala(mejor)
    el = inv.elegir(mejor, escala, mejor.parametrica / escala)

    def resumen(x):
        return dict(partes={n: v.tolist() for n, v in fuente.partes(x).items()}, totales=fuente.totales(x, H),
                    menos_log_l=des(x)[0], sigmas=des.sigmas(x))

    out = dict(especies=a.especies, incognita="agua" if a.agua else "masa", unidad=fuente.unidad, referencia=a.referencia,
               regularizador=a.regularizador, criterio=a.criterio, motivo=el.motivo, bloque_h=a.bloque,
               t0=ev.t0.isoformat(), bordes_h=base.bordes.tolist(), escala=escala.tolist(), superposicion=superposicion,
               conocidas={n: resumen(x) for n, x in conocidas.items()},
               curva=[dict(lam=r.lam, menos_log_l=r.desajuste, rugosidad=r.rugosidad, cv=c.tolist(),
                           totales=fuente.totales(r.x, H), convergio=r.convergio) for r, c in zip(el.curva, el.cv.T)],
               indices=el.indices, elegida=dict(lam=el.elegida.lam, indice=el.k, **resumen(el.elegida.x)))
    for n, x in [("reconstruida", el.elegida.x), *conocidas.items()]:
        t = fuente.totales(x, H)
        print(f"  {n:12} −log L {des(x)[0]:8.2f}   " + "  ".join(
            f"{k.rsplit('_', 1)[0]} {v / 1e3:.0f} {'t' if k.endswith('_kg') else 'mil m³'}" for k, v in t.items()))

    # 2. el conjunto del posterior
    ens = None
    if a.miembros:
        ens = inv.conjunto(mejor, el.elegida.lam, escala, el.elegida.x / escala)
        partes = lambda X: {n: percentiles([fuente.partes(x)[n] for x in X]) for n in fuente.componentes}   # noqa: E731
        out["conjunto"] = dict(miembros=a.miembros, semilla=a.semilla,
                               partes=partes(ens["x"]), partes_parametrica=partes(ens["parametrica"]),
                               totales=tabla_totales(fuente, ens["x"], H),
                               totales_parametrica=tabla_totales(fuente, ens["parametrica"], H),
                               ajuste=ens["ajuste"], lambda_propio=ens["propio"])
        print("  conjunto (p05 – p50 – p95):")
        mostrar_totales("reconstruida", out["conjunto"]["totales"])
        mostrar_totales("paramétrica", out["conjunto"]["totales_parametrica"])
        if ens["propio"]:
            lp = np.array([d["lam"] for d in ens["propio"]])
            print(f"  λ propio de {len(lp)} miembros: {' – '.join(f'{v:.3g}' for v in np.percentile(lp, PERCENTILES))}"
                  f" (común {el.elegida.lam:.3g})")
            for k in ens["propio"][0]["totales"]:
                d = np.array([(x["totales"][k] - x["totales_lam_comun"][k]) / x["totales_lam_comun"][k] for x in ens["propio"]])
                print(f"    {k}: con su λ cambia {np.median(d):+.1%} (mediana), {np.min(d):+.1%} a {np.max(d):+.1%}")

    out["segundos"] = round(time.time() - t_ini)
    nombre = "_".join(a.especies) + ("_agua" if a.agua else "")
    salida = Path(a.salida or RAIZ / "data" / "experimentos" / f"inversa_{nombre}.json")
    salida.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"listo en {out['segundos']} s -> {salida}")
    if a.figura:
        figura(a.figura, fuente, el, conocidas, ens, ev.t0)


def figura(ruta, fuente, el, conocidas, ens, t0):
    """Cada componente de la fuente (con las bandas del conjunto si lo hay), la curva L y la validación cruzada."""
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.dates
    import matplotlib.pyplot as plt
    nombres = list(fuente.componentes)
    filas = [[n, "curva"] if i == 0 else [n, "cv"] for i, n in enumerate(nombres)]
    if len(filas) == 1:
        filas = [[nombres[0], "curva", "cv"]]
    fig, ax = plt.subplot_mosaic(filas, figsize=(16, 4.4 * len(filas) if len(filas) > 1 else 4.4),
                                 width_ratios=[3.2, 1] if len(filas) > 1 else [3.2, 1, 1])
    b = matplotlib.dates.date2num([t0 + dt.timedelta(hours=float(h)) for h in fuente.base.bordes])
    u, k_u = VISTA[fuente.unidad]
    for n in nombres:
        a = ax[n]
        if ens is not None:
            for X, color, etiqueta in ((ens["parametrica"], "C0", "paramétrica"), (ens["x"], "C3", "reconstruida")):
                V = np.array([fuente.partes(x)[n] for x in X]) * k_u
                lo, me, hi = np.percentile(V, PERCENTILES, axis=0)
                a.stairs(hi, b, baseline=lo, fill=True, color=color, alpha=0.2, lw=0)
                a.stairs(me, b, color=color, lw=1.6, label=f"{etiqueta}, mediana de {len(X)} miembros")
        else:
            a.stairs(fuente.partes(conocidas["miembro"])[n] * k_u, b, color="C0", lw=1.2, label="miembro (paramétrica)")
            a.stairs(fuente.partes(el.elegida.x)[n] * k_u, b, color="C3", lw=1.8, label=f"reconstruida, λ = {el.elegida.lam:.2g}")
        a.stairs(fuente.partes(conocidas["informada"])[n] * k_u, b, color="0.4", lw=1, label="informada (titular)")
        a.set(ylabel=f"{n} ({u})", ylim=(0, None))
        a.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%d-%m"))
        a.legend(frameon=False, fontsize=8)

    curva, cv, ind, k = el.curva, el.cv, el.indices, el.k
    f, rr, lams = [r.desajuste for r in curva], [r.rugosidad for r in curva], np.array([r.lam for r in curva])
    axl = ax["curva"]
    axl.plot(f, rr, "o-", ms=3, color="0.4")
    for etiqueta, i, marca in (("codo", ind["curva"], "s"), ("un error estándar", ind["cv"], "o")):
        axl.plot(f[i], rr[i], marca, mfc="none", ms=9, color="C3" if i == k else "0.2", label=etiqueta)
    axl.set(xlabel="−log L", ylabel="R(x)", yscale="log", title="curva L")
    axl.legend(frameon=False, fontsize=8)
    axc = ax["cv"]
    media, ee = cv.mean(axis=0), cv.std(axis=0, ddof=1) / np.sqrt(len(cv))
    axc.errorbar(lams, media, ee, fmt="o-", ms=3, color="0.4", lw=1, capsize=2)
    axc.plot(lams[k], media[k], "o", color="C3", label=f"elegido: {el.motivo}")
    axc.legend(frameon=False, fontsize=7)
    axc.set(xscale="log", yscale="log", xlabel="λ", ylabel="−log p (días dejados fuera)", title="validación cruzada")
    fig.tight_layout()
    fig.savefig(ruta, dpi=130)


if __name__ == "__main__":
    main()
