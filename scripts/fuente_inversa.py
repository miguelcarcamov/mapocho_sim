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
# rango de los multiplicadores diarios cuando la calibración no los trae (el mismo que calibrar_nautilus)
RESIDUAL_M = tuple(float(x) for x in os.environ.get("RIOSIM_RESIDUAL_M", "0.1:10").split(":"))
VISTA = {"g/s": ("kg/s", 1e-3), "m³/s": ("L/s", 1e3)}   # unidad de la fuente → unidad y factor para mostrar


def argumentos():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--especies", default=None, help="mn, cu, so4 separadas por comas (por omisión: mn, o las tres con --agua)")
    ap.add_argument("--agua", action="store_true", help="incógnita: caudal por tipo de agua, no flujo de masa")
    ap.add_argument("--referencia", default="data/experimentos/E6_corte_canales.json",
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
    ap.add_argument("--pls-libre", action="store_true",
                    help="el PLS puede aparecer en cualquier bloque, no solo en las ventanas informadas (#159)")
    ap.add_argument("--l1-pls", type=float, default=0.0,
                    help="peso de la norma L1 sobre el PLS, relativo a la variación total (con --pls-libre)")
    ap.add_argument("--sin-prensa", action="store_true", help="sin las mediciones de prensa aguas abajo")
    ap.add_argument("--reajuste", type=float, default=0.0, metavar="UMBRAL_M3S",
                    help="con --l1-pls: los bloques de PLS fuera de las ventanas que superan el umbral (m³/s) se"
                         " vuelven a ajustar sin la norma L1, que achica su magnitud (L1 elige dónde; el reajuste, cuánto)")
    ap.add_argument("--previa", type=float, default=None, metavar="PESO_L1",
                    help="regulariza la desviación respecto de la fuente paramétrica del miembro (balance del titular"
                         " × factores), no la fuente: TV(x − x_par) + PESO_L1·|x − x_par|. El balance informado aporta"
                         " lo que pasa en días sin muestra; los datos lo corrigen donde lo piden")
    ap.add_argument("--dias-fuera", type=int, default=0, metavar="K",
                    help="compara con la paramétrica en días que la reconstrucción no vio: K grupos intercalados de"
                         " días; por grupo se reconstruye con el resto (λ elegido) y se mide el error en lo dejado fuera")
    ap.add_argument("--parametrica-dias", default=None, metavar="VARIANTES",
                    help="con --dias-fuera y --agua: la comparación justa. Por grupo se reajustan los parámetros de la"
                         " fuente paramétrica (factores, rebalse, residual, multiplicadores diarios, cierre) sin esos días,"
                         " con el transporte del miembro fijo. Variantes separadas por comas: reajuste (los de la"
                         " calibración), sin_m (sin multiplicadores diarios), todos (un multiplicador por cada día"
                         " desde el 5-12 hasta la última muestra)")
    ap.add_argument("--rw-sigma", type=float, default=0.5,
                    help="todos_rw: desviación de log(m) de un día al siguiente (0,5 ≈ ×1,65)")
    ap.add_argument("--gemelo", default=None, metavar="nada|DESDE:HASTA:LPS",
                    help="experimento gemelo: mediciones sintéticas de la fuente del mejor miembro (más un pulso de PLS"
                         " no informado de LPS L/s en los bloques DESDE..HASTA), con el ruido de cada serie;"
                         " mide si la reconstrucción recupera la verdad y si inventa PLS (#159)")
    ap.add_argument("--post-cese", type=int, choices=(0, 1), default=None,
                    help="residual después del cese como mezcla neutralizada/PLS (#166), como lo usó la calibración de"
                         " --referencia: E7 0, E9 1; por omisión evento.json")
    ap.add_argument("--salida", default=None)
    ap.add_argument("--figura", default=None, help="PNG con la fuente, la curva L y la validación cruzada")
    a = ap.parse_args()
    a.especies = (a.especies or ("mn,cu,so4" if a.agua else "mn")).split(",")
    if a.post_cese is None:
        a.post_cese = int(bool(json.loads((RAIZ / "data/evento.json").read_text()).get("residual_post_cese", {}).get("activa")))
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
        self.ev.cfg["residual_post_cese"]["activa"] = bool(a.post_cese)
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
        la muestra interpolada en el tiempo; el PLS del rebalse, la fija del control de proceso. Con el residual
        post-cese (#166), el agua «neutralizada» después del cese es ese residual y lleva exactamente su composición
        en P2 (#188): la mezcla de agua neutralizada y PLS (Evento.comp_post_cese) sobre la muestra de residual.desde,
        no la última muestra neutralizada. Así también el Mn por litro, y con él el volumen, es el de P2."""
        from riosim.red import comp_descarga
        ev, b = self.ev, self.base
        rebalse = self.ventanas_pls[0]
        tc = self._horas(ev.cfg["cierre"]["desde"]) if self.a.post_cese else math.inf
        if math.isfinite(tc):   # la base del residual en P2: la muestra neutralizada de residual.desde (Evento.fuentes_descarga)
            cr = ev.composicion("neutralizada", self._horas(ev.cfg["residual"]["desde"]))
            base_residual = comp_descarga(cr["ph"], cr["mn"], cr["cu"], cr["so4"], ev.acidez_metales(cr))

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
                if tipo == "neutralizada" and h + 0.5 > tc:
                    c = ev.comp_post_cese(h + 0.5, base_residual)
                for e in v:
                    v[e][h] = c[e]
            out[tipo] = v
        return out

    def fuente(self, tr):
        from riosim.inversa import Agua, FuenteAguas, FuenteMasa
        if not self.a.agua:
            return FuenteMasa(self.base, self.a.especies[0])
        pls = np.arange(self.base.n) if self.a.pls_libre else \
            np.unique(np.concatenate([self.base.tocan(*w) for w in self.ventanas_pls]))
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

    def regularizador(self, m: Miembro, sin_l1=()):
        """Variación total (o suavidad) por tramo; con --l1-pls, además la norma L1 del PLS fuera de las ventanas,
        salvo en los índices de x `sin_l1` (los que eligió el reajuste)."""
        from riosim.inversa import con_l1, por_tramos
        R = por_tramos(self.a.regularizador, m.fuente.tramos)
        if self.a.previa is not None:
            zref, peso, eps = m.parametrica / self.escala_comun, self.a.previa, 1e-3

            def Rp(z):
                d = z - zref
                r, g = R(d)
                a_ = np.sqrt(d * d + eps * eps)
                return r + peso * float(np.sum(a_ - eps)), g + peso * d / a_
            return Rp
        if self.a.agua and self.a.l1_pls > 0:
            i = len(m.fuente.componentes["neutralizada"])
            pls = m.fuente.componentes["pls"]
            informadas = np.unique(np.concatenate([self.base.tocan(*w) for w in self.ventanas_pls]))
            # la norma L1 solo fuera de las ventanas informadas: el PLS que el titular informó no se castiga
            fuera = i + np.flatnonzero(~np.isin(pls, informadas))
            fuera = np.setdiff1d(fuera, np.asarray(sin_l1, int))
            R = con_l1(R, fuera, self.a.l1_pls)
        return R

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
        from riosim.inversa import banda_pareada, curva_l, elegir_lambda, esquina, por_tramos, un_error_estandar, validacion_cruzada
        a, R = self.a, self.regularizador(m)
        curva = curva_l(m.desajuste, self.lams, m.fuente.n, R, escala, x0)
        _, cv = validacion_cruzada(m.desajuste.series, self.sigma, self.lams, m.fuente.n, a.pliegues, R, escala, x0)
        k_auto, motivo = elegir_lambda(curva, cv)
        indices = dict(auto=k_auto, cv=un_error_estandar(cv), cv_minimo=banda_pareada(cv)[1], curva=esquina(curva))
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
            r = reconstruir(m.desajuste, lam, m.fuente.n, self.regularizador(m), escala, x0)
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
    inv.escala_comun = escala
    x0 = mejor.parametrica / escala
    verdad = None
    if a.gemelo:
        verdad, x0 = gemelo(a, inv, mejor, conocidas["informada"] / escala)
    el = inv.elegir(mejor, escala, x0)
    if a.reajuste > 0 and a.l1_pls > 0:
        from riosim.inversa import reconstruir
        i = len(fuente.componentes["neutralizada"])
        pls = fuente.componentes["pls"]
        dentro = np.isin(pls, np.unique(np.concatenate([base.tocan(*w) for w in inv.ventanas_pls])))
        sop = i + np.flatnonzero(~dentro & (el.elegida.x[i:i + len(pls)] > a.reajuste))
        r = reconstruir(des, el.elegida.lam, fuente.n, inv.regularizador(mejor, sin_l1=sop), escala, el.elegida.x / escala)
        print(f"  reajuste: {len(sop)} bloques de PLS fuera de las ventanas sobre {a.reajuste:g} m³/s, sin L1;"
              f" −log L {el.elegida.desajuste:.2f} → {r.desajuste:.2f}")
        el.curva[el.k] = r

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

    if a.dias_fuera:
        out["dias_fuera"] = dias_fuera(a, inv, mejor, el.elegida.lam, escala, el.elegida.x / escala)

    if a.dias_fuera and a.parametrica_dias:
        out["parametrica_dias"] = {v: parametrica_dias(a, inv, mejor, v) for v in a.parametrica_dias.split(",")}

    if verdad is not None:
        out["gemelo"] = comparar_gemelo(inv, fuente, verdad, el.elegida.x, H)

    out["segundos"] = round(time.time() - t_ini)
    nombre = "_".join(a.especies) + ("_agua" if a.agua else "")
    salida = Path(a.salida or RAIZ / "data" / "experimentos" / f"inversa_{nombre}.json")
    salida.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"listo en {out['segundos']} s -> {salida}")
    if a.figura:
        figura(a.figura, fuente, el, conocidas, ens, ev.t0)


PERIODOS = (("rebalse", None, "2026-11-28"), ("28-11 a 6-12", "2026-11-28", "2026-12-07"),
            ("7 a 18-12", "2026-12-07", "2026-12-19"), ("19 a 21-12", "2026-12-19", "2026-12-22"),
            ("desde 22-12", "2026-12-22", None))


def dias_fuera(a, inv, m, lam, escala, x0) -> dict:
    """Error de predicción en días no vistos, reconstruida contra paramétrica. La paramétrica no se recalibra
    sin esos días (sería una corrida de nautilus por grupo), así que la comparación la favorece."""
    from riosim.inversa import Desajuste, reconstruir
    series = m.desajuste.series
    dias = np.unique(np.concatenate([s.dia for s in series]))
    grupo = dict(zip(dias, np.arange(len(dias)) % a.dias_fuera))
    e_rec = [np.full(len(s.dia), np.nan) for s in series]
    for g in range(a.dias_fuera):
        fuera = [np.array([grupo[d] == g for d in s.dia]) for s in series]
        entreno = Desajuste([s.tomar(~f) for s, f in zip(series, fuera) if (~f).any()])
        r = reconstruir(entreno, lam, m.fuente.n, inv.regularizador(m), escala, x0)
        for j, (s, f) in enumerate(zip(series, fuera)):
            if f.any():
                e_rec[j][f] = Desajuste.residuos(s.tomar(f), r.x)[1]
        print(f"  días fuera: grupo {g + 1}/{a.dias_fuera}", flush=True)
    e_par = [Desajuste.residuos(s, m.parametrica)[1] for s in series]
    t0 = inv.ev.t0.date()

    def periodo(d):
        f = (t0 + dt.timedelta(days=int(d))).isoformat()
        return next(n for n, i, j in PERIODOS if (i is None or f >= i) and (j is None or f < j))

    def factor(e):
        return float(10 ** math.sqrt(np.mean(e ** 2))) if len(e) else None
    out = {"nota": "factor = 10^rms(log10 modelo/medido) en días no vistos; la paramétrica vio todos los días",
           "series": {}, "periodos": {}}
    por_periodo = {}
    for s, er, ep in zip(series, e_rec, e_par):
        out["series"][s.nombre] = dict(n=len(er), reconstruida=factor(er), parametrica=factor(ep))
        for d, x, y in zip(s.dia, er, ep):
            por_periodo.setdefault(periodo(d), ([], []))
            por_periodo[periodo(d)][0].append(x); por_periodo[periodo(d)][1].append(y)
    for n, (x, y) in por_periodo.items():
        out["periodos"][n] = dict(n=len(x), reconstruida=factor(np.array(x)), parametrica=factor(np.array(y)))
    print("  días fuera, factor de error típico (reconstruida / paramétrica):")
    for n, v in {**out["series"], **out["periodos"]}.items():
        print(f"    {n:22} n={v['n']:3d}  {v['reconstruida']:.2f} / {v['parametrica']:.2f}")
    return out


FUENTE_PARAM = ("factor", "factor_pls", "rebalse_Q", "no_informada_Q", "residual_Q", "residual_tau_h",
                "fin_descarga_h", "cierre_m", "cierre_tau_h")


def parametrica_dias(a, inv, m, variante: str) -> dict:
    """Días no vistos con la fuente paramétrica reajustada sin ellos (transporte fijo): la comparación justa."""
    from scipy.optimize import minimize
    from riosim.inversa import Desajuste
    rangos = inv.referencia["rangos_usados"]
    p0 = {k: v for k, v in m.p.items() if not k.startswith("residual_m")}
    if variante == "reajuste":
        p0 |= {k: v for k, v in m.p.items() if k.startswith("residual_m")}
    elif variante in ("todos", "todos_rw"):
        ultima = max(o.ultima_hora for o in inv.obs)
        n_dias = int((inv.ev.t0 + dt.timedelta(hours=ultima)).date().day) - 5 + 1
        p0 |= {f"residual_m{d:02d}": m.p.get(f"residual_m{d:02d}", 1.0) for d in range(5, 5 + n_dias)}
    elif variante != "sin_m":
        raise ValueError(variante)
    # una calibración sin multiplicadores diarios (E9, RIOSIM_RESIDUAL_DIAS=0) no guarda su rango: el de
    # calibrar_nautilus (RIOSIM_RESIDUAL_M, por omisión 0,1–10 en log)
    r_m = rangos.get("residual_m05") or dict(min=RESIDUAL_M[0], max=RESIDUAL_M[1], log=True)
    libres = [k for k in p0 if (k in FUENTE_PARAM or k.startswith("residual_m"))
              and rangos.get(k, r_m)["max"] > rangos.get(k, r_m)["min"]]
    rg = [rangos.get(k, r_m) for k in libres]
    es_log = [bool(r.get("log")) for r in rg]

    def a_u(v):
        return np.array([math.log(x) if l else x for x, l in zip(v, es_log)])

    def a_p(u):
        return p0 | {k: float(math.exp(x) if l else x) for k, x, l in zip(libres, u, es_log)}
    cotas = [(math.log(r["min"]), math.log(r["max"])) if l else (r["min"], r["max"]) for r, l in zip(rg, es_log)]
    u0 = np.clip(a_u([p0[k] for k in libres]), [c[0] for c in cotas], [c[1] for c in cotas])

    series = m.desajuste.series
    dias = np.unique(np.concatenate([s.dia for s in series]))
    grupo = dict(zip(dias, np.arange(len(dias)) % a.dias_fuera))
    e_out = [np.full(len(s.dia), np.nan) for s in series]
    ajustes = []
    for g in range(a.dias_fuera):
        t_g = time.time()
        fuera = [np.array([grupo[d] == g for d in s.dia]) for s in series]
        entreno = Desajuste([s.tomar(~f) for s, f in zip(series, fuera) if (~f).any()])
        im = [j for j, k in enumerate(libres) if k.startswith("residual_m")]

        def f(u):
            v = entreno(inv.conocida(m, a_p(u)))[0]
            if variante == "todos_rw":   # paseo aleatorio en log m entre días seguidos: un día sin muestras sale de sus vecinos
                d = np.diff(u[im])
                v += float(np.sum(d * d)) / (2 * a.rw_sigma ** 2)
            return v
        r = minimize(f, u0, method="Powell", bounds=cotas, options=dict(maxfev=4000, xtol=1e-3, ftol=1e-6))
        x = inv.conocida(m, a_p(r.x))
        for j, (s, fu) in enumerate(zip(series, fuera)):
            if fu.any():
                e_out[j][fu] = Desajuste.residuos(s.tomar(fu), x)[1]
        ajustes.append(dict(menos_log_l=float(r.fun), evaluaciones=int(r.nfev), p={k: v for k, v in a_p(r.x).items() if k in libres}))
        print(f"  paramétrica {variante}: grupo {g + 1}/{a.dias_fuera}, {len(libres)} parámetros, {r.nfev} evaluaciones,"
              f" {time.time() - t_g:.0f} s", flush=True)
    t0 = inv.ev.t0.date()

    def periodo(d):
        fch = (t0 + dt.timedelta(days=int(d))).isoformat()
        return next(n for n, i, j in PERIODOS if (i is None or fch >= i) and (j is None or fch < j))

    def factor(e):
        return float(10 ** math.sqrt(np.mean(np.asarray(e) ** 2)))
    out = dict(libres=libres, series={}, periodos={}, ajustes=ajustes)
    pp = {}
    for s, e in zip(series, e_out):
        out["series"][s.nombre] = dict(n=len(e), factor=factor(e))
        for d, x in zip(s.dia, e):
            pp.setdefault(periodo(d), []).append(x)
    out["periodos"] = {n: dict(n=len(v), factor=factor(v)) for n, v in pp.items()}
    print(f"  días fuera, paramétrica {variante} (reajustada sin esos días), factor de error típico:")
    for n, v in {**out["series"], **out["periodos"]}.items():
        print(f"    {n:22} n={v['n']:3d}  {v['factor']:.2f}")
    return out


def gemelo(a, inv, m, x0_informada):
    """Reemplaza lo medido de cada serie por a₀ + A·verdad con ruido lognormal: la desviación de log10 es la del
    ajuste del miembro a los datos reales (su error de modelo y de medición). La verdad es la fuente del miembro,
    más un pulso de PLS fuera de las ventanas si se pide. Parte de la informada, no de la verdad."""
    verdad = m.parametrica.copy()
    if a.gemelo != "nada":
        desde, hasta, lps = a.gemelo.split(":")
        assert a.agua and a.pls_libre, "el pulso de PLS necesita --agua --pls-libre"
        i = len(m.fuente.componentes["neutralizada"])
        pls = m.fuente.componentes["pls"]
        sel = (pls >= int(desde)) & (pls <= int(hasta))
        verdad[i + np.flatnonzero(sel)] += float(lps) / 1e3
    sig = m.desajuste.sigmas(m.parametrica)
    rng = np.random.default_rng(a.semilla)
    for s in m.desajuste.series:
        c = np.maximum(s.a0 + s.A @ verdad, 1e-9)
        s.medido = c * 10 ** rng.normal(0.0, math.log10(sig[s.nombre]), len(c))
    print(f"  gemelo {a.gemelo}: mediciones sintéticas con ruido de log10 = log10(σ de cada serie), semilla {a.semilla}")
    return verdad, x0_informada


def comparar_gemelo(inv, fuente, verdad, x, H):
    """Error de la reconstrucción contra la verdad: totales, y el PLS dentro y fuera de las ventanas."""
    tv, tx = fuente.totales(verdad, H), fuente.totales(x, H)
    out = dict(verdad=dict(partes={n: v.tolist() for n, v in fuente.partes(verdad).items()}, totales=tv),
               error_relativo={k: (tx[k] - tv[k]) / tv[k] if tv[k] else None for k in tv})
    if "pls" in fuente.componentes:
        dur = fuente.base.duracion_h * 3600.0
        dentro = np.zeros(fuente.base.n, bool)
        dentro[np.unique(np.concatenate([fuente.base.tocan(*w) for w in inv.ventanas_pls]))] = True
        pv, px = fuente.partes(verdad)["pls"], fuente.partes(x)["pls"]
        out["pls_m3"] = dict(dentro_verdad=float(pv[dentro] @ dur[dentro]), dentro_estimado=float(px[dentro] @ dur[dentro]),
                             fuera_verdad=float(pv[~dentro] @ dur[~dentro]), fuera_estimado=float(px[~dentro] @ dur[~dentro]))
        out["pls_fuera_bloques"] = {int(k): float(px[k]) for k in np.flatnonzero((~dentro) & (px > 1e-3))}
    print("  gemelo: error relativo " + "  ".join(f"{k} {v:+.1%}" for k, v in out["error_relativo"].items() if v is not None))
    if "pls_m3" in out:
        q = out["pls_m3"]
        print(f"  gemelo: PLS fuera de las ventanas, verdad {q['fuera_verdad']:.0f} m³, estimado {q['fuera_estimado']:.0f} m³;"
              f" dentro, verdad {q['dentro_verdad']:.0f} m³, estimado {q['dentro_estimado']:.0f} m³")
    return out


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
