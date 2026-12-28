// Catálogo local. Se conservan las claves de datos, los nombres propios y los valores de los formularios.
(()=>{
'use strict';
const dic={"Cada tramo lleva la última medición de pH aguas arriba, desplazada por el tiempo de viaje. El gris indica que no hay medición reciente o que el tramo queda aguas abajo de Los Almendros.": ["Each reach takes the latest pH measurement upstream, shifted by the travel time. Gray means no recent measurement or a reach downstream of Los Almendros.", "Cada trecho recebe a última medição de pH a montante, deslocada pelo tempo de viagem. O cinza indica que não há medição recente ou que o trecho fica a jusante de Los Almendros."],
"Se usa la última lectura de las 24 horas previas a la hora elegida. La SMA tiene cuatro puntos entre Túnel Ortiga y Junta Molina, y la DGA mide cada 30 minutos en Los Almendros desde el 2 de diciembre. Entre los puntos, cada tramo lleva la medición del punto anterior aguas arriba, desplazada por el tiempo de viaje del agua. Sin lectura reciente, o aguas abajo de Los Almendros, el mapa queda en gris.": ["The latest reading in the 24 hours before the selected time is used. The SMA has four sites between Túnel Ortiga and Junta Molina, and the DGA measures every 30 minutes at Los Almendros since December 2. Between sites, each reach takes the measurement of the previous site upstream, shifted by the water travel time. Without a recent reading, or downstream of Los Almendros, the map stays gray.", "Usa-se a última leitura das 24 horas anteriores à hora escolhida. A SMA tem quatro pontos entre Túnel Ortiga e Junta Molina, e a DGA mede a cada 30 minutos em Los Almendros desde 2 de dezembro. Entre os pontos, cada trecho recebe a medição do ponto anterior a montante, deslocada pelo tempo de viagem da água. Sem leitura recente, ou a jusante de Los Almendros, o mapa fica cinza."],
"La fecha fija la hora de toda la red. El botón ▶︎ hace entrar un pulso por la toma: el círculo lo sigue por el canal y la hora avanza con él, así que el río cambia de color con su escala. El color que deja el pulso en el canal es su máximo en cada tramo respecto de la entrada. El control inferior mueve el pulso a mano. La distancia desde la bocatoma puede incluir el canal matriz y tramos anteriores.": ["The date sets the time for the whole network. The ▶︎ button sends a pulse in through the intake: the circle follows it along the canal and the time advances with it, so the river changes colour on its scale. The colour the pulse leaves on the canal is its peak in each reach relative to the inflow. The lower control moves the pulse by hand. The distance from the intake may include the main canal and earlier reaches.", "A data fixa o horário de toda a rede. O botão ▶︎ faz entrar um pulso pela captação: o círculo o acompanha pelo canal e o horário avança com ele, então o rio muda de cor na sua escala. A cor que o pulso deixa no canal é o seu pico em cada trecho em relação à entrada. O controle inferior move o pulso à mão. A distância desde a captação pode incluir o canal principal e trechos anteriores."], "Simular un pulso": ["Simulate a pulse", "Simular um pulso"], "Diagrama km–tiempo": ["Distance–time diagram", "Diagrama distância–tempo"], "¿Cuándo pasó la contaminación por cada punto del río?": ["When did the contamination pass each point of the river?", "Quando a contaminação passou por cada ponto do rio?"], "Eje horizontal:": ["Horizontal axis:", "Eixo horizontal:"], "fecha y hora, del 25 de noviembre al 22 de diciembre.": ["date and time, from November 25 to December 22.", "data e hora, de 25 de novembro a 22 de dezembro."], "Eje vertical:": ["Vertical axis:", "Eixo vertical:"], "distancia por el río desde la descarga, de Túnel Ortiga (arriba) a Llolleo (abajo).": ["distance along the river from the discharge, from Túnel Ortiga (top) to Llolleo (bottom).", "distância pelo rio desde a descarga, de Túnel Ortiga (em cima) a Llolleo (embaixo)."], "Color:": ["Colour:", "Cor:"], "concentración que estima el modelo, con la misma escala del mapa.": ["concentration estimated by the model, on the same scale as the map.", "concentração estimada pelo modelo, na mesma escala do mapa."], "Cada descarga aparece como una franja diagonal que baja por el río. Mientras más vertical es la franja, más rápido avanza el agua. Si el color se aclara hacia abajo, la concentración disminuye porque el agua se diluye.": ["Each discharge appears as a diagonal band moving down the river. The more vertical the band, the faster the water moves. If the colour fades downstream, the concentration falls because the water is diluted.", "Cada descarga aparece como uma faixa diagonal que desce pelo rio. Quanto mais vertical a faixa, mais rápido a água avança. Se a cor clareia rio abaixo, a concentração diminui porque a água se dilui."], "Los círculos son las muestras de laboratorio de la SMA, con el color del valor medido. La línea blanca marca la hora del mapa. Haz clic en el diagrama para llevar el mapa a esa hora.": ["The circles are SMA laboratory samples, coloured by the measured value. The white line marks the map time. Click the diagram to move the map to that time.", "Os círculos são as amostras de laboratório da SMA, com a cor do valor medido. A linha branca marca o horário do mapa. Clique no diagrama para levar o mapa a esse horário."], "Volver al mapa →": ["Back to the map →", "Voltar ao mapa →"], "Parámetro del diagrama": ["Diagram parameter", "Parâmetro do diagrama"], "Diagrama de distancia por tiempo del parámetro elegido": ["Distance–time diagram of the selected parameter", "Diagrama de distância por tempo do parâmetro escolhido"], "Bocatoma de agua potable": ["Drinking-water intake", "Captação de água potável"], "Ribera sur": ["South bank", "Margem sul"], "Ribera norte": ["North bank", "Margem norte"], "Abastece": ["Supplies", "Abastece"], "Horas sobre 1,2 mg/L": ["Hours above 1.2 mg/L", "Horas acima de 1,2 mg/L"], "Horas sobre 0,6 mg/L": ["Hours above 0.6 mg/L", "Horas acima de 0,6 mg/L"], "Sobre 1,2 mg/L": ["Above 1.2 mg/L", "Acima de 1,2 mg/L"], "Ubicación": ["Location", "Localização"], "Sin confirmar": ["Not confirmed", "Não confirmado"], "San Enrique y, por sus ramales, Los Domínicos": ["San Enrique and, through its branches, Los Domínicos", "San Enrique e, por seus ramais, Los Domínicos"], "Vitacura, por los canales Metropolitano y Conchalí Unificado": ["Vitacura, through the Metropolitano and Conchalí Unificado canals", "Vitacura, pelos canais Metropolitano e Conchalí Unificado"], "Toma unificada Vitacura": ["Vitacura unified intake", "Captação unificada Vitacura"], "DGA, expediente ND-1306-336: «Isla San Enrique, kilómetro 2, camino a Farellones». Coincide con la bocatoma del inventario de la CNR y con OpenStreetMap, y queda a 300 m del punto de la SMA «Aguas arriba planta San Enrique».": ["DGA, file ND-1306-336: “Isla San Enrique, kilometre 2, road to Farellones”. It matches the intake in the CNR inventory and in OpenStreetMap, and lies 300 m from the SMA point “Upstream of the San Enrique plant”.", "DGA, processo ND-1306-336: «Isla San Enrique, quilômetro 2, estrada para Farellones». Coincide com a captação do inventário da CNR e com o OpenStreetMap, e fica a 300 m do ponto da SMA «A montante da estação San Enrique»."], "DGA, derechos de Aguas Cordillera «mediante bocatoma del canal La Dehesa». Ubicada con el inicio del canal en OpenStreetMap; margen de unos 500 m.": ["DGA, Aguas Cordillera rights “through the La Dehesa canal intake”. Located at the start of the canal in OpenStreetMap; margin of about 500 m.", "DGA, direitos da Aguas Cordillera «mediante a captação do canal La Dehesa». Localizada no início do canal no OpenStreetMap; margem de cerca de 500 m."], "DGA, derechos de Aguas Cordillera «a través de la bocatoma canal Vitacura». Ubicación del inventario de la CNR.": ["DGA, Aguas Cordillera rights “through the Vitacura canal intake”. Location from the CNR inventory.", "DGA, direitos da Aguas Cordillera «através da captação do canal Vitacura». Localização do inventário da CNR."], "DGA, expediente ND-1306-335: «al final de la Av. Escrivá de Balaguer y calle San Damián». Ubicada en esa esquina con OpenStreetMap; margen de unos 150 m.": ["DGA, file ND-1306-335: “at the end of Av. Escrivá de Balaguer and calle San Damián”. Placed at that corner using OpenStreetMap; margin of about 150 m.", "DGA, processo ND-1306-335: «no final da Av. Escrivá de Balaguer com a rua San Damián». Localizada nessa esquina com o OpenStreetMap; margem de cerca de 150 m."], "Manganeso total del modelo. El rango corresponde a las simulaciones entre los percentiles 5 y 95.": ["Model total manganese. The range covers the simulations between the 5th and 95th percentiles.", "Manganês total do modelo. O intervalo corresponde às simulações entre os percentis 5 e 95."], "1,2 mg/L es el máximo que, según la prensa, pueden tratar las plantas, y 0,6 mg/L la condición informada para reanudar la captación. Ninguno es una norma, y ambos se refieren al manganeso disuelto, que durante el pulso del 20 de diciembre fue menos de la mitad del total.": ["1.2 mg/L is the maximum the plants can treat, according to the press, and 0.6 mg/L the reported condition for resuming intake. Neither is a standard, and both refer to dissolved manganese, which during the 20 December pulse was less than half of the total.", "1,2 mg/L é o máximo que, segundo a imprensa, as estações conseguem tratar, e 0,6 mg/L a condição informada para retomar a captação. Nenhum dos dois é uma norma, e ambos se referem ao manganês dissolvido, que durante o pulso de 20 de dezembro foi menos da metade do total."], "¿Dónde captan las plantas de agua potable del Mapocho?": ["Where do the Mapocho drinking-water plants take their water?", "Onde captam as estações de água potável do Mapocho?"], "Aguas Cordillera detuvo 6 de sus 8 plantas de agua potable a fines de noviembre. Sus bocatomas en el Mapocho se ubicaron cruzando tres fuentes: el registro de derechos de aprovechamiento de la DGA, que describe cada punto de captación; el inventario de canales de la CNR; y OpenStreetMap. Son El Bollo (km 38,5), que abastece San Enrique y, por sus ramales, Los Domínicos; La Dehesa (km 39,8); la toma unificada de Vitacura (km 42,6), que lleva el agua de los canales Metropolitano y Conchalí Unificado a la planta Vitacura; y Lo Gallo (km 43,9). El Bollo queda a 300 m del punto de la SMA «Aguas arriba planta San Enrique», donde el modelo reproduce las muestras del 17 al 20 de diciembre.": ["Aguas Cordillera shut down 6 of its 8 drinking-water plants at the end of November. Their intakes on the Mapocho were located by cross-checking three sources: the DGA water-rights register, which describes each point of intake; the CNR canal inventory; and OpenStreetMap. They are El Bollo (km 38.5), which supplies San Enrique and, through its branches, Los Domínicos; La Dehesa (km 39.8); the Vitacura unified intake (km 42.6), which carries the water of the Metropolitano and Conchalí Unificado canals to the Vitacura plant; and Lo Gallo (km 43.9). El Bollo lies 300 m from the SMA point “Upstream of the San Enrique plant”, where the model reproduces the samples of 17 to 20 December.", "A Aguas Cordillera parou 6 de suas 8 estações de água potável no fim de novembro. Suas captações no Mapocho foram localizadas cruzando três fontes: o registro de direitos de uso da DGA, que descreve cada ponto de captação; o inventário de canais da CNR; e o OpenStreetMap. São El Bollo (km 38,5), que abastece San Enrique e, por seus ramais, Los Domínicos; La Dehesa (km 39,8); a captação unificada de Vitacura (km 42,6), que leva a água dos canais Metropolitano e Conchalí Unificado à estação Vitacura; e Lo Gallo (km 43,9). El Bollo fica a 300 m do ponto da SMA «A montante da estação San Enrique», onde o modelo reproduz as amostras de 17 a 20 de dezembro."], "Aguas Cordillera también tiene derechos en el estero El Arrayán, en los canales La Poza y El Arrayán. Esas tomas captan agua del estero, aguas arriba de su junta con el Mapocho, y el derrame no las alcanzó. Las plantas Las Vizcachas y La Florida captan del Maipo, aguas arriba de la confluencia.": ["Aguas Cordillera also holds rights on the El Arrayán stream, in the La Poza and El Arrayán canals. Those intakes take water from the stream, upstream of its junction with the Mapocho, and the spill did not reach them. The Las Vizcachas and La Florida plants take water from the Maipo, upstream of the confluence.", "A Aguas Cordillera também tem direitos no córrego El Arrayán, nos canais La Poza e El Arrayán. Essas captações tomam água do córrego, a montante da sua junção com o Mapocho, e o derramamento não as alcançou. As estações Las Vizcachas e La Florida captam do Maipo, a montante da confluência."], "Las horas sobre 1,2 mg/L, el máximo que según la prensa pueden tratar las plantas, y sobre 0,6 mg/L, la condición informada para reanudar la captación, se cuentan con el manganeso total del modelo. Ninguno de los dos valores es una norma, y ambos se refieren al manganeso disuelto. Se usa el punto de captación, que puede estar a varios kilómetros de la planta.": ["Hours above 1.2 mg/L, the maximum the plants can treat according to the press, and above 0.6 mg/L, the reported condition for resuming intake, are counted with the model's total manganese. Neither value is a standard, and both refer to dissolved manganese. The intake point is used, which can be several kilometres from the plant.", "As horas acima de 1,2 mg/L, o máximo que segundo a imprensa as estações conseguem tratar, e acima de 0,6 mg/L, a condição informada para retomar a captação, são contadas com o manganês total do modelo. Nenhum dos dois valores é uma norma, e ambos se referem ao manganês dissolvido. Usa-se o ponto de captação, que pode ficar a vários quilômetros da estação."], "NCh 1333 bebida animal (NCh 409)": ["NCh 1333 livestock drinking (NCh 409)", "NCh 1333 dessedentação animal (NCh 409)"], "abrevadero": ["livestock watering", "dessedentação animal"], "bocatomas tuvieron el río sobre la norma de riego": ["intakes had the river above the irrigation standard", "captações tiveram o rio acima da norma de irrigação"], "Mediana:": ["Median:", "Mediana:"], "Horas sobre la norma y el nivel previo": ["Hours above the standard and the prior level", "Horas acima da norma e do nível anterior"], "y sobre el doble de su nivel previo al derrame al menos una hora.": ["and above twice its pre-spill level for at least one hour.", "e acima do dobro do seu nível anterior ao derramamento por pelo menos uma hora."], "de 665.": ["of 665.", "de 665."], "La cifra al mar depende casi por completo de cuánto manganeso pierde el río aguas abajo de Junta Molina (km 29), donde termina la calibración. El modelo aplica ahí la misma pérdida que más arriba, pero ningún dato la confirma: con un 30 % de esa pérdida llegarían unas 230 toneladas; con un 10 %, unas 380, y sin pérdida, unas 490. Las cinco mediciones independientes aguas abajo no lo resuelven: el sesgo del modelo es menor con la pérdida actual (×1,87, contra ×2,55 sin pérdida), pero su forma a lo largo del río calza mejor con una pérdida baja. Tampoco hay mediciones en la desembocadura ni en el mar.": ["The amount reaching the ocean depends almost entirely on how much manganese the river loses downstream of Junta Molina (km 29), where the calibration ends. The model applies the same loss there as upstream, but no data confirm it: with 30% of that loss about 230 tonnes would arrive; with 10%, about 380; and with no loss, about 490. The five independent measurements downstream do not settle it: the model’s bias is smallest with the current loss (×1.87, against ×2.55 with no loss), but its shape along the river fits a low loss better. There are no measurements at the river mouth or in the ocean either.", "A quantidade que chega ao mar depende quase inteiramente de quanto manganês o rio perde a jusante da Junta Molina (km 29), onde termina a calibração. O modelo aplica ali a mesma perda que mais acima, mas nenhum dado a confirma: com 30 % dessa perda chegariam cerca de 230 toneladas; com 10 %, cerca de 380; e sem perda, cerca de 490. As cinco medições independentes a jusante não resolvem a questão: o viés do modelo é menor com a perda atual (×1,87, contra ×2,55 sem perda), mas sua forma ao longo do rio se ajusta melhor a uma perda baixa. Também não há medições na foz nem no mar."],
"Solución ácida y agua neutralizada, con caudal decreciente": ["Acidic solution and neutralized water, with a decreasing flow", "Solução ácida e água neutralizada, com vazão decrescente"], "Mediana": ["Median", "Mediana"], "Rango probable, con el error del modelo": ["Likely range, including model error", "Faixa provável, com o erro do modelo"], "Mediana de las 100 simulaciones": ["Median of the 100 simulations", "Mediana das 100 simulações"], "rango probable, con el error del modelo": ["likely range, including model error", "faixa provável, com o erro do modelo"], "intervalo de las 100 simulaciones seleccionadas": ["range of the 100 selected simulations", "intervalo das 100 simulações selecionadas"], "mediana": ["median", "mediana"], "La cifra principal es la mediana de las 100 simulaciones que mejor se ajustaron a las mediciones. El rango probable suma a la dispersión de esas simulaciones el error del modelo: 132 de las 145 mediciones de manganeso caen dentro.": ["The main figure is the median of the 100 simulations that best fit the measurements. The likely range adds the model error to the spread of those simulations: 132 of the 145 manganese measurements fall inside.", "O número principal é a mediana das 100 simulações que melhor se ajustaram às medições. A faixa provável soma o erro do modelo à dispersão dessas simulações: 132 das 145 medições de manganês ficam dentro."], "Rango probable, con el error del modelo: de 1,11 a 10,5 mg/L.": ["Likely range, including model error: 1,11 to 10,5 mg/L.", "Faixa provável, com o erro do modelo: de 1,11 a 10,5 mg/L."], "Entre las 14:00 y las 23:51 del 20 de diciembre no hay balance de la empresa y el modelo supone una descarga que baja hasta detenerse, con un promedio de 249 L/s. Con ese supuesto calcula en Los Almendros un promedio de 26,3 mg/L desde las 17:00 del día 20 hasta las 10:00 del 21. A partir de la conductividad que midió la DGA se estiman 19,6 mg/L para las mismas horas, una diferencia menor que el error típico del modelo. Los máximos que aparecen después en Las Mercedes, el Maipo y el mar dependen de ese supuesto. Según el reporte del 20 de diciembre, desde las 02:07 la solución ácida bajó a unos 100 L/s, más 50 de agua neutralizada, pero son cifras preliminares que no cuadran con el volumen del balance salvo que el caudal haya vuelto a subir, y no están en el modelo.": ["There is no company balance between 14:00 and 23:51 on December 20, and the model assumes a discharge that tapers off until it stops, averaging 249 L/s. With that assumption it calculates an average of 26,3 mg/L at Los Almendros from 17:00 on the 20th to 10:00 on the 21st. The conductivity measured by the DGA gives an estimate of 19,6 mg/L for the same hours, a gap smaller than the model's typical error. The later peaks at Las Mercedes, the Maipo and the sea depend on that assumption. According to the December 20 report, from 02:07 the acidic solution dropped to about 100 L/s, plus 50 of neutralized water, but these preliminary figures do not match the balance volume unless the flow rose again, and they are not in the model.", "Entre as 14:00 e as 23:51 de 20 de dezembro não há balanço da empresa e o modelo supõe um despejo que diminui até parar, com média de 249 L/s. Com essa hipótese, calcula em Los Almendros uma média de 26,3 mg/L das 17:00 do dia 20 até as 10:00 do dia 21. A partir da condutividade medida pela DGA, estimam-se 19,6 mg/L para as mesmas horas, uma diferença menor que o erro típico do modelo. Os máximos que aparecem depois em Las Mercedes, no Maipo e no mar dependem dessa hipótese. Segundo o relatório de 20 de dezembro, a partir das 02:07 a solução ácida caiu para cerca de 100 L/s, mais 50 de água neutralizada, mas são números preliminares que não batem com o volume do balanço, a menos que a vazão tenha voltado a subir, e não estão no modelo."], "El máximo simulado depende de un supuesto.": ["The simulated peak depends on an assumption.", "O máximo simulado depende de uma hipótese."], "El rango probable abarca 132 de las 145 mediciones de manganeso (91 %), pero en Junta Molina la mediana queda en ×0,61 de lo medido: cerca de 40 mg/L contra unos 95 medidos el 19 y el 20 de diciembre.": ["The likely range holds 132 of the 145 manganese measurements (91 %), but at Junta Molina the median is ×0,61 of what was measured: about 40 mg/L against some 95 measured on December 19 and 20.", "A faixa provável inclui 132 das 145 medições de manganês (91 %), mas em Junta Molina a mediana fica em ×0,61 do medido: cerca de 40 mg/L contra uns 95 medidos em 19 e 20 de dezembro."], "En Junta Molina la mediana queda baja.": ["At Junta Molina the median runs low.", "Em Junta Molina a mediana fica baixa."], "Simulación representativa": ["Representative simulation", "Simulação representativa"], "La hora del primer derrame la fija la cronología, no el ajuste.": ["The timing of the first spill comes from the chronology, not from the fit.", "O horário do primeiro derrame vem da cronologia, não do ajuste."], "Una versión anterior la situaba el 24 de noviembre a las 20:15, porque el rango de búsqueda empezaba ahí y el mejor ajuste se iba a ese borde. Según la SMA, la solución ácida superó el muro de contención a las 03:40 del 25, tras la falla eléctrica de las 02:24, y según la empresa el rebalse terminó a las 06:50. El modelo usa ese intervalo fijo y solo calibra el volumen, entre 1.000 y 8.500 m³. Con esa hora, el frente llega a Junta Molina hacia las 09:30, después de la muestra limpia de las 08:35.": ["An earlier version placed it on November 24 at 20:15, because the search range started there and the best fit drifted to that edge. According to the SMA, the acidic solution overtopped the containment wall at 03:40 on the 25th, after the 02:24 power failure, and according to the company the overflow ended at 06:50. The model uses that fixed interval and only calibrates the volume, between 1.000 and 8.500 m³. With that timing, the front reaches Junta Molina around 09:30, after the clean sample at 08:35.", "Uma versão anterior o situava em 24 de novembro às 20:15, porque a faixa de busca começava ali e o melhor ajuste ia para essa borda. Segundo a SMA, a solução ácida superou o muro de contenção às 03:40 do dia 25, após a falha elétrica das 02:24, e segundo a empresa o transbordamento terminou às 06:50. O modelo usa esse intervalo fixo e só calibra o volume, entre 1.000 e 8.500 m³. Com esse horário, a frente chega a Junta Molina por volta das 09:30, depois da amostra limpa das 08:35."], "Solución ácida sin neutralizar (381 L/s, 27.432 m³) y agua neutralizada (70 L/s, 5.040 m³)": ["Untreated acidic solution (381 L/s, 27.432 m³) and neutralized water (70 L/s, 5.040 m³)", "Solução ácida sem neutralizar (381 L/s, 27.432 m³) e água neutralizada (70 L/s, 5.040 m³)"], /* pestaña del simulador y bloques de riosim */ "Las líneas punteadas representan canales. En el resumen, su color supone que la captación siguió abierta y solo está calculado para el manganeso. El violeta indica que no hay estimación. En la simulación local de Canales la rampa es la misma, aplicada a cuánto queda de la concentración inicial.": ["The dashed lines are canals. In the summary their colour assumes the intake stayed open, and it is computed for manganese only. Purple means there is no estimate. In the local simulation under Canals the ramp is the same one, applied to how much of the initial concentration is left.", "As linhas tracejadas são canais. No resumo, sua cor supõe que a captação continuou aberta e é calculada apenas para o manganês. O violeta indica que não há estimativa. Na simulação local de Canais a rampa é a mesma, aplicada a quanto resta da concentração inicial."], "La escala es continua y va de la décima parte del límite de riego a cien veces el límite, en escala logarítmica: el color dice cuántas veces la norma, no una cifra suelta. El verde es agua bajo la referencia; desde el límite pasa por el ocre y el rojo hasta el magenta, cien veces por encima. La marca sobre la barra señala el límite mismo.": ["The scale is continuous and runs from a tenth of the irrigation limit to a hundred times the limit, on a logarithmic scale: the colour says how many times the standard, not a bare figure. Green is water below the reference; from the limit it runs through ochre and red to magenta, a hundred times above it. The tick on the bar marks the limit itself.", "A escala é contínua e vai de um décimo do limite de irrigação a cem vezes o limite, em escala logarítmica: a cor diz quantas vezes a norma, e não um número solto. O verde é água abaixo da referência; a partir do limite passa pelo ocre e pelo vermelho até o magenta, cem vezes acima. A marca sobre a barra assinala o próprio limite."], "La línea continua muestra el parámetro elegido, simulado en el río a la hora que marque el reloj. El color de un parámetro no dice nada de los otros ni permite determinar si el agua es potable o apta para riego.": ["The solid line shows the parameter you choose, simulated in the river at the time on the clock. The colour of one parameter says nothing about the others, and does not establish whether the water is drinkable or fit for irrigation.", "A linha contínua mostra o parâmetro escolhido, simulado no rio na hora marcada pelo relógio. A cor de um parâmetro nada diz sobre os outros nem permite determinar se a água é potável ou própria para irrigação."], "Parámetro que muestra el mapa": ["Parameter shown on the map", "Parâmetro exibido no mapa"], "Cobre estimado": ["Estimated copper", "Cobre estimado"], "pH estimado": ["Estimated pH", "pH estimado"], "Sulfato estimado": ["Estimated sulfate", "Sulfato estimado"], "Banda de riego": ["Irrigation band", "Faixa de irrigação"], "Referencia para riego": ["Irrigation reference", "Referência para irrigação"], "Dentro de la banda de riego": ["Within the irrigation band", "Dentro da faixa de irrigação"], "Los canales y el mar solo están calculados para el manganeso.": ["Canals and the sea are computed for manganese only.", "Os canais e o mar são calculados apenas para o manganês."], "Mínimo simulado": ["Simulated minimum", "Mínimo simulado"], "Mínimo medido · SMA": ["Measured minimum · SMA", "Mínimo medido · SMA"], "Los colores muestran lo que estima el modelo en el río, para el parámetro que elijas.": ["The colours show what the model estimates in the river, for the parameter you choose.", "As cores mostram o que o modelo estima no rio, para o parâmetro que você escolher."], "La DGA midió pH, conductividad y caudal. Lo que muestra el mapa es una estimación.": ["The DGA measured pH, conductivity and flow. What the map shows is an estimate.", "A DGA mediu pH, condutividade e vazão. O que o mapa mostra é uma estimativa."], "En este punto no hay muestras del derrame en la serie de la SMA.": ["At this point the SMA series holds no samples from the spill.", "Neste ponto a série da SMA não tem amostras do derrame."], "¿Cuánto del metal viaja disuelto?": ["How much of the metal travels dissolved?", "Quanto do metal viaja dissolvido?"], "El laboratorio analizó dos veces cada frasco: el metal total y el que pasa por un filtro, que es el que está disuelto en el agua. La diferencia es el metal que viaja pegado a las partículas en suspensión, y determina adónde va a parar: lo disuelto sigue el agua y lo particulado tiende a decantar en el fondo del río. Los dos metales se comportan al revés, pero no como cabría esperar. Lo primero que se mira es si el metal se va pegando a las partículas a lo largo del río, y la respuesta es que no: ni el manganeso ni el cobre cambian su reparto con la distancia, que ya es el mismo en el primer kilómetro bajo la descarga y sigue igual 29 km más abajo. Lo que manda en el cobre es el pH. En agua ácida, por debajo de 5, viaja disuelto el 87 %; entre 5 y 6,5, solo el 40 %. El manganeso no responde al pH en el rango medido y se mantiene cerca del 90 % disuelto en todo el recorrido. Por eso en la junta con el Molina, donde el agua deja de ser ácida, el cobre disuelto baja a un tercio.": ["The laboratory analysed each bottle twice: the total metal and the part that goes through a filter, which is what is dissolved in the water. The difference is the metal travelling attached to suspended particles, and it decides where it ends up: the dissolved part follows the water and the particulate part tends to settle on the river bed. The two metals behave in opposite ways, but not as one would expect. The first thing to check is whether the metal attaches to particles along the river, and the answer is no: neither manganese nor copper changes its split with distance, which is already the same in the first kilometre below the discharge and unchanged 29 km downstream. What governs copper is pH. In acidic water, below 5, 87 % travels dissolved; between 5 and 6.5, only 40 %. Manganese does not respond to pH over the measured range and stays near 90 % dissolved throughout. That is why at the confluence with the Molina, where the water stops being acidic, dissolved copper drops to a third.", "O laboratório analisou cada frasco duas vezes: o metal total e a parte que passa por um filtro, que é a dissolvida na água. A diferença é o metal que viaja aderido às partículas em suspensão, e define aonde ele vai parar: o dissolvido segue a água e o particulado tende a decantar no fundo do rio. Os dois metais se comportam ao contrário. A primeira coisa que se verifica é se o metal adere às partículas ao longo do rio, e a resposta é não: nem o manganês nem o cobre mudam sua repartição com a distância, que já é a mesma no primeiro quilômetro abaixo da descarga e continua igual 29 km adiante. O que manda no cobre é o pH. Em água ácida, abaixo de 5, viaja dissolvido 87 %; entre 5 e 6,5, apenas 40 %. O manganês não responde ao pH na faixa medida e permanece perto de 90 % dissolvido em todo o percurso. Por isso, na confluência com o Molina, onde a água deixa de ser ácida, o cobre dissolvido cai a um terço."], "Cada fila compara las dos fracciones del mismo frasco y la misma hora. En conjunto son 189 pares para el manganeso, con una mediana del 90 % disuelto, y 78 para el cobre, con un 56 %. El modelo transporta una sola especie y se ajusta contra el total, que es lo que la autoridad publica y lo que compara el resto de este informe; para leer sus cifras como fracción disuelta hay que aplicar estas proporciones. Que el cobre viaje mayoritariamente en las partículas también explica por qué el modelo lo reproduce peor que el manganeso: trata como una pérdida gradual algo que en el río es un cambio de fase. El reparto por pH está bien medido (62 parejas, correlación −0,81, con la mitad del cobre fuera de la disolución en pH 5,43) y el modelo ya calcula un pH, así que podría predecir la fracción disuelta en vez de suponerla. No se hace, y conviene decir por qué: el pH simulado queda una unidad por encima del medido, y como el reparto cambia muy rápido con el pH, usarlo empeora la predicción trece veces respecto de aplicar la fracción constante. Ajustar el reparto contra el pH del propio modelo tampoco sirve: el ajuste se aplana hasta quedar en una constante, que es la forma que tienen los datos de decir que ese pH no lleva información sobre el cobre. Queda como motivo concreto para mejorar la química ácida, que hoy solo cuenta el H⁺ libre.": ["Each row compares the two fractions of the same bottle at the same time. Altogether there are 189 pairs for manganese, with a median of 90 % dissolved, and 78 for copper, with 56 %. The model transports a single species and is fitted against the total, which is what the authority publishes and what the rest of this report compares; to read its figures as the dissolved fraction these proportions have to be applied. That copper travels mostly on the particles also explains why the model reproduces it worse than manganese: it treats as a gradual loss what in the river is a change of phase. The pH split is well measured —62 pairs, correlation −0.81, with half the copper out of solution at pH 5.43— and the model already computes a pH, so it could predict the dissolved fraction instead of assuming it. It does not, and it is worth saying why: the simulated pH sits one unit above the measured one, and because the split changes so fast with pH, using it makes the prediction thirteen times worse than applying the constant fraction. Fitting the split against the model's own pH does not help either: the fit flattens into a constant, which is the data's way of saying that this pH carries no information about copper. It stands as a concrete reason to improve the acid chemistry, which today counts only free H⁺.", "Cada linha compara as duas frações do mesmo frasco e do mesmo horário. No total são 189 pares para o manganês, com mediana de 90 % dissolvido, e 78 para o cobre, com 56 %. O modelo transporta uma única espécie e é ajustado contra o total, que é o que a autoridade publica e o que o restante deste relatório compara; para ler seus números como fração dissolvida é preciso aplicar estas proporções. Que o cobre viaje majoritariamente nas partículas também explica por que o modelo o reproduz pior que o manganês: trata como perda gradual algo que no rio é uma mudança de fase. A repartição por pH está bem medida —62 pares, correlação −0,81, com metade do cobre fora da solução em pH 5,43— e o modelo já calcula um pH, portanto poderia prever a fração dissolvida em vez de supô-la. Não o faz, e convém dizer por quê: o pH simulado fica uma unidade acima do medido e, como a repartição muda muito rápido com o pH, usá-lo piora a previsão treze vezes em relação a aplicar a fração constante. Ajustar a repartição contra o pH do próprio modelo também não serve: o ajuste se achata até virar uma constante, que é a forma de os dados dizerem que esse pH não carrega informação sobre o cobre. Fica como motivo concreto para melhorar a química ácida, que hoje só conta o H⁺ livre."], "Pares de muestras": ["Sample pairs", "Pares de amostras"], "Disuelto, mediana": ["Dissolved, median", "Dissolvido, mediana"], "Rango habitual": ["Usual range", "Intervalo habitual"], "Metal": ["Metal", "Metal"], "Evento real 24-11 → 22-12 (calibrado)": ["Actual event 24-11 → 22-12 (calibrated)", "Evento real 24-11 → 22-12 (calibrado)"], "Agua «neutralizada» (27-11 a 07-12)": ["«Neutralised» water (27-11 to 07-12)", "Água «neutralizada» (27-11 a 07-12)"], "Máximo de la descarga (después del 02-12)": ["Peak of the discharge (after 02-12)", "Máximo da descarga (depois de 02-12)"], "PLS sin neutralizar (19-12)": ["Untreated leach solution (19-12)", "Solução lixiviante sem neutralizar (19-12)"], "Descarga": ["Discharge", "Descarga"], "serie": ["series", "série"], "Simulador": ["Simulator", "Simulador"], "Simulador: ¿y si la descarga hubiera sido distinta?": ["Simulator: what if the discharge had been different?", "Simulador: e se a descarga tivesse sido diferente?"], "El modelo de transporte que está detrás de las cifras de este panel se puede correr aquí mismo con otros valores: el caudal y la composición de la descarga, los caudales de cada afluente y las horas a simular. El episodio «Evento real» reconstruye el derrame tal como ocurrió, con la descarga informada a la SMA más la no informada que estimó la calibración; los demás son hipotéticos. Todo se calcula en el navegador, sin enviar nada a ningún servidor.": ["The transport model behind the figures in this report can be run here with different values: the flow and composition of the discharge, the flow of each tributary and the hours to simulate. The «Actual event» episode reconstructs the spill as it happened, with the discharge reported to the SMA plus the unreported one estimated by the calibration; the others are hypothetical. Everything is computed in your browser, with nothing sent to any server.", "O modelo de transporte por trás dos números deste painel pode ser executado aqui com outros valores: a vazão e a composição da descarga, as vazões de cada afluente e as horas a simular. O episódio «Evento real» reconstrói o derrame tal como ocorreu, com a descarga informada à SMA mais a não informada estimada pela calibração; os demais são hipotéticos. Tudo é calculado no navegador, sem enviar nada a nenhum servidor."], "Episodio": ["Episode", "Episódio"], "Descarga en el estero San Francisco": ["Discharge into the San Francisco creek", "Descarga no córrego San Francisco"], "Caudales del río (m³/s)": ["River flows (m³/s)", "Vazões do rio (m³/s)"], "Horas a simular": ["Hours to simulate", "Horas a simular"], "Entre 6 y 240 horas.": ["Between 6 and 240 hours.", "Entre 6 e 240 horas."], "Duración": ["Duration", "Duração"], "pH de la descarga": ["pH of the discharge", "pH da descarga"], "Acidez extra": ["Extra acidity", "Acidez extra"], "sin acidez adicional": ["no additional acidity", "sem acidez adicional"], "publicado": ["published", "publicado"], "supuesto": ["assumed", "suposto"], "sin dato": ["no data", "sem dado"], "calibrado": ["calibrated", "calibrado"], "tu valor": ["your value", "seu valor"], "serie horaria: lo informado a la SMA × el factor calibrado, más lo no informado estimado": ["hourly series: what was reported to the SMA × the calibrated factor, plus the estimated unreported discharge", "série horária: o informado à SMA × o fator calibrado, mais o não informado estimado"], "muestra diaria del efluente o del PLS vigente en cada momento": ["daily sample of the effluent or of the leach solution in force at each moment", "amostra diária do efluente ou da solução lixiviante vigente em cada momento"], "Reconstrucción del evento con una sola simulación, la más parecida a la mediana de las 100 que mejor se ajustaron. Los caudales del río se pueden cambiar.": ["Reconstruction of the event with a single simulation, the one closest to the median of the 100 best fits. The river flows can be changed.", "Reconstrução do evento com uma única simulação, a mais parecida com a mediana das 100 que melhor se ajustaram. As vazões do rio podem ser alteradas."], "Escenario hipotético: una descarga constante desde la hora 0, sobre el río calibrado. Al cambiar cualquier valor pasa a ser tuyo.": ["Hypothetical scenario: a constant discharge from hour 0, over the calibrated river. Changing any value makes it yours.", "Cenário hipotético: uma descarga constante desde a hora 0, sobre o rio calibrado. Ao alterar qualquer valor, ele passa a ser seu."], "Frente sobre": ["Front above", "Frente acima de"], "ninguno": ["none", "nenhum"], "que ya llegó al mar": ["that has already reached the sea", "que já chegou ao mar"], "Momento": ["Time", "Momento"], "Calculado en": ["Computed in", "Calculado em"], "paso de tiempo": ["time step", "passo de tempo"], "Concentración en los puntos de control": ["Concentration at the control points", "Concentração nos pontos de controle"], "Escala logarítmica. La línea vertical marca el momento que muestra el mapa.": ["Logarithmic scale. The vertical line marks the moment shown on the map.", "Escala logarítmica. A linha vertical marca o momento mostrado no mapa."], "pH calculado desde la alcalinidad y el carbono inorgánico disuelto.": ["pH computed from alkalinity and dissolved inorganic carbon.", "pH calculado a partir da alcalinidade e do carbono inorgânico dissolvido."], "Descargar un video de esta vista": ["Download a video of this view", "Baixar um vídeo desta vista"], "Grabar y descargar": ["Record and download", "Gravar e baixar"], "Grabando": ["Recording", "Gravando"], "cuadros; mantén esta pestaña visible.": ["frames; keep this tab visible.", "quadros; mantenha esta aba visível."], "Se descargará en": ["It will download as", "Será baixado em"], "con el episodio, el parámetro y la referencia que tengas elegidos. Mantén la pestaña visible mientras graba.": ["with the episode, parameter and reference you have selected. Keep the tab visible while it records.", "com o episódio, o parâmetro e a referência que você escolheu. Mantenha a aba visível enquanto grava."], "Se graba con el episodio, el parámetro y la referencia que tengas elegidos. Mantén la pestaña visible mientras graba.": ["It records with the episode, parameter and reference you have selected. Keep the tab visible while it records.", "Grava com o episódio, o parâmetro e a referência que você escolheu. Mantenha a aba visível enquanto grava."], "Este navegador no permite grabar video.": ["This browser cannot record video.", "Este navegador não permite gravar vídeo."], "Mapa de la cuenca con el río coloreado según la concentración simulada": ["Map of the basin with the river coloured by the simulated concentration", "Mapa da bacia com o rio colorido conforme a concentração simulada"], "Momento de la simulación": ["Moment of the simulation", "Momento da simulação"], "Elegir episodio": ["Choose an episode", "Escolher episódio"], "Elegir parámetro": ["Choose a parameter", "Escolher parâmetro"], "Serie simulada en los puntos de control": ["Simulated series at the control points", "Série simulada nos pontos de controle"], "¿Acierta el modelo donde nadie lo calibró?": ["Is the model right where nobody calibrated it?", "O modelo acerta onde ninguém o calibrou?"], "El ajuste del modelo usa cinco puntos con muestras de laboratorio entregadas a la SMA; el último está en la junta con el Molina, en el kilómetro 29. Más abajo el modelo extrapola, y ese tramo —el que pasa por Santiago y llega al mar— es el que nadie verificó. Las cinco mediciones que se conocen más abajo no entraron en el ajuste, así que sirven de prueba independiente: ninguna hora de muestreo fue informada, de modo que el modelo se resume sobre el día entero.": ["The model is fitted with five points sampled by a laboratory and reported to the SMA; the last one is at the confluence with the Molina, at kilometre 29. Below that the model extrapolates, and that reach —the one crossing Santiago and reaching the sea— is the one nobody verified. The five measurements known further downstream were not part of the fit, so they work as an independent test: none of them reports the sampling time, so the model is summarised over the whole day.", "O ajuste do modelo usa cinco pontos com amostras de laboratório entregues à SMA; o último está na confluência com o Molina, no quilômetro 29. Abaixo disso o modelo extrapola, e esse trecho —o que atravessa Santiago e chega ao mar— é o que ninguém verificou. As cinco medições conhecidas mais abaixo não entraram no ajuste, portanto servem de prova independente: nenhuma informa a hora da amostra, de modo que o modelo é resumido sobre o dia inteiro."], "Frente a estas cinco mediciones, el modelo tiene un sesgo de ×1,10 y un error típico de ×1,49, con mediciones que llegan hasta 62 kilómetros más abajo de la junta. Ninguna nota informó la hora, así que la columna del modelo es el máximo del día, y eso lo empuja hacia arriba. El caso más desviado es la muestra más temprana: en ese momento pasa el frente de la contaminación y un error de pocas horas cambia mucho el resultado. La más lejana, en la bocatoma del canal Las Mercedes, queda bajo lo medido, igual que las muestras de la DGA en otros canales el 7 y el 9 de diciembre. Ese déficit viene de río arriba, porque en Los Almendros el modelo ya queda bajo el manganeso que se estima desde la conductividad. En la simulación el agua contaminada deja de llegar de golpe la noche del 6 de diciembre, mientras que en el río bajó de a poco y siguió alta los días siguientes. La dilución no lo explica: el caudal del modelo en el puente Rinconada de Maipú coincide con el que mide la DGA. Tampoco es un asunto de fracciones, porque el modelo se ajusta contra el manganeso total de la SMA, igual que lo medido aquí. En las 160 muestras con las dos fracciones medidas, la disuelta es el 90 % de la total. Y el riego no cambia la concentración del río: un canal se lleva agua y metal en la misma proporción, así que solo baja la masa que llega al mar.": ["Against these five measurements, the model has a bias of ×1,10 and a typical error of ×1,49, with measurements reaching up to 62 kilometres below the junction. No report gave the time, so the model column is the daily maximum, which pushes it upwards. The worst case is the earliest sample: the contamination front is going by at that moment and an error of a few hours changes the result a great deal. The farthest one, at the intake of the Las Mercedes canal, falls below the measurement, as do the DGA samples at other canals on December 7 and 9. That shortfall comes from upstream, because at Los Almendros the model is already below the manganese estimated from conductivity. In the simulation the contaminated water stops arriving abruptly on the night of December 6, while in the river it fell gradually and stayed high in the following days. Dilution does not explain it: the model flow at the Rinconada de Maipú bridge matches the DGA gauge. Nor is it a matter of fractions, because the model is fitted against the SMA's total manganese, like what is measured here. In the 160 samples with both fractions measured, the dissolved one is 90 % of the total. And irrigation does not change the concentration in the river: a canal takes water and metal in the same proportion, so it only lowers the mass reaching the sea.", "Frente a estas cinco medições, o modelo tem um viés de ×1,10 e um erro típico de ×1,49, com medições que chegam até 62 quilômetros abaixo da junção. Nenhuma notícia informou a hora, então a coluna do modelo é o máximo do dia, e isso o empurra para cima. O caso mais desviado é a amostra mais antiga: nesse momento passa a frente da contaminação e um erro de poucas horas muda muito o resultado. A mais distante, na tomada do canal Las Mercedes, fica abaixo do medido, assim como as amostras da DGA em outros canais em 7 e 9 de dezembro. Esse déficit vem de rio acima, porque em Los Almendros o modelo já fica abaixo do manganês estimado a partir da condutividade. Na simulação a água contaminada deixa de chegar de repente na noite de 6 de dezembro, enquanto no rio ela baixou aos poucos e seguiu alta nos dias seguintes. A diluição não o explica: a vazão do modelo na ponte Rinconada de Maipú coincide com a que a DGA mede. Também não é uma questão de frações, porque o modelo é ajustado contra o manganês total da SMA, igual ao medido aqui. Nas 160 amostras com as duas frações medidas, a dissolvida é 90 % da total. E a irrigação não muda a concentração do rio: um canal leva água e metal na mesma proporção, então só baixa a massa que chega ao mar."], "Medido (mg/L)": ["Measured (mg/L)", "Medido (mg/L)"], "Modelo (rango)": ["Model (range)", "Modelo (intervalo)"], "Modelo / medido": ["Model / measured", "Modelo / medido"], "Qué traía el río antes del derrame": ["What the river carried before the spill", "O que o rio trazia antes do derrame"], "Para saber cuánto puso el derrame hay que saber qué llevaba el río por su cuenta. El modelo parte de la mediana histórica de la Dirección General de Aguas en cada afluente, entre noviembre y febrero de 2016 a 2025, que es la temporada equivalente a la del derrame. En el estero Arrayán o el río Molina el manganeso de fondo está entre 0,05 y 0,07 mg/L; el derrame llevó esos mismos puntos a decenas de miligramos por litro.": ["To know how much the spill added, one has to know what the river carried on its own. The model starts from the historical median of the Dirección General de Aguas in each tributary, between November and February of 2016 to 2025, the season equivalent to that of the spill. In the Arrayán creek or the Molina river the background manganese is between 0.05 and 0.07 mg/L; the spill took those same points to tens of milligrams per litre.", "Para saber quanto o derrame acrescentou é preciso saber o que o rio já trazia. O modelo parte da mediana histórica da Dirección General de Aguas em cada afluente, entre novembro e fevereiro de 2016 a 2025, a temporada equivalente à do derrame. No córrego Arrayán ou no rio Molina o manganês de fundo fica entre 0,05 e 0,07 mg/L; o derrame levou esses mesmos pontos a dezenas de miligramas por litro."], "Los caudales también son medidos donde existe estación: el Mapocho en Los Almendros tuvo una mediana de 21,1 m³/s durante el evento (1.195 lecturas de la DGA en línea, entre 18,4 y 23,2), y el estero San Francisco, 1,98 m³/s desde el 1 de diciembre (892 lecturas, entre 1,41 y 3,27). El caudal del San Francisco en el punto de la descarga no está medido: es el parámetro que la calibración tiene que estimar, y el que más incertidumbre deja en el resultado.": ["Flows are also measured wherever there is a gauge: the Mapocho at Los Almendros had a median of 21.1 m³/s during the event (1,195 readings from the DGA online network, between 18.4 and 23.2), and the San Francisco creek 1.98 m³/s from 1 December (892 readings, between 1.41 and 3.27). The flow of the San Francisco at the discharge point is not measured: it is the parameter the calibration has to estimate, and the one that leaves the most uncertainty in the result.", "As vazões também são medidas onde existe estação: o Mapocho em Los Almendros teve mediana de 21,1 m³/s durante o evento (1.195 leituras da DGA on-line, entre 18,4 e 23,2), e o córrego San Francisco, 1,98 m³/s desde 1º de dezembro (892 leituras, entre 1,41 e 3,27). A vazão do San Francisco no ponto da descarga não é medida: é o parâmetro que a calibração precisa estimar, e o que deixa mais incerteza no resultado."], "Afluente": ["Tributary", "Afluente"], "Origen del dato": ["Source of the figure", "Origem do dado"], 
"Modelo de deriva oceánica": ["Ocean drift model", "Modelo de deriva oceânica"], "Balance horario del océano": ["Hourly ocean balance", "Balanço horário do oceano"], "Grilla de manganeso disuelto": ["Dissolved manganese grid", "Grade de manganês dissolvido"], "Mezcla a velocidad constante": ["Constant-speed mixing", "Mistura com velocidade constante"], "Comparación con el modelo fluvial": ["Comparison with the river model", "Comparação com o modelo fluvial"], "Ver la deriva oceánica →": ["View ocean drift →", "Ver a deriva oceânica →"], "Simulación de deriva oceánica con OpenDrift.": ["Ocean drift simulated with OpenDrift.", "Deriva oceânica simulada com OpenDrift."],"Simulación desde Llolleo hasta 10 km mar adentro. Se ilustra una corriente hacia el oeste porque se desconoce su dirección real.": ["Simulation from Llolleo to 10 km offshore. The westward current is illustrative because the actual direction is unknown.", "Simulação desde Llolleo até 10 km mar adentro. A corrente para oeste é ilustrativa, pois a direção real é desconhecida."], "Los puntos muestran el aporte adicional de manganeso en mg/L. El guion indica que faltan datos.": ["Points show additional manganese in mg/L. A dash indicates missing data.", "Os pontos mostram o aporte adicional de manganês em mg/L. Um traço indica dados ausentes."], "Mar · Aporte simulado de manganeso (mg/L)": ["Ocean · Simulated added manganese (mg/L)", "Mar · Aporte simulado de manganês (mg/L)"], "Rumbo ilustrativo hacia el oeste. La franja no delimita playas afectadas.": ["Illustrative westward flow. The band does not identify affected beaches.", "Sentido ilustrativo para oeste. A faixa não delimita praias afetadas."],
"La simulación incluye la descarga del 19 de diciembre y supone que los vertidos cesaron el día 20 a las 23:51, según informó Anglo American. Los colores muestran cuánto manganeso estima el modelo en el río.": ["The simulation includes the December 19 discharge and assumes releases stopped on December 20 at 23:51, as reported by Anglo American. Colors show estimated manganese levels in the river.", "A simulação inclui o lançamento de 19 de dezembro e pressupõe que as descargas cessaram no dia 20 às 23:51, segundo a Anglo American. As cores mostram o teor estimado de manganês no rio."], "Límite de riego · 0,20 mg/L": ["Irrigation limit · 0,20 mg/L", "Limite de irrigação · 0,20 mg/L"], "Santiago · Estimación": ["Santiago · Estimate", "Santiago · Estimativa"], "veces el límite de riego": ["times the irrigation limit", "vezes o limite de irrigação"], "En el límite de riego": ["At the irrigation limit", "No limite de irrigação"], "Bajo el límite de riego": ["Below the irrigation limit", "Abaixo do limite de irrigação"], "El valor de Santiago es una simulación. No hay una medición local de manganeso para el 22 de diciembre en esta serie.": ["The Santiago value is simulated. This series contains no local manganese measurement for December 22.", "O valor de Santiago é simulado. Esta série não inclui medição local de manganês em 22 de dezembro."], "Referencia para riego · 0,20 mg/L": ["Irrigation reference · 0,20 mg/L", "Referência para irrigação · 0,20 mg/L"], "La NCh 1333 fija un máximo de 0,20 mg/L de manganeso para el agua de riego. El azul representa valores de hasta 0,20 mg/L. Desde el amarillo hasta el rojo oscuro, todos los tramos superan esa referencia. Los demás cortes solo permiten distinguir concentraciones en el mapa.": ["NCh 1333 sets a manganese limit of 0,20 mg/L for irrigation water. Blue covers values up to that limit. All shades from yellow to dark red exceed it. The other breaks help distinguish concentrations on the map.", "A NCh 1333 estabelece o limite de 0,20 mg/L de manganês para irrigação. O azul indica valores até esse limite. Do amarelo ao vermelho escuro, todos os trechos superam a referência. Os outros cortes servem para diferenciar concentrações no mapa."], "La línea continua muestra el manganeso total simulado en el río a la hora elegida. El color no indica el pH ni permite determinar si el agua es potable o apta para riego.": ["The solid line shows total manganese simulated in the river at the selected time. Its color cannot indicate pH or establish whether the water is suitable for drinking or irrigation.", "A linha contínua mostra o manganês total simulado no rio no horário escolhido. A cor não indica o pH nem determina se a água é adequada para consumo ou irrigação."], "Las líneas punteadas representan canales. En el resumen, su color supone que la captación siguió abierta. El violeta indica que no hay estimación. En la simulación local de Canales, los porcentajes tienen su propia escala.": ["Dashed lines represent canals. On the overview map, their color assumes the intake remained open. Purple means no estimate is available. Local canal simulations use a separate percentage scale.", "As linhas tracejadas representam canais. No resumo, a cor pressupõe que a captação permaneceu aberta. O roxo indica ausência de estimativa. A simulação local dos canais usa uma escala percentual própria."],

 "Resumen": [
  "Overview",
  "Resumo"
 ],
 "Canales": [
  "Canals",
  "Canais"
 ],
 "Cronología": [
  "Timeline",
  "Cronologia"
 ],
 "Mediciones": [
  "Measurements",
  "Medições"
 ],
 "Alcance": [
  "Extent",
  "Alcance"
 ],
 "Impacto": [
  "Impact",
  "Impacto"
 ],
 "Recuperación": [
  "Recovery",
  "Recuperação"
 ],
 "Fuentes": [
  "Sources",
  "Fontes"
 ],
 "Descargar datos": [
  "Download data",
  "Baixar dados"
 ],
 "Muestras entregadas a la SMA": [
  "Samples submitted to the SMA",
  "Amostras enviadas à SMA"
 ],
 "Descargas al estero": [
  "Discharges into the stream",
  "Lançamentos no riacho"
 ],
 "Manganeso estimado": [
  "Estimated manganese",
  "Manganês estimado"
 ],
 "Trazado del río": [
  "River course",
  "Traçado do rio"
 ],
 "Puntos del recorrido": [
  "Locations along the route",
  "Pontos do percurso"
 ],
 "Simulación del canal": [
  "Canal simulation",
  "Simulação no canal"
 ],
 "Simulación en el mar": [
  "Ocean simulation",
  "Simulação no mar"
 ],
 "Directorio de canales y ramales": [
  "Canal and branch directory",
  "Cadastro de canais e ramais"
 ],
 "Bocatomas del recorrido": [
  "Intakes along the route",
  "Captações ao longo do percurso"
 ],
 "Promedios por tramo": [
  "Average by reach",
  "Média por trecho"
 ],
 "Escenario de riego": [
  "Irrigation scenario",
  "Cenário de irrigação"
 ],
 "Mn en el río por captación": [
  "River Mn at each intake",
  "Mn no rio em cada captação"
 ],
 "Muestreos de manganeso": [
  "Manganese samples",
  "Amostras de manganês"
 ],
 "Metales en tres puntos": [
  "Metals at three sites",
  "Metais em três pontos"
 ],
 "Superficie agrícola": [
  "Farmland",
  "Área agrícola"
 ],
 "Metales en la bocatoma": [
  "Metals at the intake",
  "Metais na captação"
 ],
 "Canal de las Mercedes": [
  "Las Mercedes Canal",
  "Canal Las Mercedes"
 ],
 "Desembocadura del Maipo": [
  "Maipo River mouth",
  "Foz do Maipo"
 ],
 "Escenarios de mezcla": [
  "Mixing scenarios",
  "Cenários de mistura"
 ],
 "Todos los datos": [
  "All data",
  "Todos os dados"
 ],
 "Derrame de Los Bronces en el río Mapocho": [
  "Los Bronces spill in the Mapocho River",
  "Vazamento de Los Bronces no rio Mapocho"
 ],
 "La simulación incluye el vertido del 19 de diciembre. La proyección de recuperación supone que Los Bronces dejó de descargar agua con metales en el estero San Francisco.": [
  "The simulation includes the December 19 discharge. The recovery forecast assumes that Los Bronces stopped releasing water containing metals into the San Francisco stream.",
  "A simulação inclui o lançamento de 19 de dezembro. A projeção de recuperação pressupõe que Los Bronces parou de lançar água com metais no riacho San Francisco."
 ],
 "Ver cronología": [
  "View timeline",
  "Ver cronologia"
 ],
 "Sigue el río con el cursor, toca el mapa o usa las flechas para recorrer los puntos.": [
  "Follow the river with your cursor, tap the map or use the arrows to move between locations.",
  "Siga o rio com o cursor, toque no mapa ou use as setas para percorrer os pontos."
 ],
 "Fecha y hora": [
  "Date and time",
  "Data e hora"
 ],
 "Última hora": [
  "Latest time",
  "Último horário"
 ],
 "Todo el recorrido": [
  "Full route",
  "Percurso completo"
 ],
 "Canales ↗": [
  "Canals ↗",
  "Canais ↗"
 ],
 "Mar": [
  "Ocean",
  "Mar"
 ],
 "Punto 1 de 14": [
  "Point 1 of 14",
  "Ponto 1 de 14"
 ],
 "Antes de Yerba Loca": [
  "Upstream of Yerba Loca",
  "Antes de Yerba Loca"
 ],
 "Punto NIL": [
  "NIL station",
  "Ponto NIL"
 ],
 "Junta con el Maipo": [
  "Maipo confluence",
  "Encontro com o Maipo"
 ],
 "Llolleo · mar": [
  "Llolleo · ocean",
  "Llolleo · mar"
 ],
 "Otro punto del cauce": [
  "Other river location",
  "Outro ponto do rio"
 ],
 "Distancia en el mar": [
  "Distance offshore",
  "Distância no mar"
 ],
 "Elegir canal": [
  "Choose a canal",
  "Escolher canal"
 ],
 "Todo el recorrido · 216,72 km": [
  "Full route · 216,72 km",
  "Percurso completo · 216,72 km"
 ],
 "Desde Los Bronces hasta el Pacífico, por el San Francisco, el Mapocho y el Maipo.": [
  "From Los Bronces to the Pacific along the San Francisco, Mapocho and Maipo rivers.",
  "De Los Bronces ao Pacífico, pelos rios San Francisco, Mapocho e Maipo."
 ],
 "Promedio en el río": [
  "River average",
  "Média no rio"
 ],
 "Mínimo": [
  "Minimum",
  "Mínimo"
 ],
 "Máximo": [
  "Maximum",
  "Máximo"
 ],
 "Ver el mar": [
  "View ocean",
  "Ver o mar"
 ],
 "Estero San Francisco": [
  "San Francisco stream",
  "Riacho San Francisco"
 ],
 "Río Mapocho": [
  "Mapocho River",
  "Rio Mapocho"
 ],
 "Río Maipo": [
  "Maipo River",
  "Rio Maipo"
 ],
 "Océano Pacífico": [
  "Pacific Ocean",
  "Oceano Pacífico"
 ],
 "Centrar mapa": [
  "Recenter map",
  "Centralizar mapa"
 ],
 "Manganeso total": [
  "Total manganese",
  "Manganês total"
 ],
 "Río": [
  "River",
  "Rio"
 ],
 "Canal si la toma siguiera abierta": [
  "Canal if the intake stayed open",
  "Canal com captação aberta"
 ],
 "Sin estimación desde el río": [
  "No river estimate",
  "Sem estimativa a partir do rio"
 ],
 "Simulación sin verificación local": [
  "Simulation without local verification",
  "Simulação sem verificação local"
 ],
 "Ver los nueve metales →": [
  "Explore all nine metals →",
  "Ver os nove metais →"
 ],
 "Distancia por el río": [
  "Distance along the river",
  "Distância ao longo do rio"
 ],
 "A esta hora, el valor más alto del tramo se estima en Junta con el Maipo. El color indica cuánto manganeso calcula el modelo en cada lugar.": [
  "At this time, the highest value of the stretch is estimated in Junta con el Maipo. The color indicates how much manganese the model calculates in each place.",
  "Nesta hora, o valor mais alto da parte é estimado em Junta com o Maipo. A cor indica quanto manganês calcula o modelo em cada lugar."
 ],
 "El río se muestra con una línea continua. En los canales punteados, el color indica el manganeso estimado en el punto de referencia si la toma siguiera abierta. El violeta indica que falta una estimación para esa hora.": [
  "The solid line follows the river. On dashed canals, the color shows the estimated manganese level at each reference point if the intake stayed open. Purple means no estimate is available at this time.",
  "A linha contínua representa o rio. Nos canais tracejados, a cor indica o teor de manganês estimado no ponto de referência se a captação permanecesse aberta. O roxo indica que não há estimativa para esse horário."
 ],
 "Cómo se calcula el promedio": [
  "How we calculate the average",
  "Como calculamos a média"
 ],
 "Punto 1 de 14 · Estero San Francisco": [
  "Point 1 of 14 · Estero San Francisco",
  "Ponto 1 de 14 · Estero São Francisco"
 ],
 "Desde Los Bronces": [
  "From Los Bronces",
  "A partir de Los Bronces"
 ],
 "No hay coincidencias. Se mantiene el trazado anterior.": [
  "No matches. The previous route is still visible.",
  "Nenhum resultado. O percurso anterior continua visível."
 ],
 "Punto del canal": [
  "Canal location",
  "Ponto do canal"
 ],
 "Entrada": [
  "Inlet",
  "Entrada"
 ],
 "Ver la ficha y comparar canales →": [
  "View details and compare canals →",
  "Ver detalhes e comparar canais →"
 ],
 "Comparar escenarios de riego →": [
  "Compare irrigation scenarios →",
  "Comparar cenários de irrigação →"
 ],
 "Explorar la mezcla en el mar →": [
  "Explore mixing in the ocean →",
  "Explorar a mistura no mar →"
 ],
 "Cómo varió en este punto": [
  "Changes at this location",
  "Variação neste ponto"
 ],
 "Máximo simulado": [
  "Simulated peak",
  "Máximo simulado"
 ],
 "Máximo medido · SMA": [
  "Measured peak · SMA",
  "Máximo medido · SMA"
 ],
 "Sin dato de la SMA": [
  "No SMA data",
  "Sem dados da SMA"
 ],
 "En el origen se usa la concentración simulada en Túnel Ortiga, 800 m aguas abajo.": [
  "The estimate at the source uses the simulated concentration at Túnel Ortiga, 800 m downstream.",
  "Na origem, usamos a concentração simulada em Túnel Ortiga, 800 m a jusante."
 ],
 "Ver el recorrido estimado": [
  "View estimated path",
  "Ver percurso estimado"
 ],
 "Estación con muestras de la SMA": [
  "Station with SMA samples",
  "Estação com amostras da SMA"
 ],
 "Punto del modelo · El triángulo marca la descarga.": [
  "Model location · The triangle marks the discharge.",
  "Ponto do modelo · O triângulo indica o lançamento."
 ],
 "Del río a los canales y al mar": [
  "From the river to the canals and the ocean",
  "Do rio aos canais e ao mar"
 ],
 "En": [
  "The",
  "A seção"
 ],
 "se pueden comparar las captaciones del río. Aquí se detalla el caso de Las Mercedes, cuya toma se cerró el 19 de diciembre. La cifra del canal supone que siguió abierta. Elige una tarjeta para ver el análisis correspondiente.": [
  "section compares river intakes. The Las Mercedes intake closed on December 19. The estimate assumes it stayed open. Select a card for details.",
  "permite comparar as captações. A de Las Mercedes fechou em 19 de dezembro. A estimativa pressupõe que permaneceu aberta. Selecione um cartão para ver a análise."
 ],
 "Mapocho en la bocatoma": [
  "Mapocho at the intake",
  "Mapocho na captação"
 ],
 "Manganeso total estimado en el río": [
  "Estimated total manganese in the river",
  "Manganês total estimado no rio"
 ],
 "Las Mercedes con la toma abierta": [
  "Las Mercedes with the intake open",
  "Las Mercedes com a captação aberta"
 ],
 "Maipo en Llolleo": [
  "Maipo at Llolleo",
  "Maipo em Llolleo"
 ],
 "Manganeso total antes de la mezcla": [
  "Total manganese before mixing",
  "Manganês total antes da mistura"
 ],
 "Aporte adicional a 5 km · 0,15 m/s": [
  "Additional manganese at 5 km · 0,15 m/s",
  "Aporte adicional a 5 km · 0,15 m/s"
 ],
 "Riego y agricultura · 22 de diciembre": [
  "Irrigation and farming · December 22",
  "Irrigação e agricultura · 22 de dezembro"
 ],
 "¿Cómo afecta el cierre de las bocatomas a los agricultores?": [
  "How do intake closures affect farmers?",
  "Como o fechamento das captações afeta os agricultores?"
 ],
 "La DGA informó que se cerraron": [
  "The DGA reported the closure of",
  "A DGA informou o fechamento de"
 ],
 "19 bocatomas": [
  "19 intakes",
  "19 captações"
 ],
 ". Curacaví y María Pinto reúnen el": [
  ". Curacaví and María Pinto account for",
  ". Curacaví e María Pinto concentram"
 ],
 "63 % de los frutales": [
  "63% of the fruit-growing area",
  "63% da área de fruticultura"
 ],
 "de las ocho comunas analizadas. Los agricultores que dependen de Las Mercedes necesitan otra fuente de agua mientras el canal siga cerrado.": [
  "in the eight municipalities studied. Farmers who rely on Las Mercedes need an alternative source of irrigation water.",
  "nos oito municípios analisados. Os agricultores que dependem de Las Mercedes precisam de outra fonte de água para irrigação."
 ],
 "Explorar los 906 registros →": [
  "Browse all 906 records →",
  "Explorar os 906 registros →"
 ],
 "Ver los cultivos de ocho comunas →": [
  "View crops in eight municipalities →",
  "Ver cultivos de oito municípios →"
 ],
 "Impacto y recuperación": [
  "Impact and recovery",
  "Impacto e recuperação"
 ],
 "Agua dulce": [
  "Freshwater",
  "Água doce"
 ],
 "Especies marinas": [
  "Marine species",
  "Espécies marinhas"
 ],
 "Plantas acuáticas": [
  "Aquatic plants",
  "Plantas aquáticas"
 ],
 "Cultivos y riego": [
  "Crops and irrigation",
  "Cultivos e irrigação"
 ],
 "Qué se registró durante el derrame": [
  "What was recorded during the spill",
  "Registros durante o vazamento"
 ],
 "Descarga de agua con metales": [
  "Discharge of water containing metals",
  "Lançamento de água com metais"
 ],
 "Es el volumen que la empresa informó en su último balance. El modelo estima por separado las horas que faltan.": [
  "This is the volume in the company’s final report. The model estimates the remaining hours separately.",
  "Esse é o volume do último balanço da empresa. O modelo estima separadamente as horas restantes."
 ],
 "Manganeso en Junta Molina": [
  "Manganese at Junta Molina",
  "Manganês em Junta Molina"
 ],
 "La concentración máxima medida fue casi 149 veces la mediana previa al derrame (0,64 mg/L).": [
  "The highest measured concentration was almost 149 times the median before the spill (0,64 mg/L).",
  "A concentração máxima medida foi quase 149 vezes a mediana anterior ao vazamento (0,64 mg/L)."
 ],
 "Límite de manganeso para riego": [
  "Manganese limit for irrigation",
  "Limite de manganês para irrigação"
 ],
 "41 de 41": [
  "41 of 41",
  "41 de 41"
 ],
 "muestras": [
  "samples",
  "amostras"
 ],
 "En Junta Molina, todas las muestras del río superaron el límite de 0,20 mg/L para riego.": [
  "In Junta Molina, all river samples exceeded the limit of 0,20 mg/L for irrigation.",
  "Em Junta Molina, todas as amostras do rio ultrapassaram o limite de 0,20 mg/L para irrigação."
 ],
 "pH en Los Almendros": [
  "pH at Los Almendros",
  "pH em Los Almendros"
 ],
 "última lectura": [
  "last reading",
  "última leitura"
 ],
 "El 19 de diciembre marcaba 4,30. El pH por sí solo no indica cuánto manganeso queda.": [
  "On December 19th, it marked 4,30. pH alone does not indicate how much manganese remains.",
  "Em 19 de dezembro marcava 4,30. O pH por si só não indica quanto manganês fica."
 ],
 "Desde la cordillera hasta el mar": [
  "From the Andes to the ocean",
  "Da cordilheira ao mar"
 ],
 "El agua desciende desde unos": [
  "The water flows from about",
  "A água desce de cerca de"
 ],
 "hasta el océano Pacífico. Más de la mitad de ese desnivel se concentra en los primeros 30 kilómetros.": [
  "to the Pacific Ocean. More than half of this drop occurs in the first 30 kilometers.",
  "até o oceano Pacífico. Mais da metade desse desnível ocorre nos primeiros 30 quilômetros."
 ],
 "Ver hasta dónde llegó el manganeso": [
  "See how far the manganese traveled",
  "Ver até onde o manganês chegou"
 ],
 "El derrame en cifras": [
  "The spill in numbers",
  "O vazamento em números"
 ],
 "Entre el 25 de noviembre y el 20 de diciembre, la mayor concentración de manganeso total se registró en Túnel Ortiga, a 800 metros de la descarga. Allí se midieron": [
  "From November 25 to December 20, the highest total manganese concentration was recorded at Túnel Ortiga, 800 m downstream of the discharge. The sample contained",
  "Entre 25 de novembro e 20 de dezembro, a maior concentração de manganês total foi registrada em Túnel Ortiga, 800 m após o lançamento. A amostra continha"
 ],
 "mg/L y en Junta Molina el máximo fue de": [
  "mg/L. The peak at Junta Molina was",
  "mg/L. O máximo em Junta Molina foi de"
 ],
 "mg/L. En este último punto, la concentración estimada de manganeso disuelto llegó a": [
  "mg/L. At Junta Molina, estimated dissolved manganese reached",
  "mg/L. Em Junta Molina, a concentração estimada de manganês dissolvido chegou a"
 ],
 "veces el valor de referencia para la exposición breve de los organismos acuáticos.": [
  "times the reference value for short-term exposure in aquatic organisms.",
  "vezes o valor de referência para exposição de curta duração de organismos aquáticos."
 ],
 "Manganeso en Túnel Ortiga": [
  "Manganese in Túnel Ortiga",
  "Manganês em Túnel Ortiga"
 ],
 "veces la referencia para la vida acuática": [
  "times the reference for aquatic life",
  "Às vezes a referência para a vida aquática"
 ],
 "La muestra contenía 343 mg/L de manganeso total. La referencia para exposición prolongada es de 0,53 mg/L de manganeso disuelto. La comparación es aproximada porque solo una parte del metal está disuelta.": [
  "The sample contained 343 mg/L of total manganese. The reference for prolonged exposure is 0,53 mg/L dissolved manganese. Comparison is approximate because only part of the metal is dissolved.",
  "A amostra continha 343 mg/L de manganês total. A referência para exposição prolongada é de 0,53 mg/L de manganês dissolvido. A comparação é aproximada porque apenas uma parte do metal está disuelta."
 ],
 "Agua del río en Junta Molina": [
  "River water in Junta Molina",
  "Água do rio em Junta Molina"
 ],
 "veces el límite para el agua potable": [
  "times the limit for drinking water",
  "Às vezes o limite para a água potável"
 ],
 "La muestra del río alcanzó los 95,25 mg/L de manganeso. El límite para el agua potable es de 0,1 mg/L. La muestra se tomó en el río, antes del tratamiento.": [
  "The river sample reached 95,25 mg/L of manganese. The limit for drinking water is 0,1 mg/L. The sample was taken in the river before treatment.",
  "A amostra do rio atingiu os 95,25 mg/L de manganês. O limite para a água potável é de 0,1 mg/L. A amostra foi tomada no rio, antes do tratamento."
 ],
 "Volumen declarado por la empresa": [
  "Volume declared by the company",
  "Volume declarado pela empresa"
 ],
 "piscinas olímpicas": [
  "Olympic pools",
  "piscinas olímpicas"
 ],
 "Mayor caudal informado": [
  "Increased reported water flow",
  "Maior vazão informado"
 ],
 "piscinas olímpicas por hora": [
  "Olympic pools per hour",
  "piscinas olímpicas por hora"
 ],
 "Entre el 4 y el 5 de diciembre, la descarga promedió 648 litros por segundo. A ese ritmo se llenaría una piscina olímpica en poco más de una hora.": [
  "Between 4 and 5 December, the discharge averaged 648 liters per second. At that rate an Olympic swimming pool would be filled in just over an hour.",
  "Entre 4 e 5 de dezembro, a descarga promediou 648 litros por segundo. A esse ritmo encher-se-ia uma piscina olímpica em pouco mais de uma hora."
 ],
 "Duración de la exposición en Junta Molina": [
  "Duration of exposure at Junta Molina",
  "Duração da exposição em Junta Molina"
 ],
 "días por encima de la referencia": [
  "days above reference",
  "dias acima da referência"
 ],
 "Entre una muestra y la siguiente, el modelo estima cuánto varió la concentración. En total, el manganeso disuelto habría superado los 7,98 mg/L durante unas 295 horas.": [
  "Between one sample and the next, the model estimates how much the concentration varied. Overall, the dissolved manganese would have exceeded 7,98 mg/L for about 295 hours.",
  "Entre uma amostra e a seguinte, o modelo estima quanto variou a concentração. No total, o manganês dissolvido teria superado os 7,98 mg/L durante cerca de 295 horas."
 ],
 "Capacidad de las plantas de agua potable": [
  "Capacity of drinking water plants",
  "Capacidade das plantas de água potável"
 ],
 "veces la concentración máxima tratable": [
  "times the maximum treatable concentration",
  "Às vezes a concentração máxima tratável"
 ],
 "En Junta Molina, la concentración de manganeso llegó a 95,25 mg/L. Según los antecedentes de prensa, las plantas podían tratar hasta 1,2 mg/L.": [
  "Manganese reached 95,25 mg/L at Junta Molina. Press reports put the treatment plants’ capacity at up to 1,2 mg/L.",
  "O manganês chegou a 95,25 mg/L em Junta Molina. Segundo a imprensa, as estações conseguiam tratar até 1,2 mg/L."
 ],
 "Manganeso que habría llegado al mar": [
  "Manganese that would have reached the sea",
  "Manganês que teria chegado ao mar"
 ],
 "toneladas de manganeso": [
  "tonnes of manganese",
  "toneladas de manganês"
 ],
 "Hasta las 06:00 del 22 de diciembre, la mediana de las simulaciones es de unas 42 toneladas por encima del aporte natural. El intervalo central del 90 % va de 9,4 a 396,4 toneladas.": [
  "Until 06:00 on 22 December, the median of the simulations is about 42 tonnes above the natural input. The central 90 % interval ranges from 9,4 to 396,4 tonnes.",
  "Até às 06:00 de 22 de dezembro, a mediana das simulações é de cerca de 42 toneladas acima da contribuição natural. O intervalo central de 90 % vai de 9,4 a 396,4 toneladas."
 ],
 "Cronología del derrame": [
  "Spill timeline",
  "Cronologia do vazamento"
 ],
 "El primer derrame ocurrió el 25 de noviembre de 2026. El episodio más reciente comenzó la madrugada del 19 de diciembre y duró casi 48 horas, según Anglo American.": [
  "The first spill occurred on November 25, 2026. According to Anglo American, the most recent discharge began early on December 19 and lasted almost 48 hours.",
  "O primeiro vazamento ocorreu em 25 de novembro de 2026. Segundo a Anglo American, o episódio mais recente começou na madrugada de 19 de dezembro e durou quase 48 horas."
 ],
 "Del primer derrame a las lecturas del 22 de diciembre": [
  "From the first spill to the December 22 readings",
  "Do primeiro vazamento às leituras de 22 de dezembro"
 ],
 "Las barras muestran el caudal medio de agua con metales que Los Bronces informó para cada día, en litros por segundo (L/s). El gráfico de descargas muestra por separado los aportes que el modelo estima a partir de las mediciones del río.": [
  "The bars show the average flow rate with metals that Los Bronces reported for each day, in liters per second (L/s). The discharge chart shows separately the contributions that the model estimates from river measurements.",
  "As barras mostram o vazão médio de água com metais que os Bronces informou para cada dia, em litros por segundo (L/s). O gráfico de descargas mostra separadamente as contribuições que o modelo estima a partir das medições do rio."
 ],
 "El promedio del 20 de diciembre cubre hasta las 14:00, cuando termina el balance. La empresa informó que detuvo los vertidos a las 23:51. Para los días 21 y 22 no hay cifras de descarga en ese balance.": [
  "The December 20 average covers until 14:00, when the report ends. The company reported that it stopped the discharges at 23:51. For the 21st and 22nd days there are no discharge figures in that report.",
  "A média de 20 de dezembro cobre até às 14:00, quando o balanço termina. A empresa informou que parou os vertidos às 23:51. Para os dias 21 e 22 não há números de descarga nesse balanço."
 ],
 "Informe técnico": [
  "Technical report",
  "Relatório técnico"
 ],
 "¿Cómo llegó la solución ácida al estero?": [
  "How did the acid solution get to the stream?",
  "Como chegou a solução ácida ao estero?"
 ],
 "En Los Bronces se usa una solución ácida para extraer cobre del material acumulado en un botadero. El líquido que recoge el cobre se conoce como PLS y normalmente vuelve a la planta por un circuito cerrado. Con el deshielo, las piscinas perdieron capacidad para contenerlo.": [
  "In Los Bronces, an acid solution is used to extract copper from the material accumulated in a waste rock pile. The liquid that collects copper is known as PLS and usually returns to the plant by a closed circuit. With the thaw, the pools lost capacity to contain it.",
  "Em Los Bronces é usada uma solução ácida para extrair cobre do material acumulado em um botadero. O líquido que recolhe o cobre é conhecido como PLS e geralmente retorna à planta por um circuito fechado. Com o degelo, as piscinas perderam capacidade para contê-lo."
 ],
 "Según la empresa, se acumularon 12 metros de nieve en vez de los 7 habituales y era difícil prever la magnitud del deshielo. La Superintendencia del Medio Ambiente (SMA) señaló que el permiso ambiental ya contemplaba deshielos de esa magnitud y que la empresa actuó tarde.": [
  "According to the company, 12 meters of snow accumulated instead of the usual 7 meters and it was difficult to predict the magnitude of the thaw. The Environmental Superintendent (SMA) noted that the environmental permit already contemplated thaws of that magnitude and that the company acted late.",
  "De acordo com a empresa, 12 metros de neve foram acumulados em vez dos 7 habituais e era difícil prever a magnitude do degelo. A Superintendência do Ambiente (SMA) apontou que a autorização ambiental já contemplava degelos dessa magnitude e que a empresa agiu tarde."
 ],
 "Datos y estimación": [
  "Data and estimate",
  "Dados e estimativas"
 ],
 "¿Cuánta agua con metales vertió Los Bronces al estero San Francisco?": [
  "How much water containing metals did Los Bronces discharge into the San Francisco stream?",
  "Quanta água com metais Los Bronces lançou no riacho San Francisco?"
 ],
 "Las barras azules indican cuántos litros de agua con metales por segundo declaró la empresa. En naranja aparece el aporte adicional que el modelo estima a partir de las muestras del río. La barra violeta representa las últimas horas sin balance.": [
  "The blue bars indicate how many liters of water with metals per second the company declared. In orange appears the additional contribution that the model estimates from the samples of the river. The violet bar represents the last hours without balance.",
  "As barras azuis indicam quantos litros de água com metais por segundo declarou a empresa. Em laranja aparece a contribuição adicional que o modelo estima a partir das amostras do rio. A barra violeta representa as últimas horas sem balanço."
 ],
 "¿Qué pasó el 19 y el 20 de diciembre?": [
  "What happened on December 19 and 20?",
  "O que aconteceu em 19 e 20 de dezembro?"
 ],
 "¿Qué se sabe de las últimas horas?": [
  "What about the last few hours?",
  "O que se sabe das últimas horas?"
 ],
 "¿Qué significa el aporte en naranja?": [
  "What does the orange contribution mean?",
  "O que significa a contribuição em laranja?"
 ],
 "Calidad del agua antes y durante el derrame": [
  "Water quality before and during the spill",
  "Qualidade da água antes e durante o vazamento"
 ],
 "La empresa entregó a la Superintendencia del Medio Ambiente (SMA) los resultados de las muestras que tomó en 2026. Las más recientes son del 20 de diciembre, aunque la fecha varía según el lugar y el parámetro.": [
  "The company submitted its 2026 sampling results to the SMA. The latest samples are from December 20. Dates vary by location and parameter.",
  "A empresa enviou à SMA os resultados das amostras de 2026. As mais recentes são de 20 de dezembro. A data varia conforme o local e o parâmetro."
 ],
 "¿Qué cambió en Los Almendros?": [
  "What changed in Los Almendros?",
  "O que mudou em Los Almendros?"
 ],
 "El 19 de diciembre a las 10:44, la estación registró un pH de 4,30 y una conductividad de 1.725,6 µS/cm. El 22 a las 16:44, el agua era menos ácida y conducía menos electricidad. Estas lecturas por sí solas no indican cuánto manganeso quedó en el río.": [
  "On December 19 at 10:44, the station recorded a pH of 4,30 and a conductivity of 1.725,6 μS/cm. On 22nd at 10:44 the water was less acidic and was driving less electricity. These readings alone do not indicate how much manganese remained in the river.",
  "Em 19 de dezembro às 10:44, a estação registrou um pH de 4,30 e uma condutividade de 1.725,6 μS/cm. O 22 às 10:44, a água era menos ácida e conduzia menos eletricidade. Estas leituras por si sós não indicam quanto manganês ficou no rio."
 ],
 "pH del agua": [
  "pH of water",
  "pH da água"
 ],
 "El pH subió desde 4,30": [
  "The pH rose from 4,30",
  "O pH subiu de 4,30"
 ],
 "Conductividad": [
  "Conductivity",
  "Condutas"
 ],
 "Antes registraba 1.725,6 µS/cm": [
  "Previously, it was 1.725,6 μS/cm",
  "Antes registrava 1.725,6 μS/cm"
 ],
 "Caudal del río": [
  "River flow rate",
  "Vazão do rio"
 ],
 "El 19 a las 10:44 era de 9,71 m³/s": [
  "On the 19th at 10:44 it was 9.71 m³/s",
  "No dia 19 às 10:44 era de 9,71 m³/s"
 ],
 "Acidez del agua": [
  "Water acidity",
  "Acidez da água"
 ],
 "Conductividad del agua": [
  "Water conductivity",
  "Condutividade da água"
 ],
 "Lecturas preliminares de la Dirección General de Aguas (DGA) cada 30 minutos, recopiladas por": [
  "Preliminary readings by the Directorate General of Waters (DGA) every 30 minutes, compiled by",
  "Leituras preliminares da Direcção-Geral das Águas (DGA) a cada 30 minutos, coletadas por"
 ],
 "bajo licencia": [
  "under license",
  "sob licença"
 ],
 ". Última lectura del 22 de diciembre de 2026 a las 16:44.": [
  ". Last reading from December 22, 2026 at 10:44.",
  "Última leitura de 22 de dezembro de 2026 às 10:44."
 ],
 "¿Cuánto cambió la calidad del agua?": [
  "How much did water quality change?",
  "Quanto mudou a qualidade da água?"
 ],
 "Elige un punto de muestreo y un parámetro para comparar la última medición con los valores registrados en ese mismo lugar antes del 25 de noviembre.": [
  "Choose a sampling point and a parameter to compare the last measurement with the values recorded at that same location before November 25.",
  "Escolha um ponto de amostragem e um parâmetro para comparar a última medição com os valores registados nesse mesmo local antes de 25 de novembro."
 ],
 "Punto": [
  "Location",
  "Ponto"
 ],
 "Parámetro": [
  "Parameter",
  "Parâmetro"
 ],
 "Cobre total": [
  "Total copper",
  "Cobre total"
 ],
 "Sulfato": [
  "Sulphate",
  "Sulfato"
 ],
 "Hierro total": [
  "Total iron",
  "Ferro total"
 ],
 "Arsénico total": [
  "Total arsenic",
  "Arsénico total"
 ],
 "Aluminio total": [
  "Total aluminium",
  "Alumínio total"
 ],
 "Zinc total": [
  "Total Zinc",
  "Zinco total"
 ],
 "Cadmio total": [
  "Total cadmium",
  "Cádmio total"
 ],
 "Níquel total": [
  "Total nickel",
  "Níquel total"
 ],
 "Plomo total": [
  "Total lead",
  "Chumbo total"
 ],
 "Molibdeno total": [
  "Total molybdenum",
  "Molibdênio total"
 ],
 "¿Qué metales trajo el derrame?": [
  "Which metals did the spill bring?",
  "Quais metais o derramamento trouxe?"
 ],
 "El zinc, el cadmio y el níquel suben y bajan junto con el manganeso en los cuatro puntos del río, y en la misma proporción desde Túnel Ortiga hasta Junta Molina: vienen del agua descargada. Por cada miligramo de manganeso llegaron unos 0,2 mg de zinc, 0,012 mg de níquel y 0,0013 mg de cadmio. El aluminio, el arsénico, el plomo y el molibdeno también aumentaron durante el derrame y superaron sus límites en muestras donde antes casi nunca lo hacían, pero no en proporción al manganeso: lo siguen poco o crecen respecto de él aguas abajo. El agua descargada traía poco arsénico y molibdeno, así que su aumento en el río no se explica solo por ella. Con estos datos no se puede saber si viene de sedimentos removidos o de otras fuentes.": [
  "Zinc, cadmium and nickel rise and fall together with manganese at the four river points, and in the same proportion from Túnel Ortiga to Junta Molina: they come from the discharged water. For every milligram of manganese, about 0.2 mg of zinc, 0.012 mg of nickel and 0.0013 mg of cadmium arrived. Aluminium, arsenic, lead and molybdenum also increased during the spill and exceeded their limits in samples where they rarely did before, but not in proportion to manganese: they follow it loosely or grow relative to it downstream. The discharged water carried little arsenic and molybdenum, so their increase in the river is not explained by it alone. These data cannot tell whether it comes from disturbed sediments or from other sources.",
  "O zinco, o cádmio e o níquel sobem e descem junto com o manganês nos quatro pontos do rio, e na mesma proporção desde Túnel Ortiga até Junta Molina: vêm da água descarregada. Para cada miligrama de manganês chegaram cerca de 0,2 mg de zinco, 0,012 mg de níquel e 0,0013 mg de cádmio. O alumínio, o arsênio, o chumbo e o molibdênio também aumentaram durante o derramamento e ultrapassaram seus limites em amostras onde antes quase nunca o faziam, mas não em proporção ao manganês: acompanham-no pouco ou crescem em relação a ele rio abaixo. A água descarregada trazia pouco arsênio e molibdênio, portanto o seu aumento no rio não se explica só por ela. Com estes dados não é possível saber se vem de sedimentos removidos ou de outras fontes."
 ],
 "Cloruro": [
  "Chloride",
  "Cloreto"
 ],
 "Registros históricos de la Dirección General de Aguas (DGA)": [
  "Historical records of the Directorate-General for Waters (DGA)",
  "Registos históricos da Direcção-Geral das Águas (DGA)"
 ],
 "Estación": [
  "Station",
  "Estação"
 ],
 "Medición": [
  "Measurement",
  "Medição"
 ],
 "¿Cómo variaron las mediciones en cada punto?": [
  "How did the measurements vary at each point?",
  "Como as medições variaram em cada ponto?"
 ],
 "Manganeso disuelto": [
  "Dissolved manganese",
  "Manganês dissolvido"
 ],
 "Comparar con": [
  "Compare with",
  "Comparar com"
 ],
 "Salvo en el gráfico de pH, cada marca del eje vertical representa diez veces el valor de la anterior. Esta escala permite comparar las concentraciones bajas con los máximos del derrame.": [
  "Except in the pH graph, each vertical axis mark represents ten times the value of the previous one. This scale allows comparison of low concentrations with the peaks of the spill.",
  "Salvo no gráfico de pH, cada marca do eixo vertical representa dez vezes o valor da anterior. Esta escala permite comparar as concentrações baixas com os máximos do vertido."
 ],
 "¿Cuántas muestras quedaron fuera de los límites?": [
  "How many samples were out of bounds?",
  "Quantas amostras ficaram fora dos limites?"
 ],
 "La tabla incluye las muestras tomadas desde el 25 de noviembre. Cuando hay un límite máximo, la tabla muestra el resultado de dividir la medición más alta por ese límite.": [
  "The table includes the samples taken since November 25th. When there is a maximum limit, the table shows the result of dividing the highest measurement by that limit.",
  "A tabela inclui as amostras colhidas desde 25 de novembro. Quando há um limite máximo, a tabela mostra o resultado de dividir a medida mais alta por esse limite."
 ],
 "Límite de referencia": [
  "Reference limit",
  "Limite de referência"
 ],
 "Valor": [
  "Value",
  "Valor"
 ],
 "Muestras": [
  "Samples",
  "Mostrar"
 ],
 "Fuera del límite": [
  "Out of bounds",
  "Fora do limite"
 ],
 "Máximo ÷ límite": [
  "Maximum limit",
  "Máximo ÷ limite"
 ],
 "Estado": [
  "State",
  "Estado"
 ],
 "¿Qué otras sustancias aumentaron en el río?": [
  "What other substances increased in the river?",
  "Que outras substâncias aumentaram no rio?"
 ],
 "Desde enero de 2026, la empresa mide 86 parámetros en cada punto. Las barras comparan el valor máximo durante el derrame con la mediana de los meses anteriores. Las más claras corresponden a sustancias que antes casi siempre estaban por debajo del límite de detección. En esos casos, el aumento real podría ser mayor.": [
  "Since January 2026, the company measures 86 parameters at each point. Bars compare the maximum value during the spillage with the median of the previous months. Clearest ones correspond to substances that were almost always below the detection limit previously. In such cases, the actual increase could be greater.",
  "Desde janeiro de 2026, a empresa mede 86 parâmetros em cada ponto. As barras comparam o valor máximo durante o vertido com a mediana dos meses anteriores. As mais claras correspondem a substâncias que antes quase sempre estavam abaixo do limite de detecção. Nesses casos, o aumento real poderia ser maior."
 ],
 "Mediciones de otras instituciones": [
  "Measurements of other institutions",
  "Medições de outras instituições"
 ],
 "Distintas instituciones tomaron muestras entre la cordillera y Quinta Normal. Como las fechas, los horarios y los métodos de análisis varían, comparar estos valores no permite seguir el recorrido de una misma descarga.": [
  "Different institutions took samples between the mountain range and Quinta Normal. As the dates, schedules and methods of analysis vary, comparing these values does not allow to follow the path of the same download.",
  "Distintas instituições tomaram amostras entre a cordilheira e Quinta Normal. Como as datas, os horários e os métodos de análise variam, comparar esses valores não permite seguir o percurso de uma mesma descarga."
 ],
 "Resultado": [
  "Outcome",
  "Resultado"
 ],
 "Referencia": [
  "Reference",
  "Referência"
 ],
 "Estimación": [
  "estimate",
  "Estimativa"
 ],
 "Manganeso estimado en Los Almendros": [
  "Estimated Manganese in Los Almendros",
  "Manganês estimado em Los Almendros"
 ],
 "A partir de la conductividad, el modelo estimó 3,45 mg/L de manganeso el 21 de diciembre a las 09:44. Ahí termina esta serie. La franja muestra la incertidumbre de la estimación. Para las horas siguientes solo hay lecturas de otros parámetros.": [
  "Using conductivity, the model estimated 3,45 mg/L of manganese at 09:44 on December 21. The band indicates uncertainty. Later readings cover other parameters only.",
  "Com base na condutividade, o modelo estimou 3,45 mg/L de manganês às 09:44 de 21 de dezembro. A faixa indica a incerteza. As leituras seguintes cobrem apenas outros parâmetros."
 ],
 "¿Cuánta agua llevaba el Mapocho en Los Almendros?": [
  "How much water did Mapocho carry in Los Almendros?",
  "Quanta água levava o Mapocho em Los Almendros?"
 ],
 "El 22 de diciembre a las 16:44, por Los Almendros pasaban 17,37 m³ de agua por segundo. Este es el caudal del río. En Cronología puedes consultar cuánto vertió la faena al estero.": [
  "At 10:44 on December 22 the river flow at Los Almendros was 17,37 m³/s. See the timeline for the mine discharge rate.",
  "Às 10:44 de 22 de dezembro, a vazão do rio em Los Almendros era de 17,37 m³/s. A cronologia mostra a vazão lançada pela mineradora no riacho."
 ],
 "¿Cuánto manganeso se midió en cada lugar?": [
  "How much manganese was measured in each place?",
  "Quanto manganês se mediu em cada lugar?"
 ],
 "Entre el 26 de noviembre y el 1 de diciembre, el manganeso pasó de": [
  "Between November 26 and December 1, the manganese went from",
  "Entre 26 de novembro e 1 de dezembro, o manganês passou de"
 ],
 "10,9 a 45,05 mg/L": [
  "10,9 to 45,05 mg/L",
  "10,9 a 45,05 mg/L"
 ],
 "en La Disputada y de": [
  "in La Disputada y de",
  "no La Disputada e em"
 ],
 "1,542 a 8,233 mg/L": [
  "1,542 to 8,233 mg/L",
  "1,542 a 8,233 mg/L"
 ],
 "en Camino El Bajo. En Junta Molina, el máximo medido los días 19 y 20 de diciembre fue de": [
  "in Camino El Bajo. In Junta Molina, the maximum measured on 19 and 20 December was",
  "em Caminho O Baixo. Em Junta Molina, o máximo medido nos dias 19 e 20 de dezembro foi de"
 ],
 ", algo más del doble de los 46,98 mg/L registrados entre el 2 y el 8. El primer período tiene 13 muestras y el segundo, solo dos. Se desconoce cuánto duraron esos máximos.": [
  ", slightly more than twice the 46,98 mg/L recorded between 2 and 8. The first period has 13 samples and the second, only two. It is not known how long these maximums lasted.",
  ", algo mais do dobro dos 46,98 mg/L registrados entre 2 e 8. O primeiro período tem 13 amostras e o segundo, apenas duas. Desconhece-se quanto duraram esses máximos."
 ],
 "Muestra": [
  "Sample",
  "Mostrar"
 ],
 "Lugar": [
  "Place",
  "Local"
 ],
 "Agua": [
  "Water",
  "Água"
 ],
 "Manganeso": [
  "Manganese",
  "Manganês"
 ],
 "Veces el límite de riego": [
  "Multiple of the irrigation limit",
  "Vezes o limite de irrigação"
 ],
 "Fuente": [
  "Source",
  "Fonte"
 ],
 "Sin cifra en mg/L": [
  "No mg/L figure",
  "Sem cifra em mg/L"
 ],
 "Bocatoma": [
  "Water intake",
  "Captação de água"
 ],
 "Documento difundido por ADN": [
  "Document disseminated by DNA",
  "Documento divulgado por ADN"
 ],
 "SNIFA · documento 29": [
  "SNIFA · document 29",
  "SNIFA · Documento 29"
 ],
 "SNIFA · muestra de las 10:44": [
  "SNIFA · sample of 10:44",
  "SNIFA · mostra das 10:44"
 ],
 "SNIFA · muestra de las 10:06": [
  "SNIFA · sample of 10:06",
  "SNIFA · mostra das 10:06"
 ],
 "Se compara cada muestra con los 0,20 mg/L de la NCh 1333 para riego. En Corral Quemado el municipio informó el resultado como múltiplo del límite. Una muestra del río no demuestra la concentración dentro de un canal cercano. Los resultados de la tabla se presentan por separado de la calibración del modelo.": [
  "Each sample is compared to the 0,20 mg/L of NCh 1333 for irrigation. In Corral Burned the municipality reported the result as multiple of the limit. A river sample does not demonstrate the concentration within a nearby canal. The results of the table are presented separately from the calibration of the model.",
  "Compara-se cada amostra com os 0,20 mg/L da NCh 1333 para irrigação. Em Corral Queimado o município informou o resultado como múltiplo do limite. Uma amostra do rio não demonstra a concentração dentro de um canal próximo. Os resultados da tabela são apresentados separadamente da calibração do modelo."
 ],
 "Consultar las estimaciones junto a las bocatomas →": [
  "Consult estimates next to water intakes →",
  "Consultar as estimativas junto às tomadas de água →"
 ],
 "¿Qué otros metales se encontraron en el agua?": [
  "What other metals were found in the water?",
  "Que outros metais foram encontrados na água?"
 ],
 "El 1 de diciembre, los nueve metales analizados en esta tabla superaron sus respectivos límites de riego en La Disputada. En Camino El Bajo, después de la confluencia con el Molina, tanto el cobre como el manganeso superaron 40 veces su límite.": [
  "On December 1, the nine metals analyzed in this table exceeded their respective irrigation limits in La Disputada. In Camino El Bajo, after the confluence with Molina, both copper and manganese exceeded their limit 40 times.",
  "Em 1 de dezembro, os nove metais analisados nesta tabela superaram seus respectivos limites de irrigação em La Disputada. Em Caminho El Baixo, após a confluência com o Molina, tanto o cobre como o manganês ultrapassaram 40 vezes seu limite."
 ],
 "Cobre": [
  "Copper",
  "Cobre"
 ],
 "Aluminio": [
  "Aluminum",
  "Alumínio"
 ],
 "Cobalto": [
  "Cobalt",
  "Cobalto"
 ],
 "Bajo el límite": [
  "Under the limit",
  "Sob o limite"
 ],
 "Hierro": [
  "Iron",
  "Ferro"
 ],
 "Zinc": [
  "Zinc",
  "Zinco"
 ],
 "Cadmio": [
  "Cadmium",
  "Cádmio"
 ],
 "Plata": [
  "Silver",
  "Prata"
 ],
 "Níquel": [
  "Nickel",
  "Níquel"
 ],
 "Cada cifra indica cuántas veces se alcanzó el límite de riego para ese metal. En Camino El Bajo, la diferencia del zinc respecto del límite es menor que la incertidumbre de la medición. Resultados de AirTestLab publicados por la": [
  "Each figure indicates how many times the irrigation limit was reached for that metal. In Camino El Bajo, the difference in zinc from the limit is less than the uncertainty of the measurement. AirTestLab results published by the",
  "Cada número indica quantas vezes foi atingido o limite de irrigação para esse metal. No Caminho El Baixo, a diferença do zinco em relação ao limite é menor que a incerteza da medição. Resultados da AirTestLab publicados pela"
 ],
 "Municipalidad de Lo Barnechea": [
  "Municipality of Lo Barnechea",
  "Municipalidade de Lo Barnechea"
 ],
 "Prensa": [
  "Press",
  "Imprensa"
 ],
 "Otras cifras publicadas": [
  "Other figures published",
  "Outros números publicados"
 ],
 "Esta tabla conserva los antecedentes publicados por otras fuentes. Algunos se repiten en la comparación anterior. Cuando se desconoce el día de la muestra, se muestra la fecha de publicación.": [
  "This table retains the background published by other sources. Some are repeated in the previous comparison. When the day of the sample is unknown, the date of publication is shown.",
  "Esta tabela conserva os antecedentes publicados por outras fontes. Alguns se repetem na comparação anterior. Quando o dia da amostra é desconhecido, a data de publicação é mostrada."
 ],
 "Fecha": [
  "Date",
  "Data"
 ],
 "Resultado (mg/L o múltiplo)": [
  "Result (mg/L or multiple)",
  "Resultado (mg/L ou múltiplo)"
 ],
 "Quién midió": [
  "Who measured",
  "Quem mediu"
 ],
 "Observaciones": [
  "Observations",
  "Observações"
 ],
 "Canales de riego": [
  "Irrigation canals",
  "Canais de irrigação"
 ],
 "En cada canal puedes ver cuánto tardaría el agua en recorrerlo y cómo se dispersarían nueve metales.": [
  "See how long water would take to travel through each canal and how nine metals would spread.",
  "Veja quanto tempo a água levaria para percorrer cada canal e como nove metais se dispersariam."
 ],
 "Descargar los 906 registros ↓": [
  "Download all 906 records ↓",
  "Baixar os 906 registros ↓"
 ],
 "Simulación hipotética": [
  "Hypothetical simulation",
  "Simulação hipotética"
 ],
 "Faltan mediciones para reconstruir el avance dentro de cada canal.": [
  "There are too few measurements to reconstruct the spill inside each canal.",
  "Faltam medições para reconstruir o avanço do vazamento em cada canal."
 ],
 "Las cifras suponen que circula agua y que los metales entran al inicio del tramo. No confirman que el derrame haya llegado a ese lugar.": [
  "The model assumes that water is flowing and that metals enter at the start of the reach. The results cannot confirm whether the spill reached that location.",
  "O modelo supõe que a água circula e que os metais entram no início do trecho. Os resultados não confirmam que o vazamento chegou ao local."
 ],
 "Buscar entre 906 registros": [
  "Search 906 records",
  "Pesquisar em 906 registros"
 ],
 "Río o sistema": [
  "River or system",
  "Rio ou sistema"
 ],
 "Toda la cuenca del Maipo": [
  "Entire Maipo basin",
  "Toda a bacia do Maipo"
 ],
 "Río Mapocho · 87": [
  "Mapocho River · 87",
  "Rio Mapocho · 87"
 ],
 "Maipo, tercera sección · 49": [
  "Maipo, third section · 49",
  "Maipo, terceira seção · 49"
 ],
 "Mallarauco · 12 canales": [
  "Mallarauco · 12 canals",
  "Mallarauco · 12 canais"
 ],
 "Primer tramo del Mapocho": [
  "Upper Mapocho",
  "Primeiro trecho do Mapocho"
 ],
 "Tercera sección del Mapocho": [
  "Third section of the Mapocho",
  "Terceira seção do Mapocho"
 ],
 "San Carlos y sus derivados": [
  "San Carlos and its branches",
  "San Carlos e seus ramais"
 ],
 "Tipo de registro": [
  "Record type",
  "Tipo de registro"
 ],
 "Todos los registros": [
  "All records",
  "Todos os registros"
 ],
 "Captaciones directas": [
  "Direct intakes",
  "Captações diretas"
 ],
 "Ramales y derivados": [
  "Branches and offshoots",
  "Ramais e derivações"
 ],
 "Con estimación en el río": [
  "With a river estimate",
  "Com estimativa no rio"
 ],
 "Con trayecto desde la toma": [
  "With a route from the intake",
  "Com percurso desde a captação"
 ],
 "Con aviso de cierre en la zona": [
  "With a local closure notice",
  "Com aviso de fechamento na região"
 ],
 "Limpiar filtros": [
  "Clear filters",
  "Limpar filtros"
 ],
 "Si la toma de Romero hubiera seguido abierta": [
  "If Romero had been taken, he would have remained open",
  "Se a toma de Romero tivesse seguido aberta"
 ],
 "· El modelo estima": [
  "· The model estimates",
  "· O modelo estima"
 ],
 "a 6,43 km de la toma. El viaje hasta ese punto tardaría 2 h 58 min. Se desconoce si ingresó agua del río.": [
  "a 6,43 km de la toma. El viaje hasta ese punto tardaría 2 h 58 min. Se desconoce si ingresó agua del río.",
  "a 6,43 km da toma. A viagem até esse ponto demoraria 2 h 58 min. Desconhece-se se ele entrou água do rio."
 ],
 "906 registros": [
  "906 records",
  "906 registros"
 ],
 "Metal disuelto": [
  "Dissolved metal",
  "Metal dissolvido"
 ],
 "Ver toda la red": [
  "View full network",
  "Ver toda a rede"
 ],
 "Río · Manganeso total (mg/L)": [
  "River · Total manganese (mg/L)",
  "Rio · Manganês total (mg/L)"
 ],
 "Canales · manganeso disuelto": [
  "Canals · dissolved manganese",
  "Canais · manganês dissolvido"
 ],
 "(% del valor inicial)": [
  "(% of initial level)",
  "(% do valor inicial)"
 ],
 "La línea continua muestra el manganeso del río a la hora indicada. En cada canal, los colores punteados muestran cuánto queda de la concentración inicial cuando el centro de la descarga pasa por cada lugar. El círculo sigue su avance. Los tramos violetas carecen de una estimación local.": [
  "The solid line shows river manganese at the selected time. The dashes on each canal show the percentage of the initial concentration remaining as the center of the pulse passes each location. The circle follows its movement. Purple sections have no local estimate.",
  "A linha contínua mostra o manganês no rio no horário escolhido. Nos canais, os traços coloridos indicam a porcentagem da concentração inicial que resta quando o centro da descarga passa por cada ponto. O círculo acompanha seu avanço. Os trechos em roxo não têm estimativa local."
 ],
 "¿Cómo cambia la concentración a lo largo del canal?": [
  "How does the concentration change along the canal?",
  "Como a concentração varia ao longo do canal?"
 ],
 "Descargar la serie del metal seleccionado ↓": [
  "Download the selected metal series ↓",
  "Baixar a série do metal selecionado ↓"
 ],
 "Descargar las 8.154 simulaciones ↓": [
  "Download all 8.154 simulations ↓",
  "Baixar as 8.154 simulações ↓"
 ],
 "Descargar los 107 escenarios con toma abierta ↓": [
  "Download the 107 open-intake scenarios ↓",
  "Baixar os 107 cenários com captação aberta ↓"
 ],
 "Qué calcula la simulación y qué se desconoce": [
  "What the simulation estimates and what remains unknown",
  "O que a simulação estima e o que ainda não sabemos"
 ],
 "El pulso representa una descarga breve. Su centro avanza con el agua y su concentración máxima disminuye al dispersarse. El cálculo empieza en el extremo del tramo dibujado, a la hora cero del ejercicio. Ese reloj es independiente de la fecha del derrame.": [
  "The pulse represents a short discharge. Its center advances with water and its maximum concentration decreases when it is dispersed. The calculation begins at the end of the drawn stretch, at the zero hour of exercise. That clock is independent of the date of the spill.",
  "O pulso representa uma descarga breve. O seu centro avança com a água e sua concentração máxima diminui ao se dispersar. O cálculo começa na extremidade do trecho desenhado, na hora zero do exercício. Esse relógio é independente da data do vertido."
 ],
 "Se usa el segmento continuo más largo de cada trazado. El sentido se orienta hacia el interior del canal si se reconoce una toma o conexión cercana. Cuando falta ese dato se usa el orden de los vértices. Para Lo Matta se ilustra un tramo hipotético de 5 km, sin ubicación geográfica.": [
  "The longest continuous segment of each route is used. The direction is oriented towards the interior of the canal if a nearby socket or connection is recognized. When this data is missing, the order of the vertices is used. For Lo Matta a hypothetical stretch of 5 km is illustrated, without geographical location.",
  "É usado o segmento contínuo mais longo de cada traçado. O sentido se orienta para o interior do canal se for reconhecido uma captação ou ligação próxima. Quando falta esse dado é usado a ordem dos vértices. Para Lo Matta, é ilustrada uma parcela hipotético de 5 km, sem localização geográfica."
 ],
 "Se usa una sección trapezoidal de talud 1 a 1. Cuando faltan aforos, el modelo supone una pendiente de 0,05 % y una rugosidad de Manning de 0,025. Estima la velocidad media como R": [
  "A trapezoidal section of slope 1 to 1 is used. When there is a shortage of seats, the model represents a slope of 0,05 % and a roughness of Manning of 0,025. Estimates the average speed as R",
  "Uma seção trapezoidal de talud 1 a 1. Quando faltam aforos, o modelo supõe uma pendente de 0,05 % e uma rugosidade de Manning de 0,025. Estima a velocidade média como R"
 ],
 "√S/n y el caudal como el área mojada multiplicada por esa velocidad. R es el radio hidráulico. Las dimensiones dependen del tipo de canal y son ilustrativas.": [
  "The water flow as the wet area multiplied by that speed. R is the hydraulic radius. Dimensions depend on the type of canal and are illustrative.",
  "√S/n e o vazão como a área molhada multiplicada por essa velocidade. R é o raio hidráulico. As dimensões dependem do tipo de canal e são ilustrativas."
 ],
 "Método de la FAO": [
  "FAO method",
  "Método da FAO"
 ],
 "En Las Mercedes se usa la": [
  "In Las Mercedes the",
  "Em Las Mercedes é usada a"
 ],
 "media histórica de Carena": [
  "historical media of Carena",
  "Média histórica de Carena"
 ],
 "de 10,16 m³/s como referencia. La velocidad se obtiene al dividir ese caudal por la sección supuesta. Se desconoce el caudal real durante el derrame.": [
  "of 10,16 m³/s as a reference. The flow rate divided by the assumed cross section gives the velocity. Flow during the spill is unknown.",
  "de 10,16 m³/s como referência. A velocidade é a vazão dividida pela área da seção presumida. A vazão durante o vazamento é desconhecida."
 ],
 "En los 107 puntos con una ruta desde la toma se calcula por separado cuánto manganeso total habría llegado desde el río si la toma hubiera seguido abierta. Se aplica a toda la ruta la velocidad estimada para el tramo de destino y se desplaza la serie del río por el tiempo de viaje, sin pérdidas ni mezcla. La tabla de nueve metales usa otro escenario, una descarga breve al comienzo de cada tramo.": [
  "In the 107 points with a route from the intake, it is calculated separately how much total manganese would have arrived from the river if the intake had remained open. The estimated speed for the stretch of destination is applied to the entire route and the series of the river is moved by the travel time, without loss or mixture. The nine-metal table uses another scenario, a brief discharge at the beginning of each stretch.",
  "Nos 107 pontos com uma rota desde a toma, calcula-se separadamente quanto manganês total teria chegado desde o rio se a toma tivesse seguido aberta. Aplica-se a toda a rota a velocidade estimada para o trecho de destino e desloca-se a série do rio pelo tempo de viagem, sem perdas ou mistura. A tabela de nove metais usa outro cenário, uma descarga breve no início de cada trecho."
 ],
 "Los nueve metales se tratan como trazadores disueltos conservativos. Con iguales supuestos siguen la misma trayectoria. No se modelan reacciones químicas, sedimentación, adsorción, aportes laterales, compuertas ni reparto entre predios. El cálculo omite la concentración de fondo. El resultado no sirve para decidir si se puede regar.": [
  "The nine metals are treated as dissolving conservative tracers. With equal assumptions they follow the same path. Chemical reactions, sedimentation, adsorption, lateral inputs, floodgates or distribution between properties are not modelled. The calculation omits the background concentration. The result does not serve to decide if it can be watered.",
  "Os nove metais são tratados como traçadores dissolvidos conservativos. Com iguais pressupostos seguem a mesma trajetória. Não se modelam reações químicas, sedimentação, adsorção, contribuições laterais, comportas ou repartição entre predios. O cálculo omite a concentração de fundo. O resultado não serve para decidir se pode regar."
 ],
 "Consulta las referencias sobre": [
  "Refers to references on",
  "Consulta as referências sobre"
 ],
 "tiempos de viaje y dispersión del USGS": [
  "USGS travel and dispersal times",
  "tempo de viagem e dispersão do USGS"
 ],
 "y sobre": [
  "and on",
  "e sobre"
 ],
 "transporte de un pulso gaussiano": [
  "transport of a Gaussian pulse",
  "transporte de um pulso gaussiano"
 ],
 "¿Qué se sabe del derrame en este sector?": [
  "What do we know about the spill in this area?",
  "O que sabemos sobre o vazamento nesta região?"
 ],
 "Canal con captación directa · 12,74 km de trazado": [
  "Canal with direct catch · 12,74 km of route",
  "Canal com captação direta · 12,74 km de traçado"
 ],
 "Km 98,81 del recorrido": [
  "Km 98,81 of the route",
  "Km 98,81 do percurso"
 ],
 "Estado sin confirmar": [
  "Status unconfirmed",
  "Situação não confirmada"
 ],
 "No se encontró un aviso individual para este canal.": [
  "No individual closure notice was found for this canal.",
  "Não foi encontrado um aviso específico para este canal."
 ],
 "Derrame · 22 dic · 06:00": [
  "Drain · 22 Dec · 06:00",
  "Derrame · 22 dic · 06: 00"
 ],
 "Hora seleccionada": [
  "Selected time",
  "Horário selecionado"
 ],
 "Máximo antes del 19 dic": [
  "Peak before Dec 19",
  "Máximo antes de 19 de dez."
 ],
 "Máximo desde el 19 dic": [
  "Peak from Dec 19 onward",
  "Máximo a partir de 19 de dez."
 ],
 "La curva muestra el manganeso en el río junto a la bocatoma. Para saber cuánto entró al canal se necesitan datos de apertura y caudal.": [
  "The curve shows manganese in the river at the intake. Estimating how much entered the canal requires flow and opening records.",
  "A curva mostra o manganês no rio junto à captação. Para saber quanto entrou no canal, são necessários dados de abertura e vazão."
 ],
 "Ver el escenario del derrame con la toma abierta →": [
  "View the spill scenario with the intake open →",
  "Ver o cenário do vazamento com a captação aberta →"
 ],
 "Cierre de Las Mercedes →": [
  "Las Mercedes closure →",
  "Fechamento de Las Mercedes →"
 ],
 "Cultivos y riego →": [
  "Crops and irrigation →",
  "Cultivos e irrigação →"
 ],
 "Catastro, fuentes y cobertura del modelo del río": [
  "Land, sources and coverage of the river model",
  "Catastro, fontes e cobertura do modelo do rio"
 ],
 "La CNR identifica": [
  "CNR identifies",
  "A CNR identifica"
 ],
 "con código de cuenca 057. Se añadió el recorrido de Cauce Unión del mapa de la Asociación de Canalistas de Mallarauco y la ficha de Lo Matta del primer tramo del Mapocho. Algunos trazados son partes de un mismo sistema. El listado no equivale al número de captaciones ni de canales activos.": [
  "with basin code 057. The route of Canuce Unión from the map and information about Lo Matta's first instalment have been added to its list, but some are parts for a single system as an important figure that does not mean how many catchments or active canals can be found at this stage)",
  "Com o código de bacia 057. O percurso de Cauce União foi adicionado do mapa da Associação de Canais de Mallarauco e a ficha de Lo Matta do primeiro trecho do Mapocho. Alguns traçados são partes de um mesmo sistema. A lista não equivale ao número de captações ou de canais ativos."
 ],
 "Entre los": [
  "Among the",
  "Entre os"
 ],
 "del San Francisco, el Mapocho y la tercera sección del Maipo hay 42 captaciones directas y 100 ramales. Se pudieron asociar 41 bocatomas. El modelo del río permite estimar la concentración junto a 35 y simular el viaje desde la toma hasta 107 destinos, incluida la red de ramales. El": [
  "The Mapocho and the third section of the Maipo are 42 direct and 100 branch captures. 41 water intakes could be associated. The model of the river allows to estimate the concentration next to 35 and simulate the journey from the intake up to 107 destinations, including the network of branches.",
  "do São Francisco, o Mapocho e a terceira seção do Maipo existem 42 captações diretas e 100 ramais. Foram associadas 41 tomas de água. O modelo do rio permite estimar a concentração junto a 35 e simular a viagem desde a captação até 107 destinos, incluindo a rede de ramais."
 ],
 "anuncio de los 19 cierres": [
  "announcement of the 19 closures",
  "anúncio dos 19 encerramentos"
 ],
 "no individualiza cada toma.": [
  "does not individualize each shot.",
  "Não individualiza cada toma."
 ],
 "Los nombres y la estructura de los sistemas se contrastaron con la": [
  "The names and structure of the systems were contrasted with the",
  "Os nomes e a estrutura dos sistemas foram contrastados com a"
 ],
 "Junta del primer tramo": [
  "Meeting of the first tranche",
  "Junta da primeira fracção"
 ],
 ", la": [
  ", la",
  ", a"
 ],
 "Junta de la tercera sección": [
  "Board of the third section",
  "Junta da terceira secção"
 ],
 "y la": [
  "and the",
  "e a"
 ],
 ". Los nombres alternativos permiten buscar un mismo trazado por su nombre de uso local.": [
  ". Alternative names allow searching for the same trace by their local name.",
  "Os nomes alternativos permitem procurar um mesmo traçado pelo seu nome de uso local."
 ],
 "La": [
  "The",
  "La"
 ],
 "Junta de Vigilancia de la Tercera Sección": [
  "Third Section Monitoring Board",
  "Conselho de Vigilância da Terceira Secção"
 ],
 "describe aportes de agua tratada desde La Farfana y El Trebal. Su importancia varía entre las captaciones de Las Mercedes, Esperanza Alto y Mallarauco. El cálculo entre puntos del río no reproduce esas mezclas en cada compuerta.": [
  "It describes the contributions of water treated from La Farfana and El Trebal. Its importance varies between the captures of Las Mercedes, Esperanza Alto and Mallarauco. The calculation between points of the river does not reproduce these mixtures in each gate.",
  "Ele descreve contribuições de água tratada desde La Farfana e El Trebal. Sua importância varia entre as captações de Las Mercedes, Esperanza Alto e Mallarauco. O cálculo entre pontos do rio não reproduz essas misturas em cada porta."
 ],
 "La Comisión Nacional de Riego": [
  "The National Irrigation Commission",
  "A Comissão Nacional de Riego"
 ],
 "registra 6 trazados asociados al San Francisco, 87 al Mapocho y 49 a la tercera sección del Maipo. Se incluyeron los registros de estas tres fuentes en la cuenca 057. Un mismo sistema puede tener más de un trazado. El canal San Carlos aporta agua al Mapocho. Su ficha muestra una descarga local hipotética. La concentración del Mapocho queda fuera de ese cálculo.": [
  "records 6 traces associated with San Francisco, 87 to Mapocho and 49 to the third section of the Maipo. Records of these three sources were included in the basin 057. The same system can have more than one trace. The San Carlos canal provides water to the Mapocho. Its file shows a hypothetical local discharge. The concentration of Mapocho is out of that calculation.",
  "registra 6 traçados associados ao São Francisco, 87 ao Mapocho e 49 à terceira seção do Maipo. Foram incluídos os registros dessas três fontes na bacia 057. Um mesmo sistema pode ter mais de um traçado. O canal San Carlos traz água ao Mapocho. Sua ficha mostra uma descarga local hipotética. A concentração do Mapocho fica fora desse cálculo."
 ],
 "Se cruzaron los códigos de los canales de 2020 con las bocatomas de 2021. Usamos las coordenadas Este y Norte declaradas en PSAD56, huso 19 sur, y las contrastamos con el trazado de los canales. Para Las Mercedes se mantuvo el punto de referencia de la ficha individual. Las ubicaciones son aproximadas.": [
  "The codes of the 2020 canals were crossed with the 2021 water intakes. We used the coordinates East and North declared in PSAD56, spindle 19 south, and we contrasted them with the canal layout. For Las Mercedes the reference point of the individual tab was maintained. The locations are approximate.",
  "Os códigos dos canais de 2020 foram cruzar com as tomadas de água de 2021. Usamos as coordenadas Este e Norte declaradas em PSAD56, huso 19 sul, e as contrastamos com o traçado dos canais. Para Las Mercedes manteve-se o ponto de referência da ficha individual. As localizações são aproximadas."
 ],
 "Para cada bocatoma se proyectó su ubicación sobre el río. Como criterio de esta aplicación se omitió el cálculo si faltaba una coordenada, si la separación superaba 500 m o si el punto del Maipo quedaba antes de la confluencia. Se interpoló el manganeso total entre los dos puntos vecinos de la simulación en escala logarítmica. En cada ramal se muestra la referencia de su matriz cuando se pudo identificar.": [
  "For each water intake, its location over the river was projected. As a criterion of this application, the calculation was omitted if a coordinate was missing, if the separation exceeded 500 m or if the point of the Maipo was left before the confluence. The total manganese was interpolated between the two neighboring points of the simulation on a logarithmic scale. Each branch shows the reference of its matrix when it could be identified.",
  "Para cada captação de água, foi projetada a sua localização sobre o rio. Como critério desta aplicação, o cálculo foi omitido se faltava uma coordenada, se a separação superava 500 m ou se o ponto do Maipo ficava antes da confluência. O manganês total foi interpolado entre os dois pontos vizinhos da simulação em escala logarítmica. Em cada ramol mostra-se a referência de sua matriz quando pôde ser identificado."
 ],
 "En el mapa inicial también puedes simular el viaje con la toma abierta. Hay una ruta continua hasta un punto de referencia en 107 de los 142 trazados. En cada caso se usa el punto medio de la línea más larga del trazado y se busca la conexión más corta desde la bocatoma a través de sus canales de origen. Se admiten separaciones de hasta 60 m entre extremos y trazados y de 250 m entre la toma y su canal. En Las Mercedes puedes elegir otros puntos. El tiempo de viaje depende de la velocidad que elijas. La concentración estimada en destino es la que tenía el río al entrar el agua, sin considerar pérdidas, dilución ni retención.": [
  "In the initial map you can also simulate the trip with the open take. There is a continuous route to a reference point in 107 of the 142 routes. In each case the midpoint of the longest line of the route is used and the shortest connection is sought from the water intake through its source canals. Separations of up to 60 m between ends and lines and 250 m between the intake and its canal are allowed. In Las Mercedes you can choose other points. The travel time depends on the speed you choose. The estimated concentration in destination is that of the river when entering the water, without considering losses, dilution or retention.",
  "No mapa inicial você também pode simular a viagem com a toma aberta. Há uma rota contínua até um ponto de referência em 107 dos 142 traçados. Em cada caso, o ponto médio da linha mais longa do traçado é usado e se busca a conexão mais curta desde a captação de água através de seus canais de origem. São permitidas separações de até 60 m entre extremos e traçados e de 250 m entre a toma e seu canal. Em Las Mercedes podem escolher outros pontos. O tempo de viagem depende da velocidade que escolher. A concentração estimada em destino é a que tinha o rio ao entrar a água, sem considerar perdas, diluição ou retenção."
 ],
 "Se compara el máximo anterior al 19 con el máximo desde ese día. El cambio puede deberse a varios pulsos, la mezcla de aguas y el tiempo de tránsito. No permite atribuir toda la diferencia a una sola descarga. Se necesitarían aforos, horarios de apertura, muestras y datos de reparto para estimar cuánto llegó a cada predio.": [
  "It compares the maximum before 19 with the maximum from that day. The change can be due to several pulses, the mixing of water and the transit time. It does not allow to attribute the whole difference to a single discharge. It would take capacity, opening hours, samples and distribution data to estimate how much it reached each site.",
  "Compara-se o máximo acima de 19 com o máximo desde esse dia. A mudança pode ser devida a vários pulsos, a mistura de águas e o tempo de trânsito. Não permite atribuir toda a diferença a uma única descarga. São necessários aforos, horários de abertura, amostras e dados de distribuição para estimar quanto chegou a cada predio."
 ],
 "¿En qué puntos del río se concentra más manganeso?": [
  "What points of the river is most manganese concentrated?",
  "Em que pontos do rio se concentra mais manganês?"
 ],
 "Cada fila representa el agua del río frente a una bocatoma. Se comparan las 35 ubicaciones con estimación fluvial, incluso si se informó del cierre de la captación. El reloj corresponde al derrame y es independiente del ejercicio hipotético. Selecciona el nombre de un canal para ubicarlo en el mapa.": [
  "Each row represents the water of the river in front of a water intake. The 35 locations are compared with river estimate, even if the catch was reported to be closed. The clock corresponds to the spill and is independent of the hypothetical exercise. Select the name of a canal to place it on the map.",
  "Cada linha representa a água do rio em frente a uma toma de água. As 35 localizações são comparadas com estimativas fluviais, mesmo que o fecho da captação tenha sido relatado. O relógio corresponde ao vertido e é independente do exercício hipotético. Selecciona o nome de um canal para colocá-lo no mapa."
 ],
 "Ordenar por": [
  "Sort by",
  "Ordenar por"
 ],
 "Concentración a la hora elegida": [
  "Concentration at chosen time",
  "Concentração na hora escolhida"
 ],
 "Máximo antes del 19 de diciembre": [
  "Maximum before 19 December",
  "Máximo antes de 19 de Dezembro"
 ],
 "Máximo desde el 19 de diciembre": [
  "Maximum since 19 December",
  "Máximo desde 19 de dezembro"
 ],
 "Distancia desde Los Bronces": [
  "Distance from Los Bronces",
  "Distância de Los Bronces"
 ],
 "Origen": [
  "Source",
  "Origem"
 ],
 "Km de río": [
  "River km",
  "Km do rio"
 ],
 "Hora elegida": [
  "Selected time",
  "Horário escolhido"
 ],
 "Máximo antes del 19": [
  "Maximum before 19",
  "Máximo antes de 19"
 ],
 "Máximo desde el 19": [
  "Maximum since 19",
  "Máximo a partir de 19"
 ],
 "Las concentraciones se expresan en mg/L. Las barras comparan los valores simulados entre sí. El color no indica si el agua es apta para riego.": [
  "Concentrations are expressed in mg/L. Bars compare simulated values to each other. Color does not indicate whether water is suitable for irrigation.",
  "As concentrações são expressas em mg/L. As barras comparam os valores simulados entre si. A cor não indica se a água é apta para irrigação."
 ],
 "¿Cómo avanzó el manganeso por el río y hacia el mar?": [
  "How did the manganese advance down the river and into the sea?",
  "Como avançou o manganês pelo rio e para o mar?"
 ],
 "La barra permite comparar el río y la desembocadura a una misma hora. En": [
  "The bar allows you to compare the river and mouth at the same time.",
  "A barra permite comparar o rio e a desembocadura a uma mesma hora."
 ],
 "puedes elegir el recorrido de riego que te interesa. Las Mercedes tiene además un análisis de cierre con antecedentes de su bocatoma.": [
  "you can choose the irrigation route that interests you. Las Mercedes also has a closure analysis with a history of its water intake.",
  "Você pode escolher o percurso de irrigação que te interessa. Las Mercedes também tem uma análise de fechamento com antecedentes de sua captação de água."
 ],
 "Sin estimación": [
  "No estimate",
  "Sem estimativa"
 ],
 "Ver todos los canales →": [
  "View all canals →",
  "Ver todos os canais →"
 ],
 "Cierre de Las Mercedes": [
  "Las Mercedes closure",
  "Fechamento de Las Mercedes"
 ],
 "Desde Los Bronces hasta la desembocadura hay 217 km de cauce. Las últimas muestras de laboratorio de la serie de la SMA se tomaron en Junta Molina, a 29,39 km del vertido. Aguas abajo, el modelo usa caudales supuestos.": [
  "From Los Bronces to the mouth there are 217 km of riverbed. The last laboratory samples of the SMA series were taken in Junta Molina, 29,39 km from the discharge. Waters below, the model uses supposed water flows.",
  "Desde Los Bronces até à desembocadura há 217 km de cauce. As últimas amostras laboratoriais da série da SMA foram tiradas em Junta Molina, a 29,39 km do vertido. Águas abaixo, o modelo usa fluxos de água supostos."
 ],
 "Modelo calibrado": [
  "Calibrated model",
  "Modelo calibrado"
 ],
 "El recorrido de la descarga": [
  "The route of the discharge",
  "O percurso da descarga"
 ],
 "La concentración cambia a medida que el agua avanza por el río. Los afluentes diluyen el manganeso y parte del metal queda retenida en el cauce. Por eso el color puede variar de un tramo a otro incluso mientras la faena sigue descargando.": [
  "The concentration changes as the water advances through the river. The tributaries dilute the manganese and some of the metal is held back in the canal. Therefore, the color may vary from one stretch to another even while the mining operation continues to discharge.",
  "A concentração muda à medida que a água avança pelo rio. Os afluentes diluim o manganês e parte do metal fica retida no leito. Por isso a cor pode variar de um trecho para outro mesmo enquanto a operação mineira continua descarregando."
 ],
 "¿Por qué no se ve todo el río en rojo?": [
  "Why don't you see the whole river in red?",
  "Por que não se vê todo o rio em vermelho?"
 ],
 "El rojo indica al menos 50 mg/L de manganeso. El 19 de diciembre a las 14:00, el modelo estimaba 353 mg/L en Túnel Ortiga y 56,8 mg/L en Junta Molina. A esa misma hora, en la confluencia con el Maipo estimaba apenas 0,51 mg/L.": [
  "Red indicates at least 50 mg/L of manganese. On December 19 at 14:00, the model estimated 353 mg/L in Túnel Ortiga and 56,8 mg/L at Junta Molina. At the same time, at the confluence with Maipo it estimated only 0,51 mg/L.",
  "O vermelho indica pelo menos 50 mg/L de manganês. Em 19 de dezembro às 14:00, o modelo estimava 353 mg/L em Túnel Ortiga e 56,8 mg/L em Junta Molina. A mesma hora, na confluência com o Maipo estimava apenas 0,51 mg/L."
 ],
 "El 22 de diciembre a las 06:00, la concentración simulada había bajado a 0,86 mg/L en Junta Molina y a 0,50 mg/L en la confluencia con el Maipo, donde el máximo de 7,36 mg/L pasó el 21 de diciembre a las 14:00. La diferencia refleja el tiempo que tarda el agua en recorrer el cauce.": ["At 06:00 on December 22, simulated concentrations had fallen to 0,86 mg/L at Junta Molina and to 0,50 mg/L at the Maipo confluence, where the 7,36 mg/L peak passed on December 21 at 14:00. The difference reflects travel time.", "Às 06:00 de 22 de dezembro, a concentração simulada havia caído para 0,86 mg/L em Junta Molina e para 0,50 mg/L no encontro com o Maipo, onde o máximo de 7,36 mg/L passou em 21 de dezembro às 14:00. A diferença reflete o tempo de percurso."],
 "El 22 de diciembre a las 06:00, la concentración simulada había bajado a 0,864 mg/L en Junta Molina y subido a 0,502 mg/L en la confluencia con el Maipo. La diferencia refleja el tiempo que tarda el agua en recorrer el cauce.": [
  "At 06:00 on December 22, simulated concentrations had fallen to 0,864 mg/L at Junta Molina and risen to 0,502 mg/L at the Maipo confluence. The difference reflects travel time.",
  "Às 06:00 de 22 de dezembro, a concentração simulada havia caído para 0,864 mg/L em Junta Molina e subido para 0,502 mg/L no encontro com o Maipo. A diferença reflete o tempo de percurso."
 ],
 "Junta con el Maipo, km 129": [
  "Together with the Maipo, km 129",
  "Junta com o Maipo, km 129"
 ],
 "Concentración máxima a lo largo del río": [
  "Maximum concentration along the river",
  "Concentração máxima ao longo do rio"
 ],
 "La zona gris comienza donde termina la serie de muestras. En ese tramo el modelo usa caudales estimados. Los puntos de prensa corresponden a un solo día y su ubicación es aproximada.": [
  "The grey area begins where the series of samples ends. In this stretch the model uses estimated water flows. Press points correspond to a single day and their location is approximate.",
  "A zona cinzenta começa onde termina a série de amostras. Nesse trecho, o modelo usa fluxos de água estimados. Os pontos de imprensa correspondem a um só dia e sua localização é aproximada."
 ],
 "¿Cuánto se acercan las simulaciones a las mediciones?": [
  "How close are the simulations to the measurements?",
  "Quanto se aproximam as simulações às medições?"
 ],
 "La línea es la mediana de las 100 simulaciones que mejor se ajustaron a los datos. La franja azul es el rango probable: en manganeso y cobre suma a la dispersión de esas simulaciones el error del modelo frente a las muestras. Si refleja bien la incertidumbre, dentro deberían quedar unas 9 de cada 10 mediciones. La tabla muestra cuántas quedaron dentro en cada punto.": ["The line is the median of the 100 simulations that best fit the data. The blue band is the likely range: for manganese and copper it adds the model's error against the samples to the spread of those simulations. If it reflects uncertainty well, about 9 in 10 measurements should fall inside. The table shows how many did at each point.", "A linha é a mediana das 100 simulações que melhor se ajustaram aos dados. A faixa azul é a faixa provável: no manganês e no cobre, soma à dispersão dessas simulações o erro do modelo frente às amostras. Se reflete bem a incerteza, cerca de 9 em cada 10 medições deveriam ficar dentro. A tabela mostra quantas ficaram dentro em cada ponto."],
 "Dentro de la franja": [
  "Inside the stripe",
  "Dentro da faixa"
 ],
 "Error típico": [
  "Typical error",
  "Erro típico"
 ],
 "Sesgo": [
  "Bias",
  "Sesgo"
 ],
 "¿Se usó para calibrar?": [
  "Was it used to calibrate?",
  "Foi usado para medir?"
 ],
 "Un error típico de 2× significa que la estimación suele diferir de la medición por un factor de dos. El sesgo se calcula dividiendo cada estimación por la medición correspondiente y tomando la mediana. Un sesgo mayor que 1 indica que el modelo tiende a sobreestimar. Si es menor que 1, tiende a subestimar. En Junta Molina, el error y el sesgo comparan la muestra con el agua mezclada más 0,244 veces lo que la excede el punto Antes de Yerba Loca, igual que en la calibración, porque ahí los dos brazos aún no se mezclan del todo. La franja corresponde al agua mezclada.": [
  "A typical error of 2× means that the estimate usually differs from the measurement by a factor of two. The bias is calculated by dividing each estimate by the corresponding measurement and taking the median. A bias greater than 1 indicates that the model tends to overestimate. If it is less than 1, it tends to underestimate. At Junta Molina, the error and bias compare the sample with the mixed water plus 0,244 times the excess at the site upstream of Yerba Loca, as in the calibration, because the two branches are not yet fully mixed there. The band shows the mixed water.",
  "Um erro típico de 2× significa que a estimativa geralmente difere da medição por um fator de dois. O viés é calculado dividindo cada estimativa pela medida correspondente e tomando a mediana. Um viés maior que 1 indica que o modelo tende a sobreestimar. Se é menor que 1, tende a subestimar. Em Junta Molina, o erro e o viés comparam a amostra com a água misturada mais 0,244 vezes o excesso do ponto a montante de Yerba Loca, como na calibração, porque ali os dois braços ainda não se misturaram totalmente. A faixa corresponde à água misturada."
 ],
 "¿Cuánto manganeso habría entrado al canal con y sin cierre?": [
  "How much manganese would I have entered the canal with and without closure?",
  "Quanto manganês teria entrado no canal com e sem fechamento?"
 ],
 "El": [
  "The",
  "El"
 ],
 "19 de diciembre": [
  "19 December",
  "19 de Dezembro"
 ],
 "se cerró la bocatoma en Maipú. Se interrumpió la captación de agua del Mapocho para regar en Curacaví y María Pinto. El cierre no permite saber cuánto manganeso quedó en el agua retenida. Según la simulación, el máximo en el río frente a la bocatoma habría ocurrido dos días después, con": [
  "The water supply in Maipú was closed. The Mapocho water collection was interrupted to water in Curacaví and María Pinto. The closure does not allow to know how much manganese was left in the water retained. According to the simulation, the maximum in the river in front of the water supply would have occurred two days later, with",
  "A água foi fechada em Maipú. A captação de água do Mapocho foi interrompida para regar em Curacaví e Maria Pinto. O fechamento não permite saber quanto manganês ficou na água retida. Segundo a simulação, o máximo no rio frente à toma de água teria ocorrido dois dias depois, com"
 ],
 ". Para comparar los escenarios se usó la media histórica de Carena (10,16 m³/s) y una velocidad estimada de 1 m/s.": [
  "To compare the scenarios, we used a historic mean of Berena (10,16 m³/s) and an estimated 1 million g.",
  ". Para comparar los escenarios se usó la media histórica de Carena (10,16 m³/s) y una velocidad estimada de 1 m/s."
 ],
 "Se desconocen el caudal captado y la hora exacta del cierre.": [
  "The water flow captured and the exact time of closure are unknown.",
  "Desconhece-se o vazão captado e a hora exata do fechamento."
 ],
 "Cierre supuesto": [
  "Assumed closure",
  "Fechamento hipotético"
 ],
 "Al comenzar el 19": [
  "At the beginning of 19th",
  "Ao iniciar o 19"
 ],
 "Al mediodía del 19": [
  "At noon on the 19th",
  "Ao meio-dia de 19"
 ],
 "Al terminar el 19": [
  "At the end of 19th",
  "Ao terminar o 19"
 ],
 "Sin cierre": [
  "No closure",
  "Sem fechamento"
 ],
 "Tramo del canal": [
  "Canal layout",
  "Tramo do canal"
 ],
 "Cómo se estimó el ingreso de manganeso": [
  "How manganese income was estimated",
  "Como se estimou o ingresso de manganês"
 ],
 "Para estimar la concentración del Mapocho frente a la bocatoma (km 90,47), se interpolan en escala logarítmica los valores horarios en Colina y en la confluencia con el Maipo. La estimación puede perder aumentos breves y no representa por separado la mezcla con el Zanjón de la Aguada.": [
  "To estimate the concentration of the Mapocho against the water intake (km 90,47), the time values are interpolated on a logarithmic scale in Colina and in the confluence with the Maipo. The estimate may lose short increments and does not represent separately the mixture with the Zanjón de la Aguada.",
  "Para estimar a concentração do Mapocho em comparação com a toma de água (km 90,47), os valores horários em Colina e a confluência com o Maipo são interpolados em escala logarítmica. A estimativa pode perder aumentos breves e não representa separadamente a mistura com o Zanjón da Águada."
 ],
 "La carga adicional se calcula desde el inicio de la simulación hasta la hora elegida. Se resta el valor inicial del río, se integra el exceso positivo por hora y se multiplica por el caudal supuesto. La simulación del Maipo mantiene los caudales originales. Cambiar la captación en este ejercicio no recalcula el flujo hacia el mar. Los extremos del día permiten comparar dos posibles horarios de cierre.": [
  "The additional load is calculated from the beginning of the simulation to the chosen time. The initial value of the river is subtracted, the positive excess per hour is integrated and multiplied by the assumed water flow. The simulation of Maipo maintains the original water flows. Changing the uptake in this exercise does not recalculate the flow to the sea. The ends of the day allow to compare two possible closing times.",
  "A carga adicional é calculada desde o início da simulação até à hora escolhida. O valor inicial do rio é reduzido, integra-se o excesso positivo por hora e multiplica-se pelo vazão claro. A simulação do Maipo mantém os fluxos de água originais. Mudar a captação neste exercício não recalcula o fluxo para o mar. Os extremos do dia permitem comparar dois possíveis horários de encerramento."
 ],
 "El ejercicio supone que el agua avanza por el canal a velocidad constante, sin nuevos aportes, pérdidas ni retención. Al cerrar la compuerta deja de entrar agua desde el río. El agua que ya circulaba puede seguir avanzando. Se desconoce cuánto quedó en los ramales o llegó a los cultivos.": [
  "The exercise supposes that the water advances through the canal at constant speed, without new contributions, losses or retention. As the gate closes, water stops entering from the river. The water that was already circulating can continue to advance. It is unknown how much remained in the branches or reached the crops.",
  "O exercício supõe que a água avança pelo canal a velocidade constante, sem novas contribuições, perdas ou retenção. Ao fechar a porta deixa de entrar água do rio. A água que já circulava pode continuar avançando. Desconhece-se o quanto ficou nos ramais ou chegou às culturas."
 ],
 "Las Mercedes · El violeta indica que falta una estimación": [
  "Las Mercedes · Violet indicates missing estimate",
  "Las Mercedes · O violeta indica que falta uma estimativa"
 ],
 "Ver en el mapa general →": [
  "See on the general map →",
  "Ver no mapa geral →"
 ],
 "Del Mapocho a los valles de Curacaví y María Pinto": [
  "From Mapocho to the valleys of Curacaví and María Pinto",
  "Do Mapocho aos vales de Curacaví e Maria Pinto"
 ],
 "El punto violeta indica el tramo elegido. La carga calculada corresponde a la entrada del canal. Para conocer la exposición de un predio se necesitan los turnos de riego, el volumen aplicado y mediciones en su ramal.": [
  "The violet point indicates the chosen stretch. The calculated load corresponds to the canal input. To know the exposure of a site you need the irrigation shifts, the applied volume and measurements in its branch.",
  "O ponto violeta indica o trecho escolhido. A carga calculada corresponde à entrada do canal. Para conhecer a exposição de um predio são necessários os turnos de irrigação, o volume aplicado e medições em seu ramal."
 ],
 "Trazado de la CNR": [
  "Trace of the CNR",
  "Traçado da CNR"
 ],
 "Ubicación de la bocatoma": [
  "Location of the water intake",
  "Localização da toma de água"
 ],
 "Asociación de Canalistas": [
  "Association of Canalists",
  "Associação de Canais"
 ],
 "¿Qué se encontró en la bocatoma?": [
  "What was found in the water intake?",
  "O que foi encontrado na água?"
 ],
 "Según un documento que difundió Radio ADN, en una muestra del": [
  "According to a document that broadcast Radio D.N.A., in a sample of the",
  "De acordo com um documento que difundiu a Radio DNA, em uma amostra do"
 ],
 "2 de diciembre": [
  "2 December",
  "2 de Dezembro"
 ],
 "se encontraron cuatro metales por encima de los límites para riego. La concentración de manganeso fue": [
  "Four metals were found above irrigation limits.",
  "Quatro metais foram encontrados acima dos limites para rega. A concentração de manganês foi"
 ],
 "27,8 veces": [
  "27,8 times",
  "27,8 vezes"
 ],
 "el límite.": [
  "the limit.",
  "o limite."
 ],
 "Las barras comparan cada concentración total con su límite de riego según la NCh 1333. Estos resultados provienen de": [
  "The bars compare each total concentration with their irrigation limit according to NCh 1333. These results come from",
  "As barras comparam cada concentração total com o seu limite de irrigação segundo a NCh 1333. Estes resultados provêm de"
 ],
 "un documento citado por ADN": [
  "a document quoted by DNA",
  "um documento citado por ADN"
 ],
 ". Se presentan separados de las mediciones que la empresa entregó a la SMA.": [
  "They are presented separately from the measurements that the company gave to the SMA.",
  ". Apresentam-se separados das medições que a empresa entregou à SMA."
 ],
 "¿Qué se sabe del agua de riego?": [
  "What about irrigation water?",
  "O que se sabe da água de irrigação?"
 ],
 "2 de diciembre · Bocatoma": [
  "December 2 · Water supply",
  "2 de Dezembro · Toma de água"
 ],
 "La muestra corresponde a la entrada del canal. Para conocer la exposición de los cultivos hay que saber si se regó ese día, en qué predios y con qué volumen de agua.": [
  "The sample corresponds to the entrance of the canal. To know the exposure of the crops you have to know if it was watered that day, in what lands and with what volume of water.",
  "A amostra corresponde à entrada do canal. Para conhecer a exposição das culturas, deve-se saber se esse dia foi regozijado, em que predios e com que volume de água."
 ],
 "Radio ADN": [
  "DNA radius",
  "Radio ADN"
 ],
 "18 de diciembre · María Pinto": [
  "December 18 · María Pinto",
  "18 de Dezembro · Maria Pinto"
 ],
 "La alcaldesa informó que un análisis encargado por los canalistas no detectó manganeso. La nota no precisa si se midió en el mismo punto ni el límite de detección del laboratorio.": [
  "The mayor reported that an analysis commissioned by the canalers did not detect manganese. The note does not specify whether it was measured at the same point or the laboratory detection limit.",
  "A prefeitosa informou que uma análise encomendada pelos canalistas não detectou manganês. A nota não precisa se mediu no mesmo ponto nem o limite de detecção do laboratório."
 ],
 "El Maipo": [
  "El Maipo",
  "O Maipo"
 ],
 "19 de diciembre · Cierre preventivo": [
  "19 December · Pretrial closure",
  "19 de Dezembro · Encerramento preventivo"
 ],
 "Se cerró la entrada de agua desde el Mapocho. El cierre limita el ingreso de agua nueva, pero no aclara qué ocurrió con el agua que ya circulaba por el canal.": [
  "The entrance of water was closed from Mapocho. The closure limits the entry of new water, but does not clarify what happened to the water that was already circulating through the canal.",
  "A entrada de água do Mapocho foi fechada. O fechamento limita o ingresso de água nova, mas não esclarece o que aconteceu com a água que já circulava pelo canal."
 ],
 "El Diario de Curacaví": [
  "The Diary of Curacaví",
  "O Diário de Curacaví"
 ],
 "¿Por qué difieren los resultados?": [
  "Why do the results differ?",
  "Por que diferem os resultados?"
 ],
 "La concentración puede cambiar con el lugar y la hora de muestreo. Que un laboratorio no detecte manganeso significa que la cantidad estaba por debajo de lo que su método podía detectar. Con estos antecedentes no se puede evaluar el agua de cada predio.": [
  "The concentration can change with the place and time of sampling. That a laboratory does not detect manganese means that the amount was below what its method could detect. With this background the water of each site cannot be evaluated.",
  "A concentração pode mudar com o local e a hora de amostragem. Que um laboratório não detecte manganês significa que a quantidade estava abaixo do que o seu método podia detectar. Com estes antecedentes, não se pode avaliar a água de cada predio."
 ],
 "Ver cultivos y límites de riego →": [
  "See crops and irrigation limits →",
  "Ver culturas e limites de irrigação →"
 ],
 "¿Cuándo habría llegado el máximo de manganeso a cada distancia?": [
  "When would the maximum manganese have reached every distance?",
  "Quando chegaria o máximo de manganês a cada distância?"
 ],
 "El agua que llega a la costa se mezcla con el mar. En las últimas 24 horas, la concentración estimada en Llolleo subió de": [
  "The water that reaches the coast is mixed with the sea. In the last 24 hours, the estimated concentration in Llolleo rose from",
  "A água que chega à costa se mistura com o mar. Nas últimas 24 horas, a concentração estimada em Llolleo subiu de"
 ],
 "1,22 a 1,42 mg/L": [
  "1,22 to 1,42 mg/L",
  "1,22 a 1,42 mg/L"
 ],
 ". El Maipo habría llevado al mar unas": [
  ". The Maipo would have carried about",
  ". O Maipo teria levado ao mar cerca de"
 ],
 "de manganeso sobre el aporte natural durante esas horas.": [
  "of manganese on the natural contribution during those hours.",
  "de manganês sobre a contribuição natural durante essas horas."
 ],
 "Distancia recorrida en el mar": [
  "Distance travelled at sea",
  "Distância percorrida no mar"
 ],
 "Corriente y profundidad de mezcla": [
  "Mixing current and depth",
  "Corrente e profundidade de mistura"
 ],
 "Recorrido": [
  "Route",
  "Percurso"
 ],
 "Tiempo de viaje": [
  "Travel time",
  "Tempo de percurso"
 ],
 "Aporte a la hora elegida": [
  "Contributions to the chosen time",
  "Aporte à hora escolhida"
 ],
 "Máximo hasta esa hora": [
  "Maximum until that hour",
  "Máximo até essa hora"
 ],
 "Hora del máximo": [
  "Maximum time",
  "Hora do máximo"
 ],
 "¿A qué playas llegó?": [
  "Which beaches did he reach?",
  "A que praias chegou?"
 ],
 "Conocemos la distancia que recorrería el agua en cada escenario. Para identificar playas afectadas se necesitan la dirección real de las corrientes, las mareas, el viento y muestras de agua de mar.": [
  "We know the distance that water would travel in each stage. To identify affected beaches we need the real direction of currents, tides, wind and sea water samples.",
  "Conhecemos a distância que percorreria a água em cada cenário. Para identificar praias afetadas, são necessárias a direção real das correntes, as marés, o vento e as amostras de água do mar."
 ],
 "Cómo se estimó la mezcla en el Pacífico": [
  "How the Mixing was Estimated in the Pacific",
  "Como a mistura foi estimada no Pacífico"
 ],
 "Para cada distancia se calcula cuánto tarda el agua en recorrerla y se consulta la concentración que tenía el río al salir al mar. Se resta el nivel inicial de 0,194 mg/L. Se usa el caudal del modelo en Llolleo (67,9 m³/s) y se reparte ese exceso en una capa de agua de profundidad constante.": ["The model uses travel time to look up the concentration at the river mouth, subtracts the baseline of 0,194 mg/L and spreads the excess through a layer of constant depth, using a modeled flow of 67,9 m³/s at Llolleo.", "O modelo usa o tempo de viagem para consultar a concentração na foz, subtrai o nível inicial de 0,194 mg/L e distribui o excesso numa camada de profundidade constante, considerando uma vazão de 67,9 m³/s em Llolleo."],
 "La dispersión lateral se aproxima mediante la relación de": [
  "The lateral dispersion approaches by means of the",
  "A dispersão lateral se aproxima mediante a relação de"
 ],
 ", con una desviación inicial mínima de 15 m. La concentración en el eje de la corriente se limita al exceso en el río a la hora de salida. Se omiten el fondo natural del océano y el intercambio con los sedimentos. Los tres escenarios ilustran la sensibilidad a la corriente y a la profundidad. Faltan mediciones locales para validar los resultados.": [
  ", with a minimum initial deviation of 15 m. The concentration on the axis of the current is limited to excess in the river at the time of departure. The natural bottom of the ocean and the exchange with sediments are omitted. The three scenarios illustrate the sensitivity to current and depth. There are no local measurements to validate the results.",
  ", com um desvio inicial mínimo de 15 m. A concentração no eixo da corrente limita-se ao excesso no rio à hora de saída. O fundo natural do oceano e o intercâmbio com os sedimentos. Os três cenários ilustram a sensibilidade à corrente e à profundidade. Faltam medidas locais para validar os resultados."
 ],
 "Ver el aporte al mar en el mapa →": [
  "See the contribution to the sea on the map →",
  "Veja a contribuição para o mar no mapa →"
 ],
 "El Maipo en Llolleo": [
  "The Maipo in Llolleo",
  "O Maipo em Llolleo"
 ],
 "En el río, antes de la mezcla": [
  "In the river, before the mixture",
  "No rio, antes da mistura"
 ],
 "Máximo de todo el período": [
  "Maximum for the entire period",
  "Máximo de todo o período"
 ],
 "Madrugada del 21 de diciembre": [
  "Early morning of 21 December",
  "Madrugada de 21 de dezembro"
 ],
 "Los dos valores corresponden al manganeso total en agua dulce. Las fuentes consultadas aún no entregan concentraciones medidas en mar abierto.": [
  "The two values correspond to total manganese in freshwater. The sources consulted do not yet deliver concentrations measured in the open sea.",
  "Os dois valores correspondem ao manganês total em água doce. As fontes consultadas ainda não entregam concentrações medidas no mar aberto."
 ],
 "¿Cómo cambió la concentración en la desembocadura?": [
  "How did the concentration change at the mouth?",
  "Como mudou a concentração na foz?"
 ],
 "El modelo muestra un primer aumento a finales de noviembre. El máximo simulado en Llolleo ocurrió el 21 de diciembre. Selecciona un punto en la curva para ver el recorrido del agua a esa hora en el mapa.": [
  "The model shows an initial rise in late November. The simulated peak at Llolleo was on December 21. Select a point on the curve to see the map at that time.",
  "O modelo mostra um primeiro aumento no fim de novembro. O pico simulado em Llolleo ocorreu em 21 de dezembro. Selecione um ponto na curva para ver o mapa naquele horário."
 ],
 "La línea muestra la mediana de las simulaciones. El mapa avanza en pasos de una hora y se abre en el momento más cercano. La concentración puede bajar aunque siga entrando manganeso al mar.": ["The line shows the median of the simulations. The map moves in one-hour steps and opens at the nearest time. Concentration can fall even while manganese keeps reaching the sea.", "A linha mostra a mediana das simulações. O mapa avança em passos de uma hora e abre no momento mais próximo. A concentração pode cair mesmo que o manganês continue chegando ao mar."],
 "La línea muestra la mediana de las simulaciones. El mapa avanza en pasos de dos horas y se abre en el momento más cercano. La concentración puede bajar aunque siga entrando manganeso al mar.": ["The line shows the median of the simulations. The map moves forward in two-hour steps and opens at the nearest moment. Concentration can go down even if manganese continues to enter the sea.", "A linha mostra a mediana das simulações. O mapa avança em passos de duas horas e se abre no momento mais próximo. A concentração pode descer embora continue a entrar manganês no mar."],
 "Extrapolación": [
  "Extrapolation",
  "Extrapolação"
 ],
 "¿Cuánto manganeso pudo llegar al mar?": [
  "How much manganese could he get to the sea?",
  "Quanto manganês pôde chegar ao mar?"
 ],
 "Hasta las 06:00 del 22 de diciembre, el modelo estima que llegaron a la desembocadura": [
  "Until 06:00 on December 22, the model estimates that they reached the mouth",
  "Até às 06:00 de 22 de dezembro, o modelo estima que chegaram à desembocadura"
 ],
 "unas 42 toneladas de manganeso por encima del aporte natural": ["about 42 tonnes of manganese above natural input", "cerca de 42 toneladas de manganês acima da contribuição natural"],
 ". El 90 % central de las simulaciones abarca de 9,4 a 396 toneladas. En unos 187 km faltan muestras de laboratorio y se desconoce cuánta agua desviaron los canales.": [". 90 % of the simulations range from 9,4 to 396 tons. In some 187 km there are no laboratory samples and it is not known how much water the canals diverted.", ". 90 % das simulações ficam entre 9,4 e 396 toneladas. Em cerca de 187 km faltam amostras laboratoriais e desconhece-se quanta água desviaram os canais."],
 "¿Cómo varía el aporte con la distancia?": [
  "How does the contribution vary with distance?",
  "Como varia a contribuição com a distância?"
 ],
 "El gráfico sigue el agua que salió al mar en el momento de máxima concentración. Compara cuánto aporta ese mismo volumen de agua a distintas distancias bajo los tres supuestos de mezcla.": [
  "The chart follows the water that went out to sea at the moment of maximum concentration. Compare how much this same volume of water contributes at different distances under the three mixing assumptions.",
  "O gráfico segue a água que saiu para o mar no momento da concentração máxima. Compara o quanto esse mesmo volume de água contribui para diferentes distâncias sob os três pressupostos de mistura."
 ],
 "La curva azul representa la corriente de 0,15 m/s y 5 m de profundidad. La franja muestra el intervalo entre los tres escenarios. Las distancias siguen la corriente, cuya dirección se desconoce.": [
  "The blue curve represents the current of 0,15 m/s and 5 m depth. The strip shows the interval between the three scenarios. Distances follow the current, whose direction is unknown.",
  "A curva azul representa a corrente de 0,15 m/s e 5 m de profundidade. A faixa mostra o intervalo entre os três cenários. As distâncias seguem a corrente, cuja direção se desconhece."
 ],
 "¿Qué se ha medido en la costa?": [
  "What has been measured on the coast?",
  "O que foi medido na costa?"
 ],
 "Agua y sedimentos del río": [
  "Water and river sediments",
  "Água e sedimentos do rio"
 ],
 "El 20 de diciembre, el Gobierno Regional de Valparaíso inició una campaña de muestreo en el sector de Cuncumén. Se tomaron muestras para analizar manganeso y otros metales en el bajo Maipo.": [
  "On December 20, the Valparaíso regional government began sampling at Cuncumén to analyze manganese and other metals in the lower Maipo.",
  "Em 20 de dezembro, o Governo Regional de Valparaíso iniciou a coleta de amostras em Cuncumén para analisar manganês e outros metais no baixo Maipo."
 ],
 "Agua de mar": [
  "Seawater",
  "Água do mar"
 ],
 "La Armada tomó muestras el 20 de diciembre. Se informó de vigilancia entre Santo Domingo y Algarrobo. El seguimiento de ese tramo no significa que toda esa costa esté contaminada.": [
  "The Navy took samples on December 20. Monitoring was reported between Santo Domingo and Algarrobo. The extent of monitoring does not establish that the whole coastline was contaminated.",
  "A Marinha coletou amostras em 20 de dezembro. Houve relatos de monitoramento entre Santo Domingo e Algarrobo. Isso não significa que todo o litoral estivesse contaminado."
 ],
 "Diario Financiero": [
  "Financial Journal",
  "Diário Financeiro"
 ],
 "Agua potable": [
  "Drinking water",
  "Água potável"
 ],
 "Los controles del agua que se distribuye a los hogares evalúan el suministro de la red. Para conocer el estado de las playas o de los recursos pesqueros se necesitan análisis específicos.": [
  "Water controls distributed to households assess the supply of the network. Specific analyses are needed to determine the state of beaches or fisheries resources.",
  "Os controlos de água distribuídos às famílias avaliam o fornecimento da rede. Para conhecer o estado das praias ou dos recursos haliêuticos, são necessárias análises específicas."
 ],
 "Delegación Presidencial de Valparaíso": [
  "Presidential Delegation of Valparaiso",
  "Delegação Presidencial de Valparaíso"
 ],
 "El estuario y la vida marina": [
  "Estuary and Marine Life",
  "O estuário e a vida marinha"
 ],
 "En la desembocadura se mezclan agua dulce y salada. Su humedal es un área de alimentación y descanso de": [
  "At the mouth, fresh and salty water is mixed. Its wetland is a feeding and resting area of",
  "Na foz misturam-se água doce e salgada. Seu humedal é uma área de alimentação e descanso de"
 ],
 "aves playeras migratorias": [
  "migratory seabirds",
  "aves playeras migratórias"
 ],
 ". Para evaluar el impacto hay que distinguir cuánto manganeso permanece disuelto, cuánto se deposita en el fondo y cuánto tiempo están expuestos los organismos.": [
  "To assess the impact, it is necessary to distinguish how much manganese remains dissolved, how much is deposited in the bottom and how long the organisms are exposed.",
  ". Para avaliar o impacto, há que distinguir quanto manganês permanece dissolvido, quanto é depositado no fundo e quanto tempo estão expostos os organismos."
 ],
 "Las cifras de la simulación no permiten afirmar que murieron peces, que se contaminaron mariscos o que una playa sea apta para el baño. Los ensayos disponibles sirven para revisar los efectos estudiados en distintas especies.": [
  "The simulation figures do not allow us to claim that fish died, that seafood was contaminated or that a beach was suitable for bathing. The available tests serve to review the effects studied in different species.",
  "Os números da simulação não permitem afirmar que morreram peixes, que contaminaram mariscos ou que uma praia seja apta para o banheiro. Os ensaios disponíveis servem para rever os efeitos estudados em diferentes espécies."
 ],
 "Ver ensayos con algas, anémonas, erizos y peces →": [
  "See trials with algae, anemones, urchins and fish →",
  "Ver ensaios com algas, anémonas, erizos e peixes →"
 ],
 "¿A quiénes pudo afectar el derrame?": [
  "Who could have been affected by the spill?",
  "A quem pôde afetar o vertido?"
 ],
 "Las muestras del río permiten saber qué había en el agua. Para determinar qué ocurrió con las personas, los animales o los cultivos, también necesitamos saber cuánto tiempo estuvieron expuestos y a qué concentraciones.": [
  "The samples of the river let us know what was in the water. To determine what happened to people, animals or crops, we also need to know how long they were exposed and to what concentrations.",
  "As amostras do rio permitem saber o que havia na água. Para determinar o que aconteceu com as pessoas, os animais ou as culturas, também precisamos saber quanto tempo estiveram expostos e quais concentrações."
 ],
 "Salud de las personas": [
  "Human health",
  "Saúde das pessoas"
 ],
 "Modelo 1": [
  "Model 1",
  "Modelo 1"
 ],
 "¿Qué especies son más sensibles al manganeso?": [
  "Which species are most sensitive to manganese?",
  "Que espécies são mais sensíveis ao manganês?"
 ],
 "Las fichas en rosado indican que la concentración estimada en el río igualó o superó la del ensayo. La CL50 es la concentración a la que murió la mitad de los organismos en el laboratorio. La CE50 indica que el efecto estudiado alcanzó el 50 %. Cada ficha indica cuánto duró el ensayo.": [
  "The pink sheets indicate that the estimated concentration in the river equalled or exceeded that of the test. CL50 is the concentration at which half of the organisms died in the laboratory. CE50 indicates that the studied effect reached 50%. Each sheet indicates how long the test lasted.",
  "As fichas de rosa indicam que a concentração estimada no rio igualou ou ultrapassou o do ensaio. A CL50 é a concentração a que morreu metade dos organismos no laboratório. A CE50 indica que o efeito estudado atingiu 50%. Cada ficha indica quanto durou o ensaio."
 ],
 "Exposición": [
  "Exposure",
  "Exposição"
 ],
 "Breve · efectos agudos": [
  "Brief · acute effects",
  "Breve · efeitos agudos"
 ],
 "Prolongada · otros efectos": [
  "Extended · other effects",
  "Prolongada · outros efeitos"
 ],
 "Modelos 2 y 3": [
  "Models 2 and 3",
  "Modelos 2 e 3"
 ],
 "¿Qué proporción de las especies podría verse afectada?": [
  "What proportion of species could be affected?",
  "Que proporção das espécies pode ser afetada?"
 ],
 "Cada punto representa una especie y la concentración a la que se observó un efecto en el laboratorio. Las dos curvas permiten ver cuánto cambia la estimación al usar distintos modelos. La línea naranja señala el nivel de manganeso disuelto que se estimó para el lugar elegido.": [
  "Each point represents a species and the concentration at which an effect was observed in the laboratory. The two curves allow to see how much the estimate changes when using different models. The orange line indicates the level of dissolved manganese that was estimated for the chosen place.",
  "Cada ponto representa uma espécie e a concentração a que se observou um efeito no laboratório. As duas curvas permitem ver o quanto muda a estimativa ao usar diferentes modelos. A linha laranja assinala o nível de manganês dissolvido que foi estimado para o local escolhido."
 ],
 "Curva": [
  "Curve",
  "Curva"
 ],
 "Especies": [
  "Species",
  "Espécies"
 ],
 "Concentración que afecta al 5 % (mg/L, IC 95 %)": [
  "Concentration affecting 5 % (mg/L, 95% CI)",
  "Concentração que afeta 5 % (mg/L, IC 95%)"
 ],
 "Umbral del CCME": [
  "CCME threshold",
  "Umbral do CCME"
 ],
 "Ajuste (valor p)": [
  "Adjustment (p value)",
  "Ajuste (valor p)"
 ],
 "Las dos curvas dan resultados similares, pero hay incertidumbre. Para la exposición breve se estudiaron 17 especies y uno de los intervalos de confianza va de 2,89 a 11,2 mg/L. Además, la mayoría de las especies estudiadas son de Norteamérica. Solo algunas viven en la cuenca del Maipo o tienen parientes del mismo género en Chile.": [
  "Both curves give similar results, with considerable uncertainty. The short-term tests covered 17 species. One confidence interval spans 2,89 to 11,2 mg/L. Most species studied are North American. Only a few live in the Maipo basin or have relatives of the same genus in Chile.",
  "As curvas dão resultados parecidos, com incerteza. Os testes de curta duração avaliaram 17 espécies. Um dos intervalos de confiança vai de 2,89 a 11,2 mg/L. A maioria das espécies é norte-americana. Poucas vivem na bacia do Maipo ou têm parentes do mesmo gênero no Chile."
 ],
 "Cómo varió la exposición a lo largo del tiempo": [
  "How exposure varied over time",
  "Como variou a exposição ao longo do tempo"
 ],
 "Cinco modelos": [
  "Five models",
  "Cinco Modelos"
 ],
 "Resultados por punto de muestreo": [
  "Results per sampling point",
  "Resultados por ponto de amostragem"
 ],
 "Modelo": [
  "Model",
  "Modelo"
 ],
 "Qué mide": [
  "What's in it?",
  "O que mede"
 ],
 "Unidad": [
  "Unit",
  "Unidade"
 ],
 "El cobre ya superaba la referencia canadiense antes del derrame, en parte por su presencia natural en los esteros San Francisco y Yerba Loca. Para saber cuánto cambió la exposición conjunta a ambos metales, se divide la concentración de cada uno por su valor de referencia. Luego se suman los dos resultados y se comparan con los días previos al derrame.": [
  "Copper already exceeded the Canadian reference before the spill, partly because of its natural presence in the San Francisco and Yerba Loca estuary. To know how much the joint exposure to both metals changed, the concentration of each metal is divided by its reference value. Then the two results are added and compared with the days before the spill.",
  "O cobre já superava a referência canadense antes do vertido, em parte por sua presença natural nos esteros São Francisco e Yerba Loca. Para saber o quanto mudou a exposição conjunta a ambos os metais, divide-se a concentração de cada um pelo seu valor de referência. Depois somam-se os dois resultados e comparam-se aos dias anteriores ao vertido."
 ],
 "Ensayos de laboratorio por especie": [
  "Laboratory tests by species",
  "Ensaios laboratoriais por espécie"
 ],
 "Ver los 31 ensayos y qué especies están presentes en la cuenca": [
  "See the 31 trials and which species are present in the basin",
  "Ver os 31 ensaios e quais espécies estão presentes na bacia"
 ],
 "Nombre común": [
  "Common name",
  "Nome comum"
 ],
 "Especie": [
  "Species",
  "Espécie"
 ],
 "Efecto y duración": [
  "Effect and duration",
  "Efeito e duração"
 ],
 "Mn disuelto (mg/L)": [
  "Mn dissolved (mg/L)",
  "Mn dissolvido (mg/L)"
 ],
 "Presencia": [
  "Presence",
  "Presença"
 ],
 "¿Qué se sabe de la llegada del manganeso al mar?": [
  "What is known about the arrival of manganese in the sea?",
  "O que se sabe da chegada do manganês ao mar?"
 ],
 "A la hora seleccionada, el aporte adicional a 5 km sería de 0,257 mg/L.": [
  "At the selected time, the additional 5 km input would be 0,257 mg/L.",
  "Na hora selecionada, a contribuição adicional para 5 km seria de 0,257 mg/L."
 ],
 "La concentración máxima que el modelo estima en la desembocadura es de": [
  "The maximum concentration that the model estimates at the mouth is",
  "A concentração máxima que o modelo estima na foz é de"
 ],
 ". Para evaluar a las especies marinas hay que saber cuánto metal quedó disuelto después de la mezcla con agua salada y durante cuánto tiempo estuvieron expuestas.": [
  ". To evaluate marine species you must know how much metal was dissolved after mixing with salt water and for how long they were exposed.",
  ". Para avaliar as espécies marinhas há que saber quanto metal ficou dissolvido após a mistura com água salgada e durante quanto tempo estiveram expostas."
 ],
 "Ver el análisis de la desembocadura y el mar →": [
  "See the analysis of the mouth and sea →",
  "Ver a análise da foz e do mar →"
 ],
 "Especies marinas estudiadas en laboratorio": [
  "Marine species studied in laboratory",
  "Espécies marinhas estudadas em laboratório"
 ],
 "La respuesta al manganeso disuelto varía según la especie y el tiempo de exposición. Para saber si en Llolleo se dieron condiciones similares a las de estos ensayos, habría que medir la salinidad, la concentración de manganeso disuelto y el tiempo que permaneció en el agua.": [
  "The response to dissolved manganese varies according to species and exposure time. In order to know if conditions similar to those in these trials were given in Llolleo, salinity, dissolved manganese concentration and water time should be measured.",
  "A resposta ao manganês dissolvido varia de acordo com a espécie e o tempo de exposição. Para saber se em Llolleo se deram condições semelhantes às desses ensaios, haveria que medir a salinidade, a concentração de manganês dissolvido e o tempo que permaneceu na água."
 ],
 "Anémona": [
  "Anemone",
  "Anémona"
 ],
 "Exaiptasia pallida": [
  "Pallida exaiptasia",
  "Exaiptasia pallida"
 ],
 "Fue la concentración más baja a la que se observó que las anémonas retraían los tentáculos.": [
  "It was the lowest concentration to which it was observed that the anemones retracted the tentacles.",
  "Foi a concentração mais baixa que se observou que as anémonas retraiam os tentáculos."
 ],
 "Alga verde marina": [
  "Green seaweed",
  "Alga verde marinha"
 ],
 "1,43 a 2,71 mg/L · 96 h": [
  "1,43 to 2,71 mg/L · 96 h",
  "1,43 a 2,71 mg/L · 96 h"
 ],
 "En este intervalo, las algas liberaron la mitad de las esporas que las del grupo de control.": [
  "In this interval, algae released half of the spores from the control group.",
  "Neste intervalo, as algas libertaram metade das esporas que as do grupo de controle."
 ],
 "Erizo de mar": [
  "Sea urchin",
  "Erizo de mar"
 ],
 "A esta concentración, los investigadores no observaron cambios en el desarrollo de los embriones.": [
  "At this concentration, the researchers did not observe any changes in embryo development.",
  "Nesta concentração, os pesquisadores não observaram mudanças no desenvolvimento dos embriões."
 ],
 "Mero juvenil": [
  "Mero juvenile",
  "Mero juvenil"
 ],
 "A esta concentración murió la mitad de los peces del ensayo.": [
  "Half of the fish in the test died at this concentration.",
  "Nesta concentração morreu metade dos peixes do ensaio."
 ],
 "Los resultados provienen del borrador del": [
  "The results come from the draft",
  "Os resultados provêm do rascunho do"
 ],
 "informe técnico de Australia y Nueva Zelanda sobre manganeso en agua marina": [
  "Australia and New Zealand technical report on manganese in marine water",
  "Relatório técnico da Austrália e da Nova Zelândia sobre manganês em água marinha"
 ],
 "(sección de toxicidad y tabla 1). Se desconoce si estas especies habitan en la zona de Llolleo.": [
  "(sección de toxicidad y tabla 1). Se desconoce si estas especies habitan en la zona de Llolleo.",
  "(secção de toxicidade e tabela 1). Desconhece-se se estas espécies vivem na zona de Llolleo."
 ],
 "Plantas y microalgas de agua dulce": [
  "Fresh water plants and microalgae",
  "Plantas e microalgas de água doce"
 ],
 "En la lenteja de agua se contó el número de frondas, las pequeñas estructuras que flotan en la superficie. En las microalgas se estudiaron el crecimiento y la cantidad de clorofila. Elige un punto para comparar los resultados de laboratorio con el promedio estimado en el río.": [
  "In the water lentil the number of fronds, the small structures floating on the surface were counted. In the microalgae the growth and the amount of chlorophyll were studied. Choose a point to compare the laboratory results with the estimated average in the river.",
  "Na lenteja de água contou-se o número de frondas, as pequenas estruturas que flutuam na superfície. Nas microalgas estudaram-se o crescimento e a quantidade de clorofila. Escolha um ponto para comparar os resultados laboratoriais com a média estimada no rio."
 ],
 "Punto de muestreo": [
  "Sampling site",
  "Ponto de amostragem"
 ],
 "El modelo supone que el 89 % del manganeso está disuelto. Los ensayos duraron entre 72 horas y 12 días, mientras que el promedio del río abarca 25 días. Esa diferencia impide saber, solo con estas cifras, si las plantas del río sufrieron los mismos efectos. Los ensayos provienen del Consejo Canadiense de Ministros del Medio Ambiente (CCME, 2019).": [
  "The model assumes that 89% of manganese is dissolved. The trials lasted between 72 hours and 12 days, while the average river spans 25 days. That difference prevents us from knowing, with these figures alone, whether the river plants suffered the same effects. The trials come from the Canadian Council of Environment Ministers (CCME, 2019).",
  "O modelo supõe que 89 % do manganês está dissolvido. Os ensaios duraram entre 72 horas e 12 dias, enquanto a média do rio abrange 25 dias. Essa diferença impede de saber, apenas com estes números, se as plantas do rio sofreram os mesmos efeitos. Os ensaios provêm do Conselho Canadense de Ministros do Ambiente (CCME, 2019)."
 ],
 "¿Qué está en juego si se interrumpe el riego?": [
  "What is at stake if the irrigation is interrupted?",
  "O que está em jogo se parar de rega?"
 ],
 "Curacaví y María Pinto": [
  "Curacaví and María Pinto",
  "Curacaví e Maria Pinto"
 ],
 "el canal de las Mercedes abastece cerca de 10.000 hectáreas. El cierre limita la entrada de metales desde el río y, al mismo tiempo, interrumpe el suministro de los agricultores que dependen del canal. Los predios con pozos u otras fuentes tienen más opciones para mantener el riego.": [
  "Las Mercedes canal supplies about 10.000 hectares. The closure limits the entry of metals from the river and, at the same time, interrupts the supply of farmers who depend on the canal. Lands with wells or other sources have more options to maintain irrigation.",
  "O canal dLas Mercedes abastece cerca de 10.000 hectares. O fechamento limita a entrada de metais do rio e, ao mesmo tempo, interrompe o fornecimento dos agricultores que dependem do canal. Os predios com poços ou outras fontes têm mais opções para manter a irrigação."
 ],
 "Frutales en ocho comunas": [
  "Fruit trees in eight communes",
  "Frutais em oito comunas"
 ],
 "19,8 % de la superficie frutal de la RM": [
  "19,8 % of the fruit surface of the MR",
  "19,8 % da superfície fruta da RM"
 ],
 "Hortalizas en ocho comunas": [
  "Vegetables in eight communes",
  "Hortalizas em oito comunas"
 ],
 "Entre ellas, papa, choclo, cebolla, tomate y brócoli": [
  "Among them, potato, corn, onion, tomato and broccoli",
  "Entre elas, papa, choclo, cebola, tomate e brócolis"
 ],
 "Suelo agrícola con agua": [
  "Agricultural soil with water",
  "Suelo agrícola com água"
 ],
 "$30 a $45 millones": [
  "$30 to $45 million",
  "$30 a $45 milhões"
 ],
 "Valor referencial por hectárea en pesos chilenos": [
  "Reference value per hectare in Chilean pesos",
  "Valor referencial por hectare em pesos chilenos"
 ],
 "¿Dónde se concentra la superficie agrícola?": [
  "Where is the agricultural area concentrated?",
  "Onde se concentra a superfície agrícola?"
 ],
 "Frutales": [
  "Fruit plants",
  "Frutales"
 ],
 "≈ 1.297,40 ha": [
  "- 1.297,40 ha",
  "≈ 1.297,40 ha"
 ],
 "Otras seis comunas": [
  "Six other communes",
  "Outras seis comunas"
 ],
 "Hortalizas": [
  "Vegetables",
  "Hortalizas"
 ],
 "≈ 850,9 ha": [
  "- 850,9 ha",
  "≈ 850,9 ha"
 ],
 "Curacaví y María Pinto reúnen": [
  "Curacaví and Maria Pinto gather",
  "Curacaví e Maria Pinto reúnem"
 ],
 "63,1 % de los frutales y 38,5 % de las hortalizas": [
  "63,1 % of fruit and 38,5 % of vegetables",
  "63,1 % das frutas e 38,5 % dos produtos hortícolas"
 ],
 "de las ocho comunas. María Pinto concentra la mayor superficie frutal y Curacaví la mayor superficie de hortalizas. El resto corresponde a": [
  "María Pinto concentrates the largest fruit surface and Curacaví the largest vegetable surface. The rest corresponds to",
  "Maria Pinto concentra a maior superfície frutal e Curacaví a maior superfície de produtos hortícolas."
 ],
 "El Monte, Talagante, Padre Hurtado, Peñaflor, Maipú y Pudahuel": [
  "El Monte, Talagante, Padre Hurtado, Peñaflor, Maipú and Pudahuel",
  "O Monte, Talagante, Padre Hurtado, Peñaflor, Maipú e Pudahuel"
 ],
 "Fuente: GPS Property, según": [
  "Source: GPS Property, according to",
  "Fonte: GPS Property, segundo"
 ],
 "La Tercera, 22 de diciembre": [
  "La Tercera, December 22",
  "La Tercera, 22 de Dezembro"
 ],
 ". Las cifras con ≈ se calcularon por diferencia a partir de los totales publicados. Las superficies comprenden cultivos de cada comuna cualquiera sea su fuente de agua. Aún se desconoce cuántas hectáreas recibieron agua con metales o sufrieron daños.": [
  "The figures with - were calculated by difference from the totals published. The areas comprise crops of each commune regardless of their source of water. It is still unknown how many hectares received water with metals or suffered damage.",
  "Os números com ≈ foram calculados por diferença a partir dos totais publicados. As superfícies compreendem culturas de cada comuna qualquer seja a sua fonte de água. Ainda se desconhece quantas hectares receberam água com metais ou sofreram danos."
 ],
 "La DGA ordenó cerrar las bocatomas desde que se notificara a sus responsables. La prohibición de distribuir el agua afectada también alcanza a los tranques y embalses. La resolución sanitaria 536 extendió la restricción de riego a todos los vegetales, incluidos los frutales.": [
  "The DGA ordered the closure of the water intakes since the notification of those responsible. The prohibition on distributing the affected water also reaches the dams and reservoirs. Health resolution 536 extended the restriction of irrigation to all plants, including fruit trees.",
  "A DGA ordenou que as tomadas de água fossem encerradas desde que os seus responsáveis fossem notificados. A proibição de distribuir a água afetada também atinge as cheias e barragens. A resolução sanitária 536 estendeu a restrição de irrigação a todos os vegetais, incluindo os frutos."
 ],
 "Resolución DGA RM 2425": [
  "Resolution DGA RM 2425",
  "Resolução DGA RM 2425"
 ],
 "Unas 32.000 hectáreas": [
  "About 32.000 hectares",
  "Cerca de 32.000 hectares"
 ],
 "Según la SNA, unos 5.000 agricultores dependen del suministro comprometido. Más del 90 % son pequeños productores. Esta estimación abarca un territorio distinto al de las ocho comunas.": [
  "According to the SNA, some 5.000 farmers are dependent on the committed supply, more than 90% are small producers, and this estimate covers a territory other than that of the eight communes.",
  "De acordo com a SNA, cerca de 5.000 agricultores dependem do fornecimento comprometido. Mais de 90% são pequenos produtores. Esta estimativa abrange um território diferente do das oito comunas."
 ],
 "La Tercera · 22 de diciembre": [
  "La Tercera · December 22",
  "La Tercera · 22 de Dezembro"
 ],
 "Mallarauco y Melipilla": [
  "Mallarauco and Melipilla",
  "Mallarauco e Melipilla"
 ],
 "El 22 se informó del cierre preventivo en Mallarauco. El abastecimiento preocupa también fuera de las ocho comunas del estudio. La nota no indica la concentración de manganeso en el canal.": [
  "On the 22nd the preventive closure was reported in Mallarauco. The supply also concerns outside the eight communes of the study. The note does not indicate the concentration of manganese in the canal.",
  "O 22 foi informado do fechamento preventivo em Mallarauco. O abastecimento preocupa também fora das oito comunas do estudo. A nota não indica a concentração de manganês no canal."
 ],
 "El Maipo · 22 de diciembre": [
  "El Maipo · December 22",
  "O Maipo · 22 de Dezembro"
 ],
 "¿Cuánto podrían perder los agricultores?": [
  "How much could farmers lose?",
  "Quanto os agricultores poderiam perder?"
 ],
 "El precio por hectárea describe el valor de la tierra con agua. Para estimar pérdidas hacen falta la superficie efectivamente afectada, los días sin riego, la etapa de cada cultivo y el rendimiento perdido. La incertidumbre sobre el agua también puede aplazar compraventas y llevar a renegociar arriendos.": [
  "The price per hectare describes the value of the land with water. To estimate losses it takes the area actually affected, the days without irrigation, the stage of each crop and the lost yield. Uncertainty about water can also postpone sales and lead to renegotiation of leases.",
  "O preço por hectare descreve o valor da terra com água. Para estimar perdas, a superfície efetivamente afetada, os dias sem rega, a etapa de cada cultura e o rendimento perdido. A incerteza sobre a água também pode adiar compra-vendas e levar a renegociar arriendos."
 ],
 "Comparar el ingreso con y sin cierre →": [
  "Compare entry with and without closure →",
  "Comparar o ingresso com e sem fechamento →"
 ],
 "Las Mercedes a la hora elegida.": [
  "Las Mercedes at the chosen time.",
  "Las Mercedes na hora escolhida."
 ],
 "A la hora seleccionada se estiman 1,33 mg/L en el río frente a la bocatoma. En este escenario la captación ya se había detenido.": [
  "At the selected time, 1,33 mg/L is estimated in the river in front of the water intake. In this scenario, the catchment had already stopped.",
  "Na hora seleccionada, estima-se que 1,33 mg/L no rio contra a água. Neste cenário, a captação já foi interrompida."
 ],
 "Para estimar la exposición en un predio hay que identificar su fuente y turno de riego.": [
  "To estimate the exposure in a site, it is necessary to identify its source and irrigation turn.",
  "Para estimar a exposição em um predio há que identificar sua fonte e turno de irrigação."
 ],
 "¿Cuántas muestras de agua del río incumplían los requisitos para riego?": [
  "How many water samples from the river did not meet the requirements for irrigation?",
  "Quantas amostras de água do rio incumpliam os requisitos para rega?"
 ],
 "Cada barra indica qué porcentaje de las muestras quedó fuera de los límites de la norma chilena de riego (NCh 1333). Para evaluar el efecto sobre los cultivos, falta saber cuánta agua del río llegó a cada predio y cuánto metal absorbieron las plantas.": [
  "Each bar indicates what percentage of the samples were left outside the limits of the Chilean irrigation standard (NCh 1333). To evaluate the effect on the crops, it is missing to know how much water from the river reached each site and how much metal the plants absorbed.",
  "Cada barra indica que percentual das amostras ficou fora dos limites da norma chilena de irrigação (NCh 1333). Para avaliar o efeito sobre as culturas, falta saber quanta água do rio chegou a cada predio e quanto metal absorveram as plantas."
 ],
 "Se incluyen las muestras tomadas desde el 25 de noviembre. La fecha de la última muestra varía según el parámetro. Los límites figuran en la": [
  "Samples taken since November 25 are included. The date of the last sample varies according to the parameter.",
  "As amostras colhidas desde 25 de Novembro são incluídas. A data da última amostra varia de acordo com o parâmetro. Os limites são indicados na"
 ],
 "tabla 4-5 del Ministerio de Obras Públicas": [
  "Table 4-5 of the Ministry of Public Works",
  "Quadro 4-5 do Ministério das Obras Públicas"
 ],
 "¿Cómo afecta el manganeso al crecimiento de las hortalizas?": [
  "How does manganese affect vegetable growth?",
  "Como o manganês afeta o crescimento dos produtos hortícolas?"
 ],
 "En un ensayo de cuatro semanas, los investigadores cultivaron 14 hortalizas en soluciones con distintas concentraciones de manganeso. Después secaron y pesaron la parte de cada planta que crece sobre el suelo. Las fichas muestran a qué concentraciones ese peso se redujo a la mitad respecto del grupo de control.": [
  "In a four-week trial, researchers cultivated 14 vegetables in solutions with different concentrations of manganese. They then dried and weighed the part of each plant growing on the soil. The sheets show to what concentrations that weight was reduced by half compared to the control group.",
  "Num ensaio de quatro semanas, os investigadores cultivaram 14 produtos hortícolas em soluções com diferentes concentrações de manganês. Depois secaram e pesaram a parte de cada planta que cresce sobre o solo. As fichas mostram a que concentrações esse peso foi reduzida para metade em relação ao grupo de controlo."
 ],
 "Poroto, pepino y nabo": [
  "Poroto, cucumber and turnip",
  "Poroto, pepino e nabo"
 ],
 "Entre 3 y 10 ppm": [
  "Between 3 and 10 ppm",
  "Entre 3 e 10 ppm"
 ],
 "Estas tres hortalizas fueron las más sensibles del ensayo.": [
  "These three vegetables were the most sensitive in the trial.",
  "Estes três produtos hortícolas foram as mais sensíveis do ensaio."
 ],
 "Tomate y apio": [
  "Tomato and celery",
  "Tomate e apio"
 ],
 "Entre 10 y 30 ppm": [
  "Between 10 and 30 ppm",
  "Entre 10 e 30 ppm"
 ],
 "El tomate y el apio toleraron concentraciones mayores que el poroto, el pepino y el nabo antes de perder la mitad de su peso seco.": [
  "Tomato and celery tolerated concentrations higher than poroto, cucumber, and turnip before losing half of their dry weight.",
  "O tomate e o apio toleraram concentrações maiores que o poroto, o pepino e o nabo antes de perder metade do seu peso seco."
 ],
 "Lechuga, espinaca y repollo": [
  "Lettuce, spinach and cabbage",
  "Lechuga, espinhaca e repollo"
 ],
 "Entre 30 y 100 ppm": [
  "Between 30 and 100 ppm",
  "Entre 30 e 100 ppm"
 ],
 "La zanahoria y la berenjena respondieron de forma similar.": [
  "Carrot and eggplant responded similarly.",
  "A cenoura e a berenjena responderam de forma similar."
 ],
 "Rábano y pimentón": [
  "Radishes and paprika",
  "Rábano e pimentão"
 ],
 "Hasta 100 ppm": [
  "Up to 100 ppm",
  "Até 100 ppm"
 ],
 "Incluso a la concentración más alta, el peso seco disminuyó menos de un 50 %.": [
  "Even at the highest concentration, dry weight decreased by less than 50 %.",
  "Mesmo na concentração mais alta, o peso seco diminuiu menos de 50%."
 ],
 "¿Qué pasó con los cultivos regados con agua del Mapocho?": [
  "What happened to crops watered with Mapocho water?",
  "O que aconteceu com as culturas regadas com água do Mapocho?"
 ],
 "Aún faltan registros de los canales y las fechas de riego, análisis de suelo y mediciones en las partes comestibles. Con los resultados de laboratorio por sí solos no se pueden estimar las pérdidas de cosecha ni determinar si los alimentos son aptos para el consumo.": [
  "There is still a lack of records of the canals and irrigation dates, soil analysis and measurements in the edible parts. With laboratory results alone, harvest losses cannot be estimated or whether food is fit for consumption.",
  "Ainda faltam registros dos canais e datas de irrigação, análise de solo e medições nas partes comestíveis. Com os resultados laboratoriais por si só, não se podem estimar as perdas de colheita nem determinar se os alimentos são aptos para o consumo."
 ],
 "Las cifras expresan partes por millón (ppm) de manganeso en la solución del ensayo. Los límites para el agua de riego se muestran en el gráfico anterior.": [
  "Figures express parts per million (ppm) of manganese in the test solution. Limits for irrigation water are shown in the chart above.",
  "Os números expressam partes por milhão (ppm) de manganês na solução do ensaio. Os limites para a água de irrigação são apresentados no gráfico anterior."
 ],
 "Osawa e Ikeda (1974), estudio de 14 hortalizas": [
  "Osawa and Ikeda (1974), study of 14 vegetables",
  "Osawa e Ikeda (1974), estudo de 14 produtos hortícolas"
 ],
 "¿Qué implicó la alerta sanitaria?": [
  "What did the health alert involve?",
  "O que o alerta para a saúde implicou?"
 ],
 "El 19 de diciembre, el Ministerio de Salud anunció que reforzaría el control del agua, los suelos y los alimentos. Aclaró que la alerta, por sí sola, no indicaba un riesgo elevado para quienes consumían agua potable o alimentos.": [
  "On 19 December, the Ministry of Health announced that it would strengthen control over water, soil and food, stating that the warning alone did not indicate a high risk for those who consumed drinking water or food.",
  "Em 19 de dezembro, o Ministério da Saúde anunciou que reforçaria o controle da água, dos solos e dos alimentos. Aclarou que o alerta, por si só, não indicava um risco elevado para aqueles que consumiam água potável ou alimentos."
 ],
 "Leer el comunicado del Ministerio de Salud": [
  "Read the Ministry of Health statement",
  "Ler o comunicado do Ministério da Saúde"
 ],
 "¿Cómo podrían entrar en contacto las personas con los metales?": [
  "How could people come into contact with metals?",
  "Como as pessoas podem entrar em contato com os metais?"
 ],
 "Efectos de la exposición a los metales": [
  "Effects of exposure to metals",
  "Efeitos da exposição aos metais"
 ],
 "Los estudios sobre manganeso y desarrollo cognitivo o sobre arsénico y cáncer siguieron a personas que consumieron agua contaminada durante años. En el Mapocho se midieron metales en el río. Para evaluar el riesgo para la salud habría que conocer la cantidad que recibió cada persona y durante cuánto tiempo.": [
  "Studies on manganese and cognitive development or arsenic and cancer followed people who consumed contaminated water for years. In Mapocho metals were measured in the river. To assess the risk to health, it would be necessary to know how much each person received and for how long.",
  "Os estudos sobre manganês e desenvolvimento cognitivo ou sobre arsénio e câncer seguiram pessoas que consumiram água contaminada durante anos. No Mapocho foram medidos metais no rio. Para avaliar o risco para a saúde, haveria que conhecer a quantidade que recebeu cada pessoa e durante quanto tempo."
 ],
 "Efecto conocido": [
  "Known effect",
  "Efeito conhecido"
 ],
 "Antecedentes de exposición": [
  "Background to the presentation",
  "Antecedentes de exposição"
 ],
 "¿Qué falta por medir?": [
  "What's missing to measure?",
  "O que falta de medir?"
 ],
 "Los antecedentes revisados no incluyen análisis de metales en hortalizas, suelos, sedimentos, peces, invertebrados ni aves. Tampoco hay un registro de las especies que habitaban ese tramo antes del derrame que permita distinguir sus efectos de los problemas que ya afectaban al Mapocho.": [
  "The revised background does not include analysis of metals in vegetables, soils, sediments, fish, invertebrates or birds. Nor is there a record of species that inhabited this section before the spill that allows to distinguish their effects from the problems that already affected Mapocho.",
  "Os antecedentes revistos não incluem análise de metais em produtos hortícolas, solos, sedimentos, peixes, invertebrados ou aves. Também não há registo das espécies que habitavam esse trecho antes do aterro que permita distinguir os seus efeitos dos problemas que já afectam o Mapocho."
 ],
 "¿Cuánto tardaría el río en recuperarse si no hubiera más descargas?": [
  "How long might the river take to recover if discharges stopped?",
  "Quanto tempo o rio levaria para se recuperar se não houvesse novos lançamentos?"
 ],
 "Para estimar la recuperación, se supone que no hubo más vertidos después del 20 de diciembre a las 23:51.": [
  "The recovery forecast assumes there were no further discharges after 23:51 on December 20.",
  "A projeção de recuperação pressupõe que não houve novos lançamentos após as 23:51 de 20 de dezembro."
 ],
 "Según Anglo American, a esa hora terminó la descarga que comenzó el día 19. Como no hay muestras de manganeso tomadas a esa hora, se usan las últimas del día 20 como punto de partida. Estas curvas exploran posibles plazos de recuperación y se calculan por separado del mapa.": [
  "According to Anglo American, at that time the discharge that began on the 19th. Since there are no manganese samples taken at that time, the last ones of the 20th day are used as a starting point. These curves explore possible recovery times and are calculated separately from the map.",
  "De acordo com Anglo American, nessa hora terminou a descarga que começou no dia 19. Como não há amostras de manganês colhidas nessa hora, são usadas as últimas do dia 20 como ponto de partida. Estas curvas exploram possíveis prazos de recuperação e calculam-se separadamente do mapa."
 ],
 "Próximas semanas": [
  "Coming weeks",
  "Próximas semanas"
 ],
 "Proyección a un año": [
  "One-year projection",
  "Projeção para um ano"
 ],
 "Tendencias históricas": [
  "Historical trends",
  "Tendências históricas"
 ],
 "Otros derrames": [
  "Other spills",
  "Outros vertidos"
 ],
 "Escenario": [
  "Scenario",
  "Cenário"
 ],
 "¿A qué ritmo podría bajar el manganeso?": [
  "How fast could the manganese go down?",
  "A que ritmo poderia baixar o manganês?"
 ],
 "Los puntos naranjas muestran las mediciones. La línea discontinua muestra cómo podría bajar la concentración si no hubiera más descargas. Cambia el ritmo de descenso para ver cómo varían los plazos.": [
  "The orange dots show the measurements. The discontinuous line shows how you could lower the concentration if there were no more discharges. Change the rate of descent to see how the deadlines vary.",
  "Os pontos laranjas mostram as medições. A linha de descontínua mostra como poderá baixar a concentração se não houvesse mais choques. Muda o ritmo de descida para ver como os prazos variam."
 ],
 "Ritmo de descenso": [
  "Decrease rate",
  "Ritmo de descida"
 ],
 "Según las muestras del 8 al 18 de diciembre": [
  "According to samples from 8 to 18 December",
  "De acordo com as amostras de 8 a 18 de dezembro"
 ],
 "Descenso más rápido según las muestras": [
  "Faster descent according to samples",
  "Descenso mais rápido de acordo com as amostras"
 ],
 "Según el modelo calibrado": [
  "According to the calibrated model",
  "De acordo com o modelo calibrado"
 ],
 "Descenso más lento según el modelo": [
  "Slower descent according to model",
  "Descenso mais lento segundo o modelo"
 ],
 "Meses de proyección": [
  "Months of projection",
  "Meses de projeção"
 ],
 "Muestras del ajuste": [
  "Adjustment samples",
  "Amostras do ajuste"
 ],
 "Mediana previa (mg/L)": [
  "Pre-spill median (mg/L)",
  "Mediana prévia (mg/L)"
 ],
 "Días para reducir el exceso a la mitad": [
  "Days to reduce excess by half",
  "Dias para reduzir o excesso para metade"
 ],
 "Descenso rápido (días)": [
  "Fast decline (days)",
  "Queda rápida (dias)"
 ],
 "Descenso lento (días)": [
  "Slow decline (days)",
  "Queda lenta (dias)"
 ],
 "Valor p": [
  "P value",
  "Valor p"
 ],
 "Según el modelo (días)": [
  "According to model (days)",
  "Segundo o modelo (dias)"
 ],
 "¿Por qué el nivel previo de Junta Molina es distinto al del resumen?": [
  "Why is the previous level of Junta Molina different from that of the summary?",
  "Por que o nível prévio de Junta Molina é diferente do do resumo?"
 ],
 "Para estimar la recuperación se usaron las cuatro muestras del 21 al 24 de noviembre. Su mediana fue de 0,526 mg/L. El resumen abarca 74 muestras de enero a noviembre, con una mediana de 0,64 mg/L.": [
  "The four samples from November 21-24 were used to estimate recovery. Their median was 0,526 mg/L. The summary covers 74 samples from January to November, with a median of 0,64 mg/L .",
  "Para estimar a recuperação foram utilizadas as quatro amostras de 21 a 24 de novembro. A mediana foi de 0,526 mg/L. O resumo abrange 74 amostras de janeiro a novembro, com uma mediana de 0,64 mg/L."
 ],
 "¿Qué tan seguros son estos plazos?": [
  "How safe are these deadlines?",
  "Que tão seguros são estes prazos?"
 ],
 "El ritmo de descenso se calculó con 11 días de mediciones, del 8 al 18 de diciembre. En ninguno de los cuatro puntos se puede descartar que la concentración se mantenga estable. Las muestras del 19 y el 20 permiten actualizar el punto de partida, pero hacen falta más mediciones para saber a qué ritmo baja el manganeso tras la última descarga.": [
  "The rate of decrease was calculated with 11 days of measurements, from 8 to 18 December. At none of the four points can be ruled out that the concentration remains stable. Samples from 19 and 20 allow updating the starting point, but more measurements are needed to know at what rate the manganese drops after the last discharge.",
  "O ritmo de descida foi calculado com 11 dias de medições, de 8 a 18 de dezembro. Em nenhum dos quatro pontos pode-se excluir que a concentração se mantenha estável. As amostras de 19 e 20 permitem atualizar o ponto de partida, mas fazem falta mais medidas para saber a que ritmo baixa o manganês após a última descarga."
 ],
 "Simulación": [
  "Simulation",
  "Simulação"
 ],
 "Un año sin nuevas descargas en Junta Molina": [
  "A year without new discharges in Junta Molina",
  "Um ano sem novas descargas em Junta Molina"
 ],
 "El manganeso que queda en el fondo del río puede volver al agua. Las tres curvas parten de los 95,25 mg/L medidos el 20 de diciembre y muestran qué pasaría si los sedimentos liberaran ese metal a distintas velocidades.": [
  "The remaining manganese at the bottom of the river can return to the water. The three curves start from 95,25 mg/L measured on December 20 and show what would happen if sediment released that metal at different speeds.",
  "El manganeso que queda en el fondo del río puede volver al agua. Las tres curvas parten de los 95,25 mg/L medidos el 20 de diciembre y muestran qué pasaría si los sedimentos liberaran ese metal a distintas velocidades."
 ],
 "Tiempo para liberar la mitad": [
  "Time to free half",
  "Tempo para libertar metade"
 ],
 "Aporte inicial estimado": [
  "Estimated initial contribution",
  "Aporte inicial estimado"
 ],
 "Aporte al cabo de un año": [
  "Contribution after one year",
  "Desporto de um ano"
 ],
 "Manganeso total a un año": [
  "Total Manganese to one year",
  "Manganês total a um ano"
 ],
 "Primer día con ≤ 0,53 mg/L": [
  "First day with ≤ 0,53 mg/L",
  "Primeiro dia com ≤ 0,53 mg/L"
 ],
 "Estudio de referencia": [
  "Reference study",
  "Estudo de referência"
 ],
 "Si el sedimento libera el manganeso rápido, el aporte al agua será mayor al comienzo. Si lo libera despacio, el efecto durará más. La curva gris muestra las variaciones estacionales del río.": [
  "If the sediment releases manganese quickly, the water supply will be greater at the beginning. If it releases slowly, the effect will last longer. The gray curve shows seasonal variations of the river.",
  "Se o sedimento liberta o manganês rápido, a contribuição para a água será maior no início. Se o libertar devagar, o efeito durará mais. A curva cinzenta mostra as variações sazonais do rio."
 ],
 "El cálculo actualizado estima que unas 508 toneladas de manganeso quedaron retenidas en el cauce aguas arriba de Junta Molina. La cifra incluye el episodio del 19 y 20 de diciembre. Para comprobarla harían falta muestras del sedimento. Una crecida o un nuevo vertido cambiarían las proyecciones.": [
  "The updated estimate estimates that about 508 tons of manganese were retained in the upstream canal of Junta Molina. The figure includes the episode of December 19 and 20. To check it would require sediment samples. A flood or a new spill would change the projections.",
  "O cálculo actualizado estima que cerca de 508 toneladas de manganês foram retidas no leito das águas acima de Junta Molina. O número inclui o episódio de 19 e 20 de dezembro. Para verificar a falta de amostras do sedimento. Uma crecida ou um novo aterro alteraria as projeções."
 ],
 "¿Cómo cambió la calidad del agua a lo largo de los años?": [
  "How did water quality change over the years?",
  "Como mudou a qualidade da água ao longo dos anos?"
 ],
 "Cada punto muestra la mediana de un año. La línea resume la tendencia y da poco peso a los valores extremos. La prueba de Mann–Kendall indica si hay evidencia de una tendencia sostenida. El tramo discontinuo muestra qué pasaría si esa tendencia continuara. La proyección se detiene en cero.": [
  "Each point shows the median of a year. The line summarizes the trend and gives little weight to the extreme values. The Mann–Kendall test indicates whether there is evidence of a sustained trend. The discontinuous stretch shows what would happen if that trend continued. The projection stops at zero.",
  "Cada ponto mostra a mediana de um ano. A linha resume a tendência e dá pouco peso aos valores extremos. O teste de Mann-Kendall indica se há evidência de uma tendência sustentada. O trecho descontínuo mostra o que aconteceria se essa tendência continuara. A projeção pára em zero."
 ],
 "Años de proyección": [
  "Year of projection",
  "Anos de projeção"
 ],
 "¿Cómo cambia el río según la época del año?": [
  "How does the river change according to the time of year?",
  "Como o rio muda de acordo com a época do ano?"
 ],
 "Para saber si una medición de diciembre es inusual, conviene compararla con las de otros diciembres. En cada mes, el punto indica la mediana histórica y la barra abarca el 80 % central de las mediciones.": [
  "In order to know if a December measurement is unusual, it is appropriate to compare it with other December measurements. In each month, the point indicates the historical median and the bar covers the central 80% of the measurements.",
  "Para saber se uma medição de Dezembro é incomum, convém comparar com as de outras Dezembros. Em cada mês, o ponto indica a mediana histórica e a barra abrange 80% central das medições."
 ],
 "Tendencia en todas las estaciones": [
  "Trend in all seasons",
  "Tendência em todas as estações"
 ],
 "Período": [
  "Period",
  "Período"
 ],
 "Años con datos": [
  "Years with data",
  "Anos com dados"
 ],
 "Mediana histórica": [
  "Historical Median",
  "Mediana histórica"
 ],
 "Cambio por década (IC 95 %)": [
  "Change per decade (95%)",
  "Alteração por década (IC 95%)"
 ],
 "Tendencia": [
  "Trend",
  "Tendência"
 ],
 "Volumen del primer derrame en comparación con otros accidentes mineros": [
  "Volume of first spill compared to other mining accidents",
  "Volume do primeiro vertido em comparação com outros acidentes mineiros"
 ],
 "El gráfico usa la estimación más baja del segundo cálculo de la empresa para el derrame del 25 de noviembre (6.500 m³). Las descargas posteriores quedan fuera de esta comparación. El caso del río Sonora es especialmente relevante porque allí también se derramó una solución ácida usada para extraer cobre.": ["The chart uses the lowest figure from the company's second estimate for the November 25 spill (6.500 m³). Later discharges are left out of this comparison. The Sonora River case is especially relevant because an acidic solution used to extract copper was also spilled there.", "O gráfico usa a menor estimativa do segundo cálculo da empresa para o derramamento de 25 de novembro (6.500 m³). Os despejos posteriores ficam fora desta comparação. O caso do rio Sonora é especialmente relevante porque ali também foi derramada uma solução ácida usada para extrair cobre."],
 "¿Cuánto duró el seguimiento de otros ríos?": [
  "How long did the tracking of other rivers last?",
  "Quanto durou o seguimento de outros rios?"
 ],
 "Cada barra muestra cuánto duró el estudio. El color naranja indica que, al terminar el seguimiento, los investigadores todavía observaban efectos del derrame.": [
  "Each bar shows how long the study lasted. The orange color indicates that, at the end of the follow-up, the researchers still observed effects of the spill.",
  "Cada barra mostra quanto durou o estudo. A cor laranja indica que, ao terminar o seguimento, os pesquisadores ainda observavam efeitos do vertido."
 ],
 "¿Qué podría ocurrir en el Mapocho?": [
  "What could happen in Mapocho?",
  "O que poderia acontecer no Mapocho?"
 ],
 "Parte del río": [
  "Part of the river",
  "Parte do rio"
 ],
 "Plazo esperable": [
  "Expected deadline",
  "Prazo previsto"
 ],
 "Por qué": [
  "Por qué",
  "Por que"
 ],
 "En el río Sonora, las concentraciones de metales seguían elevadas nueve años después del derrame. En el río Animas, la calidad del agua se acercó antes a los niveles previos. Los plazos varían según qué se observe en cada río.": [
  "In the Sonora River, metal concentrations remained high nine years after the spill. In the Animas River, water quality was first brought closer to previous levels. Time frames vary according to what is observed in each river.",
  "No rio Sonora, as concentrações de metais seguiam elevadas nove anos após o aterro. No rio Animas, a qualidade da água aproximou-se antes dos níveis prévios. Os prazos variam segundo o que se observa em cada rio."
 ],
 "Fuentes y metodología": [
  "Sources and methods",
  "Fontes e metodologia"
 ],
 "Las últimas muestras de manganeso que la empresa entregó a la SMA son del 20 de diciembre. El mapa llega al 22 de diciembre a las 06:00 y las lecturas de la DGA en Los Almendros, a las 10:44. El historial nacional de calidad del agua llega hasta el 22 de diciembre de 2025.": [
  "The last samples of manganese that the company gave to the SMA are on December 20. The map arrives on December 22 at 06:00 and the readings of the DGA in Los Almendros, at 10:44. The national history of water quality arrives until December 22, 2025.",
  "As últimas amostras de manganês que a empresa entregou à SMA são de 20 de dezembro. O mapa chega a 22 de dezembro às 06:00 e as leituras da DGA em Los Almendros, às 10:44. O histórico nacional de qualidade da água chega até 22 de dezembro de 2025."
 ],
 "La ficha 536 del SNIFA incluye una carta del 21 de diciembre (documento 44). En esa carta no aparece una nueva tabla de concentraciones. El archivo de aguas y sedimentos de Líneas de Base Públicas que se consultó llega a 2023, por lo que no aporta mediciones de este episodio.": [
  "SNIFA sheet 536 includes a letter dated December 21 (document 44), which does not contain a new table of concentrations. The archive of waters and sediments of Public Base Lines that were consulted reaches 2023, so it does not provide measurements of this episode.",
  "A ficha 536 do SNIFA inclui uma carta de 21 de dezembro (documento 44). Nessa carta não aparece uma nova tabela de concentrações. O arquivo de águas e sedimentos das Linhas de Base Públicas que se consultou chega a 2023, pelo que não fornece medições deste episódio."
 ],
 "¿De dónde provienen los datos?": [
  "Where do the data come from?",
  "De onde vêm os dados?"
 ],
 "Qué aporta": [
  "What does it bring?",
  "O que você fornece"
 ],
 "Registros": [
  "Records",
  "Registos"
 ],
 "Tipo": [
  "Type",
  "Tipo"
 ],
 "Fecha de consulta": [
  "Date of consultation",
  "Data de consulta"
 ],
 "Ver los 44 documentos de la ficha 536 del Sistema Nacional de Información de Fiscalización Ambiental (SNIFA)": [
  "See the 44 documents of the National Environmental Control Information System (SNIFA) sheet 536",
  "Ver os 44 documentos da ficha 536 do Sistema Nacional de Informação de Fiscalização Ambiental (SNIFA)"
 ],
 "Documento": [
  "Document",
  "Documento"
 ],
 "Criterios de análisis": [
  "Criteria for analysis",
  "Critérios de análise"
 ],
 "Análisis": [
  "Analysis",
  "Análise"
 ],
 "Uso en el análisis": [
  "Use in analysis",
  "Utilização na análise"
 ],
 "Criterio aplicado": [
  "Criteria applied",
  "Critério aplicado"
 ],
 "Caudal de la descarga": [
  "Flow rate of discharge",
  "Caudal da descarga"
 ],
 "Balance de la empresa": [
  "Balance sheet of the company",
  "Balanço da empresa"
 ],
 "En Cronología se distingue el caudal que informó la empresa del aporte adicional que estima el modelo.": [
  "In Chronology, the water flow reported by the company is distinguished from the additional contribution estimated by the model.",
  "Na Cronologia se distingue o vazão que informou a empresa do aporte adicional que estima o modelo."
 ],
 "Mediciones y simulaciones": [
  "Measurements and simulations",
  "Medições e simulações"
 ],
 "Comparación por punto": [
  "Comparison per point",
  "Comparação por ponto"
 ],
 "De las 145 mediciones de manganeso, 89 quedaron dentro de la franja que abarca el 90 % central de las simulaciones. El modelo podría subestimar la incertidumbre.": [
  "Of the 145 measurements of manganese, 89 were within the range of 90 % central simulations.",
  "Das 145 medições de manganês, 89 ficaram dentro da faixa que abrange 90% central das simulações. O modelo poderia subestimar a incerteza."
 ],
 "Solo mediciones": [
  "Measurements only",
  "Apenas medições"
 ],
 "El autor advierte que el modelo químico no representa bien los cambios de acidez durante la descarga. Por eso se excluyó el pH simulado.": [
  "The author warns that the chemical model does not represent the acidity changes well during discharge. Therefore, the simulated pH was excluded.",
  "O autor adverte que o modelo químico não representa bem as mudanças de acidez durante a descarga. Por isso, o pH simulado foi excluído."
 ],
 "Manganeso que llega al mar": [
  "Manganese that reaches the sea",
  "Manganeso que chega ao mar"
 ],
 "Estimación aproximada": [
  "approximate estimate",
  "Estimativa aproximada"
 ],
 "El modelo estima entre 9,4 y 396 toneladas por encima del aporte natural, un factor 42 entre los dos extremos. De lo que pasa por Junta Molina solo llega al mar el 8 %: el resto se queda en el cauce, sobre todo en el tramo urbano, entre la junta con el Arrayán y la del Colina. La cifra es además un techo, porque el modelo suma afluentes pero no resta extracciones: el canal de las Mercedes, la única bocatoma con caudal documentado, toma 10,16 m³/s de los 34,7 que lleva el río ahí, y si estuvo abierta todo el evento al mar habrían llegado 29 toneladas en vez de 42. Aun así, la incertidumbre del ajuste pesa más que la extracción.": ["The model estimates between 9,4 and 396 tons above the natural input, a factor of 42 between the two ends. Of what passes Junta Molina only 8 % reaches the ocean: the rest stays in the channel, mostly along the urban stretch between the Arrayán and Colina junctions. The figure is also a ceiling, because the model adds tributaries but subtracts no abstraction: the Las Mercedes canal, the only intake with a documented flow, takes 10,16 m³/s of the 34,7 the river carries there, and had it stayed open throughout, 29 tons would have reached the ocean instead of 42. Even so, the calibration uncertainty weighs more than the abstraction.", "O modelo estima entre 9,4 e 396 toneladas acima do aporte natural, um fator 42 entre os dois extremos. Do que passa por Junta Molina apenas 8 % chega ao mar: o resto fica no leito, sobretudo no trecho urbano, entre a confluência do Arrayán e a do Colina. O número é ainda um teto, porque o modelo soma afluentes mas não subtrai captações: o canal de las Mercedes, a única com vazão documentada, retira 10,16 m³/s dos 34,7 que o rio leva ali, e se esteve aberta todo o evento teriam chegado ao mar 29 toneladas em vez de 42. Ainda assim, a incerteza do ajuste pesa mais que a captação."],
 "Vida acuática": [
  "Aquatic life",
  "Vida aquática"
 ],
 "Análisis por especie": [
  "Species analysis",
  "Análise por espécie"
 ],
 "La sensibilidad al manganeso varía según la especie y el tiempo de exposición. También se estudió el efecto conjunto del manganeso y el cobre.": [
  "The sensitivity to manganese varies according to species and exposure time. The joint effect of manganese and copper was also studied.",
  "A sensibilidade ao manganês varia de acordo com a espécie e o tempo de exposição. Também foi estudado o efeito conjunto do manganês e cobre."
 ],
 "Cobre en el río": [
  "Copper in the river",
  "Cobre no rio"
 ],
 "Comparación con los días previos": [
  "Comparison with previous days",
  "Comparação com os dias anteriores"
 ],
 "Antes del derrame, el cobre en los esteros San Francisco y Yerba Loca ya superaba ampliamente la referencia canadiense. Se compara cuánto cambió respecto de los días anteriores.": [
  "Before the spillage, copper in the San Francisco and Yerba Loca estuary was already well above the Canadian reference. It compares how much it changed from the previous days.",
  "Antes do aterro, o cobre nos esteros São Francisco e Yerba Loca já superava amplamente a referência canadense. Compara-se quanto mudou em relação aos dias anteriores."
 ],
 "Historial de la DGA": [
  "History of the DGA",
  "História da DGA"
 ],
 "Referencia histórica": [
  "Historical reference",
  "Referência histórica"
 ],
 "La serie llega hasta 2025. Permite comparar estaciones y meses del año e identificar tendencias anteriores al derrame.": [
  "The series reaches 2025. It allows comparing seasons and months of the year and identifying trends prior to the spill.",
  "A série chega até 2025. Permite comparar estações e meses do ano e identificar tendências anteriores ao aterro."
 ],
 "Datos de prensa": [
  "Press data",
  "Dados de imprensa"
 ],
 "Referencia complementaria": [
  "Supplementary reference",
  "Referência complementar"
 ],
 "Los informes de laboratorio y las horas de muestreo no siempre están disponibles. Estas cifras se excluyeron de los cálculos.": [
  "Laboratory reports and sampling hours are not always available; these figures were excluded from the calculations.",
  "Os relatórios laboratoriais e as horas de amostragem nem sempre estão disponíveis. Estes números foram excluídos dos cálculos."
 ],
 "Otros parámetros": [
  "Other parameters",
  "Outros parâmetros"
 ],
 "Comparación por lugar": [
  "Comparison by location",
  "Comparação por local"
 ],
 "El análisis considera los parámetros que tienen al menos cinco muestras antes y cinco durante el derrame, entre otros requisitos.": [
  "The analysis considers parameters that have at least five samples before and five during the spill, among other requirements.",
  "A análise considera os parâmetros que têm pelo menos cinco amostras antes e cinco durante o vertido, entre outros requisitos."
 ],
 "Recuperación del río": [
  "River recovery",
  "Recuperação do rio"
 ],
 "Escenarios hipotéticos": [
  "Escenarios hipotéticos",
  "Cenário hipotéticos"
 ],
 "El modelo usa el ritmo de descenso estimado entre el 8 y el 18 de diciembre. Esos 11 días de mediciones no bastan para establecer un plazo fiable de recuperación.": [
  "The model uses the rate of decrease estimated between 8 and 18 December. These 11 days of measurements are not sufficient to establish a reliable recovery period.",
  "O modelo usa o ritmo de diminuição estimado entre 8 e 18 de dezembro. Esses 11 dias de medições não bastam para estabelecer um prazo confiável de recuperação."
 ],
 "Simulación de otras descargas": [
  "Simulation of other discharges",
  "Simulação de outras transferências"
 ],
 "Herramienta externa": [
  "External tool",
  "Ferramenta externa"
 ],
 "El sitio de Miguel Cárcamo permite simular otros episodios. El enlace está en los créditos.": [
  "Miguel Cárcamo's site allows to simulate other episodes. The link is in the credits.",
  "O site de Miguel Cárcamo permite simular outros episódios. O link está nos créditos."
 ],
 "Valores de referencia para cada uso del agua": [
  "Reference values for each water use",
  "Valores de referência para cada utilização da água"
 ],
 "Ver los 20 límites de referencia y su estado de verificación": [
  "View the 20 reference limits and their verification status",
  "Ver os 20 limites de referência e o seu estado de verificação"
 ],
 "Límite": [
  "Limit",
  "Limite"
 ],
 "Descripción": [
  "Description",
  "Descrição"
 ],
 "¿Cómo se ajustó el modelo?": [
  "How did the model fit?",
  "Como se ajustou o modelo?"
 ],
 "En cada ronda se probaron 1.200 combinaciones de parámetros y se eligieron las 100 que mejor reprodujeron las mediciones. La última columna muestra qué porcentaje del intervalo inicial se mantuvo tras el ajuste. Si el porcentaje se acerca al 100 %, las mediciones ayudaron poco a precisar ese parámetro.": [
  "In each round 1.200 combinations of parameters were tested and the 100 that best reproduced the measurements were chosen. The last column shows what percentage of the initial interval was maintained after the adjustment. If the percentage is close to 100%, the measurements helped little to specify that parameter.",
  "En cada ronda se probaron 1.200 combinaciones de parámetros y se eligieron las 100 que mejor reprodujeron las mediciones. La última columna muestra qué porcentaje del intervalo inicial se mantuvo tras el ajuste. Si el porcentaje se acerca al 100 %, las mediciones ayudaron poco a precisar ese parámetro."
 ],
 "Mejor ajuste": [
  "Best fit",
  "Melhor ajuste"
 ],
 "Intervalo aceptado": [
  "Accepted interval",
  "Intervalo aceitado"
 ],
 "Intervalo inicial": [
  "Initial interval",
  "Intervalo inicial"
 ],
 "Porcentaje del intervalo inicial": [
  "Percentage of initial interval",
  "Percentagem do intervalo inicial"
 ],
 "Cómo se interpretan las mediciones": [
  "How measurements are interpreted",
  "Como as medições são interpretadas"
 ],
 "La serie de mediciones del derrame proviene de los informes que Anglo American entregó a la SMA. Las mediciones de otras instituciones se presentan por separado.": [
  "The series of measurements of the spill comes from reports that Anglo American gave to the SMA. Measurements from other institutions are presented separately.",
  "A série de medições do vertido provém dos relatórios que Anglo American entregou à SMA. As medidas de outras instituições são apresentadas separadamente."
 ],
 "Para estimar la exposición de los organismos acuáticos, se consideró que el 89 % del manganeso total estaba disuelto, según la proporción observada en el río. Cuando un resultado quedó por debajo del límite de detección del laboratorio, se usó ese límite como valor de referencia.": [
  "To estimate exposure of aquatic organisms, 89 % of total manganese was considered dissolved, according to the proportion observed in the river. When a result was below the laboratory detection limit, that limit was used as a reference value.",
  "Para estimar a exposição dos organismos aquáticos, considerou-se que 89 % do manganês total estava dissolvido, segundo a proporção observada no rio. Quando um resultado foi inferior ao limite de detecção do laboratório, esse limite foi usado como valor de referência."
 ],
 "Del historial de la DGA se excluyeron 87 registros con concentraciones no positivas o un pH fuera del intervalo de 0 a 14. También se descartaron 30 valores que superaban en más de 100 veces la mediana de su estación o eran inferiores a una centésima parte de ella. En la serie entregada a la SMA se excluyeron dos errores de digitación.": [
  "87 records with non-positive concentrations or a pH outside the range of 0 to 14 were excluded from the DGA history. 30 values were also discarded which exceeded or were less than one hundredth of the median of its station by more than 100 times. Two fingering errors were excluded in the series delivered to the SMA.",
  "Do histórico da DGA foram excluídos 87 registros com concentrações não positivas ou pH fora do intervalo de 0 a 14. Também foram excluídos 30 valores que superavam em mais de 100 vezes a mediana de sua estação ou eram inferiores a uma centésima parte dela. Na série entregue à SMA foram excluídos dois erros de digitação."
 ],
 "El modelo estima la concentración de manganeso en 13 puntos. Para ajustar los parámetros se excluyeron las muestras de Junta Molina porque en la confluencia el agua aún no se ha mezclado por completo. En Los Almendros se usó una estimación a partir de la conductividad. Para asignar un color a los tramos intermedios, se interpolan las concentraciones en una escala logarítmica.": [
  "The model estimates the concentration of manganese at 13 points. To adjust the parameters, the samples of Junta Molina were excluded because in the confluence the water has not yet been mixed completely. In Los Almendros an estimate was used from the conductivity. To assign a color to the intermediate sections, the concentrations are interpolated on a logarithmic scale.",
  "O modelo estima a concentração de manganês em 13 pontos. Para ajustar os parâmetros foram excluídos as amostras de Junta Molina porque, na confluência, a água ainda não foi misturada por completo. Em Los Almendros utilizou-se uma estimativa a partir da condutividade. Para atribuir uma cor aos trechos intermédios, interpolam-se as concentrações em uma escala logarítmica."
 ],
 "Cartografía y simulación": [
  "Cartography and simulation",
  "Cartografia e simulação"
 ],
 "El relieve se calculó con": [
  "The relief was calculated using",
  "O relevo foi calculado com"
 ],
 "(22 de diciembre de 2026), con datos de elevación de USGS y NOAA. La costa, los caminos y las localidades proceden de": [
  "(22 December 2026), with elevation data from USGS and NOAA. The coast, roads and localities come from",
  "(22 de dezembro de 2026), com dados de elevação de USGS e NOAA. A costa, os caminhos e as localidades provêm de"
 ],
 ". Proyección Web Mercator.": [
  ". Web Mercator projection.",
  ". Projecção Web Mercator."
 ],
 "En la cordillera, el mapa une las estaciones del estero con líneas rectas. Desde Junta Molina sigue el cauce que registra OpenStreetMap. El trazado del canal de las Mercedes proviene de la Comisión Nacional de Riego y se muestra con una línea punteada. El círculo del canal señala el punto de referencia. En el mar se indica un recorrido hipotético sin fijar la dirección de la corriente. El mapa se actualiza en intervalos de dos horas y permite consultar 333 momentos de la simulación. Los colores representan manganeso total, mientras que los valores de referencia para la vida acuática se refieren al manganeso disuelto. La estación de control de Yerba Loca está fuera del recorrido y se puede consultar en Mediciones.": [
  "In the mountain range, the map links the stream stations with straight lines. From Junta Molina follows the canal recorded by OpenStreetMap. The route of Las Mercedes canal comes from the National Irrigation Commission and is shown with a dotted line. The canal circle points to the reference point. At sea, a hypothetical route is indicated without fixing the direction of the current. The map is updated at intervals of two hours and allows to consult 333 moments of the simulation. The colors represent total manganese, while the reference values for aquatic life refer to the dissolved manganese. The control station of Yerba Loca is out of the route and can be consulted in Measurements.",
  "Na cordilheira, o mapa une as estações do estero com linhas retas. Desde Junta Molina segue o cauce que registra OpenStreetMap. O traçado do canal dLas Mercedes provém da Comissão Nacional de Riego e mostra-se com uma linha punteada. O círculo do canal aponta o ponto de referência. No mar indica-se um percurso hipotético sem fixar a direção da corrente. O mapa se atualiza em intervalos de duas horas e permite consultar 333 momentos da simulação. As cores representam manganeso total, enquanto os valores de referência para a vida aquática referem-se ao mangáneso dissolvido. A estação de controle de Yerba Loca está fora do percurso e pode-se consultar em Medições."
 ],
 "Créditos": [
  "Appropriations",
  "Dotações"
 ],
 "Miguel Cárcamo Vásquez y Manuel Villalobos Cid": [
  "Miguel Cárcamo Vásquez and Manuel Villalobos Cid",
  "Miguel Cárcamo Vásquez e Manuel Villalobos Cid"
 ],
 "El código del modelo está disponible bajo la licencia GPL-3.0 en": [
  "The model code is available under the GPL-3.0 license in",
  "O código do modelo está disponível sob a licença GPL-3.0 em"
 ],
 ". El mapa se actualizó con la versión 2cd3b0b del modelo de transporte. Los datos y el simulador están en": [". The map was updated with version 2cd3b0b of the transport model. Data and simulator are in", ". O mapa foi atualizado com a versão 2cd3b0b do modelo de transporte. Os dados e o simulador estão aqui:"],
 ". El mapa se actualizó con la versión 2cd3b0b8 del modelo de transporte. Los datos y el simulador están en": [
  ". The map was updated with version 2cd3b0b8 of the transport model. Data and simulator are in",
  ". O mapa foi atualizado com a versão 2cd3b0b8 do modelo de transporte. Os dados e o simulador estão em"
 ],
 "el sitio original": [
  "the original site",
  "o site original"
 ],
 "↑ Volver al resumen": [
  "↑ Back to overview",
  "↑ Voltar ao resumo"
 ],
 "Secciones del informe": [
  "Sections of report",
  "Secções do relatório"
 ],
 "Abrir secciones": [
  "Open menu",
  "Abrir menu"
 ],
 "Día de la simulación": [
  "Simulation day",
  "Dia da simulação"
 ],
 "Hora de la simulación": [
  "Simulation time",
  "Hora da simulação"
 ],
 "Volver a la última hora simulada": [
  "Return to the latest simulated time",
  "Voltar ao último horário simulado"
 ],
 "Elegir qué mostrar en el mapa": [
  "Choose what to show on the map",
  "Escolher o que mostrar no mapa"
 ],
 "Recorrer los puntos en orden": [
  "Scroll the dots in order",
  "Recorrer os pontos em ordem"
 ],
 "Punto anterior": [
  "Previous point",
  "Ponto anterior"
 ],
 "Elegir punto del recorrido": [
  "Choose route point",
  "Escolher o ponto de visita"
 ],
 "Elegir distancia desde Llolleo": [
  "Choose distance from Llolleo",
  "Escolher a distância de Llolleo"
 ],
 "Siguiente punto · Túnel Ortiga": [
  "Next point · Túnel Ortiga",
  "Próximo ponto · Túnel Ortiga"
 ],
 "Filtrar por nombre del canal o ramal": [
  "Filter by canal name or branch",
  "Filtrar por nome do canal ou ramal"
 ],
 "Buscar…": [
  "Search…",
  "Buscar…"
 ],
 "Elegir canal o ramal": [
  "Choose canal or branch",
  "Escolher canal ou ramal"
 ],
 "Ubicar el mínimo en el mapa": [
  "Place the minimum on the map",
  "Ubicar o mínimo no mapa"
 ],
 "Ubicar el máximo en el mapa": [
  "Locate maximum on the map",
  "Ubicar o máximo no mapa"
 ],
 "Mapa interactivo. Selecciona un punto del río, mueve la barra de distancia o elige un canal.": [
  "Interactive map. Select a point of the river, move the distance bar or choose a canal.",
  "Mapa interativo. Selecciona um ponto do rio, move a barra de distância ou escolha um canal."
 ],
 "Relieve de la cuenca del Mapocho y el Maipo entre la cordillera y el Pacífico": [
  "Relief from the Mapocho and Maipo basin between the mountain range and the Pacific",
  "Relieve da bacia do Mapocho e o Maipo entre a cordilheira e o Pacífico"
 ],
 "Río, canales de riego y desembocadura en Llolleo": [
  "River, irrigation canals and mouth in Llolleo",
  "Rio, canais de irrigação e foz em Llolleo"
 ],
 "Interpretar los colores": [
  "Interpreting colors",
  "Interpretar as cores"
 ],
 "Ocultar canales de riego": [
  "Hide irrigation canals",
  "Ocultar canais de irrigação"
 ],
 "Acercar": [
  "Zoom in",
  "Ampliar"
 ],
 "Alejar": [
  "Zoom out",
  "Reduzir"
 ],
 "Encuadrar todo el recorrido": [
  "Fit entire route",
  "Enquadrar todo o percurso"
 ],
 "Ampliar mapa": [
  "Expand map",
  "Ampliar mapa"
 ],
 "Cerrar ficha de canal": [
  "Close Canal Tab",
  "Fechar a ficha de canal"
 ],
 "Puntos del recorrido en orden": [
  "Points of the route in order",
  "Pontos do percurso por ordem"
 ],
 "Distancia desde el inicio del tramo": [
  "Distance from start of stage",
  "Distância desde o início da fracção"
 ],
 "Retroceder dos horas": [
  "Fall back two hours",
  "Retroceder duas horas"
 ],
 "Reproducir": [
  "Play",
  "Reproduzir"
 ],
 "Avanzar dos horas": [
  "Advance two hours",
  "Avançar duas horas"
 ],
 "Fecha y hora de la simulación": [
  "Date and time of simulation",
  "Data e hora da simulação"
 ],
 "Velocidad de reproducción": [
  "Playback speed",
  "Velocidade de reprodução"
 ],
 "Detalle del punto seleccionado": [
  "Detail of the selected point",
  "Detalhe do ponto seleccionado"
 ],
 "Evolución de la estimación": [
  "Evolution of the estimate",
  "Evolução da estimativa"
 ],
 "Acerca de la simulación": [
  "About the simulation",
  "Sobre a simulação"
 ],
 "Serie temporal de manganeso simulado": [
  "Simulated manganese time series",
  "Série temporal de manganês simulado"
 ],
 "Manganeso total simulado en Los Bronces en mg/L, máximo 422,0": [
  "Total Manganese simulated in Los Bronces in mg/L, maximum 422,0",
  "Manganês total simulado em Los Bronces em mg/L, máximo 422,0"
 ],
 "Ir al 20 dic, 16:00": [
  "Go to 20 Dec, 16:00",
  "Ir para 20 dic, 16:00"
 ],
 "Resumen del derrame": [
  "Summary of the spill",
  "Resumo do aterro"
 ],
 "Altitud del curso de agua en metros desde Los Bronces hasta Llolleo.": [
  "Altitude of the watercourse in meters from Los Bronces to Llolleo.",
  "Altitude do curso de água em metros desde Los Bronces até Llolleo."
 ],
 "Cerrar": [
  "Close",
  "Fechar"
 ],
 "Punto de comparación": [
  "Comparison point",
  "Ponto de comparação"
 ],
 "Parámetro de comparación": [
  "Comparison parameter",
  "Parâmetro de comparação"
 ],
 "Estación de la DGA": [
  "DGA station",
  "Estação da DGA"
 ],
 "Umbral de comparación": [
  "Comparison threshold",
  "Umbral de comparação"
 ],
 "Punto de control": [
  "Control point",
  "Ponto de Controlo"
 ],
 "Nombre del canal, ramal o asociación": [
  "Canal, branch or association name",
  "Nome do canal, ramal ou associação"
 ],
 "Canales y ramales": [
  "Canals and branches",
  "Canais e ramais"
 ],
 "Avance simulado del pulso en el canal": [
  "Simulated pulse advance in the canal",
  "Avanço simulado do pulso no canal"
 ],
 "Reproducir simulación": [
  "Play simulation",
  "Reproduzir simulação"
 ],
 "Volver al inicio": [
  "Restart",
  "Voltar ao início"
 ],
 "Tiempo desde el ingreso hipotético al tramo": [
  "Time from hypothetical entry to tranche",
  "Tempo desde o rendimento hipotético ao troço"
 ],
 "Hora del modelo del río frente a la toma": [
  "Time of the river model facing the intake",
  "Hora do modelo do rio frente à toma"
 ],
 "Hora de la simulación en pasos de dos horas": [
  "Simulation time in two-hour steps",
  "Hora da simulação em passos de duas horas"
 ],
 "Alcance del derrame": [
  "Extent of the spill",
  "Âmbito do aterro"
 ],
 "Punto del río": [
  "River Point",
  "Ponto do rio"
 ],
 "Trazado de la Comisión Nacional de Riego desde el Mapocho hacia Curacaví y María Pinto": [
  "Trace of the National Irrigation Commission from Mapocho to Curacaví and María Pinto",
  "Tragido da Comissão Nacional de Riego desde o Mapocho para Curacaví e Maria Pinto"
 ],
 "El río Maipo y su desembocadura entre Llolleo y Santo Domingo": [
  "The Maipo River and its mouth between Llolleo and Santo Domingo",
  "O rio Maipo e sua foz entre Llolleo e Santo Domingo"
 ],
 "A quién afecta": [
  "To whom it affects",
  "Quem afecta"
 ],
 "Tipo de exposición": [
  "Exposure type",
  "Tipo de exposição"
 ],
 "Punto de muestreo de plantas": [
  "Plant sampling point",
  "Ponto de amostragem de plantas"
 ],
 "Punto de muestreo de riego": [
  "Irrigation sampling point",
  "Ponto de amostragem de irrigação"
 ],
 "Escala de tiempo": [
  "Timescale",
  "Escala de Tempo"
 ],
 "Horizonte en meses, de 1 a 3": [
  "Horizon in months from 1 to 3",
  "Horizonte em meses, de 1 a 3"
 ],
 "Años de prolongación, de 0 a 15": [
  "Years of extension, 0 to 15",
  "Anos de prolongamento, de 0 a 15"
 ],
 "Punto 3 de 5": [
  "Point 3 of 5",
  "Ponto 3 de 5"
 ],
 "Desde la descarga hasta la junta con el río Molina, donde nace el Mapocho.": [
  "From the discharge to the junction with the Molina River, where the Mapocho is born.",
  "Desde a descarga até a junta com o rio Molina, onde nasce o Mapocho."
 ],
 "Promedio del tramo": [
  "Reach average",
  "Média do trecho"
 ],
 "Paso Marchant · 10,44 km · 6,01 mg/L": [
  "Step Marchant · 10,44 km · 6,01 mg/L",
  "Passo Marchant · 10,44 km · 6,01 mg/L"
 ],
 "A esta hora, el valor más alto del tramo se estima en Los Bronces. El color indica cuánto manganeso calcula el modelo en cada lugar.": [
  "At this time, the highest value of the stretch is estimated in Los Bronces. The color indicates how much manganese the model calculates in each place.",
  "Nesta hora, o valor mais alto da parte é estimado em Los Bronces. A cor indica quanto manganês calcula o modelo em cada lugar."
 ],
 "Punto 3 de 5 · Estero San Francisco": [
  "Point 3 of 5 · Estero San Francisco",
  "Ponto 3 de 5 · Estero San Francisco"
 ],
 "El máximo se midió el 19 de diciembre a las 10:13.": [
  "The maximum was measured on December 19 at 10:13.",
  "O máximo foi medido em 19 de dezembro às 10:13."
 ],
 "Ver mediciones": [
  "View measurements",
  "Ver medições"
 ],
 "Punto anterior · Túnel Ortiga": [
  "Previous point · Túnel Ortiga",
  "Ponto anterior · Túnel Ortiga"
 ],
 "Siguiente punto · Antes de Yerba Loca": [
  "Next point · Before Yerba Loca",
  "Próximo ponto · Antes de Yerba Loca"
 ],
 "Mostrar canales de riego": [
  "Show irrigation canals",
  "Mostrar canais de irrigação"
 ],
 "Centrar este tramo": [
  "Center on this reach",
  "Centralizar neste trecho"
 ],
 "Manganeso total simulado en Paso Marchant en mg/L, máximo 366,0": [
  "Manganeso total simulado en Paso Marchant en mg/L, máximo 366,0",
  "Manganeso total simulado em Passo Marchant em mg/L, máximo 366,0"
 ],
 "Ir al 20 dic, 18:00": [
  "Go to 20 Dec, 18:00",
  "Ir al 20 dic, 18:00"
 ],
 "Punto 6 de 8": [
  "Point 6 of 8",
  "Ponto 6 de 8"
 ],
 "Río Mapocho · 99,39 km": [
  "Mapocho River · 99,39 km",
  "Rio Mapocho · 99,39 km"
 ],
 "Desde la unión del San Francisco y el Molina hasta la confluencia con el Maipo.": [
  "From the union of San Francisco and Molina to the confluence with the Maipo.",
  "Desde a união de São Francisco e Molina até a confluência com o Maipo."
 ],
 "El Bollo": [
  "El Bollo",
  "O Bollo"
 ],
 "Las Casas de Pudahuel": [
  "The Houses of Pudahuel",
  "As Casas de Pudahuel"
 ],
 "Esperanza Alto": [
  "Hope High",
  "Esperanza Alto"
 ],
 "El Paico": [
  "El Paico",
  "O Paico"
 ],
 "Punto 6 de 8 · Río Mapocho": [
  "Point 6 of 8 · Mapocho River",
  "Ponto 6 de 8 · Rio Mapocho"
 ],
 "Desde Junta Molina": [
  "From Junta Molina",
  "De Junta Molina"
 ],
 "En las muestras del 4 de diciembre, el Gobierno de Santiago registró 14,446 mg/L en el Parque de la Familia. La muestra sirve de referencia para este sector.": [
  "In the December 4 samples, the Government of Santiago recorded 14,446 mg/L in the Family Park. The sample serves as a reference for this sector.",
  "Nas amostras de 4 de dezembro, o governo de Santiago registrou 14,446 mg/L no Parque da Família. A amostra serve de referência para este setor."
 ],
 "Comparar las muestras →": [
  "Compare samples →",
  "Comparar as amostras →"
 ],
 "Punto anterior · Hualtatas": [
  "Previous point · Hualta",
  "Ponto anterior · Hualtatas"
 ],
 "Siguiente punto · Mapocho Colina": [
  "Next point · Mapocho Hill",
  "Próximo ponto · Mapocho Colina"
 ],
 "Punto NIL · km 4,80": [
  "Point NIL · km 4,80",
  "Ponto NIL · km 4,80"
 ],
 "Los Almendros · km 6,18": [
  "Los Almendros · km 6,18",
  "Os Almendros · km 6,18"
 ],
 "Hualtatas · km 14,71": [
  "Hualta · km 14,71",
  "Hualtatas · km 14,71"
 ],
 "Mapocho Colina · km 51,86": [
  "Mapocho Hill · km 51,86",
  "Mapocho Colina · km 51,86"
 ],
 "Junta con el Maipo · km 99,39": [
  "Together with the Maipo · km 99,39",
  "Junta com o Maipo · km 99,39"
 ],
 "Manganeso total simulado en Santiago en mg/L, máximo 42,7": [
  "Total manganese simulated in Santiago in mg/L, maximum 42,7",
  "Manganês total simulado em Santiago em mg/L, máximo 42,7"
 ],
 "Ir al 21 dic, 10:00": [
  "Go to 21 Dec, 10:00",
  "Ir al 21 dic, 10:00"
 ],
 "Punto 2 de 3": [
  "Point 2 of 3",
  "Ponto 2 de 3"
 ],
 "Junta con el Mapocho": [
  "Mapocho confluence",
  "Encontro com o Mapocho"
 ],
 "Tramo final del Maipo · 87,94 km": [
  "Final stage of the Maipo · 87,94 km",
  "Tramo final do Maipo · 87,94 km"
 ],
 "Desde la desembocadura del Mapocho hasta el océano Pacífico, en Llolleo.": [
  "From the mouth of Mapocho to the Pacific Ocean, in Llolleo.",
  "Desde a desembocadura do Mapocho até o Oceano Pacífico, em Llolleo."
 ],
 "A esta hora, el valor más alto del tramo se estima en la junta con el Mapocho. El color indica cuánto manganeso calcula el modelo en cada lugar.": [
  "At this time, the highest value of the stretch is estimated on the board with Mapocho. The color indicates how much manganese the model calculates in each place.",
  "Nesta hora, o valor mais alto da parte é estimado na junta com o Mapocho. A cor indica quanto manganês calcula o modelo em cada lugar."
 ],
 "Punto 2 de 3 · Río Maipo": [
  "Point 2 of 3 · River Maipo",
  "Ponto 2 de 3 · Rio Maipo"
 ],
 "Desde Junta con el Mapocho": [
  "From Junta con el Mapocho",
  "De Junta com o Mapocho"
 ],
 "En este punto no hay muestras de manganeso del derrame en la serie de la SMA.": [
  "At this point there are no manganese samples of the spill in the SMA series.",
  "Neste ponto não há amostras de manganês do vertido na série da SMA."
 ],
 "Punto anterior · Junta con el Mapocho": [
  "Previous point · Together with Mapocho",
  "Ponto anterior · Junta com o Mapocho"
 ],
 "Siguiente punto · Llolleo · mar": [
  "Next point · Llolleo · sea",
  "Próximo ponto · Llolleo · mar"
 ],
 "Junta con el Mapocho · km 0,00": [
  "Together with Mapocho · km 0,00",
  "Junta com o Mapocho · km 0,00"
 ],
 "Llolleo · mar · km 87,94": [
  "Llolleo · sea · km 87,94",
  "Llolleo · mar · km 87,94"
 ],
 "Manganeso total simulado en Cabimbao en mg/L, máximo 2,89": [
  "Manganeso total simulado en Cabimbao en mg/L, máximo 2,89",
  "Manganês total simulado em Cabimbao em mg/L, máximo 2,89"
 ],
 "Ir al 21 dic, 00:00": [
  "Go to 21 Dec, 00:00",
  "Ir para 21 dic, 00: 00"
 ],
 "Elige la distancia desde la desembocadura del Maipo.": [
  "Choose the distance from the mouth of the Maipo.",
  "Escolha a distância da foz do Maipo."
 ],
 "Mar 3 de 4": [
  "Sea 3 of 4",
  "Mar 3 de 4"
 ],
 "Océano Pacífico · Llolleo": [
  "Pacific Ocean · Llolleo",
  "Oceano Pacífico · Llolleo"
 ],
 "El Maipo llega al mar. La estimación sigue el agua en la dirección de la corriente, que se desconoce.": [
  "The Maipo reaches the sea. The estimate follows the water in the direction of the current, which is unknown.",
  "O Maipo chega ao mar. A estimativa segue a água na direção da corrente, que se desconhece."
 ],
 "Aporte al mar": [
  "Input to sea",
  "Categoria: Desporto do Mar"
 ],
 "El modelo estima cuánto manganeso agrega el río al mar. Sin muestras locales no se puede determinar la concentración total en una playa.": [
  "The model estimates how much manganese the river adds to the sea. Without local samples the total concentration on a beach cannot be determined.",
  "O modelo estima quanto manganês agrega o rio ao mar. Sem amostras locais não se pode determinar a concentração total em uma praia."
 ],
 "Cómo se estimó": [
  "How we estimated it",
  "Como fizemos a estimativa"
 ],
 "A 5 km de Llolleo": [
  "5 km from Llolleo",
  "A 5 km de Llolleo"
 ],
 "Desde Llolleo": [
  "From Llolleo",
  "De Llolleo"
 ],
 "Aporte estimado en el mar": [
  "Estimated contribution at sea",
  "Aporte estimado no mar"
 ],
 "A 5 km de Llolleo, el agua tardaría 9,3 h en llegar. El valor excluye el manganeso natural del mar.": [
  "At 5 km from Llolleo, the water would take 9,3 h to arrive. The value excludes the natural manganese of the sea.",
  "A 5 km de Llolleo, a água demoraria 9,3 h a chegar. O valor exclui o manganês natural do mar."
 ],
 "Punto anterior · 2 km de Llolleo": [
  "Previous point · 2 km from Llolleo",
  "Ponto anterior · 2 km de Llolleo"
 ],
 "Siguiente punto · 10 km de Llolleo": [
  "Next point · 10 km from Llolleo",
  "Próximo ponto · 10 km de Llolleo"
 ],
 "Punto 2 de 14": [
  "Point 2 of 14",
  "Ponto 2 de 14"
 ],
 "Túnel Ortiga · 0,80 km · 6,73 mg/L": [
  "Túnel Ortiga · 0,80 km · 6,73 mg/L",
  "Túnel Ortiga · 0,80 km · 6,73 mg/L"
 ],
 "Punto 2 de 14 · Estero San Francisco": [
  "Point 2 of 14 · Estero San Francisco",
  "Ponto 2 de 14 · Estero São Francisco"
 ],
 "El máximo se midió el 20 de diciembre a las 08:03.": [
  "The maximum was measured on December 20 at 08:03.",
  "El máximo se midió el 20 de diciembre a las 08:03."
 ],
 "Punto anterior · Los Bronces": [
  "Previous point · Los Bronces",
  "Ponto anterior · Os Bronces"
 ],
 "Siguiente punto · Paso Marchant": [
  "Next point · Marchant step",
  "Próximo ponto · Passo Marchant"
 ],
 "Manganeso total simulado en Túnel Ortiga en mg/L, máximo 422,0": [
  "Total manganese simulated in tunnel nettle in mg/L, maximum 422,0",
  "Manganês total simulado em Túnel Ortiga em mg/L, máximo 422,0"
 ],
 "Punto 3 de 14": [
  "Point 3 of 14",
  "Ponto 3 de 14"
 ],
 "Punto 3 de 14 · Estero San Francisco": [
  "Point 3 of 14 · Estero San Francisco",
  "Ponto 3 de 14 · Estero San Francisco"
 ],
 "Punto 4 de 14": [
  "Point 4 of 14",
  "Ponto 4 de 14"
 ],
 "Antes de Yerba Loca · 22,94 km · 5,16 mg/L": [
  "Before Yerba Loca · 22,94 km · 5,16 mg/L",
  "Antes de Yerba Loca · 22,94 km · 5,16 mg/L"
 ],
 "Punto 4 de 14 · Estero San Francisco": [
  "Point 4 of 14 · Estero San Francisco",
  "Ponto 4 de 14 · Estero São Francisco"
 ],
 "Punto anterior · Paso Marchant": [
  "Previous point · Marchant step",
  "Ponto anterior · Passo Marchant"
 ],
 "Siguiente punto · Junta Molina": [
  "Next item · Junta Molina",
  "Próximo ponto · Junta Molina"
 ],
 "Manganeso total simulado en Antes de Yerba Loca en mg/L, máximo 301,0": [
  "Manganeso total simulado en Antes de Yerba Loca en mg/L, máximo 301,0",
  "Manganês total simulado em Antes de Yerba Loca em mg/L, máximo 301,0"
 ],
 "Ir al 20 dic, 22:00": [
  "Go to 20 Dec, 22:00",
  "Ir para 20 dic, 22:00"
 ],
 "Punto 5 de 14": [
  "Point 5 of 14",
  "Ponto 5 de 14"
 ],
 "Punto 5 de 14 · Río Mapocho": [
  "Point 5 of 14 · Mapocho River",
  "Ponto 5 de 14 · Rio Mapocho"
 ],
 "Aquí termina la serie de la SMA. El máximo se midió el 20 de diciembre a las 10:06.": [
  "Here the SMA series ends. The maximum was measured on December 20 at 10:06.",
  "Aquí termina la serie de la SMA. El máximo se midió el 20 de diciembre a las 10:06."
 ],
 "Punto anterior · Antes de Yerba Loca": [
  "Previous point · Before Yerba Loca",
  "Ponto anterior · Antes de Yerba Loca"
 ],
 "Siguiente punto · Punto NIL": [
  "Next point · NIL point",
  "Próximo ponto · Ponto NIL"
 ],
 "Manganeso total simulado en Junta Molina en mg/L, máximo 67,8": [
  "Total Manganese simulated in Junta Molina in mg/L, maximum 67,8",
  "Manganês total simulado em Junta Molina em mg/L, máximo 67,8"
 ],
 "Punto 6 de 14": [
  "Point 6 of 14",
  "Ponto 6 de 14"
 ],
 "Punto NIL · 34,19 km · 1,18 mg/L": [
  "Point NIL · 34,19 km · 1,18 mg/L",
  "Ponto NIL · 34,19 km · 1,18 mg/L"
 ],
 "Punto 6 de 14 · Río Mapocho": [
  "Point 6 of 14 · Mapocho River",
  "Ponto 6 de 14 · Rio Mapocho"
 ],
 "Punto anterior · Junta Molina": [
  "Previous point · Junta Molina",
  "Ponto anterior · Junta Molina"
 ],
 "Siguiente punto · Los Almendros": [
  "Next item · Almonds",
  "Próximo ponto · Os Almendros"
 ],
 "Manganeso total simulado en Punto NIL en mg/L, máximo 64,0": [
  "Total manganese simulated in NIL point in mg/L, maximum 64,0",
  "Manganês total simulado em Ponto NIL em mg/L, máximo 64,0"
 ],
 "Ir al 21 dic, 08:00": [
  "Go to 21 Dec, 08:00",
  "Ir al 21 dic, 08:00"
 ],
 "Punto 7 de 14": [
  "Point 7 of 14",
  "Ponto 7 de 14"
 ],
 "Los Almendros · 35,57 km · 1,17 mg/L": [
  "Almonds · 35,57 km · 1,17 mg/L",
  "Os Almendros · 35,57 km · 1,17 mg/L"
 ],
 "Punto 7 de 14 · Río Mapocho": [
  "Point 7 of 14 · Mapocho River",
  "Ponto 7 de 14 · Rio Mapocho"
 ],
 "La DGA midió pH, conductividad y caudal. El manganeso del mapa es una estimación.": [
  "The DGA measured pH, conductivity and water flow. Map manganese is an estimate.",
  "A DGA mediu pH, condutividade e vazão. O manganês do mapa é uma estimativa."
 ],
 "Ver lecturas de la DGA": [
  "See DGA readings",
  "Ver leituras da DGA"
 ],
 "Punto anterior · Punto NIL": [
  "Previous point · NIL point",
  "Ponto anterior · Ponto NIL"
 ],
 "Siguiente punto · El Arrayán": [
  "Next point · The Arrayan",
  "Próximo ponto · O Arrayán"
 ],
 "Manganeso total simulado en Los Almendros en mg/L, máximo 63,3": [
  "Total Manganese simulated in Almonds in mg/L, maximum 63,3",
  "Manganês total simulado em Los Almendros em mg/L, máximo 63,3"
 ],
 "Punto 8 de 14": [
  "Point 8 of 14",
  "Ponto 8 de 14"
 ],
 "El Arrayán · 39,75 km · 1,13 mg/L": [
  "El Arrayán · 39,75 km · 1,13 mg/L",
  "O Arrayán · 39,75 km · 1,13 mg/L"
 ],
 "Punto 8 de 14 · Río Mapocho": [
  "Point 8 of 14 · Mapocho River",
  "Ponto 8 de 14 · Rio Mapocho"
 ],
 "En las muestras del 4 de diciembre, el Gobierno de Santiago registró 18,772 mg/L en El Arrayán. La muestra sirve de referencia para este sector.": [
  "In the December 4 samples, the Government of Santiago recorded 18,772 mg/L in El Arrayán. The sample serves as a reference for this sector.",
  "Nas amostras de 4 de dezembro, o governo de Santiago registrou 18,772 mg/L em El Arrayán. A amostra serve de referência para este setor."
 ],
 "Punto anterior · Los Almendros": [
  "Previous point · Almonds",
  "Ponto anterior · Os Almendros"
 ],
 "Siguiente punto · Hualtatas": [
  "Next item · Hualta",
  "Próximo ponto · Hualtatas"
 ],
 "Manganeso total simulado en El Arrayán en mg/L, máximo 59,9": [
  "Total Manganese simulated in El Arrayán in mg/L, maximum 59,9",
  "Manganês total simulado em El Arrayán em mg/L, máximo 59,9"
 ],
 "Ir al 21 dic, 04:00": [
  "Go to 21 Dec, 04:00",
  "Ir para 21 dic, 04:00"
 ],
 "Punto 9 de 14": [
  "Point 9 of 14",
  "Ponto 9 de 14"
 ],
 "Hualtatas · 44,10 km · 1,04 mg/L": [
  "Hualta · 44,10 km · 1,04 mg/L",
  "Hualtatas · 44,10 km · 1,04 mg/L"
 ],
 "Punto 9 de 14 · Río Mapocho": [
  "Point 9 of 14 · Mapocho River",
  "Ponto 9 de 14 · Rio Mapocho"
 ],
 "Punto anterior · El Arrayán": [
  "Previous point · El Arrayán",
  "Ponto Anterior · O Arrayán"
 ],
 "Siguiente punto · Santiago": [
  "Next item · Santiago",
  "Próximo ponto · Santiago"
 ],
 "Manganeso total simulado en Hualtatas en mg/L, máximo 54,2": [
  "Total manganese simulated in Hualta in mg/L, maximum 54,2",
  "Manganês total simulado em Hualtatas em mg/L, máximo 54,2"
 ],
 "Punto 10 de 14": [
  "Point 10 of 14",
  "Ponto 10 de 14"
 ],
 "Punto 10 de 14 · Río Mapocho": [
  "Point 10 of 14 · Mapocho River",
  "Ponto 10 de 14 · Rio Mapocho"
 ],
 "Punto 11 de 14": [
  "Point 11 of 14",
  "Ponto 11 de 14"
 ],
 "Punto 11 de 14 · Río Mapocho": [
  "Point 11 of 14 · Mapocho River",
  "Ponto 11 de 14 · Rio Mapocho"
 ],
 "Punto anterior · Santiago": [
  "Previous point · Santiago",
  "Ponto anterior · Santiago"
 ],
 "Siguiente punto · Junta con el Maipo": [
  "Next point · Together with the Maipo",
  "Próximo ponto · Junta com o Maipo"
 ],
 "Manganeso total simulado en Mapocho Colina en mg/L, máximo 34,4": [
  "Manganeso total simulado en Mapocho Colina en mg/L, máximo 34,4",
  "Manganês total simulado em Mapocho Colina em mg/L, máximo 34,4"
 ],
 "Ir al 21 dic, 14:00": [
  "Go to 21 Dec, 14:00",
  "Ir para 21 dic, 14:00"
 ],
 "Punto 12 de 14": [
  "Point 12 of 14",
  "Ponto 12 de 14"
 ],
 "Junta con el Maipo · 128,78 km · 12,40 mg/L": [
  "Together with Maipo · 128,78 km · 12,40 mg/L",
  "Junta com o Maipo · 128,78 km · 12,40 mg/L"
 ],
 "Punto 12 de 14 · Río Maipo": [
  "Point 12 of 14 · Maipo River",
  "Ponto 12 de 14 · Rio Maipo"
 ],
 "Punto anterior · Mapocho Colina": [
  "Previous point · Mapocho Hill",
  "Ponto Anterior · Mapocho Colina"
 ],
 "Siguiente punto · Cabimbao": [
  "Next item · Cabimbao",
  "Próximo ponto · Cabimbao"
 ],
 "Manganeso total simulado en Junta con el Maipo en mg/L, máximo 12,7": [
  "Total manganese simulated in combination with Maipo in mg/L, maximum 12,7",
  "Manganês total simulado em Junta com o Maipo em mg/L, máximo 12,7"
 ],
 "Ir al 22 dic, 02:00": [
  "Go to 22 Dec, 02:00",
  "Ir para 22 dic, 02: 00"
 ],
 "Punto 13 de 14": [
  "Point 13 of 14",
  "Ponto 13 de 14"
 ],
 "Punto 13 de 14 · Río Maipo": [
  "Point 13 of 14 · Maipo River",
  "Ponto 13 de 14 · Rio Maipo"
 ],
 "Punto anterior · Junta con el Maipo": [
  "Previous point · Together with the Maipo",
  "Ponto anterior · Junta com o Maipo"
 ],
 "Punto 14 de 14": [
  "Point 14 of 14",
  "Ponto 14 de 14"
 ],
 "Llolleo · mar · 216,72 km · 1,66 mg/L": [
  "Llolleo · sea · 216,72 km · 1,66 mg/L",
  "Llolleo · mar · 216,72 km · 1,66 mg/L"
 ],
 "Punto 14 de 14 · Río Maipo": [
  "Point 14 of 14 · Maipo River",
  "Ponto 14 de 14 · Rio Maipo"
 ],
 "Es la concentración estimada en el Maipo antes de que se mezcle con el agua de mar.": [
  "It is the estimated concentration in the Maipo before it is mixed with sea water.",
  "É a concentração estimada no Maipo antes de mezcle com a água do mar."
 ],
 "Ver el análisis del mar": [
  "See the analysis of the sea",
  "Ver a análise do mar"
 ],
 "Punto anterior · Cabimbao": [
  "Previous point · Cabimbao",
  "Ponto anterior · Cabimbao"
 ],
 "Siguiente punto · Océano Pacífico": [
  "Next point · Pacific Ocean",
  "Próximo ponto · Oceano Pacífico"
 ],
 "Manganeso total simulado en Llolleo · mar en mg/L, máximo 2,3": [
  "Manganeso total simulado en Llolleo · mar en mg/L, máximo 2,3",
  "Manganês total simulado em Llolleo · mar em mg/L, máximo 2,3"
 ],
 "Ir al 21 dic, 06:00": [
  "Go to 21 Dec, 06:00",
  "Ir para 21 dic, 06:00"
 ],
 "Mar 1 de 4": [
  "Sea 1 of 4",
  "Mar 1 de 4"
 ],
 "A 1 km de Llolleo": [
  "1 km from Llolleo",
  "A 1 km de Llolleo"
 ],
 "A 1 km de Llolleo, el agua tardaría 1,9 h en llegar. El valor excluye el manganeso natural del mar.": [
  "At 1 km from Llolleo, the water would take 1,9 h to arrive. The value excludes the natural manganese of the sea.",
  "A 1 km de Llolleo, a água tardaria 1,9 h em chegar. O valor exclui o manganês natural do mar."
 ],
 "Punto anterior · Llolleo": [
  "Previous point · Llolleo",
  "Ponto anterior · Llolleo"
 ],
 "Siguiente punto · 2 km de Llolleo": [
  "Next point · 2 km from Llolleo",
  "Próximo ponto · 2 km de Llolleo"
 ],
 "Cómo leer el mapa": [
  "How to read map",
  "Como ler o mapa"
 ],
 "Cada color corresponde a una concentración de manganeso total en la fecha y hora elegidas. Los afluentes pueden diluirlo incluso mientras continúa la descarga. El azul indica la concentración más baja de la escala. Por sí solo, el color del tramo no permite saber si el agua es apta para el consumo o el riego.": [
  "Each color corresponds to a total concentration of manganese at the chosen date and time. Tributes can dilute it even while the discharge continues. Blue indicates the lowest concentration of the scale. By itself, the color of the stretch does not allow to know if the water is suitable for consumption or irrigation.",
  "Cada cor corresponde a uma concentração de manganês total na data e hora escolhidas. Os afluentes podem diluir mesmo enquanto continua a descarga. O azul indica a concentração mais baixa da escala. Por si só, a cor do trecho não permite saber se a água é apta para o consumo ou irrigação."
 ],
 "Menos de 0,53 mg/L": [
  "Less than 0,53 mg/L",
  "Menos de 0,53 mg/L"
 ],
 "De 0,53 a menos de 1,2 mg/L": [
  "0,53 to less than 1,2 mg/L",
  "De 0,53 a menos de 1,2 mg/L"
 ],
 "De 1,2 a menos de 7,98 mg/L": [
  "1,2 to less than 7,98 mg/L",
  "De 1,2 a menos de 7,98 mg/L"
 ],
 "De 7,98 a menos de 50 mg/L": [
  "From 7,98 to less than 50 mg/L",
  "De 7,98 a menos de 50 mg/L"
 ],
 "50 o más mg/L": [
  "50 or more mg/L",
  "50 ou mais mg/L"
 ],
 "Los círculos de color indican dónde se tomaron muestras. Los blancos señalan puntos donde solo hay estimaciones. El triángulo marca el lugar de la descarga.": [
  "Color circles indicate where samples were taken. Whites point points where there are only estimates. The triangle marks the place of discharge.",
  "Os círculos de cores indicam onde foram colhidas amostras. Os brancos assinalam pontos onde existem apenas estimativas. O triângulo marca o local da descarga."
 ],
 "Las líneas violetas corresponden a canales de riego. El color del trazado no representa una medición de calidad del agua. Las ondas azules marcan la desembocadura del Maipo, sin indicar la dirección ni el alcance de las corrientes marinas.": [
  "The violet lines correspond to irrigation canals. The color of the route does not represent a measurement of water quality. The blue waves mark the mouth of the Maipo, without indicating the direction or the extent of the marine currents.",
  "As linhas violetas correspondem a canais de irrigação. A cor do traçado não representa uma medição de qualidade da água. As ondas azuis marcam a foz do Maipo, sem indicar a direção nem o alcance das correntes marinhas."
 ],
 "Cómo leer las estimaciones": [
  "How to read estimates",
  "Como ler as estimativas"
 ],
 "Ríos. El promedio representa la concentración media a lo largo del tramo a la hora elegida. Cada kilómetro pesa lo mismo. Se integra la curva que une los puntos del modelo en escala logarítmica. El primer valor se prolonga desde el km 0,8 hasta el origen. El mínimo y el máximo se refieren al mismo momento.": [
  "Rivers. The average represents the average concentration along the stretch at the chosen time. Each kilometer weighs the same. It integrates the curve that unites the points of the model in logarithmic scale. The first value extends from the km 0,8 to the origin. The minimum and the maximum refer to the same moment.",
  "O Rios. A média representa a concentração média ao longo do troço à hora escolhida. Cada quilômetro pesa o mesmo. integra-se a curva que une os pontos do modelo em escala logarítmica. O primeiro valor se prolonga desde o km 0,8 até a origem. O mínimo e o máximo referem-se ao mesmo momento."
 ],
 "Canales. Se supone una captación continua. Se divide la distancia desde la toma por la velocidad estimada para el canal y se busca la concentración que tenía el río cuando habría entrado esa agua. El cálculo omite pérdidas y mezclas. No permite saber qué pasó con el agua retenida tras un cierre.": [
  "Canals. It is assumed a continuous capture. It divides the distance from the intake by the estimated speed for the canal and seeks the concentration that the river had when it would have entered that water. The calculation omits losses and mixtures. It does not allow to know what happened with the water retained after a closure.",
  "Canais. Supõe-se uma captação contínua. A distância é dividida desde a captação pela velocidade estimada para o canal e procura-se a concentração que tinha o rio quando essa água teria entrado. O cálculo omite perdas e misturas. Não permite saber o que aconteceu com a água retida após um fechamento."
 ],
 "Mar. Se estima el aporte adicional del Maipo después de la mezcla, en función del tiempo de viaje, la profundidad y la velocidad de la corriente. No hay una medición en el océano.": [
  "Mar. The additional contribution of Maipo after mixing is estimated, depending on the travel time, depth and speed of the current. There is no measurement in the ocean.",
  "Mar. Estima-se a contribuição adicional do Maipo após a mistura, em função do tempo de viagem, da profundidade e da velocidade da corrente. Não há uma medição no oceano."
 ],
 "Cada dos horas, el modelo estima la concentración de manganeso total en 13 puntos del río. Para los tramos intermedios usa los valores de los puntos vecinos.": [
  "Every two hours, the model estimates the total manganese concentration at 13 points in the river. For intermediate stages, it uses the values of the neighboring points.",
  "Cada duas horas, o modelo estima a concentração de manganês total em 13 pontos do rio. Para os trechos intermédios usa os valores dos pontos vizinhos."
 ],
 "Elige una fecha en la curva para ver el mapa de ese momento. Si seleccionas el máximo simulado, verás cuándo se alcanzó. El máximo medido corresponde a una muestra de laboratorio y puede ser de otra fecha.": [
  "Choose a date in the curve to see the map of that moment. If you select the simulated maximum, you will see when it is reached. The maximum measured corresponds to a laboratory sample and may be of another date.",
  "Escolha uma data na curva para ver o mapa do momento. Se seleccionar o máximo simulado, poderá ver quando foi atingido. O máximo medido corresponde a uma amostra laboratorial e poderá ser outra data."
 ],
 "El balance de la empresa llega hasta las 14:00 del 20 de diciembre. El modelo estima cuánto se vertió desde esa hora hasta las 23:51, cuando la empresa dice que cesó la descarga. El mapa sigue el recorrido del manganeso hasta las 06:00 del 22 de diciembre.": [
  "The company's report runs until 14:00 on 20 December. The model estimates how much was poured from that hour until 23:51, when the company says the discharge ceased. The map follows the manganese route until 06:00 on 22 December.",
  "O balanço da empresa chega às 14:00 de 20 de dezembro. O modelo estima o quanto se viu desde essa hora até às 23:51, quando a empresa diz que cessou a descarga. O mapa segue o percurso do manganês até às 06:00 de 22 de dezembro."
 ],
 "· Simulación local · Manganeso al inicio del tramo": [
  "· Local simulation · Manganese at the beginning of the stretch",
  "· Simulação local · Manganês no início do troço"
 ],
 "Tiempo para recorrer 12,74 km": [
  "Travel time for 12,74 km",
  "Tempo para percorrer 12,74 km"
 ],
 "Caudal medio supuesto": [
  "Assumed mean flow rate",
  "Vazão média presumida"
 ],
 "Velocidad estimada": [
  "Estimated speed",
  "Velocidade estimada"
 ],
 "Manganeso al final del tramo": [
  "Manganese at the end of the stage",
  "Manganês no final da troço"
 ],
 "Río Mapocho · 12,74 km": [
  "Mapocho River · 12,74 km",
  "Rio Mapocho · 12,74 km"
 ],
 "Bocatoma de Romero": [
  "Romero's water intake",
  "Toma de água de Romero"
 ],
 "Inicio": [
  "Start",
  "Início"
 ],
 "Fin": [
  "End",
  "Fim"
 ],
 "Simulación local · Manganeso a 0,13 km del inicio · 8,94 mg/L en el centro de la descarga": [
  "Local simulation · Manganese 0,13 km from baseline · 8,94 mg/L at discharge center",
  "Simulação local · Manganeso a 0,13 km do início · 8,94 mg/L no centro da descarga"
 ],
 "Para comparar los canales, se supone que en cada uno entra una descarga breve con las concentraciones de referencia de Junta Molina. Se usó la mediana de las muestras de metal disuelto que se pudieron cuantificar entre el 25 de noviembre y el 20 de diciembre de 2026 (SMA, expediente 536). Cada metal viaja con el agua y se dispersa a la misma velocidad. Los valores están en mg/L.": [
  "To compare the canals, it is assumed that in each one a short discharge enters with the reference concentrations of Junta Molina. The median of the dissolved metal samples that could be quantified between November 25 and December 20, 2026 (SMA, file 536). Each metal travels with water and is dispersed at the same speed. The values are in mg/L.",
  "Para comparar os canais, supõe-se que em cada um entra uma descarga breve com as concentrações de referência de Junta Molina. Foi usada a mediana das amostras de metal dissolvido que foram quantificadas entre 25 de novembro e 20 de dezembro de 2026 (SMA, expediente 536). Cada metal viaja com a água e se dispersa à mesma velocidade. Os valores estão em mg/L."
 ],
 "Mitad": [
  "Half",
  "Mitad"
 ],
 "Final": [
  "Final",
  "Fim"
 ],
 "El extremo más próximo a la bocatoma sirve de referencia para el inicio. Las cifras corresponden al centro de la descarga al pasar por cada punto. Solo se consideran muestras cuantificadas. En el caso de la plata, 11 de 13 resultados estaban bajo el límite de detección y la referencia se basa en solo dos muestras.": [
  "The nearest end to the water intake serves as a reference for the start. The figures correspond to the center of the discharge when passing through each point. They are only considered quantified samples. In the case of silver, 11 out of 13 results were below the detection limit and the reference is based on only two samples.",
  "O extremo mais próximo da colheita de água serve de referência para o início. Os valores correspondem ao centro da descarga ao passar por cada ponto. Só são considerados amostras quantificadas. No caso da prata, 11 de 13 resultados estavam sob o limite de detecção e a referência baseia-se em apenas duas amostras."
 ],
 "Desde el 19 dic": [
  "Since 19 Dec",
  "De 19 de Dezembro"
 ],
 "Manganeso en el río (mg/L) · Simulación": [
  "Manganese in the river (mg/L) · Simulation",
  "Manganês no rio (mg/L) · Simulação"
 ],
 "Las Manresas": [
  "Las Manresas",
  "As Manresas"
 ],
 "TUC Chiñihue y Chacón": [
  "TUC Chiñihue and Chacón",
  "TUC Chiñihue e Chacón"
 ],
 "Isla de Chocalán": [
  "Island of Chocalán",
  "Ilha de Chocalán"
 ],
 "TUC Tablones Molino El Clavo Codigua": [
  "TUC Tables Molino El Clavo Codigua",
  "TUC Tablones Molino El Clavo Codigua"
 ],
 "Propio": [
  "Own",
  "Propio"
 ],
 "Pelvín Bajo": [
  "Low Pelvin",
  "Pelvín Baixo"
 ],
 "de Los Suárez": [
  "of Los Suárez",
  "de Los Suárez"
 ],
 "Codiguano (Asilo del Medio)": [
  "Codiguano (Middle Asylum)",
  "Codiguano (Asilo do Meio)"
 ],
 "Asociación Mallarauco": [
  "Asociación Mallarauco",
  "Associação Mallarauco"
 ],
 "Collados": [
  "Threads",
  "Collados"
 ],
 "Esperanza Bajo": [
  "Low Hope",
  "Esperança Baixo"
 ],
 "TUC Castillo y Santa Cruz": [
  "TUC Castillo and Santa Cruz",
  "TUC Castelo e Santa Cruz"
 ],
 "La Colonia": [
  "The Colony",
  "A Colónia"
 ],
 "Bombilla": [
  "Bulb",
  "Bombilla"
 ],
 "Cañaveral": [
  "Canaveral",
  "Cañaveral"
 ],
 "La Fábrica": [
  "The Factory",
  "A Fábrica"
 ],
 "Unidos": [
  "United",
  "EUA"
 ],
 "Pausar simulación": [
  "Pause simulation",
  "Pausar simulação"
 ],
 "Manganeso total simulado en el río junto a la bocatoma": [
  "Total manganese simulated in the river by the water intake",
  "Manganês total simulado no rio junto à toma de água"
 ],
 "Tiempo para recorrer 77,28 km": [
  "Time to travel 77,28 km",
  "Tempo para percorrer 77,28 km"
 ],
 "Caudal medio histórico": [
  "Historical mean flow rate",
  "Vazão média histórica"
 ],
 "Si la toma de Las Mercedes hubiera seguido abierta": [
  "If the intake of Las Mercedes had remained open",
  "Se a captação de Las Mercedes tivesse seguido aberta"
 ],
 "a 21,00 km de la toma. El viaje hasta ese punto tardaría 5 h 50 min. La toma se cerró el 19 de diciembre.": [
  "a 21,00 km de la toma. El viaje hasta ese punto tardaría 5 h 50 min. La toma se cerró el 19 de diciembre.",
  "a 21,00 km da toma. A viagem até esse ponto demoraria 5 h 50 min. A tomada foi fechada em 19 de dezembro."
 ],
 "22 registros": [
  "22 records",
  "22 Registos"
 ],
 "Río Mapocho · 77,28 km": [
  "Mapocho River · 77,28 km",
  "Rio Mapocho · 77,28 km"
 ],
 "Bocatoma de Las Mercedes": [
  "Water supply from Las Mercedes",
  "Toma de água dLas Mercedes"
 ],
 "Simulación local · Manganeso a 0,00 km del inicio · 9,84 mg/L en el centro de la descarga": [
  "Local simulation · Manganese at 0,00 km from baseline · 9,84 mg/L at discharge center",
  "Simulação local · Manganeso a 0,00 km do início · 9,84 mg/L no centro da descarga"
 ],
 "Se simula el componente más largo del trazado. Sin dirección de flujo comprobada. Se usa el orden de la cartografía como referencia. Las cifras corresponden al centro de la descarga al pasar por cada punto. Solo se consideran muestras cuantificadas. En el caso de la plata, 11 de 13 resultados estaban bajo el límite de detección y la referencia se basa en solo dos muestras.": [
  "It simulates the longest component of the plot. No proven flow direction. The order of the cartography is used as a reference. The figures correspond to the center of the discharge when passing through each point. Only quantified samples are considered. In the case of silver, 11 out of 13 results were under the detection limit and the reference is based on only two samples.",
  "O componente mais longo do traçado é simulado. Sem direção de fluxo comprovada. A ordem da cartografia é usada como referência. Os números correspondem ao centro da descarga ao passar por cada ponto. Só são consideradas amostras quantificadas. No caso da prata, 11 de 13 resultados estavam sob o limite de detecção e a referência baseia-se em apenas duas amostras."
 ],
 "Las Mercedes · Se supone un fondo de 4,75 m y una profundidad de 1,60 m. La sección mojada sería de 10,160 m². Al aumentar el caudal un 50 % con la misma sección, el viaje tardaría 14 h 19 min. Al reducirlo a la mitad, tardaría 42 h 56 min.": [
  "Las Mercedes · A bottom of 4,75 m and a depth about 1,60 ma. Wet Section would be 10,160 sqm .By increasing water flow by 50% with the same section, it will take 14 h 19 min to get them down in half but at 42 g 56 miner",
  "Las Mercedes · Se supone un fondo de 4,75 m y una profundidad de 1,60 m. La sección mojada sería de 10,160 m². Al aumentar el caudal un 50 % con la misma sección, el viaje tardaría 14 h 19 min. Al reducirlo a la mitad, tardaría 42 h 56 min."
 ],
 "Canal con captación directa · 105,26 km de trazado": [
  "Canal with direct catch · 105,26 km of route",
  "Canal com captação direta · 105,26 km de traçado"
 ],
 "Km 90,47 del recorrido": [
  "Km 90,47 of the route",
  "Km 90,47 do percurso"
 ],
 "Cierre informado": [
  "Informed closure",
  "Encerramento informado"
 ],
 "Cierre del 19 de diciembre ·": [
  "Closure of 19 December",
  "Encerramento de 19 de Dezembro ·"
 ],
 "El Labrador": [
  "The Labrador",
  "O Labrador"
 ],
 "La curva muestra el manganeso en el río junto a la bocatoma. Para saber cuánto entró al canal se necesitan datos de apertura y caudal. En una muestra del 2 de diciembre se midieron": [
  "The curve shows the manganese in the river next to the water intake. To know how much entered the canal you need opening data and water flow. In a sample of December 2 they were measured",
  "A curva mostra o manganês no rio, juntamente com a captação de água. Para saber quanto entrou no canal, são necessários dados de abertura e vazão. Em uma amostra de 2 de dezembro foram medidos"
 ],
 "en la bocatoma.": [
  "in the water intake.",
  "na água."
 ],
 "Cauce Unión": [
  "Cow Union",
  "Cauce União"
 ],
 "Tiempo para recorrer 1,40 km": [
  "Time to travel 1,40 km",
  "Tempo para percorrer 1,40 km"
 ],
 "Sin trayectoria verificada desde el río.": [
  "No track checked from the river.",
  "Sem trajetória verificada desde o rio."
 ],
 "La simulación empieza en el canal. Se desconoce si entró agua del derrame.": [
  "The simulation starts in the canal. It is not known if water came in from the spill.",
  "A simulação começa no canal. Desconhece-se se entrou água do vertido."
 ],
 "1 registro": [
  "1 record",
  "1 registro"
 ],
 "Red de Mallarauco · 1,40 km": [
  "Mallarauco network · 1,40 km",
  "Rede de Mallarauco · 1,40 km"
 ],
 "Sin dirección de flujo comprobada. Se usa el orden de la cartografía como referencia. Las cifras corresponden al centro de la descarga al pasar por cada punto. Solo se consideran muestras cuantificadas. En el caso de la plata, 11 de 13 resultados estaban bajo el límite de detección y la referencia se basa en solo dos muestras.": [
  "No proven flow direction. The order of the cartography is used as a reference. The figures correspond to the center of the discharge when passing through each point. They are considered only quantified samples. In the case of silver, 11 out of 13 results were below the detection limit and the reference is based on only two samples.",
  "Sem direção de fluxo comprovada. A ordem da cartografia é usada como referência. Os números correspondem ao centro da descarga ao passar por cada ponto. Só são considerados amostras quantificadas. No caso da prata, 11 de 13 resultados estavam sob o limite de detecção e a referência baseia-se em apenas duas amostras."
 ],
 "Red de Mallarauco": [
  "Mallarauco Network",
  "Rede de Mallarauco"
 ],
 "Origen según la fuente · Canal Sur": [
  "Source according to source · South Canal",
  "Origem segundo a fonte · Canal Sul"
 ],
 "Sin medición local verificada": [
  "Without verified local measurement",
  "Sem medida local verificada"
 ],
 "Consultar fuente": [
  "Consult Source",
  "Consultar a Fonte"
 ],
 "Se desconoce si llegó agua de Los Bronces. La simulación empieza en el propio tramo.": [
  "It is not known whether water came from Los Bronces. Simulation begins on the stage itself.",
  "Desconhece-se se chegou água de Los Bronces. A simulação começa no próprio trecho."
 ],
 "Lo Matta": [
  "What Matta",
  "Lo Matta"
 ],
 "· Esquema sin trazado verificado · Manganeso al inicio del tramo": [
  "· Untracked scheme verified · Manganese at the beginning of the stretch",
  "· Esquema sem traçado verificado · Manganeso no início do trecho"
 ],
 "Tiempo para recorrer 5,00 km": [
  "Time to travel 5,00 km",
  "Tempo para percorrer 5,00 km"
 ],
 "La simulación empieza en el canal. Los 5 km de este esquema son supuestos.": [
  "The simulation starts in the canal. The 5 km of this scheme is assumed.",
  "A simulação começa no canal. Os 5 km deste esquema são supostos."
 ],
 "Tramo supuesto · 5,00 km": [
  "Title · 5,00 km",
  "Tramo claro · 5,00 km"
 ],
 "Esquema sin ubicación geográfica": [
  "Outline without geographical location",
  "Esquema sem localização geográfica"
 ],
 "En cada canal, los colores punteados muestran cuánto queda de la concentración inicial cuando el centro de la descarga pasa por cada lugar. El círculo sigue su avance. Los tramos violetas carecen de una estimación local.": [
  "In each canal, the dotted colors show how much of the initial concentration remains when the center of the discharge passes through each place. The circle follows its advance. The violet stretches lack a local estimate.",
  "Em cada canal, as cores pontuadas mostram quanto a concentração inicial fica quando o centro da descarga passa por cada local. O círculo segue seu avanço. Os trechos violetas carecem de uma estimativa local."
 ],
 "Lo Matta figura en la Junta del primer tramo. Un inventario histórico del MOP lo describió sin extracción. No se verificó un trazado actual. Aquí se usa una línea esquemática con longitud supuesta. Las cifras corresponden al centro de la descarga al pasar por cada punto. Solo se consideran muestras cuantificadas. En el caso de la plata, 11 de 13 resultados estaban bajo el límite de detección y la referencia se basa en solo dos muestras.": [
  "The Matta is on the board of the first section. A historical inventory of the MOP described it without extraction. A current layout was not verified. Here a schematic line with supposed length is used. The figures correspond to the center of the discharge when passing through each point. They are only considered quantified samples. In the case of silver, 11 out of 13 results were under the detection limit and the reference is based on only two samples.",
  "O Matta figura na Junta do primeiro trecho. Um inventário histórico do MOP descreveu-o sem extracção. Não foi verificado um traçado actual. Aqui é usada uma linha esquemática com comprimento alegado. Os números correspondem ao centro da descarga ao passar por cada ponto. Só são considerados amostras quantificadas. No caso da prata, 11 de 13 resultados estavam sob o limite de detecção e a referência baseia-se em apenas duas amostras."
 ],
 "Origen según la fuente · Sin trazado verificado": [
  "Origin according to source · Not traced verified",
  "Origem de acordo com a fonte · Sem traçado verificado"
 ],
 "Canal Tronco de Mallarauco": [
  "Canal Troncón de Mallarauco",
  "Canal Tronco de Mallarauco"
 ],
 "Tiempo para recorrer 15,69 km": [
  "Time to travel 15,69 km",
  "Tempo para percorrer 15,69 km"
 ],
 "Si la toma de Mallarauco hubiera seguido abierta": [
  "If Mallarauco had been taken, it would have remained open.",
  "Se a toma de Mallarauco tivesse seguido aberta"
 ],
 "a 7,90 km de la toma. El viaje hasta ese punto tardaría 2 h 32 min. Se informó un cierre preventivo en la zona.": [
  "At 7,90 km from the seaport. The journey to that point would take about 2 h 32 min and a preventive closure was reported in this area",
  "7,90 km da toma. A viagem até esse ponto tardaria 2 h 32 min. Foi relatado um fechamento preventivo na zona."
 ],
 "18 registros": [
  "18 records",
  "18 Registos"
 ],
 "Río Mapocho · 15,69 km": [
  "Mapocho River · 15,69 km",
  "Rio Mapocho · 15,69 km"
 ],
 "Bocatoma de Mallarauco": [
  "Mallarauco water intake",
  "Toma de água de Mallarauco"
 ],
 "Se simula el componente más largo del trazado. El extremo más próximo a la bocatoma sirve de referencia para el inicio. Las cifras corresponden al centro de la descarga al pasar por cada punto. Solo se consideran muestras cuantificadas. En el caso de la plata, 11 de 13 resultados estaban bajo el límite de detección y la referencia se basa en solo dos muestras.": [
  "The longest component of the route is simulated. The nearest end to the water intake serves as a reference for the start. The figures correspond to the center of the discharge when passing through each point. They are considered only quantified samples. In the case of silver, 11 out of 13 results were below the detection limit and the reference is based on only two samples.",
  "O componente mais longo do traçado é simulado. O extremo mais próximo da colheita de água serve de referência para o início. Os valores correspondem ao centro da descarga ao passar por cada ponto. Só são considerados amostras quantificadas. No caso da prata, 11 de 13 resultados estavam sob o limite de detecção e a referência baseia-se em apenas duas amostras."
 ],
 "Canal con captación directa · 17,31 km de trazado": [
  "Canal with direct catch · 17,31 km of route",
  "Canal com captação direta · 17,31 km de traçado"
 ],
 "Km 107,17 del recorrido": [
  "Km 107,17 of the route",
  "km 107,17 do percurso"
 ],
 "Cierre en la zona · 22 dic": [
  "Closing in the area · 22 Dec",
  "Feche na zona · 22 dic"
 ],
 "El aviso se refiere a la zona de Mallarauco, sin detallar cada compuerta.": [
  "The warning refers to the area of Mallarauco, without detailing each gate.",
  "O aviso refere-se à zona de Mallarauco, sem detalhar cada porta."
 ],
 "Tiempo para recorrer 15,18 km": [
  "Time to travel 15,18 km",
  "Tempo para percorrer 15,18 km"
 ],
 "17 registros": [
  "17 records",
  "17 Registos"
 ],
 "Río Maipo · primera sección · 15,18 km": [
  "Maipo River · first section · 15,18 km",
  "Rio Maipo · primeira seção · 15,18 km"
 ],
 "Río Maipo · primera sección": [
  "Maipo River · first section",
  "Rio Maipo · primeira seção"
 ],
 "Origen según la fuente · Río Maipo 1A sección": [
  "Origin by source · River Maipo 1A section",
  "Origem segundo a fonte · Rio Maipo 1A seção"
 ],
 "Tiempo para recorrer 4,53 km": [
  "Time to travel 4,53 km",
  "Tempo para percorrer 4,53 km"
 ],
 "Si la toma de TUC Castillo y Santa Cruz hubiera seguido abierta": [
  "If the taking of TUC Castillo and Santa Cruz had remained open",
  "Se a toma de TUC Castelo e Santa Cruz tivesse seguido aberta"
 ],
 "a 2,51 km de la toma. El viaje hasta ese punto tardaría 1 h 42 min. Se desconoce si ingresó agua del río.": [
  "a 2,51 km de la toma. El viaje hasta ese punto tardaría 1 h 42 min. Se desconoce si ingresó agua del río.",
  "2,51 km da toma. A viagem até esse ponto demoraria 1 h 42 min. Desconhece-se se ele entrou água do rio."
 ],
 "19 registros": [
  "19 records",
  "19 Registos"
 ],
 "Río Mapocho · 4,53 km": [
  "Mapocho River · 4,53 km",
  "Rio Mapocho · 4,53 km"
 ],
 "Bocatoma de TUC Castillo y Santa Cruz": [
  "Water supply from TUC Castillo and Santa Cruz",
  "Toma de água do TUC Castelo e Santa Cruz"
 ],
 "El extremo más cercano al canal de origen sirve de referencia para el inicio. Las cifras corresponden al centro de la descarga al pasar por cada punto. Solo se consideran muestras cuantificadas. En el caso de la plata, 11 de 13 resultados estaban bajo el límite de detección y la referencia se basa en solo dos muestras.": [
  "The nearest end to the canal of origin serves as a reference for the start. The figures correspond to the center of the discharge when passing through each point. They are considered only quantified samples. In the case of silver, 11 out of 13 results were below the detection limit and the reference is based on only two samples.",
  "O extremo mais próximo do canal de origem serve de referência para o início. Os valores correspondem ao centro da descarga ao passar por cada ponto. Só são considerados amostras quantificadas. No caso da prata, 11 de 13 resultados estavam sob o limite de detecção e a referência baseia-se em apenas duas amostras."
 ],
 "Ramal de TUC Castillo y Santa Cruz · 4,53 km de trazado": [
  "Ramal de TUC Castillo y Santa Cruz · 4,53 km of route",
  "Ramal de TUC Castelo e Santa Cruz · 4,53 km de traçado"
 ],
 "Km 98,80 del recorrido · Bocatoma de TUC Castillo y Santa Cruz": [
  "Km 98,80 of the route · Water supply of TUC Castillo and Santa Cruz",
  "Km 98,80 do percurso · Toma de água do TUC Castelo e Santa Cruz"
 ],
 "La curva corresponde al río frente a la captación de TUC Castillo y Santa Cruz. Se desconoce cuánto llegó a este ramal.": [
  "The curve corresponds to the river opposite the capture of TUC Castillo and Santa Cruz. It is unknown how much it reached this branch.",
  "A curva corresponde ao rio frente à captação de TUC Castillo e Santa Cruz. Desconhece-se quanto chegou a este ramal."
 ],
 "Tiempo para recorrer 7,24 km": [
  "Time to travel 7,24 km",
  "Tempo para percorrer 7,24 km"
 ],
 "Si la toma de Las Casas de Pudahuel hubiera seguido abierta": [
  "If the inintake of Las Casas de Pudahuel had remained open",
  "Se a captação de Las Casas de Pudahuel tivesse seguido aberta"
 ],
 "a 3,68 km de la toma. El viaje hasta ese punto tardaría 1 h 42 min. Se desconoce si ingresó agua del río.": [
  "a 3,68 km de la toma. El viaje hasta ese punto tardaría 1 h 42 min. Se desconoce si ingresó agua del río.",
  "a 3,68 km da toma. A viagem até esse ponto demoraria 1 h 42 min. Desconhece-se se ele entrou água do rio."
 ],
 "Río Mapocho · 7,24 km": [
  "Mapocho River · 7,24 km",
  "Rio Mapocho · 7,24 km"
 ],
 "Bocatoma de Las Casas de Pudahuel": [
  "Water supply of Las Casas de Pudahuel",
  "Toma de água de Las Casas de Pudahuel"
 ],
 "Canal con captación directa · 7,24 km de trazado": [
  "Canal with direct catch · 7,24 km of track",
  "Canal com captação direta · 7,24 km de traçado"
 ],
 "Km 73,36 del recorrido": [
  "Km 73,36 of the route",
  "km 73,36 do percurso"
 ],
 "Tiempo para recorrer 4,23 km": [
  "Time to travel 4,23 km",
  "Tempo para percorrer 4,23 km"
 ],
 "Río San Francisco · 4,23 km": [
  "San Francisco River · 4,23 km",
  "Rio San Francisco · 4,23 km"
 ],
 "Bocatoma de Corral Quemado": [
  "Water intake of Corral Burned",
  "Toma de água de Corral Queimado"
 ],
 "Corral Quemado · Se supone un fondo de 2,00 m y una profundidad de 0,85 m. La sección mojada sería de 2,423 m². Al aumentar el caudal un 50 % con la misma sección, el viaje tardaría 1 h 18 min. Al reducirlo a la mitad, tardaría 3 h 55 min.": [
  "Cumal Burnado · A 2,00 m bottom and a 0,85 cm depth are assumed. The wet section would be 2,423 km ² with an increased water flow by 50% using the same Section, but it will take 1 h 18 min to have been reduced in half while 3 g 55 miner",
  "Corral Quemado · Se supone un fondo de 2,00 m y una profundidad de 0,85 m. La sección mojada sería de 2,423 m². Al aumentar el caudal un 50 % con la misma sección, el viaje tardaría 1 h 18 min. Al reducirlo a la mitad, tardaría 3 h 55 min."
 ],
 "Canal con captación directa · 4,23 km de trazado": [
  "Canal with direct catch · 4,23 km of track",
  "Canal com captação direta · 4,23 km de traçado"
 ],
 "Sin una ubicación comparable en el río": [
  "Without a comparable location on the river",
  "Sem uma localização comparável no rio"
 ],
 "No se estimó la concentración. La bocatoma queda a más de 500 metros del recorrido simulado. El 1 de diciembre se midió manganeso en el río San Francisco, en el sector de Corral Quemado. El resultado equivalía a 96,8 veces el límite de riego. Se desconoce la concentración dentro del canal.": [
  "The concentration was not estimated. The water intake is more than 500 meters from the simulated route. On December 1, Manganese was measured in the San Francisco River, in the sector of Corral Quemado. The result was 96,8 times the irrigation limit. The concentration within the canal is unknown.",
  "Não foi estimada a concentração. A captação de água fica a mais de 500 metros do percurso simulado. Em 1 de dezembro, se mediu manganeso no rio São Francisco, no setor de Corral Quemado. O resultado equivalia a 96,8 vezes o limite de irrigação. Desconhece-se a concentração dentro do canal."
 ],
 "Busca un canal o ramal para ver el escenario con la toma abierta.": [
  "Find a canal or branch to see the stage with the shot open.",
  "Procura um canal ou ramal para ver o cenário com a captação aberta."
 ],
 "Sobre el río": [
  "On the river",
  "Sobre o rio"
 ],
 "Romero · 12,74 km de trazado": [
  "Romero · 12,74 km of layout",
  "Romero · 12,74 km de traçado"
 ],
 "¿Qué concentración llegaría a 6,4 km de la toma si estuviera abierta?": [
  "What concentration would reach 6,4 km from the intake if it were open?",
  "Que concentração chegaria a 6,4 km da toma se estivesse aberta?"
 ],
 "En el río, junto a la toma": [
  "In the river by the intake",
  "No rio junto à captação"
 ],
 "Con toma abierta": [
  "With the intake open",
  "Com a captação aberta"
 ],
 "El círculo señala el punto medio del tramo más largo del trazado. El cálculo considera cuánto demora en llegar el agua.": [
  "The circle points to the midpoint of the longest stretch of the route. The calculation considers how long it takes to reach the water.",
  "O círculo assinala o ponto médio do trecho mais longo do traçado. O cálculo considera quanto demora em chegar a água."
 ],
 "Canal principal": [
  "Main canal",
  "Canal Principal"
 ],
 "Si entrara agua del río": [
  "If river water entered",
  "Se entrasse água do rio"
 ],
 "A 6,4 km de la toma, con 0,60 m/s de velocidad.": [
  "6,4 km from the outlet, with 0,60 m/s of speed.",
  "A 6,4 km da toma, com 0,60 m/s de velocidade."
 ],
 "Velocidad estimada · 0,60 m/s": [
  "Estimated speed · 0,60 m/s",
  "Velocidade estimada · 0,60 m/s"
 ],
 "No hay confirmación individual de apertura o cierre. La simulación supone un flujo constante desde la toma de Romero.": [
  "There is no individual confirmation of opening or closing. The simulation involves a constant flow since Romero's capture.",
  "Não há confirmação individual de abertura ou fechamento. A simulação supõe um fluxo constante desde a captação de Romero."
 ],
 "Se desconoce cuánto manganeso llegó efectivamente a los predios.": [
  "It is not known how much manganese actually reached the estates.",
  "Desconhece-se quanto manganês chegou efetivamente aos predios."
 ],
 "Siguiente punto": [
  "Next point",
  "Próximo Ponto"
 ],
 "Concentración simulada si la toma estuviera abierta": [
  "Simulated concentration if the shot was open",
  "Concentração simulada se a toma estivesse aberta"
 ],
 "25 de noviembre": [
  "25 November",
  "25 de Novembro"
 ],
 "Un corte de luz detuvo las bombas de recirculación. Durante unas tres horas, la solución ácida que se usa para extraer cobre se desbordó y llegó al estero San Francisco.": [
  "A power cut stopped the recirculation pumps. For about three hours, the acid solution used to extract copper overflowed and reached the San Francisco stream.",
  "Um corte de luz parou as bombas de recirculação. Durante três horas, a solução ácida usada para extrair cobre foi tratada e chegou ao estero São Francisco."
 ],
 "0,0 L/s informados · promedio del día": [
  "0,0 L/s reported daily average",
  "0,0 L/s informados · média do dia"
 ],
 "26 de noviembre": [
  "26 November",
  "26 de Novembro"
 ],
 "La SMA, la autoridad sanitaria y la Dirección General de Aguas inspeccionaron las instalaciones para investigar el origen del derrame.": [
  "The SMA, the health authority and the Water Directorate inspected the facilities to investigate the source of the spill.",
  "A SMA, a autoridade sanitária e a Direcção-Geral das Águas inspecionaram as instalações para investigar a origem do aterro."
 ],
 "27 de noviembre": [
  "27 November",
  "27 de Novembro"
 ],
 "La planta de neutralización comenzó a descargar agua tratada al estero. Al inicio, el caudal rondaba los 150 litros por segundo.": [
  "The neutralization plant began to discharge treated water to the stream. At first, the flow rate was around 150 liters per second.",
  "A planta de neutralização começou a baixar água tratada ao estero. No início, o vazão rondava os 150 litros por segundo."
 ],
 "10,0 L/s informados · promedio del día": [
  "10,0 L/s reported daily average",
  "10,0 L/s informados · média do dia"
 ],
 "29 de noviembre": [
  "29 November",
  "29 de Novembro"
 ],
 "Anglo American informó a la Superintendencia del Medio Ambiente (SMA) de la descarga del día 27. El permiso ambiental exigía dar aviso en un plazo de 24 horas.": [
  "Anglo American informed the Superintendency of the Environment (SMA) of the discharge on the 27th. The environmental permit required to give notice within 24 hours.",
  "Anglo American informou a Superintendência do Ambiente (SMA) da descarga do dia 27. A permissão ambiental exigia dar aviso no prazo de 24 horas."
 ],
 "86,8 L/s informados · promedio del día": [
  "86,8 L/s reported daily average",
  "86,8 L/s informados · média do dia"
 ],
 "30 de noviembre": [
  "30 November",
  "30 de Novembro"
 ],
 "Sernageomin constató que dos piscinas estaban al 90,5 % y al 94,4 % de su capacidad. Ordenó bajar sus niveles e investigar la causa de la falla.": [
  "Sernageomin found that two pools were 90,5 % and 94,4 % of their capacity. He ordered their levels to be lowered and investigated the cause of the failure.",
  "Sernageomin constatou que duas piscinas estavam a 90,5 % e 94,4 % da sua capacidade. Ele comandou baixar os seus níveis e investigar a causa da falha."
 ],
 "129,5 L/s informados · promedio del día": [
  "129,5 L/s reported daily average",
  "129,5 L/s informados · média do dia"
 ],
 "1 de diciembre": [
  "1 December",
  "1 de Dezembro"
 ],
 "Aguas Cordillera suspendió por precaución el funcionamiento de seis de sus ocho plantas de agua potable. La empresa recurrió al río Maipo y a pozos para abastecer a Lo Barnechea, Vitacura y Las Condes.": [
  "Aguas Cordillera suspended, as a precaution, the operation of six of its eight drinking water plants. The company used the Maipo River and wells to supply Lo Barnechea, Vitacura and Las Condes.",
  "Aguas Cordillera suspendeu por precaução o funcionamento de seis de suas oito plantas de água potável. A empresa recorreu ao rio Maipo e a poços para abastecer Lo Barnechea, Vitacura e Las Condes."
 ],
 "247,6 L/s informados · promedio del día": [
  "247,6 L/s reported daily average",
  "247,6 L/s informados · média do dia"
 ],
 "La SMA ordenó a la empresa reducir de inmediato las descargas al estero y medir a diario la calidad del agua en cinco puntos. Según un documento publicado por ADN, ese día se tomó una muestra en la bocatoma del canal de las Mercedes.": [
  "The SMA ordered the company to immediately reduce discharges to the stream and to measure water quality daily by five points. According to a document published by DNA, a sample was taken that day in the water intake of Las Mercedes canal.",
  "A SMA ordenou à empresa reduzir imediatamente as descargas para o estero e medir diariamente a qualidade da água em cinco pontos. De acordo com um documento publicado por DNA, esse dia tomou uma amostra na captação de água do canal dLas Mercedes."
 ],
 "351,8 L/s informados · promedio del día": [
  "351,8 L/s reported daily average",
  "351,8 L/s informados · média do dia"
 ],
 "ADN Radio": [
  "DNA Radio",
  "DNA Radio"
 ],
 "4 de diciembre": [
  "4 December",
  "4 de Dezembro"
 ],
 "Tras las inspecciones del 3 y 4 de diciembre, Sernageomin exigió medidas inmediatas para contener los escurrimientos y pidió informes diarios.": [
  "Following the inspections on 3 and 4 December, Sernageomin demanded immediate measures to contain the run-off and requested daily reports.",
  "Após as inspecções de 3 e 4 de dezembro, Sernageomin exigiu medidas imediatas para conter os escurrimentos e solicitou relatórios diários."
 ],
 "617,5 L/s informados · promedio del día": [
  "617,5 L/s reported daily average",
  "617,5 L/s informados · média do dia"
 ],
 "7 de diciembre": [
  "7 December",
  "7 de Dezembro"
 ],
 "La SMA exigió mantener los informes diarios hasta al menos siete días después de que cesaran las descargas. La empresa informó luego de seis vertidos los días 7, 12, 13 y 14.": [
  "The SMA demanded to keep the daily reports for at least seven days after the discharges ceased. The company reported after six discharges on 7, 12, 13 and 14.",
  "A SMA exigiu manter os relatórios diários até pelo menos sete dias depois de cessarem as descargas. A empresa informou após seis batimentos nos dias 7, 12, 13 e 14."
 ],
 "22,7 L/s informados · promedio del día": [
  "22,7 L/s reported daily average",
  "22,7 L/s informados · média do dia"
 ],
 "9 de diciembre": [
  "9 December",
  "9 de Dezembro"
 ],
 "En las gestiones del 7 y el 9 de diciembre, la empresa reconoció ante Sernageomin que el volumen de líquido superaba su capacidad de manejo hasta en 360 litros por segundo.": [
  "In the negotiations of 7 and 9 December, the company acknowledged to Sernageomin that the volume of liquid exceeded its handling capacity by up to 360 liters per second.",
  "Nas diligências de 7 e 9 de dezembro, a empresa reconheceu perante Sernageomin que o volume de líquido superava sua capacidade de manejo até 360 litros por segundo."
 ],
 "15,2 L/s informados · promedio del día": [
  "15,2 L/s reported daily average",
  "15,2 L/s informados · média do dia"
 ],
 "13 de diciembre": [
  "13 December",
  "13 de Dezembro"
 ],
 "7,0 L/s informados · promedio del día": [
  "7,0 L/s reported daily average",
  "7,0 L/s informados · média do dia"
 ],
 "16 de diciembre": [
  "16 December",
  "16 de Dezembro"
 ],
 "Sernageomin inspeccionó el tranque Pérez Caldera y constató que la estación de bombeo del sector Romana estaba fuera de servicio.": [
  "Sernageomin inspected the Pérez Caldera Tranque and found that the pumping station in the Roman sector was out of service.",
  "Sernageomin inspeccionou o tranque Pérez Caldera e constatou que a estação de bombeamento do setor romano estava fora de serviço."
 ],
 "2,4 L/s informados · promedio del día": [
  "2,4 L/s reported daily average",
  "2,4 L/s informados · média do dia"
 ],
 "17 de diciembre": [
  "17 December",
  "17 de Dezembro"
 ],
 "La SMA formuló cargos contra Anglo American por los posibles daños al agua, la entrega tardía e incompleta de información y la falta de transmisión en línea de datos del tranque Pérez Caldera.": [
  "The SMA filed charges against Anglo American for possible damage to water, late and incomplete delivery of information and lack of online transmission of data from the Pérez Caldera Tranque.",
  "A SMA formulou acusações contra Anglo American pelos possíveis danos à água, a entrega tardia e incompleta de informação e a falta de transmissão on-line de dados do tranque Pérez Caldera."
 ],
 "6,3 L/s informados · promedio del día": [
  "6,3 L/s reported daily average",
  "6,3 L/s informados · média do dia"
 ],
 "18 de diciembre": [
  "18 December",
  "18 de Dezembro"
 ],
 "Sernageomin fijó plazos para reparar las instalaciones. A las 23:00 se interrumpió el funcionamiento de la planta de neutralización.": [
  "Sernageomin set deadlines to repair the facilities. At 23:00 the operation of the neutralization plant was interrupted.",
  "Sernageomin fixou prazos para reparar as instalações. Às 23:00, o funcionamento da planta de neutralização foi interrompido."
 ],
 "4,1 L/s informados · promedio del día": [
  "4,1 L/s reported daily average",
  "4,1 L/s informados · média do dia"
 ],
 "Delegación Presidencial RM": [
  "Presidential Delegation RM",
  "Delegação Presidencial RM"
 ],
 "A las 00:15 comenzó una nueva descarga de solución ácida al estero. El Ministerio de Salud anunció una alerta sanitaria en la Región Metropolitana. El Segundo Tribunal Ambiental autorizó a la SMA a detener la extracción y el procesamiento de cobre por diez días. Las labores de emergencia y de seguridad quedaron exentas. La DGA ordenó cerrar las bocatomas que reciben agua del tramo afectado. Las Mercedes dejó de captar agua del Mapocho.": [
  "At 00:15 a new discharge of acid solution to the stream began. The Ministry of Health announced a health alert in the Metropolitan Region. The Second Environmental Court authorized the SMA to stop the extraction and processing of copper for ten days. Emergency and safety work was exempted. The DGA ordered the closure of water intakes that receive water from the affected stretch. Las Mercedes stopped collecting water from the Mapocho.",
  "Às 00:15 começou uma nova descarga de solução ácida ao estero. O Ministério da Saúde anunciou um alerta sanitário na Região Metropolitana. O Segundo Tribunal Ambiental autorizou a SMA a parar a extração e o processamento de cobre por dez dias. Os trabalhos de emergência e de segurança ficaram isentos. A DGA ordenou fechar as tomadas de água que recebem água do trecho afetado. Las Mercedes deixou de captar água do Mapocho."
 ],
 "566,4 L/s informados · promedio del día": [
  "566,4 L/s reported daily average",
  "566,4 L/s informados · média do dia"
 ],
 "DGA · Resolución 2425": [
  "DGA Resolution 2425",
  "DGA · Resolução 2425"
 ],
 "Segundo Tribunal Ambiental": [
  "Second Environmental Tribunal",
  "Segundo Tribunal Ambiental"
 ],
 "Ministerio de Salud": [
  "Ministry of Health",
  "Ministério da Saúde"
 ],
 "20 de diciembre": [
  "20 December",
  "20 de Dezembro"
 ],
 "451,0 L/s informados · hasta las 14:00": [
  "451,0 L/s informed · until 14:00",
  "451,0 L/s informados · até às 14:00"
 ],
 "SMA · documentos 42 y 43": [
  "SMA · documents 42 and 43",
  "SMA · documentos 42 e 43"
 ],
 "Cooperativa": [
  "Cooperative",
  "Cooperativa"
 ],
 "El Maipo · San Antonio": [
  "El Maipo · San Antonio",
  "O Maipo · San Antonio"
 ],
 "21 de diciembre": [
  "21 December",
  "21 de Dezembro"
 ],
 "El Consejo de Defensa del Estado pidió al Segundo Tribunal Ambiental medidas urgentes para evitar nuevos vertidos. La DGA informó del cierre de 19 bocatomas y la Delegación Presidencial solicitó declarar una emergencia agrícola. El Ministerio del Medio Ambiente anunció que reforzaría por tres meses el monitoreo del Mapocho hasta su confluencia con el Maipo. La empresa presentó una nueva carta a la SMA.": [
  "The State Defense Council asked the Second Environmental Court for urgent measures to prevent further discharges. The DGA reported the closure of 19 water outlets and the Presidential Delegation requested to declare an agricultural emergency. The Ministry of the Environment announced that it would strengthen the monitoring of Mapocho for three months until its confluence with the Maipo. The company submitted a new letter to the SMA.",
  "O Conselho de Defesa do Estado pediu ao Segundo Tribunal Ambiental medidas urgentes para evitar novos choques. A DGA informou do encerramento de 19 tomadas de água e a Delegação Presidencial solicitou que fosse declarada uma emergência agrícola. O Ministério do Meio Ambiente anunciou que iria reforçar por três meses a monitorização do Mapocho até o seu encontro com o Maipo. A empresa apresentou uma nova carta à SMA."
 ],
 "Sin balance de descarga": [
  "No discharge balance",
  "Sem balanço de transferência"
 ],
 "SNIFA · documento 44": [
  "SNIFA · Document 44",
  "SNIFA · Documento 44"
 ],
 "22 de diciembre": [
  "22 December",
  "22 de Dezembro"
 ],
 "A las 16:44, la DGA registró un pH de 7,41 y una conductividad de 313,3 µS/cm en Los Almendros. El agua era menos ácida que el día 19. Sernageomin fijó este día como plazo para detener los vertidos al tranque Pérez Caldera, reparar cuatro bombas e instalar un respaldo eléctrico, entre otras medidas. El cierre de captaciones comprometía el riego. La Tercera informó sobre la dependencia agrícola de ocho comunas y El Maipo reportó el cierre preventivo en Mallarauco.": [
  "At 16:44, the DGA recorded a pH of 7.41 and a conductivity of 313.3 μS/cm in Los Almendros. The water was less acidic than on the 19th. Sernageomin set this day as the deadline to stop the spills to the Pérez Caldera Tranque, repair four pumps and install an electrical backup, among other measures. The closure of the captures compromised the irrigation. La Tercera reported on the agricultural dependence of eight communes and El Maipo reported the preventive closure in Mallarauco.",
  "Às 16:44, a DGA registrou um pH de 7,41 e uma condutividade de 313,3 μS/cm em Los Almendros. A água era menos ácida do que o dia 19. Sernageomin fixou este dia como prazo para parar os vertidos ao tranque Pérez Caldera, reparar quatro bombas e instalar um respaldo elétrico, entre outras medidas. O fechamento de captações comprometeva a irrigação. La Tercera informou sobre a dependência agrícola de oito comunas e El Maipo relatou o fechamento preventivo em Mallarauco."
 ],
 "La Tercera · Pulso": [
  "La Tercera · Pulse",
  "La Tercera - Pulso"
 ],
 "El Maipo · Mallarauco": [
  "El Maipo · Mallarauco",
  "O Maipo · Mallarauco"
 ],
 "DGA · Los Almendros": [
  "DGA · Los Almendros",
  "DGA · Os Almendros"
 ],
 "Datos de la estación": [
  "Station data",
  "Dados da estação"
 ],
 "Falla eléctrica en las bombas": [
  "Electrical failure in pumps",
  "Falla elétrica nas bombas"
 ],
 "El deshielo había dejado poco espacio en las piscinas. Cuando se cortó la luz, las bombas dejaron de funcionar y la solución ácida se desbordó. El punto por donde llegó al estero no tenía medidor de caudal.": [
  "The thaw had left little space in the pools. When the light was cut, the pumps stopped working and the acid solution overflowed. The point where it reached the stream had no water flow meter.",
  "O degelo tinha deixado pouco espaço nas piscinas. Quando a luz se cortou, as bombas deixaram de funcionar e a solução ácida foi tratada. O ponto por onde chegou ao estero não tinha medidor de vazão."
 ],
 "pH 2 a 3": [
  "pH 2 to 3",
  "pH 2 a 3"
 ],
 "La empresa dio aviso entre 12 y 16 horas después.": [
  "The company gave notice between 12 and 16 hours later.",
  "A empresa deu aviso entre 12 e 16 horas depois."
 ],
 "Desde el 27 de noviembre": [
  "Since 27 November",
  "Desde 27 de novembro"
 ],
 "Sobrecarga de la planta de neutralización": [
  "Overload of the neutralisation plant",
  "Sobrecarga da planta de neutralização"
 ],
 "La planta recibió un 47 % más de líquido del que podía procesar y solo funcionaba una de las dos líneas que añaden cal para reducir la acidez. Cuando falló el clarificador, el agua llegó al estero con sólidos en suspensión.": [
  "The plant received 47% more liquid than it could process and only one of the two lines that added lime to reduce acidity worked. When the clarifier failed, the water came to the mat with suspended solids.",
  "A planta recebeu 47 % mais de líquido do que podia processar e só funcionava uma das duas linhas que adicionam cal para reduzir a acidez. Quando o clarificador falhou, a água chegou ao estero com sólidos em suspensão."
 ],
 "agua neutralizada, con sólidos": [
  "neutralised water, with solids",
  "água neutralizada, com sólidos"
 ],
 "La empresa informó de la descarga el 29 de noviembre.": [
  "The company reported the discharge on 29 November.",
  "La empresa informó de la descarga el 29 de noviembre."
 ],
 "Nuevo derrame de solución ácida": [
  "New acid solution spill",
  "Novo aterro de solução ácida"
 ],
 "Tras una nueva falla en la planta, la solución ácida llegó al estero sin pasar por el proceso de neutralización. El agua del Mapocho adquirió un tono verdoso.": [
  "After a new failure in the plant, the acid solution reached the stream without going through the neutralization process. Mapocho water acquired a greenish tone.",
  "Depois de uma nova falha na planta, a solução ácida chegou ao estero sem passar pelo processo de neutralização. A água do Mapocho adquiriu um tom verdoso."
 ],
 "El tribunal autorizó la paralización temporal de la faena.": [
  "The court authorized the temporary cessation of the mining operation.",
  "O tribunal autorizou a paralisação temporária da operação mineira."
 ],
 "Agua con metales vertida al estero (L/s)": [
  "Water with metals poured into the stream (L/s)",
  "Água com metais vertida ao estero (L/s)"
 ],
 "Descarga informada por Los Bronces": [
  "Discharge reported by Los Bronces",
  "Lançamento informado por Los Bronces"
 ],
 "Aporte estimado a partir de las muestras": [
  "Estimated input from samples",
  "Aporte estimado a partir das amostras"
 ],
 "Horas sin balance del 20 de diciembre": [
  "Time off on 20 December",
  "Horas sem balanço de 20 de dezembro"
 ],
 "Litros de agua con metales vertidos al estero San Francisco por segundo, en promedio": [
  "Litres of water with metals discharged to the stream San Francisco per second, on average",
  "Litros de água com metais vertidos ao estero São Francisco por segundo, em média"
 ],
 "Conductividad (µS/cm)": [
  "Conductivity (μS/cm)",
  "Condutas (μS/cm)"
 ],
 "Manganeso total en Junta Molina": [
  "Total Manganese in Junta Molina",
  "Manganésio total em Junta Molina"
 ],
 "Datos de 2026": [
  "Data for 2026",
  "Dados de 2026"
 ],
 "Antes del derrame": [
  "Before the spill",
  "Antes do aterro"
 ],
 "Mediana de 74 muestras": [
  "Median 74 samples",
  "Média de 74 amostras"
 ],
 "Durante el derrame": [
  "During the spill",
  "Durante o aterro"
 ],
 "Mediana de 41 muestras": [
  "Median of 41 samples",
  "Média de 41 amostras"
 ],
 "Última medición": [
  "Last measurement",
  "Última medição"
 ],
 "Cambio respecto de la mediana previa": [
  "Change from previous median",
  "Alteração relativamente à mediana anterior"
 ],
 "Última medición dividida por la mediana previa": [
  "Last measurement divided by previous median",
  "Última medição dividida pela mediana prévia"
 ],
 "El período previo abarca de enero al 24 de noviembre de 2026. El derrame comenzó el 25 de noviembre. La última medición corresponde a una sola muestra.": [
  "The previous period runs from January to November 24, 2026. The spill started on November 25th. The last measurement corresponds to a single sample.",
  "El período previo abarca de enero al 24 de noviembre de 2026. El derrame comenzó el 25 de noviembre. La última medición corresponde a una sola muestra."
 ],
 "Estero Arrayán en La Montosa": [
  "Estero Arrayán in La Montosa",
  "Estero Arrayán em La Montosa"
 ],
 "Estero Puangue en Ruta 78": [
  "Estero Puangue on Route 78",
  "Estero Puangue em Rota 78"
 ],
 "Estero Yerba Loca antes de la confluencia con el San Francisco": [
  "Yerba Loca estuary before the confluence with San Francisco",
  "Estero Yerba Loca antes da confluência com o São Francisco"
 ],
 "Río Maipo en Cabimbao": [
  "Maipo River in Cabimbao",
  "Rio Maipo em Cabimbao"
 ],
 "Río Maipo en Naltahua": [
  "Maipo River in Naltahua",
  "Rio Maipo em Naltahua"
 ],
 "Río Mapocho en Los Almendros": [
  "Mapocho River in Los Almendros",
  "Rio Mapocho em Los Almendros"
 ],
 "Río Molina antes de la confluencia con el San Francisco": [
  "Molina River before the confluence with San Francisco",
  "Rio Molina antes da confluência com o São Francisco"
 ],
 "Río San Francisco antes del estero Yerba Loca": [
  "San Francisco River before the Yerba Loca estuary",
  "Rio São Francisco antes do estero Yerba Loca"
 ],
 "Río Mapocho en Los Almendros · Manganeso total. La última mediana anual corresponde a 2019 y fue de 0,01 mg/L. Esta estación no tiene datos de 2026 en la serie de la DGA.": [
  "Mapocho River in Los Almendros · Total Manganese. The last annual median is for 2019 and was 0,01 mg/L. This station has no data for 2026 in the DGA series.",
  "Rio Mapocho em Los Almendros · Manganeso total. A última mediana anual corresponde a 2019 e foi de 0,01 mg/L. Esta estação não tem dados de 2026 na série da DGA."
 ],
 "Manganeso total · mediana anual · escala logarítmica (mg/L)": [
  "Total manganese · annual median · logarithmic scale (mg/L)",
  "Manganês total · mediana anual · escala logarítmica (mg/L)"
 ],
 "Vida acuática, largo plazo (CCME 2019, Mn disuelto)": [
  "Water life, long term (CCME 2019, Mn dissolved)",
  "Vida aquática, longo prazo (CCME 2019, Mn dissolvido)"
 ],
 "Vida acuática, exposición corta (CCME 2019, para derrames)": [
  "Aquatic life, short exposure (CCME 2019, for spills)",
  "Vida aquática, exposição curta (CCME 2019, para vertidos)"
 ],
 "OMS (provisional)": [
  "WHO (provisional)",
  "OMS (provisional)"
 ],
 "NCh 409 agua potable": [
  "NCh 409 drinking water",
  "NCh 409 água potável"
 ],
 "NCh 1333 riego": [
  "NCh 1333 irrigation",
  "NCh 1333 irrigação"
 ],
 "Reanudar la captación de agua potable (Mn disuelto, según prensa)": [
  "Resume drinking water collection (Mn dissolved, according to press)",
  "Retomar a captação de água potável (Mn dissolvido, de acordo com imprensa)"
 ],
 "Máximo tratable por las plantas de agua potable (según prensa)": [
  "Maximum treatable by drinking water plants (according to press)",
  "Máximo mensurável pelas plantas de água potável (segundo imprensa)"
 ],
 "Referencia · 7,98 mg/L": [
  "Reference · 7,98 mg/L",
  "Referência · 7,98 mg/L"
 ],
 "Manganeso total (mg/L), escala logarítmica": [
  "Total manganese (mg/L), logarithmic scale",
  "Manganês total (mg/L), escala logarítmica"
 ],
 "verificado": [
  "verified",
  "verificado"
 ],
 "verificado (NCh409/1.Of2005, Tabla 1)": [
  "verified (NCh409/1.Of2005, Table 1)",
  "verificado (NCh409/1.Of2005, Tabela 1)"
 ],
 "dato de prensa": [
  "press data",
  "Dados de imprensa"
 ],
 "Antes Yerba Loca": [
  "Before Yerba Loca",
  "Antes Yerba Loca"
 ],
 "Selenio": [
  "Selenium",
  "Selénio"
 ],
 "Bicarbonato": [
  "Bicarbonate",
  "Bicarbonato"
 ],
 "Plomo": [
  "Lead",
  "Plomo"
 ],
 "Acidez": [
  "Acidity",
  "Acidez"
 ],
 "Molibdeno": [
  "Molybdenum",
  "Molibdeno"
 ],
 "Arsénico": [
  "Arsenic",
  "Arsénico"
 ],
 "Carbonato": [
  "Carbonate",
  "Carbonato"
 ],
 "Bario": [
  "Barium",
  "Bário"
 ],
 "Máximo dividido por la mediana previa (escala logarítmica)": [
  "Maximum divided by the previous median (logarithmic scale)",
  "Máximo dividido pela mediana anterior (escala logarítmica)"
 ],
 "Detectado antes del derrame": [
  "Detected before the spill",
  "Detectado antes do vertido"
 ],
 "Casi siempre por debajo del límite de detección antes del derrame": [
  "Almost always below the detection limit before spillage",
  "Quase sempre abaixo do limite de detecção antes do vertido"
 ],
 "agua potable": [
  "drinking water",
  "água potável"
 ],
 "riego": [
  "irrigation",
  "irrigação"
 ],
 "reapertura de plantas": [
  "reopening of plants",
  "repertura de plantas"
 ],
 "sin fecha · Interferencia": [
  "no date · Interference",
  "sem data · Interferência"
 ],
 "Mapocho, 10:00 h": [
  "Mapocho, 10:00 h.",
  "Mapocho, 10:00 h"
 ],
 "19-12-2026 · declaración reproducida por la prensa": [
  "19-12-2026 · statement reproduced by the press",
  "19-12-2026 · declaração reproduzida pela imprensa"
 ],
 "Mapocho, El Arrayán": [
  "Mapocho, El Arrayan",
  "Mapocho, El Arrayán"
 ],
 "04-12-2026 · Gobierno Regional": [
  "04-12-2026 · Regional Government",
  "04-12-2026 · Governo Regional"
 ],
 "Río San Francisco": [
  "San Francisco River",
  "Rio San Francisco"
 ],
 "14-12-2026 · Aguas Andinas": [
  "14-12-2026 · Andean waters",
  "14-12-2026 · Águas Andinas"
 ],
 "Captación de agua potable": [
  "Drinking water harvesting",
  "Captação de água potável"
 ],
 "Mapocho, Puente Ñilhue": [
  "Mapocho, Puente Ñilhue",
  "Mapocho, Ponte Ñilhue"
 ],
 "Manganeso (mg/L), escala logarítmica": [
  "Manganese (mg/L), logarithmic scale",
  "Manganês (mg/L), escala logarítmica"
 ],
 "Informe de la Municipalidad de Lo Barnechea, tres puntos de la comuna": [
  "Report of the Municipality of Lo Barnechea, three points of the commune",
  "Relatório da Prefeitura de Lo Barnechea, três pontos da comuna"
 ],
 "Las concentraciones alcanzaron 54,5 veces el límite de riego para el manganeso, 42,1 para el cobre, 10,1 para el cadmio, 7,3 para el hierro y 6,3 para el cobalto. También se detectaron aluminio y zinc.": [
  "Concentrations reached 54,5 times the irrigation limit for manganese, 42,1 for copper, 10,1 for cadmium, 7,3 for iron and 6,3 for cobalt. Aluminium and zinc were also detected.",
  "As concentrações atingiram 54,5 vezes o limite de irrigação para o manganês, 42,1 para o cobre, 10,1 para o cádmio, 7,3 para o ferro e 6,3 para o cobalto. Também foram detectados alumínio e zinco."
 ],
 "Cobre en Los Almendros, muestra del 5 de diciembre": [
  "Copper in Los Almendros, sample of December 5",
  "Cobre em Los Almendros, mostra de 5 de dezembro"
 ],
 "Se midieron 28,37 mg/L de cobre, unas diez mil veces la concentración que alteró el olfato de los peces en ensayos de laboratorio.": [
  "Copper was measured 28,37 mg/L, about ten thousand times the concentration that altered the smell of fish in laboratory trials.",
  "Foram medidos 28,37 mg/L de cobre, dez mil vezes a concentração que alterou o olfato dos peixes em ensaios laboratoriais."
 ],
 "Salida de la planta de neutralización, 3 de diciembre": [
  "Exit of the neutralization plant, December 3",
  "Resultado da planta de neutralização, 3 de Dezembro"
 ],
 "Se registraron 1.371 mg/L de manganeso disuelto, equivalentes a 1,371 g/L.": [
  "Dissolved manganese 1.371 mg/L equivalent to 1,371 g/L was recorded.",
  "Foram registrados 1.371 mg/L de manganês dissolvido, equivalente a 1,371 g/L."
 ],
 "Descarga del 19 de diciembre comparada con la solución neutralizada anterior": [
  "Downloaded on December 19 compared to the previously neutralized solution",
  "Transferência de 19 de Dezembro em comparação com a solução neutralizada anterior"
 ],
 "Respecto de la solución neutralizada anterior, las concentraciones se multiplicaron por 215 en el caso del hierro, por 32 en el del cobre y por 16 en el del arsénico.": [
  "For the previously neutralized solution, concentrations were multiplied by 215 for iron, 32 for copper and 16 for arsenic.",
  "Em relação à solução neutralizada anterior, as concentrações foram multiplicadas por 215 no caso do ferro, por 32 no do cobre e por 16 no do arsénico."
 ],
 "Manganeso estimado a partir de la conductividad (mg/L)": [
  "Manganese estimated from conductivity (mg/L)",
  "Manganês estimado a partir da condutividade (mg/L)"
 ],
 "Caudal del río (m³/s)": [
  "River flow rate (m³/s)",
  "Caudal del río (m³/s)"
 ],
 "El Arrayán, Lo Barnechea": [
  "The Arrayan, Lo Barnechea",
  "El Arrayán, Lo Barnechea"
 ],
 "estudio encargado por el Gobierno de Santiago": [
  "study commissioned by the Government of Santiago",
  "Estudo encomendado pelo Governo de Santiago"
 ],
 "Gobierno de Santiago · 15 dic": [
  "Government of Santiago · 15 Dec",
  "Governo de Santiago · 15 dic"
 ],
 "Se desconoce la hora y si se midió manganeso total o disuelto. Se ubicó la muestra en la confluencia con el Arrayán.": [
  "The time is unknown and whether total manganese was measured or dissolved. The sample was placed at the confluence with Arrayan.",
  "Desconhece-se a hora e se o manganês total ou dissolvido foi medido. A amostra foi colocada na confluência com o Arrayán."
 ],
 "Parque de la Familia, Quinta Normal": [
  "Family Park, Quinta Normal",
  "Parque da Família, Quinta Normal"
 ],
 "Se desconoce la hora y si se midió manganeso total o disuelto.": [
  "The time is unknown and whether total or dissolved manganese was measured.",
  "Desconhece-se a hora e se foi medido manganês total ou dissolvido."
 ],
 "Puente Ñilhue, Lo Barnechea": [
  "Puente Ñilhue, Lo Barnechea",
  "Ponte Ñilhue, Lo Barnechea"
 ],
 "Anglo American (comunicado)": [
  "Anglo American (communicated)",
  "Anglo American"
 ],
 "La empresa informó el dato por la mañana. La nota no incluye el informe de laboratorio.": [
  "The company reported the data in the morning, the note does not include the lab report.",
  "A empresa informou os dados de manhã. A nota não inclui o relatório laboratorial."
 ],
 "Estero San Francisco (sin punto exacto)": [
  "Estero San Francisco (no exact point)",
  "Estero São Francisco (sem ponto exato)"
 ],
 "citado por la prensa": [
  "quoted by the press",
  "citado pela imprensa"
 ],
 "Se desconoce la ubicación exacta.": [
  "The exact location is unknown.",
  "Desconhece- se a localização exacta."
 ],
 "Río (sin punto exacto), día siguiente al 02-12": [
  "River (no exact point), day after 02-12",
  "Rio (sem ponto exato), dia seguinte ao 02-12"
 ],
 "CIPER cita a BioBio Investiga.": [
  "CIPER cites BioBio Investigación.",
  "CIPER cita BioBio Investiga."
 ],
 "Río Mapocho (sin punto exacto)": [
  "Mapocho River (no exact point)",
  "Rio Mapocho (sem ponto exato)"
 ],
 "La resolución de la SMA citada por Emol expresa el valor con coma decimal. Equivale a unos 7 mg/L.": [
  "The resolution of the AMS cited by Emol expresses the value with decimal comma. It is equivalent to about 7 mg/L.",
  "A resolução da SMA citada por Emol expressa o valor coma decimal. Equivale a cerca de 7 mg/L."
 ],
 "Río (gobernador regional)": [
  "River (regional governor)",
  "Rio (governador regional)"
 ],
 "sin punto exacto": [
  "no exact point",
  "sem ponto exacto"
 ],
 "Río San Francisco (sin punto exacto), 14-12 09:00": [
  "San Francisco River (no exact point), 14-12 09:00",
  "Rio São Francisco (sem ponto exato), 14-12 09:00"
 ],
 "Medición de Aguas Andinas; antes del episodio, 0,74 mg/L.": [
  "Measurement of Andean Waters; before the episode, 0,74 mg/L.",
  "Medição de Águas Andinas; antes do episódio, 0,74 mg/L."
 ],
 "Captación de Aguas Andinas en el Mapocho, 14-12 09:00": [
  "Andean Water Catch at Mapocho, 14-12 09:00",
  "Captação de Águas Andinas no Mapocho, 14-12 09:00"
 ],
 "Medición de Aguas Andinas; lo habitual es menos de 0,6 mg/L, el nivel que pide para reanudar la captación.": [
  "Measurement of Andean Waters; the usual is less than 0,6 mg/L, the level you ask to resume uptake.",
  "Medição de Águas Andinas; o habitual é menos de 0,6 mg/L, o nível que pede para retomar a captação."
 ],
 "Río San Francisco (Camino La Disputada y Camino a Farellones)": [
  "San Francisco River (The Disputed Way and the Way to Farellones)",
  "Rio São Francisco (Camino La Disputada e Caminho a Fareilhões)"
 ],
 "54,5 veces la norma de riego (aprox. 10,9)": [
  "54,5 times the irrigation standard (approx. 10,9)",
  "54,5 vezes a norma de irrigação (aprox. 10,9)"
 ],
 "La Tercera 2026-12-16": [
  "La Tercera 2026-12-16",
  "La Tercera 2026-12-16"
 ],
 "La fecha es la de publicación. Los análisis municipales incluyen muestras del 26 de noviembre. El múltiplo permite aproximar la concentración.": [
  "The date is the date of publication. Municipal analyses include samples of November 26th. The multiple allows to approximate the concentration.",
  "A data é a de publicação. As análises municipais incluem amostras de 26 de novembro. O múltiplo permite aproximar a concentração."
 ],
 "Cobre · Río San Francisco (Camino La Disputada y Camino a Farellones)": [
  "Cobre · Río San Francisco (The Way of Disputed and Path to Farellones)",
  "Cobre · Rio San Francisco (Camino La Disputada e Caminho a Fareilhões)"
 ],
 "42,1 veces la norma de riego (aprox. 8,4)": [
  "42,1 times the irrigation standard (approx. 8,4)",
  "42,1 vezes a norma de irrigação (aprox. 8,4)"
 ],
 "Mapocho en Camino El Bajo (bajo la junta San Francisco–Molina)": [
  "Mapocho en Camino El Bajo (under the San Francisco–Molina junta)",
  "Mapocho em Caminho El Baixo (baixo da junta São Francisco–Molina)"
 ],
 "7,7 veces la norma de riego (aprox. 1,5)": [
  "7,7 times the irrigation standard (approx. 1,5)",
  "7,7 vezes a norma de irrigação (aprox. 1,5)"
 ],
 "Cobre · Mapocho en Camino El Bajo (bajo la junta San Francisco–Molina)": [
  "Copper · Mapocho in Camino El Bajo (under the San Francisco–Molina junta)",
  "Cobre · Mapocho em Caminho El Baixo (baixo da junta São Francisco–Molina)"
 ],
 "9 veces la norma de riego (aprox. 1,8)": [
  "9 times the irrigation standard (approx. 1,8)",
  "9 vezes a norma de irrigação (aprox. 1,8)"
 ],
 "pH en el río Mapocho, estación Los Almendros (DGA)": [
  "pH in the Mapocho River, Los Almendros station (DGA)",
  "pH no rio Mapocho, Estação Los Almendros (DGA)"
 ],
 "Conductividad (µS/cm) en el río Mapocho, estación Los Almendros (DGA)": [
  "Conductivity (μS/cm) on the Mapocho River, Los Almendros Station (DGA)",
  "Conduta (μS/cm) no rio Mapocho, Estação Los Almendros (DGA)"
 ],
 "Mediana anual de Manganeso total en la estación elegida": [
  "Annual average of total Manganese at the chosen station",
  "Mediana anual de Manganeso total na estação escolhida"
 ],
 "Manganeso total medido en cuatro puntos del río y en el control Yerba Loca": [
  "Total manganese measured at four points in the river and at the Yerba Loca control",
  "Manganês total medido em quatro pontos do rio e no controle Yerba Loca"
 ],
 "Máximo del derrame dividido por la mediana previa, por parámetro": [
  "Maximum effusion divided by the previous median, by parameter",
  "Máximo do vertido dividido pela mediana prévia, por parâmetro"
 ],
 "Manganeso medido en cada punto según el informe, frente a los límites de referencia": [
  "Manganese measured at each point according to the report, against the reference limits",
  "Manganês medido em cada ponto de acordo com o relatório, em relação aos limites de referência"
 ],
 "Manganeso estimado a partir de la conductividad (mg/L) en el río Mapocho, estación Los Almendros (DGA)": [
  "Manganese estimated from conductivity (mg/L) in the Mapocho River, Los Almendros station (DGA)",
  "Manganeso estimado a partir da condutividade (mg/L) no rio Mapocho, estação Los Almendros (DGA)"
 ],
 "Caudal del río (m³/s) en el río Mapocho, estación Los Almendros (DGA)": [
  "River flow (m³/s) at the Mapocho River, Los Almendros station",
  "Caudal del río (m³/s) en el río Mapocho, estación Los Almendros (DGA)"
 ],
 "Aporte adicional a 1 km · 0,15 m/s": [
  "Additional contribution at 1 km · 0,15 m/s",
  "Aporte adicional a 1 km · 0,15 m/s"
 ],
 "Simulación con el mejor ajuste": [
  "Simulation with the best fit",
  "Simulação com o melhor ajuste"
 ],
 "Intervalo entre los percentiles 5 y 95": [
  "Interval between percentiles 5 and 95",
  "Intervalo entre os percentis 5 e 95"
 ],
 "fin del tramo con muestras": [
  "End of section with samples",
  "fim da fracção com amostras"
 ],
 "Mn máximo (mg/L), escala logarítmica": [
  "Maximum Mn (mg/L), logarithmic scale",
  "Mn máximo (mg/L), escala logarítmica"
 ],
 "Intervalo de las simulaciones": [
  "Simulation interval",
  "Intervalo das simulações"
 ],
 "Máximo informado a la SMA": [
  "Maximum reported to the SMA",
  "Máximo informado da SMA"
 ],
 "Dato de prensa": [
  "Press data",
  "Dato de imprensa"
 ],
 "Mediciones entregadas a la SMA": [
  "Measurements delivered to the SMA",
  "Medições entregues à SMA"
 ],
 "sí": [
  "Yes",
  "Sim."
 ],
 "no": [
  "no",
  "não"
 ],
 "Manganeso total simulado en el punto elegido": [
  "Total manganese simulated at the chosen point",
  "Manganês total simulado no ponto escolhido"
 ],
 "Manganeso máximo simulado y medido según la distancia a la descarga": [
  "Maximum manganese simulated and measured according to the distance to discharge",
  "Manganês máximo simulado e medido de acordo com a distância à descarga"
 ],
 "Manganeso total simulado y medido en el punto elegido": [
  "Total manganese simulated and measured at the chosen point",
  "Manganês total simulado e medido no ponto escolhido"
 ],
 "Captación continua": [
  "Continuous recruitment",
  "Captação contínua"
 ],
 "Manganeso adicional hasta la hora elegida": [
  "Additional manganese up to the chosen time",
  "Manganês adicional até à hora escolhida"
 ],
 "Con el cierre elegido": [
  "With the chosen closure",
  "Com o encerramento escolhido"
 ],
 "Entrada acumulada a 10,16 m³/s": [
  "Accumulated entry at 10,16 m³/s",
  "Entrada acumulada a 10,16 m³/s"
 ],
 "Diferencia por el cierre": [
  "Difference for closure",
  "Diferença do encerramento"
 ],
 "30,8 % de lo que habría entrado": [
  "30,8 % of what would have entered",
  "30,8 % do que teria entrado"
 ],
 "Manganeso total (mg/L)": [
  "Total Manganese (mg/L)",
  "Manganês total (mg/L)"
 ],
 "Río en la bocatoma": [
  "River in the water intake",
  "Rio na toma de água"
 ],
 "Con una velocidad de": [
  "With a speed of",
  "Com uma velocidade de"
 ],
 ", el agua tardaría": [
  ", the water would take",
  ", a água tardaria"
 ],
 "en recorrer 21 km. Hasta la hora elegida, el máximo estimado en este tramo sería": [
  "to travel 21 km. Until the chosen time, the maximum estimated in this stretch would be",
  "en recorrer 21 km. Hasta la hora elegida, el máximo estimado en este tramo sería"
 ],
 "(5 dic · 07:00). La curva del canal termina cuando pasa el último aporte anterior al cierre. El agua que quedó en el canal puede contener manganeso.": [
  "(5 Dec 07:00) The canal curve ends when the last pre-closing contribution passes. The water left in the canal may contain manganese.",
  "(5 dic · 07:00). A curva do canal termina quando passa a última contribuição anterior ao fechamento. A água que ficou no canal pode conter manganês."
 ],
 "El río frente a la bocatoma alcanzó un máximo estimado de": [
  "The river facing the water intake reached an estimated maximum of",
  "O rio frente à toma de água atingiu um máximo estimado de"
 ],
 "(21 dic · 13:00). En el escenario elegido, la compuerta ya estaba cerrada cuando pasó ese máximo.": [
  "(21 Dec 13:00) On the chosen stage, the gate was already closed when that peak was passed.",
  "(21 dic · 13:00). No cenário escolhido, a porta já estava fechada quando passou esse máximo."
 ],
 "Ese día se informaron": [
  "That day they were reported",
  "Esse dia foram relatados"
 ],
 "en la bocatoma. En el río, la simulación varió entre": [
  "In the river, the simulation varied between",
  "Na captação de água. No rio, a simulação variou entre"
 ],
 "4,88 y 8,22 mg/L": [
  "4,88 and 8,22 mg/L",
  "4,88 e 8,22 mg/L"
 ],
 ". La muestra cae dentro de ese rango. Sin la hora exacta de la toma, no se puede calcular el error de la estimación.": [
  ". The sample falls within that range. Without the exact time of the intake, you cannot calculate the error of the estimate.",
  "A amostra cai dentro desse intervalo. Sem a hora exata da toma, não se pode calcular o erro da estimativa."
 ],
 "Límite de riego": [
  "Irrigation limit",
  "Limite de irrigação"
 ],
 "Veces el límite": [
  "Time limit",
  "Veces o limite"
 ],
 "Hasta 1 km desde Llolleo": [
  "Up to 1 km from Llolleo",
  "Até 1 km de Llolleo"
 ],
 "Aporte a 1 km": [
  "Contribution 1 km",
  "Aporte a 1 km"
 ],
 "Exceso de manganeso sobre el aporte inicial": [
  "Excess manganese over initial input",
  "Excesso de manganês sobre a contribuição inicial"
 ],
 "Reducción por mezcla": [
  "Reduction by mixture",
  "Redução por mistura"
 ],
 "Respecto del mismo aporte al salir del río": [
  "Regarding the same contribution when leaving the river",
  "Quanto ao mesmo aporte ao sair do rio"
 ],
 "Exceso de manganeso (mg/L)": [
  "Excess manganese (mg/L)",
  "Excesso de manganês (mg/L)"
 ],
 "Salida del Maipo": [
  "Departure from Maipo",
  "Resultado do Maipo"
 ],
 "Mar a 1 km": [
  "Sea at 1 km",
  "Mar a 1 km"
 ],
 "El agua que pasaría ahora por el km 1 salió del Maipo con": [
  "The water that would pass now by km 1 came out of the Maipo with",
  "A água que passaria agora pelo km 1 saiu do Maipo com"
 ],
 "de manganeso adicional. La mezcla lo reduciría a": [
  "additional manganese. The mixture would reduce it to",
  "de manganês adicional. A mistura reduziria-o para"
 ],
 ". El mayor aporte hasta la hora elegida sería": [
  ". The largest contribution up to the chosen time would be",
  ". A maior contribuição para a hora escolhida seria"
 ],
 "(21 dic · 07:00).": [
  "(21 Dec 07:00).",
  "(21 dic · 07:00)."
 ],
 "Desembocadura": [
  "Ambush",
  "Desembocadura"
 ],
 "Pacífico": [
  "Pacific",
  "Pacífico"
 ],
 "Manganeso total en el río (mg/L)": [
  "Total manganese in the river (mg/L)",
  "Manganês total no rio (mg/L)"
 ],
 "Mn acumulado en el mar (toneladas)": [
  "Mn accumulated at sea (tonnes)",
  "Mn acumulado no mar (toneladas)"
 ],
 "Rango entre el 5 % y el 95 %": [
  "Range between 5 % and 95 %",
  "Intervalo entre 5 % e 95 %"
 ],
 "Si el río no retuviera manganeso": [
  "If the river did not retain manganese",
  "Se o rio não retuvera manganês"
 ],
 "Aporte adicional (mg/L), escala logarítmica": [
  "Additional input (mg/L), logarithmic scale",
  "Aporte adicional (mg/L), escala logarítmica"
 ],
 "Escenario central": [
  "Central stage",
  "Cenário central"
 ],
 "Intervalo de los escenarios de dilución": [
  "Interval of dilution scenarios",
  "Intervalo dos cenários de diluição"
 ],
 "Exceso de manganeso (mg/L) · Salida del Maipo y Mar a 1 km": [
  "Excess manganese (mg/L) · Departure from Maipo and Sea at 1 km",
  "Excesso de manganês (mg/L) · Saída do Maipo e Mar a 1 km"
 ],
 "Manganeso total en la desembocadura, simulación horaria en miligramos por litro": [
  "Total manganese at the mouth, hourly simulation in milligrams per litre",
  "Manganso total na foz, simulação horária em miligramas por litro"
 ],
 "Toneladas de manganeso acumuladas en la desembocadura del Maipo según el modelo": [
  "manganese tons accumulated at the mouth of the Maipo according to the model",
  "Toneladas de manganês acumuladas na foz do Maipo segundo o modelo"
 ],
 "Aporte adicional de manganeso según la distancia a la desembocadura": [
  "Additional manganese input according to the distance to the mouth",
  "Aporte adicional de manganês, de acordo com a distância à foz"
 ],
 "El máximo estimado de manganeso disuelto en Junta Molina fue de 84,7 mg/L. Ese valor igualó o superó el de 12 de los 17 ensayos. Para saber qué ocurrió con las especies del río se necesitan observaciones en terreno.": [
  "The maximum estimated dissolved manganese in Junta Molina was 84,7 mg/L. This value equaled or exceeded 12 of the 17 trials. To know what happened to the river species, observations on the ground are needed.",
  "O máximo estimado de manganês dissolvido em Junta Molina foi de 84,7 mg/L. Esse valor igualou ou superou o de 12 dos 17 ensaios. Para saber o que ocorreu com as espécies do rio, são necessárias observações em terreno."
 ],
 "Salmón coho": [
  "Coho salmon",
  "Salmão coho"
 ],
 "no está en la cuenca": [
  "It's not in the basin.",
  "não está na bacia"
 ],
 "Iguala o supera el valor del ensayo": [
  "Matches or exceeds the test value",
  "Iguala ou excede o valor do ensaio"
 ],
 "Trucha arcoíris": [
  "Rainbow trout",
  "Trucha arco-íris"
 ],
 "vive en la cuenca": [
  "lives in the basin",
  "vive na bacia"
 ],
 "Anfípodo (camarón de agua dulce)": [
  "Amphipod (fresh water shrimp)",
  "Anfípodo (camarão de água doce)"
 ],
 "Hyalella azteca": [
  "Aztec Hyalella",
  "Hyalella azteca"
 ],
 "género presente en Chile": [
  "genus present in Chile",
  "gênero presente no Chile"
 ],
 "Pulga de agua": [
  "Water flea",
  "Pulga de água"
 ],
 "Trucha de arroyo": [
  "Creek trout",
  "Trucha de Arroio"
 ],
 "Carpita cabezona (fathead minnow)": [
  "Carpita cabazona (fathead minnow)",
  "Carpita cabezona (fathead minnow)"
 ],
 "Quironómido (larva de mosquito)": [
  "Chironomide (Moseworm larva)",
  "Quironómido (larva de mosquito)"
 ],
 "Almeja de agua dulce": [
  "Fresh water clam",
  "Almeja de água doce"
 ],
 "Megalonaias nervosa": [
  "Nervose megalonias",
  "Megalonaias nervosas"
 ],
 "Pez del desierto (longfin dace)": [
  "Desertfish (longfin dace)",
  "Pez do deserto (longfin dace)"
 ],
 "Anélido": [
  "Anelide",
  "Anélido"
 ],
 "sin verificar": [
  "Unverified",
  "sem verificar"
 ],
 "Sapo": [
  "Toad",
  "Sapo"
 ],
 "Gusano tubifex": [
  "Tubifex worm",
  "Gusano tubifex"
 ],
 "Caracol de agua dulce": [
  "Fresh water caracol",
  "Caracol de água doce"
 ],
 "Isópodo acuático": [
  "Aquatic isopod",
  "Isópodo aquático"
 ],
 "Anfípodo": [
  "Amphipod",
  "Anfípodo"
 ],
 "umbral CCME: 7,98": [
  "CCME threshold: 7,98",
  "limiar CCME: 7,98"
 ],
 "máximo estimado: 84,7": [
  "Estimated maximum: 84,7",
  "máximo estimado: 84,7"
 ],
 "% de especies potencialmente afectadas": [
  "% of potentially affected species",
  "% de espécies potencialmente afectadas"
 ],
 "Curva lognormal": [
  "Lognormal curve",
  "Curva lognormal"
 ],
 "Curva loglogística (guiones)": [
  "Logistic curve (plays)",
  "Curva loglogística (guiões)"
 ],
 "Especie o género presente en la cuenca o en Chile": [
  "Species or genus present in the basin or Chile",
  "Espécie ou género presente na bacia ou no Chile"
 ],
 "Especie de laboratorio, ausente o sin verificar": [
  "Laboratory species, absent or unverified",
  "Espécie laboratorial, ausente ou sem verificar"
 ],
 "Breve (efectos agudos)": [
  "Brief (acute effects)",
  "Breve (efeito agudo)"
 ],
 "Loglogística": [
  "Logistic",
  "Loglogística"
 ],
 "Prolongada": [
  "Extended",
  "Prolongada"
 ],
 "% de especies potencialmente afectadas en cada muestra": [
  "% of potentially affected species in each sample",
  "% de espécies potencialmente afectadas em cada amostra"
 ],
 "1. Cociente con el umbral": [
  "1. Ratio with threshold",
  "1. Taxa do limiar"
 ],
 "Máximo estimado de manganeso disuelto dividido por 7,98 mg/L": [
  "Estimated maximum dissolved manganese divided by 7,98 mg/L",
  "Máximo estimado de manganês dissolvido dividido por 7,98 mg/L"
 ],
 "veces": [
  "times",
  "Às vezes"
 ],
 "Promedio de manganeso disuelto durante 25 días dividido por 0,53 mg/L": [
  "Average dissolved manganese for 25 days divided by 0,53 mg/L",
  "Média de manganês dissolvido durante 25 dias dividido por 0,53 mg/L"
 ],
 "2. Sensibilidad de especies, lognormal": [
  "2. Species sensitivity, lognormal",
  "2. Sensibilidade de espécies, lognormal"
 ],
 "Especies potencialmente afectadas por el máximo estimado": [
  "Species potentially affected by the estimated maximum",
  "Espécies potencialmente afectadas pelo máximo estimado"
 ],
 "% de especies": [
  "% of species",
  "% de espécies"
 ],
 "3. Sensibilidad de especies, loglogística": [
  "3. Species sensitivity, loglogistics",
  "3. Sensibilidade de espécies, loglogística"
 ],
 "Especies potencialmente afectadas por la concentración media": [
  "Species potentially affected by mean concentration",
  "Espécies potencialmente afectadas pela concentração média"
 ],
 "4. Exposición acumulada": [
  "4. Cumulative exposure",
  "4. Exposição cumulativa"
 ],
 "Mayor concentración media de manganeso disuelto en 96 horas consecutivas": [
  "Higher mean concentration of dissolved manganese in 96 consecutive hours",
  "Maior concentração média de manganês dissolvido em 96 horas consecutivas"
 ],
 "Tiempo estimado con más de 7,98 mg/L de manganeso disuelto": [
  "Estimated time with more than 7,98 mg/L of dissolved manganese",
  "Tempo estimado com mais de 7,98 mg/L de manganês dissolvido"
 ],
 "horas": [
  "hours",
  "horas"
 ],
 "5. Mezcla de Mn y Cu": [
  "5. Mixture of Mn and Cu",
  "5. Mistura de Mn e Cu"
 ],
 "Cambio en la exposición conjunta al manganeso y al cobre respecto del 21 al 24 de noviembre": ["Change in combined exposure to manganese and copper relative to November 21–24", "Alteração na exposição conjunta ao manganês e ao cobre em relação a 21–24 de novembro"],
 "Corta": [
  "Cut",
  "Cortar"
 ],
 "salmón coho": [
  "coho salmon",
  "salmão coho"
 ],
 "trucha arcoíris": [
  "rainbow trout",
  "trucha arco-íris"
 ],
 "anfípodo (camarón de agua dulce)": [
  "amphipod (fresh water shrimp)",
  "anfípodo (camarão de água doce)"
 ],
 "pulga de agua": [
  "water flea",
  "pulga de água"
 ],
 "trucha de arroyo": [
  "brook trout",
  "trocha de corrente"
 ],
 "carpita cabezona (fathead minnow)": [
  "carpita cabazona (fathead minnow)",
  "carpita cabezona (fathead minnow)"
 ],
 "quironómido (larva de mosquito)": [
  "chironomide (mosquito larva)",
  "quironómido (larva de mosquito)"
 ],
 "almeja de agua dulce": [
  "Fresh water clam",
  "água doce"
 ],
 "pez del desierto (longfin dace)": [
  "Desert fish (longfin date)",
  "peixe do deserto (longfin dace)"
 ],
 "anélido": [
  "anelide",
  "anélido"
 ],
 "sapo": [
  "toad",
  "sapo"
 ],
 "gusano tubifex": [
  "tubifex worm",
  "minhoca tubifex"
 ],
 "CE50, 96 h": [
  "EC50, 96 h",
  "CE50, 96 h"
 ],
 "caracol de agua dulce": [
  "fresh water snail",
  "caracol de água doce"
 ],
 "isópodo acuático": [
  "Aquatic isopod",
  "isópodo aquático"
 ],
 "anfípodo": [
  "anphipod",
  "anfípodo"
 ],
 "Larga": [
  "Long",
  "Longa"
 ],
 "CE10 mortalidad, 35 d": [
  "EC10 mortality, 35 d",
  "CE10 mortalidade, 35 d"
 ],
 "microalga verde": [
  "Green microalgae",
  "microalga verde"
 ],
 "CE10 crecimiento, 72 h": [
  "EC10 growth, 72 h",
  "CE10 crescimento, 72 h"
 ],
 "CE10 peso, 65 d": [
  "EC10 weight, 65 d",
  "CE10 peso, 65 d"
 ],
 "CE50 clorofila, 12 d": [
  "CE50 chlorophyll, 12 d",
  "CE50 clorofila 12 d"
 ],
 "trucha café": [
  "Coffee trout",
  "trucha café"
 ],
 "CE10 peso, 62 d": [
  "EC10 weight, 62 d",
  "CE10 peso 62 d"
 ],
 "CE10 biomasa, 7 d": [
  "EC10 biomass, 7 d",
  "CE10 biomassa, 7 d"
 ],
 "CE10 crecimiento poblacional, 14 d": [
  "EC10 population growth, 14 d",
  "CE10 crescimento populacional, 14 d"
 ],
 "CE10 reproducción, 7 d": [
  "EC10 reproduction, 7 d",
  "CE10 reprodução, 7 d"
 ],
 "pez cebra": [
  "zebrafish",
  "peixe zebra"
 ],
 "CE10 mortalidad, 30 d": [
  "EC10 mortality, 30 d",
  "CE10 mortalidade, 30 d"
 ],
 "CI25 reproducción, 21 d": [
  "CI25 reproduction, 21 d",
  "CI25 reprodução, 21 d"
 ],
 "CE10 crecimiento, 30 d": [
  "EC10 growth, 30 d",
  "CE10 crescimento, 30 d"
 ],
 "CE10 mortalidad, 62 d": [
  "EC10 mortality, 62 d",
  "CE10 mortalidade, 62 d"
 ],
 "lenteja de agua": [
  "Water lentil",
  "lente de água"
 ],
 "CE10 número de frondas, 7 d": [
  "EC10 number of fronds, 7 d",
  "CE10 número de frondas, 7 d"
 ],
 "A la hora seleccionada, el aporte adicional a 1 km sería de 1,48 mg/L.": [
  "At the selected time, the additional contribution at 1 km would be 1,48 mg/L.",
  "Na hora seleccionada, a contribuição adicional para 1 km seria de 1,48 mg/L."
 ],
 "Introducida para cultivo en el sur; escapes, apenas establecida en pocos lugares. Sin registro en la cuenca del Maipo.": [
  "Introduced for cultivation in the south; escapes, barely established in few places. No record in the Maipo basin.",
  "Introduzida para cultivo no sul; escapes, apenas estabelecida em poucos lugares. Sem registro na bacia do Maipo."
 ],
 "Introducida (1905–1920) y naturalizada. Registrada en el río Maipo; no se capturaron peces en el Mapocho alto (2017–2018).": [
  "Introduced (1905–1920) and naturalized. Registered in the Maipo River; no fish were caught in the High Mapocho (2017–2018).",
  "Introduzida (1905–1920) e naturalizada. Registada no rio Maipo; não se capturaram peixes no Mapocho alto (2017–2018)."
 ],
 "La especie es norteamericana, pero el género es nativo de Chile (7 especies) y Hyalella sp. fue colectado en el Mapocho.": [
  "The species is North American, but the genus is native to Chile (7 species) and Hyalella sp. was collected in Mapocho.",
  "A espécie é norte-americana, mas o gênero é nativo do Chile (7 espécies) e Hyalella sp. foi coletado no Mapocho."
 ],
 "Sin registro de la especie en Chile. Hay Daphnia nativas, pero en lagos y embalses (aguas quietas), no en ríos de montaña.": [
  "No record of the species in Chile. There are native Daphnia, but in lakes and reservoirs (quiet waters), not in mountain rivers.",
  "Sem registro da espécie no Chile. Há Daphnia nativas, mas em lagos e embalses (águas quietas), não em rios de montanha."
 ],
 "Registrada en lagunas de Chile central (aguas quietas); sin registro en el Mapocho.": [
  "Registered in lagoons of central Chile (quiet waters); without registration in the Mapocho.",
  "Registrada em lagoas do Chile central (águas quietas); sem registro no Mapocho."
 ],
 "Introducida (~1907), rara y sin poblaciones establecidas. Sin registro en la cuenca del Maipo.": [
  "Introduced (~1907), rare and without established populations. No record in the Maipo basin.",
  "Introduzida (~1907), rara e sem populações estabelecidas. Sem registro na bacia do Maipo."
 ],
 "Pez norteamericano; no está en Chile.": [
  "American fish; not in Chile.",
  "Pez norte-americano; não está no Chile."
 ],
 "Especie norteamericana. Los quironómidos (familia) son abundantes en el Mapocho.": [
  "North American species. Chironomids (family) are abundant in the Mapocho.",
  "Espécie americana. Os quironómidos (família) são abundantes no Mapocho."
 ],
 "Almeja norteamericana; no está en Chile.": [
  "American clam; not in Chile.",
  "Almeja norte-americana; não está no Chile."
 ],
 "Pez del suroeste de EE.UU. y México; no está en Chile.": [
  "Southwestern fish from the U.S. and Mexico; not in Chile.",
  "Pez do sudoeste dos EUA e México; não está no Chile."
 ],
 "Género de anélidos microscópicos; no verificado.": [
  "Microscopic anelid genus; not verified.",
  "Género de anélidos microscópicos; não verificado."
 ],
 "Sapo de Norteamérica. En Yerba Loca viven sapos de la misma familia (sapo espinoso, sapo de rulo).": [
  "Toads from North America. In Yerba Loca live toads from the same family (thorny toad, rulus toad).",
  "Sapo da América do Norte. Em Yerba Loca vivem sapos da mesma família (sapo espinoso, sapo de rulo)."
 ],
 "Sin registro de la especie en Chile; hay gusanos oligoquetos en el Mapocho (identificados solo a familia).": [
  "No record of the species in Chile; there are oligochete worms in the Mapocho (identified only by family).",
  "Sem registro da espécie no Chile; há vermes oligoquetos no Mapocho (identificados apenas a família)."
 ],
 "Especie europea. Chile tiene caracoles Lymnaeidae nativos, sin registro en la Región Metropolitana; en el Mapocho se encontró otro caracol (Physa).": [
  "European species. Chile has native Lymnaeidae snails, without registration in the Metropolitan Region; another snail (Physa) was found in Mapocho.",
  "Espécie europeia. O Chile tem caracóis Lymnaeidae nativos, sem registro na Região Metropolitana; no Mapocho encontrou-se outro caracol (Physa)."
 ],
 "Isópodo europeo; sin registro en Chile.": [
  "European Isopod; no registration in Chile.",
  "Isópodo europeu; sem registro no Chile."
 ],
 "Anfípodo norteamericano; sin registro en Chile.": [
  "American anthipod; no registration in Chile.",
  "Anfípodo americano; sem registro no Chile."
 ],
 "Curva de sensibilidad de especies al manganeso y concentración estimada en el punto elegido": [
  "Curve of species sensitivity to manganese and estimated concentration at the chosen point",
  "Curva de sensibilidade de espécies ao manganês e concentração estimada no ponto escolhido"
 ],
 "Porcentaje de especies potencialmente afectadas en cada muestra, según dos curvas": [
  "Percentage of potentially affected species in each sample, according to two curves",
  "Percentagem de espécies potencialmente afetadas em cada amostra, segundo duas curvas"
 ],
 ", el promedio estimado de manganeso disuelto durante el derrame fue de": [
  ", the estimated mean dissolved manganese during the stroke was",
  ", a média estimada de manganês dissolvido durante o vertido foi de"
 ],
 ". Igualó o superó el valor de referencia en 3 de los 3 ensayos.": [
  "It equaled or exceeded the reference value in 3 of the 3 tests.",
  ". Igualó o superó el valor de referencia en 3 de los 3 ensayos."
 ],
 "Lenteja de agua": [
  "Water Lens",
  "Lenteja de água"
 ],
 "El ensayo registró un cambio del 10 % en el número de frondas (CE10).": [
  "The test recorded a 10 % change in the number of fronds (CE10).",
  "O ensaio registou uma alteração de 10 % no número de frondas (CE10)."
 ],
 "Microalga verde": [
  "Green microalgae",
  "Microalga Verde"
 ],
 "El ensayo registró un cambio del 10 % en el crecimiento (CE10).": [
  "The test recorded a 10 % change in growth (EC10).",
  "O ensaio registou uma alteração de 10% no crescimento (CE10)."
 ],
 "El ensayo registró un cambio del 50 % en el contenido de clorofila (CE50).": [
  "The test recorded a 50 % change in chlorophyll content (CE50).",
  "O ensaio registou uma alteração de 50% no conteúdo de clorofila (CE50)."
 ],
 "Muestras fuera de los límites para riego": [
  "Samples outside the limits for irrigation",
  "Amostras fora dos limites para irrigação"
 ],
 "Máximo de 0,20 mg/L": [
  "Maximum 0,20 mg/L",
  "Máximo de 0,20 mg/L"
 ],
 "muestras (100 %)": [
  "samples (100 %)",
  "amostras (100 %)"
 ],
 "Última muestra · 20 dic 2026 · 10:06 h": [
  "Last sample · 20 Dec 2026 · 10:06 h",
  "Última amostra · 20 dic 2026 · 10:06 h"
 ],
 "· Fuera del límite": [
  "· Outside the limit",
  "· Fora do limite"
 ],
 "25 de 31": [
  "25 of 31",
  "25 de 31"
 ],
 "muestras (80,7 %)": [
  "samples (80,7%)",
  "amostras (80,7 %)"
 ],
 "Última muestra · 12 dic 2026 · 13:51 h": [
  "Last sample · 12 Dec 2026 · 13:51 h",
  "Última amostra · 12 dic 2026 · 13:51 h"
 ],
 "· Dentro del límite": [
  "· Within limit",
  "· Dentro do limite"
 ],
 "Rango de 5,5 a 9,0": [
  "Range 5,5 to 9,0",
  "Intervalo de 5,5 a 9,0"
 ],
 "16 de 61": [
  "16 of 61",
  "16 de 61"
 ],
 "muestras (26,2 %)": [
  "samples (26,2 %)",
  "amostras (26,2 %)"
 ],
 "Abastecimiento alternativo": [
  "Alternative supply",
  "Abastecimento alternativo"
 ],
 "El 1 de diciembre, Aguas Cordillera detuvo seis plantas. Según el informe, Lo Barnechea, Vitacura y Las Condes recibieron agua del Maipo (60 %) y de pozos (40 %). El agua de las plantas detenidas no ingresó a la red.": [
  "On 1 December, Aguas Cordillera stopped six plants, according to the report, Lo Barnechea, Vitacura and Las Condes received water from the Maipo (60%) and wells (40%).",
  "Em 1 de dezembro, a Águas Cordilheira deteve seis plantas. De acordo com o relatório, Lo Barnechea, Vitacura e Las Condes receberam água do Maipo (60 %) e de poços (40 %). A água das plantas presas não entrou na rede."
 ],
 "Hortalizas regadas con agua del río": [
  "Vegetables irrigated with river water",
  "Hortalizas regadas com água do rio"
 ],
 "Faltan mediciones": [
  "Measurements are missing",
  "Faltam medições"
 ],
 "Las raíces pueden absorber metales del agua de riego. Para saber cuánto llegó a la parte comestible se necesitan análisis de las hortalizas.": [
  "Roots can absorb metals from irrigation water. In order to know how much it reached the edible part, vegetable analysis is needed.",
  "As raízes podem absorver metais da água de irrigação. Para saber o quanto chegou à parte comestível, são necessárias análises dos produtos hortícolas."
 ],
 "Contacto con el río": [
  "Contact with the river",
  "Contacto com o rio"
 ],
 "Evitar el contacto": [
  "Avoid contact",
  "Evitar o contacto"
 ],
 "Durante la emergencia se recomendó evitar el contacto con el agua del río y no usarla para beber ni para dar de beber a los animales.": [
  "During the emergency, it was recommended to avoid contact with river water and not to use it for drinking or drinking animals.",
  "Durante a emergência, foi recomendado evitar o contacto com a água do rio e não utilizá-la para beber ou para dar de beber aos animais."
 ],
 "Sedimentos y polvo": [
  "Sediments and dust",
  "Sedimentos e pó"
 ],
 "Cuando baja el caudal, parte del sedimento puede secarse y dispersarse como polvo. Faltan mediciones para estimar la exposición a los metales por esta vía.": [
  "When the water flow drops, some of the sediment can dry and disperse as dust. Measurements are missing to estimate metal exposure by this pathway.",
  "Quando o vazão baixa, parte do sedimento pode ser seco e disperso como pó. Faltam medições para estimar a exposição aos metais por esta via."
 ],
 "Agua hervida": [
  "Boiled water",
  "Água hervida"
 ],
 "Los metales permanecen": [
  "Metals remain",
  "Os metais permanecem"
 ],
 "Hervir el agua no elimina los metales disueltos.": [
  "Boiling water does not remove dissolved metals.",
  "Hervir a água não elimina os metais dissolvidos."
 ],
 "Es un nutriente necesario, pero en exceso daña el sistema nervioso. Los más sensibles son los fetos, los lactantes y los niños pequeños.": [
  "It is a necessary nutrient, but in excess it damages the nervous system. The most sensitive are fetuses, infants and young children.",
  "É um nutriente necessário, mas em excesso danifica o sistema nervoso. Os mais sensíveis são os fetos, os lactentes e as crianças pequenas."
 ],
 "La OMS propone un valor provisional de 0,08 mg/L en el agua potable para proteger a los lactantes que toman fórmula. En un estudio de 362 niños de Quebec, el grupo con mayor exposición obtuvo, en promedio, 6,2 puntos menos de coeficiente intelectual que el grupo con menor exposición.": [
  "WHO proposes a provisional value of 0,08 mg/L in drinking water to protect formula-taking infants. In a study of 362 children in Quebec, the group with the highest exposure obtained, on average, 6,2 points less IQ than the group with lower exposure.",
  "A OMS propõe um valor provisório de 0,08 mg/L na água potável para proteger os lactentes que tomam fórmula. Em um estudo de 362 crianças de Quebec, o grupo com maior exposição obteve, em média, 6,2 pontos menos de coeficiente intelectual do que o grupo com menor exposição."
 ],
 "Causa cáncer de vejiga y de pulmón.": [
  "It causes bladder and lung cancer.",
  "Causa cancro da bexiga e do pulmão."
 ],
 "Entre 1958 y 1970 se midieron cerca de 860 microgramos de arsénico por litro en el agua de Antofagasta. Años después, la mortalidad por cáncer de vejiga alcanzó 6 veces la esperada en hombres y 8,2 veces la esperada en mujeres. El riesgo seguía elevado cuatro décadas después.": [
  "Between 1958 and 1970, about 860 micrograms of arsenic per litre were measured in Antofagasta water. Years later, mortality from bladder cancer reached 6 times the expected rate in men and 8,2 times the expected level in women. The risk remained high four decades later.",
  "Entre 1958 e 1970, cerca de 860 microgramas de arsénio por litro foram medidos na água de Antofagasta. Anos depois, a mortalidade por câncer de bexiga atingiu 6 vezes a esperada em homens e 8,2 vezes a esperada em mulheres. O risco seguia elevado quatro décadas depois."
 ],
 "La exposición durante el embarazo y la infancia se asocia con alteraciones del desarrollo neurológico.": [
  "Exposure during pregnancy and childhood is associated with changes in neurological development.",
  "A exposição durante a gravidez e a infância está associada a alterações do desenvolvimento neurológico."
 ],
 "Los estudios analizaron la exposición prolongada a través de alimentos o agua. En el Mapocho, el cadmio alcanzó 10,1 veces el límite para riego. Se desconoce cuánto ingirieron las personas.": [
  "Studies analyzed prolonged exposure through food or water. In Mapocho, cadmium reached 10,1 times the limit for irrigation. It is unknown how much people ingested.",
  "Os estudos analisaram a exposição prolongada através de alimentos ou água. No Mapocho, o cádmio alcançou 10,1 vezes o limite para irrigação. Desconhece-se quanto as pessoas sugeriram."
 ],
 "Cobre y hierro": [
  "Copper and iron",
  "Cobre e ferro"
 ],
 "En estas concentraciones el efecto principal informado es sobre los cultivos y sobre la vida del río.": [
  "In these concentrations the main reported effect is on crops and on river life.",
  "Nestas concentrações, o efeito principal informado é sobre as culturas e a vida do rio."
 ],
 "El informe del Gobierno Regional identificó concentraciones de metales que podrían afectar las raíces de cultivos sensibles.": [
  "The Regional Government report identified concentrations of metals that could affect the roots of sensitive crops.",
  "O relatório do Governo Regional identificou concentrações de metais que podem afetar as raízes de culturas sensíveis."
 ],
 "En Junta Molina se midieron 94,10 mg/L de manganeso total el 19 de diciembre a las 10:44 y 95,25 mg/L el día 20 a las 10:06. La proyección toma el valor de esa última muestra como referencia para las 23:51 del día 20.": [
  "In Junta Molina, 94,10 mg/L of total manganese was measured on December 19 at 10:44 and 95,25 mg/L on day 20 at 10:06. The projection takes the value of that last sample as a reference for the 23:51 on day 20.",
  "Em Junta Molina foram mensuradas 94,10 mg/L de manganês total em 19 de dezembro às 10:44 e 95,25 mg/L no dia 20 às 10:06. A projeção toma o valor dessa última amostra como referência para as 23:51 do dia 20."
 ],
 "Exposición breve · 7,98": [
  "Brief exposure · 7,98",
  "Exposição breve · 7,98"
 ],
 "Exposición prolongada · 0,530": [
  "Long-term exposure · 0,530",
  "Exposição prolongada · 0,530"
 ],
 "nivel previo al evento: 0,526": [
  "pre-event level: 0,526",
  "nível anterior ao evento: 0,526"
 ],
 "En 126 días quedaría un 20 % por encima del nivel previo": [
  "In 126 days, 20% would be above the previous level",
  "Em 126 dias, 20 % ficaria acima do nível anterior"
 ],
 "Mn total (mg/L), escala logarítmica": [
  "Total Mn (mg/L), logarithmic scale",
  "Mn total (mg/L), escala logarítmica"
 ],
 "Sin nuevos vertidos desde las 23:51 del 20 de diciembre": [
  "No new discharges since 23:51 on 20 December",
  "Sem novos batimentos das 23:51 de 20 de dezembro"
 ],
 "Podría no disminuir": [
  "It might not decrease",
  "Pode não diminuir"
 ],
 "Proyección del manganeso si no hubiera nuevas descargas, en el punto y con el ritmo elegidos": [
  "Projection of manganese if no new discharges, at the point and with the chosen rhythm",
  "Projecção do manganês se não houvesse novas descargas, no ponto e com o ritmo escolhido"
 ],
 "ene 27": [
  "Jan 27",
  "eme 27"
 ],
 "feb 27": [
  "Feb 27",
  "feb 27"
 ],
 "mar 27": [
  "sea 27",
  "Mar 27"
 ],
 "abr 27": [
  "Apr 27",
  "abr 27"
 ],
 "may 27": [
  "May 27",
  "mai 27"
 ],
 "jun 27": [
  "Jun 27",
  "Jun 27"
 ],
 "jul 27": [
  "Jul 27",
  "jul 27"
 ],
 "ago 27": [
  "Aug 27",
  "ago 27"
 ],
 "sep 27": [
  "Sep 27",
  "sep 27"
 ],
 "oct 27": [
  "Oct 27",
  "oct 27"
 ],
 "nov 27": [
  "Nov 27",
  "nov 27"
 ],
 "dic 27": [
  "Dec 27",
  "dic 27"
 ],
 "Referencia para la vida acuática · 0,530": [
  "Reference for aquatic life · 0,530",
  "Referência para a vida aquática · 0,530"
 ],
 "Límite para riego · 0,200": [
  "Watering limit · 0,200",
  "Limite de irrigação · 0,200"
 ],
 "Rápido, como el río Animas": [
  "Quick, like the Animas River",
  "Rápido, como o rio Animas"
 ],
 "Medio, como el río Sonora": [
  "Medium, like the Sonora River",
  "Meio, como o rio Sonora"
 ],
 "Lento, como el río Arkansas": [
  "Slow, like the Arkansas River",
  "Lento, como o rio Arkansas"
 ],
 "Ciclo estacional del río sin derrame": [
  "Seasonal river cycle without spill",
  "Ciclo sazonal do rio sem descarga"
 ],
 "0,5 años": [
  "0,5 years",
  "0,5 años"
 ],
 "No alcanza ese nivel en un año": [
  "It doesn't reach that level in a year.",
  "Não alcança esse nível em um ano"
 ],
 "En el Animas el agua volvió a sus valores previos tras el deshielo siguiente, aunque hubo excedencias esporádicas durante nueve meses.": [
  "In the Animas the water returned to its previous values after the next thaw, although there were sporadic breaks for nine months.",
  "No Animas, a água voltou aos seus valores anteriores após o degelo seguinte, embora tenha havido excedenções esporádicas durante nove meses."
 ],
 "4,0 años": [
  "4,0 years",
  "4,0 anos"
 ],
 "128 días": [
  "128 days",
  "128 dias"
 ],
 "En el Sonora, que recibió una solución del mismo tipo, las concentraciones de metales seguían elevadas nueve años después.": [
  "In Sonora, which received a solution of the same type, metal concentrations remained high nine years later.",
  "No Sonora, que recebeu uma solução do mesmo tipo, as concentrações de metais seguiam elevadas nove anos depois."
 ],
 "8,0 años": [
  "8,0 years",
  "8,0 años"
 ],
 "123 días": [
  "123 days",
  "123 dias"
 ],
 "En el Arkansas la recuperación se retrasó donde quedó sedimento contaminado, y el seguimiento duró diecisiete años.": [
  "In Arkansas recovery was delayed where sediment was contaminated, and follow-up lasted seventeen years.",
  "No Arkansas, a recuperação se atrasou onde ficou sedimento contaminado, e o seguimento durou dezessete anos."
 ],
 "Manganeso proyectado a un año en Junta Molina, con tres velocidades de liberación del sedimento": [
  "Manganese projected to one year in Junta Molina, with three speeds of release of the sediment",
  "Manganeso projetado para um ano em Junta Molina, com três velocidades de liberação do sedimento"
 ],
 "Tendencia: baja (-0,41 por década, p < 0,001)": [
  "Trend: low (-0,41 per decade, p < 0,001)",
  "Tendência: baixa (-0,41 por década, p < 0,001)"
 ],
 "Mediana de cada año (mg/L)": [
  "Median per year (mg/L)",
  "Mediana de cada ano (mg/L)"
 ],
 "Mediana de cada año": [
  "Median of each year",
  "Mediana de cada ano"
 ],
 "Tendencia de Theil–Sen y proyección en línea discontinua": [
  "Theil–Sen trend and discontinuous online projection",
  "Tendência de Theil-Sen e projeção em linha descontínua"
 ],
 "ene": [
  "Jan",
  "ene"
 ],
 "feb": [
  "Feb",
  "feb"
 ],
 "mar": [
  "sea",
  "Mar"
 ],
 "may": [
  "May",
  "Mai"
 ],
 "jun": [
  "Jun",
  "Jun"
 ],
 "ago": [
  "Aug",
  "Ago"
 ],
 "sep": [
  "Sep",
  "sep"
 ],
 "oct": [
  "Oct",
  "oct"
 ],
 "Mediana mensual e intervalo entre los percentiles 10 y 90": [
  "Median monthly and interval between 10 and 90 percentiles",
  "Mediana mensal e intervalo entre os percentis 10 e 90"
 ],
 "baja": [
  "low",
  "baixa"
 ],
 "sube": [
  "Get in.",
  "sobe"
 ],
 "sin tendencia clara": [
  "no clear trend",
  "sem tendência clara"
 ],
 "Mediana anual, tendencia y su prolongación en la estación elegida": [
  "Annual average, trend and its prolongation in the chosen season",
  "Mediana anual, tendência e seu prolongamento na estação escolhida"
 ],
 "Mediana y rango habitual por mes del año en la estación elegida": [
  "Median and usual range per month of the year at the chosen station",
  "Mediana e faixa habitual por mês do ano na estação escolhida"
 ],
 "Río Choapa, Chile": [
  "Río Choapa, Chile",
  "Rio Choapa, Chile"
 ],
 "Río Blanco, Chile": [
  "Río Blanco, Chile",
  "Rio Branco, Chile"
 ],
 "Río Mapocho, Chile": [
  "Mapocho River, Chile",
  "Rio Mapocho, Chile"
 ],
 "Gold King, Estados Unidos": [
  "Gold King, United States",
  "Gold King, EUA"
 ],
 "Río Sonora, México": [
  "Sonora River, Mexico",
  "Rio Sonora, México"
 ],
 "Baia Mare, Rumania": [
  "Baia Mare, Romania",
  "Baia Mare, Roménia"
 ],
 "Aznalcóllar, España": [
  "Aznalcóllar, Spain",
  "Aznalcóllar, Espanha"
 ],
 "Mount Polley, Canadá": [
  "Mount Polley, Canada",
  "Mount Polley, Canadá"
 ],
 "Fundão (Mariana), Brasil": [
  "Fundão (Mariana), Brazil",
  "Fundão (Mariana), Brasil"
 ],
 "Volumen derramado (m³), escala logarítmica": [
  "Spilled volume (m ³), logarithmic scale",
  "Volumen derramado (m³), escala logarítmica"
 ],
 "Mapocho, primer episodio": [
  "Mapocho, first episode",
  "Mapocho, primeiro episódio"
 ],
 "Río Sonora (misma solución ácida)": [
  "Sonora River (same acid solution)",
  "Rio Sonora (misma solução ácida)"
 ],
 "Otros accidentes": [
  "Other accidents",
  "Outros acidentes"
 ],
 "0 años": [
  "0 years",
  "0 anos"
 ],
 "2 años": [
  "2 years",
  "2 anos"
 ],
 "4 años": [
  "4 years",
  "4 anos"
 ],
 "6 años": [
  "6 years",
  "6 anos"
 ],
 "8 años": [
  "8 years",
  "8 anos"
 ],
 "10 años": [
  "10 years",
  "10 anos"
 ],
 "12 años": [
  "12 years",
  "12 anos"
 ],
 "14 años": [
  "14 years",
  "14 anos"
 ],
 "16 años": [
  "16 years",
  "16 anos"
 ],
 "18 años": [
  "18 years",
  "18 anos"
 ],
 "Río Animas, EE.UU.": [
  "Rio Animas, USA",
  "Rio Animas, EUA."
 ],
 "sedimento": [
  "sediment",
  "sedimento"
 ],
 "1 año · normal tras el deshielo siguiente": [
  "1 year · normal after thaw next",
  "1 ano · normal após o degelo seguinte"
 ],
 "Río Guadiamar, España": [
  "Guadiamar River, Spain",
  "Rio Guadiamar, Espanha"
 ],
 "peces": [
  "fish",
  "peixes"
 ],
 "2 años · volvieron al tramo afectado": [
  "2 years · returned to the affected stretch",
  "2 anos · retornaram à parcela afetada"
 ],
 "invertebrados": [
  "invertebrates",
  "invertebrados"
 ],
 "5 años · recuperación solo parcial": [
  "5 years · partial recovery only",
  "5 anos · recuperação apenas parcial"
 ],
 "metales en el agua": [
  "metals in water",
  "metais na água"
 ],
 "9 años · seguían elevados": [
  "9 years · remained high",
  "9 años · seguían elevados"
 ],
 "comunidad de peces": [
  "Community of fish",
  "comunidade de peixes"
 ],
 "13 años · seguía cambiando": [
  "13 years · kept changing",
  "13 anos · continuou a mudar"
 ],
 "Río Arkansas, EE.UU.": [
  "Arkansas River, USA",
  "Rio Arkansas, EUA."
 ],
 "17 años · recuperación lenta donde quedó sedimento": [
  "17 years · slow recovery where sediment remained",
  "17 anos · recuperação lenta onde ficou sedimento"
 ],
 "Años desde el derrame": [
  "Years since the spill",
  "Anos desde o aterro"
 ],
 "Recuperación observada durante el estudio": [
  "Recovery observed during the study",
  "Recuperação observada durante o estudo"
 ],
 "Aún afectado al final del estudio": [
  "Still affected at end of study",
  "Ainda afetado no final do estudo"
 ],
 "El agua": [
  "Water",
  "A Água"
 ],
 "De semanas a meses tras el fin de las descargas": [
  "From weeks to months after the discharges end",
  "De semanas a meses após o fim das descargas"
 ],
 "El tiempo que tarda en renovarse el agua depende de la velocidad de la corriente y de que no haya nuevas descargas.": [
  "The time it takes to renew the water depends on the speed of the current and the absence of new discharges.",
  "O tempo que demora a renovação da água depende da velocidade da corrente e de que não haja novas descargas."
 ],
 "El sedimento": [
  "The sediment",
  "O sedimento"
 ],
 "Años o incluso décadas": [
  "Years or even decades",
  "Anos ou até décadas"
 ],
 "Los metales se adhieren a partículas del fondo. Si aumenta el caudal o cambia la acidez, pueden volver al agua.": [
  "Metals stick to particles from the bottom. If the water flow increases or changes acidity, they can return to water.",
  "Os metais aderem a partículas do fundo. Se aumentar o vazão ou alterar a acidez, podem voltar à água."
 ],
 "Peces, invertebrados y aves": [
  "Fish, invertebrates and birds",
  "Peces, invertebrados e aves"
 ],
 "Sin datos suficientes": [
  "Without sufficient data",
  "Sem dados suficientes"
 ],
 "Faltan estudios de las poblaciones antes y después del derrame para determinar cuánto cambiaron y si se recuperaron.": [
  "Population studies are missing before and after the spill to determine how much they changed and whether they recovered.",
  "Faltam estudos das populações antes e depois do aterro para determinar o quanto mudaram e se recuperaram."
 ],
 "La zona costera": [
  "The coastal zone",
  "A zona costeira"
 ],
 "Días en el agua y años en el sedimento": [
  "Days in water and years in sediment",
  "Dias na água e anos no sedimento"
 ],
 "La corriente puede renovar el agua costera en cuestión de días. Parte del manganeso podría permanecer en el fondo marino durante años. Faltan mediciones locales para comprobarlo.": [
  "The current can renew the coastal water in a matter of days. Part of the manganese could remain on the seabed for years. Local measurements are missing to check.",
  "A corrente pode renovar a água costeira em questão de dias. Parte do manganês pode permanecer no fundo marinho durante anos. Faltam medições locais para o verificar."
 ],
 "Suelos regados": [
  "irrigated soils",
  "Suelos regados"
 ],
 "El plazo depende de la cantidad de agua utilizada para regar, su concentración de metales, la acidez del suelo y su capacidad de drenaje.": [
  "The time frame depends on the amount of water used to water, its concentration of metals, the acidity of the soil and its drainage capacity.",
  "O prazo depende da quantidade de água utilizada para regar, sua concentração de metais, a acidez do solo e sua capacidade de drenagem."
 ],
 "Volumen derramado en otros accidentes mineros, en escala logarítmica": [
  "Volume spilled in other mining accidents, on a logarithmic scale",
  "Volume derramado em outros acidentes mineiros, em escala logarítmica"
 ],
 "Duración de los estudios sobre otros derrames": [
  "Duration of studies on other spills",
  "Duração dos estudos sobre outros efeitos"
 ],
 "SMA, SNIFA: ficha de medida provisional 536": [
  "SMA, SNIFA: provisional measurement sheet 536",
  "SMA, SNIFA: ficha de medida provisória 536"
 ],
 "Ficha 536 con 44 documentos. La carta del 21 describe el seguimiento, sin una tabla nueva de muestras en el documento visible.": [
  "Sheet 536 with 44 documents. The letter of 21 describes the follow-up, without a new sample table in the visible document.",
  "Ficha 536 com 44 documentos. A carta de 21 descreve o seguimento, sem uma tabela nova de amostras no documento visível."
 ],
 "oficial, informado por el titular": [
  "officer, informed by the holder",
  "oficial, informado pelo titular"
 ],
 "DGA, base nacional de calidad de aguas (Red Hidrométrica)": [
  "DGA, National Water Quality Base (Hydrometric Network)",
  "DGA, base nacional de qualidade das águas (Red Hidrométrica)"
 ],
 "Historial de calidad del agua en 21 estaciones del Mapocho alto y del trayecto al mar": [
  "History of water quality in 21 stations of the High Mapocho and the way to the sea",
  "Historial de calidad del agua en 21 estaciones del Mapocho alto y del trayecto al mar"
 ],
 "oficial": [
  "Official",
  "oficial"
 ],
 "DGA, Sistema Hidrométrico en Línea (datos preliminares)": [
  "DGA, Online Hydrometric System (preliminary data)",
  "DGA, Sistema Hidrométrico em Linha (dados preliminares)"
 ],
 "Caudal, conductividad y pH en Los Almendros cada 30 minutos. La concentración de manganeso se estima a partir de la conductividad.": [
  "Flow rate, conductivity and pH in Los Almendros every 30 minutes. The concentration of manganese is estimated from conductivity.",
  "Caudal, condutividade e pH em Los Almendros a cada 30 minutos. A concentração de manganês é estimada a partir da condutividade."
 ],
 "DGA, datos preliminares recopilados por Minería Transparente (CC BY 4.0)": [
  "DGA, preliminary data collected by Transparent Mining (CC BY 4.0)",
  "DGA, dados preliminares coletados por Minería Transparente (CC BY 4.0)"
 ],
 "OpenStreetMap (relaciones del Mapocho y el Maipo)": [
  "OpenStreetMap (Mapocho and Maipo relations)",
  "OpenStreetMap (relações do Mapocho e do Maipo)"
 ],
 "Trazado del río y distancias desde Hualtatas hasta el mar": [
  "Route of the river and distances from Hualta to the sea",
  "Traído do rio e distâncias de Hualtatas até o mar"
 ],
 "vigente": [
  "in force",
  "vigente"
 ],
 "datos abiertos (ODbL)": [
  "Open data (ODbL)",
  "dados abertos (ODbL)"
 ],
 "CCME (2019). Canadian Water Quality Guidelines for the Protection of Aquatic Life: Manganese. Tablas 3 y 4.": [
  "CCME (2019). Canadian Water Quality Guidelines for the Protection of Aquatic Life: Manganese. Tables 3 and 4.",
  "CCME (2019). Canadian Water Quality Guidelines for the Protection of Aquatic Life: Manganese. Tabelas 3 e 4."
 ],
 "Ensayos de toxicidad del manganeso por especie y umbrales de exposición corta y larga": [
  "Manganese toxicity tests by species and short and long exposure thresholds",
  "Ensaios de toxicidade do manganês por espécie e limiares de exposição curta e longa"
 ],
 "guía técnica extranjera": [
  "foreign technical guide",
  "Guia Técnico Externa"
 ],
 "Prensa y antecedentes de la cronología": [
  "Press and history of the chronology",
  "Imprensa e história da cronologia"
 ],
 "Fechas y mediciones difundidas por medios de comunicación. Cada hito enlaza las fuentes consultadas.": [
  "Dates and measurements disseminated by media. Each milestone links the sources consulted.",
  "Datas e medições difundidas por meios de comunicação social. Cada marco liga as fontes consultadas."
 ],
 "no oficial": [
  "non-official",
  "não oficial"
 ],
 "Repositorio riosim de Miguel Cárcamo (GPL-3.0)": [
  "Repository of Miguel Cárcamo riosim (GPL-3.0)",
  "Repositório riosim de Miguel Cárcamo (GPL-3.0)"
 ],
 "Modelo de transporte 1D, calibración, extracción y control de calidad de todos los datos anteriores": [
  "1D transport model, calibration, extraction and quality control of all previous data",
  "Modelo de transporte 1D, calibração, extração e controle de qualidade de todos os dados anteriores"
 ],
 "versión 2.0.0, commit 2cd3b0b": ["version 2.0.0, commit 2cd3b0b", "versão 2.0.0, commit 2cd3b0b"],
 "versión 2.0.0, commit 2cd3b0b8": [
  "version 2.0.0, commit 2cd3b0b8",
  "versão 2.0.0, commit 2cd3b0b8"
 ],
 "código abierto": [
  "open source",
  "código aberto"
 ],
 "Simulación de Los Bronces · Miguel Cárcamo Vásquez": [
  "Simulation of Los Bronces · Miguel Cárcamo Vásquez",
  "Simulação de Los Bronces · Miguel Cárcamo Vásquez"
 ],
 "Estimaciones de manganeso en 13 puntos del río cada dos horas. El modelo incluye el episodio del 19 y 20 de diciembre.": [
  "Estimates of manganese at 13 points in the river every two hours. The model includes the episode of December 19 and 20.",
  "Estimações de manganês em 13 pontos do rio a cada duas horas. O modelo inclui o episódio de 19 e 20 de dezembro."
 ],
 "Modelo calibrado · 2cd3b0b": ["Calibrated model · 2cd3b0b", "Modelo calibrado · 2cd3b0b"],
 "Modelo calibrado · 2cd3b0b8": [
  "Calibrated model · 2cd3b0b8",
  "Modelo calibrado · 2cd3b0b8"
 ],
 "Minería Transparente · Los Almendros": [
  "Transparent Mining · Los Almendros",
  "Mineração Transparente · Os Almendros"
 ],
 "Planilla de lecturas de la DGA, recopilada por Minería Transparente y adaptada para los gráficos.": [
  "DGA reading chart, compiled by Transparent Mining and adapted for graphics.",
  "Plano de leituras da DGA, compilado por Mineria Transparente e adaptada para os gráficos."
 ],
 "Recopilación bajo licencia CC BY 4.0": [
  "Collection under license CC BY 4.0",
  "Recolha sob licença CC BY 4.0"
 ],
 "Comisión Nacional de Riego": [
  "National Irrigation Commission",
  "Comissão Nacional de Riego"
 ],
 "Trazado del canal de las Mercedes, código 05753010001100000000000. Capa de la CNR publicada por la SMA.": [
  "Las Mercedes canal route, code 05753010001100000000000. CNR layer published by the SMA.",
  "Traçado do canal Las Mercedes, código 05753010001100000000000. Camada da CNR publicada pela SMA."
 ],
 "Cartografía": [
  "Cartography",
  "Cartografia"
 ],
 "Diario Oficial · CVE 2505294": [
  "Official Journal · CVE 2505294",
  "Jornal Oficial · CVE 2505294"
 ],
 "Coordenadas de la bocatoma en una solicitud de derechos de agua publicada en el Diario Oficial.": [
  "Water intake coordinates in a water rights application published in the Official Journal.",
  "Coordenadas da toma de água num pedido de direitos de água publicado no Jornal Oficial."
 ],
 "Referencia cartográfica": [
  "Cartographic reference",
  "Referência cartográfica"
 ],
 "Asociación Canal de las Mercedes": [
  "Asociación Canal de las Mercedes",
  "Associação Canal dLas Mercedes"
 ],
 "Captación en el Mapocho y distribución de agua para riego en los valles de Curacaví y María Pinto.": [
  "Capture in Mapocho and water distribution for irrigation in the valleys of Curacaví and María Pinto.",
  "Captação no Mapocho e distribuição de água para rega nos vales de Curacaví e Maria Pinto."
 ],
 "Historia del canal": [
  "History of the canal",
  "História do Canal"
 ],
 "Asociación de usuarios": [
  "Association of users",
  "Associação de Utilizadores"
 ],
 "Valores de cuatro metales en la bocatoma según el documento difundido a los canalistas.": [
  "Values of four metals in the water intake according to the document distributed to the canalers.",
  "Valores de quatro metais na captação de água segundo o documento difundido aos canalistas."
 ],
 "El Maipo · María Pinto": [
  "El Maipo · María Pinto",
  "O Maipo · Maria Pinto"
 ],
 "Declaraciones de la alcaldesa sobre un análisis encargado por los canalistas.": [
  "Mayor's statements about an analysis commissioned by the canalists.",
  "Declarações da prefeitosa sobre uma análise encarregada pelos canalistas."
 ],
 "Cierre preventivo de la bocatoma del canal de las Mercedes.": [
  "Precautionary closure of the water intake of Las Mercedes canal.",
  "Feche preventiva da captação de água do canal dLas Mercedes."
 ],
 "Prensa local": [
  "Local press",
  "Imprensa local"
 ],
 "Muestreo de agua de mar de la Armada y seguimiento entre Santo Domingo y Algarrobo.": [
  "Sampling of sea water from the Navy and monitoring between Santo Domingo and Algarrobo.",
  "Amostragem de água do mar da Marinha e acompanhamento entre Santo Domingo e Algarrobo."
 ],
 "Muestras de agua y sedimentos en el río Maipo, desde Cuncumén.": [
  "Water samples and sediments in the Maipo River, from Cuncumén.",
  "Amostras de água e sedimentos no rio Maipo, desde Cuncumén."
 ],
 "Ministerio del Medio Ambiente": [
  "Ministry of the Environment",
  "Ministério do Meio Ambiente"
 ],
 "Importancia del estuario y del humedal de la desembocadura del Maipo para las aves playeras.": [
  "Importance of the stream and wetland of the mouth of Maipo for beach birds.",
  "Importação do riacho e do humedal da foz do Maipo para as aves playeras."
 ],
 "Estuario del Maipo": [
  "Maipo Estuary",
  "Estuário do Maipo"
 ],
 "Información ambiental": [
  "Environmental information",
  "Informação ambiental"
 ],
 "Alcance del control del agua potable y coordinación de los estudios de la Armada y otros servicios.": [
  "Scope of drinking water control and coordination of Navy studies and other services.",
  "Âmbito do controle da água potável e coordenação dos estudos da Marinha e outros serviços."
 ],
 "Autoridad regional": [
  "Regional authority",
  "Autoridade regional"
 ],
 "Delegación Presidencial RM · COGRID": [
  "Presidential Delegation RM · COGRID",
  "Delegação Presidencial RM · COGRID"
 ],
 "La DGA comunicó el cierre de 19 bocatomas. El comunicado no identifica las 19 por nombre.": [
  "The DGA announced the closure of 19 water outlets, and the communiqué did not identify 19 by name.",
  "A DGA comunicou o fechamento de 19 tomadas de água. O comunicado não identifica as 19 por nome."
 ],
 "Comunicado oficial": [
  "Official communiqué",
  "Comunicado oficial"
 ],
 "142 trazados y 41 bocatomas vinculadas por código. Cartografía histórica de los tres cursos de agua.": [
  "142 routes and 41 intakes linked by code. Historical maps of the three watercourses.",
  "142 traçados e 41 captações associadas por código. Cartografia histórica dos três cursos de água."
 ],
 "Cartografía de riego": [
  "Irrigation mapping",
  "Cartografia de irrigação"
 ],
 "DGA RM · Resolución 2425": [
  "DGA RM · Resolution 2425",
  "DGA RM · Resolução 2425"
 ],
 "Cierre de bocatomas desde la notificación y suspensión de la entrega de agua de los tramos afectados.": [
  "Closure of water intakes from notification and suspension of delivery of water from affected sections.",
  "Feche de tomas de água desde a notificação e suspensão da entrega de água das partes afectadas."
 ],
 "Resolución": [
  "Resolution",
  "Resolução"
 ],
 "La Tercera · Pulso / GPS Property": [
  "La Tercera · Pulse / GPS Property",
  "La Tercera · Pulso / GPS Property"
 ],
 "Superficie agrícola de ocho comunas, dependencia del riego y referencias de valor de la tierra.": [
  "Agricultural area of eight communes, dependence on irrigation and land value references.",
  "Superfície agrícola de oito comunas, dependência do rega e referências de valor da terra."
 ],
 "Análisis agrícola": [
  "Agricultural analysis",
  "Análise agrícola"
 ],
 "La Tercera · Nacional": [
  "La Tercera · National",
  "La Tercera · Nacional"
 ],
 "Situación de las 19 bocatomas y antecedentes de la Sociedad Nacional de Agricultura.": [
  "Status of the 19 water intakes and background of the National Society of Agriculture.",
  "Situação das 19 tomadas de água e antecedentes da Sociedade Nacional de Agricultura."
 ],
 "La Tercera · Los Bronces": [
  "La Tercera · Los Bronces",
  "La Tercera · Los Bronces"
 ],
 "La paralización y el riesgo de nuevos vertidos durante los deshielos.": [
  "The paralysis and risk of new spills during the thaws.",
  "A paralização e o risco de novos batimentos durante os degelos."
 ],
 "Cese de la captación de Las Mercedes el 19 de diciembre.": [
  "Cessation of the Las Mercedes intake on 19 December.",
  "Cese da captação de Las Mercedes em 19 de dezembro."
 ],
 "Cierre preventivo informado en Mallarauco. La publicación no identifica cada compuerta.": [
  "Preventive closure reported in Mallarauco. The publication does not identify each gate.",
  "Feche preventivo informado em Mallarauco. A publicação não identifica cada porta."
 ],
 "Manganeso en El Arrayán y Parque de la Familia.": [
  "Manganese in El Arrayan and Family Park.",
  "Manganeso em El Arrayán e Parque da Família."
 ],
 "Muestreo regional": [
  "Regional sampling",
  "Amostragem regional"
 ],
 "AirTestLab comparó dos muestreos en tres puntos de los ríos San Francisco y Mapocho.": [
  "AirTestLab compared two samplings at three points of the San Francisco and Mapocho Rivers.",
  "A AirTestLab comparou duas amostras em três pontos dos rios São Francisco e Mapocho."
 ],
 "Informe municipal": [
  "Municipal report",
  "Relatório Municipal"
 ],
 "ADN · Camino El Bajo": [
  "DNA · El Bajo Road",
  "DNA · Caminho O Baixo"
 ],
 "Concentraciones informadas para las dos fechas de muestreo municipal.": [
  "Informed concentrations for the two municipal sampling dates.",
  "Concentrações informadas para as duas datas de amostragem municipal."
 ],
 "Ministerio del Medio Ambiente · Líneas de Base Públicas": [
  "Ministry of the Environment · Public Base Lines",
  "Ministério do Meio Ambiente · Linhas de Base Públicas"
 ],
 "La descarga de aguas, sedimentos y biota consultada contiene datos de 1993 a 2023. Queda fuera del episodio de 2026.": [
  "The discharge of water, sediments and biota consulted contains data from 1993 to 2023. It is outside the episode of 2026.",
  "A descarga de águas, sedimentos e biota consultada contém dados de 1993 a 2023. Fica fora do episódio de 2026."
 ],
 "Inventario revisado": [
  "Revised inventory",
  "Inventário revisto"
 ],
 "Plan especial de seguimiento de los ecosistemas acuáticos y evaluación de la biodiversidad.": [
  "Special monitoring plan for aquatic ecosystems and biodiversity assessment.",
  "Plano especial de acompanhamento dos ecossistemas aquáticos e avaliação da biodiversidade."
 ],
 "Seguimiento ambiental": [
  "Environmental monitoring",
  "Acompanhamento ambiental"
 ],
 "Junta de Vigilancia del Mapocho · Tercera Sección": [
  "Mapocho Monitoring Board · Third Section",
  "Junta de Vigilância do Mapocho · Terceira Secção"
 ],
 "Sentido de los aportes, secciones de riego y ubicación relativa de las captaciones.": [
  "Sense of contributions, irrigation sections and relative location of the captures.",
  "Sentido das contribuições, secções de irrigação e localização relativa das captações."
 ],
 "Cuenca del Mapocho": [
  "Mapocho Basin",
  "Bacia do Mapocho"
 ],
 "Organización de usuarios": [
  "Organisation of users",
  "Organização dos utilizadores"
 ],
 "CNR · Red de canales de la cuenca del Maipo": [
  "CNR · Network of canals of the Maipo basin",
  "CNR · Rede de canais da bacia do Maipo"
 ],
 "Cartografía y métodos": [
  "Cartography and methods",
  "Cartografia e métodos"
 ],
 "Junta de Vigilancia del primer tramo del Mapocho": [
  "Monitoring Board of the first section of Mapocho",
  "Junta de Vigilância do primeiro trecho do Mapocho"
 ],
 "Nombres de los canales y organizaciones. Incluye Lo Matta, La Dehesa y Potrerillos.": [
  "Names of canals and organizations. Includes Lo Matta, La Dehesa and Potrerillos.",
  "Nomes dos canais e organizações. Inclui Lo Matta, La Dehesa e Potrerillos."
 ],
 "Directorio": [
  "Directory",
  "Pasta"
 ],
 "Junta de Vigilancia de la tercera sección": [
  "Monitoring Board of the third section",
  "Junta de Vigilância da terceira secção"
 ],
 "Castillo, Santa Cruz, Romero, Bajo de la Esperanza, Bombilla y Mallarauco.": [
  "Castillo, Santa Cruz, Romero, Bajo de la Esperanza, Bombilla and Mallarauco.",
  "Castelo, Santa Cruz, Romero, Sob a Esperança, Bombilla e Mallarauco."
 ],
 "Descripción de los doce canales de la asociación y sus conexiones.": [
  "Description of the twelve canals of the association and their connections.",
  "Descrição dos doze canais da associação e suas conexões."
 ],
 "Red de riego": [
  "Watering network",
  "Rede de irrigação"
 ],
 "Cartografía de la Asociación de Canalistas de Mallarauco": [
  "Cartography of the Association of Mallarauco Canalists",
  "Cartografia da Associação de Canais de Mallarauco"
 ],
 "Recorrido de Cauce Unión y referencias de nombres de canales.": [
  "Route of Union Cause and references of canal names.",
  "Recorrido de Cauce União e referências de nomes de canais."
 ],
 "Mapa de la asociación": [
  "Map of the partnership",
  "Mapa da Associação"
 ],
 "MOP · Anexo de organizaciones de usuarios, registro 10": [
  "MOP · Annex of user organisations, registration 10",
  "MOP · Anexo de organizações de utilizadores, registo 10"
 ],
 "Antecedente histórico sobre Lo Matta. No acredita su operación durante el derrame.": [
  "Historical background on Lo Matta. He doesn't prove his operation during the spill.",
  "Antecedente histórico sobre Lo Matta. Não acredita sua operação durante o vertido."
 ],
 "Inventario histórico": [
  "Historical inventory",
  "Inventário Histórico"
 ],
 "USGS · Predicción del transporte en ríos": [
  "USGS · Prediction of river transport",
  "USGS · Previsão do transporte em rios"
 ],
 "Fundamentos de los tiempos de viaje y la dispersión de un trazador conservativo.": [
  "Fundamentals of travel times and the dispersion of a conservative tracer.",
  "Fundamentos dos tempos de viagem e a dispersão de um traçador conservativo."
 ],
 "Referencia metodológica": [
  "Methodological reference",
  "Referência metodológica"
 ],
 "Michigan State University · Dispersión de un pulso gaussiano": [
  "Michigan State University · Dispersion of a Gaussian Pulse",
  "Michigan State University · Dispersão de pulso gaussiano"
 ],
 "Ejemplo analítico de transporte en flujo uniforme. El tablero utiliza una versión unidimensional.": [
  "Analytical example of uniform flow transport. The board uses a one-dimensional version.",
  "Exemplo analítico de transporte em fluxo uniforme. O tabuleiro usa uma versão unidimensional."
 ],
 "FAO · Estructuras de conducción del agua": [
  "FAO · Water-driving structures",
  "FAO · Estruturas de condução da água"
 ],
 "Cálculo de velocidad y caudal mediante la ecuación de Manning, apartado 25. Las dimensiones son supuestas.": [
  "Calculation of speed and flow rate using the Manning equation, paragraph 25. Dimensions are assumed.",
  "Cálculo da velocidade e do vazão através da equação de Manning, no 25. As dimensões são supostas."
 ],
 "CNR · Proyecto Santiago Sur, 1998": [
  "CNR · Santiago Sur Project, 1998",
  "CNR · Projeto Santiago Sul, 1998"
 ],
 "Referencia histórica del canal Las Mercedes en la central Carena, p. 10.": [
  "Historical reference of the Las Mercedes canal in the Carena station, p. 10.",
  "Referência histórica do canal Las Mercedes na central Carena, p. 10."
 ],
 "Canal Las Mercedes · serie de Carena": [
  "Canal Las Mercedes · Carena series",
  "Canal Las Mercedes · série de Carena"
 ],
 "Transcripción de la tabla histórica de la CNR. Media de 10,16 m³/s en Carena. No corresponde a un aforo del derrame.": [
  "Transcription of the historic table from CNR. Average at 10,16 m³/s in Berena and does not correspond to a tipple apace",
  "Transcripción de la tabla histórica de la CNR. Media de 10,16 m³/s en Carena. No corresponde a un aforo del derrame."
 ],
 "Adjunto informe carta 20 de diciembre": [
  "Attached report letter 20 December",
  "Anexo relatório carta 20 de Dezembro"
 ],
 "Carta de Anglo American Sur S.A. del 21 de diciembre": [
  "Letter from Anglo American Sur S.A. of December 21",
  "Carta de Anglo American Sur S.A. de 21 de dezembro"
 ],
 "Vida acuática, largo plazo (CCME 1987)": [
  "Water life, long term (CCME 1987)",
  "Vida aquática, longo prazo (CCME 1987)"
 ],
 "referencia canadiense para la dureza normal del Mapocho (123 mg/L CaCO3)": [
  "Canadian reference for normal hardness of Mapocho (123 mg/L CaCO3)",
  "referência canadense para a dureza normal do Mapocho (123 mg/L CaCO3)"
 ],
 "uso en riego": [
  "use in irrigation",
  "Utilização em irrigação"
 ],
 "agua de consumo, salud": [
  "drinking water, health",
  "água de consumo, saúde"
 ],
 "agua potable entregada (no el río)": [
  "drinking water delivered (not the river)",
  "água potável entregue (não o rio)"
 ],
 "Vida acuática, crónico (US EPA 1986)": [
  "Aquatic life, chronic (US EPA 1986)",
  "Vida aquática, crónica (US EPA 1986)"
 ],
 "referencia estadounidense de agua dulce": [
  "American freshwater reference",
  "referência americana de água doce"
 ],
 "agua potable entregada (no el río); el límite se compara con el promedio del mes": [
  "drinking water delivered (not the river); the limit is compared to the average of the month",
  "água potável entregue (não o rio); o limite é comparado com a média do mês"
 ],
 "referencia canadiense para la dureza normal del Mapocho (123 mg/L CaCO3, pH 7,3)": [
  "Canadian reference for normal hardness of Mapocho (123 mg/L CaCO3, pH 7,3)",
  "referência canadense para a dureza normal do Mapocho (123 mg/L CaCO3, pH 7,3)"
 ],
 "referencia canadiense para derrames; dureza 123 mg/L CaCO3": [
  "Canadian reference for spillage; hardness 123 mg/L CaCO3",
  "referência canadense para vertidos; dureza 123 mg/L CaCO3"
 ],
 "condición de Aguas Andinas para reanudar sus plantas; es Mn disuelto (en el río ~90 % del total)": [
  "condition of Andean Waters to resume its plants; is Mn dissolved (in the river ~90 % of the total)",
  "condição de Águas Andinas para retomar suas plantas; é Mn dissolvido (no rio ~90 % do total)"
 ],
 "capacidad de tratamiento informada; no es norma": [
  "informed treatment capacity; not standard",
  "capacidade de tratamento informada; não é norma"
 ],
 "NSCA Maipo, áreas MP-1 y MP-2 (Mapocho)": [
  "NSCA Maipo, MP-1 and MP-2 areas (Mapocho)",
  "NSCA Maipo, áreas MP-1 e MP-2 (Mapocho)"
 ],
 "norma secundaria ambiental del río; desde la junta San Francisco–Molina": [
  "secondary environmental standard of the river; from the San Francisco–Molina junta",
  "norma secundária ambiental do rio; da junta São Francisco–Molina"
 ],
 "verificado (D.S. 53/2013 art. 5)": [
  "(D.S. 53/2013 art. 5)",
  "verificado (D.S. 53/2013 art. 5)"
 ],
 "Vida acuática (CCME y US EPA)": [
  "Aquatic life (CCME and US EPA)",
  "Vida aquática (CCME e US EPA)"
 ],
 "protección de la vida acuática en agua dulce; referencia extranjera": [
  "protection of aquatic life in freshwater; foreign reference",
  "Protecção da vida aquática em água doce; referência estrangeira"
 ],
 "verificado (NCh409/1.Of2005, Tabla 7)": [
  "verified (NCh409/1.Of2005, Table 7)",
  "verificado (NCh409/1.Of2005, Tabela 7)"
 ],
 "NSCA Maipo, área MP-1 (Mapocho alto)": [
  "NSCA Maipo, MP-1 area (high map)",
  "NSCA Maipo, área MP-1 (Mapocho alto)"
 ],
 "norma secundaria ambiental; junta San Francisco–Molina a junta Arrayán": [
  "environmental secondary standard; San Francisco–Molina board to Arrayán board",
  "norma secundária ambiental; junta São Francisco–Molina a junta Arrayán"
 ],
 "NSCA Maipo, áreas MP-2 y MA-5 (Mapocho bajo y Maipo)": [
  "NSCA Maipo, MP-2 and MA-5 areas (Low Map and Maipo)",
  "NSCA Maipo, áreas MP-2 e MA-5 (Mapocho baixo e Maipo)"
 ],
 "norma secundaria ambiental; del Arrayán al mar": [
  "environmental secondary standard; from Arrayán to the sea",
  "norma secundária ambiental; do Arrayán ao mar"
 ],
 "Caudal en Los Almendros (m³/s)": [
  "Flow at Los Almendros (m³/s)",
  "Caudal en Los Almendros (m³/s)"
 ],
 "Caudal del San Francisco antes de Yerba Loca (m³/s)": [
  "San Francisco flow before Yerba Loca (m³/s)",
  "Caudal del San Francisco antes de Yerba Loca (m³/s)"
 ],
 "Caudal del Yerba Loca (m³/s)": [
  "Yerba Loca flow (m³/s)",
  "Caudal del Yerba Loca (m³/s)"
 ],
 "Multiplicador de la dispersión": [
  "Multiplier scatter",
  "Multiplicador da dispersão"
 ],
 "Factor sobre el caudal de descarga informado (agua neutralizada, 27-11 al 18-12)": [
  "Informed discharge water flow factor (neutralised water, 27-11 to 18-12)",
  "Fator sobre o vazão de descarga informado (água neutralizada, 27-11 a 18-12)"
 ],
 "Factor sobre el caudal de PLS informado (19 y 20-12)": [
  "Factor on the reported water flow of PLS (19 and 20-12)",
  "Fator sobre o vazão do PLS informado (19 e 20-12)"
 ],
 "Pérdida de Cu (1/h)": [
  "Loss of Cu (1/h)",
  "Perda de Cu (1/h)"
 ],
 "Pérdida de Mn (1/h)": [
  "Loss of Mn (1/h)",
  "Perda de Mn (1/h)"
 ],
 "Caudal neutralizado no informado, 25–27-11 (m³/s)": [
  "Unreported neutralised flow rate, 25 ″ 27-11 (m³/s)",
  "Caudal neutralizado no informado, 25–27-11 (m³/s)"
 ],
 "Caudal del rebalse (m³/s)": [
  "Row flow (m³/s)",
  "Caudal del rebalse (m³/s)"
 ],
 "Duración del rebalse (h)": [
  "Length of overflow (h)",
  "Duração do rebalse (h)"
 ],
 "Inicio del rebalse del 25-11 (h desde t0)": [
  "Start of the 25-11 roll (h from t0)",
  "Início do rebalse de 25-11 (h desde t0)"
 ],
 "Fuente residual al 07-12 (m³/s equivalentes de agua neutralizada)": [
  "Residual source at 07-12 (m³/s neutralised water equivalent)",
  "Fuente residual al 07-12 (m³/s equivalentes de agua neutralizada)"
 ],
 "Tiempo de decaimiento de la fuente residual (h)": [
  "Time of decay of residual source (h)",
  "Tempo de decaimento da fonte residual (h)"
 ],
 "Km 21 · Si la toma siguiera abierta, con el agua a 1,0 m/s.": [
  "Km 21 · Assuming an open intake and a flow speed of 1,0 m/s.",
  "Km 21 · Com a captação aberta e a água a 1,0 m/s."
 ],
 "2.700 metros de altitud": [
  "2.700 meters above sea level",
  "2.700 metros de altitude"
 ],
 "2,188 mg/L de manganeso total": [
  "2,188 mg/L of total manganese",
  "2,188 mg/L de manganês total"
 ],
 "Canal": [
  "Canal",
  "Canal"
 ],
 "Pausar": [
  "Pause",
  "Pausar"
 ],
 "Sin ruta": [
  "No route",
  "Sem percurso"
 ],
 "Solo simulación": [
  "Simulation only",
  "Apenas simulação"
 ],
 "Punto seleccionado": [
  "Selected point",
  "Ponto selecionado"
 ],
 "Sin resultados. Prueba con otro nombre.": [
  "No matches. Try a different name.",
  "Nenhum resultado. Tente outro nome."
 ],
 "Simulación hasta el 22 de diciembre de 2026 a las 06:00. Lecturas preliminares de la DGA hasta las 10:44 del mismo día. Muestras entregadas a la SMA hasta el 20 de diciembre de 2026. Histórico de la DGA hasta el 22 de diciembre de 2025. Trazado del río © colaboradores de OpenStreetMap.": [
  "Simulation through December 22, 2026 at 06:00. Preliminary DGA readings through 10:44 that day. Samples submitted to the SMA through December 20, 2026. Historical DGA data through December 22, 2025. River course © OpenStreetMap contributors.",
  "Simulação até as 06:00 de 22 de dezembro de 2026. Leituras preliminares da DGA até as 10:44 do mesmo dia. Amostras entregues à SMA até 20 de dezembro de 2026. Dados históricos da DGA até 22 de dezembro de 2025. Traçado do rio © colaboradores do OpenStreetMap."
 ],
 "Tramo final del Maipo": [
  "Lower Maipo",
  "Trecho final do Maipo"
 ],
 "Los 334.000 m³ que la empresa informó hasta las 14:00 del 20 de diciembre llenarían unas 134 piscinas de 2.500 m³ cada una. La estimación de las últimas horas se explica en Cronología.": [
  "The 334.000 m³ reported through 14:00 on December 20 would fill about 134 pools of 2.500 m³ each. The timeline explains the estimate for the remaining hours.",
  "Os 334.000 m³ declarados até as 14:00 de 20 de dezembro encheriam cerca de 134 piscinas de 2.500 m³ cada. A cronologia explica a estimativa das horas restantes."
 ],
 "El día 19, desde la medianoche hasta las 14:00, la empresa informó un promedio de 608 L/s. Entre las 14:00 del 19 y las 14:00 del 20, informó otros 41.026 m³, unos 475 L/s en promedio.": [
  "On December 19, the company reported an average of 608 L/s from midnight to 14:00. From 14:00 that day to 14:00 on December 20, it reported a further 41.026 m³, about 475 L/s on average.",
  "Em 19 de dezembro, a empresa informou uma média de 608 L/s entre a meia-noite e as 14:00. Das 14:00 do dia 19 às 14:00 do dia 20, informou mais 41.026 m³, em média 475 L/s."
 ],
 "Entre las 14:00 y las 23:51 del día 20, el modelo parte del último caudal informado (451 L/s) y lo hace bajar en línea recta hasta el 30 % al detenerse la descarga. En la simulación representativa, la solución ácida se multiplica por 0,66 y el agua neutralizada por 1,86. Así estima unos 8.840 m³ de solución ácida y agua neutralizada para ese intervalo, un promedio de 249 L/s. La empresa no publicó un balance de esas horas en los documentos consultados.": ["For December 20 from 14:00 to 23:51, the model starts from the last reported rate (451 L/s) and lowers it in a straight line to 30 % when the discharge stops. In the representative simulation, the acidic solution is multiplied by 0,66 and the neutralized water by 1,86. This gives an estimated 8.840 m³ of acidic solution and neutralized water for those hours, an average of 249 L/s. The documents reviewed contain no company figures for those hours.", "Entre as 14:00 e as 23:51 do dia 20, o modelo parte da última vazão informada (451 L/s) e a reduz em linha reta até 30 % quando o despejo para. Na simulação representativa, a solução ácida é multiplicada por 0,66 e a água neutralizada por 1,86. Assim, estima cerca de 8.840 m³ de solução ácida e água neutralizada para esse intervalo, uma média de 249 L/s. Os documentos consultados não trazem um balanço da empresa para essas horas."],
 "Entre el 25 y el 27 de noviembre, el modelo estima un aporte de 40.200 m³, incluido el primer derrame, según la mediana de las simulaciones. Desde el 7 de diciembre, el modelo estima otro aporte equivalente a 40.000 m³. Podría deberse a filtraciones o a manganeso que volvió al agua desde el lecho. Por eso no se puede sumar todo ese volumen a los 334.000 m³ declarados y atribuirlo a nuevos vertidos. Las barras muestran la simulación representativa, la más parecida a la mediana.": ["The median simulation estimates an input of 40.200 m³ from November 25 to 27, including the first spill. From December 7 onward the estimated input is equivalent to a further 40.000 m³. Seepage or manganese released from the riverbed may account for part of it. Adding all of it to the reported 334.000 m³ would overstate the evidence for new discharges. The bars show the representative simulation, the one closest to the median.", "A mediana das simulações estima um aporte de 40.200 m³ de 25 a 27 de novembro, incluindo o primeiro derrame. A partir de 7 de dezembro, estima-se um aporte equivalente a 40.000 m³. Pode vir de infiltrações ou do manganês liberado pelo leito. Não se pode somar tudo aos 334.000 m³ declarados e atribuir a diferença a novos lançamentos. As barras mostram a simulação representativa, a mais parecida com a mediana."],
 "El modelo de transporte supone un cauce uniforme con velocidad constante y dispersión longitudinal supuesta de 5 m²/s. Para una distancia x en metros y un tiempo t en segundos, σ² = σ₀² + 2Dt y C = C₀(σ₀/σ) exp[−(x − vt)²/(2σ²)]. El ancho inicial σ₀ equivale al 6 % del tramo, con un máximo de 100 m. La concentración representa el aporte hipotético sobre un fondo de cero.": [
  "The model assumes a uniform canal, constant velocity and longitudinal dispersion of 5 m²/s. For distance x in meters and time t in seconds, σ² = σ₀² + 2Dt and C = C₀(σ₀/σ) exp[−(x − vt)²/(2σ²)]. The initial width σ₀ is 6% of the reach, capped at 100 m. Background concentration is assumed to be zero.",
  "O modelo supõe um canal uniforme, velocidade constante e dispersão longitudinal de 5 m²/s. Para distância x em metros e tempo t em segundos, σ² = σ₀² + 2Dt e C = C₀(σ₀/σ) exp[−(x − vt)²/(2σ²)]. A largura inicial σ₀ é 6% do trecho, limitada a 100 m. A concentração de fundo é considerada zero."
 ],
 "Km 21 · Se desconoce cuánto manganeso quedó tras el cierre.": [
  "Km 21 · Manganese levels after closure are unknown.",
  "Km 21 · Não se sabe quanto manganês restou após o fechamento."
 ],
 "También hay diferencias en las cifras del primer derrame. La empresa estimó primero que se vertieron 5.600 m³ y después, entre 6.500 y 8.500 m³. Los 334.000 m³ que figuran en el resumen corresponden a todo el período que cubre el balance de la empresa.": ["Estimates for the first spill differ. The company first estimated 5.600 m³ and later 6.500 to 8.500 m³. The 334.000 m³ in the overview cover the full reporting period.", "As estimativas do primeiro vazamento diferem. A empresa estimou primeiro 5.600 m³ e depois entre 6.500 e 8.500 m³. Os 334.000 m³ do resumo abrangem todo o período informado pela empresa."],
 "Entre el 11 y el 13, Sernageomin detectó un desborde de 450 m³ en una canaleta hacia la quebrada Valenzuela. La rotura de una tubería en el túnel Dolores provocó otro derrame de 216 m³.": [
  "Between the 11th and 13th, Sernageomin found a 450 m³ overflow toward the Valenzuela ravine. A pipe rupture in the Dolores tunnel caused another 216 m³ spill.",
  "Entre os dias 11 e 13, o Sernageomin detectou um transbordamento de 450 m³ em direção à quebrada Valenzuela. Uma tubulação rompida no túnel Dolores causou outro vazamento de 216 m³."
 ],
 "En Junta Molina, la muestra de las 10:06 registró 95,25 mg/L de manganeso total. La empresa informó que entre las 14:00 del 19 y las 14:00 del 20 se vertieron 41.026 m³, en su mayoría solución ácida sin neutralizar. Según informó Anglo American al día siguiente, las descargas al estero cesaron a las 23:51. La SMA constató unos 10 L/s la mañana del 21 de diciembre. La Armada tomó muestras en el mar y el Gobierno Regional de Valparaíso inició el muestreo del bajo Maipo.": ["At Junta Molina, the 10:06 sample contained 95,25 mg/L of total manganese. The company reported 41.026 m³ from 14:00 on the 19th to 14:00 on the 20th, mostly untreated acidic solution. The next day Anglo American said discharges stopped at 23:51. The SMA observed about 10 L/s on the morning of December 21. The Navy sampled the ocean and the Valparaíso regional government began sampling the lower Maipo.", "Em Junta Molina, a amostra das 10:06 continha 95,25 mg/L de manganês total. A empresa informou 41.026 m³ entre as 14:00 do dia 19 e as 14:00 do dia 20, principalmente solução ácida sem neutralização. No dia seguinte, a Anglo American informou que os lançamentos cessaram às 23:51. A SMA constatou cerca de 10 L/s na manhã de 21 de dezembro. A Marinha coletou amostras no mar e o Governo Regional de Valparaíso iniciou a amostragem no baixo Maipo."],
 "904 trazados con código de cuenca 057. La pertenencia a la cuenca no implica exposición al derrame.": [
  "904 routes in basin 057. Being in the basin does not establish exposure to the spill.",
  "904 traçados da bacia 057. Estar na bacia não comprova exposição ao vazamento."
 ]
};
// Textos de la revisión del 22 de diciembre de 2026.
Object.assign(dic,{
"El máximo de manganeso disuelto en Junta Molina fue de 86,7 mg/L. Ese valor igualó o superó el de 12 de los 17 ensayos. Para saber qué ocurrió con las especies del río se necesitan observaciones en terreno.":["The maximum dissolved manganese at Junta Molina was 86,7 mg/L. That value equaled or exceeded those of 12 of the 17 tests. Field observations are needed to know what happened to river species.","O máximo de manganês dissolvido em Junta Molina foi de 86,7 mg/L. Esse valor igualou ou superou o de 12 dos 17 ensaios. Para saber o que aconteceu com as espécies do rio são necessárias observações em campo."],
 ". La velocidad se obtiene al dividir ese caudal por la sección supuesta. Se desconoce el caudal real durante el derrame.": [
  ". The speed is obtained by dividing that flow by the assumed cross section. The actual flow during the spill is unknown.",
  ". A velocidade é obtida ao dividir essa vazão pela seção suposta. Desconhece-se a vazão real durante o derrame."
 ],
 ". Por eso ese primer frente se atrasó 7 horas en todo el recorrido. El resto de la simulación no cambió.": [
  ". The first front was therefore delayed by 7 hours along the whole route. The rest of the simulation did not change.",
  ". Por isso, essa primeira frente foi atrasada em 7 horas em todo o percurso. O restante da simulação não mudou."
 ],
 "100 % de 74": [
  "100% of 74",
  "100% de 74"
 ],
 "Curva de sensibilidad de especies al manganeso y concentración en el punto elegido": [
  "Species sensitivity curve for manganese and concentration at the selected location",
  "Curva de sensibilidade das espécies ao manganês e concentração no ponto escolhido"
 ],
 "Al inicio del canal": [
  "At the canal inlet",
  "No início do canal"
 ],
 "Al final": [
  "At the outlet",
  "No fim"
 ],
 "Antes de usar estas cifras.": [
  "Before using these figures.",
  "Antes de usar estes números."
 ],
 "Cada barra cubre 24 horas, desde las 14:00 de un día hasta las 14:00 del siguiente, porque así viene el balance de la empresa. La tabla muestra a qué hora ocurrió cada descarga.": [
  "Each bar covers 24 hours, from 14:00 on one day to 14:00 on the next, as in the company balance. The table shows the time of each discharge.",
  "Cada barra cobre 24 horas, das 14:00 de um dia até as 14:00 do seguinte, como no balanço da empresa. A tabela mostra a hora de cada despejo."
 ],
 "Cada barra indica qué porcentaje de las muestras quedó fuera de los límites de la norma chilena de riego (NCh 1333). Para evaluar el efecto sobre los cultivos, falta saber cuánta agua del río llegó a cada predio y cuánto metal absorbieron las plantas. Varios de estos límites ya se superaban antes del derrame.": [
  "Each bar shows the percentage of samples outside the limits of the Chilean irrigation standard (NCh 1333). To assess the effect on crops, we would need to know how much river water reached each farm and how much metal the plants absorbed. Several of these limits were already exceeded before the spill.",
  "Cada barra mostra a porcentagem de amostras fora dos limites da norma chilena de irrigação (NCh 1333). Para avaliar o efeito nas culturas, falta saber quanta água do rio chegou a cada propriedade e quanto metal as plantas absorveram. Vários desses limites já eram superados antes do derrame."
 ],
 "Cada punto representa una especie y la concentración a la que se observó un efecto en el laboratorio. Las dos curvas permiten ver cuánto cambia la estimación al usar distintos modelos. La línea naranja señala el nivel de manganeso disuelto en el lugar elegido.": [
  "Each point represents a species and the concentration at which an effect was observed in the laboratory. The two curves show how much the estimate changes with different models. The orange line marks the dissolved manganese level at the selected location.",
  "Cada ponto representa uma espécie e a concentração em que se observou um efeito no laboratório. As duas curvas mostram quanto a estimativa muda com modelos diferentes. A linha laranja marca o nível de manganês dissolvido no local escolhido."
 ],
 "Comenzó": [
  "Started",
  "Começou"
 ],
 "Terminó": [
  "Ended",
  "Terminou"
 ],
 "Qué ocurrió": [
  "What happened",
  "O que aconteceu"
 ],
 "Caudal (L/s)": [
  "Flow (L/s)",
  "Vazão (L/s)"
 ],
 "Comparan el agua del río con ensayos de laboratorio y con normas. Para saber si murieron peces, si se dañaron cultivos o si alguien se enfermó se necesitan muestras de organismos, suelos, alimentos y personas.": [
  "They compare river water with laboratory tests and standards. Samples from organisms, soils, food and people are needed to know whether fish died, crops were damaged or anyone became ill.",
  "Eles comparam a água do rio com ensaios de laboratório e com normas. Para saber se peixes morreram, se culturas foram danificadas ou se alguém adoeceu, são necessárias amostras de organismos, solos, alimentos e pessoas."
 ],
 "Con agua de otra fuente": [
  "Water from another source",
  "Com água de outra fonte"
 ],
 "Con agua del recorrido del derrame": [
  "Water from the spill route",
  "Com água do percurso do derrame"
 ],
 "Conviene leer con cautela las muestras del 20 de diciembre.": [
  "The December 20 samples should be read with caution.",
  "Convém ler com cautela as amostras de 20 de dezembro."
 ],
 "De las 145 mediciones de manganeso, 132 quedaron dentro del rango probable, que suma el error del modelo a la dispersión de las simulaciones (91 %). En el 90 % central de las simulaciones, sin esa ampliación, quedan 95 (66 %).": ["Of the 145 manganese measurements, 132 fell within the likely range, which adds the model error to the spread of the simulations (91 %). Without that widening, the central 90 % of the simulations holds 95 (66 %).", "Das 145 medições de manganês, 132 ficaram dentro da faixa provável, que soma o erro do modelo à dispersão das simulações (91 %). Sem essa ampliação, os 90 % centrais das simulações incluem 95 (66 %)."],
 "Descarga de 48 h": [
  "48 h discharge",
  "Despejo de 48 h"
 ],
 "Entrada de solo 11 min": [
  "Inflow of only 11 min",
  "Entrada de apenas 11 min"
 ],
 "Descarga desde los diques de contención": [
  "Discharge from the containment dikes",
  "Despejo dos diques de contenção"
 ],
 "Después de Junta Molina, en el kilómetro 29, la serie de la SMA no tiene muestras para comprobar lo que calcula el modelo. Estas estimaciones no sirven para decidir si el agua se puede beber, usar para regar o para bañarse. Para eso hay que seguir las indicaciones de las autoridades.": [
  "Beyond Junta Molina, at kilometer 29, the SMA series has no samples to check what the model calculates. These estimates cannot be used to decide whether the water is safe to drink, irrigate with or bathe in. Follow the instructions of the authorities for that.",
  "Depois de Junta Molina, no quilômetro 29, a série da SMA não tem amostras para verificar o que o modelo calcula. Estas estimativas não servem para decidir se a água pode ser bebida, usada na irrigação ou no banho. Para isso, é preciso seguir as orientações das autoridades."
 ],
 "El 19 de diciembre, la conductividad subió en Los Almendros cerca de las 08:00. El modelo muestra esa subida unas dos horas después.": [
  "On December 19, conductivity rose at Los Almendros at about 08:00. The model shows that rise about two hours later.",
  "Em 19 de dezembro, a condutividade subiu em Los Almendros por volta das 08:00. O modelo mostra essa subida cerca de duas horas depois."
 ],
 "El agua tarda en bajar. Según el modelo, el máximo pasó por Junta Molina unas 9 horas después que por Túnel Ortiga, y por la junta con el Maipo, unas 34 horas después.": [
  "Water takes time to travel downstream. In the model, the peak passed Junta Molina about 9 hours after Túnel Ortiga, and the Maipo junction about 34 hours after.",
  "A água demora a descer. Segundo o modelo, o máximo passou por Junta Molina cerca de 9 horas depois de Túnel Ortiga, e pela junção com o Maipo, cerca de 34 horas depois."
 ],
 "El círculo muestra cuánto avanza el agua que entra al inicio del tramo. El cálculo empieza en el extremo del tramo dibujado, a la hora cero del ejercicio. Ese reloj es independiente de la fecha del derrame.": [
  "The circle shows how far the water entering at the start of the section has traveled. The calculation starts at the end of the drawn section, at hour zero of the exercise. That clock does not depend on the date of the spill.",
  "O círculo mostra quanto avança a água que entra no início do trecho. O cálculo começa na ponta do trecho desenhado, na hora zero do exercício. Esse relógio não depende da data do derrame."
 ],
 "El extremo más próximo a la bocatoma sirve de referencia para el inicio.": [
  "The end closest to the intake is used as the starting point.",
  "A ponta mais próxima da captação serve de referência para o início."
 ],
 "El manganeso disuelto fue cerca de un tercio del total, muy por debajo de lo habitual.": [
  "Dissolved manganese was about one third of the total, far below the usual share.",
  "O manganês dissolvido foi cerca de um terço do total, muito abaixo do habitual."
 ],
 "El mapa es una simulación.": [
  "The map is a simulation.",
  "O mapa é uma simulação."
 ],
 "El modelo es menos preciso de lo que muestran sus gráficos.": [
  "The model is less precise than its charts suggest.",
  "O modelo é menos preciso do que seus gráficos mostram."
 ],
 "El modelo estima la concentración de manganeso en 13 puntos. Para ajustar los parámetros se excluyeron las muestras de Junta Molina porque en la confluencia el agua aún no se ha mezclado por completo. En Los Almendros se usó una estimación a partir de la conductividad. Para asignar un color a los tramos intermedios, se interpolan las concentraciones en una escala logarítmica y se descuenta el tiempo que tarda el agua entre un punto y otro. Así el color avanza con el agua y no aparece antes de que llegue.": [
  "The model estimates manganese concentrations at 13 locations. Junta Molina samples were excluded from the calibration because the water has not fully mixed at the confluence. At Los Almendros, an estimate based on conductivity was used. Colors between locations come from a logarithmic interpolation that accounts for the travel time of the water. The color therefore moves with the water and does not appear before it arrives.",
  "O modelo estima a concentração de manganês em 13 pontos. As amostras de Junta Molina foram excluídas do ajuste porque, na confluência, a água ainda não se misturou por completo. Em Los Almendros usou-se uma estimativa a partir da condutividade. Para colorir os trechos intermediários, as concentrações são interpoladas em escala logarítmica e se desconta o tempo que a água leva entre um ponto e outro. Assim, a cor avança com a água e não aparece antes de ela chegar."
 ],
 "El modelo estima que unas 209 toneladas de manganeso quedaron retenidas en el cauce aguas arriba de Junta Molina. Es la mediana de las 100 simulaciones, con un rango de 18,5 a 513,2 toneladas. La cifra incluye el episodio del 19 y 20 de diciembre. Para comprobarla harían falta muestras del sedimento. Una crecida o un nuevo vertido cambiarían las proyecciones.": [
  "The model estimates that about 209 tonnes of manganese were retained in the riverbed upstream of Junta Molina. This is the median of the 100 simulations, with a range of 18,5 to 513,2 tonnes. The figure includes the December 19 and 20 episode. Sediment samples would be needed to check it. A flood or a new discharge would change the projections.",
  "O modelo estima que cerca de 209 toneladas de manganês ficaram retidas no leito a montante de Junta Molina. É a mediana das 100 simulações, com uma faixa de 18,5 a 513,2 toneladas. O número inclui o episódio de 19 e 20 de dezembro. Seriam necessárias amostras de sedimento para verificá-lo. Uma cheia ou um novo despejo mudariam as projeções."
 ],
 "El modelo estima que unas 171 toneladas de manganeso quedaron retenidas en el cauce aguas arriba de Junta Molina, un 24 % de lo descargado. La cifra incluye el episodio del 19 y 20 de diciembre. Para comprobarla harían falta muestras del sedimento. Una crecida o un nuevo vertido cambiarían las proyecciones.": ["The model estimates that about 171 tonnes of manganese were retained in the riverbed upstream of Junta Molina, 24% of what was discharged. The figure includes the December 19 and 20 episode. Sediment samples would be needed to check it. A flood or a new discharge would change the projections.", "O modelo estima que cerca de 171 toneladas de manganês ficaram retidas no leito a montante de Junta Molina, 24% do que foi despejado. O número inclui o episódio de 19 e 20 de dezembro. Seriam necessárias amostras de sedimento para verificá-lo. Uma cheia ou um novo despejo mudariam as projeções."],
 "El modelo mueve el agua más lento que lo medido.": [
  "The model moves the water more slowly than measured.",
  "O modelo move a água mais devagar do que o medido."
 ],
 "El modelo supone cuánto se vertió entre las 14:00 y las 23:51 del 20 de diciembre. Los máximos simulados dependen de ese supuesto.": [
  "The model assumes how much was discharged between 14:00 and 23:51 on December 20. The simulated peaks depend on that assumption.",
  "O modelo supõe quanto foi despejado entre as 14:00 e as 23:51 de 20 de dezembro. Os máximos simulados dependem dessa hipótese."
 ],
 "El modelo no usa el mismo volumen que el informado.": [
  "The model does not use the same volume as reported.",
  "O modelo não usa o mesmo volume que o informado."
 ],
 "Para acercarse a las concentraciones medidas, la simulación representativa multiplica por 1,86 el caudal de agua neutralizada que informó la empresa y por 0,66 el de solución ácida. Así trabaja con unos 536.000 m³ en vez de los 334.000 m³ informados. Esa diferencia no demuestra que se haya vertido más o menos agua que la informada. También puede significar que el agua no llevaba la concentración de manganeso supuesta.": ["To approach the measured concentrations, the representative simulation multiplies the neutralized-water flow reported by the company by 1,86 and the acidic-solution flow by 0,66. It therefore works with about 536.000 m³ instead of the 334.000 m³ reported. That difference does not prove that more or less water was discharged than reported. It could also mean that the water did not carry the assumed manganese concentration.", "Para se aproximar das concentrações medidas, a simulação representativa multiplica por 1,86 a vazão de água neutralizada informada pela empresa e por 0,66 a de solução ácida. Assim, trabalha com cerca de 536.000 m³ em vez dos 334.000 m³ informados. Essa diferença não demonstra que se tenha despejado mais ou menos água do que a informada. Também pode significar que a água não levava a concentração de manganês suposta."],
 "El máximo simulado podría ser demasiado alto.": [
  "The simulated peak may be too high.",
  "O máximo simulado pode ser alto demais."
 ],
 "Entre las 14:00 y las 23:51 del 20 de diciembre no hay balance de la empresa y el modelo supone una descarga de 979 L/s. Con ese supuesto calcula en Los Almendros un promedio de 51,1 mg/L desde las 17:00 del día 20 hasta las 10:00 del 21. A partir de la conductividad que midió la DGA se estiman 19,6 mg/L para las mismas horas. Los máximos que aparecen después en Las Mercedes, el Maipo y el mar dependen de ese supuesto.": [
  "There is no company balance between 14:00 and 23:51 on December 20, and the model assumes a discharge of 979 L/s. With that assumption it calculates an average of 51,1 mg/L at Los Almendros from 17:00 on the 20th to 10:00 on the 21st. The conductivity measured by the DGA gives an estimate of 19,6 mg/L for the same hours. The later peaks at Las Mercedes, the Maipo and the sea depend on that assumption.",
  "Entre as 14:00 e as 23:51 de 20 de dezembro não há balanço da empresa e o modelo supõe um despejo de 979 L/s. Com essa hipótese, calcula em Los Almendros uma média de 51,1 mg/L das 17:00 do dia 20 até as 10:00 do dia 21. A partir da condutividade medida pela DGA, estimam-se 19,6 mg/L para as mesmas horas. Os máximos que aparecem depois em Las Mercedes, no Maipo e no mar dependem dessa hipótese."
 ],
 "El máximo simulado viene de las horas sin balance de la empresa. La conductividad que midió la DGA sugiere un valor menor.": [
  "The simulated peak comes from the hours without a company balance. The conductivity measured by the DGA suggests a lower value.",
  "O máximo simulado vem das horas sem balanço da empresa. A condutividade medida pela DGA sugere um valor menor."
 ],
 "El promedio usa el manganeso disuelto que midió el laboratorio y, si falta en una muestra, el 89 % del total. Los ensayos duraron entre 72 horas y 12 días, mientras que el promedio del río abarca 25 días. Esa diferencia impide saber, solo con estas cifras, si las plantas del río sufrieron los mismos efectos. Los ensayos provienen del Consejo Canadiense de Ministros del Medio Ambiente (CCME, 2019).": [
  "The average uses the dissolved manganese measured by the laboratory or, where a sample lacks it, 89% of the total. The tests lasted between 72 hours and 12 days, while the river average covers 25 days. Because of that difference, these figures alone cannot show whether river plants suffered the same effects. The tests come from the Canadian Council of Ministers of the Environment (CCME, 2019).",
  "A média usa o manganês dissolvido medido pelo laboratório e, se faltar em uma amostra, 89% do total. Os ensaios duraram entre 72 horas e 12 dias, enquanto a média do rio cobre 25 dias. Essa diferença impede saber, só com estes números, se as plantas do rio sofreram os mesmos efeitos. Os ensaios são do Conselho Canadense de Ministros do Meio Ambiente (CCME, 2019)."
 ],
 "El ritmo de descenso se calculó con 11 días de mediciones, del 8 al 18 de diciembre. En ninguno de los cuatro puntos se puede descartar que la concentración se mantenga estable. Hacen falta muestras posteriores al 20 de diciembre para saber a qué ritmo baja el manganeso tras la última descarga.": [
  "The rate of decline was calculated from 11 days of measurements, from the 8 to the 18 of December. At none of the four locations can a stable concentration be ruled out. Samples taken after the 20 of December are needed to know how fast manganese declines after the last discharge.",
  "O ritmo de queda foi calculado com 11 dias de medições, de 8 a 18 de dezembro. Em nenhum dos quatro pontos se pode descartar que a concentração se mantenha estável. Faltam amostras posteriores a 20 de dezembro para saber em que ritmo o manganês diminui após o último despejo."
 ],
 "En 35 días quedaría un 20 % por encima del nivel previo. Rango de 0 a 57 días": [
  "In 35 days it would be 20% above the previous level. Range of 0 to 57 days",
  "Em 35 dias ficaria 20% acima do nível anterior. Faixa de 0 a 57 dias"
 ],
 "En cada canal puedes ver cuánto tardaría el agua en recorrerlo. En los que toman agua del recorrido del derrame también se estiman nueve metales.": [
  "For each canal you can see how long water would take to travel through it. Nine metals are also estimated for canals that draw water from the spill route.",
  "Em cada canal você pode ver quanto a água demoraria para percorrê-lo. Nos que captam água do percurso do derrame também se estimam nove metais."
 ],
 "En los 107 puntos con una ruta desde la toma se calcula por separado cuánto manganeso total habría llegado desde el río si la toma hubiera seguido abierta. Se aplica a toda la ruta la velocidad estimada para el tramo de destino y se desplaza la serie del río por el tiempo de viaje, sin pérdidas ni mezcla. La tabla de nueve metales usa otro escenario, con las concentraciones de Junta Molina al comienzo de cada tramo.": [
  "For the 107 locations with a route from the intake, a separate calculation shows how much total manganese would have arrived from the river if the intake had stayed open. The speed estimated for the destination section is applied to the whole route and the river series is shifted by the travel time, without losses or mixing. The table of nine metals uses another scenario, with Junta Molina concentrations at the start of each section.",
  "Nos 107 pontos com uma rota desde a captação, calcula-se à parte quanto manganês total teria chegado do rio se a captação tivesse continuado aberta. Aplica-se a toda a rota a velocidade estimada para o trecho de destino e a série do rio é deslocada pelo tempo de viagem, sem perdas nem mistura. A tabela de nove metais usa outro cenário, com as concentrações de Junta Molina no início de cada trecho."
 ],
 "En los documentos consultados no hay muestras de laboratorio posteriores al 20 de diciembre. Estos plazos son un ejercicio y pueden cambiar cuando se publiquen nuevas mediciones.": [
  "The documents consulted contain no laboratory samples after December 20. These time frames are an exercise and may change when new measurements are published.",
  "Nos documentos consultados não há amostras de laboratório posteriores a 20 de dezembro. Estes prazos são um exercício e podem mudar quando forem publicadas novas medições."
 ],
 "Es el volumen que la empresa informó hasta las 14:00 del 20 de diciembre. No incluye el primer derrame, del 25 de noviembre, ni las últimas horas del día 20.": [
  "This is the volume reported by the company up to 14:00 on December 20. It does not include the first spill, on November 25, or the last hours of the 20th.",
  "É o volume que a empresa informou até as 14:00 de 20 de dezembro. Não inclui o primeiro derrame, de 25 de novembro, nem as últimas horas do dia 20."
 ],
 "Todas las muestras de Junta Molina superaron los 0,20 mg/L. También los superaban las 74 muestras anteriores al derrame, así que lo que cambió fue la cantidad de manganeso.": [
  "All Junta Molina samples exceeded 0,20 mg/L. The 74 samples taken before the spill also exceeded it, so what changed was the amount of manganese.",
  "Todas as amostras de Junta Molina superaram 0,20 mg/L. As 74 amostras anteriores ao derrame também superavam esse valor, portanto o que mudou foi a quantidade de manganês."
 ],
 "Es un trabajo académico.": [
  "This is academic work.",
  "É um trabalho acadêmico."
 ],
 "Ese día el manganeso disuelto fue entre el 31 % y el 35 % del total en los cuatro puntos del río. Lo habitual durante el derrame era cerca del 90 %. Los datos publicados no explican la diferencia, así que habría que revisar los informes de laboratorio antes de sacar conclusiones con esos valores.": [
  "On that day dissolved manganese was between 31% and 35% of the total at the four river locations. The usual share during the spill was about 90%. The published data do not explain the difference, so the laboratory reports should be checked before drawing conclusions from those values.",
  "Nesse dia, o manganês dissolvido ficou entre 31% e 35% do total nos quatro pontos do rio. O habitual durante o derrame era cerca de 90%. Os dados publicados não explicam a diferença, por isso seria preciso revisar os laudos de laboratório antes de tirar conclusões com esses valores."
 ],
 "Esos resultados son ejercicios y no confirman que el agua contaminada haya llegado.": [
  "Those results are exercises and do not confirm that contaminated water arrived.",
  "Esses resultados são exercícios e não confirmam que a água contaminada tenha chegado."
 ],
 "Especies potencialmente afectadas por el máximo": [
  "Species potentially affected by the maximum",
  "Espécies potencialmente afetadas pelo máximo"
 ],
 "Este mapa muestra cuánto manganeso habría tenido el río en cada momento, desde la mina Los Bronces hasta el mar. Los valores los calcula un modelo, no son mediciones. Elige una fecha y una hora para ver cómo cambia. El color de cada tramo indica la concentración y las barras sobre la línea de tiempo muestran cuándo hubo descargas.": [
  "This map shows how much manganese the river would have carried at each moment, from the Los Bronces mine to the sea. The values are calculated by a model and are not measurements. Choose a date and time to see how it changes. The color of each section shows the concentration and the bars above the timeline show when there were discharges.",
  "Este mapa mostra quanto manganês o rio teria tido em cada momento, da mina Los Bronces até o mar. Os valores são calculados por um modelo, não são medições. Escolha uma data e uma hora para ver como muda. A cor de cada trecho indica a concentração e as barras sobre a linha do tempo mostram quando houve despejos."
 ],
 "Estimación con la conductividad de la DGA": [
  "Estimate based on DGA conductivity",
  "Estimativa com a condutividade da DGA"
 ],
 "Estimada por el modelo": [
  "Estimated by the model",
  "Estimado pelo modelo"
 ],
 "Informada por la empresa": [
  "Reported by the company",
  "Informado pela empresa"
 ],
 "Supuesta, sin balance": [
  "Assumed, no balance",
  "Suposto, sem balanço"
 ],
 "Descargas al estero": [
  "Discharges into the creek",
  "Despejos no riacho"
 ],
 "Descargas al estero San Francisco": [
  "Discharges into San Francisco Creek",
  "Despejos no riacho San Francisco"
 ],
 "Estos resultados no demuestran daños.": [
  "These results do not prove damage.",
  "Estes resultados não demonstram danos."
 ],
 "Falla de bombas": [
  "Pump failure",
  "Falha de bombas"
 ],
 "Falta confirmar el punto de partida.": [
  "The starting point still needs to be confirmed.",
  "Falta confirmar o ponto de partida."
 ],
 "Falta el balance de las últimas horas.": [
  "The balance for the last hours is missing.",
  "Falta o balanço das últimas horas."
 ],
 "Filtración de agua neutralizada": [
  "Neutralized water leak",
  "Vazamento de água neutralizada"
 ],
 "Agua neutralizada": [
  "Neutralized water",
  "Água neutralizada"
 ],
 "Descarga menor": [
  "Minor discharge",
  "Despejo menor"
 ],
 "Fuera del límite antes del derrame": [
  "Outside the limit before the spill",
  "Fora do limite antes do derrame"
 ],
 "Hora de cada descarga": [
  "Time of each discharge",
  "Hora de cada despejo"
 ],
 "La calibración del modelo lo ubicaba el 24 de noviembre a las 20:15. El rebalse comenzó en la madrugada del 25,": [
  "The model calibration placed it on the 24 of November at 20:15. The overflow began early on the 25th,",
  "A calibração do modelo o situava em 24 de novembro às 20:15. O transbordamento começou na madrugada do dia 25,"
 ],
 "poco más de una hora después de la falla eléctrica de las 02:24": [
  "a little over an hour after the 02:24 power failure",
  "pouco mais de uma hora depois da falha elétrica das 02:24"
 ],
 "La descarga del 19 y 20 de diciembre duró casi 48 horas, más de lo que tarda el agua en recorrer cualquiera de estos canales. Por eso el final del canal alcanzaría la misma concentración que la entrada. Si el agua contaminada entrara solo unos minutos, la mezcla la reduciría. Los valores están en mg/L.": [
  "The discharge of December 19 and 20 lasted almost 48 hours, longer than water takes to travel through any of these canals. The outlet would therefore reach the same concentration as the inlet. If contaminated water entered for only a few minutes, mixing would lower it. Values are in mg/L.",
  "O despejo de 19 e 20 de dezembro durou quase 48 horas, mais do que a água demora para percorrer qualquer um destes canais. Por isso, o fim do canal atingiria a mesma concentração da entrada. Se a água contaminada entrasse só por alguns minutos, a mistura a reduziria. Os valores estão em mg/L."
 ],
 "La hora del primer derrame se corrigió.": [
  "The time of the first spill was corrected.",
  "A hora do primeiro derrame foi corrigida."
 ],
 "La incertidumbre es mayor que la que se muestra.": [
  "Uncertainty is greater than shown.",
  "A incerteza é maior do que a mostrada."
 ],
 "La línea continua muestra el manganeso del río a la hora indicada. Los canales en violeta toman agua del San Francisco, del Mapocho o de la tercera sección del Maipo. Los canales en gris tienen otra fuente según el catastro. El círculo muestra cuánto avanza el agua que entra al canal.": [
  "The solid line shows river manganese at the time indicated. Violet canals draw water from the San Francisco, the Mapocho or the third section of the Maipo. Gray canals have another source according to the registry. The circle shows how far the water entering the canal travels.",
  "A linha contínua mostra o manganês do rio na hora indicada. Os canais em violeta captam água do San Francisco, do Mapocho ou da terceira seção do Maipo. Os canais em cinza têm outra fonte segundo o cadastro. O círculo mostra quanto avança a água que entra no canal."
 ],
 "Los canales en violeta toman agua del San Francisco, del Mapocho o de la tercera sección del Maipo. Los canales en gris tienen otra fuente según el catastro. El círculo muestra cuánto avanza el agua que entra al canal.": [
  "Violet canals draw water from the San Francisco, the Mapocho or the third section of the Maipo. Gray canals have another source according to the registry. The circle shows how far the water entering the canal travels.",
  "Os canais em violeta captam água do San Francisco, do Mapocho ou da terceira seção do Maipo. Os canais em cinza têm outra fonte segundo o cadastro. O círculo mostra quanto avança a água que entra no canal."
 ],
 "La línea de tiempo muestra la hora que informó la empresa. El modelo usa el promedio de 24 horas del balance, de 14:00 a 14:00.": [
  "The timeline shows the time reported by the company. The model uses the 24 hour average from the balance, from 14:00 to 14:00.",
  "A linha do tempo mostra a hora informada pela empresa. O modelo usa a média de 24 horas do balanço, das 14:00 às 14:00."
 ],
 "La proyección parte del valor simulado para el 22 de diciembre a las 06:00 y usa el ritmo de descenso observado entre el 8 y el 18 de diciembre. Esos 11 días de mediciones no bastan para establecer un plazo fiable de recuperación.": [
  "The projection starts from the value simulated for the 22 of December at 06:00 and uses the rate of decline observed between the 8 and the 18 of December. Those 11 days of measurements are not enough to establish a reliable recovery time.",
  "A projeção parte do valor simulado para 22 de dezembro às 06:00 e usa o ritmo de queda observado entre 8 e 18 de dezembro. Esses 11 dias de medições não bastam para estabelecer um prazo confiável de recuperação."
 ],
 "La serie principal la entregó la propia empresa.": [
  "The main series was provided by the company itself.",
  "A série principal foi entregue pela própria empresa."
 ],
 "La tabla incluye las muestras tomadas desde el 25 de noviembre. Cuando hay un límite máximo, la tabla muestra el resultado de dividir la medición más alta por ese límite. Para saber cuánto cambió el río, también se indica qué parte de las muestras de enero a noviembre ya estaba fuera del límite.": [
  "The table includes samples taken since November 25. Where there is a maximum limit, the table shows the highest measurement divided by that limit. To show how much the river changed, it also gives the share of January to November samples that were already outside the limit.",
  "A tabela inclui as amostras coletadas desde 25 de novembro. Quando há um limite máximo, a tabela mostra a medição mais alta dividida por esse limite. Para saber quanto o rio mudou, também se indica que parte das amostras de janeiro a novembro já estava fora do limite."
 ],
 "Las barras muestran el caudal medio de agua con metales que Los Bronces informó para cada día, en litros por segundo (L/s). El balance de la empresa comienza el 27 de noviembre a las 14:00, por lo que no incluye el primer derrame. El gráfico de descargas muestra por separado los aportes que el modelo estima a partir de las mediciones del río.": [
  "The bars show the average flow of metal-bearing water that Los Bronces reported for each day, in liters per second (L/s). The company balance starts on November 27 at 14:00, so it does not include the first spill. The discharge chart shows separately the inputs that the model estimates from river measurements.",
  "As barras mostram a vazão média de água com metais que Los Bronces informou para cada dia, em litros por segundo (L/s). O balanço da empresa começa em 27 de novembro às 14:00, por isso não inclui o primeiro derrame. O gráfico de despejos mostra à parte os aportes que o modelo estima a partir das medições do rio."
 ],
 "Las cifras suponen que la toma está abierta y que los metales entran al inicio del tramo. Solo se estiman metales en los 144 registros conectados con el recorrido del derrame. No confirman que el agua contaminada haya llegado ni sirven para decidir si se puede regar.": [
  "The figures assume that the intake is open and that metals enter at the start of the section. Metals are estimated only for the 144 records connected to the spill route. They do not confirm that contaminated water arrived and cannot be used to decide whether to irrigate.",
  "Os números supõem que a captação está aberta e que os metais entram no início do trecho. Só se estimam metais nos 144 registros conectados ao percurso do derrame. Não confirmam que a água contaminada tenha chegado nem servem para decidir se é possível irrigar."
 ],
 "Las descargas menores se reparten en el día.": [
  "Minor discharges are spread over the day.",
  "Os despejos menores são distribuídos ao longo do dia."
 ],
 "Las fichas en rosado indican que la concentración de manganeso disuelto en el río igualó o superó la del ensayo. La CL50 es la concentración a la que murió la mitad de los organismos en el laboratorio. La CE50 indica que el efecto estudiado alcanzó el 50 %. Cada ficha indica cuánto duró el ensayo.": [
  "Pink cards show that the dissolved manganese concentration in the river equaled or exceeded that of the test. The LC50 is the concentration at which half of the organisms died in the laboratory. The EC50 means that the effect studied reached 50%. Each card shows how long the test lasted.",
  "As fichas em rosa indicam que a concentração de manganês dissolvido no rio igualou ou superou a do ensaio. A CL50 é a concentração em que morreu metade dos organismos no laboratório. A CE50 indica que o efeito estudado atingiu 50%. Cada ficha indica quanto durou o ensaio."
 ],
 "Las lecturas de la DGA son preliminares.": [
  "DGA readings are preliminary.",
  "As leituras da DGA são preliminares."
 ],
 "La DGA puede corregirlas.": [
  "The DGA may correct them.",
  "A DGA pode corrigi-las."
 ],
 "Las muestras de la SMA llegan hasta Junta Molina, en el kilómetro 29. Desde ahí hasta el mar, el modelo usa caudales supuestos.": [
  "SMA samples extend to Junta Molina, at kilometer 29. From there to the sea, the model uses assumed flows.",
  "As amostras da SMA vão até Junta Molina, no quilômetro 29. Daí até o mar, o modelo usa vazões supostas."
 ],
 "Las muestras del 20 de diciembre necesitan revisión.": [
  "The December 20 samples need to be checked.",
  "As amostras de 20 de dezembro precisam de revisão."
 ],
 "Liberación lenta": [
  "Slow release",
  "Liberação lenta"
 ],
 "Liberación media": [
  "Medium release",
  "Liberação média"
 ],
 "Liberación rápida": [
  "Fast release",
  "Liberação rápida"
 ],
 "Limitaciones de este análisis": [
  "Limitations of this analysis",
  "Limitações desta análise"
 ],
 "Los puntos naranjas muestran las mediciones. La línea azul muestra cómo pasó la última descarga según el modelo. La línea discontinua muestra cómo podría bajar después la concentración si no hubiera más descargas. La franja usa los valores extremos de la simulación. Cambia el ritmo de descenso para ver cómo varían los plazos.": [
  "Orange points show measurements. The blue line shows how the last discharge passed according to the model. The dashed line shows how the concentration could then fall if there were no more discharges. The band uses the extreme values of the simulation. Change the rate of decline to see how the time frames vary.",
  "Os pontos laranja mostram as medições. A linha azul mostra como passou o último despejo segundo o modelo. A linha tracejada mostra como a concentração poderia cair depois se não houvesse mais despejos. A faixa usa os valores extremos da simulação. Mude o ritmo de queda para ver como variam os prazos."
 ],
 "Manganeso disuelto en Túnel Ortiga": [
  "Dissolved manganese at Túnel Ortiga",
  "Manganês dissolvido em Túnel Ortiga"
 ],
 "No hay mediciones dentro de los canales ni en el mar.": [
  "There are no measurements inside the canals or at sea.",
  "Não há medições dentro dos canais nem no mar."
 ],
 "No hay mediciones dentro de los canales.": [
  "There are no measurements inside the canals.",
  "Não há medições dentro dos canais."
 ],
 "No reemplaza la información de la SMA, la DGA ni el Ministerio de Salud, y no sirve para decidir si el agua se puede beber, usar para regar o para bañarse.": [
  "It does not replace information from the SMA, the DGA or the Ministry of Health, and it cannot be used to decide whether the water is safe to drink, irrigate with or bathe in.",
  "Não substitui a informação da SMA, da DGA nem do Ministério da Saúde, e não serve para decidir se a água pode ser bebida, usada na irrigação ou no banho."
 ],
 "Para cada bocatoma se proyectó su ubicación sobre el río. Como criterio de esta aplicación se omitió el cálculo si faltaba una coordenada, si la separación superaba 500 m o si el punto del Maipo quedaba antes de la confluencia. Se interpoló el manganeso total entre los dos puntos vecinos de la simulación en escala logarítmica, descontando el tiempo que tarda el agua entre ellos. En cada ramal se muestra la referencia de su matriz cuando se pudo identificar.": [
  "Each intake was projected onto the river. The calculation was omitted if a coordinate was missing, if the distance exceeded 500 m or if a Maipo location was upstream of the confluence. Total manganese was interpolated on a logarithmic scale between the two neighboring model locations, accounting for the travel time of the water between them. Each branch shows the reference of its main canal where it could be identified.",
  "Cada captação foi projetada sobre o rio. Como critério deste aplicativo, o cálculo foi omitido se faltava uma coordenada, se a distância superava 500 m ou se o ponto do Maipo ficava antes da confluência. O manganês total foi interpolado em escala logarítmica entre os dois pontos vizinhos da simulação, descontando o tempo que a água leva entre eles. Em cada ramal se mostra a referência do canal principal quando foi possível identificá-lo."
 ],
 "Para comparar los canales se supone que en todos entra agua con las concentraciones de Junta Molina, el último punto con muestras de la SMA. Se usó la mediana de las muestras de metal disuelto que se pudieron cuantificar entre el 25 de noviembre y el 20 de diciembre de 2026 (SMA, expediente 536).": [
  "To compare canals, water with Junta Molina concentrations is assumed to enter all of them. It is the last location with SMA samples. The median of the quantified dissolved metal samples was used, from the 25 of November to the 20 of December of 2026 (SMA, file 536).",
  "Para comparar os canais, supõe-se que em todos entra água com as concentrações de Junta Molina, o último ponto com amostras da SMA. Usou-se a mediana das amostras de metal dissolvido que puderam ser quantificadas entre 25 de novembro e 20 de dezembro de 2026 (SMA, processo 536)."
 ],
 "Para estimar la exposición de los organismos acuáticos se usó el manganeso disuelto que midió el laboratorio. Si faltaba en una muestra, se consideró el 89 % del total, según la proporción observada en el río. Cuando un resultado quedó por debajo del límite de detección del laboratorio, se usó ese límite como valor de referencia.": [
  "The dissolved manganese measured by the laboratory was used to estimate the exposure of aquatic organisms. Where a sample lacked it, 89% of the total was used, based on the proportion observed in the river. When a result was below the laboratory detection limit, that limit was used as the reference value.",
  "Para estimar a exposição dos organismos aquáticos usou-se o manganês dissolvido medido pelo laboratório. Se faltava em uma amostra, considerou-se 89% do total, segundo a proporção observada no rio. Quando um resultado ficou abaixo do limite de detecção do laboratório, esse limite foi usado como valor de referência."
 ],
 "Paso de la última descarga según el modelo": [
  "Passage of the last discharge according to the model",
  "Passagem do último despejo segundo o modelo"
 ],
 "Proyección sin nuevos vertidos": [
  "Projection without new discharges",
  "Projeção sem novos despejos"
 ],
 "Rango según el punto de partida": [
  "Range according to the starting point",
  "Faixa segundo o ponto de partida"
 ],
 "Rebalse de solución ácida por una falla eléctrica": [
  "Acidic solution overflow caused by a power failure",
  "Transbordamento de solução ácida por uma falha elétrica"
 ],
 "Rebalse de una canaleta de relaves": [
  "Tailings channel overflow",
  "Transbordamento de uma canaleta de rejeitos"
 ],
 "Rotura de una línea del tranque de relaves Pérez Caldera": [
  "Broken line at the Pérez Caldera tailings dam",
  "Ruptura de uma linha da barragem de rejeitos Pérez Caldera"
 ],
 "Rotura de una tubería": [
  "Pipe rupture",
  "Ruptura de uma tubulação"
 ],
 "SMA, expediente 536, balance diario de la empresa, documento 26": [
  "SMA, file 536, daily company balance, document 26",
  "SMA, processo 536, balanço diário da empresa, documento 26"
 ],
 "SMA, expediente 536, balance diario de la empresa, documento 35 y 38": [
  "SMA, file 536, daily company balance, documents 35 and 38",
  "SMA, processo 536, balanço diário da empresa, documentos 35 e 38"
 ],
 "SMA, expediente 536, balance diario de la empresa, documento 43, promedio de 24 horas": [
  "SMA, file 536, daily company balance, document 43, average over 24 hours",
  "SMA, processo 536, balanço diário da empresa, documento 43, média de 24 horas"
 ],
 "Malaespina Check, 09-12-2026": [
  "Malaespina Check, 09-12-2026",
  "Malaespina Check, 09-12-2026"
 ],
 "Según Anglo American, la última terminó el 20 de diciembre a las 23:51.": [
  "According to Anglo American, the last one ended on December 20 at 23:51.",
  "Segundo a Anglo American, o último terminou em 20 de dezembro às 23:51."
 ],
 "Sin balance de la empresa": [
  "No company balance",
  "Sem balanço da empresa"
 ],
 "Sin caudal en el balance de la empresa": [
  "No flow in the company balance",
  "Sem vazão no balanço da empresa"
 ],
 "Solo 87 de las 145 mediciones de manganeso, un 60 %, quedan dentro de su franja, cuando debería ser cerca del 90 %. En Junta Molina calcula, en general, cerca de la mitad de lo medido.": [
  "Only 87 of the 145 manganese measurements, 60%, fall within its band, when it should be about 90%. At Junta Molina it generally calculates about half of what was measured.",
  "Só 87 das 145 medições de manganês, 60%, ficam dentro da sua faixa, quando deveriam ser cerca de 90%. Em Junta Molina calcula, em geral, cerca da metade do medido."
 ],
 "Solo el 60 % de las mediciones de manganeso queda dentro de la franja del modelo, cuando debería ser cerca del 90 %.": [
  "Only 60% of manganese measurements fall within the model band, when it should be about 90%.",
  "Só 60% das medições de manganês ficam dentro da faixa do modelo, quando deveriam ser cerca de 90%."
 ],
 "El volumen total es incierto.": [
  "The total volume is uncertain.",
  "O volume total é incerto."
 ],
 "Los 334.000 m³ son los que informó la empresa y no incluyen el primer derrame. El modelo necesita unos 536.000 m³ para acercarse a las concentraciones medidas.": ["The 334.000 m³ are those reported by the company and do not include the first spill. The model needs about 536.000 m³ to approach the measured concentrations.", "Os 334.000 m³ são os informados pela empresa e não incluem o primeiro derrame. O modelo precisa de cerca de 536.000 m³ para se aproximar das concentrações medidas."],
 "El mapa del mar sigue al modelo del río.": [
  "The sea map follows the river model.",
  "O mapa do mar segue o modelo do rio."
 ],
 "En el modelo del río, el primer frente tarda unas 45 horas en llegar al mar. Hasta el 22 de diciembre a las 06:00, el modelo del río estima que llegaron 42 toneladas de manganeso sobre el nivel inicial del Maipo, con un rango de 9,4 a 396. En el mar, cada hora de salida deriva con OpenDrift, con corrientes de HYCOM y de Mercator SMOC y viento de Open-Meteo, y lleva la masa que el modelo del río entrega a esa hora en cada una de sus simulaciones.": ["In the river model, the first front takes about 45 hours to reach the sea. Up to December 22 at 06:00, the river model estimates that 42 tonnes of manganese arrived above the initial Maipo level, with a range of 9,4 to 396. At sea, each hour of release drifts with OpenDrift, driven by HYCOM and Mercator SMOC currents and Open-Meteo wind, and carries the mass that the river model delivers at that hour in each of its simulations.", "No modelo do rio, a primeira frente leva cerca de 45 horas para chegar ao mar. Até 22 de dezembro às 06:00, o modelo do rio estima que chegaram 42 toneladas de manganês acima do nível inicial do Maipo, com uma faixa de 9,4 a 396. No mar, cada hora de saída deriva com o OpenDrift, com correntes do HYCOM e do Mercator SMOC e vento do Open-Meteo, e leva a massa que o modelo do rio entrega nessa hora em cada uma de suas simulações."],
 "Solo se consideran muestras cuantificadas. En el caso de la plata, 11 de 13 resultados estaban bajo el límite de detección y la referencia se basa en solo dos muestras.": [
  "Only quantified samples are considered. For silver, 11 of 13 results were below the detection limit and the reference is based on only two samples.",
  "Só se consideram amostras quantificadas. No caso da prata, 11 de 13 resultados estavam abaixo do limite de detecção e a referência se baseia em apenas duas amostras."
 ],
 "Solución ácida sin neutralizar": [
  "Untreated acidic solution",
  "Solução ácida sem neutralizar"
 ],
 "Son las muestras que Anglo American presentó a la SMA. Las mediciones de otras instituciones se muestran aparte.": [
  "These are the samples that Anglo American submitted to the SMA. Measurements by other institutions are shown separately.",
  "São as amostras que a Anglo American apresentou à SMA. As medições de outras instituições são mostradas à parte."
 ],
 "Trabajo académico con datos preliminares. No reemplaza la información de la SMA, la DGA ni el Ministerio de Salud.": [
  "Academic work with preliminary data. It does not replace information from the SMA, the DGA or the Ministry of Health.",
  "Trabalho acadêmico com dados preliminares. Não substitui a informação da SMA, da DGA nem do Ministério da Saúde."
 ],
 "Ver las limitaciones": [
  "View the limitations",
  "Ver as limitações"
 ],
 "En Las Mercedes se usa como referencia la media histórica de Carena, de 10,16 m³/s. La cifra es de un": [
  "For Las Mercedes, the historical average at Carena, 10,16 m³/s, is used as a reference. The figure comes from a",
  "Em Las Mercedes usa-se como referência a média histórica de Carena, de 10,16 m³/s. O número é de um"
 ],
 "estudio de la CNR de 1998": [
  "CNR study from 1998",
  "estudo da CNR de 1998"
 ],
 "y se tomó de la": [
  "and was taken from the",
  "e foi tirado da"
 ],
 "transcripción publicada en Wikipedia": [
  "transcription published on Wikipedia",
  "transcrição publicada na Wikipédia"
 ],
 "mg/L. En este último punto, el manganeso disuelto que midió el laboratorio llegó a": [
  "mg/L. At this last location, the dissolved manganese measured by the laboratory reached",
  "mg/L. Neste último ponto, o manganês dissolvido medido pelo laboratório chegou a"
 ],
 "¿A qué hora hubo descargas?": [
  "At what time were there discharges?",
  "A que horas houve despejos?"
 ],
 "¿Por qué cambia el color de un tramo a otro?": [
  "Why does the color change from one section to another?",
  "Por que a cor muda de um trecho para outro?"
 ],
 "22 dic., simulado (mg/L)": [
  "Dec 22, simulated (mg/L)",
  "22 dez., simulado (mg/L)"
 ],
 "Al cese (mg/L)": [
  "At the stop (mg/L)",
  "No término (mg/L)"
 ],
 "Al cese, 20 dic. (mg/L)": [
  "At the stop, Dec 20 (mg/L)",
  "No término, 20 dez. (mg/L)"
 ],
 "Última muestra (mg/L)": [
  "Last sample (mg/L)",
  "Última amostra (mg/L)"
 ],
 "Última muestra, 23 dic. (mg/L)": [
  "Last sample, Dec 23 (mg/L)",
  "Última amostra, 23 dez. (mg/L)"
 ],
 "Simulado (mg/L)": [
  "Simulated (mg/L)",
  "Simulado (mg/L)"
 ],
 "Simulado, 25 dic. (mg/L)": [
  "Simulated, Dec 25 (mg/L)",
  "Simulado, 25 dez. (mg/L)"
 ],
 "Descargar las 1.296 simulaciones ↓": [
  "Download the 1.296 simulations ↓",
  "Baixar as 1.296 simulações ↓"
 ],
 "estimado con la conductividad": [
  "estimated from conductivity",
  "estimado com a condutividade"
 ],
 "rango de la estimación": [
  "estimate range",
  "faixa da estimativa"
 ],
 "rango de la proyección": [
  "projection range",
  "faixa da projeção"
 ],
 "máximo medido": [
  "highest measured",
  "máximo medido"
 ],
 "Mn disuelto medido": [
  "Measured dissolved Mn",
  "Mn dissolvido medido"
 ],
 "Sin descarga": [
  "No discharge",
  "Sem despejo"
 ],
 "Hay descarga": [
  "Discharge under way",
  "Há despejo"
 ],
 "Hay una descarga menor": [
  "Minor discharge under way",
  "Há um despejo menor"
 ],
 "Sin descarga a esta hora": [
  "No discharge at this time",
  "Sem despejo a esta hora"
 ],
 "Sin descarga informada": [
  "No discharge reported",
  "Nenhum despejo informado"
 ],
 "La solución ácida se rebalsó durante unas tres horas. La empresa estimó 5.600 m³ y la SMA, entre 6.500 y 8.500 m³.": [
  "Acidic solution overflowed for about three hours. The company estimated 5.600 m³ and the SMA, between 6.500 and 8.500 m³.",
  "A solução ácida transbordou por cerca de três horas. A empresa estimou 5.600 m³ e a SMA, entre 6.500 e 8.500 m³."
 ],
 "La empresa estimó primero 5.600 m³ y después entre 6.500 y 8.500 m³": ["The company first estimated 5.600 m³ and later between 6.500 and 8.500 m³", "A empresa estimou primeiro 5.600 m³ e depois entre 6.500 e 8.500 m³"],
 "La empresa no informó el caudal de estas horas. El modelo supone 979 L/s.": [
  "The company did not report the flow for these hours. The model assumes 979 L/s.",
  "A empresa não informou a vazão destas horas. O modelo supõe 979 L/s."
 ],
 "El primer derrame todavía no comienza.": [
  "The first spill has not started yet.",
  "O primeiro derrame ainda não começou."
 ],
 "Las muestras del río siguieron altas después del derrame. Por eso el modelo estima un aporte de 148 L/s.": [
  "River samples remained high after the spill. The model therefore estimates an input of 148 L/s.",
  "As amostras do rio continuaram altas depois do derrame. Por isso, o modelo estima um aporte de 148 L/s."
 ],
 "La planta de neutralización comenzó a verter agua tratada a las 22:00 de este día.": [
  "The neutralization plant began discharging treated water at 22:00 on this day.",
  "A estação de neutralização começou a lançar água tratada às 22:00 deste dia."
 ],
 "El modelo mantiene un aporte de 57 L/s, que puede venir de filtraciones o del lecho del río.": [
  "The model keeps an input of 57 L/s, which may come from seepage or from the riverbed.",
  "O modelo mantém um aporte de 57 L/s, que pode vir de infiltrações ou do leito do rio."
 ],
 "El 90 % central de las simulaciones va de 1,11 a 10,5 mg/L.": [
  "The central 90% of the simulations ranges from 1,11 to 10,5 mg/L.",
  "Os 90% centrais das simulações vão de 1,11 a 10,5 mg/L."
 ],
 "Mediana de enero a noviembre, antes del derrame": [
  "Median from January to November, before the spill",
  "Mediana de janeiro a novembro, antes do derrame"
 ],
 "Rango": [
  "Range",
  "Faixa"
 ],
 "Ríos. El promedio representa la concentración media a lo largo del tramo a la hora elegida. Cada kilómetro pesa lo mismo. Entre dos puntos del modelo se interpola en escala logarítmica y se descuenta el tiempo que tarda el agua en llegar. El primer valor se prolonga desde el km 0,8 hasta el origen. El mínimo y el máximo se refieren al mismo momento.": [
  "Rivers. The average is the mean concentration along the section at the selected time. Every kilometer has the same weight. Between two model locations, values are interpolated on a logarithmic scale and the travel time of the water is accounted for. The first value is extended from km 0,8 to the origin. The minimum and maximum refer to the same moment.",
  "Rios. A média representa a concentração média ao longo do trecho na hora escolhida. Cada quilômetro tem o mesmo peso. Entre dois pontos do modelo, interpola-se em escala logarítmica e se desconta o tempo que a água demora para chegar. O primeiro valor se prolonga do km 0,8 até a origem. O mínimo e o máximo se referem ao mesmo momento."
 ],
 "El valor grande es la simulación que mejor reproduce las muestras. El rango reúne el 90 % central de las 100 simulaciones aceptadas. La incertidumbre real es mayor, porque solo 87 de las 145 mediciones quedaron dentro de ese rango.": [
  "The large value is the simulation that best reproduces the samples. The range covers the central 90% of the 100 accepted simulations. The real uncertainty is greater, because only 87 of the 145 measurements fell within that range.",
  "O valor grande é a simulação que melhor reproduz as amostras. A faixa reúne os 90% centrais das 100 simulações aceitas. A incerteza real é maior, porque só 87 das 145 medições ficaram dentro dessa faixa."
 ],
 "Canales de riego": [
  "Irrigation canals",
  "Canais de irrigação"
 ],
 "Metales en el canal": [
  "Metals in the canal",
  "Metais no canal"
 ],
 "Sin estimación": [
  "No estimate",
  "Sem estimativa"
 ],
 "Solo tiempo de viaje": [
  "Travel time only",
  "Só tempo de viagem"
 ],
 "Este canal no está en el recorrido del derrame.": [
  "This canal is not on the spill route.",
  "Este canal não está no percurso do derrame."
 ],
 "Según el catastro, toma agua de otra fuente. Por eso no se estima una concentración de metales.": [
  "According to the registry, it draws water from another source. No metal concentration is therefore estimated.",
  "Segundo o cadastro, capta água de outra fonte. Por isso não se estima uma concentração de metais."
 ],
 "El agua que entró al inicio iría en el km 3,20.": [
  "The water that entered at the start would be at km 3,20.",
  "A água que entrou no início estaria no km 3,20."
 ],
 "Metal disuelto": [
  "Dissolved metal",
  "Metal dissolvido"
 ],
 "El 19 de diciembre se midieron 242 mg/L de manganeso disuelto. La referencia para exposición prolongada es de 0,53 mg/L. La comparación es solo orientativa, porque esa referencia rige para aguas con un pH de 5,8 a 8,4 y ese día el pH era menor que 4.": [
  "On the 19 of December, 242 mg/L of dissolved manganese were measured. The reference for long exposure is 0,53 mg/L. The comparison is only indicative, because that reference applies to water with a pH of 5,8 to 8,4 and the pH that day was below 4.",
  "Em 19 de dezembro mediram-se 242 mg/L de manganês dissolvido. A referência para exposição prolongada é de 0,53 mg/L. A comparação é só orientativa, porque essa referência vale para águas com pH de 5,8 a 8,4 e nesse dia o pH era menor que 4."
 ],
 "La muestra del río alcanzó los 95,25 mg/L de manganeso. El límite para el agua potable es de 0,1 mg/L. La muestra se tomó en el río, antes del tratamiento. Las muestras anteriores al derrame también superaban ese límite.": [
  "The river sample reached 95,25 mg/L of manganese. The drinking water limit is 0,1 mg/L. The sample was taken in the river, before treatment. Samples taken before the spill also exceeded that limit.",
  "A amostra do rio atingiu 95,25 mg/L de manganês. O limite para a água potável é de 0,1 mg/L. A amostra foi coletada no rio, antes do tratamento. As amostras anteriores ao derrame também superavam esse limite."
 ],
 "Entre una muestra y la siguiente se supone un cambio gradual. Con ese supuesto, el manganeso disuelto habría superado los 7,98 mg/L durante unas 292 horas.": [
  "A gradual change is assumed between one sample and the next. With that assumption, dissolved manganese would have exceeded 7,98 mg/L for about 292 hours.",
  "Entre uma amostra e a seguinte supõe-se uma mudança gradual. Com essa hipótese, o manganês dissolvido teria superado 7,98 mg/L por cerca de 292 horas."
 ],
 "Máximo de manganeso disuelto dividido por 7,98 mg/L": [
  "Maximum dissolved manganese divided by 7,98 mg/L",
  "Máximo de manganês dissolvido dividido por 7,98 mg/L"
 ],
 "El modelo de transporte supone un cauce uniforme, con velocidad constante v y una dispersión longitudinal D de 5 m²/s. Si la descarga dura un tiempo T y el viaje tarda un tiempo t, al final del canal llega la fracción erf(vT / (4√(Dt))) de la concentración de entrada. Con las 47,6 horas de la descarga del 19 y 20 de diciembre, esa fracción es 1 en todos los canales. Para una entrada breve llega la fracción σ₀/σ, con σ² = σ₀² + 2Dt. El ancho inicial σ₀ equivale al 6 % del tramo, con un máximo de 100 m. La concentración representa el aporte hipotético sobre un fondo de cero.": [
  "The transport model assumes a uniform channel, with constant speed v and longitudinal dispersion D of 5 m²/s. If the discharge lasts a time T and travel takes a time t, the fraction erf(vT / (4√(Dt))) of the inlet concentration reaches the end of the canal. With the 47,6 hours of the December 19 and 20 discharge, that fraction is 1 in all canals. For a brief inflow, the fraction σ₀/σ arrives, with σ² = σ₀² + 2Dt. The initial width σ₀ equals 6% of the section, with a maximum of 100 m. The concentration is the hypothetical input over a background of zero.",
  "O modelo de transporte supõe um leito uniforme, com velocidade constante v e uma dispersão longitudinal D de 5 m²/s. Se o despejo dura um tempo T e a viagem leva um tempo t, chega ao fim do canal a fração erf(vT / (4√(Dt))) da concentração de entrada. Com as 47,6 horas do despejo de 19 e 20 de dezembro, essa fração é 1 em todos os canais. Para uma entrada breve chega a fração σ₀/σ, com σ² = σ₀² + 2Dt. A largura inicial σ₀ equivale a 6% do trecho, com um máximo de 100 m. A concentração representa o aporte hipotético sobre um fundo de zero."
 ],
 "El rojo indica entre 1 y 10 mg/L de manganeso, y el rojo oscuro, más de 10 mg/L. El 19 de diciembre a las 14:00, el modelo estimaba 258 mg/L en Túnel Ortiga y 35,4 mg/L en Junta Molina. A esa misma hora, en la confluencia con el Maipo estimaba apenas 0,48 mg/L.": ["Red means between 1 and 10 mg/L of manganese, and dark red, more than 10 mg/L. On December 19 at 14:00, the model estimated 258 mg/L at Túnel Ortiga and 35,4 mg/L at Junta Molina. At that same time it estimated only 0,48 mg/L at the Maipo confluence.", "O vermelho indica entre 1 e 10 mg/L de manganês, e o vermelho escuro, mais de 10 mg/L. Em 19 de dezembro às 14:00, o modelo estimava 258 mg/L em Túnel Ortiga e 35,4 mg/L em Junta Molina. Nessa mesma hora, na confluência com o Maipo estimava apenas 0,48 mg/L."],
 ". Ese máximo depende de las horas sin balance de la empresa y podría ser menor. Para comparar los escenarios se usó la media histórica de Carena (10,16 m³/s) y una velocidad estimada de 1 m/s.": [
  ". That peak depends on the hours without a company balance and could be lower. To compare the scenarios, the historical average at Carena (10,16 m³/s) and an estimated speed of 1 m/s were used.",
  ". Esse máximo depende das horas sem balanço da empresa e poderia ser menor. Para comparar os cenários usou-se a média histórica de Carena (10,16 m³/s) e uma velocidade estimada de 1 m/s."
 ],
 "Para estimar la concentración del Mapocho frente a la bocatoma (km 90,47), se interpolan en escala logarítmica los valores horarios en Colina y en la confluencia con el Maipo, y se descuenta el tiempo que tarda el agua entre ambos puntos. La estimación puede perder aumentos breves y no representa por separado la mezcla con el Zanjón de la Aguada.": [
  "To estimate the Mapocho concentration at the intake (km 90,47), hourly values at Colina and at the Maipo confluence are interpolated on a logarithmic scale, accounting for the travel time of the water between them. The estimate may miss brief increases and does not represent separately the mixing with Zanjón de la Aguada.",
  "Para estimar a concentração do Mapocho em frente à captação (km 90,47), os valores horários em Colina e na confluência com o Maipo são interpolados em escala logarítmica, descontando o tempo que a água leva entre os dois pontos. A estimativa pode perder aumentos breves e não representa à parte a mistura com o Zanjón de la Aguada."
 ],
 "Es el promedio geométrico de dos ensayos, de 1,0 y 2,5 mg/L. En ninguno se observaron cambios en el desarrollo de los embriones.": [
  "This is the geometric mean of two tests, at 1,0 and 2,5 mg/L. No changes in embryo development were observed in either.",
  "É a média geométrica de dois ensaios, de 1,0 e 2,5 mg/L. Em nenhum se observaram mudanças no desenvolvimento dos embriões."
 ],
 "Según Anglo American, a esa hora terminó la descarga que comenzó el día 19. El agua más contaminada pasó por Los Almendros en menos de un día y el 22 de diciembre el pH ya marcaba 7,35. Por eso la proyección parte de lo que el modelo estima para el 22 a las 06:00.": [
  "According to Anglo American, the discharge that began on the 19 ended at that time. The most contaminated water passed Los Almendros in less than a day and on the 22 of December the pH was already 7,35. The projection therefore starts from what the model estimates for the 22 at 06:00.",
  "Segundo a Anglo American, a essa hora terminou o despejo que começou no dia 19. A água mais contaminada passou por Los Almendros em menos de um dia e em 22 de dezembro o pH já marcava 7,35. Por isso a projeção parte do que o modelo estima para o dia 22 às 06:00."
 ],
 "El manganeso que queda en el fondo del río puede volver al agua. Las tres curvas parten del exceso medido en Junta Molina el 18 de diciembre y muestran qué pasaría si los sedimentos liberaran ese metal a distintas velocidades.": ["Manganese left on the riverbed can return to the water. The three curves start from the excess measured at Junta Molina on December 18 and show what would happen if the sediments released that metal at different rates.", "O manganês que fica no fundo do rio pode voltar à água. As três curvas partem do excesso medido em Junta Molina em 18 de dezembro e mostram o que aconteceria se os sedimentos liberassem esse metal em ritmos diferentes."],
 "En la desembocadura del Maipo, el modelo estima": ["At the mouth of the Maipo, the model estimates", "Na foz do Maipo, o modelo estima"],
 "1,42 mg/L de manganeso total en agua del río": ["1,42 mg/L of total manganese in river water", "1,42 mg/L de manganês total na água do rio"],
 "el 22 de diciembre a las 06:00, la última hora simulada, y la concentración aún subía. Para evaluar a las especies marinas hay que saber cuánto metal quedó disuelto después de la mezcla con agua salada y durante cuánto tiempo estuvieron expuestas.": ["at 06:00 on December 22, the last simulated hour, and the concentration was still rising. To evaluate marine species you must know how much metal remained dissolved after mixing with salt water and for how long they were exposed.", "em 22 de dezembro às 06:00, a última hora simulada, e a concentração ainda subia. Para avaliar as espécies marinhas é preciso saber quanto metal ficou dissolvido após a mistura com água salgada e durante quanto tempo estiveram expostas."],
 "El agua que llega a la costa se mezcla con el mar. En las últimas 24 horas, la concentración estimada en Llolleo subió de": ["The water that reaches the coast mixes with the sea. In the last 24 hours, the estimated concentration at Llolleo rose from", "A água que chega à costa se mistura com o mar. Nas últimas 24 horas, a concentração estimada em Llolleo subiu de"],
 "1,22 a 1,42 mg/L": ["1,22 to 1,42 mg/L", "1,22 a 1,42 mg/L"],
 ". En esas horas, el Maipo habría llevado al mar unas": [". In those hours, the Maipo would have carried about", ". Nessas horas, o Maipo teria levado ao mar cerca de"],
 "6 toneladas adicionales": ["6 additional tonnes", "6 toneladas adicionais"],
 "de manganeso sobre el aporte natural.": ["of manganese to the sea above its natural load.", "de manganês acima do aporte natural."],
 "22 de diciembre a las 06:00, última hora simulada": ["December 22 at 06:00, the last simulated hour", "22 de dezembro às 06:00, última hora simulada"],
 "¿Qué significa que el manganeso baje de golpe?": ["What does a sudden drop in manganese mean?", "O que significa uma queda brusca do manganês?"],
 "En las cuatro estaciones, 132 de 145 muestras de manganeso quedaron dentro del rango probable, que suma el error del modelo a la dispersión de las simulaciones. Eso equivale al 91 %. Sin ese error, la dispersión de las simulaciones abarca solo 95 muestras, un 66 %. El modelo no reproduce variaciones importantes del río, sobre todo cerca de las confluencias.": ["At the four stations, 132 of 145 manganese samples fell within the likely range, which adds model error to the spread of the simulations. That is 91 %. Without that error, the spread of the simulations covers only 95 samples, 66 %. The model does not reproduce important variations in the river, especially near confluences.", "Nas quatro estações, 132 de 145 amostras de manganês ficaram dentro da faixa provável, que soma o erro do modelo à dispersão das simulações. Isso equivale a 91 %. Sem esse erro, a dispersão das simulações abrange apenas 95 amostras, 66 %. O modelo não reproduz variações importantes do rio, sobretudo perto das confluências."],
 "Antes del primer rebalse se mantiene el nivel inicial en cada tramo para que la interpolación no anticipe el derrame. El modelo usa la hora informada de término de la descarga del 20 de diciembre y hace bajar el caudal en línea recta hasta el 30 % al detenerse. Mantiene además un aporte residual estimado que disminuye con el tiempo. Los datos disponibles no permiten distinguir si ese aporte proviene del lecho del río o de otras filtraciones. La corriente transporta el agua con menor concentración tras el paso de la descarga. Cuánto tarda y qué tan rápido baja el valor dependen de la velocidad, la mezcla y la retención que supone el modelo. El gráfico muestra la mediana cada hora y el rango probable, que suma el error del modelo a la dispersión de las simulaciones. Ese rango describe la incertidumbre de un modelo con los mismos supuestos. No prueba que el río real haya cambiado a ese ritmo.": ["Before the first overflow each stretch keeps its initial level, so the interpolation does not anticipate the spill. The model uses the reported end time of the December 20 discharge and lowers the flow in a straight line to 30 % when it stops. It also keeps an estimated residual inflow that declines over time. The available data cannot tell whether that inflow comes from the riverbed or from other seepage. The current carries water with lower concentrations once the discharge has passed. How long it takes and how fast the value falls depend on the speed, mixing and retention the model assumes. The chart shows the median every hour and the likely range, which adds model error to the spread of the simulations. That range describes the uncertainty of a model with the same assumptions. It does not prove that the real river changed at that pace.", "Antes do primeiro transbordamento cada trecho mantém seu nível inicial, para que a interpolação não antecipe o derramamento. O modelo usa a hora informada de término da descarga de 20 de dezembro e reduz a vazão em linha reta até 30 % ao parar. Mantém também um aporte residual estimado que diminui com o tempo. Os dados disponíveis não permitem distinguir se esse aporte vem do leito do rio ou de outras infiltrações. A corrente transporta a água com menor concentração depois da passagem da descarga. Quanto tempo leva e quão rápido o valor cai dependem da velocidade, da mistura e da retenção que o modelo supõe. O gráfico mostra a mediana a cada hora e a faixa provável, que soma o erro do modelo à dispersão das simulações. Essa faixa descreve a incerteza de um modelo com os mesmos supostos. Não prova que o rio real tenha mudado nesse ritmo."],
 "La curva muestra el valor de manganeso total en el río junto a la bocatoma. Para saber cuánto entró al canal se necesitan datos de apertura y caudal.": ["The curve shows total manganese in the river next to the intake. Gate opening and flow data are needed to know how much entered the canal.", "A curva mostra o valor de manganês total no rio junto à captação. Para saber quanto entrou no canal são necessários dados de abertura e vazão."],
 "La curva muestra el valor de cobre total en el río junto a la bocatoma. Para saber cuánto entró al canal se necesitan datos de apertura y caudal.": ["The curve shows total copper in the river next to the intake. Gate opening and flow data are needed to know how much entered the canal.", "A curva mostra o valor de cobre total no rio junto à captação. Para saber quanto entrou no canal são necessários dados de abertura e vazão."],
 "La curva muestra el valor de pH en el río junto a la bocatoma. Para saber cuánto entró al canal se necesitan datos de apertura y caudal.": ["The curve shows pH in the river next to the intake. Gate opening and flow data are needed to know how much entered the canal.", "A curva mostra o valor de pH no rio junto à captação. Para saber quanto entrou no canal são necessários dados de abertura e vazão."],
 "La curva muestra el valor de sulfato en el río junto a la bocatoma. Para saber cuánto entró al canal se necesitan datos de apertura y caudal.": ["The curve shows sulfate in the river next to the intake. Gate opening and flow data are needed to know how much entered the canal.", "A curva mostra o valor de sulfato no rio junto à captação. Para saber quanto entrou no canal são necessários dados de abertura e vazão."],
 "El manganeso que queda en el fondo del río puede volver al agua. Las tres curvas parten de los 0,864 mg/L que el modelo estima para el 22 de diciembre y muestran qué pasaría si los sedimentos liberaran ese metal a distintas velocidades.": [
  "Manganese left on the riverbed can return to the water. The three curves start from the 0,864 mg/L that the model estimates for the 22 of December and show what would happen if the sediments released that metal at different rates.",
  "O manganês que fica no fundo do rio pode voltar à água. As três curvas partem dos 0,864 mg/L que o modelo estima para 22 de dezembro e mostram o que aconteceria se os sedimentos liberassem esse metal em ritmos diferentes."
 ],
 "Las Mercedes · El gris indica que falta una estimación": ["Las Mercedes · Gray means no estimate is available", "Las Mercedes · O cinza indica que falta uma estimativa"]
});
// Otros metales estimados en el simulador (#13)
Object.assign(dic,{
 "Zinc (estimado)": [
  "Zinc (estimated)",
  "Zinco (estimado)"
 ],
 "Zinc total (estimado)": [
  "Total zinc (estimated)",
  "Zinco total (estimado)"
 ],
 "Zinc": [
  "Zinc",
  "Zinco"
 ],
 "Estimado como el manganeso que trajo la descarga por el cociente zinc/manganeso medido en SF-VTO (mediana de 24 muestras; la mitad central entre 82 % y 122 % de la mediana). En Los Almendros el cociente medido es 1,03 veces el de SF-VTO. Es solo lo que aportó la descarga, sin el fondo del río. Escala logarítmica.": [
  "Estimated as the manganese brought by the discharge times the zinc/manganese ratio measured at SF-VTO (median of 24 samples; the central half between 82 % and 122 % of the median). At Los Almendros the measured ratio is 1.03 times that at SF-VTO. It is only what the discharge added, without the river background. Logarithmic scale.",
  "Estimado como o manganês trazido pela descarga vezes a razão zinco/manganês medida em SF-VTO (mediana de 24 amostras; a metade central entre 82 % e 122 % da mediana). Em Los Almendros a razão medida é 1,03 vez a de SF-VTO. É apenas o que a descarga aportou, sem o fundo do rio. Escala logarítmica."
 ],
 "Cadmio (estimado)": [
  "Cadmium (estimated)",
  "Cádmio (estimado)"
 ],
 "Cadmio total (estimado)": [
  "Total cadmium (estimated)",
  "Cádmio total (estimado)"
 ],
 "Cadmio": [
  "Cadmium",
  "Cádmio"
 ],
 "Estimado como el manganeso que trajo la descarga por el cociente cadmio/manganeso medido en SF-VTO (mediana de 24 muestras; la mitad central entre 82 % y 122 % de la mediana). En Los Almendros el cociente medido es 1,03 veces el de SF-VTO. Es solo lo que aportó la descarga, sin el fondo del río. Escala logarítmica.": [
  "Estimated as the manganese brought by the discharge times the cadmium/manganese ratio measured at SF-VTO (median of 24 samples; the central half between 82 % and 122 % of the median). At Los Almendros the measured ratio is 1.03 times that at SF-VTO. It is only what the discharge added, without the river background. Logarithmic scale.",
  "Estimado como o manganês trazido pela descarga vezes a razão cádmio/manganês medida em SF-VTO (mediana de 24 amostras; a metade central entre 82 % e 122 % da mediana). Em Los Almendros a razão medida é 1,03 vez a de SF-VTO. É apenas o que a descarga aportou, sem o fundo do rio. Escala logarítmica."
 ],
 "Níquel (estimado)": [
  "Nickel (estimated)",
  "Níquel (estimado)"
 ],
 "Níquel total (estimado)": [
  "Total nickel (estimated)",
  "Níquel total (estimado)"
 ],
 "Níquel": [
  "Nickel",
  "Níquel"
 ],
 "Estimado como el manganeso que trajo la descarga por el cociente níquel/manganeso medido en SF-VTO (mediana de 24 muestras; la mitad central entre 82 % y 122 % de la mediana). En Los Almendros el cociente medido es 1,03 veces el de SF-VTO. Es solo lo que aportó la descarga, sin el fondo del río. Escala logarítmica.": [
  "Estimated as the manganese brought by the discharge times the nickel/manganese ratio measured at SF-VTO (median of 24 samples; the central half between 82 % and 122 % of the median). At Los Almendros the measured ratio is 1.03 times that at SF-VTO. It is only what the discharge added, without the river background. Logarithmic scale.",
  "Estimado como o manganês trazido pela descarga vezes a razão níquel/manganês medida em SF-VTO (mediana de 24 amostras; a metade central entre 82 % e 122 % da mediana). Em Los Almendros a razão medida é 1,03 vez a de SF-VTO. É apenas o que a descarga aportou, sem o fundo do rio. Escala logarítmica."
 ]
});
const selector=document.querySelector('#idioma'),note=document.querySelector('#nota-idioma'),root=document.querySelector('.lb');
const attributes=['aria-label','title','alt','placeholder','aria-valuetext'],saved=new WeakMap(),patterns=new Map(),num=/\d+(?:[.,]\d+)*/g;
let lang='es',en=false;
const pair=(a,b)=>en?a:b;
const key=s=>s.replace(num,'#');
// Las frases con cifras se reconocen con cualquier número (las cifras salen de los datos, panel/fuentes/cifras.js).
// Se arman la primera vez que se traduce, cuando ya están todos los bloques del diccionario.
function armar(){
 if(patterns.size)return;
 for(const [s,t] of Object.entries(dic)){
  if(!/\d/.test(s))continue;
  // mismos números en el mismo orden, sin mirar el separador decimal (0,81 en español, 0.81 en inglés)
  const cifras=x=>x.match(num)?.map(z=>z.replace(/[.,]/g,'')).join('|'),n=cifras(s);
  if(t.every(x=>cifras(x)===n))patterns.set(key(s),t.map(k=>k.split(num)));
 }
}
Object.assign(dic,{"Metodología": ["Methods", "Metodologia"], "Fuentes": ["Sources", "Fontes"], "La altura de cada barra indica el caudal en litros por segundo. Las marcas de abajo señalan cuándo ocurrió cada episodio. El color identifica el tipo de vertido.": ["Each bar shows flow in litres per second. The marks below indicate when each event occurred. Color identifies the type of discharge.", "A altura de cada barra indica a vazão em litros por segundo. As marcas abaixo indicam quando ocorreu cada episódio. A cor identifica o tipo de despejo."], "Cartografía": ["Cartography", "Cartografia"], "La simulación sigue el manganeso desde Los Bronces por el estero San Francisco, el Mapocho y el Maipo hasta Llolleo. Cubre 216,72 km de cauce entre el 24 de noviembre a las 14:00 y el 22 de diciembre de 2026 a las 06:00, hora de Chile continental. El modelo entrega 665 valores horarios por punto. El mapa muestra 665 instantes, uno por hora.": ["The simulation follows manganese from Los Bronces through San Francisco Creek and the Mapocho and Maipo rivers to Llolleo. It covers 216,72 km between 14:00 on November 24 and 06:00 on December 22, 2026, in mainland Chilean time. The model provides 665 hourly values per site. The map shows 665 time steps, one per hour.", "A simulação acompanha o manganês desde Los Bronces pelo riacho San Francisco e pelos rios Mapocho e Maipo até Llolleo. Abrange 216,72 km entre 24 de novembro às 14:00 e 22 de dezembro de 2026 às 06:00, no horário do Chile continental. O modelo fornece 665 valores horários por ponto. O mapa mostra 665 instantes, um por hora."], "Trecho o variable": ["Reach or variable", "Trecho ou variável"], "Qué se conoce": ["Available evidence", "O que se sabe"], "Cómo se interpreta": ["Interpretation", "Interpretação"], "Hasta Junta Molina": ["Up to Junta Molina", "Até Junta Molina"], "Cuatro estaciones del río con análisis de laboratorio hasta el 20 de diciembre.": ["Four river stations with laboratory results through December 20.", "Quatro estações no rio com análises laboratoriais até 20 de dezembro."], "La última está a 29,39 km del origen. Los colores entre muestras son estimaciones.": ["The last is 29,39 km downstream. Colors between samples are estimates.", "A última fica a 29,39 km da origem. As cores entre as amostras são estimativas."], "Caudal y conductividad de la DGA hasta el 22 de diciembre a las 10:44.": ["DGA flow and conductivity records through December 22 at 10:44.", "Vazão e condutividade da DGA até 22 de dezembro às 10:44."], "La conductividad permite estimar el manganeso en ciertos intervalos.": ["Conductivity allows an indirect manganese estimate during certain periods.", "A condutividade permite estimar o manganês em certos intervalos."], "Santiago a Llolleo": ["Santiago to Llolleo", "Santiago a Llolleo"], "El modelo combina los aportes de los afluentes y la pérdida de metal en el cauce.": ["The model combines tributary inputs and loss from the water column.", "O modelo combina a contribuição dos afluentes e a retenção no leito."], "Los caudales supuestos influyen en la dilución y la hora de llegada.": ["Assumed flows affect dilution and arrival time.", "As vazões presumidas afetam a diluição e o horário de chegada."], "Canales y mar": ["Canals and ocean", "Canais e mar"], "Hay trazados, antecedentes de captación y simulaciones de dispersión.": ["Routes, intake records and dispersion simulations are available.", "Há traçados, registros de captação e simulações de dispersão."], "Faltan series locales de manganeso para comprobar las concentraciones.": ["Local manganese series are missing for checking concentrations.", "Faltam séries locais de manganês para verificar as concentrações."], "El mapa incluye el derrame del 19 de diciembre. Para calcular la recuperación se supone que los vertidos terminaron el 20 a las 23:51. El agua que ya había entrado al río sigue avanzando después de esa hora.": ["The map includes the December 19 spill. The recovery scenario assumes discharges stopped on December 20 at 23:51. Water already in the river keeps moving downstream after that time.", "O mapa inclui o derramamento de 19 de dezembro. O cenário de recuperação pressupõe que os despejos cessaram no dia 20 às 23:51. A água que já havia entrado no rio continua avançando após esse horário."], "Alcance del estudio": ["Study scope", "Alcance do estudo"], "¿Hasta dónde llegan las mediciones?": ["Where do the measurements end?", "Até onde vão as medições?"], "En las cuatro estaciones, 87 de 145 muestras de manganeso quedaron dentro de la banda de simulación. Eso equivale al 60 %. La banda omite variaciones importantes del río, sobre todo cerca de las confluencias.": ["At the four stations, 87 of 145 manganese samples fell within the simulation band. That is 60%. The band misses important river variability, especially near confluences.", "Nas quatro estações, 87 de 145 amostras de manganês ficaram dentro da faixa simulada. Isso equivale a 60%. A faixa deixa de representar variações importantes do rio, sobretudo nas confluências."], "Limitaciones": ["Limitations", "Limitações"], "¿Qué incertidumbre tienen los resultados?": ["How uncertain are the results?", "Qual é a incerteza dos resultados?"], "Se agrupan los análisis por estación, sustancia y fracción total o disuelta. Se retiran dos registros marcados por el control de calidad, uno de pH y otro de conductividad. Los resultados inferiores al límite de detección se conservan al valor de ese límite en los resúmenes. Esta decisión puede elevar la mediana de sustancias poco detectadas. Las muestras de otras instituciones se presentan aparte.": ["Analyses are grouped by station, substance and total or dissolved fraction. Two flagged records are removed, one for pH and one for conductivity. Summary statistics use the detection limit for results below it. This can raise the median for rarely detected substances. Other institutions’ samples are shown separately.", "As análises são agrupadas por estação, substância e fração total ou dissolvida. Dois registros sinalizados são excluídos, um de pH e outro de condutividade. Os resumos usam o limite de detecção para resultados abaixo dele. Isso pode elevar a mediana de substâncias raramente detectadas. Amostras de outras instituições aparecem em separado."], "Variación estacional y tendencia histórica": ["Seasonality and historical trend", "Variação sazonal e tendência histórica"], "La serie histórica de la DGA termina en 2025. Se excluyen 87 valores no positivos o de pH inválido y 30 valores extremos fuera del intervalo de 0,01 a 100 veces la mediana local del parámetro, salvo el pH. Con 24 registros o más se calcula la mediana anual. Para cada mes con tres o más datos se informan los percentiles 10, 50 y 90.": ["DGA historical records end in 2025. The analysis excludes 87 nonpositive or invalid pH values and 30 outliers outside 0,01 to 100 times the local parameter median, except for pH. Series with at least 24 records yield annual medians. Months with at least three readings yield the 10th, 50th and 90th percentiles.", "A série histórica da DGA termina em 2025. Excluem-se 87 valores não positivos ou de pH inválido e 30 extremos fora do intervalo de 0,01 a 100 vezes a mediana local do parâmetro, exceto para o pH. Séries com pelo menos 24 registros geram medianas anuais. Meses com três ou mais dados geram os percentis 10, 50 e 90."], "Con diez años o más, la pendiente de Theil–Sen resume el cambio anual entre las medianas B de cada par de años a. La prueba de Kendall evalúa si la serie tiende a subir o bajar. El historial describe la variación habitual de esa estación antes del evento.": ["With at least ten years, the Theil–Sen slope summarizes annual change across pairs of annual medians B in years a. Kendall’s test checks for a rising or falling trend. These records describe typical station variability before the event.", "Com dez anos ou mais, a inclinação de Theil–Sen resume a mudança anual entre pares de medianas B nos anos a. O teste de Kendall avalia a tendência de alta ou queda. O histórico descreve a variação habitual da estação antes do evento."], "Muestras e historia": ["Samples and history", "Amostras e histórico"], "¿Qué cambió respecto de los meses anteriores?": ["What changed relative to previous months?", "O que mudou em relação aos meses anteriores?"], "La altura de las barras representa el caudal q de la descarga en L/s. La escala es lineal de 0 a 1.000 L/s. La anchura indica la duración y se deja una marca mínima para que se vean los episodios breves. El rojo identifica derrames o filtraciones y el ámbar las demás descargas. El gris azulado señala un aporte estimado y las rayas, el período sin balance del 20 de diciembre.": ["Bar height represents discharge q in L/s on a linear scale from 0 to 1.000 L/s. Width represents duration, with a minimum mark for short episodes. Red indicates spills or leaks and amber other discharges. Blue-gray marks estimated input and stripes mark the missing December 20 balance.", "A altura das barras representa a vazão q do despejo em L/s, em escala linear de 0 a 1.000 L/s. A largura representa a duração, com uma marca mínima para episódios breves. Vermelho indica derramamentos ou vazamentos e âmbar os demais despejos. Azul acinzentado indica aporte estimado e as listras, o período sem balanço de 20 de dezembro."], "Para el primer derrame se reparten 5.600 m³ en 3 horas y 10 minutos, de 03:40 a 06:50. Las marcas bajo la barra siguen las horas informadas para cada evento. El modelo del río usa promedios de 14:00 a 14:00, lo que puede suavizar un máximo breve. La hora del rebalse está fija en la calibración, así que el primer frente ya no se desplaza después.": ["For the first spill, 5.600 m³ are spread over 3 hours and 10 minutes, from 03:40 to 06:50. Marks below the slider follow reported event times. The river model uses averages from 14:00 to 14:00, which may smooth a short peak. The overflow time is fixed in the calibration, so the first front is no longer shifted afterwards.", "Para o primeiro derramamento, distribuem-se 5.600 m³ em 3 horas e 10 minutos, das 03:40 às 06:50. As marcas abaixo da barra seguem os horários registrados. O modelo fluvial usa médias das 14:00 às 14:00, o que pode suavizar um pico breve. O horário do transbordamento é fixo na calibração, então a primeira frente já não é deslocada depois."], "Cómo se reconstruye el aporte": ["Reconstructing the input", "Reconstrução do aporte"], "La simulación representativa multiplica el caudal informado por 1,861 para el agua neutralizada y por 0,665 para la solución ácida. Desde que se detiene la descarga del 5 de diciembre, t − t₀ cuenta horas de un aporte residual supuesto. Entre las 14:00 y las 23:51 del día 20 faltó el balance. El escenario parte de los últimos 451 L/s, 381 de solución ácida y 70 de agua neutralizada, aplica a cada parte su factor y baja en línea recta hasta el 30 % al detenerse la descarga, lo que da un promedio de 249 L/s.": ["The representative simulation scales reported flow by 1,861 for neutralized water and 0,665 for acidic solution. From the end of the December 5 discharge, t − t₀ counts hours of an assumed residual input. The balance is missing from 14:00 to 23:51 on December 20. The scenario starts from the last 451 L/s, 381 of acidic solution and 70 of neutralized water, applies each part's factor and falls in a straight line to 30 % when the discharge stops, for an average of 249 L/s.", "A simulação representativa multiplica a vazão informada por 1,861 para a água neutralizada e por 0,665 para a solução ácida. Desde o fim da descarga de 5 de dezembro, t − t₀ conta horas de um aporte residual presumido. Faltou o balanço entre as 14:00 e as 23:51 do dia 20. O cenário parte dos últimos 451 L/s, 381 de solução ácida e 70 de água neutralizada, aplica a cada parte seu fator e cai em linha reta até 30 % quando o despejo para, com média de 249 L/s."], "La empresa informó 334.000 m³ sin incluir el primer derrame. La reconstrucción estima unos 536.000 m³. Son dos estimaciones con coberturas distintas. Sumarlas contaría dos veces parte del agua.": ["The company reported 334.000 m³ excluding the first spill. The reconstruction estimates around 536.000 m³. These estimates have different coverage. Adding them would count part of the water twice.", "A empresa informou 334.000 m³ sem o primeiro derramamento. A reconstrução estima cerca de 536.000 m³. As estimativas têm coberturas distintas. Somá-las contaria parte da água duas vezes."], "Descargas": ["Discharges", "Despejos"], "¿Cuánta agua con metales entró al estero?": ["How much metal-bearing water entered the creek?", "Quanta água com metais entrou no riacho?"], "En cada confluencia se suman las masas que transportan los afluentes por segundo. Dividir esa suma por el caudal total da la concentración después de la mezcla. Así, el mismo aporte de metal se diluye más cuando el río lleva más agua.": ["At a confluence the model adds the mass per second carried by each tributary. Dividing by total flow gives the mixed concentration. The same metal input is more diluted when the river carries more water.", "Em cada confluência somam-se as massas transportadas por segundo pelos afluentes. A divisão pela vazão total fornece a concentração após a mistura. O mesmo aporte de metal se dilui mais quando o rio leva mais água."], "C representa la concentración en mg/L a la distancia x en metros y al tiempo t en segundos. U es la velocidad media en m/s y K la dispersión longitudinal en m²/s. La corriente desplaza la descarga y la dispersión ensancha el frente. La pérdida de primer orden actúa sobre el exceso respecto del fondo inicial C₀.": ["C denotes concentration in mg/L at distance x in metres and time t in seconds. U is mean velocity in m/s and K is longitudinal dispersion in m²/s. Flow moves the discharge and dispersion broadens the front. First-order removal acts on excess above the initial background C₀.", "C representa a concentração em mg/L à distância x em metros e no tempo t em segundos. U é a velocidade média em m/s e K a dispersão longitudinal em m²/s. A corrente transporta o despejo e a dispersão alarga a frente. A remoção de primeira ordem atua sobre o excesso em relação ao fundo inicial C₀."], "Geometría, dispersión y pérdida": ["Geometry, dispersion and removal", "Geometria, dispersão e remoção"], "A partir del caudal Q en m³/s se estiman el ancho W y la profundidad h en metros. S es la pendiente. La simulación representativa usa fₖ = 4,027 y tasas de pérdida de 0,06398 h⁻¹ para manganeso y 0,1798 h⁻¹ para cobre. Sobre Los Almendros, donde hay tiempos de llegada medidos, la velocidad U se multiplica por un factor, que en esa simulación vale 1,678. Se dividen por 3.600 para operar en segundos. El sulfato se conserva y permite evaluar la dilución.": ["Flow Q in m³/s determines width W and depth h in metres. S is slope. The representative simulation uses fₖ = 4,027 and removal rates of 0,06398 h⁻¹ for manganese and 0,1798 h⁻¹ for copper. Above Los Almendros, where arrival times were measured, the velocity U is multiplied by a factor, which is 1,678 in that simulation. Dividing by 3.600 converts them to per-second rates. Sulfate is conservative and helps assess dilution.", "A vazão Q em m³/s determina a largura W e a profundidade h em metros. S é a declividade. A simulação representativa usa fₖ = 4,027 e taxas de remoção de 0,06398 h⁻¹ para manganês e 0,1798 h⁻¹ para cobre. Acima de Los Almendros, onde há tempos de chegada medidos, a velocidade U é multiplicada por um fator, que nessa simulação vale 1,678. A divisão por 3.600 converte as taxas para segundos. O sulfato é conservativo e ajuda a avaliar a diluição."], "Para resolver la hidráulica se reserva un aporte de 1,20514 m³/s en la descarga. La diferencia con el vertido efectivo se completa con agua de la composición del nodo. Esta simplificación puede exagerar la dilución cuando el vertido es pequeño.": ["The hydraulic calculation reserves 1,20514 m³/s at the discharge point. The difference from the actual input is filled with water of the node’s composition. This can overstate dilution at low discharge rates.", "O cálculo hidráulico reserva 1,20514 m³/s no ponto de despejo. A diferença é completada com água da composição do nó. Essa simplificação pode exagerar a diluição em despejos pequenos."], "El cálculo divide el río en celdas de unos 400 m. Usa volúmenes finitos explícitos, reconstrucción MUSCL con limitador de Van Leer y dispersión centrada. En cada paso se intercambia masa por las caras de las celdas y luego se multiplica el exceso por exp(−k Δt). La condición de estabilidad limita el paso interno de tiempo.": ["The river is split into cells of about 400 m. The solver uses explicit finite volumes, MUSCL reconstruction with a Van Leer limiter and centered dispersion. Each step transfers mass across cell faces, then multiplies excess by exp(−k Δt). The stability condition limits the internal time step.", "O rio é dividido em células de cerca de 400 m. O cálculo usa volumes finitos explícitos, reconstrução MUSCL com limitador de Van Leer e dispersão centrada. Cada passo troca massa pelas faces das células e multiplica o excesso por exp(−k Δt). A condição de estabilidade limita o passo interno de tempo."], "Transporte fluvial": ["River transport", "Transporte fluvial"], "¿Cómo se mueve el metal en el río?": ["How does the metal move through the river?", "Como o metal se desloca pelo rio?"], "Estimación indirecta en Los Almendros": ["Indirect estimate at Los Almendros", "Estimativa indireta em Los Almendros"], "Se relacionan mediciones simultáneas de conductividad eléctrica (CE, µS/cm) y manganeso (mg/L) en Junta Molina. En Los Almendros se aplica la relación cuando la CE alcanza al menos 1,5 veces la mediana del 8 al 10 de diciembre y cae entre 0,8 × 267 y 1,25 × 2.880 µS/cm. La banda multiplica el valor por 10 elevado a ±2 desviaciones residuales en escala logarítmica.": ["Paired conductivity (CE, µS/cm) and manganese (mg/L) readings at Junta Molina define this relationship. At Los Almendros, CE must reach at least 1,5 times the December 8–10 median and fall between 0,8 × 267 and 1,25 × 2.880 µS/cm. The band multiplies the estimate by 10 raised to ±2 residual standard deviations on the log scale.", "Medições simultâneas de condutividade (CE, µS/cm) e manganês (mg/L) em Junta Molina definem essa relação. Em Los Almendros, a CE deve atingir pelo menos 1,5 vez a mediana de 8 a 10 de dezembro e ficar entre 0,8 × 267 e 1,25 × 2.880 µS/cm. A faixa multiplica a estimativa por 10 elevado a ±2 desvios residuais na escala logarítmica."], "Error por estación y sustancia": ["Error by station and substance", "Erro por estação e substância"], "Para cada serie j se compara la simulación Ĉ con los n resultados positivos cuantificados C a la hora de cada muestra. El peso w es 1 para manganeso y sulfato, y 0,5 para cobre. Se usa sulfato solo antes de la fase ácida del 19 de diciembre. Junta Molina entra en el puntaje comparando cada muestra con lo que el modelo predice que se leería ahí, donde los dos brazos aún no se mezclan del todo: el agua mezclada más 0,244 veces lo que SF-AYL excede a esa agua. Ese coeficiente está medido con la conductividad. En Los Almendros se incluye el manganeso estimado con la CE.": ["Each series j compares simulated Ĉ with n positive quantified results C at sampling times. Weight w is 1 for manganese and sulfate and 0,5 for copper. Sulfate is used only before the December 19 acid phase. Junta Molina enters the score by comparing each sample with what the model predicts would be read there, where the two branches are not yet fully mixed: the mixed water plus 0,244 times the excess of SF-AYL over that water. That coefficient is measured with conductivity. Los Almendros contributes the CE-based manganese estimate.", "Cada série j compara a simulação Ĉ com n resultados positivos quantificados C no horário da coleta. O peso w é 1 para manganês e sulfato e 0,5 para cobre. Usa-se sulfato apenas antes da fase ácida de 19 de dezembro. Junta Molina entra na pontuação comparando cada amostra com o que o modelo prevê que seria lido ali, onde os dois braços ainda não se misturam totalmente: a água misturada mais 0,244 vezes o excesso de SF-AYL sobre essa água. Esse coeficiente é medido com a condutividade. Em Los Almendros entra o manganês estimado pela CE."], "Los dos términos de carga comparan la masa simulada y la inferida en Los Almendros del 1 al 8 y del 19 al 22 de diciembre. Para ambas se suma el caudal medido por el exceso sobre 0,6 mg/L en los mismos instantes disponibles. Así se penaliza también el error acumulado.": ["Two load terms compare simulated and inferred mass at Los Almendros for December 1–8 and 19–22. Both sum measured flow times excess above 0,6 mg/L at the same available times. This also penalizes cumulative error.", "Dois termos de carga comparam a massa simulada e a inferida em Los Almendros de 1 a 8 e de 19 a 22 de dezembro. Ambos somam a vazão medida vezes o excesso sobre 0,6 mg/L nos mesmos instantes disponíveis. Assim se penaliza também o erro acumulado."], "Selección por rechazo y contraste con las muestras": ["Rejection sampling and comparison with samples", "Seleção por rejeição e comparação com as amostras"], "El ajuste GLUE/ABC usa la semilla 2026. Primero prueba 1.200 combinaciones. Luego amplía en un 10 % los rangos del mejor 5 % dentro de los límites iniciales y prueba otras 1.200. Conserva las 100 con menor J de las 2.400. El mejor puntaje fue 0,2926 y el corte fue 0,368.": ["GLUE/ABC uses seed 2026. It first tests 1.200 combinations. It expands the ranges of the best 5% by 10% within the original bounds and tests another 1.200. The 100 lowest scores out of 2.400 are retained. The best score was 0,2926 and the cutoff was 0,368.", "O ajuste GLUE/ABC usa a semente 2026. Primeiro testa 1.200 combinações. Amplia em 10% os intervalos dos melhores 5% dentro dos limites iniciais e testa outras 1.200. Conserva as 100 menores pontuações entre 2.400. A melhor foi 0,2926 e o corte foi 0,368."], "Un factor de error de 2 representa una discrepancia típica del doble o la mitad. Un sesgo menor que 1 indica subestimación. La cifra principal es la mediana de las 100 simulaciones aceptadas, calculada en cada punto y cada hora, así que la curva no corresponde a una simulación en particular. Los percentiles 5 y 95 de esas simulaciones solo abarcan 95 de las 145 muestras de laboratorio de manganeso (66 %), así que el rango se amplía con el error del modelo: el exceso de manganeso sobre el nivel previo se multiplica y se divide por 2,14 (2,46 en cobre), el menor factor con que 9 de cada 10 de esas 145 muestras quedan dentro. Al calcular el factor dejando fuera un punto cada vez, quedan dentro 127 de 145 (88 %). En Los Almendros no hay muestras de laboratorio, pero el manganeso estimado cada 30 minutos desde la conductividad de la DGA, entre el 2 y el 21 de diciembre, sirve de contraste: queda dentro del rango ampliado en 382 de 392 casos (97 %) y en 303 (77 %) sin ampliar. Esas estimaciones no entran en el cálculo del factor, porque salen de una relación ajustada con las muestras de Junta Molina, son casi continuas y ya forman parte del puntaje de la calibración. La cobertura se calcula con las cuatro estaciones, incluida Junta Molina. Como se reutilizan muestras del ajuste, esta comparación es un diagnóstico interno. Aguas abajo de Junta Molina no hay muestras de la SMA y el factor es una extrapolación.": ["An error factor of 2 means a typical twofold discrepancy in either direction. A bias below 1 indicates underestimation. The headline figure is the median of the 100 accepted simulations, computed at each point and hour, so the curve is not any one simulation. The 5th and 95th percentiles of those simulations hold only 95 of the 145 laboratory manganese samples (66 %), so the range is widened with the model error: the manganese excess over the prior level is multiplied and divided by 2,14 (2,46 for copper), the smallest factor that keeps 9 in 10 of those 145 samples inside. Computing the factor while leaving out one point at a time, 127 of 145 stay inside (88 %). There are no laboratory samples at Los Almendros, but the manganese estimated every 30 minutes from the DGA conductivity, between December 2 and 21, serves as a check: 382 of 392 values fall within the widened range (97 %) and 303 (77 %) without widening. Those estimates do not enter the factor, because they come from a relation fitted to the Junta Molina samples, are nearly continuous and already count in the calibration score. Coverage includes all four stations, including Junta Molina. Reuse of fitting samples makes this an internal diagnostic. Below Junta Molina there are no SMA samples and the factor is an extrapolation.", "Um fator de erro de 2 indica uma discrepância típica do dobro ou da metade. Viés abaixo de 1 indica subestimação. O número principal é a mediana das 100 simulações aceitas, calculada em cada ponto e cada hora, então a curva não corresponde a uma simulação em particular. Os percentis 5 e 95 dessas simulações incluem apenas 95 das 145 amostras de laboratório de manganês (66 %), por isso a faixa é ampliada com o erro do modelo: o excesso de manganês sobre o nível anterior é multiplicado e dividido por 2,14 (2,46 no cobre), o menor fator com que 9 em cada 10 dessas 145 amostras ficam dentro. Ao calcular o fator deixando de fora um ponto de cada vez, ficam dentro 127 de 145 (88 %). Em Los Almendros não há amostras de laboratório, mas o manganês estimado a cada 30 minutos a partir da condutividade da DGA, entre 2 e 21 de dezembro, serve de contraste: 382 de 392 valores ficam dentro da faixa ampliada (97 %) e 303 (77 %) sem ampliação. Essas estimativas não entram no cálculo do fator, porque vêm de uma relação ajustada com as amostras de Junta Molina, são quase contínuas e já fazem parte da pontuação da calibração. A cobertura considera as quatro estações, incluindo Junta Molina. A reutilização de amostras do ajuste torna a comparação um diagnóstico interno. Abaixo de Junta Molina não há amostras da SMA e o fator é uma extrapolação."], "Parámetros y rangos del modelo": ["Model parameters and ranges", "Parâmetros e intervalos do modelo"], "La última columna indica cuánto del intervalo original se conserva. Un valor cercano al 100 % significa que los datos apenas acotaron ese parámetro.": ["The last column shows the fraction of the original range retained. A value near 100% means the data barely constrained that parameter.", "A última coluna indica quanto do intervalo original foi mantido. Um valor próximo de 100% significa que os dados pouco restringiram esse parâmetro."], "Ajuste y precisión": ["Fit and accuracy", "Ajuste e precisão"], "¿Cómo se eligieron los parámetros?": ["How were the parameters selected?", "Como os parâmetros foram escolhidos?"], "Los 13 puntos del modelo entregan series horarias. Los primeros 800 m toman el valor de Túnel Ortiga. Para un lugar entre A y B, f es la fracción de distancia recorrida y τ el tiempo que separa las subidas de la primera onda a media altura. Se interpolan las horas y se alinean ambas curvas antes de combinar sus concentraciones.": ["The 13 model sites provide hourly series. The first 800 m use Túnel Ortiga. Between A and B, f is the fraction of distance traveled and τ is the time between the first rising fronts at half height. The hourly data are interpolated and the two curves aligned before combining concentrations.", "Os 13 pontos fornecem séries horárias. Os primeiros 800 m usam o valor do Túnel Ortiga. Entre A e B, f é a fração da distância percorrida e τ é o intervalo entre as subidas da primeira onda à meia altura. Interpolam-se as horas e alinham-se as duas curvas antes de combinar as concentrações."], "Si se necesita un valor posterior al último instante T, se aproxima v mediante u × Cᴮ(T) / Cᴬ(T − τ). Al inicio se usa el primer dato disponible. Desde Ortiga, la primera onda tarda unas 8,2 horas hasta Junta Molina, 16,3 hasta Parque de la Familia y 48,9 hasta Llolleo. El máximo puede llegar más tarde.": ["Beyond the last time T, v is approximated by u × Cᴮ(T) / Cᴬ(T − τ). At the start the earliest available value is used. From Ortiga the first wave takes about 8,2 hours to Junta Molina, 16,3 to Parque de la Familia and 48,9 to Llolleo. The peak can arrive later.", "Após o último instante T, aproxima-se v por u × Cᴮ(T) / Cᴬ(T − τ). No início usa-se o primeiro dado disponível. A partir de Ortiga, a primeira onda leva cerca de 8,2 horas até Junta Molina, 16,3 até Parque de la Familia e 48,9 até Llolleo. O pico pode chegar depois."], "El promedio del tramo pondera por longitud ℓ los intervalos entre nodos y puntos cada 2 km. Si las concentraciones a y b coinciden, m vale a. El cálculo excluye canales y mar. El mapa usa 0,20 mg/L de manganeso total como referencia de riego. Los cortes de 0,4, 1 y 10 mg/L ayudan a ver diferencias. El indicador de alcance usa el punto más lejano de los 13 por encima de 0,53 mg/L.": ["The reach average weights intervals by length ℓ using nodes and points every 2 km. For equal endpoint concentrations a and b, m equals a. Canals and ocean are excluded. The map uses 0,20 mg/L total manganese as an irrigation reference. Breaks at 0,4, 1 and 10 mg/L help distinguish levels. The reach indicator uses the farthest of 13 sites above 0,53 mg/L.", "A média do trecho pondera os intervalos pelo comprimento ℓ usando nós e pontos a cada 2 km. Se as concentrações a e b forem iguais, m vale a. O cálculo exclui canais e mar. O mapa usa 0,20 mg/L de manganês total como referência para irrigação. Os cortes em 0,4, 1 e 10 mg/L ajudam a distinguir os níveis. O indicador de alcance usa o ponto mais distante entre os 13 acima de 0,53 mg/L."], "Lectura del mapa": ["Reading the map", "Leitura do mapa"], "¿Cómo se calcula el color entre dos puntos?": ["How is color calculated between sites?", "Como se calcula a cor entre dois pontos?"], "El catálogo reúne 904 trazados de la CNR, Cauce Unión y un esquema de 5 km para Lo Matta. De los 142 trazados de la CNR vinculados al recorrido, 42 son captaciones directas y 100 son ramales. Para asignar una toma se exige que esté a 500 m o menos del río y se excluyen las captaciones del Maipo aguas arriba de la confluencia.": ["The directory includes 904 CNR routes, Cauce Unión and a schematic 5 km reach for Lo Matta. Of 142 linked CNR routes, 42 are direct intakes and 100 are branches. Intakes must be within 500 m of the river. Maipo intakes upstream of the confluence are excluded.", "O catálogo reúne 904 traçados da CNR, Cauce Unión e um esquema de 5 km para Lo Matta. Dos 142 traçados da CNR ligados ao percurso, 42 são captações diretas e 100 são ramais. A captação deve ficar a até 500 m do rio. Excluem-se as tomadas do Maipo a montante da confluência."], "Caudal y tiempo de viaje en 906 perfiles": ["Flow and travel time for 906 profiles", "Vazão e tempo de viagem em 906 perfis"], "Se supone un canal trapezoidal con taludes de 1 a 1, ancho de fondo b y profundidad y. A es el área mojada y R el radio hidráulico. La ecuación de Manning usa una pendiente S de 0,0005 y una rugosidad n de 0,025. Se divide la longitud L en metros por la velocidad en m/s y se repite con 50 % más y 50 % menos de caudal, manteniendo la sección.": ["A trapezoid with 1 to 1 side slopes, bottom width b and depth y gives flow area A and hydraulic radius R. Manning’s equation uses slope S of 0,0005 and roughness n of 0,025. Length L in metres divided by speed in m/s gives travel time. Flow is also varied by ±50% at fixed area.", "Supõe-se um canal trapezoidal com taludes de 1 para 1, largura de fundo b e profundidade y. A é a área molhada e R o raio hidráulico. A equação de Manning usa declividade S de 0,0005 e rugosidade n de 0,025. Divide-se o comprimento L em metros pela velocidade em m/s e repete-se com vazão 50% maior e menor, mantendo a seção."], "Perfil": ["Profile", "Perfil"], "Fondo b (m)": ["Bottom b (m)", "Fundo b (m)"], "Profundidad y (m)": ["Depth y (m)", "Profundidade y (m)"], "Subderivado": ["Secondary branch", "Subderivação"], "0,45": ["0,45", "0,45"], "0,25": ["0,25", "0,25"], "Ramal": ["Branch", "Ramal"], "1,00": ["1,00", "1,00"], "0,50": ["0,50", "0,50"], "Principal": ["Main canal", "Principal"], "2,00": ["2,00", "2,00"], "0,85": ["0,85", "0,85"], "4,00": ["4,00", "4,00"], "1,40": ["1,40", "1,40"], "4,75": ["4,75", "4,75"], "1,60": ["1,60", "1,60"], "Las Mercedes usa el caudal histórico de Carena, 10,16 m³/s. Con 10,16 m² de sección, el agua avanzaría a 1 m/s y recorrería 21 km en 5 h 50 min. La cifra depende de que la toma estuviera abierta al entrar el agua.": ["Las Mercedes uses the historical Carena flow of 10,16 m³/s. With an area of 10,16 m², water would move at 1 m/s and travel 21 km in 5 h 50 min. This requires an open intake at the time of entry.", "Las Mercedes usa a vazão histórica de Carena de 10,16 m³/s. Com área de 10,16 m², a água avançaria a 1 m/s e percorreria 21 km em 5 h 50 min. Isso exige que a tomada estivesse aberta no momento da entrada."], "Dos cálculos con finalidades distintas": ["Two calculations for different questions", "Dois cálculos com objetivos distintos"], "Para 107 destinos se pudo reconstruir la ruta desde el río. El Resumen traslada el manganeso total de la toma al destino con el desfase T y sin pérdidas. Supone captación continua. En el análisis de cierre se verifica si la toma seguía abierta en t − T. Una toma cerrada impide un nuevo ingreso, pero el agua que ya entró puede seguir circulando.": ["Routes from the river could be traced to 107 destinations. The overview delays total manganese at the intake by T without loss, assuming continuous intake. The closure analysis checks whether the intake was open at t − T. Closing it stops new input while water already inside may still move.", "Foi possível reconstruir a rota do rio até 107 destinos. O resumo transfere o manganês total da tomada com atraso T e sem perdas, supondo captação contínua. A análise de fechamento verifica se a tomada estava aberta em t − T. Fechá-la impede nova entrada, mas a água que já entrou pode continuar circulando."], "El segundo cálculo simula nueve metales disueltos en 144 canales, con 1.296 combinaciones. Cada concentración inicial es la mediana de resultados cuantificados en Junta Molina del 25 de noviembre al 20 de diciembre. Se compara un pulso breve (I), con σ₀ igual al menor entre 0,06 L y 100 m, y una descarga de 47 h 36 min (II). Se usa D = 5 m²/s, tiempos en segundos y dispersión sin reacciones. La función de error erf integra el pulso prolongado.": ["The second calculation models nine dissolved metals in 144 canals, giving 1.296 combinations. Initial concentrations are medians of quantified results at Junta Molina from November 25 to December 20. A short pulse (I), with σ₀ equal to the smaller of 0,06 L and 100 m, is compared with a 47 h 36 min discharge (II). The model uses D = 5 m²/s, seconds and dispersion without reactions. The error function erf integrates the longer pulse.", "O segundo cálculo simula nove metais dissolvidos em 144 canais, em 1.296 combinações. A concentração inicial é a mediana dos resultados quantificados em Junta Molina de 25 de novembro a 20 de dezembro. Compara-se um pulso breve (I), com σ₀ igual ao menor entre 0,06 L e 100 m, com um despejo de 47 h 36 min (II). Usa-se D = 5 m²/s, tempos em segundos e dispersão sem reações. A função de erro erf integra o pulso prolongado."], "Canales de riego": ["Irrigation canals", "Canais de irrigação"], "¿Qué se puede estimar en los canales?": ["What can be estimated in the canals?", "O que se pode estimar nos canais?"], "En Llolleo se multiplica el caudal del Maipo en m³/s por el exceso de manganeso en mg/L y la duración en segundos. C₀ es la concentración inicial del río. Hasta el 22 de diciembre a las 06:00, la estimación fluvial es de 42 toneladas adicionales, con una banda de 9,4 a 396 toneladas.": ["At Llolleo, Maipo flow in m³/s is multiplied by excess manganese in mg/L and duration in seconds. C₀ is the initial river concentration. Through December 22 at 06:00, the river estimate is 42 additional tonnes, with a band of 9,4 to 396 tonnes.", "Em Llolleo, multiplica-se a vazão do Maipo em m³/s pelo excesso de manganês em mg/L e pela duração em segundos. C₀ é a concentração inicial do rio. Até 22 de dezembro às 06:00, a estimativa fluvial é de 42 toneladas adicionais, com faixa de 9,4 a 396 toneladas."], "Comparación con una corriente constante": ["Constant-current comparison", "Comparação com corrente constante"], "La comparación a 1, 2, 5 y 10 km usa una corriente u de 0,15 m/s y profundidad h de 5 m. Las alternativas son 0,05 m/s con 2 m y 0,30 m/s con 10 m. El caudal de referencia es 64,249 m³/s. La dispersión lateral σᵧ crece con el viaje en segundos. La distancia x se mide en metros siguiendo la corriente, cuya dirección local se desconoce.": ["Comparisons at 1, 2, 5 and 10 km assume current speed u of 0,15 m/s and depth h of 5 m. Alternatives use 0,05 m/s with 2 m and 0,30 m/s with 10 m. Reference flow is 64,249 m³/s. Lateral spread σᵧ grows with travel time in seconds. Distance x is in metres along the current, whose local direction is unknown.", "A comparação a 1, 2, 5 e 10 km usa corrente u de 0,15 m/s e profundidade h de 5 m. As alternativas usam 0,05 m/s com 2 m e 0,30 m/s com 10 m. A vazão de referência é 64,249 m³/s. A dispersão lateral σᵧ cresce com o tempo em segundos. A distância x é medida em metros ao longo da corrente, cuja direção local é desconhecida."], "Desembocadura y mar": ["Estuary and ocean", "Foz e mar"], "¿Cuánto manganeso pudo llegar al Pacífico?": ["How much manganese could have reached the Pacific?", "Quanto manganês pode ter chegado ao Pacífico?"], "El análisis usa manganeso disuelto medido. Si falta, se estima como el 89 % del total. El 20 de diciembre la fracción observada fue mucho menor, de modo que la sustitución puede sobreestimar la exposición. Para comparar duraciones se promedian las muestras por hora, se interpolan los huecos y se calcula una media móvil de 96 horas con al menos 72 valores horarios.": ["The analysis uses measured dissolved manganese. Missing values are estimated at 89% of total manganese. The observed fraction was much lower on December 20, so this substitution may overstate exposure. Samples are averaged by hour, gaps interpolated and a rolling 96-hour average calculated with at least 72 hourly values.", "A análise usa manganês dissolvido medido. Na ausência de dados, estima-se 89% do total. A fração observada em 20 de dezembro foi bem menor, portanto a substituição pode superestimar a exposição. Calculam-se médias horárias, interpolam-se lacunas e calcula-se a média móvel de 96 horas com pelo menos 72 valores horários."], "Los cocientes usan el máximo para exposición breve y la media del período para exposición prolongada, en mg/L. Se ajustan una distribución normal y otra logística al logaritmo de los umbrales de 17 especies para exposición breve y 14 para prolongada. La función acumulada F estima la fracción potencialmente afectada. HC₅ corresponde al percentil 5. El intervalo del 95 % se obtiene al repetir el ajuste con 2.000 remuestreos de especies con reemplazo.": ["Ratios use peak concentration for short exposure and the period mean for long exposure in mg/L. Normal and logistic distributions are fitted to log thresholds for 17 short-term and 14 long-term species tests. The cumulative function F estimates the potentially affected fraction. HC₅ is the 5th percentile. A 95% interval is calculated by refitting 2.000 bootstrap samples of species with replacement.", "Os quocientes usam o máximo para exposição breve e a média do período para exposição prolongada em mg/L. Ajustam-se distribuições normal e logística ao logaritmo dos limiares de 17 espécies para exposição breve e 14 para prolongada. A função acumulada F estima a fração potencialmente afetada. HC₅ é o percentil 5. O intervalo de 95% resulta de 2.000 reamostragens de espécies com reposição."], "La suma de unidades tóxicas combina manganeso disuelto y cobre total, y se compara con el 21 al 24 de noviembre. Supone efectos aditivos. Las fichas de especies marinas, plantas y cultivos se interpretan por separado según el medio y la duración del ensayo. Para atribuir mortalidad, daños en cultivos o pérdidas agrícolas harían falta observaciones locales de exposición y daño.": ["The sum of toxic units combines dissolved manganese and total copper and is compared with November 21–24. It assumes additive effects. Marine species, plants and crops are interpreted separately by medium and test duration. Attributing mortality, crop damage or agricultural losses would require local observations of exposure and harm.", "A soma das unidades tóxicas combina manganês dissolvido e cobre total e é comparada com 21 a 24 de novembro. Pressupõe efeitos aditivos. Espécies marinhas, plantas e culturas são avaliadas separadamente conforme o meio e a duração do ensaio. Atribuir mortalidade, danos às culturas ou perdas agrícolas exigiria observações locais de exposição e dano."], "Impacto y exposición": ["Effects and exposure", "Impacto e exposição"], "¿Cómo se evalúa la exposición de los organismos?": ["How is exposure assessed?", "Como se avalia a exposição dos organismos?"], "Se toma como fondo F la mediana local del 21 al 24 de noviembre. En el intervalo del 8 al 18 de diciembre se ajusta una recta al logaritmo natural del exceso positivo. Su pendiente es −k por día y H es el tiempo que tarda ese exceso en reducirse a la mitad. El 18 marca el final del ajuste. La proyección incorpora el derrame posterior y comienza con la concentración simulada Cᵢ del 22 a las 06:00.": ["Background F is the local median for November 21–24. A line is fitted to the natural logarithm of positive excess from December 8 to 18. Its slope is −k per day and H is the half-life of the excess. December 18 ends the fitting period. The projection includes the later spill and starts at simulated concentration Cᵢ on December 22 at 06:00.", "O fundo F é a mediana local de 21 a 24 de novembro. Ajusta-se uma reta ao logaritmo natural do excesso positivo entre 8 e 18 de dezembro. A inclinação é −k por dia e H é a meia-vida do excesso. O dia 18 encerra o período de ajuste. A projeção inclui o derramamento posterior e começa com a concentração simulada Cᵢ de 22 de dezembro às 06:00."], "El plazo d₂₀ cuenta días hasta quedar a lo sumo un 20 % por encima del fondo. Si ya se cumple, vale cero. Para k ≤ 0 no se proyecta un plazo finito de descenso. En las cuatro estaciones el intervalo de k incluye cero. Una descarga posterior cambiaría la trayectoria.": ["The time d₂₀ counts days until the concentration is at most 20% above background. It is zero if the target is already met. For k ≤ 0 a finite decline time cannot be projected. The interval for k includes zero at all four sites. A further discharge would change the trajectory.", "O prazo d₂₀ conta dias até ficar no máximo 20% acima do fundo. Se a meta já foi atingida, vale zero. Para k ≤ 0 não se projeta um prazo finito de queda. Nas quatro estações o intervalo de k inclui zero. Um novo despejo mudaria a trajetória."], "Proyección anual para Junta Molina": ["One-year projection for Junta Molina", "Projeção anual para Junta Molina"], "B(d) interpola las medianas mensuales de Los Almendros. M₀ es la masa retenida aguas arriba, estimada por diferencia entre la entrada y el paso por Junta Molina, unas 171 toneladas expresadas en kg para el cálculo. Con Q = 21,079 m³/s se ensayan semividas Y de 0,5, 4 y 8 años. Al restar el aporte inicial del sedimento S₀ del componente rápido se evita contar dos veces la misma masa.": ["B(d) interpolates monthly medians at Los Almendros. M₀ is the estimated mass retained upstream, the difference between input and passage at Junta Molina, about 171 tonnes expressed in kg for the calculation. With Q = 21,079 m³/s the model tests half-lives Y of 0,5, 4 and 8 years. Subtracting initial sediment input S₀ from the fast component avoids double counting.", "B(d) interpola medianas mensais de Los Almendros. M₀ é a massa retida a montante, estimada pela diferença entre a entrada e a passagem por Junta Molina, cerca de 171 toneladas expressas em kg no cálculo. Com Q = 21,079 m³/s são testadas meias-vidas Y de 0,5, 4 e 8 anos. Subtrair o aporte inicial do sedimento S₀ do componente rápido evita a dupla contagem."], "Recuperación": ["Recovery", "Recuperação"], "¿Cómo se proyecta la recuperación?": ["How is recovery projected?", "Como se projeta a recuperação?"], "Criterios de análisis": ["Analysis criteria", "Critérios de análise"], "Criterios para interpretar cada resultado": ["How to interpret each result", "Critérios para interpretar cada resultado"], "Alcance interactivo": ["Explore the reach", "Alcance interativo"], "El mapa combina muestras de agua, estimaciones a partir de sensores y simulaciones. Aquí se explica cómo se obtiene cada cifra, qué supuestos se usan y hasta dónde permiten llegar los datos.": ["The map combines water samples, sensor-based estimates and simulations. This section explains each calculation, its assumptions and what the available evidence supports.", "O mapa reúne amostras de água, estimativas com sensores e simulações. Esta seção explica cada cálculo, as hipóteses adotadas e o que os dados permitem concluir."], "En esta sección": ["In this section", "Nesta seção"], "Modelo fluvial y hora del primer derrame": ["River model and first spill time", "Modelo fluvial e horário do primeiro derramamento"], "Miguel Cárcamo Vásquez · Código de transporte y calibración": ["Miguel Cárcamo Vásquez · Transport and calibration code", "Miguel Cárcamo Vásquez · Código de transporte e calibração"], "Mala Espina · Cronología del primer rebalse, 9 de diciembre de 2026": ["Mala Espina · First overflow timeline, December 9, 2026", "Mala Espina · Cronologia do primeiro transbordamento, 9 de dezembro de 2026"], "Versión de la aplicación": ["App version", "Versão do aplicativo"], "Fecha y hora de edición": ["Build date and time", "Data e hora da edição"], "B es la mediana entre enero y el 24 de noviembre de 2026. La comparación requiere al menos cinco muestras por período en el mismo punto. R₅₀ compara las medianas y Rmáx indica cuántas veces el valor previo representa el máximo desde el 25 de noviembre. Para un umbral superior L se cuenta qué fracción de las muestras supera L. La frecuencia de muestreo puede cambiar durante un derrame.": ["B is the median from January through November 24, 2026. Comparisons require at least five samples per period at the same station. R₅₀ compares medians and Rmax is the peak since November 25 divided by the previous median. For an upper threshold L, the fraction of samples above L is reported. Sampling frequency may change during a spill.", "B é a mediana de janeiro a 24 de novembro de 2026. A comparação exige pelo menos cinco amostras por período no mesmo ponto. R₅₀ compara as medianas e Rmáx é o máximo desde 25 de novembro dividido pela mediana anterior. Para um limite superior L, calcula-se a fração de amostras acima de L. A frequência da coleta pode mudar durante um derramamento."]});
Object.assign(dic,{"El color de cada tramo indica la concentración estimada de manganeso total en el agua (mg/L). El modelo usa mediciones de los puntos de monitoreo del río para calcular cómo se desplaza y se diluye el manganeso desde Los Bronces hasta la desembocadura del Maipo. Elige una fecha y una hora para seguir el recorrido. Las barras indican cuándo hubo descargas y cuánto se vertió por segundo.": ["The color of each reach shows the estimated concentration of total manganese in the water (mg/L). The model uses measurements from river monitoring sites to calculate how manganese moves and becomes diluted from Los Bronces to the mouth of the Maipo. Choose a date and time to follow its progress. The bars show when discharges occurred and how much water was released per second.", "A cor de cada trecho indica a concentração estimada de manganês total na água (mg/L). O modelo usa medições dos pontos de monitoramento do rio para calcular como o manganês se desloca e se dilui de Los Bronces até a foz do Maipo. Escolha a data e a hora para acompanhar o percurso. As barras indicam quando ocorreram os despejos e o volume lançado por segundo."], "¿Hasta dónde hay mediciones?": ["How far downstream were samples taken?", "Até onde há medições?"], "La última estación con muestras de la serie de la SMA es Junta Molina, a 29,39 km de Los Bronces. Aguas abajo, esa serie no permite verificar las concentraciones que estima el modelo. Para saber si el agua es apta para beber, regar o bañarse, consulta las indicaciones de las autoridades.": ["Junta Molina, 29,39 km downstream of Los Bronces, is the last station with samples in the SMA series. Those data cannot verify the estimated concentrations farther downstream. Follow official guidance on drinking, irrigation and bathing.", "Junta Molina, a 29,39 km de Los Bronces, é a última estação com amostras na série da SMA. A jusante, essa série não permite verificar as concentrações estimadas pelo modelo. Para saber se a água é adequada para beber, irrigar ou tomar banho, consulte as orientações das autoridades."], "La altura de las barras indica cuántos litros de agua con metales entraron al estero San Francisco por segundo. El color distingue el tipo de descarga.": ["Bar height shows how many litres of metal-bearing water entered San Francisco Creek per second. Color identifies the type of discharge.", "A altura das barras indica quantos litros de água com metais entraram no riacho San Francisco por segundo. A cor distingue o tipo de despejo."], "Según la simulación, la concentración de manganeso alcanzó su máximo en Junta Molina unas 9 horas después que en Túnel Ortiga. En la confluencia con el Maipo, el desfase respecto de Túnel Ortiga fue de unas 34 horas.": ["In the simulation, manganese peaked at Junta Molina about 9 hours after Túnel Ortiga. At the Maipo confluence, the peak came about 34 hours after Túnel Ortiga.", "Na simulação, a concentração de manganês atingiu o pico em Junta Molina cerca de 9 horas depois do Túnel Ortiga. Na confluência com o Maipo, o pico ocorreu cerca de 34 horas depois do Túnel Ortiga."], "Concentración de manganeso a lo largo del tiempo": ["Manganese concentration over time", "Concentração de manganês ao longo do tempo"], "puedes comparar las bocatomas. La de Las Mercedes se cerró el 19 de diciembre. La tarjeta del canal muestra qué concentración de manganeso se habría registrado si hubiera seguido abierta.": ["you can compare intakes. The Las Mercedes intake closed on December 19. The canal card estimates the manganese concentration if the intake had stayed open.", "você pode comparar as captações. A tomada de Las Mercedes foi fechada em 19 de dezembro. O cartão do canal estima a concentração de manganês se a tomada tivesse permanecido aberta."], "El máximo de manganeso depende del caudal supuesto para las horas sin balance del 20 de diciembre. La conductividad registrada por la DGA sugiere una concentración menor.": ["The manganese peak depends on the assumed flow for the missing hours of the December 20 report. Conductivity recorded by the DGA suggests a lower concentration.", "O pico de manganês depende da vazão presumida para as horas sem balanço de 20 de dezembro. A condutividade registrada pela DGA sugere uma concentração menor."], "El balance de la empresa cubre del 27 de noviembre al 20 de diciembre a las 14:00. Quedan fuera el primer derrame y las últimas horas del día 20.": ["The company’s report covers November 27 through December 20 at 14:00. It excludes the first spill and the last hours of December 20.", "O balanço da empresa cobre de 27 de novembro até as 14:00 de 20 de dezembro. Ficam de fora o primeiro derramamento e as últimas horas do dia 20."], "En Junta Molina, las 41 muestras del derrame superaron el límite de 0,20 mg/L. Las 74 muestras previas también lo superaban. Durante el derrame aumentó la concentración.": ["At Junta Molina, all 41 spill samples exceeded 0,20 mg/L. All 74 earlier samples also exceeded this limit. Concentrations rose during the spill.", "Em Junta Molina, as 41 amostras do derramamento superaram o limite de 0,20 mg/L. As 74 amostras anteriores também o superavam. Durante o derramamento a concentração aumentou."], "El pH del río llegó a 4,30 el 19 de diciembre. Para conocer la concentración de manganeso se necesitan otras mediciones.": ["River pH reached 4,30 on December 19. Other measurements are needed to determine the manganese concentration.", "O pH do rio chegou a 4,30 em 19 de dezembro. São necessárias outras medições para determinar a concentração de manganês."], "El primer derrame ocurrió el 25 de noviembre de 2026. Según Anglo American, la última descarga comenzó la madrugada del 19 de diciembre y terminó el 20 a las 23:51. La SMA constató unos 10 L/s la mañana del 21 de diciembre.": ["The first spill occurred on November 25, 2026. According to Anglo American, the last discharge began early on December 19 and ended on December 20 at 23:51. The SMA observed about 10 L/s on the morning of December 21.", "O primeiro derramamento ocorreu em 25 de novembro de 2026. Segundo a Anglo American, o último despejo começou na madrugada de 19 de dezembro e terminou no dia 20 às 23:51. A SMA constatou cerca de 10 L/s na manhã de 21 de dezembro."], "Las barras indican el caudal medio diario de agua con metales que la empresa declaró haber vertido al estero San Francisco, en litros por segundo (L/s). El balance comienza el 27 de noviembre a las 14:00 y excluye el primer derrame. El gráfico siguiente compara lo declarado con la estimación del modelo.": ["Bars show the daily average flow of metal-bearing water the company reported releasing into San Francisco Creek, in litres per second (L/s). The report starts at 14:00 on November 27 and excludes the first spill. The next chart compares reported and modeled flows.", "As barras mostram a vazão média diária de água com metais que a empresa declarou ter lançado no riacho San Francisco, em litros por segundo (L/s). O balanço começa às 14:00 de 27 de novembro e exclui o primeiro derramamento. O próximo gráfico compara as vazões informadas e estimadas."], "El último promedio del balance solo incluye las primeras 14 horas del 20 de diciembre. La empresa no informó caudales para el 21 ni el 22 en ese documento.": ["The last average covers only the first 14 hours of December 20. The company reported no flows for December 21 or 22 in that document.", "A última média do balanço inclui apenas as primeiras 14 horas de 20 de dezembro. A empresa não informou vazões para os dias 21 e 22 nesse documento."], "El balance agrupa las descargas en períodos de 24 horas, de las 14:00 de un día a las 14:00 del siguiente. La tabla detalla el horario de cada episodio.": ["The report groups discharges into 24-hour periods from 14:00 to 14:00 the next day. The table gives the time of each event.", "O balanço agrupa os despejos em períodos de 24 horas, das 14:00 de um dia às 14:00 do dia seguinte. A tabela informa o horário de cada episódio."], "Anglo American entregó a la Superintendencia del Medio Ambiente (SMA) los análisis de las muestras de agua que tomó en 2026. Las últimas son del 20 de diciembre. La fecha de la última medición varía según la estación y la sustancia.": ["Anglo American submitted its 2026 water sample results to Chile’s environmental regulator (SMA). The latest samples are from December 20. The last measurement date varies by station and substance.", "A Anglo American entregou à Superintendência do Meio Ambiente (SMA) os resultados das amostras de água coletadas em 2026. As mais recentes são de 20 de dezembro. A data da última medição varia conforme a estação e a substância."], "Elige una estación y un parámetro. La comparación usa la mediana de las muestras tomadas en ese mismo lugar antes del 25 de noviembre como referencia para interpretar la última medición disponible.": ["Select a station and parameter. The comparison uses the median of samples collected at the same site before November 25 to interpret the latest available reading.", "Escolha uma estação e um parâmetro. A comparação usa a mediana das amostras coletadas no mesmo local antes de 25 de novembro para interpretar a última medição disponível."], "El eje vertical usa una escala logarítmica. Cada marca equivale a diez veces la anterior. Así se distinguen las concentraciones bajas y los máximos del derrame en un mismo gráfico. El pH se muestra en una escala lineal.": ["The vertical axis uses a logarithmic scale. Each tick is ten times the previous one, making low concentrations and spill peaks visible together. The pH chart uses a linear scale.", "O eixo vertical usa escala logarítmica. Cada marca equivale a dez vezes a anterior. Assim é possível ver concentrações baixas e picos do derramamento no mesmo gráfico. O pH usa escala linear."], "La última estimación de manganeso a partir de la conductividad fue de 3,45 mg/L, el 21 de diciembre a las 09:44. La franja indica el margen de incertidumbre. Las lecturas posteriores de la DGA corresponden a otros parámetros.": ["The last conductivity-based manganese estimate was 3,45 mg/L on December 21 at 09:44. The band shows uncertainty. Later DGA readings cover other parameters.", "A última estimativa de manganês a partir da condutividade foi de 3,45 mg/L, em 21 de dezembro às 09:44. A faixa indica a incerteza. As leituras posteriores da DGA correspondem a outros parâmetros."], "El 22 de diciembre a las 10:44, la DGA registró un caudal de 17,37 m³/s en el Mapocho a la altura de Los Almendros. En Cronología puedes consultar el caudal que la minera vertió al estero San Francisco.": ["On December 22 at 10:44, the DGA recorded a flow of 17,37 m³/s in the Mapocho at Los Almendros. The timeline shows how much water the mine discharged into San Francisco Creek.", "Em 22 de dezembro às 10:44, a DGA registrou vazão de 17,37 m³/s no Mapocho em Los Almendros. A cronologia mostra a vazão despejada pela mineradora no riacho San Francisco."], "La tabla reúne las cifras publicadas en la prensa. Cuando se desconoce la fecha de la toma de la muestra, se indica la de publicación. Algunos resultados también aparecen en la comparación anterior.": ["The table compiles figures reported by the press. Publication dates are shown when sampling dates are unknown. Some results also appear in the previous comparison.", "A tabela reúne os dados publicados na imprensa. Quando a data de coleta é desconhecida, indica-se a data de publicação. Alguns resultados também aparecem na comparação anterior."], "El modelo estima cuánto tardaría el agua en recorrer cada canal. Para los 144 canales y ramales vinculados al recorrido del derrame, también calcula cómo se dispersarían nueve metales disueltos si entrara agua del río.": ["The model estimates travel time through each canal. For the 144 canals and branches linked to the spill route, it also estimates how nine dissolved metals would spread if river water entered.", "O modelo estima quanto tempo a água levaria para percorrer cada canal. Para os 144 canais e ramais ligados ao percurso do derramamento, também calcula como nove metais dissolvidos se dispersariam se entrasse água do rio."], "El círculo sigue el avance del agua desde la entrada del tramo. El reloj cuenta el tiempo de viaje desde ese punto. La hora cero corresponde al inicio de esta simulación del canal.": ["The circle tracks water from the start of the reach. The clock measures travel time from that point. Hour zero marks the start of this canal simulation.", "O círculo acompanha o avanço da água a partir da entrada do trecho. O relógio conta o tempo de viagem desde esse ponto. A hora zero marca o início da simulação do canal."], "El cálculo sigue el tramo continuo más largo de cada canal. Si se conoce la ubicación de la bocatoma o de una conexión cercana, el recorrido parte desde allí. En los demás casos se sigue el orden de los puntos del trazado. Para Lo Matta se usa un tramo hipotético de 5 km sin ubicación confirmada.": ["The calculation follows the longest continuous reach of each canal. A known intake or nearby connection determines the starting end. Otherwise, the route follows the order of the mapped points. Lo Matta uses a hypothetical 5 km reach with no confirmed location.", "O cálculo segue o trecho contínuo mais longo de cada canal. A tomada ou conexão próxima, quando conhecida, define a origem. Nos demais casos, segue-se a ordem dos pontos do traçado. Para Lo Matta usa-se um trecho hipotético de 5 km sem localização confirmada."], "Las 35 filas muestran la concentración estimada de manganeso en el río frente a cada bocatoma, incluso en las que se cerraron. Para ubicar una bocatoma en el mapa, selecciona el nombre del canal.": ["The 35 rows show estimated manganese concentrations in the river at each intake, including those that closed. Select a canal name to locate its intake on the map.", "As 35 linhas mostram a concentração estimada de manganês no rio diante de cada tomada, inclusive as que foram fechadas. Selecione o nome do canal para localizar a tomada no mapa."], "Para evaluar el posible impacto del derrame, comparamos las concentraciones de metales en las muestras del río con las que produjeron efectos en ensayos de laboratorio. La duración de la exposición también influye en el resultado.": ["To assess potential effects, we compare metal concentrations in river samples with those that caused effects in laboratory tests. Exposure duration also matters.", "Para avaliar o possível impacto do derramamento, comparamos as concentrações de metais nas amostras do rio com as que produziram efeitos em ensaios de laboratório. A duração da exposição também influencia o resultado."], "¿Qué falta para confirmar daños?": ["What evidence would confirm harm?", "O que falta para confirmar danos?"], "Para atribuir al derrame una enfermedad, la muerte de peces o daños en cultivos, se necesitan datos de exposición y análisis de las personas, los organismos, los suelos o los alimentos afectados.": ["Linking illness, fish deaths or crop damage to the spill requires exposure data and tests of affected people, organisms, soil or food.", "Para atribuir doenças, morte de peixes ou danos às culturas ao derramamento, são necessários dados de exposição e análises de pessoas, organismos, solos ou alimentos afetados."], "Una ficha rosada indica que la concentración de manganeso disuelto en el río alcanzó o superó la del ensayo. La CL50 es la concentración a la que murió la mitad de los organismos en el laboratorio. La CE50 corresponde a un efecto del 50 % en la respuesta estudiada. Cada ficha incluye el tiempo de exposición.": ["A pink card means dissolved manganese in the river reached or exceeded the test concentration. LC50 is the concentration at which half the organisms died in the laboratory. EC50 corresponds to a 50% effect on the response studied. Each card lists exposure duration.", "Uma ficha rosa indica que o manganês dissolvido no rio atingiu ou superou a concentração do ensaio. A CL50 é a concentração em que metade dos organismos morreu no laboratório. A CE50 corresponde a um efeito de 50% na resposta estudada. Cada ficha indica o tempo de exposição."], "En la desembocadura del Maipo, el modelo estima un máximo de": ["At the mouth of the Maipo, the model estimates a peak of", "Na foz do Maipo, o modelo estima um pico de"], "La proyección supone que los vertidos terminaron el 20 de diciembre a las 23:51.": ["The projection assumes discharges ended on December 20 at 23:51.", "A projeção pressupõe que os despejos terminaram em 20 de dezembro às 23:51."], "Según Anglo American, a esa hora terminó la descarga que comenzó el día 19. Para incluir el paso de esa descarga por el río, la proyección parte de la concentración de manganeso estimada en cada estación el 22 de diciembre a las 06:00. La SMA constató unos 10 L/s la mañana del 21 de diciembre.": ["According to Anglo American, that is when the discharge that began on December 19 ended. To account for its passage downstream, the projection starts at the estimated manganese concentration at each station on December 22 at 06:00. The SMA observed about 10 L/s on the morning of December 21.", "Segundo a Anglo American, nesse horário terminou o despejo iniciado no dia 19. Para incluir sua passagem pelo rio, a projeção parte da concentração de manganês estimada em cada estação em 22 de dezembro às 06:00. A SMA constatou cerca de 10 L/s na manhã de 21 de dezembro."], "¿Qué tan precisos son estos plazos?": ["How precise are these estimates?", "Qual é a precisão desses prazos?"], "La serie de laboratorio disponible termina el 20 de diciembre. Las muestras posteriores permitirán comprobar la concentración inicial de la proyección y revisar los plazos de recuperación.": ["The available laboratory series ends on December 20. Later samples will help check the starting concentration and refine the estimated recovery times.", "A série de laboratório disponível termina em 20 de dezembro. Amostras posteriores permitirão verificar a concentração inicial da projeção e revisar os prazos de recuperação."], "Los puntos naranjas representan las mediciones de manganeso. La línea azul sigue el paso de la última descarga según el modelo. La línea discontinua proyecta el descenso si cesan los vertidos y la franja muestra el rango simulado. Elige otro ritmo de descenso para comparar los plazos.": ["Orange dots represent manganese measurements. The blue line tracks the simulated passage of the last discharge. The dashed line projects the decline if discharges stop and the band shows the modeled range. Select a different rate of decline to compare recovery times.", "Os pontos laranja representam as medições de manganês. A linha azul acompanha a passagem simulada do último despejo. A linha tracejada projeta a queda se os despejos cessarem e a faixa mostra o intervalo simulado. Escolha outro ritmo de queda para comparar os prazos."], "¿Cómo se estimó el ritmo de descenso?": ["How was the rate of decline estimated?", "Como se estimou o ritmo de queda?"], "Para interpretar una medición de diciembre, compárala con las de diciembre de años anteriores. En cada mes, el punto marca la mediana histórica y la barra reúne el 80 % central de las mediciones.": ["Compare a December reading with readings from December in earlier years. For each month, the dot marks the historical median and the bar spans the central 80% of measurements.", "Para interpretar uma medição de dezembro, compare-a com as de dezembro de anos anteriores. Em cada mês, o ponto indica a mediana histórica e a barra abrange os 80% centrais das medições."], "El análisis combina muestras de agua, registros de sensores y simulaciones. Cada apartado explica qué datos se usaron, cómo se hicieron los cálculos y qué conclusiones permiten sacar.": ["The analysis combines water samples, sensor readings and simulations. Each section describes the data, the calculations and the conclusions they support.", "A análise combina amostras de água, registros de sensores e simulações. Cada seção explica quais dados foram usados, como foram feitos os cálculos e quais conclusões permitem tirar."], "El agua recorre 216,72 km desde Los Bronces hasta la desembocadura del Maipo. La estación de Junta Molina, a 29,39 km del origen, es el último punto del recorrido con muestras de laboratorio en la serie de la SMA. Aguas abajo, el modelo usa caudales estimados.": ["Water travels 216,72 km from Los Bronces to the mouth of the Maipo. Junta Molina, 29,39 km from the source, is the last site with laboratory samples in the SMA series. Farther downstream the model relies on estimated flows.", "A água percorre 216,72 km de Los Bronces até a foz do Maipo. Junta Molina, a 29,39 km da origem, é o último ponto com amostras de laboratório na série da SMA. A jusante, o modelo usa vazões estimadas."], "La simulación subestima la variación del manganeso.": ["The simulation understates variation in manganese levels.", "A simulação subestima a variação do manganês."], "La franja representa el 90 % central de las simulaciones, pero solo abarca 87 de las 145 mediciones de manganeso (60 %). En Junta Molina, la concentración estimada suele rondar la mitad de la medida.": ["The band spans the middle 90% of simulations but captures only 87 of 145 manganese measurements (60%). At Junta Molina, estimates are typically about half the measured concentration.", "A faixa abrange os 90% centrais das simulações, mas inclui apenas 87 das 145 medições de manganês (60%). Em Junta Molina, a estimativa costuma ser cerca de metade da concentração medida."], "El gris señala el tramo aguas abajo de Junta Molina, donde se usan caudales estimados. Los puntos citados por la prensa corresponden a muestras de un solo día y sus ubicaciones son aproximadas.": ["Gray marks the reach downstream of Junta Molina, where flows are estimated. The sites reported in the press represent one day of sampling and their locations are approximate.", "O cinza indica o trecho a jusante de Junta Molina, onde se usam vazões estimadas. Os pontos citados na imprensa correspondem a amostras de um único dia e suas localizações são aproximadas."], "El modelo fluvial estima que llegaron al mar 42 toneladas de manganeso por encima del nivel inicial del Maipo. Para calcular la dilución en el mar, este gráfico supone una corriente de velocidad constante.": ["The river model estimates that 42 tonnes of manganese above the initial Maipo background reached the ocean. This chart assumes a constant current speed to calculate ocean dilution.", "O modelo fluvial estima que chegaram ao mar 42 toneladas de manganês acima do nível inicial do Maipo. O gráfico supõe uma corrente de velocidade constante para calcular a diluição no mar."], "¿Se puede identificar qué playas estuvieron expuestas?": ["Can we identify which beaches were exposed?", "É possível identificar as praias expostas?"], "La distancia estimada por sí sola no identifica una playa. Para saber adónde llegó el manganeso se necesitan datos locales de corrientes, mareas y viento, además de muestras de agua de mar.": ["Distance alone cannot identify a beach. Tracking where manganese reached requires local current, tide and wind data, as well as seawater samples.", "A distância estimada por si só não identifica uma praia. Para saber até onde chegou o manganês, são necessários dados locais de correntes, marés e vento, além de amostras de água do mar."], "Ambas concentraciones corresponden al manganeso total en el agua dulce del Maipo, antes de mezclarse con el mar. Las fuentes consultadas no incluyen mediciones de manganeso en mar abierto.": ["Both concentrations refer to total manganese in Maipo freshwater before it mixes with seawater. The sources reviewed contain no offshore manganese measurements.", "As duas concentrações correspondem ao manganês total na água doce do Maipo antes da mistura com a água do mar. As fontes consultadas não incluem medições de manganês em mar aberto."], "Las últimas muestras de manganeso que Anglo American entregó a la SMA corresponden al 20 de diciembre. La simulación del río llega al 22 de diciembre a las 06:00 y las lecturas de la DGA en Los Almendros, a las 10:44 de ese día. La serie histórica nacional de calidad del agua termina el 22 de diciembre de 2025.": ["The latest manganese samples Anglo American submitted to the SMA date from December 20. The river simulation runs through December 22 at 06:00 and DGA readings at Los Almendros through 10:44 that day. National historical water quality records end on December 22, 2025.", "As últimas amostras de manganês entregues pela Anglo American à SMA são de 20 de dezembro. A simulação do rio vai até 22 de dezembro às 06:00 e as leituras da DGA em Los Almendros, até as 10:44 desse dia. A série histórica nacional de qualidade da água termina em 22 de dezembro de 2025."], "La cifra principal indica la concentración de manganeso total (mg/L) que estima la simulación que mejor se ajustó a las muestras del río. El intervalo reúne el 90 % central de las 100 simulaciones seleccionadas. Solo 87 de las 145 mediciones quedaron dentro de ese intervalo.": ["The main figure is the total manganese concentration (mg/L) from the simulation that best fits the river samples. The interval covers the middle 90% of 100 selected simulations. Only 87 of 145 measurements fell inside it.", "A cifra principal indica a concentração de manganês total (mg/L) da simulação que melhor se ajustou às amostras do rio. O intervalo reúne os 90% centrais das 100 simulações selecionadas. Apenas 87 das 145 medições ficaram dentro desse intervalo."], "El modelo calcula la concentración cada hora en 13 puntos del río. Para estimarla entre dos puntos, considera el tiempo que tarda el agua en recorrer ese tramo. El mapa avanza en intervalos de dos horas.": ["The model calculates hourly concentrations at 13 river sites. Between sites, it accounts for the time water takes to travel along the reach. The map advances in two-hour steps.", "O modelo calcula a concentração a cada hora em 13 pontos do rio. Entre dois pontos, considera o tempo que a água leva para percorrer o trecho. O mapa avança em intervalos de duas horas."], "La estimación combina las concentraciones de manganeso en los dos puntos vecinos y el tiempo que tarda el agua en pasar de uno a otro.": ["This estimate combines manganese concentrations at neighboring sites with the time water takes to travel between them.", "A estimativa combina as concentrações de manganês nos dois pontos vizinhos e o tempo que a água leva para ir de um ao outro."], "Para el 22 de diciembre, el mapa muestra la concentración de manganeso estimada en Santiago. La serie de la SMA no incluye muestras locales de ese día.": ["For December 22, the map shows the estimated manganese concentration in Santiago. The SMA series includes no local samples from that day.", "Para 22 de dezembro, o mapa mostra a concentração estimada de manganês em Santiago. A série da SMA não inclui amostras locais desse dia."], "A esta hora, el modelo estima la misma concentración de manganeso en todo el tramo.": ["At this time, the model estimates the same manganese concentration throughout the reach.", "Neste horário, o modelo estima a mesma concentração de manganês em todo o trecho."], "La simulación estima cuánto aumenta la concentración de manganeso en el mar por el aporte del Maipo. Para conocer la concentración total en una playa se necesitan muestras de ese lugar.": ["The simulation estimates how much the Maipo raises the manganese concentration in seawater. Determining the total concentration at a beach requires local samples.", "A simulação estima quanto o Maipo eleva a concentração de manganês na água do mar. Para determinar a concentração total em uma praia são necessárias amostras locais."], "Manganeso con la toma abierta": ["Manganese with the intake open", "Manganês com a tomada aberta"], "La bocatoma de Las Mercedes se cerró el 19 de diciembre. El modelo estima qué concentración habría alcanzado el manganeso si la toma hubiera seguido abierta. Se desconoce cuánto quedó en el canal tras el cierre.": ["The Las Mercedes intake closed on December 19. The model estimates manganese levels if it had stayed open. The amount left in the canal after closure is unknown.", "A tomada de Las Mercedes foi fechada em 19 de dezembro. O modelo estima a concentração de manganês caso ela tivesse permanecido aberta. Não se sabe quanto ficou no canal após o fechamento."], "La DGA midió el pH, la conductividad y el caudal del río. El mapa muestra la concentración de manganeso que estima el modelo en esta estación.": ["The DGA measured river pH, conductivity and flow. The map shows the modeled manganese concentration at this station.", "A DGA mediu o pH, a condutividade e a vazão do rio. O mapa mostra a concentração de manganês estimada pelo modelo nesta estação."]});
Object.assign(dic,{"Metodología": ["Methods", "Metodologia"], "Fuentes": ["Sources", "Fontes"], "La altura de cada barra indica el caudal en litros por segundo. Las marcas de abajo señalan cuándo ocurrió cada episodio. El color identifica el tipo de vertido.": ["Each bar shows flow in litres per second. The marks below indicate when each event occurred. Color identifies the type of discharge.", "A altura de cada barra indica a vazão em litros por segundo. As marcas abaixo indicam quando ocorreu cada episódio. A cor identifica o tipo de despejo."], "Cartografía": ["Cartography", "Cartografia"], "La simulación sigue el manganeso desde Los Bronces por el estero San Francisco, el Mapocho y el Maipo hasta Llolleo. Cubre 216,72 km de cauce entre el 24 de noviembre a las 14:00 y el 22 de diciembre de 2026 a las 06:00, hora de Chile continental. El modelo entrega 665 valores horarios por punto. El mapa muestra 333 instantes, uno cada dos horas.": ["The simulation follows manganese from Los Bronces through San Francisco Creek and the Mapocho and Maipo rivers to Llolleo. It covers 216,72 km between 14:00 on November 24 and 06:00 on December 22, 2026, in mainland Chilean time. The model provides 665 hourly values per site. The map shows 333 time steps at two-hour intervals.", "A simulação acompanha o manganês desde Los Bronces pelo riacho San Francisco e pelos rios Mapocho e Maipo até Llolleo. Abrange 216,72 km entre 24 de novembro às 14:00 e 22 de dezembro de 2026 às 06:00, no horário do Chile continental. O modelo fornece 665 valores horários por ponto. O mapa mostra 333 instantes a cada duas horas."], "Trecho o variable": ["Reach or variable", "Trecho ou variável"], "Qué se conoce": ["Available evidence", "O que se sabe"], "Cómo se interpreta": ["Interpretation", "Interpretação"], "Hasta Junta Molina": ["Up to Junta Molina", "Até Junta Molina"], "Cuatro estaciones del río con análisis de laboratorio hasta el 20 de diciembre.": ["Four river stations with laboratory results through December 20.", "Quatro estações no rio com análises laboratoriais até 20 de dezembro."], "La última está a 29,39 km del origen. Los colores entre muestras son estimaciones.": ["The last is 29,39 km downstream. Colors between samples are estimates.", "A última fica a 29,39 km da origem. As cores entre as amostras são estimativas."], "Caudal y conductividad de la DGA hasta el 22 de diciembre a las 16:44.": ["DGA flow and conductivity records through December 22 at 10:44.", "Vazão e condutividade da DGA até 22 de dezembro às 10:44."], "La conductividad permite estimar el manganeso en ciertos intervalos.": ["Conductivity allows an indirect manganese estimate during certain periods.", "A condutividade permite estimar o manganês em certos intervalos."], "Santiago a Llolleo": ["Santiago to Llolleo", "Santiago a Llolleo"], "El modelo combina los aportes de los afluentes y la pérdida de metal en el cauce.": ["The model combines tributary inputs and loss from the water column.", "O modelo combina a contribuição dos afluentes e a retenção no leito."], "Los caudales supuestos influyen en la dilución y la hora de llegada.": ["Assumed flows affect dilution and arrival time.", "As vazões presumidas afetam a diluição e o horário de chegada."], "Canales y mar": ["Canals and ocean", "Canais e mar"], "Hay trazados, antecedentes de captación y simulaciones de dispersión.": ["Routes, intake records and dispersion simulations are available.", "Há traçados, registros de captação e simulações de dispersão."], "Faltan series locales de manganeso para comprobar las concentraciones.": ["Local manganese series are missing for checking concentrations.", "Faltam séries locais de manganês para verificar as concentrações."], "El mapa incluye el derrame del 19 de diciembre. Para calcular la recuperación se supone que los vertidos terminaron el 20 a las 23:51. El agua que ya había entrado al río sigue avanzando después de esa hora.": ["The map includes the December 19 spill. The recovery scenario assumes discharges stopped on December 20 at 23:51. Water already in the river keeps moving downstream after that time.", "O mapa inclui o derramamento de 19 de dezembro. O cenário de recuperação pressupõe que os despejos cessaram no dia 20 às 23:51. A água que já havia entrado no rio continua avançando após esse horário."], "Alcance del estudio": ["Study scope", "Alcance do estudo"], "¿Hasta dónde llegan las mediciones?": ["Where do the measurements end?", "Até onde vão as medições?"], "En las cuatro estaciones, 87 de 145 muestras de manganeso quedaron dentro de la banda de simulación. Eso equivale al 60 %. La banda omite variaciones importantes del río, sobre todo cerca de las confluencias.": ["At the four stations, 87 of 145 manganese samples fell within the simulation band. That is 60%. The band misses important river variability, especially near confluences.", "Nas quatro estações, 87 de 145 amostras de manganês ficaram dentro da faixa simulada. Isso equivale a 60%. A faixa deixa de representar variações importantes do rio, sobretudo nas confluências."], "Limitaciones": ["Limitations", "Limitações"], "¿Qué incertidumbre tienen los resultados?": ["How uncertain are the results?", "Qual é a incerteza dos resultados?"], "Se agrupan los análisis por estación, sustancia y fracción total o disuelta. Se retiran dos registros marcados por el control de calidad, uno de pH y otro de conductividad. Los resultados inferiores al límite de detección se conservan al valor de ese límite en los resúmenes. Esta decisión puede elevar la mediana de sustancias poco detectadas. Las muestras de otras instituciones se presentan aparte.": ["Analyses are grouped by station, substance and total or dissolved fraction. Two flagged records are removed, one for pH and one for conductivity. Summary statistics use the detection limit for results below it. This can raise the median for rarely detected substances. Other institutions’ samples are shown separately.", "As análises são agrupadas por estação, substância e fração total ou dissolvida. Dois registros sinalizados são excluídos, um de pH e outro de condutividade. Os resumos usam o limite de detecção para resultados abaixo dele. Isso pode elevar a mediana de substâncias raramente detectadas. Amostras de outras instituições aparecem em separado."], "Variación estacional y tendencia histórica": ["Seasonality and historical trend", "Variação sazonal e tendência histórica"], "La serie histórica de la DGA termina en 2025. Se excluyen 87 valores no positivos o de pH inválido y 30 valores extremos fuera del intervalo de 0,01 a 100 veces la mediana local del parámetro, salvo el pH. Con 24 registros o más se calcula la mediana anual. Para cada mes con tres o más datos se informan los percentiles 10, 50 y 90.": ["DGA historical records end in 2025. The analysis excludes 87 nonpositive or invalid pH values and 30 outliers outside 0,01 to 100 times the local parameter median, except for pH. Series with at least 24 records yield annual medians. Months with at least three readings yield the 10th, 50th and 90th percentiles.", "A série histórica da DGA termina em 2025. Excluem-se 87 valores não positivos ou de pH inválido e 30 extremos fora do intervalo de 0,01 a 100 vezes a mediana local do parâmetro, exceto para o pH. Séries com pelo menos 24 registros geram medianas anuais. Meses com três ou mais dados geram os percentis 10, 50 e 90."], "Con diez años o más, la pendiente de Theil–Sen resume el cambio anual entre las medianas B de cada par de años a. La prueba de Kendall evalúa si la serie tiende a subir o bajar. El historial describe la variación habitual de esa estación antes del evento.": ["With at least ten years, the Theil–Sen slope summarizes annual change across pairs of annual medians B in years a. Kendall’s test checks for a rising or falling trend. These records describe typical station variability before the event.", "Com dez anos ou mais, a inclinação de Theil–Sen resume a mudança anual entre pares de medianas B nos anos a. O teste de Kendall avalia a tendência de alta ou queda. O histórico descreve a variação habitual da estação antes do evento."], "Muestras e historia": ["Samples and history", "Amostras e histórico"], "¿Qué cambió respecto de los meses anteriores?": ["What changed relative to previous months?", "O que mudou em relação aos meses anteriores?"], "La altura de las barras representa el caudal q de la descarga en L/s. La escala es lineal de 0 a 1.000 L/s. La anchura indica la duración y se deja una marca mínima para que se vean los episodios breves. El rojo identifica derrames o filtraciones y el ámbar las demás descargas. El gris azulado señala un aporte estimado y las rayas, el período sin balance del 20 de diciembre.": ["Bar height represents discharge q in L/s on a linear scale from 0 to 1.000 L/s. Width represents duration, with a minimum mark for short episodes. Red indicates spills or leaks and amber other discharges. Blue-gray marks estimated input and stripes mark the missing December 20 balance.", "A altura das barras representa a vazão q do despejo em L/s, em escala linear de 0 a 1.000 L/s. A largura representa a duração, com uma marca mínima para episódios breves. Vermelho indica derramamentos ou vazamentos e âmbar os demais despejos. Azul acinzentado indica aporte estimado e as listras, o período sem balanço de 20 de dezembro."], "Para el primer derrame se reparten 5.600 m³ en 3 horas y 10 minutos, de 03:40 a 06:50. Las marcas bajo la barra siguen las horas informadas para cada evento. El modelo del río usa promedios de 14:00 a 14:00, lo que puede suavizar un máximo breve. La hora del rebalse está fija en la calibración, así que el primer frente ya no se desplaza después.": ["For the first spill, 5.600 m³ are spread over 3 hours and 10 minutes, from 03:40 to 06:50. Marks below the slider follow reported event times. The river model uses averages from 14:00 to 14:00, which may smooth a short peak. The overflow time is fixed in the calibration, so the first front is no longer shifted afterwards.", "Para o primeiro derramamento, distribuem-se 5.600 m³ em 3 horas e 10 minutos, das 03:40 às 06:50. As marcas abaixo da barra seguem os horários registrados. O modelo fluvial usa médias das 14:00 às 14:00, o que pode suavizar um pico breve. O horário do transbordamento é fixo na calibração, então a primeira frente já não é deslocada depois."], "Cómo se reconstruye el aporte": ["Reconstructing the input", "Reconstrução do aporte"], "La simulación representativa multiplica el caudal informado por 1,861 para el agua neutralizada y por 0,665 para la solución ácida. Desde que se detiene la descarga del 5 de diciembre, t − t₀ cuenta horas de un aporte residual supuesto. Entre las 14:00 y las 23:51 del día 20 faltó el balance. El escenario parte de los últimos 451 L/s, 381 de solución ácida y 70 de agua neutralizada, aplica a cada parte su factor y baja en línea recta hasta el 30 % al detenerse la descarga, lo que da un promedio de 249 L/s.": ["The representative simulation scales reported flow by 1,861 for neutralized water and 0,665 for acidic solution. From the end of the December 5 discharge, t − t₀ counts hours of an assumed residual input. The balance is missing from 14:00 to 23:51 on December 20. The scenario starts from the last 451 L/s, 381 of acidic solution and 70 of neutralized water, applies each part's factor and falls in a straight line to 30 % when the discharge stops, for an average of 249 L/s.", "A simulação representativa multiplica a vazão informada por 1,861 para a água neutralizada e por 0,665 para a solução ácida. Desde o fim da descarga de 5 de dezembro, t − t₀ conta horas de um aporte residual presumido. Faltou o balanço entre as 14:00 e as 23:51 do dia 20. O cenário parte dos últimos 451 L/s, 381 de solução ácida e 70 de água neutralizada, aplica a cada parte seu fator e cai em linha reta até 30 % quando o despejo para, com média de 249 L/s."], "La empresa informó 334.000 m³ sin incluir el primer derrame. La reconstrucción estima unos 536.000 m³. Son dos estimaciones con coberturas distintas. Sumarlas contaría dos veces parte del agua.": ["The company reported 334.000 m³ excluding the first spill. The reconstruction estimates around 536.000 m³. These estimates have different coverage. Adding them would count part of the water twice.", "A empresa informou 334.000 m³ sem o primeiro derramamento. A reconstrução estima cerca de 536.000 m³. As estimativas têm coberturas distintas. Somá-las contaria parte da água duas vezes."], "Descargas": ["Discharges", "Despejos"], "¿Cuánta agua con metales entró al estero?": ["How much metal-bearing water entered the creek?", "Quanta água com metais entrou no riacho?"], "En cada confluencia se suman las masas que transportan los afluentes por segundo. Dividir esa suma por el caudal total da la concentración después de la mezcla. Así, el mismo aporte de metal se diluye más cuando el río lleva más agua.": ["At a confluence the model adds the mass per second carried by each tributary. Dividing by total flow gives the mixed concentration. The same metal input is more diluted when the river carries more water.", "Em cada confluência somam-se as massas transportadas por segundo pelos afluentes. A divisão pela vazão total fornece a concentração após a mistura. O mesmo aporte de metal se dilui mais quando o rio leva mais água."], "C representa la concentración en mg/L a la distancia x en metros y al tiempo t en segundos. U es la velocidad media en m/s y K la dispersión longitudinal en m²/s. La corriente desplaza la descarga y la dispersión ensancha el frente. La pérdida de primer orden actúa sobre el exceso respecto del fondo inicial C₀.": ["C denotes concentration in mg/L at distance x in metres and time t in seconds. U is mean velocity in m/s and K is longitudinal dispersion in m²/s. Flow moves the discharge and dispersion broadens the front. First-order removal acts on excess above the initial background C₀.", "C representa a concentração em mg/L à distância x em metros e no tempo t em segundos. U é a velocidade média em m/s e K a dispersão longitudinal em m²/s. A corrente transporta o despejo e a dispersão alarga a frente. A remoção de primeira ordem atua sobre o excesso em relação ao fundo inicial C₀."], "Geometría, dispersión y pérdida": ["Geometry, dispersion and removal", "Geometria, dispersão e remoção"], "A partir del caudal Q en m³/s se estiman el ancho W y la profundidad h en metros. S es la pendiente. La simulación representativa usa fₖ = 4,027 y tasas de pérdida de 0,06398 h⁻¹ para manganeso y 0,1798 h⁻¹ para cobre. Sobre Los Almendros, donde hay tiempos de llegada medidos, la velocidad U se multiplica por un factor, que en esa simulación vale 1,678. Se dividen por 3.600 para operar en segundos. El sulfato se conserva y permite evaluar la dilución.": ["Flow Q in m³/s determines width W and depth h in metres. S is slope. The representative simulation uses fₖ = 4,027 and removal rates of 0,06398 h⁻¹ for manganese and 0,1798 h⁻¹ for copper. Above Los Almendros, where arrival times were measured, the velocity U is multiplied by a factor, which is 1,678 in that simulation. Dividing by 3.600 converts them to per-second rates. Sulfate is conservative and helps assess dilution.", "A vazão Q em m³/s determina a largura W e a profundidade h em metros. S é a declividade. A simulação representativa usa fₖ = 4,027 e taxas de remoção de 0,06398 h⁻¹ para manganês e 0,1798 h⁻¹ para cobre. Acima de Los Almendros, onde há tempos de chegada medidos, a velocidade U é multiplicada por um fator, que nessa simulação vale 1,678. A divisão por 3.600 converte as taxas para segundos. O sulfato é conservativo e ajuda a avaliar a diluição."], "Para resolver la hidráulica se reserva un aporte de 1,20514 m³/s en la descarga. La diferencia con el vertido efectivo se completa con agua de la composición del nodo. Esta simplificación puede exagerar la dilución cuando el vertido es pequeño.": ["The hydraulic calculation reserves 1,20514 m³/s at the discharge point. The difference from the actual input is filled with water of the node’s composition. This can overstate dilution at low discharge rates.", "O cálculo hidráulico reserva 1,20514 m³/s no ponto de despejo. A diferença é completada com água da composição do nó. Essa simplificação pode exagerar a diluição em despejos pequenos."], "El cálculo divide el río en celdas de unos 400 m. Usa volúmenes finitos explícitos, reconstrucción MUSCL con limitador de Van Leer y dispersión centrada. En cada paso se intercambia masa por las caras de las celdas y luego se multiplica el exceso por exp(−k Δt). La condición de estabilidad limita el paso interno de tiempo.": ["The river is split into cells of about 400 m. The solver uses explicit finite volumes, MUSCL reconstruction with a Van Leer limiter and centered dispersion. Each step transfers mass across cell faces, then multiplies excess by exp(−k Δt). The stability condition limits the internal time step.", "O rio é dividido em células de cerca de 400 m. O cálculo usa volumes finitos explícitos, reconstrução MUSCL com limitador de Van Leer e dispersão centrada. Cada passo troca massa pelas faces das células e multiplica o excesso por exp(−k Δt). A condição de estabilidade limita o passo interno de tempo."], "Transporte fluvial": ["River transport", "Transporte fluvial"], "¿Cómo se mueve el metal en el río?": ["How does the metal move through the river?", "Como o metal se desloca pelo rio?"], "Estimación indirecta en Los Almendros": ["Indirect estimate at Los Almendros", "Estimativa indireta em Los Almendros"], "Se relacionan mediciones simultáneas de conductividad eléctrica (CE, µS/cm) y manganeso (mg/L) en Junta Molina. En Los Almendros se aplica la relación cuando la CE alcanza al menos 1,5 veces la mediana del 8 al 10 de diciembre y cae entre 0,8 × 267 y 1,25 × 2.880 µS/cm. La banda multiplica el valor por 10 elevado a ±2 desviaciones residuales en escala logarítmica.": ["Paired conductivity (CE, µS/cm) and manganese (mg/L) readings at Junta Molina define this relationship. At Los Almendros, CE must reach at least 1,5 times the December 8–10 median and fall between 0,8 × 267 and 1,25 × 2.880 µS/cm. The band multiplies the estimate by 10 raised to ±2 residual standard deviations on the log scale.", "Medições simultâneas de condutividade (CE, µS/cm) e manganês (mg/L) em Junta Molina definem essa relação. Em Los Almendros, a CE deve atingir pelo menos 1,5 vez a mediana de 8 a 10 de dezembro e ficar entre 0,8 × 267 e 1,25 × 2.880 µS/cm. A faixa multiplica a estimativa por 10 elevado a ±2 desvios residuais na escala logarítmica."], "Error por estación y sustancia": ["Error by station and substance", "Erro por estação e substância"], "Para cada serie j se compara la simulación Ĉ con los n resultados positivos cuantificados C a la hora de cada muestra. El peso w es 1 para manganeso y sulfato, y 0,5 para cobre. Se usa sulfato solo antes de la fase ácida del 19 de diciembre. Junta Molina queda fuera del puntaje por mezcla incompleta. En Los Almendros se incluye el manganeso estimado con la CE.": ["Each series j compares simulated Ĉ with n positive quantified results C at sampling times. Weight w is 1 for manganese and sulfate and 0,5 for copper. Sulfate is used only before the December 19 acid phase. Incomplete mixing excludes Junta Molina from the score. Los Almendros contributes the CE-based manganese estimate.", "Cada série j compara a simulação Ĉ com n resultados positivos quantificados C no horário da coleta. O peso w é 1 para manganês e sulfato e 0,5 para cobre. Usa-se sulfato apenas antes da fase ácida de 19 de dezembro. A mistura incompleta exclui Junta Molina da pontuação. Em Los Almendros entra o manganês estimado pela CE."], "Los dos términos de carga comparan la masa simulada y la inferida en Los Almendros del 1 al 8 y del 19 al 22 de diciembre. Para ambas se suma el caudal medido por el exceso sobre 0,6 mg/L en los mismos instantes disponibles. Así se penaliza también el error acumulado.": ["Two load terms compare simulated and inferred mass at Los Almendros for December 1–8 and 19–22. Both sum measured flow times excess above 0,6 mg/L at the same available times. This also penalizes cumulative error.", "Dois termos de carga comparam a massa simulada e a inferida em Los Almendros de 1 a 8 e de 19 a 22 de dezembro. Ambos somam a vazão medida vezes o excesso sobre 0,6 mg/L nos mesmos instantes disponíveis. Assim se penaliza também o erro acumulado."], "Selección por rechazo y contraste con las muestras": ["Rejection sampling and comparison with samples", "Seleção por rejeição e comparação com as amostras"], "El ajuste GLUE/ABC usa la semilla 2026. Primero prueba 1.200 combinaciones. Luego amplía en un 10 % los rangos del mejor 5 % dentro de los límites iniciales y prueba otras 1.200. Conserva las 100 con menor J de las 2.400. El mejor puntaje fue 0,284 y el corte fue 0,343.": ["GLUE/ABC uses seed 2026. It first tests 1.200 combinations. It expands the ranges of the best 5% by 10% within the original bounds and tests another 1.200. The 100 lowest scores out of 2.400 are retained. The best score was 0,284 and the cutoff was 0,343.", "O ajuste GLUE/ABC usa a semente 2026. Primeiro testa 1.200 combinações. Amplia em 10% os intervalos dos melhores 5% dentro dos limites iniciais e testa outras 1.200. Conserva as 100 menores pontuações entre 2.400. A melhor foi 0,284 e o corte foi 0,343."], "Un factor de error de 2 representa una discrepancia típica del doble o la mitad. Un sesgo menor que 1 indica subestimación. La cifra principal es la mediana de las 100 simulaciones aceptadas, calculada en cada punto y cada hora, así que la curva no corresponde a una simulación en particular. Los percentiles 5 y 95 de esas simulaciones solo abarcan 95 de las 145 muestras de laboratorio de manganeso (66 %), así que el rango se amplía con el error del modelo: el exceso de manganeso sobre el nivel previo se multiplica y se divide por 2,14 (2,46 en cobre), el menor factor con que 9 de cada 10 de esas 145 muestras quedan dentro. Al calcular el factor dejando fuera un punto cada vez, quedan dentro 127 de 145 (88 %). En Los Almendros no hay muestras de laboratorio, pero el manganeso estimado cada 30 minutos desde la conductividad de la DGA, entre el 2 y el 21 de diciembre, sirve de contraste: queda dentro del rango ampliado en 382 de 392 casos (97 %) y en 303 (77 %) sin ampliar. Esas estimaciones no entran en el cálculo del factor, porque salen de una relación ajustada con las muestras de Junta Molina, son casi continuas y ya forman parte del puntaje de la calibración. La cobertura se calcula con las cuatro estaciones, incluida Junta Molina. Como se reutilizan muestras del ajuste, esta comparación es un diagnóstico interno. Aguas abajo de Junta Molina no hay muestras de la SMA y el factor es una extrapolación.": ["An error factor of 2 means a typical twofold discrepancy in either direction. A bias below 1 indicates underestimation. The headline figure is the median of the 100 accepted simulations, computed at each point and hour, so the curve is not any one simulation. The 5th and 95th percentiles of those simulations hold only 95 of the 145 laboratory manganese samples (66 %), so the range is widened with the model error: the manganese excess over the prior level is multiplied and divided by 2,14 (2,46 for copper), the smallest factor that keeps 9 in 10 of those 145 samples inside. Computing the factor while leaving out one point at a time, 127 of 145 stay inside (88 %). There are no laboratory samples at Los Almendros, but the manganese estimated every 30 minutes from the DGA conductivity, between December 2 and 21, serves as a check: 382 of 392 values fall within the widened range (97 %) and 303 (77 %) without widening. Those estimates do not enter the factor, because they come from a relation fitted to the Junta Molina samples, are nearly continuous and already count in the calibration score. Coverage includes all four stations, including Junta Molina. Reuse of fitting samples makes this an internal diagnostic. Below Junta Molina there are no SMA samples and the factor is an extrapolation.", "Um fator de erro de 2 indica uma discrepância típica do dobro ou da metade. Viés abaixo de 1 indica subestimação. O número principal é a mediana das 100 simulações aceitas, calculada em cada ponto e cada hora, então a curva não corresponde a uma simulação em particular. Os percentis 5 e 95 dessas simulações incluem apenas 95 das 145 amostras de laboratório de manganês (66 %), por isso a faixa é ampliada com o erro do modelo: o excesso de manganês sobre o nível anterior é multiplicado e dividido por 2,14 (2,46 no cobre), o menor fator com que 9 em cada 10 dessas 145 amostras ficam dentro. Ao calcular o fator deixando de fora um ponto de cada vez, ficam dentro 127 de 145 (88 %). Em Los Almendros não há amostras de laboratório, mas o manganês estimado a cada 30 minutos a partir da condutividade da DGA, entre 2 e 21 de dezembro, serve de contraste: 382 de 392 valores ficam dentro da faixa ampliada (97 %) e 303 (77 %) sem ampliação. Essas estimativas não entram no cálculo do fator, porque vêm de uma relação ajustada com as amostras de Junta Molina, são quase contínuas e já fazem parte da pontuação da calibração. A cobertura considera as quatro estações, incluindo Junta Molina. A reutilização de amostras do ajuste torna a comparação um diagnóstico interno. Abaixo de Junta Molina não há amostras da SMA e o fator é uma extrapolação."], "Parámetros y rangos del modelo": ["Model parameters and ranges", "Parâmetros e intervalos do modelo"], "La última columna indica cuánto del intervalo original se conserva. Un valor cercano al 100 % significa que los datos apenas acotaron ese parámetro.": ["The last column shows the fraction of the original range retained. A value near 100% means the data barely constrained that parameter.", "A última coluna indica quanto do intervalo original foi mantido. Um valor próximo de 100% significa que os dados pouco restringiram esse parâmetro."], "Ajuste y precisión": ["Fit and accuracy", "Ajuste e precisão"], "¿Cómo se eligieron los parámetros?": ["How were the parameters selected?", "Como os parâmetros foram escolhidos?"], "Los 13 puntos del modelo entregan series horarias. Los primeros 800 m toman el valor de Túnel Ortiga. Para un lugar entre A y B, f es la fracción de distancia recorrida y τ el tiempo que separa las subidas de la primera onda a media altura. Se interpolan las horas y se alinean ambas curvas antes de combinar sus concentraciones.": ["The 13 model sites provide hourly series. The first 800 m use Túnel Ortiga. Between A and B, f is the fraction of distance traveled and τ is the time between the first rising fronts at half height. The hourly data are interpolated and the two curves aligned before combining concentrations.", "Os 13 pontos fornecem séries horárias. Os primeiros 800 m usam o valor do Túnel Ortiga. Entre A e B, f é a fração da distância percorrida e τ é o intervalo entre as subidas da primeira onda à meia altura. Interpolam-se as horas e alinham-se as duas curvas antes de combinar as concentrações."], "Si se necesita un valor posterior al último instante T, se aproxima v mediante u × Cᴮ(T) / Cᴬ(T − τ). Al inicio se usa el primer dato disponible. Desde Ortiga, la primera onda tarda unas 8,2 horas hasta Junta Molina, 16,3 hasta Parque de la Familia y 48,9 hasta Llolleo. El máximo puede llegar más tarde.": ["Beyond the last time T, v is approximated by u × Cᴮ(T) / Cᴬ(T − τ). At the start the earliest available value is used. From Ortiga the first wave takes about 8,2 hours to Junta Molina, 16,3 to Parque de la Familia and 48,9 to Llolleo. The peak can arrive later.", "Após o último instante T, aproxima-se v por u × Cᴮ(T) / Cᴬ(T − τ). No início usa-se o primeiro dado disponível. A partir de Ortiga, a primeira onda leva cerca de 8,2 horas até Junta Molina, 16,3 até Parque de la Familia e 48,9 até Llolleo. O pico pode chegar depois."], "El promedio del tramo pondera por longitud ℓ los intervalos entre nodos y puntos cada 2 km. Si las concentraciones a y b coinciden, m vale a. El cálculo excluye canales y mar. El mapa usa 0,20 mg/L de manganeso total como referencia de riego. Los cortes de 0,4, 1 y 10 mg/L ayudan a ver diferencias. El indicador de alcance usa el punto más lejano de los 13 por encima de 0,53 mg/L.": ["The reach average weights intervals by length ℓ using nodes and points every 2 km. For equal endpoint concentrations a and b, m equals a. Canals and ocean are excluded. The map uses 0,20 mg/L total manganese as an irrigation reference. Breaks at 0,4, 1 and 10 mg/L help distinguish levels. The reach indicator uses the farthest of 13 sites above 0,53 mg/L.", "A média do trecho pondera os intervalos pelo comprimento ℓ usando nós e pontos a cada 2 km. Se as concentrações a e b forem iguais, m vale a. O cálculo exclui canais e mar. O mapa usa 0,20 mg/L de manganês total como referência para irrigação. Os cortes em 0,4, 1 e 10 mg/L ajudam a distinguir os níveis. O indicador de alcance usa o ponto mais distante entre os 13 acima de 0,53 mg/L."], "Lectura del mapa": ["Reading the map", "Leitura do mapa"], "¿Cómo se calcula el color entre dos puntos?": ["How is color calculated between sites?", "Como se calcula a cor entre dois pontos?"], "El catálogo reúne 904 trazados de la CNR, Cauce Unión y un esquema de 5 km para Lo Matta. De los 142 trazados de la CNR vinculados al recorrido, 42 son captaciones directas y 100 son ramales. Para asignar una toma se exige que esté a 500 m o menos del río y se excluyen las captaciones del Maipo aguas arriba de la confluencia.": ["The directory includes 904 CNR routes, Cauce Unión and a schematic 5 km reach for Lo Matta. Of 142 linked CNR routes, 42 are direct intakes and 100 are branches. Intakes must be within 500 m of the river. Maipo intakes upstream of the confluence are excluded.", "O catálogo reúne 904 traçados da CNR, Cauce Unión e um esquema de 5 km para Lo Matta. Dos 142 traçados da CNR ligados ao percurso, 42 são captações diretas e 100 são ramais. A captação deve ficar a até 500 m do rio. Excluem-se as tomadas do Maipo a montante da confluência."], "Caudal y tiempo de viaje en 906 perfiles": ["Flow and travel time for 906 profiles", "Vazão e tempo de viagem em 906 perfis"], "Se supone un canal trapezoidal con taludes de 1 a 1, ancho de fondo b y profundidad y. A es el área mojada y R el radio hidráulico. La ecuación de Manning usa una pendiente S de 0,0005 y una rugosidad n de 0,025. Se divide la longitud L en metros por la velocidad en m/s y se repite con 50 % más y 50 % menos de caudal, manteniendo la sección.": ["A trapezoid with 1 to 1 side slopes, bottom width b and depth y gives flow area A and hydraulic radius R. Manning’s equation uses slope S of 0,0005 and roughness n of 0,025. Length L in metres divided by speed in m/s gives travel time. Flow is also varied by ±50% at fixed area.", "Supõe-se um canal trapezoidal com taludes de 1 para 1, largura de fundo b e profundidade y. A é a área molhada e R o raio hidráulico. A equação de Manning usa declividade S de 0,0005 e rugosidade n de 0,025. Divide-se o comprimento L em metros pela velocidade em m/s e repete-se com vazão 50% maior e menor, mantendo a seção."], "Perfil": ["Profile", "Perfil"], "Fondo b (m)": ["Bottom b (m)", "Fundo b (m)"], "Profundidad y (m)": ["Depth y (m)", "Profundidade y (m)"], "Subderivado": ["Secondary branch", "Subderivação"], "0,45": ["0,45", "0,45"], "0,25": ["0,25", "0,25"], "Ramal": ["Branch", "Ramal"], "1,00": ["1,00", "1,00"], "0,50": ["0,50", "0,50"], "Principal": ["Main canal", "Principal"], "2,00": ["2,00", "2,00"], "0,85": ["0,85", "0,85"], "4,00": ["4,00", "4,00"], "1,40": ["1,40", "1,40"], "4,75": ["4,75", "4,75"], "1,60": ["1,60", "1,60"], "Las Mercedes usa el caudal histórico de Carena, 10,16 m³/s. Con 10,16 m² de sección, el agua avanzaría a 1 m/s y recorrería 21 km en 5 h 50 min. La cifra depende de que la toma estuviera abierta al entrar el agua.": ["Las Mercedes uses the historical Carena flow of 10,16 m³/s. With an area of 10,16 m², water would move at 1 m/s and travel 21 km in 5 h 50 min. This requires an open intake at the time of entry.", "Las Mercedes usa a vazão histórica de Carena de 10,16 m³/s. Com área de 10,16 m², a água avançaria a 1 m/s e percorreria 21 km em 5 h 50 min. Isso exige que a tomada estivesse aberta no momento da entrada."], "Dos cálculos con finalidades distintas": ["Two calculations for different questions", "Dois cálculos com objetivos distintos"], "Para 107 destinos se pudo reconstruir la ruta desde el río. El Resumen traslada el manganeso total de la toma al destino con el desfase T y sin pérdidas. Supone captación continua. En el análisis de cierre se verifica si la toma seguía abierta en t − T. Una toma cerrada impide un nuevo ingreso, pero el agua que ya entró puede seguir circulando.": ["Routes from the river could be traced to 107 destinations. The overview delays total manganese at the intake by T without loss, assuming continuous intake. The closure analysis checks whether the intake was open at t − T. Closing it stops new input while water already inside may still move.", "Foi possível reconstruir a rota do rio até 107 destinos. O resumo transfere o manganês total da tomada com atraso T e sem perdas, supondo captação contínua. A análise de fechamento verifica se a tomada estava aberta em t − T. Fechá-la impede nova entrada, mas a água que já entrou pode continuar circulando."], "El segundo cálculo simula nueve metales disueltos en 144 canales, con 1.296 combinaciones. Cada concentración inicial es la mediana de resultados cuantificados en Junta Molina del 25 de noviembre al 20 de diciembre. Se compara un pulso breve (I), con σ₀ igual al menor entre 0,06 L y 100 m, y una descarga de 47 h 36 min (II). Se usa D = 5 m²/s, tiempos en segundos y dispersión sin reacciones. La función de error erf integra el pulso prolongado.": ["The second calculation models nine dissolved metals in 144 canals, giving 1.296 combinations. Initial concentrations are medians of quantified results at Junta Molina from November 25 to December 20. A short pulse (I), with σ₀ equal to the smaller of 0,06 L and 100 m, is compared with a 47 h 36 min discharge (II). The model uses D = 5 m²/s, seconds and dispersion without reactions. The error function erf integrates the longer pulse.", "O segundo cálculo simula nove metais dissolvidos em 144 canais, em 1.296 combinações. A concentração inicial é a mediana dos resultados quantificados em Junta Molina de 25 de novembro a 20 de dezembro. Compara-se um pulso breve (I), com σ₀ igual ao menor entre 0,06 L e 100 m, com um despejo de 47 h 36 min (II). Usa-se D = 5 m²/s, tempos em segundos e dispersão sem reações. A função de erro erf integra o pulso prolongado."], "Canales de riego": ["Irrigation canals", "Canais de irrigação"], "¿Qué se puede estimar en los canales?": ["What can be estimated in the canals?", "O que se pode estimar nos canais?"], "En Llolleo se multiplica el caudal del Maipo en m³/s por el exceso de manganeso en mg/L y la duración en segundos. C₀ es la concentración inicial del río. Hasta el 22 de diciembre a las 06:00, la estimación fluvial es de 42 toneladas adicionales, con una banda de 9,4 a 396 toneladas.": ["At Llolleo, Maipo flow in m³/s is multiplied by excess manganese in mg/L and duration in seconds. C₀ is the initial river concentration. Through December 22 at 06:00, the river estimate is 42 additional tonnes, with a band of 9,4 to 396 tonnes.", "Em Llolleo, multiplica-se a vazão do Maipo em m³/s pelo excesso de manganês em mg/L e pela duração em segundos. C₀ é a concentração inicial do rio. Até 22 de dezembro às 06:00, a estimativa fluvial é de 42 toneladas adicionais, com faixa de 9,4 a 396 toneladas."], "Comparación con una corriente constante": ["Constant-current comparison", "Comparação com corrente constante"], "La comparación a 1, 2, 5 y 10 km usa una corriente u de 0,15 m/s y profundidad h de 5 m. Las alternativas son 0,05 m/s con 2 m y 0,30 m/s con 10 m. El caudal de referencia es 67,9 m³/s. La dispersión lateral σᵧ crece con el viaje en segundos. La distancia x se mide en metros siguiendo la corriente, cuya dirección local se desconoce.": ["Comparisons at 1, 2, 5 and 10 km assume current speed u of 0,15 m/s and depth h of 5 m. Alternatives use 0,05 m/s with 2 m and 0,30 m/s with 10 m. Reference flow is 67,9 m³/s. Lateral spread σᵧ grows with travel time in seconds. Distance x is in metres along the current, whose local direction is unknown.", "A comparação a 1, 2, 5 e 10 km usa corrente u de 0,15 m/s e profundidade h de 5 m. As alternativas usam 0,05 m/s com 2 m e 0,30 m/s com 10 m. A vazão de referência é 67,9 m³/s. A dispersão lateral σᵧ cresce com o tempo em segundos. A distância x é medida em metros ao longo da corrente, cuja direção local é desconhecida."], "Desembocadura y mar": ["Estuary and ocean", "Foz e mar"], "¿Cuánto manganeso pudo llegar al Pacífico?": ["How much manganese could have reached the Pacific?", "Quanto manganês pode ter chegado ao Pacífico?"], "El análisis usa manganeso disuelto medido. Si falta, se estima como el 89 % del total. El 20 de diciembre la fracción observada fue mucho menor, de modo que la sustitución puede sobreestimar la exposición. Para comparar duraciones se promedian las muestras por hora, se interpolan los huecos y se calcula una media móvil de 96 horas con al menos 72 valores horarios.": ["The analysis uses measured dissolved manganese. Missing values are estimated at 89% of total manganese. The observed fraction was much lower on December 20, so this substitution may overstate exposure. Samples are averaged by hour, gaps interpolated and a rolling 96-hour average calculated with at least 72 hourly values.", "A análise usa manganês dissolvido medido. Na ausência de dados, estima-se 89% do total. A fração observada em 20 de dezembro foi bem menor, portanto a substituição pode superestimar a exposição. Calculam-se médias horárias, interpolam-se lacunas e calcula-se a média móvel de 96 horas com pelo menos 72 valores horários."], "Los cocientes usan el máximo para exposición breve y la media del período para exposición prolongada, en mg/L. Se ajustan una distribución normal y otra logística al logaritmo de los umbrales de 17 especies para exposición breve y 14 para prolongada. La función acumulada F estima la fracción potencialmente afectada. HC₅ corresponde al percentil 5. El intervalo del 95 % se obtiene al repetir el ajuste con 2.000 remuestreos de especies con reemplazo.": ["Ratios use peak concentration for short exposure and the period mean for long exposure in mg/L. Normal and logistic distributions are fitted to log thresholds for 17 short-term and 14 long-term species tests. The cumulative function F estimates the potentially affected fraction. HC₅ is the 5th percentile. A 95% interval is calculated by refitting 2.000 bootstrap samples of species with replacement.", "Os quocientes usam o máximo para exposição breve e a média do período para exposição prolongada em mg/L. Ajustam-se distribuições normal e logística ao logaritmo dos limiares de 17 espécies para exposição breve e 14 para prolongada. A função acumulada F estima a fração potencialmente afetada. HC₅ é o percentil 5. O intervalo de 95% resulta de 2.000 reamostragens de espécies com reposição."], "La suma de unidades tóxicas combina manganeso disuelto y cobre total, y se compara con el 21 al 24 de noviembre. Supone efectos aditivos. Las fichas de especies marinas, plantas y cultivos se interpretan por separado según el medio y la duración del ensayo. Para atribuir mortalidad, daños en cultivos o pérdidas agrícolas harían falta observaciones locales de exposición y daño.": ["The sum of toxic units combines dissolved manganese and total copper and is compared with November 21–24. It assumes additive effects. Marine species, plants and crops are interpreted separately by medium and test duration. Attributing mortality, crop damage or agricultural losses would require local observations of exposure and harm.", "A soma das unidades tóxicas combina manganês dissolvido e cobre total e é comparada com 21 a 24 de novembro. Pressupõe efeitos aditivos. Espécies marinhas, plantas e culturas são avaliadas separadamente conforme o meio e a duração do ensaio. Atribuir mortalidade, danos às culturas ou perdas agrícolas exigiria observações locais de exposição e dano."], "Impacto y exposición": ["Effects and exposure", "Impacto e exposição"], "¿Cómo se evalúa la exposición de los organismos?": ["How is exposure assessed?", "Como se avalia a exposição dos organismos?"], "Se toma como fondo F la mediana local del 21 al 24 de noviembre. En el intervalo del 8 al 18 de diciembre se ajusta una recta al logaritmo natural del exceso positivo. Su pendiente es −k por día y H es el tiempo que tarda ese exceso en reducirse a la mitad. El 18 marca el final del ajuste. La proyección incorpora el derrame posterior y comienza con la concentración simulada Cᵢ del 22 a las 06:00.": ["Background F is the local median for November 21–24. A line is fitted to the natural logarithm of positive excess from December 8 to 18. Its slope is −k per day and H is the half-life of the excess. December 18 ends the fitting period. The projection includes the later spill and starts at simulated concentration Cᵢ on December 22 at 06:00.", "O fundo F é a mediana local de 21 a 24 de novembro. Ajusta-se uma reta ao logaritmo natural do excesso positivo entre 8 e 18 de dezembro. A inclinação é −k por dia e H é a meia-vida do excesso. O dia 18 encerra o período de ajuste. A projeção inclui o derramamento posterior e começa com a concentração simulada Cᵢ de 22 de dezembro às 06:00."], "El plazo d₂₀ cuenta días hasta quedar a lo sumo un 20 % por encima del fondo. Si ya se cumple, vale cero. Para k ≤ 0 no se proyecta un plazo finito de descenso. En las cuatro estaciones el intervalo de k incluye cero. Una descarga posterior cambiaría la trayectoria.": ["The time d₂₀ counts days until the concentration is at most 20% above background. It is zero if the target is already met. For k ≤ 0 a finite decline time cannot be projected. The interval for k includes zero at all four sites. A further discharge would change the trajectory.", "O prazo d₂₀ conta dias até ficar no máximo 20% acima do fundo. Se a meta já foi atingida, vale zero. Para k ≤ 0 não se projeta um prazo finito de queda. Nas quatro estações o intervalo de k inclui zero. Um novo despejo mudaria a trajetória."], "Proyección anual para Junta Molina": ["One-year projection for Junta Molina", "Projeção anual para Junta Molina"], "B(d) interpola las medianas mensuales de Los Almendros. M₀ es la masa retenida aguas arriba, estimada en cada una de las 100 simulaciones por diferencia entre la entrada y el paso por Junta Molina. Se usa la mediana, unas 209 toneladas (rango de 18,5 a 513,2), expresada en kg para el cálculo. Con Q = 21,079 m³/s se ensayan semividas Y de 0,5, 4 y 8 años. Al restar el aporte inicial del sedimento S₀ del componente rápido se evita contar dos veces la misma masa.": ["B(d) interpolates monthly medians at Los Almendros. M₀ is the estimated mass retained upstream, computed in each of the 100 simulations as the difference between input and passage at Junta Molina. The median is used, about 209 tonnes (range 18,5 to 513,2), expressed in kg for the calculation. With Q = 21,079 m³/s the model tests half-lives Y of 0,5, 4 and 8 years. Subtracting initial sediment input S₀ from the fast component avoids double counting.", "B(d) interpola medianas mensais de Los Almendros. M₀ é a massa retida a montante, estimada em cada uma das 100 simulações pela diferença entre a entrada e a passagem por Junta Molina. Usa-se a mediana, cerca de 209 toneladas (faixa de 18,5 a 513,2), expressa em kg no cálculo. Com Q = 21,079 m³/s são testadas meias-vidas Y de 0,5, 4 e 8 anos. Subtrair o aporte inicial do sedimento S₀ do componente rápido evita a dupla contagem."], "Recuperación": ["Recovery", "Recuperação"], "¿Cómo se proyecta la recuperación?": ["How is recovery projected?", "Como se projeta a recuperação?"], "Criterios de análisis": ["Analysis criteria", "Critérios de análise"], "Criterios para interpretar cada resultado": ["How to interpret each result", "Critérios para interpretar cada resultado"], "Alcance interactivo": ["Explore the reach", "Alcance interativo"], "El mapa combina muestras de agua, estimaciones a partir de sensores y simulaciones. Aquí se explica cómo se obtiene cada cifra, qué supuestos se usan y hasta dónde permiten llegar los datos.": ["The map combines water samples, sensor-based estimates and simulations. This section explains each calculation, its assumptions and what the available evidence supports.", "O mapa reúne amostras de água, estimativas com sensores e simulações. Esta seção explica cada cálculo, as hipóteses adotadas e o que os dados permitem concluir."], "En esta sección": ["In this section", "Nesta seção"], "Modelo fluvial y hora del primer derrame": ["River model and first spill time", "Modelo fluvial e horário do primeiro derramamento"], "Miguel Cárcamo Vásquez · Código de transporte y calibración": ["Miguel Cárcamo Vásquez · Transport and calibration code", "Miguel Cárcamo Vásquez · Código de transporte e calibração"], "Mala Espina · Cronología del primer rebalse, 9 de diciembre de 2026": ["Mala Espina · First overflow timeline, December 9, 2026", "Mala Espina · Cronologia do primeiro transbordamento, 9 de dezembro de 2026"], "Versión de la aplicación": ["App version", "Versão do aplicativo"], "Fecha y hora de edición": ["Build date and time", "Data e hora da edição"], "B es la mediana entre enero y el 24 de noviembre de 2026. La comparación requiere al menos cinco muestras por período en el mismo punto. R₅₀ compara las medianas y Rmáx divide el máximo desde el 25 de noviembre por la mediana previa. Para un umbral superior L se cuenta qué fracción de las muestras supera L. La frecuencia de muestreo puede cambiar durante un derrame.": ["B is the median from January through November 24, 2026. Comparisons require at least five samples per period at the same station. R₅₀ compares medians and Rmax is the peak since November 25 divided by the previous median. For an upper threshold L, the fraction of samples above L is reported. Sampling frequency may change during a spill.", "B é a mediana de janeiro a 24 de novembro de 2026. A comparação exige pelo menos cinco amostras por período no mesmo ponto. R₅₀ compara as medianas e Rmáx é o máximo desde 25 de novembro dividido pela mediana anterior. Para um limite superior L, calcula-se a fração de amostras acima de L. A frequência da coleta pode mudar durante um derramamento."]});
Object.assign(dic,{"El color de cada tramo indica la concentración estimada de manganeso total en el agua (mg/L). El modelo usa mediciones de los puntos de monitoreo del río para calcular cómo se desplaza y se diluye el manganeso desde Los Bronces hasta la desembocadura del Maipo. Elige una fecha y una hora para seguir el recorrido. Las barras indican cuándo hubo descargas y cuánto se vertió por segundo.": ["The color of each reach shows the estimated concentration of total manganese in the water (mg/L). The model uses measurements from river monitoring sites to calculate how manganese moves and becomes diluted from Los Bronces to the mouth of the Maipo. Choose a date and time to follow its progress. The bars show when discharges occurred and how much water was released per second.", "A cor de cada trecho indica a concentração estimada de manganês total na água (mg/L). O modelo usa medições dos pontos de monitoramento do rio para calcular como o manganês se desloca e se dilui de Los Bronces até a foz do Maipo. Escolha a data e a hora para acompanhar o percurso. As barras indicam quando ocorreram os despejos e o volume lançado por segundo."], "¿Hasta dónde hay mediciones?": ["How far downstream were samples taken?", "Até onde há medições?"], "La última estación con muestras de la serie de la SMA es Junta Molina, a 29,39 km de Los Bronces. Aguas abajo, esa serie no permite verificar las concentraciones que estima el modelo. Para saber si el agua es apta para beber, regar o bañarse, consulta las indicaciones de las autoridades.": ["Junta Molina, 29,39 km downstream of Los Bronces, is the last station with samples in the SMA series. Those data cannot verify the estimated concentrations farther downstream. Follow official guidance on drinking, irrigation and bathing.", "Junta Molina, a 29,39 km de Los Bronces, é a última estação com amostras na série da SMA. A jusante, essa série não permite verificar as concentrações estimadas pelo modelo. Para saber se a água é adequada para beber, irrigar ou tomar banho, consulte as orientações das autoridades."], "La altura de las barras indica cuántos litros de agua con metales entraron al estero San Francisco por segundo. El color distingue el tipo de descarga.": ["Bar height shows how many litres of metal-bearing water entered San Francisco Creek per second. Color identifies the type of discharge.", "A altura das barras indica quantos litros de água com metais entraram no riacho San Francisco por segundo. A cor distingue o tipo de despejo."], "Según la simulación, la concentración de manganeso alcanzó su máximo en Junta Molina unas 21 horas después que en Túnel Ortiga. En la confluencia con el Maipo, el desfase respecto de Túnel Ortiga fue de unas 44 horas.": ["In the simulation, manganese peaked at Junta Molina about 21 hours after Túnel Ortiga. At the Maipo confluence, the peak came about 44 hours after Túnel Ortiga.", "Na simulação, a concentração de manganês atingiu o pico em Junta Molina cerca de 21 horas depois do Túnel Ortiga. Na confluência com o Maipo, o pico ocorreu cerca de 44 horas depois do Túnel Ortiga."], "Concentración de manganeso a lo largo del tiempo": ["Manganese concentration over time", "Concentração de manganês ao longo do tempo"], "puedes comparar las bocatomas. La de Las Mercedes se cerró el 19 de diciembre. La tarjeta del canal muestra qué concentración de manganeso se habría registrado si hubiera seguido abierta.": ["you can compare intakes. The Las Mercedes intake closed on December 19. The canal card estimates the manganese concentration if the intake had stayed open.", "você pode comparar as captações. A tomada de Las Mercedes foi fechada em 19 de dezembro. O cartão do canal estima a concentração de manganês se a tomada tivesse permanecido aberta."], "El máximo de manganeso depende del caudal supuesto para las horas sin balance del 20 de diciembre. La conductividad registrada por la DGA sugiere una concentración menor.": ["The manganese peak depends on the assumed flow for the missing hours of the December 20 report. Conductivity recorded by the DGA suggests a lower concentration.", "O pico de manganês depende da vazão presumida para as horas sem balanço de 20 de dezembro. A condutividade registrada pela DGA sugere uma concentração menor."], "El balance de la empresa cubre del 27 de noviembre al 20 de diciembre a las 14:00. Quedan fuera el primer derrame y las últimas horas del día 20.": ["The company’s report covers November 27 through December 20 at 14:00. It excludes the first spill and the last hours of December 20.", "O balanço da empresa cobre de 27 de novembro até as 14:00 de 20 de dezembro. Ficam de fora o primeiro derramamento e as últimas horas do dia 20."], "En Junta Molina, las 41 muestras del derrame superaron el límite de 0,20 mg/L. Las 74 muestras previas también lo superaban. Durante el derrame aumentó la concentración.": ["At Junta Molina, all 41 spill samples exceeded 0,20 mg/L. All 74 earlier samples also exceeded this limit. Concentrations rose during the spill.", "Em Junta Molina, as 41 amostras do derramamento superaram o limite de 0,20 mg/L. As 74 amostras anteriores também o superavam. Durante o derramamento a concentração aumentou."], "El pH del río llegó a 4,30 el 19 de diciembre. Para conocer la concentración de manganeso se necesitan otras mediciones.": ["River pH reached 4,30 on December 19. Other measurements are needed to determine the manganese concentration.", "O pH do rio chegou a 4,30 em 19 de dezembro. São necessárias outras medições para determinar a concentração de manganês."], "El primer derrame ocurrió el 25 de noviembre de 2026. Según Anglo American, la última descarga comenzó la madrugada del 19 de diciembre y terminó el 20 a las 23:51. La SMA constató unos 10 L/s la mañana del 21 de diciembre.": ["The first spill occurred on November 25, 2026. According to Anglo American, the last discharge began early on December 19 and ended on December 20 at 23:51. The SMA observed about 10 L/s on the morning of December 21.", "O primeiro derramamento ocorreu em 25 de novembro de 2026. Segundo a Anglo American, o último despejo começou na madrugada de 19 de dezembro e terminou no dia 20 às 23:51. A SMA constatou cerca de 10 L/s na manhã de 21 de dezembro."], "Las barras indican el caudal medio diario de agua con metales que la empresa declaró haber vertido al estero San Francisco, en litros por segundo (L/s). El balance comienza el 27 de noviembre a las 14:00 y excluye el primer derrame. El gráfico siguiente compara lo declarado con la estimación del modelo.": ["Bars show the daily average flow of metal-bearing water the company reported releasing into San Francisco Creek, in litres per second (L/s). The report starts at 14:00 on November 27 and excludes the first spill. The next chart compares reported and modeled flows.", "As barras mostram a vazão média diária de água com metais que a empresa declarou ter lançado no riacho San Francisco, em litros por segundo (L/s). O balanço começa às 14:00 de 27 de novembro e exclui o primeiro derramamento. O próximo gráfico compara as vazões informadas e estimadas."], "El último promedio del balance solo incluye las primeras 14 horas del 20 de diciembre. La empresa no informó caudales para el 21 ni el 22 en ese documento.": ["The last average covers only the first 14 hours of December 20. The company reported no flows for December 21 or 22 in that document.", "A última média do balanço inclui apenas as primeiras 14 horas de 20 de dezembro. A empresa não informou vazões para os dias 21 e 22 nesse documento."], "El balance agrupa las descargas en períodos de 24 horas, de las 14:00 de un día a las 14:00 del siguiente. La tabla detalla el horario de cada episodio.": ["The report groups discharges into 24-hour periods from 14:00 to 14:00 the next day. The table gives the time of each event.", "O balanço agrupa os despejos em períodos de 24 horas, das 14:00 de um dia às 14:00 do dia seguinte. A tabela informa o horário de cada episódio."], "Anglo American entregó a la Superintendencia del Medio Ambiente (SMA) los análisis de las muestras de agua que tomó en 2026. Las últimas son del 20 de diciembre. La fecha de la última medición varía según la estación y la sustancia.": ["Anglo American submitted its 2026 water sample results to Chile’s environmental regulator (SMA). The latest samples are from December 20. The last measurement date varies by station and substance.", "A Anglo American entregou à Superintendência do Meio Ambiente (SMA) os resultados das amostras de água coletadas em 2026. As mais recentes são de 20 de dezembro. A data da última medição varia conforme a estação e a substância."], "Elige una estación y un parámetro. La comparación usa la mediana de las muestras tomadas en ese mismo lugar antes del 25 de noviembre como referencia para interpretar la última medición disponible.": ["Select a station and parameter. The comparison uses the median of samples collected at the same site before November 25 to interpret the latest available reading.", "Escolha uma estação e um parâmetro. A comparação usa a mediana das amostras coletadas no mesmo local antes de 25 de novembro para interpretar a última medição disponível."], "El eje vertical usa una escala logarítmica. Cada marca equivale a diez veces la anterior. Así se distinguen las concentraciones bajas y los máximos del derrame en un mismo gráfico. El pH se muestra en una escala lineal.": ["The vertical axis uses a logarithmic scale. Each tick is ten times the previous one, making low concentrations and spill peaks visible together. The pH chart uses a linear scale.", "O eixo vertical usa escala logarítmica. Cada marca equivale a dez vezes a anterior. Assim é possível ver concentrações baixas e picos do derramamento no mesmo gráfico. O pH usa escala linear."], "La última estimación de manganeso a partir de la conductividad fue de 3,45 mg/L, el 21 de diciembre a las 09:44. La franja indica el margen de incertidumbre. Las lecturas posteriores de la DGA corresponden a otros parámetros.": ["The last conductivity-based manganese estimate was 3,45 mg/L on December 21 at 09:44. The band shows uncertainty. Later DGA readings cover other parameters.", "A última estimativa de manganês a partir da condutividade foi de 3,45 mg/L, em 21 de dezembro às 09:44. A faixa indica a incerteza. As leituras posteriores da DGA correspondem a outros parâmetros."], "El 22 de diciembre a las 16:44, la DGA registró un caudal de 17,37 m³/s en el Mapocho a la altura de Los Almendros. En Cronología puedes consultar el caudal que la minera vertió al estero San Francisco.": ["On December 22 at 10:44, the DGA recorded a flow of 17,37 m³/s in the Mapocho at Los Almendros. The timeline shows how much water the mine discharged into San Francisco Creek.", "Em 22 de dezembro às 10:44, a DGA registrou vazão de 17,37 m³/s no Mapocho em Los Almendros. A cronologia mostra a vazão despejada pela mineradora no riacho San Francisco."], "La tabla reúne las cifras publicadas en la prensa. Cuando se desconoce la fecha de la toma de la muestra, se indica la de publicación. Algunos resultados también aparecen en la comparación anterior.": ["The table compiles figures reported by the press. Publication dates are shown when sampling dates are unknown. Some results also appear in the previous comparison.", "A tabela reúne os dados publicados na imprensa. Quando a data de coleta é desconhecida, indica-se a data de publicação. Alguns resultados também aparecem na comparação anterior."], "El modelo estima cuánto tardaría el agua en recorrer cada canal. Para los 144 canales y ramales vinculados al recorrido del derrame, también calcula cómo se dispersarían nueve metales disueltos si entrara agua del río.": ["The model estimates travel time through each canal. For the 144 canals and branches linked to the spill route, it also estimates how nine dissolved metals would spread if river water entered.", "O modelo estima quanto tempo a água levaria para percorrer cada canal. Para os 144 canais e ramais ligados ao percurso do derramamento, também calcula como nove metais dissolvidos se dispersariam se entrasse água do rio."], "El círculo sigue el avance del agua desde la entrada del tramo. El reloj cuenta el tiempo de viaje desde ese punto. La hora cero corresponde al inicio de esta simulación del canal.": ["The circle tracks water from the start of the reach. The clock measures travel time from that point. Hour zero marks the start of this canal simulation.", "O círculo acompanha o avanço da água a partir da entrada do trecho. O relógio conta o tempo de viagem desde esse ponto. A hora zero marca o início da simulação do canal."], "El cálculo sigue el tramo continuo más largo de cada canal. Si se conoce la ubicación de la bocatoma o de una conexión cercana, el recorrido parte desde allí. En los demás casos se sigue el orden de los puntos del trazado. Para Lo Matta se usa un tramo hipotético de 5 km sin ubicación confirmada.": ["The calculation follows the longest continuous reach of each canal. A known intake or nearby connection determines the starting end. Otherwise, the route follows the order of the mapped points. Lo Matta uses a hypothetical 5 km reach with no confirmed location.", "O cálculo segue o trecho contínuo mais longo de cada canal. A tomada ou conexão próxima, quando conhecida, define a origem. Nos demais casos, segue-se a ordem dos pontos do traçado. Para Lo Matta usa-se um trecho hipotético de 5 km sem localização confirmada."], "Las 35 filas muestran la concentración estimada de manganeso en el río frente a cada bocatoma, incluso en las que se cerraron. Para ubicar una bocatoma en el mapa, selecciona el nombre del canal.": ["The 35 rows show estimated manganese concentrations in the river at each intake, including those that closed. Select a canal name to locate its intake on the map.", "As 35 linhas mostram a concentração estimada de manganês no rio diante de cada tomada, inclusive as que foram fechadas. Selecione o nome do canal para localizar a tomada no mapa."], "Para evaluar el posible impacto del derrame, comparamos las concentraciones de metales en las muestras del río con las que produjeron efectos en ensayos de laboratorio. La duración de la exposición también influye en el resultado.": ["To assess potential effects, we compare metal concentrations in river samples with those that caused effects in laboratory tests. Exposure duration also matters.", "Para avaliar o possível impacto do derramamento, comparamos as concentrações de metais nas amostras do rio com as que produziram efeitos em ensaios de laboratório. A duração da exposição também influencia o resultado."], "¿Qué falta para confirmar daños?": ["What evidence would confirm harm?", "O que falta para confirmar danos?"], "Para atribuir al derrame una enfermedad, la muerte de peces o daños en cultivos, se necesitan datos de exposición y análisis de las personas, los organismos, los suelos o los alimentos afectados.": ["Linking illness, fish deaths or crop damage to the spill requires exposure data and tests of affected people, organisms, soil or food.", "Para atribuir doenças, morte de peixes ou danos às culturas ao derramamento, são necessários dados de exposição e análises de pessoas, organismos, solos ou alimentos afetados."], "Una ficha rosada indica que la concentración de manganeso disuelto en el río alcanzó o superó la del ensayo. La CL50 es la concentración a la que murió la mitad de los organismos en el laboratorio. La CE50 corresponde a un efecto del 50 % en la respuesta estudiada. Cada ficha incluye el tiempo de exposición.": ["A pink card means dissolved manganese in the river reached or exceeded the test concentration. LC50 is the concentration at which half the organisms died in the laboratory. EC50 corresponds to a 50% effect on the response studied. Each card lists exposure duration.", "Uma ficha rosa indica que o manganês dissolvido no rio atingiu ou superou a concentração do ensaio. A CL50 é a concentração em que metade dos organismos morreu no laboratório. A CE50 corresponde a um efeito de 50% na resposta estudada. Cada ficha indica o tempo de exposição."], "En la desembocadura del Maipo, el modelo estima un máximo de": ["At the mouth of the Maipo, the model estimates a peak of", "Na foz do Maipo, o modelo estima um pico de"], "La proyección supone que los vertidos terminaron el 20 de diciembre a las 23:51.": ["The projection assumes discharges ended on December 20 at 23:51.", "A projeção pressupõe que os despejos terminaram em 20 de dezembro às 23:51."], "Según Anglo American, a esa hora terminó la descarga que comenzó el día 19. Para incluir el paso de esa descarga por el río, la proyección parte de la concentración de manganeso estimada en cada estación el 22 de diciembre a las 06:00. La SMA constató unos 10 L/s la mañana del 21 de diciembre.": ["According to Anglo American, that is when the discharge that began on December 19 ended. To account for its passage downstream, the projection starts at the estimated manganese concentration at each station on December 22 at 06:00. The SMA observed about 10 L/s on the morning of December 21.", "Segundo a Anglo American, nesse horário terminou o despejo iniciado no dia 19. Para incluir sua passagem pelo rio, a projeção parte da concentração de manganês estimada em cada estação em 22 de dezembro às 06:00. A SMA constatou cerca de 10 L/s na manhã de 21 de dezembro."], "¿Qué tan precisos son estos plazos?": ["How precise are these estimates?", "Qual é a precisão desses prazos?"], "La serie de laboratorio disponible termina el 20 de diciembre. Las muestras posteriores permitirán comprobar la concentración inicial de la proyección y revisar los plazos de recuperación.": ["The available laboratory series ends on December 20. Later samples will help check the starting concentration and refine the estimated recovery times.", "A série de laboratório disponível termina em 20 de dezembro. Amostras posteriores permitirão verificar a concentração inicial da projeção e revisar os prazos de recuperação."], "Los puntos naranjas representan las mediciones de manganeso. La línea azul sigue el paso de la última descarga según el modelo. La línea discontinua proyecta el descenso si cesan los vertidos y la franja muestra el rango simulado. Elige otro ritmo de descenso para comparar los plazos.": ["Orange dots represent manganese measurements. The blue line tracks the simulated passage of the last discharge. The dashed line projects the decline if discharges stop and the band shows the modeled range. Select a different rate of decline to compare recovery times.", "Os pontos laranja representam as medições de manganês. A linha azul acompanha a passagem simulada do último despejo. A linha tracejada projeta a queda se os despejos cessarem e a faixa mostra o intervalo simulado. Escolha outro ritmo de queda para comparar os prazos."], "¿Cómo se estimó el ritmo de descenso?": ["How was the rate of decline estimated?", "Como se estimou o ritmo de queda?"], "Para interpretar una medición de diciembre, compárala con las de diciembre de años anteriores. En cada mes, el punto marca la mediana histórica y la barra reúne el 80 % central de las mediciones.": ["Compare a December reading with readings from December in earlier years. For each month, the dot marks the historical median and the bar spans the central 80% of measurements.", "Para interpretar uma medição de dezembro, compare-a com as de dezembro de anos anteriores. Em cada mês, o ponto indica a mediana histórica e a barra abrange os 80% centrais das medições."], "El análisis combina muestras de agua, registros de sensores y simulaciones. Cada apartado explica qué datos se usaron, cómo se hicieron los cálculos y qué conclusiones permiten sacar.": ["The analysis combines water samples, sensor readings and simulations. Each section describes the data, the calculations and the conclusions they support.", "A análise combina amostras de água, registros de sensores e simulações. Cada seção explica quais dados foram usados, como foram feitos os cálculos e quais conclusões permitem tirar."], "El agua recorre 216,72 km desde Los Bronces hasta la desembocadura del Maipo. La estación de Junta Molina, a 29,39 km del origen, es el último punto del recorrido con muestras de laboratorio en la serie de la SMA. Aguas abajo, el modelo usa caudales estimados.": ["Water travels 216,72 km from Los Bronces to the mouth of the Maipo. Junta Molina, 29,39 km from the source, is the last site with laboratory samples in the SMA series. Farther downstream the model relies on estimated flows.", "A água percorre 216,72 km de Los Bronces até a foz do Maipo. Junta Molina, a 29,39 km da origem, é o último ponto com amostras de laboratório na série da SMA. A jusante, o modelo usa vazões estimadas."], "La simulación subestima la variación del manganeso.": ["The simulation understates variation in manganese levels.", "A simulação subestima a variação do manganês."], "La franja representa el 90 % central de las simulaciones, pero solo abarca 87 de las 145 mediciones de manganeso (60 %). En Junta Molina, la concentración estimada suele rondar la mitad de la medida.": ["The band spans the middle 90% of simulations but captures only 87 of 145 manganese measurements (60%). At Junta Molina, estimates are typically about half the measured concentration.", "A faixa abrange os 90% centrais das simulações, mas inclui apenas 87 das 145 medições de manganês (60%). Em Junta Molina, a estimativa costuma ser cerca de metade da concentração medida."], "El gris señala el tramo aguas abajo de Junta Molina, donde se usan caudales estimados. Los puntos citados por la prensa corresponden a muestras de un solo día y sus ubicaciones son aproximadas.": ["Gray marks the reach downstream of Junta Molina, where flows are estimated. The sites reported in the press represent one day of sampling and their locations are approximate.", "O cinza indica o trecho a jusante de Junta Molina, onde se usam vazões estimadas. Os pontos citados na imprensa correspondem a amostras de um único dia e suas localizações são aproximadas."], "El modelo fluvial estima que llegaron al mar 42 toneladas de manganeso por encima del nivel inicial del Maipo. Para calcular la dilución en el mar, este gráfico supone una corriente de velocidad constante.": ["The river model estimates that 42 tonnes of manganese above the initial Maipo background reached the ocean. This chart assumes a constant current speed to calculate ocean dilution.", "O modelo fluvial estima que chegaram ao mar 42 toneladas de manganês acima do nível inicial do Maipo. O gráfico supõe uma corrente de velocidade constante para calcular a diluição no mar."], "¿Se puede identificar qué playas estuvieron expuestas?": ["Can we identify which beaches were exposed?", "É possível identificar as praias expostas?"], "La distancia estimada por sí sola no identifica una playa. Para saber adónde llegó el manganeso se necesitan datos locales de corrientes, mareas y viento, además de muestras de agua de mar.": ["Distance alone cannot identify a beach. Tracking where manganese reached requires local current, tide and wind data, as well as seawater samples.", "A distância estimada por si só não identifica uma praia. Para saber até onde chegou o manganês, são necessários dados locais de correntes, marés e vento, além de amostras de água do mar."], "Ambas concentraciones corresponden al manganeso total en el agua dulce del Maipo, antes de mezclarse con el mar. Las fuentes consultadas no incluyen mediciones de manganeso en mar abierto.": ["Both concentrations refer to total manganese in Maipo freshwater before it mixes with seawater. The sources reviewed contain no offshore manganese measurements.", "As duas concentrações correspondem ao manganês total na água doce do Maipo antes da mistura com a água do mar. As fontes consultadas não incluem medições de manganês em mar aberto."], "Las últimas muestras de manganeso que Anglo American entregó a la SMA corresponden al 20 de diciembre. La simulación del río llega al 22 de diciembre a las 06:00 y las lecturas de la DGA en Los Almendros, a las 16:44 de ese día. La serie histórica nacional de calidad del agua termina el 22 de diciembre de 2025.": ["The latest manganese samples Anglo American submitted to the SMA date from December 20. The river simulation runs through December 22 at 06:00 and DGA readings at Los Almendros through 10:44 that day. National historical water quality records end on December 22, 2025.", "As últimas amostras de manganês entregues pela Anglo American à SMA são de 20 de dezembro. A simulação do rio vai até 22 de dezembro às 06:00 e as leituras da DGA em Los Almendros, até as 10:44 desse dia. A série histórica nacional de qualidade da água termina em 22 de dezembro de 2025."], "La cifra principal indica la concentración de manganeso total (mg/L) que estima la simulación que mejor se ajustó a las muestras del río. El intervalo reúne el 90 % central de las 100 simulaciones seleccionadas. Solo 87 de las 145 mediciones quedaron dentro de ese intervalo.": ["The main figure is the total manganese concentration (mg/L) from the simulation that best fits the river samples. The interval covers the middle 90% of 100 selected simulations. Only 87 of 145 measurements fell inside it.", "A cifra principal indica a concentração de manganês total (mg/L) da simulação que melhor se ajustou às amostras do rio. O intervalo reúne os 90% centrais das 100 simulações selecionadas. Apenas 87 das 145 medições ficaram dentro desse intervalo."], "El modelo calcula la concentración cada hora en 13 puntos del río. Para estimarla entre dos puntos, considera el tiempo que tarda el agua en recorrer ese tramo. El mapa avanza en intervalos de dos horas.": ["The model calculates hourly concentrations at 13 river sites. Between sites, it accounts for the time water takes to travel along the reach. The map advances in two-hour steps.", "O modelo calcula a concentração a cada hora em 13 pontos do rio. Entre dois pontos, considera o tempo que a água leva para percorrer o trecho. O mapa avança em intervalos de duas horas."], "La estimación combina las concentraciones de manganeso en los dos puntos vecinos y el tiempo que tarda el agua en pasar de uno a otro.": ["This estimate combines manganese concentrations at neighboring sites with the time water takes to travel between them.", "A estimativa combina as concentrações de manganês nos dois pontos vizinhos e o tempo que a água leva para ir de um ao outro."], "Para el 22 de diciembre, el mapa muestra la concentración de manganeso estimada en Santiago. La serie de la SMA no incluye muestras locales de ese día.": ["For December 22, the map shows the estimated manganese concentration in Santiago. The SMA series includes no local samples from that day.", "Para 22 de dezembro, o mapa mostra a concentração estimada de manganês em Santiago. A série da SMA não inclui amostras locais desse dia."], "A esta hora, el modelo estima la misma concentración de manganeso en todo el tramo.": ["At this time, the model estimates the same manganese concentration throughout the reach.", "Neste horário, o modelo estima a mesma concentração de manganês em todo o trecho."], "La simulación estima cuánto aumenta la concentración de manganeso en el mar por el aporte del Maipo. Para conocer la concentración total en una playa se necesitan muestras de ese lugar.": ["The simulation estimates how much the Maipo raises the manganese concentration in seawater. Determining the total concentration at a beach requires local samples.", "A simulação estima quanto o Maipo eleva a concentração de manganês na água do mar. Para determinar a concentração total em uma praia são necessárias amostras locais."], "Manganeso con la toma abierta": ["Manganese with the intake open", "Manganês com a tomada aberta"], "La bocatoma de Las Mercedes se cerró el 19 de diciembre. El modelo estima qué concentración habría alcanzado el manganeso si la toma hubiera seguido abierta. Se desconoce cuánto quedó en el canal tras el cierre.": ["The Las Mercedes intake closed on December 19. The model estimates manganese levels if it had stayed open. The amount left in the canal after closure is unknown.", "A tomada de Las Mercedes foi fechada em 19 de dezembro. O modelo estima a concentração de manganês caso ela tivesse permanecido aberta. Não se sabe quanto ficou no canal após o fechamento."], "La DGA midió el pH, la conductividad y el caudal del río. El mapa muestra la concentración de manganeso que estima el modelo en esta estación.": ["The DGA measured river pH, conductivity and flow. The map shows the modeled manganese concentration at this station.", "A DGA mediu o pH, a condutividade e a vazão do rio. O mapa mostra a concentração de manganês estimada pelo modelo nesta estação."]});
Object.assign(dic,{"El color del río indica la concentración de manganeso total (mg/L) que el modelo estima a partir de mediciones en puntos de monitoreo.": ["River colors show total manganese concentrations (mg/L) estimated from measurements at monitoring sites.", "A cor do rio indica a concentração de manganês total (mg/L) estimada a partir das medições nos pontos de monitoramento."], "La serie de la SMA llega hasta Junta Molina. Aguas abajo, las concentraciones son estimaciones.": ["The SMA sampling series ends at Junta Molina. Concentrations farther downstream are estimates.", "A série de amostras da SMA vai até Junta Molina. A jusante, as concentrações são estimativas."], "Cómo leer la línea de tiempo": ["How to read the timeline", "Como ler a linha do tempo"], "Simulación en canales.": ["Canal simulation.", "Simulação nos canais."], "El modelo supone que la bocatoma está abierta. Sin muestras del canal, no se puede confirmar que hayan entrado metales ni evaluar si el agua es apta para riego.": ["The model assumes an open intake. Without canal samples, metal entry and irrigation suitability cannot be confirmed.", "O modelo pressupõe a tomada aberta. Sem amostras do canal, não é possível confirmar a entrada de metais nem avaliar se a água é adequada para irrigação."], "Consulta el tiempo de viaje del agua en 906 canales y ramales. En 144 de ellos también puedes seguir la dispersión de nueve metales.": ["View water travel times for 906 canals and branches. In 144 of them, you can also follow the dispersion of nine metals.", "Consulte o tempo de viagem da água em 906 canais e ramais. Em 144 deles, também é possível acompanhar a dispersão de nove metais."], "El cuadrado indica la bocatoma y el círculo, el punto de referencia.": ["The square marks the intake and the circle marks the reference site.", "O quadrado indica a tomada e o círculo, o ponto de referência."], "El color sigue el manganeso a lo largo del canal si la toma permaneciera abierta. El gris indica que faltan datos para esa hora o ese tramo.": ["Colors track manganese along the canal assuming the intake stayed open. Gray indicates missing data for that time or reach.", "As cores acompanham o manganês no canal se a tomada permanecesse aberta. O cinza indica falta de dados nesse horário ou trecho."], "Falta una ruta continua desde la bocatoma. En la ficha del canal puedes ver cómo se dispersaría un metal desde el inicio del tramo.": ["There is no continuous route from the intake. The canal details show how a metal would spread from the start of the reach.", "Falta uma rota contínua desde a tomada. A ficha do canal mostra como um metal se dispersaria desde o início do trecho."], "Manganeso disuelto en el mar": ["Dissolved manganese at sea", "Manganês dissolvido no mar"], "Canal · Pico del pulso respecto de la entrada": ["Canal · Pulse peak relative to inlet", "Canal · Pico do pulso em relação à entrada"], "Solo se calcula el tiempo de viaje": ["Travel time only", "Apenas tempo de viagem"], "El círculo sigue el pulso de metal disuelto. El color que deja a su paso indica la concentración máxima en cada tramo respecto de la entrada. El río usa la escala de manganeso total.": ["The circle tracks the dissolved metal pulse. Its trail shows the peak concentration in each reach relative to the inlet. The river uses the total manganese scale.", "O círculo acompanha o pulso de metal dissolvido. A cor deixada pelo pulso indica o pico em cada trecho em relação à entrada. O rio usa a escala de manganês total."], "El círculo muestra el avance del agua. Este canal recibe agua de otra fuente.": ["The circle tracks water from a different source.", "O círculo mostra o avanço da água. Este canal é abastecido por outra fonte."], "Ese filtro no tiene coincidencias en este sistema. Se muestran todos los tipos de registro.": ["That filter has no matches in this system. Showing all record types.", "O filtro não tem resultados neste sistema. Todos os tipos de registro são exibidos."], "No encontramos canales con esos filtros": ["No canals match these filters", "Nenhum canal corresponde a esses filtros"], "Prueba con otro nombre o cambia el río seleccionado.": ["Try a different name or change the selected river.", "Tente outro nome ou altere o rio selecionado."], "En el mapa del resumen, el modelo calcula cuánto tarda el agua en llegar a cada tramo desde la bocatoma. Luego usa la concentración de manganeso total que estimó en el río a la hora en que habría entrado esa agua. El cálculo supone que la toma siguió abierta. En la ficha de cada canal, los colores muestran el máximo de metal disuelto al pasar el pulso breve por cada tramo, como porcentaje de la concentración inicial.": ["On the overview map, the model calculates the travel time from the intake to each reach. It uses the estimated total manganese concentration in the river when the water would have entered the canal, assuming the intake stayed open. In each canal profile, colors show the local peak of the short dissolved metal pulse as a percentage of its initial concentration.", "No mapa do resumo, o modelo calcula o tempo de viagem da água desde a captação até cada trecho. Em seguida, usa a concentração estimada de manganês total no rio na hora em que a água teria entrado no canal, supondo que a captação permaneceu aberta. Na ficha do canal, a cor mostra o pico do pulso curto de metal dissolvido em cada trecho, como porcentagem da concentração inicial."], "Las líneas punteadas representan canales. El color muestra cuánto manganeso habría en el agua si la toma siguiera abierta. Los tramos en gris no tienen estimación.": ["Dotted lines represent canals. Their color shows how much manganese the water would contain if the intake had remained open. Gray indicates reaches with no estimate.", "As linhas pontilhadas representam canais. A cor indica quanto manganês haveria na água se a captação permanecesse aberta. Os trechos em cinza não têm estimativa."], "Las líneas punteadas muestran la concentración estimada en cada canal si la toma siguiera abierta. El gris indica que falta una estimación.": ["Dotted lines show estimated concentrations in each canal if its intake remained open. Gray means no estimate is available.", "As linhas pontilhadas mostram a concentração estimada em cada canal se a captação permanecesse aberta. O cinza indica que não há estimativa."]});
Object.assign(dic,{"Simulación del transporte de manganeso a partir de muestras del río.": ["Manganese transport simulated using river samples.", "Simulação do transporte de manganês com base em amostras do rio."], "Perfil y datos del tramo": ["Reach profile and data", "Perfil e dados do trecho"], "El derrame en cifras": ["Spill in figures", "O derramamento em números"], "Simulación con la bocatoma abierta. Hay estimaciones de metales para 144 de los 906 registros.": ["The model assumes an open intake. Metal estimates are available for 144 of the 906 records.", "A simulação considera a captação aberta. Há estimativas de metais para 144 dos 906 registros."], "Posibles efectos del derrame": ["Potential effects of the spill", "Possíveis efeitos do derramamento"], "Recuperación del río sin nuevas descargas": ["River recovery with no further discharges", "Recuperação do rio sem novos despejos"], "Versión": ["Version", "Versão"], "Fechas de los registros": ["Record dates", "Datas dos registros"], "El modelo estima la concentración de manganeso a partir de muestras del río.": ["The model estimates manganese levels from river samples.", "O modelo estima a concentração de manganês com base em amostras do rio."], "La simulación muestra cómo se dispersa el manganeso disuelto en el mar.": ["The simulation shows how dissolved manganese spreads at sea.", "A simulação mostra como o manganês dissolvido se dispersa no mar."], "Concentración estimada de manganeso si la bocatoma siguiera abierta.": ["Estimated manganese concentration if the intake remained open.", "Concentração estimada de manganês se a captação permanecesse aberta."], "Las Mercedes cerró el 19 de diciembre y el 25 el Gobierno ordenó abrir todas las bocatomas. El cálculo supone que la toma siguió abierta.": ["Las Mercedes closed on December 19, and on the 25th the Government ordered all intakes to be opened. This estimate assumes the intake stayed open.", "Las Mercedes fechou em 19 de dezembro e no dia 25 o Governo ordenou abrir todas as tomadas. O cálculo considera que a captação permaneceu aberta."], "Origen y volumen de las descargas": ["Sources and volumes of discharges", "Origem e volume dos despejos"], "Comparación con las muestras históricas": ["Comparison with historical samples", "Comparação com amostras históricas"], "Límites de referencia y otros parámetros": ["Reference limits and other parameters", "Limites de referência e outros parâmetros"], "Manganeso por estación": ["Manganese by station", "Manganês por estação"], "Otras mediciones y reportes": ["Other measurements and reports", "Outras medições e relatórios"], "Metales y tiempos de viaje": ["Metals and travel times", "Metais e tempos de viagem"], "Mediciones y avisos de cierre": ["Measurements and closure notices", "Medições e avisos de fechamento"], "Comparar bocatomas": ["Compare intakes", "Comparar captações"], "Sensibilidad de las especies y ensayos": ["Species sensitivity and tests", "Sensibilidade das espécies e ensaios"], "Exposición y efectos en la salud": ["Exposure and health effects", "Exposição e efeitos na saúde"], "Clima y tendencias históricas": ["Climate and historical trends", "Clima e tendências históricas"], "Recuperación en otros derrames": ["Recovery after other spills", "Recuperação após outros derramamentos"], "Referencias y cartografía": ["References and maps", "Referências e cartografia"], "Riego y exposición de cultivos": ["Irrigation and crop exposure", "Irrigação e exposição das culturas"], "Efectos en el estuario": ["Effects in the estuary", "Efeitos no estuário"], "Evolución durante un año": ["Changes over one year", "Evolução ao longo de um ano"]});
Object.assign(dic,{"intervalo de las 100 simulaciones del conjunto": ["range of the 100 ensemble simulations", "intervalo das 100 simulações do conjunto"], "La cifra principal es la mediana de las 100 simulaciones del conjunto calibrado. El rango probable suma a la dispersión de esas simulaciones el error del modelo: 132 de las 145 mediciones de manganeso caen dentro.": ["The main figure is the median of the 100 simulations in the calibrated ensemble. The likely range adds the model error to the spread of those simulations: 132 of the 145 manganese measurements fall inside.", "O número principal é a mediana das 100 simulações do conjunto calibrado. A faixa provável soma o erro do modelo à dispersão dessas simulações: 132 das 145 medições de manganês ficam dentro."], "La línea es la mediana de las 100 simulaciones del conjunto calibrado. La franja azul es el rango probable: en manganeso y cobre suma a la dispersión de esas simulaciones el error del modelo frente a las muestras. Si refleja bien la incertidumbre, dentro deberían quedar unas 9 de cada 10 mediciones. La tabla muestra cuántas quedaron dentro en cada punto.": ["The line is the median of the 100 simulations in the calibrated ensemble. The blue band is the likely range: for manganese and copper it adds the model's error against the samples to the spread of those simulations. If it reflects uncertainty well, about 9 in 10 measurements should fall inside. The table shows how many did at each point.", "A linha é a mediana das 100 simulações do conjunto calibrado. A faixa azul é a faixa provável: no manganês e no cobre, soma à dispersão dessas simulações o erro do modelo frente às amostras. Se reflete bem a incerteza, cerca de 9 em cada 10 medições deveriam ficar dentro. A tabela mostra quantas ficaram dentro em cada ponto."], "Un factor de error de 2 representa una discrepancia típica del doble o la mitad. Un sesgo menor que 1 indica subestimación. La cifra principal es la mediana de las 100 simulaciones del conjunto, calculada en cada punto y cada hora, así que la curva no corresponde a una simulación en particular. Los percentiles 5 y 95 de esas simulaciones solo abarcan 95 de las 145 muestras de laboratorio de manganeso (66 %), así que el rango se amplía con el error del modelo: el exceso de manganeso sobre el nivel previo se multiplica y se divide por 2,14 (2,46 en cobre), el menor factor con que 9 de cada 10 de esas 145 muestras quedan dentro. Al calcular el factor dejando fuera un punto cada vez, quedan dentro 127 de 145 (88 %). En Los Almendros no hay muestras de laboratorio, pero el manganeso estimado cada 30 minutos desde la conductividad de la DGA, entre el 2 y el 21 de diciembre, sirve de contraste: queda dentro del rango ampliado en 382 de 392 casos (97 %) y en 303 (77 %) sin ampliar. Esas estimaciones no entran en el cálculo del factor, porque salen de una relación ajustada con las muestras de Junta Molina, son casi continuas y ya forman parte del puntaje de la calibración. La cobertura se calcula con las cuatro estaciones, incluida Junta Molina. Como se reutilizan muestras del ajuste, esta comparación es un diagnóstico interno. Aguas abajo de Junta Molina no hay muestras de la SMA y el factor es una extrapolación.": ["An error factor of 2 means a typical twofold discrepancy in either direction. A bias below 1 indicates underestimation. The headline figure is the median of the 100 ensemble simulations, computed at each point and hour, so the curve is not any one simulation. The 5th and 95th percentiles of those simulations hold only 95 of the 145 laboratory manganese samples (66 %), so the range is widened with the model error: the manganese excess over the prior level is multiplied and divided by 2,14 (2,46 for copper), the smallest factor that keeps 9 in 10 of those 145 samples inside. Computing the factor while leaving out one point at a time, 127 of 145 stay inside (88 %). There are no laboratory samples at Los Almendros, but the manganese estimated every 30 minutes from the DGA conductivity, between December 2 and 21, serves as a check: 382 of 392 values fall within the widened range (97 %) and 303 (77 %) without widening. Those estimates do not enter the factor, because they come from a relation fitted to the Junta Molina samples, are nearly continuous and already count in the calibration score. Coverage includes all four stations, including Junta Molina. Reuse of fitting samples makes this an internal diagnostic. Below Junta Molina there are no SMA samples and the factor is an extrapolation.", "Um fator de erro de 2 indica uma discrepância típica do dobro ou da metade. Viés abaixo de 1 indica subestimação. O número principal é a mediana das 100 simulações do conjunto, calculada em cada ponto e cada hora, então a curva não corresponde a uma simulação em particular. Os percentis 5 e 95 dessas simulações incluem apenas 95 das 145 amostras de laboratório de manganês (66 %), por isso a faixa é ampliada com o erro do modelo: o excesso de manganês sobre o nível anterior é multiplicado e dividido por 2,14 (2,46 no cobre), o menor fator com que 9 em cada 10 dessas 145 amostras ficam dentro. Ao calcular o fator deixando de fora um ponto de cada vez, ficam dentro 127 de 145 (88 %). Em Los Almendros não há amostras de laboratório, mas o manganês estimado a cada 30 minutos a partir da condutividade da DGA, entre 2 e 21 de dezembro, serve de contraste: 382 de 392 valores ficam dentro da faixa ampliada (97 %) e 303 (77 %) sem ampliação. Essas estimativas não entram no cálculo do fator, porque vêm de uma relação ajustada com as amostras de Junta Molina, são quase contínuas e já fazem parte da pontuação da calibração. A cobertura considera as quatro estações, incluindo Junta Molina. A reutilização de amostras do ajuste torna a comparação um diagnóstico interno. Abaixo de Junta Molina não há amostras da SMA e o fator é uma extrapolação."], "La cifra principal indica la concentración de manganeso total (mg/L) que estima la simulación que mejor se ajustó a las muestras del río. El intervalo reúne el 90 % central de las 100 simulaciones del conjunto. Solo 87 de las 145 mediciones quedaron dentro de ese intervalo.": ["The main figure is the total manganese concentration (mg/L) from the simulation that best fits the river samples. The interval covers the middle 90% of 100 ensemble simulations. Only 87 of 145 measurements fell inside it.", "A cifra principal indica a concentração de manganês total (mg/L) da simulação que melhor se ajustou às amostras do rio. O intervalo reúne os 90% centrais das 100 simulações do conjunto. Apenas 87 das 145 medições ficaram dentro desse intervalo."], "Un factor de error de 2 representa una discrepancia típica del doble o la mitad. Un sesgo menor que 1 indica subestimación. La cifra principal es la mediana de las 100 simulaciones del conjunto, calculada en cada punto y cada hora, así que la curva no corresponde a una simulación en particular. Los percentiles 5 y 95 de esas simulaciones solo abarcan 107 de las 153 muestras de laboratorio de manganeso (70 %), así que el rango se amplía con el error del modelo: el exceso de manganeso sobre el nivel previo se multiplica y se divide por 1,94 (2,99 en cobre), el menor factor con que 9 de cada 10 de esas 153 muestras quedan dentro. Al calcular el factor dejando fuera un punto cada vez, quedan dentro 134 de 153 (88 %). Las muestras de laboratorio de Los Almendros se muestran por separado. La serie de manganeso derivada de la conductividad es una estimación indirecta. Esas estimaciones no entran en el cálculo del factor, porque salen de una relación ajustada con las muestras de Junta Molina, son casi continuas y ya forman parte del puntaje de la calibración. La cobertura se calcula con las cuatro estaciones, incluida Junta Molina. Como se reutilizan muestras del ajuste, esta comparación es un diagnóstico interno. Aguas abajo de Junta Molina no hay muestras de la SMA y el factor es una extrapolación.": ["An error factor of 2 means a typical twofold discrepancy in either direction. A bias below 1 indicates underestimation. The headline figure is the median of the 100 ensemble simulations, computed at each point and hour, so the curve is not any one simulation. The 5th and 95th percentiles of those simulations hold only 107 of the 153 laboratory manganese samples (70 %), so the range is widened with the model error: the manganese excess over the prior level is multiplied and divided by 1.94 (2.99 for copper), the smallest factor that keeps 9 in 10 of those 153 samples inside. Computing the factor while leaving out one point at a time, 134 of 153 stay inside (88 %). The laboratory samples from Los Almendros are shown separately. The manganese series derived from conductivity is an indirect estimate. Those estimates do not enter the factor, because they come from a relation fitted to the Junta Molina samples, are nearly continuous and already count in the calibration score. Coverage includes all four stations, including Junta Molina. Reuse of fitting samples makes this an internal diagnostic. Below Junta Molina there are no SMA samples and the factor is an extrapolation.", "Um fator de erro de 2 indica uma discrepância típica do dobro ou da metade. Viés abaixo de 1 indica subestimação. O número principal é a mediana das 100 simulações do conjunto, calculada em cada ponto e cada hora, então a curva não corresponde a uma simulação em particular. Os percentis 5 e 95 dessas simulações incluem apenas 107 das 153 amostras de laboratório de manganês (70 %), por isso a faixa é ampliada com o erro do modelo: o excesso de manganês sobre o nível anterior é multiplicado e dividido por 1,94 (2,99 no cobre), o menor fator com que 9 em cada 10 dessas 153 amostras ficam dentro. Ao calcular o fator deixando de fora um ponto de cada vez, ficam dentro 134 de 153 (88 %). As amostras de laboratório de Los Almendros são mostradas à parte. A série de manganês derivada da condutividade é uma estimativa indireta. Essas estimativas não entram no cálculo do fator, porque vêm de uma relação ajustada com as amostras de Junta Molina, são quase contínuas e já fazem parte da pontuação da calibração. A cobertura considera as quatro estações, incluindo Junta Molina. A reutilização de amostras do ajuste torna a comparação um diagnóstico interno. Abaixo de Junta Molina não há amostras da SMA e o fator é uma extrapolação."], "Verosimilitud y muestreo anidado (nautilus)": ["Likelihood and nested sampling (nautilus)", "Verossimilhança e amostragem aninhada (nautilus)"], "Los parámetros se estiman con nautilus (Lange, 2023), un muestreo anidado que entrega la distribución posterior de los parámetros y la evidencia del modelo, log Z. Cada serie j aporta a la verosimilitud según sus errores e en escala logarítmica, los mismos de la fórmula de arriba. Una serie es una sustancia en una estación o una ventana de carga en Los Almendros. Su dispersión se integra con un prior de Jeffreys. mⱼ es el número de muestras de la serie y nⱼ, el de días con muestras, para que una serie con lecturas cada media hora no pese más que una de laboratorio solo por la frecuencia.": ["The parameters are estimated with nautilus (Lange, 2023), a nested sampler that returns the posterior distribution of the parameters and the model evidence, log Z. Each series j contributes to the likelihood through its errors e on a logarithmic scale, the same as in the formula above. A series is one substance at one station or one load window at Los Almendros. Its spread is integrated out with a Jeffreys prior. mⱼ is the number of samples in the series and nⱼ the number of days with samples, so that a series read every half hour does not outweigh a laboratory series just because of its frequency.", "Os parâmetros são estimados com o nautilus (Lange, 2023), uma amostragem aninhada que fornece a distribuição posterior dos parâmetros e a evidência do modelo, log Z. Cada série j contribui para a verossimilhança segundo seus erros e em escala logarítmica, os mesmos da fórmula acima. Uma série é uma substância em uma estação ou uma janela de carga em Los Almendros. Sua dispersão é integrada com um prior de Jeffreys. mⱼ é o número de amostras da série e nⱼ, o de dias com amostras, para que uma série com leituras a cada meia hora não pese mais que uma de laboratório só pela frequência."], "La calibración tiene 25 parámetros libres, entre ellos un factor del aporte residual para cada uno de los 13 días del 5 al 17 de diciembre y la hora en que se detiene la descarga del 5 de diciembre. El balance del titular reparte esa descarga pareja hasta las 14:00 del día 6, pero Túnel Ortiga midió 13 mg/L de manganeso a las 08:20 de ese día. Con el volumen del balance conservado, el corte queda 14,0 horas después de las 14:00 del día 5 (entre 13,5 y 14,2). La verosimilitud incluye también el manganeso total que midió la DGA en las bocatomas de nueve canales del Mapocho el 7 y el 9 de diciembre, con su propia dispersión. nautilus usó 1,500 puntos vivos y se detuvo cuando quedaba por explorar menos del 5 % de la evidencia. Evaluó 27,200 combinaciones en 6.8 horas, y su muestra ponderada equivale a 2,031 simulaciones independientes. Las bandas usan 100 simulaciones sorteadas del posterior; la primera es la de mayor verosimilitud.": ["The calibration has 25 free parameters, including a residual-source factor for each of the 13 days from 5 to 17 December and the hour at which the December 5 discharge stops. The operator's balance spreads that discharge evenly until 14:00 on the 6th, but Túnel Ortiga measured 13 mg/L of manganese at 08:20 that day. Keeping the balance volume, the cut-off falls 14,0 hours after 14:00 on the 5th (between 13,5 and 14,2). The likelihood also includes the total manganese the DGA measured at the intakes of nine Mapocho canals on December 7 and 9, with its own spread. nautilus used 1,500 live points and stopped when less than 5% of the evidence was left to explore. It evaluated 27,200 combinations in 6.8 hours, and its weighted sample is equivalent to 2,031 independent simulations. The bands use 100 simulations drawn from the posterior; the first is the one with the highest likelihood.", "A calibração tem 25 parâmetros livres, entre eles um fator do aporte residual para cada um dos 13 dias de 5 a 17 de dezembro e a hora em que a descarga de 5 de dezembro para. O balanço do titular distribui essa descarga por igual até as 14:00 do dia 6, mas Túnel Ortiga mediu 13 mg/L de manganês às 08:20 desse dia. Com o volume do balanço conservado, o corte fica 14,0 horas depois das 14:00 do dia 5 (entre 13,5 e 14,2). A verossimilhança inclui também o manganês total que a DGA mediu nas tomadas de nove canais do Mapocho em 7 e 9 de dezembro, com sua própria dispersão. O nautilus usou 1.500 pontos vivos e parou quando restava menos de 5 % da evidência por explorar. Avaliou 27.200 combinações em 6,8 horas, e sua amostra ponderada equivale a 2.031 simulações independentes. As faixas usam 100 simulações sorteadas do posterior; a primeira é a de maior verossimilhança."], "La evidencia permite comparar supuestos con los mismos datos. El prior del caudal del San Francisco se probó con dos corridas que usan los mismos datos. Con el caudal libre, el posterior quedó en 2,23 m³/s (1,77 a 2,59), cerca de lo que mide la DGA en línea. Al acotarlo a 3,85–6,55 m³/s, como sugería el trazador de sulfato, se pega al borde inferior (3,94 m³/s) y log Z baja 12,4. En la escala de Kass y Raftery (1995), una diferencia mayor que 5 es muy fuerte, así que la calibración deja el caudal libre. Esa prueba es anterior al corte de la descarga del 5-12 y a los canales de la DGA. Con ellos, el caudal queda en 2,19 m³/s (1,90 a 2,57).": ["The evidence makes it possible to compare assumptions with the same data. The prior on the San Francisco flow was tested with two runs that use the same data. With the flow left free, the posterior sat at 2,23 m³/s (1,77 to 2,59), close to what the DGA real-time station measures. Restricting it to 3,85–6,55 m³/s, as the sulfate tracer suggested, pushes it against the lower bound (3,94 m³/s) and log Z drops by 12,4. On the Kass and Raftery (1995) scale a difference above 5 is very strong, so the calibration leaves the flow free. That test predates the 5-12 discharge cut-off and the DGA canals. With them, the flow sits at 2,19 m³/s (1,90 to 2,57).", "A evidência permite comparar hipóteses com os mesmos dados. O prior da vazão do San Francisco foi testado com duas corridas que usam os mesmos dados. Com a vazão livre, o posterior ficou em 2,23 m³/s (1,77 a 2,59), perto do que mede a DGA em tempo real. Ao restringi-la a 3,85–6,55 m³/s, como sugeria o traçador de sulfato, ela encosta no limite inferior (3,94 m³/s) e log Z cai 12,4. Na escala de Kass e Raftery (1995), uma diferença maior que 5 é muito forte, por isso a calibração deixa a vazão livre. Esse teste é anterior ao corte da descarga de 5-12 e aos canais da DGA. Com eles, a vazão fica em 2,19 m³/s (1,90 a 2,57)."], "Cada panel es un parámetro. El área es la densidad del posterior de la calibración usada. Si hay otra corrida con los mismos datos, la suya aparece como línea. La línea gris es el prior. Un pico angosto indica que los datos acotan bien ese parámetro; una curva pareja al prior, que apenas lo informan. Los parámetros con prior log-uniforme se muestran en escala logarítmica.": ["Each panel is one parameter. The shaded area is the posterior density of the calibration in use. If another run uses the same data, its density appears as a line. The grey line is the prior. A narrow peak means the data constrain that parameter well; a curve as flat as the prior, that they barely inform it. Parameters with a log-uniform prior are shown on a logarithmic scale.", "Cada painel é um parâmetro. A área é a densidade do posterior da calibração usada. Se outra rodada usa os mesmos dados, sua densidade aparece como linha. A linha cinza é o prior. Um pico estreito indica que os dados restringem bem esse parâmetro; uma curva plana como o prior, que quase não o informam. Os parâmetros com prior log-uniforme aparecem em escala logarítmica."], "Corrida": ["Run", "Rodada"], "Muestra efectiva": ["Effective sample", "Amostra efetiva"], "Mn descargado": ["Mn discharged", "Mn despejado"], "Mn al mar": ["Mn to the sea", "Mn ao mar"], "Intervalo del posterior (5–95 %)": ["Posterior interval (5–95%)", "Intervalo do posterior (5–95 %)"], "Calibración usada": ["Calibration in use", "Calibração usada"], "A priori (uniforme en el rango)": ["Prior (uniform over the range)", "A priori (uniforme no intervalo)"], "Caudal del San Francisco acotado a 3,85–6,55 m³/s": ["San Francisco flow limited to 3.85–6.55 m³/s", "Vazão do San Francisco limitada a 3,85–6,55 m³/s"], "Mediana de las 100 simulaciones": ["Median of the 100 simulations", "Mediana das 100 simulações"], "Distribución posterior de cada parámetro según nautilus, frente al rango a priori": ["Posterior distribution of each parameter from nautilus, against the prior range", "Distribuição posterior de cada parâmetro segundo o nautilus, frente ao intervalo a priori"]});
Object.assign(dic,{"Un factor de error de 2 representa una discrepancia típica del doble o la mitad. Un sesgo menor que 1 indica subestimación. La cifra principal es la mediana de las 100 simulaciones del conjunto, calculada en cada punto y cada hora, así que la curva no corresponde a una simulación en particular. Los percentiles 5 y 95 de esas simulaciones solo abarcan 40 de las 153 muestras de laboratorio de manganeso (26 %), así que el rango suma el error del modelo. En escala logarítmica, a cada lado de la mediana se combinan en cuadratura la dispersión de las simulaciones y el error típico σ de cada serie, que nautilus estima junto con los parámetros: un factor típico de ×1,61 a ×2,00 en manganeso y de ×1,46 a ×2,13 en cobre, según la estación. Con ese rango quedan dentro 139 de las 153 muestras (91 %). Las muestras de laboratorio de Los Almendros se muestran por separado. La serie de manganeso derivada de la conductividad es una estimación indirecta. Esas estimaciones no entran en esta comprobación, porque salen de una relación ajustada con las muestras de Junta Molina, son casi continuas y ya forman parte del puntaje de la calibración. La cobertura se calcula con las cuatro estaciones, incluida Junta Molina. Como se reutilizan muestras del ajuste, esta comparación es un diagnóstico interno. Aguas abajo de Junta Molina no hay muestras de la SMA y el error del modelo se toma del punto calibrado más cercano aguas arriba.": ["An error factor of 2 is a typical discrepancy of double or half. A bias below 1 means underestimation. The main figure is the median of the 100 ensemble simulations, computed at each point and hour, so the curve is not any one simulation. The 5th and 95th percentiles of those simulations cover only 40 of the 153 manganese laboratory samples (26%), so the range adds the model error. On a logarithmic scale, on each side of the median, the spread of the simulations and the typical error σ of each series, which nautilus estimates together with the parameters, are combined in quadrature: a typical factor of ×1.61 to ×2.00 for manganese and ×1.46 to ×2.13 for copper, depending on the station. With that range 139 of the 153 samples fall inside (91%). The laboratory samples at Los Almendros are shown separately. The manganese series derived from conductivity is an indirect estimate. Those estimates are left out of this check because they come from a relation fitted to the Junta Molina samples, are almost continuous and are already part of the calibration score. Coverage is computed over the four stations, including Junta Molina. Because samples from the fit are reused, this comparison is an internal diagnostic. Below Junta Molina there are no SMA samples, and the model error is taken from the nearest calibrated point upstream.", "Um fator de erro de 2 representa uma discrepância típica do dobro ou da metade. Um viés menor que 1 indica subestimação. O número principal é a mediana das 100 simulações do conjunto, calculada em cada ponto e cada hora, então a curva não corresponde a uma simulação em particular. Os percentis 5 e 95 dessas simulações abrangem só 40 das 153 amostras de laboratório de manganês (26 %), por isso a faixa soma o erro do modelo. Em escala logarítmica, de cada lado da mediana combinam-se em quadratura a dispersão das simulações e o erro típico σ de cada série, que o nautilus estima junto com os parâmetros: um fator típico de ×1,61 a ×2,00 no manganês e de ×1,46 a ×2,13 no cobre, conforme a estação. Com essa faixa ficam dentro 139 das 153 amostras (91 %). As amostras de laboratório de Los Almendros são mostradas à parte. A série de manganês derivada da condutividade é uma estimativa indireta. Essas estimativas não entram nesta verificação, porque vêm de uma relação ajustada com as amostras de Junta Molina, são quase contínuas e já fazem parte da pontuação da calibração. A cobertura é calculada com as quatro estações, incluída Junta Molina. Como se reutilizam amostras do ajuste, esta comparação é um diagnóstico interno. A jusante de Junta Molina não há amostras da SMA e o erro do modelo é tomado do ponto calibrado mais próximo a montante."]});
Object.assign(dic,{"Las masas de esta tabla son las que calculó cada corrida al terminar. El resto del panel las recalcula con la versión vigente del modelo a partir de los mismos parámetros, así que pueden diferir en unos pocos por ciento.": ["The masses in this table are those each run computed when it finished. The rest of the panel recomputes them with the current model version from the same parameters, so they may differ by a few percent.", "As massas desta tabela são as que cada rodada calculou ao terminar. O resto do painel as recalcula com a versão vigente do modelo a partir dos mesmos parâmetros, por isso podem diferir em alguns por cento."]});
Object.assign(dic,{"Escala del caudal medido en Los Almendros": ["Scale of the flow measured at Los Almendros", "Escala da vazão medida em Los Almendros"], "Caudal del San Francisco antes de Yerba Loca (m³/s)": ["San Francisco flow above Yerba Loca (m³/s)", "Vazão do San Francisco antes do Yerba Loca (m³/s)"], "Caudal del Yerba Loca (m³/s)": ["Yerba Loca flow (m³/s)", "Vazão do Yerba Loca (m³/s)"], "Factor sobre el caudal de descarga informado (agua neutralizada, 27-11 al 18-12)": ["Factor on the reported discharge flow (neutralized water, 27-11 to 18-12)", "Fator sobre a vazão de descarga informada (água neutralizada, 27-11 a 18-12)"], "Factor sobre el caudal de PLS informado (19 y 20-12)": ["Factor on the reported PLS flow (19 and 20-12)", "Fator sobre a vazão de PLS informada (19 e 20-12)"], "Pérdida de Mn (1/h)": ["Mn loss (1/h)", "Perda de Mn (1/h)"], "Pérdida de Cu (1/h)": ["Cu loss (1/h)", "Perda de Cu (1/h)"], "Multiplicador de la dispersión": ["Dispersion multiplier", "Multiplicador da dispersão"], "Caudal del rebalse que llegó al río (m³/s)": ["Overflow rate that reached the river (m³/s)", "Vazão do transbordamento que chegou ao rio (m³/s)"], "Velocidad del agua sobre Los Almendros (multiplicador)": ["Water velocity above Los Almendros (multiplier)", "Velocidade da água acima de Los Almendros (multiplicador)"], "Caudal neutralizado no informado, 25–27-11 (m³/s)": ["Unreported neutralized flow, 25–27-11 (m³/s)", "Vazão neutralizada não informada, 25–27-11 (m³/s)"], "Fuente residual al 07-12 (m³/s equivalentes de agua neutralizada)": ["Residual source on 07-12 (m³/s of neutralized-water equivalent)", "Fonte residual em 07-12 (m³/s equivalentes de água neutralizada)"], "Tiempo de decaimiento de la fuente residual (h)": ["Decay time of the residual source (h)", "Tempo de decaimento da fonte residual (h)"], "Caudal del estero Arrayán (m³/s)": ["Arrayán creek flow (m³/s)", "Vazão do estero Arrayán (m³/s)"], "Factor del residual, 24 h desde el 05-12 14:00": ["Residual factor, 24 h from 05-12 14:00", "Fator do residual, 24 h desde 05-12 14:00"], "Factor del residual, 24 h desde el 06-12 14:00": ["Residual factor, 24 h from 06-12 14:00", "Fator do residual, 24 h desde 06-12 14:00"], "Corte de la descarga del 5-12 (h desde las 14:00)": ["End of the 5-12 discharge (h from 14:00)", "Fim da descarga de 5-12 (h desde as 14:00)"], "Aporte residual al cese del 20-12, frente a la exponencial de diciembre": ["Residual input at the 20-12 stop, relative to the December exponential", "Aporte residual no fim de 20-12, frente à exponencial de dezembro"], "Decaimiento del aporte después del cese del 20-12 (h)": ["Decay of the input after the 20-12 stop (h)", "Decaimento do aporte após o fim de 20-12 (h)"], "Velocidad del Mapocho bajo Los Almendros desde el 19-12 (multiplicador)": ["Mapocho velocity below Los Almendros from 19-12 (multiplier)", "Velocidade do Mapocho abaixo de Los Almendros desde 19-12 (multiplicador)"], "Pérdida de Cu en el Mapocho bajo Los Almendros (1/h)": ["Cu loss in the Mapocho below Los Almendros (1/h)", "Perda de Cu no Mapocho abaixo de Los Almendros (1/h)"], "Factor del residual, 24 h desde el 07-12 14:00": ["Residual factor, 24 h from 07-12 14:00", "Fator do residual, 24 h desde 07-12 14:00"], "Factor del residual, 24 h desde el 08-12 14:00": ["Residual factor, 24 h from 08-12 14:00", "Fator do residual, 24 h desde 08-12 14:00"], "Factor del residual, 24 h desde el 09-12 14:00": ["Residual factor, 24 h from 09-12 14:00", "Fator do residual, 24 h desde 09-12 14:00"], "Factor del residual, 24 h desde el 10-12 14:00": ["Residual factor, 24 h from 10-12 14:00", "Fator do residual, 24 h desde 10-12 14:00"], "Factor del residual, 24 h desde el 11-12 14:00": ["Residual factor, 24 h from 11-12 14:00", "Fator do residual, 24 h desde 11-12 14:00"], "Factor del residual, 24 h desde el 12-12 14:00": ["Residual factor, 24 h from 12-12 14:00", "Fator do residual, 24 h desde 12-12 14:00"], "Factor del residual, 24 h desde el 13-12 14:00": ["Residual factor, 24 h from 13-12 14:00", "Fator do residual, 24 h desde 13-12 14:00"], "Factor del residual, 24 h desde el 14-12 14:00": ["Residual factor, 24 h from 14-12 14:00", "Fator do residual, 24 h desde 14-12 14:00"], "Factor del residual, 24 h desde el 15-12 14:00": ["Residual factor, 24 h from 15-12 14:00", "Fator do residual, 24 h desde 15-12 14:00"], "Factor del residual, 24 h desde el 16-12 14:00": ["Residual factor, 24 h from 16-12 14:00", "Fator do residual, 24 h desde 16-12 14:00"], "Factor del residual, 24 h desde el 17-12 14:00": ["Residual factor, 24 h from 17-12 14:00", "Fator do residual, 24 h desde 17-12 14:00"]});
Object.assign(dic,{"Manganeso total en el mar": ["Total manganese at sea", "Manganês total no mar"], "Cobre total en el mar": ["Total copper at sea", "Cobre total no mar"], "Sulfato en el mar": ["Sulfate at sea", "Sulfato no mar"]});
Object.assign(dic,{"Análisis oceánico": ["Ocean analysis", "Análise oceânica"], "Autores": ["Authors", "Autores"], "Análisis de la deriva oceánica": ["Ocean drift analysis", "Análise da deriva oceânica"], "Manganeso en el canal": ["Manganese in the canal", "Manganês no canal"], "Modelo basado en muestras del río.": ["Based on river samples.", "Modelo baseado em amostras do rio."], "Escenario con la toma abierta.": ["Assuming an open intake.", "Cenário com captação aberta."], "Simulación de deriva con OpenDrift.": ["Drift simulated with OpenDrift.", "Simulação de deriva com OpenDrift."], "Manganeso disuelto": ["Dissolved manganese", "Manganês dissolvido"]});
Object.assign(dic,{"Los círculos son las muestras de laboratorio de la SMA y los cuadrados, las del Laboratorio Ambiental de la DGA, con el color del valor medido. Ambos se actualizan cuando llegan datos nuevos, y la simulación de fondo, cuando se recalibra. La línea blanca marca la hora del mapa. Haz clic en el diagrama para llevar el mapa a esa hora.": ["Circles are the SMA laboratory samples and squares are those from the DGA Environmental Laboratory, coloured by the measured value. Both update when new data arrive, and the simulation behind them when the model is recalibrated. The white line marks the map time. Click the diagram to move the map to that time.", "Os círculos são as amostras de laboratório da SMA e os quadrados, as do Laboratório Ambiental da DGA, com a cor do valor medido. Ambos se atualizam quando chegam dados novos, e a simulação de fundo, quando o modelo é recalibrado. A linha branca marca a hora do mapa. Clique no diagrama para levar o mapa a essa hora."]});
Object.assign(dic,{"Los 340.254 m³ son los que informó la empresa y no incluyen el primer derrame. Una corrida representativa usa el equivalente a 524.000 m³ al ajustar las cargas. Esa equivalencia depende de los parámetros seleccionados y no mide el volumen vertido.": ["The 340,254 m³ are those reported by the company and do not include the first spill. A representative run uses the equivalent of 524,000 m³ when fitting the loads. That equivalence depends on the selected parameters and does not measure the volume discharged.", "Os 340.254 m³ são os informados pela empresa e não incluem o primeiro derrame. Uma simulação representativa usa o equivalente a 524.000 m³ ao ajustar as cargas. Essa equivalência depende dos parâmetros selecionados e não mede o volume despejado."], "La simulación representativa multiplica el caudal informado por 1,490 para el agua neutralizada y por 1,726 para la solución ácida. Desde que se detiene la descarga del 5 de diciembre, t − t₀ cuenta horas de un aporte residual supuesto. Entre las 14:00 del día 20 y la medianoche se usan 130 L/s de solución ácida y 45 L/s de agua neutralizada según el balance 49. Se aplican por separado los factores del escenario representativo.": ["The representative simulation multiplies the reported flow by 1.490 for neutralized water and by 1.726 for acidic solution. From the end of the December 5 discharge, t − t₀ counts hours of an assumed residual input. Between 14:00 on the 20 and midnight, 130 L/s of acidic solution and 45 L/s of neutralized water are used, according to balance 49. The factors of the representative scenario are applied separately.", "A simulação representativa multiplica a vazão informada por 1,490 para a água neutralizada e por 1,726 para a solução ácida. Desde o fim da descarga de 5 de dezembro, t − t₀ conta horas de um aporte residual presumido. Entre as 14:00 do dia 20 e a meia-noite usam-se 130 L/s de solução ácida e 45 L/s de água neutralizada, segundo o balanço 49. Os fatores do cenário representativo são aplicados separadamente."], "Desde las 17:00 del 20 hasta las 09:59 del 21, la simulación promedió 28,5 mg/L de manganeso en las horas con datos. La estimación indirecta a partir de 34 lecturas de conductividad promedió 19,5 mg/L. Ambas cifras son estimaciones.": ["From 17:00 on the 20 to 09:59 on the 21, the simulation averaged 28.5 mg/L of manganese in the hours with data. The indirect estimate from 34 conductivity readings averaged 19.5 mg/L. Both figures are estimates.", "Das 17:00 do dia 20 às 09:59 do dia 21, a simulação teve média de 28,5 mg/L de manganês nas horas com dados. A estimativa indireta a partir de 34 leituras de condutividade teve média de 19,5 mg/L. Ambos os valores são estimativas."]});
// El mar con nuestra deriva (#63)
Object.assign(dic,{"Deriva en el mar": ["Drift at sea", "Deriva no mar"], "Partículas sueltas cada hora en la desembocadura del Maipo se mueven con OpenDrift según la corriente superficial y una fracción del viento. La deriva de algo disuelto no depende de su masa, así que se corre una vez y a cada hora de suelta se le asigna la masa que el modelo del río entrega al mar, miembro por miembro del conjunto calibrado. En la mediana son 42 toneladas de manganeso sobre el nivel inicial.": ["Particles released every hour at the Maipo mouth move with OpenDrift following the surface current and a fraction of the wind. The drift of a dissolved substance does not depend on its mass, so it runs once and each release hour gets the mass the river model delivers to the sea, member by member of the calibrated ensemble. The median is 42 tonnes of manganese above background.", "Partículas soltas a cada hora na foz do Maipo se movem com o OpenDrift segundo a corrente superficial e uma fração do vento. A deriva de uma substância dissolvida não depende da massa, então roda uma vez e cada hora de soltura recebe a massa que o modelo do rio entrega ao mar, membro a membro do conjunto calibrado. Na mediana são 42 toneladas de manganês acima do nível inicial."], "La incertidumbre del mar combina las corrientes de HYCOM y de Mercator SMOC, distintos arrastres del viento y difusividades, y un espesor de mezcla y una remoción por especie sorteados para cada miembro. Los mapas muestran la mediana o la probabilidad de superar el límite de riego, es decir, el porcentaje de miembros que lo superan en cada celda. El balance separa lo disuelto en el área, lo removido y lo que salió del área. Según el modelo del río, el primer frente tarda unas 45 horas en llegar al mar.": ["Sea uncertainty combines currents from HYCOM and Mercator SMOC, different wind drag and diffusivities, and a mixing depth and per-species removal drawn for each member. Maps show the median or the probability of exceeding the irrigation limit, that is, the share of members above it in each cell. The balance separates what is dissolved in the area, what was removed and what left the area. According to the river model, the first front takes about 45 hours to reach the sea.", "A incerteza do mar combina as correntes do HYCOM e do Mercator SMOC, diferentes arrastos do vento e difusividades, e uma espessura de mistura e uma remoção por espécie sorteadas para cada membro. Os mapas mostram a mediana ou a probabilidade de superar o limite de irrigação, isto é, a porcentagem de membros acima dele em cada célula. O balanço separa o dissolvido na área, o removido e o que saiu da área. Segundo o modelo do rio, a primeira frente leva cerca de 45 horas para chegar ao mar."], "Las corrientes vienen de HYCOM ESPC-D-V02 y de Mercator SMOC (E.U. Copernicus Marine Service Information, vía Open-Meteo), el viento de Open-Meteo (ERA5) y la costa de GSHHG. Sin mediciones en el mar la concentración no se puede validar: las imágenes satelitales solo muestran hacia dónde va el agua turbia del río. Los colores se suavizan entre celdas de 2 km y un área sin color no descarta presencia.": ["Currents come from HYCOM ESPC-D-V02 and Mercator SMOC (E.U. Copernicus Marine Service Information, via Open-Meteo), wind from Open-Meteo (ERA5) and the coastline from GSHHG. Without sea measurements concentrations cannot be validated: satellite images only show where the turbid river water goes. Colors are smoothed between 2 km cells, and uncolored areas do not rule out presence.", "As correntes vêm do HYCOM ESPC-D-V02 e do Mercator SMOC (E.U. Copernicus Marine Service Information, via Open-Meteo), o vento do Open-Meteo (ERA5) e a costa do GSHHG. Sem medições no mar a concentração não pode ser validada: as imagens de satélite só mostram para onde vai a água turva do rio. As cores são suavizadas entre células de 2 km, e áreas sem cor não descartam presença."]});
// Frases con cifras que salen de los datos (cifras.js): el patrón las reconoce con cualquier número.
Object.assign(dic,{
"Ejercicio independiente de dispersión · 9 metales disueltos": ["Independent dispersion exercise · 9 dissolved metals", "Exercício independente de dispersão · 9 metais dissolvidos"],
"(sección de toxicidad y tabla 1). Se desconoce si estas especies habitan en la zona de Llolleo.": ["(toxicity section and table 1). It is unknown whether these species live in the Llolleo area.", "(secção de toxicidade e tabela 1). Desconhece-se se estas espécies vivem na zona de Llolleo."],
"Antes del primer rebalse se mantiene el nivel inicial en cada tramo para que la interpolación no anticipe el derrame. El modelo usa el promedio del último intervalo del balance del 20 de diciembre. Mantiene además un aporte residual estimado que disminuye con el tiempo. Después del cese del 20 de diciembre, ese aporte se corrige con las muestras del 21 al 24. Los datos disponibles no permiten distinguir si ese aporte proviene del lecho del río o de otras filtraciones. La corriente transporta el agua con menor concentración tras el paso de la descarga. Cuánto tarda y qué tan rápido baja el valor dependen de la velocidad, la mezcla y la retención que supone el modelo. El gráfico muestra la mediana horaria de 100 simulaciones. En manganeso y cobre, el rango incorpora el error estimado con las muestras de laboratorio.": ["Before the first overflow each stretch keeps its initial level, so the interpolation does not anticipate the spill. The model uses the average of the last interval of the December 20 balance. It also keeps an estimated residual inflow that declines over time. After the stop of December 20, that inflow is corrected with the samples from the 21st to the 24th. The available data cannot tell whether that inflow comes from the riverbed or from other seepage. The current carries water with lower concentrations once the discharge has passed. How long it takes and how fast the value falls depend on the speed, mixing and retention the model assumes. The chart shows the hourly median of 100 simulations. For manganese and copper, the range includes the error estimated from the laboratory samples.", "Antes do primeiro transbordamento cada trecho mantém seu nível inicial, para que a interpolação não antecipe o derrame. O modelo usa a média do último intervalo do balanço de 20 de dezembro. Mantém também um aporte residual estimado que diminui com o tempo. Depois do fim da descarga de 20 de dezembro, esse aporte é corrigido com as amostras de 21 a 24. Os dados disponíveis não permitem distinguir se esse aporte vem do leito do rio ou de outras infiltrações. A corrente transporta a água com menor concentração depois da passagem da descarga. Quanto tempo leva e quão rápido o valor cai dependem da velocidade, da mistura e da retenção que o modelo supõe. O gráfico mostra a mediana horária de 100 simulações. No manganês e no cobre, a faixa incorpora o erro estimado com as amostras de laboratório."],
"Cada muestra se muestra en la hora más cercana del mapa, con su fecha y hora originales. Se calcula el valor del modelo en el minuto del muestreo por interpolación lineal entre las dos horas vecinas de la misma estación. Se priorizan las discrepancias respecto de la referencia de riego y luego el punto elegido. El color del río representa la simulación. Las muestras pueden diferir. En Los Almendros, el modelo no reprodujo la acidez que registró la DGA el 19 de diciembre. Esta comparación sirve para revisar el ajuste y no constituye una validación independiente.": ["Each sample is shown at the nearest map hour, with its original date and time. The model value is computed at the sampling minute by linear interpolation between the two neighbouring hours of the same station. Discrepancies with the irrigation reference come first, then the selected point. The river colour represents the simulation. Samples may differ. At Los Almendros, the model did not reproduce the acidity the DGA recorded on December 19. This comparison serves to review the fit and is not an independent validation.", "Cada amostra aparece na hora mais próxima do mapa, com sua data e hora originais. O valor do modelo é calculado no minuto da amostragem por interpolação linear entre as duas horas vizinhas da mesma estação. Priorizam-se as discrepâncias em relação à referência de irrigação e depois o ponto escolhido. A cor do rio representa a simulação. As amostras podem diferir. Em Los Almendros, o modelo não reproduziu a acidez que a DGA registrou em 19 de dezembro. Esta comparação serve para revisar o ajuste e não constitui uma validação independente."],
"El balance de la empresa cubre del 27 de noviembre al 22 de diciembre a las 14:00. El primer derrame queda fuera del balance.": ["The company's balance covers November 27 to December 22 at 14:00. The first spill is not included in the balance.", "O balanço da empresa cobre de 27 de novembro a 22 de dezembro às 14:00. O primeiro derrame fica fora do balanço."],
"El balance llega hasta las 14:00 del 22 de diciembre. Desde la medianoche del 21, la empresa declaró 0 L/s. La SMA observó unos 10 L/s esa mañana. El modelo conserva por separado el aporte residual estimado.": ["The balance runs until 14:00 on December 22. From midnight on the 21st, the company reported 0 L/s. The SMA observed about 10 L/s that morning. The model keeps the estimated residual inflow separately.", "O balanço vai até as 14:00 de 22 de dezembro. Desde a meia-noite do dia 21, a empresa declarou 0 L/s. A SMA observou cerca de 10 L/s naquela manhã. O modelo mantém à parte o aporte residual estimado."],
"El mapa incluye el derrame del 19 de diciembre. El último bloque de descarga del balance termina a medianoche del 20 al 21. La empresa informó el cese a las 23:51. El agua que ya había entrado al río sigue avanzando después de esa hora.": ["The map includes the December 19 spill. The last discharge block of the balance ends at midnight from the 20th to the 21st. The company reported the stop at 23:51. Water already in the river keeps moving downstream after that time.", "O mapa inclui o derrame de 19 de dezembro. O último bloco de descarga do balanço termina à meia-noite do dia 20 para o 21. A empresa informou o fim às 23:51. A água que já havia entrado no rio continua avançando após esse horário."],
"El promedio del tramo pondera por longitud ℓ los intervalos entre nodos y puntos cada 2 km. Si las concentraciones a y b coinciden, m vale a. El cálculo excluye canales y mar. El color de cada tramo compara el parámetro seleccionado con la referencia de riego. El verde comprende el intervalo de pH de 5,5 a 9,0, hasta 250 mg/L de sulfato y hasta 0,20 mg/L de cobre o manganeso. El cambio respecto del 24 de noviembre a las 14:00 se muestra por separado en la ficha. En manganeso, el verde llega a 0,20 mg/L. La escala pasa del amarillo al naranja, al rojo y al rojo oscuro a medida que aumenta la concentración. La diferencia entre dos horas indica cuánto cambió el valor calculado. No permite aislar la contribución del derrame. El indicador de alcance usa el punto más lejano de los 13 por encima de 0,53 mg/L.": ["The reach average weights the intervals between nodes and points every 2 km by length ℓ. If concentrations a and b are equal, m equals a. Canals and ocean are excluded. The colour of each reach compares the selected parameter with the irrigation reference. Green covers pH 5.5 to 9.0, up to 250 mg/L of sulfate and up to 0.20 mg/L of copper or manganese. The change from November 24 at 14:00 is shown separately in the card. For manganese, green goes up to 0.20 mg/L. The scale moves from yellow to orange, red and dark red as the concentration increases. The difference between two hours shows how much the computed value changed. It cannot isolate the contribution of the spill. The reach indicator uses the farthest of the 13 points above 0.53 mg/L.", "A média do trecho pondera pelo comprimento ℓ os intervalos entre nós e pontos a cada 2 km. Se as concentrações a e b coincidem, m vale a. O cálculo exclui canais e mar. A cor de cada trecho compara o parâmetro selecionado com a referência de irrigação. O verde abrange o intervalo de pH de 5,5 a 9,0, até 250 mg/L de sulfato e até 0,20 mg/L de cobre ou manganês. A mudança em relação a 24 de novembro às 14:00 é mostrada à parte na ficha. No manganês, o verde chega a 0,20 mg/L. A escala passa do amarelo ao laranja, ao vermelho e ao vermelho-escuro à medida que a concentração aumenta. A diferença entre duas horas indica quanto mudou o valor calculado. Não permite isolar a contribuição do derrame. O indicador de alcance usa o ponto mais distante dos 13 acima de 0,53 mg/L."],
"Este ejercicio usa la mediana de Junta Molina como entrada fija para 144 registros. Sus resultados no se usan para colorear el mapa ni corresponden a la hora seleccionada.": ["This exercise uses the Junta Molina median as a fixed input for 144 records. Its results are not used to colour the map and do not correspond to the selected hour.", "Este exercício usa a mediana de Junta Molina como entrada fixa para 144 registros. Seus resultados não são usados para colorir o mapa nem correspondem à hora selecionada."],
"La altura de las barras representa el caudal q de la descarga en L/s. La escala es lineal de 0 a 1.000 L/s. La anchura indica la duración y se deja una marca mínima para que se vean los episodios breves. El rojo identifica derrames o filtraciones y el ámbar las demás descargas. El gris azulado señala un aporte estimado.": ["Bar height represents discharge q in L/s. The scale is linear from 0 to 1,000 L/s. Width represents duration, with a minimum mark so that short episodes remain visible. Red indicates spills or leaks and amber other discharges. Blue-gray marks an estimated input.", "A altura das barras representa a vazão q do despejo em L/s. A escala é linear de 0 a 1.000 L/s. A largura indica a duração, com uma marca mínima para que os episódios breves fiquem visíveis. O vermelho identifica derrames ou vazamentos e o âmbar os demais despejos. O azul acinzentado indica um aporte estimado."],
"Los 175 L/s del último bloque del día 20 representan diez horas. No se conoce el caudal de cada minuto.": ["The 175 L/s of the last block on the 20th represent ten hours. The minute-by-minute flow is unknown.", "Os 175 L/s do último bloco do dia 20 representam dez horas. Não se conhece a vazão de cada minuto."],
"Los documentos 45 y 49 de la ficha 536 contienen los anexos del 21 y 22 de diciembre. Los puntos del Observatorio se muestran por día y no intervienen en el ajuste. Las coordenadas de los reportes corresponden a celdas aproximadas.": ["Documents 45 and 49 of file 536 contain the annexes of December 21 and 22. The Observatory points are shown by day and play no part in the fit. Report coordinates correspond to approximate cells.", "Os documentos 45 e 49 da ficha 536 contêm os anexos de 21 e 22 de dezembro. Os pontos do Observatório são mostrados por dia e não intervêm no ajuste. As coordenadas dos relatos correspondem a células aproximadas."],
"Si la interpolación requiere un valor posterior al último instante T, para las concentraciones se usa u × Cᴮ(T) / Cᴬ(T − τ). El pH no se interpola, porque el mapa muestra solo mediciones. Al inicio se usa el primer dato disponible. Desde Ortiga, la primera onda tarda unas 5,8 horas hasta Junta Molina, 13,5 hasta Parque de la Familia y 45,5 hasta Llolleo. El máximo puede llegar más tarde.": ["If the interpolation needs a value after the last time T, concentrations use u × Cᴮ(T) / Cᴬ(T − τ). pH is not interpolated, because the map shows only measurements. At the start the earliest available value is used. From Ortiga the first wave takes about 5.8 hours to Junta Molina, 13.5 to Parque de la Familia and 45.5 to Llolleo. The peak can arrive later.", "Se a interpolação precisar de um valor posterior ao último instante T, para as concentrações usa-se u × Cᴮ(T) / Cᴬ(T − τ). O pH não é interpolado, porque o mapa mostra apenas medições. No início usa-se o primeiro dado disponível. A partir de Ortiga, a primeira onda leva cerca de 5,8 horas até Junta Molina, 13,5 até Parque de la Familia e 45,5 até Llolleo. O pico pode chegar depois."],
"Un factor de error de 2 representa una discrepancia típica del doble o la mitad. Un sesgo menor que 1 indica subestimación. La cifra principal es la mediana de las 100 simulaciones aceptadas, calculada en cada punto y cada hora, así que la curva no corresponde a una simulación en particular. Los percentiles 5 y 95 de esas simulaciones solo abarcan 107 de las 153 muestras de laboratorio de manganeso (70 %), así que el rango se amplía con el error del modelo: el exceso de manganeso sobre el nivel previo se multiplica y se divide por 1,94 (2,99 en cobre), el menor factor con que 9 de cada 10 de esas 153 muestras quedan dentro. Al calcular el factor dejando fuera un punto cada vez, quedan dentro 134 de 153 (88 %). Las muestras de laboratorio de Los Almendros se muestran por separado. La serie de manganeso derivada de la conductividad es una estimación indirecta. Esas estimaciones no entran en el cálculo del factor, porque salen de una relación ajustada con las muestras de Junta Molina, son casi continuas y ya forman parte del puntaje de la calibración. La cobertura se calcula con las cuatro estaciones, incluida Junta Molina. Como se reutilizan muestras del ajuste, esta comparación es un diagnóstico interno. Aguas abajo de Junta Molina no hay muestras de la SMA y el factor es una extrapolación.": ["An error factor of 2 means a typical twofold discrepancy in either direction. A bias below 1 indicates underestimation. The headline figure is the median of the 100 accepted simulations, computed at each point and hour, so the curve is not any one simulation. The 5th and 95th percentiles of those simulations hold only 107 of the 153 laboratory manganese samples (70 %), so the range is widened with the model error: the manganese excess over the prior level is multiplied and divided by 1.94 (2.99 for copper), the smallest factor that keeps 9 in 10 of those 153 samples inside. Computing the factor while leaving out one point at a time, 134 of 153 stay inside (88 %). The laboratory samples from Los Almendros are shown separately. The manganese series derived from conductivity is an indirect estimate. Those estimates do not enter the factor, because they come from a relation fitted to the Junta Molina samples, are nearly continuous and already count in the calibration score. Coverage includes all four stations, including Junta Molina. Reuse of fitting samples makes this an internal diagnostic. Below Junta Molina there are no SMA samples and the factor is an extrapolation.", "Um fator de erro de 2 indica uma discrepância típica do dobro ou da metade. Viés abaixo de 1 indica subestimação. O número principal é a mediana das 100 simulações aceitas, calculada em cada ponto e cada hora, então a curva não corresponde a uma simulação em particular. Os percentis 5 e 95 dessas simulações incluem apenas 107 das 153 amostras de laboratório de manganês (70 %), por isso a faixa é ampliada com o erro do modelo: o excesso de manganês sobre o nível anterior é multiplicado e dividido por 1,94 (2,99 no cobre), o menor fator com que 9 em cada 10 dessas 153 amostras ficam dentro. Ao calcular o fator deixando de fora um ponto de cada vez, ficam dentro 134 de 153 (88 %). As amostras de laboratório de Los Almendros são mostradas à parte. A série de manganês derivada da condutividade é uma estimativa indireta. Essas estimativas não entram no cálculo do fator, porque vêm de uma relação ajustada com as amostras de Junta Molina, são quase contínuas e já fazem parte da pontuação da calibração. A cobertura considera as quatro estações, incluindo Junta Molina. A reutilização de amostras do ajuste torna a comparação um diagnóstico interno. Abaixo de Junta Molina não há amostras da SMA e o fator é uma extrapolação."],
"Desde enero de 2026, la empresa mide entre 70 y 83 parámetros en cada punto del río, 87 distintos en total. Las barras comparan el valor máximo durante el derrame con la mediana de los meses anteriores. Las más claras corresponden a sustancias que antes casi siempre estaban por debajo del límite de detección. En esos casos, el aumento real podría ser mayor.": ["Since January 2026, the company has measured between 70 and 83 parameters at each river point, 87 different ones in total. Bars compare the maximum value during the spill with the median of the previous months. The lightest ones correspond to substances that were almost always below the detection limit before. In such cases, the actual increase could be greater.", "Desde janeiro de 2026, a empresa mede entre 70 e 83 parâmetros em cada ponto do rio, 87 diferentes no total. As barras comparam o valor máximo durante o derrame com a mediana dos meses anteriores. As mais claras correspondem a substâncias que antes quase sempre estavam abaixo do limite de detecção. Nesses casos, o aumento real poderia ser maior."],
"El ajuste GLUE/ABC usa la semilla 2026. Primero prueba 1.200 combinaciones. Luego amplía en un 10 % los rangos del mejor 5 % dentro de los límites iniciales y prueba otras 1.200. Conserva las 100 con menor J de las 2.400. El mejor puntaje fue 0,280 y el corte fue 0,347.": ["GLUE/ABC uses seed 2026. It first tests 1,200 combinations. It then widens by 10% the ranges of the best 5% within the original bounds and tests another 1,200. It keeps the 100 with the lowest J out of 2,400. The best score was 0.280 and the cutoff was 0.347.", "O ajuste GLUE/ABC usa a semente 2026. Primeiro testa 1.200 combinações. Depois amplia em 10 % os intervalos dos melhores 5 % dentro dos limites iniciais e testa outras 1.200. Conserva as 100 com menor J entre as 2.400. A melhor pontuação foi 0,280 e o corte foi 0,347."],
"El modelo estima entre 8,5 y 231 toneladas por encima del aporte natural, un factor 27 entre los dos extremos. De lo que pasa por Junta Molina solo llega al mar el 9 %: el resto se queda en el cauce, sobre todo en el tramo urbano, entre la junta con el Arrayán y la del Colina. La cifra es además un techo, porque el modelo suma afluentes pero no resta extracciones: el canal de las Mercedes, la única bocatoma con caudal documentado, toma 10,16 m³/s de los 27,6 que lleva el río ahí, y si estuvo abierta todo el evento al mar habrían llegado unas 21 toneladas en vez de 34. Aun así, la incertidumbre del ajuste pesa más que la extracción.": ["The model estimates between 8.5 and 231 tons above the natural input, a factor of 27 between the two ends. Of what passes Junta Molina only 9 % reaches the ocean: the rest stays in the channel, mostly along the urban stretch between the Arrayán and Colina junctions. The figure is also a ceiling, because the model adds tributaries but subtracts no abstraction: the Las Mercedes canal, the only intake with a documented flow, takes 10.16 m³/s of the 27.6 the river carries there, and had it stayed open throughout the event, about 21 tons would have reached the ocean instead of 34. Even so, the calibration uncertainty weighs more than the abstraction.", "O modelo estima entre 8,5 e 231 toneladas acima do aporte natural, um fator 27 entre os dois extremos. Do que passa por Junta Molina apenas 9 % chega ao mar: o resto fica no leito, sobretudo no trecho urbano, entre a confluência do Arrayán e a do Colina. O número é ainda um teto, porque o modelo soma afluentes mas não subtrai captações: o canal de las Mercedes, a única com vazão documentada, retira 10,16 m³/s dos 27,6 que o rio leva ali, e se esteve aberta todo o evento teriam chegado ao mar cerca de 21 toneladas em vez de 34. Ainda assim, a incerteza do ajuste pesa mais que a captação."],
"La concentración máxima medida fue unas 149 veces la mediana previa al derrame (0,64 mg/L).": ["The highest measured concentration was about 149 times the pre-spill median (0.64 mg/L).", "A concentração máxima medida foi cerca de 149 vezes a mediana anterior ao derrame (0,64 mg/L)."],
"La simulación sigue el manganeso desde Los Bronces por el estero San Francisco, el Mapocho y el Maipo hasta Llolleo. Cubre 216,7 km de cauce entre el 24 de noviembre a las 14:00 y el 24 de diciembre de 2026 a las 09:00, hora de Chile continental. El modelo entrega 716 valores horarios por punto. El mapa muestra 716 instantes, uno por hora.": ["The simulation tracks manganese from Los Bronces via San Francisco Creek and the Mapocho and Maipo rivers to Llolleo. It covers 216.7 km of channel from November 24 at 14:00 to December 24, 2026 at 09:00, mainland Chile time. The model provides 716 hourly values per point. The map shows 716 instants, one per hour.", "A simulação acompanha o manganês de Los Bronces até Llolleo pelo córrego San Francisco e pelos rios Mapocho e Maipo. Cobre 216,7 km de leito entre 24 de novembro às 14:00 e 24 de dezembro de 2026 às 09:00, hora do Chile continental. O modelo entrega 716 valores horários por ponto. O mapa mostra 716 instantes, um por hora."],
"Para resolver la hidráulica, la descarga ocupa en cada día el caudal medio de ese día, que llega a 1,06 m³/s. Dentro del día, la diferencia con el vertido de cada hora se completa con agua de la composición del nodo. Esta simplificación puede exagerar la dilución en las horas de vertido pequeño.": ["To solve the hydraulics, the discharge takes each day's mean flow, which reaches 1.06 m³/s. Within the day, the difference from each hour's discharge is filled with water of the node's composition. This simplification can overstate dilution in hours of low discharge.", "Para resolver a hidráulica, o despejo ocupa em cada dia a vazão média desse dia, que chega a 1,06 m³/s. Dentro do dia, a diferença em relação ao despejo de cada hora é completada com água da composição do nó. Essa simplificação pode exagerar a diluição nas horas de despejo pequeno."],
"Según la simulación, el agua tarda unas 6 horas en llegar de Túnel Ortiga a Junta Molina y unas 28 hasta la confluencia con el Maipo.": ["According to the simulation, the water takes about 6 hours to travel from Túnel Ortiga to Junta Molina and about 28 to the confluence with the Maipo.", "Segundo a simulação, a água leva cerca de 6 horas de Túnel Ortiga até Junta Molina e cerca de 28 até a confluência com o Maipo."],
"se cerró la bocatoma en Maipú. Se interrumpió la captación de agua del Mapocho para regar en Curacaví y María Pinto. El cierre no permite saber cuánto manganeso quedó en el agua retenida. Según la simulación, el máximo en el río frente a la bocatoma habría ocurrido el 20 de diciembre a las 20:00, con": ["the intake in Maipú was closed. Water abstraction from the Mapocho for irrigation in Curacaví and María Pinto was interrupted. The closure does not reveal how much manganese remained in the retained water. According to the simulation, the peak in the river at the intake would have occurred on December 20 at 20:00, at", "a captação em Maipú foi fechada. Interrompeu-se a captação de água do Mapocho para irrigar em Curacaví e María Pinto. O fechamento não permite saber quanto manganês ficou na água retida. Segundo a simulação, o máximo no rio em frente à captação teria ocorrido em 20 de dezembro às 20:00, com"],
"Entre el 25 y el 27 de noviembre, el modelo estima un aporte de 26.400 m³, incluido el primer derrame, según la mediana de las simulaciones. Desde el 7 de diciembre, el modelo estima otro aporte equivalente a 30.300 m³. Podría deberse a filtraciones o a manganeso que volvió al agua desde el lecho. Por eso no se puede sumar todo ese volumen a los 340.254 m³ declarados y atribuirlo a nuevos vertidos. Las barras muestran la simulación representativa, la más parecida a la mediana.": [
"From November 25 to 27, the model estimates an input of 26,400 m³, including the first spill, according to the median of the simulations. From December 7 onward, the model estimates a further input equivalent to 30,300 m³. Seepage or manganese released from the riverbed may account for it, so the whole volume cannot be added to the 340,254 m³ reported and attributed to new discharges. The bars show the representative simulation, the one closest to the median.",
"De 25 a 27 de novembro, o modelo estima um aporte de 26.400 m³, incluindo o primeiro derrame, segundo a mediana das simulações. A partir de 7 de dezembro, o modelo estima outro aporte equivalente a 30.300 m³. Pode vir de infiltrações ou do manganês liberado pelo leito; por isso não se pode somar todo esse volume aos 340.254 m³ declarados e atribuí-lo a novos lançamentos. As barras mostram a simulação representativa, a mais parecida com a mediana."
],
"En Junta Molina, 43 de las 43 muestras del derrame superaron el límite de 0,20 mg/L. La mediana de las 74 muestras previas era de 0,64 mg/L.": [
"At Junta Molina, 43 of the 43 samples taken during the spill exceeded the 0.20 mg/L limit. The median of the 74 earlier samples was 0.64 mg/L.",
"Em Junta Molina, 43 das 43 amostras do derrame superaram o limite de 0,20 mg/L. A mediana das 74 amostras anteriores era de 0,64 mg/L."
],
"La DGA registró un mínimo de 4,23 el 19 de diciembre. Para conocer la concentración de manganeso se necesitan otras mediciones.": [
"The DGA recorded a minimum of 4.23 on December 19. Other measurements are needed to know the manganese concentration.",
"A DGA registrou um mínimo de 4,23 em 19 de dezembro. Para conhecer a concentração de manganês são necessárias outras medições."
],
"Son muestras puntuales. La última equivale a 5,2 veces la mediana de las 74 muestras del 1 de enero al 24 de noviembre (0,64 mg/L).": [
"These are individual samples. The latest equals 5.2 times the median of the 74 samples from January 1 to November 24 (0.64 mg/L).",
"São amostras pontuais. A última equivale a 5,2 vezes a mediana das 74 amostras de 1º de janeiro a 24 de novembro (0,64 mg/L)."
],
"El 19 de diciembre a las 10:44, la estación registró un pH de 4,30 y una conductividad de 1.725,6 µS/cm. El 23 a las 20:44, el pH era de 7,61 y la conductividad de 283,0 µS/cm. Estas lecturas por sí solas no indican cuánto manganeso quedó en el río.": [
"On December 19 at 10:44, the station recorded a pH of 4.30 and a conductivity of 1,725.6 µS/cm. On the 23 at 20:44, the pH was 7.61 and the conductivity 283.0 µS/cm. These readings alone do not show how much manganese remained in the river.",
"Em 19 de dezembro às 10:44, a estação registrou um pH de 4,30 e uma condutividade de 1.725,6 µS/cm. No dia 23 às 20:44, o pH era de 7,61 e a condutividade de 283,0 µS/cm. Essas leituras, sozinhas, não indicam quanto manganês ficou no rio."
],
"El 19 a las 10:44 era de 4,30": [
"On the 19 at 10:44 it was 4.30",
"No dia 19 às 10:44 era de 4,30"
],
"El 19 a las 10:44 era de 1.725,6 µS/cm": [
"On the 19 at 10:44 it was 1,725.6 µS/cm",
"No dia 19 às 10:44 era de 1.725,6 µS/cm"
],
"El 19 a las 10:44 era de 9,71 m³/s": [
"On the 19 at 10:44 it was 9.71 m³/s",
"No dia 19 às 10:44 era de 9,71 m³/s"
],
". Última lectura del 23 de diciembre de 2026 a las 20:44.": [
". Last reading on December 23, 2026 at 20:44.",
". Última leitura em 23 de dezembro de 2026 às 20:44."
],
"La última estimación de manganeso a partir de la conductividad fue de 3,37 mg/L, con un rango de 1,75 a 6,49, el 21 de diciembre a las 09:44. La franja indica el margen de incertidumbre. Las lecturas posteriores de la DGA corresponden a otros parámetros.": [
"The last conductivity-based manganese estimate was 3.37 mg/L, with a range of 1.75 to 6.49, on December 21 at 09:44. The band shows the uncertainty. Later DGA readings cover other parameters.",
"A última estimativa de manganês a partir da condutividade foi de 3,37 mg/L, com intervalo de 1,75 a 6,49, em 21 de dezembro às 09:44. A faixa indica a margem de incerteza. As leituras posteriores da DGA correspondem a outros parâmetros."
],
", 2,0 veces los 46,98 mg/L registrados entre el 2 y el 8. El primer período tiene 14 muestras y el segundo, 2. Se desconoce cuánto duraron esos máximos.": [
", 2.0 times the 46.98 mg/L recorded between the 2 and the 8. The first period has 14 samples and the second, 2. It is not known how long those peaks lasted.",
", 2,0 vezes os 46,98 mg/L registrados entre os dias 2 e 8. O primeiro período tem 14 amostras e o segundo, 2. Não se sabe quanto duraram esses máximos."
],
"el 24 de diciembre a las 09:00, la última hora simulada, con un rango de 0,166 a 0,630 mg/L. Para evaluar a las especies marinas hay que saber cuánto metal quedó disuelto después de la mezcla con agua salada y durante cuánto tiempo estuvieron expuestas.": [
"on December 24 at 09:00, the last simulated hour, with a range of 0.166 to 0.630 mg/L. To assess marine species we need to know how much metal stayed dissolved after mixing with seawater and for how long they were exposed.",
"em 24 de dezembro às 09:00, a última hora simulada, com intervalo de 0,166 a 0,630 mg/L. Para avaliar as espécies marinhas é preciso saber quanto metal ficou dissolvido após a mistura com a água salgada e por quanto tempo ficaram expostas."
],
"Para estimar la recuperación se usaron las 4 muestras del 21 al 24 de noviembre. Su mediana fue de 0,526 mg/L. El resumen abarca 74 muestras de enero a noviembre, con una mediana de 0,64 mg/L.": [
"The 4 samples from November 21 to 24 were used to estimate recovery. Their median was 0.526 mg/L. The summary covers 74 samples from January to November, with a median of 0.64 mg/L.",
"Para estimar a recuperação foram usadas as 4 amostras de 21 a 24 de novembro. A mediana foi de 0,526 mg/L. O resumo abrange 74 amostras de janeiro a novembro, com mediana de 0,64 mg/L."
],
"El manganeso que queda en el fondo del río puede volver al agua. Las tres curvas parten de los 1,34 mg/L que el modelo estima en Junta Molina para el 24 de diciembre, con un rango de 0,383 a 8,24 mg/L, y muestran qué pasaría si los sedimentos liberaran ese metal a distintas velocidades.": [
"Manganese left on the riverbed can return to the water. The three curves start from the 1.34 mg/L that the model estimates at Junta Molina for December 24, with a range of 0.383 to 8.24 mg/L, and show what would happen if the sediments released that metal at different rates.",
"O manganês que fica no fundo do rio pode voltar à água. As três curvas partem dos 1,34 mg/L que o modelo estima em Junta Molina para 24 de dezembro, com intervalo de 0,383 a 8,24 mg/L, e mostram o que aconteceria se os sedimentos liberassem esse metal em velocidades diferentes."
],
"A las 09:00 del 24 de diciembre, el modelo estimó 1,34 mg/L de manganeso en Junta Molina y 0,352 mg/L en la confluencia con el Maipo. En este último punto, el máximo simulado fue de 6,81 mg/L el 20 a las 23:00.": [
"At 09:00 on December 24, the model estimated 1.34 mg/L of manganese at Junta Molina and 0.352 mg/L at the confluence with the Maipo. At the latter point, the simulated maximum was 6.81 mg/L on the 20 at 23:00.",
"Às 09:00 de 24 de dezembro, o modelo estimou 1,34 mg/L de manganês em Junta Molina e 0,352 mg/L na confluência com o Maipo. Neste último ponto, o máximo simulado foi de 6,81 mg/L no dia 20 às 23:00."
],
"En las últimas 24 horas simuladas, el manganeso total en el agua dulce de Llolleo pasó de 0,208 a 0,208 mg/L. La concentración en el mar depende de la mezcla y de las corrientes.": [
"Over the last 24 simulated hours, total manganese in the fresh water at Llolleo went from 0.208 to 0.208 mg/L. The concentration in the sea depends on mixing and currents.",
"Nas últimas 24 horas simuladas, o manganês total na água doce de Llolleo passou de 0,208 a 0,208 mg/L. A concentração no mar depende da mistura e das correntes."
]
});
function term(s){return dic[s]?.[en?0:1]||s}
const metals='manganeso|cobre|hierro|aluminio|plomo|cadmio|níquel|zinc|plata|cobalto|arsénico|molibdeno';
const met=new RegExp('^('+metals+')$','i');
function metal(s){
 const v=term(s.charAt(0).toUpperCase()+s.slice(1).toLowerCase());
 return /^[a-z]/.test(s)?v.toLowerCase():v;
}
function tr(s){
 if(s.endsWith(' veces el límite de riego'))return s.slice(0,-'veces el límite de riego'.length)+term('veces el límite de riego');

 let m;
 // frases armadas con un lugar o un laboratorio dentro
 if((m=s.match(/^Proyección · muestras hasta el (\d+) dic$/)))return pair('Projection · samples through Dec '+m[1],'Projeção · amostras até '+m[1]+' dez');
 if((m=s.match(/^Al terminar la simulación \((.+)\) el río junto a la bocatoma sigue sobre el límite de riego\.$/)))return pair('At the end of the simulation ('+tr(m[1])+') the river next to the intake is still above the irrigation limit.','Ao terminar a simulação ('+tr(m[1])+') o rio junto à tomada segue acima do limite de irrigação.');
 if((m=s.match(/^En la simulación el río junto a la bocatoma queda bajo el límite de riego desde el (.+)\.$/)))return pair('In the simulation the river next to the intake falls below the irrigation limit from '+tr(m[1])+'.','Na simulação o rio junto à tomada fica abaixo do limite de irrigação desde '+tr(m[1])+'.');
 if((m=s.match(/^(Manganeso total|Cobre total|Sulfato|pH) simulado en (.+), máximo ([\d.,]+)$/)))return pair('Simulated '+term(m[1]).toLowerCase().replace('ph','pH')+' at '+term(m[2])+', maximum '+m[3],term(m[1])+' simulado em '+term(m[2])+', máximo '+m[3]);
 if((m=s.match(/^A esta hora, el valor más alto del tramo se estima en (.+)\. El color indica cuánto (manganeso|cobre|sulfato) calcula el modelo en cada lugar\.$/)))return pair('At this time, the highest value on the reach is estimated at '+term(m[1])+'. The color shows how much '+{manganeso:'manganese',cobre:'copper',sulfato:'sulfate'}[m[2]]+' the model calculates at each place.','A esta hora, o valor mais alto do trecho é estimado em '+term(m[1])+'. A cor indica quanto '+{manganeso:'manganês',cobre:'cobre',sulfato:'sulfato'}[m[2]]+' o modelo calcula em cada lugar.');
 if((m=s.match(/^Bocatoma de agua potable (.+)$/)))return pair('Drinking water intake ','Captação de água potável ')+m[1];
 if((m=s.match(/^Estudio de AirTestLab encargado por la Municipalidad de Lo Barnechea; muestra del día de la emergencia.*?× el límite\.(?: En el mismo punto: (.+))?$/)))return pair('AirTestLab study commissioned by the Municipality of Lo Barnechea; sample from the day of the emergency (the articles do not give the exact date). Values are multiples of the irrigation limit in NCh 1333; the mg/L are that multiple times the limit.','Estudo da AirTestLab encomendado pela Prefeitura de Lo Barnechea; amostra do dia da emergência (as notícias não dão a data exata). Os valores são múltiplos do limite de irrigação da NCh 1333; os mg/L são esse múltiplo vezes o limite.')+(m[1]?pair(' At the same point: ',' No mesmo ponto: ')+m[1].replace('también',pair('also','também')).replace('sobre la norma',pair('above the standard','acima da norma')).replace(/ y /g,pair(' and ',' e ')):'');
 if(/^\d+ (dic|nov)\b/.test(s)||/^Ir al \d+ (dic|nov)/.test(s))return s.replace('Ir al ',pair('Go to ','Ir para ')).replace(/\b(dic|nov)\b/g,x=>x==='dic'?pair('Dec','dez'):pair('Nov','nov'));
 if((m=s.match(/^([\d.,]+) a (<? ?[\d.,]+.*)$/)))return m[1]+pair(' to ',' a ')+m[2];
 if((m=s.match(/^(?:(.+)\. )?La empresa informó un (caudal|promedio diario) de ([\d.,]+) L\/s\.$/)))return (m[1]?tr(m[1])+'. ':'')+(m[2]==='caudal'?pair('The company reported a flow of '+m[3]+' L/s.','A empresa informou uma vazão de '+m[3]+' L/s.'):pair('The company reported a daily average of '+m[3]+' L/s.','A empresa informou uma média diária de '+m[3]+' L/s.'));
 if((m=s.match(/^(.+)\. Hubo una descarga entre las (\S+) y las (\S+)\.$/)))return tr(m[1])+'. '+pair('There was a discharge between '+m[2]+' and '+m[3]+'.','Houve um despejo entre as '+m[2]+' e as '+m[3]+'.');
 if((m=s.match(/^([\d.,]+) de ([\d.,]+) muestras fuera del límite$/)))return pair(m[1]+' of '+m[2]+' samples outside the limit',m[1]+' de '+m[2]+' amostras fora do limite');
 if((m=s.match(/^La última muestra en (.+?) es del 20 de diciembre a las (\S+), durante la descarga, y tenía (\S+) mg\/L de manganeso total\. Para el 22 a las 06:00 el modelo estima (\S+) mg\/L, con un rango de (\S+) a (\S+)\. La proyección parte de ese valor\.(.*)$/)))return pair('The last sample at '+term(m[1])+' was taken on December 20 at '+m[2]+', during the discharge, and had '+m[3]+' mg/L of total manganese. For December 22 at 06:00 the model estimates '+m[4]+' mg/L, with a range of '+m[5]+' to '+m[6]+'. The projection starts from that value.','A última amostra em '+term(m[1])+' é de 20 de dezembro às '+m[2]+', durante o despejo, e tinha '+m[3]+' mg/L de manganês total. Para 22 de dezembro às 06:00 o modelo estima '+m[4]+' mg/L, com uma faixa de '+m[5]+' a '+m[6]+'. A projeção parte desse valor.')+(m[7]?' '+tr(m[7].trim()):'');
 if((m=s.match(/^(Punto|Mar) (\d+) de (\d+)(.*)$/)))return term(m[1]==='Punto'?'Punto':m[1]).replace('Location','Point')+' '+m[2]+pair(' of ',' de ')+m[3]+(m[4]?' · '+tr(m[4].replace(/^ · /,'')):'');
 if((m=s.match(/^(Punto anterior|Siguiente punto) · (.+)$/)))return (m[1]==='Punto anterior'?term(m[1]):pair('Next point','Próximo ponto'))+' · '+term(m[2]);
 if((m=s.match(/^No hay confirmación individual de apertura o cierre\. La simulación supone un flujo constante desde la toma de (.+)\.$/)))return pair('Whether this intake is open or closed has not been confirmed individually. The simulation assumes a constant flow from the '+m[1]+' intake.','Não há confirmação individual de abertura ou fechamento. A simulação supõe um fluxo constante desde a tomada de '+m[1]+'.');
 if((m=s.match(/^Si la toma de (.+) hubiera seguido abierta$/)))return pair('If the '+m[1]+' intake had stayed open','Se a captação de '+m[1]+' permanecesse aberta');
 if((m=s.match(/^a (.+) km de la toma\. El viaje hasta ese punto tardaría (.+?)\. (.+)$/)))return pair(m[1]+' km from the intake. Travel time would be '+m[2]+'. ','a '+m[1]+' km da captação. A viagem levaria '+m[2]+'. ')+(m[3].startsWith('La toma')?pair('The intake closed on December 19.','A captação foi fechada em 19 de dezembro.'):m[3].startsWith('Se informó')?pair('A precautionary closure was reported in the area.','Foi informado um fechamento preventivo na região.'):pair('It is unclear whether river water entered the canal.','Não se sabe se a água do rio entrou no canal.'));
 if((m=s.match(/^A esta hora, el modelo sitúa la mayor concentración de manganeso del tramo en (.+?)\.$/)))return pair('The highest estimated concentration at this time is at '+term(m[1]).replace(/^el km /,'km ')+'.','Neste horário, a maior concentração estimada fica em '+term(m[1]).replace(/^el km /,'km ')+'.');
 if((m=s.match(/^(.+) · Ver simulación$/)))return m[1]+pair(' · View simulation',' · Ver simulação');
 if((m=s.match(/^Canales · (\S+) disuelto$/)))return pair('Canals · dissolved '+metal(m[1]),'Canais · '+metal(m[1])+' dissolvido');
 if((m=s.match(/^Simulación local · (\S+) a (.+?) km del inicio · (.*?) mg\/L en el centro de la descarga$/)))return pair('Local simulation · '+metal(m[1])+' at '+m[2]+' km from the start · '+m[3]+' mg/L at the center of the pulse','Simulação local · '+metal(m[1])+' a '+m[2]+' km do início · '+m[3]+' mg/L no centro da descarga');
 if((m=s.match(/^· (Simulación local|Esquema sin trazado verificado) · (\S+) al inicio del tramo$/)))return '· '+(m[1][0]==='S'?pair('Local simulation','Simulação local'):pair('Schematic route','Traçado esquemático'))+' · '+metal(m[2])+pair(' at the inlet',' no início do trecho');
 if((m=s.match(/^(\S+) al final del tramo$/)))return metal(m[1])+pair(' at the outlet',' no fim do trecho');
 if((m=s.match(/^(.+) · Se supone un fondo de (.+?) m y una profundidad de (.+?) m. La sección mojada sería de (.+?) m². .*viaje tardaría (.+?)\. Al reducirlo a la mitad, tardaría (.+)\.$/)))return m[1]+' · '+pair('Assuming a bed width of '+m[2]+' m and a depth of '+m[3]+' m, the wetted area would be '+m[4]+' m². With the same cross section, travel time would be '+m[5]+' at 50% higher flow and '+m[6]+' at half the flow.','Com largura de fundo de '+m[2]+' m e profundidade de '+m[3]+' m, a área molhada seria de '+m[4]+' m². Mantendo essa seção, o percurso levaria '+m[5]+' com vazão 50% maior e '+m[6]+' com metade da vazão.');
 if((m=s.match(/^(Río Mapocho|Río Maipo|Río San Francisco|Estero San Francisco|Junta con el Maipo|Junta con el Mapocho|Todo el recorrido|Océano Pacífico|Llolleo · mar|Tramo final del Maipo|Canal punteado|Antes de Yerba Loca|Punto NIL)( · .+)$/)))return term(m[1])+m[2].replace('tercera sección',pair('third section','terceira seção')).replace('segunda sección',pair('second section','segunda seção')).replace('primera sección',pair('first section','primeira seção'));
 if((m=s.match(/^(.+) · (km |[0-9.,]+ km · )([\d.,]+)( mg\/L)?$/)))return s.replace(m[1],term(m[1]));
 if(!Object.hasOwn(dic,s)&&/^Desde [^.,]{1,35}$/.test(s))return pair('From ','A partir de ')+term(s.slice(6));
 if(met.test(s))return metal(s);
 if(Object.hasOwn(dic,s))return term(s);
 armar();const parts=patterns.get(key(s))?.[en?0:1];
 if(parts){let a=s.match(num);return parts.map((p,i)=>p+(a[i]||'')).join('')}
 if(s.includes(' · '))return s.split(' · ').map(tr).join(' · ');
 return s.replace(/^Río /,pair('River ','Rio ')).replace(/^Estero /,pair('Stream ','Riacho ')).replace(/^Ramal de /,pair('Branch of ','Ramal de ')).replace(/^A (.+) km de Llolleo$/,pair('$1 km from Llolleo','A $1 km de Llolleo')).replace(/(\d+) registros$/,pair('$1 records','$1 registros')).replace(/(\d+) dic\b/g,pair('$1 Dec','$1 dez')).replace(/(\d+) nov\b/g,pair('$1 Nov','$1 nov')).replace('desde el ingreso hipotético',pair('after the assumed inflow','após a entrada hipotética')).replace('km desde ',pair('km from ','km de '));
}
function localize(v){
 const s=v.trim().replace(/\s+/g,' ');if(!s)return v;
 let a=tr(s);
 // «0.470» no es un número con punto de miles: solo se cambia el punto cuando la parte entera no empieza en 0.
 if(en)a=a.replace(/\d+(?:[.,]\d+)+/g,n=>n.includes(',')||/^[1-9][0-9]{0,2}(?:\.\d{3})+$/.test(n)?n.replace(/[.,]/g,c=>c===','?'.':','):n);
 return v.slice(0,v.indexOf(v.trim()))+a+v.slice(v.trimEnd().length);
}
const omit='script,style,symbol,[translate=no],#lista-red strong,#canal-vista option,[data-ejemplo],#sim-nombre,.map-label.town,#sim-encabezado b:first-child,.marca-canal';
function change(n,k=''){
 const t=!k,el=t?n.parentElement:n;
 if(!el)return;
 const val=t?n.data:el.getAttribute(k);
 if(!val||!val.trim()||(!/[A-Za-záéíóúñÁÉÍÓÚÑ]/.test(val)&&!/[0-9][.,][0-9]/.test(val)))return;
 const fields=saved.get(n)||{},prev=fields[k],raw=prev&&prev.to===val?prev.from:val;
 if(!prev&&el.closest(omit))return;
 if(t&&el.tagName==='OPTION'){if(!el.hasAttribute('value'))el.value=el.text;el.dataset.original=raw}
 const to=lang==='es'?raw:localize(raw);
 if(val!==to){if(t)n.data=to;else el.setAttribute(k,to)}
 if(to!==raw||prev){fields[k]={from:raw,to};saved.set(n,fields)}
}
function walk(n){
 if(n.nodeType===3){change(n);return}
 if(n.nodeType!==1||n.matches('script,style,symbol,[translate=no]'))return;
 const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode())change(x);
 const attrs=e=>{for(const k of attributes)if(e.hasAttribute(k))change(e,k)};
 attrs(n);n.querySelectorAll('[aria-label],[title],[alt],[placeholder],[aria-valuetext]').forEach(attrs);
}
function listen(){if(lang!=='es')observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes})}
const observer=new MutationObserver(events=>{
 observer.disconnect();
 try{for(const e of events){
  if(e.type==='attributes')change(e.target,e.attributeName);
  else if(e.type==='characterData')change(e.target);
  else e.addedNodes.forEach(n=>{if(n.isConnected)walk(n)});
 }}finally{listen()}
});
function set(l){
 observer.disconnect();const previous=lang;
 lang=['en','pt'].includes(l)?l:'es';en=lang==='en';selector.value=lang;
 document.documentElement.lang=lang==='es'?'es-CL':lang;root.lang=lang;
 document.title=(lang==='es'?'Derrame de Los Bronces en el río Mapocho':term('Derrame de Los Bronces en el río Mapocho'))+' · DIINF USACH · v'+document.querySelector('meta[name=version]').content;
 note.hidden=lang==='es';note.textContent=lang==='es'?'':pair('This translation was prepared with machine assistance. The original report and data exports are in Spanish. All times are local to Chile.','Esta tradução contou com assistência automática. O relatório original e os dados exportados estão em espanhol. Os horários são do Chile.');
 if(previous!==lang)walk(document.body);
 listen();window.Litoral.idioma();window.actualizarFranja?.();
}
selector.addEventListener('change',()=>{set(selector.value);try{localStorage.setItem('mapocho.lang',lang)}catch{}});
Object.assign(dic,{"En Llolleo se multiplica el caudal del Maipo en m³/s por el exceso de manganeso en mg/L y la duración en segundos. C₀ es la concentración inicial del río. Hasta el 22 de diciembre a las 06:00, la estimación fluvial es de 42 toneladas adicionales, con una banda de 9,4 a 396,4 toneladas.":["At Llolleo, the Maipo flow in m³/s is multiplied by the manganese excess in mg/L and the duration in seconds. C₀ is the initial river concentration. Up to December 22 at 06:00, the river estimate is 42 additional tonnes, with a band of 9,4 to 396,4 tonnes.", "Em Llolleo multiplica-se a vazão do Maipo em m³/s pelo excesso de manganês em mg/L e pela duração em segundos. C₀ é a concentração inicial do rio. Até 22 de dezembro às 06:00, a estimativa fluvial é de 42 toneladas adicionais, com uma faixa de 9,4 a 396,4 toneladas."],"6 toneladas adicionales": ["6 additional tonnes", "6 toneladas adicionais"], "22 de diciembre a las 06:00, última hora simulada": ["December 22 at 06:00, last simulated hour", "22 de dezembro às 06:00, última hora simulada"], "pH medido": ["Measured pH", "pH medido"], "Sin medición": ["No measurement", "Sem medição"], "Mínimo medido": ["Measured minimum", "Mínimo medido"], "Puntos con medición": ["Sites with a measurement", "Pontos com medição"], "Sin medición de pH": ["No pH measurement", "Sem medição de pH"], "Sin medición en las 24 horas previas": ["No measurement in the previous 24 hours", "Sem medição nas 24 horas anteriores"], "No hay mediciones de pH en este punto.": ["There are no pH measurements at this site.", "Não há medições de pH neste ponto."], "Mediciones de la SMA y la DGA, sin simulación.": ["SMA and DGA measurements, no simulation.", "Medições da SMA e da DGA, sem simulação."], "En el origen se muestra la medición de Túnel Ortiga, 800 m aguas abajo.": ["The source shows the measurement at Túnel Ortiga, 800 m downstream.", "Na origem mostra-se a medição de Túnel Ortiga, 800 m a jusante."], "El mapa muestra el pH medido en las 24 horas previas. El tramo gris no tiene mediciones.": ["The map shows pH measured in the previous 24 hours. Gray reaches have no measurements.", "O mapa mostra o pH medido nas 24 horas anteriores. O trecho cinza não tem medições."], "No se estima el pH en los canales. Las muestras de la DGA están en la sección Canales.": ["pH is not estimated in the canals. DGA samples are in the Canals section.", "O pH não é estimado nos canais. As amostras da DGA estão na seção Canais."], "No se estima el pH del río en las bocatomas. Más abajo están las 12 muestras que tomó la DGA en puntos de riego.": ["River pH is not estimated at the intakes. The 12 samples taken by the DGA at irrigation sites are below.", "O pH do rio não é estimado nas captações. Abaixo estão as 12 amostras coletadas pela DGA em pontos de irrigação."], "pH medido por punto": ["Measured pH by site", "pH medido por ponto"], "El pH se muestra solo con mediciones. El modelo dio valores más altos que los medidos y no reprodujo la acidez de diciembre, por eso no se usa en el mapa ni en las fichas.": ["pH is shown only from measurements. The model gave higher values than measured and missed the December acidity, so it is not used on the map or in the cards.", "O pH é mostrado apenas com medições. O modelo deu valores mais altos que os medidos e não reproduziu a acidez de dezembro, por isso não é usado no mapa nem nas fichas."], "Se usa la última lectura de las 24 horas previas a la hora elegida. La SMA tiene cuatro puntos entre Túnel Ortiga y Junta Molina, y la DGA mide cada 30 minutos en Los Almendros desde el 2 de diciembre. Donde no hay una lectura, el mapa queda en gris.": ["The latest reading in the 24 hours before the selected time is used. The SMA has four sites from Túnel Ortiga to Junta Molina, and the DGA measures every 30 minutes at Los Almendros since December 2. Without a reading, the map stays gray.", "Usa-se a última leitura das 24 horas anteriores à hora escolhida. A SMA tem quatro pontos entre Túnel Ortiga e Junta Molina, e a DGA mede a cada 30 minutos em Los Almendros desde 2 de dezembro. Sem leitura, o mapa fica cinza."], "pH calculado desde la alcalinidad, el carbono inorgánico disuelto y la acidez del aluminio, el hierro y el cobre de la descarga. Reproduce el pulso ácido, aunque algo más ácido que lo medido; en los días sin pulso queda bajo lo medido, porque el modelo todavía no deja escapar CO₂ al aire. El mapa del Resumen usa solo mediciones.": ["pH computed from alkalinity, dissolved inorganic carbon and the acidity of the aluminium, iron and copper in the discharge. It reproduces the acid pulse, somewhat more acidic than measured; on days without the pulse it stays below the measurements, because the model does not yet let CO₂ escape to the air. The Overview map uses measurements only.", "pH calculado a partir da alcalinidade, do carbono inorgânico dissolvido e da acidez do alumínio, do ferro e do cobre da descarga. Reproduz o pulso ácido, um pouco mais ácido que o medido; nos dias sem pulso fica abaixo do medido, porque o modelo ainda não deixa o CO₂ escapar para o ar. O mapa do Resumo usa apenas medições."], "pH medido, 24 horas previas": ["Measured pH, previous 24 hours", "pH medido, 24 horas anteriores"], "Solo medición": ["Measurement only", "Apenas medição"], "El modelo dio 7,15 cuando la DGA midió 4,23 en Los Almendros el 19 de diciembre. El mapa y las fichas usan solo el pH medido.": ["The model gave 7.15 when the DGA measured 4.23 at Los Almendros on December 19. The map and cards use measured pH only.", "O modelo deu 7,15 quando a DGA mediu 4,23 em Los Almendros em 19 de dezembro. O mapa e as fichas usam apenas o pH medido."]});
Object.assign(dic,{"Son muestras puntuales. La última supera la mediana de las 74 muestras del 1 de enero al 24 de noviembre (0,64 mg/L).": ["These are individual samples. The latest result exceeds the median of the 74 samples from 1 January to 24 November (0.64 mg/L).", "São amostras pontuais. O último resultado supera a mediana das 74 amostras entre 1º de janeiro e 24 de novembro (0,64 mg/L)."], "Junta Molina · manganeso total": ["Junta Molina · total manganese", "Junta Molina · manganês total"], "Anglo American entregó a la Superintendencia del Medio Ambiente (SMA) los análisis de las muestras de agua que tomó en 2026. Las últimas son del 22 de diciembre. La fecha de la última medición varía según la estación y la sustancia.": ["Anglo American submitted its 2026 water analyses to the environmental regulator (SMA). The latest samples date from 22 December. The last measurement date varies by site and substance.", "A Anglo American entregou as análises de água de 2026 à Superintendência do Meio Ambiente (SMA). As últimas amostras são de 22 de dezembro. A data da última medição varia por estação e substância."], "Balance del 20 de diciembre.": ["20 December water balance.", "Balanço de 20 de dezembro."], "Entre las 14:00 y la medianoche, el documento 49 indica un promedio de 175 L/s, equivalente a 6.300 m³. De ese caudal, 130 L/s corresponden a solución ácida y los 45 L/s restantes se atribuyen a agua neutralizada. La empresa situó el cese a las 23:51. El balance agrupa las diez horas completas.": ["Document 49 gives an average flow of 175 L/s from 14:00 to midnight, equivalent to 6,300 m³. Acid solution accounted for 130 L/s. The remaining 45 L/s are attributed to neutralized water. The company reported the discharge stopped at 23:51. The balance covers ten full hours.", "Entre as 14h e a meia-noite, o documento 49 indica 175 L/s em média, ou 6.300 m³. A solução ácida corresponde a 130 L/s e os demais 45 L/s são atribuídos à água neutralizada. A empresa informou o término às 23h51. O balanço cobre as dez horas completas."], "El 19 de diciembre a las 10:44, la estación registró un pH de 4,30 y una conductividad de 1.725,6 µS/cm. El 23 a las 20:44, el agua era menos ácida y conducía menos electricidad. Estas lecturas por sí solas no indican cuánto manganeso quedó en el río.": ["On 19 December at 10:44, pH was 4.30 and conductivity was 1,725.6 µS/cm. Both acidity and conductivity had decreased by 23 December at 20:44. These readings alone cannot establish how much manganese remained in the river.", "Em 19 de dezembro às 10h44, o pH era 4,30 e a condutividade era 1.725,6 µS/cm. Em 23 de dezembro às 20h44, a acidez e a condutividade eram menores. Essas leituras por si só não indicam quanto manganês restava no rio."], "El 23 de diciembre a las 20:44, la DGA registró un caudal de 7,88 m³/s en el Mapocho a la altura de Los Almendros. En Cronología puedes consultar el caudal que la minera vertió al estero San Francisco.": ["On 23 December at 20:44, the DGA recorded 7.88 m³/s in the Mapocho at Los Almendros. The timeline shows the discharge into San Francisco Creek.", "Em 23 de dezembro às 20h44, a DGA registrou 7,88 m³/s no Mapocho em Los Almendros. A cronologia mostra o despejo no córrego San Francisco."], "Las últimas muestras de manganeso que Anglo American entregó a la SMA corresponden al 22 de diciembre. La simulación del río llega al 24 de diciembre a las 09:00 y las lecturas de la DGA en Los Almendros, a las 20:44 del 23 de diciembre. La serie histórica nacional de calidad del agua termina el 22 de diciembre de 2025.": ["The latest manganese samples reported by Anglo American to the SMA are from 22 December. The simulation ends on 24 December at 09:00 and DGA readings at Los Almendros on 23 December at 20:44. The national historical water quality series ends on 22 December 2025.", "As últimas amostras de manganês informadas à SMA pela Anglo American são de 22 de dezembro. A simulação vai até 24 de dezembro às 9h e as leituras da DGA em Los Almendros até 23 de dezembro às 20h44. A série histórica nacional de qualidade da água termina em 22 de dezembro de 2025."], "La simulación sigue el manganeso desde Los Bronces por el estero San Francisco, el Mapocho y el Maipo hasta Llolleo. Cubre 216,72 km de cauce entre el 24 de noviembre a las 14:00 y el 24 de diciembre de 2026 a las 09:00, hora de Chile continental. El modelo entrega 716 valores horarios por punto. El mapa muestra 716 instantes, uno por hora.": ["The simulation tracks manganese from Los Bronces via San Francisco Creek and the Mapocho and Maipo rivers to Llolleo. It covers 216.72 km and 716 hourly values per point, from 24 November at 14:00 to 24 December 2026 at 09:00, mainland Chile time.", "A simulação acompanha o manganês de Los Bronces até Llolleo pelo córrego San Francisco e pelos rios Mapocho e Maipo. Cobre 216,72 km e 716 valores horários por ponto, de 24 de novembro às 14h até 24 de dezembro de 2026 às 9h, hora do Chile continental."]});
// 2026.12.25.3: fondo sin derrame, episodios medidos y nombres de los afluentes del simulador
Object.assign(dic,{
"El modelo de transporte que está detrás de las cifras de este panel se puede correr aquí mismo con otros valores: el caudal y la composición de la descarga, los caudales de cada afluente y las horas a simular. El episodio «Evento» reconstruye el derrame con la descarga informada a la SMA más la no informada que estimó la calibración. Los demás son hipotéticos y usan la composición que midió el laboratorio en esas fechas. Todo se calcula en el navegador, sin enviar nada a ningún servidor.": [
"The transport model behind the figures on this site can be run here with other values: discharge flow and composition, tributary flows and simulated hours. The “Event” episode reconstructs the spill from the discharge reported to the SMA plus the unreported part estimated by the calibration. The other episodes are hypothetical and use the composition measured by the laboratory on those dates. Everything is computed in your browser and nothing is sent to a server.",
"O modelo de transporte por trás dos números deste painel pode ser executado aqui com outros valores: a vazão e a composição da descarga, as vazões de cada afluente e as horas a simular. O episódio «Evento» reconstrói o derramamento com a descarga informada à SMA mais a não informada estimada pela calibração. Os demais são hipotéticos e usam a composição medida pelo laboratório nessas datas. Tudo é calculado no navegador, sem enviar nada a nenhum servidor."
],
"Escenario hipotético: una descarga constante desde la hora 0, con el caudal que tenía el río ese día. Al cambiar cualquier valor pasa a ser tuyo.": [
"Hypothetical scenario: a constant discharge from hour 0, with the river flow of that day. Any value you change becomes yours.",
"Cenário hipotético: uma descarga constante desde a hora 0, com a vazão que o rio tinha nesse dia. Ao mudar qualquer valor, ele passa a ser seu."
],
"promedio del balance del titular, 19 y 20 de diciembre": [
"average of the company's balance, December 19 and 20",
"média do balanço da empresa, 19 e 20 de dezembro"
],
"del 19-12 a las 00:00 al 21-12 a las 00:00, según el balance": [
"from 19-12 at 00:00 to 21-12 at 00:00, according to the balance",
"de 19-12 às 00:00 a 21-12 às 00:00, segundo o balanço"
],
"mediana de laboratorio, 2 muestras del 19-12 al 20-12": [
"laboratory median, 2 samples from 19-12 to 20-12",
"mediana de laboratório, 2 amostras de 19-12 a 20-12"
],
"estimado con el cociente SO₄/Mn medido en el río": [
"estimated from the SO₄/Mn ratio measured in the river",
"estimado com a razão SO₄/Mn medida no rio"
],
"muestra diaria del efluente o del PLS, interpolada entre muestras": [
"daily effluent or PLS sample, interpolated between samples",
"amostra diária do efluente ou do PLS, interpolada entre amostras"
],
"sin acidez adicional: el Al, el Fe y el Cu ya cuentan": [
"no extra acidity: Al, Fe and Cu are already included",
"sem acidez adicional: Al, Fe e Cu já estão incluídos"
],
"San Francisco sobre la descarga": [
"San Francisco upstream of the discharge",
"San Francisco a montante da descarga"
],
"Zanjón de la Aguada y aguas tratadas": [
"Zanjón de la Aguada and treated wastewater",
"Zanjón de la Aguada e águas tratadas"
],
"Mapocho urbano y Estero Colina": [
"Urban Mapocho and Colina stream",
"Mapocho urbano e riacho Colina"
],
"Río Maipo antes del Mapocho": [
"Maipo River above the Mapocho",
"Rio Maipo antes do Mapocho"
],
"Río Molina": [
"Molina River",
"Rio Molina"
],
"Estero Yerba Loca": [
"Yerba Loca stream",
"Riacho Yerba Loca"
],
"Estero Arrayán": [
"Arrayán stream",
"Riacho Arrayán"
],
"Estero Puangue": [
"Puangue stream",
"Riacho Puangue"
],
"medido": [
"measured",
"medido"
],
"estimado": [
"estimated",
"estimado"
],
"Restablecer valores del episodio": [
"Reset episode values",
"Restaurar valores do episódio"
],
"En el modelo del río, el primer frente tarda unas 46 horas en llegar al mar. En el estudio marino tarda unas 31 horas. Hasta el 24 de diciembre a las 21:00, el modelo del río estima que llegaron 30 toneladas de manganeso por encima de lo que el Maipo traería sin el derrame, con un rango de 6,5 a 214,5. El campo del estudio marino se calculó con una entrada fluvial propia de 327 toneladas y aquí se reescala hora a hora a la de este modelo. Después de las 02:00 del 22 de diciembre, el mapa del mar es un pronóstico.": [
"In the river model the first front takes about 46 hours to reach the sea. In the ocean study it takes about 31 hours. Up to December 24 at 21:00, the river model estimates that 30 tonnes of manganese arrived above what the Maipo would carry without the spill, with a range of 6,5 to 214,5. The ocean study field was computed with its own river input of 327 tonnes and is rescaled here hour by hour to this model. After 02:00 on December 22 the sea map is a forecast.",
"No modelo do rio, a primeira frente leva cerca de 46 horas para chegar ao mar. No estudo marinho leva cerca de 31 horas. Até 24 de dezembro às 21:00, o modelo do rio estima que chegaram 30 toneladas de manganês acima do que o Maipo traria sem o derramamento, com uma faixa de 6,5 a 214,5. O campo do estudo marinho foi calculado com uma entrada fluvial própria de 327 toneladas e aqui é reescalado hora a hora para a deste modelo. Depois das 02:00 de 22 de dezembro, o mapa do mar é uma previsão."
],
"El modelo fluvial estima que llegaron al mar 30 toneladas de manganeso por encima de lo que el Maipo traería sin el derrame. Para calcular la dilución en el mar, este gráfico supone una corriente de velocidad constante.": [
"The river model estimates that 30 tonnes of manganese reached the sea above what the Maipo would carry without the spill. To compute dilution at sea, this chart assumes a current of constant speed.",
"O modelo fluvial estima que chegaram ao mar 30 toneladas de manganês acima do que o Maipo traria sem o derramamento. Para calcular a diluição no mar, este gráfico supõe uma corrente de velocidade constante."
],
"Para cada distancia se calcula cuánto tarda el agua en recorrerla y se consulta la concentración que tenía el río al salir al mar. Se resta lo que el río traería sin el derrame, entre 0,170 y 0,191 mg/L. Se usa el caudal medio del modelo en Llolleo (59,2 m³/s) y se reparte ese exceso en una capa de agua de profundidad constante.": [
"For each distance, the travel time is used to look up the concentration the river had when it reached the sea. What the river would carry without the spill, between 0,170 and 0,191 mg/L, is subtracted. The mean modeled flow at Llolleo (59,2 m³/s) spreads that excess through a layer of constant depth.",
"Para cada distância calcula-se quanto tempo a água leva para percorrê-la e consulta-se a concentração que o rio tinha ao sair para o mar. Subtrai-se o que o rio traria sem o derramamento, entre 0,170 e 0,191 mg/L. Usa-se a vazão média do modelo em Llolleo (59,2 m³/s) e distribui-se esse excesso numa camada de água de profundidade constante."
],
"En Llolleo se multiplica el caudal del Maipo en m³/s por el exceso de manganeso en mg/L y la duración en segundos. C₀ es la concentración que tendría el río a esa misma hora sin el derrame. No es constante: sube cuando baja el caudal limpio del río Molina, que pasó de 11,9 m³/s (entre 10,5 y 13,4) a 2,1 m³/s (entre 1,2 y 3,7). Si el río no retuviera nada, llegarían 538 toneladas. Hasta el 24 de diciembre a las 21:00, la estimación fluvial es de 30 toneladas adicionales, con una banda de 6,5 a 214,5 toneladas.": [
"At Llolleo, the Maipo flow in m³/s is multiplied by the manganese excess in mg/L and the duration in seconds. C₀ is the concentration the river would have at that same hour without the spill. It is not constant: it rises when the clean flow of the Molina River drops, from 11,9 m³/s (between 10,5 and 13,4) to 2,1 m³/s (between 1,2 and 3,7). If the river retained nothing, 538 tonnes would arrive. Up to 24 December at 21:00, the river estimate is 30 additional tonnes, with a band of 6,5 to 214,5 tonnes.",
"Em Llolleo multiplica-se a vazão do Maipo em m³/s pelo excesso de manganês em mg/L e pela duração em segundos. C₀ é a concentração que o rio teria nessa mesma hora sem o derramamento. Não é constante: sobe quando diminui a vazão limpa do rio Molina, que passou de 11,9 m³/s (entre 10,5 e 13,4) a 2,1 m³/s (entre 1,2 e 3,7). Se o rio não retivesse nada, chegariam 538 toneladas. Até 24 de dezembro às 21:00, a estimativa fluvial é de 30 toneladas adicionais, com uma faixa de 6,5 a 214,5 toneladas."
],
"La comparación a 1, 2, 5 y 10 km usa una corriente u de 0,15 m/s y profundidad h de 5 m. Las alternativas son 0,05 m/s con 2 m y 0,30 m/s con 10 m. El caudal de referencia es 59,2 m³/s, el promedio del evento en Llolleo. La dispersión lateral σᵧ crece con el viaje en segundos. La distancia x se mide en metros siguiendo la corriente, cuya dirección local se desconoce.": [
"The comparison at 1, 2, 5 and 10 km uses a current u of 0,15 m/s and a depth h of 5 m. The alternatives are 0,05 m/s with 2 m and 0,30 m/s with 10 m. The reference flow Qm is 59,2 m³/s, the event mean at Llolleo. Lateral dispersion σᵧ grows with travel time in seconds. Distance x is measured in metres along the current, whose local direction is unknown.",
"A comparação a 1, 2, 5 e 10 km usa uma corrente u de 0,15 m/s e profundidade h de 5 m. As alternativas são 0,05 m/s com 2 m e 0,30 m/s com 10 m. A vazão de referência é 59,2 m³/s, a média do evento em Llolleo. A dispersão lateral σᵧ cresce com a viagem em segundos. A distância x é medida em metros seguindo a corrente, cuja direção local é desconhecida."
]
});
Object.assign(dic,{"El caudal del Maipo es un supuesto bajo.": ["The Maipo flow is a low assumption.", "A vazão do Maipo é uma suposição baixa."], "El modelo le asigna 30 m³/s antes de recibir al Mapocho. En Cabimbao, la DGA registró una mediana de 274 m³/s entre el 24 de noviembre y el 23 de diciembre, con datos preliminares. Con caudales de ese orden, el máximo de manganeso en Llolleo bajaría de 0,82 a 0,33 mg/L en la simulación representativa, y la masa que llega al mar subiría cerca de un tercio. La concentración que muestra el mapa en el tramo final del Maipo puede estar sobrestimada.": ["The model assigns it 30 m³/s before it receives the Mapocho. At Cabimbao the DGA recorded a median of 274 m³/s between 24 November and 23 December, in preliminary data. With flows of that order, peak manganese at Llolleo would fall from 0,82 to 0,33 mg/L in the representative run, and the mass reaching the sea would rise by about a third. The concentration shown on the map for the final Maipo reach may be overestimated.", "O modelo atribui-lhe 30 m³/s antes de receber o Mapocho. Em Cabimbao, a DGA registrou uma mediana de 274 m³/s entre 24 de novembro e 23 de dezembro, com dados preliminares. Com vazões dessa ordem, o máximo de manganês em Llolleo cairia de 0,82 para 0,33 mg/L na simulação representativa, e a massa que chega ao mar subiria cerca de um terço. A concentração que o mapa mostra no trecho final do Maipo pode estar superestimada."]});
// 2026.12.25.4: créditos del mar, estado de Mallarauco y límite de riego en la ficha del canal
Object.assign(dic,{"Análisis oceanográfico previo": ["Earlier oceanographic analysis", "Análise oceanográfica anterior"], "Las versiones publicadas hasta el 24 de diciembre mostraron su estudio de deriva en el mar. Desde el 25 de diciembre, el mar se calcula con la deriva propia de este proyecto.": ["Versions published up to December 24 showed his study of drift at sea. From December 25, the sea is computed with this project's own drift model.", "As versões publicadas até 24 de dezembro mostraram seu estudo de deriva no mar. A partir de 25 de dezembro, o mar é calculado com a deriva própria deste projeto."], "Reabierta el 24 dic · cierre previo del 22 dic": ["Reopened Dec 24 · earlier closure Dec 22", "Reaberta em 24 dez · fechamento anterior em 22 dez"], "El máximo desde el 19 dic lo supera 16,3 veces": ["The maximum since Dec 19 exceeds it 16.3 times", "O máximo desde 19 dez o supera 16,3 vezes"], "El máximo desde el 19 dic queda bajo el límite": ["The maximum since Dec 19 stays below the limit", "O máximo desde 19 dez fica abaixo do limite"], "Medición": ["Measurement", "Medição"]});
Object.assign(dic,{"El modelo se calibra con cinco puntos que tienen muestras de laboratorio entregadas a la SMA. El último está en la junta con el Molina, en el kilómetro 29. Más abajo, el tramo que pasa por Santiago y llega al mar se ajustó en una segunda etapa con mediciones de otras instituciones, que se detalla en Metodología. La tabla muestra las cinco mediciones de manganeso de prensa conocidas aguas abajo. Ninguna informa la hora de la muestra, así que el modelo se resume sobre el día entero.": ["The model is calibrated with five points that have laboratory samples delivered to the SMA. The last one is at the junction with the Molina, at kilometre 29. Further down, the reach that crosses Santiago and reaches the sea was fitted in a second stage with measurements from other institutions, detailed in Methodology. The table shows the five press-reported manganese measurements known downstream. None reports the sampling time, so the model is summarised over the whole day.", "O modelo é calibrado com cinco pontos que têm amostras de laboratório entregues à SMA. O último fica na junção com o Molina, no quilômetro 29. Mais abaixo, o trecho que passa por Santiago e chega ao mar foi ajustado em uma segunda etapa com medições de outras instituições, detalhada em Metodologia. A tabela mostra as cinco medições de manganês da imprensa conhecidas a jusante. Nenhuma informa a hora da amostra, então o modelo é resumido para o dia inteiro."], });
// 2026.12.25.4: carga, descargas, bocatomas, comparación bajo la junta con el Molina y cifra al mar
Object.assign(dic,{"Cargando los datos y el mapa…": ["Loading data and map…", "Carregando os dados e o mapa…"], "Saltar al contenido": ["Skip to content", "Ir para o conteúdo"], "Descargas de la mina": ["Releases from the mine", "Descargas da mina"], "Simulación del río": ["River simulation", "Simulação do rio"], "Canales y riego": ["Canals and irrigation", "Canais e irrigação"], "Desembocadura y mar": ["River mouth and sea", "Foz e mar"], "Archivo completo": ["Complete file", "Arquivo completo"], "Cómo citar": ["How to cite", "Como citar"], "El código tiene licencia GPL 3.0. Cada dato conserva la licencia de su fuente.": ["The code is licensed under GPL 3.0. Each dataset keeps the licence of its source.", "O código tem licença GPL 3.0. Cada dado conserva a licença de sua fonte."], "Última medición de pH": ["Latest pH measurement", "Última medição de pH"], "¿Qué tan cerca queda el modelo bajo la junta con el Molina?": ["How close is the model below the Molina confluence?", "Quão perto fica o modelo abaixo da confluência com o Molina?"], "Las muestras de laboratorio entregadas a la SMA llegan hasta la junta con el Molina, en el kilómetro 29. Más abajo hay cinco mediciones de manganeso publicadas por otras instituciones. Las cinco entraron en la calibración, así que esta tabla muestra cuánto se acerca el modelo a ellas y no una prueba independiente. Ninguna informa la hora de la muestra, por lo que se comparan con el máximo simulado de ese día. La comprobación con datos que no se usaron está en": ["Laboratory samples submitted to SMA reach down to the Molina confluence, at kilometre 29. Further downstream there are five manganese measurements published by other institutions. All five entered the calibration, so this table shows how close the model gets to them and is not an independent test. None reports the sampling time, so they are compared with the simulated maximum of that day. The check with unused data is in", "As amostras de laboratório entregues à SMA vão até a confluência com o Molina, no quilômetro 29. Mais abaixo há cinco medições de manganês publicadas por outras instituições. As cinco entraram na calibração, então esta tabela mostra quanto o modelo se aproxima delas e não uma prova independente. Nenhuma informa a hora da amostra, por isso são comparadas com o máximo simulado desse dia. A verificação com dados não usados está em"], "La cifra al mar depende de cuánto metal pierde el río en el camino, y no hay mediciones en el mar para comprobarla. La velocidad del Mapocho bajo Los Almendros desde el 19 de diciembre se ajustó con muestras del canal Las Mercedes, y la pérdida de manganeso por hora es la misma de la calibración. El detalle está en Metodología.": ["The figure for the sea depends on how much metal the river loses along the way, and there are no measurements at sea to check it. The speed of the Mapocho downstream of Los Almendros from December 19 was fitted with samples from the Las Mercedes canal, and the hourly loss of manganese is the one from the calibration. Methodology gives the details.", "O valor para o mar depende de quanto metal o rio perde no caminho, e não há medições no mar para comprová-lo. A velocidade do Mapocho a jusante de Los Almendros desde 19 de dezembro foi ajustada com amostras do canal Las Mercedes, e a perda de manganês por hora é a mesma da calibração. O detalhe está em Metodologia."], "En la simulación el río no supera el límite de riego en este punto.": ["In the simulation the river does not exceed the irrigation limit at this point.", "Na simulação o rio não supera o limite de irrigação neste ponto."], "Es una proyección del modelo. No reemplaza un análisis del agua del canal.": ["It is a model projection. It does not replace an analysis of the canal water.", "É uma projeção do modelo. Não substitui uma análise da água do canal."], "El Gobierno informó la apertura de la bocatoma de Mallarauco el 24 de diciembre. Es la única abierta entre las 19 del último conteo publicado, del 24 a las 12:00. El aviso de cierre del 22 se refería a la zona, sin detallar cada compuerta.": ["The Government reported the opening of the Mallarauco intake on December 24. It is the only one open among the 19 in the latest published count, from the 24th at 12:00. The closure notice of the 22nd referred to the area, without detailing each gate.", "O Governo informou a abertura da tomada de Mallarauco em 24 de dezembro. É a única aberta entre as 19 da última contagem publicada, do dia 24 às 12:00. O aviso de fechamento do dia 22 se referia à zona, sem detalhar cada comporta."], "Santiago (Parque de la Familia)": ["Santiago (Parque de la Familia)", "Santiago (Parque de la Familia)"]});
// 2026.12.25.4: frases con cifras que la revisión anterior no detectaba
Object.assign(dic,{"El primer derrame ocurrió el 25 de noviembre de 2026. Según Anglo American, la descarga del 19 de diciembre terminó el 20 a las 23:51. El anexo del 23 registra otro episodio en Trampa de Piedra. La SMA constató unos 10 L/s la mañana del 21 de diciembre.": ["The first spill occurred on November 25, 2026. According to Anglo American, the discharge of December 19 ended on the 20th at 23:51. The annex of the 23rd records another episode at Trampa de Piedra. The SMA observed about 10 L/s on the morning of December 21.", "O primeiro derramamento ocorreu em 25 de novembro de 2026. Segundo a Anglo American, a descarga de 19 de dezembro terminou no dia 20 às 23:51. O anexo do dia 23 registra outro episódio em Trampa de Piedra. A SMA constatou cerca de 10 L/s na manhã de 21 de dezembro."], "El anexo del 23 informa 1 L/s en Trampa de Piedra entre las 11:00 y las 18:18. La hoja diaria cierra a las 14:00 y contabiliza tres horas. Se usó la duración completa de la nota (26,28 m³). El modelo conserva por separado el aporte residual estimado.": ["The annex of the 23rd reports 1 L/s at Trampa de Piedra between 11:00 and 18:18. The daily sheet closes at 14:00 and counts three hours. The full duration given in the note was used (26.28 m³). The model keeps the estimated residual input separately.", "O anexo do dia 23 informa 1 L/s em Trampa de Piedra entre as 11:00 e as 18:18. A folha diária fecha às 14:00 e contabiliza três horas. Usou-se a duração completa da nota (26,28 m³). O modelo mantém separado o aporte residual estimado."], "Para los intervalos comunes se conserva la planilla del 22. La del 23 tiene celdas vacías que llevan a cero varios totales anteriores y modifica los días 19 y 20. El volumen acumulado es una reconstrucción pendiente de conciliación. Entre las 14:00 y la medianoche, el documento 49 indica un promedio de 175 L/s, equivalente a 6.300 m³. De ese caudal, 130 L/s corresponden a solución ácida y los 45 L/s restantes se atribuyen a agua neutralizada. La empresa situó el cese a las 23:51. El balance agrupa las diez horas completas.": ["For shared intervals, the spreadsheet of the 22nd is kept. The one of the 23rd has empty cells that set several earlier totals to zero and changes days 19 and 20. The cumulative volume is a reconstruction pending reconciliation. Between 14:00 and midnight, document 49 gives an average of 175 L/s, equivalent to 6.300 m³. Of that flow, 130 L/s is acidic solution and the remaining 45 L/s is attributed to neutralized water. The company placed the stop at 23:51. The balance groups the full ten hours.", "Para os intervalos comuns mantém-se a planilha do dia 22. A do dia 23 tem células vazias que zeram vários totais anteriores e modifica os dias 19 e 20. O volume acumulado é uma reconstrução pendente de conciliação. Entre as 14:00 e a meia-noite, o documento 49 indica uma média de 175 L/s, equivalente a 6.300 m³. Dessa vazão, 130 L/s correspondem a solução ácida e os 45 L/s restantes são atribuídos a água neutralizada. A empresa situou o fim às 23:51. O balanço agrupa as dez horas completas."], "Los puntos conectados a la toma muestran el valor del parámetro elegido si la captación hubiera seguido abierta. Se aplica a toda la ruta la velocidad estimada para el tramo de destino y se desplaza la serie del río por el tiempo de viaje, sin pérdidas ni mezcla.": ["Points connected to the intake show the value of the chosen parameter if the intake had stayed open. The velocity estimated for the destination reach is applied to the whole route, and the river series is shifted by the travel time, with no losses or mixing.", "Os pontos conectados à tomada mostram o valor do parâmetro escolhido se a captação tivesse continuado aberta. Aplica-se a toda a rota a velocidade estimada para o trecho de destino e desloca-se a série do rio pelo tempo de viagem, sem perdas nem mistura."], "Los antecedentes revisados no incluyen análisis de metales en hortalizas, suelos, sedimentos, peces, invertebrados ni aves. Los inventarios anteriores permiten ubicar especies, pero para evaluar cambios hay que repetir el muestreo en los mismos sitios y en la misma época del año.": ["The sources reviewed include no metal analyses in vegetables, soils, sediments, fish, invertebrates or birds. Earlier inventories show where species occur, but assessing change requires repeating the sampling at the same sites and in the same season.", "As fontes revisadas não incluem análises de metais em hortaliças, solos, sedimentos, peixes, invertebrados nem aves. Os inventários anteriores permitem localizar espécies, mas para avaliar mudanças é preciso repetir a amostragem nos mesmos locais e na mesma época do ano."], "Los 340.281 m³ combinan el balance del 22 con la nota del 23 y no incluyen el primer derrame. Una corrida representativa usa el equivalente a 279.000 m³ al ajustar las cargas. Esa equivalencia depende de los parámetros seleccionados y no mide el volumen vertido.": ["The 340.281 m³ combine the balance of the 22nd with the note of the 23rd and exclude the first spill. A representative run uses the equivalent of 279.000 m³ when fitting the loads. That equivalence depends on the parameters selected and does not measure the volume released.", "Os 340.281 m³ combinam o balanço do dia 22 com a nota do dia 23 e não incluem o primeiro derramamento. Uma execução representativa usa o equivalente a 279.000 m³ ao ajustar as cargas. Essa equivalência depende dos parâmetros selecionados e não mede o volume despejado."], "La concentración en el agua, el manganeso retenido en el fondo y el estado de los seres vivos son indicadores distintos. Se necesitarían muestras posteriores al cese, análisis de sedimentos y seguimiento biológico para evaluar la recuperación.": ["Concentration in the water, manganese retained in the riverbed and the condition of living things are different indicators. Assessing recovery would require samples taken after the stop, sediment analyses and biological monitoring.", "A concentração na água, o manganês retido no fundo e o estado dos seres vivos são indicadores diferentes. Para avaliar a recuperação seriam necessárias amostras posteriores ao fim da descarga, análises de sedimentos e acompanhamento biológico."], "Partículas sueltas cada hora en la desembocadura del Maipo se mueven con OpenDrift según la corriente superficial y una fracción del viento. La deriva de algo disuelto no depende de su masa, así que se corre una vez y a cada hora de suelta se le asigna la masa que el modelo del río entrega al mar, miembro por miembro del conjunto calibrado. En la mediana son 108,8 toneladas de manganeso por encima de lo que traería sin el derrame.": ["Particles released every hour at the Maipo mouth move with OpenDrift following the surface current and a fraction of the wind. The drift of a dissolved substance does not depend on its mass, so it runs once and each release hour gets the mass the river model delivers to the sea, member by member of the calibrated ensemble. The median is 108,8 tonnes of manganese above what the river would carry without the spill.", "Partículas soltas a cada hora na foz do Maipo se movem com o OpenDrift segundo a corrente superficial e uma fração do vento. A deriva de uma substância dissolvida não depende da massa, então roda uma vez e cada hora de soltura recebe a massa que o modelo do rio entrega ao mar, membro a membro do conjunto calibrado. Na mediana são 108,8 toneladas de manganês acima do que o rio levaria sem o derramamento."], "Las últimas muestras de manganeso que Anglo American entregó a la SMA corresponden al 23 de diciembre. La simulación del río llega al 25 de diciembre a las 23:00 y las lecturas de la DGA en Los Almendros, a las 20:44 del 23 de diciembre. La serie histórica nacional de calidad del agua termina el 22 de diciembre de 2025.": ["The latest manganese samples that Anglo American submitted to the SMA are from December 23. The river simulation runs to December 25 at 23:00, and the DGA readings at Los Almendros end at 20:44 on December 23. The national historical water quality series ends on December 22, 2025.", "As últimas amostras de manganês que a Anglo American entregou à SMA são de 23 de dezembro. A simulação do rio vai até 25 de dezembro às 23:00 e as leituras da DGA em Los Almendros, até as 20:44 de 23 de dezembro. A série histórica nacional de qualidade da água termina em 22 de dezembro de 2025."], "Los anexos 45, 49 y 53 contienen los datos del 21 al 23. Los identificadores locales conservan la numeración anterior. El orden en SNIFA puede cambiar al incorporarse documentos. Los puntos del Observatorio se muestran por día y no intervienen en el ajuste. Las coordenadas de los reportes corresponden a celdas aproximadas.": ["Annexes 45, 49 and 53 contain the data from the 21st to the 23rd. Local identifiers keep the earlier numbering. The order in SNIFA may change as documents are added. Observatory points are shown by day and are not used in the fit. Report coordinates correspond to approximate cells.", "Os anexos 45, 49 e 53 contêm os dados de 21 a 23. Os identificadores locais mantêm a numeração anterior. A ordem no SNIFA pode mudar quando novos documentos são incorporados. Os pontos do Observatório são mostrados por dia e não entram no ajuste. As coordenadas dos relatos correspondem a células aproximadas."], "En Junta Molina se midieron 3,30 mg/L de manganeso total a las 10:13. A las 16:44, la DGA registró un pH de 7,41 y una conductividad de 313,3 µS/cm en Los Almendros. El agua era menos ácida que el día 19. Sernageomin fijó este día como plazo para detener los vertidos al tranque Pérez Caldera, reparar cuatro bombas e instalar un respaldo eléctrico, entre otras medidas. El cierre de captaciones comprometía el riego. La Tercera informó sobre la dependencia agrícola de ocho comunas y El Maipo reportó el cierre preventivo en Mallarauco.": ["At Junta Molina, 3,30 mg/L of total manganese was measured at 10:13. At 16:44, the DGA recorded a pH of 7,41 and a conductivity of 313,3 µS/cm at Los Almendros. The water was less acidic than on day 19. Sernageomin set this day as the deadline to stop discharges to the Pérez Caldera dam, repair four pumps and install backup power, among other measures. Closing the intakes put irrigation at risk. La Tercera reported on the agricultural dependence of eight municipalities, and El Maipo reported the preventive closure at Mallarauco.", "Em Junta Molina mediram-se 3,30 mg/L de manganês total às 10:13. Às 16:44, a DGA registrou pH de 7,41 e condutividade de 313,3 µS/cm em Los Almendros. A água era menos ácida que no dia 19. O Sernageomin fixou este dia como prazo para interromper os despejos na barragem Pérez Caldera, consertar quatro bombas e instalar energia de reserva, entre outras medidas. O fechamento das captações comprometia a irrigação. La Tercera informou sobre a dependência agrícola de oito comunas e El Maipo noticiou o fechamento preventivo em Mallarauco."], "En Junta Molina se midieron 2,34 mg/L de manganeso total. La empresa informó una descarga de 1 L/s en Trampa de Piedra entre las 11:00 y las 18:18. La DGA registró un pH de 7,61, conductividad de 283 µS/cm y caudal de 7,884 m³/s a las 20:44 en Los Almendros. SECOS y el Observatorio de la Costa UC tomaron muestras en el estuario del Maipo.": ["At Junta Molina, 2,34 mg/L of total manganese was measured. The company reported a discharge of 1 L/s at Trampa de Piedra between 11:00 and 18:18. The DGA recorded a pH of 7,61, a conductivity of 283 µS/cm and a flow of 7,884 m³/s at 20:44 at Los Almendros. SECOS and the Observatorio de la Costa UC took samples in the Maipo estuary.", "Em Junta Molina mediram-se 2,34 mg/L de manganês total. A empresa informou uma descarga de 1 L/s em Trampa de Piedra entre as 11:00 e as 18:18. A DGA registrou pH de 7,61, condutividade de 283 µS/cm e vazão de 7,884 m³/s às 20:44 em Los Almendros. SECOS e o Observatorio de la Costa UC coletaram amostras no estuário do Maipo."], "19,9 veces el límite de la NCh 1333 para riego (0,2 mg/L). Muestreo de la SEREMI de Salud del 02-12 en la bocatoma del canal Las Mercedes; el informe se comunicó el 07-12 a los accionistas de la Asociación de Canalistas Canales de Mallarauco y no se publicó. El documento dice que «el agua proveniente del río no cumple la Norma de Riego chilena 1333 en cuatro parámetros: cobre, manganeso, hierro y aluminio». El sistema de Mallarauco capta del Mapocho a la altura de Peñaflor y riega unas 7.000 hectáreas de frutas y hortalizas en Melipilla. El punto exacto de la bocatoma no está confirmado: la cartografía de la Comisión Nacional de Riego la ubica en Maipú y la nota la asocia a Peñaflor.": ["19,9 times the NCh 1333 irrigation limit (0,2 mg/L). Sampled by the Regional Health Office on 02-12 at the Las Mercedes canal intake; the report was shared on 07-12 with the shareholders of the Mallarauco canal users association and was not published. The document says the river water fails the Chilean irrigation standard 1333 for four parameters: copper, manganese, iron and aluminium. The Mallarauco system draws from the Mapocho near Peñaflor and irrigates about 7.000 hectares of fruit and vegetables in Melipilla. The exact position of the intake is not confirmed: the National Irrigation Commission map places it in Maipú and the article links it to Peñaflor.", "19,9 vezes o limite da NCh 1333 para irrigação (0,2 mg/L). Amostragem da Secretaria Regional de Saúde em 02-12 na tomada do canal Las Mercedes; o relatório foi comunicado em 07-12 aos acionistas da associação de canalistas de Mallarauco e não foi publicado. O documento diz que a água do rio não cumpre a norma chilena de irrigação 1333 em quatro parâmetros: cobre, manganês, ferro e alumínio. O sistema de Mallarauco capta do Mapocho na altura de Peñaflor e irriga cerca de 7.000 hectares de frutas e hortaliças em Melipilla. O ponto exato da tomada não está confirmado: a cartografia da Comissão Nacional de Irrigação a localiza em Maipú e a notícia a associa a Peñaflor."], "Mn total, que es lo que simula el modelo. En la misma muestra, el Mn disuelto fue de 15,13 mg/L y el cobre llegó a 12,71 mg/L. El mismo laboratorio midió esa mañana 165 mg/L en el túnel Ortiga y 118 en Paso Marchant.": ["Total Mn, which is what the model simulates. In the same sample, dissolved Mn was 15,13 mg/L and copper reached 12,71 mg/L. That morning the same laboratory measured 165 mg/L at Túnel Ortiga and 118 at Paso Marchant.", "Mn total, que é o que o modelo simula. Na mesma amostra, o Mn dissolvido foi de 15,13 mg/L e o cobre chegou a 12,71 mg/L. O mesmo laboratório mediu nessa manhã 165 mg/L no Túnel Ortiga e 118 em Paso Marchant."], "Los canales solo están calculados para el manganeso.": ["Canals are calculated for manganese only.", "Os canais são calculados apenas para o manganês."], "Reconstrucción del 27 de noviembre al 23 de diciembre a las 18:18. El primer derrame queda fuera del balance.": ["Reconstruction from November 27 to December 23 at 18:18. The first spill is outside the balance.", "Reconstrução de 27 de novembro a 23 de dezembro às 18:18. O primeiro derramamento fica fora do balanço."], "veces el valor de referencia para la exposición breve de los organismos acuáticos. Estos valores son mediciones. Los máximos que aparecen en el mapa son simulados y cambian con la hora elegida.": ["times the short-term exposure benchmark for aquatic organisms. These values are measurements. The maximums shown on the map are simulated and change with the selected time.", "vezes o valor de referência para a exposição breve dos organismos aquáticos. Esses valores são medições. Os máximos que aparecem no mapa são simulados e mudam com a hora escolhida."], "Las barras azules indican cuántos litros de agua con metales por segundo declaró la empresa. En naranja aparece el aporte adicional que el modelo estima a partir de las muestras del río.": ["Blue bars show how many litres per second of metal-bearing water the company declared. Orange shows the additional input the model estimates from river samples.", "As barras azuis indicam quantos litros por segundo de água com metais a empresa declarou. Em laranja aparece o aporte adicional que o modelo estima a partir das amostras do rio."], "anfípodo (camarón de agua dulce)": ["amphipod (freshwater shrimp)", "anfípode (camarão de água doce)"], "pulga de agua": ["water flea", "pulga-d'água"], "trucha de arroyo": ["brook trout", "truta-das-fontes"], "quironómido (larva de mosquito)": ["chironomid (midge larva)", "quironomídeo (larva de mosquito)"], "almeja de agua dulce": ["freshwater mussel", "mexilhão de água doce"], "pez del desierto (longfin dace)": ["longfin dace (desert fish)", "peixe do deserto (longfin dace)"], "caracol de agua dulce": ["freshwater snail", "caracol de água doce"], "Albatros de ceja negra": ["Black-browed albatross", "Albatroz-de-sobrancelha-negra"], "Ver las muestras y la curva de descenso": ["View the samples and the decline curve", "Ver as amostras e a curva de queda"], "El balance usa promedios.": ["The balance uses averages.", "O balanço usa médias."], "Cómo funciona el modelo": ["How the model works", "Como o modelo funciona"], "Concentración estimada a lo largo del canal": ["Estimated concentration along the canal", "Concentração estimada ao longo do canal"], "Hora de la simulación en pasos de una hora": ["Simulation time in one-hour steps", "Hora da simulação em passos de uma hora"], "La serie de la SMA no incluye muestras de este punto.": ["The SMA series has no samples from this point.", "A série da SMA não inclui amostras deste ponto."], "No se estima el pH del río en las bocatomas. Consulta las muestras de la DGA en los 12 puntos de riego.": ["River pH at the intakes is not estimated. See the DGA samples at the 12 irrigation points.", "O pH do rio nas tomadas não é estimado. Consulte as amostras da DGA nos 12 pontos de irrigação."], "Manganeso total en el río junto a la bocatoma": ["Total manganese in the river next to the intake", "Manganês total no rio junto à tomada"], "Cobre total en el río junto a la bocatoma": ["Total copper in the river next to the intake", "Cobre total no rio junto à tomada"], "Sulfato en el río junto a la bocatoma": ["Sulfate in the river next to the intake", "Sulfato no rio junto à tomada"], "Los 340.281 m³ reconstruidos hasta las 18:18 del 23 de diciembre llenarían unas 136 piscinas de 2.500 m³ cada una. El cierre del balance se explica en Cronología.": ["The 340.281 m³ reconstructed up to 18:18 on December 23 would fill about 136 pools of 2.500 m³ each. The balance closure is explained under Timeline.", "Os 340.281 m³ reconstruídos até as 18:18 de 23 de dezembro encheriam cerca de 136 piscinas de 2.500 m³ cada uma. O fechamento do balanço é explicado em Cronologia."], "El Gobierno informó la apertura de la bocatoma de Mallarauco a las 08:00 y 18 de 19 bocatomas cerradas. A las 12:00, la SISS reportó 0,795 mg/L de manganeso en el río en la captación San Enrique. El Ministerio de Salud prohibió vender lechugas regadas con agua del Mapocho. El Gobierno anunció una querella contra la empresa por la Ley de Seguridad del Estado. El Segundo Tribunal Ambiental ordenó a la empresa presentar en tres días hábiles un catastro de las zonas fuera del cauce que pudieron recibir contaminantes, y tomar muestras de agua, sedimentos, suelos y cultivos.": ["The Government reported the opening of the Mallarauco intake at 08:00 and 18 of 19 irrigation intakes closed. At 12:00, the SISS reported 0,795 mg/L of manganese in the river at the San Enrique intake. The Ministry of Health banned the sale of lettuce irrigated with Mapocho water. The Government announced a lawsuit against the company under the State Security Law. The Second Environmental Court ordered the company to submit, within three working days, a register of the areas outside the riverbed that may have received contaminants, and to sample water, sediments, soils and crops.", "O Governo informou a abertura da tomada de Mallarauco às 08:00 e 18 de 19 tomadas fechadas. Às 12:00, a SISS informou 0,795 mg/L de manganês no rio na captação San Enrique. O Ministério da Saúde proibiu a venda de alface irrigada com água do Mapocho. O Governo anunciou uma ação judicial contra a empresa pela Lei de Segurança do Estado. O Segundo Tribunal Ambiental ordenou à empresa apresentar, em três dias úteis, um cadastro das áreas fora do leito que podem ter recebido contaminantes, e coletar amostras de água, sedimentos, solos e cultivos."], "En la captación San Enrique se midieron 0,693 mg/L de manganeso a las 07:00 y 0,601 mg/L a las 19:00. El Gobierno informó que no hay nuevas descargas y que quedan restos de un dique en contacto con el río. También anunció que pedirá al Tribunal Ambiental extender la paralización de la faena. Por la noche ordenó abrir todas las bocatomas de riego que seguían cerradas. El SAG pidió avisar si se encuentran animales desorientados o que no puedan volar.": ["At the San Enrique intake, 0.693 mg/L of manganese was measured at 07:00 and 0.601 mg/L at 19:00. The Government reported that there are no new discharges and that remains of a dike are still in contact with the river. It also announced that it will ask the Environmental Court to extend the shutdown of the mine. That night it ordered all the irrigation intakes that were still closed to be opened. SAG asked people to report animals that are disoriented or unable to fly.", "Na captação San Enrique foram medidos 0,693 mg/L de manganês às 07:00 e 0,601 mg/L às 19:00. O Governo informou que não há novas descargas e que restos de um dique continuam em contato com o rio. Também anunciou que pedirá ao Tribunal Ambiental a extensão da paralisação da mina. À noite ordenou abrir todas as tomadas de irrigação que seguiam fechadas. O SAG pediu que sejam informados animais desorientados ou que não consigam voar."], "Promedio del balance. PLS 130 L/s y diferencia de 45 L/s atribuida a agua neutralizada": ["Balance average. PLS 130 L/s and a 45 L/s difference attributed to neutralized water", "Média do balanço. PLS 130 L/s e diferença de 45 L/s atribuída a água neutralizada"], "Trampa de Piedra, según el comentario de la fila 53": ["Trampa de Piedra, according to the comment on row 53", "Trampa de Piedra, segundo o comentário da linha 53"], "Centro de Ecología Aplicada, muestra de las 11:22 (análisis encargados por la minera)": ["Centro de Ecología Aplicada, sample taken at 11:22 (analyses commissioned by the mining company)", "Centro de Ecología Aplicada, amostra das 11:22 (análises encomendadas pela mineradora)"], "Bocatoma del canal Las Mercedes (Mapocho, sector poniente de la RM)": ["Las Mercedes canal intake (Mapocho, western Santiago Region)", "Tomada do canal Las Mercedes (Mapocho, setor oeste da Região Metropolitana)"], "Ficha 536. Anexos hasta el 23 de diciembre. Los números del panel son identificadores locales estables. Consultar el vínculo de cada documento.": ["File 536. Annexes up to December 23. The numbers in the panel are stable local identifiers. See the link for each document.", "Ficha 536. Anexos até 23 de dezembro. Os números do painel são identificadores locais estáveis. Consulte o link de cada documento."], "Estimaciones de manganeso en 13 puntos del río cada hora. El modelo incluye la descarga informada en Trampa de Piedra el 23 de diciembre.": ["Manganese estimates at 13 river points every hour. The model includes the discharge reported at Trampa de Piedra on December 23.", "Estimativas de manganês em 13 pontos do rio a cada hora. O modelo inclui a descarga informada em Trampa de Piedra em 23 de dezembro."], "Lectura de las 12:00 del día 24 y 29 máximos de la captación San Enrique transcritos por el Observatorio. Se distinguen las dos series.": ["Reading at 12:00 on day 24 and 29 daily maximums at the San Enrique intake, transcribed by the Observatory. The two series are kept apart.", "Leitura das 12:00 do dia 24 e 29 máximos da captação San Enrique transcritos pelo Observatório. As duas séries são diferenciadas."], "Cuatro mediciones ciudadanas y cinco sitios del Gobierno de Santiago y Lo Barnechea. Se omiten duplicados del SNIFA.": ["Four citizen measurements and five sites from the Government of Santiago and Lo Barnechea. SNIFA duplicates are omitted.", "Quatro medições de cidadãos e cinco locais do Governo de Santiago e de Lo Barnechea. Duplicatas do SNIFA são omitidas."], "Reportes ambientales desde el primer derrame. Ubicaciones aproximadas. Se excluyen relatos, fotografías y datos de salud.": ["Environmental reports since the first spill. Approximate locations. Accounts, photographs and health data are excluded.", "Relatos ambientais desde o primeiro derramamento. Localizações aproximadas. Excluem-se depoimentos, fotografias e dados de saúde."], "Contraste de siete resultados por muestra en cinco estaciones durante tres días. Cada valor se cuenta una sola vez.": ["Comparison of seven results per sample at five stations over three days. Each value is counted once.", "Comparação de sete resultados por amostra em cinco estações durante três dias. Cada valor é contado uma única vez."], "29 informes de laboratorio: el seguimiento del derrame y el monitoreo de rutina de la cuenca del Maipo desde enero, que da el nivel de fondo.": ["29 laboratory reports: the spill follow-up and routine monitoring of the Maipo basin since January, which gives the background level.", "29 relatórios de laboratório: o acompanhamento do derramamento e o monitoramento de rotina da bacia do Maipo desde janeiro, que dá o nível de fundo."], "Muestreo en el estuario. Ubicación de referencia, sin resultados incorporados.": ["Sampling in the estuary. Reference location, no results included.", "Amostragem no estuário. Localização de referência, sem resultados incorporados."], "Registros y observaciones de terreno de 156 códigos de pozo de la cuenca 057.": ["Records and field observations for 156 well codes in basin 057.", "Registros e observações de campo de 156 códigos de poço da bacia 057."], "Determinaciones históricas en 21 códigos de pozo. Se conservan las unidades y límites de detección.": ["Historical determinations for 21 well codes. Units and detection limits are kept.", "Determinações históricas em 21 códigos de poço. Mantêm-se as unidades e os limites de detecção."], "Estaciones con control de nivel en la cuenca 057. Los códigos repetidos entre fuentes se cuentan una vez.": ["Stations with level monitoring in basin 057. Codes repeated across sources are counted once.", "Estações com controle de nível na bacia 057. Códigos repetidos entre fontes são contados uma vez."], "Catastro 2026. Localización y estado de instalaciones. No evalúa riesgo de falla.": ["Register, 2026. Location and status of facilities. It does not assess failure risk.", "Cadastro 2026. Localização e situação das instalações. Não avalia risco de falha."], "Catastro consultado en diciembre de 2026": ["Register consulted in December 2026", "Cadastro consultado em dezembro de 2026"], "Elementos consultados en la capa 10. Se agruparon los trazos identificables en 1.505 grupos cartográficos. Se excluyeron los trazos sin nombre y el lago.": ["Features queried in layer 10. Identifiable lines were grouped into 1.505 cartographic groups. Unnamed lines and the lake were excluded.", "Elementos consultados na camada 10. Os traços identificáveis foram agrupados em 1.505 grupos cartográficos. Excluíram-se os traços sem nome e o lago."], "Estaciones de referencia en ríos y esteros. Se consideran estaciones históricas e inactivas. 756 asociadas por nombre y distancia a un curso y 475 sin trazado asociado.": ["Reference stations on rivers and streams. Historical and inactive stations are included. 756 matched to a watercourse by name and distance and 475 without a matched line.", "Estações de referência em rios e córregos. Incluem-se estações históricas e inativas. 756 associadas por nome e distância a um curso e 475 sem traçado associado."], "Cartografía referencial de las regiones de Chile continental.": ["Reference map of the regions of mainland Chile.", "Cartografia de referência das regiões do Chile continental."], "Agua de cuatro canales, analizada por ANAM para la SEREMI de Agricultura RM. Las muestras de la bocatoma Las Mercedes ajustan el Mapocho bajo Los Almendros.": ["Water from four canals, analysed by ANAM for the Regional Office of Agriculture. Samples from the Las Mercedes intake adjust the Mapocho below Los Almendros.", "Água de quatro canais, analisada pela ANAM para a Secretaria Regional de Agricultura. As amostras da tomada Las Mercedes ajustam o Mapocho abaixo de Los Almendros."], "Informe preliminar del Centro de Acción Climática de la PUCV. No se usó en la calibración ni en el ajuste: sirve de prueba.": ["Preliminary report by the PUCV Centro de Acción Climática. It was not used in the calibration or the adjustment: it serves as a test.", "Relatório preliminar do Centro de Acción Climática da PUCV. Não foi usado na calibração nem no ajuste: serve de teste."], "Balance del Gobierno del 25 de diciembre": ["Government update of December 25", "Balanço do Governo de 25 de dezembro"], "Lectura de San Enrique a las 07:00. No entra al modelo: se compara con la proyección.": ["San Enrique reading at 07:00. It does not enter the model: it is compared with the projection.", "Leitura de San Enrique às 07:00. Não entra no modelo: é comparada com a projeção."], "Publicaciones sobre animales, plantas y sectores": ["Publications on animals, plants and areas", "Publicações sobre animais, plantas e setores"], "Prensa, documentos oficiales, redes sociales y ciencia ciudadana. Cada caso enlaza a su publicación original en Impacto.": ["Press, official documents, social media and citizen science. Each case links to its original publication under Impact.", "Imprensa, documentos oficiais, redes sociais e ciência cidadã. Cada caso tem link para a publicação original em Impacto."], "Estado de conservación y alimentación de las especies nombradas en los registros.": ["Conservation status and diet of the species named in the records.", "Estado de conservação e alimentação das espécies citadas nos registros."], "Parámetros hidrogeológicos del acuífero de Santiago": ["Hydrogeological parameters of the Santiago aquifer", "Parâmetros hidrogeológicos do aquífero de Santiago"], "Conductividad, gradiente y porosidad con la referencia de cada valor. Definen los tres escenarios de los pozos.": ["Conductivity, gradient and porosity with the reference for each value. They define the three well scenarios.", "Condutividade, gradiente e porosidade com a referência de cada valor. Definem os três cenários dos poços."], "Caudal medio anual de los ríos principales, tabla 2.16. Es el caudal inicial del simulador de Chile.": ["Mean annual flow of the main rivers, table 2.16. It is the starting flow in the Chile simulator.", "Vazão média anual dos principais rios, tabela 2.16. É a vazão inicial do simulador do Chile."], "DGA · Atlas del Agua, Chile 2016": ["DGA · Water Atlas, Chile 2016", "DGA · Atlas da Água, Chile 2016"], "Diciembre de 2014": ["December 2014", "Dezembro de 2014"], "Red de drenaje que sigue el simulador de Chile hasta el mar o una cuenca cerrada.": ["Drainage network followed by the Chile simulator to the sea or a closed basin.", "Rede de drenagem que o simulador do Chile segue até o mar ou uma bacia fechada."], "Contorno de Argentina, Bolivia y Perú en el mapa nacional.": ["Outline of Argentina, Bolivia and Peru on the national map.", "Contorno da Argentina, Bolívia e Peru no mapa nacional."], "agua para bebida de animales; la NCh 1333 no fija límites propios": ["water for livestock; NCh 1333 sets no limits of its own", "água para animais; a NCh 1333 não fixa limites próprios"], "La empresa informó de la descarga el 29 de noviembre.": ["The company reported the discharge on November 29.", "A empresa informou a descarga em 29 de novembro."], "El período previo abarca de enero al 24 de noviembre de 2026. El derrame comenzó el 25 de noviembre. La última medición corresponde a una sola muestra.": ["The earlier period runs from January to November 24, 2026. The spill began on November 25. The last measurement is a single sample.", "O período anterior vai de janeiro a 24 de novembro de 2026. O derramamento começou em 25 de novembro. A última medição corresponde a uma única amostra."], "Historial de calidad del agua en 21 estaciones del Mapocho alto y del trayecto al mar": ["Water quality history at 21 stations on the upper Mapocho and along the route to the sea", "Histórico de qualidade da água em 21 estações do alto Mapocho e do trajeto até o mar"], "Transcripción de la tabla histórica de la CNR. Media de 10,16 m³/s en Carena. No corresponde a un aforo del derrame.": ["Transcription of the CNR historical table. Mean of 10,16 m³/s at Carena. It is not a flow measurement taken during the spill.", "Transcrição da tabela histórica da CNR. Média de 10,16 m³/s em Carena. Não corresponde a uma medição de vazão do derramamento."]});
Object.assign(dic,{"Entre el 5 y el 18 de diciembre, un factor por día ajusta ese aporte a las muestras del río. Después del cese informado (20 de diciembre a las 23:51), el aporte se multiplica por otro factor, que parte en 0,76 y cae a un 37 % de su valor cada 54 horas. Son medianas del conjunto. El detalle está en el apartado 06.": ["Between December 5 and 18, a daily factor adjusts that input to the river samples. After the reported stop (December 20 at 23:51), the input is multiplied by another factor, which starts at 0,76 and falls to 37% of its value every 54 hours. These are ensemble medians. Part 06 gives the details.", "Entre 5 e 18 de dezembro, um fator por dia ajusta esse aporte às amostras do rio. Depois do fim informado da descarga (20 de dezembro às 23:51), o aporte é multiplicado por outro fator, que parte de 0,76 e cai a 37 % do seu valor a cada 54 horas. São medianas do conjunto. O detalhe está na parte 06."]});
Object.assign(dic,{"Caudal del San Francisco (m³/s)": ["San Francisco flow (m³/s)", "Vazão do San Francisco (m³/s)"]});
Object.assign(dic,{"En el modelo del río, el primer frente tarda unas 45 horas en llegar al mar. Hasta el 25 de diciembre a las 23:00, el modelo del río estima que llegaron 105,7 toneladas de manganeso por encima de lo que el Maipo traería sin el derrame, con un rango de 69,8 a 175,4. En el mar, cada hora de salida deriva con OpenDrift, con corrientes de HYCOM y de Mercator SMOC y viento de Open-Meteo, y lleva la masa que el modelo del río entrega a esa hora en cada una de sus simulaciones.": ["In the river model, the first front takes about 45 hours to reach the sea. Up to December 25 at 23:00, the river model estimates that 105,7 tonnes of manganese arrived above what the Maipo would carry without the spill, with a range of 69,8 to 175,4. At sea, each hour of release drifts with OpenDrift, driven by HYCOM and Mercator SMOC currents and Open-Meteo wind, and carries the mass that the river model delivers at that hour in each of its simulations.", "No modelo do rio, a primeira frente leva cerca de 45 horas para chegar ao mar. Até 25 de dezembro às 23:00, o modelo do rio estima que chegaram 105,7 toneladas de manganês acima do que o Maipo traria sem o derramamento, com uma faixa de 69,8 a 175,4. No mar, cada hora de saída deriva com o OpenDrift, com correntes do HYCOM e do Mercator SMOC e vento do Open-Meteo, e leva a massa que o modelo do rio entrega nessa hora em cada uma de suas simulações."]});
// 2026.12.25.6: apertura de todas las bocatomas
Object.assign(dic,{"El Gobierno informó la apertura de la bocatoma de Mallarauco el 24 de diciembre. El 25 ordenó abrir todas las demás. El aviso de cierre del 22 se refería a la zona, sin detallar cada compuerta.": ["The Government reported the opening of the Mallarauco intake on December 24. On the 25th it ordered all the others to be opened. The closure notice of the 22nd referred to the area, without detailing each gate.", "O Governo informou a abertura da tomada de Mallarauco em 24 de dezembro. No dia 25 ordenou abrir todas as demais. O aviso de fechamento do dia 22 referia-se à área, sem detalhar cada comporta."], "El 25 de diciembre el Gobierno ordenó abrir todas las bocatomas de riego.": ["On December 25 the Government ordered all irrigation intakes to be opened.", "Em 25 de dezembro o Governo ordenou abrir todas as tomadas de irrigação."], "La toma se cerró el 19 de diciembre. El 25 el Gobierno ordenó abrir todas las bocatomas.": ["The intake closed on December 19. On the 25th the Government ordered all intakes to be opened.", "A tomada foi fechada em 19 de dezembro. No dia 25 o Governo ordenou abrir todas as tomadas."], "La toma de Mallarauco se cerró y volvió a abrir el 24 de diciembre.": ["The Mallarauco intake was closed and reopened on December 24.", "A tomada de Mallarauco foi fechada e reabriu em 24 de dezembro."], "La toma de Mallarauco se cerró y volvió a abrir el 24 de diciembre. La simulación la mantiene abierta para comparar escenarios.": ["The Mallarauco intake was closed and reopened on December 24. The simulation keeps it open to compare scenarios.", "A tomada de Mallarauco foi fechada e reabriu em 24 de dezembro. A simulação a mantém aberta para comparar cenários."], "El 24 de diciembre se reabrió Mallarauco. La noche del 25 el Gobierno ordenó abrir todas.": ["Mallarauco was reopened on December 24. On the night of the 25th the Government ordered all of them to be opened.", "Mallarauco reabriu em 24 de dezembro. Na noite do dia 25 o Governo ordenou abrir todas."], "Meganoticias, 25 de diciembre": ["Meganoticias, December 25", "Meganoticias, 25 de dezembro"]});
// #85: rango probable de cobre y sulfato
Object.assign(dic,{"Cada hora, el modelo estima la concentración de cobre total en 13 puntos del río. En los tramos intermedios usa el tiempo de viaje y los valores de ambos extremos.": ["Every hour, the model estimates the total copper concentration at 13 points along the river. For the stretches in between, it uses the travel time and the values at both ends.", "A cada hora, o modelo estima a concentração de cobre total em 13 pontos do rio. Nos trechos intermediários, usa o tempo de viagem e os valores das duas extremidades."], "Cada hora, el modelo estima la concentración de sulfato en 13 puntos del río. En los tramos intermedios usa el tiempo de viaje y los valores de ambos extremos.": ["Every hour, the model estimates the sulfate concentration at 13 points along the river. For the stretches in between, it uses the travel time and the values at both ends.", "A cada hora, o modelo estima a concentração de sulfato em 13 pontos do rio. Nos trechos intermediários, usa o tempo de viagem e os valores das duas extremidades."], "La cifra principal es la mediana de las 100 simulaciones del conjunto calibrado. El rango probable suma a la dispersión de esas simulaciones el error del modelo: 141 de las 153 mediciones de cobre caen dentro.": ["The main figure is the median of the 100 simulations in the calibrated ensemble. The likely range adds the model error to the spread of those simulations: 141 of the 153 copper measurements fall inside.", "O número principal é a mediana das 100 simulações do conjunto calibrado. A faixa provável soma o erro do modelo à dispersão dessas simulações: 141 das 153 medições de cobre ficam dentro."], "La cifra principal es la mediana de las 100 simulaciones del conjunto calibrado. El rango probable suma a la dispersión de esas simulaciones el error del modelo: 141 de las 153 mediciones de sulfato caen dentro.": ["The main figure is the median of the 100 simulations in the calibrated ensemble. The likely range adds the model error to the spread of those simulations: 141 of the 153 sulfate measurements fall inside.", "O número principal é a mediana das 100 simulações do conjunto calibrado. A faixa provável soma o erro do modelo à dispersão dessas simulações: 141 das 153 medições de sulfato ficam dentro."], "Aguas abajo de Junta Molina, el rango del cobre no incluye la incertidumbre de cuánto cobre pierde el río: los datos admiten de casi nada a 0,06 por hora, y el modelo usa una pérdida cercana a la menor.": ["Downstream of Junta Molina, the copper range does not include the uncertainty in how much copper the river loses: the data allow from almost none to 0,06 per hour, and the model uses a loss close to the lowest.", "A jusante de Junta Molina, a faixa do cobre não inclui a incerteza sobre quanto cobre o rio perde: os dados admitem de quase nada a 0,06 por hora, e o modelo usa uma perda próxima da menor."], "Rango probable, con el error del modelo: de 0,12 a 1,5 mg/L.": ["Likely range, including model error: 0,12 to 1,5 mg/L.", "Faixa provável, com o erro do modelo: de 0,12 a 1,5 mg/L."]});
Object.assign(dic,{"Caudales y descarga": ["Flows and discharge", "Vazões e descarga"], "Evento 24-11 → 25-12 (simulado)": ["Event 24 Nov → 25 Dec (simulated)", "Evento 24/11 → 25/12 (simulado)"], "Agua «neutralizada» (27-11 a 07-12)": ["“Neutralized” water (27 Nov to 7 Dec)", "Água “neutralizada” (27/11 a 07/12)"], "Máximo de la descarga (después del 02-12)": ["Peak discharge (after 2 Dec)", "Pico da descarga (após 02/12)"], "PLS sin neutralizar (19-12)": ["Untreated PLS (19 Dec)", "PLS sem neutralização (19/12)"]});
// 2026.12.26.1: simulación hasta el 26 y estado oficial
Object.assign(dic,{"El Reporte Mapocho informó 0,601 mg/L de manganeso en la captación San Enrique, sin indicar la hora, y ningún derrame al estero el 24 ni el 25. El Gobierno confirmó que las 19 bocatomas de riego están abiertas. También levantó la prohibición de vender lechugas, salvo en un predio de María Pinto. El tranque Pérez Caldera estaba al 87 % de su capacidad y se probó la extracción de la solución ácida. El Segundo Tribunal Ambiental autorizó mantener la paralización de la faena hasta el 15 de enero de 2027. En El Monte, vecinos reportaron un pez y una culebra muertos en el Mapocho.": ["The Government report gave 0.601 mg/L of manganese at the San Enrique intake, without the hour, and no spill into the stream on the 24th or the 25th. The Government confirmed that the 19 irrigation intakes are open. It also lifted the ban on selling lettuce, except for one property in María Pinto. The Pérez Caldera tailings dam was at 87% of its capacity and the extraction of the acid solution was tested. The Second Environmental Court authorized keeping the mine shut down until January 15, 2027. In El Monte, residents reported a dead fish and a dead snake in the Mapocho.", "O relatório do Governo informou 0,601 mg/L de manganês na captação San Enrique, sem indicar a hora, e nenhum derramamento no riacho nos dias 24 e 25. O Governo confirmou que as 19 tomadas de água de irrigação estão abertas. Também suspendeu a proibição de vender alfaces, exceto em uma propriedade de María Pinto. A barragem Pérez Caldera estava com 87 % da sua capacidade e foi testada a extração da solução ácida. O Segundo Tribunal Ambiental autorizou manter a paralisação da mina até 15 de janeiro de 2027. Em El Monte, moradores relataram um peixe e uma cobra mortos no Mapocho."], "El Mostrador · 26 dic": ["El Mostrador · Dec 26", "El Mostrador · 26 dez"], "Evento 24-11 → 26-12 (simulado)": ["Event 24 Nov → 26 Dec (simulated)", "Evento 24/11 → 26/12 (simulado)"], "Máximos diarios de la captación San Enrique hasta el 24 de diciembre y lecturas puntuales de la SISS desde el 23. Se distinguen las dos series.": ["Daily peaks at the San Enrique intake up to December 24 and spot SISS readings from the 23rd. The two series are kept apart.", "Máximos diários da captação San Enrique até 24 de dezembro e leituras pontuais da SISS desde o dia 23. As duas séries são distinguidas."], "Lectura del 25 de diciembre a las 19:00 y dato del 26, sin hora y con el mismo valor. No entran al modelo: se comparan con su cálculo.": ["Reading of December 25 at 19:00 and figure for the 26th, without the hour and with the same value. They do not enter the model: they are compared with its result.", "Leitura de 25 de dezembro às 19:00 e dado do dia 26, sem hora e com o mesmo valor. Não entram no modelo: são comparados com seu cálculo."], "BirdLife International, según el Atlas de la Red de Observadores de Aves": ["BirdLife International, according to the Red de Observadores de Aves atlas", "BirdLife International, segundo o atlas da Red de Observadores de Aves"], "Ministerio del Medio Ambiente, estudio de especies exóticas invasoras": ["Ministry of the Environment, study of invasive alien species", "Ministério do Meio Ambiente, estudo de espécies exóticas invasoras"]});
// 2026.12.26.2: fuentes de los otros derrames de 2026
Object.assign(dic,{"Prensa, SMA y Ministerio del Medio Ambiente · otros derrames": ["Press, SMA and Ministry of the Environment · other spills", "Imprensa, SMA e Ministério do Meio Ambiente · outros vazamentos"], "SERNAGEOMIN · Geoquímica de depósitos de relaves": ["SERNAGEOMIN · Geochemistry of tailings deposits", "SERNAGEOMIN · Geoquímica de depósitos de rejeitos"], "CR2 y DGA · Caudales medios mensuales": ["CR2 and DGA · Mean monthly flows", "CR2 e DGA · Vazões médias mensais"], "SMA · División Andina de Codelco": ["SMA · Codelco’s Andina Division", "SMA · Divisão Andina da Codelco"], "CNR · Canales de otras cuencas": ["CNR · Canals in other basins", "CNR · Canais de outras bacias"], "DGA y DOH · Pozos y agua potable rural": ["DGA and DOH · Wells and rural drinking water", "DGA e DOH · Poços e água potável rural"], "Doce derrames mineros fuera de Los Bronces. Cada caso enlaza a su fuente en la portada.": ["Twelve mining spills outside Los Bronces. Each case links to its source on the front page.", "Doze vazamentos de mineração fora de Los Bronces. Cada caso tem link para sua fonte na página inicial."], "Composición de los relaves de seis faenas. Con ella se estima lo que llevaba cada derrame.": ["Composition of the tailings at six sites. It is used to estimate what each spill carried.", "Composição dos rejeitos de seis minas. Com ela se estima o que cada vazamento levava."], "Caudal del mes de cada derrame en siete estaciones de la DGA.": ["Flow for the month of each spill at seven DGA stations.", "Vazão do mês de cada vazamento em sete estações da DGA."], "Composición del relave y de su agua, y mediciones del derrame del 23 de enero de 2019. Con ellas se prueba el cálculo.": ["Composition of the tailings and their water, and measurements of the 23 January 2019 spill. They are used to test the calculation.", "Composição do rejeito e de sua água, e medições do vazamento de 23 de janeiro de 2019. Com elas se testa o cálculo."], "Canales que nacen en los ríos de los otros derrames.": ["Canals that start in the rivers of the other spills.", "Canais que nascem nos rios dos outros vazamentos."], "Pozos de la red de la DGA y sistemas de agua potable rural a menos de 3 km de esos ríos.": ["DGA network wells and rural drinking-water systems within 3 km of those rivers.", "Poços da rede da DGA e sistemas de água potável rural a menos de 3 km desses rios."], "30/01–08/12 de 2026": ["30/01–08/12 2026", "30/01–08/12 de 2026"], "Catastro 2026": ["2026 register", "Cadastro 2026"], "Capa publicada por la SMA": ["Layer published by the SMA", "Camada publicada pela SMA"], "Consultado el 26/12 de 2026": ["Accessed 26/12 2026", "Consultado em 26/12 de 2026"], "Otros derrames de 2026": ["Other 2026 spills", "Outros vazamentos de 2026"]});
// 2026.12.28.1: cronología del 27 y visor de calidad de aguas de la DGA
Object.assign(dic,{"El 27 de diciembre a las 07:00 la SISS midió 0,470 mg/L de manganeso en la captación San Enrique, bajo los 0,6 mg/L que se exigen de forma sostenida para volver a captar agua del río. El Gobierno informó que no hubo nuevas descargas en 24 horas, que las 19 bocatomas de riego siguen abiertas y que las piscinas de la mina están al 39 % y al 95,5 %. Sernageomin dispuso la clausura temporal de la función productiva de Los Bronces. El ministro de Minería informó que comenzó el bombeo permanente del tranque Pérez Caldera, a 36 litros por segundo, y que el tranque está al 87 %.": ["On December 27 at 07:00 the SISS measured 0.470 mg/L of manganese at the San Enrique intake, below the 0.6 mg/L that must be sustained before river water can be drawn again. The Government reported no new discharges in 24 hours, that the 19 irrigation intakes remain open and that the mine ponds are at 39% and 95.5%. Sernageomin ordered the temporary closure of production at Los Bronces. The Minister of Mining said that permanent pumping from the Pérez Caldera tailings dam had started, at 36 litres per second, and that the dam is at 87%.", "Em 27 de dezembro às 07:00 a SISS mediu 0,470 mg/L de manganês na captação San Enrique, abaixo dos 0,6 mg/L exigidos de forma sustentada para voltar a captar água do rio. O Governo informou que não houve novos despejos em 24 horas, que as 19 tomadas de irrigação seguem abertas e que as piscinas da mina estão em 39 % e 95,5 %. O Sernageomin determinou o fechamento temporário da função produtiva de Los Bronces. O ministro de Mineração informou que começou o bombeamento permanente da barragem Pérez Caldera, a 36 litros por segundo, e que a barragem está em 87 %."]});
Object.assign(dic,{"Vocería del Gobierno del 27 de diciembre": ["Government briefing of December 27", "Porta-voz do Governo de 27 de dezembro"], "Lectura de la SISS en San Enrique a las 07:00. No entra al modelo: se compara con su cálculo.": ["SISS reading at San Enrique at 07:00. It does not enter the model: it is compared with its result.", "Leitura da SISS em San Enrique às 07:00. Não entra no modelo: é comparada com o seu cálculo."], "DGA · Visor ciudadano de calidad de aguas": ["DGA · Public water quality viewer", "DGA · Visualizador cidadão de qualidade das águas"], "Manganeso y cobre que la SISS y Aguas Andinas midieron en el Mapocho, el San Francisco, el Molina y el Yerba Loca, y en el agua cruda que llega a una planta. No entran al modelo.": ["Manganese and copper measured by the SISS and Aguas Andinas in the Mapocho, San Francisco, Molina and Yerba Loca, and in the raw water reaching a treatment plant. They do not enter the model.", "Manganês e cobre medidos pela SISS e pela Aguas Andinas no Mapocho, no San Francisco, no Molina e no Yerba Loca, e na água bruta que chega a uma estação de tratamento. Não entram no modelo."], "Agua cruda, llegada a planta": ["Raw water, plant inlet", "Água bruta, chegada à estação"], "BioBioChile · vocería del 27": ["BioBioChile · December 27 briefing", "BioBioChile · porta-voz do dia 27"]});
Object.assign(dic,{"Lectura de la SISS en San Enrique a las 07:00, posterior al fin de la simulación. No entra al modelo.": ["SISS reading at San Enrique at 07:00, after the end of the simulation. It does not enter the model.", "Leitura da SISS em San Enrique às 07:00, posterior ao fim da simulação. Não entra no modelo."], "Manganeso y cobre que la SISS y Aguas Andinas midieron en el Mapocho, el San Francisco, el Molina y el Yerba Loca, y en el agua cruda que llega a una planta, más cuatro muestras de la DGA del 2 de diciembre. No entran al modelo.": ["Manganese and copper measured by the SISS and Aguas Andinas in the Mapocho, San Francisco, Molina and Yerba Loca, and in the raw water reaching a treatment plant, plus four DGA samples from December 2. They do not enter the model.", "Manganês e cobre medidos pela SISS e pela Aguas Andinas no Mapocho, no San Francisco, no Molina e no Yerba Loca, e na água bruta que chega a uma estação de tratamento, mais quatro amostras da DGA de 2 de dezembro. Não entram no modelo."]});
let start='es';try{start=localStorage.getItem('mapocho.lang')||start}catch{}
set(new URLSearchParams(location.search).get('lang')||start);
})();
