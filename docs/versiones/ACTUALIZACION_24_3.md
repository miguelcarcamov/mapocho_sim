# Los Bronces y el río Mapocho · versión 2026.12.24.3

Miguel Cárcamo Vásquez y Manuel Villalobos Cid · DIINF, Universidad de Santiago de Chile

Corte del modelo al 24 de diciembre de 2026 a las 21:00 de Santiago. La distribución local incluye index.html. Puede abrirse sin conexión en un navegador moderno. El reloj del río incluye 728 instantes horarios, desde las 14:00 del 24 de noviembre. El 24 de diciembre es una proyección con observaciones puntuales por separado.

## Uso

En Resumen y Simulador se muestran Ríos y Canales al abrir la página. Agua subterránea es opcional. Las tres casillas se combinan libremente y conservan su estado al pasar de una sección a otra. Ocultar una capa solo cambia la representación del mapa. Los indicadores del río siguen disponibles. En Simulador el canal se colorea según el valor en la toma cuando hay vínculo. No calcula el transporte dentro del canal en esa vista.

Activa Agua subterránea. Los círculos agrupan códigos DGA. Al pulsar un círculo se abre el grupo. Explorar pozos abre el directorio de toda la cuenca. Se puede buscar por comuna, nombre o código, consultar las series históricas y descargar CSV. Las fuentes y el estado de publicación de los registros complementarios están disponibles en Ver registros.

El aro verde muestra grupos con al menos una estación dentro de la distancia teórica que recorrería el soluto con los parámetros elegidos. El recuento considera todos los códigos de la cuenca, incluso los que están fuera de la ventana visible. Es una comparación geométrica. No demuestra conexión ni exposición.

## Actualización de datos

- La ficha 536 de SNIFA incluye 56 documentos al corte. Se preservaron los identificadores anteriores. La entrada agregada en la posición 32 tiene el número local 50. Para cotejar archivos se debe usar la URL de data/sma/documentos.json.
- Del anexo del 23 se integraron 252 determinaciones de laboratorio y terreno. Se contrastaron 35 valores de ese día con Alerta Sanitaria. En Junta Molina, a las 11:35, se informaron 2,34 mg/L de manganeso total y 2,27 mg/L disuelto. Las muestras del anexo no aportan sulfato pareado para calcular nuevas razones manganeso/sulfato.
- En San Enrique, el dato puntual de la SISS del 24 de diciembre a las 12:00 fue de 0,795 mg/L de manganeso. El máximo del día recopilado por el Observatorio fue de 0,938 mg/L. Se documentan por separado. Los 136 registros de la vista territorial incluyen muestras, mediciones ciudadanas, reportes y datos de captación. Pueden compartir ubicación. Los caudales de Los Almendros llegan al 23 de diciembre a las 20:44.
- El anexo del 23 contiene celdas históricas vacías. Se conserva el balance del 22 hasta las 14:00 y se incorpora una descarga adicional de 1 L/s durante 7,3 horas en Trampa de Piedra, según la nota de la fila 53. El balance del día contempla solo las primeras tres horas hasta las 14:00. Se utilizó todo el intervalo declarado de 11:00 a 18:18 una sola vez. Se modeló como PLS por hipótesis. Son 26,28 m³ adicionales para un total reconstruido de 340.281 m³ redondeados, sin el primer rebalse. Se recomienda comprobar este supuesto al publicarse la planilla siguiente.
- En data/pozos/ se incluyen 180 códigos de la cuenca 057 en 178 posiciones. Hay 22.711 registros de nivel y observaciones de terreno en 156 códigos hasta el 12/11/2026. El resumen selecciona el último valor positivo sin observación para 153 códigos. Se conservan los datos originales en las series, incluidas fechas centinela como 01/01/1900. Hay 31.921 determinaciones históricas de calidad en 21 códigos hasta el 15/10/2025. No hay datos químicos de pozo posteriores al derrame en estas descargas. Los datos de catastro pueden incluir estaciones inactivas.

## Modelos y pruebas

El modelo fluvial se ejecutó con los 100 conjuntos de parámetros aceptados previamente, sin recalibrar. Se recalcularon las bandas y el contraste en cinco muestras de referencia aguas abajo de Junta Molina. La mediana de los máximos diarios supera cuatro de las cinco mediciones. La media geométrica de los cocientes modelo/medición fue 1,45 y el factor de error típico fue 1,74. No se conoce la hora de esas muestras, lo que limita la comparación. Ver data/contraste_abajo.json y la nota de la versión anterior sobre la revisión de los caudales de la DGA.

Para el agua subterránea se usa la serie simulada de manganeso, cobre o sulfato en la posición fluvial más próxima al pozo. Se resta la concentración inicial y se conserva el exceso positivo. Se combinan respuestas al escalón de Ogata y Banks en un medio saturado, homogéneo, unidimensional y de flujo constante. La fracción transferida escala la entrada. La velocidad del soluto es K i / (nₑ R) y la dispersión es α v. Después del último intervalo se supone aporte adicional nulo. El máximo se calcula sobre una malla temporal. La distancia horizontal en UTM 19S al eje simplificado del río aproxima el recorrido. No se infieren la dirección del gradiente, la infiltración vertical, la extracción por bombeo ni las transformaciones químicas. No hay retroalimentación al caudal del río ni se suma masa de los pozos al balance fluvial. Los parámetros son ilustrativos y el horizonte del acuífero es independiente del reloj del río. La simulación de cada pozo es exploratoria y no debe usarse para decidir sobre agua potable, riego o baño.

La batería de 100 pruebas incluye 450 comparaciones de la función de transferencia con la distribución gaussiana inversa de SciPy, balance de un pulso, condiciones sin conexión, retardo, entradas inválidas, inventario y reconstrucción de la descarga. Se probaron las ocho combinaciones de capas en los dos mapas, con Chromium sin conexión, en español, portugués e inglés y anchos de 360, 390, 1200 y 1440 píxeles.

## Reproducción

En el directorio de código, con los requisitos del proyecto instalados y Node disponible para las pruebas del módulo del navegador, ejecutar los siguientes comandos en orden. Las bandas y el contraste ya están guardados.

    python scripts/build.py
    python scripts/panel_datos.py
    python panel/analisis/recalcular.py
    python panel/generar.py
    python -m pytest -q

Para volver a simular las bandas antes de esa secuencia, ejecutar python scripts/calibrar.py --rehacer-bandas, después python scripts/build.py y python scripts/contraste/aguas_abajo.py --guardar. Se necesita reconstruir web/datos.json tras guardar el contraste.

La copia incluye el JSON de pozos listo para usar. Para volver a extraerlo desde los dos archivos ZIP y el HTML de catastro indicados en data/pozos/fuentes.json, con pyproj, shapely y numpy disponibles, ejecutar después de preparar los conjuntos del panel y antes de generar el HTML final

    python scripts/extraer_pozos.py niveles.zip calidad.zip mapa_dga.html

Los archivos públicos cambian. El manifiesto registra las huellas de los insumos utilizados. Se comprobó que el extractor reproduce el JSON byte por byte para estos insumos.

## Enlaces

- https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536
- https://snifa.sma.gob.cl/General/Descargar/2071400009425
- https://www.gob.cl/reportemapocho/
- https://ocdmapocho.cl/mediciones.php
- https://ocdmapocho.cl/mapa.php
- https://alertasanitaria.cl/mediciones
- https://mapas2.mop.gob.cl/
- https://pubs.usgs.gov/twri/twri3-b7/pdf/TWRI_3-B7.pdf
