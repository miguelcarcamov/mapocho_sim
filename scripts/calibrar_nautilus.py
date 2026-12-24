"""Calibración bayesiana del modelo del evento con nautilus (muestreo anidado), en vez de GLUE.

    python scripts/calibrar_nautilus.py                    # -> data/calibracion.json
    RIOSIM_ABAJO=1 python scripts/calibrar_nautilus.py     # + mediciones de prensa aguas abajo
    RIOSIM_RESIDUAL_DIAS=1 python scripts/calibrar_nautilus.py   # + residual con un factor por día, 7 al 17-12
    RIOSIM_K_ABAJO=1 python scripts/calibrar_nautilus.py        # + pérdida de Mn propia desde Junta Molina al mar (#9)
    RIOSIM_DGA_LAB=1 python scripts/calibrar_nautilus.py      # + muestras del laboratorio de la DGA
    RIOSIM_SALIDA=/ruta/x.json ...                         # otro archivo de salida (experimentos)

Qué cambia respecto de scripts/calibrar.py
------------------------------------------
GLUE se queda con las 100 mejores combinaciones según un puntaje con pesos fijados a mano (Mn 1,
Cu 0,5) y después hay que ensanchar el rango (factor F de riosim/incertidumbre.py) porque esas 100
no cubren las mediciones. Aquí hay una verosimilitud:

  log10(medido) = log10(modelo) + e,   e ~ Normal(0, σ_j),

con una σ_j por serie j (un parámetro en un punto, la carga en Los Almendros, la prensa). Cada σ_j
se integra con el prior de Jeffreys, así que no hay que fijarla ni darle pesos a mano: una serie que
el modelo no sigue pesa menos por sí sola. Queda

  log L = −Σ_j (n_j / 2) · log( media de e² en la serie j ),

con n_j el número de días distintos con muestra, no el de muestras: las de un mismo día no son
independientes (el error del modelo dura horas), y así la serie de la conductividad (cada 30 min)
no aplasta a las de laboratorio. El muestreo anidado (nautilus, Lange 2023) entrega el posterior;
de él se sortean M miembros con igual peso, que pasan por las mismas salidas que la calibración GLUE.

Prensa aguas abajo (RIOSIM_ABAJO=1): las mediciones de data/evento.json → prensa_aguas_abajo entran
como una serie más. Ninguna informa la hora: se compara con la mediana del modelo entre las 08:00 y
las 18:00 de ese día. RIOSIM_SIN_PRENSA=C-ARR,PFA deja fuera puntos, para validar con una afuera.

Laboratorio de la DGA (RIOSIM_DGA_LAB=1): las muestras de data/dga_laboratorio en el San Francisco antes
de Yerba Loca y en Los Almendros entran como series propias (Mn, Cu y sulfato, este último solo antes de
la fase ácida), con su σ aparte: son de otro laboratorio que el de la empresa. Los resultados bajo el
límite de detección se omiten. Las de canales no entran (no hay caudal) y sirven para validar.
"""
from __future__ import annotations

import json
import math
import os
import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C                                        # noqa: E402
from riosim.evento import Evento, horas                     # noqa: E402

