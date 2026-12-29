"""Experimento #144: ¿qué extensión del ajuste de aguas abajo explica mejor las muestras del Mapocho bajo y del Maipo?

Las muestras del Laboratorio Ambiental de la DGA del 18 al 22-12 (#142) son las primeras con hora aguas abajo de
Santiago y en el Maipo. Con E7, el modelo sobrestima ahí el Cu (×3 después del Colina, ×35–40 en el Maipo el 20-12),
da el pH 1–1,5 unidades más ácido y el pulso del 19-12 pasa antes por Cabimbao que en las muestras.

Es una segunda etapa sobre el conjunto E7, como scripts/ajuste_abajo.py: los parámetros de río arriba no cambian, se
sortean solo los de aguas abajo en dos rondas (rangos completos y caja del mejor 10 %), y cada miembro se queda con su
mejor sorteo. La red se simula hasta el mar. Cuatro variantes con los mismos datos y los mismos sorteos por miembro:

    A  fU_bajo, k_cu_bajo (los de hoy, ajustados de nuevo con los datos nuevos)
    B  A + k_cu_maipo: pérdida del Cu del derrame en el Maipo (tramos my-)
    C  A + fU_maipo: velocidad del Maipo
    D  A + los dos
    E  B + fK_maipo: dispersión propia del Maipo (el pulso medido en Cabimbao dura más que el del modelo)
    F  D + fK_maipo
    G  solo k_cu_bajo y k_cu_maipo, con la velocidad del Mapocho bajo de E7: el Mn y el SO4 ya calzan, el Cu no

Datos del puntaje, seis grupos que pesan lo mismo: los cuatro de ajuste_abajo.py (Mn, SO4 y Cu en la bocatoma Las
Mercedes; Mn de prensa) y el Mn y el Cu del laboratorio DGA con hora después del Colina, después del Zanjón, en
Cabimbao y en la desembocadura (mn_dga_abajo, cu_dga_abajo). El Monte y el Puente Lo Gallardo no coinciden con un
punto del modelo y quedan fuera.

Prueba independiente, que no entra en ningún puntaje: las muestras del Maipo bajo del 20-12 (PUCV y UPLA, sin hora,
comparadas con Cabimbao entre 08:00 y 18:00) y el pH de las muestras DGA.

Para elegir se usa el error fuera de muestra de la ronda 1: se deja fuera cada grupo, se eligen los mejores con el
resto y se mide el error en el grupo dejado fuera. Un parámetro de más se justifica solo si baja ese error.

    uv run python scripts/ajuste_maipo.py                          # A, B, C y D
    uv run python scripts/ajuste_maipo.py --variantes A,D          # algunas
    uv run python scripts/ajuste_maipo.py --miembros 4 --por-miembro 1,1   # prueba rápida
Escribe data/experimentos/E8_maipo_<variante>.json y un resumen en data/experimentos/E8_maipo_resumen.json.
"""
import argparse
import csv
import json
import sys
import time
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import ajuste_abajo as A                  # noqa: E402
import calibrar as C                      # noqa: E402
from riosim.evento import horas           # noqa: E402
from riosim import observaciones as O     # noqa: E402

SEMILLA = 2026
SALIDA = RAIZ / "data/experimentos"
RANGOS = {
    **A.RANGOS,
    "k_cu_maipo": dict(min=0.001, max=0.5, nombre="Pérdida del Cu del derrame en el Maipo (1/h)"),
    "fU_maipo": dict(min=0.3, max=3.0, nombre="Velocidad del Maipo (multiplicador)"),
    "fK_maipo": dict(min=0.5, max=30.0, nombre="Dispersión del Maipo (multiplicador sobre Fischer y fK)"),
}
VARIANTES = {"A": ("fU_bajo", "k_cu_bajo"), "B": ("fU_bajo", "k_cu_bajo", "k_cu_maipo"),
             "C": ("fU_bajo", "k_cu_bajo", "fU_maipo"), "D": ("fU_bajo", "k_cu_bajo", "k_cu_maipo", "fU_maipo"),
             "E": ("fU_bajo", "k_cu_bajo", "k_cu_maipo", "fK_maipo"),
             "F": ("fU_bajo", "k_cu_bajo", "k_cu_maipo", "fU_maipo", "fK_maipo"),
             "G": ("k_cu_bajo", "k_cu_maipo")}
