"""Las observaciones del evento, armadas una sola vez (operador H, #34).

GLUE (scripts/calibrar.py), nautilus (scripts/calibrar_nautilus.py) y los contrastes comparan el
modelo con las mismas series. Aquí se arman; riosim/objetivo.py calcula los residuos y las dos
agregaciones. Una fuente de datos nueva se agrega en este archivo y la ven todos.

Cada serie es de uno de tres tipos:

- puntual: muestras con hora en un punto de control. Se compara el observable del modelo en el punto
  (con el operador de mezcla incompleta donde lo hay, ver Evento.observable) interpolado a la hora de
  cada muestra. Fuentes: laboratorio SMA, Mn y SO4 estimados desde la conductividad DGA en Los
  Almendros, y laboratorio DGA (con `dga_lab`).
- carga: Mn sobre el fondo × caudal DGA, sumado en cada ventana de VENTANAS_CARGA, en Los Almendros.
  Una fila por ventana.
- prensa: mediciones de prensa aguas abajo sin hora (con `prensa`). Se compara la mediana del modelo
  entre HORAS_MUESTREO de ese día, en el punto sin calibrar donde se tomó. Una fila por medición.

- pendiente (con `pendiente`): la pendiente de SO4 contra Mn (Theil–Sen) en cada punto, dividida por la de
  SF-VTO, en las muestras SMA con los dos parámetros, Mn sobre UMBRAL_PENDIENTE y antes del PLS (#46). El SO4 no
  se pierde, así que el cociente no depende de la masa descargada ni de la dilución, pero sí de la pérdida de
  Mn entre SF-VTO y el punto; dividir por SF-VTO cancela además la composición del efluente. Una fila por
  punto; su covarianza, conocida, sale de un bootstrap conjunto de los pares medidos.

`entra` dice si la serie cuenta en la función objetivo. Las que no (puntos con "puntaje": false en
evento.json, o excluidos para validar fuera de muestra) se calculan igual, para informar su error.
`grupo` es la σ que comparte la serie en la verosimilitud: la propia, salvo las del laboratorio DGA,
que comparten una σ por parámetro entre sus dos sitios.
"""
from __future__ import annotations

import csv
import math
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

from .evento import horas
from .red import ESPECIES

VENTANAS_CARGA = [("2026-12-01T00:00", "2026-12-08T00:00"), ("2026-12-19T00:00", "2026-12-22T07:00")]
FONDO_LA_MN = 0.6                  # mg/L: Mn en Los Almendros antes del evento
HORAS_MUESTREO = ("08:00", "18:00")   # prensa sin hora: ventana de terreno
UMBRAL_PENDIENTE = 0.5            # mg/L de Mn: bajo esto el SO4 lo fija el fondo y no el derrame
REF_PENDIENTE = "SF-VTO"          # primer punto bajo la descarga: la pendiente que trae el efluente
N_BOOTSTRAP = 400
# Bocatomas de canales con laboratorio DGA (#86): nombre en el informe → nombre en el catastro CNR (km del cauce).
# Las Mercedes y Las Manresas quedan fuera: no parecen agua del río en la bocatoma (#70).
CANALES_DGA = {"esperanza alto": "Esperanza Alto", "esperanza bajo": "Esperanza Bajo", "bombilla": "Bombilla",
               "tuc castillo": "TUC Castillo y Santa Cruz", "san josé": "San José Dos", "lo aguirre": "Lo Aguirre",
               "paico": "El Paico", "san miguel": "San Miguel", "romero": "Romero"}
SITIOS_DGA = {"antes de estero yerba loca": "SF-AYL", "antes estero yerba loca": "SF-AYL",
              "antes junta estero yerba loca": "SF-AYL", "los almendros": "DGA-LA"}


@dataclass
class Serie:
    nombre: str                 # "mn|SF-AYL", "mn|SF-AYL·DGA", "carga|DGA-LA", "prensa|aguas abajo"
    tipo: str                   # "puntual", "carga" o "prensa"
    j: int                      # columna del punto en Observaciones.puntos (prensa: una por fila, ver `filas`)
    especie: int                # índice en ESPECIES
    t: np.ndarray               # puntual: horas de muestreo
    v: np.ndarray               # valores medidos (carga: la carga observada de cada ventana)
    dias: int                   # unidades independientes: días distintos con muestra (carga: ventanas)
    entra: bool = True
    grupo: str = ""
    filas: list = field(default_factory=list)   # carga: (etiqueta, t, q, mn); prensa: (j, h0, h1, punto, fecha);
    #                                             pendiente: (j, t, j_ref, t_ref, punto)
    sigma: np.ndarray | None = None             # σ conocida por fila (pendiente); None: se integra (Jeffreys)
    cov: np.ndarray | None = None               # covarianza conocida entre filas (pendiente: comparten SF-VTO)

    def __post_init__(self):
        self.grupo = self.grupo or self.nombre