ABAJO = os.environ.get("RIOSIM_ABAJO", "0") == "1"
RESIDUAL_DIAS = os.environ.get("RIOSIM_RESIDUAL_DIAS", "0") == "1"
DGA_LAB = os.environ.get("RIOSIM_DGA_LAB", "0") == "1"
K_ABAJO = os.environ.get("RIOSIM_K_ABAJO", "0") == "1"
FU_ABAJO = os.environ.get("RIOSIM_FU_ABAJO", "0") == "1"   # + velocidad propia bajo Los Almendros (fU_abajo de evento.json)
# Rango de los factores diarios del residual (RIOSIM_RESIDUAL_DIAS=1). E3 usó 0,2–5 y cuatro días quedaron en un borde.
RESIDUAL_M = tuple(float(x) for x in os.environ.get("RIOSIM_RESIDUAL_M", "0.1:10").split(":"))
SITIOS_DGA = {"antes de estero yerba loca": "SF-AYL", "antes estero yerba loca": "SF-AYL", "antes junta estero yerba loca": "SF-AYL", "los almendros": "DGA-LA"}
SIN_PRENSA = {x for x in os.environ.get("RIOSIM_SIN_PRENSA", "").split(",") if x}
N_VIVOS = int(os.environ.get("RIOSIM_VIVOS", 1500))        # puntos vivos de nautilus
LOTE_NAUT = int(os.environ.get("RIOSIM_LOTE", 400))        # evaluaciones por llamada (se reparten entre núcleos)
N_EF = int(os.environ.get("RIOSIM_NEF", 2000))             # tamaño efectivo del posterior al que se corta
# La exploración termina cuando la evidencia que queda en los puntos vivos es menos que F_LIVE del total.
# nautilus usa 0.01; con 0.05 la log Z cambia menos de 0.05 y E1 se ahorraba ~1/3 de las llamadas
# (log Z ya no se movía de +390.38 entre f_live 0.05 y el final, con N_eff >> 2000).
F_LIVE = float(os.environ.get("RIOSIM_FLIVE", 0.05))
DIAS_RESIDUAL = [f"{d:02d}" for d in range(7, 18)]          # bloques del balance: 07-12 14:00 … 18-12 14:00
HORAS_MUESTREO = ("08:00", "18:00")                         # prensa sin hora: ventana de terreno


def rangos_extra(ev):
    """Parámetros que solo existen en los experimentos."""
    r = {}
    if RESIDUAL_DIAS:
        for d in DIAS_RESIDUAL:
            r[f"residual_m{d}"] = dict(min=RESIDUAL_M[0], max=RESIDUAL_M[1], log=True, nombre=f"Factor del residual, 24 h desde el {d}-12 14:00")
    if ABAJO and "Q_arr" not in ev.cfg["rangos"]:   # evento.json ya lo trae con el rango de la DGA en La Montosa
        r["Q_arr"] = dict(min=0.3, max=5.0, log=True, nombre="Caudal del estero Arrayán (m³/s)")
    if K_ABAJO:   # mismo prior que k_mn, que incluye la pérdida nula (el supuesto de geociencias-sig)
        r["k_mn_abajo"] = dict(ev.cfg["rangos"]["k_mn"], nombre="Pérdida de Mn desde Junta Molina al mar (1/h)")
    return r