# G: solo la pérdida de Cu; la velocidad del Mapocho bajo (fU_bajo) queda la de E7 en cada miembro. El Mn y el SO4 de
# aguas abajo calzan con E7 (el SO4 no se pierde en el río: fija la llegada y la dilución); el que no calza es el Cu.
FIJOS_E7 = {"G": ("fU_bajo",)}
GRUPOS = (*A.GRUPOS, "mn_dga_abajo", "cu_dga_abajo")
PRUEBA = ("mn_pucv", "cu_pucv", "ph_dga_abajo", "ph_pucv", "ph_merc")
# estación DGA → punto del modelo (todos en el extremo final de su tramo)
DGA_PUNTO = (("JUNTA ESTERO COLINA", "COL"), ("JUNTA ZANJON", "ZAN"), ("CABIMBAO", "CAB"), ("DESEMBOCADURA RIO MAIPO", "MAR"))
PUNTO_TRAMO = {"COL": "mb-1", "ZAN": "mb-2", "CAB": "my-3", "MAR": "my-4"}


def _num(x):
    x = (x or "").strip()
    if not x or x.startswith("<") or "*" in x:
        return None
    return float(x.replace(".", "").replace(",", ".")) if x.count(",") == 1 else float(x)


def obs_dga():
    out = []
    for r in csv.DictReader(open(RAIZ / "data/dga_laboratorio/muestras.csv", encoding="utf-8")):
        u = r["lugar"].upper().replace("Á", "A").replace("Í", "I").replace("Ó", "O")
        pid = next((p for k, p in DGA_PUNTO if k in u), None)
        if r["ambito"] != "rio" or pid is None or r["fecha"] < "2026-12-18":
            continue
        for esp in ("mn", "cu", "ph"):
            v = _num(r[esp])
            if v is not None:
                out.append(dict(grupo=f"{esp}_dga_abajo", especie=esp, punto=pid, fecha=r["fecha"], hora=r["hora"], medido=v,
                                en_calibracion=False, informe=r["informe"], lugar=r["lugar"]))
    return out


def obs_pucv():
    out = []
    for r in csv.DictReader(open(RAIZ / "data/mediciones_terceros.csv", encoding="utf-8")):
        if r["fecha"] == "2026-12-20" and r["matriz"] == "rio" and "Maipo" in r["lugar"] and r["parametro"] in ("mn", "cu", "ph") \
                and r["valor"] and r["institucion"] in ("LSA-PUCV", "CEAM-UPLA", "LQAA-PUCV (muestreo)"):
            out.append(dict(grupo=r["parametro"] + "_pucv", especie=r["parametro"], punto="CAB", fecha=r["fecha"], hora="",
                            medido=float(r["valor"]), en_calibracion=False, lugar=r["lugar"], institucion=r["institucion"]))
    # pH de la bocatoma Las Mercedes (ANAM/ACHIPIA), con hora: solo como prueba
    for r in csv.DictReader(open(RAIZ / "data/achipia/canales_21_23dic.csv", encoding="utf-8")):
        if r["lugar"] == A.LUGAR and r["parametro"] == "ph" and r["valor"] and r["hora"]:
            out.append(dict(grupo="ph_merc", especie="ph", punto="MERC", fecha=r["fecha"], hora=r["hora"],
                            medido=float(r["valor"]), en_calibracion=False))
    return out


