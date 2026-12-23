# Contraste con geociencias-sig (issue #9)

Comparación de riosim (commit ec96674, evento al 22-12 06:00) con el modelo independiente
[derrame-mapocho-oceano](https://github.com/jaossandon/geociencias-sig/tree/main/derrame-mapocho-oceano)
de Jorge Álvarez Ossandón ([github.com/jaossandon](https://github.com/jaossandon)), según su README e
informe publicados el 22-12-2026. Ese repositorio no declara licencia: en este documento solo se citan sus
resultados; no se copió código ni datos. Aparte de eso, Jorge Álvarez Ossandón autorizó usar las
salidas numéricas de su estudio oceánico, que el panel incluye acreditándolo.

> **Nota del 22-12-2026.** Esta comparación quedó fechada: es contra la calibración del commit
> ec96674. Después cambiaron tres cosas en riosim. Junta Molina entra ahora en el puntaje con un
> operador de observación medido (antes se corregía lo medido dividiéndolo por 1,48), el caudal de
> Los Almendros se fija en su mediana DGA en vez de ajustarse, y la hora del primer rebalse se acota
> a la cronología documentada. Con eso el sesgo y el error en Junta Molina pasan de ×0,53 y ×2,37 a
> ×0,87 y ×1,76, el error contra las mediciones aguas abajo baja de ×2,17 a ×2,08 y el puntaje
> interno pasa de 0,2911 a 0,2926. Las tablas de más abajo no se rehicieron.

## 1. Masa de Mn que entró al río

| Episodio | geociencias-sig | riosim, balance SMA sin factor | riosim, mejor ajuste (con factor ×1,35 y fuentes no informadas) |
|---|---|---|---|
| Rebalse 25–26-11 | 5,5 mil m³ · 6,5 t | rebalse 9,3 mil m³ · 10,8 t (calibrado) | 10,8 t + 49,6 t de la fuente no informada inicial |
| Principal 27-11 al 07-12 | 256,3 mil m³ · 254,5 t | **256,3 mil m³** · 308,3 t | 415,2 t + 18,3 t no informada/residual |
| Menores 08 al 18-12 | 5,3 mil m³ · 5,4 t | 6,0 mil m³ · 6,9 t | 9,3 t + 52,4 t residual |
| Cuarto, 19 al 21-12 | 50,6 mil m³ · 113,3 t (desde la masa medida por la DGA) | 71,7 mil m³ informados + 16,0 mil m³ supuestos · 120,1 t | 161,8 t + 7,6 t residual |
| **Total** | **318 mil m³ · 380 t** | **~400 t** | **725 t** (mediana del conjunto: 667 t; 352–1.112) |

- El volumen del episodio principal coincide exactamente: los dos usamos el mismo balance oficial.
- La concentración asignada a esa descarga difiere: 1,20 g/L nuestra contra 0,99 g/L suya, unas 54 t.
- Sus 380 t no incluyen el factor de carga. Ellos también lo calibran (mejor 1,34, rango 0,82–1,38),
  igual que nosotros (1,35); aplicado, su masa efectiva queda cerca de 500 t.
- El resto de la diferencia son nuestras fuentes no informadas (unas 128 t) contra su aporte
  constante de ~60 L/s.
- Para el cuarto derrame el volumen informado por el titular (72 mil m³ hasta las 14:00 del 20-12)
  ya supera los 50,6 mil m³ que ellos estiman.

## 2. Pérdida en el cauce

- Las dos calibraciones dan tasas parecidas: k_h = 0,029 1/h (ellos) y k_mn = 0,035 1/h (nosotros).
- En ninguna de las dos queda determinada:
  - Su prueba de Kolmogorov–Smirnov da p = 0,86.
  - Nuestro rango aceptado (0,004–0,094 1/h) cubre casi todo el rango permitido (0–0,1).
- Perfil de nuestro puntaje variando solo k_mn, con el resto en el mejor ajuste:

| k_mn (1/h) | 0 | 0,01 | 0,0346 (mejor) | 0,05 | 0,1 |
|---|---|---|---|---|---|
| error típico | ×2,16 | ×2,12 | ×2,05 | ×2,03 | ×2,08 |

- La pérdida mejora el ajuste solo en Los Almendros DGA (Mn estimado desde la conductividad).
- Empeora el ajuste contra el laboratorio en Los Almendros (RM-LA, que no entra al puntaje).
- La calibración solo mira hasta Junta Molina, unas 10 h de viaje. Extender la pérdida a todo el
  trayecto al mar (unas 50 h en nuestro modelo) es una extrapolación.

## 3. Tiempo de viaje y masa al mar

- Ellos: primer pulso al mar en 31 h, con Manning y pendientes del Copernicus DEM.
- Nosotros: unas 50 h con el caudal base, con la geometría Leopold–Maddock ilustrativa.
- Con k = 0,035 1/h sobrevive el 18 % en 50 h y el 34 % en 31 h, de modo que el tiempo de viaje
  pesa casi tanto como la tasa.
- Ellos informan 329 t al mar (87 % de 380 t); nosotros, 52 t (7–420).
- No está claro cómo se llega a 329 t con k_h = 0,029 1/h y 31 h de viaje, que dejarían cerca del
  40 %. Hay que preguntarlo al autor.

## 4. Hallazgo nuevo: carga medida en Los Almendros

Integrando Mn (desde la conductividad DGA, menos un fondo de 0,6 mg/L) × caudal DGA cada 30 min,
solo en los instantes con dato:

| Ventana | Observado | Modelo, k mejor | Modelo, sin pérdida |
|---|---|---|---|
| 01 al 08-12 (5,1 días con dato) | 164 t | 258 t (×1,58) | 368 t (×2,25) |
| 19 al 22-12 (2,1 días con dato) | 99 t | 110 t (×1,11) | 157 t (×1,58) |

- En el episodio principal el modelo pasa 1,6 veces más Mn por Los Almendros que lo medido, aun
  con pérdida.
- El puntaje en escala logarítmica tolera ese sesgo, porque un factor 1,6 entra dentro del error
  típico ×2.
- Los datos no muestran pérdida entre el San Francisco y Los Almendros. En 13 muestras de SF-AYL
  con caudal DGA, la carga en Los Almendros unas 3 h después es 1,9 veces la del San Francisco
  (mediana; rango intercuartil 1,7–2,2).
- Ese exceso apunta a una inconsistencia entre fuentes que hay que resolver antes de calibrar la
  pérdida. Puede venir de:
  - muestras puntuales del San Francisco que no representan toda la sección;
  - la relación Mn–conductividad;
  - la ubicación de la estación de caudal del San Francisco.

## Qué cambiar en riosim

1. Agregar al puntaje una restricción de masa: la carga integrada en Los Almendros (DGA) por
   ventana. Fija el producto factor × (1 − pérdida), que hoy queda libre.
2. Revisar la concentración asignada a la descarga principal (1,20 contra 0,99 g/L).
3. Resolver la inconsistencia de cargas entre SF-AYL y Los Almendros (ver arriba).
4. Velocidad con pendiente real (#10) y validación aguas abajo (#11): fijan el tiempo de viaje,
   que pesa tanto como la tasa de pérdida en la masa al mar.
5. En la página, presentar la masa al mar como «no determinada por los datos», con los dos extremos
   (sin pérdida y con la pérdida calibrada).
6. Preguntar al autor de geociencias-sig cómo obtiene 329 t al mar y la masa del cuarto derrame.

## 5. La conductividad confirma el hallazgo

Con la conductividad en exceso sobre el fondo (casi conservativa) se repite el balance:
CE de terreno en SF-AYL × caudal DGA en el mismo lugar, contra CE × caudal DGA en Los Almendros
unas 3 h después (`scripts/contraste/balance_ce.py`).

- La carga de conductividad en Los Almendros es **1,85 veces** la del San Francisco (mediana de
  22 pares; ~2,0 en el episodio principal), igual que la de Mn (1,9).
- **Entre el San Francisco y Los Almendros el Mn se comporta como conservativo**: no hay pérdida
  que medir en ese tramo.
- La diferencia no viene de la relación Mn–conductividad, sino de los caudales. Con los caudales
  DGA, el río diluye entre los dos puntos el doble de lo que muestran los datos:
  - el caudal DGA del San Francisco (~2,8 m³/s, dato preliminar) sería la mitad del efectivo; o
  - las muestras puntuales del San Francisco no representan toda la sección.
- Esto queda pendiente: se nota en el período de la fuente residual (08 al 18-12), cuando el
  modelo queda a la vez alto en el San Francisco (×1,6–1,8) y bajo en Los Almendros (×0,56).

## 6. Cambios hechos en riosim

1. **Carga integrada en Los Almendros en el puntaje** (`scripts/calibrar.py`): dos ventanas
   (01 al 08-12 y 19 al 22-12), cada una con el peso de un punto de control.
2. **Un factor por episodio**: `factor` para el agua neutralizada y `factor_pls` para el PLS del
   19 y 20-12. Con un único factor, el modelo quedaba alto en el episodio principal
   (×1,24–1,53 en el San Francisco) y bajo el 19-12 (×0,6–0,7).
3. **Composición antes de la primera muestra del efluente**: la mediana de las 13 muestras
   (1.112 mg/L de Mn), no la primera (1.381 mg/L, la más alta). La descarga principal sin factor
   pasa de 308 a 283 t.

Resultado de la recalibración:

| | Antes (ec96674) | Ahora |
|---|---|---|
| Factor agua neutralizada | ×1,35 (0,64–2,21) | ×1,08 (0,74–2,56) |
| Factor PLS 19-12 | (el mismo) | ×2,0 (0,83–3,57) |
| Pérdida k_mn (1/h) | 0,035 (0,004–0,094) | 0,055 (0,003–0,092): sigue sin determinarse |
| Carga en Los Almendros, modelo/medido | 01–08-12 ×1,58; 19–22-12 ×1,11 | ×1,20 y ×1,17 |
| Sesgo en el San Francisco, episodio principal | ×1,24–1,53 | ×1,00–1,19 |
| Sesgo en el San Francisco, 19-12 | ×0,62–0,72 | ×1,16–1,21 |
| Error típico en Túnel Ortiga | ×2,11 | ×2,32 |
| Mn descargado (mediana del conjunto) | 667 t (352–1.112) | 719 t (432–1.231) |
| Mn al mar, con pérdida / sin pérdida | 52 / 595 t | 39 / 638 t |

El ajuste punto a punto empeora un poco en el San Francisco a cambio de cerrar la masa en Los
Almendros, donde el río está mezclado y se mide cada 30 min. El puntaje total (×1,91) no se puede
comparar con el anterior (×2,05) porque incluye los términos de carga.

## 7. Caudal del San Francisco (issue #18)

**Mezcla histórica sin derrame** (`scripts/contraste/mezcla_historica.py`): con muestras DGA del
mismo día en el San Francisco antes del Yerba Loca, el Molina y Los Almendros, se despeja qué
fracción del caudal de Los Almendros viene del San Francisco:

| Trazador | Todo el año | Noviembre a febrero |
|---|---|---|
| Conductividad | 0,25 (0,19–0,36), n = 70 | 0,36 (0,24–0,48), n = 24 |
| Sulfato | 0,28 (0,17–0,40), n = 52 | 0,40 (0,21–0,56), n = 20 |

Con los caudales DGA en línea esa fracción es ~0,13 (2,8 de 22 m³/s): dos a tres veces menos.
Coincide con el exceso de carga ×1,85 durante el evento. Los afluentes no lo explican: el Yerba
Loca está en ~300 µS/cm y las quebradas laterales en 130–150 µS/cm. Lo más probable es que el
caudal en línea del San Francisco (preliminar) subestime el real.

**Lo que no funcionó**:
- Dejar subir el caudal del San Francisco hasta 9 m³/s en la calibración: queda en 4,4 (1,5–7,8),
  pero el factor sube a ×2,2 y la pérdida al tope del rango (0,087 1/h). El ajuste no mejora
  (×1,95 contra ×1,91).
- Fijar la pérdida en 0 y recorrer caudal × factor (`scripts/contraste/rejilla_qsf_k0.py`):
  lo mejor queda en ×2,06.

Con solo Mn, caudal, factor y pérdida se compensan entre sí y los datos no los separan. Se dejó
la calibración anterior.

**Siguiente paso**: calibrar también con sulfato, que el modelo ya transporta como conservativo y
que la SMA mide en los cuatro puntos del San Francisco (~27 muestras cada uno). En Los Almendros,
estimarlo cada 30 min desde la conductividad, igual que el Mn. Un trazador sin pérdida fija la
dilución entre el San Francisco y Los Almendros sin depender de la pérdida de Mn; con eso, la
diferencia entre Mn y sulfato mide la pérdida. Cuidado: hoy el sulfato del agua neutralizada se
estima con la razón SO4/Mn de Túnel Ortiga, así que la entrada no es independiente del Mn (la
razón sí lo es río abajo).

## 8. Calibración con sulfato

- El sulfato entra al puntaje (`PESOS` en `scripts/calibrar.py`, peso 1), solo hasta el 18-12
  22:00, porque la razón SO4/Mn del PLS (38,5, control de proceso del 23-11) no está medida en el
  río y daba ×2,75 de sulfato en Los Almendros el 19-12.
- En Los Almendros (DGA) el sulfato se estima desde la conductividad con la relación ajustada en
  RM-LA: R² = 0,99, error ±7 %, igual en todos los puntos.
- El caudal del San Francisco puede subir hasta 9 m³/s.

| | f3ca8cb | Con sulfato |
|---|---|---|
| Caudal del San Francisco (m³/s) | 2,54 (1,42–3,38), tope 3,6 | 3,47 (1,56–7,25), tope 9 |
| Factor agua neutralizada | ×1,08 (0,74–2,56) | ×1,58 (0,80–2,65) |
| Factor PLS 19-12 | ×2,0 (0,83–3,57) | ×2,2 (0,69–3,68) |
| Pérdida k_mn (1/h) | 0,055 (0,003–0,092) | 0,051 (0,003–0,092) |
| Error Mn: Túnel Ortiga / Antes Yerba Loca / RM-LA / DGA-LA | ×2,32 / ×2,11 / ×3,05 / ×2,01 | ×2,13 / ×2,00 / ×2,33 / ×2,09 |
| Error sulfato (San Francisco, RM-LA, DGA-LA) | — | ×1,70–2,17 |
| Carga en Los Almendros, 01-12 / 19-12 | ×1,20 / ×1,17 | ×1,46 / ×1,48 |
| Mn descargado (mediana) | 719 t | 791 t (434–1.366) |
| Mn al mar con / sin pérdida | 39 / 638 t | 45 / 712 t |

- Mejora el ajuste del Mn en todos los puntos del San Francisco.
- El caudal del San Francisco sigue sin quedar fijado.
- Entre las combinaciones aceptadas, factor y caudal se correlacionan (+0,54) y factor y pérdida
  también (+0,51): siguen compensándose.
- Para romper eso falta un dato de caudal independiente en el San Francisco (aforo o dato
  validado de la DGA) o un caudal variable en el tiempo (#18).

## 9. Caudal del San Francisco variable en el tiempo

Los motores (Python y JavaScript) admiten ahora aportes con caudal escalonado (`Q_t` en
`aportes`). La hidráulica se recalcula en cada cambio y hay un test de paridad. Se probó un caudal
natural del San Francisco igual a la serie DGA diaria (mediana menos descarga informada) × una
escala calibrada (0,7–4), con el Molina completando el caudal de Los Almendros. Resultado (no
adoptado):

- La escala queda en ×0,82 (0,75–2,69), por debajo del dato DGA, al revés de lo que dicen los trazadores.
- El error del Mn empeora en Los Almendros DGA (×2,09 → ×2,43) y en RM-LA (×2,33 → ×3,11).
- Del 08 al 18-12 el modelo queda bien en el San Francisco (×1,05–1,16), pero muy bajo en RM-LA
  (×0,31) y en Los Almendros (×0,27).

Con el caudal del San Francisco a la mitad desde el 11-12, lo que sale de SF-AYL no alcanza para
explicar el Mn que llega a la junta con el Molina: falta 3 a 4 veces. Lo muestran tanto el
laboratorio en RM-LA como la conductividad en Los Almendros. Eso apunta a una **fuente de Mn aguas
abajo de SF-AYL**: Mn depositado en el lecho de los ~6 km hasta la junta, que vuelve al agua. Hoy la
«fuente residual» del modelo está en el punto de descarga. Siguiente prueba: ubicar la fuente residual
(o una parte) entre SF-AYL y la junta.

## 10. Fuente residual bajo SF-AYL y caudal creciente (no adoptadas)

Dos parámetros opcionales en `Evento.modelo` (sin efecto si no se calibran):
- `frac_cabecera_sf`: el caudal del San Francisco crece aguas abajo, como en geociencias-sig, que lo
  calcula como fracción del de Los Almendros (0,42) y lo hace crecer linealmente desde la cabecera.
  En una rejilla empeora Túnel Ortiga y Paso Marchant: descartado.
- `frac_residual_abajo`: parte de la fuente residual entra a mitad del tramo SF-AYL → junta con el
  Molina (nuevo nodo; aporte marcado `carga`, sobre el que también actúa la pérdida). Calibrado:
  0,65 (0,05–0,85).
  - Resuelve el período del 08 al 18-12: RM-LA ×0,97, Los Almendros ×0,92.
  - Empeora el resto: RM-LA ×2,33 → ×3,25, Cu en RM-LA ×2,46 → ×4,33; Los Almendros en el
    episodio principal ×0,62; la pérdida sube casi al tope (0,086 1/h).
  - Puntaje ×1,955 → ×1,94: no compensa. Se mantiene 3ed57f1.

El problema de fondo sigue siendo que, con un caudal y una pérdida únicos para todo el evento, el
modelo no puede reproducir a la vez el episodio principal y el período residual en la junta con el
Molina. Hace falta un dato de caudal independiente en el San Francisco (#18).

## 11. Caudal del San Francisco medido con el sulfato (#18)

El sulfato no se pierde en el trayecto, así que la mezcla en Los Almendros dice qué fracción del
caudal viene de cada afluente, sin usar el sensor de caudal del San Francisco:

    SO4_LA·Q_LA = SO4_SF·Q_SF + SO4_YL·Q_YL + SO4_MOL·(Q_LA − Q_SF − Q_YL)

- `SO4_SF`: muestra SMA en SF-AYL (antes del Yerba Loca).
- `SO4_LA`: estimado desde la conductividad DGA en línea (log-log del propio evento, r² 0,99). Es la
  señal mejor mezclada que hay; las muestras SMA en RM-LA están en la junta misma y dan fracciones
  casi el doble (mediana 0,40), consistente con la mezcla incompleta ya conocida.
- `SO4_MOL` 20,5 y `SO4_YL` 107,5 mg/L: fondo DGA de los últimos 10 años, meses de deshielo.

Resultado, 11 días con contraste suficiente (02 al 12-12):

| | mediana | p10–p90 |
|---|---|---|
| Fracción del caudal de Los Almendros que viene del San Francisco | 0,20 | 0,17–0,30 |
| Q_SF por trazador | 4,25 m³/s | 3,85–6,55 |
| Q_SF DGA en línea esos días | 2,67 m³/s | |
| Razón trazador / DGA en línea | ×1,60 | ×1,27–×2,83 |

- **Confirma la hipótesis 1 del issue #18:** el caudal DGA en línea del San Francisco es bajo, en un
  factor cercano al ×1,85 del balance de conductividad.
- El Q_SF calibrado a ciegas por GLUE, **3,47 m³/s** (1,56–7,24), cae dentro del rango del trazador:
  la calibración y un balance de masas independiente coinciden.
- El caudal supuesto del Yerba Loca casi no influye: entre Q_YL = 0 y 1,5 m³/s, Q_SF pasa de 4,25 a
  4,15 m³/s.
- La razón crece con el tiempo (×1,3 el 03-12, ×2,8 el 12-12) mientras el caudal DGA baja de 3,0 a
  1,5 m³/s y el del trazador se mantiene entre 4 y 6,6: parece deriva de la estación, no del río.

Queda abierto obtener el dato validado de la DGA o los aforos del período.

## 12. El segundo derrame del 19-12 (#8)

El episodio del 19 de diciembre quedó **más grande que el pulso de noviembre en todo lo que mide el
río**, no solo en el pH:

| | Pulso principal (02–07-12) | Segundo derrame (19–21-12) |
|---|---|---|
| Mn en el San Francisco (máx. SMA) | 147 mg/L | **214 mg/L** |
| Mn en Los Almendros (máx. SMA) | 47 mg/L | **95 mg/L** |
| Mn en Los Almendros desde la CE DGA | máx. 32, mediana 20 mg/L | **máx. 55, mediana 30** |
| Conductividad máxima | 1.401 µS/cm | **1.894 µS/cm** |
| pH mínimo | 4,43 | **4,23** |

El frente pasó por Los Almendros en 50 h, del 19-12 08:14 al 21-12 10:14 (conductividad sobre
400 µS/cm). La comparación de máximos favorece al primer pulso, porque del segundo solo hay dos
muestras SMA (19 y 20-12) contra trece: aun así el segundo es mayor.

**Cómo lo reproduce el modelo.** Contra el Mn estimado desde la conductividad DGA, cada 30 min:

| | n | sesgo mediano | RMSE log10 |
|---|---|---|---|
| Pulso principal | 243 | ×1,30 | 0,255 |
| Segundo derrame | 100 | ×1,24 | **0,444** |

El modelo acierta la magnitud pero cuadra los bordes: **llega unas 2 h tarde y se va unas 3 h tarde**.
La causa es conocida y está declarada en los supuestos: el balance publicado en el SNIFA llega hasta
las 14:00 del 20-12 y la empresa dice que detuvo las descargas a las 23:51, así que el tramo final se
supone constante en el último caudal informado (451 L/s de PLS). No se ajustó ese supuesto a la
conductividad DGA: sería calibrar contra el dato que sirve para verificar.

Script: `scripts/contraste/segundo_derrame.py`.

## 13. Los dos modelos contra las mismas mediciones (#9)

geociencias-sig publica, junto a cada observación que usó para calibrar, lo que su modelo predice en
ese punto y esa hora. `scripts/contraste/duelo.py` descarga ese archivo y puntúa los dos modelos
contra el mismo conjunto.

**Advertencia sobre el conjunto.** De sus 218 filas, 77 no son mediciones: son su propia estimación
de Mn desde la conductividad, que da alrededor de 1,6 veces la nuestra para la misma lectura.
Compararse contra ellas castiga el desacuerdo sobre esa conversión, no el transporte. Van aparte.

Sobre las 138 mediciones reales (SMA y prensa), idénticas valor a valor en los dos repositorios:

| Punto | n | riosim sesgo / error | geociencias-sig |
|---|---|---|---|
| Túnel Ortiga | 33 | ×0,96 / **×2,15** | ×1,00 / ×2,19 |
| Paso Marchant | 30 | ×1,03 / **×2,14** | ×1,06 / ×2,16 |
| Antes del Yerba Loca | 32 | ×0,97 / ×2,04 | ×0,86 / **×1,92** |
| Los Almendros | 38 | ×0,53 / ×2,37 | ×0,83 / **×1,79** |
| **Total** | 138 | ×0,83 / ×2,17 | ×0,92 / **×1,99** |

**Su modelo ajusta mejor el manganeso.** En el estero San Francisco estamos parejos; la diferencia
está en Los Almendros, donde nuestro modelo predice la mitad de lo medido.

Hay una asimetría que conviene tener presente al leer esa fila: **nuestra calibración excluye RM-LA a
propósito** («mezcla incompleta», ver `scripts/calibrar.py`), mientras que la suya lo usa. En ese
punto él mide su ajuste y nosotros hacemos una predicción fuera de muestra. La comparación simétrica
exigiría recalibrar el suyo sin ese punto, y su repositorio no tiene licencia.

### Dos intentos de cerrar la brecha, los dos fallidos

**1. Fijar el caudal del San Francisco en lo que dice el trazador** (rango 3,85–6,55 en vez de
1,27–9, sección 11). El puntaje interno mejoró (0,291 → 0,285) y la predicción empeoró
(×2,17 → ×2,26; el sesgo en Los Almendros pasó de ×0,53 a ×0,45). GLUE compensó el caudal impuesto
subiendo Q_LA de 19,2 a 22,8 y Q_yl de 0,15 a 1,72, y bajando la pérdida de metal a menos de la
mitad. Equifinalidad pura.

**2. Muestrear mucho más**: N = 10.000 en vez de 1.200, viable desde que la calibración se reparte
entre núcleos. El resultado es el más instructivo de los dos:

| | N = 1.200 | N = 10.000 |
|---|---|---|
| Puntaje interno (mejor) | 0,2911 | **0,2865** |
| Corte de aceptación | 0,3571 | **0,3269** |
| Error contra las mediciones | **×2,17** | ×2,30 |

Con ocho veces más muestras el puntaje interno mejora y **la predicción empeora**. El detalle dice por
qué: los errores de Mn y Cu empeoraron en todos los puntos del río, mientras los dos términos de
carga en Los Almendros mejoraron muchísimo (0,163 → 0,052 y 0,169 → 0,106). El muestreo más denso
encontró una combinación que gana el puntaje explotando dos términos de dieciséis.

**La conclusión es que el problema no es el muestreador, es el puntaje.** Es el argumento central del
issue #20: hace falta un modelo de error explícito, y revisar qué mide realmente el puntaje actual.

Scripts del análisis: `scripts/contraste/` (masa por episodio, perfil de k_mn, cargas en Los Almendros, balance de conductividad, prueba de caudal del San Francisco).
