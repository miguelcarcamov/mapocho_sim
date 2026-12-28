"""Ajuste del final del evento: cuánto manganeso sigue entrando al estero después del cese informado del 20-12.

La calibración (data/calibracion.json) representa el aporte residual con una exponencial que parte el 07-12 y, con los
parámetros del conjunto, casi no baja en semanas. Las muestras del 21 al 24-12 muestran otra cosa: en Túnel Ortiga el Mn
pasó de 11,2 a 4,5 mg/L en dos días y en San Enrique, de 3,3 a 0,8 en tres. Con la exponencial de diciembre la
simulación del 25-12 queda entre 3 y 5 veces sobre lo medido.

Aquí se ajustan dos parámetros que solo actúan después del cese (evento.json → cierre):

    cierre_m       nivel del aporte residual justo después del cese, frente a la exponencial de diciembre
    cierre_tau_h   horas en que ese aporte cae a un 37 % desde el cese

Nada anterior al 20-12 a las 23:51 cambia. Cada miembro del conjunto conserva sus parámetros y se queda con el mejor de
sus sorteos, en dos rondas, igual que en scripts/ajuste_abajo.py.

Datos, todos anteriores al 25-12, en tres grupos que pesan lo mismo:
    estero        Mn total en Túnel Ortiga, Paso Marchant y antes de Yerba Loca, 21 al 23-12 (SMA)
    junta         Mn total en Junta Molina, 21 al 23-12 (SMA), con el operador de mezcla incompleta de la calibración
    san_enrique   Mn total junto a la captación San Enrique: laboratorio, 21 al 23-12 (SMA), y SISS, 24-12 12:00

Las demás lecturas de la SISS en San Enrique, del 23 al 25-12, se reservan para comprobar la proyección. Esa serie queda
bajo el laboratorio de la SMA en el mismo lugar y el mismo día (`comprobacion` en data/ajuste_cierre.json), así que se
comparan por separado el nivel y la rapidez con que baja.

    uv run python scripts/ajuste_cierre.py             # ajusta y escribe data/ajuste_cierre.json
    uv run python scripts/ajuste_cierre.py --evaluar   # no ajusta: vuelve a comparar los parámetros vigentes con las
                                                       # muestras, por ejemplo después de agregar caudales nuevos
    uv run python scripts/ajuste_cierre.py --aplicar   # además agrega los parámetros a data/calibracion.json
                                                       # (después: ajuste_abajo.py --aplicar y calibrar.py --rehacer-bandas)
"""
import json
import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C                      # noqa: E402
from riosim.evento import BalanceInvalido, Evento, horas   # noqa: E402
from riosim import observaciones as O     # noqa: E402

SEMILLA, POR_MIEMBRO, ACEPTA = 2026, (10, 20), 0.10
RANGOS = {   # rangos previos, en escala logarítmica
    "cierre_m": dict(min=0.1, max=3.0, nombre="Aporte residual al cese del 20-12, frente a la exponencial de diciembre"),
    "cierre_tau_h": dict(min=10.0, max=1000.0, nombre="Decaimiento del aporte después del cese del 20-12 (h)"),
}
GRUPOS = ("estero", "junta", "san_enrique")
SAN_ENRIQUE = "C-ARR"                     # la captación queda en el Mapocho, 0,5 km sobre la junta con el Arrayán
SISS_EN_AJUSTE = ("2026-12-24", "12:00")  # única lectura de la SISS que entró al ajuste; las demás son de prueba


def observaciones(ev):
    tc = horas(ev.t0, *ev.cfg["cierre"]["desde"].split("T"))
    obs = [dict(grupo="junta" if p == "RM-LA" else "estero", punto=p, h=t, medido=v) for p, t, v, cens in ev.observaciones("mn")
           if t > tc and p != "DGA-LA" and not cens]
    for r in json.loads((RAIZ / "panel/analisis/data/observaciones24.json").read_text()):
        v = r.get("Mn") or r.get("MnP")
        if "San Enrique" in r.get("lugar", "") and r.get("hora") and v and r["fecha"] >= "2026-12-21":
            h = horas(ev.t0, r["fecha"], r["hora"])
            if h > ev.cfg["horas"]:                # posterior al fin de la simulación: se muestra, pero no hay con qué compararla
                continue
            prueba = "MnP" in r and (r["fecha"], r["hora"]) != SISS_EN_AJUSTE
            obs.append(dict(grupo="prueba" if prueba else "san_enrique", punto=SAN_ENRIQUE, h=h, medido=float(v), fuente=r["fuente"]))
    return sorted(obs, key=lambda o: (o["grupo"], o["punto"], o["h"]))


