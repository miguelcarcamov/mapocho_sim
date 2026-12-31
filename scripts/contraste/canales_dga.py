"""El Mapocho bajo Los Almendros frente a muestras que no entraron ni en la calibración ni en el ajuste.

Muestras, todas de concentración total y con hora:
- laboratorio de la DGA en la bocatoma de doce canales (7 y 9-12) y en el río después de la junta con Las Hualtatas
  (17-12), data/dga_laboratorio/muestras.csv;
- canal Lo Aguirre, del 21 al 23-12 (ANAM por encargo de la SEREMI de Agricultura RM, Minutas Técnicas N°12 a 14 de
  ACHIPIA), data/achipia/canales_21_23dic.csv. Los canales Esperanza Bajo y Mallarauco de esas minutas quedan fuera: las
  bocatomas se cerraron el 19-12 (data/bocatomas_estado.csv) y su agua no siguió al río. El primero quedó seco el 23-12 y
  el segundo mantuvo cerca de 0,1 mg/L de Mn mientras el pulso pasaba por el río.

Cada muestra se compara con la mediana del modelo en ±1 h en el km del río donde está la bocatoma, según el catastro de la
CNR (panel/analisis/data/red_cnr.json). Supone que la muestra representa el agua que entra al canal.

El cobre viaja casi todo pegado a partículas, que decantan donde el agua se detiene. Las muestras en que ya decantó se
reconocen por su cociente Cu/Mn (riosim.observaciones.cobre_decantado). Las cifras se dan con todas y sin ellas.

También se compara el Cu del río antes del derrame con la mediana de noviembre a febrero de 2016 a 2025 en tres estaciones
de la DGA, el mismo criterio que usan los fondos del modelo.

    RIOSIM_NUCLEOS=8 uv run python scripts/contraste/canales_dga.py [--guardar]
"""
import csv
import json
import sys
from datetime import date
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import build                                          # noqa: E402
import calibrar as C                                  # noqa: E402
from riosim import calidad, dga                       # noqa: E402
from riosim.evento import Evento, horas               # noqa: E402
from riosim.observaciones import cobre_decantado      # noqa: E402
from riosim.red import ESPECIES                       # noqa: E402

CANALES = {"las mercedes": "Las Mercedes", "esperanza alto": "Esperanza Alto", "esperanza bajo": "Esperanza Bajo",
           "bombilla": "Bombilla", "tuc castillo": "TUC Castillo y Santa Cruz", "manresa": "Las Manresas",
           "san josé": "San José Dos", "lo aguirre": "Lo Aguirre", "paico": "El Paico", "san miguel": "San Miguel",
           "romero": "Romero", "chinihue": "TUC Chiñihue y Chacón"}
RIO = {"hualtatas": ("Mapocho después de Las Hualtatas", "HUA")}
FONDO = {"HUA": "05730060", "COL": "05730058", "ZAN": "05737020"}     # nodo del modelo: estación DGA justo aguas abajo
METALES = ("mn", "cu", "so4")


def numero(x):
    x = x.strip()
    return None if not x or x.startswith("<") or "*" in x else float(x.replace(",", "."))   # «*»: no informado


def muestras():
    out = []
    for r in csv.DictReader(open(RAIZ / "data/dga_laboratorio/muestras.csv", encoding="utf-8")):
        lugar = r["lugar"].lower()
        fuente = CANALES if r["ambito"] == "canal" else RIO
        donde = next((v for k, v in fuente.items() if k in lugar), None)
        if donde is None or r["fecha"] < "2026-11-26":
            continue
        nombre, nodo = donde if isinstance(donde, tuple) else (donde, None)
        out.append(dict(lugar=nombre, nodo=nodo, fecha=r["fecha"], hora=r["hora"], quien="DGA", **{p: numero(r[p]) for p in METALES}))
    lag = {}
    for r in csv.DictReader(open(RAIZ / "data/achipia/canales_21_23dic.csv", encoding="utf-8")):
        if r["lugar"] == "Canal Lo Aguirre (LAG)" and r["parametro"] in METALES and r["fraccion"] != "disuelto" and r["hora"] and r["valor"]:
            lag.setdefault((r["fecha"], r["hora"]), {})[r["parametro"]] = float(r["valor"])
    out += [dict(lugar="Lo Aguirre", nodo=None, fecha=f, hora=h, quien="ACHIPIA", **{p: v.get(p) for p in METALES}) for (f, h), v in lag.items()]
    return sorted(out, key=lambda m: (m["fecha"], m["hora"]))


def kilometros(ev):
    """Km de cada nodo desde la descarga y de cada bocatoma sobre el cauce."""
    m = ev.modelo({k: np.atleast_1d(np.asarray(v, float)) for k, v in ev.cfg["fijos"].items()} | {
        k: np.atleast_1d(float(v)) for k, v in json.loads((RAIZ / "data/calibracion.json").read_text())["mejor"].items()}, lote=1)
    nodo, sale, n = {ev.cfg["nodo_descarga"]: 0.0}, {t["de"]: t for t in m["tramos"]}, ev.cfg["nodo_descarga"]
    while n in sale:
        nodo[sale[n]["a"]] = nodo[n] + sale[n]["largo_m"] / 1000
        n = sale[n]["a"]
    red = json.loads((RAIZ / "panel/analisis/data/red_cnr.json").read_text())
    return nodo, {x["nombre"]: x["km_rio"] for x in red if x.get("rio") == "Mapocho" and x.get("km_rio") is not None}


