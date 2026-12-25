"""¿Cuánto cobre se pierde aguas abajo de Junta Molina? Contraste con el cociente Cu/Mn del laboratorio DGA (#70).

El laboratorio de la DGA midió Cu y Mn en la misma muestra en Los Almendros, después de la junta con el
Hualtatas y en la bocatoma de once canales del Mapocho. Ninguna de esas muestras entra en la calibración
publicada. El cociente Cu/Mn en exceso sobre el fondo no depende del caudal ni de la dilución con agua limpia:
cambia solo si el cobre y el manganeso se pierden distinto en el camino. Si ambos decaen como en el modelo,

    R_muestra = R_origen · exp(−(k_cu − k_mn) · τ)

con R_origen el cociente que tenía esa agua al pasar por Junta Molina y τ el tiempo de viaje desde ahí.

- R_origen sale de los datos: las muestras de la SMA en Junta Molina (RM-LA), con Cu y Mn en la misma botella,
  interpoladas a la hora en que pasó esa agua. Junto al valor interpolado se da el rango de lo medido en las
  12 h alrededor, porque la SMA muestrea una o dos veces al día y el cociente cambia dentro del día.
- El modelo aporta solo dos cosas, con miembros del conjunto publicado:
  - τ: se sueltan pulsos de un trazador conservativo en la descarga cada 2 h; el desfase entre el centroide
    de cada pulso en Junta Molina y en el punto de la muestra es el tiempo de viaje del agua que llega a esa hora;
  - el fondo de Cu y Mn en cada punto (el modelo sin descarga), que se resta antes de dividir. Más abajo el Mn
    ronda 0,5–1 mg/L y el fondo pesa.

Da Δk = k_cu − k_mn = −ln(R_muestra / R_origen) / τ y, con el k_mn del miembro, el k_cu que piden los datos.

    RIOSIM_NUCLEOS=8 uv run python scripts/contraste/cobre_mn.py                # solo lo imprime
    RIOSIM_NUCLEOS=8 uv run python scripts/contraste/cobre_mn.py --guardar      # y data/experimentos/contraste_cu_mn.json

Supuestos y límites:
- Canales: la muestra se toma en la bocatoma o cerca, y dentro del canal no se pierde metal.
- Los dos laboratorios (SMA en RM-LA y DGA aguas abajo) miden lo mismo. Los Almendros está a 6 km de Junta
  Molina (τ ≈ 1–2 h): esas muestras de la DGA prueban este supuesto, porque ahí el cociente no debería cambiar.
- Canal Chinihue: el catastro de la CNR no trae su bocatoma, así que queda fuera.
"""
import argparse
import csv
import json
import math
import os
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
from riosim import inversa as I           # noqa: E402
from riosim.evento import Evento, horas   # noqa: E402
from riosim.red import ESPECIES           # noqa: E402

NUCLEOS = int(os.environ.get("RIOSIM_NUCLEOS", 0)) or (os.cpu_count() or 1)
PASO_PULSO_H = 2
VENTANA_ORIGEN_H = 12
# la DGA nombra los canales así; el km del cauce sale del catastro de la CNR (panel/analisis/data/red_cnr.json)
CANALES = {"las mercedes": "Las Mercedes", "esperanza alto": "Esperanza Alto", "esperanza bajo": "Esperanza Bajo",
           "bombilla": "Bombilla", "tuc castillo": "TUC Castillo y Santa Cruz", "manresa": "Las Manresas",
           "san josé": "San José Dos", "lo aguirre": "Lo Aguirre", "paico": "El Paico", "san miguel": "San Miguel",
           "romero": "Romero"}
RIO = {"los almendros": ("DGA-LA", "Los Almendros"), "junta con estero h": ("HUA", "después del Hualtatas")}
ORIGEN = "RM-LA"


def argumentos():
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--miembros", type=int, default=10, help="miembros del conjunto publicado, repartidos")
    ap.add_argument("--guardar", action="store_true")
    return ap.parse_args()