def preparar(miembros=None):
    ev, obs, cal, base, puntos, M = A.preparar(horizonte=False)
    obs = obs + obs_dga() + obs_pucv()
    ids = [q["punto_sma"] for q in puntos]
    sin_datos = {q["id"]: q for q in ev.cfg["puntos_sin_datos"]}
    for pid, tramo in PUNTO_TRAMO.items():
        if pid not in ids:
            q = sin_datos.get(pid, dict(tramo=tramo, pos="fin"))
            puntos.append(dict(punto_sma=pid, tramo=q["tramo"], corto=q.get("corto", pid), puntaje=False,
                               **{k: q[k] for k in ("fraccion", "km_trazado", "pos") if k in q}))
    ev.cfg["horas"] = int(max(horas(ev.t0, o["fecha"], o["hora"] or O.HORAS_MUESTREO[1]) for o in obs)) + 3
    if miembros:
        base = {k: v[:miembros] for k, v in base.items()}
        M = miembros
    # el E7 publicado: con sus fU_bajo y k_cu_bajo
    e7 = {k: np.asarray(v, float)[:M] for k, v in cal["conjunto"].items() if k.endswith("_bajo")}
    return ev, obs, base, e7, puntos, M


def simular(ev, base, extra, obs, puntos):
    """(valor en cada observación, pH en cada observación), forma (n_obs, n)."""
    M = len(next(iter(base.values())))
    n = len(next(iter(extra.values()))) if extra else M
    idx = np.arange(n)
    p = {**{k: v[idx % M] for k, v in base.items()}, **{k: v[idx] for k, v in extra.items()}}
    t, y = C.simular(ev, p, n, None, puntos)
    ids = [q["punto_sma"] for q in puntos]
    z = np.full((len(obs), n), np.nan)
    for i, o in enumerate(obs):
        j = ids.index(o["punto"])
        if o["hora"]:
            h = horas(ev.t0, o["fecha"], o["hora"])
            sel = (t >= h - 1) & (t <= h + 1)
        else:
            sel = (t >= horas(ev.t0, o["fecha"], O.HORAS_MUESTREO[0])) & (t <= horas(ev.t0, o["fecha"], O.HORAS_MUESTREO[1]))
        if o["especie"] == "ph":
            z[i] = np.median(ev.ph(y[sel][:, j:j + 1])[:, 0], axis=0)
        else:
            z[i] = np.median(y[sel][:, j, :, C.ESPECIES.index(o["especie"])], axis=0)
    return z


def errores(obs, z):
    """Error en log10 (pH: diferencia en unidades de pH)."""
    med = np.array([o["medido"] for o in obs])[:, None]
    es_ph = np.array([o["especie"] == "ph" for o in obs])[:, None]
    return np.where(es_ph, z - med, np.log10(np.maximum(z, 1e-9) / med))


def puntaje(obs, e, sin_obs=(), sin_grupo=None):
    g = []
    for k in GRUPOS:
        f = [i for i, o in enumerate(obs) if o["grupo"] == k and i not in sin_obs and not o.get("decantada")]
        if k != sin_grupo and f:
            g.append(np.mean(e[f] ** 2, axis=0))
    return np.sqrt(np.mean(g, axis=0))


def metrica(obs, z, k):
    """Sesgo y error típico (×) de la mediana del conjunto en el grupo k; para el pH, sesgo y RMSE en unidades."""
    f = [i for i, o in enumerate(obs) if o["grupo"] == k and not o.get("decantada")]
    if not f:
        return None
    m, v = np.median(z[f], axis=1), np.array([obs[i]["medido"] for i in f])
    p05, p95 = np.percentile(z[f], 5, axis=1), np.percentile(z[f], 95, axis=1)
    if obs[f[0]]["especie"] == "ph":
        d = m - v
        return dict(n=len(f), sesgo_ph=float(d.mean()), rmse_ph=float(np.sqrt((d ** 2).mean())), dentro=int(((p05 <= v) & (v <= p95)).sum()))
    lr = np.log10(m / v)
    return dict(n=len(f), sesgo=float(10 ** lr.mean()), error=float(10 ** np.sqrt((lr ** 2).mean())), dentro=int(((p05 <= v) & (v <= p95)).sum()))


