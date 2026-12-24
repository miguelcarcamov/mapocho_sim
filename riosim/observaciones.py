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
    filas: list = field(default_factory=list)   # carga: (etiqueta, t, q, mn); prensa: (j, h0, h1, punto, fecha)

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
                if x.startswith("<") or (par == "so4" and tt >= corte) or tt < 0:
                    continue
                por.setdefault((par, pid), []).append((tt, float(x.replace(",", "."))))
    out = []
    for (par, pid), oo in sorted(por.items()):
        tt, v = map(np.array, zip(*sorted(oo)))
        out.append(Serie(f"{par}|{pid}·DGA", "puntual", ids.index(pid), ESPECIES.index(par), tt, v, _dias(ev, tt),
                         grupo=f"{par}|DGA"))
    return out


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
          solo_objetivo=False, raiz=None):
    """Todas las series de una calibración o un contraste.

    especies: parámetros que se comparan en los puntos de control. excluir: puntos (o "carga") fuera del
    objetivo. carga: la carga integrada en Los Almendros. dga_lab: laboratorio de la DGA. prensa: mediciones
    de prensa aguas abajo, salvo los puntos de sin_prensa. solo_objetivo: deja fuera las series que no
    entran (nautilus no las calcula)."""
    excluir = set(excluir)
    puntos = list(ev.cfg["puntos_control"])
    series = series_control(ev, especies, puntos, excluir)
    if solo_objetivo:
        series = [s for s in series if s.entra]
    if dga_lab:
        series += series_dga_lab(ev, especies, puntos, raiz or ev.raiz)
    if carga and "carga" not in excluir and "DGA-LA" not in excluir:
        series += serie_carga(ev, puntos)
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
            # la red se corta en el nodo final del tramo más lejano con prensa (no hace falta llegar al mar)
            orden = [t["id"] for t in ev.cfg["tramos"]]
            ultimo = max((pc for pc in puntos if "tramo" in pc), key=lambda pc: orden.index(pc["tramo"]))
            hasta = ev.cfg["tramos"][orden.index(ultimo["tramo"])]["a"]
    return Observaciones(puntos, series, hasta)
