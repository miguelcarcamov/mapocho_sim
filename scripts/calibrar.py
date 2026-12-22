"""Calibración Montecarlo del modelo del evento contra las mediciones ETFA entregadas a la SMA.

    uv run python scripts/calibrar.py            # -> data/calibracion.json  (unos minutos)

Método (GLUE / ABC por rechazo, en dos rondas):
  1. Se muestrean N combinaciones de parámetros de sus rangos (data/evento.json, uniforme o
     log-uniforme) y se simulan todas a la vez (red.Red con `lote`).
  2. Puntaje de cada combinación: error cuadrático medio en log10 entre lo simulado y lo medido,
     Mn (peso 1) y Cu (peso 0,5), en Túnel Ortiga, Paso Marchant, antes de Yerba Loca y RM-LA.
  3. Segunda ronda: N combinaciones nuevas dentro de la caja que contiene al mejor 5 % de la
     primera (ampliada un 10 % y recortada a los rangos).
  4. Conjunto aceptado: las mejores M de todas. Las bandas de la página son los percentiles
     5–95 % de ese conjunto: muestran qué tan bien acotan los datos al modelo, no una
     probabilidad formal.
Con el conjunto aceptado se corre la red completa (hasta después de Hualtatas) y se guardan,
cada 1 h, los percentiles de Mn, Cu, SO4 y pH en los puntos de control. Semilla fija:
el resultado es reproducible.
"""
from __future__ import annotations

import hashlib
import json
import math
import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ))
from riosim.evento import Evento, muestrear  # noqa: E402
from riosim.quimica import ph_desde_alk_dic  # noqa: E402
from riosim.red import ESPECIES, Red  # noqa: E402

SEMILLA, N, LOTE, M = 2026, 1200, 200, 100
PESOS = {"mn": 1.0, "cu": 0.5}


def simular(ev, p, n, hasta, puntos):
    out_t, out_y = None, []
    for a in range(0, n, LOTE):
        b = min(n, a + LOTE)
        q = {k: np.asarray(v)[a:b] for k, v in p.items()}
        m = ev.modelo(q, lote=b - a, hasta=hasta)
        m["observar"] = [ev.celda(m, pc) for pc in puntos]
        t, y, _ = Red(m).simular()
        out_t = t
        out_y.append(y)
        print(f"  {b}/{n}", flush=True)
    return out_t, np.concatenate(out_y, axis=2)         # (nt, npuntos, n, ns)


def puntaje(ev, t, y, puntos):
    total, peso = 0.0, 0.0
    detalle = {}
    for par, w in PESOS.items():
        i = ESPECIES.index(par)
        obs = [o for o in ev.observaciones(par) if not o[3] and o[2] > 0]
        for j, pc in enumerate(puntos):
            oo = [(tt, v) for pu, tt, v, _ in obs if pu == pc["punto_sma"]]
            if not oo:
                continue
            tt, v = map(np.array, zip(*oo))
            sim = np.stack([np.interp(tt, t, y[:, j, k, i]) for k in range(y.shape[2])], axis=0)
            r2 = (np.log10(np.maximum(sim, 1e-6)) - np.log10(v)[None, :]) ** 2
            detalle[(par, pc["punto_sma"])] = np.sqrt(r2.mean(axis=1))
            if pc.get("puntaje", True):     # cada (parámetro, punto) pesa igual, tenga 30 muestras o 800
                total = total + w * r2.mean(axis=1)
                peso += w
    return np.sqrt(total / peso), detalle


def a_unidad(ev, p):
    u = {}
    for k, r in ev.cfg["rangos"].items():
        x = np.asarray(p[k], float)
        u[k] = (np.log10(x) - math.log10(r["min"])) / (math.log10(r["max"]) - math.log10(r["min"])) if r.get("log") \
            else (x - r["min"]) / (r["max"] - r["min"])
    return u


def desde_unidad(ev, u):
    p = {}
    for k, r in ev.cfg["rangos"].items():
        p[k] = 10 ** (math.log10(r["min"]) + u[k] * (math.log10(r["max"]) - math.log10(r["min"]))) if r.get("log") \
            else r["min"] + u[k] * (r["max"] - r["min"])
    return p


