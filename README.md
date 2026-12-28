**Versión 2026.12.28.2 · 28 de diciembre de 2026 a las 13:35 de Chile.**

Muestras del río hasta el 24-12 a las 12:00, caudales de la DGA hasta el 26-12 a las 10:44 y simulación hasta el 26-12 a las 23:00. Ver [los cambios](CHANGELOG.md) y [la validación](INFORME_VALIDACION.md), que indica de qué archivo sale cada cifra. Las notas de las versiones anteriores están en `docs/versiones/`.

---

# riosim — derrame de Los Bronces en el estero San Francisco y el río Mapocho

**Página:** https://miguelcarcamov.github.io/mapocho_sim/

Autores: **Miguel Cárcamo Vásquez** y **Manuel Villalobos Cid**, Departamento de Ingeniería
Informática (DIINF), Universidad de Santiago de Chile.

El sitio es una sola página estática: el panel que escribió **Manuel Villalobos**, con el mapa de la
cuenca, los 905 trazados de riego de la CNR, la cronología, las mediciones, el alcance al canal y al
mar, el impacto y la recuperación, en español, inglés y portugués. Sus tablas se recalculan desde el
`web/datos.json` que produce este repositorio, así que muestra siempre la calibración vigente, y
lleva además:

1. **El simulador**, en su propia pestaña: el modelo de transporte corriendo en el navegador
   (`web/riosim.js`, 0,7 s para el evento completo). «Evento real» reproduce el derrame con la
   descarga informada a la SMA más la estimada y los parámetros calibrados, desde la descarga hasta
   la desembocadura del Maipo (≈217 km, trazado de OpenStreetMap); los episodios hipotéticos dejan
   ajustar una descarga constante. Dibuja sobre el mismo relieve y con la misma paleta que el resto
   del panel, y permite descargar un video de la vista.
2. **La comparación bajo la junta con el Molina** (pestaña Mediciones): el modelo frente a las cinco
   mediciones publicadas aguas abajo, que entran en la calibración desde E4. Las pruebas con datos que no
   se usaron (canales que midió la DGA, canal Lo Aguirre y Maipo bajo) están en Metodología.
3. **La línea base del río** (pestaña Fuentes): lo que traía cada afluente antes del derrame, según
   la mediana histórica de la DGA, y los caudales medidos.

**El evento según los datos entregados a la SMA** (ficha MP-016-2026 del SNIFA, 56 documentos) es la
base de todo: caudal descargado según el titular con sus revisiones y el no informado estimado; Mn,
Cu, SO₄ y pH medidos por laboratorio ETFA en cinco puntos, comparados con el modelo calibrado; Mn
estimado desde la conductividad de terreno; cuánto Mn llega al mar.

**Límites importantes:** aguas abajo de Junta Molina (RM-LA, km 29) no hay mediciones de laboratorio entregadas a la SMA. Hay cinco mediciones publicadas de manganeso en ese tramo, que entran en la calibración desde E4: el sesgo y el error típico del modelo en ellas se calculan con `scripts/contraste/aguas_abajo.py` y quedan en `data/contraste_abajo.json`. Bajo Los Almendros, la velocidad desde el 19 de diciembre y la pérdida de cobre se ajustan además con las muestras del canal Las Mercedes (`scripts/ajuste_abajo.py`), y el aporte que sigue después del cese del 20 de diciembre, con las muestras del 21 al 24 (`scripts/ajuste_cierre.py`). Las muestras del Maipo bajo (`scripts/contraste/terceros_abajo.py`) y las de los canales que midieron la DGA y ACHIPIA (`scripts/contraste/canales_dga.py`) no se usan y sirven de prueba. El caudal del Mapocho en el puente Rinconada de Maipú, que mide la DGA, tampoco se usa para los caudales del Mapocho y comprueba los que se suponen para los afluentes urbanos (sí entra en el del Maipo, que se calcula por diferencia) (`scripts/contraste/caudal_rinconada.py`). Entre el canal Las Mercedes y el mar el modelo extrapola: no hay mediciones que permitan ajustar ese tramo ni comprobar la masa que llega al mar. El caudal del Mapocho en Los Almendros está medido (DGA en línea); los caudales del San Francisco y el Yerba Loca no, así que el factor sobre el caudal informado sigue poco determinado.

