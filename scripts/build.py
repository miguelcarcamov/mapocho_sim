"""Construye los datos de la página: datos DGA + modelo + fuentes -> web/datos.json.

De aquí comen las dos piezas del sitio: panel/ (las tablas del panel, vía panel/analisis) y el
simulador, que corre web/riosim.js en el navegador con lo que prepara scripts/panel_datos.py.

    uv run python scripts/build.py

Determinista: con las mismas entradas produce exactamente los mismos
archivos (no guarda la hora de construcción; sí el hash de cada entrada,
las versiones de las librerías y el commit de git).
"""
import hashlib
import json
import math

import numpy as np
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
from riosim.evento import Evento, estimar_mn_desde_ce, horas   # noqa: E402
from riosim.incertidumbre import vista_pagina

ENTRADAS = ["data/dga_mapocho_alto.csv", "data/dga_mapocho_alto.meta.json", "data/los_bronces.json",
            "data/evento.json", "data/calibracion.json", "data/sma/mediciones.csv", "data/sma/descargas.csv",
            "data/sma/puntos.json", "data/sma/documentos.json", "data/osm/trazado.json", "data/dga_linea/los_almendros.csv", "data/dga_linea/san_francisco.csv", "web/riosim.js", "data/vida_acuatica.json"]
BANDERA = {"": 0, "=": 0, "<": 1, ">": 3, "D": 4}    # 2 = marcado por control de calidad


def episodios(ev, presets: dict) -> dict:
    """Los episodios hipotéticos del simulador, con la composición que midió el laboratorio (SMA, ETFA).
    data/los_bronces.json se escribió cuando solo había prensa y dejaba en cero lo que no se había publicado:
    el PLS sin neutralizar aparecía sin Mn, Cu ni sulfato. Aquí se reemplaza por la mediana de las muestras del
    efluente en las fechas del episodio, y el caudal y la duración del PLS, por los del balance del titular."""
    out = json.loads(json.dumps(presets))
    for k, tipo, a, b in (("neutralizada", "neutralizada", "2026-11-27", "2026-12-07"),
                          ("peak", "neutralizada", "2026-12-02", "2026-12-07"),
                          ("pls", "pls", "2026-12-19", "2026-12-20")):
        c = ev.cfg["fuentes"][tipo]
        muestras, claves = ev._muestras_efluente(c["punto"])
        ks = [q for q in claves if a <= q[0] <= b]
        cs = [ev.composicion(tipo, horas(ev.t0, *q)) for q in ks]
        fechas = f"{len(ks)} muestra{'s' if len(ks) != 1 else ''} del {ks[0][0][8:]}-{ks[0][0][5:7]} al {ks[-1][0][8:]}-{ks[-1][0][5:7]}"
        for e in ("mn", "cu", "ph", "so4"):
            v = float(np.median([x[e] for x in cs]))
            out[k][e] = dict(v=round(v, 2) if e == "ph" else float(f"{v:.3g}"), fuente="sma" if e != "so4" else "est",
                             nota=f"mediana de laboratorio, {fechas}" if e != "so4"
                             else "estimado con el cociente SO₄/Mn medido en el río")
        out[k]["desde_h"] = horas(ev.t0, a, "00:00") if k != "neutralizada" else horas(ev.t0, a, "14:00")
    filas = [d for d in ev.descargas if d["inicio"] >= "2026-12-19T00:00" and d["fin"] <= "2026-12-21T00:00"]
    hs = sum(float(d["horas"]) for d in filas)
    q = sum(float(d["horas"]) * float(d.get("descarga_pls") or d["descarga_sf"]) for d in filas) / hs
    out["pls"]["Q_ls"] = dict(v=round(q), fuente="sma", nota="promedio del balance del titular, 19 y 20 de diciembre")
    out["pls"]["duracion_h"] = dict(v=round(hs), fuente="sma", nota="del 19-12 a las 00:00 al 21-12 a las 00:00, según el balance")
    return out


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


# monitoreo del titular publicado por la SMA (ficha 536), junto a la estación DGA del mismo lugar
SMA_EN_DGA = {
    "05721002": dict(punto="SF-AYL", nota="mismo lugar que la estación DGA"),
    "05721001": dict(punto="YL-ASF", nota="mismo lugar que la estación DGA"),
    "05722002": dict(punto="RM-LA", nota="Junta Molina, 5 km aguas arriba de Los Almendros y sin afluentes entre medio; la muestra no tiene el Molina del todo mezclado"),
}


def series_sma(ev):
    out = {}
    for c, x in SMA_EN_DGA.items():
        s = {}
        for p, gr in (("mn", "laboratorio"), ("cu", "laboratorio"), ("so4", "laboratorio"), ("ph", "terreno")):
            v = ev.serie(x["punto"], p, gr, con_qc=True)
            if v:
                s[p] = [[m["fecha"], _f(m["valor"], 4), 2 if m.get("qc") else 1 if m["censurado"] else 0] for m in v]
        out[c] = dict(punto=x["punto"], nota=x["nota"], series=s)
    return out


