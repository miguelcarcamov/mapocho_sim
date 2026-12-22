"""Umbrales de referencia para pH, Mn, Cu y sulfato.

Cada valor indica de dónde sale y si fue verificado contra el texto de la
norma. Ninguno de estos umbrales es una norma de emisión para la descarga: son
referencias de uso del agua (potable, riego) o de calidad ambiental del río.

- NCh 1333 Of.78 mod. 1987 (riego), Tabla 1. Verificado en el texto publicado:
  https://ciperchile.cl/pdfs/11-2013/norovirus/NCh1333-1978_Mod-1987.pdf
- OMS, Guías para la calidad del agua de consumo (4.ª ed. con 1.ª y 2.ª
  adenda): Mn 0,08 mg/L (provisional, 2022) y Cu 2 mg/L. Hojas técnicas:
  https://cdn.who.int/media/docs/default-source/wash-documents/water-safety-and-quality/chemical-fact-sheets-2022/manganese-fact-sheet-2022.pdf
  https://www.who.int/publications/m/item/chemical-fact-sheets--copper
- NCh 409/1 Of.2005 (agua potable). Valores usuales citados; NO verificados
  contra el texto oficial de la norma. Aplica al agua entregada, no al río.
- NSCA río Maipo (D.S. 53/2013): rango de pH 6,5–8,5 fuera de las áreas del
  río Maipo, según el informe de cumplimiento de la SMA; no verificado contra
  el decreto.
- 1,2 mg/L de Mn: máximo que, según BioBio Investiga citado por CIPER
  (16-12-2026), pueden tratar las plantas de agua potable. No es una norma.
"""

UMBRALES = {
    "ph": [
        dict(id="nsca", nombre="NSCA Maipo (área Mapocho)", rango=(6.5, 8.5), estado="por verificar",
             tipo="norma secundaria ambiental del río"),
        dict(id="nch1333", nombre="NCh 1333 riego", rango=(5.5, 9.0), estado="verificado", tipo="uso en riego"),
        dict(id="nch409", nombre="NCh 409 agua potable", rango=(6.5, 8.5), estado="por verificar",
             tipo="agua potable entregada (no el río)"),
    ],
    "mn": [
        dict(id="oms", nombre="OMS (provisional)", max=0.08, estado="verificado", tipo="agua de consumo, salud"),
        dict(id="nch409", nombre="NCh 409 agua potable", max=0.1, estado="por verificar",
             tipo="agua potable entregada (no el río)"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.2, estado="verificado", tipo="uso en riego"),
        dict(id="planta", nombre="Máximo tratable por las plantas de agua potable (según prensa)", corto="tratable en planta",
             frase="sobre el máximo tratable por las plantas de agua potable", max=1.2, estado="dato de prensa",
             tipo="capacidad de tratamiento informada; no es norma"),
    ],
    "cu": [
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.2, estado="verificado", tipo="uso en riego"),
        dict(id="oms", nombre="OMS", max=2.0, estado="verificado", tipo="agua de consumo, salud"),
        dict(id="nch409", nombre="NCh 409 agua potable", max=2.0, estado="por verificar",
             tipo="agua potable entregada (no el río)"),
    ],
    "so4": [
        dict(id="nch1333", nombre="NCh 1333 riego", max=250.0, estado="verificado", tipo="uso en riego"),
        dict(id="nch409", nombre="NCh 409 agua potable", max=500.0, estado="por verificar",
             tipo="agua potable entregada (no el río)"),
    ],
}

PARAMETROS = {
    "ph": dict(nombre="pH", unidad="", dec=2),
    "mn": dict(nombre="Manganeso total", unidad="mg/L", dec=3),
    "cu": dict(nombre="Cobre total", unidad="mg/L", dec=3),
    "so4": dict(nombre="Sulfato", unidad="mg/L", dec=0),
}


def fuera(valor, umbral):
    if "rango" in umbral:
        lo, hi = umbral["rango"]
        return valor < lo or valor > hi
    return valor > umbral["max"]
