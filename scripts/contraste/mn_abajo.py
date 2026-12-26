"""¿Por qué el Mn del modelo aguas abajo de Junta Molina sobra en la prensa y falta en los canales? (#86)

Compara el conjunto publicado con datos que no entran en la calibración y prueba las hipótesis de #86:

1. Sulfato como trazador. El modelo no le aplica pérdida al SO4. En cada muestra DGA aguas abajo (Los Almendros,
   después del Hualtatas y bocatomas de canales) se compara el exceso sobre el fondo de Mn y de SO4:
   - si el modelo acierta el SO4 y falla el Mn, el problema es la pérdida de Mn en el río;
   - si falla los dos por el mismo factor, falta (o sobra) agua del derrame: descarga, dilución o caudales.
   El fondo es el modelo sin descarga.
2. Pérdida de Mn en el río: lo mismo con k_mn = 0 aguas abajo de Junta Molina (k_mn_abajo = 0).
3. Junta Molina (SMA, laboratorio): modelo / medido de Mn y SO4 por período. Si ahí el modelo ya está bajo los
   días de los canales, el déficit viene de arriba (descarga), no del camino.
5. Los Almendros, cada 30 min: el Mn estimado desde la conductividad DGA en línea (web/datos.json →
   dga_linea.mn, el que arma scripts/build.py), contra el modelo en DGA-LA, por día.
6. Dilución: el caudal del modelo bajo el Zanjón (caudal DGA en Los Almendros × escala_Q_LA + aportes de Arrayán,
   Colina y Zanjón) contra el aforo DGA del Mapocho en Rinconada de Maipú, por día.
4. Prensa (`data/contraste_abajo.json`): el contraste publicado usa el máximo del día del modelo. Se da el
   mínimo, la mediana y el máximo del día, para ver si la hora de la muestra puede explicar la diferencia.

    RIOSIM_NUCLEOS=8 uv run --group calibracion python scripts/contraste/mn_abajo.py [--miembros 20] [--guardar]
"""
import argparse
import csv
import json
import os
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
os.environ.setdefault("RIOSIM_ABAJO", "1"); os.environ.setdefault("RIOSIM_RESIDUAL_DIAS", "1")   # como E4
import calibrar as C                      # noqa: E402
from riosim.evento import Evento, horas   # noqa: E402
from riosim.red import ESPECIES           # noqa: E402

CANALES = {"las mercedes": "Las Mercedes", "esperanza alto": "Esperanza Alto", "esperanza bajo": "Esperanza Bajo",
           "bombilla": "Bombilla", "tuc castillo": "TUC Castillo y Santa Cruz", "manresa": "Las Manresas",
           "san josé": "San José Dos", "lo aguirre": "Lo Aguirre", "paico": "El Paico", "san miguel": "San Miguel",
           "romero": "Romero"}
RIO = {"los almendros": "DGA-LA", "junta con estero h": "HUA"}
ATIPICAS = ("Las Mercedes", "Las Manresas")       # no parecen agua del río en la bocatoma (#70)
SIN_DESCARGA = ("factor", "factor_pls", "rebalse_Q", "no_informada_Q", "residual_Q")   # × 1e-9: con cero el modelo queda sin bloques
PERIODOS = [("25-11 a 30-11", "2026-11-25", "2026-12-01"), ("1-12 a 4-12", "2026-12-01", "2026-12-05"),
            ("5-12 a 9-12", "2026-12-05", "2026-12-10"), ("10-12 a 23-12", "2026-12-10", "2026-12-24")]


def numero(x):
    x = (x or "").strip()
    try:                                   # «< LD», «*» y vacíos quedan fuera
        return None if x.startswith("<") else float(x.replace(",", "."))
    except ValueError:
        return None


