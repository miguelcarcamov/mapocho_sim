"""Compara dos calibraciones de P2 con la misma vara (#170): E7 contra E9.

    python scripts/comparar_calibraciones.py                                  # E7 y E9, el mejor miembro
    python scripts/comparar_calibraciones.py --miembros 20                     # mediana de 20 miembros
    python scripts/comparar_calibraciones.py --caso E7=data/experimentos/E7_ventana_28dic.json:0 \\
        --caso E9=data/experimentos/E9_fisica.json:1

Cada caso es NOMBRE=JSON:POST_CESE[:CLAVE=VALOR,...]. Lo opcional fija valores de `fijos` de evento.json solo
para ese caso, para comparar cada calibración con el modelo con que se publicó (p. ej. E7 sin el escape de CO₂
aguas abajo de E9: E7=...json:0:k_co2_abajo=0). El json es la salida de P2 (calibrar_nautilus.py), no la calibración
publicada: esa trae además los ajustes de P4–P5, y la comparación es de P2 contra P2. POST_CESE (0/1) fija el
residual después del cese como lo usó esa calibración (#166): E7 sin la mezcla neutralizada/PLS, E9 con ella.

El log Z de nautilus no sirve para comparar: la tolerancia de hora (#167) cambia la verosimilitud. Lo que se mide,
con tolerancia 0 y 2 h:

1. En la ventana de calibración (las mismas series para los dos): factor de error típico por serie,
   10^rms(log10 modelo/medido), y log L con la misma fórmula que nautilus. Es dentro de la muestra, y E7 tiene
   13 parámetros más (los multiplicadores diarios del residual), así que la cifra lo favorece.
2. Fuera de la calibración:
   - aguas abajo, las muestras de laboratorio de la DGA (COL, CAB, MAR) y Las Mercedes: Mn, Cu, SO₄ como factor
     y pH como diferencia (las mismas de barrido_almacenamiento.py);
   - aguas arriba, el pH de terreno de la SMA del 21 al 28-12 en SF-VTO, SF-PMS, SF-AYL y RM-LA, que es la
     prueba de #166. El modelo lleva el pH de terreno en su fondo, así que se compara con el de terreno.

La química aguas abajo (#162) queda apagada, como en las dos calibraciones: entra en P2b.

Con --bootstrap N (dos casos) se prueba si la diferencia fuera de la calibración es mayor que el azar de qué
días se midieron: bootstrap pareado por bloques de día (las muestras de un mismo día comparten el error del
modelo, así que se remuestrean días enteros, los mismos para los dos casos). Por serie y en dos grupos
juntos (metales aguas abajo, pH aguas arriba) da la diferencia del segundo caso menos el primero, en log10 del
factor (metales) o en rms de pH, con su intervalo del 95 % y la fracción de remuestreos en que el segundo es peor.
Salida: data/experimentos/comparacion_<nombres>.json (o --salida).
"""
from __future__ import annotations

import argparse
import json
import math
import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))

import calibrar as C                                        # noqa: E402
from barrido_almacenamiento import observaciones as obs_abajo   # noqa: E402
from calibrar_nautilus import Problema                      # noqa: E402
from riosim import objetivo as F                            # noqa: E402
from riosim.evento import Evento, horas                     # noqa: E402
from riosim.red import ESPECIES, Red                        # noqa: E402

TOLERANCIAS = (0.0, 2.0)
PH_ARRIBA = ("SF-VTO", "SF-PMS", "SF-AYL", "RM-LA")
PH_DESDE, PH_HASTA = "2026-12-21", "2026-12-28"
# opciones del objetivo que deben coincidir para que las series sean las mismas (calibrar_nautilus → objetivo)
MISMAS = ("abajo", "k_abajo", "pendiente", "dga_lab", "sin_prensa", "corte", "canales", "cierre", "excluidos")


def caso(texto):
    nombre, resto = texto.split("=", 1)
    partes = resto.split(":")
    fijos = {}
    if len(partes) > 2 and "=" in partes[-1]:
        fijos = {k: float(v) for k, v in (x.split("=") for x in partes.pop().split(","))}
    post = partes.pop()
    return nombre, Path(":".join(partes)), bool(int(post)), fijos


def miembros(cal, ev, n):
    """Los n primeros miembros del conjunto (el primero es el mejor), con los fijos de evento.json."""
    conj = cal["conjunto"]
    m = min(n, len(next(iter(conj.values()))))
    p = {k: np.asarray(v[:m], float) for k, v in conj.items() if isinstance(v, list)}
    p.update({k: np.full(m, float(v)) for k, v in cal["mejor"].items()
              if isinstance(v, (int, float)) and k not in p})
    for k, v in ev.cfg["fijos"].items():
        p.setdefault(k, np.full(m, float(v)))
    return p, m


def factor(e):
    """Factor de error típico de residuos log10 (filas, miembros): la mediana entre miembros."""
    return float(10 ** np.median(np.sqrt(np.nanmean(np.asarray(e) ** 2, axis=0))))


