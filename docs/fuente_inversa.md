# La descarga reconstruida desde el río (problema inverso, #45)

Resumen para la página de Metodología. Código: `riosim/inversa.py` y `scripts/fuente_inversa.py`.
Resultados: `data/experimentos/inversa_*.json` y `data/experimentos/graficos/inversa_*.png`.

## La pregunta

La calibración con nautilus (E4, caudal diario) supone una forma para la descarga: el balance del
titular multiplicado por un factor, más un rebalse, un caudal no informado y un residual con forma
fija. El problema inverso deja esa forma de lado. Pregunta qué caudal de agua tuvo que entrar, hora a
hora, para que el río muestre lo que se midió.

## Cómo se calcula

1. **El río es lineal en la descarga.** Si se fija la hidráulica de una simulación (caudales,
   velocidad, dispersión y pérdida de metales), la concentración en cualquier punto es la del río sin
   descarga más una suma de respuestas, una por cada bloque de 6 horas de descarga:
   c(t) = c₀(t) + Σ G_k(t)·x_k. Las respuestas G se simulan con el mismo modelo del mapa. La suma
   reproduce la simulación directa con un error menor que 0,4 %.
2. **La incógnita es el caudal de cada tipo de agua.** Hay dos tipos:
   - agua neutralizada, permitida en todo el evento;
   - PLS, permitido solo en sus dos ventanas: el rebalse del 25-11 y el 19 al 20-12.

   Cada tipo lleva al río su composición medida, así que un mismo caudal explica a la vez el Mn, el Cu
   y el sulfato. Son 126 incógnitas, ajustadas a 16 series de mediciones:
   - Mn, Cu y SO4 en cinco puntos del San Francisco y el Mapocho;
   - la carga de Mn en Los Almendros;
   - las mediciones de prensa aguas abajo.
3. **El ajuste es el de la calibración.** Se usa la misma verosimilitud log-normal, con el error de
   cada serie estimado de los datos. Se agrega una penalización a los saltos del caudal (variación
   total), con peso λ. El caudal no puede ser negativo. Se resuelve con L-BFGS-B de scipy.
4. **λ se elige dejando días fuera (validación cruzada).** Los días con muestras se reparten en cinco
   grupos. Cada grupo se predice con la reconstrucción hecha con los otros cuatro, y se elige el λ más
   suave que no predice peor. Si la validación no distingue entre λ, se usa el codo de la curva L.
5. **La incertidumbre sale del posterior de la calibración.** Se sortean 200 simulaciones del
   posterior de nautilus, cada una con su hidráulica, y se reconstruye la descarga para cada una. En
   20 de ellas se volvió a elegir λ: los totales cambian entre −13 % y +9 %, menos
   que la dispersión entre simulaciones.

## Resultados (mediana y rango del 5 % al 95 % de los 200 miembros)

| | Reconstruido | Informado por el titular |
|---|---|---|
| Agua neutralizada, todo el evento | 189 mil m³ (155–225) | 270 mil m³ |
| Agua neutralizada, 30-11 al 07-12 | 130 mil m³ (106–153) | 242 mil m³ |
| Agua neutralizada, 07 al 19-12 | 28 mil m³ (24–34) | 8 mil m³ |
| PLS, 19 y 20-12 | 78 mil m³ (63–93) | 70 mil m³ |
| Mn que entró al río | 329 t (268–392) | 404 t |
| Cu que entró al río | 350 t (284–418) | 362 t |

Los rangos por período son aproximados: suman los percentiles de cada bloque.

El ajuste mejora mucho respecto de la calibración paramétrica. El error típico en los puntos del San
Francisco baja de un factor ≈ 2 a ≈ 1,25.

**Lectura:**

- **Entre el 30 de noviembre y el 7 de diciembre llegó al río poco más de la mitad del agua
  neutralizada informada**, entre 44 % y 63 %. El caudal reconstruido se mantiene cerca de 310 L/s,
  mientras el informado sube hasta 650 L/s. El déficit ya está en Túnel Ortiga, junto a la descarga,
  antes de que actúe la pérdida de metales.
- **El PLS del 19 y 20 de diciembre coincide con lo informado.** La calibración paramétrica lo bajaba
  a la mitad porque solo miraba el Mn. Al sumar el Cu, del que el PLS trae mucho, se sostiene el
  volumen informado.