def vida_acuatica(ev):
    """Datos de toxicidad del CCME llevados a la dureza del Mapocho, con el tiempo que el Mn disuelto
    estimado en Los Almendros (conductividad DGA en línea × fracción disuelta medida) superó cada valor."""
    d = json.loads((RAIZ / "data/vida_acuatica.json").read_text())
    est = ev.mn_desde_ce_dga()
    fdis = 0.89   # mediana disuelto/total en Junta Molina (SMA), la más cercana a Los Almendros
    serie = [(e["fecha_hora"], e["mn"] * fdis) for e in est]

    def horas_sobre(v):
        tot = racha = mejor = 0.0
        prev = None
        for f, x in serie:
            if x > v:
                tot += 0.5
                racha = racha + 0.5 if prev and (np.datetime64(f) - np.datetime64(prev)) <= np.timedelta64(30, "m") else 0.5
                mejor = max(mejor, racha)
                prev = f
            else:
                racha, prev = 0.0, None
        return tot, mejor

    def fila(r, pend):
        aj = r["grupo"] in ("pez", "invertebrado", "anfibio")
        v = r["ug_L_dureza50"] * ((d["dureza_sitio"] / d["dureza_ref"]) ** pend if aj else 1) / 1000
        h, rch = horas_sobre(v)
        pr = d["presencia"].get(r["especie"], ["sv", "no verificado", []])
        return dict(r, mg_L=_f(v, 3), ajustado=aj, horas_LA=h, racha_LA=rch, vive=pr[0], vive_txt=pr[1], vive_fuentes=pr[2])

    # largo plazo: Mn disuelto típico después del pulso principal (Junta Molina, SMA, del 7 al 20-12)
    post = [m["valor"] * fdis for m in ev.serie("RM-LA", "mn", "laboratorio", "2026-12-07", "2026-12-20") if not m["censurado"]]
    largo_ref = dict(mediana=_f(np.median(post), 3), n=len(post), desde="2026-12-07", hasta="2026-12-20", punto="RM-LA")
    corto = [fila(r, d["pendiente_corto"]) for r in d["corto"]]
    largo = [fila(r, d["pendiente_largo"]) for r in d["largo"]]
    return dict(fuente=d["fuente"], nota_ajuste=d["nota_ajuste"], dureza=d["dureza_sitio"], fdis=fdis, largo_ref=largo_ref,
                desde=serie[0][0] if serie else None, hasta=serie[-1][0] if serie else None, corto=corto, largo=largo,
                fuentes=d["fuentes_presencia"], contexto=d["contexto"], ssd=sensibilidad_especies(ev, corto, largo, fdis, serie),
                recuperacion=recuperacion(ev), analogos=d.get("analogos", []), ph=acidez(ev, d["ph"]))


def acidez(ev, d):
    """Tiempo con el agua ácida en Los Almendros (pH DGA en línea cada 30 min) y en las muestras SMA,
    contra la línea base del mismo punto antes del derrame. El pH importa dos veces: por sí mismo, y
    porque a pH bajo los metales se disuelven más y son más tóxicos."""
    UMB = [6.5, 6.0, 5.5, 5.0, 4.5]
    serie = sorted((r["fecha_hora"], r["ph"]) for r in ev.dga_linea if r.get("ph") is not None)

    def tramo(desde, hasta, nombre):
        v = [x for f, x in serie if desde <= f < hasta]
        if not v:
            return None
        return dict(nombre=nombre, desde=desde, hasta=hasta, n=len(v), horas=len(v) / 2,
                    min=round(min(v), 2), mediana=round(float(np.median(v)), 2),
                    bajo={str(u): sum(x < u for x in v) / 2 for u in UMB})

    tramos = [t for t in (tramo("2026-12-01", "2026-12-07", "Pulso principal"),
                          tramo("2026-12-07", "2026-12-19", "Entre los dos derrames"),
                          tramo("2026-12-19", "2026-12-22", "Segundo derrame"))if t]
    todo = tramo("2026-12-01", "2026-12-24", "Todo el período con sensor")

    puntos = []
    for pu in ("SF-AYL", "RM-LA"):
        m = sorted((x["fecha"], x["valor"]) for o in ("terreno", "laboratorio") for x in ev.serie(pu, "ph", o))
        if not m:
            continue
        g = {}
        for nom, (de, ha) in (("antes", ("2000-01-01", "2026-11-24")), ("derrame", ("2026-11-24", "2026-12-19")),
                              ("segundo", ("2026-12-19", "2100-01-01"))):
            v = [x for f, x in m if de <= f < ha]
            if v:
                g[nom] = dict(n=len(v), min=round(min(v), 2), mediana=round(float(np.median(v)), 2),
                              pct_bajo_65=round(100 * sum(x < 6.5 for x in v) / len(v)))
        puntos.append(dict(punto=pu, **g))

    banda = next((b for b in d["bandas"] if b["min"] <= tramos[-1]["mediana"] < b["max"]), None) if tramos else None
    return dict(fuente=d["fuente"], url=d["url"], nota=d["_nota"], bandas=d["bandas"], tramos=tramos, todo=todo,
                puntos=puntos, banda_segundo=banda, desde=serie[0][0] if serie else None,
                umbrales=[str(u) for u in UMB])



def _betainc(a, b, x):
    """Beta incompleta regularizada I_x(a, b) (fracción continua de Lentz)."""
    if x <= 0 or x >= 1:
        return float(x >= 1)
    if x > (a + 1) / (a + b + 2):
        return 1.0 - _betainc(b, a, 1.0 - x)
    ln = math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b) + a * math.log(x) + b * math.log(1 - x)
    c, d = 1.0, 1.0 - (a + b) * x / (a + 1)
    d = 1.0 / (d if abs(d) > 1e-300 else 1e-300)
    h = d
    for m in range(1, 300):
        for num in (m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)), -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1))):
            d = 1.0 + num * d
            d = 1.0 / (d if abs(d) > 1e-300 else 1e-300)
            c = 1.0 + num / c
            c = c if abs(c) > 1e-300 else 1e-300
            h *= d * c
        if abs(d * c - 1) < 1e-12:
            break
    return math.exp(ln) * h / a


def _t_p(t, gl):
    """Valor p bilateral de la t de Student."""
    return _betainc(gl / 2, 0.5, gl / (gl + t * t))


def _t_q975(gl):
    lo, hi = 1.0, 20.0
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if _t_p(mid, gl) > 0.05 else (lo, mid)
    return (lo + hi) / 2


