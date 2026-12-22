# riosim — derrame de Los Bronces en el estero San Francisco y el río Mapocho

Página estática (`web/index.html`) con estas partes:

1. **El evento según los datos entregados a la SMA** (ficha MP-016-2026 del SNIFA, 43 documentos): caudal descargado según el titular (con sus revisiones) y el no informado estimado; Mn, Cu, SO₄ y pH medidos por laboratorio ETFA en cinco puntos, comparados con el modelo calibrado; Mn estimado desde la conductividad de terreno; cuánto Mn llega al mar.
2. **Simulador**: «Evento real» reproduce el evento con la descarga informada + la estimada y los parámetros calibrados, desde la descarga hasta la desembocadura del Maipo (≈217 km, trazado de OpenStreetMap). Los episodios hipotéticos dejan ajustar una descarga constante. Corre en el navegador (`web/riosim.js`).
3. **Monitoreo histórico DGA** desde la fecha que elija el usuario hasta la última medición publicada (la base DGA termina en dic-2025: el derrame no aparece ahí).
4. Lo publicado en prensa, con fuente.

**Límites importantes:** aguas abajo de Junta Molina (RM-LA, km 29) no hay mediciones del evento: hasta el mar el modelo extrapola con caudales supuestos. Las mediciones de calidad fijan la razón descarga/caudal del río, no el caudal absoluto: sin caudales medidos, el factor sobre el caudal informado queda entre ≈0,6 y ≈3,6.

## Uso

```bash
uv sync                                                       # entorno fijado en uv.lock
uv run python scripts/extraer_dga.py ~/Downloads/calidad_agua_historico.zip   # solo si cambia la base DGA
uv run python scripts/bajar_sma.py && uv run python scripts/extraer_sma.py   # documentos SNIFA -> data/sma/
uv run python scripts/geometria_osm.py                        # trazado OSM -> data/osm/ (--local: no baja)
uv run python scripts/calibrar.py                             # Montecarlo, ~7 min, semilla fija -> data/calibracion.json
uv run python scripts/build.py                                # -> web/datos.json, web/index.html
uv run --group dev pytest                                     # 28 tests
```

`build.py` es determinista: con las mismas entradas produce los mismos bytes. La página muestra el commit, las versiones de las librerías y el hash de cada entrada.

## Datos

| Archivo | Qué es |
|---|---|
| `data/dga_mapocho_alto.csv` | Filas originales (sin cambios) de la base nacional de calidad de aguas de la DGA, descargada de https://mapas2.mop.gob.cl/, para las estaciones del Mapocho alto (05720*, 05721*, 05722*, 05730060) y del trayecto al mar (05730058, 05737020, 05717005, 05740010, 05746001, 05748001) |
| `data/dga_mapocho_alto.meta.json` | SHA-256 del archivo descargado y del extracto, fecha de extracción, conteos |
| `data/sma/` | Documentos SNIFA (`documentos.json` con URL y SHA-256; los archivos van en `descargas/`, fuera de git), mediciones consolidadas (`mediciones.csv`), caudales de cada reporte (`descargas.csv`) y coordenadas de los puntos |
| `data/evento.json` | Red del evento, aportes, fuentes, ventana no informada, fuente residual, rangos de calibración, control de calidad, extensión al mar |
| `data/calibracion.json` | Resultado de `calibrar.py`: parámetros aceptados, bandas por punto, masa al mar |
| `data/osm/` | Relaciones OSM del Mapocho y el Maipo (© colaboradores de OpenStreetMap, ODbL) y el trazado unido con su distancia |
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
| `riosim/red.py` | Transporte 1D en una red de tramos. El caudal de cada tramo es la suma de los aportes aguas arriba (continuidad por construcción) y el flujo de masa en las uniones es exacto (conservación verificada por test) |
| `web/riosim.js` | El mismo algoritmo para el navegador; `tests/test_js.py` verifica que dé lo mismo que Python |
| `riosim/quimica.py` | Carbonatos: (alcalinidad, DIC) → pH; fondo desde pH y pCO2 |
| `riosim/dga.py`, `riosim/calidad.py` | Lectura de la base DGA, control de calidad (marca sin borrar), datos censurados (`<`), resúmenes |
| `riosim/normas.py` | Umbrales de pH, Mn, Cu y SO4 con su fuente y estado de verificación |
| `riosim/sma.py`, `riosim/evento.py` | Lectura de planillas SMA y balances; armado del evento (descarga por hora, fondos, red, observaciones) y Mn desde conductividad |
| `scripts/calibrar.py` | Calibración GLUE/ABC en dos rondas contra Mn y Cu, conjunto aceptado y masa al mar |
| `riosim/bna.py` | Importador de los XLS del BNA |
| `tests/` | Balance de masa, continuidad, solución analítica, topología, química, datos, paridad Python–JS, build determinista. Los escenarios Cajón del Maipo y Estero Lampa de la v1 viven aquí como casos de prueba |

## Supuestos principales

- Tramos rectos (sinuosidad 1,25) en la parte alta; desde Hualtatas al mar, trazado OSM. Altitud de la descarga y de Paso Marchant supuestas.
- Caudales: los del San Francisco, Yerba Loca y Molina salen de la calibración; los de los afluentes hacia el mar son supuestos.
- Geometría hidráulica tipo Leopold & Maddock con coeficientes ilustrativos; dispersión de Fischer × factor calibrado. Hidráulica permanente.
- Mn y Cu con pérdida de primer orden calibrada sobre el exceso respecto del fondo; SO₄ conservativo.
- Descarga: intervalos del último balance del titular × factor calibrado, más rebalse de PLS y agua neutralizada no informados (25–27 nov) y una fuente residual desde el 7 dic que explica el Mn medido después del cierre informado.
- Acidez de la descarga solo por H⁺ libre; el pH simulado tiende a quedar alto durante la descarga.

## Pendiente

- [ ] Caudales medidos (DGA fluviométrica: San Francisco, Molina, Mapocho en Los Almendros, Maipo en Cabimbao) para fijar el factor sobre el caudal informado
- [ ] Verificar NCh 409 y la NSCA contra el texto oficial
- [ ] Océano (OpenDrift / Copernicus): fuera de alcance
