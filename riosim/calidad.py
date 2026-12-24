"""Mediciones de calidad de agua: formato común, control de calidad y resúmenes.

Formato común (una fila por medición), igual para la base nacional DGA y para
los reportes XLS del BNA:

    codigo, fecha (date), parametro, fraccion, valor, unidad, indicador

- `parametro` es canónico: ph, mn, cu, so4, alcalinidad, bicarbonato.
- `indicador` viene de la DGA: '=' medido, '<' bajo el límite de detección
  (el valor es el límite), '>' sobre el rango, 'D' (sin documentar), ''.
- Nada se borra: el control de calidad agrega `qc` con el motivo cuando un
  valor es físicamente imposible, y los resúmenes lo excluyen.
"""
from dataclasses import dataclass, field
from datetime import date
import re
import unicodedata

import numpy as np

# código de parámetro DGA -> (canónico, fracción). Los códigos sin nombre en la
# base nacional se identificaron cruzando estación y fecha con el XLS del BNA.
CODIGOS_DGA = {
    "6020": ("ph", ""),
    "8281": ("mn", "total"), "8285": ("mn", "total"), "8284": ("mn", "disuelto"),
    "8145": ("cu", "total"), "8148": ("cu", "disuelto"),
    "6341": ("so4", ""), "6342": ("so4", ""),
    "5030": ("alcalinidad", ""),
    "6080": ("bicarbonato", ""),
}

# Rangos físicamente posibles; fuera de ellos el valor se marca y no se usa.
RANGO_FISICO = {"ph": (0.0, 14.0), "mn": (0.0, 1e4), "cu": (0.0, 1e4), "so4": (0.0, 1e5),
                "alcalinidad": (0.0, 5e3), "bicarbonato": (0.0, 5e3)}

UNIDADES_OK = {
    "ph": {"unid. ph", "unid.ph", "ph", ""},
    # '' aparece en filas de la base nacional que solo traen código de parámetro;
    # el XLS del BNA muestra mg/L para esas mismas mediciones.
    "mn": {"mg/l mn", "mg/l", ""}, "cu": {"mg/l cu", "mg/l", ""}, "so4": {"mg/l", "mg/l so4", ""},
    "alcalinidad": {"mg/l", "mg/l caco3", ""}, "bicarbonato": {"mg/l", "mg/l hco3"},
}


@dataclass
class Medicion:
    codigo: str
    fecha: date
    parametro: str
    fraccion: str
    valor: float
    unidad: str
    indicador: str = ""
    qc: str = ""
    fuente: str = ""

    @property
    def censurado(self):
        return self.indicador == "<"


def _u(s):
    s = unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", s).strip().lower()


def control(m: Medicion) -> Medicion:
    """Marca (sin borrar) valores imposibles y unidades inesperadas."""
    lo, hi = RANGO_FISICO.get(m.parametro, (-np.inf, np.inf))
    motivos = []
    if not (lo <= m.valor <= hi):
        motivos.append(f"fuera de rango físico [{lo:g}, {hi:g}]")
    ok = UNIDADES_OK.get(m.parametro)
    if ok is not None and _u(m.unidad) not in ok:
        motivos.append(f"unidad inesperada '{m.unidad}'")
    m.qc = "; ".join(motivos)
    return m


def atipicos(meds):
    """Marca (sin borrar) valores muy alejados de la historia de su propia estación:
    - Mn y Cu medidos (no censurados) de 0,01 mg/L o menos (un límite de detección típico) y
      más de 20 veces bajo la mediana de la estación: suelen ser un límite de detección
      informado como medición;
    - pH a más de 3 unidades de la mediana de la estación.
    Se exige al menos 20 mediciones en la estación para tener una mediana estable."""
    grupos = {}
    for m in meds:
        if not m.qc and not m.censurado:
            grupos.setdefault((m.codigo, m.parametro, m.fraccion), []).append(m.valor)
    med = {k: float(np.median(v)) for k, v in grupos.items() if len(v) >= 20}
    for m in meds:
        k = (m.codigo, m.parametro, m.fraccion)
        if m.qc or m.censurado or k not in med:
            continue
        if m.parametro in ("mn", "cu") and m.valor <= 0.01 and m.valor < med[k] / 20:
            m.qc = (f"{med[k] / m.valor:.0f} veces bajo" if m.valor > 0 else "cero, bajo") + \
                f" la mediana de la estación ({med[k]:g}): posible límite de detección informado como medición"
        elif m.parametro == "ph" and abs(m.valor - med[k]) > 3:
            m.qc = f"pH a más de 3 unidades de la mediana de la estación ({med[k]:.2f})"
    return meds


