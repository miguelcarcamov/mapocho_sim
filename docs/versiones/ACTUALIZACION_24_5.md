# Los Bronces · revisión local 2026.12.24.5

La entrega incluye el HTML completo. La revisión de fuentes se cerró el 24 de diciembre de 2026 a las 21:47 de Santiago. La última hora simulada del Mapocho es el 24 a las 21:00. Las horas de muestreo y publicación se conservan por separado.

## Qué cambió

En Resumen, Ríos y Canales parten activos. Agua subterránea abre una escala propia. Puntos y registros reúne la navegación por hitos, las fuentes y las observaciones. En el Simulador de Chile, buscar una comuna, río o estación, elegir la entrada y pulsar Simular. Se puede marcar el río directamente. Al elegir primero un depósito se sugiere el cauce más próximo. Si ya se eligió la entrada, se conserva al cambiar de depósito. Se admite un nombre libre en Otro río. Los resultados incluyen una curva, un recorrido esquemático y un CSV.

## Fuentes y fechas

- [Observatorio Ciudadano](https://ocdmapocho.cl/mapa.php). Se agregó R-2RQKT, reporte de fauna en Providencia del día 24 con posición aproximada. Los 137 registros incluyen 72 muestras, 4 mediciones ciudadanas, 30 reportes, 29 máximos diarios, una lectura puntual y una muestra pendiente de publicación. Varios corresponden al mismo sitio.
- [Reporte Mapocho](https://www.gob.cl/reportemapocho/). El dato puntual de San Enrique del 24 a las 12:00 es 0,795 mg/L de Mn. El máximo diario recopilado por el Observatorio es 0,938 mg/L. Ninguno se usa para generar una muestra nueva en otra estación.
- La ficha de la SMA y los informes revisados mantienen el corte de muestras del 23. El último caudal descargado de Los Almendros es del 23 a las 20:44. Se mantienen las bandas del caso Mapocho. El reporte ciudadano no modifica el ajuste. Siguen faltando series pareadas de Mn y sulfato aguas abajo para reducir la incertidumbre.
- La cuenca 057 contiene 180 códigos en 178 posiciones, 22.711 registros de nivel y terreno hasta el 12/11/2026 y 31.921 determinaciones históricas de calidad hasta el 15/10/2025. No se encontraron análisis químicos de pozos posteriores al derrame en las descargas revisadas. El número del círculo indica cuántos códigos agrupa. Su color indica el mayor aumento calculado entre ellos para el horizonte elegido. Gris significa que falta una estimación. La capa usa un escenario hipotético de intercambio con el río y no permite inferir contaminación real.
- [MOP, capa 10](https://rest-sit.mop.gob.cl/arcgis/rest/services/MAPA_BASE/RED_HIDROGRAFICA/MapServer/10). Se cotejaron los 21.210 identificadores. Tras excluir líneas sin nombre y lago, se agruparon tramos por nombre y proximidad de hasta 0,045 grados y se simplificaron para la pantalla. Los 1.505 grupos corresponden a 1.183 nombres. Pueden existir tramos discontinuos y homónimos. Los puntos numerados son referencias geométricas sin información de caudal o sentido del flujo.
- [DGA, mapas del MOP](https://mapas2.mop.gob.cl/). Hay 1.231 estaciones con coordenadas, 828 activas y 403 inactivas según el catastro. Abarcan 241 nombres de comuna y las 16 regiones. Se proyectaron 756 sobre tramos de nombre coincidente a 1 km o menos. Otras 475 se buscan por separado. Los metadatos regionales históricos pueden diferir de los límites vigentes. El inventario no cubre cada localidad.
- [SERNAGEOMIN](https://geoportal.cl/index.php/geoportal/catalog/44151/depositos-de-relaves-puntos). Se mantienen 839 depósitos, incluso los eliminados. El estado administrativo no establece un nivel de peligro. Los límites regionales de [Natural Earth](https://www.naturalearthdata.com/) sirven como contexto.

## Interpretación y verificación

La entrada al río se supone conocida. La distancia recta a un depósito no prueba una conexión. El cálculo nacional representa un pulso conservativo en un tramo uniforme. Al cambiar de ubicación se mantienen los parámetros hasta que se editen. Con 20 m³/s, 0,8 m/s, dispersión de 20 m²/s y descarga de 10 L/s a 100 mg/L durante dos horas, el escenario de 10 km entrega 7,2 kg, 3,472 h de viaje medio y un incremento máximo de 0,04997 mg/L. Es un ejemplo para comparar supuestos. No se usa para determinar seguridad del agua ni para predecir una falla.

Se revisaron 102 pruebas de código y modelos, incluidos masa, dilución, velocidad, descarga nula e inventarios. En Chromium sin conexión se ensayaron seis anchos de 360 a 1.440 px, tres idiomas, teclado, interacción táctil emulada, cambio de capas, depósito opcional, estaciones con y sin trazado y descarga de CSV. Se revisaron las capturas y se corrigieron la escala móvil del río y la legibilidad del gráfico. Axe revisó las secciones del mapa y del escenario nacional en escritorio. Estas comprobaciones no constituyen un estudio con participantes ni certifican accesibilidad de todo el sitio.

## Reproducción

Desde el repositorio con los requisitos instalados, ejecutar en orden

    python panel/analisis/recalcular.py
    python panel/generar.py
    python -m pytest -q

El inventario nacional está integrado en panel/fuentes/chile-datos.js. Los campos de cada estación son código, nombre, comuna, longitud y latitud de la entrada, separación en metros, estado, longitud y latitud originales. Para repetir el cruce, guardar el JSON de estaciones del portal MOP como stations en una carpeta nueva y ejecutar allí scripts/preparar_hidrografia.py mediante la ruta del script. Requiere Shapely 2 y descarga la capa MOP. Conservar una copia del inventario existente si se compara otro corte.

Para el detalle de la reconstrucción del balance, acuífero y bandas consultar ACTUALIZACION_24_3.md. Para el método de transporte del escenario nacional y el origen de los depósitos consultar ACTUALIZACION_24_4.md. Los recuentos de esta revisión sustituyen los de ambas notas.
