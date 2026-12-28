# Simulador · 2026.12.24.4

Esta revisión modifica el Simulador. La portada conserva su organización y el caso de Los Bronces mantiene el corte del 24 de diciembre de 2026 a las 21:00 de Santiago. La documentación de la actualización precedente está en ACTUALIZACION_24_3.md.

## Uso

En Simulador se puede elegir el episodio de Mapocho o Chile · otros ríos y relaves. En este último, elegir un punto y pulsar Simular. El mapa continental de la izquierda permite desplazarse y la lupa del navegador no es necesaria. La búsqueda acepta depósito, comuna, código o faena. Los filtros de región y estado se pueden combinar. La lista de origen también permite seleccionar puntos superpuestos. Un clic en otro lugar del mapa fija un origen libre.

La sugerencia de río usa la distancia horizontal aproximada a la línea representada más cercana. Puede ser un cauce de otra cuenca. Se puede elegir otro río e ingresar un nombre libre. El cálculo usa un tramo uniforme y una distancia desde el ingreso supuesto al río. No utiliza la distancia entre el depósito y el río como trayectoria hidráulica. El mapa muestra las instalaciones, no un pronóstico geográfico de la descarga. El recorrido simulado se explora con el reloj bajo la curva. Se puede descargar el CSV del episodio.

## Datos y límites

Se extrajeron 839 registros con códigos distintos del catastro de SERNAGEOMIN de 2026, incluidos los de estado eliminado. Hay 130 activos, 331 inactivos, 348 abandonados, 17 en construcción, 2 en revisión y 11 eliminados. No se incluyen identificadores tributarios ni datos personales de los titulares. Los colores expresan estado operacional. Este conjunto no es un catastro de todos los peligros del país ni una clasificación de riesgo.

- Metadatos de puntos del 22 de octubre de 2026 en https://geoportal.cl/index.php/geoportal/catalog/44151/depositos-de-relaves-puntos
- Geometría puntual de la capa 30 en EPSG 4326 de https://services1.arcgis.com/OyjvVdFTl5hfSdX3/ArcGIS/rest/services/Catastro_Relaves_Dashboard/FeatureServer/30
- Se consultaron los 6.406 identificadores de la capa generalizada de ríos del MOP y se agruparon por nombre en 48 cursos. Se simplificaron los trazos para uso cartográfico. La cobertura se complementó con los trazos existentes del Mapocho y el estero San Francisco. https://rest-sit.mop.gob.cl/arcgis/rest/services/MAPA_BASE/RED_HIDROGRAFICA/MapServer/1
- Límites regionales referenciales de Natural Earth, 1:10 millones, dominio público. https://www.naturalearthdata.com/
- Todo queda incorporado en panel/fuentes/chile-datos.js. Cada depósito contiene código, instalación, faena, comuna, región, estado, longitud, latitud y tipo. Se pueden usar los datos sin conexión.

## Supuestos

El modo nacional aplica un pulso conservativo con mezcla completa. El escenario inicial usa 20 m³/s en el río, 0,8 m/s, 20 m²/s de dispersión, 10 L/s de aporte líquido durante 2 horas y un exceso de 100 mg/L. La salida se calcula a 10 km del ingreso al río. Los valores de ejemplo son iguales en todas las ubicaciones y el nombre de la sustancia solo identifica el soluto. Con los mismos parámetros se obtiene la misma curva. No representan caudales ni concentraciones observados. El usuario puede personalizarlos en Ajustes del escenario.

El motor resuelve la advección y dispersión unidimensional como la diferencia entre dos respuestas a un escalón. El aporte a la mezcla es q C / (1000 Q + q). La masa adicional es q C Δt / 10⁶ kg con Δt en segundos. El ejemplo aporta 7,2 kg y el tiempo advectivo es 3,47 horas. No se modelan fallas de presas, propagación de barro, alteraciones del caudal, transformaciones químicas, redes de afluentes ni impactos sanitarios. La simulación nacional no extrapola la calibración del caso Mapocho.

En el modo Mapocho del Simulador, los pozos usan el aumento máximo del escenario en mg/L, o el aumento en el plazo seleccionado. El número indica códigos agrupados y el color usa el mayor valor del grupo. Se abre primero el código con mayor contribución en la métrica seleccionada. Los cortes de color varían por sustancia y son solo una referencia visual. Gris significa que el parámetro carece de simulación de pozo o el cálculo está en curso. Los análisis históricos se consultan en cada ficha. No se ha confirmado la conexión hidráulica local.

## Controles

Se ejecutaron 102 pruebas. Se comprobaron la masa del pulso, la dilución, la velocidad, el caso sin aporte, la validación de campos y los conteos de fuentes. Se verificaron en un navegador sin conexión la selección de depósitos y puntos libres, los filtros, el cambio de modo, los pozos, la serie temporal y la descarga CSV. El empaquetado y la reproducción del proyecto se describen en ACTUALIZACION_24_3.md.