def en_ventana(ev, prob, p, m):
    t, y = C.simular(ev, p, m, prob.hasta, prob.puntos, horas=prob.horas_sim)
    out = {}
    for tol in TOLERANCIAS:
        res = F.residuos(ev, prob.obs, t, y, tol_h=tol)
        series = {s.nombre: dict(n=int(r.shape[0]), factor=factor(r)) for s, r in res
                  if s.tipo != "pendiente" and s.entra}
        out[f"tol_{tol:g}"] = dict(log_l=float(np.median(F.log_l_sigma(res))), series=series)
    return out


def fuera(ev, p, m, crudo=None):
    obs = obs_abajo()
    puntos = ev.cfg["puntos_control"] + ev.cfg["puntos_sin_datos"]
    nombres = [q.get("punto_sma") or q.get("id") for q in puntos]
    obs = [o for o in obs if o["punto"] in nombres]
    for pu in PH_ARRIBA:
        obs += [dict(fuente="SMA", punto=pu, especie="ph", fecha=x["fecha"], hora=x["hora"], medido=x["valor"])
                for x in ev.serie(pu, "ph", "terreno", PH_DESDE, PH_HASTA) if x["hora"]]
    ev.cfg["horas"] = max(int(ev.cfg["horas"]), int(max(horas(ev.t0, o["fecha"], o["hora"]) for o in obs)) + 3)
    mod = ev.modelo(p, lote=m)
    mod["observar"], _ = ev.celdas_observadas(mod, puntos)
    mod["paso"] = "miembro"
    t, y, _ = Red(mod).simular()
    out = {}
    for tol in TOLERANCIAS:
        e = []
        for o in obs:
            th, j = horas(ev.t0, o["fecha"], o["hora"]), nombres.index(o["punto"])
            ks = np.flatnonzero(np.abs(t - th) <= tol + 1e-9) if tol > 0 else np.array([int(np.argmin(np.abs(t - th)))])
            if o["especie"] == "ph":
                d = ev.ph(y[ks, j, :, :]) - o["medido"]                       # (k, miembros)
            else:
                d = np.log10(np.maximum(y[ks, j, :, ESPECIES.index(o["especie"])], 1e-12) / o["medido"])
            e.append(d[np.argmin(np.abs(d), axis=0), np.arange(m)])
        e = np.array(e)
        if crudo is not None:
            crudo[f"tol_{tol:g}"] = dict(e=e, fecha=[o["fecha"] for o in obs],
                                         grupo=[f"{o['especie']}|{'arriba' if o['punto'] in PH_ARRIBA else 'abajo'}"
                                                + (f"|{o['punto']}" if o["punto"] in PH_ARRIBA else "") for o in obs])
        grupos = {}
        for o, fila in zip(obs, e):
            zona = "arriba" if o["punto"] in PH_ARRIBA else "abajo"
            grupos.setdefault(f"{o['especie']}|{zona}", []).append(fila)
            if o["especie"] == "ph" and zona == "arriba":
                grupos.setdefault(f"ph|{o['punto']}", []).append(fila)
        out[f"tol_{tol:g}"] = {
            g: dict(n=len(v), **({"rms_ph": float(np.median(np.sqrt(np.mean(np.array(v) ** 2, axis=0)))),
                                  "sesgo_ph": float(np.median(np.mean(np.array(v), axis=0)))}
                                 if g.startswith("ph|") else {"factor": factor(v)}))
            for g, v in sorted(grupos.items())}
    return out


def _rms(e):
    """rms de los residuos (filas, miembros) de cada miembro, y la mediana entre miembros."""
    return float(np.median(np.sqrt(np.mean(e ** 2, axis=0))))


