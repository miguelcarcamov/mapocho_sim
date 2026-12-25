"""El mapa con la descarga estimada desde el río en vez de la paramétrica (#77, a partir de #45).

    RIOSIM_ABAJO=1 RIOSIM_RESIDUAL_DIAS=1 uv run --group panel --group calibracion python scripts/descarga_desde_rio.py

Toma el conjunto publicado (data/calibracion.json: los miembros con que se dibujan las bandas del mapa) y, para
cada miembro:

1. Problema inverso (riosim/inversa.py): con su hidráulica fija, el caudal de agua neutralizada y de PLS por
   bloque de 6 h que explica a la vez el Mn, el Cu y el SO4 de las series de la calibración publicada.
   λ se elige una vez, en el primer miembro (el de mayor verosimilitud), por validación cruzada.
2. Modelo directo: la red completa con esos caudales en vez de la descarga paramétrica (inversa.EventoAguas),
   con la misma función que arma las bandas de la página (calibrar.salidas). El caudal hidráulico de la
   descarga sale de los caudales reconstruidos, como hoy sale del balance.

Escribe, sin tocar la calibración publicada:
- data/experimentos/descarga_desde_rio.json: los caudales reconstruidos por miembro, λ, y la verosimilitud de
  cada miembro con la descarga paramétrica, con la reconstruida en el problema lineal y en el modelo directo;
- data/experimentos/calibracion_descarga_rio.json: el mismo formato que data/calibracion.json (bandas, masa
  al mar, error por punto), con la descarga reconstruida. Los campos en el mar no se rehacen aquí.

Las variables RIOSIM_ABAJO y RIOSIM_RESIDUAL_DIAS deben ser las de la calibración publicada (su "objetivo").
"""
from __future__ import annotations

import argparse
import json
import math
import os
import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))

import calibrar as C
import calibrar_nautilus as CN

from riosim import inversa as I
from riosim.evento import Evento

PUBLICADA = RAIZ / "data" / "calibracion.json"
PERCENTILES = (5, 50, 95)


def argumentos():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--bloque", type=float, default=6.0, help="horas por bloque")
    ap.add_argument("--fino", type=float, default=0.0,
                    help="horas por bloque dentro de las ventanas de PLS (rebalse e intervalos de PLS); 0: como el resto")
    ap.add_argument("--igualar-abajo", action="store_true",
                    help="las series aguas abajo de San Francisco cuentan tantos días como las de San Francisco")
    ap.add_argument("--lambdas", default="1e-2:1e2:25", help="min:max:n, en escala log")
    ap.add_argument("--pliegues", type=int, default=5)
    ap.add_argument("--miembros", type=int, default=0, help="solo los primeros N (0: todo el conjunto)")
    ap.add_argument("--salida", default=str(RAIZ / "data" / "experimentos" / "descarga_desde_rio.json"))
    ap.add_argument("--bandas", default=str(RAIZ / "data" / "experimentos" / "calibracion_descarga_rio.json"))
    return ap.parse_args()


def conjunto_publicado(ev) -> tuple[dict, dict]:
    """Los miembros del conjunto publicado (vectores de largo M), con el primero exacto, y la calibración."""
    cal = json.loads(PUBLICADA.read_text())
    pa = {k: np.array(v, float) for k, v in cal["conjunto"].items()}
    for k in pa:
        pa[k][0] = cal["mejor"][k]          # el conjunto se guarda redondeado; el mejor (el primero), exacto
    for k in pa:                            # parámetros de un experimento (factores diarios): rango de la calibración
        if k not in ev.cfg["rangos"]:
            r = cal["parametros"][k]
            ev.cfg["rangos"][k] = dict(nombre=r["nombre"], min=r["min"], max=r["max"])
    return pa, cal