def numero(x: str) -> float | None:
    x = x.strip()
    return None if not x or x.startswith("<") else float(x.replace(",", "."))


def muestras_dga(ev) -> list[dict]:
    """Las muestras de la DGA aguas abajo de Junta Molina con Cu y Mn sobre el límite de detección."""
    red = json.loads((RAIZ / "panel/analisis/data/red_cnr.json").read_text())
    km = {x["nombre"]: x["km_rio"] for x in red if x.get("rio") == "Mapocho" and x.get("km_rio") is not None}
    out = []
    with open(RAIZ / "data/dga_laboratorio/muestras.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            cu, mn, lugar = numero(r["cu"]), numero(r["mn"]), r["lugar"].lower()
            if cu is None or mn is None:
                continue
            if r["ambito"] == "canal":
                nombre = next((v for k, v in CANALES.items() if k in lugar), None)
                donde = nombre and {"tipo": "canal", "clave": f"canal {nombre}", "lugar": f"canal {nombre}", "km": km[nombre]}
            else:
                pid = next((v for k, v in RIO.items() if k in lugar), None)
                donde = pid and {"tipo": "rio", "clave": pid[0], "lugar": pid[1], "punto": pid[0]}
            if donde:
                out.append({**donde, "fecha": r["fecha"], "hora": r["hora"], "t_h": horas(ev.t0, r["fecha"], r["hora"]),
                            "cu": cu, "mn": mn, "informe": r["informe"]})
    return sorted(out, key=lambda m: m["t_h"])


def muestras_origen(ev) -> list[tuple[float, float, float]]:
    """(t_h, Cu, Mn) de las muestras de laboratorio de la SMA en Junta Molina, con los dos en la misma botella."""
    por = {}
    with open(RAIZ / "data/sma/mediciones.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if (r["punto"] == ORIGEN and r["parametro"] in ("cu", "mn") and r["indicador"] == "="
                    and r["grupo"] == "laboratorio" and r["hora"]):
                por.setdefault((r["fecha"], r["hora"]), {})[r["parametro"]] = float(r["valor"])
    return sorted((horas(ev.t0, f, h), v["cu"], v["mn"]) for (f, h), v in por.items() if len(v) == 2)


def punto_en_km(ev, km_nodo, clave, km):
    """Un punto del modelo a `km` del cauce: el tramo que lo contiene y la fracción de su largo."""
    for t in ev.cfg["tramos"]:
        a, b = km_nodo[t["de"]], km_nodo[t["a"]]
        if a <= km < b:
            return {"id": clave, "tramo": t["id"], "fraccion": (km - a) / (b - a)}
    raise ValueError(f"km {km} fuera de la red")


def centroides(t, c):
    """Hora del centroide de cada pulso: c es (nt, pulsos)."""
    m = np.clip(c, 0, None)
    return (t[:, None] * m).sum(axis=0) / np.maximum(m.sum(axis=0), 1e-30)


class Miembro:
    """Tiempo de viaje desde Junta Molina y fondo en cada punto, para un miembro del conjunto publicado."""

    def __init__(self, ev, p, puntos):
        p0 = {**p, "k_mn": 0.0, "k_cu": 0.0, **({"k_mn_abajo": 0.0} if "k_mn_abajo" in p else {})}   # trazador conservativo
        self.tr = I.Transporte(ev, p0, puntos, hasta=None, nucleos=NUCLEOS)
        self.fondo = self.tr.sin_descarga()[:, :, 0, :]                       # (nt, npuntos, especies)
        self.t = self.tr.t
        activas = np.flatnonzero(self.tr.q_hid > 0)
        h_pulso = activas[::PASO_PULSO_H]
        S = np.zeros((self.tr.horas, len(h_pulso)))
        S[h_pulso, np.arange(len(h_pulso))] = 1.0
        y = self.tr.respuesta({"mn": S})[:, :, :, ESPECIES.index("mn")]       # (nt, npuntos, pulsos)
        self.cen = np.stack([centroides(self.t, y[:, j, :]) for j in range(y.shape[1])])   # (npuntos, pulsos)

    def salida_y_viaje(self, j_origen, j, t_llega):
        """Hora en que pasó por el origen el agua que llega a j a las t_llega, y el tiempo de viaje."""
        a, b = self.cen[j_origen], self.cen[j]
        ok = np.isfinite(a) & np.isfinite(b) & (b > a)
        orden = np.argsort(b[ok])
        sale = float(np.interp(t_llega, b[ok][orden], a[ok][orden]))
        return sale, t_llega - sale

    def fondo_en(self, j, t_h, especie):
        return float(np.interp(t_h, self.t, self.fondo[:, j, ESPECIES.index(especie)]))


def main():
    a = argumentos()
    ev = Evento()
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    pa = {k: np.array(v, float) for k, v in cal["conjunto"].items()}
    for k in pa:
        pa[k][0] = cal["mejor"][k]
    M = len(pa["k_cu"])
    sel = np.unique(np.linspace(0, M - 1, min(a.miembros, M)).round().astype(int))
    datos = json.loads((RAIZ / "web/datos.json").read_text())["evento"]    # km que calcula scripts/build.py
    km_nodo, km_punto = datos["km_nodo"], {pp["id"]: pp["km"] for pp in datos["puntos"]}

    ms, orig = muestras_dga(ev), muestras_origen(ev)
    por_id = {pc.get("punto_sma", pc.get("id")): pc for pc in ev.cfg["puntos_control"] + ev.cfg["puntos_sin_datos"]}
    puntos, col = [por_id[ORIGEN]], {ORIGEN: 0}
    for x in ms:
        if x["clave"] not in col:
            col[x["clave"]] = len(puntos)
            puntos.append(por_id[x["punto"]] if x["tipo"] == "rio" else punto_en_km(ev, km_nodo, x["clave"], x["km"]))
        x["km"] = x.get("km", km_punto.get(x.get("punto")))

    res = {i: [] for i in range(len(ms))}
    for n, m in enumerate(sel):
        p = {k: float(v[m]) for k, v in pa.items()} | ev.cfg["fijos"]
        mb = Miembro(ev, p, puntos)
        tt_tot = np.array([t for t, _, _ in orig])
        rr_tot = np.array([cu / mn for _, cu, mn in orig])
        r_o = [((cu - mb.fondo_en(0, t, "cu")) / (mn - mb.fondo_en(0, t, "mn")), t) for t, cu, mn in orig]
        rr = np.array([r for r, _ in r_o if r > 0])
        tt = np.array([t for r, t in r_o if r > 0])
        for i, x in enumerate(ms):
            j = col[x["clave"]]
            sale, tau = mb.salida_y_viaje(0, j, x["t_h"])
            exc = {e: x[e] - mb.fondo_en(j, x["t_h"], e) for e in ("cu", "mn")}
            r_ori = float(np.exp(np.interp(sale, tt, np.log(rr))))
            cerca = rr[np.abs(tt - sale) <= VENTANA_ORIGEN_H]
            r_mu = exc["cu"] / exc["mn"] if exc["mn"] > 0 and exc["cu"] > 0 else np.nan
            dk = -math.log(r_mu / r_ori) / tau if np.isfinite(r_mu) and tau > 0 else np.nan
            # total, sin restar fondo: lo que propone #70; sirve mientras el exceso domine sobre el fondo real
            r_ori_tot = float(np.exp(np.interp(sale, tt_tot, np.log(rr_tot))))
            cerca_tot = rr_tot[np.abs(tt_tot - sale) <= VENTANA_ORIGEN_H]
            dk_tot = -math.log((x["cu"] / x["mn"]) / r_ori_tot) / tau if tau > 0 else np.nan
            res[i].append({"r_ori_tot": r_ori_tot, "dk_tot": dk_tot, "k_cu_tot": p["k_mn"] + dk_tot,
                           "r_min_tot": float(cerca_tot.min()) if len(cerca_tot) else np.nan,
                           "r_max_tot": float(cerca_tot.max()) if len(cerca_tot) else np.nan, "tau": tau, "sale": sale, "r_ori": r_ori, "r_min": float(cerca.min()) if len(cerca) else np.nan,
                           "r_max": float(cerca.max()) if len(cerca) else np.nan, "r_mu": r_mu, "dk": dk,
                           "k_cu": p["k_mn"] + dk, "fondo_mn": x["mn"] - exc["mn"], "fondo_cu": x["cu"] - exc["cu"]})
        print(f"  miembro {n + 1}/{len(sel)}", flush=True)

    q = lambda v: np.nanpercentile(np.asarray(v, float), [5, 50, 95])   # noqa: E731
    med = lambda r, k: float(np.nanmedian([z[k] for z in r]))           # noqa: E731
    print("\nCu/Mn de la DGA aguas abajo contra el de la SMA en Junta Molina a la hora en que pasó esa agua (τ del modelo).")
    print(f"{len(sel)} miembros; k_mn mediana {np.median(pa['k_mn'][sel]):.3f} /h, k_cu publicado {np.median(pa['k_cu']):.4f} /h.")
    print("Total: sin restar fondo. Exceso: restando el fondo del modelo (ver el fondo de Cu: el modelo lo lleva sin pérdida).\n")
    print(f"{'fecha':10s} {'hora':5s} {'lugar':26s} {'km':>5s} {'τ h':>5s} {'Cu/Mn':>6s} {'origen':>6s} {'[±12 h]':>11s} {'f':>5s} "
          f"{'Δk /h':>7s} | {'fondo Cu':>8s} {'f exceso':>8s}")
    filas = []
    for i, x in enumerate(ms):
        r = res[i]
        tau, dk, dk_tot, k_tot = (q([z[k] for z in r]) for k in ("tau", "dk", "dk_tot", "k_cu_tot"))
        r_mu, r_ori, r_ori_tot = (med(r, k) for k in ("r_mu", "r_ori", "r_ori_tot"))
        rmin, rmax = med(r, "r_min_tot"), med(r, "r_max_tot")
        c = x["cu"] / x["mn"]
        f, f_exc = c / r_ori_tot, r_mu / r_ori
        print(f"{x['fecha']:10s} {x['hora']:5s} {x['lugar'][:26]:26s} {x['km']:5.1f} {tau[1]:5.1f} {c:6.3f} {r_ori_tot:6.3f} "
              f"[{rmin:.2f}–{rmax:.2f}] {f:5.2f} {dk_tot[1]:+7.3f} | {med(r, 'fondo_cu'):8.3f} {f_exc:8.2f}")
        filas.append({"fecha": x["fecha"], "hora": x["hora"], "lugar": x["lugar"], "tipo": x["tipo"], "km": round(float(x["km"]), 2),
                      "informe": x["informe"], "cu": x["cu"], "mn": x["mn"], "cociente": round(c, 4),
                      "tau_h": [round(float(v), 2) for v in tau],
                      "total": {"origen": round(r_ori_tot, 4), "origen_12h": [round(rmin, 4), round(rmax, 4)], "f": round(f, 4),
                                "dk": [round(float(v), 4) for v in dk_tot], "k_cu": [round(float(v), 4) for v in k_tot]},
                      "exceso": {"fondo_mn": round(med(r, "fondo_mn"), 4), "fondo_cu": round(med(r, "fondo_cu"), 4),
                                 "cociente": round(r_mu, 4), "origen": round(r_ori, 4), "f": round(f_exc, 4),
                                 "dk": [round(float(v), 4) for v in dk]}})
    if a.guardar:
        dst = RAIZ / "data/experimentos/contraste_cu_mn.json"
        dst.write_text(json.dumps({"calibracion": "data/calibracion.json", "miembros": sel.tolist(), "origen": ORIGEN,
                                   "paso_pulso_h": PASO_PULSO_H, "muestras": filas}, ensure_ascii=False, indent=1) + "\n")
        print(f"\n-> {dst.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