@dataclass
class Observaciones:
    puntos: list                # puntos a simular: los de control y, con prensa, los de aguas abajo
    series: list
    hasta: str | None           # nodo donde se puede cortar la red

    def __iter__(self):
        return iter(self.series)


def _dias(ev, tt):
    return len({int(math.floor((x + ev.t0.hour) / 24)) for x in tt})


def _corte_pls(ev):
    """Desde aquí el sulfato no se compara: la razón SO4/Mn del PLS no está medida."""
    return horas(ev.t0, *ev.cfg["intervalos_pls"][0]["desde"].split("T"))


def series_control(ev, especies, puntos, excluir=()):
    """Muestras con hora en los puntos de control: laboratorio SMA, y en DGA-LA lo estimado desde la conductividad."""
    out = []
    for par in especies:
        i = ESPECIES.index(par)
        obs = [o for o in ev.observaciones(par) if not o[3] and o[2] > 0]
        if par == "so4":
            obs = [o for o in obs if o[1] < _corte_pls(ev)]
        for j, pc in enumerate(puntos):
            oo = [(tt, v) for pu, tt, v, _ in obs if pu == pc["punto_sma"]]
            if not oo:
                continue
            tt, v = map(np.array, zip(*oo))
            entra = pc.get("puntaje", True) and pc["punto_sma"] not in excluir
            out.append(Serie(f"{par}|{pc['punto_sma']}", "puntual", j, i, tt, v, _dias(ev, tt), entra=entra))
    return out


_CARGA = {}


def carga_obs(ev, a, b):
    """Instantes (h), caudal DGA y Mn estimado desde la conductividad en Los Almendros entre a y b."""
    if (id(ev), a, b) not in _CARGA:
        q = {r["fecha_hora"]: r["q_m3s"] for r in ev.dga_linea if r["q_m3s"]}
        sel = [e for e in ev.mn_desde_ce_dga() if a <= e["fecha_hora"] < b and e["fecha_hora"] in q]
        _CARGA[(id(ev), a, b)] = (np.array([horas(ev.t0, *e["fecha_hora"].split("T")) for e in sel]),
                                  np.array([q[e["fecha_hora"]] for e in sel]), np.array([e["mn"] for e in sel]))
    return _CARGA[(id(ev), a, b)]


def serie_carga(ev, puntos):
    """La carga integrada en Los Almendros: fija el producto factor × (1 − pérdida), que el error en escala
    log de cada instante deja pasar con un sesgo sostenido."""
    j = next((j for j, pc in enumerate(puntos) if pc["punto_sma"] == "DGA-LA"), None)
    if j is None:
        return []
    filas, v = [], []
    for a, b in VENTANAS_CARGA:
        tt, qq, vv = carga_obs(ev, a, b)
        filas.append((f"DGA-LA {a[5:10]}", tt, qq, vv))
        v.append((np.maximum(vv - FONDO_LA_MN, 0) * qq).sum())
    return [Serie("carga|DGA-LA", "carga", j, ESPECIES.index("mn"), np.array([]), np.array(v), len(filas), filas=filas)]