def recuperacion(ev, desde="2026-12-08", hasta="2026-12-18"):
    """Ritmo de baja del Mn en el río después del pulso principal: regresión de log(Mn − fondo previo) contra el
    tiempo, entre el fin de la descarga principal y la llegada del PLS del 19-12. La empresa informó descargas los
    días 12, 13 y 14, así que el exceso no baja de forma limpia: la pendiente sirve para decir si hay o no una
    tendencia que se pueda medir, no para proyectar cuándo se vuelve al fondo."""
    fondos = {"SF-VTO": ev.fondo("sf")["mn"], "SF-PMS": ev.fondo("sf")["mn"], "SF-AYL": ev.fondo("sf")["mn"], "RM-LA": 0.6}
    nombres = {"SF-VTO": "Túnel Ortiga", "SF-PMS": "Paso Marchant", "SF-AYL": "Antes Yerba Loca", "RM-LA": "Junta Molina"}
    filas = []
    for pu, f0 in fondos.items():
        ms = [m for m in ev.serie(pu, "mn", "laboratorio", desde, hasta) if not m["censurado"] and m["valor"] > f0]
        t = np.array([horas(ev.t0, m["fecha"], m["hora"]) / 24 for m in ms])
        y = np.log(np.array([m["valor"] - f0 for m in ms]))
        n = len(t)
        b, a = np.polyfit(t, y, 1)
        res = y - (a + b * t)
        se = math.sqrt(float(res @ res) / (n - 2) / float(((t - t.mean()) ** 2).sum()))
        q = _t_q975(n - 2)
        k = -b
        filas.append(dict(punto=nombres[pu], n=n, fondo=_f(f0, 3), k_dia=_f(k, 3), k_lo=_f(k - q * se, 3), k_hi=_f(k + q * se, 3),
                          vida_media_d=_f(math.log(2) / k, 3) if k > 0 else None, p=_f(_t_p(b / se, n - 2), 2),
                          r2=_f(1 - float(res @ res) / float(((y - y.mean()) ** 2).sum()), 2)))
    return dict(desde=desde, hasta=hasta, puntos=filas)


def _phi(z):
    return 0.5 * (1.0 + np.vectorize(math.erf)(np.asarray(z, float) / math.sqrt(2.0)))


def _ks_p(dn, n):
    """Valor p aproximado de Kolmogorov (con parámetros estimados es optimista: solo orienta)."""
    lam = (math.sqrt(n) + 0.12 + 0.11 / math.sqrt(n)) * dn
    return float(min(1.0, max(0.0, 2 * sum((-1) ** (k - 1) * math.exp(-2 * k * k * lam * lam) for k in range(1, 101)))))


def ajustar_ssd(valores_mg_l, semilla=2026, n_boot=2000):
    """Distribución de sensibilidad de especies (SSD) sobre log10 de un valor por especie: lognormal y
    log-logística (misma media y varianza en log). HC5 (concentración que protege al 95 % de las especies)
    con intervalo por bootstrap paramétrico; distancia de Kolmogorov-Smirnov y su valor p aproximado."""
    x = np.sort(np.log10(np.asarray(valores_mg_l, float)))
    n, mu, sd = len(x), float(x.mean()), float(x.std(ddof=1))
    ll_s = sd * math.sqrt(3) / math.pi
    cdf = {"lognormal": lambda v, m=mu, s=sd: _phi((np.asarray(v) - m) / s),
           "loglogistico": lambda v, m=mu, s=ll_s: 1 / (1 + np.exp(-(np.asarray(v) - m) / s))}
    q05 = {"lognormal": lambda m, s: m - 1.6448536 * s, "loglogistico": lambda m, s: m + s * math.sqrt(3) / math.pi * math.log(0.05 / 0.95)}
    rng = np.random.default_rng(semilla)
    out = {}
    emp_hi, emp_lo = np.arange(1, n + 1) / n, np.arange(0, n) / n
    for nombre, F in cdf.items():
        f = F(x)
        dn = float(max(np.max(emp_hi - f), np.max(f - emp_lo)))
        boot = []
        for _ in range(n_boot):
            y = rng.normal(mu, sd, n) if nombre == "lognormal" else mu + ll_s * np.log(1 / rng.uniform(1e-12, 1, n) - 1) * -1
            boot.append(q05[nombre](float(y.mean()), float(y.std(ddof=1))))
        hc5 = 10 ** q05[nombre](mu, sd)
        out[nombre] = dict(hc5=_f(hc5, 3), hc5_lo=_f(10 ** np.percentile(boot, 2.5), 3), hc5_hi=_f(10 ** np.percentile(boot, 97.5), 3),
                           ks_d=_f(dn, 3), ks_p=_f(_ks_p(dn, n), 2))
    return dict(n=n, centro_log10=_f(mu, 4), escala_log10=_f(sd, 4), log10=[_f(v, 4) for v in x], modelos=out,
                paf=lambda c: {k: float(F(np.log10(max(c, 1e-9)))) for k, F in cdf.items()})


def especies_cobre(dureza):
    """Valores de toxicidad del cobre (US EPA 1984, tablas 2 y 3) llevados a la dureza del sitio, en mg/L de Cu total."""
    c = json.loads((RAIZ / "data/vida_acuatica.json").read_text())["cobre"]
    ag = [dict(comun=r["comun"], especie=r["especie"], efecto="CL50/CE50", duracion="48–96 h",
               mg_L=_f(r["ug_L_dureza50"] * (dureza / c["dureza_ref"]) ** c["pendiente_agudo"] / 1000, 3)) for r in c["agudo"]]
    cr = [dict(comun=r["comun"], especie=r["especie"], efecto="valor crónico", duracion="ciclo de vida o primeras etapas",
               mg_L=_f(math.exp(np.mean([math.log(v * (dureza / h) ** c["pendiente_cronico"]) for v, h in r["ensayos"]])) / 1000, 3))
          for r in c["cronico"]]
    return dict(fuente=c["fuente"], agudo=ag, cronico=cr)


