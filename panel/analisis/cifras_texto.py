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
    # Campo cercano en el Pacífico (recorridos.js, transporte.js): caudal y nivel inicial que usa el cálculo
    eb = [x["el_bajo_veces"] for x in db["metales_municipales"] if x["metal"] in ("Manganeso", "Cobre")]
    fila("elbajo_veces_min", math.floor(min(eb)), "veces el límite de riego que superaron a la vez el Cu y el Mn en Camino El Bajo (informe municipal)", "veces")
    inv, can = db["inventario_cnr"], db["canales"]
    fila("cnr_n", sum(1 for x in inv if x["codigo"].isdigit()), "trazados de la CNR con código de cuenca 057")
    fila("cnr_vinc", len(can), "trazados de la CNR vinculados al recorrido del derrame")
    fila("cnr_directos", sum(1 for x in can if x["tipo"] == "Directo"), "de ellos, captaciones directas")
    fila("cnr_ramales", sum(1 for x in can if x["tipo"] == "Ramal"), "de ellos, ramales")
    fila("canales_perfiles", len(db["simulaciones_canales"]), "canales con caudal y tiempo de viaje")
    from simular_canales import DESCARGA_H
    fila("canal_descarga_h", DESCARGA_H, "duración de la descarga del 19 y 20-12 que usan los canales", "h")
    fila("q_llolleo", db["base_transporte"][0]["q_maipo_m3s"], "caudal del modelo en Llolleo (suma de los aportes)", "m³/s")
    fila("mar_fondo", db["desembocadura"][0]["mn_mejor_mg_L"], "Mn en Llolleo antes del derrame, que se resta en el mar", "mg/L")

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
    fila("residual_q_ls", 1000 * mj["residual_Q"], "caudal inicial del aporte residual (desde el corte del 5-12, o el 07-12 sin corte)", "L/s")
    fila("residual_tau_h", mj["residual_tau_h"], "constante de tiempo del aporte residual", "h")
    pc = E["calibracion"]["parametros"]                          # medianas del conjunto (scripts/ajuste_cierre.py)
    fila("cierre_m", pc["cierre_m"]["p50"], "nivel del aporte residual al cese del 20-12, frente a la exponencial de diciembre", "veces", pc["cierre_m"]["p05"], pc["cierre_m"]["p95"])
    fila("cierre_tau_h", pc["cierre_tau_h"]["p50"], "horas en que ese aporte cae a un 37 % después del cese", "h", pc["cierre_tau_h"]["p05"], pc["cierre_tau_h"]["p95"])
    # --- Contraste con la conductividad en Los Almendros (horas sin balance)
    for i, c in enumerate(db["contraste_almendros"], 1):
        fila(f"contraste{i}_n", c["lecturas"], f"lecturas de conductividad {c['desde']}–{c['hasta']}")
        fila(f"contraste{i}_cond", c["mn_conductividad_mg_L"], "Mn promedio estimado desde la conductividad", "mg/L")
        fila(f"contraste{i}_modelo", c["mn_modelo_mg_L"], "Mn promedio simulado en esas horas", "mg/L")

    _metodo(db, E, fila, out)

    assert len({x["id"] for x in out}) == len(out)
    return out


# Media histórica de Carena para el canal de las Mercedes (CNR, 1998). Es el único caudal de bocatoma documentado.
Q_MERCEDES = 10.16
RAIZ = __import__("pathlib").Path(__file__).resolve().parents[2]


def _theil_sen(x, y):
    """Pendiente de Theil–Sen: mediana de las pendientes entre todos los pares."""
    s = [(y[j] - y[i]) / (x[j] - x[i]) for i in range(len(x)) for j in range(i + 1, len(x)) if x[j] != x[i]]
    return st.median(s)


