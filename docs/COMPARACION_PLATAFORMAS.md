# Comparación de plataformas de seguimiento del derrame de Los Bronces en el río Mapocho

Fecha de la revisión: 25 de diciembre de 2026. La revisión se hizo solo con lectura de páginas públicas. Los números entre corchetes remiten a la lista de fuentes del final. Cuando un dato no se pudo comprobar, la celda dice "no informado".

## Nota sobre la versión comparada

La comparación describe la versión publicada el 24 de diciembre (v2026.12.24.2). La versión local 2026.12.25.4, que acompaña este documento, ya incorpora varias de las mejoras recomendadas en la sección 6:

- Mejora 1 (estado del día), en parte: la nota del mapa y la sección Mediciones muestran el estado oficial del 25 de diciembre, con fecha, hora y fuente. Falta una franja inicial con varios indicadores.
- Mejora 2 (consulta por bocatoma), en parte: la ficha de cada canal dice desde cuándo el río queda bajo el límite de riego en la simulación y si la bocatoma está abierta o cerrada. No hay búsqueda por comuna.
- Mejora 3 (mediciones con trazabilidad por fila), en parte: los resultados de otras instituciones se descargan con enlace, laboratorio, fracción medida, límite de detección y respaldo de cada valor. No incluyen huella del archivo de origen.
- Mejora 5 (marcadores sin rellenar): se comprobó en un navegador que ninguna cifra queda como marcador.
- Mejora 6 (fuentes públicas que faltaban): se agregaron 310 resultados de ACHIPIA, PUCV y UPLA, SISS, DGA y la Municipalidad de Lo Barnechea, con enlace a cada fuente y descarga.
- Mejora 7 (firmeza de cada cifra), en parte: los registros de Impacto llevan una letra de nivel de evidencia y las mediciones de terceros indican si vienen de un documento oficial, de la prensa o de un recopilador.
- Mejora 8 (validación a la vista): la Metodología compara el modelo con cada muestra, incluidos los casos en que falla, y separa los datos usados en el ajuste de los que sirven de prueba.
- Mejora 10 (biodiversidad observada): la pestaña "Registros documentados" de Impacto reúne 56 casos publicados sobre animales, plantas, cultivos y sectores, con nivel de evidencia, mapa, cronología y enlace a la publicación original. No incluye registros de GBIF ni de iNaturalist.
- Mejora 11 (a quién avisar): la pestaña enlaza al Observatorio Ciudadano Río Mapocho para reportes de vecinos.

Quedan pendientes las mejoras 4, 9 y 12 a 18, además de las partes que se indican arriba.

## 1. Resumen

Se revisaron 9 plataformas chilenas sobre este evento (contando la nuestra), 2 sistemas oficiales de datos (SNIFA y DGA en línea) y 8 referentes internacionales. Nuestra app es la más completa en modelación: es la única que une transporte en el río, canales de riego, deriva en el mar, ecotoxicología y un simulador de descargas hipotéticas, y la única en tres idiomas [1][2]. Las demás nos superan en otra cosa: dicen con claridad de dónde sale cada número y qué significa hoy para una persona. Alerta Sanitaria publica cada determinación con su expediente, anexo, hoja, fila, laboratorio, método y huella sha256 del archivo de origen [19]. Mapocho Verde y el informe de Guillermo Olivares clasifican cada cifra según cuán firme es [14][21]. Rescata el Mapocho y el Observatorio Ciudadano muestran registros reales de flora y fauna y reciben reportes de vecinos [29][8]. Basanos y el Reporte Mapocho del Gobierno responden la pregunta práctica del día: qué bocatomas están cerradas y qué puntos superan la norma [31][5]. Nuestra página publicada, leída sin ejecutar JavaScript, deja a la vista marcadores sin rellenar en vez de los conteos de muestras [1]. La mejora de mayor utilidad pública es mostrar el estado del día por uso y por comuna, con trazabilidad medición por medición.

## 2. Tabla comparativa

La tabla va en dos partes porque las columnas no caben en una sola. Las filas son las mismas en ambas.

### Parte A. Datos

