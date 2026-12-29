"""Modelo del evento real (24-11 al 20-12-2026) con los datos entregados a la SMA.

Entradas (todas en data/):
  sma/mediciones.csv   muestras de laboratorio acreditado (ETFA) y terreno, por punto y hora
  sma/descargas.csv    caudal estimado por el titular hacia el río San Francisco, por intervalo
  sma/puntos.json      coordenadas de los puntos de monitoreo
  evento.json          red, supuestos y rangos de los parámetros a calibrar

El tiempo del modelo se cuenta en horas desde T0 (inicio del primer intervalo del balance).
"""
from __future__ import annotations

import copy
import csv
import datetime as dt
import functools
import json
import math
import statistics as st
from collections import defaultdict
from pathlib import Path

import numpy as np

from .quimica import alk_dic_desde_ph_pco2, alk_mineral_meq, ph_desde_alk_dic, ph_mineral
from .red import ESPECIES, comp_descarga, largo_m

RAIZ = Path(__file__).resolve().parents[1]


def _memo(f):
    """Guarda por instancia el resultado de una función que solo depende de los datos medidos (no de los
    parámetros del lote). fondo() y razon_so4_mn() recorren todas las mediciones y se llaman miles de veces
    por lote: con esto la verosimilitud es ~3.7× más rápida, con el mismo resultado bit a bit. Devuelve una
    copia, para que quien la reciba pueda modificarla sin tocar lo guardado."""
    @functools.wraps(f)
    def g(self, *args, **kw):
        cache = self.__dict__.setdefault("_cache", {})
        k = (f.__name__, args, tuple(sorted(kw.items())))
        if k not in cache:
            cache[k] = f(self, *args, **kw)
        return copy.deepcopy(cache[k])
    return g


def horas(t0: dt.datetime, fecha: str, hora: str = "") -> float:
    t = dt.datetime.fromisoformat(f"{fecha}T{hora or '12:00'}")
    return (t - t0).total_seconds() / 3600.0



class BalanceInvalido(ValueError):
    """El caudal medido en Los Almendros no alcanza para los aportes aguas arriba del Molina (Molina < 0,3 m³/s
    algún día). `invalidos` marca los miembros del lote que fallan (o es un booleano si no hay lote)."""
    def __init__(self, msg, invalidos):
        super().__init__(msg)
        self.invalidos = np.asarray(invalidos, bool)

