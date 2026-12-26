"""Calibración bayesiana del modelo del evento con nautilus (muestreo anidado), en vez de GLUE.

    python scripts/calibrar_nautilus.py                    # -> data/calibracion.json, con el objetivo de E4 (#73)
    RIOSIM_ABAJO=0 python scripts/calibrar_nautilus.py     # sin las mediciones de prensa aguas abajo
    RIOSIM_RESIDUAL_DIAS=0 python scripts/calibrar_nautilus.py   # residual sin un factor por día, 7 al 17-12
    RIOSIM_K_ABAJO=1 python scripts/calibrar_nautilus.py        # + pérdida de Mn propia desde Junta Molina al mar (#9)
    RIOSIM_DGA_LAB=1 python scripts/calibrar_nautilus.py      # + muestras del laboratorio de la DGA
    RIOSIM_PENDIENTE=1 python scripts/calibrar_nautilus.py    # + cociente de pendientes SO4/Mn por punto (#46)
    RIOSIM_CORTE=1 python scripts/calibrar_nautilus.py        # + hora de corte de la descarga del 5-12, residual desde ahí (#86)
    RIOSIM_CANALES=1 python scripts/calibrar_nautilus.py      # + Mn del laboratorio DGA en bocatomas de canales (#86)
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

Las series (laboratorio SMA, conductividad, carga, prensa, laboratorio DGA) se arman en
riosim/observaciones.py, las mismas que usa GLUE; la verosimilitud es log_l_sigma de riosim/objetivo.py.

Prensa aguas abajo (RIOSIM_ABAJO=1): las mediciones de data/evento.json → prensa_aguas_abajo entran
como una serie más. Ninguna informa la hora: se compara con la mediana del modelo entre las 08:00 y
las 18:00 de ese día. RIOSIM_SIN_PRENSA=C-ARR,PFA deja fuera puntos, para validar con una afuera.

Laboratorio de la DGA (RIOSIM_DGA_LAB=1): las muestras de data/dga_laboratorio en el San Francisco antes
de Yerba Loca y en Los Almendros entran como series propias (Mn, Cu y sulfato, este último solo antes de
la fase ácida), con su σ aparte: son de otro laboratorio que el de la empresa. Los resultados bajo el
límite de detección se omiten. Las de canales no entran (no hay caudal) y sirven para validar.

Corte de la descarga (RIOSIM_CORTE=1, #86): el balance diario reparte 584 L/s parejo del 5-12 14:00 al 6-12 14:00,
pero Túnel Ortiga midió 13 mg/L de Mn el 6-12 a las 08:20 (el modelo, 223) y el Mn de conductividad en Los
Almendros cae desde las 10:00 del 6-12. `fin_descarga_h` es la hora, desde el 5-12 14:00, en que esa descarga se
detiene, con el volumen del balance conservado. El residual parte en el corte, y no el 7-12 14:00 (antes quedaba un
hueco sin fuente), con factores diarios también para los bloques del 5 y el 6-12.

Canales DGA (RIOSIM_CANALES=1, #86): el Mn total de las bocatomas de nueve canales del Mapocho (7 y 9-12), con una σ
común. Cada día cuenta una vez. Las Mercedes y Las Manresas quedan fuera (#70).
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
from riosim import objetivo as F                            # noqa: E402
from riosim import observaciones as O                       # noqa: E402
from riosim.evento import Evento                            # noqa: E402

# Por defecto, el objetivo de E4, la calibración publicada (#69, #73): prensa aguas abajo y un factor del residual
# por día. Un test compara estos valores con el `objetivo` guardado en data/calibracion.json.
ABAJO = os.environ.get("RIOSIM_ABAJO", "1") == "1"
RESIDUAL_DIAS = os.environ.get("RIOSIM_RESIDUAL_DIAS", "1") == "1"
# Rango de los factores diarios del residual (RIOSIM_RESIDUAL_DIAS=1). E3 usó 0,2–5 y cuatro días quedaron en un borde.
RESIDUAL_M = tuple(float(x) for x in os.environ.get("RIOSIM_RESIDUAL_M", "0.1:10").split(":"))
DGA_LAB = os.environ.get("RIOSIM_DGA_LAB", "0") == "1"
K_ABAJO = os.environ.get("RIOSIM_K_ABAJO", "0") == "1"
PENDIENTE = os.environ.get("RIOSIM_PENDIENTE", "0") == "1"
CORTE = os.environ.get("RIOSIM_CORTE", "0") == "1"
CANALES = os.environ.get("RIOSIM_CANALES", "0") == "1"
RANGO_CORTE_H = (6.0, 24.0)   # desde el 5-12 14:00: entre las 20:00 del 5-12 y el fin del bloque (6-12 14:00)
SIN_PRENSA = {x for x in os.environ.get("RIOSIM_SIN_PRENSA", "").split(",") if x}
N_VIVOS = int(os.environ.get("RIOSIM_VIVOS", 1500))        # puntos vivos de nautilus
LOTE_NAUT = int(os.environ.get("RIOSIM_LOTE", 400))        # evaluaciones por llamada (se reparten entre núcleos)
N_EF = int(os.environ.get("RIOSIM_NEF", 2000))             # tamaño efectivo del posterior al que se corta
# La exploración termina cuando la evidencia que queda en los puntos vivos es menos que F_LIVE del total.
# nautilus usa 0.01; con 0.05 la log Z cambia menos de 0.05 y E1 se ahorraba ~1/3 de las llamadas
# (log Z ya no se movía de +390.38 entre f_live 0.05 y el final, con N_eff >> 2000).
F_LIVE = float(os.environ.get("RIOSIM_FLIVE", 0.05))
# bloques del balance: 07-12 14:00 … 18-12 14:00; con el corte, el residual parte antes y suma los del 5 y el 6-12
DIAS_RESIDUAL = [f"{d:02d}" for d in range(5 if CORTE else 7, 18)]


def rangos_extra(ev):
    """Parámetros que solo existen en los experimentos."""
    r = {}
    if RESIDUAL_DIAS:
        for d in DIAS_RESIDUAL:
            r[f"residual_m{d}"] = dict(min=RESIDUAL_M[0], max=RESIDUAL_M[1], log=True, nombre=f"Factor del residual, 24 h desde el {d}-12 14:00")
    if ABAJO and "Q_arr" not in ev.cfg["rangos"]:   # evento.json ya lo trae con el rango de la DGA en La Montosa
        r["Q_arr"] = dict(min=0.3, max=5.0, log=True, nombre="Caudal del estero Arrayán (m³/s)")
    if CORTE:
        r["fin_descarga_h"] = dict(min=RANGO_CORTE_H[0], max=RANGO_CORTE_H[1], nombre="Corte de la descarga del 5-12 (h desde las 14:00)")
    if K_ABAJO:   # mismo prior que k_mn, que incluye la pérdida nula (el supuesto de geociencias-sig)
        r["k_mn_abajo"] = dict(ev.cfg["rangos"]["k_mn"], nombre="Pérdida de Mn desde Junta Molina al mar (1/h)")
    return r


class Problema:
    """Las series observadas, armadas una vez, y la verosimilitud de un lote de parámetros."""

    def __init__(self, ev):
        self.ev = ev
        self.rangos = {**C.rangos(ev), **rangos_extra(ev)}
        self.libres = [k for k, r in self.rangos.items() if r["max"] > r["min"]]
        self.fijos_rango = {k: r["min"] for k, r in self.rangos.items() if r["max"] <= r["min"]}
        # las series, armadas una vez (riosim/observaciones.py): las mismas que GLUE, más el laboratorio DGA
        # y la prensa si se piden; las de puntos sin puntaje o excluidos no se calculan
        self.obs = O.armar(ev, especies=tuple(C.PESOS), excluir=C.EXCLUIR, carga=C.PESO_CARGA > 0, dga_lab=DGA_LAB,
                           prensa=ABAJO, sin_prensa=SIN_PRENSA, solo_objetivo=True, raiz=RAIZ, pendiente=PENDIENTE,
                           canales=CANALES)
        self.puntos, self.hasta = self.obs.puntos, self.obs.hasta
        self.prensa = next(([(j, h0, h1, v, pid, fecha) for (j, h0, h1, pid, fecha), v in zip(s.filas, s.v)]
                            for s in self.obs.series if s.tipo == "prensa"), [])
        for s in self.obs.series:
            if s.nombre.endswith("·DGA") and not s.nombre.startswith("mn|canal "):
                print(f"  DGA laboratorio {s.nombre.split('|')[0]} en {s.nombre.split('|')[1][:-4]}: {len(s.v)} muestras")
        for s in self.obs.series:
            if s.tipo == "pendiente":
                for (_, tt, _, tr, pu), v, sg in zip(s.filas, s.v, s.sigma):
                    print(f"  pendiente SO4/Mn {pu}/SF-VTO: {v:.3f} (σ log10 {sg:.3f}; {len(tt)} y {len(tr)} pares)")
        n_lab = sum(s.tipo == "puntual" for s in self.obs.series)
        print(f"{len(self.libres)} parámetros libres; {n_lab} series de laboratorio y conductividad"
              + (f"; prensa: {len(self.prensa)} mediciones" if self.prensa else ""))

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
        return [(s.nombre, r, s.dias) for s, r in F.residuos(self.ev, self.obs, t, y)]

    def agrupados(self, t, y):
        """Residuos por grupo con una σ común. Las muestras de la DGA comparten una σ por parámetro entre
        sus dos sitios: con dos o cuatro muestras por sitio, una σ propia premiaría calzar justo esas."""
        return F.agrupados(F.residuos(self.ev, self.obs, t, y))

    def log_l(self, t, y):
        return F.log_l_sigma(F.residuos(self.ev, self.obs, t, y))

    def __call__(self, u):
        """Verosimilitud vectorizada para nautilus: u es (n, d) en el cubo unitario."""
        p = self.a_parametros(u)
        n = len(next(iter(p.values())))
        # un sorteo cuyo balance de caudal no cierra (el Molina bajo 0,3 m³/s algún día) queda fuera del prior:
        # verosimilitud −∞ (calibrar.validos). Con el corte de la descarga (#86) el volumen se concentra y puede pasar.
        ok = C.validos(self.ev, p, n, self.hasta)
        out = np.full(n, -np.inf)
        if ok.any():
            q = {k: np.asarray(v)[ok] for k, v in p.items()}
            t, y = C.simular(self.ev, q, int(ok.sum()), self.hasta, self.puntos)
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
    # las series con σ conocida: el residuo en unidades de σ, por fila
    pendiente = {}
    for s, r in F.residuos(ev, prob.obs, t, y):
        if s.tipo == "pendiente":
            for (_, _, _, _, pu), fila, v, sg in zip(s.filas, r, s.v, s.sigma):
                mod = v * 10 ** fila
                pendiente[pu] = dict(medido=float(v), sigma_log10=float(sg), p05=float(np.percentile(mod, 5)),
                                     p50=float(np.median(mod)), p95=float(np.percentile(mod, 95)))
                print(f"  pendiente {pu}/SF-VTO: medido {v:.3f}, modelo {np.median(mod):.3f} ({np.percentile(mod, 5):.3f}–{np.percentile(mod, 95):.3f})")

    rangos_guardar = prob.rangos
    ev.cfg["rangos"] = {**ev.cfg["rangos"], **rangos_extra(ev)}   # para el resumen de parámetros de salidas()
    meta = dict(objetivo=dict(verosimilitud="log-normal, σ por serie integrada con prior de Jeffreys; n = días con muestra",
                              abajo=ABAJO, residual_dias=RESIDUAL_DIAS, residual_m=list(RESIDUAL_M), k_abajo=K_ABAJO, pendiente=PENDIENTE,
                              dga_lab=DGA_LAB, sin_prensa=sorted(SIN_PRENSA), corte=CORTE, canales=CANALES,
                              excluidos=sorted(C.EXCLUIR), n_vivos=N_VIVOS, f_live=F_LIVE, n_ef=N_EF),
                metodo="Muestreo anidado (nautilus); log L = −Σ_j (n_j/2)·log(media de e² en la serie j), e = log10(modelo/medido)",
                semilla=C.SEMILLA, n_ronda=len(w), puntaje_mediana_ronda1=None)
    extra = dict(nautilus=dict(log_z=log_z, n_efectivo=n_ef, n_muestras=len(w), segundos=round(time.time() - t_ini)),
                 error_modelo=sigma, prensa_ajuste=prensa, pendiente_ajuste=pendiente,
                 rangos_usados={k: {kk: vv for kk, vv in r.items() if kk in ("min", "max", "log")} for k, r in rangos_guardar.items()})
    C.salidas(ev, pa, ev.cfg["puntos_control"], meta, mejor=0, t_ini=t_ini, extra=extra)


if __name__ == "__main__":
    main()