| Plataforma | Quién la hace | Puntos de medición únicos | Muestras y determinaciones | Cobertura territorial y temporal | Contaminantes | Frecuencia y última actualización vista |
|---|---|---|---|---|---|---|
| Nuestra app (mapocho_sim) | Miguel Cárcamo y Manuel Villalobos, DIINF USACH; mar de Jorge Álvarez Ossandón [1] | 4 estaciones con laboratorio (SMA) más el control Yerba Loca, 1 estación DGA y 13 puntos de modelo [1] | Total no visible en la página leída: aparecen marcadores sin rellenar [1]. La prensa cita 74 muestras previas y 41 del evento en Junta Molina, y 145 mediciones en la validación [4] | 216,72 km, de Los Bronces a la desembocadura del Maipo; cronología del 25-11 al 22-12-2026 [1][3] | Mn total y disuelto, Cu total, sulfato, pH, Fe, Zn, Cd, Ni, Al, As, Pb, Mo, conductividad [1] | Versión v2026.12.24.2 del 24-12-2026, 09:52. Frecuencia no informada [1] |
| Reporte Mapocho (gob.cl) | Gobierno de Chile, con DGA, SMA y Sernageomin [5] | No informado | No informado. Un medio cita 14 campañas de muestreo DGA con resultados públicos al 24-12 [7] | Mapocho, afluentes y canales de riego [5]. Fechas no informadas | Manganeso en la captación; otros no informados [5] | Tablero diario [5]. Reporte actualizado el 24-12 según un medio [7] |
| Observatorio Ciudadano Río Mapocho | Centro de Estudios Ecológicos, Verde Nativo y Frente de Río [8][12][13] | No informado (el mapa carga los datos después) [11] | No informado [9][11] | Cuenca del Mapocho; especies a menos de 500 m del Mapocho y del San Francisco [8][10]. Términos fechados el 24-12-2026 [12] | Mediciones de agua y suelo aportadas por vecinos, comparadas con NCh 1333; lista de parámetros no informada [9] | No informado |
| Mapocho Verde | Un autor particular, informático, con ayuda de IA [14] | No informado como total. Cita Los Almendros, 12 mediciones en canales, 3 puntos del Maipo y un pozo [14] | SISS: 570 muestras y 2.487 mediciones de agua potable. ACHIPIA: 1.739 registros de 22 campañas. 12 muestras de verduras [14] | Mina, Mapocho, agua potable de 3 comunas, canales y Maipo; línea de tiempo desde 2002 [14][15] | Mn, Cu y As en agua potable; pH; litros vertidos [14] | Sensor DGA revisado cada 30 minutos y laboratorio DGA cada hora, con carga manual. Última actualización: 24-12-2026 [14] |
| Alerta Sanitaria | Proyecto ciudadano de @elrulodev [16][20] | 5 estaciones en la serie de la empresa y 11 puntos en la serie DGA; 8 estudios en total [17][19] | CSV de la serie de ríos: unas 524 determinaciones contadas en dos lecturas parciales, 7 parámetros [19]. DGA: 25 muestras [17][20] | San Francisco, Yerba Loca, Mapocho, captación San Enrique, canales y Maipo; del 14-10 al 23-12-2026, más un archivo histórico de la SMA [17][18] | Mn total y disuelto, Cu, Cd, As, Fe, Mo; la DGA agrega Cu disuelto y pH [17] | Sin frecuencia fija. Última consulta al SNIFA: 25-12-2026, 03:17 [18] |
| Informe de G. Olivares (mapocho-2026) | Guillermo A. Olivares, PUCV [21][22] | No informado como total. Estación DGA Los Almendros y 20 puntos de salida del modelo [21] | 4 muestras de Mn para calibrar y 1 muestra de efluente; serie DGA cada 30 minutos [21][22] | 181 km de cauce; datos al 24-12-2026 y pronóstico hasta enero de 2027 [21] | Mn, pH, conductividad, turbiedad [21] | Versión 1 con datos al 24-12-2026. Sin calendario [21][22] |
| Minería Transparente | Una persona, con apoyo de IA; contacto estepalabs [23][24] | No informado como total. Estación DGA Los Almendros y 12 canales [23] | 2.163 resultados de laboratorio del monitoreo de la SMA; lecturas DGA cada 30 minutos, total no informado [23] | San Francisco y Mapocho; hechos desde el 25-11-2026; satélite de 2020 a 2026 [23] | Conductividad, pH, turbiedad, caudal, lluvia, Mn total y disuelto [23] | DGA cada 30 minutos; noticias tres veces al día. Datos DGA hasta el 25-12-2026, 09:44 [23][25] |
| Rescata el Mapocho | Iniciativa ciudadana independiente [29][30] | 9 puntos en la lista principal y 5 tramos más con flora y fauna [29] | Muestras de agua: no informado. Biodiversidad: 11.444 registros de 26 especies [29] | Mapocho de Los Almendros a El Monte; cronología del 25-11 al 23-12-2026; biodiversidad desde 2015 [29] | Cu, Mn, Al, Co, Fe, Cd, Zn, As, Pb y pH; caudal, conductividad y turbiedad en vivo [29] | La serie DGA se actualiza sola; el resto a mano. Información oficial del 23 y 24-12-2026 [29] |
| Basanos, "De la mina al mar" | Trabajo voluntario, sin autores nombrados [31] | 31 bocatomas de canales, más puntos del río y de la mina sin total [31] | Cerca de 400 muestras: 356 de Anglo American, 36 de DGA y Seremi de Agricultura, 8 de gobiernos regional y municipal [31] | Canales y red fluvial del Mapocho y del Maipo; del 25-11 al 24-12-2026 [31] | 20 metales con límite de riego [31] | Revisión dos veces al día (8:30 y 18:30). Última: 24-12-2026, 16:15 [31] |
| SNIFA, ficha 536 (MP-016-2026) | Superintendencia del Medio Ambiente [26] | No informado en la ficha | 56 documentos descargables; sin datos tabulares en la página [26] | Unidad fiscalizable Los Bronces; del 02-12 al 24-12-2026 [26] | No informado en la ficha | Último documento: 24-12-2026 [26] |
| DGA, sistema hidrométrico en línea | Dirección General de Aguas, MOP [27] | Del orden de 500 estaciones en el país [27] | No informado | Nacional; tiempo real [27] | pH, oxígeno disuelto y turbiedad, entre otros [27] | La mayoría transmite cada hora; datos provisorios [27] |
| USGS National Water Dashboard y Water Quality Portal | USGS; el portal es conjunto con EPA [33][35] | Más de 13.500 estaciones en el tablero; más de 1,5 millones de sitios en NWIS [33][35] | No informado | Estados Unidos; tiempo real e histórico [33][34] | Caudal, niveles, lluvia, calidad de agua [33] | Tiempo real o casi real [34] |
| EPA How's My Waterway | EPA, Office of Water [36] | No informado | No informado | Estados Unidos, en tres escalas: comunidad, estado y país; serie desde fines del siglo XIX [36][37] | Grupos de características del Water Quality Portal [37] | Registro público de cambios; el último es del 26-10-2026 [37] |
| EA Water Quality Explorer (Inglaterra) | Environment Agency [38] | 58 mil puntos de muestreo según el catálogo de API [39] | Más de 72 millones de observaciones de más de 5 millones de muestras [38] | Inglaterra; desde el año 2000 [38] | Físicos, nutrientes, metales, orgánicos y emergentes, sedimentos [38] | Dato nuevo en dos días hábiles; refresco mensual [38] |
| EEA WISE Freshwater | No informado en la página leída [40] | No informado | No informado | Estados miembros de la UE [40] | No informado | No informado |
| Swim Guide | Swim Drink Fish [41] | Más de 10.000 playas, lagos y ríos [41] | No informado | 11 países [41] | Bacterias [41] | Revisión diaria de cientos de fuentes [41] |
| EPA, Gold King Mine | EPA [42] | No informado como total; gráficos de 4 lugares [42] | No informado; 24 metales por muestra [42] | Río Animas; muestras desde el 05-08-2015 [42] | 24 metales, entre ellos As, Cd, Pb y Hg [42] | Sin calendario fijo [42] |
| Portal de Monitoramento do rio Doce | Fundação Renova (programa PMQQS), con organismos públicos [43][44] | 82 puntos, 22 de ellos automáticos [43] | Más de 1,5 millones de datos por año [43] | 690 km de ríos y lagos y 244 km de costa; programa desde el 31-07-2017 [43] | Físicos, químicos y biológicos en agua y sedimento [43][44] | Tiempo real en las 22 estaciones automáticas [43] |
| Mount Polley (gobierno de Columbia Británica) | Gobierno de Columbia Británica [45] | No informado | No informado | Cuenca del lago Quesnel; desde 2014 [45] | No informado | Informes trimestrales tras la rotura; plan de monitoreo que se renueva cada 3 años [45] |

