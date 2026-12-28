// Las observaciones se agrupan por día. Solo el modelo usa el reloj horario.
(()=>{
const rows=window.__DATOS.observaciones_territoriales;
const host=document.getElementById('obs24'), dialog=document.getElementById('obs24-dialog');
const t=(a,b,c)=>({en:b,pt:c})[document.querySelector('#idioma').value]||a;
const colors={serie:'#326b92',puntual:'#326b92',maximo:'#326b92',lab:'#215e97',sensor:'#007768',reporte:'#aa541d',pendiente:'#215e97'};
const layers=['lab','sensor','reporte','serie'];
const layer=r=>['maximo','puntual'].includes(r.tipo)?'serie':r.tipo==='pendiente'?'lab':r.tipo;
const title=k=>({
 serie:t('Captación San Enrique','San Enrique intake','Captação San Enrique'),
 maximo:t('Máximo diario de Mn','Daily Mn maximum','Máximo diário de Mn'),
 puntual:t('Lectura puntual de Mn','Spot Mn reading','Leitura pontual de Mn'),
 lab:t('Muestreos de agua','Water sampling','Coletas de água'),
 sensor:t('Mediciones ciudadanas','Citizen measurements','Medições cidadãs'),
 reporte:t('Reportes ciudadanos','Citizen reports','Relatos da comunidade'),
 pendiente:t('Resultados pendientes de publicación','Results awaiting publication','Resultados aguardando publicação')
})[k];
const icon=k=>'<svg class="ico" aria-hidden="true"><use href="#ic-'+k+'"/></svg>';
const category=k=>({agua:t('Agua','Water','Água'),fauna:t('Fauna silvestre','Wildlife','Fauna silvestre'),cultivos:t('Cultivos y suelos','Crops and soils','Culturas e solos'),animales:t('Animales domésticos','Domestic animals','Animais domésticos'),vegetacion:t('Vegetación','Vegetation','Vegetação')})[k]||k;
const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dot=k=>'<i style="background:'+colors[k]+'"></i>';
const date=s=>s.slice(8,10)+'/'+s.slice(5,7);
const active=new Set(['sensor']);let day='',view,points,filtered=[],group=null;
const word=n=>n+' '+(n===1?t('registro','record','registro'):t('registros','records','registros'));
const pendingNote=()=>t('SECOS y el Observatorio de la Costa UC informaron que tomaron muestras en el estuario del Maipo. Al cierre de esta versión, la fuente no incluía resultados de laboratorio. Se desconoce la concentración de metales en esas muestras.','SECOS and the UC Coastal Observatory reported sampling the Maipo estuary. The source provided no laboratory results at the time of this update. Metal concentrations in those samples remain unknown.','O SECOS e o Observatório da Costa UC informaram a coleta no estuário do Maipo. Até esta atualização, a fonte não havia divulgado resultados de laboratório. As concentrações de metais nessas amostras são desconhecidas.');
const C=k=>window.LBcifras.cifra(k),fin=window.__DATOS.cortes[0].fin_mapa.slice(0,10);
const cut=()=>day>=fin?
 '<span class="ob-model">'+icon('reloj')+t('Proyección del '+C('fin_dia')+' dic','Dec '+C('fin_dia')+' projection','Projeção de '+C('fin_dia')+' dez')+'</span><span>'+t('Muestras de la empresa · '+C('sma_ult_dia')+' dic','Latest company samples · Dec '+C('sma_ult_dia'),'Amostras da empresa · '+C('sma_ult_dia')+' dez')+'</span><span>'+t('DGA en Los Almendros · '+C('dga_ult_dia')+' dic, '+C('dga_ult_hora'),'DGA at Los Almendros · Dec '+C('dga_ult_dia')+', '+C('dga_ult_hora'),'DGA em Los Almendros · '+C('dga_ult_dia')+' dez, '+C('dga_ult_hora'))+'</span>':
 '<span>'+icon('calendar')+t('Registros acumulados hasta el ','Records through ','Registros até ')+date(day)+'</span>';
const infra=[]; // [clave, color, nombre, nota, cantidad]
function armarInfra(){
 infra.length=0;
 infra.push(['potable','#1f6fb2',t('Bocatomas de agua potable','Drinking-water intakes','Captações de água potável'),t('Aguas Cordillera en el Mapocho, según el registro de derechos de la DGA','Aguas Cordillera on the Mapocho, from the DGA water-rights register','Aguas Cordillera no Mapocho, segundo o registro de direitos da DGA'),(window.CAPTACIONES||[]).length]);
 infra.push(['riego','#714299',t('Bocatomas de riego','Irrigation intakes','Captações de irrigação'),t('Canales que captan directo del río, según el inventario de la CNR','Canals drawing directly from the river, from the CNR inventory','Canais que captam direto do rio, segundo o inventário da CNR'),window.tomasRiego().length]);
}
function render(){
 armarInfra();
 const wasOpen=!!host.querySelector('[aria-expanded=true]');
 const pending=filtered.find(r=>r.tipo==='pendiente');
 const counts=layers.map(k=>filtered.filter(r=>layer(r)===k).length);
 const lab=counts[0]-Number(!!pending);
 const hints=[lab+' '+t('con resultados','with results','com resultados')+(pending?t(' · 1 pendiente',' · 1 pending',' · 1 pendente'):''),
 t('Lecturas de instrumentos en terreno','Field instrument readings','Leituras de instrumentos em campo'),
 t('Observaciones con ubicación aproximada','Observations at approximate locations','Observações com localização aproximada'),t('Máximos diarios y lectura de la SISS','Daily peaks and SISS reading','Máximos diários e leitura da SISS')];
 const label=t('Puntos en el mapa','Map markers','Pontos no mapa');
 host.innerHTML=`<div class="ob-cut">${cut()}</div>
 <div class="ob-actions"><div class="ob-menu">
 <button type="button" data-menu aria-expanded="${wasOpen}" aria-controls="ob-options">${icon('layers')}<span class="ob-wide">${label}</span><span class="ob-short">${t('Puntos en el mapa','Map markers','Pontos no mapa')}</span><span class="ob-count"></span>${icon('chevron')}</button>
 <div id="ob-options" role="group" aria-label="${label}" ${wasOpen?'':'hidden'}>
 <div class="ob-top"><b>${t('Mostrar en el mapa','Show on map','Mostrar no mapa')}</b><button type="button" data-hide aria-label="${t('Cerrar','Close','Fechar')}">${icon('close')}</button></div>
 <p>${t('Observatorio Ciudadano y otras fuentes · hasta el ','Citizen Observatory and other sources · through ','Observatório Cidadão e outras fontes · até ')}${date(day)}</p>
 ${layers.map((k,i)=>`<button type="button" role="switch" aria-checked="${active.has(k)}" data-layer="${k}" ${counts[i]?'':'disabled'}>${dot(k)}<span><b>${title(k)} · ${counts[i]}</b><small>${counts[i]?hints[i]:t('Sin registros a esta fecha','No records yet','Sem registros até esta data')}</small></span><span class="ob-switch"></span></button>`).join('')}
 <p class="ob-sub">${t('Infraestructura','Infrastructure','Infraestrutura')}</p>
 ${infra.map(([k,color,nombre,nota,n])=>`<button type="button" role="switch" aria-checked="${!!window.capasMapa[k]}" data-infra="${k}">${'<i class="ob-'+k+'" style="background:'+color+'"></i>'}<span><b>${nombre} · ${n}</b><small>${nota}</small></span><span class="ob-switch"></span></button>`).join('')}
 ${pending?`<button type="button" data-pending>${icon('reloj')}<span><b>${safe(pending.lugar)} · ${date(pending.fecha)}</b><small>${title('pendiente')}</small></span>${icon('arrow')}</button>`:''}
 <p class="ob-help">${t('Los números del mapa agrupan registros cercanos. Selecciona un punto para ver sus datos.','Numbers on the map group nearby records. Select a point for details.','Os números no mapa agrupam registros próximos. Selecione um ponto para ver os dados.')}</p>
 </div></div>
 <button type="button" data-all aria-haspopup="dialog">${icon('libro')}${t('Ver ','View ','Ver ')+word(filtered.length)}</button></div>`;
 update();
}
function update(){
 const n=layers.filter(k=>active.has(k)&&filtered.some(r=>layer(r)===k)).length+Object.values(window.capasMapa).filter(Boolean).length;
 const badge=host.querySelector('.ob-count');
 if(!badge)return;
 badge.textContent=n+' '+(n===1?t('grupo','group','grupo'):t('grupos','groups','grupos'));
 badge.setAttribute('aria-label',n+' '+(n===1?t('capa activa','active layer','camada ativa'):t('capas activas','active layers','camadas ativas')));
 for(const b of host.querySelectorAll('[data-layer]')) b.setAttribute('aria-checked',String(!b.disabled&&active.has(b.dataset.layer)));
 for(const b of host.querySelectorAll('[data-infra]')) b.setAttribute('aria-checked',String(!!window.capasMapa[b.dataset.infra]));
}
function toggle(open,focus=false){
 const btn=host.querySelector('[data-menu]');if(!btn)return;
 btn.setAttribute('aria-expanded',open);
 host.querySelector('#ob-options').hidden=!open;
 if(focus)btn.focus({preventScroll:true});
}
host.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-menu')){toggle(b.getAttribute('aria-expanded')!=='true');return}
 if(b.hasAttribute('data-hide')){toggle(false,true);return}
 if(b.dataset.infra){const q=b.dataset.infra;window.capasMapa[q]=!window.capasMapa[q];update();window.Rutas?.repintar?.();return}
 const k=b.dataset.layer;
 if(k){if(active.has(k))active.delete(k);else active.add(k);update();plot();return}
 const pending=b.hasAttribute('data-pending');
 toggle(false,pending);
 show(pending?filtered.filter(r=>r.tipo==='pendiente'):null);
};
document.addEventListener('click',e=>{if(!host.contains(e.target))toggle(false)});
host.addEventListener('focusout',e=>{if(e.relatedTarget&&!host.contains(e.relatedTarget))toggle(false)});
host.addEventListener('keydown',e=>{if(e.key==='Escape'&&host.querySelector('[aria-expanded=true]')){e.preventDefault();e.stopPropagation();toggle(false,true)}});
const units={SO4:'mg/L',Zn:'mg/L',Al:'mg/L',Ni:'mg/L',MnMax:'mg/L',MnP:'mg/L',As:'mg/L',Fe:'mg/L',Mo:'mg/L',Cd:'mg/L',Mn:'mg/L',Mnd:'mg/L',Cu:'mg/L',pH:'',CE:'µS/cm',SDT:'mg/L',T:'°C',TU:'NTU'};
const results=r=>Object.keys(units).filter(k=>r[k]!=null).map(k=>(k==='MnMax'?title('maximo'):k==='MnP'?title('puntual'):k==='Mnd'?t('Mn disuelto','Dissolved Mn','Mn dissolvido'):k)+' '+safe(String(r[k]).replace(/[.,]/,t(',','.',',')))+' '+units[k]).join(' · ');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function article(r){
 const pend=r.tipo==='pendiente';
 return `<article><div class="ob-meta">${dot(layer(r))}${title(layer(r))}<time>${r.fecha_aprox?'≈ ':''}${date(r.fecha)} ${safe(r.hora)}</time></div>
 <b>${safe(r.lugar)}</b>
 ${pend?`<div class="ob-info"><strong>${icon('reloj')}${title(r.tipo)}</strong>${pendingNote()}</div>`:`<div>${r.categoria?safe(category(r.categoria)):results(r)||title(r.tipo)}</div>`}
 <small><a target="_blank" rel="noopener" href="${safe(r.url)}">${safe(r.fuente)}</a>${r.via?' · <a target="_blank" rel="noopener" href="'+safe(r.via)+'">'+(r.via.includes('alertasanitaria')?'Alerta Sanitaria':'Observatorio')+'</a>':''}${r.aprox?' · '+t('Ubicación aproximada','Approximate location','Local aproximado'):''} ${safe(r.id)}</small></article>`;
}
function show(set){
 group=set;const list=set||filtered;
 const one=list.length===1, label=t('Buscar por lugar o fuente','Search by location or source','Buscar por local ou fonte');
 const name=one?t('Detalle del registro','Record details','Detalhes do registro'):set?t('Registros del punto','Records at this point','Registros do ponto'):t('Registros del mapa','Map records','Registros do mapa');
 dialog.setAttribute('aria-labelledby','ob-title');
 dialog.innerHTML=`<div class="ob-top"><div><b id="ob-title">${name}</b><p>${t('Observatorio Ciudadano y otras fuentes · hasta el ','Citizen Observatory and other sources · through ','Observatório Cidadão e outras fontes · até ')}${date(day)}</p></div>
 <button data-close aria-label="${t('Cerrar','Close','Fechar')}">${icon('close')}</button></div>
 ${!one?`<div class="ob-search"><input type="search" placeholder="${label}" aria-label="${label}"><select aria-label="${t('Filtrar por tipo','Filter by type','Filtrar por tipo')}"><option value="">${t('Todos los tipos','All types','Todos os tipos')}</option>${layers.filter(k=>list.some(r=>layer(r)===k)).map(k=>'<option value="'+k+'">'+title(k)+'</option>').join('')}</select></div>`:''}
 <div class="obs-list" tabindex="0"></div>
 <div class="ob-bottom"><span role="status"></span><button data-csv>${icon('download')}${t('Descargar CSV','Download CSV','Baixar CSV')}</button></div>`;
 const sel=dialog.querySelector('select'),search=dialog.querySelector('input'),box=dialog.querySelector('.obs-list'),csv=dialog.querySelector('[data-csv]');
 const pick=()=>list.filter(r=>(!sel?.value||layer(r)===sel.value)&&(!search?.value||norm([r.lugar,r.fuente,r.id,category(r.categoria),title(r.tipo),r.via].join(' ')).includes(norm(search.value.trim()))));
 function fill(){
  const a=pick();csv.disabled=!a.length;
  dialog.querySelector('[role=status]').textContent=word(a.length);
  const note=a.some(r=>r.tipo==='reporte')?t('Los reportes ciudadanos describen observaciones en ubicaciones aproximadas. Por sí solos no permiten determinar la causa.','Citizen reports have approximate locations and do not establish cause.','Os relatos têm localização aproximada e não comprovam a causa.'):a.some(r=>r.tipo==='sensor')?t('Una lectura de pH no indica cuánto manganeso contiene el agua.','A pH reading does not quantify manganese.','Uma leitura de pH não quantifica manganês.'):'';
  const banner=note?'<p class="ob-note">'+note+'</p>':'';
  const pending=a.filter(r=>r.tipo==='pendiente');
  box.innerHTML=a.length?pending.map(article).join('')+banner+a.filter(r=>r.tipo!=='pendiente').map(article).join(''):'<p class="ob-note">'+(list.length?t('No hay coincidencias. Prueba con otro lugar o fuente.','No matches. Try another location or source.','Nenhum resultado. Tente outro local ou fonte.'):t('Sin registros hasta el ','No records through ','Sem registros até ')+date(day)+'.')+'</p>';
  box.scrollTop=0;
 }
 if(sel)sel.onchange=fill;if(search)search.oninput=fill;fill();
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 csv.onclick=()=>{
 window.bajarCSV('observaciones_'+day,pick())};
 if(!dialog.open)dialog.showModal()
}
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dialog.close()}});
function plot(){
 if(!view)return;const {project,w,h,sea}=view;
 const menu=host.querySelector('.ob-menu');if(menu){menu.hidden=!!sea;if(sea)toggle(false)}
 points??=d3.select('#water').append('g').attr('id','obs-puntos').attr('translate','no');
 points.selectAll('*').remove();if(sea)return;
 const sets=[];
 for(const r of filtered){
  if(!active.has(layer(r)))continue;
  const [x,y]=project(r);if(x<0||x>w||y<0||y>h)continue;
  let set=sets.find(s=>Math.hypot(s.x-x,s.y-y)<21);
  if(!set){set={x,y,rows:[]};sets.push(set)}set.rows.push(r)
 }
 for(const s of sets){
  const a=s.rows[0],n=s.rows.length,desc=n>1?n+' '+t('registros','records','registros'):a.lugar+' · '+date(a.fecha)+' · '+(category(a.categoria)||results(a)||title(a.tipo));
  const g=points.append('g').attr('class','mark').attr('role','button').attr('tabindex',0).attr('aria-label',desc).attr('transform','translate('+s.x+','+s.y+')').style('pointer-events','all').style('cursor','pointer');
  g.append('circle').attr('r',n>1?11:7).attr('stroke','white').attr('stroke-width',2).attr('fill',new Set(s.rows.map(layer)).size>1?'#314155':colors[a.tipo]);
  if(n===1&&a.tipo==="pendiente"){g.select("circle").attr("r",10);g.append("path").attr("d","M0 -5V0L4 2").attr("stroke","white").attr("fill","none").attr("stroke-width",2)}
  if(n>1)g.append('text').attr('text-anchor','middle').attr('dy','0.35em').attr('fill','white').style('font','bold 11px sans-serif').text(n);
  g.append('title').text(desc);g.on('click',e=>{e.stopPropagation();show(s.rows)}).on('keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();e.stopPropagation();show(s.rows)}})
 }
}
window.obs24=(v,time)=>{const newDay=time.slice(0,10);if(v)view=v;if(day!==newDay){day=newDay;filtered=rows.filter(r=>r.fecha<=day);render();if(dialog.open&&!group)show(null)}else if(!v)return;plot()};
window.addEventListener('load',()=>{render();plot()});
document.querySelector('#idioma').addEventListener('change',()=>{render();plot();if(dialog.open)show(group)});
})();
