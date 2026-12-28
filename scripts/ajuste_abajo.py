"""Segunda etapa de ajuste: el Mapocho aguas abajo de Los Almendros.

La calibración (data/calibracion.json) usa las muestras de la SMA hasta Los Almendros (km 35) y las cinco mediciones
de manganeso de prensa de más abajo, y aplica un solo juego de parámetros hasta el mar. Las muestras de la bocatoma
del canal Las Mercedes (km 91) muestran que ahí el pulso del modelo llega tarde y trae demasiado cobre.
Aquí se ajustan dos parámetros que valen solo en el Mapocho entre Los Almendros y la junta con el Maipo:

    fU_bajo     multiplicador de la velocidad desde el 19-12, cuando se cerraron las bocatomas de riego (`cierre_bocatomas`
                en data/evento.json) y el agua que tomaban los canales siguió por el río. Antes vale la de la calibración
    k_cu_bajo   pérdida de Cu con el agua ya neutra (1/h). Actúa sobre todo el cobre, el natural y el de la descarga

Lo que no cambia, y por qué:
- Los parámetros de río arriba y la pérdida de Mn son los de la calibración. Se probó una pérdida de Mn propia de este
  tramo (data/ajuste_abajo_pruebas.json): el error del Mn no bajó y el parámetro quedó repartido como si se sorteara
  sin datos, así que no se usa.
- El caudal de los aportes urbanos (Colina y Zanjón de la Aguada). Con los valores de la calibración, el caudal del
  modelo coincide con el que mide la DGA en el puente Rinconada de Maipú (scripts/contraste/mn_abajo.py). Se probó un
  multiplicador (data/ajuste_abajo_pruebas.json, prueba G) y lo dejaba un 21 % sobre ese aforo.
- La velocidad anterior al 19-12. Con el multiplicador en todo el evento (data/ajuste_abajo_pruebas.json) el agua del
  07-12 pasaba por los canales unas seis horas antes de lo que midió la DGA.
- El Maipo no cambia: ninguna muestra con hora respalda otra velocidad ni otra pérdida. Extender hasta el mar la
  pérdida de Cu del Mapocho contradice las muestras del Maipo bajo del 20-12 (PUCV y UPLA).

Cada uno de los M miembros del conjunto conserva sus parámetros. Se le sortean los de aguas abajo en dos rondas (los
rangos completos y luego la caja del mejor 10 %), como en el GLUE por rechazo de calibrar.py, y se queda con su mejor
sorteo de las dos.

Datos del ajuste, en cuatro grupos que pesan lo mismo:
    mn_merc    Mn con hora en la bocatoma Las Mercedes, 19 al 23-12 (ANAM por encargo de la SEREMI de Agricultura RM,
               Minutas Técnicas N°12 a 14 de ACHIPIA, data/achipia/canales_21_23dic.csv)
    so4_merc   sulfato de las mismas muestras: no se pierde en el río, así que fija la llegada del pulso y la dilución
    cu_merc    Cu de las mismas muestras y el Cu del 02-12 (SEREMI de Salud RM, sin hora). Queda fuera el Cu que ya había
               decantado en la bocatoma cerrada (riosim.observaciones.cobre_decantado): su cociente con el Mn es menos de
               la mitad del que se midió 28 km río abajo, en el canal Lo Aguirre, ese mismo día y a la misma hora
    mn_prensa  las cinco mediciones de Mn aguas abajo de data/evento.json. Ya entraron en la calibración: están aquí
               para que el ajuste no las empeore, y no cuentan como prueba independiente
Una muestra con hora se compara con la mediana del modelo en ±1 h; una sin hora, con la mediana entre las 08:00 y las
18:00, la misma regla de la calibración (riosim/observaciones.py).

Comprobaciones, con la primera ronda, que sortea en los rangos completos sin mirar ningún dato:
- cada muestra de Las Mercedes se deja fuera, se eligen los parámetros con las demás y se mide el error en ella;
- cada grupo completo se deja fuera de la misma forma.
No entran en nada, y sirven de prueba independiente: las muestras del Maipo bajo del 20-12 (scripts/contraste/terceros_abajo.py)
y las de los canales de riego y Las Hualtatas que midió la DGA (scripts/contraste/canales_dga.py).

    uv run python scripts/ajuste_abajo.py            # ajusta y escribe data/ajuste_abajo.json
    uv run python scripts/ajuste_abajo.py --aplicar  # además agrega los parámetros a data/calibracion.json
                                                     # (después: scripts/calibrar.py --rehacer-bandas)
"""
import csv
import json
import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import calibrar as C                      # noqa: E402
from riosim.evento import Evento, horas   # noqa: E402
from riosim import observaciones as O     # noqa: E402