class Problema:
    """Las series observadas, armadas una vez, y la verosimilitud de un lote de parámetros."""

    def __init__(self, ev):
        self.ev = ev
        # k_mn_abajo y fU_abajo están en evento.json para GLUE, pero aquí solo entran si se piden
        apagados = {k for k, on in (("k_mn_abajo", K_ABAJO), ("fU_abajo", FU_ABAJO)) if not on}
        self.rangos = {k: v for k, v in {**C.rangos(ev), **rangos_extra(ev)}.items() if k not in apagados}
        self.libres = [k for k, r in self.rangos.items() if r["max"] > r["min"]]
        self.fijos_rango = {k: r["min"] for k, r in self.rangos.items() if r["max"] <= r["min"]}
        self.puntos = list(ev.cfg["puntos_control"])
        self.series = []            # (nombre, j del punto, especie, t_h, valores, n_dias)
        for par in C.PESOS:
            i = C.ESPECIES.index(par)
            obs = [o for o in ev.observaciones(par) if not o[3] and o[2] > 0]
            if par == "so4":
                corte = horas(ev.t0, *ev.cfg["intervalos_pls"][0]["desde"].split("T"))
                obs = [o for o in obs if o[1] < corte]
            for j, pc in enumerate(self.puntos):
                if not pc.get("puntaje", True) or pc["punto_sma"] in C.EXCLUIR:
                    continue
                oo = sorted((tt, v) for pu, tt, v, _ in obs if pu == pc["punto_sma"])
                if not oo:
                    continue
                tt, v = map(np.array, zip(*oo))
                dias = len({int(math.floor((x + ev.t0.hour) / 24)) for x in tt})
                self.series.append((f"{par}|{pc['punto_sma']}", j, i, tt, v, dias))
        if DGA_LAB:
            self.series += self.series_dga(ev)
        self.prensa = []            # (j del punto, t0_h, t1_h, valor)
        self.hasta = "C-MOL"
        if ABAJO:
            sin_datos = {q["id"]: q for q in ev.cfg["puntos_sin_datos"]}
            filas = [r for r in ev.cfg["prensa_aguas_abajo"] if "mn" in r and r["punto"] in sin_datos
                     and r["punto"] not in SIN_PRENSA]
            for pid in dict.fromkeys(r["punto"] for r in filas):
                q = sin_datos[pid]
                d = dict(punto_sma=pid, tramo=q["tramo"], corto=q.get("corto", pid), puntaje=False)
                d.update({k: q[k] for k in ("fraccion", "km_trazado", "pos") if k in q})
                self.puntos.append(d)
            ids = [pc["punto_sma"] for pc in self.puntos]
            for r in filas:
                self.prensa.append((ids.index(r["punto"]), horas(ev.t0, r["fecha"], HORAS_MUESTREO[0]),
                                    horas(ev.t0, r["fecha"], HORAS_MUESTREO[1]), r["mn"], r["punto"], r["fecha"]))
            # la red se corta en el nodo final del tramo más lejano con prensa (no hace falta llegar al mar)
            orden = [t["id"] for t in ev.cfg["tramos"]]
            ultimo = max((pc for pc in self.puntos if "tramo" in pc), key=lambda pc: orden.index(pc["tramo"]))
            self.hasta = ev.cfg["tramos"][orden.index(ultimo["tramo"])]["a"]
        self.idx = ev.indices_observados(self.puntos)
        print(f"{len(self.libres)} parámetros libres; {len(self.series)} series de laboratorio y conductividad"
              + (f"; prensa: {len(self.prensa)} mediciones" if self.prensa else ""))

    def series_dga(self, ev):
        import csv
        ids = [pc["punto_sma"] for pc in self.puntos]
        corte = horas(ev.t0, *ev.cfg["intervalos_pls"][0]["desde"].split("T"))
        por = {}
        for r in csv.DictReader(open(RAIZ / "data/dga_laboratorio/muestras.csv", encoding="utf-8")):
            lugar = r["lugar"].lower()
            pid = next((v for k, v in SITIOS_DGA.items() if k in lugar), None)
            if r["ambito"] != "rio" or pid is None:
                continue
            tt = horas(ev.t0, r["fecha"], r["hora"])
            for par in C.PESOS:
                x = r[par].strip()
                if x.startswith("<") or (par == "so4" and tt >= corte) or tt < 0:
                    continue
                por.setdefault((par, pid), []).append((tt, float(x.replace(",", "."))))
        out = []
        for (par, pid), oo in sorted(por.items()):
            tt, v = map(np.array, zip(*sorted(oo)))
            dias = len({int(math.floor((x + ev.t0.hour) / 24)) for x in tt})
            out.append((f"{par}|{pid}·DGA", ids.index(pid), C.ESPECIES.index(par), tt, v, dias))
            print(f"  DGA laboratorio {par} en {pid}: {len(v)} muestras")
        return out

    def a_parametros(self, u):
        """Del cubo unitario (n, d) a los parámetros del modelo, con los fijos del rango y de evento.json."""
        u = np.atleast_2d(u)
        n = u.shape[0]
        p = {}
        for c, k in enumerate(self.libres):
            r = self.rangos[k]
            p[k] = 10 ** (math.log10(r["min"]) + u[:, c] * (math.log10(r["max"]) - math.log10(r["min"]))) if r.get("log") \
                else r["min"] + u[:, c] * (r["max"] - r["min"])
        for k, v in self.fijos_rango.items():
            p[k] = np.full(n, v)
        for k, v in self.ev.cfg["fijos"].items():
            p.setdefault(k, np.full(n, v))
        return p

    def residuos(self, t, y):
        """Por serie, los residuos en log10 (n_obs, n_miembros) y su número de días."""
        out = []
        for nombre, j, i, tt, v, dias in self.series:
            sim = C.serie_observable(self.ev, t, y, self.idx[j], self.puntos[j], i, tt)
            out.append((nombre, (np.log10(np.maximum(sim, 1e-6)) - np.log10(v)[None, :]).T, dias))   # (n_obs, miembros)
        if C.PESO_CARGA > 0 and "carga" not in C.EXCLUIR:
            jla = next(j for j, pc in enumerate(self.puntos) if pc["punto_sma"] == "DGA-LA")
            r = []
            for a, b in C.VENTANAS_CARGA:
                tt, qq, vv = C.carga_obs(self.ev, a, b)
                sim = C.serie_observable(self.ev, t, y, self.idx[jla], self.puntos[jla], C.ESPECIES.index("mn"), tt)
                mod = (np.maximum(sim - C.FONDO_LA_MN, 0) * qq[None, :]).sum(axis=1)
                obs = (np.maximum(vv - C.FONDO_LA_MN, 0) * qq).sum()
                r.append(np.log10(np.maximum(mod, 1e-9)) - math.log10(obs))
            out.append(("carga|DGA-LA", np.array(r), len(r)))
        if self.prensa:
            imn = C.ESPECIES.index("mn")
            r = []
            for j, h0, h1, v, *_ in self.prensa:
                sel = (t >= h0) & (t <= h1)
                r.append(np.log10(np.maximum(np.median(y[sel, j, :, imn], axis=0), 1e-6)) - math.log10(v))
            out.append(("prensa|aguas abajo", np.array(r), len(r)))
        return out

    def agrupados(self, t, y):
        """Residuos por grupo con una σ común. Las muestras de la DGA comparten una σ por parámetro entre
        sus dos sitios: con dos o cuatro muestras por sitio, una σ propia premiaría calzar justo esas."""
        g = {}
        for nombre, r, dias in self.residuos(t, y):
            k = nombre.split("|")[0] + "|DGA" if nombre.endswith("·DGA") else nombre
            a = g.get(k)
            g[k] = (r, dias) if a is None else (np.concatenate([a[0], r]), a[1] + dias)
        return [(k, r, d) for k, (r, d) in g.items()]

    def log_l(self, t, y):
        total = 0.0
        for _, r, dias in self.agrupados(t, y):
            total = total - 0.5 * dias * np.log(np.mean(r ** 2, axis=0) + 1e-12)
        return total

    def __call__(self, u):
        """Verosimilitud vectorizada para nautilus: u es (n, d) en el cubo unitario."""
        p = self.a_parametros(u)
        n = len(next(iter(p.values())))
        ok = C.validos(self.ev, p, n, self.hasta)
        out = np.full(n, -np.inf)          # balance de caudal imposible: fuera del espacio físico
        if ok.any():
            pv = {k: np.asarray(v)[ok] for k, v in p.items()}
            t, y = C.simular(self.ev, pv, int(ok.sum()), self.hasta, self.puntos)
            out[ok] = self.log_l(t, y)
        return out


