"""Lectura de datos de calidad de agua en formato largo.

Formato interno (una fila por medición):
    codigo_estacion, fecha (YYYY-MM-DD), parametro, valor, unidad

Las descargas de la DGA (BNA / Observatorio) y los informes de la NSCA traen
nombres de columna distintos; `COLUMNAS_DGA` los mapea al formato interno.
Hay que completarlo con los nombres reales cuando tengamos una descarga.
"""
import csv
from datetime import date
import numpy as np

COLUMNAS_DGA = {
    # nombre en la descarga -> nombre interno (completar con la descarga real)
    "Codigo Estacion": "codigo_estacion",
    "Fecha": "fecha",
    "Parametro": "parametro",
    "Valor": "valor",
    "Unidad": "unidad",
}

PARAMETROS = {  # alias -> nombre canónico
    "pH": "ph", "PH": "ph", "ph": "ph", "pH (in situ)": "ph",
    "Alcalinidad": "alcalinidad", "Alcalinidad total": "alcalinidad", "alcalinidad": "alcalinidad",
}


def lee_largo(path, columnas=None):
    """Lee un CSV en formato largo y devuelve una lista de dicts normalizados."""
    columnas = columnas or {}
    filas = []
    with open(path, newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            r = {columnas.get(k, k): v for k, v in r.items()}
            try:
                valor = float(str(r["valor"]).replace(",", "."))
            except ValueError:
                continue                       # "<LD", "s/i", vacíos
            filas.append(dict(estacion=r["codigo_estacion"].strip(),
                              fecha=date.fromisoformat(r["fecha"][:10]),
                              parametro=PARAMETROS.get(r["parametro"].strip(), r["parametro"].strip()),
                              valor=valor, unidad=r.get("unidad", "")))
    return filas


def serie(filas, estacion, parametro, desde=None, hasta=None):
    s = [(r["fecha"], r["valor"]) for r in filas
         if r["estacion"] == estacion and r["parametro"] == parametro
         and (desde is None or r["fecha"] >= desde) and (hasta is None or r["fecha"] <= hasta)]
    s.sort()
    return s


def alcalinidad_meq(valor, unidad):
    """Convierte alcalinidad a meq/L (acepta mg/L como CaCO3)."""
    u = unidad.lower().replace(" ", "")
    if "caco3" in u or u in ("mg/l", "mg/lcaco3"):
        return valor / 50.04
    return valor


def fondo(filas, estacion, anios=3, hasta=None):
    """Condición de fondo de una estación: mediana de pH y alcalinidad recientes."""
    hasta = hasta or max(r["fecha"] for r in filas)
    desde = date(hasta.year - anios + 1, 1, 1)
    ph = [v for _, v in serie(filas, estacion, "ph", desde, hasta)]
    alk_rows = [r for r in filas if r["estacion"] == estacion and r["parametro"] == "alcalinidad"
                and desde <= r["fecha"] <= hasta]
    alk = [alcalinidad_meq(r["valor"], r["unidad"]) for r in alk_rows]
    return dict(ph=float(np.median(ph)) if ph else None,
                alk_meq=float(np.median(alk)) if alk else None,
                n_ph=len(ph), n_alk=len(alk))