class Inversion:
    """El problema inverso de un miembro: transporte con su hidráulica, G, y el desajuste afín en x."""

    def __init__(self, ev, prob, op, bloque, fino=0.0, igualar_abajo=False):
        self.ev, self.prob, self.op, self.bloque, self.fino, self.igualar = ev, prob, op, bloque, fino, igualar_abajo
        self.base, self.pesos = None, {}

    def caudales_parametricos(self, p, horas) -> dict[str, np.ndarray]:
        """Caudal por tipo de agua (m³/s) por bloque, según la descarga paramétrica del miembro."""
        q = {t: np.zeros(horas) for t in I.TIPOS}
        for fu in self.ev.fuentes_descarga({k: np.atleast_1d(v) for k, v in p.items()}):
            for h in range(horas):
                q[fu["tipo"]][h] += float(np.ravel(fu["q"](float(h)))[0])
        return {t: self.base.promediar(v) for t, v in q.items()}

    def preparar(self, p):
        tr = I.Transporte(self.ev, p, self.prob.puntos, self.prob.hasta, nucleos=C.NUCLEOS)
        if self.base is None:   # desde que la descarga tiene caudal hasta la última muestra
            self.base = I.Base(float(np.flatnonzero(tr.q_hid > 0)[0]), min(float(tr.horas), math.ceil(self.op.ultima_hora)), self.bloque)
            if self.fino:
                self.base = self.base.refinada(I.ventanas_pls(self.ev), self.fino)
            self.aguas = I.aguas(self.ev, self.base, tr.fondo_descarga, tr.horas, self.op.especies)
        fuente = I.FuenteAguas(self.base, self.aguas)
        y0 = tr.sin_descarga()
        G = tr.green(fuente)
        series = self.op.lineal(tr.t, y0, G)
        if self.igualar and not self.pesos:
            self.pesos = pesos_abajo(series)
        des = I.Desajuste(series, self.pesos)
        return tr, fuente, des, fuente.desde_partes(self.caudales_parametricos(p, tr.horas))


def pesos_abajo(series) -> dict[str, float]:
    """Que cada serie aguas abajo de San Francisco cuente tantos días como la serie de San Francisco con más
    días: RM-LA, el registro continuo y la carga de Los Almendros y la prensa son la restricción de masa
    aguas abajo, y con sus pocos días pesan menos que las tres estaciones de San Francisco."""
    ref = max(s.dias for s in series if "SF-" in s.nombre)
    return {s.nombre: ref / s.dias for s in series if "SF-" not in s.nombre and s.dias < ref}


def escala(fuente, x) -> np.ndarray:
    """Una escala por tipo de agua: la media de lo que supone la descarga paramétrica donde no es cero."""
    general = float(np.mean(x[x > 0]))
    out, i = np.empty(fuente.n), 0
    for b in fuente.componentes.values():
        v = x[i:i + len(b)]
        out[i:i + len(b)] = float(np.mean(v[v > 0])) if np.any(v > 0) else general
        i += len(b)
    return out