### Parte B. Funciones y apertura

| Plataforma | Trazabilidad y descarga | Modelo predictivo | Visualización geográfica | Biodiversidad o seres vivos | Transparencia metodológica | Experiencia de uso | Licencia y código |
|---|---|---|---|---|---|---|---|
| Nuestra app | Tabla de fuentes; no toda cifra tiene enlace propio. 26 CSV y 1 JSON [1] | Sí: advección y dispersión 1D con 100 simulaciones, canales, mar, recuperación [1] | Mapa con cartografía abierta y simulador animado [1] | Ensayos de laboratorio de 31 especies y curva de sensibilidad; sin registros de terreno [1] | Sección de metodología, historial de versiones y límites declarados en el README [1][3] | Español, inglés y portugués. Sin versión de solo texto. Móvil no comprobado [1] | GPL-3.0; 154 commits; 49 pruebas automáticas [2] |
| Reporte Mapocho | Informes de laboratorio DGA; descargas no informadas [5] | No informado | No informado | No informado | No informado | Recomendaciones separadas para vecinos y agricultores, preguntas frecuentes y canales de contacto [5] | No informado |
| Observatorio Ciudadano | Cada medición dice quién la hizo y con qué método; descargas no informadas [9] | No | Mapa de reportes con ubicación aproximada y filtros por tema y comuna [11] | Sí: especies desde iNaturalist y reportes de fauna enferma o muerta [10][13] | Aclara que un reporte no prueba la causa y que no reemplaza una denuncia [8][11] | Reporte en unos 3 minutos, con folio. Solo español. Móvil no comprobado [13][8] | Sin licencia general; código no informado [12] |
| Mapocho Verde | Cada dato lleva su fuente y una marca de firmeza; PDF descargable [14][15] | No. Calcula un volumen propio con rango [14] | Maqueta 3D con relieve e imagen satelital [14] | No informado | Pestaña de verificación y registro de cambios [15] | Versión de solo texto apta para lectores de pantalla; sin cookies; hoja de stickers con QR. Solo español [14] | CC0 en lo propio; código público [14][15] |
| Alerta Sanitaria | La mejor de las revisadas: expediente, anexo, hoja, fila, laboratorio, método, límites de detección y sha256 por determinación; CSV y JSON [19][17] | No | Sin mapa [16][17] | Pestaña de alimentos, sin datos visibles en la lectura [17] | Página de fuentes; declara que la serie viene de la empresa y documenta discrepancias [18] | Vistas de gráfico, comparación y tabla; sección "Mi comuna". Solo español [17][16] | Código MIT; 30 commits [20] |
| Informe de G. Olivares | Repositorio con datos, scripts y memoria de cálculo; entorno reproducible [21][22] | Sí: advección y dispersión 1D con intercambio con el lecho; 567 de 800 simulaciones aceptadas [21][22] | Imágenes Sentinel-2 y comparadores antes y después [21] | No | Método completo, sección de incertidumbres y clasificación de cifras en firmes, estimadas, no confirmadas y no públicas [21] | Informe de una página. Español, con resumen en inglés en el README [21][22] | Código MIT; textos y datos derivados CC BY 4.0 [22] |
| Minería Transparente | Enlaces a fuentes; CSV y Excel; scripts públicos [23] | No. Usa índices satelitales y una fórmula de volumen [23] | Mapas de la faena y de la ruta del agua [23] | No | Sección de metodología, sección "Datos que faltan" e índice de transparencia experimental [23] | Sección "Qué es normal en este río". Solo español [23] | Licencia no indicada en la página; nuestro README la cita como CC BY 4.0 [23][24][3] |
| Rescata el Mapocho | API en vivo de la DGA, agua.csv y fauna.csv; copia de respaldo con fecha si la fuente falla [29][30] | No | Mapa con puntos, zonas de riego, canales y cuenca [29] | Sí: registros de GBIF, 6 fichas de especies y sección de mortalidad [29] | Sección "De dónde salen los datos"; pide fuente primaria para cada dato [29][30] | Niveles en 4 tramos respecto de la norma de riego; "a quién avisar"; mural de ideas. Solo español [29] | Código MIT; licencia de datos no indicada [29][30] |
| Basanos | Enlaces a fuentes; sin descargas [31] | No. Proyecta fechas de próximos resultados [31] | Mapa esquemático y mapa geográfico con bocatomas numeradas [31] | No | Sección de metodología [31] | Semáforo por punto y tabla de "quién ha medido". Solo español [31] | No informado [31] |
| SNIFA, ficha 536 | Cada documento se descarga; es la fuente primaria [26] | No | No | No | Expediente administrativo completo [26] | Listado de documentos, sin datos procesados [26] | No informado |
| DGA en línea | Descarga con captcha según un usuario [22] | No | No informado [27] | No | Advierte que los datos son provisorios [27] | No informado | No informado |
| USGS | API pública; el tablero no descarga [33] | Capas de pronóstico meteorológico de NOAA [33] | Mapa nacional con color según el promedio histórico [34] | No | No informado | Inglés y español; alertas por correo o texto [34] | No informado |
| EPA How's My Waterway | Descargas CSV y XLSX; mapa exportable a PDF [37] | No | Mapa por cuenca [37] | No informado | Registro de cambios público [37] | Pensada para el público general; sección para educadores [36][37] | No informado |
| EA Water Quality Explorer | API y descargas en CSV, JSON y RDF [39] | No | No informado | No | Advierte vacíos y que no valida ni interpreta los datos [38] | No informado | Open Government Licence [38][39] |
| EEA WISE Freshwater | Descarga masiva de los datos de la Directiva Marco del Agua [40] | No | Visores de mapas [40] | No informado | No informado | Fichas por país [40] | No informado |
| Swim Guide | No menciona datos abiertos [41] | No | Mapa de playas [41] | No | Explica el significado de cada color [41] | Inglés, francés y español; apps iOS y Android; botón para reportar contaminación [41] | No informado |
| EPA, Gold King Mine | Planilla XLSX con datos validados [42] | No | Mapa estático de puntos de muestreo [42] | No | Distingue datos validados y muestras de línea base previas a la pluma [42] | Página de texto con gráficos por lugar [42] | No informado |
| Portal del rio Doce | Descarga de la base completa del programa [44] | No | Mapas, gráficos y tablas en ArcGIS [43] | Parámetros biológicos [43] | Supervisión de un grupo técnico de 6 integrantes [43] | No informado | No informado |
| Mount Polley | Informes en PDF [45] | No | Mapa interactivo de sitios de muestreo [45] | Compila datos de biota [45] | Plan de monitoreo aprobado y público [45] | No informado | No informado |