def series_dga_lab(ev, especies, puntos, raiz):
    """Laboratorio de la DGA en el San Francisco antes de Yerba Loca y en Los Almendros (Mn, Cu y sulfato,
    este último solo antes de la fase ácida). Los resultados bajo el límite de detección se omiten; las
    muestras de canales no entran (no hay caudal) y sirven para validar."""
    ids = [pc["punto_sma"] for pc in puntos]
    corte = _corte_pls(ev)
    por = {}
    with open(Path(raiz) / "data/dga_laboratorio/muestras.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            lugar = r["lugar"].lower()
            pid = next((v for k, v in SITIOS_DGA.items() if k in lugar), None)
            if r["ambito"] != "rio" or pid is None:
                continue
            tt = horas(ev.t0, r["fecha"], r["hora"])
            for par in especies:
                x = r[par].strip()
                if not x or x.startswith("<") or "*" in x or (par == "so4" and tt >= corte) or tt < 0:
                    continue
                por.setdefault((par, pid), []).append((tt, float(x.replace(",", "."))))
    out = []
    for (par, pid), oo in sorted(por.items()):
        tt, v = map(np.array, zip(*sorted(oo)))
        out.append(Serie(f"{par}|{pid}·DGA", "puntual", ids.index(pid), ESPECIES.index(par), tt, v, _dias(ev, tt),
                         grupo=f"{par}|DGA"))
    return out


def series_canales_dga(ev, puntos, raiz):
    """Mn total del laboratorio DGA en bocatomas de canales del Mapocho (7 y 9-12), una serie por canal con una
    σ común (grupo «mn|canales·DGA»). Agrega a `puntos` un punto por canal, en su km del cauce. Los canales de un
    mismo día comparten el error del modelo, así que cada día cuenta una vez: un canal pesa 1/(canales del día)."""
    import json
    red = json.loads((Path(raiz) / "panel/analisis/data/red_cnr.json").read_text())
    km = {x["nombre"]: x["km_rio"] for x in red if x.get("rio") == "Mapocho" and x.get("km_rio") is not None}
    # km de cada nodo sobre el cauce, desde la descarga, como scripts/build.py (la geometría no depende de los parámetros)
    m = ev.modelo({**{k: (r["min"] + r["max"]) / 2 for k, r in ev.cfg["rangos"].items()}, **ev.cfg["fijos"]})
    sale = {t["de"]: t for t in m["tramos"]}
    km_nodo, n_ = {ev.cfg["nodo_descarga"]: 0.0}, ev.cfg["nodo_descarga"]
    while n_ in sale:
        km_nodo[sale[n_]["a"]] = km_nodo[n_] + sale[n_]["largo_m"] / 1000
        n_ = sale[n_]["a"]
    filas = []
    with open(Path(raiz) / "data/dga_laboratorio/muestras.csv", encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            nombre = next((v for k, v in CANALES_DGA.items() if k in r["lugar"].lower()), None)
            x = r["mn"].strip()
            if r["ambito"] != "canal" or nombre is None or not x or x.startswith("<"):
                continue
            filas.append((nombre, r["fecha"], horas(ev.t0, r["fecha"], r["hora"]), float(x.replace(",", "."))))
    por_dia = {}
    for _, f, _, _ in filas:
        por_dia[f] = por_dia.get(f, 0) + 1
    out = []
    for nombre, f, tt, v in filas:
        k = km[nombre]
        t = next(t for t in m["tramos"] if t["de"] in km_nodo and t["a"] in km_nodo and km_nodo[t["de"]] <= k < km_nodo[t["a"]])
        fr = (k - km_nodo[t["de"]]) / (km_nodo[t["a"]] - km_nodo[t["de"]])
        puntos.append(dict(punto_sma="canal " + nombre, tramo=t["id"], fraccion=fr, corto=nombre, puntaje=False))
        out.append(Serie(f"mn|canal {nombre}·DGA", "puntual", len(puntos) - 1, ESPECIES.index("mn"), np.array([tt]),
                         np.array([v]), 1.0 / por_dia[f], grupo="mn|canales·DGA"))
    return out


def theil_sen(x, y):
    """Pendiente de Theil–Sen de y contra x: la mediana de las pendientes entre todos los pares. x e y pueden
    traer un eje de lote adelante, (..., n); devuelve (...)."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    i, j = np.triu_indices(x.shape[-1], 1)
    dx, dy = x[..., j] - x[..., i], y[..., j] - y[..., i]
    with np.errstate(divide="ignore", invalid="ignore"):
        m = np.where(dx != 0, dy / dx, np.nan)
    return np.nanmedian(m, axis=-1)


def pares_so4_mn(ev, punto, umbral=UMBRAL_PENDIENTE, desde_h=0.0, hasta_h=None):
    """Muestras SMA con Mn y SO4 en la misma botella (fecha y hora), Mn > umbral, antes del PLS: (t_h, mn, so4)."""
    hasta_h = _corte_pls(ev) if hasta_h is None else min(hasta_h, _corte_pls(ev))
    mn = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie(punto, "mn") if not m["censurado"] and m["hora"]}
    so = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie(punto, "so4") if not m["censurado"] and m["hora"]}
    filas = sorted((horas(ev.t0, *k), mn[k], so[k]) for k in mn if k in so and mn[k] > umbral)
    filas = [f for f in filas if desde_h <= f[0] < hasta_h]
    return tuple(np.array(c) for c in zip(*filas)) if filas else (np.array([]),) * 3


def cociente_pendiente(ev, punto, umbral=UMBRAL_PENDIENTE, desde_h=0.0, hasta_h=None, n_boot=N_BOOTSTRAP, semilla=46):
    """Cociente medido pendiente(punto)/pendiente(SF-VTO), su bootstrap (n_boot,) remuestreando los pares de cada
    punto por separado, y los pares usados."""
    tp, mp, sp = pares_so4_mn(ev, punto, umbral, desde_h, hasta_h)
    tr, mr, sr = pares_so4_mn(ev, REF_PENDIENTE, umbral, desde_h, hasta_h)
    if len(tp) < 3 or len(tr) < 3:
        return None
    rng = np.random.default_rng(semilla)
    ip, ir = rng.integers(0, len(tp), (n_boot, len(tp))), rng.integers(0, len(tr), (n_boot, len(tr)))
    boot = theil_sen(mp[ip], sp[ip]) / theil_sen(mr[ir], sr[ir])
    return dict(cociente=float(theil_sen(mp, sp) / theil_sen(mr, sr)), boot=boot, t=tp, t_ref=tr,
                pendiente=float(theil_sen(mp, sp)), pendiente_ref=float(theil_sen(mr, sr)))


def serie_pendiente(ev, puntos, umbral=UMBRAL_PENDIENTE, minimo_validos=0.95, excluir=(), n_boot=N_BOOTSTRAP, semilla=46):
    """La serie de cocientes de pendiente SO4/Mn (#46): una fila por punto de control con pares, salvo SF-VTO.

    Las filas comparten el denominador (SF-VTO), así que no son independientes: el bootstrap es conjunto (en
    cada réplica se remuestrea SF-VTO una vez y cada punto por separado) y la serie lleva la covarianza del
    log10 de los cocientes, que la verosimilitud usa entera. Un punto cuyo bootstrap deja menos de
    `minimo_validos` de cocientes positivos no acota nada y queda fuera."""
    ids = [pc["punto_sma"] for pc in puntos]
    if REF_PENDIENTE not in ids:
        return []
    tr, mr, sr = pares_so4_mn(ev, REF_PENDIENTE, umbral)
    if len(tr) < 3:
        return []
    rng = np.random.default_rng(semilla)
    ir = rng.integers(0, len(tr), (n_boot, len(tr)))
    ref, ref_boot = theil_sen(mr, sr), theil_sen(mr[ir], sr[ir])
    filas, v, boots = [], [], []
    for j, pc in enumerate(puntos):
        pu = pc["punto_sma"]
        if pu == REF_PENDIENTE or not pc.get("puntaje", True) or pu in excluir:
            continue
        tp, mp, sp = pares_so4_mn(ev, pu, umbral)
        if len(tp) < 3:
            continue
        ip = rng.integers(0, len(tp), (n_boot, len(tp)))
        c, b = theil_sen(mp, sp) / ref, theil_sen(mp[ip], sp[ip]) / ref_boot
        if c <= 0 or np.mean(b > 0) < minimo_validos:
            continue
        filas.append((j, tp, ids.index(REF_PENDIENTE), tr, pu))
        v.append(float(c))
        boots.append(b)
    if not filas:
        return []
    B = np.array(boots).T                                  # (réplicas, filas)
    ok = np.all(B > 0, axis=1)
    lb = np.log10(B[ok])
    cov = np.atleast_2d(np.cov(lb, rowvar=False))
    return [Serie("pendiente|SO4/Mn", "pendiente", -1, ESPECIES.index("so4"), np.array([]), np.array(v), len(filas),
                  filas=filas, sigma=np.sqrt(np.diag(cov)), cov=cov)]


def puntos_prensa(ev, sin_prensa=()):
    """Las mediciones de prensa con Mn en puntos sin calibrar, y esos puntos como puntos a simular."""
    sin_datos = {q["id"]: q for q in ev.cfg["puntos_sin_datos"]}
    filas = [r for r in ev.cfg["prensa_aguas_abajo"] if "mn" in r and r["punto"] in sin_datos and r["punto"] not in sin_prensa]
    puntos = []
    for pid in dict.fromkeys(r["punto"] for r in filas):
        q = sin_datos[pid]
        d = dict(punto_sma=pid, tramo=q["tramo"], corto=q.get("corto", pid), puntaje=False)
        d.update({k: q[k] for k in ("fraccion", "km_trazado", "pos") if k in q})
        puntos.append(d)
    return filas, puntos


def armar(ev, especies=("mn", "cu", "so4"), excluir=(), carga=True, dga_lab=False, prensa=False, sin_prensa=(),
          solo_objetivo=False, raiz=None, pendiente=False, canales=False):
    """Todas las series de una calibración o un contraste.

    especies: parámetros que se comparan en los puntos de control. excluir: puntos (o "carga") fuera del
    objetivo. carga: la carga integrada en Los Almendros. dga_lab: laboratorio de la DGA. prensa: mediciones
    de prensa aguas abajo, salvo los puntos de sin_prensa. solo_objetivo: deja fuera las series que no
    entran (nautilus no las calcula). pendiente: los cocientes de pendiente SO4/Mn (#46). canales: Mn del
    laboratorio DGA en bocatomas de canales (#86)."""
    excluir = set(excluir)
    puntos = list(ev.cfg["puntos_control"])
    series = series_control(ev, especies, puntos, excluir)
    if solo_objetivo:
        series = [s for s in series if s.entra]
    if dga_lab:
        series += series_dga_lab(ev, especies, puntos, raiz or ev.raiz)
    if carga and "carga" not in excluir and "DGA-LA" not in excluir:
        series += serie_carga(ev, puntos)
    if pendiente and "pendiente" not in excluir:
        series += serie_pendiente(ev, puntos, excluir=excluir)
    hasta = "C-MOL"
    if prensa:
        filas, extra = puntos_prensa(ev, set(sin_prensa))
        puntos += extra
        ids = [pc["punto_sma"] for pc in puntos]
        pr = [(ids.index(r["punto"]), horas(ev.t0, r["fecha"], HORAS_MUESTREO[0]), horas(ev.t0, r["fecha"], HORAS_MUESTREO[1]),
               r["punto"], r["fecha"]) for r in filas]
        if pr:
            series.append(Serie("prensa|aguas abajo", "prensa", -1, ESPECIES.index("mn"), np.array([]),
                                np.array([r["mn"] for r in filas], float), len(pr), filas=pr))
    if canales:
        series += series_canales_dga(ev, puntos, raiz or ev.raiz)
    if prensa or canales:
        # la red se corta en el nodo final del tramo más lejano con un punto (no hace falta llegar al mar)
        orden = [t["id"] for t in ev.cfg["tramos"]]
        ultimo = max((pc for pc in puntos if "tramo" in pc), key=lambda pc: orden.index(pc["tramo"]))
        hasta = ev.cfg["tramos"][orden.index(ultimo["tramo"])]["a"]
    return Observaciones(puntos, series, hasta)


def cobre_decantado(muestras, fraccion=0.5):
    """¿El cobre de la muestra decantó antes de tomarla? Una lista de (cociente, cociente río abajo, marcada).

    `muestras`: dicts con km, fecha, hora, mn y cu (total, mg/L). En estas aguas ya neutras el cobre viaja casi todo
    pegado a partículas y cerca de la mitad del manganeso va disuelto, así que el cobre se queda atrás donde el agua se
    detiene (una compuerta cerrada, un canal sin corriente). La muestra se marca si su cociente Cu/Mn es menor que
    `fraccion` del de la muestra tomada río abajo ese mismo día a la hora más cercana. En agua que corre eso no puede
    pasar: aunque el cobre no se perdiera nada, el cociente solo subiría lo que baja el manganeso entre los dos puntos,
    menos de 1,5 veces en los 35 km que separan a estos canales."""
    cociente = [m["cu"] / m["mn"] if m.get("cu") and m.get("mn") else None for m in muestras]
    minutos = lambda m: int(m["hora"][:2]) * 60 + int(m["hora"][3:5])      # noqa: E731
    out = []
    for i, m in enumerate(muestras):
        abajo = [j for j, o in enumerate(muestras) if m.get("hora") and o.get("hora") and o["fecha"] == m["fecha"] and o["km"] > m["km"] and cociente[j]]
        if cociente[i] is None or not abajo:
            out.append((cociente[i], None, False))
            continue
        r = cociente[min(abajo, key=lambda j: abs(minutos(muestras[j]) - minutos(m)))]
        out.append((cociente[i], r, cociente[i] < fraccion * r))
    return out