def bootstrap(a, b, n, semilla=1):
    """Bootstrap pareado por días de la diferencia b − a fuera de la calibración (ver el docstring)."""
    if a["grupo"] != b["grupo"] or a["fecha"] != b["fecha"]:
        raise SystemExit("los dos casos no tienen las mismas observaciones fuera de la calibración")
    g = np.array(a["grupo"]); f = np.array(a["fecha"])
    sel = {k: np.flatnonzero(g == k) for k in sorted(set(g))}
    sel["metales|abajo"] = np.flatnonzero(np.isin([x.split("|")[0] for x in g], ["mn", "cu", "so4"])
                                          & np.array([x.endswith("|abajo") for x in g]))
    sel["ph|arriba (todo)"] = np.flatnonzero([x.startswith("ph|arriba") for x in g])
    rng = np.random.default_rng(semilla)
    out = {}
    for k, idx in sel.items():
        if not len(idx):
            continue
        dias = sorted(set(f[idx]))
        por_dia = [idx[f[idx] == d] for d in dias]
        obs = _rms(b["e"][idx]) - _rms(a["e"][idx])
        dd = []
        for _ in range(n):
            j = np.concatenate([por_dia[i] for i in rng.integers(0, len(dias), len(dias))])
            dd.append(_rms(b["e"][j]) - _rms(a["e"][j]))
        dd = np.array(dd)
        out[k] = dict(n=int(len(idx)), dias=len(dias), diferencia=float(obs),
                      ic95=[float(x) for x in np.percentile(dd, [2.5, 97.5])], p_peor=float(np.mean(dd > 0)))
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--caso", action="append", type=caso,
                    help="NOMBRE=JSON:POST_CESE (0/1); por omisión E7 y E9 de data/experimentos")
    ap.add_argument("--miembros", type=int, default=1, help="miembros del conjunto (el primero es el mejor)")
    ap.add_argument("--salida", default=None)
    ap.add_argument("--bootstrap", type=int, default=0, help="remuestreos por días fuera de la calibración (dos casos)")
    a = ap.parse_args()
    casos = a.caso or [("E7", RAIZ / "data/experimentos/E7_ventana_28dic.json", False, {}),
                       ("E9", RAIZ / "data/experimentos/E9_fisica.json", True, {})]
    t_ini = time.time()
    cals = {n: json.loads(r.read_text()) for n, r, _, _ in casos}
    ref = casos[0][0]
    for n, cal in cals.items():
        dif = [k for k in MISMAS if cal["objetivo"].get(k) != cals[ref]["objetivo"].get(k)]
        if dif:
            raise SystemExit(f"{n} y {ref} no usan las mismas series ({', '.join(dif)}): la comparación no vale")
    if a.bootstrap and len(casos) != 2:
        raise SystemExit("--bootstrap compara exactamente dos casos")
    out = dict(miembros=a.miembros, tolerancias=list(TOLERANCIAS), casos={})
    crudos = {}
    for nombre, ruta, post, fijos in casos:
        ev = Evento(RAIZ)
        ev.cfg["residual_post_cese"]["activa"] = post
        ev.cfg["fijos"].update(fijos)
        p, m = miembros(cals[nombre], ev, a.miembros)
        prob = Problema(ev)
        print(f"\n{nombre}: {ruta.name}, residual post-cese {'sí' if post else 'no'}, {m} miembro(s)"
              + (f", fijos {fijos}" if fijos else ""), flush=True)
        out["casos"][nombre] = dict(json=str(ruta), post_cese=post, fijos=fijos, ventana=en_ventana(ev, prob, p, m),
                                    fuera=fuera(ev, p, m, crudo=crudos.setdefault(nombre, {})))
    nombres = list(out["casos"])

    def tabla(titulo, clave, campo):
        print(f"\n{titulo}")
        for tol in TOLERANCIAS:
            k = f"tol_{tol:g}"
            filas = sorted({g for c in out["casos"].values() for g in clave(c)[k]})
            print(f"  tolerancia {tol:g} h" + "".join(f"{n:>10}" for n in nombres))
            for g in filas:
                v = [clave(out["casos"][n])[k].get(g, {}) for n in nombres]
                print(f"    {g:30}" + "".join(f"{x.get(campo(g), float('nan')):10.2f}" for x in v)
                      + f"   n={v[0].get('n', 0)}")

    tabla("En la ventana de calibración (dentro de la muestra), factor por serie:",
          lambda c: {k: v["series"] for k, v in c["ventana"].items()}, lambda g: "factor")
    print("  log L (misma fórmula que nautilus): " + "; ".join(
        f"tol {tol:g}: " + ", ".join(f"{n} {out['casos'][n]['ventana'][f'tol_{tol:g}']['log_l']:.1f}" for n in nombres)
        for tol in TOLERANCIAS))
    tabla("Fuera de la calibración (factor; pH: rms y sesgo modelo − medido):",
          lambda c: c["fuera"], lambda g: "rms_ph" if g.startswith("ph|") else "factor")
    if a.bootstrap:
        na, nb = nombres
        out["bootstrap"] = dict(remuestreos=a.bootstrap, unidad="log10 del factor (metales), rms de pH (pH)",
                                **{f"tol_{tol:g}": bootstrap(crudos[na][f"tol_{tol:g}"], crudos[nb][f"tol_{tol:g}"],
                                                              a.bootstrap) for tol in TOLERANCIAS})
        print(f"\nBootstrap pareado por días, {nb} − {na} fuera de la calibración ({a.bootstrap} remuestreos; "
              "metales: log10 del factor; pH: rms):")
        for tol in TOLERANCIAS:
            print(f"  tolerancia {tol:g} h")
            for g, r in out["bootstrap"][f"tol_{tol:g}"].items():
                print(f"    {g:24} {r['diferencia']:+.3f}  IC95 [{r['ic95'][0]:+.3f}, {r['ic95'][1]:+.3f}]  "
                      f"{nb} peor en {100 * r['p_peor']:.0f} %   n={r['n']}, {r['dias']} días")
    out["segundos"] = round(time.time() - t_ini)
    salida = Path(a.salida or RAIZ / "data/experimentos" / f"comparacion_{'_'.join(nombres)}.json")
    salida.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"\nlisto en {out['segundos']} s -> {salida}")


if __name__ == "__main__":
    main()
