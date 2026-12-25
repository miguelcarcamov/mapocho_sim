// Desplegables técnicos de Metodología (#76): supuestos, ecuaciones, funciones objetivo y algoritmos.
// Se agregan al final de «Ecuaciones y supuestos del modelo» de las secciones 04, 05 y 06, en un bloque con
// translate="no" porque cada texto ya viene en los tres idiomas. Las ecuaciones están en fuentes/ecuaciones.js
// (MathML generado por panel/analisis/ecuaciones_metodo.py) y siguen el código del modelo: riosim/red.py,
// riosim/evento.py, riosim/objetivo.py, scripts/calibrar_nautilus.py y, para la descarga estimada desde el río,
// riosim/inversa.py de la rama fuente-inversa.
(()=>{
'use strict';
const D=window.__DATOS||{},E=window.__ECUACIONES||{};
const eq=(...ids)=>'<div class="met-eq">'+ids.map(id=>'<div>'+(E[id]||'')+'</div>').join('')+'</div>';
const p=x=>'<p>'+x+'</p>',h=x=>'<h4>'+x+'</h4>',ul=xs=>'<ul>'+xs.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const tabla=(cab,filas)=>'<div class="lb-scroll"><table class="lb-t met-table"><thead><tr>'+cab.map(c=>'<th scope="col">'+c+'</th>').join('')+
 '</tr></thead><tbody>'+filas.map(f=>'<tr>'+f.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const fila=id=>(D.resumen||[]).find(r=>r.id===id)?.valor;

function montar(id,titulo,html){
 const extra=document.querySelector('#'+id+' > .mt-extra');
 if(!extra)return;
 let caja=extra.querySelector(':scope > .mt-tec');
 if(!caja){caja=document.createElement('div');caja.className='mt-tec';caja.setAttribute('translate','no');extra.append(caja)}
 caja.innerHTML='<h4 class="mt-tec-t">'+titulo+'</h4>'+html;
}

// 04 · La descarga: el modelo paramétrico de la calibración y la estimación desde el río
function descarga(t,n){
 const pr=(D.descarga_reconstruida_procedencia||[])[0];
 const parametrica=
  h(t('Descarga paramétrica de la calibración','Parametric discharge in the calibration','Descarga paramétrica da calibração'))+
  p(t(`El modelo no recibe la masa directamente. Recibe el caudal de cada fuente y su composición. La masa de cada sustancia e que la descarga agrega al estero, por sobre el fondo del San Francisco, es:`,
   `The model does not take mass directly. It takes the flow of each source and its composition. The mass of each substance e that the discharge adds to the creek, above the San Francisco background, is:`,
   `O modelo não recebe a massa diretamente. Recebe a vazão de cada fonte e sua composição. A massa de cada substância e que a descarga acrescenta ao córrego, acima do fundo do San Francisco, é:`))+
  eq('d_masa')+
  p(t(`La composición de cada tipo de agua se interpola en el tiempo entre las muestras del efluente. El pH se interpola en concentración de iones hidrógeno. El sulfato del agua neutralizada no se mide en el efluente: se estima con la razón entre sulfato y manganeso del río en Túnel Ortiga. En la solución ácida se usa una razón fija de 38,5, del control de proceso del 23 de noviembre.`,
   `Each water type's composition is interpolated in time between effluent samples. pH is interpolated as hydrogen ion concentration. Sulfate in the neutralized water is not measured in the effluent: it is estimated from the river's sulfate-to-manganese ratio at Túnel Ortiga. The acid solution uses a fixed ratio of 38.5, from the company's process control on November 23.`,
   `A composição de cada tipo de água é interpolada no tempo entre as amostras do efluente. O pH é interpolado em concentração de íons hidrogênio. O sulfato da água neutralizada não é medido no efluente: é estimado pela razão entre sulfato e manganês do rio em Túnel Ortiga. Na solução ácida usa-se uma razão fixa de 38,5, do controle de processo de 23 de novembro.`))+
  p(t(`El caudal que llega al estero suma cinco fuentes:`,`The flow reaching the creek adds five sources:`,`A vazão que chega ao córrego soma cinco fontes:`))+
  eq('d_param','d_res','d_cierre')+
  ul([t(`<i>f</i> y <i>f</i><sub>PLS</sub> multiplican el caudal informado de agua neutralizada y de solución ácida.`,`<i>f</i> and <i>f</i><sub>PLS</sub> scale the reported flow of neutralized water and acid solution.`,`<i>f</i> e <i>f</i><sub>PLS</sub> multiplicam a vazão informada de água neutralizada e de solução ácida.`),
   t(`<i>Q</i><sub>reb</sub> es el rebalse de solución ácida del 25 de noviembre. Su hora <i>t</i><sub>r</sub> y duración <i>d</i><sub>r</sub> están fijas; el caudal se calibra.`,`<i>Q</i><sub>reb</sub> is the acid solution overflow of November 25. Its start <i>t</i><sub>r</sub> and duration <i>d</i><sub>r</sub> are fixed; the flow is calibrated.`,`<i>Q</i><sub>reb</sub> é o transbordamento de solução ácida de 25 de novembro. O início <i>t</i><sub>r</sub> e a duração <i>d</i><sub>r</sub> são fixos; a vazão é calibrada.`),
   t(`<i>Q</i><sub>ni</sub> es agua neutralizada no informada, constante hasta las 14:00 del 27 de noviembre.`,`<i>Q</i><sub>ni</sub> is unreported neutralized water, constant until 14:00 on November 27.`,`<i>Q</i><sub>ni</sub> é água neutralizada não informada, constante até as 14:00 de 27 de novembro.`),
   t(`<i>Q</i><sub>res</sub> es el aporte residual desde las 14:00 del 7 de diciembre, con composición de agua neutralizada. Decae con escala <i>τ</i> y lleva un factor <i>m</i><sub>d</sub> por cada día del 7 al 17 de diciembre.`,`<i>Q</i><sub>res</sub> is the residual input from 14:00 on December 7, with neutralized-water composition. It decays with scale <i>τ</i> and carries a factor <i>m</i><sub>d</sub> for each day from December 7 to 17.`,`<i>Q</i><sub>res</sub> é o aporte residual a partir das 14:00 de 7 de dezembro, com composição de água neutralizada. Decai com escala <i>τ</i> e leva um fator <i>m</i><sub>d</sub> para cada dia de 7 a 17 de dezembro.`),
   t(`En los tramos sin balance publicado, el caudal supuesto <i>Q</i><sub>s</sub> baja en línea recta hasta la fracción <i>f</i><sub>c</sub> al final del tramo.`,`Where no balance was published, the assumed flow <i>Q</i><sub>s</sub> falls linearly to the fraction <i>f</i><sub>c</sub> at the end of the interval.`,`Nos trechos sem balanço publicado, a vazão suposta <i>Q</i><sub>s</sub> cai linearmente até a fração <i>f</i><sub>c</sub> no fim do trecho.`)])+
  p(t(`Para la hidráulica, la descarga aporta cada día su caudal medio <i>Q</i><sub>hid</sub>. La diferencia con el vertido de la hora entra con la mezcla del nodo, así que no agrega masa:`,
   `For the hydraulics, the discharge contributes its daily mean flow <i>Q</i><sub>hid</sub>. The difference from the hourly release enters with the node mixture, so it adds no mass:`,
   `Para a hidráulica, a descarga contribui a cada dia com sua vazão média <i>Q</i><sub>hid</sub>. A diferença em relação ao despejo da hora entra com a mistura do nó, então não acrescenta massa:`))+
  eq('d_hid');
 if(!pr)return parametrica;
 const cambio=t('entre −13 % y +9 %','between −13% and +9%','entre −13% e +9%');
 return parametrica+
  h(t('Estimación de la descarga desde el río (problema inverso)','Estimating the discharge from the river (inverse problem)','Estimativa da descarga a partir do rio (problema inverso)'))+
  p(t(`Con la hidráulica de una simulación fija (caudales, velocidad, dispersión y pérdida), la concentración en cualquier punto p es la del río sin descarga más una suma de respuestas, una por cada elemento de la descarga:`,
   `With one simulation's hydraulics fixed (flows, velocity, dispersion and loss), the concentration at any point p is that of the river without the discharge plus a sum of responses, one per discharge element:`,
   `Com a hidráulica de uma simulação fixa (vazões, velocidade, dispersão e perda), a concentração em qualquer ponto p é a do rio sem descarga mais uma soma de respostas, uma por elemento da descarga:`))+
  eq('i_lin')+
  p(t(`Cada respuesta G<sub>k</sub> se simula con el mismo modelo, con fondo cero y una unidad de descarga en el elemento k. La relación es exacta salvo por el limitador de Van Leer, que no es lineal: la suma de respuestas reproduce la simulación directa con un error menor que 0,4 %.`,
   `Each response G<sub>k</sub> is simulated with the same model, zero background and one unit of discharge in element k. The relation is exact except for the Van Leer limiter, which is nonlinear: the sum of responses reproduces the direct simulation within 0.4%.`,
   `Cada resposta G<sub>k</sub> é simulada com o mesmo modelo, fundo zero e uma unidade de descarga no elemento k. A relação é exata, exceto pelo limitador de Van Leer, que não é linear: a soma das respostas reproduz a simulação direta com erro menor que 0,4%.`))+
  p(t(`La incógnita es el caudal de agua neutralizada y de solución ácida en bloques de ${n(pr.bloque_h,0)} horas: ${n(pr.incognitas,0)} valores. La solución ácida solo se permite en sus dos ventanas, el rebalse del 25 de noviembre y el 19 al 20 de diciembre. Cada tipo de agua lleva su composición sobre el fondo, así que el mismo caudal explica a la vez el manganeso, el cobre y el sulfato:`,
   `The unknown is the flow of neutralized water and acid solution in ${n(pr.bloque_h,0)}-hour blocks: ${n(pr.incognitas,0)} values. Acid solution is only allowed in its two windows, the November 25 overflow and December 19–20. Each water type carries its composition above background, so the same flow explains manganese, copper and sulfate together:`,
   `A incógnita é a vazão de água neutralizada e de solução ácida em blocos de ${n(pr.bloque_h,0)} horas: ${n(pr.incognitas,0)} valores. A solução ácida só é permitida em suas duas janelas, o transbordamento de 25 de novembro e 19 a 20 de dezembro. Cada tipo de água leva sua composição acima do fundo, então a mesma vazão explica manganês, cobre e sulfato juntos:`))+
  eq('i_agua')+
  p(t(`Se ajustan ${n(pr.series,0)} series con la misma verosimilitud de la calibración (sección 06). Se agrega una penalización a los saltos del caudal, la variación total suavizada, con peso λ. Cada tramo contiguo de cada tipo de agua se penaliza por separado, dividido por su escala típica s<sub>r</sub>:`,
   `${n(pr.series,0)} series are fitted with the calibration likelihood (section 06). A penalty on flow jumps, smoothed total variation, is added with weight λ. Each contiguous stretch of each water type is penalized separately, divided by its typical scale s<sub>r</sub>:`,
   `${n(pr.series,0)} séries são ajustadas com a mesma verossimilhança da calibração (seção 06). Acrescenta-se uma penalização aos saltos da vazão, a variação total suavizada, com peso λ. Cada trecho contíguo de cada tipo de água é penalizado separadamente, dividido por sua escala típica s<sub>r</sub>:`))+
  eq('i_obj','i_tv')+
  p(t(`El mínimo se busca con L-BFGS-B (scipy), un método cuasi-Newton de memoria limitada que respeta la cota x ≥ 0. El gradiente es analítico. Se recorren los λ de mayor a menor, y cada solución parte de la anterior.`,
   `The minimum is found with L-BFGS-B (scipy), a limited-memory quasi-Newton method that enforces the bound x ≥ 0. The gradient is analytic. λ values are visited from largest to smallest, each solution starting from the previous one.`,
   `O mínimo é obtido com L-BFGS-B (scipy), um método quase-Newton de memória limitada que respeita o limite x ≥ 0. O gradiente é analítico. Os valores de λ são percorridos do maior para o menor, e cada solução parte da anterior.`))+
  p(t(`λ se elige dejando días fuera. Los días con muestras se reparten en cinco grupos intercalados. Cada grupo g se predice con la reconstrucción hecha con los otros cuatro, usando el error σ<sub>j</sub> de cada serie que estimó la calibración. Se elige el λ más grande que queda a un error estándar del mejor. Si la validación no distingue el mejor λ de uno más chico, se usa el codo de la curva L. Aquí se eligió λ = ${n(pr.lam,1)}.`,
   `λ is chosen by leaving days out. Sampled days are split into five interleaved groups. Each group g is predicted from the reconstruction built with the other four, using each series' error σ<sub>j</sub> estimated by the calibration. The largest λ within one standard error of the best is chosen. If validation cannot tell the best λ from a smaller one, the L-curve corner is used. Here λ = ${n(pr.lam,1)}.`,
   `λ é escolhido deixando dias de fora. Os dias com amostras são divididos em cinco grupos intercalados. Cada grupo g é previsto com a reconstrução feita com os outros quatro, usando o erro σ<sub>j</sub> de cada série estimado pela calibração. Escolhe-se o maior λ a menos de um erro padrão do melhor. Se a validação não distingue o melhor λ de um menor, usa-se o cotovelo da curva L. Aqui λ = ${n(pr.lam,1)}.`))+
  eq('i_cv','i_1se')+
  p(t(`La incertidumbre sale del posterior de la calibración. Se sortean ${n(pr.miembros,0)} simulaciones, cada una con su hidráulica y sus respuestas G, y se reconstruye la descarga para cada una con el mismo λ. En ${n(pr.lambda_propio,0)} de ellas se volvió a elegir λ: los totales cambian ${cambio}, menos que la dispersión entre simulaciones.`,
   `Uncertainty comes from the calibration posterior. ${n(pr.miembros,0)} simulations are drawn, each with its own hydraulics and responses G, and the discharge is reconstructed for each with the same λ. In ${n(pr.lambda_propio,0)} of them λ was chosen again: totals change ${cambio}, less than the spread between simulations.`,
   `A incerteza vem do posterior da calibração. Sorteiam-se ${n(pr.miembros,0)} simulações, cada uma com sua hidráulica e suas respostas G, e a descarga é reconstruída para cada uma com o mesmo λ. Em ${n(pr.lambda_propio,0)} delas λ foi escolhido de novo: os totais mudam ${cambio}, menos que a dispersão entre simulações.`))+
  ul([t(`La hidráulica queda la de cada simulación: el agua que falta o sobra cambia la masa, no la velocidad del río.`,`Hydraulics stay those of each simulation: missing or extra water changes the mass, not the river velocity.`,`A hidráulica fica a de cada simulação: a água que falta ou sobra muda a massa, não a velocidade do rio.`),
   t(`El sulfato del agua neutralizada se estima con la razón del río, así que no es independiente del manganeso. Las sustancias independientes son el manganeso y el cobre.`,`Sulfate in the neutralized water is estimated from the river ratio, so it is not independent of manganese. The independent substances are manganese and copper.`,`O sulfato da água neutralizada é estimado pela razão do rio, então não é independente do manganês. As substâncias independentes são manganês e cobre.`),
   t(`Los rangos por período suman los percentiles de cada bloque: son aproximados.`,`Ranges per period add the percentiles of each block: they are approximate.`,`As faixas por período somam os percentis de cada bloco: são aproximadas.`),
   t(`Código: riosim/inversa.py y scripts/fuente_inversa.py, rama ${pr.rama}.`,`Code: riosim/inversa.py and scripts/fuente_inversa.py, branch ${pr.rama}.`,`Código: riosim/inversa.py e scripts/fuente_inversa.py, ramo ${pr.rama}.`)]);
}

// 05 · Supuestos del modelo y discretización numérica
function rio(t){
 const supuestos=[
  [t('Transporte unidimensional con mezcla completa en la sección','One-dimensional transport, fully mixed cross section','Transporte unidimensional com mistura completa na seção'),
   t('Una concentración por celda de unos 400 m.','One concentration per cell of about 400 m.','Uma concentração por célula de cerca de 400 m.'),
   t('Cerca de descargas y juntas la mezcla lateral es incompleta. En Junta Molina se corrige con el operador de mezcla.','Lateral mixing is incomplete near discharges and confluences. At Junta Molina a mixing operator corrects it.','A mistura lateral é incompleta perto de descargas e confluências. Em Junta Molina corrige-se com o operador de mistura.')],
  [t('Hidráulica permanente por día','Steady hydraulics within each day','Hidráulica permanente por dia'),
   t('Caudal, sección y velocidad cambian una vez al día.','Flow, cross section and velocity change once a day.','Vazão, seção e velocidade mudam uma vez por dia.'),
   t('Crecidas o cambios dentro del día.','Floods or changes within the day.','Cheias ou mudanças dentro do dia.')],
  [t('La descarga entra con su caudal medio diario','The discharge enters with its daily mean flow','A descarga entra com sua vazão média diária'),
   t('El resto del caudal diario entra con agua del nodo, sin masa.','The rest of the daily flow enters as node water, with no mass.','O restante da vazão diária entra com água do nó, sem massa.'),
   t('Exagera la dilución en las horas de vertido pequeño.','Overstates dilution in hours of small releases.','Exagera a diluição nas horas de despejo pequeno.')],
  [t('Geometría de Leopold y Maddock','Leopold–Maddock geometry','Geometria de Leopold e Maddock'),
   t('Ancho y profundidad salen del caudal con coeficientes ilustrativos.','Width and depth follow from flow with illustrative coefficients.','Largura e profundidade saem da vazão com coeficientes ilustrativos.'),
   t('Tramos encajonados o muy anchos. f<sub>U</sub> y f<sub>K</sub> corrigen en parte la velocidad y la dispersión.','Confined or very wide reaches. f<sub>U</sub> and f<sub>K</sub> partly correct velocity and dispersion.','Trechos encaixados ou muito largos. f<sub>U</sub> e f<sub>K</sub> corrigem em parte a velocidade e a dispersão.')],
  [t('Pérdida de primer orden sobre el exceso','First-order loss of the excess','Perda de primeira ordem sobre o excesso'),
   t('El manganeso y el cobre aportados disminuyen a tasa k. El fondo natural no se agota.','Added manganese and copper decline at rate k. The natural background is not depleted.','O manganês e o cobre aportados diminuem à taxa k. O fundo natural não se esgota.'),
   t('Precipitación que depende del pH, o removilización de metal depositado.','pH-dependent precipitation, or remobilization of deposited metal.','Precipitação que depende do pH, ou remobilização de metal depositado.')],
  [t('Sulfato conservativo','Conservative sulfate','Sulfato conservativo'),
   t('Sirve de trazador de la dilución.','It traces dilution.','Serve de traçador da diluição.'),
   t('Aportes de sulfato no medidos.','Unmeasured sulfate inputs.','Aportes de sulfato não medidos.')],
  [t('Fondo constante de los afluentes','Constant tributary background','Fundo constante dos afluentes'),
   t('Cada afluente mantiene su composición inicial.','Each tributary keeps its initial composition.','Cada afluente mantém sua composição inicial.'),
   t('Cambios por deshielo o lluvias.','Changes from snowmelt or rain.','Mudanças por degelo ou chuvas.')],
  [t('Composición del efluente desde muestras','Effluent composition from samples','Composição do efluente a partir de amostras'),
   t('Interpolación entre muestras. El sulfato se estima con razones fijas o del río.','Interpolation between samples. Sulfate is estimated from fixed or river ratios.','Interpolação entre amostras. O sulfato é estimado com razões fixas ou do rio.'),
   t('Días sin muestras del efluente.','Days without effluent samples.','Dias sem amostras do efluente.')]];
 return h(t('Supuestos del modelo','Model assumptions','Hipóteses do modelo'))+
  tabla([t('Supuesto','Assumption','Hipótese'),t('Qué implica','What it means','O que implica'),t('Dónde puede fallar','Where it may fail','Onde pode falhar')],supuestos)+
  p(t(`En Junta Molina la muestra lleva más agua del brazo contaminado que la que le toca por caudal. Lo que se compara con la muestra es el agua mezclada más una fracción β del exceso del brazo, medida con la conductividad:`,
   `At Junta Molina the sample carries more water from the polluted branch than its flow share. The sample is compared with the mixed water plus a fraction β of the branch excess, measured with conductivity:`,
   `Em Junta Molina a amostra leva mais água do braço contaminado do que lhe cabe pela vazão. Compara-se a amostra com a água misturada mais uma fração β do excesso do braço, medida com a condutividade:`))+
  eq('n_jm')+
  h(t('Discretización numérica','Numerical discretization','Discretização numérica'))+
  p(t(`Cada tramo se divide en celdas de largo Δx. Los volúmenes finitos son explícitos. La concentración en cada cara de celda se reconstruye con MUSCL y el limitador de Van Leer, que evita oscilaciones en los frentes:`,
   `Each reach is split into cells of length Δx. Finite volumes are explicit. The concentration at each cell face is reconstructed with MUSCL and the Van Leer limiter, which avoids oscillations at fronts:`,
   `Cada trecho é dividido em células de comprimento Δx. Os volumes finitos são explícitos. A concentração em cada face de célula é reconstruída com MUSCL e o limitador de Van Leer, que evita oscilações nas frentes:`))+
  eq('n_r','n_cara')+
  p(t(`El flujo por cada cara suma advección y dispersión centrada. En la primera cara entra exactamente la masa de los tramos de aguas arriba, del afluente y de la descarga, así que la masa se conserva en las juntas:`,
   `The flux through each face adds advection and centered dispersion. The first face receives exactly the mass of upstream reaches, the tributary and the discharge, so mass is conserved at confluences:`,
   `O fluxo por cada face soma advecção e dispersão centrada. Na primeira face entra exatamente a massa dos trechos a montante, do afluente e da descarga, então a massa se conserva nas confluências:`))+
  eq('n_flujo','n_paso')+
  p(t(`Después del transporte se aplica la pérdida al exceso sobre el fondo inicial de cada celda (separación de operadores). La masa perdida se lleva en el balance:`,
   `After transport, the loss is applied to the excess over each cell's initial background (operator splitting). Lost mass is tracked in the budget:`,
   `Depois do transporte aplica-se a perda ao excesso sobre o fundo inicial de cada célula (separação de operadores). A massa perdida entra no balanço:`))+
  eq('n_dec','n_sub')+
  p(t(`Δt<sub>max</sub> es el paso que permite la condición de estabilidad de la sección 05. Todas las variantes de un lote (simulaciones con parámetros distintos) avanzan juntas con el mismo paso. El bucle está compilado con numba. Las pruebas exigen el balance de masa, que el sulfato se conserve y que el río no cambie sin descarga.`,
   `Δt<sub>max</sub> is the step allowed by the stability condition in section 05. All variants in a batch (simulations with different parameters) advance together with the same step. The loop is compiled with numba. Tests require mass balance, sulfate conservation and an unchanged river without discharge.`,
   `Δt<sub>max</sub> é o passo permitido pela condição de estabilidade da seção 05. Todas as variantes de um lote (simulações com parâmetros diferentes) avançam juntas com o mesmo passo. O laço é compilado com numba. Os testes exigem balanço de massa, conservação do sulfato e rio inalterado sem descarga.`));
}

// 06 · Funciones objetivo, inferencia bayesiana, nautilus y reproducibilidad
function ajuste(t,n){
 const vivos=fila('naut_vivos'),flive=fila('naut_flive'),neff=fila('naut_neff'),nn=fila('naut_n'),horas=fila('naut_horas'),libres=fila('naut_libres'),m=fila('cal_m');
 const cifra=(x,d=0)=>x==null?'—':n(x,d);
 const commit=(D.cortes||[])[0]?.modelo||'—';
 const pr=(D.descarga_reconstruida_procedencia||[])[0];
 const repro=[
  [t('Calibración publicada','Published calibration','Calibração publicada'),'<code>RIOSIM_ABAJO=1 RIOSIM_RESIDUAL_DIAS=1 python scripts/calibrar_nautilus.py</code>',
   t(`nautilus, semilla 2026, ${cifra(vivos)} puntos vivos, f<sub>live</sub> ${cifra(flive)} %, N<sub>ef</sub> 2.000`,`nautilus, seed 2026, ${cifra(vivos)} live points, f<sub>live</sub> ${cifra(flive)}%, N<sub>eff</sub> 2,000`,`nautilus, semente 2026, ${cifra(vivos)} pontos vivos, f<sub>live</sub> ${cifra(flive)}%, N<sub>ef</sub> 2.000`)],
  [t('Bandas del mapa','Map bands','Faixas do mapa'),'<code>python scripts/calibrar.py --rehacer-bandas</code>',
   t(`${cifra(m)} simulaciones sorteadas del posterior`,`${cifra(m)} simulations drawn from the posterior`,`${cifra(m)} simulações sorteadas do posterior`)],
  ...(pr?[[t('Descarga desde el río','Discharge from the river','Descarga a partir do rio'),'<code>python scripts/fuente_inversa.py --agua --miembros 200 --lambda-por-miembro 20</code>',
   t(`rama ${pr.rama}, semilla 2026; resultado en ${pr.archivo}`,`branch ${pr.rama}, seed 2026; result in ${pr.archivo}`,`ramo ${pr.rama}, semente 2026; resultado em ${pr.archivo}`)]]:[]),
  [t('Página','Page','Página'),'<code>python scripts/build.py</code> · <code>scripts/panel_datos.py</code> · <code>panel/analisis/recalcular.py</code> · <code>panel/generar.py</code>',
   t(`commit del modelo ${commit}`,`model commit ${commit}`,`commit do modelo ${commit}`)]];
 return h(t('De dónde sale la verosimilitud','Where the likelihood comes from','De onde vem a verossimilhança'))+
  p(t(`En cada serie j, el error en escala logarítmica se supone normal con una dispersión σ<sub>j</sub> desconocida:`,
   `In each series j, the log-scale error is assumed normal with an unknown spread σ<sub>j</sub>:`,
   `Em cada série j, o erro em escala logarítmica é suposto normal com dispersão σ<sub>j</sub> desconhecida:`))+
  eq('o_gauss')+
  p(t(`σ<sub>j</sub> no se fija a mano: se integra con el prior de Jeffreys, π(σ) ∝ 1/σ. El resultado solo depende de la suma de los errores al cuadrado:`,
   `σ<sub>j</sub> is not set by hand: it is integrated out with the Jeffreys prior, π(σ) ∝ 1/σ. The result depends only on the sum of squared errors:`,
   `σ<sub>j</sub> não é fixado à mão: é integrado com o prior de Jeffreys, π(σ) ∝ 1/σ. O resultado depende apenas da soma dos erros ao quadrado:`))+
  eq('o_jeff')+
  p(t(`Los errores de un mismo día no son independientes, porque el error del modelo dura horas. Por eso el exponente usa n<sub>j</sub>, el número de días con muestras, en vez de m<sub>j</sub>, el número de muestras. Así se llega a la fórmula de log L de arriba. Las dos ventanas de carga en Los Almendros y las mediciones de prensa aguas abajo entran como series propias:`,
   `Errors on the same day are not independent, because model error lasts hours. The exponent therefore uses n<sub>j</sub>, the number of sampled days, instead of m<sub>j</sub>, the number of samples. This gives the log L formula above. The two load windows at Los Almendros and the downstream press measurements enter as their own series:`,
   `Os erros de um mesmo dia não são independentes, porque o erro do modelo dura horas. Por isso o expoente usa n<sub>j</sub>, o número de dias com amostras, em vez de m<sub>j</sub>, o número de amostras. Assim se chega à fórmula de log L acima. As duas janelas de carga em Los Almendros e as medições de imprensa a jusante entram como séries próprias:`))+
  eq('o_carga','o_prensa')+
  p(t(`Como opción, que no usa la calibración publicada, la razón de pendientes entre sulfato y manganeso en cada punto suma un término normal con covarianza conocida, estimada por bootstrap:`,
   `As an option not used in the published calibration, the sulfate-to-manganese slope ratio at each point adds a normal term with known covariance, estimated by bootstrap:`,
   `Como opção, não usada na calibração publicada, a razão de inclinações entre sulfato e manganês em cada ponto soma um termo normal com covariância conhecida, estimada por bootstrap:`))+
  eq('o_pend')+
  p(t(`El puntaje J de arriba es el de GLUE, la calibración anterior. La calibración publicada no lo usa: usa log L.`,
   `The score J above belongs to GLUE, the previous calibration. The published calibration does not use it: it uses log L.`,
   `A pontuação J acima é a do GLUE, a calibração anterior. A calibração publicada não a usa: usa log L.`))+
  h(t('Inferencia bayesiana','Bayesian inference','Inferência bayesiana'))+
  p(t(`Los ${cifra(libres)} parámetros libres θ tienen priors uniformes o log-uniformes en los intervalos de la tabla de parámetros. El posterior combina la verosimilitud y el prior. La evidencia Z mide qué tan bien explica los datos el modelo completo, promediando sobre los parámetros:`,
   `The ${cifra(libres)} free parameters θ have uniform or log-uniform priors over the ranges in the parameter table. The posterior combines likelihood and prior. The evidence Z measures how well the whole model explains the data, averaged over parameters:`,
   `Os ${cifra(libres)} parâmetros livres θ têm priors uniformes ou log-uniformes nos intervalos da tabela de parâmetros. O posterior combina a verossimilhança e o prior. A evidência Z mede quão bem o modelo completo explica os dados, em média sobre os parâmetros:`))+
  eq('b_bayes','b_prior')+
  h(t('Muestreo anidado con nautilus','Nested sampling with nautilus','Amostragem aninhada com nautilus'))+
  p(t(`El muestreo anidado convierte la integral de Z en una integral de una dimensión. X(ℓ) es la fracción del prior con verosimilitud mayor que ℓ. El método sube por niveles de verosimilitud cada vez más altos:`,
   `Nested sampling turns the integral for Z into a one-dimensional integral. X(ℓ) is the prior fraction with likelihood above ℓ. The method climbs through ever higher likelihood levels:`,
   `A amostragem aninhada transforma a integral de Z em uma integral de uma dimensão. X(ℓ) é a fração do prior com verossimilhança maior que ℓ. O método sobe por níveis de verossimilhança cada vez mais altos:`))+
  eq('ns_x')+
  p(t(`nautilus (Lange, 2023) define en cada nivel una región acotada que encierra la verosimilitud alta. La arma con elipsoides y una red neuronal que aprende a ordenar los puntos por verosimilitud. Muestrea dentro de esas regiones y reutiliza todos los puntos con pesos de importancia, siendo g la densidad con que se muestrearon:`,
   `nautilus (Lange, 2023) defines at each level a bounded region enclosing high likelihood. It builds it from ellipsoids and a neural network that learns to rank points by likelihood. It samples inside those regions and reuses every point with importance weights, g being the density they were drawn from:`,
   `nautilus (Lange, 2023) define em cada nível uma região limitada que contém a verossimilhança alta. Constrói-a com elipsoides e uma rede neural que aprende a ordenar os pontos por verossimilhança. Amostra dentro dessas regiões e reutiliza todos os pontos com pesos de importância, sendo g a densidade com que foram amostrados:`))+
  eq('ns_w','ns_neff')+
  p(t(`Se usaron ${cifra(vivos)} puntos vivos. La corrida se detuvo cuando quedaba menos del ${cifra(flive)} % de la evidencia en los puntos vivos y la muestra efectiva superaba 2.000. Los puntos de la fase inicial de exploración se descartan, porque su densidad g está mal estimada. Las evaluaciones se agrupan en lotes de 400 que se reparten entre núcleos. Se evaluaron ${cifra(nn)} combinaciones en ${cifra(horas,1)} horas, con N<sub>ef</sub> = ${cifra(neff)}.`,
   `${cifra(vivos)} live points were used. The run stopped when less than ${cifra(flive)}% of the evidence remained in the live points and the effective sample exceeded 2,000. Points from the initial exploration phase are discarded because their density g is poorly estimated. Evaluations are grouped in batches of 400 spread across cores. ${cifra(nn)} combinations were evaluated in ${cifra(horas,1)} hours, with N<sub>eff</sub> = ${cifra(neff)}.`,
   `Foram usados ${cifra(vivos)} pontos vivos. A execução parou quando restava menos de ${cifra(flive)}% da evidência nos pontos vivos e a amostra efetiva superava 2.000. Os pontos da fase inicial de exploração são descartados, porque sua densidade g é mal estimada. As avaliações são agrupadas em lotes de 400 distribuídos entre núcleos. Foram avaliadas ${cifra(nn)} combinações em ${cifra(horas,1)} horas, com N<sub>ef</sub> = ${cifra(neff)}.`))+
  p(t(`Las bandas usan ${cifra(m)} simulaciones sorteadas del posterior según sus pesos. La simulación representativa es la cuya curva de manganeso queda más cerca de la mediana del conjunto, en todos los puntos P y horas T:`,
   `Bands use ${cifra(m)} simulations drawn from the posterior by weight. The representative simulation is the one whose manganese curve is closest to the ensemble median, over all points P and hours T:`,
   `As faixas usam ${cifra(m)} simulações sorteadas do posterior segundo seus pesos. A simulação representativa é aquela cuja curva de manganês fica mais perto da mediana do conjunto, em todos os pontos P e horas T:`))+
  eq('rep')+
  p(t(`Para comparar supuestos con los mismos datos se usa la diferencia de log Z, el logaritmo del factor de Bayes. Según Kass y Raftery (1995), más de 5 es evidencia muy fuerte:`,
   `Assumptions are compared on the same data with the difference in log Z, the log Bayes factor. Following Kass and Raftery (1995), more than 5 is very strong evidence:`,
   `Para comparar hipóteses com os mesmos dados usa-se a diferença de log Z, o logaritmo do fator de Bayes. Segundo Kass e Raftery (1995), mais de 5 é evidência muito forte:`))+
  eq('ns_dz')+
  h(t('GLUE, la calibración anterior','GLUE, the previous calibration','GLUE, a calibração anterior'))+
  p(t(`Antes de nautilus se usó GLUE, un muestreo por rechazo en dos rondas. Se sorteaban combinaciones de los intervalos, se ordenaban por el puntaje J y la segunda ronda buscaba dentro de la caja del mejor 5 %. Sus bandas mostraban qué tan bien acotaban los datos al modelo, pero no eran una probabilidad formal. nautilus entrega un posterior y la evidencia, y deja que los datos estimen el error de cada serie.`,
   `Before nautilus, GLUE was used: rejection sampling in two rounds. Combinations were drawn from the ranges and ranked by the score J, and the second round searched inside the box of the best 5%. Its bands showed how well the data constrained the model, but were not a formal probability. nautilus provides a posterior and the evidence, and lets the data estimate each series' error.`,
   `Antes do nautilus usou-se o GLUE, uma amostragem por rejeição em duas rodadas. Sorteavam-se combinações dos intervalos, ordenadas pela pontuação J, e a segunda rodada buscava dentro da caixa dos melhores 5%. Suas faixas mostravam quão bem os dados restringiam o modelo, mas não eram uma probabilidade formal. O nautilus fornece um posterior e a evidência, e deixa que os dados estimem o erro de cada série.`))+
  h(t('Reproducibilidad','Reproducibility','Reprodutibilidade'))+
  tabla([t('Resultado','Result','Resultado'),t('Comando','Command','Comando'),t('Detalle','Details','Detalhe')],repro)+
  p(t(`Código y datos: <a href="https://github.com/miguelcarcamov/mapocho_sim">github.com/miguelcarcamov/mapocho_sim</a>.`,`Code and data: <a href="https://github.com/miguelcarcamov/mapocho_sim">github.com/miguelcarcamov/mapocho_sim</a>.`,`Código e dados: <a href="https://github.com/miguelcarcamov/mapocho_sim">github.com/miguelcarcamov/mapocho_sim</a>.`));
}

window.MetodoTecnico=({t,n})=>{
 const titulo=t('Detalle técnico','Technical details','Detalhe técnico');
 montar('met-caudal',titulo+' · '+t('la descarga','the discharge','a descarga'),descarga(t,n));
 montar('met-rio',titulo+' · '+t('supuestos y discretización','assumptions and discretization','hipóteses e discretização'),rio(t));
 montar('fuentes-calibracion',titulo+' · '+t('estimación de parámetros','parameter estimation','estimação de parâmetros'),ajuste(t,n));
};
})();
