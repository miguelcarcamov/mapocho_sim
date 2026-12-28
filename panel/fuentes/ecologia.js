// Inventarios históricos, agua simulada y escenarios de recuperación.
(()=>{
'use strict';
const $=s=>document.querySelector(s), lang=$('#idioma'), D=window.__DATOS, {taxa,stations,refs}=window.BIO;
let lc='es-CL';
const t=(es,en,pt)=>({es,en,pt})[lang.value]||es, n=(x,d=3)=>Number(x).toLocaleString(lc,{maximumFractionDigits:d});
const day=86400000, parse=s=>Date.parse(s.replace(' ','T')+(s.length===10?'T00:00':'')+'Z');
const fmt=(ms,long=false)=>new Date(ms).toLocaleDateString(lc,{day:'numeric',month:long?'long':'short',year:long?'numeric':undefined,timeZone:'UTC'});
const opt=(id,text,val)=>`<option value="${id}" ${String(val)===String(id)?'selected':''}>${text}</option>`;
const link=([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
const namePt=p=>({'SF-VTO':'Túnel Ortiga','SF-PMS':'Paso Marchant','SF-AYL':'Yerba Loca','RM-LA':'Junta Molina'})[p];
let point='RM-LA';
const txt=(s,v)=>$(s).textContent=v;
let offset=0,scenario=1,chem='mn',readDay=null;
const names=()=>({mn:t('Manganeso','Manganese','Manganês'),cu:t('Cobre','Copper','Cobre'),so4:t('Sulfato','Sulfate','Sulfato'),ph:'pH',fe:t('Hierro','Iron','Ferro'),ce:t('Conductividad','Conductivity','Condutividade')});
const unit=p=>p==='ph'?'':p==='ce'?' µS/cm':' mg/L', conc=(v,p=chem)=>Number.isFinite(v)?n(v,p==='ph'?2:3)+unit(p):'—';
const full=d=>new Date(d+'T00:00Z').toLocaleDateString(lc,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).replaceAll(' de ',' ').replaceAll('.','');
const labName=p=>names()[p]+(['mn','cu','fe'].includes(p)?' total':'');
const modelTitle=()=>t('Proyección sin nuevas descargas','Projection with no new discharges','Projeção sem novos despejos');
let projection=false, picked=null;
// Fin de la simulación (partida de la proyección) y cese del 4.º episodio: salen de los datos (recalcular.py, cortes).
const firstSpill='2026-11-25', simEnd=D.cortes[0].fin_mapa, stop=D.cortes[0].cese_principal, lastDate=simEnd.slice(0,10);
const longDate=s=>new Date(s.slice(0,10)+'T00:00Z').toLocaleDateString(lc,{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
function evidence(key){
 const rows=D.mediciones.filter(r=>r.punto===point&&r.param===key&&Number.isFinite(r.valor)).sort((a,b)=>a.t.localeCompare(b.t));
 const pre=rows.filter(r=>r.t<firstSpill),post=rows.filter(r=>r.t>=firstSpill);
 const [lo,hi]=d3.extent(pre,r=>r.valor),mid=d3.median(pre,r=>r.valor);
 const worst=(key==='ph'?d3.least:d3.greatest)(post,r=>r.valor);
 const status=r=>!r?'na':r.t<firstSpill?'pre':r.valor>hi?'high':key==='ph'&&r.valor<lo?'low':'in';
 return {rows,pre,lo,hi,mid,worst,latest:rows.at(-1),status};
}
function recovery(){
 window.resumenRec?.(chem,point);
 if(chem!=='mn')projection=false;
 const m=evidence(chem),ph=chem==='ph',dayOf=r=>r.t.slice(0,10);
 const labels={pre:t('Antes del derrame','Before the spill','Antes do derramamento'),high:t('Sobre el rango previo','Above the previous range','Acima da faixa anterior'),low:t('Por debajo del rango previo','Below the previous range','Abaixo da faixa anterior'),in:ph?t('Dentro del rango previo','Within the previous range','Dentro da faixa anterior'):t('Dentro o por debajo del rango previo','Within or below the prior range','Dentro ou abaixo da faixa anterior'),na:t('Sin muestra','No sample','Sem amostra')};
 const first=dayOf(m.pre[0]), days=d3.range((parse(lastDate)-parse(first))/day+1).map(i=>new Date(parse(first)+i*day).toISOString().slice(0,10)),last=days.length-1;
 const groups=days.map(d=>m.rows.filter(r=>dayOf(r)===d));
 const all=t('¿Volvió el agua a los niveles previos al derrame?','Did the water return to pre-spill levels?','A água voltou aos níveis anteriores ao derramamento?');
 const buttons=document.querySelectorAll('#duracion .chemrow button');
 for(const b of buttons){
 const p=b.dataset.chem,a=evidence(p),s=a.status(a.latest);
 b.dataset.level=s;
 const e=(D.estimacion_final||[]).find(r=>r.punto===point&&r.param===p);
 // La etiqueta sigue la última medición (evidencia directa); la estimación del modelo va aparte, con su rango.
 b.innerHTML=`<span>${names()[p]}</span><span class="rx-state">${s==='low'?t('Más ácido','More acidic','Mais ácido'):s==='high'?t('Por encima','Above','Acima'):t('En rango','In range','Na faixa')}</span><small>${t('Medido','Measured','Medido')}: ${conc(a.latest.valor,p)} · ${full(dayOf(a.latest))}</small>${e?`<small class="rx-est">${t('Estimado','Estimated','Estimado')} ${full(e.t.slice(0,10)).replace(/ \d{4}$/,"")} ${e.t.slice(11,16)}: <span class="rx-nw">${conc(e.mejor,p)} (${n(e.p05,p==='ph'?2:3)}–${n(e.p95,p==='ph'?2:3)})</span></small>`:''}`;
 }
 const headline=()=>{txt('#titulo-duracion',all);const np=m.pre.length,p0=m.pre[0].t,p1=m.pre.at(-1).t,d1=longDate(p1),d0=p0.slice(0,7)===p1.slice(0,7)?String(+p0.slice(8,10)):longDate(p0);txt('#nota-duracion',namePt(point)+' · '+t(`Última muestra de cada parámetro frente a las ${np} muestras previas al derrame, del ${d0} al ${d1}.`,`Last sample for each indicator compared with the ${np} pre-spill samples, from ${d0} to ${d1}.`,`Última amostra de cada parâmetro comparada às ${np} amostras anteriores ao derramamento, de ${d0} a ${d1}.`))};
 const mode=chem==='mn'?`<div class="rx-mode"><button data-mode="obs" aria-pressed="${!projection}">${t('Mediciones','Measurements','Medições')}</button><button data-mode="proj" aria-pressed="${projection}">${t('Proyección desde el ','Projection from ','Projeção a partir de ')+full(simEnd.slice(0,10))}</button></div>`:'';
 const switchMode=()=>document.querySelectorAll('.rx-mode button').forEach(b=>b.onclick=()=>{projection=b.dataset.mode==='proj';recovery()});
 if(projection){
 projectionView();headline();
 $('.rd').insertAdjacentHTML('afterbegin',mode);
 switchMode();return
 }
 headline();txt('[data-sub="du-meses"]',t('Por fecha','By date','Por data'));
 $('#tecnico').hidden=chem!=='mn';$('#du-anio').hidden=! (point==='RM-LA');
 const recent=dayOf(m.latest),preRange=n(m.lo)+' – '+n(m.hi)+unit(chem),stamp=r=>full(dayOf(r))+' · '+r.t.slice(11,16);
 const endNote=m.latest.t>stop?t('Hay muestras posteriores al cese informado (','Some samples were taken after the reported stop (','Há amostras posteriores ao término informado (')+full(stop.slice(0,10))+' · '+stop.slice(11,16)+').':recent<'2026-12-19'?t('La última muestra es anterior a las descargas del 19 y 20 de diciembre.','The last sample predates the 19–20 December discharges.','A última amostra é anterior aos despejos de 19 e 20 de dezembro.'):t('La última muestra se tomó antes de que terminara la descarga del 20 de diciembre a las 23:51.','The last sample was taken before the discharge ended at 23:51 on 20 December.','A última amostra foi coletada antes do fim do despejo às 23h51 de 20 de dezembro.');
 const high=ph?9:d3.max(m.rows,r=>r.valor)*1.09;
 const low=ph?Math.max(0,Math.floor(d3.min(m.rows,r=>r.valor))-.5):0;
 const y=v=>100*(high-v)/(high-low),x=i=>100*i/last;
 const detail=t('Selecciona un día en el gráfico','Pick a day on the chart','Escolha um dia no gráfico');
 const peakTitle=ph?t('pH más ácido','Lowest pH','pH mais ácido'):t('Máximo medido','Measured peak','Máximo medido');
 const recentTitle=t('Última muestra','Last sample','Última amostra');
 const noReturn=t('Recuperación sin confirmar','Recovery unconfirmed','Recuperação sem confirmação');
 const pill=(r,label)=>`<button type="button" data-sample="${r.t}"><span>${label}</span><b>${conc(r.valor)}</b><small>${stamp(r)}</small></button>`;
 const tick=[0,days.indexOf(firstSpill),11,18,25,last].filter(i=>i>=0);
 const C={pre:'#526d89',high:'#c02d3e',low:'#c02d3e',in:'#108253',na:'#566c7b'};
 $('#plazos').innerHTML=`<div class="rd rx">${mode}
 <div class="rd-controls">
 <select id="ec-point" aria-label="${t('Lugar','Site','Local')}">${D.recuperacion.slice().reverse().map(r=>opt(r.punto,namePt(r.punto),point)).join('')}</select>
 <div class="rd-nav"><button type="button" id="rd-prev" aria-label="${t('Día anterior','Previous day','Dia anterior')}">‹</button><label class="rd-pick"><b id="rd-label"></b><input id="rd-date" type="date" min="${first}" max="${lastDate}" aria-label="${t('Fecha','Date','Data')}"></label><button type="button" id="rd-next" aria-label="${t('Día siguiente','Next day','Dia seguinte')}">›</button></div>
 <select id="rx-time" aria-label="${t('Hora de la muestra','Sample time','Hora da amostra')}"></select>
 <button type="button" id="rx-last">${recentTitle} ↗</button>
 <span class="rd-source">${labName(chem)} · ${m.rows.length} ${t('muestras entregadas a la SMA','samples submitted to SMA','amostras entregues à SMA')}</span></div>
 <div class="rd-grid"><div class="rd-graph">
 <div class="rd-cap"><b>${labName(chem)}${unit(chem)?' ('+unit(chem).trim()+')':''}</b><span>${detail}</span></div>
 <div class="rd-plot" id="rd-plot">
 <div class="rx-gap" style="left:${x(days.indexOf(recent)+.5)}%"></div>
 ${d3.ticks(low,high,4).map(v=>`<div class="rd-line" style="top:${y(v)}%"><span>${n(v)}</span></div>`).join('')}
 <div class="rx-band" style="top:${y(m.hi)}%;height:${y(m.lo)-y(m.hi)}%"></div>
 <div class="rx-event" style="left:${x(days.indexOf(firstSpill))}%"><span>${t('Derrame','Spill','Derramamento')}</span></div>
 ${groups.map((a,i)=>a.map(r=>`<i class="rx-dot" style="left:${x(i)}%;top:${y(r.valor)}%;background:${C[m.status(r)]}" title="${stamp(r)} · ${conc(r.valor)}"></i>`).join('')).join('')}
 <div class="rd-marker"><i></i></div>
 <input id="rd-range" type="range" min="0" max="${last}" step="1" aria-label="${detail}"></div>
 <div class="rd-ticks">${tick.map(i=>`<button type="button" style="left:${x(i)}%" data-rday="${i}">${full(days[i])}</button>`).join('')}</div>
 <div class="rx-key">${['pre','high','in','na'].map((s,i)=>`<span style="--dot:${C[s]}">${[t('Antes','Before','Antes'),t('Fuera del rango','Out of range','Fora da faixa'),ph?t('En rango','In range','Na faixa'):t('En rango o menor','In range or lower','Na faixa ou abaixo'),labels.na][i]}</span>`).join('')}</div>
 </div><div class="rd-now" aria-live="polite"></div></div>
 <div class="rx-stats"><div><span>${t('Mediana previa','Pre-spill median','Mediana anterior')}</span><b>${conc(m.mid)}</b><small>${t('Rango','Range','Faixa')} · ${preRange}</small></div>${pill(m.worst,peakTitle)}${pill(m.latest,recentTitle)}</div>
 <div class="rx-after"><b>${noReturn}.</b> ${endNote} ${t('Se necesitan más muestras para confirmar una tendencia sostenida.','More samples are needed to confirm a sustained trend.','São necessárias mais amostras para confirmar uma tendência persistente.')}</div></div>`;
 switchMode();
 const date=$('#rd-date'),time=$('#rx-time'),range=$('#rd-range'),graph=$('#rd-plot');
 let idx;
 function go(i,exact){
 if(!Number.isFinite(i))return;
 idx=Math.max(0,Math.min(last,Math.round(i)));
 const d=days[idx],samples=groups[idx],a=samples.find(v=>v.t===exact)||samples.at(-1),status=m.status(a),b=$('.rd-now');
 picked={date:d,point,chem,at:a?.t};
 date.value=d;range.value=idx;range.setAttribute('aria-valuetext',full(d));txt('#rd-label',full(d));
 time.hidden=!a;time.disabled=samples.length<2;
 time.innerHTML=samples.map(v=>opt(v.t,v.t.slice(11,16),a?.t)).join('');
 $('#rd-prev').disabled=!idx;$('#rd-next').disabled=idx===last;
 graph.style.setProperty('--x',x(idx)+'%');graph.style.setProperty('--y',a?y(a.valor)+'%':'100%');
 graph.querySelector('.rd-marker i').hidden=!a;graph.style.setProperty('--mark',C[status]);b.dataset.level=status;
 const flag=ph&&!a&&D.ph_revision.some(q=>q.punto===point&&q.t.slice(0,10)===d);
 const msg=flag?t('Los dos informes de esta muestra indican valores distintos. Puedes verlos en Mediciones.','The reports give different results for this sample. See Measurements.','Os relatórios dão valores diferentes para esta amostra. Consulte Medições.'):!a?t('No hay una medición de este día. La última muestra disponible es del ','No reading for this date. The last available sample was taken on ','Sem medição neste dia. A última amostra é de ')+full(recent)+'.':status==='pre'?t('Esta muestra sirve como referencia antes del primer derrame, el 25 de noviembre.','This sample predates the first spill on 25 November.','Esta amostra antecede o primeiro derramamento em 25 de novembro.'):ph?t('Antes del derrame, el pH variaba entre ','Before the spill, pH ranged from ','Antes do derramamento, o pH variava entre ')+n(m.lo)+t(' y ',' to ',' e ')+n(m.hi)+'.':t('La concentración equivale a ','The concentration is ','A concentração equivale a ')+n(a.valor/m.mid,2)+t(' veces la mediana previa.',' times the pre-spill median.',' vezes a mediana anterior.');
 const drop=a&&a.t>m.worst.t&&a.valor<m.worst.valor&&!ph?t('Bajó un ','Down ','Caiu ')+n(100*(1-a.valor/m.worst.valor),1)+t(' % desde el máximo. ','% from the peak. ','% desde o máximo. '):'';
 const statusTxt=flag?t('pH en revisión','pH under review','pH em revisão'):status==='high'?t('Seguía por encima del nivel previo','Still above pre-spill levels','Ainda acima do nível anterior'):status==='low'?t('El agua seguía más ácida que antes','Water was still more acidic','A água ainda estava mais ácida'):labels[status];
 b.innerHTML=`<small>${namePt(point)} · ${a?stamp(a):full(d)}</small><h3>${statusTxt}</h3><strong>${a?conc(a.valor):'—'}</strong><p>${drop}${msg}</p><div><span>${t('Rango previo','Previous range','Faixa anterior')}</span><b>${preRange}</b></div>`;
 document.querySelectorAll('[data-sample]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.sample===a?.t))
 }
 $('#ec-point').onchange=e=>{point=e.target.value;picked=null;const el=$('[data-st="mpt"]');el.value=point;el.dispatchEvent(new Event('input',{bubbles:true}));recovery()};
 const jump=d=>go(days.indexOf(d.slice(0,10)),d);
 date.onclick=()=>{try{date.showPicker()}catch{}};
 date.oninput=()=>{if(days.includes(date.value))jump(date.value)};date.onchange=()=>days.includes(date.value)?jump(date.value):go(idx);
 time.onchange=()=>jump(time.value);range.oninput=()=>go(+range.value);
 $('#rd-prev').onclick=()=>go(idx-1);$('#rd-next').onclick=()=>go(idx+1);$('#rx-last').onclick=()=>jump(m.latest.t);
 document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>jump(b.dataset.sample));
 document.querySelectorAll('[data-rday]').forEach(b=>b.onclick=()=>go(+b.dataset.rday));
 const seek=e=>{const b=graph.getBoundingClientRect(),i=Math.max(0,Math.min(last,Math.round(last*(e.clientX-b.left)/b.width)));go(i,d3.least(groups[i],r=>Math.abs(y(r.valor)-100*(e.clientY-b.top)/b.height))?.t)};
 graph.onpointerdown=e=>{e.preventDefault();graph.setPointerCapture(e.pointerId);range.focus({preventScroll:true});seek(e)};graph.onpointermove=e=>{if(graph.hasPointerCapture(e.pointerId))seek(e)};
 if(picked?.point===point&&picked.chem===chem)jump(picked.at||picked.date);else jump(m.latest.t)
}


function projectionView(){
 const r=D.recuperacion.find(x=>x.punto===point),jm=point==='RM-LA',sim=chem==='mn',limit=.2;
 const measured=D.mediciones.filter(x=>x.punto===point&&x.param===chem&&Number.isFinite(x.valor)).sort((a,b)=>a.t.localeCompare(b.t));
 const daily=new Map(measured.map(x=>[x.t.slice(0,10),x]));
 const cal=sim?D.anual.slice(0,jm?366:91):Array.from(daily,([t,r])=>({t,...{v:r.valor,h:r.t.slice(11,16)}}));
 const max=cal.length-1;
 if(!max||max<0){$('#plazos').textContent=t('Sin serie diaria en este punto.','No daily series at this site.','Sem série diária neste ponto.');return}
 const first=cal[0].t,last=cal[max].t,truncate=k=>Math.max(0,Math.min(max,k)),nearest=d=>d3.bisectCenter(cal.map(a=>parse(a.t)),parse(d));
 let j=sim?truncate(offset):readDay?nearest(readDay):max;
 const dates=cal.map(a=>parse(a.t)),x=k=>100*(dates[k]-dates[0])/(dates[max]-dates[0]);
 const titles=jm?[t('Aporte bajo','Low release','Aporte baixo'),t('Aporte intermedio','Moderate release','Aporte intermediário'),t('Aporte alto','High release','Aporte alto')]:[t('Descenso rápido','Fast decline','Queda rápida'),t('Ritmo de diciembre','December trend','Ritmo de dezembro'),t('Descenso lento','Slow decline','Queda lenta')];
 const base=cal.map(a=>jm?a.base:r.fondo_previo);
 const series=sim?titles.map((key,i)=>cal.map((a,d)=>jm?a[['lento','medio','rapido'][i]]:r.fondo_previo+r.exceso_inicial*2**(-d/[r.vida_media_rapida_d,r.vida_media_d,r.vida_media_modelo_hi_d][i]))):[cal.map(a=>a.v)];
 const bname=jm?t('Sin el derrame','Without the spill','Sem o derramamento'):t('Nivel previo','Previous level','Nível anterior');
 const title=t('¿Cómo cambia la calidad del agua?','How does water quality change?','Como muda a qualidade da água?');
 txt('#titulo-duracion',title);
 txt('#nota-duracion',sim?t('La proyección supone que no hay nuevos vertidos desde el '+longDate(simEnd)+' a las '+simEnd.slice(11,16)+'. Para saber si el río se recuperó hacen falta nuevas muestras y estudios de la vida acuática.','The recovery projection assumes no new discharges after '+simEnd.slice(11,16)+' on '+longDate(simEnd)+'. Recovery requires confirmation from water samples and ecological surveys.','A projeção de recuperação pressupõe que não haja novos despejos após as '+simEnd.slice(11,16)+' de '+longDate(simEnd)+'. É preciso confirmar a recuperação com amostras e estudos da vida aquática.'):t('Estas son las mediciones disponibles. Para este parámetro no hay una proyección de recuperación.','These are the available measurements. No recovery projection is available for this indicator.','Estas são as medições disponíveis. Não há projeção de recuperação para este parâmetro.'));
 txt('[data-sub="du-meses"]',t('Por fecha','By date','Por data'));
 txt('#curva-detalle',t('Consultar muestras y cálculos','Samples and calculations','Amostras e cálculos'));
 $('#tecnico').hidden=!sim;$('#du-anio').hidden=!jm;
 const months=[...new Set(cal.map(a=>a.t.slice(0,7)))];
 const mon=m=>new Date(m+'-01T00:00Z').toLocaleDateString(lc,{month:'long',year:'numeric',timeZone:'UTC'});
 const high=d3.tickStep(0,Math.max(...series.flat()),4)||1,top=Math.ceil(Math.max(...series.flat())/high)*high;
 const y=v=>100*(1-v/top), line=a=>a.map((v,i)=>(i?'L':'M')+x(i).toFixed(3)+' '+y(v).toFixed(4)).join(' ');
 const guide=t('Toca o arrastra para elegir la fecha','Tap or drag to pick a date','Toque ou arraste para escolher a data');
 const prev=t('Anterior','Previous','Anterior'),next=t('Siguiente','Next','Próximo');
 const ticks=[...new Set((sim?[0,.25,.5,.75,1]:[0,.5,1]).map(f=>Math.round(max*f)))];
 const now=()=>sim?series[scenario]:series[0];
 $('#plazos').innerHTML=`<div class="rd">
 <div class="rd-controls">
 <select id="ec-point" aria-label="${t('Lugar','Location','Local')}">${D.recuperacion.slice().reverse().map(v=>opt(v.punto,namePt(v.punto),point)).join('')}</select>
 <div class="rd-nav"><button type="button" id="rd-prev" aria-label="${prev}">‹</button>
 <label class="rd-pick"><svg class="ico" aria-hidden="true"><use href="#ic-calendario"/></svg><b id="rd-label"></b><input id="rd-date" aria-label="${t('Fecha','Date','Data')}" type="date" min="${first}" max="${last}"></label>
 <button type="button" id="rd-next" aria-label="${next}">›</button></div>
 <label class="rd-month">${t('Ir a','Jump to','Ir para')} <select id="rd-month">${months.map(m=>opt(m,mon(m),'')).join('')}</select></label>
 <span class="rd-source">${sim?modelTitle():t('Muestras de la SMA','SMA samples','Amostras da SMA')}</span></div>
 ${sim?`<div class="rx-after ritmo-incierto"><b>${t('El ritmo de descenso es incierto.','The rate of decline is uncertain.','O ritmo de queda é incerto.')}</b> ${t('Se calculó con '+r.n+' días de muestras, del 8 al 18 de diciembre, y no se puede descartar que el nivel se mantuviera estable (p = '+n(r.p_valor,2)+'). El manganeso podría bajar más lento que en estas curvas o no bajar. Las fechas son orientativas.','It was estimated from '+r.n+' days of samples, December 8–18, and a stable level cannot be ruled out (p = '+n(r.p_valor,2)+'). Manganese could fall more slowly than these curves, or not at all. Dates are indicative.','Foi calculado com '+r.n+' dias de amostras, de 8 a 18 de dezembro, e não se pode descartar que o nível tenha ficado estável (p = '+n(r.p_valor,2)+'). O manganês pode cair mais devagar que nestas curvas ou não cair. As datas são indicativas.')}</div>`:''}
 <div class="rd-grid"><div class="rd-graph">
 <div class="rd-cap"><b>${labName(chem)}${unit(chem)}</b><span>${guide}</span></div>
 <div class="rd-plot" id="rd-plot">
 ${d3.ticks(0,top,4).map(v=>`<div class="rd-line" style="top:${y(v)}%"><span>${n(v)}</span></div>`).join('')}
 <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
 <div class="rd-marker"><i></i></div>
 <input type="range" min="0" max="${max}" step="1" id="rd-range" aria-label="${guide}">
 </div>
 <div class="rd-ticks">${ticks.map(i=>`<button data-rday="${i}">${full(cal[i].t)}</button>`).join('')}</div>
 ${sim?`<div class="rd-legend"><span>${t('Total estimado','Estimated total','Total estimado')}</span><span>${bname}</span><span>${t('Aporte del derrame','Spill contribution','Aporte do derramamento')}</span></div>`:''}
 </div><div class="rd-now" aria-live="polite"></div></div>
 ${sim?`<div class="rd-scenarios"><b>${jm?t('¿Cuánto manganeso liberan los sedimentos?','How much manganese do sediments release?','Quanto manganês os sedimentos liberam?'):t('Velocidad de descenso','Rate of decline','Velocidade de queda')}</b>
 <div class="rd-cards">${titles.map((a,i)=>`<button data-rsc="${i}"><span>${a}</span><strong></strong></button>`).join('')}</div></div>
 <div class="rd-irrig"></div>`:''}
 <div class="rd-note">${sim?jm?t('Para estimar cómo variaría el manganeso sin el derrame, el modelo usa los registros históricos de Los Almendros, otra estación del Mapocho.','The model estimates seasonal levels without the spill from historical records at Los Almendros, a different station on the Mapocho.','O modelo estima os níveis sem o derramamento com dados históricos de Los Almendros, outra estação do Mapocho.'):t(`Se proyectan 90 días a partir del nivel previo de este sitio y del exceso estimado el ${window.fechaFin(1)}.`,`This 90-day projection uses the local baseline and the excess on ${window.fechaFin(1)}.`,`A projeção de 90 dias usa o nível anterior do local e o excesso em ${window.fechaFin(1)}.`):t('Cada punto muestra la última muestra del día. Si eliges una fecha sin datos, se muestra la fecha de muestreo más cercana.','Dots are the last sample of each day. Dates without data snap to the nearest sample.','Cada ponto mostra a última amostra do dia. Datas sem dados levam à amostra mais próxima.')}</div></div>`;
 const graph=$('#rd-plot'),bar=$('#rd-range'),date=$('#rd-date'),month=$('#rd-month');
 function draw(){
 const a=now();
 graph.querySelector('svg').innerHTML=sim?`<path d="${line(a)} ${line(base).replace('M','L').split('L').slice(1).reverse().map(c=>'L'+c).join(' ')} Z" fill="#fce0af" opacity=".8"/><path d="${line(base)}" stroke="#148a81" stroke-dasharray="5 4"/><path d="${line(a)}" stroke="#195688"/>`:a.map((v,i)=>`<path d="M${x(i)} ${y(v)} l0 .01" stroke="#195688" stroke-linecap="round" style="stroke-width:7px"/>`).join('');
 }
 function go(k){
 if(!Number.isFinite(k))return;
 j=truncate(Math.round(k));const row=cal[j],a=now(),v=a[j],dayLabel=full(row.t);
 if(sim)offset=j;else readDay=row.t;
 bar.value=j;date.value=row.t;month.value=row.t.slice(0,7);bar.setAttribute('aria-valuetext',dayLabel);txt('#rd-label',dayLabel);
 $('#rd-prev').disabled=!j;$('#rd-next').disabled=j===max;
 graph.style.setProperty('--x',x(j)+'%');graph.style.setProperty('--y',y(v)+'%');
 const cmp=Math.max(0,j-30),up=v>a[cmp]+.0001;
 const headline=!sim?t('Muestra de las ','Sample at ','Amostra das ')+row.h:!j?t('Inicio de la proyección','Projection start','Início da projeção'):up?t('Sube el total, aunque baja el aporte del derrame','The total rises as the spill contribution falls','O total sobe, mas a parcela do derramamento cai'):t('El total baja respecto del ','Total down since ','O total cai desde ')+full(cal[cmp].t);
 const why=sim&&jm&&up?t('El nivel habitual del río sube en esta época. El cálculo mantiene el supuesto de que no hubo nuevas descargas.','The seasonal baseline rises. No new discharge is assumed.','O nível sazonal sobe. O modelo continua sem novos despejos.'):!sim?t('Última medición disponible el ','Latest sample on ','Última medição em ')+full(last):sim&&jm?t('La línea punteada cambia con las estaciones del año. La franja entre las curvas representa lo que se atribuye al derrame.','The dashed line follows the seasons. The gap between the lines represents the spill contribution.','A linha tracejada varia com as estações. A faixa entre as linhas representa a parcela do derramamento.'):t('Se mantiene fijo el nivel previo a la descarga.','The baseline stays constant.','O nível anterior permanece fixo.');
 const pair=(k,u)=>`<div><span>${k}</span><b>${conc(u)}</b></div>`;
 $('.rd-now').innerHTML=`<small>${namePt(point)} · ${dayLabel}</small><strong>${conc(v)}</strong><h3>${headline}</h3>${sim?pair(bname,base[j])+pair(t('Aporte del derrame','Spill contribution','Aporte do derramamento'),v-base[j]):pair(t('Mínimo medido','Measured minimum','Mínimo medido'),d3.min(measured,z=>z.valor))+pair(t('Máximo medido','Measured maximum','Máximo medido'),d3.max(measured,z=>z.valor))}<p>${why}</p>`;
 if(!sim)return;
 document.querySelectorAll('[data-rsc]').forEach((b,i)=>{b.setAttribute('aria-pressed',i===scenario);b.querySelector('strong').textContent=conc(series[i][j])});
 const {lo,hi}=evidence('mn');
 const level=v>hi?'high':'in',next=a.findIndex((u,i)=>i>=j&&u<=hi),back=a.findIndex((u,i)=>i>next&&u>hi);
 const msg=level==='high'?(next<0?t('No volvería al nivel previo durante el período simulado.','No return to the previous level during this period.','Não voltaria ao nível anterior no período simulado.'):t('Bajaría al nivel previo o menos el ','Would reach the previous level or lower on ','Voltaria ao nível anterior ou inferior em ')+full(cal[next].t)+'.'):t('Estaría dentro o por debajo del rango previo.','Would be within or below the previous range.','Estaria dentro ou abaixo da faixa anterior.');
 $('.rd-now').dataset.level=level;
 $('.rd-now').insertAdjacentHTML('afterbegin','<div class="rx-proj">'+msg+(next>=0&&back>next?' '+t('Volvería a superarlo el ','Would exceed it again on ','Voltaria a superá-lo em ')+full(cal[back].t)+'.':'')+'</div>');
 const below=cal.filter((_,i)=>a[i]<=limit);
 const span=below.length?full(below[0].t)+' – '+full(below.at(-1).t):t('Ningún día del período','No days in this period','Nenhum dia do período');
 $('.rd-irrig').innerHTML=`<b style="--dot:${window.ESCALA.color('mn',v,.2)}">${v<=limit?t('Dentro del límite de riego','Within irrigation limit','Dentro do limite de irrigação'):t('Sobre el límite de riego','Above irrigation limit','Acima do limite de irrigação')} · 0,20 mg/L</b><span>${t('Días dentro del límite','Days within the limit','Dias dentro do limite')} · ${span}</span><span>${t('Este límite no indica si el río se recuperó.','This limit cannot establish ecosystem recovery.','Este limite não indica se o rio se recuperou.')}</span>`;
 }
 draw();go(j);
 $('#ec-point').onchange=e=>{point=e.target.value;const sel=$('[data-st="mpt"]');sel.value=point;sel.dispatchEvent(new Event('input',{bubbles:true}));recovery()};
 $('#rd-next').onclick=()=>go(j+1);$('#rd-prev').onclick=()=>go(j-1);bar.oninput=()=>go(+bar.value);
 date.oninput=()=>{if(date.value&&date.validity.valid)go(nearest(date.value))};date.onchange=()=>go(date.value?nearest(date.value):j);
 date.onclick=()=>{try{date.showPicker()}catch{}};
 month.onchange=()=>{let a=cal.map((v,i)=>[v.t,i]).filter(([d])=>d.startsWith(month.value));go(d3.least(a,z=>Math.abs(+z[0].slice(8)-Number(cal[j].t.slice(8))))[1])};
 const seek=e=>{let b=graph.getBoundingClientRect();go(d3.bisectCenter(dates,dates[0]+(dates[max]-dates[0])*(e.clientX-b.left)/b.width))};
 graph.onpointerdown=e=>{e.preventDefault();graph.setPointerCapture(e.pointerId);bar.focus({preventScroll:true});seek(e)};
 graph.onpointermove=e=>{if(graph.hasPointerCapture(e.pointerId))seek(e)};
 document.querySelectorAll('[data-rday]').forEach(b=>b.onclick=()=>go(+b.dataset.rday));
 document.querySelectorAll('[data-rsc]').forEach(b=>b.onclick=()=>{scenario=+b.dataset.rsc;draw();go(j)})
}

$('[data-st="mpt"]').addEventListener('change',e=>{point=e.target.value;recovery()});
$('#tecnico').ontoggle=()=>{if($('#tecnico').open)window.__redibujar()};

const glyph={
 kelp:'M19 40h27M31 39c-24-14-8-17-21-29Q23 9 25 22l3 8c-5-17 3-17 1-27q11 8 6 22l-2 8c3-16 13-12 16-26q8 12-4 22L34 40M22 40l-8-9',
 shark:'M3 23Q10 15 26 15L36 4l-1 12 13 3 12-11-4 14 4 11-12-8-16 4-3 8-6-8Q8 28 3 23ZM15 20h.6M21 19l-1 5m5-5-1 5',
 shell:'M16 33C-5 15 23 0 32 8 44 0 68 17 48 33L36 40h-8ZM13 16l15 20M24 8l6 29m3-27v27M43 8l-7 29m15-21L39 35',
 star:'M32 3l6 14 18 1-14 9 5 15-15-9-16 9 5-15-13-9 18-1z',
 bird:'M5 33l12-12c5-6 11-7 18-6 6 1 6-9 14-8q6 0 7 6l6 3-8 1q-3 15-22 16l-10-2-17 5 5-5M16 27q14 2 22-8M31 33l-3 7h6m4-8 2 8h6M49 12h.6',
 fish:'M5 22Q25 0 47 17L59 9l-3 13 3 12-12-7Q25 44 5 22ZM19 14q7 7 0 15M14 20h.6M26 12l4-6 9 7M30 24l7-5',
 insect:'M32 12c-6 0-6 23 0 28 6-5 6-28 0-28M29 14C6-7-1 19 28 22 6 20 8 44 29 28M35 14C58-7 65 19 36 22 58 20 56 44 35 28M30 13l-4-8m8 8 5-8',
 plant:'M11 34C7 12 23 14 50 4c0 23-14 37-33 30M8 41Q22 26 41 15M26 26l1-9m-5 13 13-1',
 algae:'M11 35Q18 2 53 8 46 42 11 35ZM11 35 53 8M15 25l9 10m-4-18 12 16M27 12l12 16M36 9l10 13M44 8l6 7',
 invert:'M27 36a15 15 0 1 1 14-16c0 15-18 16-19 4-1-8 9-9 10-3M9 36h40q8 0 6-11l4-9m-9 10-2-8',
 mammal:'M15 29c-11 2-14-9-6-17-4 10 0 11 6 10q7-11 24-5l5-9 4 5 7-2 4 7-9 5-3 10 4 2h-9l-2-7H28l-4 6 3 2H15l3-7M51 17h.6',
 reptile:'M52 14Q48 6 42 13C34 19 19 10 16 25S2 37 5 29q1 12 12 3c11-14 21-3 27-12 15-1 18-2 8-6ZM35 15l-6-7 4-5m-6 20 5 9-4 6m13-16 4 7 9 1M48 14h.5',
 amph:'M17 26q0-10 6-12a5 5 0 0 1 9-4 5 5 0 0 1 9 4q6 3 6 12c0 16-30 16-30 0ZM16 22q-8 1-9 12h8m32-12q8 1 9 12h-8M24 24q8 6 16 0M27 12h.5m10 0h.5',
 heron:'M15 24q8-11 19-8c-5-16 14-15 15-9l13 4-15-1q-8-2-4 8 2 13-21 10L6 32l9-8ZM26 29l3 12h6m0-13 6 12h5 M44 7h.4M17 24q9 0 14-5',
 tree:'M31 41V19m0 11-9-8m9 2 7-7m-16 24h18M19 32q-14-1-9-14 1-5 9-6C22-1 41 0 44 11c14 1 16 23-4 21',
 fly:'M32 9v30m-2-25C1-6-4 22 28 20 1 22 11 38 30 24m4-10C63-6 68 22 36 20 63 22 53 38 34 24M30 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 crab:'M17 19q12-8 29 0c2 18-28 18-29 0ZM17 20C3 18 3 8 8 5l2 8 6-7q5 7-1 12m31 2C60 18 60 8 55 5l-2 8-6-7q-5 7 1 12M18 24l-9 4-3 7m17-6-7 5-1 6m30-16 9 4 3 7m-17-6 7 5 1 6M26 19h1m10 0h1'
};
const colors={shell:'#ab5842',bird:'#426da1',fish:'#087e7b',amph:'#648143',insect:'#996324',plant:'#487849',algae:'#46758a',mammal:'#885e48',reptile:'#73742e',invert:'#7c5c98'};
function icon(q){
 let k=q.g;
 if(/Garza|Huairavo|Cisne|Chorlo|Zarapito|Pitotoy|Flamenco|Playero/.test(q.c))k='heron';
 if(/Sauce|Eucalipto|Aromo|Maqui/.test(q.c))k='tree';
 if(k==='insect'&&(q.order==='Odonata'||q.s.includes('r3')))k='fly';
 if(q.s.includes('beach')||q.n==='Hyalella sp.')k='crab';
 if(q.locality&&q.g==='algae')k='kelp';
 if(q.n==='Schroederichthys chilensis')k='shark';
 if(/Jaiba|Panchote/.test(q.c))k='crab';
 if(/Estrella de mar/.test(q.c))k='star';
 if(/Erizo|Picoroco/.test(q.c))k='algae';
 return `<svg aria-hidden="true" viewBox="0 0 64 44" class="eco-icon" style="color:${colors[q.g]}"><path d="${glyph[k]}"/></svg>`
}
const groups=()=>({shell:t('Mariscos','Shellfish','Mariscos'),bird:t('Aves','Birds','Aves'),fish:t('Peces','Fish','Peixes'),plant:t('Plantas','Plants','Plantas'),algae:t('Algas','Algae','Algas'),insect:t('Insectos','Insects','Insetos'),invert:t('Otros invertebrados','Other invertebrates','Outros invertebrados'),amph:t('Anfibios','Amphibians','Anfíbios'),reptile:t('Reptiles','Reptiles','Répteis'),mammal:t('Mamíferos','Mammals','Mamíferos')});
// Casos publicados sobre el grupo de esta especie (pestaña «Registros documentados»). Son del grupo, no de la especie:
// la ficha lo dice así para no atribuir a esta especie un caso que la fuente no identificó.
function documentados(q){
 const g=({fish:'peces',bird:'aves',mammal:'mamiferos',amphibian:'anfibios',reptile:'reptiles',plant:'flora',algae:'flora',insect:'invertebrados',crustacean:'invertebrados',shell:'invertebrados'})[q.g];
 const n=g&&window.Registros?window.Registros.cuenta(g):0;
 if(!n)return '';
 return `<p class="ec-doc"><button type="button" class="ec-link" data-registros="${g}">${t(n===1?'Hay 1 caso publicado sobre este grupo':'Hay '+n+' casos publicados sobre este grupo','There '+(n===1?'is 1 published case':'are '+n+' published cases')+' on this group',n===1?'Há 1 caso publicado sobre este grupo':'Há '+n+' casos publicados sobre este grupo')} →</button> ${t('Son registros del grupo y no prueban daño en esta especie.','They concern the group and do not prove harm to this species.','São registros do grupo e não provam dano a esta espécie.')}</p>`;
}
function pathway(q){
 if(chem!=='mn'){
   if(q.g==='shell')return t('Para saber si hubo cambios en los mariscos hay que comparar su crecimiento y supervivencia con los de otra zona costera.','Compare shellfish growth and survival with another coastal site.','Compare o crescimento e a sobrevivência dos mariscos com outra área costeira.')
   if(q.g==='algae'&&q.locality)return t('En Las Cruces se puede comparar el crecimiento y la cobertura de estas algas con otros sectores del litoral.','Compare algal growth and cover at Las Cruces with other coastal sites.','Compare o crescimento e a cobertura das algas em Las Cruces com outros locais do litoral.')
   if(q.n==='Calidris alba'||q.n==='Emerita analoga')return t('En Marbella, el playero blanco se alimenta de chanchitos de mar. Conviene observar la abundancia de ambas especies en esa playa.','At Marbella, sanderlings feed on sand crabs. Survey both species on this beach.','Em Marbella, o maçarico-branco se alimenta de tatuíras. Convém acompanhar as duas espécies nessa praia.')
   if(q.g==='fish')return t('Para evaluar el efecto en estos peces hay que conocer cuánto duró la exposición y observar su condición en el lugar.','Assessing effects requires exposure duration and local fish observations.','É preciso conhecer a duração da exposição e observar os peixes no local.')
   if(q.g==='mammal'||q.g==='plant')return t('Para evaluar el efecto hay que comparar organismos expuestos con otros de un sitio de referencia.','Compare exposed organisms with those at a reference site.','Compare os organismos expostos com os de um local de referência.')
 }
 if(q.locality&&q.g==='algae')return t('Macroalga del litoral rocoso de Las Cruces. El crecimiento y el contenido de manganeso en el tejido permiten evaluar cambios si se cuenta con sitios de comparación.','Rocky shore seaweed at Las Cruces. Growth and tissue manganese can be compared across sites.','Macroalga do litoral rochoso de Las Cruces. O crescimento e o manganês nos tecidos podem ser comparados entre locais.');
 if(q.locality&&q.g==='fish')return t('Pez de arrecife de Las Cruces. Para evaluar la exposición por las branquias o el alimento hacen falta muestras del arrecife y sus presas.','Reef fish from Las Cruces. Assessing exposure via gills and diet requires reef water and prey samples.','Peixe de recife de Las Cruces. É preciso analisar a água e as presas para avaliar a exposição pelas brânquias e dieta.');
 if(q.n!=='Perumytilus purpuratus'&&q.locality&&q.g==='shell')return t('Marisco registrado en Las Cruces. Una concentración en el agua no permite inferir cuánto manganeso hay en la porción comestible. Se requieren análisis de tejido.','Shellfish from Las Cruces. Edible tissue needs direct testing. Water concentrations cannot determine tissue levels.','Marisco registrado em Las Cruces. A concentração na água não indica o teor de manganês na parte comestível. É preciso analisar os tecidos.');
 if(q.n!=='Perumytilus purpuratus'&&q.locality)return t('Registro del litoral rocoso de Las Cruces, al norte de la desembocadura. Para evaluar el contacto se necesitan muestras locales de agua y tejidos.','Recorded on the rocky shore of Las Cruces, north of the river mouth. Local water and tissue samples are needed to assess exposure.','Registro no litoral rochoso de Las Cruces, ao norte da foz. É preciso analisar a água e os tecidos no local.');
 if(q.n==='Calidris alba'||q.n==='Emerita analoga')return t('En Marbella se observó al playero blanco comer chanchitos de mar. Analizar ambas especies permitiría estudiar si el manganeso pasa de la presa al ave.','Sanderlings were seen eating sand crabs at Marbella. Testing both would help study transfer through food.','Em Marbella, o maçarico-branco foi visto comendo tatuíras. Analisar ambos ajudaria a investigar a transferência pela alimentação.');
 if(q.n==='Perumytilus purpuratus')return t('En el estrecho de Magallanes se midió manganeso en el tejido de este chorito. Para conocer su concentración en Las Cruces se necesitan muestras locales.','Manganese was measured in this mussel in the Strait of Magellan. Local samples are needed at Las Cruces.','Foi medido manganês nesse mexilhão no estreito de Magalhães. São necessárias amostras locais em Las Cruces.');
 if(q.s.includes('e22'))return t('El registro es terrestre. Hay que examinar su alimento y el suelo para determinar si hubo exposición.','This is a land record. Food and soil samples are needed to assess exposure.','O registro é terrestre. É preciso analisar o alimento e o solo para avaliar a exposição.');
 return ({
 bird:t('El contacto depende de dónde bebe y qué come. Hay que analizar el agua y las presas en sus sitios de alimentación.','Exposure depends on where the bird drinks and what it eats. Water and prey at feeding sites need testing.','O contato depende de onde bebe e do que come. É preciso analisar a água e as presas nesses locais.'),
 fish:t('El metal disuelto puede entrar por las branquias. Para evaluar el efecto se necesitan datos del agua, los tejidos y el tiempo de exposición.','Dissolved metal can enter through the gills. Assessing effects requires water and tissue samples and the exposure time.','O metal dissolvido pode entrar pelas brânquias. É preciso analisar a água, os tecidos e o tempo de exposição.'),
 plant:t('La concentración en el río no indica cuánto absorbieron las raíces. Hay que analizar el suelo y los tejidos de la planta.','Water levels alone cannot determine root uptake. Soil and plant tissue need testing.','A concentração na água não indica quanto as raízes absorveram. É preciso analisar solo e tecidos vegetais.'),
 algae:t('Estas algas crecen sobre el fondo. Se puede comparar su abundancia y composición en las mismas piedras y en la misma estación del año.','These algae grow on the riverbed. Compare abundance and composition on the same substrates in the same season.','Essas algas crescem no leito. Compare abundância e composição no mesmo substrato e na mesma estação.'),
 insect:t('La etapa acuática puede estar en contacto con el agua y el fondo. Conviene comparar larvas y sedimentos en el mismo sitio.','Aquatic stages may contact the water and riverbed. Sample larvae and sediments together.','A fase aquática pode ter contato com a água e o fundo. Compare larvas e sedimentos no mesmo local.'),
 invert:t('El agua y los sedimentos son posibles vías de contacto. Hay que analizar ambos junto con los organismos del fondo.','Water and sediments are possible exposure routes. Test both alongside bottom-dwelling organisms.','Água e sedimentos são possíveis vias de contato. É preciso analisar ambos e os organismos do fundo.'),
 amph:t('La piel y las etapas acuáticas pueden estar en contacto directo con el agua. Conviene revisar los sitios de reproducción.','Skin and aquatic stages can contact the water directly. Check breeding sites.','A pele e as fases aquáticas podem ter contato direto com a água. Verifique as áreas de reprodução.'),
 mammal:t('Para estimar cuánto metal pudo ingerir se necesita saber dónde bebió y qué comió.','Estimating intake requires information about drinking water and diet.','Para estimar a ingestão é preciso saber onde bebeu e o que comeu.'),
 reptile:t('La presencia en la ribera no demuestra contacto. Para evaluarlo hay que estudiar sus presas y los sitios que frecuenta.','A record on the bank cannot establish contact. Check prey and habitat use.','O registro na margem não comprova contato. É preciso estudar as presas e os locais que frequenta.')
 })[q.g]
}
// Todas las series se tratan en horas civiles de Chile, sin conversiones del navegador.
const start=parse(D.pluma[0].t), end=parse(D.pluma.at(-1).t), hr=3600000;
const water=stations.map(s=>Array.from({length:1+(end-start)/hr},(_,h)=>window.mnEnRio({h},s.km)));
water.push(Array.from({length:1+(end-start)/hr},(_,h)=>window.mnEnRio({h},216.72)));
const marine=D.balance_litoral.filter(r=>parse(r.hora)<=end&&Number.isFinite(r.c_max_mgL));
const seaStart=parse(marine[0].hora),seaLookup=new Map(marine.map(o=>[parse(o.hora),o.c_max_mgL]));
water.push(Array.from({length:1+(end-seaStart)/hr},(_,h)=>seaLookup.get(seaStart+h*hr)));

// The coastal scenario uses the existing distance-only mixing kernel, independent of OpenDrift.
const offshore=(p,h,k)=>{
 const z=Rutas.params(k,0);
 if(h<z.lag||p==='ph')return null;
 return Math.max(0,window.aguaRio(p,h-z.lag,216.72)-window.aguaFondo(p,h-z.lag,216.72))*z.f
};
const coastPanel=document.createElement('div');coastPanel.id='coast-info';coastPanel.hidden=true;coastPanel.setAttribute('translate','no');
$('#explore .primer-panel').after(coastPanel);
function previewCoast(p,h){
 if(!window.coastMode||p==='mn'){coastPanel.hidden=true;coastPanel.replaceChildren();return}
 coastPanel.hidden=false;
 const pH=p==='ph',river=window.aguaRio(p,h,216.72);
 coastPanel.innerHTML=`<strong>${names()[p]} · Llolleo</strong><span>${t('Maipo antes de la mezcla','River before mixing','Rio antes da mistura')}<b>${conc(river,p)}</b></span>${pH?'':[1,5,10,20].map(k=>`<span>${k} km · +${n(Rutas.params(k,0).lag,1)} h<b>${conc(offshore(p,h,k),p)}</b></span>`).join('')}<small>${pH?t('No hay mediciones de pH en Llolleo ni en el mar.','There are no pH measurements at Llolleo or at sea.','Não há medições de pH em Llolleo nem no mar.'):t('Escenario de mezcla en el mar a la hora elegida. Las distancias muestran el aporte del derrame, por encima de lo que el río traería sin él. Se suponen una corriente de 0,15 m/s y 5 m de profundidad. Sin dirección ni ubicación de playas.','Mixing scenario at the selected time. Values offshore show the contribution of the spill, above what the river would carry without it, with a current of 0.15 m/s and 5 m depth. No direction or beach locations.','Cenário de mistura na hora selecionada. Mostra o aporte do derramamento, acima do que o rio traria sem ele, com corrente de 0,15 m/s e 5 m de profundidade. Sem direção ou localização de praias.')}</small>`;
}


const cache=new Map(),waters={mn:water};
function dataFor(p){
 if(p==='ph')return [];
 if(!waters[p])waters[p]=[...stations.map(s=>s.km),216.72].map(k=>Array.from({length:water[0].length},(_,h)=>window.aguaRio(p,h,k)));
 if((p==='cu'||p==='so4')&&!waters[p][10])waters[p][10]=Array.from({length:water[0].length},(_,h)=>offshore(p,h,5));
 return waters[p];
}
function peakAt(idx,p=chem){
 if(p==='ph')return idx===0?phDGA:null;
 const key='peak-'+p+'-'+idx;
 if(cache.has(key))return cache.get(key);
 const list=dataFor(p)[idx]||[],base=idx===10&&p==='mn'?seaStart:start;
 let imax=-1,imin=-1;
 list.forEach((x,i)=>{
  if(!Number.isFinite(x))return;
  if(imax<0||x>list[imax])imax=i;
  if(imin<0||x<list[imin])imin=i;
 });
 const o=imax<0?null:{idx,v:list[imax],from:base+imax*hr,min:list[imin],max:list[imax],minAt:base+imin*hr,maxAt:base+imax*hr};
 cache.set(key,o);return o
}
// El pH de las fichas es el que midió la DGA en Los Almendros, el único de los nueve sitios con lecturas.
const phDGA=(()=>{const s=D.dga_lecturas.filter(r=>Number.isFinite(r.ph)&&parse(r.t)>=start&&parse(r.t)<=end),a=d3.least(s,r=>r.ph),b=d3.greatest(s,r=>r.ph);return {idx:0,v:b.ph,from:start,min:a.ph,max:b.ph,minAt:parse(a.t),maxAt:parse(b.t)}})();
const chosenPeak=cols=>chem==='ph'?d3.greatest(cols,o=>Math.max(6.5-o.min,o.max-9)):d3.greatest(cols,o=>o.max);
const cuFrac=D.fraccion_disuelta.find(x=>x.metal==='Cobre'&&x.punto.includes('RM-LA'));
const cuRef=.960*Math.exp(.9422*Math.log(123)-1.7)/1000;
function screen(o,p){
 if(!o||o.idx>=9)return {level:'na',desc:''};
 const f=p==='cu'?cuFrac:p==='mn'?fraction:null;
 const limit=p==='mn'?acute:p==='cu'?cuRef:p==='so4'?(stations[o.idx].km<=39.75?150:380):null;
 const lo=f?o.max*f.p10:o.min,hi=f?o.max*f.p90:o.max;
 const level=p==='ph'?(lo<6.5||hi>9?'high':'low'):f?(lo>=limit?'high':hi>=limit?'mid':'low'):hi>limit?'high':'low';
 const desc=p==='ph'?(level==='low'?t('Dentro de 6,5–9','Within 6.5–9','Dentro de 6,5–9'):t('Fuera de 6,5–9','Outside 6.5–9','Fora de 6,5–9')):level==='high'?(f?lo:hi)>limit?t('Supera la referencia','Above benchmark','Acima da referência'):t('Alcanza la referencia','Reaches benchmark','Atinge a referência'):level==='mid'?t('Podría alcanzarla','May reach benchmark','Pode atingir a referência'):t('Bajo la referencia','Below benchmark','Abaixo da referência');
 return {level,desc,lo,hi,limit,f}
}
const reading=(o,p)=>p==='ph'?number(o.min)+' – '+number(o.max):number(o.max)+unit(p);
const times=(o,p)=>p==='ph'?t('Mín. ','Min. ','Mín. ')+stamp(o.minAt)+'<br>'+t('Máx. ','Max. ','Máx. ')+stamp(o.maxAt):stamp(o.maxAt);
function allPeaks(o){
 if(!o||o.idx>=9)return '';
 const i=o.idx;
 return '<div class="peak-strip"><div><strong>'+place(i)+'</strong> · '+t('Máximos simulados de los metales y el sulfato, y extremos del pH medido. Pueden ocurrir a horas distintas.','Simulated peaks for metals and sulfate, and extremes of measured pH. They can occur at different times.','Máximos simulados dos metais e do sulfato, e extremos do pH medido. Podem ocorrer em horários diferentes.')+'</div><div class="peak-four">'+['mn','cu','so4','ph'].map(p=>{
  const z=peakAt(i,p);if(!z)return p==='ph'?'<div class="peak-cell na"><span>pH</span><strong>—</strong><small>'+t('Sin medición de pH','No pH measurement','Sem medição de pH')+'</small></div>':'';
  const b=screen(z,p);
  return '<div class="peak-cell '+b.level+'"><span>'+labName(p)+'</span><strong>'+reading(z,p)+'</strong><small>'+times(z,p)+'</small><b>'+b.desc+'</b>'+(b.f?'<small>'+t('Disuelto','Dissolved','Dissolvido')+' '+number(b.lo)+'–'+number(b.hi)+' mg/L</small>':'')+(b.limit?'<small>Ref. '+n(b.limit,5)+' mg/L</small>':'')+'</div>'
 }).join('')+'</div>'+'</div>'
}

function labAverage(idx,hours=96){
 const key=chem+'-'+idx+'-'+hours;if(cache.has(key))return cache.get(key);
 const list=dataFor(chem)[idx]||[], base=idx===10&&chem==='mn'?seaStart:start;



 let area=0,run=0,best=null;
 for(let i=1;i<list.length;i++){
  if(!Number.isFinite(list[i-1])||!Number.isFinite(list[i])){area=0;run=0;continue}
  area+=(list[i]+list[i-1])/2;run++;
  if(run>hours)area-=(list[i-hours]+list[i-hours-1])/2;
  if(run>=hours&&(!best||area/hours>best.v))best={v:area/hours,from:base+(i-hours)*hr,to:base+i*hr,idx};
 }
 cache.set(key,best);return best
}
const indices=q=>q.locality?[]:[...q.p.map(i=>i-1),...(q.z.includes('E')?[9]:[]),...(q.z.includes('C')?[10]:[])];
const zones=()=>({W:t('Marismas','Salt marshes','Marismas'),L:'Las Cruces',R:'Mapocho',E:t('Humedal del Maipo','Maipo wetland','Área úmida do Maipo'),C:t('Playa y costa','Beach and coast','Praia e costa'),X:t('Mapocho y desembocadura','River and mouth','Mapocho e foz'),A:t('Toda la red','All areas','Todas as áreas')});
const place=i=>i===10&&chem!=='mn'?t('Aporte a 5 km del Maipo','Input 5 km from Maipo','Aporte a 5 km do Maipo'):i<9?stations[i].name:i===9?t('Maipo antes de la mezcla','Maipo before mixing','Maipo antes da mistura'):t('Máximo del área marina','Marine area maximum','Máximo da área marinha');
const stamp=ms=>fmt(ms)+' · '+new Date(ms).toISOString().slice(11,16);
const rank=q=>['Trichomycterus areolatus','Ardea alba','Salix humboldtiana','Achnanthidium minutissimum','Andesiops sp.','Hyalella sp.','Calyptocephalella gayi','Liolaemus tenuis','Myocastor coypus','Calidris alba','Emerita analoga','Concholepas concholepas','Schroederichthys chilensis','Durvillaea antarctica','Lontra felina','Spheniscus humboldti','Homalaspis plana','Lessonia trabeculata','Perumytilus purpuratus','Cyprinus carpio','Pelecanus thagus','Vanellus chilensis'].indexOf(q.n)+1||50;
taxa.sort((a,b)=>rank(a)-rank(b)||(a.c||a.n).localeCompare(b.c||b.n,'es'));
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const match=(q,z)=>z==='L'?!!q.locality:z==='W'?q.s.includes('marsh'):z==='A'||(z==='X'?q.z.includes('R')&&q.z.length>1:q.z.includes(z));
// Tres cifras significativas, para que un máximo simulado no parezca más preciso de lo que es.
const number=v=>v?n(+v.toPrecision(3),v<.01?6:3):n(0,0);
const fraction=D.fraccion_disuelta.find(x=>x.metal==='Manganeso'&&x.punto.includes('RM-LA'));
const acute=7.98;
function sitesFor(v,st){
 if(v.locality)return [];
 if(st.zone==='R'||st.zone==='X')return v.p.filter(i=>!st.site||+st.site===i).map(i=>i-1);
 if(st.zone==='C')return [10];
 if(['E','W'].includes(st.zone))return [9];
 return indices(v)
}
// A water-quality benchmark screens an exposure, not the fate of an individual.
const effectNames=()=>({regional:t('Contacto sin confirmar','Contact unconfirmed','Contato não confirmado'),
 signal:t('Podría afectarle','Harm is possible','Pode haver efeitos'),
 test:t('Riesgo de mortalidad','Risk of death','Risco de morte'), contact:t('Exposición posible','Possible exposure','Possível exposição'), water:t('Agua sobre la referencia','Water above benchmark','Água acima da referência'),
 maybe:t('Posible riesgo','Possible risk','Possível risco'),
 under:t('Por debajo del ensayo','Below the test level','Abaixo do ensaio'),
 low:chem==='ph'?t('Dentro del rango','Within range','Dentro da faixa'):t('Bajo la referencia','Below the benchmark','Abaixo da referência'),
 na:chem==='ph'?t('Sin medición','No measurement','Sem medição'):t('Sin estimación local','No local estimate','Sem estimativa local')
});
const cuStudies={
 'Cyprinus carpio':[.661,'De Boeck et al. (2004)','https://pubmed.ncbi.nlm.nih.gov/15550275/'],
 'Jenynsia multidentata':[.229,'Villar, Gómez & Bentos (2003)','https://revista.macn.gov.ar/index.php/RevMus/article/view/81']
};
function waterEvidence(q,pk){
 const labels=effectNames();
 const answer=(key,short,reason,extra='')=>({key,label:labels[key],short,reason,extra});
 const na=(short,msg)=>answer('na',short,msg);
 const aquatic=['fish','amph','algae','insect','invert','shell'].includes(q.g);
 const drinks=['bird','mammal','reptile'].includes(q.g);
 
 if(!pk){
  if(q.locality)return na(t('Sin muestra en Las Cruces','No sample at Las Cruces','Sem amostra em Las Cruces'),t('El registro corresponde a Las Cruces. Se desconoce a qué concentración estuvo expuesta la especie en esa playa.','Exposure at the Las Cruces beach is unknown.','Não se conhece a exposição nessa praia de Las Cruces.'));
  if(chem==='ph'&&q.z.includes('C'))return na(t('Sin pH marino','No coastal pH','Sem pH marinho'),t('El pH del río cambia al mezclarse con el mar. Falta medirlo donde vive esta especie.','The river pH changes after mixing. Local seawater measurements are needed.','O pH muda quando a água se mistura ao mar. Falta medi-lo no habitat da espécie.'));
  if(chem==='ph'&&(q.p.length||q.z.includes('E')))return na(t('Sin datos en su sitio','No data at its site','Sem dados no local'),t('No hay mediciones de pH en los puntos donde se registró esta especie. De los nueve sitios del Mapocho, solo Los Almendros tiene lecturas de la DGA.','There are no pH measurements at the sites where this species was recorded. Of the nine Mapocho sites, only Los Almendros has DGA readings.','Não há medições de pH nos pontos onde esta espécie foi registrada. Dos nove locais do Mapocho, só Los Almendros tem leituras da DGA.'));
  return na(t('Sin ubicación precisa','No precise location','Sem local preciso'),t('El inventario registra su presencia, pero no permite asociarla a un punto con una estimación del agua.','The inventory does not locate this organism at a modeled site.','O registro não identifica um ponto com estimativa da água.'));
 }
 if(pk.idx>=9){
  if(pk.idx===10)return answer('regional',t('Máximo de la zona','Area peak','Máximo regional'),t('El cálculo cubre una zona costera. Se desconoce si el agua llegó al lugar donde estaba esta especie y cuánto duró el contacto.','The coastal estimate does not tell us whether or how long this species came into contact with the plume.','A estimativa costeira não indica se a espécie teve contato com a pluma nem por quanto tempo.'));
  return answer('regional',t('Sin muestra del humedal','No wetland sample','Sem amostra do estuário'),t('La cifra corresponde al Maipo antes de la mezcla. Falta conocer la exposición dentro del humedal.','The estimate applies to the river before mixing. Exposure in the wetland is unknown.','O valor é do rio antes da mistura. Não se conhece a exposição dentro do estuário.'));
 }
 const b=screen(pk,chem), high=b.level==='high',mid=b.level==='mid';
 const x=place(pk.idx);
 const where=x+' · '+reading(pk,chem)+' · '+(chem==='ph'?t('pH medido por la DGA','pH measured by DGA','pH medido pela DGA'):stamp(pk.maxAt))+'. ';
 const direct=drinks?t('Pudo exponerse al beber o alimentarse. Se desconoce la cantidad ingerida.','Exposure through water or food was possible. Intake is unknown.','Pode ter havido exposição pela água ou pelos alimentos. A dose ingerida é desconhecida.'):t('Las raíces pudieron entrar en contacto con el agua. Se desconoce cuánto absorbió la planta.','Roots could have contacted the water. Uptake is unknown.','As raízes podem ter tido contato com a água. A absorção é desconhecida.');
 const comparison=b.f?t('En el máximo, la parte disuelta se estima entre ','At the peak, the estimated dissolved portion is ','No pico, a parte dissolvida é estimada entre ')+number(b.lo)+' '+t('y','to','e')+' '+number(b.hi)+' mg/L. '+t('La referencia para vida acuática es ','The aquatic benchmark is ','A referência para a vida aquática é ')+n(b.limit,5)+' mg/L.':chem==='so4'?t('La referencia ambiental del tramo es ','The reach benchmark is ','A referência ambiental do trecho é ')+number(b.limit)+' mg/L. '+t('Un máximo aislado no mide la toxicidad para esta especie ni determina incumplimiento.','A peak alone does not establish toxicity for this species or a violation.','Um pico isolado não determina toxicidade para a espécie nem infração.'):t('La referencia para la vida acuática es de 6,5 a 9.','The aquatic life range is 6.5 to 9.','A faixa para a vida aquática é de 6,5 a 9.');
 if(!aquatic)return answer('contact',drinks?t('Por agua o alimento','Water or food','Água ou alimento'):t('Por las raíces','Through roots','Pelas raízes'),direct,where+comparison);
 if(chem==='so4'&&high)return answer('water',t('Sulfato elevado','Elevated sulfate','Sulfato elevado'),where+comparison);
 if(chem==='ph'&&pk.min<6.5)return answer('signal',t('Acidez medida por la DGA','Acidity measured by DGA','Acidez medida pela DGA'),t('En Los Almendros la DGA registró un pH de ','At Los Almendros the DGA recorded pH ','Em Los Almendros a DGA registrou pH ')+number(pk.min)+t('. Esa acidez pudo afectar a la especie si estaba presente.','. This acidity could have harmed the species if present.','. Essa acidez poderia afetar a espécie se estivesse presente.'),comparison);
 let more=where+comparison;
 const study=chem==='cu'&&cuStudies[q.n];
 if(study){
  const m=labAverage(pk.idx,96);
  if(m){
   const [level,author,url]=study,lo=m.v*cuFrac.p10,hi=m.v*cuFrac.p90;
   more+='<br>'+t('En el ensayo con esta especie murió la mitad de los peces a ','Half the fish died in the species test at ','No ensaio com a espécie, metade dos peixes morreu a ')+number(level)+' mg/L '+t('durante 96 h. La mayor media simulada de cobre disuelto en 96 h fue de ','over 96 h. Highest modeled 96 h mean dissolved copper was ','por 96 h. A maior média simulada de cobre dissolvido em 96 h foi de ')+number(lo)+'–'+number(hi)+' mg/L. '+link([author,url]);
   if(lo>=level)return answer('test',t('Alcanza la CL50 en 96 h','Reaches 96 h LC50','Atinge a CL50 em 96 h'),t('La exposición simulada también alcanza el nivel letal del ensayo. La simulación no confirma muertes en el río.','Simulated exposure also reaches the lethal test level. Deaths in the river are unconfirmed.','A exposição simulada também atinge o nível letal do ensaio. Não há mortes confirmadas no rio.'),more);
  }
 }
 if(high)return answer('signal',b.desc,chem==='ph'?t('El pH salió del rango para la vida acuática.','Water pH left the range for aquatic life.','O pH saiu da faixa para a vida aquática.'):t('Incluso con la menor proporción disuelta, el máximo alcanza la referencia para la vida acuática.','Dissolved levels exceed the benchmark in both scenarios.','A fração dissolvida supera a referência em ambos os cenários.'),more);
 if(mid)return answer('maybe',t('Depende de la parte disuelta','Depends on dissolved fraction','Depende da fração dissolvida'),t('Hay riesgo si la proporción disuelta fue alta. Con una proporción baja, el máximo queda bajo la referencia.','Risk is possible for a high dissolved fraction. With a low fraction the peak stays below the benchmark.','Há risco se a fração dissolvida foi alta. Com uma fração baixa o pico fica abaixo da referência.'),more);
 return answer('low',chem==='ph'?b.desc:t('Según el máximo','Based on the peak','Segundo o pico'),t('La simulación no muestra una superación de esta referencia. Otros efectos siguen siendo posibles.','The modeled level does not exceed this benchmark. Other effects remain possible.','A simulação não indica superação da referência. Outros efeitos ainda são possíveis.'),more);
}

































function verdict(q,cols){
 const peak=chosenPeak(cols),v=waterEvidence(q,peak);
 return `<div class="bio-verdict ${v.key}"><span class="bio-chip ${v.key}">${v.label}</span> ${v.reason}${v.extra?'<div class="bio-why">'+v.extra+'</div>':''}</div>`;
}
function profile(q,st){
 const cols=sitesFor(q,st).map(i=>peakAt(i)).filter(Boolean).sort((a,b)=>chem==='ph'?Math.max(6.5-b.min,b.max-9)-Math.max(6.5-a.min,a.max-9):b.max-a.max);
 const lines=cols.map(o=>{
  const c=({high:'#b1213a',mid:'#bc6400',low:'#197346',na:'#64727a'})[screen(o,chem).level];
  return `<div class="ec-loc"><span>${place(o.idx)}</span><b><i style="background:${c}"></i>${reading(o,chem)}</b><small>${times(o,chem)}</small></div>`
 }).join('');
 const note=q.s.includes('bay')?t('Registro del sector de San Antonio, sin ubicación en una playa específica.','San Antonio area record, not tied to a specific beach.','Registro da região de San Antonio, sem uma praia específica.'):q.z.includes('R')&&!q.p.length?t('El registro del Mapocho no identifica una de las nueve estaciones.','The Mapocho record is not tied to one of the nine sites.','O registro no Mapocho não indica uma das nove estações.'):'';
 return `<div class="ec-profile" style="--accent:${colors[q.g]}"><div class="ec-info"><div class="ec-title">${icon(q)}<div><strong>${q.c||q.n}</strong><em>${q.c?q.n:groups()[q.g]}${q.order?' · '+q.order:''}</em></div></div>
 ${verdict(q,cols)}<p>${pathway(q)}</p>${window.Registros?.ficha(q.n)||''}${documentados(q)}<div class="ec-refs">${q.s.map(s=>link(refs[s])).join(' ')+(q.n==='Perumytilus purpuratus'?link(pubs[4]):'')}</div></div>
 <div class="ec-water"><b>${chem==='ph'?t('pH mínimo y máximo medidos','Measured pH minimum and maximum','pH mínimo e máximo medidos'):(cols[0]?.idx===10&&chem==='mn'?t('Manganeso disuelto','Dissolved manganese','Manganês dissolvido'):labName(chem))+' · '+t('máximo horario simulado','modeled hourly peak','máximo horário simulado')}</b>
 ${lines||(chem==='ph'?'<div class="ec-loc"><b>—</b></div>':'')}<small>${note} ${cols.some(o=>o.idx===9)?t('La cifra corresponde al río antes de mezclarse con el mar.','The Maipo freshwater inflow is a reference for the wetland.','No estuário, usa-se como referência o fluxo de água doce do Maipo.'):''} ${q.locality?t('Sin estimación local para Las Cruces.','No site estimate for Las Cruces.','Sem estimativa local para Las Cruces.'):cols.some(o=>o.idx===10)&&chem==='mn'?t('Es el máximo de la zona marina, sin asignarlo a una playa.','This is the marine area peak, not a beach value.','É o máximo de toda a área marinha, sem atribuição a uma praia.'):''}</small></div></div>${allPeaks(chosenPeak(cols))}`
}

const menus={};
function gallery(id,mode){
 const root=$('#'+id), local=mode==='river', plant=mode==='plants';
 const st=menus[id]??={zone:local||plant?'R':'C',group:'',site:'',page:0,query:'',selected:plant?'Salix humboldtiana':local?'Trichomycterus areolatus':'Calidris alba'};
 const opts=zones(),gs=groups(), take=18;
 const regions=local?['R','X']:plant?['R','E','W','C','X','A']:['C','E','W','L','X'];
 const all=taxa.filter(q=>!plant||['algae','plant'].includes(q.g));
 const label=local?t('Río Mapocho','Mapocho River','Rio Mapocho'):plant?t('Vegetación de ribera y algas','Riverbank vegetation and algae','Vegetação ribeirinha e algas'):t('Desembocadura del Maipo y litoral de San Antonio','Maipo River mouth and San Antonio coast','Foz do Maipo e costa de San Antonio');
 root.innerHTML=`${local?'':'<h3>'+label+'</h3>'}
 <div class="ec-filters">
 <label>${t('Ambiente','Habitat','Ambiente')}<select class="ec-area">${regions.map(k=>opt(k,opts[k],st.zone)).join('')}</select></label>
 <label class="ec-site-wrap">${t('Punto','Site','Local')}<select class="ec-site">${opt('',t('Todo el Mapocho','Entire Mapocho','Todo o Mapocho'),st.site)}${stations.map((s,i)=>opt(i+1,s.name,st.site)).join('')}</select></label>

 <label class="ec-search">${t('Buscar','Search','Buscar')}<input type="search" placeholder="${t('Nombre o especie','Name or species','Nome ou espécie')}"></label>
 <button class="ec-link ec-csv" type="button">↓ CSV</button></div>
 <div class="ec-groups"></div><div class="ec-summary"></div><div class="ec-detail"></div>
 <div class="bi-grid ec-grid"></div><div class="ec-pages"></div>`;
 const el=s=>root.querySelector(s), at=s=>el('.ec-'+s);
 at('search').querySelector('input').value=st.query;
 function paint(){

const riverFilter=st.zone==='R'||st.zone==='X';at('site-wrap').hidden=!riverFilter;
  const base=all.filter(q=>match(q,st.zone)&&(!riverFilter||!st.site||q.p.includes(+st.site))&&normalize([q.c,q.n,q.alias,q.order,gs[q.g],q.g==='algae'&&!q.locality?'diatomeas diatoms diatomáceas':q.g==='algae'?'macroalgas kelp':q.g==='shell'?'mariscos shellfish':'' ,q.locality].join(' ')).includes(normalize(st.query)));
  if(!base.some(q=>q.g===st.group))st.group='';
  const rows=base.filter(q=>!st.group||st.group===q.g);
  at('groups').innerHTML=Object.keys({'':0,...gs}).map(k=>{
   const size=k?base.filter(q=>q.g===k).length:base.length;
   return size||!k?`<button type="button" data-cat="${k}" aria-pressed="${k===st.group}">${k?gs[k]:t('Todos','All','Todos')} <b>${size}</b></button>`:''
  }).join('');
  const pageCount=Math.max(1,Math.ceil(rows.length/take));st.page=Math.min(pageCount-1,st.page);
  const show=rows.slice(take*st.page,take*(st.page+1));
  const q=show.find(q=>q.n===st.selected)||show[0];st.selected=q?.n||'';
  at('summary').innerHTML=q?`<span>${t(`Cada ficha muestra el máximo simulado en el agua entre el 24 de noviembre y el ${window.fechaFin(1)}. En el pH se muestran los extremos que midió la DGA en Los Almendros. Para confirmar daño se necesitan observaciones en terreno.`,`Cards show simulated water peaks from November 24 to ${window.fechaFin(1)}. For pH they show the extremes measured by the DGA at Los Almendros. Confirming harm requires field observations.`,`Cada ficha mostra o máximo simulado na água de 24 de novembro a ${window.fechaFin(1)}. Para o pH mostra os extremos medidos pela DGA em Los Almendros. Para confirmar danos é preciso observar em campo.`)}</span>`:`<span>${t('No hay registros para esta combinación.','No matching records.','Sem registros para esta combinação.')}</span>`;
  at('detail').innerHTML=q?profile(q,st):'';
  at('grid').innerHTML=show.map(v=>{
   const valid=sitesFor(v,st);
   const peak=chosenPeak(valid.map(i=>peakAt(i)).filter(Boolean));
   const assessment=waterEvidence(v,peak);const tag=v.z.split('').map(x=>opts[x]).join(' · ');
   const where=v.locality?'Las Cruces':peak?place(peak.idx):chem==='ph'?'pH':t('Sin punto preciso','No precise site','Sem local preciso');
   return `<button type="button" class="bi-c ec-card" style="--accent:${colors[v.g]}" data-spec="${taxa.indexOf(v)}" aria-pressed="${v===q}" title="${tag}">
   ${icon(v)}<strong>${v.c||v.n}</strong><em>${v.c?v.n:v.order||gs[v.g]}</em>
   <div class="answer-bio"><span class="bio-chip ${assessment.key}">${assessment.label}</span><small>${assessment.short}</small></div>
   <div class="water-bio">${where}<b>${peak?(chem==='ph'?'pH ':'')+reading(peak,chem):chem==='ph'?'—':t('Sin valor local','No local value','Sem valor local')}</b>${peak&&chem!=='ph'?'<small>'+stamp(peak.maxAt)+'</small>':''}</div></button>`
  }).join('');
  at('pages').innerHTML=rows.length?`<span>${t('Registros','Records','Registros')} ${st.page*take+1}–${st.page*take+show.length} / ${rows.length}</span><span>${names()[chem]} · ${chem!=='mn'&&st.zone==='C'?(chem==='ph'?t('sin modelo marino','no marine model','sem modelo marinho'):t('mezcla a 5 km','mixing at 5 km','mistura a 5 km')):chem==='ph'?t('mín. y máx.','min. and max.','mín. e máx.'):st.zone==='L'?t('sin serie local','no site data','sem série local'):st.zone==='C'?t('disuelto','dissolved','dissolvido'):chem==='so4'?'SO₄':'total'}${chem==='ph'||st.zone==='L'?'':' · '+t('máximo horario','hourly peak','máximo horário')}</span><div><button type="button" data-dir="-1" ${st.page===0?'disabled':''}>← ${t('Anterior','Previous','Anterior')}</button> <button type="button" data-dir="1" ${st.page+1===pageCount?'disabled':''}>${t('Siguiente','Next','Próximo')} →</button></div>`:'';
  at('csv').disabled=!rows.length;
  at('csv').onclick=()=>{
   const cols=['nombre_local','taxon','grupo','zonas_R_Mapocho_E_humedal_C_costa','punto_de_referencia','parametro',chem==='ph'?'maximo_medido':'maximo_simulado','unidad','hora_maximo_Chile','pH_minimo','hora_minimo_Chile',chem==='ph'?'evaluacion':'evaluacion_simulada','motivo','efecto_observado','referencias'],filas=[...rows.flatMap(v=>(sitesFor(v,st).length?sitesFor(v,st):[-1]).map(i=>{
    const a=i<0?null:peakAt(i),ev=waterEvidence(v,a);
    return [v.c,v.n,gs[v.g],v.z,i<0?'':place(i),chem==='mn'&&i===10?'mn_dis':chem,a?.max??'',unit(chem).trim(),a?new Date(a.maxAt).toISOString().slice(0,16):'',chem==='ph'&&a?a.min:'',chem==='ph'&&a?new Date(a.minAt).toISOString().slice(0,16):'',ev.label,ev.short+' · '+ev.reason,'Sin confirmar',v.s.map(s=>refs[s][1]).join(' | ')]
   }))];
   window.bajarCSV('especies_'+(plant?'plantas':local?'rio':'costa')+'_'+chem+'_'+st.zone+'_maximos',filas.map(r=>Object.fromEntries(r.map((x,i)=>[cols[i],x]))),cols)
  };
 }
 const update=(values)=>{Object.assign(st,{page:0},values);paint()};
 at('area').onchange=e=>{at('site').value='';update({zone:e.target.value,site:'',group:''})};
 at('site').onchange=e=>update({site:e.target.value});

 el('input').oninput=e=>update({query:e.target.value});
 root.onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const d=btn.dataset;
  if('reset'in d){delete menus[id];gallery(id,mode)}
  if('cat'in d){update({group:d.cat});at('groups').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
  if('dir'in d){st.page+=Number(d.dir);paint();at('detail').scrollIntoView({block:'nearest'})}
  if('spec'in d){st.selected=taxa[+d.spec].n;at('detail').innerHTML=profile(taxa[+d.spec],st);root.querySelectorAll('[data-spec]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));at('detail').scrollIntoView({block:'nearest'})}
 };
 paint()
}
function agro(){
 const rows=D.viajes_22.filter(v=>v.mn_total_mg_L!=null).sort((a,b)=>a.canal.localeCompare(b.canal,'es'));
 const prev=$('#eco-channel')?.value||rows.find(v=>v.canal==='Las Mercedes').codigo;
 $('#ec-agro').innerHTML=`<h3>${t('¿Qué agua habría llegado al riego?','What water might have reached irrigation channels?','Que água poderia ter chegado à irrigação?')}</h3><div class="ec-filters"><label>${t('Canal o ramal','Canal or branch','Canal ou ramal')}<select id="eco-channel">${rows.map(v=>opt(v.codigo,v.canal,prev)).join('')}</select></label><span>${t('Simulación con la toma abierta','Open intake scenario','Cenário com captação aberta')} · ${stamp(end)}</span></div><div id="ec-field"></div>`;
 const paint=()=>{
  const v=rows.find(o=>o.codigo===$('#eco-channel').value);
  const m=D.canales.find(o=>o.nombre===v.toma),k=m?.km_rio;
  const sim=chem==='mn'?v.mn_total_mg_L:k==null||chem==='ph'?null:window.aguaRio(chem,(end-start)/hr-v.tiempo_h,k);
  $('#ec-field').innerHTML=`<div class="ec-sedgrid"><div><span>${t('Distancia desde la toma','Distance from intake','Distância da captação')} · ${v.toma}</span><strong>${n(v.km_desde_toma,2)} km</strong>${n(v.tiempo_h,1)} h · ${n(v.velocidad_m_s,2)} m/s</div><div><span>${labName(chem)}</span><strong>${conc(sim)}</strong>${t('Referencia de riego','Irrigation reference','Referência para irrigação')} · ${chem==='ph'?'5,5–9':chem==='so4'?'250 mg/L':'0,2 mg/L'}</div><div><span>${t('¿Llegó al cultivo?','Did it reach crops?','Chegou às culturas?')}</span><strong>${t('Sin confirmar','Unconfirmed','Sem confirmação')}</strong>${v.toma==='Las Mercedes'?t('Las Mercedes cerró el 19 de diciembre.','Las Mercedes closed on December 19.','Las Mercedes fechou em 19 de dezembro.'):t('Se necesitan registros de apertura y riego.','Intake and irrigation records are needed.','São necessários registros de captação e irrigação.')}</div></div><p>${t('El cálculo supone que el agua circuló sin diluirse. Para evaluar los efectos en cultivos se necesitan análisis del suelo y de los productos cosechados.','The estimate assumes no dilution. Assessing uptake requires soil and edible tissue samples.','O cálculo supõe circulação sem diluição. Para avaliar a absorção é preciso analisar o solo e as partes comestíveis.')}</p>`
 };
 $('#eco-channel').onchange=paint;paint();
}

// Se compara el promedio de la misma duración que el ensayo con la referencia publicada.
// Interpolación trapezoidal, sin extrapolar días faltantes o intervalos de más de 36 horas.
function lab(){
 const pt=$('[data-st="bpt"]').value,exp=$('[data-st="bexp"]').value;
 const samples=D.vida_serie.filter(s=>s.punto===pt&&Number.isFinite(s.mn_disuelto_est)&&s.t>='2026-11-25').map(s=>[parse(s.t)/hr,s.mn_disuelto_est]).sort((a,b)=>a[0]-b[0]);
 const tests=D.vida_ensayos.filter(r=>r.exposicion===exp);
 function high(h){
  let max=null;
  for(let a=Math.ceil(samples[0][0]);a+h<=samples.at(-1)[0];a++){
   let total=0,span=0;
   for(let i=1;i<samples.length;i++){
    const [u,x]=samples[i-1],[v,y]=samples[i],l=Math.max(u,a),r=Math.min(v,a+h);
    if(r<=l||v-u>36)continue;
    span+=r-l;total+=(r-l)*(x+(y-x)*((l+r)/2-u)/(v-u))
   }
   if(Math.abs(span-h)<1e-5&&(!max||total/h>max.mean))max={mean:total/h,a}
  }
  return max
 }
 const items=Array.from(new Set(tests.map(v=>v.duracion))).map(d=>[d,parseInt(d)*(d.endsWith('d')?24:1)]).sort((a,b)=>a[1]-b[1]);
 const values=new Map(items.map(([d,h])=>[d,high(h)]));
 const labRows=tests.map(v=>{
   const best=values.get(v.duracion),reached=best&&best.mean>=v.mg_L;
   return `<tr><td><b>${v.comun}</b><br><i>${v.especie}</i></td><td>${v.efecto} · ${v.duracion}</td><td>${n(v.mg_L)} mg/L</td><td>${best?n(best.mean,2)+' mg/L':'—'}</td><td><span class="bio-chip ${!best?'na':reached?'signal':'under'}">${!best?t('Faltan datos','Insufficient data','Faltam dados'):reached?t('Alcanza el valor del ensayo','Test level reached','Atinge o valor do ensaio'):t('Bajo el valor del ensayo','Below test level','Abaixo do ensaio')}</span></td></tr>`
 }).join('');
 const biggest=d3.greatest(samples,x=>x[1]);
 const summary=biggest?`<div class="peak-sample"><span>${t('Máximo de manganeso disuelto en la serie de muestras','Peak dissolved manganese in the sample series','Máximo de manganês dissolvido na série de amostras')} · ${namePt(pt)}</span> <strong>${number(biggest[1])} mg/L</strong> · ${stamp(biggest[0]*hr)}<small>${t('La serie combina valores medidos y estimados. La tabla compara períodos de igual duración para cada ensayo.','This series includes measured and estimated values. The table matches the duration of each test.','A série combina valores medidos e estimados. A tabela compara períodos de igual duração para cada ensaio.')}</small></div>`:'';
 $('#bio-lab').innerHTML=summary+`<p>${t('Cada fila compara el manganeso disuelto durante el mismo número de horas o días que duró el ensayo. La CL50 es la concentración que causó la muerte de la mitad de los animales en el laboratorio. La CE y la CI indican el porcentaje de efecto o inhibición que se midió.','Each row matches the exposure duration. LC50 refers to 50% mortality in laboratory animals. EC and IC report effect and inhibition percentages.','Cada linha compara períodos iguais. CL50 indica 50% de mortalidade em laboratório. CE e CI indicam percentuais de efeito e inibição.')}</p><div class="lb-scroll"><table class="lb-t"><thead><tr>${[t('Especie de ensayo','Test species','Espécie testada'),t('Efecto y duración','Effect and duration','Efeito e duração'),t('En laboratorio','In the lab','Em laboratório'),t('Media en ','Mean at ','Média em ')+namePt(pt),t('Comparación','Result','Comparação')].map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${labRows}</tbody></table></div>`;

}
for(const key of ['bpt','bexp'])$('[data-st="'+key+'"]').addEventListener('change',lab);
$('#ensayos').ontoggle=()=>{if($('#ensayos').open){window.__redibujar();lab()}};
const pubs=[
 ['Mapocho · Catalán-Muñoz et al. (2026)','https://doi.org/10.1016/j.envpol.2026.128034'],
 ['Mn · pH & CaCO₃','https://doi.org/10.1002/etc.643'],
 ['Lemna minor','https://doi.org/10.1016/j.envexpbot.2023.105440'],
 ['Ruelas-Inzunza & Páez-Osuna · Aves','https://doi.org/10.1007/s00244-004-3101-6'],
 ['Mytilus chilensis · Perumytilus purpuratus','https://www.sciencedirect.com/science/article/abs/pii/S0889157506001141'],
 ['Mn · Mytilus edulis','https://www.sciencedirect.com/science/article/pii/S105046480900240X'],
 ['Animas River','https://pmc.ncbi.nlm.nih.gov/articles/PMC5568564/']
];
function references(){
 $('#bio-fuentes').innerHTML=`<h3>${t('Biodiversidad y recuperación','Biodiversity and recovery','Biodiversidade e recuperação')}</h3>
 <p>${t('Cada ficha enlaza al inventario que documenta su presencia. Los nombres comunes se conservan en español. Cuando el informe solo identificó una familia, un género o una forma distinta, la ficha conserva ese nivel de detalle.','Cards link to the relevant inventories. Local names remain in Spanish. Some records identify only families, genera or morphotypes.','Cada ficha cita o inventário de origem. Os nomes locais ficam em espanhol. Alguns registros identificam apenas famílias, gêneros ou morfotipos.')}</p>
 <div class="ec-sources"><div><b>Mapocho</b>${[['Centro de Ecología Aplicada · 2018–2019',refs.r1[1]],refs.vit,refs.mma,pubs[0]].map(link).join('')}</div>
 <div><b>Maipo · San Antonio · Las Cruces</b>${[['Fundación Cosmos · MMA',refs.e5[1]],refs.plan,refs.rock,refs.ecim,refs.book,refs.grazers].filter(Boolean).map(link).join('')}</div>
 <div><b>${t('Estudios de referencia','Research','Artigos')}</b>${pubs.slice(1).map(link).join('')}</div></div>
 <p>${t('El trabajo en el Mapocho documenta organismos y microfibras, no efectos del manganeso. Los ensayos muestran que la química del agua modifica la respuesta al metal. Los estudios de aves y moluscos analizan tejidos. El caso del Animas ilustra el papel de los sedimentos, sin trasladar sus plazos al Mapocho.','The Mapocho paper documents organisms and microfibres. Water chemistry affects responses to manganese. Bird and shellfish papers consider tissue levels. The Animas study illustrates sediment processes without transferring its time scale to the Mapocho.','O artigo do Mapocho documenta organismos e microfibras. A química da água altera a resposta ao manganês. Estudos de aves e moluscos examinam os tecidos. O caso do Animas ilustra o papel dos sedimentos sem transferir os prazos ao Mapocho.')}</p>`;
 $('#bio-met').innerHTML=`<p>${t('Las fichas reúnen registros históricos, incluidos organismos identificados solo por género o familia. Se agruparon sinónimos y se conservaron los sitios con presencia registrada. La coincidencia entre ambientes se basa en el nombre científico y no demuestra un desplazamiento.','The cards consolidate historical records, including genus and family determinations. Shared names do not prove movement between sites.','As fichas reúnem registros históricos, inclusive de gênero ou família. Um nome em dois ambientes não comprova deslocamento.')}</p>
 <p>${t('Para cada uno de los nueve sitios del Mapocho se examina la misma serie horaria del mapa. La ficha destaca el mayor valor de manganeso total, cobre total o sulfato entre los puntos con registro de la especie. Para el pH se indican los extremos medidos por la DGA en Los Almendros, porque el modelo no reproduce la acidez medida. Si un máximo se repite se informa la primera hora. Los máximos de sustancias distintas pueden ocurrir en momentos diferentes y no se suman.','For each of nine Mapocho sites, the hourly map series is scanned. Cards show the highest total manganese, total copper or sulfate among recorded sites, among them. For pH they show the extremes measured by the DGA at Los Almendros, because the model misses the measured acidity. Ties use the first hour. Peaks can occur at different times and are never added.','Em cada um dos nove locais usamos a série horária do mapa. A ficha destaca o maior valor de manganês total, cobre total ou sulfato entre os registros da espécie. Para o pH mostra os extremos medidos pela DGA em Los Almendros, porque o modelo não reproduz a acidez medida. Em caso de empate vale a primeira hora. Os picos podem ocorrer em momentos diferentes e não são somados.')}</p>
 <div class="met-eq">Cₘₐₓ(s) = maxₜ C(s,t) &nbsp; · &nbsp; C₍dis₎ ≈ Cₘₐₓ × [P₁₀, P₉₀]</div>
 <p>${t('El color compara el agua con una referencia de agua dulce. Para los metales se aplican las fracciones disueltas de Junta Molina al máximo total. Los percentiles 10 y 90 son 75,5 % y 94,8 % en manganeso (35 pares), y 2,08 % y 82,3 % en cobre (15 pares). Son dos escenarios. En rojo, ambos alcanzan la referencia. En amarillo, solo el alto. En verde, ninguno. Un pico bajo no descarta efectos prolongados. La concentración en el agua no determina la dosis que recibió una especie.','Water colors use freshwater benchmarks. Dissolved fractions from Junta Molina are applied to each total peak. The 10th and 90th percentiles are 75.5% and 94.8% for Mn (35 pairs), 2.08% and 82.3% for Cu (15 pairs). Both reach the benchmark in red, only the upper one in yellow, neither in green. Low peaks cannot exclude longer effects. Water levels do not determine individual doses.','As cores comparam a água com referências de água doce. Multiplicamos o pico total pelas frações dissolvidas de Junta Molina. Percentis 10 e 90 de 75,5% e 94,8% para Mn (35 pares) e 2,08% e 82,3% para Cu (15 pares). Em vermelho ambos atingem a referência, em amarelo apenas o maior, em verde nenhum. Picos baixos não descartam efeitos prolongados. A água não determina a dose individual.')}</p>
 <p>${t('Con una dureza supuesta de 123 mg/L de CaCO₃, se usan referencias exploratorias de corto plazo para los metales disueltos. Para manganeso se usan 7,98 mg/L y para cobre, 0,960 × exp(0,9422 × ln(123) − 1,700) / 1000 mg/L. El pH se compara con 6,5–9. El sulfato se contrasta con 150 mg/L en MP-1 y 380 mg/L en MP-2. Estas comparaciones con máximos no evalúan cumplimiento normativo ni predicen mortalidad.','Exploratory dissolved metal benchmarks assume hardness of 123 mg/L as CaCO₃. Mn uses 7.98 mg/L and Cu uses 0.960 × exp(0.9422 × ln(123) − 1.700) / 1000 mg/L. The pH range is 6.5–9. Sulfate is compared with 150 mg/L in MP-1 and 380 mg/L in MP-2. Peaks cannot determine compliance or predict deaths.','Com dureza suposta de 123 mg/L de CaCO₃, usamos referências de curto prazo de 7,98 mg/L para Mn dissolvido e 0,960 × exp(0,9422 × ln(123) − 1,700) / 1000 mg/L para Cu dissolvido. A faixa de pH é de 6,5 a 9. Para sulfato usamos 150 mg/L em MP-1 e 380 mg/L em MP-2. Picos não determinam conformidade legal nem mortalidade.')} ${[['Mn · CCME','https://ccme.ca/en/res/2019-manganese-cwqg-scd-1601-en.pdf'],['Cu · Alaska DEC','https://dec.alaska.gov/media/16255/sonafrank-copper-and-aquatic-life-criteria.pdf#page=5'],['pH · EPA','https://www.epa.gov/sites/default/files/2018-10/documents/quality-criteria-water-1986.pdf#page=233'],['SO₄ · D.S. 53','https://www.bcn.cl/leychile/Navegar?idNorma=1063954&idParte=0']].map(link).join(' · ')}</p>


 <p>${t('El río se simula hasta el '+window.fechaFin()+' a las 23:00. El último mapa marino corresponde al 23 a las 08:00. Para el humedal se informa el Maipo antes de la mezcla y para la costa el máximo espacial horario de manganeso disuelto de OpenDrift. Son referencias regionales en fracciones distintas. Las Cruces se muestra como contexto geográfico. Las fichas no calculan dosis, mortalidad ni riesgo alimentario.','The river runs through '+window.fechaFin()+' at 23:00. The last marine map is for December 23 at 08:00. The wetland proxy is freshwater inflow. The sea reference is the hourly spatial maximum of dissolved manganese from OpenDrift. Different fractions must be kept separate. Las Cruces is context only. No dose, mortality or food risk is calculated.','O rio é simulado até '+window.fechaFin()+' às 23h. O último mapa marinho é de 23 de dezembro às 08h. Para o estuário usamos água doce antes da mistura. Para a costa usamos o máximo espacial horário de manganês dissolvido do OpenDrift. São frações distintas. Las Cruces é apenas contexto. Não calculamos dose, mortalidade ou risco alimentar.')}</p>

 <p>${t('Para cobre a 96 h se compara el intervalo estimado de cobre disuelto (2,08 % a 82,3 % del total, según 15 pares de Junta Molina) con ensayos de mortalidad de la misma especie. La química del agua y la forma de exposición difieren. El color expresa el resultado de la comparación y no la probabilidad de muerte.','The 96-hour copper screening uses dissolved fractions (2.08% to 82.3% from 15 pairs at Junta Molina) and same-species mortality tests. Water chemistry and exposure differ. Colors do not indicate mortality probabilities.','A comparação de cobre em 96 h usa frações dissolvidas de 2,08% a 82,3% com 15 pares de Junta Molina e ensaios da mesma espécie. As condições diferem. A cor não representa a probabilidade de morte.')} ${Object.values(cuStudies).map(([,name,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+name+' ↗</a>').join(' · ')}</p>
 <p>${t('En los ensayos se contrasta además la duración publicada con la mayor media de igual duración de manganeso disuelto en la serie local desde el 25 de noviembre. Se integran por trapecios muestras consecutivas, medidas o estimadas, con una separación máxima de 36 horas. Es un criterio exploratorio que evita completar vacíos prolongados. Cada ventana comienza en una hora entera.','A separate exploratory comparison uses dissolved manganese from November 25, averaging over each test duration by trapezoids between samples up to 36 hours apart, with hourly starts. Measured and estimated fractions are included.','Outra análise exploratória integra o manganês dissolvido desde 25 de novembro por trapézios entre amostras medidas ou estimadas com intervalos de até 36 horas, por períodos iguais aos dos ensaios e início a cada hora.')}</p>`;
 $('#rec-met').innerHTML=t('En Junta Molina se suma el nivel estacional de Los Almendros al aporte estimado del derrame en el agua y los sedimentos. En las otras estaciones se usa un nivel previo fijo. Solo se proyecta manganeso. El límite de riego es una referencia independiente de la recuperación ecológica.','At Junta Molina, the seasonal baseline at Los Almendros is added to the estimated spill contribution from water and sediment. Other sites use a fixed baseline. Only manganese is projected. The irrigation limit does not measure ecological recovery.','Em Junta Molina, o nível sazonal de Los Almendros é somado ao aporte estimado do derramamento na água e nos sedimentos. Os outros locais usam nível anterior fixo. Apenas o manganês tem projeção. O limite de irrigação não mede a recuperação ecológica.');
 $('#rec-met').insertAdjacentHTML('beforeend','<p>'+t('Para cada punto y parámetro se comparan las muestras con el mínimo y el máximo del 21 al 24 de noviembre de 2026. Para los metales y el sulfato se considera el máximo previo y para el pH, ambos extremos. Solo hay cuatro muestras previas por punto. La comparación describe un cambio puntual y no acredita la recuperación del ecosistema.','We compare concentrations to the highest of four samples from November 21–24, 2026, and pH to both ends of the range. Individual results cannot confirm ecological recovery.','São usadas quatro amostras de 21 a 24 de novembro de 2026. As concentrações são comparadas com o máximo e o pH com ambos os extremos. Uma amostra não comprova recuperação ecológica.')+'</p><p>'+t('En la costa, el cobre y el sulfato se estiman como aportes adicionales en el eje de mezcla. Se usa la concentración del Maipo sobre el nivel inicial, con el tiempo de viaje y la dilución del escenario central. Las fichas usan 5 km, sin reacciones ni identificación de playas. El cálculo no representa la concentración total en el mar. OpenDrift se usa solo para manganeso disuelto.','Coastal copper and sulfate use the central mixing scenario on the river excess above initial levels. Species cards use 5 km, without reactions or beach attribution. Only dissolved manganese uses OpenDrift.','Cobre e sulfato usam o excesso fluvial e a mistura central na costa. As fichas usam 5 km, sem reações nem identificação de praias. Só o manganês dissolvido usa OpenDrift.')+'</p>');
}
const keys=['mn','cu','so4','ph'];
let lock=false;
const slots=['#explore .vista-resumen','#origen>.lb-intro','#medido>.lb-intro','#regantes>.dir-head','#nota-afecta','#nota-duracion','#metodologia>h2','#simulador>h2','#fuentes>h2'];
for(const key of slots){const target=$(key);if(!target)continue;
 target.insertAdjacentHTML('afterend','<div class="chemrow" translate="no" role="group"></div>')}
$('#dosis-red').closest('details').open=true;
$('#af-mar>details')?.classList.add('mn-only');
document.querySelectorAll('#af-cultivos .lb-blq').forEach(el=>{if(el.querySelector('.taxa'))el.classList.add('mn-only')});
const only='#ensayos,#vida-ssd,#vida-paf,#vida-ensayos,#af-mar>.lb-blq:not(:first-child),#af-plantas>.lb-blq:not(:first-child),#datos-cruzados,#hallazgo,.comparejump,.fieldjump,#tiempo-anual,#riego-tramo';
document.querySelectorAll(only).forEach(e=>e.classList.add('mn-only'));
for(const sel of ['#riego-tramo','[data-draw="plantas"]'])$(sel)?.closest('.flow-example')?.classList.add('mn-only');
document.querySelectorAll('#af-cultivos>.lb-blq,#medido>.lb-blq').forEach(el=>{if(/hortalizas|Manganeso estimado en Los Almendros/.test(el.querySelector('h3')?.textContent))el.classList.add('mn-only')});
const chemRows=()=>document.querySelectorAll('.chemrow');
const inMap=$('#mapa-rio .chemrow');
$('#red-comparar h3').setAttribute('translate','no');
$('#red-comparar h3+p').setAttribute('translate','no');
$('#red-comparar .lb-pie').setAttribute('translate','no');
let lastPos=[0,window.__DATOS.pluma.length-1,'mn','todo'];
window.compararRio=(km,h,par,vista)=>{
 lastPos=[km,h,par,vista];previewCoast(par,h);
 inMap.querySelectorAll('[data-chem]').forEach(b=>{
 const p=b.dataset.chem,v=window.aguaRio(p,h,km);
 b.querySelector('b').textContent=['mar','red'].includes(vista)?'':v==null&&p==='ph'?t('Sin lectura','No reading','Sem leitura'):conc(v,p);
 b.style.setProperty('--chip',v==null?'#8d9ca5':window.ESCALA.color(p,v,p==='so4'?250:p==='ph'?9:.2))
 })
};
function cards(){
 window.verNovedades(chem);
 const mm=D.mediciones.filter(o=>o.param===chem&&o.punto==='RM-LA'&&o.t>='2026-11-25');
 const peak=(chem==='ph'?d3.least:d3.greatest)(mm,z=>z.valor);
 const note=t('Junta Molina · ','Junta Molina · ','Junta Molina · ')+(chem==='ph'?t('Mínimo medido','Measured minimum','Mínimo medido'):t('Máximo medido','Measured maximum','Máximo medido'))+' · '+conc(peak.valor)+' · '+full(peak.t.slice(0,10));
 for(const el of chemRows()){
 el.setAttribute('aria-label',t('Parámetro del agua','Water parameter','Parâmetro da água'));
 const section=el.closest('section').id;
 el.innerHTML=keys.map(p=>`<button type="button" data-chem="${p}" aria-pressed="${chem===p}">${names()[p]}${el===inMap?'<b></b>':''}</button>`).join('')+(['origen','medido','afecta','regantes','fuentes','metodologia'].includes(section)?`<small class="chem-summary">${note}</small>`:'');
 el.onclick=e=>{const btn=e.target.closest('[data-chem]');if(btn){const focus=document.activeElement===btn;choose(btn.dataset.chem);if(focus)el.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}}
 }
 window.compararRio(...lastPos);
 txt('#red-comparar h3',labName(chem)+' · '+t('Comparación de bocatomas','Intake comparison','Comparação de captações'));
 txt('#red-comparar h3+p',t('El valor corresponde al río frente a cada toma, incluso cuando estaba cerrada. Selecciona el canal para ver el detalle.','Values refer to the river at each intake, even if closed. Select a canal for details.','Os valores se referem ao rio em cada captação, mesmo quando fechada. Selecione o canal para ver os detalhes.'));
 txt('#red-comparar .lb-pie',t('Las barras comparan los valores simulados a la hora elegida. Las horas cuentan el tiempo en que el río, frente a la toma, superó la norma de riego y además el doble de su nivel previo al derrame, aunque la toma estuviera cerrada. Con manganeso y cobre, el nivel previo del modelo ya supera la norma en todas las tomas.','Bars compare simulated values at the selected time. The hours count the time the river, at the intake, was above the irrigation standard and also above twice its pre-spill level, even if the intake was closed. For manganese and copper, the model’s prior level already exceeds the standard at every intake.','As barras comparam os valores simulados na hora selecionada. As horas contam o tempo em que o rio, em frente à captação, superou a norma de irrigação e também o dobro do seu nível anterior ao derramamento, mesmo que a captação estivesse fechada. Com manganês e cobre, o nível anterior do modelo já supera a norma em todas as captações.'));
 const fn=$('#ficha-rio .evolucion');if(fn)fn.textContent=labName(chem);
 const src=$('#exports [data-csv="pluma"]');if(src)src.textContent='Manganeso total · CSV';
 const pub=$('#fuentes .chem-summary');if(pub)pub.textContent=t('Muestras de la SMA','SMA samples','Amostras da SMA')+' · '+labName(chem)+' · '+D.mediciones.filter(v=>v.param===chem).length;
 const ct=$('#regantes .chem-summary');
 if(ct)ct.textContent=chem==='ph'?t('Solo mediciones de pH','pH measurements only','Apenas medições de pH'):labName(chem)+' · '+t('Misma escala para el río y el canal','Same scale for river and canal','Mesma escala para rio e canal');
 txt('#nota-red',chem==='ph'?t('Consulta el pH medido por la DGA en 12 puntos de riego.','See the DGA pH readings at 12 irrigation sites.','Consulte o pH medido pela DGA em 12 pontos de irrigação.'):t('El modelo sigue el agua desde la bocatoma en 107 de los 906 trazados. Supone que la toma estaba abierta.','The model tracks water from the intake for 107 of 906 records, assuming an open intake.','O modelo acompanha a água desde a captação em 107 dos 906 registros, supondo a captação aberta.'));
}
const related=['hpar','par','epar','tpar','dpar','spar'];
function choose(p,origin){
 if(lock||!keys.includes(p))return;lock=true;if(chem!==p){picked=null;projection=false}
 try{
 chem=p;document.body.dataset.water=p;
 const par=$('#par-vista');
 if(par.value!==p){par.value=p;par.dispatchEvent(new Event('change',{bubbles:true}))}
 for(const k of related){
 const el=$('[data-st="'+k+'"]');if(!el||el===origin)continue;
 const ok=Array.from(el.options).some(o=>o.value===p);
 if(['dpar','spar'].includes(k))el.closest('.lb-blq')?.classList.toggle('mn-only',!ok);
 if(ok&&el.value!==p){el.value=p;el.dispatchEvent(new Event('input',{bubbles:true}))}
 }
 const sb=$('#sim-params [data-p="'+p+'"]');if(sb&&origin!==sb)sb.click();
 window.refreshWater?.(p);render();
 window.__redibujar()
 }finally{lock=false}
}
$('#par-vista').addEventListener('change',e=>choose(e.target.value,e.target));
for(const k of related){const el=$('[data-st="'+k+'"]');el?.addEventListener('change',()=>choose(el.value,el))}
document.addEventListener('click',e=>{const b=e.target.closest('#sim-params [data-p]');if(b)choose(b.dataset.p,b);if(e.target.closest('[data-tab="simulador"]'))requestAnimationFrame(()=>{lock=true;try{$('#sim-params [data-p="'+chem+'"]')?.click()}finally{lock=false}})});
document.body.dataset.water=chem;


function render(){
 lc=t('es-CL','en-GB','pt-BR');cards();
 txt('#titulo-afecta',t('Posibles efectos del derrame','Potential effects of the spill','Possíveis efeitos do derramamento'));
 txt('#nota-afecta',labName(chem)+' · '+(chem==='ph'?t('Las fichas usan el pH que midió la DGA en Los Almendros. Los demás sitios del Mapocho no tienen mediciones.','Cards use the pH measured by the DGA at Los Almendros. Other Mapocho sites have no measurements.','As fichas usam o pH medido pela DGA em Los Almendros. Os demais locais do Mapocho não têm medições.'):t('El modelo estima cómo cambió la calidad del agua. Cada ficha muestra dónde se registró el organismo y por qué vía pudo estar expuesto.','The model estimates changes in water quality. Each card shows where an organism was recorded and possible exposure pathways.','O modelo estima como variou a qualidade da água. Cada ficha mostra onde o organismo foi registrado e as possíveis vias de exposição.')));
 txt('[data-sub="af-vida"]',t('Agua dulce','Freshwater','Água doce'));
 txt('#eco-header',t('¿El derrame pudo afectar a esta especie?','Could the spill have harmed this species?','O derramamento pode ter afetado esta espécie?'));
 txt('#eco-tests',t('¿Qué efectos se observaron en laboratorio? · 31 ensayos','What did laboratory tests show? · 31 tests','Quais efeitos foram observados no laboratório? · 31 ensaios'));
 txt('#lab-note',t('Estos ensayos se realizaron con otras especies. Sirven para comparar concentraciones, pero no permiten contar cuántos animales del Mapocho enfermaron o murieron.','These tests involve different species. They cannot establish illness or death counts in the Mapocho.','Estes ensaios foram feitos com outras espécies. Não permitem contar mortes ou doenças no Mapocho.'));
 gallery('biodiversidad','river');gallery('bio-mar','sea');gallery('bio-plantas','plants');agro();recovery();references();lab();
 window.actualizarMetodo({chem,labName,n,t,full,offshore,cuRef,acute});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-registros]');if(b&&window.Registros)window.Registros.abrir(b.dataset.registros)});
lang.addEventListener('change',render);render();
})();
