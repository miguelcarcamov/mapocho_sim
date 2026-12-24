"""Cifras que cita el texto de la página, calculadas desde las tablas del panel.

Cada cifra es una fila de la tabla «resumen» (id, valor, lo, hi, unidad, origen). El texto las lee con marcas
{{id}}, {{id.lo}}, {{id.hi}} (panel/fuentes/cifras.js), así que al llegar datos nuevos o al recalibrar el texto
cambia solo. Las fechas y horas se guardan como texto («20/12», «20:44») para no tocar los nombres de los meses,
que el diccionario de traducción mantiene fijos.

Uso: filas(db, E) desde recalcular.py, cuando ya están todas las tablas.
"""
from __future__ import annotations

import datetime as dt
import math
import statistics as st

RIO = ("SF-VTO", "SF-PMS", "SF-AYL", "RM-LA")          # los cuatro puntos del cauce con muestras de la SMA
REF_DGA = "2026-12-19T10:44"                            # lectura DGA de referencia: el paso del pulso ácido
INICIO = "2026-11-25"


def _f(t: str) -> dt.datetime:
    return dt.datetime.fromisoformat(t)


def _dia(t: str) -> str:
    return str(int(t[8:10]))


def _dm(t: str) -> str:
    return f"{int(t[8:10])}/{t[5:7]}"