def sensibilidad_especies(ev, corto, largo, fdis, serie_la):
    """Fracción de especies de ensayo cuyo umbral queda bajo la exposición (PAF), por punto y metal: agudo con el mayor
    promedio de 96 h, crónico con la mediana del 07 al 20-12 (después del pulso principal). Mn disuelto (total × la
    fracción disuelta mediana en Junta Molina); Cu total, como en los ensayos de la EPA. Mezcla Mn + Cu por adición de
    respuestas (modos de acción independientes): msPAF = 1 − (1 − PAF_Mn)(1 − PAF_Cu)."""
    dureza = json.loads((RAIZ / "data/vida_acuatica.json").read_text())["dureza_sitio"]
    cu = especies_cobre(dureza)
    curvas = {"corto": ajustar_ssd([r["mg_L"] for r in corto]), "largo": ajustar_ssd([r["mg_L"] for r in largo]),
              "cu_corto": ajustar_ssd([r["mg_L"] for r in cu["agudo"]]), "cu_largo": ajustar_ssd([r["mg_L"] for r in cu["cronico"]])}

    def media96(ts, vs):
        if len(ts) < 2:
            return None
        h = np.arange(ts[0], ts[-1] + 1, 1.0)
        c = np.interp(h, ts, vs)
        if len(h) < 96:
            return float(c.mean())
        k = np.convolve(c, np.ones(96) / 96, mode="valid")
        return float(k.max())

    def exposicion(pu, par, f):
        ms = sorted((m for m in ev.serie(pu, par, "laboratorio", "2026-11-24", "2026-12-22") if not m["censurado"] and m["hora"]),
                    key=lambda m: horas(ev.t0, m["fecha"], m["hora"]))
        ts = [horas(ev.t0, m["fecha"], m["hora"]) for m in ms]
        post = [m["valor"] * f for m in ms if "2026-12-07" <= m["fecha"] <= "2026-12-20"]
        return media96(ts, [m["valor"] * f for m in ms]), (float(np.median(post)) if post else None), len(ms)

    puntos = []
    for pu, nombre in (("SF-VTO", "Túnel Ortiga"), ("SF-PMS", "Paso Marchant"), ("SF-AYL", "Antes Yerba Loca"), ("RM-LA", "Junta Molina")):
        mn96, mnmed, n = exposicion(pu, "mn", fdis)
        cu96, cumed, _ = exposicion(pu, "cu", 1.0)
        puntos.append((nombre, "muestras SMA", mn96, mnmed, n, cu96, cumed))
    if serie_la:
        ts = [horas(ev.t0, *f.split("T")) for f, _ in serie_la]
        # sin mediana crónica: la conductividad solo da Mn sobre 1,5 × el fondo, así que esa mediana saldría sesgada; sin Cu continuo
        puntos.append(("Los Almendros (DGA)", "conductividad cada 30 min", media96(ts, [v for _, v in serie_la]), None, len(serie_la), None, None))

    def paf(curva, x):
        return curvas[curva]["paf"](x)["lognormal"] if x else None

    def mezcla(a, b):
        return None if a is None or b is None else 1 - (1 - a) * (1 - b)

    filas = []
    for nombre, base, m96, med, n, c96, cmed in puntos:
        pc, pl = curvas["corto"]["paf"](m96) if m96 else {}, curvas["largo"]["paf"](med) if med else {}
        cc, cl = paf("cu_corto", c96), paf("cu_largo", cmed)
        r = lambda x: _f(x, 3) if x is not None else None
        filas.append(dict(punto=nombre, base=base, n=n, media96=r(m96), mediana_post=r(med),
                          paf_corto={k: _f(v, 3) for k, v in pc.items()}, paf_largo={k: _f(v, 3) for k, v in pl.items()},
                          cu_media96=r(c96), cu_mediana_post=r(cmed), cu_paf_corto=r(cc), cu_paf_largo=r(cl),
                          mspaf_corto=r(mezcla(pc.get("lognormal"), cc)), mspaf_largo=r(mezcla(pl.get("lognormal"), cl))))
    for c in curvas.values():
        c.pop("paf")
    return dict(curvas=curvas, puntos=filas, cobre=cu)


def _f(x, d=6):
    """Escalar numpy/py -> float redondeado (para JSON compacto y determinista)."""
    return float(f"{float(x):.{d}g}")


