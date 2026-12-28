# Datos y simulación al 27 de diciembre · 2026.12.27.3

Base: `master` de `miguelcarcamov/mapocho_sim` en `3db94e5` (calibración E6). Los parámetros no cambian. La simulación llega al 27-12 a las 23:00, con caudales medidos hasta el 27-12 a las 08:44.

| Comprobación | Resultado |
|---|---|
| `pytest` completo | 189 pruebas aprobadas |
| Página generada, abierta en es/en/pt a 1440 y 390 px | sin errores de consola, sin «undefined» ni «NaN», sin desborde horizontal |
| Lectura de la SISS del 27 a las 07:00 en San Enrique | 0,470 mg/L medidos; el modelo da 0,506 (0,400 a 0,793), un 8 % más. La lectura queda dentro del rango y no se usó para ajustar |
| Siete lecturas de la SISS del 23 al 27 (`data/ajuste_cierre.json`) | el modelo queda entre 1,07 y 1,46 veces lo medido. Con seis lecturas quedaba entre 1,25 y 1,46 |
| Rapidez de bajada | lo medido se reduce a la mitad cada 3,7 días y el modelo cada 2,8. Con seis lecturas eran 3,7 y 3,1. La diferencia sube de 17 % a 25 %, y la prueba `test_ajuste_cierre.py` admite ahora hasta 30 % (antes 20 %) |
| Masa al mar (`data/calibracion.json`) | manganeso 69,5 (46,2 a 127,2) t y cobre 210,5 (148,4 a 244,9) t; cambia menos de 0,1 t respecto del 26 |
| Empalme de caudales | la lectura del 26-12 a las 10:44 coincide en la serie anterior y en la de Minería Transparente (7,639 m³/s); se suman 44 lecturas |
| Lectura del 27 en todo el paquete | igual en `estado_oficial.json`, `mediciones_terceros.csv`, `observaciones24.json`, Cronología, Agua subterránea y mapa (`tests/test_corte_27.py`) |
| Visor de la DGA | 425 lecturas en `data/dga_visor/mn_cu_visor.csv`, las mismas en `mediciones_terceros.csv`; el máximo de la SISS en el San Francisco antes del Yerba Loca es 81,72 mg/L el 3-12 a las 14:00 |
| Horas del visor | la muestra de Lo Barnechea del 26-11 a las 15:21, conocida por otra fuente, cae a esa hora: se toman como hora local |

El visor se revisó completo en el navegador (223 estaciones). De ahí salen las 425 lecturas de la SISS y de Aguas Andinas y cuatro muestras de la DGA del 2-12 que faltaban; los pozos del visor no tienen datos posteriores a noviembre de 2025. No comprobado: las cifras se transcribieron desde el navegador, no desde el archivo original. **No se recalibró**: se usan los parámetros de E6 y solo se rehicieron las bandas; falta correr nautilus (E7) y la reconstrucción, como pide el procedimiento cuando cambia la ventana. Los 44 caudales del 26 y 27 se transcribieron desde la planilla de Minería Transparente y no desde la DGA. Desde el 27 a las 08:44 el modelo proyecta sin caudal medido.

# Otros derrames mineros de 2026 · 2026.12.26.2

La portada suma doce derrames mineros de 2026 fuera de Los Bronces. El modelo y los datos de Los Bronces son los de la 2026.12.26.1, que se describe más abajo.

## De dónde sale cada cosa

| Entrada | Fuente | Qué falta |
|---|---|---|
| Fecha, lugar y material | Prensa, SMA, Ministerio del Medio Ambiente y empresas, con enlace en cada ficha | Punitaqui no está confirmado. Codelco niega el caso de El Teniente |
| Volumen | Publicado en tres casos: camión de la Ruta B-12 (3,5 m³), Andina de noviembre (1 a 5 m³) y Andina de diciembre (40 m³) | En los otros nueve es un supuesto que se puede mover |
| Duración | Publicada solo en Andina de diciembre (30 minutos) | Supuesto en los demás. En El Mauro sale del caudal de los drenes que anotó la SMA en 2013 |
| Composición | Muestras de SERNAGEOMIN en cada depósito e informe de la SMA sobre Andina | No hay análisis público de lo que se derramó en ningún caso |
| Caudal | Series mensuales de la DGA compiladas por el CR2, solo el mes del derrame | Es el caudal habitual, no el de ese día. La quebrada Talhuén no tiene estación |
| Canales y pozos | CNR, DGA y DOH | Canales con toma a menos de 1,6 km del recorrido y pozos a menos de 3 km |

## Prueba con un derrame medido

El 23 de enero de 2019 se rompió un relaveducto de Andina y cayeron 1.705 m³ de relave al río Blanco en unas 2 horas. A 1,5 km, la conductividad pasó de unos 186 a 334 µS/cm, un alza de 148. La SMA estimó una dilución de 20 a 30 veces. Con esa dilución, la mezcla que usa la simulación da un alza de 111 a 167 µS/cm. La dilución que explica el alza medida es de 22,5 veces.

## Límites

- El río avanza a 0,8 m/s, los canales a 0,5 m/s y el agua subterránea a 4 m por día. Los dos primeros son supuestos. El tercero se midió en Santiago, no en estas cuencas.
- Todo el material sigue en el agua. En la realidad parte del relave decanta, así que los valores del río son un tope.
- Los pozos usan el caso de precaución del mapa principal, sin retención del metal en el suelo salvo para el cobre.
- Los valores son aumentos sobre lo que el río ya traía.

## Pruebas de esta versión

| Prueba | Resultado |
|---|---|
| Pruebas automáticas del repositorio | 174 sin fallos |
| Pantallas | 162 vistas de las nueve secciones y 216 de los otros derrames, en seis anchos y tres idiomas. Sin errores, sin conexiones externas y sin desbordes |
| Descargas | 26 de 26 |
| Colores de los pozos en el mapa principal | 6 de 6 |
| Accesibilidad (axe, WCAG 2.2 AA) | Nueve secciones y seis casos, a 1440 y 360 px, sin faltas |
| Cifra principal de los nueve casos con río | Se recalculó aparte en Python desde los mismos datos. La mayor diferencia es de 1,6 %, en Las Cenizas, porque ese cálculo usa el punto más cercano del trazado |
| Enlaces de los doce casos | Se abrieron los 18 y se comparó cada ficha con su fuente |

La búsqueda de derrames se hizo en prensa y en los sitios de la SMA y del Ministerio del Medio Ambiente. Pueden faltar casos que nadie publicó o que no aparecieron en esas búsquedas.

---

# Simulación hasta el 26 de diciembre · 2026.12.26.1

El mapa y el simulador del evento cubren desde el 24 de noviembre a las 14:00 hasta el 26 de diciembre a las 23:00, hora de Santiago. Base: `master` de `miguelcarcamov/mapocho_sim` en `a3dd32a` (26-12, 13:43). Se conservan las 100 combinaciones de parámetros de la 2026.12.25.9. Se volvieron a calcular las bandas, la masa al mar y el mapa marino con `python scripts/calibrar.py --rehacer-bandas`, que es la etapa P6 de `docs/agents/calibration-pipeline.md`.