def filas(db: dict, E: dict) -> list[dict]:
    out = []

    def fila(id_, valor, origen, unidad="", lo=None, hi=None):
        if valor is None:
            raise ValueError(f"cifra sin valor: {id_}")
        out.append(dict(id=id_, valor=valor, lo=lo, hi=hi, unidad=unidad, origen=origen))

    M = db["mediciones"]
    mn = lambda pt: sorted((x for x in M if x["punto"] == pt and x["param"] == "mn"), key=lambda x: x["t"])
    jm = mn("RM-LA")

    # --- Mediciones de la SMA en Junta Molina
    fila("sma_ult_dia", _dia(max(x["t"] for x in M if x["punto"] in RIO)), "día de la última muestra de la SMA en el cauce")
    dias = sorted({x["t"][:10] for x in jm})[-3:]
    for i, d in enumerate(dias, 1):
        fila(f"jm_ult{i}_dia", _dm(d), "día con muestra en Junta Molina (de los tres últimos)")
        fila(f"jm_ult{i}_mn", max(x["valor"] for x in jm if x["t"][:10] == d), "Mn total máximo del día en Junta Molina", "mg/L")
    ps = next(x for x in db["parametros_sma"] if x["punto"] == "RM-LA" and x["param"] == "mn")
    fila("jm_prev_n", ps["n_previo"], "muestras de Mn en Junta Molina antes del 25-11")
    fila("jm_prev_med", ps["mediana_previa"], "mediana del Mn antes del 25-11 en Junta Molina", "mg/L")
    fila("jm_ult_veces", max(x["valor"] for x in jm if x["t"][:10] == dias[-1]) / ps["mediana_previa"], "última muestra sobre la mediana previa", "veces")
    ev = [x for x in jm if x["t"] >= INICIO]
    fila("jm_ev_n", len(ev), "muestras de Mn en Junta Molina desde el 25-11")
    fila("jm_ev_sobre_riego", sum(x["valor"] > 0.20 for x in ev), "de ellas, sobre 0,20 mg/L (NCh 1333)")
    a = [x["valor"] for x in jm if "2026-12-02" <= x["t"][:10] <= "2026-12-08"]
    b = [x["valor"] for x in jm if "2026-12-19" <= x["t"][:10] <= "2026-12-20"]
    fila("jm_max_0208", max(a), "Mn máximo en Junta Molina del 2 al 8-12", "mg/L")
    fila("jm_n_0208", len(a), "muestras del 2 al 8-12")
    fila("jm_max_1920", max(b), "Mn máximo en Junta Molina el 19 y 20-12", "mg/L")
    fila("jm_n_1920", len(b), "muestras del 19 y 20-12")
    fila("jm_razon_max", max(b) / max(a), "cociente entre ambos máximos", "veces")

    # Fracción disuelta: pares total/disuelto del mismo frasco
    fd = E["fraccion_disuelta"]
    for m in ("mn", "cu"):
        fila(f"frac_{m}_n", fd[m]["n"], f"pares total/disuelto de {m}")
        fila(f"frac_{m}_med", 100 * fd[m]["mediana"], f"mediana de la fracción disuelta de {m}", "%",
             100 * fd[m]["p10"], 100 * fd[m]["p90"])
    idx = {}
    for x in M:
        if x["t"][:10] == "2026-12-20" and x["punto"] in RIO and x["param"] in ("mn", "mn_dis"):
            idx.setdefault((x["punto"], x["t"]), {})[x["param"]] = x["valor"]
    r20 = [100 * v["mn_dis"] / v["mn"] for v in idx.values() if "mn" in v and "mn_dis" in v and v["mn"] > 0]
    fila("frac_20dic_lo", min(r20), "fracción disuelta del Mn más baja el 20-12 en los cuatro puntos", "%")
    fila("frac_20dic_hi", max(r20), "fracción disuelta del Mn más alta el 20-12", "%")

    # Mediciones municipales (prensa)
    cm = {(x["sitio"], x["fecha"]): x["mn_mg_L"] for x in db["contraste_mn"]}
    for k, (sitio, f) in {"disputada_2611": ("Camino La Disputada", "2026-11-26"), "disputada_0112": ("Camino La Disputada", "2026-12-01"),
                          "elbajo_2611": ("Camino El Bajo", "2026-11-26"), "elbajo_0112": ("Camino El Bajo", "2026-12-01")}.items():
        fila(f"muni_{k}", cm[(sitio, f)], f"Mn en {sitio}, {f}, AirTestLab", "mg/L")

    # --- DGA en línea, Los Almendros
    L = db["dga_lecturas"]
    ref = next(x for x in L if x["t"] == REF_DGA)
    ult = max((x for x in L if x.get("ph") is not None), key=lambda x: x["t"])
    for k, v in (("ph", "pH"), ("ce", "conductividad"), ("q", "caudal")):
        col = {"ph": "ph", "ce": "ce_uScm", "q": "q_m3s"}[k]
        fila(f"dga_ref_{k}", ref[col], f"{v} DGA en Los Almendros, {REF_DGA}")
        fila(f"dga_ult_{k}", ult[col], f"{v} DGA en Los Almendros, última lectura")
    fila("dga_ult_dia", _dia(ult["t"]), "día de la última lectura DGA")
    fila("dga_ult_hora", ult["t"][11:16], "hora de la última lectura DGA")
    pmin = min((x for x in L if x.get("ph") is not None), key=lambda x: x["ph"])
    fila("dga_ph_min", pmin["ph"], "pH mínimo DGA en Los Almendros")
    fila("dga_ph_min_dia", _dia(pmin["t"]), "día del pH mínimo")
    um = db["dga_mn"][-1]
    fila("dga_mn_ult", um["mn_est"], "última estimación de Mn desde la conductividad", "mg/L", um["mn_lo"], um["mn_hi"])
    fila("dga_mn_ult_dia", _dia(um["t"]), "día de esa estimación")
    fila("dga_mn_ult_hora", um["t"][11:16], "hora de esa estimación")

    # --- Modelo frente a las mediciones independientes aguas abajo
    ab = db["aguas_abajo"]
    lg = [math.log(x["razon"]) for x in ab]
    fila("abajo_n", len(ab), "mediciones independientes aguas abajo de Junta Molina")
    fila("abajo_sesgo", math.exp(sum(lg) / len(lg)), "media geométrica de modelo/medido aguas abajo", "veces")
    fila("abajo_error", math.exp(math.sqrt(sum(v * v for v in lg) / len(lg))), "error típico geométrico de modelo/medido", "veces")
    km_jm = next(x["valor"] for x in db["resumen"] if x["id"] == "km_medidos")
    fila("abajo_km", max(x["km"] for x in ab) - km_jm, "distancia del punto más lejano al último punto ajustado", "km")

    # --- Simulación al cierre
    fin = db["cortes"][0]["fin_mapa"]
    fila("fin_dia", _dia(fin), "día de la última hora simulada")
    fila("fin_hora", fin[11:16], "última hora simulada")
    sim = lambda pt, t: next(x for x in db["simulacion"] if x["punto"] == pt and x["param"] == "mn" and x["t"] == t)
    for pt, k in (("RM-LA", "jm"), ("MAI", "mai"), ("MAR", "mar")):
        s = sim(pt, fin)
        fila(f"sim_{k}_fin", s["mejor"], f"Mn total simulado en {pt} a la última hora", "mg/L", s["p05"], s["p95"])
    sm = max((x for x in db["simulacion"] if x["punto"] == "MAI" and x["param"] == "mn"), key=lambda x: x["mejor"])
    fila("sim_mai_max", sm["mejor"], "máximo simulado en la confluencia con el Maipo", "mg/L", sm["p05"], sm["p95"])
    fila("sim_mai_max_dia", _dia(sm["t"]), "día de ese máximo")
    fila("sim_mai_max_hora", sm["t"][11:16], "hora de ese máximo")
    de = {x["t"]: x for x in db["desembocadura"]}
    antes = (_f(fin) - dt.timedelta(hours=24)).strftime("%Y-%m-%dT%H:%M")
    fila("llolleo_fin", de[fin]["mn_mejor_mg_L"], "Mn total en el agua dulce de Llolleo a la última hora", "mg/L",
         de[fin]["mn_p05_mg_L"], de[fin]["mn_p95_mg_L"])
    fila("llolleo_24h", de[antes]["mn_mejor_mg_L"], "lo mismo, 24 horas antes", "mg/L")

    # --- Recuperación
    rj = next(x for x in db["recuperacion"] if x["punto"] == "RM-LA")
    fila("rec_fondo_jm", rj["fondo_previo"], "mediana de las muestras previas usadas para la recuperación", "mg/L")
    previas = [x for x in jm if "2026-11-21" <= x["t"][:10] <= "2026-11-24"]
    fila("rec_n_previas", len(previas), "muestras del 21 al 24-11 en Junta Molina")
    fila("rec_n", rj["n"], "muestras del 8 al 18-12 con que se ajusta el ritmo de descenso")
    fila("rec_dias", len({x["t"][:10] for x in jm if "2026-12-08" <= x["t"][:10] <= "2026-12-18"}), "días con muestra del 8 al 18-12 en Junta Molina")

    # --- Simulación representativa: factores de volumen y aporte residual (cambian con cada calibración)
    mj = E["calibracion"]["mejor"]
    vm = db["volumen_modelo"][0]
    fila("rep_factor", vm["factor_neutralizada"], "factor sobre el caudal informado de agua neutralizada, simulación representativa", "veces")
    fila("rep_factor_pls", vm["factor_solucion_acida"], "factor sobre el caudal informado de solución ácida", "veces")
    fila("rep_vol_m3", round(vm["volumen_ajustado_m3"], -3), "volumen equivalente con esos factores (redondeado a mil)", "m³")
    fila("residual_q_ls", 1000 * mj["residual_Q"], "caudal inicial del aporte residual desde el 07-12", "L/s")
    fila("residual_tau_h", mj["residual_tau_h"], "constante de tiempo del aporte residual", "h")
    # --- Contraste con la conductividad en Los Almendros (horas sin balance)
    for i, c in enumerate(db["contraste_almendros"], 1):
        fila(f"contraste{i}_n", c["lecturas"], f"lecturas de conductividad {c['desde']}–{c['hasta']}")
        fila(f"contraste{i}_cond", c["mn_conductividad_mg_L"], "Mn promedio estimado desde la conductividad", "mg/L")
        fila(f"contraste{i}_modelo", c["mn_modelo_mg_L"], "Mn promedio simulado en esas horas", "mg/L")

    assert len({x["id"] for x in out}) == len(out)
    return out