def simular(ev, base, extra, obs, puntos, trozo=100):
    """Mn del modelo en cada observación para cada combinación, forma (n_obs, n). La combinación i usa el miembro i % M."""
    M = len(next(iter(base.values()))); n = len(next(iter(extra.values()))) if extra else M
    ids = [q["punto_sma"] for q in puntos]; mn = C.ESPECIES.index("mn")
    mezcla = {q["punto_sma"]: q["mezcla"] for q in puntos if q.get("mezcla")}
    z = np.zeros((len(obs), n))
    for a in range(0, n, trozo):
        idx = np.arange(a, min(n, a + trozo))
        p = {**{k: v[idx % M] for k, v in base.items()}, **{k: v[idx] for k, v in extra.items()}}
        t, y = C.simular(ev, p, len(idx), "C-ARR", puntos)
        for i, o in enumerate(obs):
            f = lambda pu: np.array([np.interp(o["h"], t, y[:, ids.index(pu), m, mn]) for m in range(len(idx))])
            v = f(o["punto"])
            if o["punto"] in mezcla:      # la muestra se toma antes de que el San Francisco termine de mezclarse
                g = mezcla[o["punto"]]; v = v + g["beta"] * (f(g["desde"]) - v)
            z[i, idx] = v
    return z


def puntaje(obs, e, sin_obs=()):
    g = [np.mean(e[f] ** 2, axis=0) for k in GRUPOS if (f := [i for i, o in enumerate(obs) if o["grupo"] == k and i not in sin_obs])]
    return np.sqrt(np.mean(g, axis=0))


def pct(v):
    return [float(u) for u in np.percentile(v, [5, 50, 95])]


def tipico(filas, grupo, columna):
    """Error típico (factor) de la mediana del modelo en un grupo."""
    v = [(f[columna][1] if isinstance(f[columna], list) else f[columna]) / f["medido"] for f in filas if f["grupo"] == grupo]
    return float(10 ** np.sqrt(np.mean(np.log10(v) ** 2)))


def comprobacion(filas):
    """Las lecturas de la SISS frente al modelo y frente al laboratorio de la SMA, en la captación San Enrique."""
    se = sorted((f for f in filas if f["punto"] == SAN_ENRIQUE), key=lambda f: f["h"])
    siss, lab = [f for f in se if f["fuente"].startswith("SISS")], [f for f in se if not f["fuente"].startswith("SISS")]
    h, v = np.array([f["h"] for f in siss]), np.log2([f["medido"] for f in siss])
    mitad = lambda y: float(-1 / np.polyfit(h, y, 1)[0] / 24)         # días en que baja a la mitad
    entre = [f for f in lab if h[0] <= f["h"] <= h[-1]]                # laboratorio con lecturas de la SISS antes y después
    razon = [f["despues"][1] / f["medido"] for f in siss if f["grupo"] == "prueba"]
    return dict(n=len(razon), razon=[float(min(razon)), float(max(razon))],
                mitad_medida_d=mitad(v), mitad_modelo_d=mitad(np.log2([f["despues"][1] for f in siss])),
                laboratorio=[dict(h=f["h"], medido=f["medido"], siss=float(2 ** np.interp(f["h"], h, v)),
                                  razon=float(f["medido"] / 2 ** np.interp(f["h"], h, v)), modelo=f["despues"][1]) for f in entre])


