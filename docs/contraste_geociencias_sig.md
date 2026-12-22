# Contraste con geociencias-sig (issue #9)

Comparación de riosim (commit ec96674, evento al 22-12 06:00) con el modelo independiente
[derrame-mapocho-oceano](https://github.com/jaossandon/geociencias-sig/tree/main/derrame-mapocho-oceano)
de Jorge Álvarez Ossandón ([github.com/jaossandon](https://github.com/jaossandon)), según su README e
informe publicados el 22-12-2026. Ese repositorio no declara licencia: aquí solo se citan sus
resultados; no se copió código ni datos.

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

Scripts del análisis: `scripts/contraste/` (masa por episodio, perfil de k_mn, cargas en Los Almendros).