## 3. Fichas por plataforma

### Nuestra app: Derrame de Los Bronces en el río Mapocho
URL: https://miguelcarcamov.github.io/mapocho_sim/ y https://github.com/miguelcarcamov/mapocho_sim. La dirección https://mvillalobosc.diinf.usach.cl/LosBronces/ solo redirige a la primera.

La versión publicada es la v2026.12.24.2 [1]. La página describe un modelo de advección y dispersión con pérdida de primer orden, una calibración con 100 simulaciones aceptadas, canales con la fórmula de Manning, deriva en el mar con OpenDrift y distribuciones de sensibilidad de especies [1]. El repositorio corre 49 pruebas automáticas en cada cambio y publica solo [2]. El README declara los límites del modelo: aguas abajo de Junta Molina no hay mediciones de laboratorio y el modelo extrapola hasta el mar [3]. Un medio informó que 87 de 145 mediciones (60 %) caen dentro del intervalo central de 90 % del modelo [4].

### Reporte Mapocho (Gobierno de Chile)
URL: https://www.gob.cl/reportemapocho [6]. El sitio no abrió en tres intentos, así que esta ficha se basa en prensa.

Reporte Minero informó el 23-12-2026 que el Gobierno habilitó la plataforma [5]. Según esa nota, la plataforma tiene un tablero diario con cinco indicadores: estado del suministro de agua potable, nivel de descargas al estero San Francisco, concentración de manganeso en la captación, estado de las bocatomas de riego y paralización de la faena [5]. También publica informes de laboratorio de la DGA, fiscalizaciones de la SMA, sumarios sanitarios, medidas de Sernageomin, recomendaciones separadas para vecinos y agricultores, preguntas frecuentes y canales de contacto [5]. Su fortaleza es la autoridad de la fuente y el resumen en cinco indicadores. Otras plataformas la usan como fuente [16][29][31].

### Observatorio Ciudadano Río Mapocho
URL: https://ocdmapocho.cl/

El sitio recibe reportes de vecinos en siete categorías: agua, animales domésticos y ganado, fauna silvestre, cultivos y suelos, salud de las personas, trabajo y vida diaria, y vegetación y riberas [8][13]. Cada reporte recibe un folio y una persona del equipo lo revisa antes de publicarlo [13]. El mapa muestra el lugar aproximado y nunca el nombre [8]. Los reportes de salud solo aparecen como totales por comuna y cuando hay tres o más [11][12]. La sección de mediciones recibe resultados de agua y suelo de la comunidad, indica con qué se midió y advierte que un kit casero es menos preciso que un laboratorio [9]. Un interruptor suma los datos oficiales y de la empresa [9]. La sección de especies toma de iNaturalist las observaciones hechas a menos de 500 metros del Mapocho y del San Francisco [10]. Sus fortalezas son la participación con moderación, el cuidado de la privacidad y el registro de efectos en seres vivos. Los conteos de reportes y mediciones no se pudieron leer.

### Mapocho Verde
URL: https://mapochoverde.cl/ y https://github.com/vaiciant/mapochoverde-web

La página cuenta el caso hecho por hecho, con una maqueta 3D y una línea de tiempo desde 2002 [14][15]. Cada dato lleva una marca: verificado, solo lo dice la empresa, una sola fuente, cálculo propio o en disputa [15]. El autor calcula por su cuenta el volumen vertido (unos 447 millones de litros, con rango de 378 a 552) y lo compara con la suma de la empresa (unos 344 millones) [14]. Incorpora datos que nosotros no tenemos: agua potable de la SISS, la minuta de ACHIPIA, muestras de verduras y un pozo en Cuncumén [14]. Tiene una versión de solo texto para lectores de pantalla, no usa cookies y ofrece una hoja de stickers con código QR para difundir [14]. Lo propio está bajo CC0 [14]. Sus fortalezas son la claridad narrativa, la marca de firmeza por dato y la accesibilidad.

### Alerta Sanitaria
URL: https://alertasanitaria.cl/ y https://github.com/Ruglehjs/alerta-sanitaria