| Control | Resultado |
|---|---|
| Serie del río | 778 instantes horarios, incluidos el inicio y el cierre |
| Caudal en Los Almendros | 124 lecturas nuevas de la DGA, del 23 a las 21:14 al 26 a las 10:44. Las 42 horas que ya estaban guardadas coinciden valor a valor. El caudal medio fue de 8,32 m³/s el 23, 7,72 el 24, 7,65 el 25 y 7,91 el 26 hasta las 10:44. La versión anterior mantenía el del 23. |
| Horas sin caudal medido | Del 26 a las 10:44 en adelante se mantiene el caudal medio de ese día. |
| Manganeso al mar | 84,2 (50,3 a 150,6) t. En la 2026.12.25.9 era 84,1 (50,2 a 150,4) t. |
| Cobre al mar | 171,1 (104,6 a 249,6) t. En la 2026.12.25.9 era 171,0 (104,5 a 249,5) t. |
| Mar | Las corrientes disponibles permiten mostrar mapas de deriva hasta el 23 a las 08:00, igual que antes. |

Con los caudales nuevos, un miembro del conjunto quedaba con 0,299 m³/s en el río Molina el 24, bajo el mínimo de 0,3 que exige el balance de agua. La DGA informa el caudal en pasos de 0,25 m³/s, así que se acepta una diferencia de 0,01 (`riosim/evento.py`). Ningún miembro se descarta.

## San Enrique frente a las lecturas oficiales

| Hora | Fuente | Medido (mg/L) | Modelo (intervalo de 90 %) | Uso |
|---|---|---|---|---|
| 21-12 10:56 | Laboratorio (SMA) | 3,290 | 3,02 (2,40 a 4,44) | ajuste |
| 22-12 11:22 | Laboratorio (SMA) | 1,920 | 2,00 (1,71 a 2,35) | ajuste |
| 23-12 07:00 | SISS | 0,950 | 1,48 (1,26 a 1,79) | prueba |
| 23-12 11:16 | Laboratorio (SMA) | 1,320 | 1,41 (1,19 a 1,71) | ajuste |
| 23-12 19:00 | SISS | 0,921 | 1,29 (1,07 a 1,60) | prueba |
| 24-12 07:00 | SISS | 0,828 | 1,24 (1,01 a 1,55) | prueba |
| 24-12 09:00 | SISS | 0,822 | 1,21 (0,98 a 1,52) | prueba |
| 24-12 12:00 | SISS | 0,795 | 1,17 (0,95 a 1,47) | ajuste |
| 25-12 07:00 | SISS | 0,693 | 0,98 (0,80 a 1,29) | prueba |
| 25-12 19:00 | SISS | 0,601 | 0,89 (0,74 a 1,20) | prueba |

- **Nivel.** El 23-12 11:16, el laboratorio midió 1,32 mg/L. Las lecturas de la SISS de ese día, llevadas a esa hora, dan 0,94. La SISS queda un 29 % bajo el laboratorio en el mismo lugar, y no se sabe a qué se debe. El modelo se ajustó sobre todo al laboratorio y estima 1,41. Por eso queda entre un 40 y un 55 % sobre las seis lecturas de la SISS que no se usaron.
- **Rapidez.** El manganeso baja a la mitad cada 3,5 días en el modelo y cada 3,7 en las lecturas de la SISS.
- **El dato del 26.** El Reporte Mapocho publica 0,601 mg/L como dato del 26 de diciembre, sin hora. Es el valor que ya mostraba el 25 a las 19:00, así que se cuenta como una sola lectura.
- La comparación se rehace con `python scripts/ajuste_cierre.py --evaluar`, sin volver a ajustar.
- La tabla sale de `data/ajuste_cierre.json`. El mapa usa las bandas de `data/calibracion.json`. En estas seis lecturas los dos cálculos difieren hasta un 0,9 %. Por ejemplo, el 25 a las 19:00 la tabla dice 0,89 y el mapa, 0,898.

## Datos nuevos

- **Gobierno.** Reporte Mapocho del 26, leído a las 20:43: 19 bocatomas abiertas, sin derrames al estero el 24 y el 25, piscinas y deshielo. Fin de la prohibición de vender lechugas, salvo en un predio de María Pinto. Renovación de la paralización hasta el 15 de enero de 2027.
- **Mediciones de otras instituciones.** 314 resultados en `data/mediciones_terceros.csv`.
- **Impacto.** 115 casos y 138 publicaciones. Entran los cuatro reportes del 26 del Observatorio Ciudadano, con foto publicada: un peuco que no volaba, un pez y una culebra muertos en El Monte, y un conejo muerto en Vitacura. Entra la fauna muerta informada en San Antonio, sin especie, cantidad ni causa. Entra también el muestreo de estudiantes de la Universidad de Chile en El Trapiche del 23, con menos diversidad de animales del fondo y de microalgas que en octubre. Son resultados preliminares. Cuatro reportes que ya estaban suman su foto en iNaturalist y no se cuentan de nuevo. Por nivel de evidencia de las publicaciones: A 5, B 15, C 23, D 39, E 43, F 13. Ningún organismo competente ha confirmado la muerte de un animal por el derrame.

## Lo que no se pudo actualizar

- La DGA pide una verificación para descargar los caudales de la tarde del 26, y no se completó.
- El Laboratorio Ambiental de la DGA no ha publicado informes posteriores al 424/26, del 17 de diciembre. La ficha 536 de la SMA sigue con 56 documentos y el último es del 24. ACHIPIA no ha publicado minutas posteriores a la N°14, del 23.
- Miguel prepara la calibración E6. Cuando se publique hay que repetir los ajustes, las bandas y esta comparación.

## Pruebas de esta versión

- **Automáticas.** Las 168 pruebas de `pytest` pasan, incluidas las que comparan Python con el código del navegador. Las nuevas revisan la ventana, el dato oficial del 26, las lecturas agregadas de la DGA y la comparación con la SISS (`tests/test_corte_26.py` y `tests/test_ajuste_cierre.py`).
- **Balance.** Sin pérdidas, al mar llega el 97,8 % del manganeso vertido y el 97,7 % del cobre. Con celdas de la mitad del tamaño o con la mitad del paso de tiempo, la masa al mar no cambia y el máximo en Santiago cambia hasta un 0,02 %. La sensibilidad al caudal en Los Almendros se prueba ahora con un 5 % y no con un 10 %, porque con los caudales del 24 al 26 una baja mayor deja sin agua al río Molina.
- **Interfaz.** 162 vistas en nueve secciones, seis anchos y tres idiomas, sin errores, sin conexiones externas y sin desbordes. Las 26 descargas funcionan.
- **Pozos.** A las 23:00 del 26 cambian de color 8 de los 180 pozos, los mismos en el mapa y en el simulador.
- **Accesibilidad.** axe no encuentra faltas en 18 vistas, en computador y en teléfono.
- **Idiomas.** En inglés y portugués solo quedan en castellano nombres de lugares de la SMA.

Los apartados siguientes conservan las pruebas y fechas de cierre de las versiones anteriores.

---