def segundo_derrame(ev):
    """El episodio del 19-12 contra el pulso principal, con lo que midió el río en Los Almendros
    (conductividad y pH DGA cada 30 min) y las muestras de la SMA. Ver scripts/contraste/segundo_derrame.py."""
    import datetime as _dt
    est = {e["fecha_hora"]: e["mn"] for e in ev.mn_desde_ce_dga()}
    dga = {r["fecha_hora"]: r for r in ev.dga_linea}
    out = []
    for nom, de, ha in (("Pulso principal", "2026-12-02", "2026-12-08"), ("Segundo derrame", "2026-12-19", "2026-12-22")):
        def col(campo):
            return [r[campo] for f, r in dga.items() if r.get(campo) is not None and de <= f[:10] < ha]
        mn = [v for f, v in est.items() if de <= f[:10] < ha]
        sma = {pu: [(m["fecha"], _f(m["valor"], 3)) for m in ev.serie(pu, "mn") if de <= m["fecha"] < ha]
               for pu in ("SF-AYL", "RM-LA")}
        out.append(dict(nombre=nom, desde=de, hasta=ha, ce_max=_f(max(col("ce_uScm")), 4), ph_min=round(min(col("ph")), 2),
                        mn_max=_f(max(mn), 3), mn_mediana=_f(float(np.median(mn)), 3),
                        sma={k: dict(max=max(x[1] for x in v), n=len(v)) for k, v in sma.items() if v}))
    # llegada y término del frente del segundo episodio en Los Almendros
    ser = sorted((f, r["ce_uScm"]) for f, r in dga.items() if r.get("ce_uScm") is not None and f >= "2026-12-19")
    sube = next((f for f, c in ser if c > 400), None)
    baja = next((f for f, c in ser if sube and f > sube and c < 400), None)
    horas = (_dt.datetime.fromisoformat(baja) - _dt.datetime.fromisoformat(sube)).total_seconds() / 3600 if sube and baja else None
    return dict(tramos=out, sube=sube, baja=baja, horas=horas and round(horas, 1),
                nota=(ev.cfg["descarga_supuesta"][0]["nota"] if ev.cfg.get("descarga_supuesta")
                      else ev.cfg["descarga_supuesta_reemplazada"]["nota"]))


def caudal_molina(ev, mejor: dict, C: dict) -> dict:
    """Caudal limpio del Molina al inicio y al final de la simulación, en el conjunto calibrado (m³/s). No se
    mide: es lo que falta en Los Almendros después de los otros aportes, así que su rango sale del conjunto."""
    n = len(C["factor"])
    p = {k: np.asarray(v, float) for k, v in C.items()}
    for k, v in (mejor | ev.cfg["fijos"]).items():
        p.setdefault(k, np.full(n, v, float) if isinstance(v, (int, float)) else v)
    q = ev.modelo(p, lote=n)["aportes"]["C-MOL"]["Q_t"]
    pct = lambda a: dict(p05=_f(np.percentile(a, 5), 3), p50=_f(np.median(a), 3), p95=_f(np.percentile(a, 95), 3))
    return dict(inicio=pct(np.broadcast_to(np.asarray(q[0][1], float), (n,))),
                fin=pct(np.broadcast_to(np.asarray(q[-1][1], float), (n,))), hora_fin=q[-1][0])