class Evento:
    def __init__(self, raiz: Path = RAIZ):
        self.raiz = Path(raiz)
        self.cfg = json.loads((self.raiz / "data" / "evento.json").read_text())
        self.t0 = dt.datetime.fromisoformat(self.cfg["t0"])
        # el fondo de Cu también se pierde aguas abajo de Los Almendros (#84): {tramo: {especie: k (1/h)}}
        self.decaimiento_fondo = {t: dict(v) for t, v in self.cfg.get("decaimiento_fondo", {}).get("tramos", {}).items()} or None
        self.puntos = json.loads((self.raiz / "data" / "sma" / "puntos.json").read_text())
        self._lee_mediciones()
        self._lee_descargas()
        tz = self.raiz / "data" / "osm" / "trazado.json"
        self.trazado = json.loads(tz.read_text()) if tz.exists() else None
        self._dga = None
        def _linea(nombre):
            f = self.raiz / "data" / "dga_linea" / nombre
            if not f.exists():
                return []
            with open(f) as fh:
                return [{k: (r[k] if k == "fecha_hora" else (float(r[k]) if r[k] != "" else None)) for k in r} for r in csv.DictReader(fh)]
        self.dga_linea = _linea("los_almendros.csv")
        self.dga_linea_sf = _linea("san_francisco.csv")

    def _en_trazado(self, km):
        """Índice del vértice del trazado OSM más cercano a una distancia (km desde la junta SF–Molina)."""
        return int(np.argmin(np.abs(np.asarray(self.trazado["km"]) - km)))

    # ---------------------------------------------------------------- datos
    def _lee_mediciones(self):
        """Promedia réplicas (mismo punto, fecha, hora, parámetro, grupo). Aplica el control de calidad."""
        g = defaultdict(list)
        with open(self.raiz / "data" / "sma" / "mediciones.csv") as fh:
            for r in csv.DictReader(fh):
                g[(r["punto"], r["fecha"], r["hora"], r["parametro"], r["grupo"])].append(r)
        self.med, self.qc = [], []
        for (pu, f, h, pa, gr), rs in g.items():
            cens = any(r["indicador"] != "=" for r in rs)
            v = st.mean(float(r["valor"]) for r in rs)
            m = dict(punto=pu, fecha=f, hora=h, parametro=pa, grupo=gr, valor=v, censurado=cens,
                     n=len(rs), documento=rs[0]["documento"], informe=rs[0]["informe"])
            motivo = self._control(m)
            # Dos documentos que informan valores distintos para la misma muestra: no se promedian (el promedio
            # no figura en ninguno). Las réplicas de un mismo documento sí se promedian.
            docs = {r["documento"] for r in rs}
            vs = [float(r["valor"]) for r in rs]
            if not motivo and len(docs) > 1 and max(vs) - min(vs) > 0.05 * max(abs(x) for x in vs):
                motivo = "documentos discrepan: " + ", ".join(f"{float(r['valor']):g} (doc. {r['documento']})" for r in rs)
            if motivo:
                self.qc.append(dict(m, motivo=motivo))
                m["qc"] = motivo
            self.med.append(m)

    def _control(self, m) -> str:
        for regla in self.cfg["control_calidad"]:
            if all(m.get(k) == v for k, v in regla["si"].items()):
                return regla["motivo"]
        if m["parametro"] == "ph" and not (0 < m["valor"] < 14):
            return "pH fuera de 0–14"
        return ""

    def serie(self, punto, parametro, grupo="laboratorio", desde="", hasta="9999", con_qc=False):
        out = [m for m in self.med if m["punto"] == punto and m["parametro"] == parametro and m["grupo"] == grupo
               and desde <= m["fecha"] <= hasta and (con_qc or not m.get("qc"))]
        return sorted(out, key=lambda m: (m["fecha"], m["hora"]))

    def _lee_descargas(self):
        with open(self.raiz / "data" / "sma" / "descargas.csv") as fh:
            filas = list(csv.DictReader(fh))
        self.descargas_todas = filas
        ult = max(int(r["documento"]) for r in filas)
        self.doc_descarga = ult
        self.descargas = [r for r in filas if int(r["documento"]) == ult and r["resumen"] == "0"]
        # El balance del documento 53 dejó en blanco descargas históricas y necesitaba un parche; desde el 54 cada
        # balance trae la historia completa (el 64 coincide con el 49), así que se usa siempre el último (#114).

    @_memo
    def _muestras_efluente(self, pu):
        """Muestras de laboratorio de un efluente por (fecha, hora), y las claves que traen Mn, Cu y pH."""
        muestras = defaultdict(dict)
        for m in self.med:
            if m["punto"] == pu and m["grupo"] == "laboratorio" and m["parametro"] in ("mn", "cu", "ph", "so4", "fe") and not m.get("qc"):
                muestras[(m["fecha"], m["hora"])][m["parametro"]] = m["valor"]
        return muestras, sorted(k for k, v in muestras.items() if {"mn", "cu", "ph"} <= set(v))

    def composicion(self, tipo: str, t_h: float) -> dict:
        """Muestra del efluente (o del PLS) vigente al tiempo t_h: la última anterior; antes de la primera, la mediana de todas."""
        c = self.cfg["fuentes"][tipo]
        if "fija" in c:
            x = c["fija"]
            return dict(x, fuente=c["nota"])
        muestras, claves = self._muestras_efluente(c["punto"])
        return self._composicion_muestra(c, muestras, claves, t_h)

    def composicion_interpolada(self, tipo: str, t_h: float) -> dict:
        """Composición al tiempo t_h, interpolada en el tiempo entre la muestra anterior y la siguiente (el pH, en H⁺).
        Antes de la primera muestra y después de la última, la de `composicion`. Con una sola muestra vigente por
        intervalo del balance, la concentración saltaba en el borde del intervalo y no cuando cambió el efluente:
        el PLS pasaba de 1.183 a 2.032 mg/L de Mn a las 14:00 del 20-12, con el caudal constante."""
        c = self.cfg["fuentes"][tipo]
        if "fija" in c:
            return self.composicion(tipo, t_h)
        muestras, claves = self._muestras_efluente(c["punto"])
        ts = [horas(self.t0, *k) for k in claves]
        i = int(np.searchsorted(ts, t_h, side="right"))
        if i == 0 or i == len(ts):
            return self._composicion_muestra(c, muestras, claves, t_h)
        a, b = (self._composicion_muestra(c, muestras, claves, ts[j]) for j in (i - 1, i))
        w = (t_h - ts[i - 1]) / (ts[i] - ts[i - 1])
        out = {e: (1 - w) * a[e] + w * b[e] for e in ("mn", "cu", "so4", "fe")}
        out["ph"] = -math.log10((1 - w) * 10 ** -a["ph"] + w * 10 ** -b["ph"])
        return dict(out, fuente=f"{a['fuente']} a {' '.join(claves[i]).strip()}, interpolada")

    def _composicion_muestra(self, c, muestras, claves, t_h) -> dict:
        pu = c["punto"]
        previas = [k for k in claves if horas(self.t0, *k) <= t_h]
        if previas:
            k = previas[-1]
            x = muestras[k]
        else:   # antes de la primera muestra: la mediana de todas, no la primera (que puede ser un extremo)
            k = None
            x = {par: float(np.median([muestras[c][par] for c in claves if par in muestras[c]]))
                 for par in ("mn", "cu", "ph", "so4", "fe") if any(par in muestras[c] for c in claves)}
        if "so4" in x:
            so4 = x["so4"]
        elif "so4_razon_fija" in c:
            so4 = x["mn"] * c["so4_razon_fija"]
        else:
            so4 = x["mn"] * self.razon_so4_mn(**c["so4_desde_razon"])
        fe = x.get("fe", float(np.median([v["fe"] for v in muestras.values() if "fe" in v])))
        return dict(ph=x["ph"], mn=x["mn"], cu=x["cu"], so4=so4, fe=fe,
                    fuente=f"{pu} {k[0]} {k[1]}".strip() if previas else
                    f"{pu}: mediana de las {len(claves)} muestras (anterior a la primera, {claves[0][0]})")

    def acidez_metales(self, c: dict) -> float:
        """Acidez mineral (meq/L) que liberan los metales al hidrolizarse al mezclarse con el río:
        Σ carga·C/M de las especies en `acidez_metales` (Kirby y Cravotta 2005). El Mn no se cuenta:
        en el río sigue ~90 % disuelto (datos SMA), así que no libera su acidez."""
        M = {"fe": 55.845, "cu": 63.546, "al": 26.982, "mn": 54.938}
        return float(sum(z * c.get(e, 0.0) / M[e] for e, z in self.cfg.get("acidez_metales", {}).items()))

    # ------------------------------------------------------------ acidez mineral (#31)
    @property
    def mineral(self) -> bool:
        """Química con acidez mineral (riosim/quimica.py, alk_mineral): Al, Fe(III) y Cu(II) se hidrolizan según
        el pH y el HSO₄⁻ cuenta. Sin ella, solo carbonatos y el H⁺ libre de la descarga."""
        return bool(self.cfg.get("acidez_mineral", {}).get("activa", False))

    @_memo
    def razones_metales(self) -> dict:
        """Al y Fe por mg de SO₄ sobre el fondo, en el punto del río más cercano a la descarga (los efluentes no
        informan Al ni SO₄). El modelo no los transporta: se siguen con el SO₄, que no se pierde, para que la
        alcalinidad que llevan unida sus hidróxidos se conserve igual que ellos (con el Mn, que sí se pierde,
        aparecía alcalinidad de la nada). Al/ΔSO₄ es el mismo en SF-VTO, SF-PMS y SF-AYL (0,074–0,079). La misma
        razón se aplica al PLS y al agua neutralizada, al salir y en el río, para que la cuenta sea consistente."""
        cfg = self.cfg["acidez_mineral"]
        out = {"so4_fondo": self.fondo_sin_metales(cfg["aporte_fondo"])["so4"]}
        for met in ("al", "fe"):
            v, _ = self.razones(met, "so4", cfg["punto"], cfg["desde"], cfg["aporte_fondo"], 3.0)
            out[met], out[f"n_{met}"] = float(np.median(v)), len(v)
        return out

    @_memo
    def razones(self, met, base, punto, desde, aporte_fondo, factor):
        """Cocientes metal / Δbase en las muestras de un punto desde `desde`: Δbase es la especie base (SO₄ o Mn)
        sobre el fondo del aporte, lo que trajo la descarga. Solo muestras con la base > factor × el fondo, para
        que el cociente sea de la descarga y no del río. Devuelve (cocientes de las detectadas, n de censuradas)."""
        f0 = self.fondo_sin_metales(aporte_fondo)[base]
        so = {(m["fecha"], m["hora"]): m["valor"] for m in self.serie(punto, base, desde=desde) if not m["censurado"]}
        v, cens = [], 0
        for m in self.serie(punto, met, desde=desde):
            k = (m["fecha"], m["hora"])
            if k in so and so[k] > factor * f0:
                if m["censurado"]:
                    cens += 1
                else:
                    v.append(m["valor"] / (so[k] - f0))
        return v, cens

    @_memo
    def otros_metales(self) -> dict:
        """Metales que el modelo no transporta (#13), estimados con el Mn que trajo la descarga: metal = r · ΔMn,
        con ΔMn el Mn simulado sobre el de la celda al inicio. Se usa el Mn y no el SO₄ porque es lo que se
        calibra: el SO₄ simulado queda 1,2–1,5 veces sobre lo medido (scripts/contraste/otros_metales.py), el Mn
        cerca de 1. Para cada candidato, el cociente metal/ΔMn en cada punto del río con su dispersión. Un metal se estima
        si el cociente se mantiene de la descarga hacia aguas abajo: la mediana de cada punto queda dentro de un
        factor `umbral_deriva` de la del punto de referencia. Si crece, el metal tiene otras fuentes en el camino
        (sedimento resuspendido, afluentes) y la descarga no lo explica sola; si cae, precipita o se adsorbe.
        El cociente que se usa es el del punto de referencia, el más cercano a la descarga."""
        cfg = self.cfg["otros_metales"]
        ref, puntos = cfg["punto"], cfg["puntos"]
        rng = np.random.default_rng(cfg.get("semilla", 13))
        out = {}
        for met in cfg["candidatos"]:
            por = {}
            for pu in puntos:
                v, cens = self.razones(met, cfg["base"], pu, cfg["desde"], cfg["aporte_fondo"], cfg["factor_fondo"])
                if len(v) >= cfg["min_muestras"]:
                    por[pu] = dict(mediana=float(np.median(v)), p25=float(np.percentile(v, 25)),
                                   p75=float(np.percentile(v, 75)), n=len(v), censuradas=cens)
            if ref not in por:
                continue
            r0 = por[ref]["mediana"]
            deriva = {pu: x["mediana"] / r0 for pu, x in por.items()}
            # intervalo de 95 % del cociente del último punto respecto del de referencia (bootstrap de ambos)
            ult = puntos[-1]
            ic = None
            if ult in por and ult != ref:
                a, _ = self.razones(met, cfg["base"], ref, cfg["desde"], cfg["aporte_fondo"], cfg["factor_fondo"])
                b, _ = self.razones(met, cfg["base"], ult, cfg["desde"], cfg["aporte_fondo"], cfg["factor_fondo"])
                bs = [np.median(rng.choice(b, len(b))) / np.median(rng.choice(a, len(a))) for _ in range(cfg["n_boot"])]
                ic = [float(np.percentile(bs, 2.5)), float(np.percentile(bs, 97.5))]
            u = cfg["umbral_deriva"]
            out[met] = dict(r=r0, p25=por[ref]["p25"], p75=por[ref]["p75"], n=por[ref]["n"], puntos=por,
                            deriva=deriva, deriva_ic=ic, conservativo=all(1 / u <= d <= u for d in deriva.values()))
        return out

    def comp_agua(self, c: dict) -> dict:
        """Composición transportada de un agua de la descarga con pH, Mn, Cu y SO₄ medidos (DIC = 0)."""
        if not self.mineral:
            return comp_descarga(c["ph"], c["mn"], c["cu"], c["so4"], self.acidez_metales(c))
        r = self.razones_metales()
        alk = alk_mineral_meq(c["ph"], 0.0, c["cu"], c["so4"], al=r["al"] * c["so4"], fe=r["fe"] * c["so4"],
                              T_c=self.cfg["temperatura_c"])
        return comp_descarga(c["ph"], c["mn"], c["cu"], c["so4"], self.acidez_metales(c), alk=float(alk))

    def ph(self, y):
        """pH de un estado simulado y (..., especies); el Al y el Fe se siguen con el SO₄ de la descarga (so4d)."""
        e = {s: y[..., i] for i, s in enumerate(ESPECIES)}
        T = self.cfg["temperatura_c"]
        if not self.mineral:
            return ph_desde_alk_dic(e["alk"], e["dic"], T)
        r = self.razones_metales()
        return ph_mineral(e["alk"], e["dic"], e["cu"], e["so4"], al=r["al"] * e["so4d"], fe=r["fe"] * e["so4d"], T_c=T)

    @_memo
    def razon_so4_mn(self, punto, desde, hasta) -> float:
        """Mediana de (SO4 − fondo)/(Mn − fondo) en un punto durante la descarga: ambos vienen de ella."""
        f = self.fondo("sf")
        mn = {(m["fecha"], m["hora"]): m["valor"] for m in self.serie(punto, "mn", desde=desde, hasta=hasta)}
        r = [(m["valor"] - f["so4"]) / (mn[(m["fecha"], m["hora"])] - f["mn"])
             for m in self.serie(punto, "so4", desde=desde, hasta=hasta)
             if (m["fecha"], m["hora"]) in mn and mn[(m["fecha"], m["hora"])] > 5 * f["mn"]]
        return float(np.median(r))

    # ---------------------------------------------------------------- red
    def nodos(self):
        out = {}
        for k, n in self.cfg["nodos"].items():
            if "punto_sma" in n:
                lon, lat = self.puntos[n["punto_sma"]]["lon"], self.puntos[n["punto_sma"]]["lat"]
            elif "lon" in n:
                lon, lat = n["lon"], n["lat"]
            else:   # ubicado sobre el trazado OSM por su distancia
                lon, lat = self.trazado["coords"][self._en_trazado(n["km_trazado"])]
            out[k] = dict(n, lon=lon, lat=lat)
        return out

    @_memo
    def fondo(self, aporte) -> dict:
        """Composición del aporte; con acidez mineral, la alcalinidad transportada incluye los OH que el Cu del
        fondo tiene unidos y el HSO₄⁻ (con eso, el pH de la fuente sola sigue siendo el medido)."""
        f = self.fondo_sin_metales(aporte)
        if self.mineral:
            f["alk"] = float(alk_mineral_meq(f["ph"], f["dic"], f["cu"], f["so4"], T_c=self.cfg["temperatura_c"]))
        return f

    @_memo
    def fondo_sin_metales(self, aporte) -> dict:
        """Composición del aporte: mediana antes del evento en el punto SMA indicado, o valores fijos."""
        a = self.cfg["aportes"][aporte]
        if "fija" in a:
            x = dict(a["fija"])
        elif "dga" in a:
            x = self._fondo_dga(a)
        else:
            x = {}
            for p in ("mn", "cu", "so4"):
                v = [m["valor"] for m in self.serie(a["punto_sma"], p, desde=a["desde"], hasta=a["hasta"])]
                x[p] = float(np.median(v))
            x["ph"] = float(np.median([m["valor"] for m in self.serie(a["punto_sma"], "ph", "terreno", a["desde"], a["hasta"])]))
        lp, n_lp, origen_lp = self.pco2_fuente(aporte)
        alk, dic = alk_dic_desde_ph_pco2(x["ph"], 10 ** lp, self.cfg["temperatura_c"])
        return dict(alk=float(alk), dic=float(dic), mn=x["mn"], cu=x["cu"], so4=x["so4"], so4d=0.0, ph=x["ph"],
                    log10_pco2=lp, n_pco2=n_lp, origen_pco2=origen_lp)

    MIN_PARES_PCO2 = 5

    @_memo
    def pco2_fuente(self, aporte):
        """log10 pCO2 [atm] del agua de un aporte, con cuántos pares y de dónde (#31).

        Con un solo pCO2 para todas las fuentes, el pH de la mezcla no depende de él (la mezcla de aguas en
        equilibrio con el mismo CO2 conserva el CO2 y promedia el HCO3⁻), y el modelo quedaba ~0,3 alto en Los
        Almendros. El San Francisco ácido trae mucho más CO2 que el Molina; con el de cada fuente, la mezcla lo
        hereda. Se estima con pH y alcalinidad medidos en la misma muestra:
        - punto SMA: laboratorio (alcalinidad) y terreno (pH) desde `pco2_desde` (por defecto el 1-1-2026)
          hasta el fin de la ventana de fondo;
        - estación DGA (`dga`, o `dga_pco2` para un fondo fijo): pH y alcalinidad o bicarbonato del mismo día,
          nov–feb 2016–2025, como el fondo; si ahí hay pocos pares, todo el registro de la estación.
        Con menos de MIN_PARES_PCO2 pares se usa log10_pco2_atm de evento.json."""
        from datetime import date
        from .quimica import log10_pco2_desde_ph_alk
        a, T = self.cfg["aportes"][aporte], self.cfg["temperatura_c"]
        lp, n, origen = None, 0, ""
        if "punto_sma" in a:
            desde = a.get("pco2_desde", "2026-01-01")
            al = {(m["fecha"], m["hora"]): m["valor"] for m in self.serie(a["punto_sma"], "alcalinidad", desde=desde, hasta=a["hasta"])
                  if not m["censurado"] and m["valor"] > 0}
            ph = {(m["fecha"], m["hora"]): m["valor"] for m in self.serie(a["punto_sma"], "ph", "terreno", desde, a["hasta"])}
            k = sorted(set(al) & set(ph))
            if k:
                v = log10_pco2_desde_ph_alk(np.array([ph[x] for x in k]), np.array([al[x] / 50.04 for x in k]), T)
                lp, n, origen = float(np.median(v)), len(k), f"SMA {a['punto_sma']}, alcalinidad y pH de terreno, {desde} a {a['hasta']}"
        elif "dga" in a or "dga_pco2" in a:
            from . import dga
            from .calidad import pco2_pares
            if self._dga is None:
                self._dga = dga.lee(self.raiz / "data" / "dga_mapocho_alto.csv")[0]
            est = a.get("dga_pco2", a.get("dga"))
            lp, n = pco2_pares(self._dga, est, date(2016, 1, 1), date(2025, 12, 31), meses={11, 12, 1, 2}, T_c=T)
            origen = f"DGA {est}, pH y alcalinidad o bicarbonato del mismo día, nov–feb 2016–2025"
            if n < self.MIN_PARES_PCO2:   # pocos pares en la temporada: todo el registro de la estación
                lp, n = pco2_pares(self._dga, est, date(1900, 1, 1), date(2100, 1, 1), T_c=T)
                origen = f"DGA {est}, pH y alcalinidad o bicarbonato del mismo día, todo el registro"
        if lp is None or n < self.MIN_PARES_PCO2:
            return float(self.cfg["log10_pco2_atm"]), n, "valor general de evento.json (sin pares suficientes)"
        return lp, n, origen

    def _fondo_dga(self, a) -> dict:
        """Mediana DGA nov–feb 2016–2025 en la estación del aporte; Mn supuesto si la estación no lo mide."""
        from datetime import date
        from . import dga
        from .calidad import fondo
        if self._dga is None:
            self._dga = dga.lee(self.raiz / "data" / "dga_mapocho_alto.csv")[0]
        f = fondo(self._dga, a["dga"], date(2016, 1, 1), date(2025, 12, 31), meses={11, 12, 1, 2})
        x = {k: f[k][0] for k in ("ph", "mn", "cu", "so4")}
        if x["mn"] is None:
            x["mn"] = a["mn_supuesto"]
        if None in x.values():
            raise ValueError(f"faltan datos DGA en {a['dga']}: {x}")
        return x

    def fuentes_descarga(self, p: dict) -> list[dict]:
        """Fuentes que llegan al río, cada una con Q(t) por bloque horario (vector del lote) y composición.

        - informada: intervalos del último balance del titular × `factor`.
        - supuesta: tramos sin balance publicado (`descarga_supuesta`), con el caudal supuesto × `factor`, que baja
          hasta la fracción `cierre_frac` al final (calibrada; 1 = constante).
        - continuada (`continuar_descarga`): desde el fin del último balance hasta `hasta` (o el fin de la ventana),
          la última tasa informada × `factor`, constante. Es un supuesto: el titular informa cada día que se mantiene.
        - rebalse: pulso de PLS del 25-11 (no informado): inicio, duración y caudal calibrados.
        - no_informada: agua neutralizada a caudal constante desde el fin del rebalse hasta el 27-11 14:00.
        - factor_pls: factor propio para la descarga informada o supuesta de PLS (19 y 20-12); si falta, se usa factor.
        - fin_descarga_h (opcional, #86): horas desde el inicio del bloque `corte_descarga.inicio` hasta que la
          descarga se detiene. El volumen del bloque se conserva y se concentra en ese lapso, y el residual
          parte en el corte en vez de en `residual.desde`.
        - residual: desde el 07-12 14:00, Q_res·exp(−(t−t_res)/τ) con composición de agua neutralizada:
          representa lo que la descarga informada no explica (filtraciones no informadas o removilización
          de Mn depositado en el cauce; con estos datos no se distinguen).
        """
        cfg = self.cfg
        H = int(cfg["horas"])
        bloques = np.arange(H, dtype=float)
        f = np.asarray(p.get("factor", 1.0), float)
        # el PLS del 19-12 tiene su propio factor: el titular no tiene por qué subinformar igual en cada episodio
        f_pls = np.asarray(p.get("factor_pls", p.get("factor", 1.0)), float)
        out = []

        def solape(a, b, ini, fin):
            return np.clip(np.minimum(fin, b) - np.maximum(ini, a), 0, 1)

        # La composición de cada bloque solo depende de los datos medidos, no de los parámetros: se guarda por
        # instancia (como _memo) y se reutiliza entre lotes. Quien la lee no la modifica.
        comps = self.__dict__.setdefault("_comp_bloque", {})

        def comp_h(tipo, a, b):
            """Composición en cada bloque horario: la del centro de la parte del bloque que cae en [a, b]."""
            def g(h0):
                t = (max(h0, a) + min(h0 + 1, b)) / 2
                if (tipo, t) not in comps:
                    comps[tipo, t] = self.comp_agua(self.composicion_interpolada(tipo, t))
                return comps[tipo, t]
            return g

        # Sin balance: el caudal baja en línea recta desde el último informado hasta `cierre_frac` de él al detenerse.
        # La conductividad en Los Almendros cae desde las 00:30 del 21-12; con caudal constante el modelo subía.
        fc = np.asarray(p.get("cierre_frac", 1.0), float)

        def cierre(h0, a, b):
            ini, fin = max(h0, a), min(h0 + 1, b)
            return (1 - (1 - fc) * ((ini + fin) / 2 - a) / (b - a)) * max(0.0, fin - ini)

        # Corte de un bloque del balance (#86): la descarga para a las a + L y el volumen del bloque cabe en [a, a + L]
        corte = cfg.get("corte_descarga", {}).get("inicio") if "fin_descarga_h" in p else None
        L_corte = np.asarray(p.get("fin_descarga_h", 0.0), float)

        def cortada(h0, a, b):
            return (b - a) / L_corte * solape(h0, h0 + 1, a, a + L_corte)

        def agregar(nombre, r, forma, **extra):
            """Un intervalo del balance, separado en PLS y agua neutralizada cuando el titular informó ambos."""
            a, b, q = horas(self.t0, *r["inicio"].split("T")), horas(self.t0, *r["fin"].split("T")), float(r["descarga_sf"] or 0) / 1000.0
            if q <= 0:
                return
            es_pls = any(x["desde"] <= r["inicio"] < x["hasta"] for x in cfg["intervalos_pls"])
            # en esos intervalos, el agua neutralizada es la descarga total menos la columna «Descarga PLS» del balance
            # (desde el 19-12); si el titular no la informó, todo el intervalo es PLS
            pls = r.get("descarga_pls") or ""
            qn = max(0.0, q - float(pls) / 1000.0) if es_pls and pls != "" else (0.0 if es_pls else q)
            # horas fuera de las que el caudal es cero: [a, b], o [a, a + L] en el bloque cortado (#86)
            soporte = (a, max(b, a + float(np.max(L_corte)))) if forma is cortada else (a, b)
            for tipo, qt, ff in (("pls", q - qn, f_pls), ("neutralizada", qn, f)):
                if qt <= 1e-9:
                    continue
                c = self.composicion(tipo, (a + b) / 2)
                fuente = c.pop("fuente")
                out.append(dict(nombre=nombre, tipo=tipo, fuente=fuente, crudo=c, comp_h=comp_h(tipo, a, b), inicio_h=a, fin_h=b,
                                comp=self.comp_agua(c), soporte=soporte,
                                q=lambda h0, a=a, b=b, qt=qt, ff=ff: qt * ff * forma(h0, a, b), **extra))

        for r in self.descargas:
            agregar("informada", r, cortada if r["inicio"] == corte else (lambda h0, a, b: solape(h0, h0 + 1, a, b)))
        for r in cfg.get("descarga_supuesta", []):   # tramos sin balance publicado: caudal supuesto × factor
            agregar("supuesta", r, cierre, estimado=True)
        cont = cfg.get("continuar_descarga")
        if cont:   # después del último balance, la última tasa informada sigue igual hasta `hasta` (supuesto, 28-12)
            ult = max((r for r in self.descargas if float(r["descarga_sf"] or 0) > 0), key=lambda r: r["fin"])
            fin = cont.get("hasta") or (dt.datetime.fromisoformat(cfg["t0"]) + dt.timedelta(hours=H)).isoformat(timespec="minutes")
            if fin > ult["fin"]:
                agregar("continuada", dict(ult, inicio=ult["fin"], fin=fin, comentario=cont["nota"]),
                        lambda h0, a, b: solape(h0, h0 + 1, a, b), estimado=True)
        if "rebalse_Q" in p:
            w0, w1 = (horas(self.t0, *x.split("T")) for x in cfg["rebalse"]["ventana"])
            ini = np.asarray(p["rebalse_inicio_h"], float)
            fin = ini + np.asarray(p["rebalse_duracion_h"], float)
            cp = self.composicion("pls_rebalse", w0)
            out.append(dict(nombre="rebalse", tipo="pls", fuente=cp.pop("fuente"), crudo=cp, estimado=True,
                            comp=self.comp_agua(cp),
                            q=lambda h0: np.asarray(p["rebalse_Q"], float) * solape(h0, h0 + 1, ini, fin)))
            cn = self.composicion("neutralizada", w0)
            out.append(dict(nombre="no_informada", tipo="neutralizada", fuente=cn.pop("fuente"), crudo=cn, estimado=True,
                            comp=self.comp_agua(cn),
                            q=lambda h0: np.asarray(p.get("no_informada_Q", 0.0), float) * solape(h0, h0 + 1, fin, w1)))
        if "residual_Q" in p:
            tr = horas(self.t0, *cfg["residual"]["desde"].split("T"))
            cr = self.composicion("neutralizada", tr)
            if corte:   # el residual parte cuando se corta la descarga (vector del lote)
                tr = horas(self.t0, *corte.split("T")) + L_corte
            q0, tau = np.asarray(p["residual_Q"], float), np.asarray(p["residual_tau_h"], float)
            abajo = np.asarray(p.get("frac_residual_abajo", 0.0), float)   # el resto entra bajo SF-AYL (ver modelo)
            # Multiplicador opcional por día (`residual_mDD`: bloque de 24 h desde las 14:00 del DD-12, el mismo
            # corte del balance diario). Los episodios del 7, 12, 13, 14 y 16 al 18-12 no siguen una sola
            # exponencial: sin estos parámetros el residual es la exponencial sola, como antes.
            dias = [(horas(self.t0, f"2026-12-{k[-2:]}", "14:00"), np.asarray(v, float))
                    for k, v in sorted(p.items()) if k.startswith("residual_m")]

            def por_dia(h0):
                c = h0 + 0.5
                return next((v for a, v in dias if a <= c < a + 24), 1.0)

            # Después del cese informado (evento.json → cierre) lo medido cae en días y no en semanas. `cierre_m` es el
            # nivel del aporte al cese frente a la exponencial de diciembre, y `cierre_tau_h`, su decaimiento desde ahí
            # (scripts/ajuste_cierre.py). `cierre_s`, opcional, es un aporte sostenido que no decae después del cese
            # (la filtración sigue activa, #114), en la misma escala que `cierre_m`. Sin estos parámetros el residual
            # sigue como antes.
            tc = horas(self.t0, *cfg["cierre"]["desde"].split("T")) if "cierre_tau_h" in p else math.inf

            def cierre(h0):
                c = h0 + 0.5
                if c <= tc:
                    return 1.0
                return (np.asarray(p["cierre_m"], float) * np.exp(-(c - tc) / np.asarray(p["cierre_tau_h"], float))
                        + np.asarray(p.get("cierre_s", 0.0), float))
            out.append(dict(nombre="residual", tipo="neutralizada", fuente=cr.pop("fuente"), crudo=cr, estimado=True,
                            comp=self.comp_agua(cr),
                            q=lambda h0: (1.0 - abajo) * q0 * por_dia(h0) * cierre(h0) * np.exp(-np.maximum(0.0, h0 + 0.5 - tr) / tau) * solape(h0, h0 + 1, tr, H)))
        return out

    def serie_descarga(self, p: dict) -> list[dict]:
        """Bloques horarios con el caudal total (vector del lote) y la composición de la mezcla de fuentes.
        Cada bloque trae también el caudal de cada fuente (`partes`), para graficar."""
        fuentes = self.fuentes_descarga(p)
        serie = []
        for h0 in range(int(self.cfg["horas"])):
            qt = 0.0
            masa = {e: 0.0 for e in ESPECIES}
            partes = {}
            for fu in fuentes:
                s = fu.get("soporte")
                if s and (h0 + 1 <= s[0] or h0 >= s[1]):   # fuera de su intervalo el caudal es exactamente cero
                    continue
                q = np.asarray(fu["q"](float(h0)), float)
                if not np.any(q > 0):
                    continue
                qt = qt + q
                partes[fu["nombre"]] = partes.get(fu["nombre"], 0.0) + q
                comp = fu["comp_h"](float(h0)) if "comp_h" in fu else fu["comp"]
                for e in ESPECIES:
                    masa[e] = masa[e] + q * comp[e]
            if not partes:
                continue
            qt = np.asarray(qt, float)
            seguro = np.where(qt > 0, qt, 1.0)
            serie.append(dict(inicio_h=float(h0), fin_h=float(h0 + 1), Q=qt,
                              comp={e: np.asarray(masa[e], float) / seguro for e in ESPECIES}, partes=partes))
        return serie

    def modelo(self, p: dict, lote: int | None = None, hasta: str | None = None) -> dict:
        """Diccionario para red.Red. `p` trae los parámetros (escalares o vectores si hay lote).
        Con `hasta` = id de nodo se recorta la red (para calibrar más rápido)."""
        cfg, nodos = self.cfg, self.nodos()
        tramos = []
        for t in cfg["tramos"]:
            if t.get("trazado"):   # trazado real OSM: largo medido, vértices cada ~1 km para dibujar
                i0, i1 = self._en_trazado(nodos[t["de"]]["km_trazado"]), self._en_trazado(nodos[t["a"]]["km_trazado"])
                km = self.trazado["km"]
                L = (km[i1] - km[i0]) * 1000
                sel, ult = [i0], km[i0]
                for i in range(i0 + 1, i1):
                    if km[i] - ult >= 1.0:
                        sel.append(i); ult = km[i]
                coords = [self.trazado["coords"][i] for i in sel + [i1]]
            else:
                coords = [[nodos[t["de"]]["lon"], nodos[t["de"]]["lat"]]] + \
                         [[self.puntos[v]["lon"], self.puntos[v]["lat"]] for v in t.get("pasa_por", [])] + \
                         [[nodos[t["a"]]["lon"], nodos[t["a"]]["lat"]]]
                L = largo_m(coords, cfg["sinuosidad"])
            z0, z1 = nodos[t["de"]]["z"], nodos[t["a"]]["z"]
            tramos.append(dict(id=t["id"], de=t["de"], a=t["a"], coords=coords, largo_m=L, pendiente=max((z0 - z1) / L, 1e-4)))
        if hasta:
            keep, n = [], hasta
            ids = {t["a"]: t for t in tramos}
            orden = []
            while n in ids:
                orden.append(ids[n]); n = ids[n]["de"]
            # todo lo que drena al nodo `hasta` (y el primer tramo bajo él si se pide observar ahí)
            sale = {t["de"]: t for t in tramos}
            def drena(nodo):
                while nodo in sale:
                    if nodo == hasta:
                        return True
                    nodo = sale[nodo]["a"]
                return nodo == hasta
            keep = [t for t in tramos if drena(t["de"]) and t["de"] != hasta]
            if hasta in sale:
                keep.append(sale[hasta])
            tramos = keep
        usados = {t["de"] for t in tramos} | {t["a"] for t in tramos}
        serie = self.serie_descarga(p)
        q_hid = np.max(np.broadcast_arrays(*[np.asarray(x["Q"], float) for x in serie]), axis=0)
        p = dict(p)
        if "Q_SF" in p:   # caudal medido en el San Francisco antes de Yerba Loca, aguas abajo de la descarga:
            # se le resta la descarga mediana del período medido (1 al 19-12)
            h0, h1 = horas(self.t0, "2026-12-01", "00:00"), horas(self.t0, "2026-12-19", "14:00")
            qd = np.median(np.stack(np.broadcast_arrays(*[np.asarray(x["Q"], float) for x in serie if h0 <= x["inicio_h"] < h1])), axis=0)
            p["Q_sf"] = np.maximum(np.asarray(p["Q_SF"], float) - qd, 0.5 * np.asarray(p["Q_SF"], float))
        q_t = {}
        if "escala_Q_SF" in p:   # caudal natural del San Francisco que sigue la serie DGA diaria, escalada
            qs = self.caudal_sf_diario()
            esc = np.asarray(p["escala_Q_SF"], float)
            q_t["sf"] = [[h, esc * q] for h, q in qs]
            p["Q_sf"] = q_t["sf"][0][1]
        if "escala_Q_LA" in p:   # caudal en Los Almendros = serie DGA diaria × escala (curva de descarga)
            esc_la = np.asarray(p["escala_Q_LA"], float)
            qla = self.caudal_la_diario()
            sf = dict(q_t.get("sf", []))
            hs = sorted({h for h, _ in qla} | set(sf))
            def _en(serie, h):   # escalón vigente a la hora h
                return next(q for hh, q in reversed(serie) if hh <= h)
            # caudal hidráulico de la descarga por día: el mayor de los tramos de la serie que tocan ese día
            fin = hs[1:] + [float("inf")]
            qhid_t = []
            for a, b in zip(hs, fin):
                qs = [np.asarray(x["Q"], float) for x in serie if x["inicio_h"] < b and x["fin_h"] > a]
                qhid_t.append([a, np.max(np.broadcast_arrays(*qs), axis=0) if qs else 0.0 * q_hid])
            q_t["mol"] = [[h, esc_la * _en(qla, h) - np.asarray(p["Q_yl"], float) - qh
                           - (_en(q_t["sf"], h) if sf else np.asarray(p["Q_sf"], float))] for (h, qh) in qhid_t]
            p["Q_LA"] = esc_la * qla[0][1]
            p["Q_mol"] = q_t["mol"][0][1]
        elif "Q_LA" in p:   # caudal medido en Los Almendros: el Molina es lo que falta para completarlo
            base = np.asarray(p["Q_LA"], float) - np.asarray(p["Q_yl"], float) - q_hid
            p["Q_mol"] = base - np.asarray(p["Q_sf"], float)
            if "sf" in q_t:
                q_t["mol"] = [[h, base - q] for h, q in q_t["sf"]]
        if "Q_LA" in p:
            # El Molina no baja de 0,3 m³/s. La DGA informa el caudal de Los Almendros en pasos de 0,25 m³/s, así que
            # una diferencia de 0,01 es menor que lo que se puede medir y no descarta a un miembro del conjunto.
            piso = 0.3 - 0.01
            malos = np.asarray(p["Q_mol"]) < piso
            for _, q in q_t.get("mol", []):
                malos = malos | (np.asarray(q) < piso)
            if np.any(malos):
                raise BalanceInvalido("Q_LA menor que la suma de los aportes aguas arriba del Molina", malos)
        aportes = {}
        for k, a in cfg["aportes"].items():
            if a["nodo"] in usados:
                f = self.fondo(k)
                aportes[a["nodo"]] = dict(Q=p.get(f"Q_{k}", cfg["fijos"].get(f"Q_{k}")), comp={s: f[s] for s in ESPECIES})
                if k in q_t:
                    aportes[a["nodo"]]["Q_t"] = q_t[k]
        if "frac_cabecera_sf" in p and cfg["aportes"]["sf"]["nodo"] in aportes:
            # el caudal del San Francisco crece aguas abajo (esteros y quebradas): una fracción entra en la
            # descarga y el resto en Paso Marchant, con la misma química de fondo
            fc = np.asarray(p["frac_cabecera_sf"], float)
            a0 = aportes[cfg["aportes"]["sf"]["nodo"]]
            qsf = np.asarray(a0["Q"], float)
            a0["Q"] = fc * qsf
            if "PMS" in usados:
                aportes["PMS"] = dict(Q=(1.0 - fc) * qsf, comp=dict(a0["comp"]))
        if "k_mn_abajo" in p:
            # Pérdida de Mn en dos tramos: k_mn en el San Francisco ácido, hasta Junta Molina, donde el agua se
            # neutraliza y precipita parte del metal; k_mn_abajo desde ahí al mar, con el agua ya neutra y el Mn
            # mayormente disuelto (#9).
            arriba = set(cfg.get("tramos_k_arriba", ("sf-a", "sf-b", "sf-c")))
            tramos = [t if t["id"] in arriba else dict(t, decaimiento=dict(t.get("decaimiento", {}), mn=p["k_mn_abajo"])) for t in tramos]
        if getattr(self, "decaimiento_fondo", None):
            # el fondo también se pierde en estos tramos (#84): {tramo: {especie: k (1/h) o nombre de un parámetro}}
            val = lambda v: np.asarray(p[v], float) if isinstance(v, str) else v   # noqa: E731
            tramos = [dict(t, decaimiento_fondo={e: val(v) for e, v in self.decaimiento_fondo[t["id"]].items()})
                      if t["id"] in self.decaimiento_fondo else t for t in tramos]
        if "fU" in p:      # velocidad sobre Los Almendros, donde hay tiempos de llegada medidos; más abajo, sin cambio
            tramos = [dict(t, f_vel=p["fU"]) if t["id"] in cfg["tramos_fU"] else t for t in tramos]
        # Ajuste del Mapocho aguas abajo de Los Almendros (scripts/ajuste_abajo.py). Las muestras de la SMA llegan hasta
        # Los Almendros; más abajo el cauce es otro (agua neutra, río canalizado, aportes urbanos). Dos parámetros
        # valen solo en esos tramos del Mapocho: velocidad y pérdida de Cu. El caudal de los aportes urbanos no se toca:
        # con sus valores el del modelo coincide con el aforo de la DGA en Rinconada de Maipú. El Maipo (tramos my-)
        # tampoco cambia: ahí no hay muestras con hora. Sin ellos, el modelo queda como antes.
        # La velocidad cambia solo desde el cierre de las bocatomas de riego (`cierre_bocatomas`), cuando el agua que
        # tomaban los canales sigue por el río. Antes vale la de la calibración, que acierta en los canales del 07-12.
        # La pérdida de Cu actúa sobre todo el cobre del agua, el natural y el de la descarga (#84): el río no distingue
        # uno de otro. Con `k_cu_bajo` esa constante reemplaza a las de `decaimiento_fondo` de evento.json, que valen sin
        # el ajuste: con ellas el cobre de los días del derrame queda muy bajo (prueba F, data/ajuste_abajo_pruebas.json).
        bajo = lambda t: t["id"] not in cfg["tramos_fU"] and not t["id"].startswith("my-")
        if "fU_bajo" in p:
            cierre = cfg.get("cierre_bocatomas")
            desde = {"f_vel_desde": horas(self.t0, cierre["fecha"], cierre["hora"])} if cierre else {}
            tramos = [dict(t, f_vel=p["fU_bajo"], **desde) if bajo(t) else t for t in tramos]
        if "k_cu_bajo" in p:
            k = p["k_cu_bajo"]
            tramos = [dict(t, decaimiento=dict(t.get("decaimiento", {}), cu=k),
                           decaimiento_fondo={**t.get("decaimiento_fondo", {}), "cu": k}) if bajo(t) else t for t in tramos]
        # El Maipo (tramos my-), solo si se dan (#144): velocidad y dispersión propias en todo el evento y pérdida del Cu del derrame,
        # no la del fondo, que en el Maipo ya queda cerca de la mediana DGA por la mezcla. Sin ellos, el Maipo queda
        # como antes.
        maipo = lambda t: t["id"].startswith("my-")
        if "fU_maipo" in p:
            tramos = [dict(t, f_vel=p["fU_maipo"]) if maipo(t) else t for t in tramos]
        if "fK_maipo" in p:
            tramos = [dict(t, f_K=p["fK_maipo"]) if maipo(t) else t for t in tramos]
        if "k_cu_maipo" in p:
            tramos = [dict(t, decaimiento=dict(t.get("decaimiento", {}), cu=p["k_cu_maipo"])) if maipo(t) else t for t in tramos]
        m = dict(nodos={k: v for k, v in nodos.items() if k in usados}, tramos=tramos, aportes=aportes,
                 descarga=dict(nodo=cfg["nodo_descarga"],
                               Q_hid=q_hid, **({"Q_hid_t": qhid_t} if "escala_Q_LA" in p else {}),
                               serie=[dict(inicio_h=x["inicio_h"], fin_h=x["fin_h"], Q=x["Q"], comp=x["comp"]) for x in serie]),
                 decaimiento=dict(mn=p.get("k_mn", 0.0), cu=p.get("k_cu", 0.0)),
                 geom=dict(cfg.get("geom", {}), fK=p.get("fK", 1.0)),
                 dx=cfg["dx"], horas=cfg["horas"], salida_min=cfg["salida_min"], temperatura_c=cfg["temperatura_c"])
        if "frac_residual_abajo" in p and "residual_Q" in p and any(t["id"] == "sf-c" for t in m["tramos"]):
            self._residual_abajo(m, p)
        if lote:
            m["lote"] = lote
        return m

    def _residual_abajo(self, m, p):
        """Parte de la fuente residual entra a mitad del tramo SF-AYL → junta con el Molina (removilización de
        Mn depositado en el lecho bajo SF-AYL): se parte sf-c en dos y se agrega un aporte con caudal diario
        escalonado y composición de agua neutralizada. Es un aporte `carga`: la pérdida actúa sobre él."""
        i = next(j for j, t in enumerate(m["tramos"]) if t["id"] == "sf-c")
        t = m["tramos"][i]
        a, b = m["nodos"][t["de"]], m["nodos"][t["a"]]
        m["nodos"] = dict(m["nodos"], **{"SF-ABAJO": dict(lon=(a["lon"] + b["lon"]) / 2, lat=(a["lat"] + b["lat"]) / 2,
                                                          z=(a["z"] + b["z"]) / 2, nombre="San Francisco bajo Yerba Loca (mitad)")})
        mid = [m["nodos"]["SF-ABAJO"]["lon"], m["nodos"]["SF-ABAJO"]["lat"]]
        t1 = dict(t, id="sf-c1", a="SF-ABAJO", coords=[t["coords"][0], mid], largo_m=t["largo_m"] / 2)
        t2 = dict(t, id="sf-c2", de="SF-ABAJO", coords=[mid, t["coords"][-1]], largo_m=t["largo_m"] / 2)
        m["tramos"] = m["tramos"][:i] + [t1, t2] + m["tramos"][i + 1:]
        tr = horas(self.t0, *self.cfg["residual"]["desde"].split("T"))
        cr = self.composicion("neutralizada", tr)
        q0, tau = np.asarray(p["residual_Q"], float), np.asarray(p["residual_tau_h"], float)
        ab = np.asarray(p["frac_residual_abajo"], float)
        H = float(self.cfg["horas"])
        q_t, h = [], tr
        while h < H:
            h1 = min(H, h + 24.0)
            # media del día de q0·exp(−(t−tr)/τ)
            media = q0 * tau * (np.exp(-(h - tr) / tau) - np.exp(-(h1 - tr) / tau)) / (h1 - h)
            q_t.append([h, ab * media])
            h = h1
        m["aportes"] = dict(m["aportes"], **{"SF-ABAJO": dict(Q=0.0 * q0, Q_t=q_t, carga=True,
                            comp=self.comp_agua(cr))})

    def celda(self, modelo, punto_cfg) -> tuple[str, int]:
        """(tramo, celda) del modelo donde se observa un punto de control."""
        t = next(t for t in modelo["tramos"] if t["id"] == punto_cfg["tramo"])
        nx = max(4, int(round(t["largo_m"] / modelo["dx"])))
        if "fraccion" in punto_cfg or "km_trazado" in punto_cfg:
            f = punto_cfg.get("fraccion")
            if f is None:   # distancia sobre el trazado OSM entre los nodos del tramo
                n = self.cfg["nodos"]
                f = (punto_cfg["km_trazado"] - n[t["de"]]["km_trazado"]) / (n[t["a"]]["km_trazado"] - n[t["de"]]["km_trazado"])
            return t["id"], min(nx - 1, max(0, int(f * nx)))
        if punto_cfg["pos"] == "fin":
            return t["id"], nx - 1
        if punto_cfg["pos"] == "inicio":
            return t["id"], 0
        # punto intermedio (vértice 'pasa_por'): fracción del largo
        coords = t["coords"]
        j = 1 + self.cfg_tramo(t["id"]).get("pasa_por", []).index(punto_cfg["pos"])
        f = largo_m(coords[: j + 1], 1.0) / largo_m(coords, 1.0)
        return t["id"], min(nx - 1, int(f * nx))

    def celdas_observadas(self, modelo, puntos):
        """Celdas que hay que guardar y, por cada punto, de cuáles sale su valor observable."""
        return [self.celda(modelo, pc) for pc in puntos], self.indices_observados(puntos)

    @staticmethod
    def indices_observados(puntos):
        """Por cada punto, (columna del punto, columna de su brazo o None) en lo que se guardó.

        El punto de referencia de una mezcla incompleta es otro punto de control, así que no hay
        celdas extra que guardar. No depende del modelo, solo de la lista.
        """
        donde = {pc.get("punto_sma", pc.get("id")): j for j, pc in enumerate(puntos)}
        return [(j, donde.get(pc["mezcla"]["desde"]) if pc.get("mezcla") else None)
                for j, pc in enumerate(puntos)]

    @staticmethod
    def observable(pc, mezclado, brazo=None):
        """Lo que leería una muestra en el punto, a partir de lo que simula el modelo.

        Donde el agua está bien mezclada, lo que el modelo calcula es lo que se mide. En la junta
        con el Molina no: la muestra lleva más agua del brazo contaminado que la que le toca por
        caudal. Lo medido con un trazador (ver data/evento.json) es cuánto excede la muestra al
        agua mezclada, como fracción de lo que excede el punto de referencia aguas arriba.
        """
        mz = pc.get("mezcla")
        if not mz or brazo is None:
            return mezclado
        return mezclado + mz["beta"] * (brazo - mezclado)

    def cfg_tramo(self, tid):
        return next(t for t in self.cfg["tramos"] if t["id"] == tid)

    def caudal_medido_la(self, desde: str, hasta: str, serie=None) -> dict:
        """Caudal DGA en línea (Los Almendros, o la serie dada): mediana y percentiles entre dos fechas (ISO)."""
        q = [r["q_m3s"] for r in (self.dga_linea if serie is None else serie) if desde <= r["fecha_hora"] < hasta and r["q_m3s"] is not None]
        return dict(n=len(q), mediana=float(np.median(q)), p05=float(np.percentile(q, 5)), p95=float(np.percentile(q, 95)))

    def caudal_la_diario(self) -> list[tuple[float, float]]:
        """[(hora del modelo, m³/s)] por día: mediana diaria del caudal DGA en línea en Los Almendros (serie
        revisada por la DGA). Las lecturas en 0 son cortes de la estación y no cuentan. Los días sin dato toman
        el más cercano anterior (o el primero). El primer escalón empieza en la hora 0."""
        dga = defaultdict(list)
        for r in self.dga_linea:
            if r["q_m3s"] is not None and r["q_m3s"] > 0:
                dga[r["fecha_hora"][:10]].append(r["q_m3s"])
        dias = sorted(dga)
        H = int(self.cfg["horas"])
        t0d = self.cfg["t0"][:10]
        out = []
        for f in np.arange(np.datetime64(t0d), np.datetime64(t0d) + np.timedelta64(H // 24 + 2, "D")):
            d = str(f)
            h0 = max(0.0, horas(self.t0, d, "00:00"))
            if h0 >= H:
                break
            ant = [x for x in dias if x <= d]
            k = d if d in dga else (ant[-1] if ant else dias[0])
            out.append((h0, float(np.median(dga[k]))))
        return out

    def caudal_sf_diario(self) -> list[tuple[float, float]]:
        """[(hora del modelo, m³/s)] por día: caudal natural del San Francisco antes del Yerba Loca =
        mediana diaria DGA en línea (incluye la descarga) − descarga informada media del día (sin factor),
        con piso en el 30 % del medido. Antes del primer día con dato y después del último, el más cercano.
        El primer escalón empieza en la hora 0."""
        dga = defaultdict(list)
        for r in self.dga_linea_sf:
            if r["q_m3s"] is not None:
                dga[r["fecha_hora"][:10]].append(r["q_m3s"])
        dias = sorted(dga)
        H = int(self.cfg["horas"])
        q_inf = np.zeros(H)
        for r in self.descargas:
            q = float(r["descarga_sf"] or 0) / 1000.0
            a, b = horas(self.t0, *r["inicio"].split("T")), horas(self.t0, *r["fin"].split("T"))
            for h in range(max(0, int(a)), min(H, int(np.ceil(b)))):
                q_inf[h] += q * max(0.0, min(b, h + 1) - max(a, h))
        out = []
        t0d = self.cfg["t0"][:10]
        fechas = np.arange(np.datetime64(t0d), np.datetime64(t0d) + np.timedelta64(H // 24 + 2, "D"))
        for f in fechas:
            d = str(f)
            h0 = max(0.0, horas(self.t0, d, "00:00"))
            if h0 >= H:
                break
            k = d if d in dga else (dias[0] if d < dias[0] else dias[-1])
            med = float(np.median(dga[k]))
            h1 = min(H, int(h0) + 24)
            qi = float(q_inf[int(h0):h1].mean()) if d in dga else 0.0
            out.append((h0, max(med - qi, 0.3 * med)))
        return out

    def mn_desde_ce_dga(self, par: str = "mn") -> list[dict]:
        """Mn estimado en Los Almendros cada 30 min desde la conductividad DGA, con la relación
        log10 Mn = a + b·log10 CE ajustada en RM-LA (Mn de laboratorio y CE de terreno en la misma muestra).
        La relación describe la composición del agua (mezcla de agua del derrame y de río), no depende de
        dónde se tome la muestra. Solo con CE ≥ 1,5 × la mediana DGA sin descarga (8 al 10-12) y dentro del
        rango ajustado."""
        rel = estimar_mn_desde_ce(self, ["RM-LA"], par=par)["RM-LA"]
        fondo = float(np.median([r["ce_uScm"] for r in self.dga_linea
                                 if "2026-12-08" <= r["fecha_hora"] < "2026-12-11" and r["ce_uScm"] is not None]))
        out = []
        for r in self.dga_linea:
            ce = r["ce_uScm"]
            if ce is None or ce < 1.5 * fondo or not (rel["ce_min"] * 0.8 <= ce <= rel["ce_max"] * 1.25):
                continue
            e = 10 ** (rel["a"] + rel["b"] * math.log10(ce))
            out.append(dict(fecha_hora=r["fecha_hora"], ce=ce, **{par: e}, min=e / 10 ** (2 * rel["s_log10"]),
                            max=e * 10 ** (2 * rel["s_log10"])))
        return out

    def observaciones(self, parametro: str, desde_h: float = 0.0):
        """[(punto, t_h, valor, censurado)] en los puntos de control: laboratorio SMA, o para el punto
        DGA-LA el Mn estimado desde la conductividad en línea."""
        out = []
        for pc in self.cfg["puntos_control"]:
            if pc["punto_sma"] == "DGA-LA":
                if parametro in ("mn", "so4"):   # estimados desde la conductividad en línea
                    for e in self.mn_desde_ce_dga(parametro):
                        t = horas(self.t0, *e["fecha_hora"].split("T"))
                        if desde_h <= t <= self.cfg["horas"]:
                            out.append(("DGA-LA", t, e[parametro], False))
                continue
            for m in self.serie(pc["punto_sma"], parametro):
                t = horas(self.t0, m["fecha"], m["hora"])
                if desde_h <= t <= self.cfg["horas"] and m["hora"]:
                    out.append((pc["punto_sma"], t, m["valor"], m["censurado"]))
        return out


def muestrear(rangos: dict, n: int, rng: np.random.Generator) -> dict:
    """Muestras del prior: uniforme o log-uniforme según el rango."""
    out = {}
    for k, r in rangos.items():
        u = rng.random(n)
        if r.get("log"):
            out[k] = 10 ** (math.log10(r["min"]) + u * (math.log10(r["max"]) - math.log10(r["min"])))
        else:
            out[k] = r["min"] + u * (r["max"] - r["min"])
    return out


def estimar_mn_desde_ce(ev: Evento, puntos: list[str], desde: str = "2026-11-25", minimo_r2: float = 0.8, par: str = "mn") -> dict:
    """Relación log10(Mn) = a + b·log10(CE) por punto, ajustada con los pares medidos en la misma
    muestra (Mn de laboratorio, CE de terreno) desde `desde`. Se aplica a las lecturas de CE sin
    Mn de laboratorio. Solo se usa en puntos con R² ≥ `minimo_r2`: donde la conductividad no se
    explica por el derrame (Yerba Loca) no sirve.
    Intervalo de predicción ~95 %: ×/÷ 10^(2·s), s = desviación de los residuos."""
    out = {}
    for pu in puntos:
        mn = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie(pu, par, desde=desde) if not m["censurado"]}
        ce = {(m["fecha"], m["hora"]): m["valor"] for m in ev.serie(pu, "ce", "terreno", desde=desde)}
        pares = [(ce[k], mn[k]) for k in mn if k in ce and ce[k] > 0]
        if len(pares) < 10:
            continue
        x, y = np.log10([a for a, _ in pares]), np.log10([b for _, b in pares])
        b, a = np.polyfit(x, y, 1)
        res = y - (a + b * x)
        s = float(np.std(res, ddof=2))
        r2 = float(1 - np.sum(res ** 2) / np.sum((y - y.mean()) ** 2))
        fondo_ce = float(np.median([m["valor"] for m in ev.serie(pu, "ce", "terreno", "2026-11-21", "2026-11-24")]))
        est = []
        for k, v in sorted(ce.items()):
            if k in mn or v <= 0 or not k[1] or v < 1.5 * fondo_ce:     # cerca del fondo la relación no aplica
                continue
            if not (10 ** x.min() * 0.8 <= v <= 10 ** x.max() * 1.25):     # sin extrapolar
                continue
            e = 10 ** (a + b * math.log10(v))
            est.append(dict(fecha=k[0], hora=k[1], ce=v, mn=float(e), min=float(e / 10 ** (2 * s)), max=float(e * 10 ** (2 * s))))
        out[pu] = dict(a=float(a), b=float(b), s_log10=s, r2=r2, n=len(pares), usar=r2 >= minimo_r2, fondo_ce=fondo_ce,
                       ce_min=float(10 ** x.min()), ce_max=float(10 ** x.max()), estimaciones=est if r2 >= minimo_r2 else [])
    return out