El sitio reúne 8 estudios de mediciones de ríos y ordena los datos en pestañas de ríos, captación, riego, agua potable y alimentos [17]. Su archivo de mediciones tiene 22 columnas, entre ellas estación, muestra, parámetro, operador (igual o menor que), límites de detección y cuantificación, método, laboratorio, expediente, anexo, hoja, fila, archivo zip de origen y sha256 [19]. La página de fuentes declara que la serie principal no es un muestreo independiente del Estado, porque la empresa entregó los resultados a la SMA [18]. También documenta discrepancias entre fuentes sin esconderlas [18]. Tiene una cronología de 19 hitos entre 2000 y 2026, una sección por comuna y una guía para proponer correcciones [20][16]. No tiene mapa [16]. Su fortaleza es la trazabilidad, que es la más completa de todas las revisadas.

### Informe de Guillermo Olivares (mapocho-2026)
URL: https://gaolivaresm.github.io/mapocho-2026/ y https://github.com/gaolivaresm/mapocho-2026

Es un informe técnico independiente con balance de masa y pronóstico [21]. Estima entre 240 y 420 toneladas de manganeso y un volumen de 0,30 a 0,45 millones de m³ [22]. Usa la conductividad horaria de la DGA como trazador, calibrada con 4 muestras de manganeso [22]. Su modelo 1D incluye intercambio con el lecho y acepta 567 de 800 simulaciones [21][22]. Pronostica que el Mapocho bajará de 0,2 mg/L de manganeso a mediados de enero de 2027 [22]. Identifica tres pulsos sin descarga declarada [22]. Tiene una sección que clasifica las cifras en firmes, estimadas, no confirmadas y no públicas [21]. El autor entregó el informe a la SMA y a la DGA el 24-12-2026 [21]. Sus fortalezas son el balance de masa en toneladas, la clasificación de la firmeza de cada cifra, el uso de satélite y la entrega formal a la autoridad.

### Minería Transparente
URL: https://mineriatransparente.cl/casopiloto1mapocho.html

El sitio recopila la serie de la estación DGA Los Almendros (pH, conductividad, turbiedad, caudal) y 2.163 resultados de laboratorio del monitoreo de la SMA, con descarga en CSV y Excel [23]. Otras plataformas, incluida la nuestra, toman de aquí las lecturas de la DGA [3][14][30]. Tiene secciones que las demás no tienen: "Qué es normal en este río", "Datos que faltan", "Lo que ha dicho la empresa" y un índice de transparencia experimental de 0 a 100 [23]. Recolecta noticias tres veces al día [25]. Sus fortalezas son la recopilación continua de la serie DGA y la lista explícita de lo que falta por publicar.

### Rescata el Mapocho
URL: https://rescataelmapocho.cl/ y https://github.com/ignatrick00/rescataelmapocho

El sitio muestra el estado del río en 9 puntos, con niveles clasificados en cuatro tramos respecto de la norma de riego (bajo, 1 a 5 veces, 5 a 20 veces y más de 20 veces) [29]. La serie de la DGA se actualiza sola y, si una fuente no responde, el sitio muestra una copia de respaldo con su fecha [29][30]. Su sección de flora y fauna reúne 11.444 registros de 26 especies a menos de 1 km del río, tomados de GBIF, con el detalle por fuente y por sector [29]. Tiene fichas de 6 especies y una sección de mortalidad que distingue lo confirmado de lo no confirmado [29]. Ofrece un mural de ideas, formularios para aportar datos y una guía de a quién avisar [29]. Sus fortalezas son la biodiversidad con registros reales, la actualización automática con respaldo y la orientación práctica.

### Basanos, "De la mina al mar"
URL: https://basanos.info/mapocho

La página sigue los metales en los canales de riego [31]. Muestra 31 bocatomas numeradas, 19 de ellas cerradas [31]. Tiene una tabla de "quién ha medido" que separa las muestras de la empresa, de la DGA y de los gobiernos regional y municipal [31]. Usa un semáforo por punto: 21 sobre el límite, 4 en espera de publicación, 3 bajo el límite y 18 sin análisis público [31]. Compara 20 metales con su límite de riego y estima las hectáreas regadas por tipo de cultivo [31]. Anuncia cuándo se esperan los próximos resultados [31]. Los conteos de la página no cuadran del todo entre sí, así que se deben tomar como aproximados [31]. Sus fortalezas son el foco en el regante, el semáforo y la visibilidad de los puntos sin datos.

### SNIFA, ficha 536 de la SMA
URL: https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536

La ficha corresponde al expediente MP-016-2026 contra Anglo American Sur S.A. [26]. Tiene 56 documentos descargables, del 02-12 al 24-12-2026, y 18 de ellos son reportes del titular [26]. El procedimiento sancionatorio asociado es el D-310-2026, iniciado el 17-12-2026 [26]. La ficha es la fuente primaria de la serie de laboratorio, pero no muestra ningún dato procesado [26].

### DGA, sistema hidrométrico en línea
URL: https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm

El sistema entrega datos en tiempo real de unas 500 estaciones del país, con la advertencia de que son provisorios [27]. Un usuario informa que la descarga exige resolver un captcha [22]. La página de informes del Laboratorio Ambiental de la DGA no entregó su listado en la lectura [28].

### Otros materiales sobre el evento
Paralelo Sur publicó mapas estáticos del recorrido del agua para Instagram, con código MIT y mapas CC BY 4.0 [32]. No es una plataforma de seguimiento. El sitio https://desechosvisuales.cl/ no permitió la lectura automática [47]. El Ministerio del Medio Ambiente anunció monitoreos de ecosistemas acuáticos a cargo del SBAP y de la Seremi, sin indicar dónde se publicarán los resultados [46].

### Referentes internacionales