def main():
    a = argumentos()
    t_ini = time.time()
    ev = Evento()
    pa, cal = conjunto_publicado(ev)
    obj = cal["objetivo"]
    if (obj.get("abajo"), obj.get("residual_dias")) != (CN.ABAJO, CN.RESIDUAL_DIAS):
        raise SystemExit(f"RIOSIM_ABAJO/RIOSIM_RESIDUAL_DIAS no son los de la calibración publicada: {obj}")
    M = len(next(iter(pa.values())))
    M = min(M, a.miembros) if a.miembros else M
    pa = {k: v[:M] for k, v in pa.items()}
    fijos = {k: np.full(M, v) for k, v in ev.cfg["fijos"].items()}
    prob = CN.Problema(ev)
    op = I.Operador(ev, prob.obs)
    inv = Inversion(ev, prob, op, a.bloque, a.fino, a.igualar_abajo)
    sigma = {k: e["mediana"] for k, e in cal["error_modelo"].items()}
    lo, hi, n = a.lambdas.split(":")
    lams = np.logspace(math.log10(float(lo)), math.log10(float(hi)), int(n))

    # 1. problema inverso, miembro por miembro (λ y escala del primero)
    X, Xp, ajuste = [], [], []
    for m in range(M):
        p = {k: float(v[m]) for k, v in {**fijos, **pa}.items()}
        tr, fuente, des, xp = inv.preparar(p)
        if m == 0:
            esc = escala(fuente, xp)
            R = I.por_tramos("tv", fuente.tramos)
            sup = tr.prueba_superposicion(op, fuente, xp, tr.sin_descarga(), tr.green(fuente))
            curva = I.curva_l(des, lams, fuente.n, R, esc, xp / esc)
            _, cv = I.validacion_cruzada(des.series, sigma, lams, fuente.n, a.pliegues, R, esc, xp / esc, inv.pesos)
            if inv.pesos:
                print("pesos: " + ", ".join(f"{k} ×{v:.1f}" for k, v in inv.pesos.items()), flush=True)
            k, motivo = I.elegir_lambda(curva, cv)
            lam, x0 = curva[k].lam, curva[k].x / esc
            print(f"{fuente.n} incógnitas, {len(des.series)} series; superposición: error máximo "
                  f"{max(e['maximo'] for v in sup.values() for e in v.values()):.1e}; λ = {lam:.3g} ({motivo})", flush=True)
        r = I.reconstruir(des, lam, fuente.n, R, esc, x0)
        X.append(r.x)
        Xp.append(xp)
        ajuste.append(dict(menos_log_l_lineal=r.desajuste, menos_log_l_parametrica_lineal=des(xp)[0], convergio=r.convergio))
        if (m + 1) % 10 == 0 or m + 1 == M:
            print(f"  inversión: {m + 1}/{M} miembros, {time.time() - t_ini:.0f} s", flush=True)
    X, Xp = np.array(X), np.array(Xp)

    # 2. de bloques a caudal horario por tipo, para cada miembro
    H = int(ev.cfg["horas"])
    P = inv.base.horaria(H)
    caudales = {t: np.array([P @ fuente.partes(x)[t] for x in X]) for t in I.TIPOS}
    ev_rio = I.EventoAguas(ev, caudales)
    ev_rio.cfg["rangos"]["miembro_agua"] = dict(nombre="Miembro de la descarga reconstruida", min=0, max=M - 1)
    pa_rio = {**pa, "miembro_agua": np.arange(M, dtype=float)}

    # 3. la verosimilitud de la calibración, con el modelo directo, para las dos descargas
    rms = lambda t, y: {n: np.sqrt(np.mean(r ** 2, axis=0)).tolist() for n, r, _ in prob.residuos(t, y)}  # noqa: E731
    t, y = C.simular(ev, {**fijos, **pa}, M, prob.hasta, prob.puntos)
    ll_param, rms_param = prob.log_l(t, y), rms(t, y)
    t, y = C.simular(ev_rio, {**fijos, **pa_rio}, M, prob.hasta, prob.puntos)
    ll_rio, rms_rio = prob.log_l(t, y), rms(t, y)
    for m in range(M):
        ajuste[m].update(log_l_parametrica=float(ll_param[m]), log_l_reconstruida=float(ll_rio[m]))
    q = lambda v: " – ".join(f"{x:.0f}" for x in np.percentile(v, PERCENTILES))
    print(f"log L, modelo directo (p05 – p50 – p95): paramétrica {q(ll_param)}; desde el río {q(ll_rio)}", flush=True)

    dur = inv.base.duracion_h * 3600
    vol = lambda Y, tipo: np.array([fuente.partes(x)[tipo] @ dur for x in Y])
    out = dict(calibracion=str(PUBLICADA.relative_to(RAIZ)), miembros=M, lam=lam, criterio=motivo, bloque_h=a.bloque,
               t0=ev.t0.isoformat(), bordes_h=inv.base.bordes.tolist(), incognitas=fuente.n, series=[s.nombre for s in des.series],
               fino_h=a.fino, pesos=inv.pesos, superposicion=sup, ajuste=ajuste,
               rmse_log10=dict(parametrica=rms_param, reconstruida=rms_rio),
               volumen_m3={t: dict(reconstruida=vol(X, t).tolist(), parametrica=vol(Xp, t).tolist()) for t in I.TIPOS},
               x=X.round(6).tolist(), x_parametrica=Xp.round(6).tolist())
    Path(a.salida).write_text(json.dumps(out, ensure_ascii=False))
    print(f"inversión guardada en {a.salida}", flush=True)

    # 4. la red completa con la descarga reconstruida, con la función de las bandas de la página
    C.SALIDA = Path(a.bandas)
    C.campos_mar = lambda *args, **kw: None     # los campos del mar se escriben en data/mar: no se tocan aquí
    meta = {k: cal[k] for k in ("objetivo", "metodo", "semilla", "n_ronda", "puntaje_mediana_ronda1")}
    meta["descarga"] = dict(fuente="problema inverso (#45, #77): caudal por tipo de agua por miembro", lam=lam,
                            archivo=os.path.relpath(a.salida, RAIZ))
    extra = {k: cal[k] for k in ("nautilus", "error_modelo", "prensa_ajuste", "pendiente_ajuste", "rangos_usados") if k in cal}
    C.salidas(ev_rio, pa_rio, ev.cfg["puntos_control"], meta, rehacer=True, mejor=0, t_ini=t_ini, extra=extra)
    print(f"listo en {time.time() - t_ini:.0f} s")


if __name__ == "__main__":
    main()
