"""Construye la página: datos DGA + modelo + fuentes -> web/datos.json -> web/index.html.

    uv run python scripts/build.py

Determinista: con las mismas entradas produce exactamente los mismos
archivos (no guarda la hora de construcción; sí el hash de cada entrada,
las versiones de las librerías y el commit de git).
"""
import hashlib
import json
import subprocess
import sys
from datetime import date
from importlib.metadata import version
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ))

from riosim import dga, normas                       # noqa: E402
from riosim.calidad import fondo                     # noqa: E402
from riosim.quimica import alk_dic_desde_ph_pco2      # noqa: E402
from riosim.red import Red, largo_m                  # noqa: E402

ENTRADAS = ["data/dga_mapocho_alto.csv", "data/dga_mapocho_alto.meta.json", "data/los_bronces.json",
            "web/plantilla.html", "web/riosim.js"]
BANDERA = {"": 0, "=": 0, "<": 1, ">": 3, "D": 4}    # 2 = marcado por control de calidad


def sha(p):
    return hashlib.sha256((RAIZ / p).read_bytes()).hexdigest()


def git_commit():
    try:
        c = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=RAIZ, capture_output=True, text=True, check=True).stdout.strip()
        sucio = subprocess.run(["git", "status", "--porcelain", "--", *ENTRADAS, "riosim", "scripts"], cwd=RAIZ,
                               capture_output=True, text=True).stdout.strip()
        return c + ("+cambios" if sucio else "")
    except (OSError, subprocess.CalledProcessError):
        return "sin git"


def construir_modelo(cfg, est, meds):
    nodos = {}
    for k, n in cfg["nodos"].items():
        e = est[n["codigo"]]
        nodos[k] = dict(lon=round(e["lon"], 5), lat=round(e["lat"], 5), z=e["z"], nombre=n["nombre"], corto=n["corto"],
                        tipo=n["tipo"], codigo=n["codigo"], nota=n.get("nota", ""))
    tramos = []
    for t in cfg["tramos"]:
        coords = [[nodos[t["de"]]["lon"], nodos[t["de"]]["lat"]], [nodos[t["a"]]["lon"], nodos[t["a"]]["lat"]]]
        L = largo_m(coords, cfg["sinuosidad"])
        S = max((nodos[t["de"]]["z"] - nodos[t["a"]]["z"]) / L, 1e-4)
        tramos.append(dict(id=t["id"], rio=t["rio"], de=t["de"], a=t["a"], coords=coords,
                           largo_m=round(L, 1), pendiente=round(S, 6)))
    # composición de fondo de cada aporte desde la estación DGA indicada
    aportes, fondos = {}, {}
    T = cfg["temperatura_c"]
    for nodo, a in cfg["aportes"].items():
        c = a["estacion_fondo"]
        ultima = max(m.fecha for m in meds if m.codigo == c)
        desde = date(ultima.year - cfg["fondo"]["anios"] + 1, 1, 1)
        f = fondo(meds, c, desde, ultima, meses=set(cfg["fondo"]["meses"]))
        if f["ph"][0] is None:
            raise SystemExit(f"Sin datos de pH en {c} para el fondo de {nodo}")
        ph = f["ph"][0]
        alk, dic = alk_dic_desde_ph_pco2(ph, 10 ** cfg["fondo"]["log10_pco2_atm"], T)
        compo = dict(alk=round(alk, 4), dic=round(dic, 4),
                     mn=round(f["mn"][0] or 0.0, 4), cu=round(f["cu"][0] or 0.0, 4), so4=round(f["so4"][0] or 0.0, 2))
        aportes[nodo] = dict(Q=a["Q"], comp=compo)
        fondos[nodo] = dict(nombre=a["nombre"], estacion=c, desde=desde.isoformat(), hasta=ultima.isoformat(),
                            ph=round(ph, 2), n={k: v[1] for k, v in f.items()},
                            alk_medida=round(f["alk"][0], 3) if f["alk"][0] is not None else None,
                            sin_dato=[k for k in ("mn", "cu", "so4") if f[k][0] is None], **compo)
    modelo = dict(nodos=nodos, tramos=tramos, aportes=aportes, sinuosidad=cfg["sinuosidad"], dx=cfg["dx"],
                  temperatura_c=T, horas=48, salida_min=10)
    Red(dict(modelo, descarga=None))     # valida la topología y los caudales
    return modelo, fondos


def series(meds, est):
    out = {}
    for c, e in sorted(est.items()):
        s = {}
        for p in normas.PARAMETROS:
            v = [m for m in meds if m.codigo == c and m.parametro == p and m.fraccion in ("", "total")]
            if v:
                s[p] = [[m.fecha.isoformat(), m.valor, 2 if m.qc else BANDERA.get(m.indicador, 4)] for m in v]
        qc = [dict(fecha=m.fecha.isoformat(), parametro=m.parametro, valor=m.valor, motivo=m.qc)
              for m in meds if m.codigo == c and m.qc]
        fechas = [m.fecha for m in meds if m.codigo == c]
        out[c] = dict(codigo=c, nombre=e["nombre"].title().replace(" De ", " de ").replace(" En ", " en "),
                      lat=round(e["lat"], 5), lon=round(e["lon"], 5), z=e["z"],
                      desde=min(fechas).isoformat() if fechas else None,
                      hasta=max(fechas).isoformat() if fechas else None, series=s, qc=qc)
    return out


def main():
    cfg = json.loads((RAIZ / "data/los_bronces.json").read_text())
    meta_dga = json.loads((RAIZ / "data/dga_mapocho_alto.meta.json").read_text())
    meds, est = dga.lee(RAIZ / "data/dga_mapocho_alto.csv")
    modelo, fondos = construir_modelo(cfg, est, meds)
    datos = dict(
        modelo=modelo, fondos=fondos, puntos=cfg["puntos"], presets=cfg["presets"],
        descarga_por_defecto=cfg["descarga_por_defecto"], nodo_descarga="DESC",
        estaciones=series(meds, est), umbrales=normas.UMBRALES, parametros=normas.PARAMETROS,
        cronologia=cfg["cronologia"], referencias=cfg["referencias"], mediciones_prensa=cfg["mediciones_prensa"],
        notas=dict(red=cfg["_nota"], caudales=cfg["_nota_caudales"], fondo=cfg["fondo"]["_nota"]),
        procedencia=dict(
            dga=meta_dga, ultima_medicion=max(m.fecha for m in meds).isoformat(),
            entradas={p: sha(p)[:16] for p in ENTRADAS}, commit=git_commit(),
            versiones=dict(python=sys.version.split()[0], numpy=version("numpy"), pyproj=version("pyproj")),
            riosim=version("riosim") if _instalado() else "local"),
    )
    js = json.dumps(datos, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    (RAIZ / "web/datos.json").write_text(js)
    html = (RAIZ / "web/plantilla.html").read_text()
    html = html.replace("/*__RIOSIM__*/", (RAIZ / "web/riosim.js").read_text()).replace("__DATOS__", js)
    (RAIZ / "web/index.html").write_text(html)
    print(f"web/datos.json ({len(js) // 1024} KB), web/index.html; última medición DGA {datos['procedencia']['ultima_medicion']}")
    for k, f in fondos.items():
        print(f"  fondo {k:6s} {f['estacion']}  pH {f['ph']}  alk {f['alk']} (medida {f['alk_medida']}) meq/L  Mn {f['mn']}  Cu {f['cu']}  SO4 {f['so4']}  n={f['n']}")


def _instalado():
    try:
        version("riosim")
        return True
    except Exception:
        return False


if __name__ == "__main__":
    main()