USGS National Water Dashboard y Water Quality Portal. URL: https://dashboard.waterdata.usgs.gov/app/nwd/ y https://waterqualitydata.us/. El tablero muestra más de 13.500 estaciones en tiempo real y pinta cada una según su relación con el promedio histórico [33][34]. Está en inglés y español y ofrece alertas por correo o mensaje cuando un valor cruza un umbral que define el usuario [34].

EPA How's My Waterway. URL: https://mywaterway.epa.gov/. La herramienta está pensada para el público general y muestra el estado del agua en tres escalas [36]. Permite graficar hasta 4 características a la vez, descargar en CSV y XLSX y exportar el mapa a PDF [37]. Publica un registro de cambios con fecha [37].

EA Water Quality Explorer. URL: https://environment.data.gov.uk/water-quality. El explorador reúne más de 72 millones de observaciones de más de 5 millones de muestras desde el año 2000 [38]. Un dato nuevo aparece dentro de dos días hábiles [38]. Tiene API con salida en CSV, JSON y RDF y licencia abierta de gobierno [39]. Separa con claridad punto de muestreo, muestra y medición, que es justo la distinción que nos falta mostrar [39].

EEA WISE Freshwater. URL: https://water.europa.eu/freshwater/. El sitio ofrece los datos de la Directiva Marco del Agua, fichas por país y descarga masiva [40].

Swim Guide. URL: https://www.theswimguide.org/. La guía cubre más de 10.000 playas, lagos y ríos en 11 países, con 100 organizaciones afiliadas [41]. Usa un color por sitio y pone gris cuando el dato tiene más de un año o no es confiable [41]. Tiene un botón para reportar contaminación [41].

EPA, Gold King Mine. URL: https://www.epa.gov/goldkingmine/gold-king-mine-data-august-12-2015. La EPA publicó una planilla con datos validados, con 24 metales por muestra, y tomó muestras de línea base antes de que llegara la pluma [42]. Mostró la tendencia de cada metal en 4 lugares [42].

Portal de Monitoramento do rio Doce. URL: https://portal-de-monitoramento-rio-doce-fundacaorenova.hub.arcgis.com/ [44]. El portal publica 82 puntos, 22 de ellos automáticos, sobre 690 km de ríos y lagos y 244 km de costa [43]. Incluye sedimentos y permite descargar la base completa [43][44]. El programa sigue activo desde 2017, es decir, el seguimiento de un derrame minero dura años [43].

Mount Polley. URL: https://www2.gov.bc.ca/gov/content/environment/air-land-water/spills-environmental-emergencies/spill-incidents/past-spill-incidents/mt-polley/mount-polley-key-information. El gobierno provincial publica informes trimestrales, una evaluación de impacto, una evaluación de riesgo ecológico y un plan de monitoreo que se renueva cada 3 años [45].

## 4. Qué hace mejor cada una que nosotros

1. Alerta Sanitaria nos supera en trazabilidad. Cada determinación lleva su expediente, anexo, hoja, fila, laboratorio, método, límites de detección y sha256 [19]. Nuestra tabla de fuentes no enlaza cada cifra con su documento [1].
2. Alerta Sanitaria, Mapocho Verde, Rescata el Mapocho y Basanos usan más fuentes que nosotros. Incluyen agua potable de la SISS, la captación San Enrique, canales medidos por la DGA, ACHIPIA, alimentos, el Gobierno de Santiago y Lo Barnechea [14][17][29][31]. Nuestra página muestra sobre todo las estaciones de la SMA y la estación de la DGA, y cita además a Lo Barnechea [1]. El repositorio ya guarda informes del Laboratorio Ambiental de la DGA [3]. En la página leída no aparecen la SISS, ACHIPIA ni los alimentos [1].
3. Mapocho Verde y el informe de Olivares dicen cuán firme es cada cifra [15][21]. Nosotros presentamos mediciones de la empresa, datos oficiales y resultados del modelo sin una marca que los distinga a simple vista.
4. Alerta Sanitaria declara de frente que la serie principal viene de la empresa y no de un muestreo independiente del Estado [18]. Basanos muestra cuántas muestras tomó cada actor [31]. Nosotros no lo destacamos.
5. Rescata el Mapocho y el Observatorio Ciudadano tienen biodiversidad observada en terreno [29][10]. Nuestra sección de impacto ecológico se apoya en ensayos de laboratorio de 31 especies y no muestra qué especies viven en el río ni qué se ha reportado [1].
6. El Observatorio Ciudadano recibe reportes de vecinos con folio, moderación y reglas de privacidad [13][12]. Nosotros no tenemos ningún canal de entrada.
7. El Reporte Mapocho, Basanos y Rescata el Mapocho responden la pregunta del día con un vistazo: cinco indicadores, un semáforo por bocatoma o un nivel por punto [5][31][29]. Nuestra página exige leer gráficos y secciones largas para llegar a lo mismo.
8. Mapocho Verde tiene versión de solo texto para lectores de pantalla y material para imprimir [14]. Nosotros no.
9. Rescata el Mapocho y Minería Transparente se actualizan solos varias veces al día [29][25]. Basanos revisa dos veces al día y lo dice [31]. Nuestra página indica la versión, pero no una frecuencia [1].
10. Minería Transparente y Basanos muestran lo que falta: datos no publicados y puntos sin análisis [23][31]. Nosotros declaramos los límites en el README, que el público no lee [3].
11. El informe de Olivares entrega un balance de masa en toneladas, valida con caudales aguas abajo y usa imágenes de satélite [22][21]. Además lo ingresó formalmente a la SMA y a la DGA [21].
12. La lectura automática de nuestra página deja a la vista marcadores sin rellenar, como el número de mediciones y el porcentaje dentro del intervalo [1]. Ninguna otra plataforma chilena mostró ese problema en sus cifras principales, aunque varias cargan sus listados después [9][11].
13. El Water Quality Explorer inglés separa puntos, muestras y mediciones y publica los tres conteos [39]. Nosotros no publicamos esos conteos de forma legible [1].