def _metodo(db: dict, E: dict, fila, hechas: list[dict]) -> None:
    """Cifras de la calibración, la metodología y los análisis de apoyo que cita el texto (#49).

    Agrega sus filas con fila(); `hechas` son las ya calculadas en filas(), que algunas cifras usan."""
    import numpy as np
    from scipy import optimize

    R = {x["id"]: x["valor"] for x in db["resumen"] + hechas}
    C = E["calibracion"]

    # --- Rango probable frente a las muestras de la calibración
    inc = C["incertidumbre"]
    n = inc["mn"]["n"]
    fila("val_n", n, "muestras de Mn de laboratorio en las cuatro estaciones del ajuste")
    fila("val_dentro", inc["mn"]["dentro_con"], "muestras de Mn dentro del rango probable (con el error del modelo)")
    fila("val_dentro_pct", 100 * inc["mn"]["dentro_con"] / n, "lo mismo en porcentaje", "%")
    fila("val_n_cu", inc["cu"]["n"], "muestras de Cu de laboratorio en las cuatro estaciones del ajuste")
    fila("val_dentro_cu", inc["cu"]["dentro_con"], "muestras de Cu dentro del rango probable (con el error del modelo)")
    fila("val_n_so4", inc["so4"]["n"], "muestras de sulfato de laboratorio en las cuatro estaciones del ajuste")
    fila("val_dentro_so4", inc["so4"]["dentro_con"], "muestras de sulfato dentro del rango probable (con el error del modelo)")
    fila("val_sin", inc["mn"]["dentro_sin"], "muestras de Mn dentro del 90 % central de las simulaciones, sin error")
    fila("val_sin_pct", 100 * inc["mn"]["dentro_sin"] / n, "lo mismo en porcentaje", "%")
    if inc["mn"].get("metodo") == "sigma":   # calibración bayesiana: rango predictivo con σ por serie
        for par in ("mn", "cu"):
            fs = [q["factor"] for q in inc[par]["por_punto"].values()]
            fila(f"sig_{par}", st.median(fs), f"error típico del modelo (10^σ) en {par}, mediana de las estaciones", "veces", lo=min(fs), hi=max(fs))
    else:                                   # GLUE: factor F conformal sobre el exceso
        fila("val_valid", inc["mn"]["dentro_validacion"], "muestras dentro al calcular el factor dejando fuera un punto cada vez")
        fila("val_valid_pct", 100 * inc["mn"]["dentro_validacion"] / n, "lo mismo en porcentaje", "%")
        fila("err_mn", inc["mn"]["factor"], "factor de error del modelo para el exceso de Mn", "veces")
        fila("err_cu", inc["cu"]["factor"], "factor de error del modelo para el exceso de Cu", "veces")

    # --- Calibración (nautilus o GLUE) y simulación representativa
    fila("cal_m", C["aceptados"], "simulaciones del conjunto con que se calculan las bandas")
    if C.get("nautilus"):
        N, ob = C["nautilus"], C["objetivo"]
        fila("naut_libres", sum(r["max"] > r["min"] for r in C["rangos_usados"].values()), "parámetros libres de la calibración")
        fila("naut_dias", sum(k.startswith("residual_m") for k in C["rangos_usados"]), "días con su propio factor del residual")
        fila("naut_vivos", ob["n_vivos"], "puntos vivos de nautilus")
        fila("naut_flive", 100 * ob["f_live"], "fracción de la evidencia en los puntos vivos al detenerse", "%")
        fila("naut_logz", N["log_z"], "logaritmo de la evidencia (log Z) de la calibración usada")
        fila("naut_neff", N["n_efectivo"], "tamaño efectivo de la muestra del posterior")
        fila("naut_n", N["n_muestras"], "puntos evaluados por nautilus")
        fila("naut_horas", N["segundos"] / 3600, "horas de cálculo en 8 núcleos", "h")
        if "fin_descarga_h" in C["parametros"]:
            fc = C["parametros"]["fin_descarga_h"]
            fila("naut_corte_h", fc["p50"], "horas desde el 5-12 14:00 hasta que se detiene la descarga de ese bloque", "h",
                 lo=fc["p05"], hi=fc["p95"])
        q = C["parametros"]["Q_SF"]
        fila("cal_qsf", q["p50"], "caudal del San Francisco sobre la descarga, mediana del posterior", "m³/s", lo=q["p05"], hi=q["p95"])
        pq = {f["papel"]: f for f in db.get("prueba_qsf", [])}
        if len(pq) == 2:   # par de corridas con los mismos datos y otro prior de Q_SF: comparable por log Z
            a, li = pq["acotada"], pq["libre"]
            fila("naut_qsf_libre", li["q_sf_p50"], "mediana de Q_SF con el prior libre, en la prueba del prior", "m³/s",
                 lo=li["q_sf_p05"], hi=li["q_sf_p95"])
            fila("naut_alt_dz", -a["dlog_z"], "cuánto menor es la log Z con Q_SF acotado al trazador")
            fila("naut_alt_qmin", a["q_sf_min"], "mínimo del rango de Q_SF de la corrida alternativa", "m³/s")
            fila("naut_alt_qmax", a["q_sf_max"], "máximo del rango de Q_SF de la corrida alternativa", "m³/s")
            fila("naut_alt_q", a["q_sf_p50"], "mediana de Q_SF en la corrida alternativa", "m³/s")
    else:
        fila("glue_semilla", C["semilla"], "semilla del muestreo")
        fila("glue_ronda", C["n_ronda"], "combinaciones por ronda")
        fila("glue_total", 2 * C["n_ronda"], "combinaciones en las dos rondas")
        fila("glue_acept", C["aceptados"], "simulaciones aceptadas")
        fila("glue_mejor", C["puntaje_mejor"], "mejor puntaje J")
        fila("glue_corte", C["puntaje_corte"], "puntaje de corte J")
    mj = C["mejor"]
    fila("rep_fk", mj["fK"], "multiplicador de la dispersión, simulación representativa")
    fila("rep_k_mn", mj["k_mn"], "tasa de pérdida del Mn, simulación representativa", "1/h")
    fila("rep_k_cu", mj["k_cu"], "tasa de pérdida del Cu, simulación representativa", "1/h")
    kc = C["parametros"]["k_cu"]
    fila("k_cu_med", kc["p50"], "tasa de pérdida del Cu de la calibración, que vale sobre Los Almendros y en el Maipo; mediana y percentiles 5 y 95",
         "1/h", kc["p05"], kc["p95"])
    fila("rep_fu", mj["fU"], "multiplicador de la velocidad sobre Los Almendros, simulación representativa")
    dq = E["modelo"]["descarga"]
    fila("q_hid_max", max([q for _, q in dq.get("Q_hid_t", [])] or [dq["Q_hid"]]) * dq.get("factor", 1.0),
         "mayor caudal diario que ocupa la descarga en la hidráulica", "m³/s")

    # --- Relación entre conductividad y Mn en Junta Molina (se ajusta en cada build con las muestras disponibles)
    ce = E["ce"]["RM-LA"]
    fila("ce_a", ce["a"], "ordenada de log10 Mn = a + b log10 CE")
    fila("ce_b", ce["b"], "pendiente de log10 Mn = a + b log10 CE")
    fila("ce_min", ce["ce_min"], "menor conductividad usada en el ajuste", "µS/cm")
    fila("ce_max", ce["ce_max"], "mayor conductividad usada en el ajuste", "µS/cm")

    # --- Tiempos de viaje del primer frente desde Túnel Ortiga (simulación representativa)
    tv = {x["punto"]: x["horas"] for x in db["tiempo_viaje"]}
    for pt, k in (("RM-LA", "jm"), ("PFA", "pfa"), ("MAI", "mai"), ("MAR", "mar")):
        fila(f"viaje_{k}_h", tv[pt] - tv["SF-VTO"], f"horas del primer frente de Túnel Ortiga a {pt}", "h")
    mq = E["molina_q"]                                            # scripts/build.py, caudal_molina
    for k, d in (("ini", mq["inicio"]), ("fin", mq["fin"])):
        fila(f"mol_q_{k}", d["p50"], f"caudal limpio del Molina al {'inicio' if k == 'ini' else 'final'} de la simulación "
             "(mediana del conjunto; p05–p95)", "m³/s", d["p05"], d["p95"])
    t0 = _f(E["t0"])
    lj = next(x for x in db["tiempo_viaje"] if x["punto"] == "RM-LA")["llegada_h"]
    fila("frente_jm_hora", (t0 + dt.timedelta(minutes=10 * round(lj * 6))).strftime("%H:%M"),
         "hora a la que el primer frente (mitad de la subida) llega a Junta Molina el 25-11, a los 10 min")
    fila("km_sin_muestras", R["km_total"] - R["km_medidos"], "km de cauce entre Junta Molina y el mar, sin muestras de laboratorio", "km")
    fila("sim_horas", len(db["pluma"]), "valores horarios por punto en la simulación")

    # --- Masa al mar y escenarios de pérdida bajo Junta Molina
    mm = E["mar"]["mn"]
    des = db["desembocadura"]
    fila("mar_fondo_ini", des[0]["mn_fondo_mg_L"], "Mn del Maipo en Llolleo sin el derrame, al inicio", "mg/L")
    fila("mar_fondo_fin", des[-1]["mn_fondo_mg_L"], "Mn del Maipo en Llolleo sin el derrame, al final de la serie", "mg/L")
    fila("mar_q", db["base_transporte"][0]["q_maipo_m3s"], "caudal medio del modelo en Llolleo durante el evento", "m³/s")
    fila("mn_mar_cota", mm["kg_mar_sin_perdida"]["p50"] / 1000, "Mn que llegaría al mar si el río no retuviera nada; mediana", "t",
         mm["kg_mar_sin_perdida"]["p05"] / 1000, mm["kg_mar_sin_perdida"]["p95"] / 1000)
    paso = mm["kg_descargado"]["p50"] - mm["kg_retenido_jm"]["p50"]
    queda = mm["kg_mar"]["p50"] / paso
    fila("mar_frac_jm", 100 * queda, "de la masa que pasa por Junta Molina, la que llega al mar (medianas)", "%")
    # Con la pérdida reducida a una fracción f bajo Junta Molina, lo que llega es paso·queda^f. La aproximación
    # reproduce las corridas completas con k_mn_abajo del 23-12 (42/232/383/488 t) con un 2–3 % de diferencia.
    for f, k in ((0.3, "esc30"), (0.1, "esc10"), (0.0, "esc0")):
        fila(f"{k}_mar", paso * queda ** f / 1000, f"Mn al mar con el {round(100 * f)} % de la pérdida bajo Junta Molina "
             "(aproximación exponencial sobre las medianas)", "t")
    # Cu al mar (#70): la calibración no acota la pérdida de Cu en el río (k_cu queda en el borde del prior), así que
    # se da entre la pérdida más alta que admiten las muestras DGA aguas abajo y ninguna pérdida
    cm = E["mar"]["cu"]
    t_ = lambda q: dict(lo=q["p05"] / 1000, hi=q["p95"] / 1000)   # noqa: E731
    fila("cu_mar", cm["kg_mar"]["p50"] / 1000, "Cu por encima de lo que el río traería sin el derrame, acumulado en la desembocadura; "
         "mediana y percentiles 5 y 95", "t", **t_(cm["kg_mar"]))
    if "kg_mar_k_alto" in cm:      # lo escribe scripts/calibrar.py al recalcular las series
        fila("cu_mar_alto", cm["kg_mar_k_alto"]["p50"] / 1000, "Cu al mar con la pérdida más alta que admiten las muestras DGA "
             "aguas abajo (#70); mediana y percentiles 5 y 95", "t", **t_(cm["kg_mar_k_alto"]))
        fila("cu_k_alto", cm["k_alto"], "pérdida de Cu más alta que admiten las muestras DGA aguas abajo de Junta Molina (#70)", "1/h")
    fila("cu_mar_sin", cm["kg_mar_sin_perdida"]["p50"] / 1000, "Cu al mar sin pérdida en el río (cota superior); mediana y "
         "percentiles 5 y 95", "t", **t_(cm["kg_mar_sin_perdida"]))
    # Las Mercedes: caudal del río en la bocatoma = Los Almendros + Arrayán + Colina + Zanjón
    ap = E["modelo"]["aportes"]
    q_rio = R["q_la_modelo"] + sum(ap[k]["Q"] for k in ("C-ARR", "COL", "ZAN"))
    fila("merc_q", Q_MERCEDES, "caudal de referencia del canal de las Mercedes (media histórica de Carena)", "m³/s")
    fila("merc_q_rio", q_rio, "caudal del río en la bocatoma de las Mercedes en el modelo", "m³/s")
    fila("merc_mar", R["mn_mar_med"] * (1 - Q_MERCEDES / q_rio),
         "Mn al mar si la toma captó su caudal todo el evento (reparto proporcional al caudal)", "t")
    bh = [x for x in db["bocatoma_horaria"] if x["t"] >= "2026-12-19"]
    bm = max(bh, key=lambda x: x["rio_mg_L"])
    fila("merc_max", bm["rio_mg_L"], "Mn simulado en el río frente a la bocatoma de las Mercedes, máximo desde el 19-12", "mg/L")
    fila("merc_max_dia", _dia(bm["t"]), "día de diciembre de ese máximo")
    fila("merc_max_hora", bm["t"][11:16], "hora de ese máximo")

    # --- pH simulado frente al mínimo medido por la DGA en Los Almendros
    lec = [x for x in db["dga_lecturas"] if x["ph"] is not None]
    pm = min(lec, key=lambda x: x["ph"])
    hora = pm["t"][:13] + ":00"
    ph = next(x["DGA-LA"] for x in db["pluma_ph"] if x["t"] == hora)
    fila("ph_mod_dga", ph, f"pH simulado en Los Almendros a la hora del pH mínimo DGA ({pm['t']})")

    # --- Fichas del resumen (resumen.js): mayor caudal diario, piscinas y horas sobre el umbral agudo
    dq = max(db["descarga"], key=lambda x: x["q_informado_ls"])
    fila("q_max_dia1", _dia(dq["inicio"]), "día en que empieza el mayor caudal diario informado (de 14:00 a 14:00)")
    fila("q_max_dia2", _dia(dq["fin"]), "día en que termina ese período")
    fila("piscinas_n", R["vol_informado"] / 2500, "volumen informado en piscinas olímpicas de 2.500 m³")
    fila("jm_horas_corto", next(x["valor"] for x in db["vida_modelos"] if x["punto"] == "RM-LA" and x["indicador"] == "horas_sobre_corto"),
         "horas con Mn disuelto sobre 7,98 mg/L en Junta Molina (interpolación lineal entre muestras)", "h")

    # --- Muestras de la SMA en el cauce: máximo de Junta Molina sobre su mediana previa
    fila("jm_max_veces", R["mn_max_rmla"] / R["jm_prev_med"], "máximo de Mn en Junta Molina sobre la mediana previa", "veces")

    # --- Parámetros que mide la empresa en los puntos del río desde enero
    import csv
    with open(RAIZ / "data/sma/mediciones.csv", encoding="utf-8") as fh:
        pp = {}
        for r in csv.DictReader(fh):
            if r["punto"] in RIO + ("YL-ASF",) and r["fecha"] >= "2026-01-01":
                pp.setdefault(r["punto"], set()).add(r["parametro"])
    fila("sma_param_min", min(map(len, pp.values())), "menos parámetros medidos en un punto del río desde enero")
    fila("sma_param_max", max(map(len, pp.values())), "más parámetros medidos en un punto del río desde enero")
    fila("sma_param_total", len(set().union(*pp.values())), "parámetros distintos en los cinco puntos")

    # --- Muestras del río con el mismo frasco: por punto y hora
    fr = {}
    for x in db["mediciones"]:
        if x["punto"] in RIO and x["t"] >= INICIO:
            fr.setdefault((x["punto"], x["t"]), {})[x["param"]] = x["valor"]

    # Metales que siguen al Mn: X = a + b·Mn (Theil–Sen) en cada punto, con Mn > 0,5 mg/L y X cuantificado (#13)
    for met in ("zn", "ni", "cd"):
        b = []
        for p in RIO:
            q = [(v["mn"], v[met]) for (pt, _), v in fr.items() if pt == p and v.get("mn", 0) > 0.5 and v.get(met, 0) > 0]
            b.append(_theil_sen([u for u, _ in q], [w for _, w in q]))
        fila(f"razon_{met}", st.median(b), f"mg de {met} por mg de Mn: mediana de las pendientes de los cuatro puntos",
             "mg/mg", min(b), max(b))

    # Reparto del cobre por pH: fracción disuelta Cu_d/Cu_t en el mismo frasco, borde logístico
    q = [(v["ph"], v["cu_dis"] / v["cu"]) for v in fr.values()
         if v.get("cu", 0) > 0 and v.get("cu_dis", 0) > 0 and v.get("ph") is not None]
    x = np.array([a for a, _ in q]); y = np.array([b for _, b in q])
    (p50, s), cov = optimize.curve_fit(lambda p, a, b: 1 / (1 + np.exp(b * (p - a))), x, y, p0=(5.5, 1))
    res = y - 1 / (1 + np.exp(s * (x - p50)))
    fila("cuph_n", len(q), "parejas de pH y fracción disuelta de Cu en el mismo frasco")
    fila("cuph_r", float(np.corrcoef(x, y)[0, 1]), "correlación entre pH y fracción disuelta de Cu")
    e = float(np.sqrt(cov[0, 0]))
    fila("cuph_ph50", float(p50), "pH con la mitad del Cu disuelto (borde logístico; ± error estándar)", "", float(p50) - e, float(p50) + e)
    fila("cuph_pend", float(s) / math.log(10), "pendiente del borde en log10 de la razón disuelto/particulado por unidad de pH")
    fila("cuph_r2", float(1 - np.sum(res ** 2) / np.sum((y - y.mean()) ** 2)), "R² del borde")
    fila("cuph_bajo5", 100 * float(np.median(y[x < 5])), "mediana de Cu disuelto con pH bajo 5", "%")
    fila("cuph_5_65", 100 * float(np.median(y[(x >= 5) & (x < 6.5)])), "mediana de Cu disuelto con pH entre 5 y 6,5", "%")
