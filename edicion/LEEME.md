# Edición de interfaz y datos complementarios · 29 de diciembre de 2026

Esta carpeta contiene una edición que se aplica sobre la página ya generada (`panel/index.html`, versión 2026.12.28.1). No cambia el modelo, la calibración, los datos de `data/` ni el flujo de construcción del panel.

## Qué hace

- Reorganiza la navegación en cinco entradas: Mapa, Simulador, Datos, Informe y Método y fuentes.
- Agrega la sección «Reporte de la cuenca», con el último parte del Gobierno y los balances de filtraciones que informó la empresa.
- Agrega conjuntos de datos que se muestran aparte y no entran a la simulación. `FUENTES.md` detalla el origen y la fecha de corte de cada uno.

| Archivo | Contenido | Datos del repositorio con los que empalma |
|---|---|---|
| `editor/muestras.json` | 952 resultados de 68 muestras de agua superficial del 24 al 27 de diciembre (anexos 58, 61, 62 y 64 de la ficha 536 de SNIFA) | las muestras de la SMA del panel llegan al 23-12 a las 11:35 |
| `editor/procesos.json` | 56 resultados de la solución afluente a la planta de neutralización, del 24 al 27 de diciembre | no hay equivalente |
| `editor/dga.json` | 94 lecturas de Los Almendros del 26-12 a las 11:14 al 28-12 a las 09:44 | `data/dga_linea/los_almendros.csv` llega al 26-12 a las 10:44 |
| `editor/laboratorio_dga.json` | 15 muestras de los informes 428/26, 429/26, 430/26, 431/26 y 433/26, tomadas del 18 al 22 de diciembre | `data/dga_laboratorio/muestras.csv` llega al informe 424/26, del 17-12 |
| `editor/potable.json` | 3.947 filas de las planillas de agua potable que la SISS publicó el 28 de diciembre | no hay equivalente |
| `editor/balances.json`, `editor/documentos.json`, `editor/puntos.json` | los cuatro balances diarios del 23 al 27 de diciembre, los anexos 57 a 64 y las 17 ubicaciones de muestreo | el índice de SNIFA del panel tiene 56 documentos |

Ningún conjunto repite registros que ya estén en `data/`.

## Cómo aplicarla

Con la página construida como indica `AGENTS.md` (§4), desde la raíz del repositorio:

```sh
python edicion/editor/build.py panel/index.html salida          # un solo archivo
python edicion/editor/build.py panel/index.html salida_web --web # datos grandes en .js aparte, para alojamiento estático
```

Solo necesita Python 3.10 o posterior. `build.py` comprueba que la página de entrada sea la versión 2026.12.28.1 y falla si alguno de los textos que reemplaza no aparece exactamente una vez. Con una versión posterior hay que revisar esos reemplazos y las fechas de corte.

## Pendiente antes de integrarla al panel

- La edición trabaja sobre el HTML generado. Para que sea parte del panel habría que llevar los estilos y controles a `panel/fuentes/` y los datos a `data/`, con sus importadores.
- Varias cifras del reporte están escritas en `editor/informe.js` y `editor/patch.py` (por ejemplo 0,391 y 0,544 mg/L en San Enrique el 28-12, o el pH 7,55 de la última lectura de la DGA). La regla 4 de `AGENTS.md` pide que salgan de los datos.
- Los textos nuevos están en español, inglés y portugués dentro de los `.js` del editor, no en `panel/fuentes/idiomas.js`.
