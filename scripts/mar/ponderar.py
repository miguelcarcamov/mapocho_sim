"""Campos en el mar por especie y por miembro del conjunto calibrado, con bandas (#63).

Corre en el entorno principal y en cada recalibración (calibrar.py la llama al final si hay respuestas de deriva).
Combina dos cosas:
- la respuesta del mar a una unidad de masa (scripts/mar/deriva.py): cuántas partículas de cada bloque de
  sueltas hay en cada celda a cada hora, por variante de deriva;
- el flujo de cada especie al mar de cada miembro (data/mar/flujo_mar.npz, que escribe calibrar.py).

Concentración de un miembro j en la celda c a la hora t (exceso sobre el fondo del mar, mg/L):
    C = Σ_b  cuenta(t, c, b) / soltadas(b) · masa_j(b) · e^(−k·edad) / (área_c · H)
con masa_j(b) la masa de la especie que salió al mar en el bloque b, k la remoción de la especie en el agua
de mar, edad = t − centro del bloque, y H el espesor de la capa superficial donde se mezcla la pluma.

Incertidumbre: a cada miembro se le asigna una variante de deriva (por turno), un H y un k sorteados de sus
rangos (data/evento.json, mar_deriva). Las bandas p05–p95 cuentan así el río (el conjunto), la deriva
(variantes), la mezcla vertical (H) y la química (k).

Zn, Cd y Ni salen del flujo de Mn por su cociente metal/ΔMn (Evento.otros_metales, #61): en el río siguen al Mn.

    python scripts/mar/ponderar.py           # con data/mar/flujo_mar.npz y las respuestas disponibles
"""
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
RESPUESTAS = RAIZ / "data/mar/respuesta"
FLUJO = RAIZ / "data/mar/flujo_mar.npz"
CAMPOS = RAIZ / "data/mar/campos.json"


def guardar_flujo(t_h, flujos: dict, mejor: int, ruta=FLUJO):
    """Flujo al mar por especie y miembro (kg/s, exceso sobre el fondo), forma (nt, M), a horas t_h desde t0."""
    ruta.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(ruta, t_h=np.asarray(t_h, np.float32), mejor=mejor,
                        **{f"f_{k}": np.asarray(v, np.float32) for k, v in flujos.items()})


CORTO = {"hycom": "HYCOM", "smoc": "SMOC"}
BOCA = (-33.630, -71.660)      # punto de suelta (deriva.py, SUELTA): las distancias se miden desde aquí


def limite_riego(esp):
    """Límite NCh 1333 de riego (mg/L), el mismo que ancla las escalas de color del panel."""
    from riosim import normas
    return next(u["max"] for u in normas.UMBRALES[esp] if u["id"] == "nch1333")


def _q(a, qs):
    return [[float(f"{x:.3g}") for x in np.percentile(a, q, axis=-1)] for q in qs]


def _respuestas(carpeta=None):
    """Sin carpeta: todos los forzados de corrientes (data/mar/respuesta/ y sus subcarpetas), como parte de la
    incertidumbre; cada variante se llama «forzado:variante». Con carpeta, solo esa."""
    archivos = (sorted(Path(carpeta).glob("respuesta_*.npz")) if carpeta else
                sorted(RESPUESTAS.glob("respuesta_*.npz")) + sorted(RESPUESTAS.glob("*/respuesta_*.npz")))
    rs = {}
    for f in archivos:
        r = np.load(f, allow_pickle=False)
        cor = str(r["corrientes"]) if "corrientes" in r.files else "hycom"
        rs[f"{cor}:{r['variante']}"] = r
    return rs


def masa_por_bloque(t_h, flujo, bloque_h, nb):
    """Masa (kg) que sale en cada bloque de sueltas, forma (nb, M), desde el flujo (nt, M) a horas t_h."""
    t = np.asarray(t_h, float)
    dt = np.gradient(t) * 3600.0
    b = np.floor(t / bloque_h).astype(int)
    m = np.zeros((nb, flujo.shape[1]))
    ok = (b >= 0) & (b < nb)
    np.add.at(m, b[ok], flujo[ok] * dt[ok, None])
    return m