- **Después del 7 de diciembre siguió entrando agua**, unos 30 L/s, de 3 a 4 veces lo informado.
- **El rebalse del 25 de noviembre** aparece como un pulso corto de PLS seguido de agua neutralizada
  que no se informó.

## Qué no permite decir

- El déficit del 30-11 al 07-12 tiene tres explicaciones posibles, y los datos no las separan:
  - el caudal o la concentración informados para esos días están sobreestimados;
  - parte del agua no llegó al cauce;
  - el caudal del río fue mayor que el que admite la calibración.
- El sulfato del agua neutralizada no se midió en el efluente. Se estima con la razón SO4/Mn del río
  en Túnel Ortiga, así que no es una medición independiente del Mn. Las especies independientes son
  el Mn y el Cu.
- Se mantiene el caudal hidráulico de la simulación: el agua que falta cambia la masa, no la
  velocidad del río.
- Son estimaciones del modelo con su incertidumbre, no mediciones de caudal.

## Propuesta para integrarlo en la página

La página actual (`panel/fuentes/metodo.js`, en master) tiene la sección **04 · Descargas** («¿Cómo se
representa la descarga?») y la sección **06 · Ajuste y precisión**. Hay tres opciones, de menos a más
trabajo:

1. **Solo texto en 04.** Un párrafo y tres cifras (`def(...)`) al final de la sección: cuánta agua
   reconstruida frente a informada, el déficit del 30-11 al 07-12 y el PLS del 19 y 20-12. No requiere
   datos nuevos en `datos.json`. Va abajo el texto en los tres idiomas.
2. **Texto y gráfico en 04.** Además, una serie `descarga_reconstruida` en `datos.json`: por bloque, la
   mediana y el rango del 5 % al 95 % de cada tipo de agua. La página la dibuja junto a las barras de
   descarga informada que ya muestra. Es lo que más ayuda a ver el déficit.
3. **Opción 2, y el mapa con la descarga reconstruida.** Simular el río con la descarga reconstruida
   en vez de la paramétrica. Cambia todas las cifras del mapa, así que conviene después de revisar 1 y 2.

Recomiendo la 2. La 1 sirve como primer paso, en una rama propia desde master y con PR, sin tocar
master directamente.

### Texto para la opción 1 (es / en / pt)

**Título del bloque:** ¿Cuánta agua muestra el río? · How much water does the river show? · Quanta água o rio mostra?

> **es.** También se hizo el cálculo al revés: a partir de las mediciones del río se estimó cuánta agua
> tuvo que entrar cada seis horas. Se ajustaron juntos el manganeso, el cobre y el sulfato. Entre el 30
> de noviembre y el 7 de diciembre, el río muestra entre 44 % y 63 % del agua neutralizada informada. El
> derrame de PLS del 19 y 20 de diciembre coincide con lo informado. Después del 7 de diciembre siguió
> entrando cerca de 30 L/s, más de lo informado. Son estimaciones del modelo, no mediciones de caudal.
>
> **en.** The calculation was also run in reverse: river measurements were used to estimate how much
> water entered every six hours. Manganese, copper and sulfate were fitted together. From November 30 to
> December 7 the river shows 44–63% of the reported neutralized water. The December 19–20 PLS spill
> matches the report. After December 7, about 30 L/s kept entering, more than reported. These are model
> estimates, not flow measurements.
>
> **pt.** O cálculo também foi feito ao contrário: a partir das medições do rio estimou-se quanta água
> entrou a cada seis horas. Manganês, cobre e sulfato foram ajustados juntos. De 30 de novembro a 7 de
> dezembro, o rio mostra entre 44% e 63% da água neutralizada informada. O vazamento de PLS de 19 e 20
> de dezembro coincide com o informado. Depois de 7 de dezembro continuaram entrando cerca de 30 L/s,
> mais do que o informado. São estimativas do modelo, não medições de vazão.

**Cifras (`def`):**

| Título | Valor | Nota |
|---|---|---|
| Agua neutralizada, 30-11 al 07-12 | 130 mil m³ | informada: 242 mil m³ |
| PLS, 19 y 20-12 | 78 mil m³ | informado: 70 mil m³ |
| Mn que entró al río | 329 t | rango 268–392 t; informado: 404 t |