def main():
    from nautilus import Sampler

    t_ini = time.time()
    ev = Evento()
    prob = Problema(ev)
    d = len(prob.libres)
    # pool=(None, n): la verosimilitud sigue en el pool propio de calibrar.py (sin anidar); nautilus
    # usa n procesos solo para lo suyo (cotas, redes, sorteo), que si no corre en serie entre lotes.
    n_pool = int(os.environ.get("RIOSIM_POOL_NAUT", C.NUCLEOS))
    sampler = Sampler(lambda x: x, prob, n_dim=d, n_live=N_VIVOS, vectorized=True, n_batch=LOTE_NAUT,
                      seed=C.SEMILLA, pass_dict=False, pool=(None, n_pool if n_pool > 1 else None))
    sampler.run(verbose=True, discard_exploration=True, n_eff=N_EF, f_live=F_LIVE)
    u, logw, logl = sampler.posterior()
    log_z = float(sampler.log_z)
    pp = prob.a_parametros(u)
    C.guardar_muestra(C.SALIDA, prob.libres, np.column_stack([pp[k] for k in prob.libres]), log_l=logl,
                      peso=np.exp(logw - logw.max()), metodo="nautilus")
    w = np.exp(logw - logw.max()); w /= w.sum()
    n_ef = float(1 / np.sum(w ** 2))
    print(f"log Z = {log_z:.2f}; muestras {len(w)}, tamaño efectivo {n_ef:.0f}; {time.time() - t_ini:.0f} s")

    # M miembros con igual peso: el de mayor verosimilitud primero (es el "mejor"), el resto sorteado del posterior
    rng = np.random.default_rng(C.SEMILLA)
    elegidos = [int(np.argmax(logl))] + list(rng.choice(len(w), size=C.M - 1, replace=True, p=w))
    pa_full = prob.a_parametros(u[elegidos])
    pa = {k: pa_full[k] for k in prob.rangos}                 # lo calibrable (incluye los fijos del rango)

    # Error del modelo por serie en el posterior: la σ que la verosimilitud integró
    t, y = C.simular(ev, prob.a_parametros(u[elegidos]), C.M, prob.hasta, prob.puntos)
    sigma = {nombre: dict(mediana=float(np.median(np.sqrt(np.mean(r ** 2, axis=0)))), dias=dias, n=int(r.shape[0]))
             for nombre, r, dias in prob.agrupados(t, y)}
    prensa = []
    if prob.prensa:
        imn = C.ESPECIES.index("mn")
        for j, h0, h1, v, pid, fecha in prob.prensa:
            sel = (t >= h0) & (t <= h1)
            mod = np.median(y[sel, j, :, imn], axis=0)
            prensa.append(dict(punto=pid, fecha=fecha, medido=v, p05=float(np.percentile(mod, 5)),
                               p50=float(np.median(mod)), p95=float(np.percentile(mod, 95))))
    for k, s in sigma.items():
        print(f"  σ {k:22} ×{10 ** s['mediana']:.2f}  ({s['dias']} días, {s['n']} datos)")

    rangos_guardar = prob.rangos
    ev.cfg["rangos"] = dict(prob.rangos)   # para el resumen de parámetros de salidas(): solo lo que se muestreó
    meta = dict(objetivo=dict(verosimilitud="log-normal, σ por serie integrada con prior de Jeffreys; n = días con muestra",
                              abajo=ABAJO, residual_dias=RESIDUAL_DIAS, k_abajo=K_ABAJO, fu_abajo=FU_ABAJO, residual_m=RESIDUAL_M, sin_prensa=sorted(SIN_PRENSA),
                              excluidos=sorted(C.EXCLUIR), n_vivos=N_VIVOS, f_live=F_LIVE, n_ef=N_EF),
                metodo="Muestreo anidado (nautilus); log L = −Σ_j (n_j/2)·log(media de e² en la serie j), e = log10(modelo/medido)",
                semilla=C.SEMILLA, n_ronda=len(w), puntaje_mediana_ronda1=None)
    extra = dict(nautilus=dict(log_z=log_z, n_efectivo=n_ef, n_muestras=len(w), segundos=round(time.time() - t_ini)),
                 error_modelo=sigma, prensa_ajuste=prensa,
                 rangos_usados={k: {kk: vv for kk, vv in r.items() if kk in ("min", "max", "log")} for k, r in rangos_guardar.items()})
    C.salidas(ev, pa, ev.cfg["puntos_control"], meta, mejor=0, t_ini=t_ini, extra=extra)


if __name__ == "__main__":
    main()
