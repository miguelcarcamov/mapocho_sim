// Pulso rectangular de un soluto conservativo en un tramo fluvial uniforme.
// La sección de entrada se supone completamente mezclada y el caudal constante.
(function(root){
'use strict';
function solve({Q,q,c,h,u,L,D},step){
 if(![Q,q,c,h,u,L,D].every(Number.isFinite)||Math.min(Q,h,u,L,D)<=0||q<0||c<0)throw RangeError('Datos del tramo');
 const x=L*1000,duration=h*3600,adv=x/u,width=Math.sqrt(2*D*x/(u*u*u));
 const mix=q*c/(1000*Q+q),at=s=>mix*Math.max(0,step(x,s,{v:u,D})-step(x,s-duration,{v:u,D}));
 const end=duration+adv+Math.max(4*width,adv*.08);
 const ts=new Set([0,adv,adv+duration,adv+duration/2,end]);
 for(let i=0;i<=340;i++){
  ts.add(end*i/340);
  for(const off of [0,duration]){
   const s=adv+off+width*(i-170)/20;
   if(s>0&&s<end)ts.add(s);
  }
 }
 const curve=[...ts].sort((a,b)=>a-b).map(s=>[s/3600,at(s)]);
 return {curve,mix,adv:adv/3600,kg:q*c*duration/1e6,peak:curve.reduce((a,b)=>a[1]>=b[1]?a:b),at};
}
root.solveReach=solve;
})(typeof window==='undefined'?module.exports:window);
if(typeof window!=='undefined')(()=>{
'use strict';
const {dep,regions,rivers,refs,zone,otherStations}=window.CHILE_SIM;
const $=s=>document.querySelector(s),panel=$('#cl-national'),section=$('#simulador'),menu=$('#cl-modes');
const t=(es,en,pt)=>({en,pt})[$('#idioma').value]||es;
const txt=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const num=(v,n=2)=>v>0&&v<.00001?'< '+(.00001).toLocaleString(t('es-CL','en-GB','pt-BR'),{maximumFractionDigits:5}):v>0&&v<.0001?v.toLocaleString(t('es-CL','en-GB','pt-BR'),{maximumSignificantDigits:1}):v.toLocaleString(t('es-CL','en-GB','pt-BR'),{maximumFractionDigits:n});
const opt=(v,label)=>'<option value="'+txt(v)+'">'+txt(label)+'</option>';
const status=['ACTIVO','INACTIVO','ABANDONADO','EN CONSTRUCCION','EN REVISION','ELIMINADO'];
const names=()=>[t('Activo','Active','Ativo'),t('Inactivo','Inactive','Inativo'),t('Abandonado','Abandoned','Abandonado'),t('En construcción','Under construction','Em construção'),t('En revisión','Under review','Em revisão'),t('Eliminado','Removed','Removido')];
const colors=['#007974','#4766b5','#b46228','#803d87','#976e07','#88949a'];
const damShape='M-11 7L-7 -3H-5L-3 -8H3L5 -3H7L11 7Z';
const damBars='M-6 2H6M-3 -3H3';
const title=r=>r[1]+' · '+r[3]+' · '+r[0];
const pos=r=>[r[6],r[7]], stage=r=>status.indexOf(r[5]);
const project=([x,y])=>[(x+72)*.82,-y-17];
const invert=([x,y])=>[x/.82-72,-y-17];
const toPath=d3.line().x(p=>project(p)[0]).y(p=>project(p)[1]);
toPath.digits?.(6);
const vecinos=(window.VECINOS||[]).map(([name,parts])=>[name,parts.map(a=>toPath(a)+'Z').join('')]);
const PAIS={Argentina:()=>'Argentina',Bolivia:()=>t('Bolivia','Bolivia','Bolívia'),'Perú':()=>t('Perú','Peru','Peru')};
// País en que cae un punto fuera de Chile, o null si queda en Chile o en el mar.
const paisDe=p=>regions.some(([,ps])=>ps.some(a=>d3.polygonContains(a,p)))?null:(window.VECINOS||[]).find(([,ps])=>ps.some(a=>d3.polygonContains(a,p)))?.[0]||null;
const boundaries=regions.map(([name,parts])=>[name,parts.map(a=>toPath(a)+'Z').join('')]);
const paths=Object.entries(rivers).map(([name,parts])=>[name,parts.map(toPath).join('')]);
// Caja de cada río en coordenadas del mapa: descarta rápido los que están lejos del toque.
const cajas=Object.entries(rivers).map(([n,ps])=>{const c=[Infinity,Infinity,-Infinity,-Infinity];for(const a of ps)for(const w of a){const [x,y]=project(w);c[0]=Math.min(c[0],x);c[1]=Math.min(c[1],y);c[2]=Math.max(c[2],x);c[3]=Math.max(c[3],y)}return [n,c]});
const riverNames=Object.keys(rivers).sort((a,b)=>a.localeCompare(b,'es'));
const inputSpec=()=>[
 ['Q',t('Caudal del río','River flow','Vazão do rio'),'m³/s',20,.01,100000],
 ['u',t('Velocidad','Speed','Velocidade'),'m/s',.8,.01,15],
 ['L',t('Distancia de consulta','Evaluation distance','Distância de consulta'),'km',10,.01,5000],
 ['D',t('Dispersión','Dispersion','Dispersão'),'m²/s',20,.01,5000],
 ['q',t('Descarga líquida','Liquid discharge','Descarga líquida'),'L/s',10,0,100000],
 ['h',t('Duración','Duration','Duração'),'h',2,.01,720],
 ['c',t('Exceso en la descarga','Excess in discharge','Excesso na descarga'),'mg/L',100,0,1e6]
];
let national=false,selected=null,point=[-70.4511,-33.3706],list=dep,zoom,svg,base,rLayer,points,focus,overview;
const bounds=[[-77,-56.2],[-65,-17.1]];
function switchMode(v){
 if(!v)stopPlay();
 national=v;section.classList.toggle('cl-on',v);panel.hidden=!v;
 $('#cl-original').setAttribute('aria-pressed',!v);$('#cl-chile').setAttribute('aria-pressed',v);
 if(v&&!svg)mount();
 if(!v)requestAnimationFrame(()=>window.gwSimRepaint?.());
}
function modes(){
 menu.innerHTML='<button id="cl-original">Mapocho · Los Bronces</button><button id="cl-chile">'+t('Chile · otros ríos y relaves','Chile · other rivers and tailings','Chile · outros rios e rejeitos')+'</button>';
 $('#cl-original').onclick=()=>switchMode(false);$('#cl-chile').onclick=()=>switchMode(true);
 switchMode(national)
}
function mount(){
 const states=names();
 panel.innerHTML=`
 <div class="cl-top"><strong>${t('Ríos y relaves de Chile','Chilean rivers and tailings','Rios e rejeitos do Chile')}</strong><span>${t('1.231 estaciones DGA · SERNAGEOMIN','1,231 DGA stations · SERNAGEOMIN','1.231 estações DGA · SERNAGEOMIN')} · ${dep.length} ${t('registros','records','registros')}</span></div>
 <div class="cl-grid"><div class="cl-geo">
 <div id="cl-hint" role="status"></div>
 <div class="cl-icons"><span><svg viewBox="-13 -13 26 26"><path d="M0 12C-2 8 -10 3 -10 -3A10 10 0 0 1 10 -3C10 3 2 8 0 12" fill="#913761"/><circle cy="-3" r="4" fill="white"/></svg>${t('Descarga','Release','Descarga')}</span>
 <span><svg viewBox="-13 -13 26 26"><circle r="8" fill="white" stroke="#006599" stroke-width="3"/><circle r="3.5" fill="#006599"/></svg>${t('Estación DGA','DGA station','Estação DGA')}</span>
 <span><svg viewBox="-13 -13 26 26"><path fill="#945013" d="${damShape}"/><path stroke="white" stroke-width="2" d="${damBars}"/></svg>${t('Relave','Tailings','Rejeito')}</span></div>
<div class="cl-map"><svg id="cl-atlas" viewBox="0 0 710 470" aria-label="Chile" role="group"></svg>
 <svg id="cl-mini" viewBox="-4.7 0 10.8 40" aria-label="Chile continental"></svg>
 <div class="cl-zoom"><button data-z="2" aria-label="Zoom +">+</button><button data-z=".5" aria-label="Zoom −">−</button><button data-z="0" aria-label="Chile">⌂</button></div>
 <div id="cl-count"></div><div id="cl-tip" hidden></div></div>
 <div id="cl-player" hidden></div>
 <div class="cl-key">${states.map((l,i)=>'<span><svg width="17" height="17" viewBox="-13 -13 26 26"><path fill="'+colors[i]+'" d="'+damShape+'"/><path stroke="white" stroke-width="1.7" d="'+damBars+'"/></svg>'+l+'</span>').join('')}</div>
 <details class="cl-deposit-filter"><summary>${t('Filtrar depósitos de relaves','Filter tailings sites','Filtrar depósitos de rejeitos')}</summary><div class="cl-filters"> <label><span id="cl-radius-label"></span><select id="cl-radius">${[5,10,25,50,100].map(n=>opt(n,n+' km')).join('')+opt('all','Chile')}</select></label><input id="cl-find" type="search" placeholder="${t('Buscar depósito, faena, comuna o código','Search facility, mine, town or code','Buscar depósito, mina, município ou código')}" aria-label="${t('Buscar depósito','Find facility','Buscar depósito')}">
 <select id="cl-region" aria-label="Región">${opt('',t('Todas las regiones','All regions','Todas as regiões'))+[...new Set(dep.map(r=>r[4]))].map(x=>opt(x,x)).join('')}</select>
 <select id="cl-state" aria-label="Estado">${opt('',t('Todos los estados','All statuses','Todos os estados'))+states.map((x,i)=>opt(status[i],x)).join('')}</select></div>
 </details> </div><div class="cl-form">
 <div class="cl-place"><h3>${t('Escenario hipotético','Hypothetical scenario','Cenário hipotético')}</h3>
 <div class="cl-query"><input id="cl-lookup" type="search" autocomplete="off" aria-label="Buscar río, comuna o estación" placeholder="${t('Buscar río, comuna o estación','Find river, town or station','Buscar rio, município ou estação')}"><div id="cl-options" hidden></div></div>
 <label>${t('Río o curso de agua','River or waterway','Rio ou curso de água')}<select id="cl-riv"><option hidden value="station">DGA</option>${riverNames.map(k=>opt(k,k)).join('')+opt('other',t('Otro río…','Other river…','Outro rio…'))}</select></label>
 <input id="cl-other" hidden maxlength="90" placeholder="${t('Nombre del río','River name','Nome do rio')}" aria-label="Río">
 <div id="cl-station-id" hidden></div>
 <label id="cl-site-label">${t('Punto de descarga','River entry point','Ponto de entrada no rio')}<select id="cl-site"></select></label>
 <div id="cl-near" aria-live="polite"></div></div><div class="cl-rest">
 <div class="cl-local"><label><span id="cl-dep-label"></span><select id="cl-dep"></select></label>
</div>
 <div id="cl-closest" aria-live="polite"></div><div id="cl-info"></div>

 <details id="cl-settings"><summary>${t('Ajustes del escenario','Scenario settings','Ajustes do cenário')}</summary>
 <label>${t('Sustancia','Substance','Substância')}<select id="cl-metal">${[t('Manganeso','Manganese','Manganês'),t('Cobre','Copper','Cobre'),t('Sulfato','Sulfate','Sulfato'),t('Soluto conservativo','Conservative solute','Soluto conservativo')].map(k=>opt(k,k)).join('')}</select></label>
 <div class="cl-fields">${inputSpec().map(([id,name,unit,val,min,max])=>'<label>'+name+' ('+unit+')<input id="cl-'+id+'" type="number" step="any" min="'+min+'" max="'+max+'" value="'+val+'" required></label>').join('')}</div>
 <button id="cl-reset">${t('Restablecer el ejemplo','Reset defaults','Restaurar exemplo')}</button></details>
 <small id="cl-assume"></small><button id="cl-run">${t('Simular','Simulate','Simular')} <span>→</span></button>
 <div class="cl-note">${t('Se supone que la descarga ya entró al río. La ubicación no prueba una conexión hidráulica. El caudal inicial es el medio anual que publica la DGA para los ríos principales y un valor de ejemplo en los demás. La sustancia solo cambia el rótulo: el cálculo no incluye pérdidas ni reacciones.','Discharge is assumed to have entered the river. Location does not establish connectivity. The initial flow is the mean annual value published by DGA for main rivers and an example value elsewhere. The substance only changes the label: the calculation includes no losses or reactions.','Pressupõe-se entrada da descarga no rio. A localização não prova conexão hidráulica. A vazão inicial é a média anual publicada pela DGA para os rios principais e um valor de exemplo nos demais. A substância só muda o rótulo: o cálculo não inclui perdas nem reações.')}</div></div></div></div>
 <div id="cl-results" hidden ></div>
 <details id="cl-method"><summary>${t('Método, alcance y fuentes','Method, scope and sources','Método, alcance e fontes')}</summary>
 <p>${t('El mapa incluye 1.505 trazados o grupos de tramos del MOP. La búsqueda incluye estaciones activas e inactivas. Se vinculan por nombre y hasta 1 km de distancia al eje. Las demás se muestran solo como puntos. Los puntos numerados son ubicaciones geométricas, sin medición asociada. La sugerencia usa la menor distancia horizontal a las líneas generalizadas. No determina cuenca, flujo real ni trayectoria de una falla. Un río ingresado por nombre solo se representa mediante la distancia de cálculo.','The map shows facilities and 1,505 mapped reaches. Distances use the nearest point of the selected river or the isolated station. The local axis or the drainage network is followed to its outlet. Partial reaches have an assumed direction. A typed river uses modeled distance only.','O mapa mostra depósitos e 1.505 trechos de referência. A distância usa o ponto mais próximo do rio ou a estação isolada. O eixo local ou a rede de drenagem segue até a saída. Em trechos parciais supõe-se a direção. Um rio digitado usa apenas distância simulada.')}</p>
 <p>${t('Se simula un pulso rectangular de soluto conservativo tras mezcla completa. El incremento inicial es q C / (1000 Q + q), con q en L/s y Q en m³/s. Se restan dos soluciones al escalón de advección y dispersión 1D separadas por la duración del pulso. Caudal y velocidad constantes. La masa es el exceso inyectado. No modela rotura de tranques, lodos, sedimentos, acuíferos ni toxicidad. La consulta en un km no recorta la simulación. Se sigue el eje local o la red de drenaje hasta su salida. En tramos parciales solo se indica una dirección hipotética. La distancia de cada depósito se mide hasta el punto más próximo del cauce dibujado o hasta la estación si está aislada. El color del río representa el aumento simulado y el de los círculos, el estado del depósito.','A rectangular conservative pulse is fully mixed at entry. Initial excess is q C / (1000 Q + q). The 1D advection–dispersion step response is subtracted at the pulse duration. Constant flow and speed. No dam failure, slurry, sediment, groundwater or toxicity modeling.','Pulso conservativo retangular com mistura completa. Excesso de entrada q C / (1000 Q + q). Diferença de duas respostas ao degrau por advecção e dispersão 1D. Vazão e velocidade constantes. Não simula rompimento, lama, sedimentos, aquíferos ou toxicidade.')}</p>
 <a href="https://www.hydrosheds.org/products/hydrorivers" target="_blank" rel="noopener">HydroRIVERS v1 · Lehner &amp; Grill (2013)</a> ·
 <a target="_blank" rel="noopener" href="https://geoportal.cl/index.php/geoportal/catalog/44151/depositos-de-relaves-puntos">SERNAGEOMIN 2026</a> · <a href="https://rest-sit.mop.gob.cl/arcgis/rest/services/MAPA_BASE/RED_HIDROGRAFICA/MapServer/10" target="_blank" rel="noopener">MOP · Ríos</a> · <a href="https://mapas2.mop.gob.cl/" target="_blank" rel="noopener">DGA · Red Hidrométrica</a> · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a></details>`;
 drawMap();
 for(const id of ['find','region','state','radius'])$('#cl-'+id).oninput=()=>filter(true);
 $('#cl-dep').onchange=e=>pick(dep.find(r=>r[0]===e.target.value)||null);
 $('#cl-riv').onchange=()=>{river(false)};
 $('#cl-site').onchange=e=>{recordEntry(refsHere.find(r=>r[0]===e.target.value)||null,true)};
 $('#cl-lookup').oninput=lookup;
 $('#cl-lookup').onkeydown=e=>{if(e.key==='Escape')$('#cl-options').hidden=true;if(e.key==='Enter'&&!$('#cl-options').hidden)$('#cl-options button')?.click()};
 $('#cl-options').onclick=searchAction;
 panel.querySelector('.cl-query').addEventListener('keydown',e=>{
  if($('#cl-options').hidden)return;
  if(e.key==='Escape'){$('#cl-options').hidden=true;$('#cl-lookup').focus();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  const items=[$('#cl-lookup'),...$('#cl-options').querySelectorAll('button')];
  e.preventDefault();items[Math.min(items.length-1,Math.max(0,items.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)))].focus();
 });
 panel.onclick=e=>{if(!e.target.closest('.cl-query'))$('#cl-options').hidden=true};
 $('#cl-reset').onclick=()=>{for(const [k,,,v] of inputSpec())$('#cl-'+k).value=v;$('#cl-metal').selectedIndex=0;caudalPropio=false;caudalInicial();invalidate()};
 $('#cl-settings').oninput=e=>{if(e.target.id==='cl-Q')caudalPropio=true;invalidate()};$('#cl-other').oninput=invalidate;
 $('#cl-run').onclick=run;
 $('#cl-radius').value='25';entry=selectedRef=anchor=selected=previousKey=null;
 focus.attr('display','none');{$('#cl-riv').value='Río Mapocho';river(false,null,refs['Río Mapocho'].find(r=>norm(r[1]).includes('almendros')))}
}
function drawMap(){
 svg=d3.select('#cl-atlas');base=svg.append('g');
 const land=g=>g.selectAll('path').data(boundaries).join('path').attr('d',d=>d[1]).attr('fill','#f2f0df').style('opacity',1).attr('stroke','#93a5a0').attr('stroke-width',.85).attr('vector-effect','non-scaling-stroke');
 const lados=g=>g.append('g').attr('class','cl-vecinos').attr('pointer-events','none').selectAll('path').data(vecinos).join('path').attr('d',d=>d[1]).attr('fill','#dfe1de').attr('stroke','#c3c9c6').attr('stroke-width',.7).attr('vector-effect','non-scaling-stroke');
 lados(base);land(base.append('g'));
 const rotulos=base.append('g').attr('class','cl-paises').attr('pointer-events','none').selectAll('text').data([['Argentina',[-68.2,-34]],['Argentina',[-70.2,-45]],['Bolivia',[-67.6,-20.4]],['Perú',[-71.6,-16.9]]]).join('text').attr('text-anchor','middle').attr('fill','#6a7772').style('font','italic 600 13px sans-serif').text(d=>PAIS[d[0]]());
 rLayer=base.append('g').attr('class','cl-rios').selectAll('path').data(paths).join('path').attr('d',d=>d[1]).attr('vector-effect','non-scaling-stroke').attr('fill','none');
 rLayer.attr('cursor','pointer').append('title').text(d=>d[0]);
 flow=base.append('g').attr('class','cl-flow').attr('pointer-events','none');
 points=base.append('g');
 focus=base.append('g').attr('pointer-events','none');
 focus.append('circle').attr('r',10).attr('fill','none').attr('stroke','#142e42').attr('stroke-width',2);
 focus.append('circle').attr('r',7.5).attr('fill','none').attr('stroke','white').attr('stroke-width',2);
 focus.append('rect').attr('y',-39).attr('height',23).attr('rx',5).attr('fill','#12374b');
 focus.append('text').attr('y',-23).attr('text-anchor','middle').attr('fill','white').attr('font-size',12).attr('font-weight',600);
 startFlag();
 overview=d3.select('#cl-mini');lados(overview);land(overview.append('g'));overview.append('g').attr('class','cl-puntos-mini');overview.append('rect').attr('class','cl-window').attr('fill','#00766918').attr('stroke','#007669').attr('stroke-width',.15);
 overview.on('click',e=>center(invert(d3.pointer(e,overview.node())),95));
 zoom=d3.zoom().scaleExtent([11,16000]).extent([[0,0],[710,470]]).on('zoom',e=>{
  const z=e.transform;entryScale(z);flowScale(z);base.attr('transform',z);
  points.selectAll('g').attr('transform',r=>'translate('+project(pos(r))+')scale('+(z.k>100?.88:.62)*(panel.clientWidth<600?1.45:1)/z.k+')');
  focus.attr('transform','translate('+project(point)+')scale('+1/z.k+')');
  rotulos.attr('transform',d=>'translate('+project(d[1])+')scale('+1/z.k+')');
  const a=z.invert([0,0]);overview.select('.cl-window').attr('x',a[0]).attr('y',a[1]).attr('width',710/z.k).attr('height',470/z.k);
  $('#cl-tip').hidden=true;
 });
 // En pantallas táctiles el navegador puede redirigir un toque a un símbolo
 // vecino. Para el cauce se conserva el punto de contacto original.
 let touch=null;
 svg.node().addEventListener('touchstart',e=>{
  const r=e.touches[0],el=document.elementFromPoint(r.clientX,r.clientY);
  touch=e.touches.length===1&&el&&!el.closest('.cl-dam,.cl-stations-layer')?
   {x:r.clientX,y:r.clientY,t:performance.now()}:null;
 },{capture:true,passive:true});
 svg.node().addEventListener('touchmove',e=>{
  const r=e.touches[0];
  if(touch&&(e.touches.length!==1||Math.hypot(r.clientX-touch.x,r.clientY-touch.y)>6))touch=null;
 },{capture:true,passive:true});
 svg.node().addEventListener('click',e=>{
  const a=touch;touch=null;
  if(!a||performance.now()-a.t>800||Math.hypot(e.clientX-a.x,e.clientY-a.y)>26)return;
  e.stopImmediatePropagation();mark({clientX:a.x,clientY:a.y});
 },true);
 svg.call(zoom).on('dblclick.zoom',null).on('click',mark);
 function mark(e){
  if(e.defaultPrevented)return;
  const p=invert(d3.zoomTransform(svg.node()).invert(d3.pointer(e,svg.node())));
  if(p[1]<-57||p[1]>-16||p[0]<-79||p[0]>-64)return;
  const z=d3.zoomTransform(svg.node());
  const k=$('#cl-riv').value,q=project(p);
  const lejos=foot=>{const r=project(foot);return Math.hypot(q[0]-r[0],q[1]-r[1])*z.k};
  const propio=rivers[k]?Tramo.locate(p,rivers[k]).foot:null;
  if(propio&&lejos(propio)<=22){river(false,propio);return}
  // El toque no cae en el río elegido: se busca el más cercano entre todos y, si está a mano, pasa a ser el elegido.
  const margen=24/z.k;let cerca=null;
  for(const [n,c] of cajas){
   if(q[0]<c[0]-margen||q[0]>c[2]+margen||q[1]<c[1]-margen||q[1]>c[3]+margen)continue;
   const foot=Tramo.locate(p,rivers[n]).foot,d=lejos(foot);
   if(d<=22&&(!cerca||d<cerca.d))cerca={n,foot,d};
  }
  if(cerca){
   $('#cl-riv').value=cerca.n;river(false,cerca.foot);
   $('#cl-hint').textContent=t('Río elegido: ','Selected river: ','Rio escolhido: ')+cerca.n+'. '+t('La descarga quedó en el punto que tocaste.','The release is at the point you tapped.','A descarga ficou no ponto tocado.');return
  }
  $('#cl-hint').textContent=t('No hay un río en ese punto. Toca una línea azul. Si está muy junta con otras, acerca el mapa.','There is no river at that point. Tap a blue line. If lines are crowded, zoom in.','Não há um rio nesse ponto. Toque em uma linha azul. Se houver muitas juntas, aproxime o mapa.');
  $('#cl-hint').classList.add('cl-miss');
 }
 for(const b of panel.querySelectorAll('[data-z]'))b.onclick=()=>+b.dataset.z?svg.call(zoom.scaleBy,+b.dataset.z):fit(bounds);
}
function center(p,k){
 const [x,y]=project(p);
 svg.call(zoom.transform,d3.zoomIdentity.translate(355,235).scale(k).translate(-x,-y))
}
function fit(coords){
 if(!coords.length)coords=bounds;
 const xs=d3.extent(coords,p=>p[0]),ys=d3.extent(coords,p=>p[1]);
 center([d3.mean(xs),d3.mean(ys)],Math.min(9500,450/(.82*(xs[1]-xs[0])||.01),345/(ys[1]-ys[0]||.01)))
}
let candidates=[],previousKey=null;
function filter(change){
 const k=$('#cl-riv').value, tracing=rivers[k],single=k==='station';
 const region=$('#cl-region').value,st=$('#cl-state').value,search=norm($('#cl-find').value);
 const radius=$('#cl-radius');radius.disabled=!tracing&&!single;
 const limit=radius.disabled||radius.value==='all'?Infinity:+radius.value;
 const filtered=dep.filter(r=>(!region||r[4]===region)&&(!st||r[5]===st)&&norm(r.slice(0,5).join(' ')).includes(search));
 candidates=Tramo.nearby(filtered,tracing,single?entry:null,limit);
 list=candidates.map(a=>a.site);
 const lost=selected&&!list.includes(selected);
 if(lost){
  selected=null;focus.attr('display','none');$('#cl-info').textContent='';
  if(entry)point=entry;
 }
 const distance=v=>v==null?'':(v<.01?'< 0,01':num(v,v<1?2:1))+' km';
 const scope=single?t('de la estación','from station','da estação'):t('del cauce','from river','do rio');
 const caption=Number.isFinite(limit)?' · ≤ '+limit+' km '+scope:' · Chile';
 $('#cl-count').textContent=list.length+' '+t('relaves','sites','depósitos')+caption;
 $('#cl-dep').innerHTML=opt('',t('Sin relave','No tailings site','Sem depósito'))+candidates.map(({site,d})=>opt(site[0],(d==null?'':distance(d)+' · ')+title(site))).join('');
 $('#cl-dep').value=selected?.[0]||'';
 const note=$('#cl-closest'),a=candidates[0];
 note.replaceChildren();
 if(lost)note.append(t('Selección fuera del filtro. ','Selection outside filter. ','Seleção fora do filtro. '));
 if(!list.length){
  note.append(t('Sin depósitos en este filtro. Amplía el radio o revisa los filtros.','No sites. Increase the radius or check filters.','Sem depósitos. Aumente o raio ou revise os filtros.'));
 }else if(a.d!=null&&!selected){
  const b=document.createElement('button');b.type='button';b.id='cl-first';
  b.textContent=t('Más cercano','Nearest','Mais próximo')+' · '+a.site[1]+' · '+distance(a.d);
  b.onclick=()=>pick(a.site);note.append(b);
 }
 $('#cl-closest').hidden=!note.childNodes.length;
 $('#cl-dep-label').textContent=t('Relaves','Tailings sites','Depósitos')+' ('+list.length+') · '+t('opcional','optional','opcional');
 $('#cl-radius-label').textContent=single?t('Desde la estación','From station','Da estação'):t('Desde el río','From river','Do rio');
 $('#cl-tip').hidden=true;
 points.selectAll('g').data(list,r=>r[0]).join(enter=>{
  const g=enter.append('g').attr('class','cl-dam');
  g.append('path').attr('d',damShape).attr('stroke','white').attr('stroke-width',2).attr('stroke-linejoin','round');
  g.append('path').attr('d',damBars).attr('stroke','white').attr('stroke-width',1.7);
  return g;
 }).attr('fill',r=>colors[stage(r)]).attr('data-site',r=>r[0]).attr('cursor','pointer')
 .on('click',(e,r)=>{e.stopPropagation();pick(r)}).on('pointerenter',(e,r)=>{
  const a=$('#cl-tip'),d=candidates.find(c=>c.site===r).d;
  a.hidden=false;a.textContent=title(r)+' · '+names()[stage(r)]+(d==null?'':' · '+distance(d)+' '+scope)
 }).on('pointerleave',()=>$('#cl-tip').hidden=true);
 overview.select('.cl-puntos-mini').selectAll('circle').data(list).join('circle').attr('cx',r=>project(pos(r))[0]).attr('cy',r=>project(pos(r))[1]).attr('r',.13).attr('fill',r=>colors[stage(r)]);
 svg.call(zoom.transform,d3.zoomTransform(svg.node()));
 if(lost)recordEntry(selectedRef);
 if(change&&!panel.classList.contains('playing-reach'))frameSites();
 previousKey=k;
 return !!lost;
}
function frameSites(){
 const lines=rivers[$('#cl-riv').value];
 const nodes=[...(lines?lines.flat():entry?[entry]:[]),...list.map(pos)];
 fit(nodes);
}
function pick(r,recenter=true){
 selected=r;focus.attr('display',r?null:'none');
 if(r)point=pos(r);
 $('#cl-dep').value=r?r[0]:'';
 $('#cl-tip').hidden=true;
 $('#cl-info').textContent=r?r[2]+' · '+names()[stage(r)]+' · '+r[4]:'';
 const label=r?r[1].slice(0,27):'';
 focus.select('text').text(label);
 const len=focus.select('text').node().getComputedTextLength()+20;
 focus.select('rect').attr('width',len).attr('x',-len/2);
 if(r&&rivers[$('#cl-riv').value]){
  const row=candidates.find(c=>c.site===r);
  if(row&&Tramo.km(row.foot,entry)>.02){
   const b=document.createElement('button');b.type='button';b.id='cl-snap';
   b.textContent=t('Mover entrada al punto más cercano','Use closest entry point','Usar entrada mais próxima')+' · '+num(row.d,2)+' km';
   b.onclick=()=>{river(false,row.foot);fit([pos(r),row.foot])};
   $('#cl-info').append(b)
  }
 }
 filter(false);recordEntry(selectedRef);
 if(r&&$('#cl-snap'))$('#cl-hint').textContent=t('Elegiste un relave. La descarga sigue en su punto del río hasta que uses «Mover entrada al punto más cercano».','You selected a tailings site. The release stays at its river point until you use “Use closest entry point”.','Você escolheu um depósito. A descarga continua no ponto do rio até usar «Usar entrada mais próxima».');
 if(recenter&&r)fit(entry?[point,entry]:[point]);
}
let entry=null,anchor=null,pins,flag,selectedRef=null,refsHere=[];
const indexed=Object.entries(refs).flatMap(([k,rows])=>rows.map(r=>[k,r])).concat(otherStations.map(r=>['station',r]));
const stationLine=r=>r[1]+' · '+r[2]+' · '+r[0];
const coord=p=>p[1].toFixed(5)+', '+p[0].toFixed(5);
function lookup(){
 // «Aysén» y «Aisén» son el mismo nombre; «Bío Bío» y «Calle Calle» se encuentran con y sin espacio.
 const query=norm($('#cl-lookup').value).replace(/ays[eé]n/g,'aisen').split(/\s+/).filter(Boolean);
 const llano=s=>norm(s).replace(/aysen/g,'aisen');
 const match=s=>query.every(q=>llano(s).includes(q)||llano(s).replace(/[\s-]+/g,'').includes(q));
 const results=$('#cl-options');
 if(!query.length){results.hidden=true;return}
 const junto=query.join(''),propio=k=>llano(k.split(' · ')[0]).replace(/^(rio|estero|quebrada|arroyo) (de |del |de la |de las |de los |el |la |los |las )?/,'').replace(/[\s-]+/g,'');
 // Primero el nombre exacto, después los que parten igual, los que lo contienen y al final los que coinciden por región o comuna.
 const orden=k=>{const n=propio(k);return n===junto?0:n.startsWith(junto)?1:match(k.split(' · ')[0])?2:match(k)?3:4};
 const rs=riverNames.filter(k=>match(k+' '+zone[k])).map(k=>[orden(k),k]).sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1],'es')).map(a=>a[1]);
 const sites=indexed.filter(([k,r])=>match(stationLine(r)));
 results.innerHTML=rs.slice(0,8).map(k=>'<button type="button" data-river="'+txt(k)+'">'+txt(k)+' <small>'+txt(zone[k])+'</small></button>').join('')+
 sites.slice(0,24).map(([k,r])=>'<button type="button" data-ref="'+r[0]+'">'+txt(r[1])+' <small>'+txt(r[2])+' · '+r[0]+'</small></button>').join('')||'<span>'+t('Sin coincidencias. Puedes tocar el mapa o elegir Otro río.','No matches. Tap the map or select Other river.','Sem resultados. Toque no mapa ou escolha Outro rio.')+'</span>';
 results.hidden=false;
}
function searchAction(e){
 const b=e.target.closest('button');if(!b)return;
 const tuple=b.dataset.ref?indexed.find(([k,r])=>r[0]===b.dataset.ref):null;
 const k=tuple?tuple[0]:b.dataset.river;
 $('#cl-riv').focus({preventScroll:true});
 $('#cl-options').hidden=true;$('#cl-lookup').value='';
 $('#cl-riv').value=k;
 river(false,null,tuple?.[1]);invalidate()
}
function startFlag(){
 pins=base.append('g').attr('class','cl-stations-layer');
 flag=base.append('g').attr('pointer-events','none').attr('class','cl-entry');
 flag.append('path').attr('d','M0,0 C-2,-3 -12,-12 -12,-19 A12,12 0 1,1 12,-19 C12,-12 2,-3 0,0Z').attr('fill','#913761').attr('stroke','white').attr('stroke-width',2);
 flag.append('circle').attr('cy',-19).attr('r',4).attr('fill','white');
 flag.append('text').attr('x',0).attr('y',-36).attr('text-anchor','middle').style('font','bold 13px sans-serif').attr('fill','#004f7c').attr('paint-order','stroke').attr('stroke','#fff').attr('stroke-width',4)
}
function entryScale(z){
 if(!flag)return;
 const boost=panel.clientWidth<600?1.5:1;
 if(entry)flag.attr('transform','translate('+project(entry)+')scale('+boost/z.k+')');
 pins.selectAll('g').attr('transform',r=>'translate('+project([r[3],r[4]])+')scale('+boost/z.k+')');
}
function recordEntry(row,zoomTo=false){
 $('#cl-hint').classList.remove('cl-miss');
 selectedRef=row;entry=row?[row[3],row[4]]:anchor;caudalInicial();
 const k=$('#cl-riv').value;
 $('#cl-hint').textContent=rivers[k]?t('Toca el río azul para ubicar la descarga.','Tap the blue river to set the release.','Toque no rio azul para posicionar a descarga.'):(entry?t('Se buscará la salida desde la estación.','Look up outlet from station.','Buscar saída desde a estação.'):t('Sin trazado. Se simula por distancia.','Unmapped. Simulated by distance.','Sem traçado. Simulação por distância.'));
 $('#cl-site').value=row?row[0]:'auto';
 $('#cl-site-label').hidden=!entry||k==='station';
 flag.attr('display',entry?null:'none');
 if(!selected&&entry){point=entry;focus.attr('display','none');$('#cl-info').textContent=''}
 if(entry){
  flag.select('text').text(k==='station'?row[2]:k.split(' · ')[0]);
  const z=d3.zoomTransform(svg.node());
  entryScale(z);
  const gap=selected?d3.geoDistance(point,entry)*6371:0;
  const dist=selected?' · '+num(gap,2)+' km '+t('al depósito','to facility','ao depósito'):'';
  $('#cl-near').textContent=(row&&row[0].startsWith('p-')?t('Punto de referencia','Reference point','Ponto de referência'):
    row?'DGA '+row[0]+' · '+row[6]+(row[5]>0?' · ≈ '+row[5]+' m '+t('de la estación','from station','da estação'):''):t('Entrada supuesta','Assumed entry','Entrada hipotética'))+' · '+coord(entry)+dist;
  if(zoomTo)center(entry,Math.max(700,Math.min(1800,z.k)))
 }else $('#cl-near').textContent=t('Tramo hipotético sin trazado asociado.','Hypothetical reach without a mapped line.','Trecho hipotético sem traçado associado.');
 invalidate();
}
function installSites(k,auto,clicked,chosen){
 const traced=!!rivers[k];
 const label=$('#cl-site');
 refsHere=traced?[...refs[k]].sort((a,b)=>a[2].localeCompare(b[2],'es')||a[1].localeCompare(b[1],'es')):[];
 if(traced){
  const nodes=rivers[k].flat().sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
  const stride=Math.max(1,Math.round((nodes.length-1)/4));
  for(let j=0;j<5&&j*stride<nodes.length;j++){
   const a=nodes[j*stride];refsHere.push(['p-'+j,t('Punto','Point','Ponto')+' '+(j+1),'',a[0],a[1],0,'']);
  }
  anchor=clicked||Tramo.reference(rivers[k]);
  label.innerHTML=opt('auto',clicked?t('Descarga marcada en el mapa','Map selection','Ponto marcado no mapa'):auto?t('Punto más cercano','Closest point','Ponto mais próximo'):t('Punto de referencia','Reference point','Ponto de referência'))+
    refsHere.map(r=>opt(r[0],r[0].startsWith('p-')?r[1]+' · '+coord([r[3],r[4]]):r[2]+' · '+r[1].replace(/^R[ií]o [^ ]+ (En )?/i,''))).join('');
 }else anchor=null;
 pins.selectAll('*').remove();
 const markers=pins.selectAll('g').data(refsHere.filter(r=>!r[0].startsWith('p-'))).join('g').attr('cursor','pointer');
 markers.append('circle').attr('r',6.5).attr('stroke','#006599').attr('stroke-width',2).attr('fill','white');
 markers.append('circle').attr('r',2.9).attr('fill','#006599');
 markers
  .on('click',(e,r)=>{e.stopPropagation();recordEntry(r,true)}).append('title').text(stationLine);
 recordEntry(chosen||null,!!chosen);
}
function river(auto,clicked=null,chosen=null){
 const k=$('#cl-riv').value;
 $('#cl-lookup').value='';$('#cl-options').hidden=true;
 $('#cl-other').hidden=k!=='other';
 $('#cl-station-id').hidden=k!=='station';
 if(k==='station')$('#cl-station-id').textContent=stationLine(chosen)+' · '+t('Estación sin trazado asociado','Station without mapped river','Estação sem traçado associado');
 rLayer.attr('stroke',d=>d[0]===k?'#006baf':'#78b0c7').attr('stroke-width',d=>d[0]===k?3.6:1.25);
 rLayer.filter(d=>d[0]===k).raise();
 if(k!==previousKey){
  caudalPropio=false;
  if(selected){selected=null;focus.attr('display','none');$('#cl-info').textContent=''}
  for(const el of ['find','region','state'])$('#cl-'+el).value='';
  if(previousKey&&$('#cl-radius').value==='all')$('#cl-radius').value='25';
 }
 installSites(k,auto,clicked,chosen);
 filter(false);
 if(selected)pick(selected,false);
 if(!clicked)frameSites();
}
// Caudal inicial: el medio anual de la estación más cercana del mismo río en el Atlas del Agua 2016 de la DGA. Si el río no
// está en esa tabla, quedan 20 m³/s como ejemplo. Un caudal escrito por la persona no se toca hasta restablecer o cambiar de río.
let caudalPropio=false,origenQ=null;
function caudalInicial(){
 const k=$('#cl-riv').value,filas=(window.__DATOS.caudales_rios||[]).filter(r=>k==='station'?r.codigo===selectedRef?.[0]:r.rios.includes(k));
 const a=entry&&filas.length?filas.reduce((m,r)=>Tramo.km(entry,[r.lon,r.lat])<Tramo.km(entry,[m.lon,m.lat])?r:m):filas[0];
 if(caudalPropio)return;
 origenQ=a||null;$('#cl-Q').value=a?a.q:20;
}
const notaQ=()=>caudalPropio?t('Caudal escrito por ti.','Flow entered by you.','Vazão informada por você.'):origenQ?t('Caudal medio anual en ','Mean annual flow at ','Vazão média anual em ')+origenQ.estacion+' (DGA, Atlas del Agua 2016).':t('Caudal de ejemplo. Cámbialo por el del río si lo conoces.','Example flow. Replace it with the river flow if you know it.','Vazão de exemplo. Troque pela do rio se a conhecer.');
function invalidate(){
 clearPlayback();
 $('#cl-results').hidden=true;
 const n=k=>num(+$('#cl-'+k).value,2);
 $('#cl-assume').textContent=$('#cl-metal').value+' · '+n('L')+' km · '+n('Q')+' m³/s · '+n('h')+' h. '+notaQ();
}
function run(){
 const params={};
 for(const [key] of inputSpec()){
  const i=$('#cl-'+key);
  if(!i.checkValidity()){$('#cl-settings').open=true;i.reportValidity();return}
  params[key]=+i.value;
 }
 const name=$('#cl-riv').value==='station'?selectedRef[1]:$('#cl-riv').value==='other'?$('#cl-other').value.trim()||t('Otro río','Other river','Outro rio'):$('#cl-riv').value;
 const key=$('#cl-riv').value,drain=Drainage.route(Tramo,SALIDAS,window.__DATOS.mapa_rio,rivers[key],key,entry,key==='station'?selectedRef?.[0]:null);
 const locationRequested=params.L;
 if(drain)params.L=Math.min(params.L,drain.length);
 const length=drain?.length||params.L*1.5,tail=window.solveReach({...params,L:length},window.GWphysics.step);
 const fuera=drain?paisDe(drain.path.at(-1).p):null;
 const terminal=fuera?PAIS[fuera]():drain?.end==='sea'?t('Mar','Sea','Mar'):drain?.end==='inland'?t('Interior','Inland','Interior'):t('Fin','End','Fim');
 const res=window.solveReach(params,window.GWphysics.step),out=$('#cl-results'),metal=$('#cl-metal').value;
 const compact=panel.clientWidth<600,chartWidth=compact?440:890,endX=chartWidth-28;
 const last=Math.max(tail.curve.at(-1)[0],res.curve.at(-1)[0]);
 const x=d3.scaleLinear().domain([0,last]).range([65,endX]),y=d3.scaleLinear().domain([0,res.peak[1]||1]).nice().range([170,15]);
 const line=d3.line().x(d=>x(d[0])).y(d=>y(d[1]))(res.curve);
 const outlet=d3.line().x(d=>x(d[0])).y(d=>y(d[1]))(tail.curve);
 const metric=(label,v)=>'<div>'+label+'<b>'+v+'</b></div>';
 out.innerHTML='<div class="cl-top"><strong>'+txt(name)+(selectedRef&&$('#cl-riv').value!=='station'?' · '+txt(selectedRef[1].replace(/^R[ií]o [^ ]+ En /i,'')):entry&&!selectedRef?' · '+coord(entry):'')+' · '+txt(metal)+' · '+num(params.L)+' km</strong><button id="cl-csv">CSV ↓</button></div><div class="cl-metrics">'+
 metric(t('Tiempo de viaje medio','Mean travel time','Tempo médio de percurso'),num(res.adv,3)+' h')+
 metric(t('Aumento máximo simulado','Peak modeled increase','Aumento máximo simulado'),'+'+num(res.peak[1],5)+' mg/L')+
 metric(t('Masa adicional','Additional mass','Massa adicional'),num(res.kg,4)+' kg')+
 '</div><svg viewBox="0 0 '+chartWidth+' 205" role="img" aria-label="mg/L · h">'+y.ticks(4).map(v=>'<path d="M65 '+y(v)+' H'+endX+'" stroke="#d9e7ec"/><text x="59" y="'+(y(v)+4)+'" text-anchor="end">'+num(v,5)+'</text>').join('')+
 x.ticks(compact?4:7).map(v=>'<text x="'+x(v)+'" y="192" text-anchor="middle">'+num(v,3)+' h</text>').join('')+
 '<path d="'+outlet+' L'+endX+' 170 H65 Z" fill="#f4e3cf"/><path d="'+outlet+'" fill="none" stroke="#a74c12" stroke-width="2.5"/><path d="'+line+' L'+endX+' 170 H65 Z" fill="#d6efea"/><path d="'+line+'" fill="none" stroke="#057870" stroke-width="2.7"/><line id="cl-track" y1="12" y2="170" stroke="#153d53" stroke-dasharray="4 3"/><circle id="cl-dot" r="5.5" stroke="white" stroke-width="2"/></svg>'+
 '<p>'+t('Aumento sobre el fondo en mg/L desde el inicio de la descarga. Simulación sin calibración local. No indica calidad del agua ni predice una falla.','Excess above baseline in mg/L since release began. Uncalibrated scenario. Does not determine water quality or predict failure.','Aumento sobre o fundo em mg/L desde o início da descarga. Sem calibração local. Não indica qualidade da água nem prevê falhas.')+'</p>';
 out.hidden=false;
 out.insertAdjacentHTML('beforeend','<div class="cl-graph-key"><b>'+num(params.L,2)+' km</b><b>'+terminal+' · '+num(length,2)+' km</b></div>');
 if(drain)out.insertAdjacentHTML('beforeend','<p>'+txt(drain.source)+(drain.gap==null?'':' · '+t('Ajuste al eje','Snap to line','Ajuste ao eixo')+' ≈ '+num(drain.gap*1000,0)+' m')+(drain.source==='HydroRIVERS'?' · '+t('Trazado generalizado: al acercar puede separarse del río dibujado.','Generalized line: it may drift from the mapped river when zoomed in.','Traçado generalizado: ao aproximar pode se afastar do rio desenhado.'):'')+(fuera?' · '+t('El recorrido sale de Chile hacia ','The route leaves Chile for ','O percurso sai do Chile rumo a ')+PAIS[fuera]()+'.':'')+(drain.aparta!=null?' · '+t('Revisa el recorrido: la red de drenaje se aparta del río elegido a menos de 1 km de la descarga.','Check the route: the drainage network leaves the selected river within 1 km of the release.','Confira o percurso: a rede de drenagem se afasta do rio escolhido a menos de 1 km da descarga.'):'')+' · '+t('Caudal y velocidad constantes, incluso tras las confluencias.','Constant flow and speed across confluences.','Vazão e velocidade constantes nas confluências.')+(locationRequested>length?' '+t('Punto de evaluación limitado al final del trazado.','Evaluation point limited to the end of the route.','Ponto limitado ao fim da rota.'):'')+'</p>');
 playback(params,res,last,x,y,drain,tail,terminal,fuera);
 $('#cl-csv').onclick=()=>{
  const safe=v=>/^[=+@\-\t\r]/.test(v)?"'"+v:v;
  const times=[...new Set([...res.curve,...tail.curve].map(a=>a[0]))].sort((a,b)=>a-b);
  const rows=times.map(time=>({escenario:'hipotetico',tipo_fin:drain?.end||'esquema',red:drain?.source||'',ajuste_m:drain?.gap==null?'':drain.gap*1000,exceso_fin_mgL:tail.at(time*3600),tramo_visible_km:$('#cl-player').dataset.len||'',lon_fin:$('#cl-player').dataset.end?.split(',')[0]||'',lat_fin:$('#cl-player').dataset.end?.split(',')[1]||'',id:selected?.[0]||'libre',lat_origen:selected?point[1]:'',lon_origen:selected?point[0]:'',lat_entrada:entry?.[1]??'',lon_entrada:entry?.[0]??'',referencia:selectedRef?.[0]||'',rio:safe(name),sustancia:metal,Q_m3s:params.Q,q_Ls:params.q,exceso_entrada_mgL:params.c,duracion_h:params.h,velocidad_ms:params.u,km:params.L,D_m2s:params.D,horas:time,exceso_simulado_mgL:res.at(time*3600)}));
  window.bajarCSV('escenario_chile',rows);
 };

}
let flow,probe=null,mouth=null,traveller=null,stopPlay=()=>{};
function flowScale(z){
 for(const mark of [probe,mouth,traveller])if(mark)mark.attr('transform','translate('+project(mark.datum())+')scale('+(panel.clientWidth<600?1.5:1)/z.k+')');
}
function clearPlayback(){
 stopPlay();stopPlay=()=>{};probe=mouth=traveller=null;
 flow?.selectAll('*').remove();
 delete $('#cl-player').dataset.end;delete $('#cl-player').dataset.len;$('#cl-player').hidden=true;$('#cl-player').replaceChildren();
 panel.classList.remove('playing-reach');
}
new MutationObserver(()=>{if(section.hidden)stopPlay()}).observe(section,{attributes:true,attributeFilter:['hidden']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlay()});
function playback(params,res,last,x,y,drain,tail,terminal,fuera){
 clearPlayback();
 const host=$('#cl-player'),key=$('#cl-riv').value,paths=drain?[drain.path]:[];
 const length=drain?.length||params.L*1.5,step=window.GWphysics.step,hyd={v:params.u,D:params.D};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ramp=['#96e1dc','#6fbf8c','#ebca52','#ec853a','#af2547'];
 const palette=d3.scaleLinear().domain([0,.25,.5,.75,1]).range(ramp).clamp(true);
 const colors=Array.from({length:257},(_,i)=>palette(i/256));
 const fmt=v=>txt(num(v,5));
 const live=v=>(v>0&&v<.00001?'':'+')+num(v,5);
 const color=(km,s)=>colors[Math.round(256*Math.max(0,Math.min(1,res.mix?step(km*1000,s,hyd)-step(km*1000,s-params.h*3600,hyd):0)))];
 const along=Array.from({length:320},(_,i)=>(i+.5)*length/320);
 const playText=t('Reproducir','Play','Reproduzir'),pauseText=t('Pausar','Pause','Pausar');
 const clockText=t('Tiempo desde la descarga','Time since release','Tempo desde a descarga');
 const time=h=>{const s=Math.round(h*3600);return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':')};
 host.innerHTML=`
 <div class="cl-route"><strong id="cl-dir"></strong></div>
 <div class="cl-read"><b>${txt($('#cl-metal').value)} · ${num(params.L,3)} km</b><strong id="cl-clock"></strong></div>
 <div id="cl-belt"><div id="cl-band"><div style="left:${params.L/length*100}%"></div></div><div class="cl-stations"><span>${t('Descarga','Release','Descarga')}</span><b id="cl-moving"></b><span>${terminal} · ${num(length,1)} km</span></div></div>
 <div class="cl-transport"><button id="cl-back" aria-label="${t('Volver al inicio','Restart','Voltar ao início')}"><svg viewBox="0 0 24 24"><path d="M4 5h3v14H4zm16 0L8 12l12 7Z"/></svg></button>
 <button id="cl-toggle"></button><div class="cl-seek"><input id="cl-at" type="range" min="0" max="10000" step="1" value="0" aria-label="${clockText}"><div><time id="cl-elapsed"></time><span>${time(last)}</span></div></div>
 <select id="cl-speed" aria-label="${t('Velocidad de reproducción','Playback speed','Velocidade de reprodução')}">${[.5,1,2,4].map(n=>opt(n,num(n)+'×')).join('')}</select></div>
 <div class="cl-legend"><span>${t('Aumento simulado','Modeled increase','Aumento simulado')} · mg/L</span><span>0</span><i style="background:${res.mix?'linear-gradient(90deg,'+ramp.join(',')+')':ramp[0]}"></i><span>${fmt(res.mix)}</span></div>
 <div class="cl-arrive"><span>${terminal} · ${t('aumento simulado','simulated increase','aumento simulado')}</span><b id="cl-end-value"></b></div>`;
 host.hidden=false;panel.classList.add('playing-reach');$('#cl-speed').value='1';
 const toggle=$('#cl-toggle'),clock=$('#cl-at'),track=$('#cl-track'),dot=$('#cl-dot');
 let timeH=0,frame=0,stamp=0,active=false,segments=[],paintAt=0;
 function plot(){
  const seconds=timeH*3600,v=res.at(seconds),at=time(timeH);
  clock.value=Math.round(10000*timeH/last);clock.setAttribute('aria-valuetext',at);
  $('#cl-clock').textContent=live(v)+' mg/L';
  $('#cl-elapsed').textContent=at;
  track.setAttribute('x1',x(timeH));track.setAttribute('x2',x(timeH));
  dot.setAttribute('cx',x(timeH));dot.setAttribute('cy',y(v));dot.setAttribute('fill',color(params.L,seconds));
  $('#cl-band').style.background='linear-gradient(to right,'+along.map(k=>color(k,seconds)).join(',')+')';
  for(const node of segments)node.setAttribute('stroke',color(node.__data__.s,seconds));
  const middle=params.u*(seconds-params.h*1800)/1000;
  $('#cl-end-value').textContent=live(tail.at(seconds))+' mg/L';
  $('#cl-moving').textContent=(res.mix&&middle>=0&&middle<length)?'km '+num(middle,1):'';
  if(mouth)mouth.select('circle').attr('fill',color(length,seconds));
  if(traveller){
   traveller.attr('display',!res.mix||middle<0||middle>length?'none':null);
   if(middle>=0&&middle<=length){traveller.datum(Tramo.at(drain.path,middle));flowScale(d3.zoomTransform(svg.node()))}
  }
  if(probe)probe.select('circle').attr('fill',color(params.L,seconds));
 }
 function route(){
  flow.selectAll('*').remove();probe=mouth=traveller=null;
  const path=drain?.path,note=$('#cl-dir');
  if(!path){
   note.textContent=t('Sin trazado. La franja muestra la distancia simulada.','No line available. The strip shows simulated distance.','Sem traçado. A faixa mostra a distância simulada.');
   plot();return
  }
  const parts=Tramo.pieces(path,length,Math.max(180,Math.min(580,Math.ceil(length*2.6)))),all=parts.flatMap(r=>r.pts);
  const len=drain.length;
  host.dataset.end=path.at(-1).p.join(',');
  host.dataset.len=String(len);host.dataset.sink=drain.end;
  flow.append('path').attr('d',toPath(all)).attr('stroke','#124965').attr('stroke-width',9.5).attr('vector-effect','non-scaling-stroke').attr('fill','none').attr('stroke-linejoin','round').attr('stroke-linecap','round');
  segments=flow.selectAll('.cl-wave').data(parts).join('path').attr('class','cl-wave').attr('d',r=>toPath(r.pts))
   .attr('vector-effect','non-scaling-stroke').attr('fill','none').attr('stroke-width',6.8).attr('stroke-linecap','round').attr('stroke-linejoin','round').nodes();
  const mark=(p,label,dy,radius)=>{
   const g=flow.append('g').datum(p);
   g.append('circle').attr('r',radius).attr('fill','#fff').attr('stroke','#123e52').attr('stroke-width',2.5);
   g.append('text').attr('y',dy).attr('text-anchor','middle').attr('stroke','white').attr('stroke-width',4).attr('fill','#0e3748').attr('paint-order','stroke').style('font','bold 14px sans-serif').text(label);
   return g;
  };
  if(len-params.L>len*.09)probe=mark(Tramo.at(path,params.L),num(params.L,2)+' km',23,6);
  mouth=mark(path.at(-1).p,terminal,24,8);
  traveller=flow.append('g').datum(path[0].p);
  traveller.append('circle').attr('r',10).attr('stroke','#fff').attr('stroke-width',2.5).attr('fill','none');
  traveller.append('circle').attr('r',12).attr('stroke','#1a374f').attr('stroke-width',1.3).attr('fill','none');
  fit(all);
  const trace=drain.end==='partial'?t('Tramo parcial · sentido supuesto','Partial route · assumed direction','Trecho parcial · sentido hipotético'):
   fuera?t('Sale de Chile hacia ','Leaves Chile for ','Sai do Chile rumo a ')+PAIS[fuera]():
   drain.end==='inland'?t('Cuenca cerrada · sin salida al mar','Inland basin · no sea outlet','Bacia fechada · sem saída para o mar'):
   drain.source==='Mapocho–Maipo'?(key==='Río Maipo'?'Maipo → Llolleo':key==='Estero San Francisco'?'San Francisco → Mapocho → Maipo → Llolleo':'Mapocho → Maipo → Llolleo'):
   t('Hasta la desembocadura','To the mouth','Até a foz');
  // Un tramo recto de 6 km o más entre dos vértices del trazado es un lago o un embalse que la red cruza en línea recta.
  // El modelo lo recorre a la velocidad del río, así que la llegada real aguas abajo es más tardía y más diluida.
  const lago=path.slice(1).reduce((m,q,i)=>{const d=q.s-path[i].s;return d>=6?m+d:m},0);
  note.textContent=trace+' · '+num(len,1)+' km · '+t('Viaje medio','Mean travel','Viagem média')+' '+num(tail.adv,1)+' h'+
   (lago?' · '+t('Aviso: '+num(lago,0)+' km del recorrido cruzan un lago o embalse en línea recta. El modelo no calcula el tiempo que el agua permanece ahí: la llegada real aguas abajo sería más tardía y más diluida.','Warning: '+num(lago,0)+' km of the route cross a lake or reservoir in a straight line. The model does not compute the time water stays there: real arrival downstream would be later and more diluted.','Aviso: '+num(lago,0)+' km do percurso cruzam um lago ou reservatório em linha reta. O modelo não calcula o tempo que a água permanece ali: a chegada real a jusante seria mais tardia e mais diluída.'):'');
  plot();
 }
 function toggleState(on){
  active=on;cancelAnimationFrame(frame);
  const label=active?pauseText:playText;
  toggle.setAttribute('aria-label',label);toggle.title=label;
  toggle.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(active?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3v18l15-9z')+'"/></svg>';
  if(active){if(timeH>=last)timeH=0;stamp=performance.now();frame=requestAnimationFrame(tick)}
 }
 function tick(now){
  if(!active)return;
  timeH=Math.min(last,timeH+Math.max(0,now-stamp)*last*(+$('#cl-speed').value)/24000);stamp=now;
  if(now-paintAt>=40||timeH>=last){plot();paintAt=now}
  if(timeH>=last)toggleState(false);else frame=requestAnimationFrame(tick);
 }
 stopPlay=()=>toggleState(false);
 toggle.onclick=()=>toggleState(!active);
 clock.oninput=()=>{toggleState(false);timeH=last*(+clock.value)/10000;plot()};
 $('#cl-back').onclick=()=>{toggleState(false);timeH=0;plot()};

 route();toggleState(!reduced);
 (paths.length?$('.cl-map'):host).scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
}

modes();
$('#idioma').addEventListener('change',()=>{stopPlay();svg=null;panel.replaceChildren();modes()});
window.addEventListener('load',modes)
})();
