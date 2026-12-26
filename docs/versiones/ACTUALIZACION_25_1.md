# Los Bronces · versión local 2026.12.25.1

Edición del 25 de diciembre de 2026 a las 00:09 de Santiago. La reconstrucción llega al 24 de diciembre a las 21:00. Esta versión actualiza la red de drenaje y el cálculo de escenarios. Mantiene el inventario de muestras de la edición anterior. Los antecedentes del inventario están en ACTUALIZACION_24_5.md. Esta nota reemplaza las descripciones anteriores de los recorridos y de la respuesta de pozos.

## Cómo revisarlo

En Simulador → Chile, elige Río Mapocho y Los Almendros, deja la descarga sin relave y pulsa Simular. La ruta recorre unos 185,2 km por el Mapocho y el Maipo hasta Llolleo. Con la velocidad uniforme de 0,8 m/s, el tiempo medio de viaje es de 64,3 horas. El punto a 10 km es una referencia de lectura. El reloj, el mapa, el gráfico y el CSV permiten seguir el pulso hasta la salida. El color representa el incremento simulado en cada momento. Una zona aún sin color puede estar aguas abajo del pulso o haber quedado atrás.

La ruta local usa el eje del estudio. Para otros orígenes el sistema busca una correspondencia espacial con la red y sigue las conexiones NEXT_DOWN. Puede elegir un cauce vecino si hay brazos próximos. Se distinguen salidas al mar, cuencas interiores y tramos parciales con sentido supuesto. Sin geometría se muestra un esquema. No se dibuja un enlace artificial al océano. La salida es cartográfica. El modelo nacional conserva los parámetros hidráulicos a lo largo de la ruta y no resuelve los cambios de caudal, aportes de afluentes, embalses ni pérdidas específicas de cada tramo. No permite predecir la llegada real al mar.

## Agua subterránea y canales

Ver Metodología → 13 en la aplicación. Para cada código DGA se evalúan la respuesta del río y la del canal representado más cercano entre 107 trazados con perfil. El pulso del canal se desplaza según su tiempo de viaje antes de calcular la respuesta subterránea de advección y dispersión unidimensional. Se trabaja con el incremento sobre el fondo.

Con la mezcla predeterminada, el peso del río es 10 % y el del canal es 5 %. Este último es el punto medio entre dos hipótesis de 0 % y 10 %. En general, para un peso fluvial f se agrega la mitad de min(f, 1−f) como peso del canal. Es una sensibilidad ilustrativa. No existe una medición que establezca ese porcentaje de infiltración, la conectividad hidráulica o la profundidad efectiva en cada pozo. La distancia horizontal no comprueba el sentido del flujo.

Para explorar el episodio se supone un cierre común el 19 de diciembre a mediodía. La orden se aplica según la notificación de cada caso. Se deja viajar el agua ya captada. La autorización de reapertura de Mallarauco del día 24 no aporta una hora y un caudal de reinicio verificados para este cálculo. No se presupone un nuevo ingreso antes del corte. La simulación libre y la visualización superficial de captación abierta son hipótesis distintas.

A las 21:00 del día 24, con manganeso y valores iniciales, 3 de 180 códigos alcanzan el primer corte de color de +0,005 mg/L en el escenario medio. Solo con el río lo alcanza 1. Es un criterio gráfico sin significado sanitario. Ninguna de las dos cifras acredita contaminación ni permite descartar afectación en los demás pozos. Los números en los grupos cuentan códigos. No utilizar para decidir consumo, riego o baño.

## Fuentes y reproducción

- [HydroRIVERS v1.0, Sudamérica](https://www.hydrosheds.org/products/hydrorivers). Lehner, B. y Grill, G. (2013). Global river hydrography and network routing. Hydrological Processes 27, 2171–2186. La red local simplificada deriva del producto de HydroSHEDS y la referencia cartográfica MOP. Rigen las condiciones de uso de cada fuente. La derivación no es un producto oficial.
- [DGA, orden de cierre de bocatomas](https://dga.mop.gob.cl/dga-ordena-el-cierre-de-bocatomas-del-rio-san-francisco-y-de-cauces-canales-o-sistemas-que-reciben-sus-aportes/).
- [Minsal, autorización de apertura de Mallarauco](https://www.minsal.cl/minsal-prohibe-venta-de-lechugas-regadas-con-agua-del-rio-mapocho-como-medida-preventiva-y-autoriza-la-apertura-de-la-bocatoma-mallarauco/).

El archivo salidas.js ya está incluido. Solo para reconstruirlo, extraer el [original de Sudamérica](https://data.hydrosheds.org/file/HydroRIVERS/HydroRIVERS_v10_sa_shp.zip) en la raíz del código con la ruta HydroRIVERS_v10_sa_shp/HydroRIVERS_v10_sa.shp. Instalar pyogrio, numpy y shapely 2, además de los requisitos del proyecto. Desde esa raíz ejecutar lo siguiente, omitiendo la primera línea si se usa la red incluida.

    python scripts/rutas_salida.py
    python panel/generar.py
    python -m pytest -q

Usar Node para las pruebas JavaScript. En la revisión local pasaron 108 pruebas. Para un origen de referencia por entrada del catálogo se obtuvieron 1.444 salidas al mar, 29 interiores y 32 parciales. Este control evalúa la continuidad del algoritmo en 1.505 casos, sin validar cada punto seleccionable en terreno. Se revisó además la interfaz en anchos de 360, 390, 800 y 1.366 píxeles y se contrastaron los cálculos de los 180 códigos con los marcadores.
