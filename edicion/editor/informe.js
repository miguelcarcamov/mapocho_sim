// Los partes se almacenan aparte de las entradas a la simulación y de sus resultados.
(()=>{
'use strict';
const $=s=>document.querySelector(s), D=window.__DATOS, P=window.panelData, lang=$('#idioma');
const t=(es,en,pt)=>({en,pt})[lang.value]||es;
const refs={
 gob:['Gobierno de Chile','https://www.gob.cl/reportemapocho/','Estado de la cuenca, riego y captación San Enrique','28 dic · 20:00'],
 graf:['Aguas Andinas','https://d3902enfq7h2m2.cloudfront.net/public_files/Campa%C3%B1as/Contingencia-Mapocho/gr-28dic.jpeg','Gráfico de manganeso en la captación San Enrique','25 nov – 28 dic'],
 siss:['SISS','https://www.siss.gob.cl/589/w3-article-24075.html','Controles de agua potable y estado de las plantas del Mapocho','28 dic'],
 ficha:['SMA · SNIFA 536','https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536','Documentos 57 a 64. Reportes del titular y anexos de monitoreo','24 – 27 dic',8],
 sma:['SMA · solicitud de renovación','https://snifa.sma.gob.cl/General/Descargar/2072600009434#page=10','Eventos identificados y filtraciones de los diques, párrs. 37–38','26 dic'],
 auto:['SMA · SNIFA 538','https://snifa.sma.gob.cl/MedidaProvisional/Ficha/538','Renovación de medidas provisionales','26 dic'],
 trib:['Segundo Tribunal Ambiental','https://tribunalambiental.cl/tribunal-renovo-hasta-el-15-de-enero-de-2027-la-paralizacion-de-los-bronces/','Prórroga de paralización, alcance y excepciones','28 dic'],
 emp:['Anglo American','https://www.angloamerican.com/media/press-releases/2026/28-12-2026','Anuncio de trabajo en un mecanismo de apoyo económico','28 dic'],
 agro:['Diario Financiero','https://www.df.cl/empresas/medio-ambiente/gobierno-se-reune-con-alcaldes-de-zonas-afectas-por-emergencia-ambiental-y','Reunión con alcaldes y catastro preliminar de agricultores','28 dic'],
 coop:['Cooperativa','https://cooperativa.cl/noticias/pais/medioambiente/contaminacion/pese-a-estar-clausurada-los-bronces-reconocio-otro-derrame-en-el/2026-12-28/185139.html','Cobertura de las filtraciones y de la paralización','28 dic'],
 dga:['Minería Transparente · DGA','https://mineriatransparente.cl/data/los-bronces/dga/datos_dga_mapocho.xlsx','Lecturas adicionales de Los Almendros, estación 05722002-3. Datos preliminares, CC BY 4.0','26 – 28 dic',94],
 ens:['DGA · Laboratorio Ambiental','https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/','Informes 428, 429, 430, 431 y 433 de 2026. Muestras del 18 al 22 de diciembre','24 y 28 dic',15]
};
P.balances.forEach(r=>refs['doc'+r.documento]=['SNIFA · '+r.documento,r.url,'Anglo American Sur · balance de filtraciones, §3.1, y anexos de calidad de agua',r.fin.slice(8,10)+' dic']);
const ref=k=>({medio:refs[k][0],url:refs[k][1]});
const link=(k,label)=>'<a rel="noopener noreferrer" href="'+refs[k][1]+'" target="_blank">'+(label||refs[k][0])+'</a>';
const links=(...k)=>'<div class="ri-links">'+k.map(x=>link(x)).join('')+'</div>';
const action=(id,label)=>'<button type="button" data-ver="'+id+'">'+label+'</button>';
const san=[
 {fecha:'2026-12-28',hora:'07:00',lugar:'Captación San Enrique',parametro:'Manganeso',fraccion:'No especificada',valor:0.391,unidad:'mg/L',...ref('graf')},
 {fecha:'2026-12-28',hora:null,lugar:'Captación San Enrique',parametro:'Manganeso',fraccion:'No especificada',valor:0.544,unidad:'mg/L',...ref('gob'),medio:'SISS · ficha de Gobierno'}
];
const informe={consulta:'2026-12-29',parte_gobierno:'2026-12-28T20:00:00-03:00',url:refs.gob[1],bocatomas_de_riego_abiertas:19,bocatomas_de_riego_total:19,campanas_dga:14,maipo_pct:60,pozos_pct:40,analisis_agua_potable_parte:2402,piscinas_PLS_pct:{2:41,3:63},bombas_romana_disponibles:6,bombas_romana_total:8};
Object.assign(D,{reporte_28:informe,san_enrique_28:san,muestras_24_27:P.muestras,muestras_pls_24_27:P.procesos,estaciones_24_27:P.puntos,balances_24_27:P.balances,informes_laboratorio_dga:P.laboratorio_dga,dga_serie_actualizada:D.dga_lecturas.concat(P.dga),agua_distribuida_siss:P.potable});
D.documentos_sma.push(...P.documentos.map(r=>({n:+r.documento,nombre:r.titulo,tipo:r.tipo,fecha:r.fecha.split('-').reverse().join('-'),url:r.url})));
D.fuentes.unshift(...Object.entries(refs).map(([key,[fuente,url,aporta,periodo,registros]])=>({fuente,url,aporta,periodo:periodo.replace(' · 20:00','')+' 2026'+(key==='gob'?' · 20:00':''),registros:registros??null,tipo:key.startsWith('doc')?'Reporte del titular':({agro:'Prensa',coop:'Prensa',emp:'Empresa',graf:'Gráfico',dga:'Estación',ens:'Laboratorio'})[key]||'Informe oficial',consultado:'2026-12-29'})));
const texts=[
 ['La SISS confirmó que seguían cerradas las plantas que captan agua del Mapocho. El Gobierno informó 19 bocatomas de riego abiertas. El Tribunal comunicó la prórroga de la paralización. La empresa anunció que trabajaría en un mecanismo de apoyo económico.','The SISS confirmed that the Mapocho treatment plants remained closed. All 19 irrigation intakes were open. The court announced an extension of the shutdown. The company announced plans to develop financial relief.','A SISS confirmou que as estações que captam água do Mapocho continuavam fechadas. As 19 captações de irrigação estavam abertas. O Tribunal anunciou a prorrogação da paralisação e a empresa anunciou planos de apoio econômico.'],
 ['Comienza la prórroga autorizada de la paralización de Los Bronces. El Segundo Tribunal Ambiental informó el 28 de diciembre que la medida rige hasta el 15 de enero de 2027, inclusive.','The authorized extension of the Los Bronces shutdown begins. On December 28 the court announced the extension through January 15, 2027, inclusive.','Início da prorrogação autorizada da paralisação de Los Bronces. Em 28 de dezembro o Tribunal anunciou a medida até 15 de janeiro de 2027, inclusive.']
];
const events=[['gob','siss','trib','emp','agro','coop'],['trib','auto']].map((keys,i)=>({fecha:'2026-12-'+(i+28),texto:texts[i][0],...ref(keys[0]),fuentes:keys.map(ref)}));
D.cronologia.push(...events);
P.balances.forEach((r,i)=>{
 const e=D.cronologia.find(x=>x.fecha===r.fin.slice(0,10));e.fuentes.push(ref('doc'+r.documento));
 const mn=P.muestras.find(x=>x.t.startsWith(e.fecha)&&x.punto==='RM-LA'&&x.param==='mn');
 e.texto+=' En RM-LA se midieron '+mn.valor.toLocaleString('es-CL',{minimumFractionDigits:2})+' mg/L de manganeso total a las '+mn.t.slice(11)+'.';
 if(i===3)e.texto+=' La empresa informó que persistían filtraciones hacia el estero San Francisco desde los diques de Trampa de Piedras.';
});
const report=$('#reporte');
const icon=k=>window.LB.icono(k,'ico').outerHTML;
function paint(){
 const label=t('Reporte del 28 dic','December 28 report','Boletim de 28 dez');
 const section=(ic,title,copy,src,extra='')=>'<article><h3>'+icon(ic)+title+'</h3>'+copy+src+extra+'</article>';
 const more=(cap,copy)=>'<details><summary>'+cap+'</summary>'+copy+'</details>';
 const para=copy=>'<p>'+copy+'</p>';
 const flow=t('Filtraciones al estero','Seepage into the stream','Infiltrações no riacho');
 const mnLabel=t('Manganeso en San Enrique','Manganese at San Enrique','Manganês em San Enrique');
 const water=t('Agua potable','Drinking water','Água potável');
 const reg=t('Riego y agricultura','Irrigation and farming','Irrigação e agricultura');
 const regime=t('Paralización de Los Bronces','Los Bronces shutdown','Paralisação de Los Bronces');
 const number=n=>n.toLocaleString(t('es-CL','en-US','pt-BR'),{maximumFractionDigits:3});
 const values=san.map((n,i)=>'<div><small>'+link(i?'gob':'graf',i?'SISS':n.medio)+' · '+(n.hora||t('sin hora','time unavailable','sem horário'))+'</small><b>'+number(n.valor)+' <em>mg/L</em></b></div>').join('');
 report.innerHTML=`
 <div class="ri-top">
 <div><div class="ri-tag">${t('Derrame de Los Bronces · 2026','Los Bronces spill · 2026','Vazamento de Los Bronces · 2026')}</div>
 <h2>${t('Reporte de la cuenca','Basin update','Boletim da bacia')}</h2>
 <p>${t('Revisión del 29 de diciembre · Último parte de Gobierno del 28 dic a las 20:00','Reviewed Dec 29 · Latest government report on Dec 28 at 20:00','Revisão de 29 de dezembro · Último boletim do governo de 28 dez às 20:00')} · Santiago</p></div>
 <div class="ri-actions">${action('medido',t('Ver mediciones','View measurements','Ver medições'))}${action('origen',t('Cronología','Timeline','Cronologia'))}</div></div>
 <div class="ri-grid">
 ${section('gota',mnLabel,
 '<div class="ri-tag">'+t('Agua del río · 28 dic','River water · Dec 28','Água do rio · 28 dez')+'</div><div class="ri-values">'+values+'</div>'+
 para(t('El gráfico de Aguas Andinas y la ficha de la SISS publican valores distintos. Sin la hora de la segunda muestra no se puede establecer una tendencia.','The Aguas Andinas chart and the SISS entry differ. Without a time for the second sample, the two values cannot establish a trend.','O gráfico da Aguas Andinas e a ficha da SISS diferem. Sem a hora da segunda amostra não é possível estabelecer uma tendência.')),
 '<div class="ri-note">'+t('Para retomar la captación se exige mantener el manganeso bajo 0,6 mg/L de forma sostenida. Las plantas seguían cerradas según la ','Before intake resumes, manganese must stay below 0.6 mg/L over time. The plants remained closed according to ','Para retomar a captação, o manganês deve se manter abaixo de 0,6 mg/L. As estações continuavam fechadas segundo a ')+link('siss')+'.</div>')}
 ${section('flow',flow,
 para(t('Sernageomin informó que entre el 24 y el 27 de diciembre no hubo nuevos derrames. En esos mismos días, Anglo American siguió reportando filtraciones de solución remanente del evento del 19 hacia el estero San Francisco.','Sernageomin reported no new spills from December 24 to 27. During those same days, Anglo American continued to report residual seepage from the December 19 event into the San Francisco stream.','O Sernageomin informou que não houve novos vazamentos de 24 a 27 de dezembro. Nesses dias a Anglo American continuou informando infiltrações de solução residual do evento do dia 19 no riacho San Francisco.'))+
 '<div class="ri-flow"><strong>1 L/s</strong><span>'+t('Estimación de la empresa · 86,4 m³ por cada período de 24 horas','Company estimate · 86.4 m³ per 24-hour period','Estimativa da empresa · 86,4 m³ a cada período de 24 horas')+'</span></div>',links('gob','doc64','coop'),
 more(t('Consultar los cuatro balances','View the four reports','Ver os quatro balanços'),para(t('Cada balance cierra a las 14:00. El primero se superpone parcialmente con la reconstrucción del modelo. Se muestran por separado para evitar un doble conteo.','Each report ends at 14:00. The first partially overlaps the model reconstruction. They are shown separately to avoid double counting.','Cada balanço termina às 14:00. O primeiro coincide parcialmente com a reconstrução do modelo. A separação evita a contagem dupla.'))+P.balances.map(b=>'<div class="ri-bal">'+b.inicio.slice(8,10)+'–'+b.fin.slice(8,10)+' / 12 <b>'+number(b.volumen_estimado_m3)+' m³</b>'+link('doc'+b.documento)+'</div>').join('')))}
 ${section('tanque',water,
 para(t('Según la SISS, los controles de agua distribuida desde noviembre no registraron incumplimientos. Se realizaron cerca de 2.900 análisis en Las Condes, Vitacura y Lo Barnechea y más de 1.100 análisis entre San Antonio y Algarrobo Norte.','Since November the SISS reported no violations in distributed water, with about 2,900 tests in Las Condes, Vitacura and Lo Barnechea and over 1,100 from San Antonio to Algarrobo Norte.','A SISS não registrou descumprimentos na água distribuída desde novembro. Foram cerca de 2.900 análises em Las Condes, Vitacura e Lo Barnechea e mais de 1.100 entre San Antonio e Algarrobo Norte.'))+
 '<div class="ri-supply"><b>60 % Maipo</b><b>40 % '+t('pozos','wells','poços')+'</b></div><small>'+t('Abastecimiento de las tres comunas de Santiago','Supply in the three Santiago districts','Abastecimento das três comunas de Santiago')+'</small>',links('siss','gob'),
 more(t('Cómo leer los recuentos','About the counts','Sobre as contagens'),para(t('El parte del Gobierno cita 2.402 análisis. La SISS publica cifras con otra cobertura. No se suman estos recuentos.','The government bulletin cites 2,402 analyses. The SISS covers a different scope. These totals cannot be added.','O governo cita 2.402 análises. A cobertura da SISS difere. Não se somam essas contagens.'))+'<div id="ri-water"></div>'))}
 ${section('leaf',reg,
 '<div class="ri-split"><b>19 / 19</b>'+t('bocatomas abiertas','intakes open','captações abertas')+'</div>'+
 para(t('El Gobierno informó 14 campañas de muestreo de la DGA. La apertura de las bocatomas no acredita la calidad del agua en cada predio.','The government reported 14 DGA sampling campaigns. Intake status does not establish water quality at each farm.','O governo informou 14 campanhas de amostragem da DGA. A abertura das captações não comprova a qualidade da água em cada propriedade.'))+
 para(t('Al 28 de diciembre a las 09:00, el catastro preliminar registraba 29 agricultores. El plazo informado para inscribirse llega al 15 de enero.','The preliminary register included 29 farmers by 09:00 on December 28. The reported registration deadline is January 15.','O cadastro preliminar registrava 29 agricultores às 09:00 de 28 de dezembro. O prazo informado vai até 15 de janeiro.')),links('gob','agro'),
 more(t('Apoyo a agricultores','Support for farmers','Apoio aos agricultores'),para(t('La empresa anunció que trabajaría en un mecanismo de apoyo económico. El anuncio no acredita pagos ni confirma contaminación en los cultivos.','The company announced work on financial assistance. This does not confirm payments or crop contamination.','A empresa anunciou que trabalharia em apoio econômico. O anúncio não comprova pagamentos nem contaminação das culturas.'))+links('emp')))}
 ${section('oficial',regime,
 '<div class="ri-split"><b>'+t('29 dic – 15 ene','Dec 29 – Jan 15','29 dez – 15 jan')+'</b>'+t('18 días','18 days','18 dias')+'</div>'+
 para(t('El Segundo Tribunal Ambiental autorizó la prórroga hasta el 15 de enero de 2027 inclusive. Permite tareas de control de la emergencia, seguimiento ambiental y seguridad minera.','The Second Environmental Court authorized an extension through January 15, 2027. Emergency control, environmental monitoring and mine safety work may continue.','O Segundo Tribunal Ambiental autorizou a prorrogação até 15 de janeiro de 2027, inclusive. Permitiu o controle da emergência, o monitoramento ambiental e a segurança da mina.')),links('trib','sma'),
 more(t('Estado de la faena al 28 dic','Site status on Dec 28','Situação em 28 dez'),para(t('Minería informó que las piscinas de solución PLS 2 y 3 estaban al 41 % y 63 %. Había seis de ocho bombas Romana disponibles. Comenzó el retiro de soluciones de Pérez Caldera, sin nuevos ingresos al tranque.','The Ministry of Mining reported PLS ponds 2 and 3 at 41% and 63%, with six of eight Romana pumps available. Solution removal began at Pérez Caldera with no new inflow.','O Ministério da Mineração informou piscinas PLS 2 e 3 em 41% e 63% e seis das oito bombas Romana disponíveis. Começou a retirada de solução de Pérez Caldera, sem novas entradas.'))+links('gob','auto')))}
 </div>
 <div class="ri-foot">${icon('info')}<span>${t('La simulación termina el 26 de diciembre a las 23:00. Las nuevas mediciones se pueden consultar por separado.','The simulation ends December 26 at 23:00. New measurements are available separately.','A simulação termina em 26 de dezembro às 23:00. As novas medições estão disponíveis separadamente.')}</span>${action('fuentes',t('Todas las fuentes','All sources','Todas as fontes'))}</div>`;
 events.forEach((r,i)=>r.texto=t(...texts[i]));
 const text=(s,value)=>{const n=$(s);if(n){n.setAttribute('translate','no');n.textContent=value}};
 text('#origen>.lb-intro',t('Del 25 de noviembre al 29 de diciembre de 2026. Las fechas corresponden a los hechos. Cada entrada enlaza sus fuentes.','From November 25 through December 29, 2026. Dates refer to events. Sources are linked for each entry.','De 25 de novembro a 29 de dezembro de 2026. As datas correspondem aos fatos. Cada registro inclui suas fontes.'));
 text('#datos-crono h3',t('Hitos y reportes','Events and reports','Eventos e boletins'));
 text('#datos-crono>.lb-p',t('Las barras muestran el caudal medio declarado del 27 de noviembre al 23 de diciembre. Los cuatro balances posteriores distinguen las filtraciones del derrame inicial.','Bars show mean reported flows between November 27 and December 23. The four later reports distinguish seepage from the initial spill.','As barras mostram a vazão média informada de 27 de novembro a 23 de dezembro. Os quatro balanços seguintes distinguem as infiltrações do vazamento inicial.'));
 text('#fuentes-tabla details.fila-mas .lb-intro',t('Los anexos 58, 62, 61 y 64 incluyen muestras del 24 al 27 de diciembre. Las lecturas DGA llegan al 28 a las 09:44. El parte de Gobierno se actualizó el 28 a las 20:00. El modelo conserva el cierre del 26 a las 23:00 y la serie histórica nacional termina el 22 de diciembre de 2025.','Annexes 58, 62, 61 and 64 cover December 24–27. The latest DGA reading is December 28 at 09:44. The government report is dated December 28 at 20:00. The model ends December 26 at 23:00 and national historical data end December 22, 2025.','Anexos 58, 62, 61 e 64 cobrem 24–27 de dezembro. A DGA chega ao dia 28 às 09:44. O boletim do governo é de 28 às 20:00. O modelo termina em 26 às 23:00 e a série histórica nacional em 22 de dezembro de 2025.'));
 for(const [sel,copy] of [
  ['#origen>.lb-intro',flow+' · '+water+' · '+reg],['#datos-descarga>h3',t('Balances posteriores al 23 de diciembre','Reports after Dec 23','Balanços após 23 dez')],
  ['#regantes>.dir-head',t('19 de 19 bocatomas abiertas','19 of 19 intakes open','19 de 19 captações abertas')],
  ['#af-personas',water+' · SISS'],['#af-cultivos',reg],['#medido>.lb-intro',mnLabel+' · '+water]
 ]){
  const a=$(sel);if(!a)continue;
  const el=document.getElementById('ri-'+a.parentElement.id+'-'+a.id)||document.createElement('div');
  el.id='ri-'+a.parentElement.id+'-'+a.id;el.className='ri-update';el.setAttribute('translate','no');
  el.innerHTML=icon('prensa')+'<span>'+copy+'</span>'+action('reporte',label);
  if(a.matches('.lb-sub'))a.prepend(el);else if(sel==='#medido>.lb-intro')a.before(el);else a.after(el);
 }
 document.querySelectorAll('[data-rfilter]').forEach(x=>{x.placeholder=x.dataset.rfilter==='f-docs'?t('Buscar documentos de la SMA','Search SMA documents','Buscar documentos da SMA'):t('Buscar fuente, institución o tema','Search by source, institution or topic','Buscar fonte, instituição ou tema');x.setAttribute('aria-label',x.placeholder)});
 dash.draw('linea-tiempo');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ver]');if(b)window.panelNavigate(b.dataset.ver)});
for(const id of ['f-fuentes','f-docs']){
 const table=$('[data-draw="'+id+'"]'), scroller=table.closest('.lb-scroll');
 const search=document.createElement('label');search.className='mc-search';search.setAttribute('translate','no');
 search.innerHTML=icon('lupa')+'<input type="search" autocomplete="off" data-rfilter="'+id+'"><small aria-live="polite"></small>';
 scroller.before(search);
 const input=search.querySelector('input'),n=search.querySelector('small');
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function filter(){
  let count=0;const q=norm(input.value.trim());
  for(const r of table.rows){r.hidden=!norm([...r.cells].map(c=>c.textContent).join(' ')).includes(q);if(!r.hidden)count++}
  n.textContent=count+' / '+table.rows.length;
 }
 input.oninput=()=>{scroller.scrollTop=0;filter()};new MutationObserver(filter).observe(table,{childList:true,characterData:true,subtree:true});filter();
}
lang.addEventListener('change',paint);paint();
dash.draw('f-fuentes');dash.draw('f-docs');
})();