## 5. Qué aporta nuestra app que las otras no tienen

1. Es la única que simula el transporte hacia los canales de riego. Usa 904 trazados de la CNR y 107 destinos simulados [1]. Basanos informa el estado de los canales, pero no los modela [31].
2. Es la única que incluye la deriva en el mar, con OpenDrift, a cargo de Jorge Álvarez Ossandón [1].
3. Es la única con ecotoxicología cuantitativa: distribuciones de sensibilidad de especies y concentración HC5 [1].
4. Es la única con escenarios de recuperación a años, con semividas de 0,5, 4 y 8 años [1].
5. Es la única con un simulador de descargas hipotéticas y animación exportable a video [1].
6. Es la única en tres idiomas. Todas las demás plataformas chilenas que se pudieron leer están solo en español [8][14][16][23][29][31].
7. Tiene el desarrollo más verificable: 154 commits, 49 pruebas automáticas e integración continua [2]. Los otros repositorios revisados tienen 9 y 30 commits [22][20].
8. Ofrece la mayor cantidad de descargas: 26 CSV y un JSON [1].
9. Comparte con el informe de Olivares el modelo de río con incertidumbre [21]. No es exclusivo nuestro. La diferencia a nuestro favor es el alcance (canales, mar, impacto) y la interactividad.
10. Tiene línea base histórica: la comparación en Junta Molina usa 74 muestras previas al derrame [4].

## 6. Mejoras recomendadas, ordenadas por utilidad pública

1. Abrir con el estado del día en lenguaje simple. Conviene una franja inicial con pocos indicadores (agua potable, riego, contacto con el río, descarga activa o no), cada uno con su fecha, su fuente y un color. Los modelos a seguir son los cinco indicadores del Reporte Mapocho, el semáforo de Basanos y los cuatro niveles de Rescata el Mapocho [5][31][29].
2. Agregar una consulta por comuna y por bocatoma. La persona elige su comuna o su canal y ve el último dato cercano, quién lo midió y cuándo. Alerta Sanitaria tiene "Mi comuna" y Basanos tiene el estado por bocatoma [16][31].
3. Publicar un archivo único de mediciones con trazabilidad por fila. Cada determinación debe llevar documento de origen con enlace, expediente, anexo, laboratorio, método, límite de detección, operador y huella del archivo. El formato de Alerta Sanitaria sirve de pauta [19].
4. Mostrar los conteos reales y separados: puntos de medición, muestras y determinaciones, por fuente y por fecha. Hoy esos conteos no se leen en la página [1]. La separación de la agencia inglesa es la referencia [39].
5. Corregir los marcadores sin rellenar. Hay que comprobar en un navegador si se ven y, en cualquier caso, dejar las cifras escritas en el HTML para lectores de pantalla, buscadores y vistas previas [1].
6. Incorporar a la página las fuentes públicas que no aparecen en ella: agua potable de la SISS, captación San Enrique, canales medidos por la DGA, ACHIPIA, Gobierno de Santiago y el archivo histórico de la SMA [14][17][18]. Antes conviene revisar cuáles ya están en el repositorio y solo falta mostrarlas [3]. Con eso se cumple el pedido de usar todos los datos públicos disponibles.
7. Marcar cada cifra según su firmeza y su origen: medida por la empresa, medida por el Estado, medida por terceros, calculada por nosotros o resultado del modelo. Mapocho Verde y el informe de Olivares muestran cómo hacerlo [15][21].
8. Mostrar la validación del modelo a la vista y sin suavizar. Conviene un gráfico de observado contra simulado y la frase directa de cuántas mediciones caen dentro de la banda. La prensa ya publicó que son 87 de 145 [4]. También conviene comparar nuestro pronóstico con el de Olivares, que es independiente [22].
9. Agregar una sección "Datos que faltan" visible para el público, con lo que el README ya declara: no hay laboratorio aguas abajo de Junta Molina, caudales supuestos y tramos extrapolados [3]. Minería Transparente y Basanos lo hacen [23][31].
10. Sumar biodiversidad observada. Se pueden mostrar los registros de GBIF e iNaturalist cerca del río, como Rescata el Mapocho y el Observatorio Ciudadano, junto a nuestras curvas de sensibilidad [29][10]. Así la sección une lo que vive en el río con lo que el modelo predice para esas especies.
11. Enlazar los canales de reporte en vez de construir uno propio. Basta un bloque "a quién avisar" con el Observatorio Ciudadano y el portal de denuncias de la SMA [8][29].
12. Declarar la frecuencia de actualización y poner la fecha del último dato en cada serie. Si la serie de la DGA se automatiza, conviene guardar una copia de respaldo con fecha, como Rescata el Mapocho [29][30].
13. Dibujar el rango normal del río en cada gráfico, a partir de las muestras previas al derrame. Minería Transparente, el USGS y la EPA en Gold King usan la línea base de esa forma [23][34][42].
14. Ofrecer una versión de solo texto y una hoja imprimible, como Mapocho Verde [14].
15. Declarar una licencia para los textos, figuras y datos derivados, además de la GPL del código. Olivares usa CC BY 4.0 y Mapocho Verde usa CC0 [22][14].
16. Publicar un calendario de próximos resultados esperados, como Basanos [31].
17. Planificar el seguimiento a años, con sedimentos. El portal del rio Doce y Mount Polley muestran que un derrame minero se sigue durante mucho tiempo y que el sedimento es parte del monitoreo [43][45].
18. Evaluar alertas por correo cuando un punto cruce un umbral, como WaterAlert del USGS [34]. Es la mejora de menor urgencia.

## 7. Limitaciones de esta comparación