def alcalinidad_meq(m: Medicion) -> float:
    """Alcalinidad en meq/L. Alcalinidad total se informa como mg/L CaCO3
    (SM 2320); el bicarbonato como mg/L HCO3-."""
    if m.parametro == "alcalinidad":
        return m.valor / 50.04
    if m.parametro == "bicarbonato":
        return m.valor / 61.02
    raise ValueError(f"{m.parametro} no es alcalinidad")


def utiles(meds, parametro, fraccion=None):
    """Mediciones sin marca de QC de un parámetro (y fracción, si se da)."""
    return [m for m in meds if m.parametro == parametro and not m.qc
            and (fraccion is None or m.fraccion in (fraccion, ""))]


def resumen(meds):
    """n, censurados, mediana, P95 y máximo. Los censurados entran con su
    límite de detección, así que mediana y P95 son cotas superiores cuando
    hay censurados (se informa `cota_superior`)."""
    if not meds:
        return dict(n=0, n_cens=0, mediana=None, p95=None, max_detectado=None, cota_superior=False)
    v = np.array([m.valor for m in meds])
    det = [m.valor for m in meds if not m.censurado]
    n_cens = sum(m.censurado for m in meds)
    return dict(n=len(meds), n_cens=n_cens,
                mediana=float(np.median(v)), p95=float(np.percentile(v, 95)),
                max_detectado=float(max(det)) if det else None,
                cota_superior=n_cens > 0)


def fondo(meds, codigo, desde: date, hasta: date, meses=None):
    """Composición de fondo de una estación: medianas en [desde, hasta],
    opcionalmente solo en ciertos meses (p. ej. deshielo: nov-feb).
    Devuelve pH, alcalinidad (meq/L) y Mn, Cu, SO4 (mg/L) con su n."""
    sel = [m for m in meds if m.codigo == codigo and desde <= m.fecha <= hasta and not m.qc
           and (meses is None or m.fecha.month in meses)]
    out = {}
    for p, fr in (("ph", None), ("mn", "total"), ("cu", "total"), ("so4", None)):
        v = [m.valor for m in utiles(sel, p, fr)]
        out[p] = (float(np.median(v)) if v else None, len(v))
    alk = [alcalinidad_meq(m) for m in sel if m.parametro == "alcalinidad" and not m.qc]
    if not alk:   # sin alcalinidad total: se usa el bicarbonato
        alk = [alcalinidad_meq(m) for m in sel if m.parametro == "bicarbonato" and not m.qc]
    out["alk"] = (float(np.median(alk)) if alk else None, len(alk))
    return out


def pco2_pares(meds, codigo, desde: date, hasta: date, meses=None, T_c=12.0):
    """log10 pCO2 [atm] desde pH y alcalinidad (o bicarbonato) medidos el mismo día en una estación: mediana y n."""
    from .quimica import log10_pco2_desde_ph_alk
    sel = [m for m in meds if m.codigo == codigo and desde <= m.fecha <= hasta and not m.qc
           and (meses is None or m.fecha.month in meses)]
    ph = {m.fecha: m.valor for m in utiles(sel, "ph")}
    alk = {m.fecha: alcalinidad_meq(m) for m in sel if m.parametro == "bicarbonato" and not m.qc}
    alk.update({m.fecha: alcalinidad_meq(m) for m in sel if m.parametro == "alcalinidad" and not m.qc})
    f = sorted(d for d in ph if d in alk and alk[d] > 0)
    if not f:
        return None, 0
    v = log10_pco2_desde_ph_alk(np.array([ph[d] for d in f]), np.array([alk[d] for d in f]), T_c)
    return float(np.median(v)), len(f)
