"""Comprobaciones numéricas del modelo vigente y su error frente a datos usados y no usados.

Con la simulación representativa de data/calibracion.json:
1. Balance: la masa que entra, sin pérdidas, tiene que llegar al mar o seguir en el río al terminar.
2. Convergencia: celdas de 200 m en vez de 400 y un paso de tiempo de la mitad.
3. Casos extremos: sin descarga no hay exceso; con cinco veces la descarga, el exceso crece casi cinco veces. Con diez veces, el
   caudal vertido no cabe en el que midió la DGA en Los Almendros y el modelo rechaza el caso.
4. Sensibilidad: cada parámetro sube y baja un 20 % por separado. El caudal en Los Almendros, un 10 %, por la misma razón.
Con la mediana del conjunto:
5. Error en las muestras de la SMA (calibración) y en los máximos diarios de San Enrique del 25-11 al 20-12, que publicó
   el Observatorio Ciudadano desde el Reporte Mapocho y que no entraron en la calibración ni en los ajustes.

    uv run python scripts/contraste/verificacion_numerica.py   # imprime y escribe data/verificacion_numerica.json
"""
import json
import sys
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))
import build                                    # noqa: E402
import calibrar as C                            # noqa: E402
from riosim.evento import Evento                # noqa: E402
from riosim.red import Red                      # noqa: E402

SENS = {"factor": "Descarga informada", "residual_Q": "Aporte residual", "k_mn": "Pérdida de Mn", "k_cu_bajo": "Pérdida de Cu en el Mapocho bajo",
        "fU": "Velocidad hasta Los Almendros", "fU_bajo": "Velocidad del Mapocho bajo", "Q_zan": "Caudal del Zanjón de la Aguada", "escala_Q_LA": "Caudal en Los Almendros",
        "cierre_tau_h": "Decaimiento tras el cese"}
VARIACION = {"escala_Q_LA": 0.10}            # el resto, 0.20
CAUDALES = ("factor", "factor_pls", "rebalse_Q", "no_informada_Q", "residual_Q")


def corrida(ev, P):
    """Masa de exceso que pasa al mar (kg) y máximo de exceso en Santiago y la desembocadura, por combinación."""
    n = len(next(iter(P.values())))
    pts = [q for q in ev.cfg["puntos_sin_datos"] if q.get("id") in ("PFA", "MAR")]
    pts = [dict(q, punto_sma=q.get("punto_sma", q["id"])) for q in pts]
    t, y = C.simular(ev, P, n, None, pts)
    _, y0 = C.simular(ev, P, n, None, pts, sin_descarga=True)
    m = ev.modelo(P, lote=n)
    q = np.asarray(C.caudal_en(Red(m), next(x["id"] for x in m["tramos"] if x["a"] == "MAR"), t), float).reshape(len(t), -1)
    dt = float(np.median(np.diff(t))) * 3600
    j = [p["punto_sma"] for p in pts]
    e = y - y0
    kg = {s: (np.maximum(e[:, j.index("MAR"), :, C.ESPECIES.index(s)], 0) * q).sum(axis=0) * dt / 1000 for s in ("mn", "cu")}
    pico = {p: e[:, j.index(p), :, C.ESPECIES.index("mn")].max(axis=0) for p in j}
    ex = {p: e[-1, j.index(p), :, C.ESPECIES.index("mn")] for p in j}
    return kg, pico, ex, float(np.abs(e).max())