1. El Reporte Mapocho (https://www.gob.cl/reportemapocho) no abrió en tres intentos [6]. Su ficha se basa en una nota de Reporte Minero y en menciones de otros sitios [5][7]. No se pudo comprobar su número de puntos, sus mapas ni sus descargas.
2. El Observatorio Ciudadano carga sus reportes, mediciones y especies con JavaScript. La lectura solo mostró "Cargando", así que no se conocen sus conteos [9][10][11].
3. No abrieron estas páginas: la pestaña de verificación de Mapocho Verde, las secciones de aportes y "Mi comuna" de Alerta Sanitaria, https://desechosvisuales.cl/ (bloquea la lectura automática) y https://environment.data.gov.uk/water-quality (bloquea la lectura automática) [47]. El listado de informes del Laboratorio Ambiental de la DGA tampoco se pudo leer [28].
4. GitHub limitó las lecturas. Los repositorios de Mapocho Verde, Rescata el Mapocho, Paralelo Sur y Minería Transparente se revisaron solo por su README. El README de Minería Transparente vino vacío.
5. El archivo de mediciones de Alerta Sanitaria se leyó en dos tramos. El conteo de unas 524 filas es aproximado y puede haber una fila partida entre ambos tramos [19].
6. La experiencia en teléfono no se pudo probar en ninguna plataforma, porque la revisión se hizo sin navegador.
7. Nuestra propia página se leyó sin ejecutar JavaScript, en una copia del 24-12-2026. Los marcadores sin rellenar pueden verse bien en un navegador. Hay que comprobarlo.
8. La página publicada describe la calibración como GLUE/ABC con 100 simulaciones aceptadas [1]. El encargo de esta comparación la describe como inferencia bayesiana con nautilus. La página leída tampoco contiene texto sobre pozos ni aguas subterráneas [1]. Si la versión local ya cambió, la comparación de la sección 5 vale para la versión publicada y no para la local. Conviene revisar que el texto de metodología coincida con el código vigente antes de publicar.
9. Las cifras de terceros se copiaron como aparecen. Basanos advierte con sus propios números que sus conteos no cuadran del todo [31]. La agencia inglesa tiene dos cifras distintas en dos catálogos (72 millones de observaciones en uno y 58 millones de mediciones en otro), probablemente por fecha [38][39].
10. Los sitios cambian a diario. Todo lo anterior corresponde a lecturas hechas entre el 24 y el 25 de diciembre de 2026.

## Fuentes

[1] https://miguelcarcamov.github.io/mapocho_sim/
[2] https://github.com/miguelcarcamov/mapocho_sim
[3] https://raw.githubusercontent.com/miguelcarcamov/mapocho_sim/master/README.md
[4] https://www.elciudadano.com/chile/mapa-interactivo-muestra-como-se-dispersa-el-manganeso-en-el-rio-mapocho-por-derrame-de-los-bronces/12/24/
[5] https://www.reporteminero.cl/noticia/noticias/2026/12/gobierno-plataforma-reporte-mapocho-emergencia-los-bronces
[6] https://www.gob.cl/reportemapocho (no abrió)
[7] https://www.portalagrochile.cl/2026/12/24/cronologia-emergencia-agricola-mapocho/
[8] https://ocdmapocho.cl/
[9] https://ocdmapocho.cl/mediciones.php
[10] https://ocdmapocho.cl/especies.php
[11] https://ocdmapocho.cl/mapa.php
[12] https://ocdmapocho.cl/terminos.php
[13] https://www.13.cl/c/programas/espacio-13c/viste-cambios-en-el-rio-mapocho-registralos-en-tres-minutos-en-el
[14] https://mapochoverde.cl/
[15] https://github.com/vaiciant/mapochoverde-web (leído por https://raw.githubusercontent.com/vaiciant/mapochoverde-web/main/README.md)
[16] https://alertasanitaria.cl/
[17] https://alertasanitaria.cl/mediciones
[18] https://alertasanitaria.cl/fuentes
[19] https://alertasanitaria.cl/data/mediciones.csv
[20] https://github.com/Ruglehjs/alerta-sanitaria
[21] https://gaolivaresm.github.io/mapocho-2026/
[22] https://github.com/gaolivaresm/mapocho-2026
[23] https://mineriatransparente.cl/casopiloto1mapocho.html
[24] https://mineriatransparente.cl/
[25] https://mineriatransparente.cl/noticias.html
[26] https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536
[27] https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm
[28] https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental (listado no leído)
[29] https://rescataelmapocho.cl/
[30] https://github.com/ignatrick00/rescataelmapocho (leído por https://raw.githubusercontent.com/ignatrick00/rescataelmapocho/main/README.md)
[31] https://basanos.info/mapocho
[32] https://github.com/fabricioeze66/mapocho-los-bronces (leído por https://raw.githubusercontent.com/fabricioeze66/mapocho-los-bronces/main/README.md)
[33] https://drought.gov/data-maps-tools/national-water-dashboard
[34] https://www.usgs.gov/tools/waterqualitywatch
[35] https://waterqualitydata.us/beta/wqp_description
[36] https://epa.gov/waterdata/hows-my-waterway-fact-sheet
[37] https://epa.gov/waterdata/hows-my-waterway-updates
[38] https://www.data.gov.uk/dataset/water-quality-explorer
[39] https://api.gov.uk/ea/water-quality/
[40] https://water.europa.eu/freshwater/
[41] https://www.theswimguide.org/about
[42] https://www.epa.gov/goldkingmine/gold-king-mine-data-august-12-2015
[43] https://fundacaorenova.org/en/news/new-monitoring-portal-expands-access-to-information-on-water-quality-in-the-doce-river-basin
[44] https://www.es.gov.br/Noticia/dados-sobre-qualidade-da-agua-do-rio-doce-estao-disponiveis-na-internet
[45] https://www2.gov.bc.ca/gov/content/environment/air-land-water/spills-environmental-emergencies/spill-incidents/past-spill-incidents/mt-polley/mount-polley-key-information
[46] https://www.emol.com/noticias/Nacional/2026/12/22/1220753/inicia-monitoreo-mapocho-los-bronces.html
[47] https://desechosvisuales.cl/ (no abrió)