SEMILLA, POR_MIEMBRO = 2026, (4, 4)       # sorteos por miembro en cada ronda
ACEPTA = 0.10                             # fracción de la ronda 1 que fija la caja y las comprobaciones
LUGAR, LUGAR_ABAJO = "Canal Las Mercedes, bocatoma (BC7)", "Canal Lo Aguirre (LAG)"
RANGOS = {   # rangos previos, en escala logarítmica
    "fU_bajo": dict(min=0.7, max=3.0, nombre="Velocidad del Mapocho bajo Los Almendros desde el 19-12 (multiplicador)"),
    "k_cu_bajo": dict(min=0.002, max=0.5, nombre="Pérdida de Cu en el Mapocho bajo Los Almendros (1/h)"),
}
GRUPOS = ("mn_merc", "so4_merc", "cu_merc", "mn_prensa")


def decantadas(filas):
    """(fecha, hora) de las muestras de Las Mercedes con el cobre ya decantado, frente a las del canal Lo Aguirre."""
    m = {}
    for r in filas:
        if r["lugar"] in (LUGAR, LUGAR_ABAJO) and r["parametro"] in ("mn", "cu") and r["fraccion"] != "disuelto" and r["hora"] and r["valor"]:
            k = (r["lugar"], r["fecha"], r["hora"])
            m.setdefault(k, dict(km=0 if r["lugar"] == LUGAR else 1, fecha=r["fecha"], hora=r["hora"]))[r["parametro"]] = float(r["valor"])
    ms = list(m.values())
    return {(x["fecha"], x["hora"]): (c, abajo) for x, (c, abajo, si) in zip(ms, O.cobre_decantado(ms)) if si and x["km"] == 0}


def observaciones(ev):
    obs, filas = [], list(csv.DictReader(open(RAIZ / "data/achipia/canales_21_23dic.csv", encoding="utf-8")))
    fuera = decantadas(filas)
    for r in filas:
        if r["lugar"] == LUGAR and r["parametro"] in ("mn", "cu", "so4") and r["fraccion"] != "disuelto" and r["hora"] \
                and r["valor"] and r["confiabilidad"] == "alta":
            obs.append(dict(grupo=r["parametro"] + "_merc", especie=r["parametro"], punto="MERC", fecha=r["fecha"], hora=r["hora"],
                            medido=float(r["valor"]), en_calibracion=False))
            if r["parametro"] == "cu" and (r["fecha"], r["hora"]) in fuera:      # se informa, pero no entra al puntaje
                obs[-1]["decantada"] = dict(zip(("cociente", "cociente_rio_abajo"), fuera[(r["fecha"], r["hora"])]))
    obs.append(dict(grupo="cu_merc", especie="cu", punto="MERC", fecha="2026-12-02", hora="", medido=3.98, en_calibracion=False))
    for r in O.puntos_prensa(ev)[0]:
        obs.append(dict(grupo="mn_prensa", especie="mn", punto=r["punto"], fecha=r["fecha"], hora="", medido=float(r["mn"]), en_calibracion=True))
    return sorted(obs, key=lambda o: (GRUPOS.index(o["grupo"]), o["fecha"], o["hora"]))


def sortear(rng, n, caja=None):
    caja = caja or {k: (r["min"], r["max"]) for k, r in RANGOS.items()}
    return {k: np.exp(rng.uniform(np.log(a), np.log(b), n)) for k, (a, b) in caja.items()}


