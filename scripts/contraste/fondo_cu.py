"""El fondo de Cu aguas abajo de Los Almendros: ¿qué corrección reproduce mejor los datos? (#84, #70 paso 2)

El modelo aplica la pérdida solo al exceso sobre el fondo, así que el Cu natural del San Francisco y del Yerba
Loca baja al mar solo por dilución. La DGA histórica (sin derrame) lo ve caer mucho más rápido. Se prueban dos
correcciones, con el mecanismo `decaimiento_fondo` de riosim/red.py (un sumidero del fondo por tramo):

- A: el fondo de Cu se pierde con la misma constante que el exceso, desde Los Almendros (con el k_cu del miembro, o
  con su k_mn si el Cu se pierde como el Mn, como pide el contraste Cu/Mn de #70);
- B: una constante por tramo, ajustada para que el fondo llegue a la mediana histórica de la DGA al final del
  tramo (después del Hualtatas, del Colina, del Zanjón, del Cholqui y en Cabimbao).

Cada variante se corre con el k_cu del evento de E4 y con k_cu = k_mn. Se juzgan con lo que no entró en ninguna
calibración: el fondo antes del derrame contra la DGA histórica y las muestras de Cu de la DGA durante el evento
aguas abajo de Los Almendros (después del Hualtatas y las bocatomas de los canales).

    RIOSIM_NUCLEOS=8 uv run python scripts/contraste/fondo_cu.py [--miembros 20] [--guardar]
"""
import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ / "scripts" / "contraste")); sys.path.insert(0, str(RAIZ))
import calibrar as C                      # noqa: E402
import cobre_mn as CM                     # noqa: E402
from riosim.evento import Evento          # noqa: E402
from riosim.red import ESPECIES, Red      # noqa: E402

TRAMOS_ABAJO = ("map-2", "map-3", "mb-1", "mb-2", "mb-3", "my-1", "my-2", "my-3", "my-4")
# mediana DGA histórica de Cu total (data/dga_mapocho_alto.csv) al final de un grupo de tramos que comparten k
OBJETIVOS = [(("map-2", "map-3"), "HUA", 0.185, "05730060-4"),
             (("mb-1",), "COL", 0.071, "05730058-2"),
             (("mb-2", "mb-3"), "ZAN", 0.035, "05737020-3"),
             (("my-1",), "CHO", 0.01, "05740010-2"),
             (("my-2", "my-3", "my-4"), "CAB", 0.02, "05748001-7")]
ATIPICAS = ("canal Las Mercedes", "canal Las Manresas")    # no parecen agua del río en la bocatoma (#70)


def argumentos():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--miembros", type=int, default=20)
    ap.add_argument("--guardar", action="store_true")
    return ap.parse_args()


def fondo_permanente(ev, p) -> dict[str, float]:
    """Fondo de Cu en régimen permanente al final de cada tramo (un miembro), con el decaimiento_fondo vigente."""
    m = ev.modelo({k: np.atleast_1d(np.asarray(v, float)) for k, v in p.items()}, lote=1)
    red = Red(m)
    red._regimen(0)
    f, icu = {}, ESPECIES.index("cu")
    for t in red.orden:
        F, _ = red._entrada(t, f, -1, fondo=True)
        h = red.h[t["id"]]
        c = np.repeat((F / h["Q"][:, None])[:, :, None], h["nx"], axis=2)
        kf = red.kf_tramo[t["id"]]
        x = (np.arange(h["nx"]) + 0.5) * h["dx"]
        f[t["id"]] = c * np.exp(-kf[:, :, None] * x[None, None, :] / h["U"][:, None, None])
    return {t["id"]: float(f[t["id"]][0, icu, -1]) for t in red.orden}