## Instalación

Dos caminos con las mismas versiones (`pyproject.toml` + `uv.lock`, y `environment.yml`). Python 3.12; los tests de
`web/riosim.js` necesitan Node.js (el entorno conda lo trae).

```bash
uv sync --group dev --group panel --group calibracion --group graficos --group mapa   # con uv: entorno fijado en uv.lock (.python-version)
# o con conda / micromamba:
micromamba create -f environment.yml && micromamba activate mapocho_sim   # (conda env create -f environment.yml)
```

Grupos de `pyproject.toml`: `dev` (pytest), `panel` (análisis del panel: pandas, scipy, shapely), `calibracion`
(nautilus), `graficos` (matplotlib, corner, cmcrameri) y `mapa` (teselas). Con uv basta `uv sync` para el modelo y
`uv sync --group <grupo>` para lo demás; `environment.yml` instala todo eso. Al cambiar una versión, cambiarla en los
dos archivos y regenerar el lock con `uv lock`. El grupo opcional `descarga` (playwright) solo sirve para bajar
documentos del SNIFA de nuevo y no va en `environment.yml`.

## Versiones

Una sola versión, CalVer `AAAA.M.D.N`, para el paquete, la página y cada [release](https://github.com/miguelcarcamov/mapocho_sim/releases). Cada release trae la página, los datos y la calibración, y Zenodo le da un DOI. El modelo se instala con `pip install riosim`; los datos del evento se bajan aparte, como `datos-<versión>.zip` del release. Cómo se publica: [docs/publicar.md](docs/publicar.md).

## Uso

Con conda, los mismos comandos sin `uv run`.

```bash
uv run python scripts/extraer_dga.py ~/Downloads/calidad_agua_historico.zip   # solo si cambia la base DGA
uv run python scripts/bajar_sma.py && uv run python scripts/extraer_sma.py   # documentos SNIFA -> data/sma/
uv run python scripts/geometria_osm.py                        # trazado OSM -> data/osm/ (--local: no baja)
uv run python scripts/importar_dga_linea.py datos_dga_mapocho.xlsx   # DGA en línea, Los Almendros -> data/dga_linea/
uv run python scripts/importar_dga_linea.py --san-francisco <descarga DGA>.xls   # DGA en línea, San Francisco
uv run python scripts/importar_dga_linea.py --agregar <descarga DGASAT>.csv [datos_dga_mapocho.xlsx]   # alarga Los Almendros sin tocar lo anterior
uv run python scripts/calibrar.py                             # Montecarlo, ~7 min, semilla fija -> data/calibracion.json
uv run python scripts/build.py                                # -> web/datos.json
uv run --group dev pytest                                     # tests
```

`build.py` es determinista: con las mismas entradas produce los mismos bytes. La página muestra el commit, las versiones de las librerías y el hash de cada entrada.

## Actualización con datos nuevos

Las muestras se publican cada mañana. La meta es ponerlas en la página el mismo día. La cadena completa (P1 a P8,
`docs/agents/calibration-pipeline.md`) incluye la calibración con nautilus, que tarda cerca de 30 horas, así que
solo se corre cuando los datos lo piden:

1. **Si no cambian las series que entran a la calibración**, no se recalibra. Es el caso de una ventana más larga,
   caudales nuevos, lecturas de la SISS que solo sirven de prueba o datos que van solo a contrastes o al panel. Se
   rehacen las bandas (`calibrar.py --rehacer-bandas`, ~17 min), el mar y la página. Un modelo causal no cambia lo
   que calculó antes de su última observación: el 28-12 se comprobó que 64 miembros de E6 dan exactamente la misma
   verosimilitud con la ventana al 26 y al 28 de diciembre.
2. **Si llegan muestras que entran a la calibración**, se comparan con el modelo vigente, punto por punto.
   - Si no hay un desajuste sistemático, la forma de la descarga sigue valiendo y basta la actualización incremental
     (paso 3).
   - Si lo hay, por ejemplo un pulso que la exponencial del residual no sigue, se propone extender los factores
     diarios del residual a esos días (hoy existen del 5 al 17-12). Quien mantiene el modelo decide, porque cambia el
     modelo, y después se corre nautilus completo.
3. **Actualización incremental (planeada, #110).** Las muestras de la calibración anterior se repesan con la
   verosimilitud nueva. Si el tamaño efectivo cae demasiado, se remuestrean y se mueven con Monte Carlo secuencial
   (SMC). Mientras no exista, el paso 2 sin desajuste también termina en nautilus completo.
4. **El mar siempre llega al último día de muestras**: se vuelve a correr cada vez que cambian la calibración o las
   bandas.

También están planeados:
- puntos de control de nautilus y simular solo hasta la última observación (#100);
- un simulador vectorizado en GPU, que es el mismo trabajo que necesita el modelo diferenciable para estimar juntas
  la hidráulica y la descarga (#110).

## Datos

| Archivo | Qué es |
|---|---|
| `data/dga_mapocho_alto.csv` | Filas originales (sin cambios) de la base nacional de calidad de aguas de la DGA, descargada de https://mapas2.mop.gob.cl/, para las estaciones del Mapocho alto (05720*, 05721*, 05722*, 05730060) y del trayecto al mar (05730058, 05737020, 05717005, 05740010, 05746001, 05748001) |
| `data/dga_mapocho_alto.meta.json` | SHA-256 del archivo descargado y del extracto, fecha de extracción, conteos |
| `data/dga_linea/` | Estaciones DGA Río San Francisco antes junta Yerba Loca (caudal, 1–19 dic) y Río Mapocho en Los Almendros (05722002-3), en línea cada 30 min: caudal, conductividad, pH, turbiedad, temperatura. Datos preliminares de la DGA ([Sistema Hidrométrico en Línea](https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm)), recopilados por Minería Transparente; la conductividad tiene r = 0,99 (log) con la medida en terreno para la SMA en Junta Molina. La DGA revisa estas series después de publicarlas: el caudal de Los Almendros se tomó de la consulta directa del 24-12-2026 (ver su `.meta.json`) |
| `data/dga_laboratorio/` | Informes de ensayo del Laboratorio Ambiental de la DGA ([sniaqa.mop.gob.cl/informes-laboratorio-ambiental](https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental)): los PDF con su SHA-256 y los valores extraídos (`muestras.csv`, `parametros.csv`), verificados con `scripts/verificar_dga_laboratorio.py`. El botón «Descargar todos los resultados (CSV)» de ese sitio arma el archivo en el navegador desde el catálogo [`api/datos/informes.json`](https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/api/datos/informes.json); `scripts/importar_dga_laboratorio.py` lo guarda como `catalogo.json` y arma las tablas con sus 29 informes (al 23-12-2026). Las muestras de ámbito «base» son del monitoreo de rutina anterior al evento. El 412/26 repite las muestras del 10-12 del 412-A/26: de él se toma solo la muestra del estero Manzanito y los parámetros nuevos; sus columnas «Ni» se omiten porque repiten el Mn del 412-A |
| `panel/analisis/data/observaciones24.json` | Capa de observaciones del panel: muestreos de laboratorio (SMA, DGA, municipios), mediciones y reportes ciudadanos, con fuente y enlace por registro. No entra en la calibración; `scripts/ajuste_cierre.py` toma de aquí la lectura de la SISS en San Enrique del 24-12 a las 12:00 |
| `data/sma/` | Documentos SNIFA (`documentos.json` con URL y SHA-256; los archivos van en `descargas/`, fuera de git), mediciones consolidadas (`mediciones.csv`), caudales de cada reporte (`descargas.csv`) y coordenadas de los puntos |
| `data/evento.json` | Red del evento, aportes, fuentes, ventana no informada, fuente residual, rangos de calibración, control de calidad, extensión al mar |
| `data/calibracion.json` | Resultado de `calibrar.py`: parámetros aceptados, bandas por punto, masa al mar |
| `data/ajuste_cierre.json`, `data/ajuste_abajo.json` | Ajustes sobre el conjunto calibrado: aporte después del cese del 20-12 y Mapocho bajo Los Almendros, con cada muestra, su valor antes y después, y las pruebas que dejan muestras fuera. `data/ajuste_abajo_pruebas.json` guarda los intentos descartados y el motivo |
| `data/contraste_terceros_abajo.json`, `data/contraste_canales_dga.json`, `data/contraste_caudal_rinconada.json`, `data/verificacion_numerica.json` | Contraste con el Maipo bajo, con los canales de riego, que no se usaron, y con el caudal medido en Rinconada de Maipú, y pruebas numéricas del transporte: balance de masa, convergencia, casos extremos, sensibilidad y error por punto |
| `data/mediciones_terceros.csv`, `data/achipia/` | Resultados de otras instituciones (ACHIPIA, SISS, PUCV y UPLA, municipios, DGA en línea), con enlace, fracción medida y respaldo de cada valor |
| `data/evidencia_ambiental.csv`, `data/especies_estado.csv` | Registros publicados de animales, plantas y sectores, con fecha, lugar, enlace y nivel de evidencia, y estado de conservación de cada especie nombrada |
| `data/estado_oficial.json`, `data/bocatomas_estado.csv` | Lecturas oficiales del 25 y el 26-12, que solo se muestran como prueba, y estado publicado de las bocatomas |
| `data/acuifero/`, `data/caudales_rios_atlas2016.csv` | Parámetros hidrogeológicos de los escenarios de pozos y caudales medios del simulador nacional, con su referencia |
| `data/otros_2026/` | Otros doce derrames mineros de 2026 en Chile: `casos.json` (fecha, lugar, volumen y fuente, con los supuestos marcados), química de los relaves (SERNAGEOMIN), caudales mensuales de la DGA (CR2), recorridos (HydroRIVERS y OpenStreetMap), canales de la CNR, pozos de la DGA y agua potable rural de la DOH, y el derrame de Andina de 2019 que se usa como prueba. `fuentes.json` dice de dónde salió cada archivo |
| `data/pozos/pozos_medidos.json` | Pozo de Cuncumén, medido el 20-12, con sus valores, la norma y sus antecedentes. No entra al modelo |
| `data/mar/` | Deriva en el mar con OpenDrift y masa horaria que entrega el río (`scripts/mar/`) |
| `data/osm/` | Relaciones OSM del Mapocho y el Maipo (© colaboradores de OpenStreetMap, ODbL) y el trazado unido con su distancia |
| `data/vida_acuatica.json` | Ensayos de toxicidad del Mn por especie (CCME 2019, tablas 3 y 4), presencia de cada especie en Chile y en el río con su fuente, y contexto de la fauna del Mapocho, el Maipo y el San Francisco |
| `data/los_bronces.json` | Red (nodos = estaciones DGA), aportes, puntos de control, presets de la descarga con su fuente (`pub` publicado / `sup` supuesto / `sin` sin dato), cronología y referencias |

Para traer mediciones nuevas desde el BNA (`snia.mop.gob.cl`) hay un descargador semiautomático: el usuario marca el reCAPTCHA y el script hace el resto, en lotes de ≤10 estaciones y ventanas de <10 años.

```bash
uv run --group descarga python scripts/bajar_bna.py --prueba   # una ventana, para probar
uv run --group descarga python scripts/bajar_bna.py            # todo
uv run python -m riosim.bna data/bna/*.xls > data/calidad_bna.csv
```

## Código

| Archivo | Qué hace |
|---|---|
| `riosim/red.py` | Transporte 1D en una red de tramos, con el bucle de tiempo compilado con numba (para leerlo o depurarlo, el mismo código corre sin compilar con `NUMBA_DISABLE_JIT=1`). El caudal de cada tramo es la suma de los aportes aguas arriba (continuidad por construcción) y el flujo de masa en las uniones es exacto (conservación verificada por test) |
| `web/riosim.js` | El mismo algoritmo para el navegador; `tests/test_js.py` verifica que dé lo mismo que Python |
| `riosim/quimica.py` | Carbonatos: (alcalinidad, DIC) → pH; fondo desde pH y pCO2 |
| `riosim/dga.py`, `riosim/calidad.py` | Lectura de la base DGA, control de calidad (marca sin borrar), datos censurados (`<`), resúmenes |
| `riosim/normas.py` | Umbrales de pH, Mn, Cu y SO4 con su fuente y estado de verificación |
| `riosim/sma.py`, `riosim/evento.py` | Lectura de planillas SMA y balances; armado del evento (descarga por hora, fondos, red, observaciones) y Mn desde conductividad |
| `scripts/calibrar.py` | Calibración GLUE/ABC en dos rondas contra Mn y Cu, conjunto aceptado y masa al mar |
| `scripts/ajuste_cierre.py`, `scripts/ajuste_abajo.py` | Ajustes posteriores a la calibración, por rechazo en dos rondas. Se corren en ese orden y después `scripts/calibrar.py --rehacer-bandas` |
| `scripts/verificar_interfaz.py` | Abre la página en un navegador y prueba la navegación, los controles y las descargas |
| `riosim/bna.py` | Importador de los XLS del BNA |
| `panel/` | Panel de Manuel Villalobos Cid, incorporado con su acuerdo: `panel/fuentes/` (plantilla, estilos y JavaScript), `panel/analisis/` (los cálculos que preparan sus tablas) y `panel/generar.py`, que incrusta todo en un solo `index.html`. Lee nuestro `web/datos.json` y nuestro `data/` a través de enlaces simbólicos, de modo que sus insumos y los nuestros son los mismos archivos |
| `panel/fuentes/simulador.js` | La pestaña «Simulador»: corre `web/riosim.js` en el navegador y dibuja sobre el relieve del panel. `scripts/panel_datos.py` le prepara la red y los episodios (277 KB de los 1.567 de `datos.json`) |
| `scripts/contraste/` | Verificaciones del modelo contra datos que no entraron en la calibración: `terceros_abajo.py` (canal Las Mercedes, que ajusta el Mapocho bajo, y Maipo bajo, que no se usó), `canales_dga.py` (doce canales y el Mapocho después de Las Hualtatas que midió la DGA, y canal Lo Aguirre), `verificacion_numerica.py` (balance, convergencia, extremos y sensibilidad), `aguas_abajo.py` (las cinco mediciones bajo la junta con el Molina, que entran en la calibración desde E4), `duelo.py` (las 138 de geociencias-sig), el trazador de sulfato y el resto |
| `panel/analisis/otros_derrames.py`, `panel/fuentes/otros.js` | Los otros derrames de 2026: preparan las entradas de cada caso y simulan el río, los canales y los pozos en el navegador |
| `tests/` | Balance de masa, continuidad, solución analítica, topología, química, datos, paridad Python–JS, build determinista. Los escenarios Cajón del Maipo y Estero Lampa de la v1 viven aquí como casos de prueba |

## Supuestos principales

- Tramos rectos (sinuosidad 1,25) en la parte alta; desde Hualtatas al mar, trazado OSM. Altitud de la descarga y de Paso Marchant supuestas.
- Caudales: el de Los Almendros se fija en su mediana DGA (21,08 m³/s) y el del San Francisco antes de Yerba Loca se ajusta dentro del rango medido por la DGA (constantes: el San Francisco bajó de ~3 a ~1,5 m³/s durante el evento); el caudal natural del San Francisco es el medido menos la descarga y el Molina es la diferencia en Los Almendros; el de Yerba Loca sale de la calibración; los de los afluentes hacia el mar son supuestos.
- Puntaje: cada (parámetro, punto) pesa igual. Junta Molina (RM-LA) entra con un operador de observación, porque la muestra se toma donde los dos brazos aún no se mezclan: se compara con el agua mezclada más 0,244 veces lo que SF-AYL excede a esa agua, coeficiente medido con la conductividad (25 parejas, R² 0,88). En Los Almendros se ajusta el Mn estimado desde la conductividad en línea.
- El modelo simula Mn y Cu totales. El Mn sigue ~90 % disuelto en todo el río, sin tendencia con la distancia. El reparto del Cu lo manda el pH (r = −0,81, 62 parejas): 87 % disuelto bajo pH 5 y 40 % entre 5 y 6,5, con el borde de adsorción en pH 5,43. El modelo no usa esa relación: su pH queda una unidad alto y, como el borde es inclinado, predecir con él el Cu disuelto es trece veces peor que aplicar la fracción constante; reajustar el borde contra el pH simulado lo aplana hasta una constante. Para leer el Cu como fracción disuelta se usa el 56 % medido.
- Geometría hidráulica tipo Leopold & Maddock con coeficientes ilustrativos; dispersión de Fischer × factor calibrado. Hidráulica permanente.
- Mn y Cu con pérdida de primer orden calibrada sobre el exceso respecto del fondo; SO₄ conservativo.
- Descarga: intervalos del último balance del titular × factor calibrado, más rebalse de PLS y agua neutralizada no informados (25–27 nov) y una fuente residual desde el 7 dic que explica el Mn medido después del cierre informado. La composición del efluente se interpola en el tiempo entre muestras. Entre las 14:00 y las 23:51 del 20 dic no hay balance: el caudal baja en línea recta hasta el 30 % del último informado, fracción tomada de la forma con que cae la conductividad DGA en Los Almendros. La hora del primer rebalse no se ajusta libremente: se acota a la cronología documentada, entre la falla eléctrica del 25-11 a las 02:24 y el control del rebalse a las 06:30.
- Acidez de la descarga solo por H⁺ libre. Sumar la acidez de Fe y Cu del efluente lleva el San Francisco a pH ~2,5 (medido 4–6): el agua está amortiguada por metales y sulfato, química fuera del modelo. El pH simulado durante la descarga no es confiable.

## Pendiente

- [ ] Saltar la calibración cuando no cambian las series que entran a ella, y actualización incremental (#110)
- [ ] Puntos de control de nautilus y simulación solo hasta la última observación (#100)
- [ ] Modelo diferenciable para estimar juntas la hidráulica y la descarga (NUTS / SMC-HMC, #110)
- [ ] Caudal variable en el tiempo (el San Francisco bajó a la mitad desde el 11-12)
- [ ] Caudal medido del Maipo
- [x] Referencias de vida acuática: CCME (Mn, Cu, pH) y US EPA (Fe, pH), con la dureza del Mapocho
- [x] Calibración repartida entre núcleos: idéntica bit a bit a la de una CPU, verificada por `tests/test_calibrar.py`; de unos 10 min a 3 en 16 núcleos
- [x] Segundo derrame del 19-12: contrastado con la conductividad y el pH DGA en línea; resultó mayor que el pulso principal en todo lo medido, y el modelo lo reproduce en magnitud pero cuadra los bordes (llega 2 h tarde, se va 3 h tarde)
- [x] pH: horas bajo 6,5 / 6,0 / 5,5 / 5,0 / 4,5 en Los Almendros (DGA en línea, cada 30 min) y en las muestras SMA, contra la línea base previa del mismo punto, con la tabla de efectos del pH en la vida acuática (US EPA 1973 y Alabaster y Lloyd 1980)
- [x] Fichas de especies: solo las que viven en la cuenca (rojo si el río superó su umbral) o con pariente cercano en Chile (amarillo); las de otros continentes quedan en la tabla completa, porque sirven para la curva de sensibilidad pero no dicen qué pasó en este río
- [x] NSCA Maipo verificada (D.S. 53/2013 art. 5, en D.S. 21/2023, DO 27-08-2024, CVE 2535637): no regula Cu ni Mn; pH y SO₄ sí
- [x] NCh 409/1 Of.2005 verificada contra el texto oficial del INN: Cu 2,0, Mn 0,1 y Fe 0,3 mg/L (Tabla 1); pH 6,5–8,5 y sulfato 500 mg/L (Tabla 7); el límite se compara con el promedio del mes
- [x] Océano: deriva con OpenDrift y corrientes de Copernicus (`scripts/mar/`), sin mediciones en el mar para comprobarla

## Trabajos relacionados

Otros análisis abiertos del mismo evento, que usamos para contrastar resultados y tomar ideas
(sin copiar su código ni sus datos):

- Jorge Álvarez Ossandón, [geociencias-sig](https://github.com/jaossandon/geociencias-sig)
  ([github.com/jaossandon](https://github.com/jaossandon)): modelo del derrame desde el río hasta
  el océano (`derrame-mapocho-oceano`: Manning con pendientes del Copernicus DEM, calibración GLUE,
  captaciones, otros metales, deriva oceánica con OpenDrift) y análisis Sentinel-2 del San Francisco
  contra el estero Molina (`mapocho-satelital`). Las ideas que tomamos de ahí están en los issues
  del repositorio, con enlace a su trabajo.
  **Ese repositorio no declara licencia**, así que su contenido queda con todos los derechos
  reservados: tomamos ideas y contrastamos resultados citándolo, pero **para reutilizar cualquiera
  de sus archivos (código, datos, figuras) hay que pedir permiso al autor**. Mientras no lo dé, los
  datos equivalentes se obtienen de las fuentes primarias (SMA, DGA, Copernicus, OSM).
- [Minería Transparente](https://mineriatransparente.cl/)
  ([github.com/estepaLabs/mineriatransparente](https://github.com/estepaLabs/mineriatransparente)):
  recopilación de los datos DGA en línea y cronología del evento (ver Licencia).
- Manuel Villalobos Cid (DIINF, USACH), tablero «Derrame de Los Bronces en el río Mapocho»,
  construido sobre una versión anterior de este modelo. Integramos de ahí la curva de sensibilidad
  de especies (SSD) para el Mn, el análisis de recuperación con su advertencia de no significancia,
  casos comparables y mediciones independientes (Aguas Andinas, Lo Barnechea). Todo se recalculó
  con nuestros datos o se verificó en la fuente original (casos comparables: EPA, Semarnat,
  De Miguel et al., Solà, Clements et al.; razones Fe ×215, Cu ×32, As ×16: PLS y agua neutralizada
  del 18-12, informe 38 de la SMA).

## Fuentes de la página

La página cita cada dato con su enlace. Las fuentes de datos son:

- **Superintendencia del Medio Ambiente (SMA)**: [SNIFA, medida provisional MP-016-2026, ficha 536](https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536) (mediciones y balances del titular), y la capa de glaciares y recursos hídricos de su IDE.
- **Dirección General de Aguas (DGA, MOP)**: [Laboratorio Ambiental](https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental), [Sistema Hidrométrico en Línea](https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm), base nacional de calidad de aguas ([mapas2.mop.gob.cl](https://mapas2.mop.gob.cl/)), BNA ([snia.mop.gob.cl](https://snia.mop.gob.cl/)), registro de derechos de agua y comunicados ([dga.mop.gob.cl](https://dga.mop.gob.cl/)).
- **Ministerio del Medio Ambiente**: [líneas de base públicas](https://lineasdebasepublicas.mma.gob.cl/datos_abiertos/dataset/mediciones-de-calidad-de-aguas-y-sedimentos), expedientes, clasificación de especies y biodiversidad de la RM.
- **Riego**: Comisión Nacional de Riego vía [IDE Minagri](https://ide.minagri.gob.cl/descarga-de-capas-shp/aguas-continentales/) (trazados de canales), DIRPLAN-MOP, CIREN, Junta de Vigilancia del río Mapocho, Río Mapocho Tercera Sección, Asociación de Canalistas de Mallarauco y Canal Las Mercedes.
- **Otras mediciones**: [Observatorio Ciudadano del Mapocho](https://ocdmapocho.cl/mediciones.php) (mediciones y reportes ciudadanos), [Alerta Sanitaria](https://alertasanitaria.cl/mediciones), Municipalidad de Lo Barnechea y Gobierno de Santiago (informes difundidos en prensa), SECOS y Observatorio de la Costa UC (muestreo en el estuario del Maipo), [Minería Transparente](https://mineriatransparente.cl/) (recopilación DGA y cronología).
- **Autoridades**: Ministerio de Salud, Delegaciones Presidenciales de las regiones Metropolitana y de Valparaíso, Sernageomin, Tribunal Ambiental.
- **Mapa base**: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), teselas de [OpenFreeMap](https://openfreemap.org/) y [OpenMapTiles](https://openmaptiles.org/), relieve de [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (AWS Open Data).
- **Referencias científicas y normas**: toxicidad del Mn (CCME 2019 y artículos con DOI), dispersión y transporte (USGS y otros), NCh 409 y NCh 1333, más las notas de prensa de la cronología. La lista completa con enlaces está en la sección de fuentes de la página y en `panel/analisis/data/referencias22.json`.

## Licencia

El código (`riosim/`, `scripts/`, `web/`, `tests/`) es software libre bajo la
[GNU General Public License v3.0 o posterior](LICENSE) (GPL-3.0-or-later).

`panel/` es obra de Manuel Villalobos Cid, incluida aquí con su acuerdo como parte de este trabajo
conjunto; se publica en los mismos términos. Trae sus propias dependencias con licencia propia:
[D3](https://d3js.org/) (ISC, © Mike Bostock) y la tipografía DM Sans
([SIL OFL](panel/fuentes/assets/OFL.txt)). Sus insumos de la Comisión Nacional de Riego
(`panel/analisis/data/`) y el trazado de canales de la Asociación de Canalistas de Mallarauco
conservan las condiciones de su fuente.

Los datos de `data/` conservan las condiciones de su fuente y se citan como tales:

- `data/dga_mapocho_alto.csv`: Dirección General de Aguas (MOP), datos públicos.
- `data/dga_linea/`: Minería Transparente, con datos de la Dirección General de Aguas (DGA).
  Recopilación de [Minería Transparente](https://mineriatransparente.cl/)
  ([github.com/estepaLabs/mineriatransparente](https://github.com/estepaLabs/mineriatransparente)),
  bajo licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es); las mediciones originales son de la DGA,
  preliminares, y mantienen sus propias condiciones. Cambios hechos aquí: se pasaron a CSV, se
  verificaron contra las descargas originales de la DGA y se usan para estimar el Mn desde la
  conductividad (ver `scripts/importar_dga_linea.py` y `riosim/evento.py`).
- Cronología del 20 al 22-12-2026: hechos encontrados en la cronología de Minería Transparente y
  verificados en cada fuente original citada en `data/los_bronces.json`.
- `data/sma/`: Superintendencia del Medio Ambiente, SNIFA, ficha de medida provisional 536.
- `data/dga_laboratorio/`: Dirección General de Aguas (MOP), Laboratorio Ambiental, informes de ensayo públicos.
- `panel/analisis/data/observaciones24.json`: cada registro conserva las condiciones de su fuente
  (Observatorio Ciudadano, Alerta Sanitaria, municipios, SMA, DGA) y cita su enlace.
- `data/osm/`: © colaboradores de OpenStreetMap, bajo la [ODbL](https://www.openstreetmap.org/copyright).
- `data/otros_2026/`: datos públicos de SERNAGEOMIN, SMA, DGA, DOH y CNR, caudales compilados por el CR2 y trazados de esteros de OpenStreetMap (ODbL). Cada caso cita su fuente.

## Integración continua

- `tests`: corre `pytest` (incluida la paridad Python–JS con Node) en cada push y pull request.
- `página`: encadena `scripts/build.py`, `panel/analisis/recalcular.py`, `scripts/panel_datos.py` y `panel/generar.py`, y publica el resultado en GitHub Pages en cada push a `master`.
  No recalibra: usa `data/calibracion.json`, que se regenera localmente con `scripts/calibrar.py`.
