"""Umbrales de referencia para pH, Mn, Cu, sulfato y los otros metales medidos.

Cada valor indica de dónde sale y si fue verificado contra el texto de la
norma. Ninguno de estos umbrales es una norma de emisión para la descarga: son
referencias de uso del agua (potable, riego) o de calidad ambiental del río.

- NCh 1333 Of.78 mod. 1987 (riego), Tabla 1. Verificado en el texto publicado:
  https://ciperchile.cl/pdfs/11-2013/norovirus/NCh1333-1978_Mod-1987.pdf
  Tabla 1 también fija, en mg/L: Al 5,00; As 0,10; Cd 0,010; Mo 0,010; Ni 0,20; Pb 5,00; Zn 2,00
  (verificados en el mismo texto, 2026-12-24).
- NCh 1333, punto 5.1 (bebida de animales): «Debe cumplir con la norma NCh409.
  La Autoridad Competente debe determinar casos especiales.» La norma no fija
  límites propios para abrevadero: se usan los de la NCh 409 (abajo), con el
  mismo texto verificado de la NCh 1333.
- OMS, Guías para la calidad del agua de consumo (4.ª ed. con 1.ª y 2.ª
  adenda): Mn 0,08 mg/L (provisional, 2022) y Cu 2 mg/L. Hojas técnicas:
  https://cdn.who.int/media/docs/default-source/wash-documents/water-safety-and-quality/chemical-fact-sheets-2022/manganese-fact-sheet-2022.pdf
  https://www.who.int/publications/m/item/chemical-fact-sheets--copper
- NCh 409/1 Of.2005 (agua potable). Verificado en el texto oficial del INN:
  https://www.ciperchile.cl/pdfs/11-2013/norovirus/NCh409.pdf
  Tabla 1 (elementos esenciales, contenido total): Cu 2,0; Mn 0,1; Fe 0,3; Zn 3,0 mg/L.
  Tabla 2 (no esenciales, contenido total): As 0,01; Cd 0,01; Pb 0,05 mg/L. No fija Ni, Mo ni Al.
  Tabla 7 (parámetros organolépticos): 6,5 < pH < 8,5; sulfato 500 mg/L.
  El límite se compara con el promedio aritmético de las muestras del mes
  (cláusula 9.2); solo para cobre, fluoruro, nitrato y nitrito ninguna muestra
  puntual puede pasar del doble (9.3). Aplica al agua entregada, no al río.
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
- Vida acuática. Chile no tiene criterios nacionales de vida acuática fuera de las NSCA.
  Se usan como referencia, con la dureza normal del Mapocho en Los Almendros
  (mediana DGA 2016–2025: 123 mg/L CaCO3 = 2,497·Ca + 4,118·Mg; pH 7,3):
  * CCME (Canadá) 2019, Mn disuelto. Largo plazo, Tabla 5 (dureza 100–124,
    pH entre 7,2 y 7,5 -> se redondea al pH más exigente, 7,5): 530 µg/L.
    Corto plazo, para derrames: exp(0,878·ln(dureza) + 4,76) = 7.980 µg/L
    (válido para 25–250 mg/L). Verificado en la hoja técnica:
    https://ccme.ca/en/res/manganese-en-canadian-water-quality-guidelines-for-the-protection-of-aquatic-life.pdf
  * CCME 1987, Cu, largo plazo: 0,2·exp(0,8545·ln(dureza) − 1,465) µg/L para
    dureza 82–180 -> 2,8 µg/L. Verificado en https://ccme.ca/en/chemical/71
  * CCME y US EPA, pH 6,5–9,0: https://ccme.ca/en/chemical/162 y
    https://www.epa.gov/wqc/national-recommended-water-quality-criteria-aquatic-life-criteria-table
  * US EPA, Fe 1.000 µg/L (crónico, 1986) en la misma tabla. La EPA no tiene
    criterio de Mn para vida acuática, y para Cu usa un modelo (BLM) que pide
    datos que no tenemos (carbono orgánico disuelto, iones mayores).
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
        dict(id="vida", nombre="Vida acuática (CCME y US EPA)", corto="vida acuática", rango=(6.5, 9.0), estado="verificado",
             tipo="protección de la vida acuática en agua dulce; referencia extranjera"),
        dict(id="nch409", nombre="NCh 409 agua potable", rango=(6.5, 8.5), estado="verificado (NCh409/1.Of2005, Tabla 7)",
             tipo="agua potable entregada (no el río); el límite se compara con el promedio del mes"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", rango=(6.5, 8.5),
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
    ],
    "mn": [
        dict(id="vida", nombre="Vida acuática, largo plazo (CCME 2019, Mn disuelto)", corto="vida acuática", max=0.53,
             frase="sobre el criterio de vida acuática de largo plazo", estado="verificado",
             tipo="referencia canadiense para la dureza normal del Mapocho (123 mg/L CaCO3, pH 7,3)"),
        dict(id="vida_corto", nombre="Vida acuática, exposición corta (CCME 2019, para derrames)", corto="vida acuática, corto plazo", max=7.98,
             frase="sobre el umbral de efectos severos de corto plazo", estado="verificado",
             tipo="referencia canadiense para derrames; dureza 123 mg/L CaCO3"),
        dict(id="oms", nombre="OMS (provisional)", max=0.08, estado="verificado", tipo="agua de consumo, salud"),
        dict(id="nch409", nombre="NCh 409 agua potable", max=0.1, estado="verificado (NCh409/1.Of2005, Tabla 1)",
             tipo="agua potable entregada (no el río)"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", max=0.1,
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.2, estado="verificado", tipo="uso en riego"),
        dict(id="reanudar", nombre="Reanudar la captación de agua potable (Mn disuelto, según prensa)", corto="reanudar captación",
             frase="sobre el nivel para reanudar la captación de agua potable", max=0.6, estado="dato de prensa",
             tipo="condición de Aguas Andinas para reanudar sus plantas; es Mn disuelto (en el río ~90 % del total)"),
        dict(id="planta", nombre="Máximo tratable por las plantas de agua potable (según prensa)", corto="tratable en planta",
             frase="sobre el máximo tratable por las plantas de agua potable", max=1.2, estado="dato de prensa",
             tipo="capacidad de tratamiento informada; no es norma"),
    ],
    "cu": [
        dict(id="vida", nombre="Vida acuática, largo plazo (CCME 1987)", corto="vida acuática", max=0.0028,
             frase="sobre el criterio de vida acuática", estado="verificado",
             tipo="referencia canadiense para la dureza normal del Mapocho (123 mg/L CaCO3)"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.2, estado="verificado", tipo="uso en riego"),
        dict(id="oms", nombre="OMS", max=2.0, estado="verificado", tipo="agua de consumo, salud"),
        dict(id="nch409", nombre="NCh 409 agua potable", max=2.0, estado="verificado (NCh409/1.Of2005, Tabla 1)",
             tipo="agua potable entregada (no el río)"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", max=2.0,
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
    ],
    "fe": [
        dict(id="vida", nombre="Vida acuática, crónico (US EPA 1986)", corto="vida acuática", max=1.0, estado="verificado",
             tipo="referencia estadounidense de agua dulce"),
        dict(id="nch409", nombre="NCh 409 agua potable", max=0.3, estado="verificado (NCh409/1.Of2005, Tabla 1)",
             tipo="agua potable entregada (no el río); el límite se compara con el promedio del mes"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", max=0.3,
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=5.0, estado="verificado", tipo="uso en riego"),
    ],
    "al": [
        dict(id="nch1333", nombre="NCh 1333 riego", max=5.0, estado="verificado", tipo="uso en riego"),
    ],
    "zn": [
        dict(id="nch409", nombre="NCh 409 agua potable", max=3.0, estado="verificado (NCh409/1.Of2005, Tabla 1)",
             tipo="agua potable entregada (no el río); el límite se compara con el promedio del mes"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", max=3.0,
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=2.0, estado="verificado", tipo="uso en riego"),
    ],
    "cd": [
        dict(id="nch409", nombre="NCh 409 agua potable", max=0.01, estado="verificado (NCh409/1.Of2005, Tabla 2)",
             tipo="agua potable entregada (no el río); el límite se compara con el promedio del mes"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", max=0.01,
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.01, estado="verificado", tipo="uso en riego"),
    ],
    "ni": [
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.2, estado="verificado", tipo="uso en riego"),
    ],
    "as": [
        dict(id="nch409", nombre="NCh 409 agua potable", max=0.01, estado="verificado (NCh409/1.Of2005, Tabla 2)",
             tipo="agua potable entregada (no el río); el límite se compara con el promedio del mes"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", max=0.01,
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.1, estado="verificado", tipo="uso en riego"),
    ],
    "pb": [
        dict(id="nch409", nombre="NCh 409 agua potable", max=0.05, estado="verificado (NCh409/1.Of2005, Tabla 2)",
             tipo="agua potable entregada (no el río); el límite se compara con el promedio del mes"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", max=0.05,
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=5.0, estado="verificado", tipo="uso en riego"),
    ],
    "mo": [
        dict(id="nch1333", nombre="NCh 1333 riego", max=0.01, estado="verificado", tipo="uso en riego"),
    ],
    "so4": [
        dict(id="nsca_mp1", nombre="NSCA Maipo, área MP-1 (Mapocho alto)", corto="NSCA MP-1", max=150.0,
             estado="verificado (D.S. 53/2013 art. 5)", tipo="norma secundaria ambiental; junta San Francisco–Molina a junta Arrayán"),
        dict(id="nsca_mp2", nombre="NSCA Maipo, áreas MP-2 y MA-5 (Mapocho bajo y Maipo)", corto="NSCA MP-2", max=380.0,
             estado="verificado (D.S. 53/2013 art. 5)", tipo="norma secundaria ambiental; del Arrayán al mar"),
        dict(id="nch1333", nombre="NCh 1333 riego", max=250.0, estado="verificado", tipo="uso en riego"),
        dict(id="nch409", nombre="NCh 409 agua potable", max=500.0, estado="verificado (NCh409/1.Of2005, Tabla 7)",
             tipo="agua potable entregada (no el río)"),
        dict(id="abrevadero", nombre="NCh 1333 bebida animal (NCh 409)", corto="abrevadero", max=500.0,
             estado="verificado (NCh 1333, 5.1, remite a NCh 409)", tipo="agua para bebida de animales; la NCh 1333 no fija límites propios"),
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
    "al": dict(nombre="Aluminio total", unidad="mg/L", dec=2),
    # siguen al derrame (pendiente estable respecto del Mn de SF-VTO a RM-LA; issue #13)
    "zn": dict(nombre="Zinc total", unidad="mg/L", dec=3),
    "cd": dict(nombre="Cadmio total", unidad="mg/L", dec=4),
    "ni": dict(nombre="Níquel total", unidad="mg/L", dec=4),
    # sobre todo fondo u otras fuentes: el efluente casi no los trae (#13)
    "as": dict(nombre="Arsénico total", unidad="mg/L", dec=4),
    "pb": dict(nombre="Plomo total", unidad="mg/L", dec=4),
    "mo": dict(nombre="Molibdeno total", unidad="mg/L", dec=4),
}


def fuera(valor, umbral):
    if "rango" in umbral:
        lo, hi = umbral["rango"]
        return valor < lo or valor > hi
    return valor > umbral["max"]
