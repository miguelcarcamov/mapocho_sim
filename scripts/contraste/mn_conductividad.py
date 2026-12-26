"""¿Cuánto vale el Mn que se estima desde la conductividad en Los Almendros? (#14)

La serie DGA-LA de la calibración es Mn estimado cada 30 min desde la conductividad DGA, con la relación
log10 Mn = a + b·log10 CE ajustada en RM-LA (riosim/evento.py: estimar_mn_desde_ce, mn_desde_ce_dga). Aquí se
valida esa relación, sin simular el río:

1. Ajuste en RM-LA con los pares de la misma muestra (Mn y SO4 de laboratorio, CE de terreno): R², pendiente con
   bootstrap, error dentro de muestra y dejando uno fuera, y la recta lineal Mn = a + b·CE sobre los mismos pares.
2. Validación temporal: se ajusta con un período y se predice el otro.
3. Mediciones que no entran al ajuste: laboratorio DGA en Los Almendros y SMA aguas arriba de la planta San
   Enrique, contra la estimación desde la CE DGA más cercana (±40 min).
4. Los días del hueco de la fuente (5 al 9-12, #86), de los que depende E5: cuántas lecturas hay sobre el umbral
   de aplicación y qué muestras independientes caen en esa ventana.

    uv run python scripts/contraste/mn_conductividad.py [--guardar]   # -> data/experimentos/mn_conductividad.json
"""
import argparse
import csv
import datetime as dt
import json
import math
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
from riosim.evento import Evento, estimar_mn_desde_ce   # noqa: E402

DESDE = "2026-11-25"
N_BOOT = 2000
SAN_ENRIQUE = "Aguas arriba planta San Enrique"
VENTANA_HUECO = ("2026-12-05T00:00", "2026-12-10T00:00")
CORTES = [("antes del 10-12 → desde el 10-12", lambda f: f < "2026-12-10"),
          ("antes del 18-12 → período con PLS", lambda f: f < "2026-12-18")]


def pares(ev, par):
    mn = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie("RM-LA", par, desde=DESDE) if not m["censurado"]}
    ce = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie("RM-LA", "ce", "terreno", desde=DESDE)}
    return sorted((k[0], ce[k], mn[k]) for k in mn if k in ce and ce[k] > 0)


def ajuste(x, y):
    b, a = np.polyfit(x, y, 1)
    return a, b


def factor(e):
    """Error típico multiplicativo y sesgo de residuos en log10."""
    e = np.asarray(e)
    return float(10 ** np.sqrt(np.mean(e ** 2))), float(10 ** np.mean(e)), float(10 ** np.max(np.abs(e)))


def validar(ev, par, rng):
    P = pares(ev, par)
    f = [p[0] for p in P]
    x, y = np.log10([p[1] for p in P]), np.log10([p[2] for p in P])
    a, b = ajuste(x, y)
    res = y - (a + b * x)
    r2 = float(1 - np.sum(res ** 2) / np.sum((y - y.mean()) ** 2))
    loo, lin = [], []
    for i in range(len(x)):
        m = np.arange(len(x)) != i
        ai, bi = ajuste(x[m], y[m])
        loo.append(y[i] - (ai + bi * x[i]))
        bl, al = np.polyfit(10 ** x[m], 10 ** y[m], 1)
        pred = al + bl * 10 ** x[i]
        lin.append(y[i] - math.log10(max(pred, 1e-3)))
    boot = [ajuste(x[k], y[k])[1] for k in (rng.integers(0, len(x), len(x)) for _ in range(N_BOOT))]
    temporal = []
    for etq, cond in CORTES:
        m = np.array([cond(fi) for fi in f])
        if m.sum() >= 5 and (~m).sum() >= 3:
            ai, bi = ajuste(x[m], y[m])
            e = y[~m] - (ai + bi * x[~m])
            err, ses, _ = factor(e)
            temporal.append(dict(prueba=etq, n_ajuste=int(m.sum()), n_prueba=int((~m).sum()), error=err, sesgo=ses))
    return dict(n=len(x), r2=r2, a=float(a), b=float(b), b_ic95=[float(v) for v in np.percentile(boot, [2.5, 97.5])],
                dentro=factor(res)[0], loo=dict(zip(("error", "sesgo", "peor"), factor(loo))),
                lineal_loo=dict(zip(("error", "sesgo", "peor"), factor(lin))), temporal=temporal)


def numero(x):
    try:
        return None if x.strip().startswith("<") else float(x.replace(",", "."))
    except ValueError:
        return None


