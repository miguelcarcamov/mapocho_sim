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
- NSCA río Maipo (D.S. 53/2013, art. 5): niveles por área de vigilancia,
  verificados en la transcripción oficial del art. 5 (Tabla N°2) y de las áreas
  del art. 4 (Tabla N°1) en el D.S. 21/2023 del MMA, Diario Oficial 27-08-2024,
  CVE 2535637:
  https://www.diariooficial.interior.gob.cl/publicaciones/2024/08/27/43935/01/2535637.pdf
  MP-1 = Mapocho de la junta San Francisco–Molina a la junta con el Arrayán;
  MP-2 = del Arrayán al Maipo; MA-5 = Maipo del Mapocho a Lo Gallardo.
  pH 6,5–8,5 (MP-1, MP-2; MA-5: 6,5–8,7); sulfato 150 mg/L (MP-1) y 380 mg/L
  (MP-2, MA-5); conductividad 400 µS/cm (MP-1) y 1.600 (MP-2, MA-5).
  La NSCA NO regula cobre ni manganeso. El estero San Francisco no está en
  ningún área de vigilancia. Excedencia (art. 7): percentil 95 en tres años, o
  dos mediciones consecutivas sobre el límite.
- 0,6 mg/L de Mn disuelto: condición para reanudar la captación de las plantas
  de Aguas Cordillera, según Interferencia (20-12-2026). No es una norma.
- 1,2 mg/L de Mn: máximo que, según BioBio Investiga citado por CIPER
  (16-12-2026), pueden tratar las plantas de agua potable. No es una norma.
"""

UMBRALES = {
    "ph": [
        dict(id="nsca", nombre="NSCA Maipo, áreas MP-1 y MP-2 (Mapocho)", corto="NSCA Mapocho", rango=(6.5, 8.5),
             estado="verificado (D.S. 53/2013 art. 5)", tipo="norma secundaria ambiental del río; desde la junta San Francisco–Molina"),
        dict(id="nch1333", nombre="NCh 1333 riego", rango=(5.5, 9.0), estado="verificado", tipo="uso en riego"),
        dict(id="nch409", nombre="NCh 409 agua potable", rango=(6.5, 8.5), estado="por verificar",
             tipo="agua potable entregada (no el río)"),
    ],
    "mn": [
        dict(id="oms", nombre="OMS (provisional)", max=0.08, estado="verificado", tipo="agua de consumo, salud"),
        dict(id="nch409", nombre="NCh 409 agua potable", max=0.1, estado="por verificar",
             tipo="agua potable entregada (no el río)"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.2, estado="verificado", tipo="uso en riego"),
        dict(id="reanudar", nombre="Reanudar la captación de agua potable (Mn disuelto, según prensa)", corto="reanudar captación",
             frase="sobre el nivel para reanudar la captación de agua potable", max=0.6, estado="dato de prensa",
             tipo="condición de Aguas Andinas para reanudar sus plantas; es Mn disuelto (en el río ~90 % del total)"),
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
        dict(id="nsca_mp1", nombre="NSCA Maipo, área MP-1 (Mapocho alto)", corto="NSCA MP-1", max=150.0,
             estado="verificado (D.S. 53/2013 art. 5)", tipo="norma secundaria ambiental; junta San Francisco–Molina a junta Arrayán"),
        dict(id="nsca_mp2", nombre="NSCA Maipo, áreas MP-2 y MA-5 (Mapocho bajo y Maipo)", corto="NSCA MP-2", max=380.0,
             estado="verificado (D.S. 53/2013 art. 5)", tipo="norma secundaria ambiental; del Arrayán al mar"),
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
# medidos pero no simulados (solo en los paneles del evento)
MEDIDOS = {
    "fe": dict(nombre="Hierro total", unidad="mg/L", dec=2),
}


def fuera(valor, umbral):
    if "rango" in umbral:
        lo, hi = umbral["rango"]
        return valor < lo or valor > hi
    return valor > umbral["max"]
