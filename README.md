# riosim — derrame de Los Bronces en el estero San Francisco y el río Mapocho

Página estática (`web/index.html`) con tres partes:

1. **Qué se sabe del evento** (25 nov – 19 dic 2026): cronología y mediciones publicadas en prensa, cada una con su fuente.
2. **Simulador**: el usuario ajusta la descarga (caudal, duración, pH, Mn, Cu, sulfato) y los caudales del río. Un modelo 1D de advección-dispersión transporta la pluma desde el punto de descarga hasta el Mapocho después de la junta con el estero Hualtatas, la diluye en cada confluencia y calcula el pH con la química de carbonatos. Corre en el navegador (`web/riosim.js`).
3. **Monitoreo histórico**: mediciones oficiales de la DGA (pH, Mn, Cu, sulfato) en 15 estaciones de la cuenca alta del Mapocho, desde la fecha que elija el usuario hasta la última medición publicada.

**Límite importante:** la base DGA termina el 15-12-2025 en estas estaciones (la DGA publica con hasta seis meses de desfase), así que el derrame todavía no aparece en los datos oficiales.

## Uso

```bash
uv sync                                                       # entorno fijado en uv.lock
uv run python scripts/extraer_dga.py ~/Downloads/calidad_agua_historico.zip   # solo si cambia la base DGA
uv run python scripts/build.py                                # -> web/datos.json, web/index.html
uv run --group dev pytest                                     # 21 tests
```

`build.py` es determinista: con las mismas entradas produce los mismos bytes. La página muestra el commit, las versiones de las librerías y el hash de cada entrada.

## Datos

| Archivo | Qué es |
|---|---|
| `data/dga_mapocho_alto.csv` | Filas originales (sin cambios) de la base nacional de calidad de aguas de la DGA, descargada de https://mapas2.mop.gob.cl/, para las estaciones 05720*, 05721*, 05722* y 05730060 |
| `data/dga_mapocho_alto.meta.json` | SHA-256 del archivo descargado y del extracto, fecha de extracción, conteos |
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
| `riosim/bna.py` | Importador de los XLS del BNA |
| `tests/` | Balance de masa, continuidad, solución analítica, topología, química, datos, paridad Python–JS, build determinista. Los escenarios Cajón del Maipo y Estero Lampa de la v1 viven aquí como casos de prueba |

## Supuestos principales

- Tramos rectos entre estaciones DGA (sinuosidad 1,25); el punto de descarga es aproximado.
- Caudales del río ilustrativos y ajustables: no hay datos fluviométricos cargados.
- Geometría hidráulica tipo Leopold & Maddock con coeficientes ilustrativos; dispersión de Fischer.
- Especies conservativas (sin precipitación ni sorción): para metales, cota superior.
- Acidez de la descarga solo por H⁺ libre más una acidez adicional opcional.
- Fondo de cada afluente: mediana de pH y metales (nov–feb, últimos 10 años con datos); alcalinidad y DIC desde el pH con pCO2 = 10⁻³ atm, porque en aguas ácidas (Yerba Loca) la alcalinidad de laboratorio no es coherente con el pH.

## Pendiente

- [ ] Caudales reales (DGA fluviométrica) para los días de cada episodio
- [ ] Verificar NCh 409 y la NSCA contra el texto oficial
- [ ] Datos de monitoreo del evento (SMA / SNIFA) cuando estén disponibles
- [ ] Trazado real del cauce (red hidrográfica DGA / IDE Chile)