def construir_evento():
    ev = Evento(RAIZ)
    cfg = ev.cfg
    cal = vista_pagina(ev, json.loads((RAIZ / "data/calibracion.json").read_text()))   # mediana y rango ampliado
    trazado = json.loads((RAIZ / "data/osm/trazado.json").read_text())
    mejor = cal["mejor"] | {k: v for k, v in cfg["fijos"].items() if k not in cal["mejor"]}
    t0 = ev.t0

    # ---- modelo calibrado para el navegador (red completa, parámetros de la simulación representativa)
    m = ev.modelo(mejor)
    serie = [dict(inicio_h=x["inicio_h"], fin_h=x["fin_h"], Q=_f(x["Q"]), comp={k: _f(v) for k, v in x["comp"].items()})
             for x in m["descarga"]["serie"] if float(x["Q"]) > 0]
    nodos_cfg = ev.nodos()
    tramos = [dict(t, largo_m=round(t["largo_m"], 1), pendiente=round(t["pendiente"], 6),
                   coords=[[round(a, 5), round(b, 5)] for a, b in t["coords"]],
                   rio="Estero San Francisco" if t["id"].startswith("sf") else "Río Maipo" if t["id"].startswith("my") else "Río Mapocho")
              for t in m["tramos"]]
    # distancia de cada nodo desde la descarga, siguiendo el cauce
    km_nodo, sale = {cfg["nodo_descarga"]: 0.0}, {t["de"]: t for t in m["tramos"]}
    n_ = cfg["nodo_descarga"]
    while n_ in sale:
        km_nodo[sale[n_]["a"]] = km_nodo[n_] + sale[n_]["largo_m"] / 1000; n_ = sale[n_]["a"]
    modelo = dict(nodos={k: dict(lon=round(n["lon"], 5), lat=round(n["lat"], 5), z=n["z"], nombre=n["nombre"], corto=n["corto"],
                                 tipo="descarga" if k == cfg["nodo_descarga"] else "nodo", nota=n.get("nota_z", ""))
                         for k, n in nodos_cfg.items()},
                  tramos=tramos,
                  aportes={k: dict(Q=_f(a["Q"]), comp={e: _f(v) for e, v in a["comp"].items()},
                                   **({"Q_t": [[float(h), _f(q)] for h, q in a["Q_t"]]} if "Q_t" in a else {}),
                                   **({"carga": True} if a.get("carga") else {})) for k, a in m["aportes"].items()},
                  descarga=dict(nodo=cfg["nodo_descarga"], Q_hid=_f(m["descarga"]["Q_hid"]), serie=serie,
                                **({"Q_hid_t": [[float(h), _f(q)] for h, q in m["descarga"]["Q_hid_t"]]} if "Q_hid_t" in m["descarga"] else {})),
                  decaimiento={k: _f(v) for k, v in m["decaimiento"].items()}, geom={k: _f(v) for k, v in m["geom"].items()},
                  dx=m["dx"], horas=cfg["horas"], salida_min=60, temperatura_c=cfg["temperatura_c"], sinuosidad=cfg["sinuosidad"])
    if ev.mineral:   # pH con acidez mineral en el navegador (riosim.js, phEstado): Al y Fe por mg de SO₄ de la descarga
        r = ev.razones_metales()
        modelo["quimica"] = dict(al=_f(r["al"]), fe=_f(r["fe"]), n_al=r["n_al"], n_fe=r["n_fe"], punto=cfg["acidez_mineral"]["punto"])
    # Otros metales (#13): los que siguen a la descarga se estiman en el navegador como r · so4d
    om = ev.otros_metales()
    modelo["metales"] = {k: dict(r=_f(x["r"]), p25=_f(x["p25"]), p75=_f(x["p75"]), n=x["n"],
                                 deriva=_f(x["deriva"][cfg["otros_metales"]["puntos"][-1]], 3))
                         for k, x in om.items() if x["conservativo"] and k in cfg["otros_metales"]["simulables"]}
    Red(modelo)     # valida
    if "escala_Q_LA" in cal["mejor"] and "Q_LA" not in cal["mejor"]:
        # Con el caudal diario medido no hay un Q_LA calibrado; los análisis del panel que necesitan un caudal
        # único (dilución en la desembocadura, recuperación a un año) usan la mediana diaria del período
        # simulado × la escala de la simulación representativa.
        cal["mejor"]["Q_LA"] = float(cal["mejor"]["escala_Q_LA"]) * float(np.median([q for _, q in ev.caudal_la_diario()]))
    fondos = {}
    for k, a in cfg["aportes"].items():
        f = ev.fondo(k)
        fondos[a["nodo"]] = dict(nombre=a["nombre"], nota=a["nota"], **{x: (v if isinstance(v, str) else _f(v, 4)) for x, v in f.items()})

    # ---- puntos de control (posición en el modelo)
    puntos = []
    for pc in cfg["puntos_control"] + cfg["puntos_sin_datos"]:
        tid, i = ev.celda(m, pc)
        tr = next(t for t in m["tramos"] if t["id"] == tid)
        nx = max(4, round(tr["largo_m"] / m["dx"]))
        # km del cauce desde la descarga: el del nodo de aguas arriba más lo que avanza la celda.
        # Lo usa el panel para ubicar cada punto sin repetir el cálculo (panel/analisis/codigo).
        km0 = km_nodo.get(tr["de"])          # los afluentes no están sobre el cauce principal
        km = None if km0 is None else round(km0 + (i + 0.5) / nx * tr["largo_m"] / 1000, 2)
        puntos.append(dict(id=pc.get("punto_sma", pc.get("id")), nombre=pc["nombre"], corto=pc["corto"], tramo=tid, celda=i,
                           km=km, con_datos="punto_sma" in pc,
                           **({"mezcla": {k: pc["mezcla"][k] for k in ("desde", "beta")}} if pc.get("mezcla") else {})))

    # ---- mediciones (desde el 20-11) y línea base 2026 antes del evento
    PARS = {"mn": "laboratorio", "cu": "laboratorio", "so4": "laboratorio", "ph": "terreno", "ce": "terreno",
            "mn_dis": "laboratorio", "cu_dis": "laboratorio", "fe": "laboratorio",
            **{x: "laboratorio" for x in ("al", "zn", "cd", "ni", "as", "pb", "mo")}}
    lista = [pc["punto_sma"] for pc in cfg["puntos_control"]] + [cfg["control_yl"]["punto_sma"], "Agua Neutralizada", "PLS Afluente Planta Neutralización"]
    med, base = {}, {}
    for pu in lista:
        med[pu], base[pu] = {}, {}
        for par, gr in PARS.items():
            s_ = ev.serie(pu, par, gr, desde="2026-11-20", con_qc=True)
            med[pu][par] = [[f"{x['fecha']}T{x['hora']}" if x["hora"] else x["fecha"], _f(x["valor"], 4),
                             2 if x.get("qc") else 1 if x["censurado"] else 0, x["documento"]] for x in s_]
            b = [x["valor"] for x in ev.serie(pu, par, gr, desde="2026-01-01", hasta="2026-11-24") if not x["censurado"]]
            if b:
                base[pu][par] = dict(n=len(b), mediana=_f(np.median(b), 4), p95=_f(np.percentile(b, 95), 4), max=_f(max(b), 4))
    qc = [dict(punto=x["punto"], fecha=x["fecha"], hora=x["hora"], parametro=x["parametro"], valor=x["valor"], motivo=x["motivo"]) for x in ev.qc]

    # ---- caudal descargado: última versión + revisiones
    docs = json.loads((RAIZ / "data/sma/documentos.json").read_text())
    fecha_doc = {d["n"]: d["fecha"] for d in docs["documentos"]}
    revisiones = {}
    for r in ev.descargas_todas:
        if r["resumen"] == "1":
            continue
        revisiones.setdefault(r["documento"], []).append([r["inicio"], r["fin"], _f(float(r["descarga_sf"] or 0), 4) if r["descarga_sf"] != "" else None])
    ultima = [dict(inicio=r["inicio"], fin=r["fin"], q_ls=_f(float(r["descarga_sf"] or 0), 4), comentario=r["comentario"])
              for r in ev.descargas]
    # descarga no informada estimada (25–27-11): simulación representativa por hora y volumen del conjunto aceptado
    w0, w1 = (horas(t0, *x.split("T")) for x in cfg["rebalse"]["ventana"])
    C = {k: np.array(v) for k, v in cal["conjunto"].items()}
    fin = C["rebalse_inicio_h"] + C["rebalse_duracion_h"]
    vol = (C["rebalse_Q"] * C["rebalse_duracion_h"] + C["no_informada_Q"] * np.clip(w1 - fin, 0, None)) * 3600
    vol_pls = C["rebalse_Q"] * C["rebalse_duracion_h"] * 3600
    # caudal estimado (no informado) de la simulación representativa, por hora y por fuente
    no_inf = [dict(h=x["inicio_h"], **{k: _f(float(v) * 1000, 4) for k, v in x["partes"].items() if k != "informada"})
              for x in ev.serie_descarga(mejor) if any(k != "informada" and float(v) > 0 for k, v in x["partes"].items())]
    # Volumen del aporte residual de cada miembro, sumado hora a hora con los mismos factores por día y la misma caída tras
    # el cese que usa la simulación: la exponencial sola deja fuera los factores por día (0,16 a 1,4).
    n_c = len(C["factor"])
    q_res = next(x["q"] for x in ev.fuentes_descarga({**{k: np.full(n_c, v) for k, v in cfg["fijos"].items()}, **C}) if x["nombre"] == "residual")
    vol_res = sum(np.asarray(q_res(h), float) * np.ones(n_c) for h in range(int(cfg["horas"]))) * 3600
    informado = sum((dt_h(r["inicio"], r["fin"])) * float(r["descarga_sf"] or 0) / 1000 * 3600 for r in ev.descargas)

    ce = estimar_mn_desde_ce(ev, [pc["punto_sma"] for pc in cfg["puntos_control"] if pc["punto_sma"] != "DGA-LA"] + [cfg["control_yl"]["punto_sma"]])
    # estación DGA en línea (Los Almendros): cada 30 min desde el 20-11, y Mn estimado desde la conductividad
    meta_l = json.loads((RAIZ / "data/dga_linea/los_almendros.meta.json").read_text())
    dga_linea = dict(meta=meta_l,
                     serie=[[r["fecha_hora"], r["q_m3s"], r["ce_uScm"], r["ph"]] for r in ev.dga_linea if r["fecha_hora"] >= "2026-11-20"],
                     mn=[[e["fecha_hora"], _f(e["mn"], 3), _f(e["min"], 3), _f(e["max"], 3)] for e in ev.mn_desde_ce_dga()])
    ce = {k: dict({a: (_f(b, 4) if isinstance(b, float) else b) for a, b in v.items() if a != "estimaciones"},
                  est=[[f"{e['fecha']}T{e['hora']}", _f(e["mn"], 3), _f(e["min"], 3), _f(e["max"], 3), _f(e["ce"], 4)] for e in v["estimaciones"]])
          for k, v in ce.items()}
    return dict(
        t0=cfg["t0"], horas=cfg["horas"], modelo=modelo, fondos=fondos, puntos=puntos, control_yl=cfg["control_yl"],
        # cocientes metal/ΔSO₄ por punto y prueba de conservación (#13), para la tabla de Metodología
        otros_metales=dict(punto=cfg["otros_metales"]["punto"], umbral=cfg["otros_metales"]["umbral_deriva"],
                           metales={k: dict(r=_f(x["r"], 3), p25=_f(x["p25"], 3), p75=_f(x["p75"], 3), n=x["n"],
                                            conservativo=x["conservativo"], simulado=k in modelo["metales"],
                                            deriva={p: _f(d, 3) for p, d in x["deriva"].items()},
                                            deriva_ic=[_f(v, 3) for v in x["deriva_ic"]] if x["deriva_ic"] else None)
                                    for k, x in om.items()}),
        # La hora del primer rebalse sale de la cronología documentada (ver rangos.rebalse_inicio_h en
        # data/evento.json), no del borde de un rango ancho. El panel trae un corrector que atrasaba
        # ese frente 7 horas en las series ya calculadas; esta bandera le dice que no hay nada que
        # atrasar, y así su código queda intacto y no se aplica dos veces.
        hora_derrame_corregida=True,
        segundo=segundo_derrame(ev),
        mediciones=med, base=base, qc=qc, descarga=dict(ultima=ultima, doc=ev.doc_descarga, fecha_doc=fecha_doc,
        revisiones={str(k): v for k, v in sorted(revisiones.items(), key=lambda kv: int(kv[0]))},
        no_informada=no_inf, vol_no_informada_m3=dict(p05=_f(np.percentile(vol, 5), 3), p50=_f(np.median(vol), 3), p95=_f(np.percentile(vol, 95), 3)),
        vol_pls_m3=dict(p05=_f(np.percentile(vol_pls, 5), 3), p50=_f(np.median(vol_pls), 3), p95=_f(np.percentile(vol_pls, 95), 3)),
        vol_residual_m3=dict(p05=_f(np.percentile(vol_res, 5), 3), p50=_f(np.median(vol_res), 3), p95=_f(np.percentile(vol_res, 95), 3)),
        factor=dict(p05=_f(np.percentile(C["factor"], 5), 3), p50=_f(np.median(C["factor"]), 3), p95=_f(np.percentile(C["factor"], 95), 3), mejor=_f(mejor["factor"], 3)),
        factor_pls=dict(p05=_f(np.percentile(C["factor_pls"], 5), 3), p50=_f(np.median(C["factor_pls"]), 3), p95=_f(np.percentile(C["factor_pls"], 95), 3), mejor=_f(mejor["factor_pls"], 3)),
        vol_informado_m3=_f(informado, 4), ventana=cfg["rebalse"]["ventana"], nota_no_informada=cfg["rebalse"]["nota"],
        residual_desde=cfg["residual"]["desde"], nota_residual=cfg["residual"]["nota"]),
        fuentes={k: v["nota"] for k, v in cfg["fuentes"].items()},
        molina_q=caudal_molina(ev, mejor, C),
        ce=ce, calibracion={k: cal[k] for k in ("metodo", "semilla", "n_ronda", "aceptados", "puntaje_mejor", "puntaje_corte",
                                                 "puntaje_mediana_ronda1", "error_por_punto", "parametros", "mejor", "t_h", "bandas", "incertidumbre")}
        | {k: cal[k] for k in ("objetivo", "nautilus", "rangos_usados") if k in cal},
        ficha=dict(url=docs["url"], consultado=docs["consultado"], n_documentos=len(docs["documentos"])),
        mar=cal["mar"], nota_mar=cfg["nota_mar"], nota_acidez=cfg["nota_acidez"], prensa=cfg["prensa_aguas_abajo"],
        dga_linea=dga_linea, nota_rmla=next(pc["nota"] for pc in cfg["puntos_control"] if pc["punto_sma"] == "RM-LA"),
        q_la=ev.caudal_medido_la("2026-11-24T14:00", "2026-12-19T14:00"),
        q_sf=dict(ev.caudal_medido_la("2026-12-01", "2026-12-19T14:00", ev.dga_linea_sf),
                  inicio=ev.caudal_medido_la("2026-12-01", "2026-12-08", ev.dga_linea_sf)["mediana"],
                  fin=ev.caudal_medido_la("2026-12-12", "2026-12-19T14:00", ev.dga_linea_sf)["mediana"]), km_nodo={k: round(v, 2) for k, v in km_nodo.items()},
        osm=dict(fuente=trazado["fuente"], licencia=trazado["licencia"], km_total=trazado["km_total"]),
        supuestos_nodos={k: n.get("nota_z", "") for k, n in cfg["nodos"].items()},
        fraccion_disuelta=fraccion_disuelta(med),
        # verificación fuera de la calibración: el modelo contra las mediciones de aguas abajo
        # (scripts/contraste/aguas_abajo.py --guardar; se rehace cuando cambia la calibración)
        contraste_abajo=contraste_abajo())