def evaluar():
    """Compara los parámetros vigentes con las muestras sin volver a ajustar. No toca data/calibracion.json."""
    ev = Evento(RAIZ); obs = observaciones(ev)
    sal = json.loads((RAIZ / "data/ajuste_cierre.json").read_text())
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    base = {k: np.asarray(v, float) for k, v in cal["conjunto"].items() if not k.startswith("cierre_") and not k.endswith("_bajo")}
    M = len(next(iter(base.values())))
    base = {**{k: np.full(M, v) for k, v in ev.cfg["fijos"].items()}, **base}
    puntos = [q for q in ev.cfg["puntos_control"] if q["punto_sma"] != "DGA-LA"] + [q for q in O.puntos_prensa(ev)[1] if q["punto_sma"] == SAN_ENRIQUE]
    extra = {k: np.asarray(cal["conjunto"][k], float) for k in RANGOS}
    z = simular(ev, base, extra, obs, puntos)
    ok = np.ones(M, bool)                     # sin el ajuste, algún miembro puede traer más agua que la medida en Los Almendros
    try:
        ev.modelo(base, lote=M, hasta="C-ARR")
    except BalanceInvalido as e:
        ok = ~e.invalidos
    z0 = simular(ev, {k: v[ok] for k, v in base.items()}, {}, obs, puntos)
    fuera = {(f["punto"], round(f["h"], 3)): f["dejada_fuera"] for f in sal["observaciones"]}
    filas = [dict(o, antes=pct(z0[i]), despues=pct(z[i]), dejada_fuera=fuera.get((o["punto"], round(o["h"], 3)))) for i, o in enumerate(obs)]
    for k in GRUPOS:
        sal["grupos"][k].update(n=sum(f["grupo"] == k for f in filas), antes=tipico(filas, k, "antes"), despues=tipico(filas, k, "despues"))
    sal.update(observaciones=filas, miembros_sin_ajuste=int(ok.sum()), comprobacion=comprobacion(filas), caudales_hasta=ev.dga_linea[-1]["fecha_hora"])
    (RAIZ / "data/ajuste_cierre.json").write_text(json.dumps(sal, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    for f in filas:
        print(f"  {f['grupo']:12}{f['punto']:7} h {f['h']:6.1f}  medido {f['medido']:6.3f}  sin {f['antes'][1]:6.2f}  con {f['despues'][1]:6.3f} ({f['despues'][0]:.3f}–{f['despues'][2]:.3f})")
    print(json.dumps(sal["comprobacion"], ensure_ascii=False, indent=1))


def main():
    t0 = time.time()
    ev = Evento(RAIZ); obs = observaciones(ev)
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    base = {k: np.asarray(v, float) for k, v in cal["conjunto"].items() if not k.startswith("cierre_") and not k.endswith("_bajo")}
    M = len(next(iter(base.values())))
    base = {**{k: np.full(M, v) for k, v in ev.cfg["fijos"].items()}, **base}
    puntos = [q for q in ev.cfg["puntos_control"] if q["punto_sma"] != "DGA-LA"] + [q for q in O.puntos_prensa(ev)[1] if q["punto_sma"] == SAN_ENRIQUE]
    err = lambda z: np.log10(np.maximum(z, 1e-9) / np.array([o["medido"] for o in obs])[:, None])
    print(f"{sum(o['grupo'] != 'prueba' for o in obs)} observaciones de ajuste y {sum(o['grupo'] == 'prueba' for o in obs)} de prueba; {M} miembros", flush=True)
    z0 = simular(ev, base, {}, obs, puntos)
    print(f"sin ajuste: puntaje {np.median(puntaje(obs, err(z0))):.3f}; {time.time() - t0:.0f} s", flush=True)
    rng = np.random.default_rng(SEMILLA)
    sorteo = lambda n, caja: {k: np.exp(rng.uniform(np.log(a), np.log(b), n)) for k, (a, b) in caja.items()}
    x1 = sorteo(M * POR_MIEMBRO[0], {k: (r["min"], r["max"]) for k, r in RANGOS.items()})
    z1 = simular(ev, base, x1, obs, puntos); s1 = puntaje(obs, err(z1))
    mej = lambda s: np.argsort(s, kind="stable")[: max(8, int(round(ACEPTA * len(s))))]
    caja = {k: (float(x1[k][mej(s1)].min()), float(x1[k][mej(s1)].max())) for k in RANGOS}
    print("ronda 1: mejor %.3f; caja %s; %.0f s" % (s1.min(), {k: tuple(round(v, 3) for v in c) for k, c in caja.items()}, time.time() - t0), flush=True)
    x2 = sorteo(M * POR_MIEMBRO[1], caja)
    z = np.concatenate([z1, simular(ev, base, x2, obs, puntos)], axis=1); x = {k: np.concatenate([x1[k], x2[k]]) for k in RANGOS}
    s = puntaje(obs, err(z)); el = s.reshape(-1, M).argmin(axis=0) * M + np.arange(M)
    acept = {k: x[k][el] for k in RANGOS}
    params = {}
    for k, r in RANGOS.items():
        q = [float(v) for v in np.percentile(acept[k], [5, 50, 95])]
        params[k] = dict(nombre=r["nombre"], min=r["min"], max=r["max"], p05=q[0], p50=q[1], p95=q[2], mejor=float(acept[k][0]),
                         ancho_relativo=float(np.log(q[2] / q[0]) / (0.9 * np.log(r["max"] / r["min"]))))
        print(f"  {k}: {q[0]:.3g} – {q[1]:.3g} – {q[2]:.3g} (ancho {params[k]['ancho_relativo']:.0%} del rango sin datos)")
    # cada muestra se deja fuera y se eligen los parámetros con las demás (ronda 1, que no mira ningún dato)
    fuera = [None if o["grupo"] == "prueba" else float(np.median(z1[i, mej(puntaje(obs, err(z1), sin_obs=(i,)))])) for i, o in enumerate(obs)]
    filas = [dict(o, antes=pct(z0[i]), despues=pct(z[i, el]), dejada_fuera=fuera[i]) for i, o in enumerate(obs)]
    grupos = {k: dict(n=sum(f["grupo"] == k for f in filas), antes=tipico(filas, k, "antes"), despues=tipico(filas, k, "despues"), sin_cada_muestra=tipico(filas, k, "dejada_fuera")) for k in GRUPOS}
    for f in filas:
        print(f"  {f['grupo']:12}{f['punto']:7} h {f['h']:6.1f}  medido {f['medido']:6.3f}  sin {f['antes'][1]:6.2f}  con {f['despues'][1]:6.3f} ({f['despues'][0]:.3f}–{f['despues'][2]:.3f})")
    print({k: {c: round(v, 2) for c, v in g.items()} for k, g in grupos.items()})
    salida = dict(metodo="GLUE por rechazo en dos rondas sobre el conjunto ya calibrado; nada anterior al cese del 20-12 cambia", semilla=SEMILLA,
                  por_miembro=list(POR_MIEMBRO), simulaciones=int(M + z.shape[1]), miembros=M, desde=ev.cfg["cierre"]["desde"], grupos=grupos,
                  puntaje=dict(sin_ajuste=float(np.median(puntaje(obs, err(z0)))), con_ajuste=float(np.median(s[el]))), parametros=params,
                  observaciones=filas, comprobacion=comprobacion(filas), caudales_hasta=ev.dga_linea[-1]["fecha_hora"], conjunto={k: [float(f"{v:.6g}") for v in acept[k]] for k in RANGOS})
    (RAIZ / "data/ajuste_cierre.json").write_text(json.dumps(salida, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Guardado en data/ajuste_cierre.json ({time.time() - t0:.0f} s)")
    if "--aplicar" in sys.argv:
        for k in RANGOS:
            cal["conjunto"][k] = salida["conjunto"][k]
            cal["parametros"][k] = {c: params[k][c] for c in ("nombre", "min", "max", "p05", "p50", "p95", "mejor")}
            cal["mejor"][k] = salida["conjunto"][k][0]
        cal["ajuste_cierre"] = {k: salida[k] for k in ("metodo", "semilla", "por_miembro", "desde", "puntaje")}
        (RAIZ / "data/calibracion.json").write_text(json.dumps(cal, ensure_ascii=False, separators=(",", ":")) + "\n")
        print("Parámetros agregados a data/calibracion.json. Falta: ajuste_abajo.py --aplicar y calibrar.py --rehacer-bandas")


if __name__ == "__main__":
    evaluar() if "--evaluar" in sys.argv else main()