def punto_en_km(ev, nodo, clave, km):
    for t in ev.cfg["tramos"]:
        a, b = nodo[t["de"]], nodo[t["a"]]
        if a <= km < b:
            return dict(id=clave, tramo=t["id"], fraccion=(km - a) / (b - a))
    raise ValueError(f"km {km} fuera de la red")


def marcar(ms):
    for m, (c, abajo, si) in zip(ms, cobre_decantado(ms)):
        m.update(cociente=c, cociente_abajo=abajo, decantada=bool(si))
    return ms


def comparar(ev, conjunto, ms, puntos):
    M = len(conjunto["k_mn"])
    p = {**{k: np.full(M, v) for k, v in ev.cfg["fijos"].items()}, **conjunto}
    t, y = C.simular(ev, p, M, "MAI", puntos)
    ids, filas = [q["id"] for q in puntos], []
    for m in ms:
        h, j = horas(ev.t0, m["fecha"], m["hora"]), ids.index(m["lugar"])
        for e in METALES:
            if m[e]:
                z = np.median(y[(t >= h - 1) & (t <= h + 1)][:, j, :, ESPECIES.index(e)], axis=0)
                filas.append(dict(especie=e, lugar=m["lugar"], km=m["km"], fecha=m["fecha"], hora=m["hora"], quien=m["quien"], medido=m[e],
                                  modelo=[float(v) for v in np.percentile(z, [5, 50, 95])], decantada=bool(m["decantada"] and e == "cu")))
    fondo = {n: float(np.median(y[0][ids.index("fondo " + n), :, ESPECIES.index("cu")])) for n in FONDO}
    return dict(filas=filas, fondo_cu=fondo, resumen=resumen(filas))


def resumen(filas):
    """Por especie y grupo de muestras: n, sesgo (media geométrica de modelo/medido) y error típico (10^RMSE en log10)."""
    out = {}
    for e in METALES:
        for nombre, sel in (("todas", lambda f: True), ("sin_decantadas", lambda f: not f["decantada"]),
                            ("dga", lambda f: f["quien"] == "DGA" and not f["decantada"]), ("lo_aguirre", lambda f: f["quien"] == "ACHIPIA")):
            r = np.array([np.log10(f["modelo"][1] / f["medido"]) for f in filas if f["especie"] == e and sel(f)])
            out.setdefault(e, {})[nombre] = dict(n=len(r), sesgo=float(10 ** r.mean()), error=float(10 ** np.sqrt(np.mean(r ** 2))))
    return out


def fondo_historico():
    meds, _ = dga.lee(RAIZ / "data/dga_mapocho_alto.csv")
    out = {}
    for nodo, cod in FONDO.items():
        v, n = calidad.fondo(meds, cod, date(2016, 1, 1), date(2025, 12, 31), (11, 12, 1, 2))["cu"]
        out[nodo] = dict(estacion=cod, mediana=v, n=n)
    return out


def main():
    ev, ms = Evento(RAIZ), muestras()
    ev.cfg["horas"] = int(max(horas(ev.t0, m["fecha"], m["hora"]) for m in ms)) + 3
    nodo, km = kilometros(ev)
    for m in ms:
        m["km"] = nodo[m["nodo"]] if m["nodo"] else km[m["lugar"]]
    marcar(ms)
    puntos = [punto_en_km(ev, nodo, n, k) for n, k in dict((m["lugar"], m["km"]) for m in ms).items()]
    puntos += [punto_en_km(ev, nodo, "fondo " + n, nodo[n]) for n in FONDO]
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    conj = {k: np.asarray(v, float) for k, v in cal["conjunto"].items()}
    out = dict(huella=build.huella_calibracion(), fondo_dga=fondo_historico(),
               vigente=comparar(ev, conj, ms, puntos), sin_ajuste=comparar(ev, {k: v for k, v in conj.items() if not k.endswith("_bajo")}, ms, puntos),
               fuentes=dict(dga="DGA, Laboratorio Ambiental, informes de ensayo 407/26, 408/26 y 424/26", dga_url="https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental",
                            achipia="ACHIPIA, Minutas Técnicas N°12, 13 y 14 (22 y 23-12-2026)"))
    for f, g in zip(out["vigente"]["filas"], out["sin_ajuste"]["filas"]):
        print(f"{f['especie']:4}{f['fecha'][5:]} {f['hora']} {f['lugar'][:32]:32} km {f['km']:5.1f}  medido {f['medido']:8.3f}  sin ajuste {g['modelo'][1]:8.3f}  "
              f"con ajuste {f['modelo'][1]:8.3f} ({f['modelo'][0]:.3f} a {f['modelo'][2]:.3f}){'  decantada' if f['decantada'] else ''}")
    for e in METALES:
        for k in out["vigente"]["resumen"][e]:
            a, b = out["sin_ajuste"]["resumen"][e][k], out["vigente"]["resumen"][e][k]
            print(f"{e:4}{k:15} n={a['n']:2}  error ×{a['error']:.2f} → ×{b['error']:.2f}   sesgo ×{a['sesgo']:.2f} → ×{b['sesgo']:.2f}")
    for n, d in out["fondo_dga"].items():
        print(f"Cu antes del derrame bajo {n}: DGA {d['mediana']:.3f} (n={d['n']}), sin ajuste {out['sin_ajuste']['fondo_cu'][n]:.3f}, con ajuste {out['vigente']['fondo_cu'][n]:.3f}")
    if "--guardar" in sys.argv:
        (RAIZ / "data/contraste_canales_dga.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print("Guardado en data/contraste_canales_dga.json")


if __name__ == "__main__":
    main()