def correr(var, ev, obs, base, e7, puntos, M, por_miembro, z_e7):
    t0 = time.time()
    claves = VARIANTES[var]
    base = {**base, **{k: e7[k] for k in FIJOS_E7.get(var, ())}}
    rangos = {k: RANGOS[k] for k in claves}
    rng = np.random.default_rng(SEMILLA)
    sortear = lambda n, caja=None: {k: np.exp(rng.uniform(*np.log(caja[k] if caja else (r["min"], r["max"])), n)) for k, r in rangos.items()}
    print(f"\n== Variante {var}: {', '.join(claves)}", flush=True)
    x1 = sortear(M * por_miembro[0])
    z1 = simular(ev, base, x1, obs, puntos)
    e1 = errores(obs, z1)
    s1 = puntaje(obs, e1)
    b = A.mejores(s1)
    caja = {k: (float(x1[k][b].min()), float(x1[k][b].max())) for k in claves}
    print(f"  ronda 1: mejor {s1.min():.3f}, mediana {np.median(s1):.3f}; {time.time() - t0:.0f} s", flush=True)
    x2 = sortear(M * por_miembro[1], caja)
    z2 = simular(ev, base, x2, obs, puntos)
    x = {k: np.concatenate([x1[k], x2[k]]) for k in claves}
    z = np.concatenate([z1, z2], axis=1)
    s = puntaje(obs, errores(obs, z))
    el = s.reshape(-1, M).argmin(axis=0) * M + np.arange(M)
    acept = {k: x[k][el] for k in claves}

    params = {}
    for k in claves:
        q = [float(v) for v in np.percentile(acept[k], [5, 50, 95])]
        r = RANGOS[k]
        params[k] = dict(nombre=r["nombre"], min=r["min"], max=r["max"], p05=q[0], p50=q[1], p95=q[2],
                         ancho_relativo=float(np.log(q[2] / q[0]) / (0.9 * np.log(r["max"] / r["min"]))))
        print(f"  {k}: {q[0]:.4g} – {q[1]:.4g} – {q[2]:.4g}  (ancho {params[k]['ancho_relativo']:.0%} del rango sin datos)", flush=True)

    # fuera de muestra (ronda 1): cada grupo se deja fuera y se mide con los mejores elegidos sin él
    fuera = {}
    for k in GRUPOS:
        f = [i for i, o in enumerate(obs) if o["grupo"] == k and not o.get("decantada")]
        g = np.median(z1[:, A.mejores(puntaje(obs, e1, sin_grupo=k))], axis=1)
        fuera[k] = float(np.sqrt(np.mean([np.log10(g[i] / obs[i]["medido"]) ** 2 for i in f])))
    logo = float(np.sqrt(np.mean([v ** 2 for v in fuera.values()])))
    grupos = {k: dict(e7=metrica(obs, z_e7, k), despues=metrica(obs, z[:, el], k), fuera_rmse_log10=fuera.get(k))
              for k in (*GRUPOS, *PRUEBA)}
    for k, c in grupos.items():
        a, d = c["e7"], c["despues"]
        if a and "error" in a:
            print(f"    {k:13} n={a['n']:2}  E7 ×{a['sesgo']:.2f} (err ×{a['error']:.2f}) → ×{d['sesgo']:.2f} (err ×{d['error']:.2f})"
                  + (f" | fuera de muestra ×{10 ** c['fuera_rmse_log10']:.2f}" if c["fuera_rmse_log10"] is not None else "  (prueba)"), flush=True)
        elif a:
            print(f"    {k:13} n={a['n']:2}  E7 sesgo pH {a['sesgo_ph']:+.2f} → {d['sesgo_ph']:+.2f}  (prueba)", flush=True)
    print(f"  fuera de muestra (RMS entre grupos, log10): {logo:.3f}; con ajuste {np.median(s[el]):.3f}; {time.time() - t0:.0f} s", flush=True)
    filas = [dict(o, e7=[float(u) for u in np.percentile(z_e7[i], [5, 50, 95])],
                  despues=[float(u) for u in np.percentile(z[i, el], [5, 50, 95])]) for i, o in enumerate(obs)]
    out = dict(variante=var, parametros_ajustados=list(claves), semilla=SEMILLA, por_miembro=list(por_miembro), miembros=M,
               simulaciones=int(z.shape[1]), horizonte_h=ev.cfg["horas"], grupos_puntaje=list(GRUPOS), grupos_prueba=list(PRUEBA),
               puntaje=dict(con_ajuste=float(np.median(s[el])), peor=float(s[el].max()), ronda1_mejor=float(s1.min()),
                            ronda1_mediana=float(np.median(s1)), fuera_de_muestra=logo),
               grupos=grupos, parametros=params, caja_ronda2=caja, observaciones=filas,
               conjunto={k: [float(f"{v:.6g}") for v in acept[k]] for k in claves}, segundos=round(time.time() - t0))
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--variantes", default="A,B,C,D")
    ap.add_argument("--miembros", type=int, default=None, help="solo los primeros N miembros (prueba)")
    ap.add_argument("--por-miembro", default="4,4", help="sorteos por miembro en cada ronda")
    ap.add_argument("--sufijo", default="", help="se agrega al nombre de los archivos de salida")
    a = ap.parse_args(argv)
    por_miembro = tuple(int(v) for v in a.por_miembro.split(","))
    ev, obs, base, e7, puntos, M = preparar(a.miembros)
    n = {k: sum(o["grupo"] == k for o in obs) for k in (*GRUPOS, *PRUEBA)}
    print(f"{len(obs)} observaciones; {M} miembros; sorteos por miembro {por_miembro}; horizonte {ev.cfg['horas']} h; "
          + ", ".join(f"{k} {v}" for k, v in n.items()), flush=True)
    t0 = time.time()
    z_e7 = simular(ev, base, e7, obs, puntos)
    print(f"E7 publicado: puntaje mediana {np.median(puntaje(obs, errores(obs, z_e7))):.3f}; {time.time() - t0:.0f} s", flush=True)
    SALIDA.mkdir(exist_ok=True)
    resumen = {}
    for var in a.variantes.split(","):
        r = correr(var, ev, obs, base, e7, puntos, M, por_miembro, z_e7)
        (SALIDA / f"E8_maipo_{var}{a.sufijo}.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        resumen[var] = dict(parametros=r["parametros_ajustados"], fuera_de_muestra=r["puntaje"]["fuera_de_muestra"],
                            con_ajuste=r["puntaje"]["con_ajuste"],
                            prueba={k: r["grupos"][k]["despues"] for k in PRUEBA},
                            mediana_parametros={k: v["p50"] for k, v in r["parametros"].items()})
    previo = SALIDA / f"E8_maipo_resumen{a.sufijo}.json"
    if previo.exists():          # las variantes de corridas anteriores se conservan
        resumen = {**json.loads(previo.read_text(encoding="utf-8"))["variantes"], **resumen}
    resumen = dict(e7_puntaje=float(np.median(puntaje(obs, errores(obs, z_e7)))), variantes=resumen,
                   e7_prueba={k: metrica(obs, z_e7, k) for k in PRUEBA})
    (SALIDA / f"E8_maipo_resumen{a.sufijo}.json").write_text(json.dumps(resumen, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("\nResumen (fuera de muestra, RMS log10; menor es mejor):")
    for var, r in resumen["variantes"].items():
        print(f"  {var}: {r['fuera_de_muestra']:.3f}  con ajuste {r['con_ajuste']:.3f}  {r['mediana_parametros']}")
    print(f"Total {time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