def main():
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    ev = Evento(RAIZ)
    base = {**ev.cfg["fijos"], **cal["representativo"]["parametros"]}
    lote = lambda casos: {k: np.array([c.get(k, base[k]) for c in casos], float) for k in base}
    # 3 y 4, en un solo lote con el mismo paso de tiempo
    casos = [{}, {k: 0.0 for k in ("k_mn", "k_cu", "k_cu_bajo", "k_mn_abajo") if k in base}, {k: 5 * base[k] for k in CAUDALES}, {k: 0.0 for k in CAUDALES}]
    casos += [{k: base[k] * (1 + g * VARIACION.get(k, 0.20))} for k in SENS for g in (-1, 1)]
    kg, pico, _, _ = corrida(ev, lote(casos))
    # masa vertida, con la composición de cada hora, igual que en scripts/calibrar.py
    serie = ev.serie_descarga({k: np.array([v], float) for k, v in base.items()})
    vertido = {e: float(sum(np.ravel(x["Q"])[0] * np.ravel(x["comp"][e])[0] for x in serie)) * 3600 / 1000 for e in ("mn", "cu")}
    r = lambda x, d=1: round(float(x), d) + 0.0      # sin el signo de un cero negativo
    out = dict(huella=build.huella_calibracion(), horas=ev.cfg["horas"],
               representativo=dict(mn_t=r(kg["mn"][0] / 1000), cu_t=r(kg["cu"][0] / 1000)),
               balance={s: dict(vertido_t=r(vertido[s] / 1000), al_mar_sin_perdida_t=r(kg[s][1] / 1000), pct=r(100 * kg[s][1] / vertido[s])) for s in ("mn", "cu")},
               extremos=dict(sin_descarga_mn_t=r(kg["mn"][3] / 1000, 4), cinco_veces=r(kg["mn"][2] / kg["mn"][0], 2)),
               sensibilidad=[dict(parametro=k, nombre=SENS[k], variacion_pct=round(100 * VARIACION.get(k, 0.20)), **{f"{s}_{u}": r(100 * (kg[s][4 + 2 * i + d] / kg[s][0] - 1)) for s in ("mn", "cu") for d, u in ((0, "menos"), (1, "mas"))})
                             for i, k in enumerate(SENS)])
    # 2. convergencia: la misma corrida con otra malla y otro paso
    uno = lote([{}])
    ref = corrida(ev, uno)
    conv = []
    paso = Red.paso_maximo                      # calibrar.simular saca de aquí cuántos pasos da por intervalo
    for nombre, dx, f in (("celdas de 200 m", 200, 1), ("paso de tiempo de la mitad", ev.cfg["dx"], 0.5)):
        e2 = Evento(RAIZ); e2.cfg["dx"] = dx
        Red.paso_maximo = lambda self, cfl=0.8: f * paso(self, cfl)
        k2, p2, _, _ = corrida(e2, uno)
        Red.paso_maximo = paso
        conv.append(dict(cambio=nombre, mn_mar_pct=r(100 * (k2["mn"][0] / ref[0]["mn"][0] - 1), 2), cu_mar_pct=r(100 * (k2["cu"][0] / ref[0]["cu"][0] - 1), 2),
                         maximo_santiago_pct=r(100 * (p2["PFA"][0] / ref[1]["PFA"][0] - 1), 2), maximo_mar_pct=r(100 * (p2["MAR"][0] / ref[1]["MAR"][0] - 1), 2)))
    out["convergencia"] = conv
    # 5. errores con la mediana del conjunto
    th = np.array(cal["t_h"], float)
    def metr(m, v):
        m, v = np.array(m), np.array(v); lr = np.log10(m / v)
        return dict(n=len(v), sesgo=r(10 ** lr.mean(), 2), error=r(10 ** np.sqrt((lr ** 2).mean()), 2), mae=r(np.abs(m - v).mean(), 2), rmse=r(np.sqrt(((m - v) ** 2).mean()), 2))
    mezcla = {p["punto_sma"]: p["mezcla"] for p in ev.cfg["puntos_control"] if p.get("mezcla")}
    out["calibracion"] = {}
    for s in ("mn", "cu", "so4"):
        for p in ("SF-VTO", "SF-PMS", "SF-AYL", "RM-LA"):
            q = [(t, v) for pu, t, v, cens in ev.observaciones(s) if pu == p and not cens and v > 0 and th[0] <= t <= th[-1]]
            f = lambda pu: np.interp([t for t, _ in q], th, cal["bandas"][pu][s]["p50"])
            m = f(p)
            if p in mezcla: m = m + mezcla[p]["beta"] * (f(mezcla[p]["desde"]) - m)
            out["calibracion"][f"{s}|{p}"] = metr(m, [v for _, v in q])
    t0 = datetime.fromisoformat(ev.cfg["t0"])
    dia = [(t0 + timedelta(hours=float(h))).date().isoformat() for h in th]
    se = []
    for o in json.loads((RAIZ / "panel/analisis/data/observaciones24.json").read_text()):
        if o.get("MnMax") and "San Enrique" in o["lugar"]:
            sel = [i for i, d in enumerate(dia) if d == o["fecha"]]
            se.append(dict(fecha=o["fecha"], medido=float(o["MnMax"]), modelo=r(max(cal["bandas"]["C-ARR"]["mn"]["p50"][i] for i in sel), 2)))
    antes = [x for x in se if x["fecha"] <= "2026-12-20"]
    out["san_enrique"] = dict(filas=se, hasta_el_cese=metr([x["modelo"] for x in antes], [x["medido"] for x in antes]))
    (RAIZ / "data/verificacion_numerica.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
