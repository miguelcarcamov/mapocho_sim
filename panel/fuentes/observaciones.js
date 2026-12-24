// Las observaciones se agrupan por día. Solo el modelo usa el reloj horario.
(()=>{
const rows=window.__DATOS.observaciones_territoriales;
const host=document.getElementById('obs24'), dialog=document.getElementById('obs24-dialog');
const t=(a,b,c)=>({en:b,pt:c})[document.querySelector('#idioma').value]||a;
const colors={lab:'#215e97',sensor:'#007768',reporte:'#aa541d',pendiente:'#215e97'};
const layers=['lab','sensor','reporte'];
const layer=r=>r.tipo==='pendiente'?'lab':r.tipo;
const title=k=>({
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
const cut=()=>day>='2026-12-24'?
 '<span class="ob-model">'+icon('reloj')+t('Proyección del 24 dic','Dec 24 projection','Projeção de 24 dez')+'</span><span>'+t('Muestras de la empresa · 22 dic','Latest company samples · Dec 22','Amostras da empresa · 22 dez')+'</span><span>'+t('DGA en Los Almendros · 23 dic, 20:44','DGA at Los Almendros · Dec 23, 20:44','DGA em Los Almendros · 23 dez, 20h44')+'</span>':
 '<span>'+icon('calendar')+t('Registros acumulados hasta el ','Records through ','Registros até ')+date(day)+'</span>';
function render(){
 const wasOpen=!!host.querySelector('[aria-expanded=true]');
 const pending=filtered.find(r=>r.tipo==='pendiente');
 const counts=layers.map(k=>filtered.filter(r=>layer(r)===k).length);
 const lab=counts[0]-Number(!!pending);
 const hints=[lab+' '+t('con resultados','with results','com resultados')+(pending?t(' · 1 pendiente',' · 1 pending',' · 1 pendente'):''),
 t('Lecturas de instrumentos en terreno','Field instrument readings','Leituras de instrumentos em campo'),
 t('Observaciones con ubicación aproximada','Observations at approximate locations','Observações com localização aproximada')];
 const label=t('Capas del mapa','Map layers','Camadas do mapa');
 host.innerHTML=`<div class="ob-cut">${cut()}</div>
 <div class="ob-actions"><div class="ob-menu">
 <button type="button" data-menu aria-expanded="${wasOpen}" aria-controls="ob-options">${icon('layers')}<span class="ob-wide">${label}</span><span class="ob-short">${t('Capas','Layers','Camadas')}</span><span class="ob-count"></span>${icon('chevron')}</button>
 <div id="ob-options" role="group" aria-label="${label}" ${wasOpen?'':'hidden'}>
 <div class="ob-top"><b>${t('Mostrar en el mapa','Show on map','Mostrar no mapa')}</b><button type="button" data-hide aria-label="${t('Cerrar','Close','Fechar')}">${icon('close')}</button></div>
 <p>${t('Observatorio Ciudadano y otras fuentes · hasta el ','Citizen Observatory and other sources · through ','Observatório Cidadão e outras fontes · até ')}${date(day)}</p>
 ${layers.map((k,i)=>`<button type="button" role="switch" aria-checked="${active.has(k)}" data-layer="${k}" ${counts[i]?'':'disabled'}>${dot(k)}<span><b>${title(k)} · ${counts[i]}</b><small>${counts[i]?hints[i]:t('Sin registros a esta fecha','No records yet','Sem registros até esta data')}</small></span><span class="ob-switch"></span></button>`).join('')}
 ${pending?`<button type="button" data-pending>${icon('reloj')}<span><b>${safe(pending.lugar)} · ${date(pending.fecha)}</b><small>${title('pendiente')}</small></span>${icon('arrow')}</button>`:''}
 <p class="ob-help">${t('Los números del mapa agrupan registros cercanos. Selecciona un punto para ver sus datos.','Numbers on the map group nearby records. Select a point for details.','Os números no mapa agrupam registros próximos. Selecione um ponto para ver os dados.')}</p>
 </div></div>
 <button type="button" data-all aria-haspopup="dialog">${icon('libro')}${t('Ver ','View ','Ver ')+word(filtered.length)}</button></div>`;
 update();
}
function update(){
 const n=layers.filter(k=>active.has(k)&&filtered.some(r=>layer(r)===k)).length;
 const badge=host.querySelector('.ob-count');
 if(!badge)return;
 badge.textContent=n+' '+(n===1?t('activa','active','ativa'):t('activas','active','ativas'));
 badge.setAttribute('aria-label',n+' '+(n===1?t('capa activa','active layer','camada ativa'):t('capas activas','active layers','camadas ativas')));
 for(const b of host.querySelectorAll('[data-layer]')) b.setAttribute('aria-checked',String(!b.disabled&&active.has(b.dataset.layer)));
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
 const k=b.dataset.layer;
 if(k){if(active.has(k))active.delete(k);else active.add(k);update();plot();return}
 const pending=b.hasAttribute('data-pending');
 toggle(false,pending);
 show(pending?filtered.filter(r=>r.tipo==='pendiente'):null);
};
document.addEventListener('click',e=>{if(!host.contains(e.target))toggle(false)});
host.addEventListener('focusout',e=>{if(e.relatedTarget&&!host.contains(e.relatedTarget))toggle(false)});
host.addEventListener('keydown',e=>{if(e.key==='Escape'&&host.querySelector('[aria-expanded=true]')){e.preventDefault();e.stopPropagation();toggle(false,true)}});
const units={Mn:'mg/L',Mnd:'mg/L',Cu:'mg/L',pH:'',CE:'µS/cm',SDT:'mg/L',T:'°C',TU:'NTU'};
const results=r=>Object.keys(units).filter(k=>r[k]!=null).map(k=>(k==='Mnd'?t('Mn disuelto','Dissolved Mn','Mn dissolvido'):k)+' '+safe(String(r[k]).replace(/[.,]/,t(',','.',',')))+' '+units[k]).join(' · ');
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
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',d3.dsvFormat(';').format(pick())],{type:'text/csv;charset=utf-8'}));a.download='Mapocho_observaciones_'+day+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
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
