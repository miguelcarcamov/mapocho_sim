"""Umbrales de pH y cómo se evalúan.

Fuentes:
- NSCA río Maipo (D.S. 53/2013 MMA): rangos por área de vigilancia, según la
  Tabla 8 del informe técnico de cumplimiento 2020-2022 de la SMA. La norma se
  considera sobrepasada si el P5 o el P95 de las mediciones de 3 años
  calendario consecutivos queda fuera del rango (art. 7). La cuenca fue
  declarada zona saturada por pH en 2024.
- NCh 409/1 Of.2005 (agua potable): 6,5-8,5. Se aplica al agua entregada a la
  red, no al río; aquí sirve de referencia.
- NCh 1333 Of.78 mod. 1987 (agua para riego): 5,5-9,0. No es obligatoria.
- OMS (Guías para la calidad del agua de consumo): no propone un valor guía
  basado en salud para el pH; lo trata como parámetro operacional. El agua
  cruda suele estar entre 6,5 y 8,5.
"""
import numpy as np

NORMAS = {
    "nsca": dict(nombre="NSCA río Maipo (D.S. 53)", tipo="ambiental, obligatoria",
                 por_area={"MA": (6.5, 8.7), "_otras": (6.5, 8.5)}),
    "nch409": dict(nombre="NCh 409/1 agua potable", tipo="referencia (aplica al agua tratada)",
                   rango=(6.5, 8.5)),
    "nch1333": dict(nombre="NCh 1333 riego", tipo="referencia (no obligatoria)",
                    rango=(5.5, 9.0)),
    "oms": dict(nombre="OMS", tipo="sin valor guía de salud; rango típico de agua cruda",
                rango=(6.5, 8.5)),
}


def rango(norma: str, estacion: str):
    n = NORMAS[norma]
    if "por_area" in n:
        pref = estacion.split("-")[0]
        return n["por_area"].get(pref, n["por_area"]["_otras"])
    return n["rango"]


def evalua_nsca(valores, estacion):
    """Evaluación tipo NSCA sobre un trienio: P5 y P95 frente al rango."""
    v = np.asarray(valores, float)
    v = v[~np.isnan(v)]
    lo, hi = rango("nsca", estacion)
    if len(v) == 0:
        return dict(n=0, p5=None, p95=None, lo=lo, hi=hi, estado="sin datos")
    p5, p95 = np.percentile(v, [5, 95])
    sobre = p5 < lo or p95 > hi
    return dict(n=int(len(v)), p5=round(float(p5), 2), p95=round(float(p95), 2), lo=lo, hi=hi,
                estado="sobrepasa" if sobre else "cumple")
