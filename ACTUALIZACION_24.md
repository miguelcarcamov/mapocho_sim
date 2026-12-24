# Los Bronces y el río Mapocho · v2026.12.24.2

Miguel Cárcamo Vásquez y Manuel Villalobos Cid · DIINF, Universidad de Santiago de Chile

## Revisión local

La carpeta de entrega incluye index.html para abrir en el navegador sin conexión. «Capas del mapa» permite activar los muestreos de agua, las mediciones ciudadanas y los reportes ciudadanos. Los 56 muestreos incluyen 55 con resultados y uno en el estuario del Maipo con resultados pendientes de publicación. El reloj azul indica este último cuando se muestra sin agrupar. «Ver registros» abre todos los registros hasta la fecha seleccionada, independientemente de las capas activas. Permite buscar por lugar o fuente, filtrar por tipo y descargar la selección en CSV. Esta revisión de interfaz conserva los datos y la simulación de la versión 2026.12.24.1. Los registros se acumulan por día, incluso cuando no tienen hora. El reloj del modelo avanza por hora.

## Qué cambió el 24 de diciembre de 2026

- La simulación llega al 24 de diciembre a las 09:00, hora de Chile continental. Incluye 716 instantes horarios desde el 24 de noviembre a las 14:00. El día 24 corresponde a una proyección. No se verificaron muestras de ese día en las fuentes consultadas.
- Se integraron los documentos 44 a 49 de la ficha 536 de SNIFA y los resultados del titular hasta el día 22. El balance del documento 49 informa 175 L/s en promedio el 20 entre las 14:00 y la medianoche. De estos, 130 L/s son solución ácida. El modelo atribuye los 45 L/s restantes a agua neutralizada. Se mantuvieron los parámetros disponibles y se recalcularon las bandas con 100 conjuntos, sin volver a ajustar el modelo con las nuevas muestras.
- En Junta Molina, el manganeso total medido fue 95,25 mg/L el 20 a las 10:06, 4,80 mg/L el 21 a las 10:59 y 3,30 mg/L el 22 a las 10:13. La mediana previa fue 0,64 mg/L en 74 muestras del 1 de enero al 24 de noviembre. Las muestras puntuales son insuficientes para determinar la recuperación del río.
- Se agregaron 56 lecturas de la serie preliminar DGA en Los Almendros. La última es del 23 de diciembre a las 20:44. Caudal, pH y conductividad no permiten confirmar por sí solos la concentración de manganeso.
- Se contrastaron 70 valores de los anexos con Alerta Sanitaria. Se verificaron los datos de laboratorio DGA frente a los diez informes disponibles. La capa adicional se mantiene separada de la calibración.

## Revisión al integrar en el repositorio

- Caudal de Los Almendros: la DGA revisó hacia atrás su serie preliminar. La recopilación traía caudales mayores que los que la DGA publica hoy (×1,1 desde el 18 de noviembre, ×1,4 el 9 de diciembre y ×2,1 el 22 de diciembre). Se reemplazó el caudal por la consulta directa a la DGA del 24 de diciembre. La conductividad y el pH coinciden valor a valor en las 2521 lecturas. La calibración no se rehízo: su rango de caudal en Los Almendros (17,5–24,3 m³/s) se basó en la serie anterior y debe revisarse.
- Documentos 37 a 39 de la ficha 536: se conserva la numeración de SNIFA (37 notificación de la RESOL 3472, 38 carta del 18 de diciembre, 39 su adjunto).
- Balance del documento 49: se verificó en el archivo original (hoja «Destino PLS y Neutralizada», fila 50) que de los 175 L/s, 130 L/s son PLS contenido en diques.
- Informes DGA 418, 423 y 424: las huellas SHA-256 coinciden con los PDF publicados por la DGA.

## Cómo interpretar los puntos

La capa reúne 84 registros en 57 coordenadas distintas. Hay 55 registros de laboratorio en 28 coordenadas, 4 mediciones ciudadanas en otras 4, 24 reportes ciudadanos aproximados y un punto en el estuario del Maipo pendiente de resultados. Se omiten testimonios, imágenes e información de salud. El indicador de posición aproximada figura en cada ficha cuando corresponde. Los reportes no demuestran exposición ni causalidad.

Para comparar con el Observatorio Ciudadano se contaron pares únicos de latitud y longitud con mediciones, incluyendo las ciudadanas. La capa integrada reúne 32 frente a 28 en el Observatorio (24 oficiales, incluidos dos puntos de planta, y 4 ciudadanos). La integración incorpora datos de ese mismo Observatorio. Dos pares SMA/DGA cerca de Yerba Loca están separados por unos 22–23 m y podrían representar los mismos sitios. El conteo no equivale a estaciones independientes de manganeso. Los reportes desde el 25 de noviembre y el muestreo pendiente se excluyen de esa comparación.

Las estimaciones son exploratorias. Para decisiones de consumo, baño o riego se deben seguir las indicaciones oficiales.

## Integración en Git

Base https://github.com/miguelcarcamov/mapocho_sim/tree/23aee4f3edfba620c1da7e1d2852d5cf8af1870d

Para conservar los enlaces simbólicos del repositorio, usar el parche en una rama de revisión basada en esa versión. Desde la raíz de la copia de trabajo, ajustar la ruta al parche según su ubicación.

    git apply --check ../Actualizacion_24.patch
    git apply ../Actualizacion_24.patch

La carpeta codigo del ZIP es una copia de consulta con los enlaces resueltos a archivos. Para seguir desarrollando y sincronizar las entradas de datos, usar el parche sobre el repositorio original. Revisar los cambios antes de publicar. El flujo de GitHub Pages se activa al subir cambios a master.

## Regeneración en el repositorio

    uv sync --locked
    uv run python scripts/build.py
    uv run python scripts/panel_datos.py
    (cd panel/analisis && uv run --group panel python -X utf8 recalcular.py)
    (cd panel && uv run python generar.py)

El resultado es panel/index.html. El archivo panel/analisis/data/observaciones24.json contiene la capa geográfica, las fechas y los vínculos por registro. La actualización es una captura estática. Las futuras mediciones requieren otra descarga y regeneración.

## Fuentes para revisión

- SMA, expediente MP-016-2026, ficha 536. Enlaces individuales en data/sma/documentos.json.
- Dirección General de Aguas, informes de laboratorio en data/dga_laboratorio.
- Minería Transparente, con datos de la Dirección General de Aguas (DGA), CC BY 4.0. Conversión a CSV y actualización de las series de Los Almendros. https://mineriatransparente.cl/data/los-bronces/dga/datos_dga_mapocho.xlsx
- Observatorio Ciudadano, https://ocdmapocho.cl/mediciones.php y https://ocdmapocho.cl/mapa.php
- Alerta Sanitaria, https://alertasanitaria.cl/mediciones
- SECOS y Observatorio de la Costa UC, referencia del muestreo en la ficha del estuario.

Se conserva la licencia del repositorio en LICENSE.