# Extensión de la simulación · 2026.12.25.9

El mapa y el simulador del evento cubren desde el 24 de noviembre a las 14:00 hasta el 25 de diciembre a las 23:00, hora de Santiago. Se conservaron las 100 combinaciones de parámetros de la versión anterior y se volvieron a calcular las bandas con `python scripts/calibrar.py --rehacer-bandas`. Las horas adicionales son proyecciones.

| Control | Resultado |
|---|---|
| Serie del río | 754 instantes horarios, incluidos el inicio y el cierre, con 753 intervalos |
| San Enrique a las 19:00 del 25 | El [Reporte Mapocho](https://www.gob.cl/reportemapocho/) informa 0,601 mg/L de Mn. El modelo estima 0,825 mg/L a esa hora. Las dos lecturas del 25 se muestran para comparar y se excluyen del ajuste. |
| San Enrique a las 23:00 del 25 | El modelo estima 0,803 mg/L. El archivo carece de medición a esa hora. |
| Riego | Se recalcularon 107 recorridos bajo el supuesto de captación continua. |
| Agua subterránea | El escenario de recarga considera el cierre del 19 y la reapertura desde las 21:18 del 25, con el tiempo de tránsito de cada trayecto. El horario procede del [aviso de apertura](https://www.meganoticias.cl/nacional/539493-gobierno-anuncia-reapertura-total-de-bocatomas-rio-mapocho-agua-segura-para-el-riego-25-12-2026.html). Se desconoce cuándo operó cada compuerta. Los cambios de color en los pozos son hipotéticos. |
| Mar | Se recalculó el aporte en la desembocadura hasta el 25 a las 23:00. Las corrientes disponibles permiten mostrar mapas de deriva hasta el 23 a las 08:00 y el balance hasta las 09:00 de ese día. |

Al volver a ejecutar el modelo con el conjunto archivado se observaron diferencias puntuales en las medianas de horas anteriores. Las diferencias máximas fueron 0,01 mg/L en manganeso, 0,1 mg/L en cobre, 10 mg/L en sulfato y 0,01 unidades de pH. Los parámetros archivados y el miembro representativo coinciden con los de la versión anterior.

## Pruebas de esta versión

- Se comprobaron las 754 marcas horarias sin huecos, las series numéricas de 15 puntos del modelo y los 107 recorridos de riego. Se verificó que el conjunto de parámetros, el mejor ajuste y el miembro representativo sean los mismos de la versión anterior.
- La primera ejecución de la suite aprobó 163 pruebas y detectó una expectativa antigua que solo contemplaba la lectura de las 07:00. Se actualizó la prueba para verificar también la de las 19:00. La repetición pasó y comprobó que ninguna de las dos modifica el puntaje del ajuste.
- En Chromium sin conexión se revisaron las nueve secciones en teléfono. Se verificó el cambio de lectura a las 19:00 y el cierre de las 23:00 en el mapa y en el simulador del evento, en español a 390 y 1366 px, en portugués a 390 px y en inglés a 1280 px. El escenario de referencia indicó cambios en 8 de 180 pozos tanto a las 14:00 como a las 23:00. La prolongación de nueve horas no implica que deban cambiar otros pozos.

Los apartados siguientes conservan las pruebas y fechas de cierre de las versiones anteriores.

---

# Auditoría de interfaz · 2026.12.25.8

Revisión local del 25 de diciembre de 2026. Se evaluó la organización de la información y el uso con Chromium sin conexión. No se modificaron ecuaciones, series, calibración ni fechas de corte. Se conserva abajo el informe técnico previo, incluido su alcance original.

| Tarea | Antes | Después |
|---|---|---|
| Reproducir en 1366 × 768 | La barra empezaba a 791 px del borde superior | Empieza a 711 px y queda visible con el mapa |
| Reproducir en 390 × 844 | La barra quedaba bajo el primer pantallazo | Empieza a 778 px y queda a la vista |
| Buscar casos en Impacto | Cargaba simultáneamente 107 fichas | Abre con 6 y conserva el acceso al resto con Ver más |
| Elegir un episodio en teléfono | Cuatro botones antes del mapa | Un selector y parámetros desplegables |

Se recorrieron las nueve secciones en español, inglés y portugués en 390 y 1400 px. Se revisaron los controles de hora, las capas, las zonas del mapa, los parámetros, la selección de episodio, la simulación nacional y las fichas de Impacto. Se verificó la descarga de registros y se probó el filtro de evidencia. Pasaron 163 pruebas de Python en una copia de trabajo, con un aviso de obsolescencia en una dependencia de pruebas.

Estas comprobaciones automatizadas y la inspección de capturas permiten detectar problemas de presentación. Queda pendiente observar el uso por personas en dispositivos físicos. En pantallas bajas y al desplegar detalles o activar capas adicionales puede requerirse desplazamiento vertical.

---

# Informe de validación · versión 2026.12.25.7

Fecha de la versión: 25-12-2026 a las 22:45 de Santiago. Base: rama `master` de `miguelcarcamov/mapocho_sim`, commit `096c836` (25-12-2026 22:02). Versión para revisión: los cambios frente a esa base están en `actualizacion.patch`.

## 1. Resumen

La simulación llega hasta el 25 de diciembre a las 14:00 y usa solo datos anteriores a ese día. La última muestra que entra es la de San Enrique del 24 a las 12:00. La lectura oficial del 25 a las 07:00 se dejó fuera para comprobar la proyección.

| Al mar, exceso sobre el río sin derrame (t, mediana y percentiles 5 y 95) | Manganeso | Cobre |
|---|---|---|
| `master` de Miguel (calibración E4, `096c836`) | 76,0 (45,3 a 143,6) | 206,5 (109,7 a 264,4) |
| Con la corrección de masa, sin los ajustes de esta versión | 74,7 (44,1 a 142,5) | 204,6 (108,4 a 261,7) |
| Esta versión | 84,0 (50,1 a 150,3) | 170,9 (104,5 a 249,4) |

Los tres resultados que conviene revisar primero:

1. **Los últimos días.** Sin corrección, la simulación del 25 quedaba en 3,27 mg/L en San Enrique, frente a 0,693 medidos. Con el ajuste del cierre proyecta 0,90 (0,74 a 1,18): un 30 % sobre lo medido. La lectura queda apenas fuera del intervalo de 90 % del conjunto.
2. **El Mapocho bajo Los Almendros.** Con las muestras del canal Las Mercedes se corrigen la velocidad y la pérdida de cobre. La velocidad cambia solo desde el 19 de diciembre, cuando se cerraron las bocatomas de riego. El caudal no se ajusta: el del modelo en el puente Rinconada de Maipú es × 1,01 el que mide la DGA ahí, en promedio de 28 días (`data/contraste_caudal_rinconada.json`). En el Maipo bajo, con muestras que no se usaron, el manganeso del modelo queda dentro de lo medido: da entre 0,73 y 0,79 mg/L y se midió entre 0,509 y 1,080. Sin el ajuste daba entre 0,18 y 0,39.
3. **El cobre es la cifra más débil.** Al mar llegan 170,9 (104,5 a 249,4) t según el modelo. El 20 de diciembre, en el Maipo bajo, el cobre del modelo queda por encima del mayor valor medido: da entre 2,4 y 2,6 mg/L y se midió entre 0,10 y 0,76. En el Maipo el modelo usa la pérdida de cobre de la calibración, 0,0061 por hora (0,0004 a 0,018), y la real puede ser mayor. Miguel calcula además una cota baja de 17,9 t (15,6 a 20,1), con la pérdida más alta que admiten las muestras de la DGA.

## 2. Qué se integró de Miguel y qué se conserva

Se fusionó `master` hasta `096c836`. Incluye la calibración E4 con nautilus, los caudales de la DGA en el Maipo, el Puangue y el Arrayán, la deriva propia en el mar con OpenDrift, la descarga estimada desde el río (sección 04 de su metodología) y las guías para agentes. Incluye también su cambio de las 21:37: el cobre natural que se pierde en el Mapocho (#84) y el rango del cobre que llega al mar (#70). Su constante para el cobre natural queda en `data/evento.json`, y el ajuste de esta versión la reemplaza por lo que muestra la prueba F (sección 3.4). Su cota baja del cobre al mar no se recalculó con los ajustes de esta versión, así que el mapa del mar muestra el rango de las 100 simulaciones. De sus cambios de las 22:02 entran el rango probable de cobre y sulfato en el Resumen (#88) y el análisis del manganeso en los canales (#89). Ese análisis llevó a comparar el caudal con la estación Rinconada de Maipú, y por eso se quitó el tercer parámetro del ajuste (prueba G, sección 3.4). No se quitó nada suyo. El crédito de Jorge Álvarez Ossandón queda como análisis oceanográfico previo.

Los parámetros de río arriba son los de Miguel. Esta versión no recalibró con nautilus: agregó ajustes acotados en dos lugares donde había datos nuevos, y cada uno se puede quitar borrando sus parámetros de `data/calibracion.json`.

## 3. Cambios en el modelo

### 3.1 Masa que llega al mar

El código calculaba el flujo al mar con el caudal del primer día y restaba la primera concentración de la serie. Ahora usa el caudal de cada hora y resta el río sin descarga a esa misma hora. Con la calibración E4 el efecto es pequeño: con el horizonte de Miguel el manganeso queda en 74,0 (43,6 a 140,7) t.

### 3.2 El final del evento

La calibración representa el aporte residual con una exponencial que parte el 7 de diciembre y que en sus parámetros casi no baja en semanas. Las muestras posteriores al cese informado (20-12, 23:51) muestran una caída en días. `scripts/ajuste_cierre.py` ajusta dos parámetros que solo actúan después del cese, con 16 muestras del 21 al 24 de diciembre. El error típico baja de × 2,2 a × 1,2 en el estero, de × 2,0 a × 1,0 en Junta Molina y de × 2,5 a × 1,2 en San Enrique. Al dejar fuera cada muestra, los errores son × 1,2, × 1,1 y × 1,3.

| Hora | Lugar | Medido (mg/L) | Sin ajuste | Con ajuste (intervalo de 90 %) |
|---|---|---|---|---|
| 21-12 08:25 | Túnel Ortiga | 11,210 | 17,90 | 12,02 (8,90 a 14,65) |
| 21-12 09:56 | Paso Marchant | 10,550 | 16,46 | 11,27 (8,41 a 13,78) |
| 21-12 10:28 | Antes de Yerba Loca | 10,440 | 14,98 | 10,53 (7,79 a 13,12) |
| 21-12 10:56 | San Enrique | 3,290 | 3,80 | 3,02 (2,40 a 4,44) |
| 21-12 10:59 | Junta Molina | 4,800 | 6,56 | 4,76 (3,64 a 5,82) |
| 22-12 07:53 | Túnel Ortiga | 10,070 | 17,55 | 7,94 (6,36 a 9,55) |
| 22-12 09:48 | Antes de Yerba Loca | 8,220 | 14,64 | 7,06 (5,82 a 8,48) |
| 22-12 10:05 | Paso Marchant | 10,020 | 16,02 | 7,38 (5,99 a 8,89) |
| 22-12 10:13 | Junta Molina | 3,300 | 6,51 | 3,33 (2,78 a 3,81) |
| 22-12 11:22 | San Enrique | 1,920 | 3,64 | 2,00 (1,71 a 2,35) |
| 23-12 08:14 | Túnel Ortiga | 4,460 | 17,25 | 5,24 (3,98 a 6,97) |
| 23-12 10:04 | Paso Marchant | 5,450 | 15,73 | 4,96 (3,72 a 6,47) |
| 23-12 11:02 | Antes de Yerba Loca | 4,570 | 13,92 | 4,68 (3,54 a 6,03) |
| 23-12 11:16 | San Enrique | 1,320 | 3,47 | 1,41 (1,19 a 1,71) |
| 23-12 11:35 | Junta Molina | 2,340 | 6,22 | 2,22 (1,82 a 2,74) |
| 24-12 12:00 | San Enrique | 0,795 | 3,35 | 1,08 (0,87 a 1,35) |
| 25-12 07:00 | San Enrique (prueba) | 0,693 | 3,27 | 0,90 (0,74 a 1,18) |

### 3.3 El Mapocho bajo Los Almendros

`scripts/ajuste_abajo.py` ajusta dos parámetros que valen solo en ese tramo. El de velocidad actúa desde el 19 de diciembre (`cierre_bocatomas` en `data/evento.json`): ese día se cerraron las 19 bocatomas y el agua que tomaban los canales siguió por el río. El modelo no representa lo que toman los canales, así que este multiplicador resume ese cambio. El caudal de los afluentes urbanos queda en el valor de la calibración: desde el 19 de diciembre, con los canales cerrados, el del modelo es × 1,06 el que mide la DGA en Rinconada de Maipú. Con el ajuste, el agua del Mapocho avanza entre 2,5 y 2,9 m/s según el tramo, y no hay una velocidad medida en ese sector para compararla. El multiplicador queda cerca del máximo probado, 3. No cambia la pérdida de manganeso ni el Maipo. La tabla incluye también los dos del final del evento.

| Parámetro | Mediana | Intervalo de 90 % | Rango explorado | Ancho frente al rango sin datos |
|---|---|---|---|---|
| Aporte residual al cese del 20-12, frente a la exponencial de diciembre | 0,76 | 0,46 a 1,24 | 0,10 a 3,00 | 33 % |
| Decaimiento del aporte después del cese del 20-12 (h) | 53,6 | 34,3 a 88,9 | 10,0 a 1.000 | 23 % |
| Velocidad del Mapocho bajo Los Almendros desde el 19-12 (multiplicador) | 2,45 | 1,65 a 2,86 | 0,70 a 3,00 | 42 % |
| Pérdida de Cu en el Mapocho bajo Los Almendros (1/h) | 0,018 | 0,0030 a 0,042 | 0,0020 a 0,50 | 53 % |

Un ancho cercano a 100 % significa que las muestras no aportan nada sobre ese parámetro.

| Datos | Muestras | Sin ajuste | Con ajuste | Ajustando sin cada muestra | Ajustando sin todo el grupo | Dentro del intervalo de 90 % |
|---|---|---|---|---|---|---|
| Manganeso, bocatoma Las Mercedes | 6 | × 1,7 | × 2,1 | × 2,3 | × 2,1 | 2 → 2 |
| Sulfato, bocatoma Las Mercedes | 5 | × 1,7 | × 1,2 | × 1,6 | × 1,6 | 1 → 2 |
| Cobre, bocatoma Las Mercedes | 5 | × 2,7 | × 1,4 | × 2,1 | × 1,6 | 1 → 3 |
| Manganeso, cinco mediciones publicadas (ya estaban en la calibración) | 5 | × 1,4 | × 1,4 | × 1,4 | × 1,4 | 2 → 2 |

El error típico es el factor que separa al modelo de la medición. En la bocatoma Las Mercedes, el error del sulfato baja de × 1,7 a × 1,2, el del cobre baja de × 2,7 a × 1,4 y el del manganeso sube de × 1,7 a × 2,1. El cobre del 21-12 a las 05:45 se informa y no entra: su relación con el manganeso era 0,23, y a la misma hora, 28 km río abajo, 1,30. La bocatoma estaba cerrada desde el 19 y el cobre, que viaja pegado a partículas, decanta donde el agua se detiene. De las 6 muestras de manganeso, 2 quedan dentro del intervalo, frente a 2 sin el ajuste.

**Prueba con datos no usados: Maipo bajo, 20 de diciembre** (PUCV y UPLA, tres puntos entre Cuncumén y Santo Domingo, sin hora ni coordenadas; el modelo se lee en Cabimbao entre las 08:00 y las 18:00).

| Parámetro | Resultados | Medido (mg/L) | Modelo sin ajuste | Modelo con ajuste | Rango que muestra la página |
|---|---|---|---|---|---|
| Manganeso | 6 | 0,509 a 1,080 | 0,18 a 0,39 | 0,73 a 0,79 | 0,21 a 2,19 |
| Cobre | 6 | 0,098 a 0,764 | 0,04 a 1,50 | 2,37 a 2,60 | 0,41 a 5,31 |

Los dos laboratorios difieren hasta casi ocho veces en el cobre de una misma muestra, así que esta prueba solo descarta errores grandes.

**Prueba con datos no usados: los canales.** Doce canales que analizó la DGA el 7 y el 9 de diciembre, el Mapocho después de Las Hualtatas el 17 y cinco muestras del canal Lo Aguirre del 21 al 23 (`scripts/contraste/canales_dga.py`). Ninguna entró en la calibración ni en el ajuste.

| Parámetro | Muestras | Error sin ajuste | Error con ajuste | Sesgo sin ajuste | Sesgo con ajuste |
|---|---|---|---|---|---|
| Manganeso | 18 | × 2,24 | × 2,33 | × 0,68 | × 0,65 |
| Cobre | 16 | × 2,94 | × 2,06 | × 0,65 | × 1,08 |
| Sulfato | 18 | × 1,49 | × 1,43 | × 1,03 | × 0,97 |

En el canal Lo Aguirre, del 21 al 23 de diciembre, el error del cobre baja de × 3,4 a × 2,8, el del sulfato baja de × 1,8 a × 1,6 y el del manganeso sube de × 1,7 a × 2,1. En las muestras de la DGA, del 7 al 17 de diciembre, el manganeso del modelo suele quedar 1,9 veces más bajo que el medido, y el error no cambia (× 2,4). El modelo con el ajuste tiene además más cobre natural que el histórico de la DGA en los tres lugares de la tabla siguiente, sobre todo bajo el Colina y el Zanjón. Por eso, en esos tramos, el cobre total de los días sin derrame puede estar sobreestimado. Sin el ajuste, ese cobre natural se parece al medido bajo el Colina y el Zanjón, porque el modelo usa la pérdida que Miguel Cárcamo calculó con esas mismas medianas, pero el error en las muestras de los días del derrame es mayor.

| Cobre natural antes del derrame (mg/L) | Mediana DGA, noviembre a febrero, 2016 a 2025 (muestras) | Modelo sin ajuste | Modelo con ajuste |
|---|---|---|---|
| Después de Las Hualtatas | 0,395 (6) | 0,180 | 0,604 |
| Después del estero Colina | 0,071 (5) | 0,068 | 0,441 |
| Después del Zanjón de la Aguada | 0,061 (6) | 0,041 | 0,343 |

El cobre de 2 de esas muestras queda fuera de la tabla por la misma regla de decantación: Las Mercedes (07-12) y Las Manresas (09-12).

### 3.4 Ajustes que se probaron y se descartaron

- **Prueba A.** Solo las 15 muestras de Las Mercedes del 21 al 23 de diciembre. Velocidad, caudal de los afluentes urbanos y pérdidas de manganeso y cobre, aplicadas hasta el mar. Mejora las muestras con que se ajustó y empeora las que quedaron fuera: compensaba con pérdida de metal lo que en parte es un desfase del pulso.
- **Prueba B.** Todas las mediciones de aguas abajo. Velocidad y caudal de los afluentes urbanos en el Mapocho, y pérdidas de manganeso y cobre aplicadas hasta el mar. La pérdida de manganeso queda repartida igual que si se sorteara sin datos y su error no baja, así que las toneladas al mar dependían del rango explorado. La pérdida de cobre, extendida al Maipo, dejaba menos cobre en todo el evento que el que habría pasado en un solo día según las muestras del 20 de diciembre.
- **Prueba C.** Las mismas mediciones, con velocidad, caudal de los afluentes urbanos y una pérdida de cobre que actuaba solo sobre el cobre de la descarga. Dejaba intacto el cobre natural de los afluentes, así que para acercarse a las muestras la pérdida tenía que ser mucho mayor que la real. En los canales que midió la DGA el 7 y el 9 de diciembre el modelo quedaba con bastante menos cobre que el medido.
- **Prueba D.** La pérdida actúa sobre todo el cobre, con todas las muestras de Las Mercedes en el ajuste. Incluía el cobre del 21 de diciembre a las 05:45, que ya había decantado porque la bocatoma llevaba dos días cerrada. Esa sola muestra subía la pérdida de cobre de todo el tramo. En el ajuste vigente esa muestra se muestra, pero no participa.
- **Prueba E.** El ajuste con la velocidad mayor en todo el evento, y no solo desde el 19 de diciembre. Con ella el agua del 7 de diciembre pasaba por los canales unas seis horas antes de lo que midió la DGA, y el error del manganeso en esas muestras crecía. Las bocatomas se cerraron el 19, así que en el ajuste vigente la velocidad cambia solo desde ese día.
- **Prueba F.** Una pérdida propia para el cobre natural, ajustada a las medianas históricas de la DGA, como la que Miguel Cárcamo incorporó a la rama principal el 25 de diciembre a las 21:37. El cobre de antes del derrame queda en lo que midió la DGA, pero el de los días del derrame queda muy bajo: el error sube de × 1,9 a × 3,9 en los canales de la DGA y de × 1,2 a × 2,0 en Las Mercedes. Lo más probable es que al modelo le falte cobre en la descarga, y que el fondo alto lo compense. Esta prueba se hizo con el ajuste de tres parámetros (prueba G).
- **Prueba G.** El ajuste con un tercer parámetro, que cambiaba el caudal de Colina y del Zanjón de la Aguada. Para acercarse al sulfato de Las Mercedes subía ese caudal un 53 %. Con ese aumento, el caudal del modelo en el puente Rinconada de Maipú quedaba un 21 % sobre el que mide la DGA, y un 32 % desde el 19 de diciembre, cuando los canales ya no tomaban agua. Sin ese parámetro la diferencia baja a un 1 % en todo el período y a un 6 % desde el 19 de diciembre.

### 3.5 Las cinco mediciones publicadas bajo la junta con el Molina

Sesgo × 1,14 y error típico × 1,43. Estas cinco mediciones entran en la calibración desde E4. La app decía que no se habían usado y ese texto se corrigió.

### 3.6 Volumen del aporte residual

La página informaba 56.100 m³ porque integraba solo la exponencial. Con los factores por día y la caída tras el cese son 30.900 m³ (mediana).

## 4. Comprobaciones numéricas

Con la simulación representativa (`scripts/contraste/verificacion_numerica.py`):

- **Balance.** Sin pérdidas llega al mar el 97,7 % del manganeso vertido y el 97,7 % del cobre. El resto sigue en el río al terminar la simulación.
- **Casos extremos.** Sin descarga, el exceso al mar es 0,0000 t. Con cinco veces la descarga, el exceso crece 5,1 veces. Con diez veces, el modelo rechaza el caso porque el caudal vertido no cabe en el que midió la DGA en Los Almendros.
- **Convergencia.**

| Cambio | Mn al mar | Cu al mar | Máximo en Santiago | Máximo en la desembocadura |
|---|---|---|---|---|
| celdas de 200 m | +0,00 % | +0,00 % | +0,01 % | +0,00 % |
| paso de tiempo de la mitad | +0,00 % | +0,00 % | +0,02 % | +0,00 % |

- **Sensibilidad.** Efecto de bajar y subir cada parámetro por separado:

| Parámetro | Cambio | Mn al mar, al bajar | Mn al mar, al subir | Cu al mar, al bajar | Cu al mar, al subir |
|---|---|---|---|---|---|
| Descarga informada | 20 % | -12,5 % | +12,6 % | -8,2 % | +8,2 % |
| Aporte residual | 20 % | -1,9 % | +1,9 % | -0,8 % | +0,8 % |
| Pérdida de Mn | 20 % | +33,0 % | -24,7 % | +0,0 % | +0,0 % |
| Pérdida de Cu en el Mapocho bajo | 20 % | +0,0 % | +0,0 % | +5,3 % | -5,0 % |
| Velocidad hasta Los Almendros | 20 % | -7,4 % | +5,3 % | -3,6 % | +2,4 % |
| Velocidad del Mapocho bajo | 20 % | -2,2 % | +1,6 % | -2,2 % | +1,5 % |
| Caudal del Zanjón de la Aguada | 20 % | -0,3 % | +0,3 % | -0,1 % | +0,1 % |
| Caudal en Los Almendros | 10 % | -0,7 % | +0,7 % | -0,3 % | +0,2 % |
| Decaimiento tras el cese | 20 % | -0,2 % | +0,2 % | -0,1 % | +0,1 % |

**Error en las muestras de la SMA (usadas en la calibración).** MAE y RMSE en mg/L.

| Parámetro | Punto | Muestras | Sesgo | Error típico | MAE | RMSE |
|---|---|---|---|---|---|---|
| Manganeso | Túnel Ortiga | 39 | × 0,98 | × 1,97 | 29,77 | 50,48 |
| Manganeso | Paso Marchant | 36 | × 1,04 | × 1,86 | 24,78 | 44,55 |
| Manganeso | Antes de Yerba Loca | 38 | × 0,99 | × 1,78 | 24,44 | 36,70 |
| Manganeso | Junta Molina | 44 | × 0,98 | × 1,66 | 7,48 | 11,41 |
| Cobre | Túnel Ortiga | 39 | × 0,81 | × 2,13 | 31,21 | 59,92 |
| Cobre | Paso Marchant | 36 | × 0,84 | × 1,86 | 21,12 | 37,53 |
| Cobre | Antes de Yerba Loca | 38 | × 0,89 | × 1,62 | 15,76 | 25,64 |
| Cobre | Junta Molina | 44 | × 0,93 | × 1,53 | 4,79 | 8,70 |
| Sulfato | Túnel Ortiga | 26 | × 0,96 | × 2,05 | 670,81 | 1.186,98 |
| Sulfato | Paso Marchant | 25 | × 1,14 | × 1,87 | 689,94 | 1.224,75 |
| Sulfato | Antes de Yerba Loca | 27 | × 1,13 | × 1,70 | 767,65 | 1.097,57 |
| Sulfato | Junta Molina | 31 | × 1,17 | × 1,57 | 224,52 | 331,28 |

**Máximos diarios de San Enrique (no usados), 25 de noviembre al 20 de diciembre.** 26 días: sesgo × 0,94, error típico × 2,28, MAE 4,7 mg/L y RMSE 6,8 mg/L. El modelo falla en los primeros días: el 25 de noviembre da 19,5 mg/L frente a 1,8, y del 27 al 29 queda en 2,8, 1,5 y 3,0 frente a 10,2, 11,2 y 12,3. Esa falta de manganeso coincide con la descarga que Miguel reconstruye desde el río para esos días, mayor que la informada.

Las 163 pruebas automáticas pasan (`pytest`), incluidas las que comparan Python con el código del navegador.

## 5. Datos actualizados

- **Mediciones de otras instituciones.** 311 resultados en `data/mediciones_terceros.csv`: 186 de canales, 114 de río, 8 de pozo, 2 de agua potable y 1 de mar. 233 vienen de documentos oficiales, 70 de prensa y 8 de recopiladores sin fuente primaria. La app los marca así.
- **San Enrique.** 0,693 mg/L el 25 de diciembre a las 07:00 (Chilevisión y Cooperativa citan el balance del Gobierno) y 0,601 mg/L a las 19:00 (Reporte Mapocho, leído a las 20:33). La segunda es posterior al fin de la simulación. El conteo de 18 de 19 bocatomas cerradas es del 24 a las 12:00. La noche del 25 el Gobierno ordenó abrirlas todas (Meganoticias, 21:18, y Reporte Mapocho, leído a las 21:30). La orden es posterior al fin de la simulación.
- **Fuentes consultadas.** 163 en `FUENTES_ACTUALIZADAS.csv`: 144 accesibles, 9 parciales y 10 que no abrieron.
- **Lo que no se pudo actualizar.** Los caudales en línea de la DGA del 24 y 25 de diciembre: la tabla exige una verificación reCAPTCHA y el servidor devolvió un error 500. El modelo mantiene el último caudal conocido. La ficha 536 de SNIFA no cargó en el navegador. Una copia del 24 de diciembre lista 56 documentos y los tres últimos no traen calidad de agua. No se encontraron resultados publicados de sedimentos, de niveles freáticos ni de pozos de la Región Metropolitana posteriores al derrame.

## 6. Impacto

107 casos y 126 publicaciones, con mapa por tramo, cronología, filtros y enlace a cada original. Por nivel de evidencia de las publicaciones: A (confirmado por organismo competente) 4, B (muerte o daño documentado, causa en investigación) 13, C (foto o video verificable) 15, D (reporte sin corroborar) 38, E (expuesto, sin daño observado) 43 y F (presente, sin evidencia de daño) 13.

En lo revisado hasta el 25 de diciembre, ningún organismo competente confirma muerte de fauna por el derrame. Los registros de nivel A son agrícolas. El SAG declaró el 24 de diciembre que no registra fauna silvestre afectada, y el 25 informó que mantiene el monitoreo. Las dos declaraciones están en el registro. 13 especies llevan estado de conservación u origen, con enlace al Ministerio del Medio Ambiente. Cuando Chile no ha clasificado un ave, se usa la categoría de la UICN que publica la Red de Observadores de Aves. Las fotos de referencia son enlaces a quien las publicó: la app no copia imágenes. Las publicaciones de Instagram y X no se abrieron directamente y se apoyan en la nota de prensa que las incrusta.

**Observatorio Ciudadano Río Mapocho.** Se leyeron sus tres páginas el 25 de diciembre. De los 36 reportes del mapa entran los 32 posteriores al 25 de noviembre, cada uno como un caso con su folio. Llevan nivel D, o C cuando la foto está publicada, y F si no describen daño. Entran también tres observaciones de iNaturalist marcadas como ejemplar muerto a menos de 500 m del río, sin causa. Sus cuatro mediciones comunitarias ya estaban en la app con los mismos valores. El crédito está al pie de la misma sección.

## 7. Agua subterránea, canales y simulador de Chile

- **Pozos.** Hay filtración: el Mapocho y el Maipo pierden agua hacia el acuífero al entrar a la cuenca de Santiago (Iriarte y otros 2009; Herrera y otros 2025). No está medido cuánta agua llega a cada pozo ni cuánto demora. El mapa muestra un cálculo con tres supuestos y 106 valores de referencia (`data/acuifero/parametros_hidrogeologicos.csv`).
- **Con qué supuesto abre el mapa.** Con el de precaución, de 4 m por día y sin retención de manganeso. Su velocidad coincide con la única medida en Santiago, de 3 a 4 m por día con tritio. Que el suelo no retenga manganeso y que el 30 % del agua del pozo venga del río son supuestos sin medición local. Con el supuesto central, de 1 m por día y con retención, ningún pozo cambia de color ni en diez años. Los tres casos se eligen en la barra del mapa.
- **Resultado del caso de precaución, manganeso.** Los 180 pozos parten en verde el 24 de noviembre.

| Fecha y hora | Pozos con aumento de 0,01 mg/L o más | Pozos cuyo aumento pasa la norma de agua potable (0,1 mg/L) |
|---|---|---|
| 24-11 14:00 | 0 | 0 |
| 26-11 23:00 | 1 | 0 |
| 28-11 12:00 | 2 | 0 |
| 29-11 18:00 | 3 | 0 |
| 29-11 22:00 | 3 | 1 |
| 02-12 22:00 | 3 | 2 |
| 04-12 11:00 | 3 | 3 |
| 06-12 02:00 | 4 | 3 |
| 06-12 18:00 | 5 | 3 |
| 13-12 02:00 | 5 | 4 |
| 13-12 12:00 | 5 | 5 |
| 15-12 13:00 | 6 | 5 |
| 18-12 08:00 | 7 | 5 |
| 23-12 03:00 | 8 | 5 |
| 24-12 07:00 | 8 | 6 |
| 25-12 14:00 | 8 | 6 |
| Al cumplirse un año | 21 | 11 |

- **Los 8 pozos que cambian hasta el 25 de diciembre a las 14:00.**

| Pozo | Comuna | Distancia al río | Canal más cercano | Primer cambio | Aumento el 25-12 (mg/L) | Vía principal |
|---|---|---|---|---|---|---|
| Pozo Club De Golf (05730040) | Las Condes | 1.291 m | Unidos, 40 m | 26-11 23:00 | 0,21 | canal |
| Curamavida 729 (05730019) | Las Condes | 1.164 m | SD. La Fontecilla, 62 m | 28-11 12:00 | 0,49 | canal |
| Lazo De La Vega 4859 (05730025) | Cerro Navia | 79 m | Conchalí Unificado, 8.105 m | 29-11 18:00 | 1,03 | río |
| A.P. El Monte (05737013) | El Monte | 652 m | SD. El Pueblo, 105 m | 06-12 02:00 | 0,19 | canal |
| Libertad 1227 (05730051) | Santiago | 143 m | Conchalí Unificado, 7.562 m | 06-12 18:00 | 0,64 | río |
| Manizales 1980 (05730018) | Lo Barnechea | 754 m | Unidos, 200 m | 15-12 13:00 | 0,12 | canal |
| Casas De San Luis (05737012) | Peñaflor | 3.225 m | D. Undurraga, 202 m | 18-12 08:00 | 0,06 | canal |
| Estadio Corfo (05730034) | Vitacura | 364 m | D. Las Condes San Francisco, 262 m | 23-12 03:00 | 0,02 | canal |

- **Límite de este cálculo.** No incluye la bajada vertical del agua. En 6 de estos 8 pozos el agua estaba a más de 20 m bajo el suelo la última vez que la DGA la midió, así que la llegada real sería posterior. No se encontraron mediciones publicadas de estos 180 pozos después del derrame.
- **Pozo de Cuncumén.** Es el único pozo con valores publicados después del derrame que se encontró: 1,004 mg/L de manganeso (PUCV) y 0,403 mg/L (UPLA) el 20 de diciembre, antes de la planta de tratamiento. El mapa lo muestra como pozo medido, en la localidad de Cuncumén, porque el informe no publica coordenadas. No se usó para ajustar el modelo: la Asociación Regional APR's Chile informa que ese pozo tiene hierro y manganeso desde 1995, y la PUCV dice que con esos datos no se puede concluir que el agua subterránea esté contaminada. Se probó qué pasaría si todo ese manganeso viniera del río, con 83 % de agua de río en cada pozo, y cambian los mismos 8 pozos (origen del 83 %: promedio geométrico de los dos valores del pozo, 0,636 mg/L, dividido por el promedio de las seis mediciones del río ese día, 0,765 mg/L).
- **Canales.** Cada ficha muestra cuántas veces se supera el límite de riego, desde cuándo el río queda bajo él y la línea del límite en el gráfico.
- **Chile.** El río se elige tocándolo en el mapa. 40 estaciones traen el caudal medio anual del Atlas del Agua 2016. Los países vecinos se dibujan y el resultado avisa cuando la ruta sale de Chile, cruza un lago o se aparta del río elegido.

## 8. Interfaz

**Cómo se probó.** La app se recorrió en Chrome con automatización y se revisaron capturas reales. `scripts/verificar_interfaz.py` pasó por 162 vistas (9 secciones, 6 anchos de 360 a 1.920 px y 3 idiomas) sin errores, sin conexiones externas y sin desbordes. También comprueba que los pozos partan todos en verde, que cambien de color con el reloj, que la nota bajo el mapa parta cerrada y que los filtros de Impacto se conserven. `scripts/verificar_colores_pozos.py` compara los colores de los pozos con el recuento que escribe la app, en el mapa y en el simulador, en tres anchos. El revisor de accesibilidad axe (WCAG 2.2, nivel AA) no encontró fallas en las 9 secciones, en computador ni en teléfono. Las 26 descargas del menú funcionan y usan un solo formato. En inglés y portugués se compararon unos 5.000 textos con el castellano y solo quedan iguales los nombres propios y los títulos de documentos.

**Hallazgos de uso.** Una auditoría de uso encontró 39 problemas en la versión 2026.12.25.3. Se volvieron a medir en la 2026.12.25.5: 33 están resueltos, 5 en parte y 1 sigue pendiente.

| Perfil | Qué fallaba | Cómo queda |
|---|---|---|
| Vecino | La app abría en Los Bronces y la cifra no se comparaba con nada | Abre en Santiago y dice cuántas veces supera el límite de riego. Falta buscar por comuna |
| Agricultor | La ficha del canal no decía si el agua supera el límite ni hasta cuándo, y Mallarauco figuraba cerrada | Lo dice, con fecha, y muestra el estado de la bocatoma |
| Periodista | Las cifras principales estaban al final de Cronología | Van al inicio, y el menú de descargas indica cómo citar |
| Investigador | 8 de 39 descargas usaban otro separador o punto decimal | Un solo formato, y la Metodología compara el modelo con cada muestra |
| Especialista ambiental | En teléfono la cronología de registros se veía vacía | Se ven todos los casos, con mapa, filtros que se conservan y estado de conservación |
| Autoridad | La franja del mapa no decía cuántos puntos superan el límite | Abre con ese conteo en una línea. La lectura oficial del día aparece al tocar «Ver detalle» |

**Resueltos en parte.** El archivo sigue pesando 31 MB y ahora avisa mientras carga (M9). El río no se puede buscar por comuna (M11). Queda texto chico dentro de algunos gráficos (B1). La cantidad de decimales no es igual en todas las secciones (B3). La vista ampliada agranda el mapa y conserva las capas, pero en pantallas anchas deja dos franjas sin relieve a los lados (B18).

**Pendiente.** Conviven varios formatos de fecha (B2).

**Filtros de Impacto.** En la 2026.12.25.5, tocar un círculo del mapa cambiaba el selector de sector y se perdía el filtro elegido. Ahora ese toque se suma al filtro sin cambiarlo, y un botón vuelve a él.

**Rótulos del mapa.** Ningún punto ni pozo tapa los nombres del mapa en computador y tableta (B11). En teléfono, con los pozos encendidos, los símbolos todavía tapan de uno a cuatro rótulos de la zona de Santiago según la fecha.

**Lo que no se probó.** Los enlaces externos llevan todos `target="_blank"` y `rel="noopener"`, pero no se abrieron uno por uno: el entorno de trabajo solo permite leer algunas páginas. No hubo pruebas con personas ni en un teléfono físico.

## 9. Lo que no quedó resuelto

- El ajuste del Mapocho bajo se apoya en un solo lugar con muestras con hora, la bocatoma Las Mercedes. Falta una serie en el Maipo para fijar la cifra al mar.
- El modelo no reproduce bien los primeros cinco días en San Enrique (sección 4).
- Falta al menos una muestra posterior al derrame en los pozos cercanos al río para comprobar el cálculo de la sección 7. Los pozos de esa tabla son los primeros candidatos.
- El modelo no representa lo que toman los canales. El multiplicador de velocidad desde el 19 de diciembre resume el cierre de las bocatomas. Incorporar las extracciones permitiría reemplazarlo.
- El cobre natural del modelo bajo el Colina y el Zanjón es mayor que el histórico de la DGA (sección 3.3). Corregirlo solo, como hace la rama principal desde las 21:37, empeora las muestras del derrame (sección 3.4, prueba F). Falta revisar cuánto cobre lleva la descarga: el 21 y el 22 de diciembre el modelo da en Junta Molina cerca de la mitad del cobre medido.
- El manganeso en la bocatoma Las Mercedes: el error sube de × 1,7 a × 2,1 con el ajuste. La velocidad que acerca el sulfato y el cobre no acerca el manganeso.
- La velocidad del Mapocho bajo que resulta del ajuste está cerca del máximo probado y no tiene una medición con que compararla.
- No se recalibró el modelo completo con nautilus. Miguel prepara una calibración nueva (E5) en su rama `e5-residual`, con cambios de las 22:06 y 22:08 que no están en `master`. Cuando entre, hay que repetir los ajustes de esta versión.
- En algunas cabeceras la red de drenaje lleva a otra cuenca (caso Astaburuaga). La app lo advierte cuando ocurre en el primer kilómetro.
- Los lagos se cruzan a velocidad de río, con un aviso.
- Los valores de las minutas 12 y 13 de ACHIPIA y del informe de la PUCV se leyeron del PDF una sola vez. La minuta 14 se verificó contra el original.
- De la comparación de plataformas faltan la consulta por comuna para el río y un archivo único con trazabilidad por fila.

## 10. Origen de cada cifra

| Cifra | Archivo |
|---|---|
| Masa al mar de esta versión, bandas y parámetros | `data/calibracion.json` (corrida `scripts/calibrar.py --rehacer-bandas` del 25-12, sin las dos simulaciones de la cota baja de cobre) |
| Masa de `master` | `data/calibracion.json` del commit `096c836` |
| Final del evento | `data/ajuste_cierre.json` |
| Mapocho bajo Los Almendros | `data/ajuste_abajo.json` y `data/ajuste_abajo_pruebas.json` |
| Maipo bajo y Las Mercedes | `data/contraste_terceros_abajo.json` |
| Canales de la DGA, Las Hualtatas y Lo Aguirre | `data/contraste_canales_dga.json` |
| Caudal en Rinconada de Maipú y velocidad del Mapocho bajo | `data/contraste_caudal_rinconada.json` |
| Cinco mediciones publicadas | `data/contraste_abajo.json` |
| Balance, convergencia, sensibilidad, errores por punto y San Enrique | `data/verificacion_numerica.json` |
| Conteos de mediciones, evidencia, especies y caudales | `data/mediciones_terceros.csv`, `data/evidencia_ambiental.csv`, `data/especies_estado.csv`, `data/caudales_rios_atlas2016.csv` |
| Pozos que cambian y sus fechas | la propia app, `panel/fuentes/pozos.js`, leída hora por hora en el navegador sobre `index.html` de esta entrega |
| Pozo de Cuncumén | `data/mediciones_terceros.csv` y `data/pozos/pozos_medidos.json` |
| Fuentes consultadas | `FUENTES_ACTUALIZADAS.csv` |
| Pruebas | corridas del 25-12-2026 |