def main() -> None:
    t_ini = time.time()
    ev = Evento()
    rng = np.random.default_rng(SEMILLA)
    puntos = ev.cfg["puntos_control"]
    fijos = lambda n: {k: np.full(n, v) for k, v in ev.cfg["fijos"].items()}

    print("Ronda 1 (rangos completos)")
    p1 = muestrear(ev.cfg["rangos"], N, rng)
    t, y1 = simular(ev, {**p1, **fijos(N)}, N, "C-MOL", puntos)
    s1, _ = puntaje(ev, t, y1, puntos)

    print("Ronda 2 (caja del mejor 5 %)")
    mejores = np.argsort(s1)[: max(10, N // 20)]
    u1 = a_unidad(ev, p1)
    u2 = {}
    for k in ev.cfg["rangos"]:
        lo, hi = u1[k][mejores].min(), u1[k][mejores].max()
        lo, hi = max(0.0, lo - 0.1 * (hi - lo)), min(1.0, hi + 0.1 * (hi - lo))
        u2[k] = lo + rng.random(N) * (hi - lo)
    p2 = desde_unidad(ev, u2)
    _, y2 = simular(ev, {**p2, **fijos(N)}, N, "C-MOL", puntos)
    s2, _ = puntaje(ev, t, y2, puntos)

    todos = {k: np.concatenate([p1[k], p2[k]]) for k in ev.cfg["rangos"]}
    s = np.concatenate([s1, s2])
    acept = np.argsort(s)[:M]
    pa = {k: v[acept] for k, v in todos.items()}
    print(f"puntaje (RMSE log10): mejor {s.min():.3f}, aceptado ≤ {s[acept].max():.3f}, mediana ronda 1 {np.median(s1):.3f}")

    print("Red completa con el conjunto aceptado")
    todos_puntos = puntos + ev.cfg["puntos_sin_datos"]
    tf, yf = simular(ev, {**pa, **fijos(M)}, M, None, todos_puntos)
    sa, det = puntaje(ev, tf, yf[:, : len(puntos)], puntos)
    mejor = int(np.argmin(sa))

    # salidas cada 1 h: percentiles 5, 50, 95 y el mejor ajuste
    paso = int(round(60 / ev.cfg["salida_min"]))
    th = tf[::paso]
    ph = ph_desde_alk_dic(yf[::paso, :, :, ESPECIES.index("alk")], yf[::paso, :, :, ESPECIES.index("dic")], ev.cfg["temperatura_c"])
    var = {"mn": yf[::paso, :, :, ESPECIES.index("mn")], "cu": yf[::paso, :, :, ESPECIES.index("cu")],
           "so4": yf[::paso, :, :, ESPECIES.index("so4")], "ph": ph}
    r3 = lambda a: [float(f"{x:.3g}") for x in a]
    bandas = {}
    for j, pc in enumerate(todos_puntos):
        nombre = pc.get("punto_sma", pc.get("id"))
        bandas[nombre] = {v: dict(p05=r3(np.percentile(a[:, j, :], 5, axis=1)), p50=r3(np.percentile(a[:, j, :], 50, axis=1)),
                                  p95=r3(np.percentile(a[:, j, :], 95, axis=1)), mejor=r3(a[:, j, mejor]))
                          for v, a in var.items()}
    # masa que llega al mar: exceso sobre el fondo (el fondo es estacionario, ver red.py) en la desembocadura
    print("Masa al mar: conjunto sin pérdida (cota conservativa)")
    imar = next(j for j, pc in enumerate(todos_puntos) if pc.get("id") == "MAR")
    pf = {**pa, **fijos(M)}
    mm = ev.modelo(pf, lote=M)
    q_out = np.asarray(mm["descarga"]["Q_hid"], float) + sum(np.asarray(a_["Q"], float) for a_ in mm["aportes"].values())
    q_out = np.broadcast_to(q_out, (M,))
    _, ycons = simular(ev, {**pf, "k_mn": np.zeros(M), "k_cu": np.zeros(M)}, M, None, [todos_puntos[imar]])
    dts = ev.cfg["salida_min"] * 60.0
    serie = ev.serie_descarga(pf)
    mar = {}
    for esp in ("mn", "cu"):
        i = ESPECIES.index(esp)
        acum = lambda y: np.cumsum(q_out[None, :] * (y[:, :] - y[:1, :]) * dts, axis=0) / 1000.0    # kg, (nt, M)
        cal, con = acum(yf[:, imar, :, i]), acum(ycons[:, 0, :, i])
        desc = sum(np.broadcast_to(np.asarray(x["Q"], float), (M,)) * np.broadcast_to(np.asarray(x["comp"][esp], float), (M,))
                   for x in serie) * 3600 / 1000.0
        q = lambda v: dict(p05=float(np.percentile(v, 5)), p50=float(np.median(v)), p95=float(np.percentile(v, 95)), mejor=float(v[mejor]))
        mar[esp] = dict(kg_descargado=q(desc), kg_mar=q(cal[-1]), kg_mar_sin_perdida=q(con[-1]),
                        acum_kg=dict(p05=r3(np.percentile(cal[::paso], 5, axis=1)), p95=r3(np.percentile(cal[::paso], 95, axis=1)),
                                     mejor=r3(cal[::paso, mejor]), sin_perdida=r3(con[::paso, mejor]),
                                     sin_perdida_p95=r3(np.percentile(con[::paso], 95, axis=1))))
        print(f"  {esp}: descargado {mar[esp]['kg_descargado']['p50']/1000:.0f} t, al mar {mar[esp]['kg_mar']['p50']/1000:.1f} t "
              f"({mar[esp]['kg_mar']['p05']/1000:.1f}–{mar[esp]['kg_mar']['p95']/1000:.1f}); sin pérdida {mar[esp]['kg_mar_sin_perdida']['p50']/1000:.1f} t")

    resumen = {k: dict(nombre=ev.cfg["rangos"][k]["nombre"], min=ev.cfg["rangos"][k]["min"], max=ev.cfg["rangos"][k]["max"],
                       p05=float(np.percentile(v, 5)), p50=float(np.median(v)), p95=float(np.percentile(v, 95)),
                       mejor=float(v[mejor])) for k, v in pa.items()}
    entradas = [RAIZ / "data" / "evento.json", RAIZ / "data" / "sma" / "mediciones.csv", RAIZ / "data" / "sma" / "descargas.csv",
                RAIZ / "data" / "dga_linea" / "los_almendros.csv",
                RAIZ / "data" / "dga_linea" / "san_francisco.csv",
                RAIZ / "data" / "osm" / "trazado.json", RAIZ / "data" / "dga_mapocho_alto.csv"]
    out = dict(
        metodo="GLUE/ABC por rechazo en dos rondas; puntaje = media cuadrática, por punto, del RMSE en log10 de Mn (peso 1) y Cu (peso 0,5); RM-LA no entra (mezcla incompleta); en Los Almendros, Mn estimado desde la conductividad DGA en línea",
        semilla=SEMILLA, n_ronda=N, aceptados=M, puntaje_mejor=float(s.min()), puntaje_corte=float(s[acept].max()),
        puntaje_mediana_ronda1=float(np.median(s1)),
        error_por_punto={f"{a}|{b}": dict(mejor=float(v[mejor]), mediana=float(np.median(v))) for (a, b), v in det.items()},
        parametros=resumen, mejor={k: float(v[mejor]) for k, v in pa.items()} | ev.cfg["fijos"],
        conjunto={k: [float(f"{x:.4g}") for x in v] for k, v in pa.items()},
        t_h=[float(x) for x in th], bandas=bandas, mar=mar,
        entradas={str(p.relative_to(RAIZ)): hashlib.sha256(p.read_bytes()).hexdigest() for p in entradas})
    (RAIZ / "data" / "calibracion.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(json.dumps(resumen, ensure_ascii=False, indent=1))
    print({k: round(v["mejor"], 3) for k, v in out["error_por_punto"].items()})
    print(f"listo en {time.time() - t_ini:.0f} s -> data/calibracion.json")


if __name__ == "__main__":
    main()