def externas(ev):
    """Muestras independientes contra la estimación desde la CE DGA más cercana (±40 min)."""
    est = {p: {e["fecha_hora"]: e for e in ev.mn_desde_ce_dga(p)} for p in ("mn", "so4")}
    claves = sorted(set(est["mn"]) | set(est["so4"]))
    t_est = np.array([dt.datetime.fromisoformat(k).timestamp() for k in claves])

    def cerca(fecha, hora, par):
        if not len(t_est):
            return None
        t = dt.datetime.fromisoformat(f"{fecha}T{hora}").timestamp()
        i = int(np.argmin(np.abs(t_est - t)))
        return est[par].get(claves[i]) if abs(t_est[i] - t) <= 40 * 60 else None

    out = []
    with open(RAIZ / "data/dga_laboratorio/muestras.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if r["ambito"] == "rio" and "los almendros" in r["lugar"].lower() and r["fecha"] >= "2026-11-24":
                for par in ("mn", "so4"):
                    v = numero(r[par])
                    if v is not None:
                        out.append(dict(fuente="DGA laboratorio, Los Almendros", fecha=r["fecha"], hora=r["hora"], par=par, medido=v))
    with open(RAIZ / "data/sma/mediciones.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if r["punto"] == SAN_ENRIQUE and r["parametro"] in ("mn", "so4") and r["indicador"] == "=" and r["hora"] \
                    and r["grupo"] == "laboratorio":
                out.append(dict(fuente="SMA aguas arriba de San Enrique (km 38)", fecha=r["fecha"], hora=r["hora"],
                                par=r["parametro"], medido=float(r["valor"])))
    for o in out:
        e = cerca(o["fecha"], o["hora"], o["par"])
        o.update(estimado=e and e[o["par"]], min=e and e["min"], max=e and e["max"],
                 dentro=bool(e and e["min"] <= o["medido"] <= e["max"]))
    return out


def hueco(ev, ext):
    a, b = VENTANA_HUECO
    lect = [r for r in ev.dga_linea if a <= r["fecha_hora"] < b and r["ce_uScm"] is not None]
    usadas = [e for e in ev.mn_desde_ce_dga("mn") if a <= e["fecha_hora"] < b]
    dias = {}
    for e in usadas:
        dias.setdefault(e["fecha_hora"][:10], []).append(e["mn"])
    return dict(lecturas_ce=len(lect), estimadas=len(usadas),
                por_dia={k: dict(n=len(v), mediana=float(np.median(v))) for k, v in sorted(dias.items())},
                independientes=[o for o in ext if a[:10] <= o["fecha"] < b[:10]])


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--guardar", action="store_true")
    arg = ap.parse_args()
    ev = Evento()
    rng = np.random.default_rng(14)
    rel = {p: validar(ev, p, rng) for p in ("mn", "so4")}
    ext = externas(ev)
    hu = hueco(ev, ext)
    usada = estimar_mn_desde_ce(ev, ["RM-LA"])["RM-LA"]

    for p, r in rel.items():
        print(f"{p}: {r['n']} pares, R² {r['r2']:.2f}, pendiente {r['b']:.2f} (IC 95 % {r['b_ic95'][0]:.2f}–{r['b_ic95'][1]:.2f})")
        print(f"   error dentro de muestra ×{r['dentro']:.2f}; dejando uno fuera ×{r['loo']['error']:.2f} (sesgo ×{r['loo']['sesgo']:.2f}, peor ×{r['loo']['peor']:.1f})")
        print(f"   recta lineal, dejando uno fuera ×{r['lineal_loo']['error']:.2f} (sesgo ×{r['lineal_loo']['sesgo']:.2f}, peor ×{r['lineal_loo']['peor']:.0f})")
        for t in r["temporal"]:
            print(f"   {t['prueba']}: {t['n_ajuste']} → {t['n_prueba']}, error ×{t['error']:.2f}, sesgo ×{t['sesgo']:.2f}")
    print(f"\nRelación que usa la calibración (Mn): a {usada['a']:.3f}, b {usada['b']:.3f}, intervalo ×/÷ {10 ** (2 * usada['s_log10']):.2f}")
    print("\nMediciones fuera del ajuste, contra la CE DGA más cercana:")
    for o in ext:
        if o["estimado"] is None:
            print(f"  {o['fecha']} {o['hora']} {o['par']:4s} {o['fuente'][:38]:38s} medido {o['medido']:8.2f}  sin estimación (CE cerca del fondo o sin lectura)")
        else:
            print(f"  {o['fecha']} {o['hora']} {o['par']:4s} {o['fuente'][:38]:38s} medido {o['medido']:8.2f}  estimado {o['estimado']:8.2f} "
                  f"[{o['min']:.1f}–{o['max']:.1f}]  ×{o['medido'] / o['estimado']:.2f}{'' if o['dentro'] else '  fuera'}")
    print(f"\nHueco de la fuente (5 al 9-12): {hu['estimadas']} de {hu['lecturas_ce']} lecturas de CE con Mn estimado; por día: "
          + ", ".join(f"{k[5:]} {v['n']} (mediana {v['mediana']:.1f})" for k, v in hu["por_dia"].items()))
    print(f"   muestras independientes en la ventana: {len(hu['independientes'])}")
    if arg.guardar:
        dst = RAIZ / "data/experimentos/mn_conductividad.json"
        dst.write_text(json.dumps(dict(relacion=rel, externas=ext, hueco=hu), ensure_ascii=False, indent=1))
        print("->", dst)


if __name__ == "__main__":
    main()