def ajustar_b(ev, p) -> dict[str, dict]:
    """Variante B: k del fondo por grupo de tramos, de arriba abajo, para llegar a la mediana DGA (bisección en log k)."""
    ev.decaimiento_fondo = {}
    for tramos, nodo, objetivo, _ in OBJETIVOS:
        fin = next(t["id"] for t in ev.cfg["tramos"] if t["a"] == nodo)   # el tramo que llega a la estación
        f = lambda k: (ev.decaimiento_fondo.update({t: {"cu": k} for t in tramos}), fondo_permanente(ev, p)[fin])[1]   # noqa: E731
        if f(0.0) <= objetivo:
            ev.decaimiento_fondo.update({t: {"cu": 0.0} for t in tramos})
            continue
        lo, hi = -4.0, 1.5                                             # log10 k, 1/h
        for _ in range(40):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if f(10 ** mid) > objetivo else (lo, mid)
        ev.decaimiento_fondo.update({t: {"cu": 10 ** ((lo + hi) / 2)} for t in tramos})
    return dict(ev.decaimiento_fondo)


def main():
    a = argumentos()
    ev = Evento()
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    pa = {k: np.array(v, float) for k, v in cal["conjunto"].items()}
    for k in pa:
        pa[k][0] = cal["mejor"][k]
    M = len(pa["k_cu"])
    sel = np.unique(np.linspace(0, M - 1, min(a.miembros, M)).round().astype(int))
    pa = {k: v[sel] for k, v in pa.items()}
    m = len(sel)
    fijos = {k: np.full(m, v) for k, v in ev.cfg["fijos"].items()}
    rep = {k: float(np.median(v)) for k, v in pa.items()} | ev.cfg["fijos"]

    kb = ajustar_b(ev, rep)
    ev.decaimiento_fondo = None
    print("Variante B, k del fondo de Cu por tramo (1/h): " + ", ".join(f"{t} {v['cu']:.3g}" for t, v in kb.items()))
    variantes = {"actual": None,
                 "A: k_cu": {t: {"cu": "k_cu"} for t in TRAMOS_ABAJO},
                 "A: k_mn": {t: {"cu": "k_mn"} for t in TRAMOS_ABAJO},
                 "B: DGA": kb}

    # puntos: los de las muestras DGA del evento aguas abajo de Los Almendros, y los nodos con mediana histórica
    datos = json.loads((RAIZ / "web/datos.json").read_text())["evento"]
    km_nodo = datos["km_nodo"]
    ms = [x for x in CM.muestras_dga(ev) if x["clave"] != "DGA-LA"]
    por_id = {pc.get("punto_sma", pc.get("id")): pc for pc in ev.cfg["puntos_control"] + ev.cfg["puntos_sin_datos"]}
    puntos, col = [], {}
    for x in ms:
        if x["clave"] not in col:
            col[x["clave"]] = len(puntos)
            puntos.append(por_id[x["punto"]] if x["tipo"] == "rio" else CM.punto_en_km(ev, km_nodo, x["clave"], x["km"]))
    for _, nodo, _, _ in OBJETIVOS:
        tramo = next(t for t in ev.cfg["tramos"] if t["a"] == nodo)
        col["fin " + nodo] = len(puntos)
        puntos.append({"id": "fin " + nodo, "tramo": tramo["id"], "pos": "fin"})
    col["MAR"] = len(puntos)
    puntos.append(por_id["MAR"])

    icu, imn = ESPECIES.index("cu"), ESPECIES.index("mn")
    res = {}
    for nombre, dfondo in variantes.items():
        ev.decaimiento_fondo = dfondo
        for evento_k in ("E4", "k_cu = k_mn"):
            p = {**fijos, **pa}
            if evento_k != "E4":
                p = {**p, "k_cu": pa["k_mn"]}
            t, y = C.simular(ev, p, m, None, puntos)
            fondo = {n: float(np.median(y[0, col["fin " + n], :, icu])) for _, n, _, _ in OBJETIVOS}
            e_fondo = [math.log10(fondo[n] / v) for _, n, v, _ in OBJETIVOS]
            filas = []
            for x in ms:
                cu = np.array([np.interp(x["t_h"], t, y[:, col[x["clave"]], j, icu]) for j in range(m)])
                mn = np.array([np.interp(x["t_h"], t, y[:, col[x["clave"]], j, imn]) for j in range(m)])
                filas.append(dict(lugar=x["lugar"], fecha=x["fecha"], cu=x["cu"], mn=x["mn"],
                                  cu_mod=float(np.median(cu)), mn_mod=float(np.median(mn)),
                                  e_cu=float(np.median(np.log10(cu / x["cu"]))), e_mn=float(np.median(np.log10(mn / x["mn"]))),
                                  e_cociente=float(np.median(np.log10((cu / mn) / (x["cu"] / x["mn"]))))))
            buenas = [f for f in filas if f["lugar"] not in ATIPICAS]
            rms = lambda v: float(np.sqrt(np.mean(np.square(v))))   # noqa: E731
            mar = y[:, col["MAR"], :, icu]
            res[(nombre, evento_k)] = dict(fondo=fondo, rmse_fondo=rms(e_fondo),
                                           rmse_cu=rms([f["e_cu"] for f in buenas]), sesgo_cu=float(np.mean([f["e_cu"] for f in buenas])),
                                           rmse_mn=rms([f["e_mn"] for f in buenas]), sesgo_mn=float(np.mean([f["e_mn"] for f in buenas])),
                                           rmse_cociente=rms([f["e_cociente"] for f in buenas]),
                                           rmse_cu_todas=rms([f["e_cu"] for f in filas]),
                                           max_cu_mar=float(np.median(mar.max(axis=0))), filas=filas)
            print(f"  {nombre} / {evento_k}: listo", flush=True)
    ev.decaimiento_fondo = None

    hist = {n: v for _, n, v, _ in OBJETIVOS}
    print(f"\n{m} miembros. Fondo de Cu antes del derrame (mg/L, final del tramo) contra la mediana DGA histórica:")
    print(f"{'':24s}" + "".join(f"{n:>8s}" for n in hist) + "   RMSE log10")
    print(f"{'DGA histórica':24s}" + "".join(f"{v:8.3f}" for v in hist.values()))
    for nombre in variantes:
        r = res[(nombre, "E4")]
        print(f"{nombre:24s}" + "".join(f"{r['fondo'][n]:8.3f}" for n in hist) + f"   {r['rmse_fondo']:.2f}")
    print("\nMuestras DGA del evento aguas abajo de Los Almendros (sin Las Mercedes ni Las Manresas): error log10 del modelo")
    print(f"{'fondo':12s} {'k_cu del evento':16s} {'RMSE Cu':>8s} {'sesgo Cu':>9s} {'RMSE Mn':>8s} {'sesgo Mn':>9s} {'RMSE Cu/Mn':>11s} "
          f"{'RMSE Cu (todas)':>16s} {'máx Cu mar':>11s}")
    for (nombre, ek), r in res.items():
        print(f"{nombre:12s} {ek:16s} {r['rmse_cu']:8.3f} {r['sesgo_cu']:+9.3f} {r['rmse_mn']:8.3f} {r['sesgo_mn']:+9.3f} {r['rmse_cociente']:11.3f} "
              f"{r['rmse_cu_todas']:16.3f} {r['max_cu_mar']:11.3f}")
    print("\nMn por muestra (no depende del fondo de Cu; k_mn del miembro):")
    for f in res[("actual", "E4")]["filas"]:
        print(f"{f['fecha']:10s} {f['lugar'][:26]:26s} medido {f['mn']:7.3f}  modelo {f['mn_mod']:7.3f}")
    print("\nPor muestra (Cu medido y modelo, mg/L):")
    claves = list(res)
    print(f"{'fecha':10s} {'lugar':26s} {'medido':>7s}" + "".join(f" {n[:8]}/{ek[:4]:>4s}" for n, ek in claves))
    for i, f in enumerate(res[claves[0]]["filas"]):
        print(f"{f['fecha']:10s} {f['lugar'][:26]:26s} {f['cu']:7.3f}" + "".join(f" {res[c]['filas'][i]['cu_mod']:13.3f}" for c in claves))
    if a.guardar:
        dst = RAIZ / "data/experimentos/fondo_cu.json"
        dst.write_text(json.dumps(dict(miembros=sel.tolist(), objetivos=[dict(tramos=list(t), nodo=n, cu=v, estacion=e) for t, n, v, e in OBJETIVOS],
                                       k_fondo_b={t: v["cu"] for t, v in kb.items()},
                                       variantes={f"{n} | {ek}": r for (n, ek), r in res.items()}), ensure_ascii=False, indent=1) + "\n")
        print(f"\n-> {dst.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
