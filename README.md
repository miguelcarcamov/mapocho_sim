# riosim

Simulador de derrames ácidos en la red de ríos de la cuenca del Maipo. Compara el pH simulado y el histórico con las normas chilenas y la referencia de la OMS.

**Estado:** prototipo v1. La red y los caudales son esquemáticos y los datos de calidad incluidos son **sintéticos**.

## Uso

```bash
python scripts/datos_sinteticos.py          # datos de prueba (mientras no haya descarga DGA)
python scripts/run_red.py [calidad.csv]     # escenarios en red -> web/red.json
python build_viewer.py                      # -> web/index.html (GitHub Pages)
```

`run_scenario.py` es el v0 de un solo tramo recto y genera `web/tramo.html`.

## Estructura

| Archivo | Qué contiene |
|---|---|
| `data/estaciones_nsca_maipo.csv` | Las 11 estaciones de la red de control de la NSCA, con coordenadas UTM 19S reales (Informe de Calidad NSCA Maipo, MMA) |
| `data/red_maipo.json` | Topología: tramos, confluencias, caudales y escenarios. Las confluencias son aproximadas |
| `data/calidad_SINTETICA.csv` | Series mensuales de prueba en formato largo |
| `riosim/data.py` | Lectura del formato largo, mapa de columnas DGA y fondo por estación |
| `riosim/network.py` | Red de tramos 1D con mezcla por caudal en las confluencias |
| `riosim/chemistry.py` | Equilibrio de carbonatos: (alcalinidad, DIC) → pH |
| `riosim/normas.py` | Rangos de pH y evaluación P5/P95 de la NSCA |

## Modelo

- Cada tramo tiene su caudal Q. El ancho y la profundidad salen de una geometría hidráulica tipo Leopold & Maddock, y la dispersión de la estimación de Fischer.
- El exceso de ácido se transporta como trazador conservativo. En cada confluencia, la concentración que entra aguas abajo es el promedio de los afluentes ponderado por caudal.
- El pH de cada celda se calcula con la alcalinidad y el DIC de fondo de su tramo, que vienen de los datos de la estación.

## Normas de pH

| Norma | Rango | Carácter |
|---|---|---|
| NSCA río Maipo (D.S. 53/2013) | 6,5–8,7 (áreas MA) · 6,5–8,5 (resto) | Obligatoria. Se sobrepasa si el P5 o el P95 de un trienio queda fuera del rango. La cuenca fue declarada saturada por pH en 2024 |
| NCh 409/1 Of.2005 | 6,5–8,5 | Agua potable; aplica al agua tratada |
| NCh 1333 | 5,5–9,0 | Agua para riego; no es obligatoria |
| OMS | sin valor guía de salud | El pH es un parámetro operacional; el agua cruda suele estar entre 6,5 y 8,5 |

## Pendiente

- [ ] Descarga real DGA: completar `COLUMNAS_DGA` en `riosim/data.py`
- [ ] Caudales desde las estaciones fluviométricas (tiempo real e históricos)
- [ ] Red hidrográfica oficial (DGA / IDE Chile) en vez de rectas entre estaciones
- [ ] Bocatomas y canales como extracciones explícitas
- [ ] Desgasificación de CO₂ y segunda disociación del H₂SO₄
- [ ] Port del solver a JS para que el usuario defina el escenario en el navegador