def simular(ev, base, extra, obs, puntos, trozo=100):
    """Valor del modelo en cada observación para cada combinación, forma (n_obs, n). La combinación i usa el miembro
    i % M. Se simula en trozos ordenados por velocidad: cada trozo usa el paso de tiempo que su velocidad permite."""
    M = len(next(iter(base.values())))
    n = len(next(iter(extra.values()))) if extra else M
    orden = np.argsort(extra["fU_bajo"], kind="stable") if extra else np.arange(n)
    ids = [q["punto_sma"] for q in puntos]
    z = np.zeros((len(obs), n))
    for a in range(0, n, trozo):
        idx = orden[a:a + trozo]
        p = {**{k: v[idx % M] for k, v in base.items()}, **{k: v[idx] for k, v in extra.items()}}
        t, y = C.simular(ev, p, len(idx), "MAI", puntos)
        for i, o in enumerate(obs):
            j, e = ids.index(o["punto"]), C.ESPECIES.index(o["especie"])
            if o["hora"]:
                h = horas(ev.t0, o["fecha"], o["hora"])
                sel = (t >= h - 1) & (t <= h + 1)
            else:
                sel = (t >= horas(ev.t0, o["fecha"], O.HORAS_MUESTREO[0])) & (t <= horas(ev.t0, o["fecha"], O.HORAS_MUESTREO[1]))
            z[i, idx] = np.median(y[sel][:, j, :, e], axis=0)
    return z


def errores(obs, z):
    """Error en log10 de cada observación y combinación."""
    return np.log10(np.maximum(z, 1e-9) / np.array([o["medido"] for o in obs])[:, None])


def puntaje(obs, e, sin_obs=(), sin_grupo=None):
    """Raíz de la media, entre grupos, del error cuadrático medio de cada grupo."""
    g = []
    for k in GRUPOS:
        f = [i for i, o in enumerate(obs) if o["grupo"] == k and i not in sin_obs and not o.get("decantada")]
        if k != sin_grupo and f:
            g.append(np.mean(e[f] ** 2, axis=0))
    return np.sqrt(np.mean(g, axis=0))


def mejores(s, frac=ACEPTA):
    return np.argsort(s, kind="stable")[: max(8, int(round(frac * len(s))))]


def por_grupo(obs, z, k):
    """Métricas de un grupo con la mediana del conjunto: sesgo (media geométrica de modelo/medido), error típico
    (10^RMSE en log10), MAE y RMSE en mg/L, y cuántas observaciones caen dentro del intervalo de 90 %."""
    f = [i for i, o in enumerate(obs) if o["grupo"] == k and not o.get("decantada")]
    m = np.median(z[f], axis=1)
    v = np.array([obs[i]["medido"] for i in f])
    lr = np.log10(m / v)
    p05, p95 = np.percentile(z[f], 5, axis=1), np.percentile(z[f], 95, axis=1)
    return dict(n=len(f), sesgo=float(10 ** lr.mean()), error=float(10 ** np.sqrt((lr ** 2).mean())), mae=float(np.abs(m - v).mean()),
                rmse=float(np.sqrt(((m - v) ** 2).mean())), dentro=int(((p05 <= v) & (v <= p95)).sum()))


def preparar(horizonte=True):
    ev = Evento(RAIZ)
    obs = observaciones(ev)
    if horizonte:      # la corrida del ajuste termina poco después de la última observación
        ev.cfg["horas"] = int(max(horas(ev.t0, o["fecha"], o["hora"] or O.HORAS_MUESTREO[1]) for o in obs)) + 3
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    base = {k: np.asarray(v, float) for k, v in cal["conjunto"].items() if not k.endswith("_bajo")}
    M = len(next(iter(base.values())))
    base = {**{k: np.full(M, v) for k, v in ev.cfg["fijos"].items()}, **base}
    _, puntos = O.puntos_prensa(ev)
    if "MERC" not in [q["punto_sma"] for q in puntos]:
        raise ValueError("falta la bocatoma Las Mercedes entre los puntos sin calibrar")
    return ev, obs, cal, base, puntos, M