def huella_calibracion() -> str:
    """Huella del conjunto aceptado de data/calibracion.json: los análisis guardados aparte la registran."""
    cal = json.loads((RAIZ / "data/calibracion.json").read_text())
    return hashlib.sha1(json.dumps(cal["conjunto"], sort_keys=True).encode()).hexdigest()[:12]


def contraste_abajo():
    """El contraste con las mediciones de aguas abajo (scripts/contraste/aguas_abajo.py --guardar), con un aviso
    si se calculó con otra calibración: en ese caso hay que volver a correrlo."""
    f = RAIZ / "data/contraste_abajo.json"
    if not f.exists():
        return None
    c = json.loads(f.read_text())
    if c.get("huella") != huella_calibracion():
        print("AVISO: data/contraste_abajo.json corresponde a otra calibración; "
              "corre scripts/contraste/aguas_abajo.py --guardar", file=sys.stderr)
        c["vigente"] = False
    return c


def dt_h(a, b):
    from datetime import datetime
    return (datetime.fromisoformat(b) - datetime.fromisoformat(a)).total_seconds() / 3600


def main():
    cfg = json.loads((RAIZ / "data/los_bronces.json").read_text())
    meta_dga = json.loads((RAIZ / "data/dga_mapocho_alto.meta.json").read_text())
    meds, est = dga.lee(RAIZ / "data/dga_mapocho_alto.csv")
    _, fondos_dga = construir_modelo(cfg, est, meds)
    evento = construir_evento()
    datos = dict(
        evento=evento, modelo=evento["modelo"], fondos=evento["fondos"], fondos_dga=fondos_dga, presets=episodios(Evento(RAIZ), cfg["presets"]),
        descarga_por_defecto="evento", nodo_descarga="DESC",
        estaciones=series(meds, est), estaciones_sma=series_sma(Evento(RAIZ)), vida=vida_acuatica(Evento(RAIZ)), umbrales=normas.UMBRALES, parametros=normas.PARAMETROS, medidos=normas.MEDIDOS,
        mapas=json.loads((RAIZ / "data/relieve/mapa_base.json").read_text()),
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
    print(f"web/datos.json ({len(js) // 1024} KB); última medición DGA {datos['procedencia']['ultima_medicion']}")
    print(f"  evento: {sum(len(v) for p in evento['mediciones'].values() for v in p.values())} mediciones SMA, "
          f"no informada {evento['descarga']['vol_no_informada_m3']} m3, informada {evento['descarga']['vol_informado_m3']} m3")
    for k, f in fondos_dga.items():
        print(f"  fondo {k:6s} {f['estacion']}  pH {f['ph']}  alk {f['alk']} (medida {f['alk_medida']}) meq/L  Mn {f['mn']}  Cu {f['cu']}  SO4 {f['so4']}  n={f['n']}")


def fraccion_disuelta(med):
    """Cuánto del metal medido viaja disuelto, en las muestras que traen las dos fracciones.

    La SMA publica Mn y Cu totales y disueltos del mismo frasco. El modelo transporta una sola
    especie y se ajusta contra la total, así que esta razón es lo que hay que aplicar para leer sus
    resultados como fracción disuelta. Se calcula solo con pares del mismo instante.
    """
    out = {}
    for par in ("mn", "cu"):
        por_punto, todos = {}, []
        for punto, series in med.items():
            tot = {r[0]: r[1] for r in series.get(par, []) if r[2] != 2}
            dis = {r[0]: r[1] for r in series.get(par + "_dis", []) if r[2] != 2}
            r = sorted(dis[t] / tot[t] for t in tot if t in dis and tot[t] > 0)
            if len(r) < 5:
                continue
            todos += r
            por_punto[punto] = dict(n=len(r), mediana=_f(r[len(r) // 2], 3),
                                    p10=_f(r[int(0.1 * len(r))], 3), p90=_f(r[min(len(r) - 1, int(0.9 * len(r)))], 3))
        if todos:
            todos.sort()
            out[par] = dict(puntos=por_punto, n=len(todos), mediana=_f(todos[len(todos) // 2], 3),
                            p10=_f(todos[int(0.1 * len(todos))], 3),
                            p90=_f(todos[min(len(todos) - 1, int(0.9 * len(todos)))], 3))
    return out


def _instalado():
    try:
        version("riosim")
        return True
    except Exception:
        return False


if __name__ == "__main__":
    main()
