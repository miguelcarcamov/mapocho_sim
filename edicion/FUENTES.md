# Calidad del agua y balances de Los Bronces

Revisión del 29 de diciembre de 2026, hora de Chile continental.

## Aportes al estero San Francisco

Los [anexos de la medida MP-016-2026 en SNIFA](https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536) contienen los reportes diarios de Anglo American Sur. El apartado 3.1, página 7, atribuye el flujo a filtraciones remanentes de solución de lixiviación (PLS) desde los diques de Trampa de Piedras, asociadas al evento del 19 de diciembre. El titular estimó el caudal de cada período en 1 L/s. Los volúmenes se calculan a partir de ese supuesto.

| Período local | Caudal estimado | Volumen estimado | Anexos SNIFA |
|---|---:|---:|---|
| 23 dic 14:00 al 24 dic 14:00 | 1 L/s | 86,4 m³ | [58](https://snifa.sma.gob.cl/General/Descargar/2071400009431) |
| 24 dic 14:00 al 25 dic 14:00 | 1 L/s | 86,4 m³ | [62](https://snifa.sma.gob.cl/General/Descargar/2071200009433) |
| 25 dic 14:00 al 26 dic 14:00 | 1 L/s | 86,4 m³ | [61](https://snifa.sma.gob.cl/General/Descargar/2071200009437) |
| 26 dic 14:00 al 27 dic 14:00 | 1 L/s | 86,4 m³ | [64](https://snifa.sma.gob.cl/General/Descargar/2071200009439) |

Los cuatro períodos suman **345,6 m³ estimados**. El primer intervalo se superpone parcialmente con el balance histórico del 23 de diciembre. Para cualquier acumulado que incluya ese día corresponde descontar el solapamiento. El [informe del Gobierno](https://www.gob.cl/reportemapocho/) registra los días 24 a 27 sin nuevos derrames. Las filtraciones remanentes corresponden a un evento anterior. La impulsión de 33 L/s del día 27 fue un traslado interno hacia el embalse Los Bronces.

## Qué mide cada colección

- `muestras.json` conserva 952 resultados de 68 muestras de agua superficial tomadas del 24 al 27 de diciembre por la ETFA Centro de Ecología Aplicada S.A. Son 17 sitios y 14 parámetros por muestra, de terreno y laboratorio. Cada fila indica el anexo original del titular, la fila de la hoja DatosMonitoreo y el informe. En 56 resultados, el signo menor que señala un límite. Ese límite no representa una concentración exacta.
- `puntos.json` enlaza mediante el campo punto las 17 ubicaciones con la tabla 2 del reporte del 27 de diciembre. Las coordenadas se convirtieron de UTM WGS 84 zona 19S a latitud y longitud. RM-LA figura como Río Mapocho en Los Almendros y RM-PSE como aguas arriba de la planta San Enrique.
- `procesos.json` conserva por separado los 56 resultados de las muestras de solución de lixiviación afluente a la planta de neutralización.
- `laboratorio_dga.json` reúne 15 muestras de los [informes DGA](https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/api/datos/informes.json) 428/26, 429/26, 430/26, 431/26 y 433/26, emitidos el 24 y el 28 de diciembre. Las fechas de toma corresponden al 18–22 de diciembre. El asterisco indica un análisis pendiente. Las concentraciones están en mg/L y el pH es adimensional.
- `dga.json` incluye 94 lecturas preliminares de la estación 05722002-3, Los Almendros, del 26 de diciembre a las 11:14 al 28 de diciembre a las 09:44. Fuente [Minería Transparente, con datos de la Dirección General de Aguas](https://mineriatransparente.cl/data/los-bronces/dga/datos_dga_mapocho.xlsx), CC BY 4.0.

## Medida urgente y transitoria

El [certificado de la causa S 87-2026](https://snifa.sma.gob.cl/General/Descargar/2072600009435) del 26 de diciembre autoriza renovar la medida por 18 días corridos, del 29 de diciembre de 2026 al 15 de enero de 2027, ambos inclusive. El documento consta en [SNIFA](https://snifa.sma.gob.cl/MedidaProvisional/Ficha/538).

## Agua potable distribuida

La [SISS publicó tres planillas](https://www.siss.gob.cl/589/w3-article-24075.html) el 28 de diciembre. El archivo `editor/potable.json` conserva las 3.947 filas de las planillas, con muestras tomadas entre el 1 de noviembre y el 27 de diciembre. Aguas Andinas (Aguas Cordillera) aporta 2.870 filas, Esval 976 y Coopagua 101. Cada registro mantiene un enlace al libro, el nombre de la hoja y la fila. Se unificó el formato de fechas.

Hay tres resultados vacíos, 712 valores precedidos por «<» y 50 repeticiones al normalizar las fechas. Se conservaron tal como figuran en las fuentes, sin imputar concentraciones ni unidades cuando faltaban. Los rótulos de parámetros que utilizan las empresas pueden diferir. El número de filas no equivale al de muestras únicas ni se suma a los recuentos publicados en el balance general.

## Reporte de situación

El [parte de Gobierno](https://www.gob.cl/reportemapocho/) disponible al revisar el 29 de diciembre indicaba como última actualización el 28 de diciembre a las 20:00, hora de Santiago. Los 0,391 mg/L en el [gráfico de Aguas Andinas](https://d3902enfq7h2m2.cloudfront.net/public_files/Campa%C3%B1as/Contingencia-Mapocho/gr-28dic.jpeg) corresponden a las 07:00 del día 28 en San Enrique. La cifra de 0,544 mg/L en la ficha de la SISS del mismo parte carece de hora. Las dos cifras corresponden al agua del río en la captación. No se promedian ni se ordenan dentro del día.

La [prórroga anunciada por el Segundo Tribunal Ambiental](https://tribunalambiental.cl/tribunal-renovo-hasta-el-15-de-enero-de-2027-la-paralizacion-de-los-bronces/) entra en vigor el día 29. La cronología consigna por separado el anuncio y el inicio.

La sección Método y fuentes del sitio conserva los enlaces originales y los añadidos en esta revisión. Los enlaces a anexos de SNIFA pueden iniciar la descarga de archivos ZIP grandes.