def main():
    t0 = time.time()
    ev, obs, cal, base, puntos, M = preparar()
    print(f"{len(obs)} observaciones en {len(GRUPOS)} grupos; {M} miembros; sorteos por miembro {POR_MIEMBRO}; horizonte {ev.cfg['horas']} h", flush=True)
    rng = np.random.default_rng(SEMILLA)

    z0 = simular(ev, base, {}, obs, puntos)
    e0 = errores(obs, z0)
    s0 = puntaje(obs, e0)
    print(f"sin ajuste: puntaje mediana {np.median(s0):.3f} (RMSE log10); {time.time() - t0:.0f} s", flush=True)

    print("Ronda 1 (rangos completos)", flush=True)
    x1 = sortear(rng, M * POR_MIEMBRO[0])
    z1 = simular(ev, base, x1, obs, puntos)
    e1 = errores(obs, z1)
    s1 = puntaje(obs, e1)
    b = mejores(s1)
    caja = {k: (float(x1[k][b].min()), float(x1[k][b].max())) for k in RANGOS}
    print(f"  puntaje: mejor {s1.min():.3f}, mediana {np.median(s1):.3f}; caja del mejor {ACEPTA:.0%}: "
          + ", ".join(f"{k} {a:.3g}–{c:.3g}" for k, (a, c) in caja.items()) + f"; {time.time() - t0:.0f} s", flush=True)

    print("Ronda 2 (caja de la ronda 1)", flush=True)
    x2 = sortear(rng, M * POR_MIEMBRO[1], caja)
    z2 = simular(ev, base, x2, obs, puntos)
    x = {k: np.concatenate([x1[k], x2[k]]) for k in RANGOS}
    z = np.concatenate([z1, z2], axis=1)
    s = puntaje(obs, errores(obs, z))
    el = s.reshape(-1, M).argmin(axis=0) * M + np.arange(M)          # la combinación i va con el miembro i % M
    acept = {k: x[k][el] for k in RANGOS}
    print(f"  elegidos: puntaje mediana {np.median(s[el]):.3f}, peor {s[el].max():.3f} (sin ajuste {np.median(s0):.3f}); {time.time() - t0:.0f} s")

    # ¿Los datos fijan el parámetro? Ancho del intervalo de 90 % frente al que daría sortear sin datos (en logaritmo).
    params = {}
    for k, r in RANGOS.items():
        q = [float(v) for v in np.percentile(acept[k], [5, 50, 95])]
        params[k] = dict(nombre=r["nombre"], min=r["min"], max=r["max"], p05=q[0], p50=q[1], p95=q[2], mejor=float(acept[k][0]),
                         ancho_relativo=float(np.log(q[2] / q[0]) / (0.9 * np.log(r["max"] / r["min"]))))
        print(f"  {k}: {q[0]:.4g} – {q[1]:.4g} – {q[2]:.4g}  (ancho {params[k]['ancho_relativo']:.0%} del rango sin datos)")

    # Comprobaciones con la ronda 1: se deja fuera una muestra, o un grupo, y se eligen los mejores con el resto.
    fuera_m = np.array([np.median(z1[i, mejores(puntaje(obs, e1, sin_obs=(i,)))]) for i in range(len(obs))])
    todas_m = np.median(z1[:, b], axis=1)
    rms = lambda m, f: float(10 ** np.sqrt(np.mean([np.log10(m[i] / obs[i]["medido"]) ** 2 for i in f])))
    grupos = {}
    print("  error típico por grupo: sin ajuste → con ajuste | ronda 1: con todo → dejando fuera cada muestra → dejando fuera el grupo")
    for k in GRUPOS:
        f = [i for i, o in enumerate(obs) if o["grupo"] == k and not o.get("decantada")]
        g = np.median(z1[:, mejores(puntaje(obs, e1, sin_grupo=k))], axis=1)
        grupos[k] = dict(antes=por_grupo(obs, z0, k), despues=por_grupo(obs, z[:, el], k), ronda1_con_todo=rms(todas_m, f),
                         sin_cada_muestra=rms(fuera_m, f), sin_el_grupo=rms(g, f), en_calibracion=obs[f[0]]["en_calibracion"])
        c = grupos[k]
        print(f"    {k:9} n={len(f)}  ×{c['antes']['error']:.2f} → ×{c['despues']['error']:.2f} | ×{c['ronda1_con_todo']:.2f} → ×{c['sin_cada_muestra']:.2f} → ×{c['sin_el_grupo']:.2f}"
              f" | dentro {c['antes']['dentro']} → {c['despues']['dentro']}")

    def pct(v):
        return [float(u) for u in np.percentile(v, [5, 50, 95])]

    filas = []
    for i, o in enumerate(obs):
        a, d = pct(z0[i]), pct(z[i, el])
        filas.append(dict(o, antes=a, antes_dentro=bool(a[0] <= o["medido"] <= a[2]), despues=d,
                          despues_dentro=bool(d[0] <= o["medido"] <= d[2]), dejada_fuera=float(fuera_m[i])))
    salida = dict(
        metodo="GLUE por rechazo en dos rondas sobre el conjunto ya calibrado; los parámetros de río arriba, la pérdida de Mn y el Maipo no cambian",
        semilla=SEMILLA, por_miembro=list(POR_MIEMBRO), simulaciones=int(M + z.shape[1]), miembros=M, grupos_orden=list(GRUPOS),
        fuentes=["ACHIPIA, Minutas Técnicas N°12, 13 y 14 (22 y 23-12-2026); laboratorio ANAM por encargo de la SEREMI de Agricultura RM",
                 "SEREMI de Salud RM, muestra del 02-12 (ADN Radio, 16-12-2026)", "Mediciones de prensa aguas abajo de data/evento.json"],
        puntaje=dict(sin_ajuste=float(np.median(s0)), con_ajuste=float(np.median(s[el])), peor=float(s[el].max()),
                     ronda1_mediana=float(np.median(s1)), ronda1_mejor=float(s1.min())),
        dentro=dict(n=len(filas), antes=sum(f["antes_dentro"] for f in filas), despues=sum(f["despues_dentro"] for f in filas)),
        grupos=grupos, caja_ronda2=caja, observaciones=filas, parametros=params,
        conjunto={k: [float(f"{v:.6g}") for v in acept[k]] for k in RANGOS})
    # todos los sorteos y su valor en cada muestra: con esto se puede volver a elegir sin simular de nuevo
    np.savez_compressed(RAIZ / "data/experimentos/ajuste_abajo.npz", z=z.astype(np.float32), ronda=np.repeat([1, 2], [z1.shape[1], z2.shape[1]]),
                        miembro=np.arange(z.shape[1]) % M, **{k: v.astype(np.float32) for k, v in x.items()})
    (RAIZ / "data/ajuste_abajo.json").write_text(json.dumps(salida, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Guardado en data/ajuste_abajo.json ({time.time() - t0:.0f} s)")
    if "--aplicar" in sys.argv:
        aplicar(cal, salida)


def aplicar(cal=None, salida=None):
    """Agrega los parámetros a data/calibracion.json (y quita los de un ajuste anterior)."""
    cal = cal or json.loads((RAIZ / "data/calibracion.json").read_text())
    salida = salida or json.loads((RAIZ / "data/ajuste_abajo.json").read_text())
    for d in (cal["conjunto"], cal["parametros"], cal["mejor"], cal.get("representativo", {}).get("parametros", {})):
        for k in [k for k in d if k.endswith("_bajo")]:
            del d[k]
    for k in RANGOS:
        cal["conjunto"][k] = salida["conjunto"][k]
        cal["parametros"][k] = {c: salida["parametros"][k][c] for c in ("nombre", "min", "max", "p05", "p50", "p95", "mejor")}
        cal["mejor"][k] = salida["conjunto"][k][0]
    cal["ajuste_abajo"] = {k: salida[k] for k in ("metodo", "semilla", "por_miembro", "fuentes", "puntaje")}
    (RAIZ / "data/calibracion.json").write_text(json.dumps(cal, ensure_ascii=False, separators=(",", ":")) + "\n")
    print("Parámetros agregados a data/calibracion.json. Falta: scripts/calibrar.py --rehacer-bandas")


if __name__ == "__main__":
    aplicar() if "--solo-aplicar" in sys.argv else main()
