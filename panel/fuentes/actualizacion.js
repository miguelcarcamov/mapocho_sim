// Nuevas observaciones independientes del ajuste. Conservamos fecha y fracción del informe.
(()=>{
'use strict';
const D=window.__DATOS,$=s=>document.querySelector(s),t=(es,en,pt)=>({es,en,pt})[$('#idioma').value]||es;
const fmt=x=>typeof x==='number'?x.toLocaleString(t('es-CL','en-GB','pt-BR'),{maximumFractionDigits:4}):String(x??'—').replace(',',t(',','.',','));
const esc=x=>String(x??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const when=x=>x.slice(8,10)+' '+(x.slice(5,7)==='11'?t('nov','Nov','nov'):t('dic','Dec','dez'))+' · '+x.slice(11,16);
const label=()=>({mn:t('Manganeso total','Total manganese','Manganês total'),cu:t('Cobre total','Total copper','Cobre total'),ph:t('pH en terreno','Field pH','pH em campo'),so4:t('Sulfato','Sulfate','Sulfato')});
const source=r=>`<a target="_blank" rel="noopener" href="${r.url}">${r.informe} ↗</a>`;
const channels=D.muestras_dga.filter(x=>x.ambito==='canal'),river=D.muestras_dga.filter(x=>x.ambito==='rio');
const name=r=>r.ambito==='enrique'?'San Enrique':r.lugar.replace(/^P\d+\s*[–-]?\s*(Canal )?/,'').replace(/ \(Bidón.*| \(B\. N°.*| \(Código BNA.*/,'');
const dgaLink='https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/';
const upstream='https://github.com/miguelcarcamov/mapocho_sim/commit/2cd3b0b8c4332e98eaddd7709efec4fc758171b5';
const docs=[...new Map(D.muestras_dga.map(r=>[r.informe,r])).values()];
let param='mn';
const unit=()=>param==='ph'?'':' mg/L';
const table=(head,rows)=>`<div class="nn-scroll" tabindex="0"><table class="nn-table"><thead><tr>${head.map(x=>'<th scope="col">'+x+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
const download=(k,txt)=>`<button class="nn-csv" type="button" data-obcsv="${k}">↓ ${txt} · CSV</button>`;
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-obcsv]');if(!btn)return;
 const k=btn.dataset.obcsv, rows=k==='canales_dga'?channels:D[k];
 const file=new Blob(['\uFEFF',d3.dsvFormat(';').format(rows)],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Mapocho_'+k+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500)
});
function measures(list){
 const m=['mn','cu'].includes(param);
 const heading=[t('Lugar','Site','Local'),t('Muestra de 2026','2026 sample','Amostra de 2026'),label()[param]+unit()];
 if(m)heading.push(t('Disuelto','Dissolved','Dissolvido')+' mg/L');
 heading.push(t('Informe','Report','Relatório'));
 return table(heading,list.map(r=>{
  const row=[esc(name(r)),when(r.t),'<b>'+esc(fmt(r[param]))+'</b>'];
  if(m)row.push(esc(fmt(r[param+'_dis'])));
  row.push(source(r));return row
 }))
}
function note(){
 return t('Las muestras del 7 y 9 de diciembre son anteriores al derrame del 19. Cada resultado describe un lugar y una hora.','The December 7 and 9 samples predate the December 19 spill. Each result describes one place and time.','As amostras de 7 e 9 de dezembro são anteriores ao derramamento do dia 19. Cada resultado descreve um local e um horário.')
}
function expand(id,title,body){
 const el=$('#'+id),open=el.querySelector('details')?.open;
 el.innerHTML=`<details ${open?'open':''}><summary>${title}</summary>${body}</details>`
}
window.muestraCanal=()=>{
 const host=$('#lab-canal');if(!host)return;
 const find=window.canalEnVista, r=channels.find(v=>name(v)===find);
 host.hidden=!r;host.innerHTML=!r?'':`<b>DGA · ${esc(name(r))} · ${when(r.t)}</b><span>${label()[param]} <strong>${fmt(r[param])}${unit()}</strong> · ${source(r)}</span><small>${note()}</small>`
};
function history(){
 $('#version-nav').textContent=t('Historial de versiones','Version history','Histórico de versões');
 const h=$('#met-version');
 const changes=D.cambios_modelo.filter(r=>r.parametro===({mn:'Manganeso total',cu:'Cobre total',so4:'Sulfato',ph:'pH'})[param]);
 const txt=t('22 de diciembre de 2026 a las 06:00','December 22, 2026 at 06:00','22 de dezembro de 2026 às 06:00');
 const title=param==='ph'?t('Mínimo','Minimum','Mínimo'):t('Máximo','Peak','Máximo');
 const control=t('Punto del río','River site','Ponto do rio');
 const ex=D.cambios_meta.anterior, now=D.cortes[0].modelo;
 const items=changes.map(row=>[esc(row.lugar),fmt(row.anterior)+'<small>'+when(row.hora_anterior)+'</small>','<b>'+fmt(row.vigente)+'</b><small>'+when(row.hora_vigente)+'</small>',fmt(row.fin_anterior),'<b>'+fmt(row.fin_vigente)+'</b>']);
 
 h.innerHTML=`<h3><span>13</span>${$('#version-nav').textContent}</h3>
 <div class="nn-preview"><strong>2026.12.23.14</strong><span>23/12/2026 · 14:33 · Santiago (UTC−3)</span></div>
 <p>${t('Canales usaba un porcentaje de un pulso local y el río mostraba mg/L. Ahora comparten parámetro, reloj y escala. Se calcula cada tramo según el valor en la bocatoma a la hora de entrada. El pH no se extrapola. Se mantienen las series fluviales.','Canals previously showed a percentage of a separate pulse. River and canal now share the parameter, clock and scale. Each reach uses the intake value at entry time. No pH extrapolation. River series unchanged.','Os canais usavam uma porcentagem de um pulso independente. Rio e canal agora compartilham parâmetro, horário e escala. Cada trecho usa o valor na captação na hora de entrada. Sem extrapolar o pH. Séries fluviais mantidas.')}</p><hr>
 <div class="nn-preview prev"><strong>2026.12.23.13</strong><span>23/12/2026 · 14:06 · Santiago (UTC−3)</span></div>
 <p>${t('Dos muestras de pH tienen resultados contradictorios. Se conservan los cuatro valores originales en Mediciones y se excluyen los dos promedios de la serie. Los archivos de recuperación y ajuste reflejan los cálculos de la versión anterior. No se recalibró el modelo.','Two pH samples have conflicting results. Measurements retains all four reported values and the series excludes the two averages. Recovery and fit files now match the calculations of the previous version. The model was not recalibrated.','Duas amostras de pH têm resultados conflitantes. A seção Medições mantém os quatro valores originais e a série exclui as duas médias. Os arquivos de recuperação e ajuste refletem os cálculos da versão anterior. O modelo não foi recalibrado.')}</p><hr>
 <div class="nn-preview prev"><strong>2026.12.23.12</strong><span>23/12/2026 · 12:07 · Santiago (UTC−3)</span></div><p class="mt-release"></p><hr>
 <div class="nn-preview prev"><strong>2026.12.23.11</strong><span>23/12/2026 · 12:01 · Santiago (UTC−3)</span></div><p>${t('Se corrigieron en los textos cifras de versiones anteriores (masa al mar, masa retenida, ajuste, caudal de referencia y desfases) y el uso de Junta Molina en la tabla de ajuste. El pH del mapa y de las fichas pasa a ser el medido. Los datos y las simulaciones son los de la versión 2026.12.23.9.','Text figures left over from earlier versions were corrected (mass to the sea, retained mass, fit, reference flow and lags), as was the use of Junta Molina in the fit table. The map and cards now use measured pH. Data and simulations are those of version 2026.12.23.9.','Foram corrigidos nos textos valores de versões anteriores (massa ao mar, massa retida, ajuste, vazão de referência e defasagens) e o uso de Junta Molina na tabela de ajuste. O pH do mapa e das fichas passa a ser o medido. Os dados e simulações são os da versão 2026.12.23.9.')}</p><hr>
 <div class="nn-preview prev"><strong>2026.12.23.10</strong><span>23/12/2026 · 11:29 · Santiago (UTC−3)</span></div><p>${t('La metodología pasó a mostrar las mediciones, los cálculos y los límites del parámetro elegido.','Methods began to display observations, calculations and limitations for the selected parameter.','A metodologia passou a mostrar as medições, os cálculos e as limitações do parâmetro selecionado.')}</p><hr>
 <div class="nn-preview prev"><strong>2026.12.23.9</strong><span>23/12/2026 · 10:48 · Santiago (UTC−3)</span></div>
 <h4>${t('Qué cambió en el cálculo','Changes to the model','O que mudou no cálculo')}</h4>
 <p>${t('La versión anterior destacaba la simulación que mejor se ajustaba a las muestras. Ahora se presenta la mediana de las 100 simulaciones seleccionadas. Para el manganeso y el cobre, el rango se amplía según el error observado frente a las muestras.','The previous version showed the best fit. This release uses the median of 100 selected simulations. The manganese and copper intervals incorporate model errors against the samples.','A versão anterior destacava o melhor ajuste. Agora mostramos a mediana de 100 simulações. As faixas de manganês e cobre incluem o erro em relação às amostras.')} <a href="${upstream}" target="_blank" rel="noopener">Miguel Cárcamo Vásquez · 2cd3b0b8 ↗</a></p>
 <p>${t('El primer rebalse se sitúa entre las 03:40 y las 06:50 del 25 de noviembre. El último tramo del 20 de diciembre se modela con caudal decreciente. Se revisó la velocidad aguas arriba de Los Almendros y se actualizaron el río, los canales, las fichas de especies y los escenarios de recuperación.','The first spill ran from 03:40 to 06:50 on November 25. The final December 20 discharge tapers off. Revised upstream velocities feed the river, channels, species cards and recovery projections.','O primeiro extravasamento vai das 03:40 às 06:50 de 25 de novembro. A última descarga de 20 de dezembro tem vazão decrescente. A revisão da velocidade a montante de Los Almendros atualiza o rio, canais, fichas e cenários de recuperação.')}</p>
 <h4>${label()[param].replace(' en terreno','').replace('Field pH','pH').replace(' em campo','')}${unit()} · ${t('Comparación de simulaciones','Model comparison','Comparação de simulações')}</h4>
 <p>${t('Las dos últimas columnas comparan la misma hora del mapa, el ','The last two columns compare the same time on ','As duas últimas colunas comparam a mesma hora do mapa em ')}${txt}. ${t('Las primeras muestran el extremo de cada serie horaria y cuándo se alcanzó por primera vez.','The first columns show the first occurrence of each hourly extreme.','As primeiras mostram quando cada extremo horário foi atingido pela primeira vez.')}</p>
 ${table([control,title+' · '+ex,title+' · '+now,'06:00 · '+ex,'06:00 · '+now],items)}
 ${download('cambios_modelo',t('Comparar los cuatro parámetros','Compare all four parameters','Comparar os quatro parâmetros'))}
 <h4>${t('Cómo interpretar las diferencias','Interpreting the changes','Como interpretar as diferenças')}</h4>
 <p>${t('En Junta Molina, el máximo simulado de manganeso total pasó de 61,9 a 43,8 mg/L. La muestra del 20 de diciembre a las 10:06 registró 95,25 mg/L. Incluso el máximo de la nueva mediana queda por debajo de esa medición. La banda ampliada cubre 132 de 145 muestras de manganeso en cuatro estaciones. Estas mismas muestras se usaron en el ajuste.','The simulated peak at Junta Molina changed from 61.9 to 43.8 mg/L. Even this peak falls short of the 95.25 mg/L measurement on December 20 at 10:06. The adjusted band covers 132 of 145 manganese samples from four sites, also used for fitting.','Em Junta Molina o máximo simulado mudou de 61,9 para 43,8 mg/L, abaixo dos 95,25 mg/L medidos em 20 de dezembro às 10:06. A faixa abrange 132 de 145 amostras em quatro pontos, também usadas no ajuste.')}</p>
 <p>${t('El aporte acumulado de manganeso a la desembocadura sobre el nivel inicial pasó de 55,08 a 41,64 toneladas. El intervalo de las simulaciones va de 9,4 a 396,4 toneladas. La visualización aplica a cada grilla marina de Jorge Álvarez Ossandón la razón de masas acumuladas calculada antes del ajuste. Conserva las corrientes de OpenDrift.','The estimated excess manganese reaching the mouth changed from 55.08 to 41.64 tonnes, with a 9.4–396.4 tonne interval. Each grid from Jorge Álvarez Ossandón uses the original cumulative mass ratio before rescaling. OpenDrift currents are unchanged.','O aporte acumulado acima do nível inicial mudou de 55,08 para 41,64 toneladas, com intervalo de 9,4 a 396,4. A grade de Jorge Álvarez Ossandón usa a razão de massas acumuladas anterior ao ajuste, preservando as correntes do OpenDrift.')}</p>
 <h4>${t('Mediciones incorporadas','Additional measurements','Medições incorporadas')}</h4>
 <p>${t('Se mantienen los 1.493 registros de la serie principal. El panel añade 25 muestras de la DGA, cuatro de San Enrique y 20 lecturas preliminares de Los Almendros hasta las 16:44 del 22 de diciembre. Se presentan por separado para contrastar el modelo. No se usaron para recalibrarlo ni para prolongar la simulación.','The original 1,493 records are unchanged. The panel adds 25 DGA samples, four from San Enrique and 20 preliminary readings through December 22 at 16:44. They are provided for comparison and were not used to refit or extend the model.','Os 1.493 registros originais foram mantidos. Adicionamos 25 amostras da DGA, quatro de San Enrique e 20 leituras até 22 de dezembro às 16:44. São dados para comparação, sem recalibrar nem estender o modelo.')}</p>
 <hr><div class="nn-preview prev"><strong>2026.12.23.8</strong><span>23/12/2026 · 01:31 · Santiago (UTC−3)</span></div>
 <p>${t('Las fichas pasaron a mostrar máximos horarios, ambos extremos del pH y la hora del evento. Los ensayos de igual duración se conservaron como comparación complementaria.','Species cards switched to hourly peaks, pH extremes and event times. Duration-matched tests remain a separate comparison.','As fichas passaram a mostrar máximos horários, extremos de pH e horários. Os ensaios com duração equivalente são complementares.')} <a href="https://github.com/miguelcarcamov/mapocho_sim/tree/dc9cbce6" target="_blank" rel="noopener">dc9cbce6 ↗</a></p>`
}
window.verNovedades=p=>{
 param=p;
 const qc=$('#ph-revision');
 qc.hidden=p!=='ph';
 if(!qc.hidden){
  const heading=t('Dos muestras de pH en revisión','Two pH samples under review','Duas amostras de pH em revisão');
  const doc=t('Documento','Document','Documento');
  const items=D.ph_revision.map(r=>[r.lugar,when(r.t),fmt(r.valor),'<a href="https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536" target="_blank" rel="noopener noreferrer">'+doc+' '+r.documento+' ↗</a>',r.informe]);
  expand('ph-revision',heading,'<p>'+t('Los informes dan valores distintos para el mismo punto y la misma hora. Hasta aclarar la diferencia, se excluyen ambas muestras del mapa, los gráficos y las estadísticas.','Reports give different values at the same site and time. Both samples are excluded from the map, charts and statistics pending clarification.','Os relatórios apresentam valores diferentes no mesmo local e horário. As duas amostras ficam fora do mapa, dos gráficos e das estatísticas até o esclarecimento.')+'</p>'+table([t('Punto','Site','Ponto'),t('Hora de Chile · 2026','Chile time · 2026','Hora do Chile · 2026'),'pH','SMA',t('Informe de ensayo','Test report','Laudo')],items)+download('ph_revision',heading));
  const cols=Array.from(qc.querySelectorAll('th'),x=>x.textContent);
  for(const tr of qc.querySelectorAll('tbody tr'))Array.from(tr.children).forEach((cell,i)=>cell.dataset.fieldName=cols[i]);
 }
 const title=t('Muestras de agua','Water samples','Amostras de água');
 const title2=t('Canales de riego','Irrigation canals','Canais de irrigação');
 const blocks=t('Ríos y esteros','Rivers and streams','Rios e córregos');
 const head=label()[param];
 const suffix=t('El guion indica que el informe no incluye ese resultado.','A dash means the result is unavailable.','O traço indica resultado indisponível.');
 expand('lab-extra',title+' · '+head+' · '+t('29 muestras adicionales','29 additional samples','29 amostras adicionais'),`<h4>San Enrique · 17–20 ${t('dic','Dec','dez')} 2026</h4>${measures(D.muestras_enrique)}<p>${suffix}</p><h4>${title2} · DGA</h4><p>${note()}</p>${measures(channels)}<h4>${blocks} · DGA</h4>${measures(river)}${download('dga_parametros','DGA')+download('san_enrique','San Enrique')}`);
 expand('lab-canales',t('Mediciones en 12 puntos de riego','Measurements at 12 irrigation sites','Medições em 12 pontos de irrigação')+' · '+head,`<p>${note()}</p>${measures(channels)}${download('canales_dga',title2)}`);
 expand('lab-fuentes',t('Informes de agua y archivos de datos','Water reports and data files','Relatórios e dados da água'),`<p><a href="${dgaLink}" target="_blank" rel="noopener">Laboratorio Ambiental DGA ↗</a></p><div class="nn-links">${docs.map(source).join(' ')} <a target="_blank" rel="noopener" href="https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536">SMA · MP-016-2026 ↗</a></div>${download('dga_parametros','DGA · 999')+download('san_enrique','San Enrique')+download('dga_lecturas','Los Almendros')}`);
 $('#actual-limit').textContent=t('La DGA tomó muestras en 12 puntos de riego el 7 y el 9 de diciembre. Los demás tramos se simulan suponiendo la toma abierta. La deriva marina carece de muestras locales para comprobar el cálculo.','The DGA sampled 12 irrigation sites on December 7 and 9. Modeled reaches assume an open intake. The marine model lacks local verification samples.','A DGA coletou amostras em 12 pontos de irrigação em 7 e 9 de dezembro. A simulação supõe captação aberta. Faltam amostras locais para verificar a deriva marinha.');
 const report=$('#monitoreo-22');
 if(report)report.innerHTML='<b>22/12/2026 · </b>'+t('El Ministerio del Medio Ambiente y el SBAP iniciaron el monitoreo de ecosistemas en Junta Molina. El Club de Golf Los Leones informó la muerte de cisnes, patos y peces en su laguna. El reporte no establece la causa.','Environmental monitoring began at Junta Molina. Club de Golf Los Leones reported dead swans, ducks and fish in its lagoon. The report does not establish the cause.','O monitoramento ambiental começou em Junta Molina. O Club de Golf Los Leones relatou mortes de cisnes, patos e peixes em sua lagoa. O relato não estabelece a causa.')+' <a target="_blank" rel="noopener" href="https://mma.gob.cl/comienzan-monitoreos-intensivos-en-la-cuenca-del-rio-mapocho-tras-las-descargas-de-los-bronces-de-anglo-american/">MMA ↗</a> · <a target="_blank" rel="noopener" href="https://www.cooperativa.cl/noticias/pais/medioambiente/contaminacion/club-de-golf-los-leones-reporta-muerte-de-cisnes-patos-y-peces-tras/2026-12-22/233607.html">Cooperativa ↗</a>';
 window.muestraCanal();history()
};
window.resumenRec=(p,point)=>{
 const el=$('#lab-rec'),q=D.recuperacion.find(r=>r.punto===point);
 el.hidden=p!=='mn'||!q;
 if(!el.hidden)el.innerHTML=`<b>${t('Inicio de la proyección','Projection starts','Início da projeção')} · 22/12/2026 · 06:00</b> · ${fmt(q.mn_inicial)} mg/L. ${t('Es la mediana del modelo en ese punto. Las lecturas posteriores de pH y conductividad no miden manganeso.','This is the modeled median at this site. Later pH and conductivity readings do not measure manganese.','É a mediana simulada no local. Leituras posteriores de pH e condutividade não medem manganês.')}`
};
})();

