// Registro de controles de agua distribuida, sin deduplicar resultados.
(()=>{
 const $=s=>document.querySelector(s), P=window.panelData.potable, lang=$('#idioma');
 const t=(es,en,pt)=>({en,pt})[lang.value]||es;
 const ico=n=>window.LB.icono(n,'ico').outerHTML;
 const distinct=(k,p)=>Array.from(new Set(p.map(r=>r[k]))).sort((a,b)=>a.localeCompare(b,'es'));
 const newest=[...P].sort((a,b)=>(b.fecha+b.hora).localeCompare(a.fecha+a.hora));
 const norm=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 let wasOpen=false,site='',param='';
 function render(){
 const b=document.createElement('details');b.className='mx-lab';b.id='agua-distribuida';b.open=wasOpen;
 b.innerHTML='<summary>'+ico('tanque')+'<span>'+t('Agua potable distribuida','Distributed drinking water','Água potável distribuída')+' <em>· SISS · '+t('1 nov – 27 dic','Nov 1 – Dec 27','1 nov – 27 dez')+'</em></span>'+ico('chevron')+'</summary><p>'+t('Las tres planillas preliminares de la SISS contienen 3.947 filas. Se conservan 50 repeticiones tras normalizar las fechas y tres filas sin resultado. El signo «&lt;» indica un valor inferior al límite informado. Esval omite la unidad.','The three preliminary SISS spreadsheets contain 3,947 rows. We retain 50 repeats after date normalization and three missing results. “&lt;” means below the reported limit. Esval omits units.','As três planilhas preliminares da SISS têm 3.947 linhas. Preservamos 50 repetições após normalizar datas e três resultados ausentes. «&lt;» indica um valor abaixo do limite informado. A Esval não indica unidade.')+'</p><div class="ri-filters"><label>'+t('Localidad','Locality','Localidade')+'<select id="ri-loc"></select></label><label>'+t('Parámetro','Parameter','Parâmetro')+'<select id="ri-par"></select></label><button id="ri-csv" type="button">CSV</button></div><p aria-live="polite" id="ri-count"></p><div class="mx-scroller" tabindex="0"><table><thead><tr>'+[t('Toma','Sampled','Coleta'),t('Lugar','Place','Local'),t('Parámetro','Parameter','Parâmetro'),t('Resultado','Result','Resultado'),t('Empresa','Company','Empresa'),t('Fila de origen','Source row','Linha na fonte')].map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr></thead><tbody></tbody></table></div>';
 $('#datos-recientes').append(b);
 b.ontoggle=()=>{wasOpen=b.open;if(wasOpen)draw()};
 const a=$('#ri-loc'),m=$('#ri-par');
 function set(s,k,p,v){s.replaceChildren(new Option(t('Todas las opciones','All','Todas as opções'),''),...distinct(k,p).map(n=>new Option(n,n)));s.value=v;if(!s.value)s.value=''}
 set(a,'lugar',P,site);
 function draw(){
  site=a.value;const p=newest.filter(r=>!site||r.lugar===site);
  set(m,'parametro',p,param);param=m.value;
  const f=p.filter(r=>!param||r.parametro===param);
  $('#ri-csv').onclick=()=>window.bajarCSV('SISS_agua_distribuida',f);
  $('#ri-count').textContent=t('Vista de las primeras ','Showing the first ','Exibição das primeiras ')+Math.min(f.length,80)+t(' de ',' of ',' de ')+f.length+t(' filas. El CSV incluye toda la selección.',' rows. CSV includes the full selection.',' linhas. O CSV inclui toda a seleção.');
  b.querySelector('tbody').innerHTML=f.slice(0,80).map(r=>'<tr>'+[r.fecha.split('-').reverse().join('/')+' '+r.hora,r.lugar,r.parametro,(r.valor||'—')+' '+r.unidad,r.empresa].map(v=>'<td>'+norm(v)+'</td>').join('')+'<td><a href="'+norm(r.url)+'" target="_blank" rel="noopener">'+norm(r.hoja)+' · '+r.fila+'</a></td></tr>').join('');
 }
 a.onchange=draw;m.onchange=()=>{param=m.value;draw()};
 if(wasOpen)draw();
 $('#ri-water').innerHTML='<button type="button" data-ver="agua-distribuida">'+t('Explorar controles SISS','Explore SISS tests','Ver controles da SISS')+'</button>';
 }
 render();lang.addEventListener('change',render);
 if(location.hash==='#agua-distribuida')window.panelNavigate('agua-distribuida',false,true);
})();