NIVELES = 20     # niveles por década en los mapas compactos (0,05 décadas, un 12 %)


def sortear_remocion(rng, cfg, esp, M):
    """Remoción por día de cada miembro: uniforme en el rango, o log-uniforme si la especie está en remocion_log
    (#64: la oxidación del Mn va de ~0,002/día sin bacterias a días con oxidación bacteriana)."""
    lo, hi = cfg["remocion_dia"][esp]
    if esp in cfg.get("remocion_log", []):
        if not 0 < lo < hi:
            raise ValueError(f"remoción log-uniforme de {esp} necesita 0 < mínimo < máximo, no {lo}–{hi}")
        return np.exp(rng.uniform(np.log(lo), np.log(hi), M))
    return rng.uniform(lo, hi, M)


def ponderar(ev=None, flujo=FLUJO, salida=CAMPOS, mapas_cada_h=3, respuestas=None):
    from riosim.evento import Evento
    ev = ev or Evento(RAIZ)
    cfg = ev.cfg["mar_deriva"]
    rs = _respuestas(respuestas)
    if not rs or not Path(flujo).exists():
        print("  mar: faltan respuestas de deriva o el flujo al mar; no se ponderan campos")
        return None
    fl = np.load(flujo)
    t_h = fl["t_h"]
    # solo el exceso sale al mar como pluma: un déficit transitorio (el río más diluido que en t0) no es masa
    especies = {k[2:]: np.maximum(fl[k], 0.0) for k in fl.files if k.startswith("f_")}
    om = ev.otros_metales()
    for met, x in om.items():
        if x["conservativo"] and met in ev.cfg["otros_metales"]["simulables"]:
            especies[met] = x["r"] * especies["mn"]
    M = next(iter(especies.values())).shape[1]
    rng = np.random.default_rng(cfg["semilla"])
    variantes = sorted(rs)
    asig = [variantes[j % len(variantes)] for j in range(M)]
    H = np.exp(rng.uniform(*np.log(cfg["espesor_m"]), M))

    r0 = rs[variantes[0]]
    lats, lons, bh = r0["lats"], r0["lons"], float(r0["bloque_h"])
    area = (float(np.diff(lats[:2])[0]) * 111e3) * (float(np.diff(lons[:2])[0]) * 111e3 * np.cos(np.radians(lats)))
    area_c = np.repeat(area, len(lons))                                   # m², por celda (fila mayor)
    # eje común: los forzados terminan a horas distintas; se corta en el más corto
    nt = min(len(rs[v]["t_salida_h"]) for v in variantes)
    t_sal = r0["t_salida_h"][:nt]
    assert all(np.allclose(rs[v]["t_salida_h"][:nt], t_sal) for v in variantes)
    nt, nc = len(t_sal), len(lats) * len(lons)
    # distancia de cada celda a la boca (km), en orden creciente, para la distancia que encierra el 90 %
    la_c = np.repeat(lats, len(lons)) + float(np.diff(lats[:2])[0]) / 2
    lo_c = np.tile(lons, len(lats)) + float(np.diff(lons[:2])[0]) / 2
    dist = np.hypot((la_c - BOCA[0]) * 111.32, (lo_c - BOCA[1]) * 111.32 * np.cos(np.radians(BOCA[0])))
    orden = np.argsort(dist)
    dist_o = dist[orden]
    area_km2 = area_c / 1e6
    horas_mapa = [i for i in range(nt) if abs(t_sal[i] / mapas_cada_h - round(t_sal[i] / mapas_cada_h)) < 1e-6]
    out = dict(t0_local=str(r0["t0_local"]), utc_local=int(r0["utc_local"]), variantes=variantes,
               corrientes=sorted({CORTO.get(v.split(":")[0], v.split(":")[0]) for v in variantes}),
               fuentes={v: json.loads(str(rs[v]["fuentes"])) for v in variantes},
               parametros={v: json.loads(str(rs[v]["parametros"])) for v in variantes},
               malla=dict(lat0=float(lats[0]), lon0=float(lons[0]), celda=float(np.diff(lats[:2])[0]), nlat=len(lats), nlon=len(lons)),
               espesor_m=cfg["espesor_m"], remocion_dia=cfg["remocion_dia"], remocion_log=cfg.get("remocion_log", []),
               fuentes_supuestos=cfg.get("fuentes", {}), nota=cfg["nota"], miembros=M,
               niveles_por_decada=NIVELES, celdas_delta=True, columnas=["dcelda", "nivel_p50", "prob_limite_pct"],
               especies={})
    for esp, f in especies.items():
        k = sortear_remocion(rng, cfg, esp, M) / 86400.0                 # 1/s
        campos = np.zeros((len(horas_mapa), nc, M), np.float32)
        serie_max = np.zeros((nt, M), np.float32)
        # balance por miembro, en kg: disuelto dentro del dominio, removido (dentro, por k) y lo que salió
        # del dominio sin removerse; más la distancia que encierra el 90 % de la masa y el área sobre el
        # límite de riego
        entra = np.zeros((nt, M)); dentro = np.zeros((nt, M)); disu = np.zeros((nt, M))
        d90 = np.zeros((nt, M), np.float32); area_lim = np.zeros((nt, M), np.float32)
        lim = limite_riego(esp)
        for v in variantes:
            jv = [j for j in range(M) if asig[j] == v]
            if not jv:
                continue
            r = rs[v]
            nb = len(r["soltadas"])
            mb = masa_por_bloque(t_h, f[:, jv], bh, nb)                     # (nb, mv) kg
            en_eje = r["it"] < nt
            r = {k: r[k][en_eje] for k in ("it", "celda", "bloque", "cuenta")} | {"soltadas": r["soltadas"]}
            suelto = np.clip((t_sal[:, None] - np.arange(nb)[None, :] * bh) / bh, 0, 1)    # (nt, nb)
            frac = r["cuenta"] / np.maximum(r["soltadas"][r["bloque"]], 1)   # fracción de su bloque en la celda
            edad = (t_sal[r["it"]] - (r["bloque"] + 0.5) * bh) * 3600.0
            for jj, j in enumerate(jv):
                kg0 = frac * mb[r["bloque"], jj]
                kg = kg0 * np.exp(-k[j] * np.maximum(edad, 0))
                dentro[:, j] = np.bincount(r["it"], kg0, minlength=nt)[:nt]
                disu[:, j] = np.bincount(r["it"], kg, minlength=nt)[:nt]
                # lo que ya entró, con la misma partición en bloques que la deriva: cada bloque se suelta
                # parejo en sus bh horas
                entra[:, j] = suelto @ mb[:, jj]
                c = np.zeros((nt, nc))
                np.add.at(c, (r["it"], r["celda"]), kg)
                c = c / (area_c[None, :] * H[j]) * 1e3                       # kg/m³ → mg/L
                serie_max[:, j] = c.max(axis=1)
                cs = np.cumsum(c[:, orden], axis=1)
                tot = cs[:, -1:]
                d90[:, j] = np.where(tot[:, 0] > 0, dist_o[np.argmax(cs >= 0.9 * tot, axis=1)], np.nan)
                area_lim[:, j] = (c > lim) @ area_km2
                campos[:, :, j] = c[horas_mapa]
        p = lambda a, q: np.percentile(a, q, axis=-1)
        p50, p95 = p(campos, 50), p(campos, 95)
        # Compacto: nivel = round(NIVELES·log10(mg/L)), entero; celdas con p95 sobre el umbral de la especie.
        # Cada mapa: [Δcelda, n50, prob, Δcelda, ...]: nivel de la mediana (bajo el umbral, el piso) y el % de
        # miembros sobre el límite de riego. Los percentiles 5 y 95 de los mapas no se guardan: el 95 celda por
        # celda junta los miembros más altos de cada lugar y ninguna corrida da ese mapa; quedan en el balance.
        umbral = cfg["umbral_mg_L"][esp]
        piso = int(np.floor(NIVELES * np.log10(umbral))) - 1
        nivel = lambda x: np.maximum(np.round(NIVELES * np.log10(np.maximum(x, 1e-30))), piso).astype(int)
        mapas = []
        for i, it in enumerate(horas_mapa):
            # probabilidad de superar el límite de riego: % de miembros sobre el límite en esa celda y hora
            prob = np.round(100 * (campos[i] > lim).mean(axis=-1)).astype(int)
            cel = np.where((p95[i] > umbral) | (prob > 0))[0]
            # celda como diferencia con la anterior (crecientes): números cortos, JSON más liviano
            dcel = np.diff(cel, prepend=0)
            mapas.append(dict(t_h=float(t_sal[it]), c=np.column_stack([dcel, nivel(p50[i, cel]), prob[cel]]).ravel().tolist()))
        ton = lambda kg: _q(kg / 1e3, [5, 50, 95])
        bal = dict(entrada_t=ton(entra), disuelto_t=ton(disu), removido_t=ton(dentro - disu),
                   salio_t=ton(np.maximum(entra - dentro, 0)),
                   dist_p90_km=_q(np.nan_to_num(d90), [5, 50, 95]), area_sobre_limite_km2=_q(area_lim, [5, 50, 95]))
        fm = cfg.get("fondo_mar", {}).get(esp)          # lo que el agua de mar ya trae (SO₄ ≈ 2,8 g/L)
        extra = dict(fondo_mar_mg_L=round(fm["mol_kg"] * fm["masa_molar_g_mol"] * fm["densidad_kg_L"] * 1e3, 1),
                     fondo_mar_fuente=fm["fuente"]) if fm else {}
        out["especies"][esp] = dict(**extra, limite_riego_mg_L=lim, balance={k: dict(zip(("p05", "p50", "p95"), v)) for k, v in bal.items()},
            unidad="mg/L", umbral_mg_L=umbral, mapas=mapas,
            max_mg_L=dict(p05=[float(f"{x:.3g}") for x in p(serie_max, 5)], p50=[float(f"{x:.3g}") for x in p(serie_max, 50)],
                          p95=[float(f"{x:.3g}") for x in p(serie_max, 95)]),
            masa_entrada_kg=dict(p05=float(np.percentile(np.trapezoid(f, t_h * 3600, axis=0), 5)),
                                 p50=float(np.median(np.trapezoid(f, t_h * 3600, axis=0))),
                                 p95=float(np.percentile(np.trapezoid(f, t_h * 3600, axis=0), 95))))
        print(f"  mar {esp}: máximo p50 {np.max(out['especies'][esp]['max_mg_L']['p50']):.3g} mg/L "
              f"(p95 {np.max(out['especies'][esp]['max_mg_L']['p95']):.3g}); {len(mapas)} mapas")
    Path(salida).parent.mkdir(parents=True, exist_ok=True)
    Path(salida).write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(f"  mar: {salida}")
    return out


if __name__ == "__main__":
    # sin argumentos: el forzado de referencia; con --corrientes smoc, la otra carpeta a otro JSON (comparación)
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--corrientes", default=None)
    a = ap.parse_args()
    if a.corrientes:
        ponderar(respuestas=RESPUESTAS / a.corrientes, salida=CAMPOS.with_name(f"campos_{a.corrientes}.json"))
    else:
        ponderar()
