"""Corre los escenarios de la red del Maipo y escribe web/red.json para el visor.

    python scripts/datos_sinteticos.py   # mientras no haya descarga DGA
    python scripts/run_red.py [ruta_csv_calidad]
"""
import base64, csv, json, sys
from datetime import date
from pathlib import Path
import numpy as np
from pyproj import Transformer

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from riosim.network import Red
from riosim.chemistry import ph_from_alk_dic, dic_from_ph_alk
from riosim.data import lee_largo, fondo, serie
from riosim.normas import NORMAS, rango, evalua_nsca

T_C = 15.0
CSV = sys.argv[1] if len(sys.argv) > 1 else "data/calidad_SINTETICA.csv"
SINTETICO = "SINTETICA" in CSV
DISP_KM = 1.0   # resolución de las celdas que se dibujan

cfg = json.loads(Path("data/red_maipo.json").read_text())
tr = Transformer.from_crs("EPSG:32719", "EPSG:4326", always_xy=True)
est = {}
for r in csv.DictReader(open("data/estaciones_nsca_maipo.csv")):
    lon, lat = tr.transform(float(r["utm_este"]), float(r["utm_norte"]))
    est[r["codigo"]] = dict(codigo=r["codigo"], cauce=r["cauce"], desc=r["descripcion"], lon=lon, lat=lat)
coords = {k: (v["lon"], v["lat"]) for k, v in est.items()}
for k, v in cfg["nodos"].items():
    if "lon" in v:
        coords[k] = (v["lon"], v["lat"])

# --- datos: fondo por estación y evaluación NSCA del último trienio
filas = lee_largo(CSV)
ultimo = max(r["fecha"] for r in filas)
trienio = (date(ultimo.year - 2, 1, 1), ultimo)
for k, e in est.items():
    f = fondo(filas, k, anios=3, hasta=ultimo)
    e["ph_fondo"], e["alk_fondo"] = f["ph"], f["alk_meq"]
    e["dic_fondo"] = dic_from_ph_alk(f["ph"], f["alk_meq"], T_C)
    vals = [v for _, v in serie(filas, k, "ph", *trienio)]
    e["nsca"] = evalua_nsca(vals, k)
    e["hist"] = [[d.isoformat()[:7], round(v, 2)] for d, v in serie(filas, k, "ph")]

red = Red(cfg, coords)
for t in red.tramos:
    print(f"{t.id:10s} L={t.largo/1000:6.1f} km  Q={t.Q:5.1f}  U={t.U:.2f} m/s  K={t.K:6.1f} m2/s")


def ph_tramo(t, a):
    e = est[t.fondo]
    return ph_from_alk_dic(e["alk_fondo"] - a, np.full_like(a, e["dic_fondo"]), T_C)


def submuestreo(t):
    m = max(2, int(round(t.largo / 1000 / DISP_KM)))
    idx = np.linspace(0, t.nx, m + 1).astype(int)
    return m, idx


def b64(arr):
    q = np.clip(np.round(arr * 20), 0, 255).astype(np.uint8)   # pH*20, 0.05 de resolución
    return base64.b64encode(q.tobytes()).decode()


def celda_estacion(k):
    for t in red.tramos:
        if t.de == k:
            return t.id, 0
    for t in red.tramos:
        if t.a == k:
            return t.id, -1


tramos_out = []
for t in red.tramos:
    m, idx = submuestreo(t)
    segs = []
    for j in range(m):
        a0, a1 = t.punto(j / m), t.punto((j + 1) / m)
        segs.append([round(a0[0], 4), round(a0[1], 4), round(a1[0], 4), round(a1[1], 4)])
    tramos_out.append(dict(id=t.id, rio=t.rio, Q=t.Q, U=round(t.U, 2), K=round(t.K, 1),
                           largo_km=round(t.largo / 1000, 1), segs=segs))

esc_out = []
for esc in cfg["escenarios"]:
    tiempos, a, info = red.simular(esc)
    th = tiempos / 3600
    campos = {}
    for t in red.tramos:
        ph = ph_tramo(t, a[t.id])
        m, idx = submuestreo(t)
        # mínimo de pH dentro de cada celda de dibujo
        disp = np.stack([ph[:, idx[j]:max(idx[j + 1], idx[j] + 1)].min(axis=1) for j in range(m)], axis=1)
        campos[t.id] = b64(disp)
    # series en estaciones y estadísticas frente a cada norma
    estac = {}
    for k in est:
        tid, i = celda_estacion(k)
        t = red.por_id[tid]
        s = ph_tramo(t, a[tid][:, i])
        drop = np.where(s < est[k]["ph_fondo"] - 0.1)[0]
        st = dict(serie=np.round(s, 2).tolist(), ph_min=round(float(s.min()), 2),
                  t_min=round(float(th[s.argmin()]), 2),
                  llegada=round(float(th[drop[0]]), 2) if len(drop) else None, fuera={})
        for nk in NORMAS:
            lo, hi = rango(nk, k)
            st["fuera"][nk] = round(float(((s < lo) | (s > hi)).sum() * (th[1] - th[0])), 2)
        estac[k] = st
    ts = red.por_id[esc["tramo"]]
    lonlat = ts.punto(esc["fraccion"])
    esc_out.append(dict(id=esc["id"], nombre=esc["nombre"], lon=lonlat[0], lat=lonlat[1],
                        toneladas=round(esc["eq"] * 49.04 / 1e6, 1), duracion_min=esc["duracion_min"],
                        t_h=np.round(th, 3).tolist(), campos=campos, estaciones=estac))
    print(esc["id"], {k: v["ph_min"] for k, v in estac.items()})

estaciones_out = [dict(codigo=k, cauce=e["cauce"], desc=e["desc"], lon=round(e["lon"], 4), lat=round(e["lat"], 4),
                       ph_fondo=round(e["ph_fondo"], 2), alk_fondo=round(e["alk_fondo"], 2), nsca=e["nsca"], hist=e["hist"])
                  for k, e in est.items()]
nodos_out = [dict(id=k, nombre=v["nombre"], lon=coords[k][0], lat=coords[k][1], tipo=v["tipo"])
             for k, v in cfg["nodos"].items() if "lon" in v]
normas_out = {k: dict(nombre=n["nombre"], tipo=n["tipo"],
                      rangos={e: rango(k, e) for e in est}) for k, n in NORMAS.items()}

out = dict(sintetico=SINTETICO, fuente_datos=CSV, trienio=[d.isoformat() for d in trienio],
           tramos=tramos_out, estaciones=estaciones_out, nodos=nodos_out, normas=normas_out,
           escenarios=esc_out)
Path("web").mkdir(exist_ok=True)
Path("web/red.json").write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
print("wrote web/red.json", Path("web/red.json").stat().st_size // 1024, "KB")