def muestras_dga(ev):
    """Muestras de laboratorio DGA aguas abajo de Junta Molina durante el evento, con Mn y SO4."""
    red = json.loads((RAIZ / "panel/analisis/data/red_cnr.json").read_text())
    km = {x["nombre"]: x["km_rio"] for x in red if x.get("rio") == "Mapocho" and x.get("km_rio") is not None}
    out = []
    with open(RAIZ / "data/dga_laboratorio/muestras.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            mn, so4, lugar = numero(r["mn"]), numero(r["so4"]), r["lugar"].lower()
            if mn is None or so4 is None or r["fecha"] < "2026-11-24":
                continue
            if r["ambito"] == "canal":
                n = next((v for k, v in CANALES.items() if k in lugar), None)
                d = n and dict(clave="canal " + n, lugar=n, km=km[n])
            else:
                pid = next((v for k, v in RIO.items() if k in lugar), None)
                d = pid and dict(clave=pid, lugar=pid, punto=pid)
            if d:
                out.append(dict(d, fecha=r["fecha"], hora=r["hora"], t_h=horas(ev.t0, r["fecha"], r["hora"]),
                                mn=mn, so4=so4, cu=numero(r["cu"])))
    return sorted(out, key=lambda m: m["t_h"])


def muestras_sma(ev, punto="RM-LA"):
    """(t_h, fecha, {par: valor}) de laboratorio SMA en `punto`, con hora."""
    por = {}
    with open(RAIZ / "data/sma/mediciones.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if r["punto"] == punto and r["parametro"] in ("mn", "so4") and r["indicador"] == "=" and r["grupo"] == "laboratorio" and r["hora"]:
                por.setdefault((r["fecha"], r["hora"]), {})[r["parametro"]] = float(r["valor"])
    return sorted((horas(ev.t0, f, h), f, v) for (f, h), v in por.items())


def D_LINEA(datos):
    """[(fecha_hora, Mn mg/L)] estimado desde la conductividad DGA en Los Almendros, como lo arma scripts/build.py."""
    return [(r[0], r[1]) for r in datos["dga_linea"]["mn"] if r[1]]


def _por_dia(f):
    g = {}
    with open(f, encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if r["q_m3s"]:
                g.setdefault(r["fecha_hora"][:10], []).append(float(r["q_m3s"]))
    return g


def punto_en_km(ev, km_nodo, clave, km):
    for t in ev.cfg["tramos"]:
        a, b = km_nodo[t["de"]], km_nodo[t["a"]]
        if a <= km < b:
            return {"id": clave, "tramo": t["id"], "fraccion": (km - a) / (b - a)}
    raise ValueError(f"km {km} fuera de la red")


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--miembros", type=int, default=20)
    ap.add_argument("--guardar", action="store_true")
    a = ap.parse_args()

    ev = Evento()
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    pa = {k: np.array(v, float) for k, v in cal["conjunto"].items()}
    M = len(pa["k_mn"])
    sel = np.unique(np.linspace(0, M - 1, min(a.miembros, M)).round().astype(int))
    m = len(sel)
    p = {k: v[sel] for k, v in pa.items()} | {k: np.full(m, v) for k, v in ev.cfg["fijos"].items()}
    datos = json.loads((RAIZ / "web/datos.json").read_text())["evento"]
    km_nodo = datos["km_nodo"]
    prensa = json.loads((RAIZ / "data/contraste_abajo.json").read_text())["filas"]

    por_id = {pc.get("punto_sma", pc.get("id")): pc for pc in ev.cfg["puntos_control"] + ev.cfg["puntos_sin_datos"]}
    ms, sma = muestras_dga(ev), muestras_sma(ev)
    puntos, col = [], {}
    def agregar(clave, pt):   # noqa: E306
        if clave not in col:
            col[clave] = len(puntos); puntos.append(pt)
    agregar("RM-LA", por_id["RM-LA"])
    for x in ms:
        agregar(x["clave"], por_id[x["punto"]] if "punto" in x else punto_en_km(ev, km_nodo, x["clave"], x["km"]))
    for r in prensa:
        agregar("prensa " + r["punto"], por_id[r["punto"]])

    imn, iso4 = ESPECIES.index("mn"), ESPECIES.index("so4")
    corridas = {"E4": p, "sin descarga": p | {k: 1e-9 * p[k] for k in SIN_DESCARGA},
                "k_mn = 0 bajo Junta Molina": p | {"k_mn_abajo": np.zeros(m)}}
    Y = {}
    for nombre, pp in corridas.items():
        print(f"simulando: {nombre} ({m} miembros)", flush=True)
        t, Y[nombre] = C.simular(ev, pp, m, None, puntos)          # (nt, puntos, miembros, especies)
    en = lambda nombre, clave, t_h, i: np.array([np.interp(t_h, t, Y[nombre][:, col[clave], j, i]) for j in range(m)])   # noqa: E731
    med = lambda v: float(np.median(v))   # noqa: E731

    # 1 y 2: muestras DGA
    filas = []
    for x in ms:
        mn, so4, mn0 = (en("E4", x["clave"], x["t_h"], i) for i in (imn, iso4, imn))
        f_mn, f_so4 = en("sin descarga", x["clave"], x["t_h"], imn), en("sin descarga", x["clave"], x["t_h"], iso4)
        mn_sp = en("k_mn = 0 bajo Junta Molina", x["clave"], x["t_h"], imn)
        exc = lambda mod, obs, f: (mod - f) / np.maximum(obs - f, 1e-9)   # noqa: E731
        filas.append(dict(lugar=x["lugar"], fecha=x["fecha"], hora=x["hora"], km=x.get("km"),
                          mn=x["mn"], mn_mod=med(mn), mn_fondo=med(f_mn), mn_sin_perdida=med(mn_sp),
                          so4=x["so4"], so4_mod=med(so4), so4_fondo=med(f_so4),
                          r_mn=med(mn / x["mn"]), r_so4=med(so4 / x["so4"]),
                          r_mn_exc=med(exc(mn, x["mn"], f_mn)), r_so4_exc=med(exc(so4, x["so4"], f_so4)),
                          r_mn_sin_perdida=med(mn_sp / x["mn"]), atipica=x["lugar"] in ATIPICAS))
        del mn0

    # 3: Junta Molina por período
    jm = []
    for etq, d0, d1 in PERIODOS:
        rr = {par: [] for par in ("mn", "so4")}
        for t_h, f, v in sma:
            if d0 <= f < d1:
                for par, i in (("mn", imn), ("so4", iso4)):
                    if par in v:
                        rr[par].append(med(en("E4", "RM-LA", t_h, i)) / v[par])
        jm.append(dict(periodo=etq, **{f"r_{k}": (float(np.exp(np.median(np.log(v)))) if v else None) for k, v in rr.items()},
                       n_mn=len(rr["mn"]), n_so4=len(rr["so4"])))

    # 4: prensa, rango del día
    pr = []
    for r in prensa:
        h0 = horas(ev.t0, r["fecha"], "00:00")
        dia = (t >= h0) & (t < h0 + 24)
        s = np.median(Y["E4"][dia, col["prensa " + r["punto"]], :, imn], axis=1)
        pr.append(dict(punto=r["punto"], fecha=r["fecha"], medido=r["medido"], minimo=float(s.min()),
                       mediana=float(np.median(s)), maximo=float(s.max()), r_max=float(s.max() / r["medido"]),
                       r_min=float(s.min() / r["medido"])))

    # 5: Los Almendros, Mn en línea (desde la conductividad) contra el modelo
    linea = {}
    for r in D_LINEA(datos):
        h = horas(ev.t0, *r[0].split("T"))
        if t[0] <= h <= t[-1]:
            linea.setdefault(r[0][:10], []).append(med(en("E4", "DGA-LA", h, imn)) / r[1])
    la = [dict(fecha=k, n=len(v), r_mn=float(np.exp(np.mean(np.log(v))))) for k, v in sorted(linea.items())]

    # 6: caudal bajo el Zanjón contra Rinconada de Maipú
    qd = lambda f: {k: float(np.median(v)) for k, v in _por_dia(RAIZ / "data/dga_linea" / f).items()}   # noqa: E731
    q_la, q_ri = qd("los_almendros.csv"), qd("rinconada_maipu.csv")
    ap = datos["modelo"]["aportes"]
    extra = sum(ap[k]["Q"] for k in ("C-ARR", "COL", "ZAN"))
    esc = float(np.median(p["escala_Q_LA"]))
    qq = [dict(fecha=k, rinconada=q_ri[k], modelo=q_la[k] * esc + extra) for k in sorted(q_ri)
          if k in q_la and q_la[k] > 0 and "2026-11-24" <= k <= "2026-12-23"]

    # salida
    print(f"\n{m} miembros del conjunto E4. Muestras DGA aguas abajo de Junta Molina (modelo / medido, mediana):")
    print(f"{'fecha':10s} {'h':5s} {'lugar':22s} {'Mn med':>7s} {'Mn mod':>7s} {'fondo':>6s} {'SO4 med':>8s} {'SO4 mod':>8s} {'fondo':>6s}"
          f" {'Mn':>6s} {'SO4':>6s} {'Mn exc':>7s} {'SO4 exc':>8s} {'Mn k=0':>7s}")
    for f in filas:
        print(f"{f['fecha']:10s} {f['hora']:5s} {f['lugar'][:22]:22s} {f['mn']:7.2f} {f['mn_mod']:7.2f} {f['mn_fondo']:6.2f} {f['so4']:8.1f} "
              f"{f['so4_mod']:8.1f} {f['so4_fondo']:6.1f} {f['r_mn']:6.2f} {f['r_so4']:6.2f} {f['r_mn_exc']:7.2f} {f['r_so4_exc']:8.2f} "
              f"{f['r_mn_sin_perdida']:7.2f}" + ("   (atípica)" if f["atipica"] else ""))
    gm = lambda v: float(np.exp(np.mean(np.log(np.clip(v, 1e-3, None)))))   # noqa: E731
    resumen = {}
    for etq, d0, d1 in (("canales 7-12", "2026-12-07", "2026-12-08"), ("canales 9-12", "2026-12-09", "2026-12-10")):
        b = [f for f in filas if d0 <= f["fecha"] < d1 and not f["atipica"]]
        resumen[etq] = {k: gm([f[k] for f in b]) for k in ("r_mn", "r_so4", "r_mn_exc", "r_so4_exc", "r_mn_sin_perdida")} | {"n": len(b)}
        print(f"{etq} (n={len(b)}, media geométrica): Mn ×{resumen[etq]['r_mn']:.2f}  SO4 ×{resumen[etq]['r_so4']:.2f}  "
              f"exceso Mn ×{resumen[etq]['r_mn_exc']:.2f}  exceso SO4 ×{resumen[etq]['r_so4_exc']:.2f}  Mn sin pérdida ×{resumen[etq]['r_mn_sin_perdida']:.2f}")
    print("\nJunta Molina (SMA laboratorio), modelo / medido, media geométrica por período:")
    for r in jm:
        print(f"  {r['periodo']:14s} Mn ×{r['r_mn'] or float('nan'):.2f} (n={r['n_mn']})   SO4 ×{r['r_so4'] or float('nan'):.2f} (n={r['n_so4']})")
    print("\nPrensa: Mn del modelo en el día de la muestra (mediana del conjunto), mg/L:")
    for r in pr:
        print(f"  {r['fecha']} {r['punto']:6s} medido {r['medido']:6.2f}  modelo mín {r['minimo']:6.2f}  mediana {r['mediana']:6.2f}  "
              f"máx {r['maximo']:6.2f}   máx/medido ×{r['r_max']:.2f}  mín/medido ×{r['r_min']:.2f}")
    print("\nLos Almendros: modelo / Mn estimado desde la conductividad DGA, media geométrica por día:")
    print("  " + "  ".join(f"{r['fecha'][5:]} ×{r['r_mn']:.2f}" for r in la))
    print(f"\nCaudal bajo el Zanjón, modelo (Los Almendros × {esc:.2f} + {extra:.1f} m³/s de aportes) / aforo DGA en Rinconada de Maipú:")
    print("  " + "  ".join(f"{r['fecha'][5:]} ×{r['modelo'] / r['rinconada']:.2f}" for r in qq))
    if a.guardar:
        dst = RAIZ / "data/experimentos/mn_abajo.json"
        dst.write_text(json.dumps(dict(miembros=sel.tolist(), muestras=filas, canales=resumen, junta_molina=jm, prensa=pr,
                                  los_almendros_linea=la, caudal_rinconada=qq),
                                  ensure_ascii=False, indent=1))
        print("->", dst)


if __name__ == "__main__":
    main()
