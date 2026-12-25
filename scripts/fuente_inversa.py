"""Reconstruye el flujo de masa de la descarga, s(t), como problema inverso lineal (#45).

    python scripts/fuente_inversa.py --especie mn
    python scripts/fuente_inversa.py --especie so4 --bloque 12 --regularizador suave
    python scripts/fuente_inversa.py --referencia data/experimentos/E4_caudal_diario.json --figura /tmp/s.png

Toma la hidráulica del mejor miembro de una calibración de nautilus (caudales, velocidad, dispersión,
pérdida), arma c = c₀ + G·s con riosim/inversa.py y resuelve s ≥ 0 para una serie de λ (curva L). Las
mediciones son las de calibrar_nautilus.Problema, con la prensa aguas abajo salvo --sin-prensa.

Compara la reconstrucción con dos fuentes conocidas:
- la del miembro: el balance del titular × factores, más el rebalse y el residual calibrados;
- la informada: solo el balance del titular, sin factores ni fuentes estimadas.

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
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))

ESTIMADAS = ("rebalse", "residual", "no_informada")   # fuentes que no están en el balance del titular


def argumentos():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--especie", default="mn", choices=("mn", "cu", "so4"))
    ap.add_argument("--referencia", default="data/experimentos/E4_caudal_diario.json",
                    help="calibración de nautilus de la que se toma el mejor miembro")
    ap.add_argument("--bloque", type=float, default=6.0, help="horas por bloque de la base")
    ap.add_argument("--regularizador", default="tv", choices=("tv", "suave"))
    ap.add_argument("--lambdas", default="1e-2:1e2:25", help="min:max:n, en escala log")
    ap.add_argument("--sin-prensa", action="store_true", help="sin las mediciones de prensa aguas abajo")
    ap.add_argument("--salida", default=None)
    ap.add_argument("--figura", default=None, help="PNG con s(t) y la curva L (necesita matplotlib)")
    return ap.parse_args()


def main():
    a = argumentos()
    os.environ.setdefault("RIOSIM_ABAJO", "0" if a.sin_prensa else "1")   # lo lee calibrar_nautilus al importarse
    import calibrar as C                                                   # noqa: E402
    from calibrar_nautilus import Problema                                 # noqa: E402
    from riosim.evento import Evento                                       # noqa: E402
    from riosim.inversa import Base, Desajuste, Observaciones, Transporte, curva_l, esquina      # noqa: E402

    t_ini = time.time()
    ev = Evento()
    prob = Problema(ev)
    obs = Observaciones(prob, a.especie)
    p = json.load(open(RAIZ / a.referencia))["mejor"]
    tr = Transporte(ev, p, a.especie, prob.puntos, prob.hasta, nucleos=C.NUCLEOS)

    # la base cubre desde que la descarga tiene caudal hasta la última muestra: después el río no ve nada
    inicio = float(np.flatnonzero(tr.q_hid > 0)[0])
    base = Base(inicio, min(float(tr.horas), math.ceil(obs.ultima_hora)), a.bloque)
    print(f"{a.especie}: {base.n} bloques de {a.bloque:g} h entre las horas {base.inicio_h:g} y {base.fin_h:g}; "
          f"series: {', '.join(n for n, *_ in obs.series)}{' + carga' if obs.carga else ''}{' + prensa' if obs.prensa else ''}")

    y0 = tr.sin_descarga()
    G = tr.respuesta(base.horaria(tr.horas))
    desajuste = Desajuste(obs.lineal(tr.t, y0, G))
    print(f"  respuestas: {time.time() - t_ini:.0f} s")

    superposicion = tr.prueba_superposicion(obs, base, y0, G)
    for k, v in superposicion.items():
        print(f"  superposición {k:22} " + "   ".join(f"{prueba}: mediana {e['mediana']:.1e}, máx {e['maximo']:.1e}" for prueba, e in v.items()))

    p_inf = {k: v for k, v in p.items() if not k.startswith(ESTIMADAS)} | dict(factor=1.0, factor_pls=1.0)
    conocidas = dict(miembro=base.promediar(tr.fuente_modelo()),
                     informada=base.promediar(tr.flujo_horario(ev.serie_descarga(p_inf))))
    escala = float(np.mean(conocidas["miembro"])) or 1.0

    lo, hi, n = a.lambdas.split(":")
    curva = curva_l(desajuste, np.logspace(math.log10(float(lo)), math.log10(float(hi)), int(n)), base.n,
                    a.regularizador, escala, x0=conocidas["miembro"] / escala)
    k = esquina(curva)
    elegida = curva[k]

    def resumen(s):
        f = desajuste(s)[0]
        return dict(s=s.tolist(), masa_kg=base.masa_kg(s), menos_log_l=f, sigmas=desajuste.sigmas(s))

    out = dict(especie=a.especie, referencia=a.referencia, miembro="mejor", regularizador=a.regularizador,
               bloque_h=a.bloque, t0=ev.t0.isoformat(), bordes_h=base.bordes.tolist(), escala_g_s=escala,
               superposicion=superposicion, conocidas={k: resumen(v) for k, v in conocidas.items()},
               curva=[dict(lam=r.lam, menos_log_l=r.desajuste, rugosidad=r.rugosidad, masa_kg=base.masa_kg(r.s),
                           convergio=r.convergio) for r in curva],
               elegida=dict(lam=elegida.lam, indice=k, **resumen(elegida.s)),
               reconstrucciones=[r.s.tolist() for r in curva], segundos=round(time.time() - t_ini))
    salida = Path(a.salida or RAIZ / "data" / "experimentos" / f"inversa_{a.especie}.json")
    salida.write_text(json.dumps(out, ensure_ascii=False, indent=1))

    print(f"  λ elegido {elegida.lam:.3g} (codo de la curva L, {k + 1} de {len(curva)})")
    for nombre, s in [("reconstruida", elegida.s), *conocidas.items()]:
        sig = "  ".join(f"{kk.split('|')[1] if kk.startswith(a.especie) else kk.split('|')[0]} ×{v:.2f}"
                        for kk, v in desajuste.sigmas(s).items())
        print(f"  {nombre:12} masa {base.masa_kg(s) / 1000:8.1f} t   −log L {desajuste(s)[0]:8.2f}   {sig}")
    print(f"listo en {out['segundos']} s -> {salida}")
    if a.figura:
        figura(a.figura, base, curva, k, conocidas, a.especie, ev.t0)


def figura(ruta, base, curva, k, conocidas, especie, t0):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.dates
    import matplotlib.pyplot as plt
    fig, (ax, axl) = plt.subplots(1, 2, figsize=(13, 4.2), gridspec_kw=dict(width_ratios=[3, 1]))
    b = matplotlib.dates.date2num([t0 + dt.timedelta(hours=float(h)) for h in base.bordes])
    for nombre, s, estilo in [("informada (titular)", conocidas["informada"], dict(color="0.55", lw=1)),
                              ("miembro (paramétrica)", conocidas["miembro"], dict(color="C0", lw=1.2)),
                              (f"reconstruida, λ = {curva[k].lam:.2g}", curva[k].s, dict(color="C3", lw=1.8))]:
        ax.stairs(s / 1000, b, label=f"{nombre}: {base.masa_kg(s) / 1000:.0f} t", **estilo)
    ax.set(ylabel=f"{especie} que agrega la descarga (kg/s)", ylim=(0, None))
    ax.xaxis.set_major_formatter(matplotlib.dates.DateFormatter("%d-%m"))
    ax.legend(frameon=False)
    f = [r.desajuste for r in curva]
    rr = [r.rugosidad for r in curva]
    axl.plot(f, rr, "o-", ms=3, color="0.4")
    axl.plot(f[k], rr[k], "o", color="C3")
    axl.set(xlabel="−log L", ylabel="R(s)", yscale="log", title="curva L")
    fig.tight_layout()
    fig.savefig(ruta, dpi=130)


if __name__ == "__main__":
    main()
