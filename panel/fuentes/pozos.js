(()=>{
'use strict';
const wells=/*POZOS_DGA*/null, medidos=/*POZOS_MEDIDOS*/[], D=window.__DATOS, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const lang=()=>$('#idioma').value||'es', t=(es,en,pt)=>({en,pt})[lang()]||es;
const nf=(v,d=2)=>v.toLocaleString(t('es-CL','en-US','pt-BR'),{maximumFractionDigits:d});
const date=s=>s.split('-').reverse().join('/');
const safe=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=x=>x>0&&x<.0001?'< '+nf(.0001,4):x!==0&&Math.abs(x)<1?(+x.toPrecision(2)).toLocaleString(t('es-CL','en-US','pt-BR'),{maximumFractionDigits:5}):nf(x,2);
const normal=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// La base de la DGA trae las comunas sin tildes ni ñ.
const TILDES={Conchali:'Conchalí',Curacavi:'Curacaví','Isla De Maipo':'Isla de Maipo',Maipu:'Maipú','Maria Pinto':'María Pinto',Pegnaflor:'Peñaflor','San Jose De Maipo':'San José de Maipo'};
for(const w of wells)w.town=TILDES[w.town]||w.town;
const panel=$('#gw-dialog'),flags={r:true,c:true,w:false};
// Tres escenarios del acuífero, con la fuente de cada número en data/acuifero/parametros_hidrogeologicos.csv.
// «lento» y «rapido» son los extremos de llegada; «rapido» sirve como caso de precaución.
//   K (m/d): 8,64 es el límite inferior de la unidad B (DGA 2016, S.I.T. 390); 25, el piloto de Popeta (CNR 2020) y
//            Llolleo somero (DGA 2007, S.D.T. 250); 75, el máximo del modelo regional DGA/DICTUC (citado por Reyes 2015).
//   i: 0,003 y 0,004 salen de las cargas del modelo DGA 2007 entre El Monte y Cabimbao; 0,008, del caso de Pinal Creek
//      (Brown y Eychaner 1996, USGS WSP 2466). No hay gradiente publicado por sector.
//   ne: 0,16 y 0,15 son el rango de almacenamiento del modelo regional; 0,10, el piloto de Popeta.
//   Con eso v = K·i/ne da 0,16, 1,0 y 4,0 m/día. La única velocidad medida en Santiago es de 3 a 4 m/día, con tritio
//   (Iriarte y otros 2009, IAEA-TECDOC-1611), y coincide con el escenario rápido. Por eso el mapa abre con él.
//   R (retardo): sulfato 1, se usa como trazador en Santiago (Iriarte, Aravena y Rudolph 2006). Mn y Cu salen de Kd de
//      literatura (Sheppard y otros 2009; Allison y Allison 2005) con R = 1 + (ρb/ne)·Kd y ρb = 1,9 kg/L. El Mn del
//      escenario rápido usa R = 1 porque en Pinal Creek el Mn siguió viajando después de la neutralización
//      (Stollenwerk 1996). No hay Kd medido en este acuífero.
//   a (dispersividad, m) y mix (fracción del agua del pozo que viene del río): no tienen dato local. Son valores de
//      sensibilidad, dentro del rango de campo de 0,04 a 75 m para la dispersividad (de Lange 2022).
const ESC={lento:{K:8.64,i:.003,ne:.16,a:1,mix:.05,R:{so4:1,mn:8784,cu:5953}},
           central:{K:25,i:.004,ne:.1,a:5,mix:.1,R:{so4:1,mn:362,cu:1510}},
           rapido:{K:75,i:.008,ne:.15,a:20,mix:.3,R:{so4:1,mn:1,cu:17}}};
let escenario='rapido',propio=false;   // propio: la persona editó los campos a mano
const vAgua=e=>ESC[e].K*ESC[e].i/ESC[e].ne;
const nombreEsc=e=>nf(vAgua(e),2)+' '+t('m por día','m per day','m por dia')+' ('+({rapido:t('precaución','precaution','precaução'),central:t('central','central','central'),lento:t('lento','slow','lento')})[e]+')';
const opcionesEsc=()=>['rapido','central','lento'].map(e=>'<option value="'+e+'"'+(e===escenario&&!propio?' selected':'')+'>'+nombreEsc(e)+'</option>').join('')+(propio?'<option selected disabled>'+t('Valores propios','Custom values','Valores próprios')+'</option>':'');
const base=k=>{const e=ESC[escenario];return {K:e.K,i:e.i,ne:e.ne,R:e.R[k]??1,a:e.a,mix:e.mix}};
const original=base('mn');
let p={...original},chosen=wells.find(w=>w.id==='05730040'),source='base',chemical='mn',scope=wells,mode='model',lastCsv=[];
const options=()=>({mn:t('Manganeso','Manganese','Manganês'),cu:t('Cobre','Copper','Cobre'),so4:t('Sulfato','Sulfate','Sulfato')});
const caption=()=>t('Agua subterránea','Groundwater','Água subterrânea');
const distance=x=>x<1000?nf(x,0)+' m':nf(x/1000,2)+' km';
const days=x=>x>=730?nf(x,0)+' '+t('días','days','dias')+' ('+nf(x/365.25,x<3650?1:0)+' '+t('años','years','anos')+')':nf(x,1)+' '+t('días','days','dias');
const buttons=()=>[['r',t('Ríos','Rivers','Rios')],['c',t('Canales','Canals','Canais')],['w',t('Agua subterránea','Groundwater','Água subterrânea')]];
function renderBars(){
 for(const bar of $$('.gw-bar')){
  const sim=bar.id==='gw-sim';
  bar.innerHTML='<div class="gw-tools"><strong>'+t('Capas','Layers','Camadas')+'</strong>'+buttons().map(([k,s])=>'<label><input type="checkbox" data-gw="'+k+'" '+(flags[k]?'checked':'')+'>'+s+'</label>').join('')+
   '<button class="gw-launch" data-open>'+t('Explorar pozos','Explore wells','Explorar poços')+' <span>→</span></button></div><div class="gw-legend"></div><div class="gw-reach"></div>';
  bar.onchange=e=>{if(e.target.dataset.gw){flags[e.target.dataset.gw]=e.target.checked;apply()}else if(e.target.matches('[data-esc]')){escenario=e.target.value;propio=false;p=base(chemical);reach()}};
  bar.onclick=e=>{
   if(e.target.closest('[data-open]'))open(wells,sim);
   if(e.target.closest('[data-como]')){open(wells,sim);mode='method';work()}
  }
 }
 refresh();
}
let fromSim=false;
const clockDays=[0,0];
// Cortes de color: 10 %, 50 % y 100 % de la norma más exigente para cada sustancia.
// Mn: 0,1 mg/L (NCh 409, agua potable). Cu: 0,2 mg/L (NCh 1333, riego). Sulfato: 250 mg/L (NCh 1333, riego).
// El valor que se pinta es el aumento simulado sobre lo que el pozo ya tenía, no la concentración total.
// Todos los pozos parten en verde, sin cambio, y pasan a amarillo, naranjo y rojo cuando el aumento cruza cada corte.
const cuts={mn:[.01,.05,.1],cu:[.02,.1,.2],so4:[25,125,250]};
const swatches=['#4ac69e','#ffca28','#ff8427','#cf1646','#ffffff'];
const borde=i=>i===4?'#2f9c7c':'white';
const norma=k=>k==='mn'?t('norma de agua potable','drinking-water standard','norma de água potável'):t('norma de riego','irrigation standard','norma de irrigação');
// El reloj del mapa parte en la primera hora de la serie. Se usa UTC para que no lo mueva el cambio de hora.
const T0=(([d,h])=>{const [a,m,x]=d.split('-').map(Number),[q,z]=h.split(':').map(Number);return Date.UTC(a,m-1,x,q,z||0)})(D.pluma[0].t.split('T'));
const fechaDe=(dia,o={day:'numeric',month:'short'})=>new Date(T0+dia*864e5).toLocaleDateString(t('es-CL','en-GB','pt-BR'),{...o,timeZone:'UTC'}).replace(/\./g,'');
const diaDe=f=>(Date.parse(f+'T00:00Z')-T0)/864e5;
const band=(v,k)=>!cuts[k]||!Number.isFinite(v)?4:d3.bisectRight(cuts[k],v);
const tone=(v,k)=>!cuts[k]||!Number.isFinite(v)?swatches[4]:v<cuts[k][0]?d3.interpolateRgb(swatches[0],'#c3e96a')(Math.log1p(999*Math.max(0,v/cuts[k][0]))/Math.log(1000)):swatches[band(v,k)];
const states=[{},{}];

let irrigation;
function nearby(w){
 if(!irrigation)irrigation=window.Recarga.network(D,window.perfilesRiego,window.Tramo);
 return irrigation.nearest(w);
}
function curve(w,sim,k){
 if(!cuts[k])return null;
 function series(km){
  const raw=sim?window.gwSimSeries?.(km,k):D.pluma.map(s=>[s.h/24,window.aguaRio(k,s.h,km),window.aguaFondo(k,s.h,km)]);
  if(!raw||raw.length<2||raw.some(r=>!Number.isFinite(r[1])))return null;
  // El exceso se mide contra el río sin descarga a esa misma hora, no contra el primer valor.
  return raw.map(([a,b,f])=>[a,Math.max(0,b-(f??raw[0][1]))]);
 }
 const src=series(w.km);if(!src)return null;
 const link=nearby(w),inlet=link&&series(link.intake);
 const event=!sim||window.gwEvent?.(),close=event?link?.cutoff:null,reopen=event?link?.reopen:null;
 const via=inlet&&window.Recarga.shifted(inlet,link.lag,close,reopen);
 const M=window.Recarga.combine(window.GWphysics,propio?p:base(k),w.dist,src,link,via);
 const axis=(m,d)=>Math.max(m.duration*1.1,m.travel+m.duration+6*Math.sqrt(2*p.a*d)/m.v);
 const riverEnd=axis(M.river,w.dist),canalEnd=M.canal?axis(M.canal,link.dist):0;
 const horizon=Math.max(riverEnd,canalEnd,clockDays[+sim]);
 function sample(fin=0){
  const xs=new Set([0,M.travel,M.duration,clockDays[+sim],horizon]);
  if(fin)for(let i=1;i<=240;i++)xs.add(fin*i/240);
  if(M.canal){xs.add(M.canal.travel+link.lag/24);xs.add(M.canal.duration)}
  for(const end of [riverEnd,canalEnd])if(end>0)for(let i=0;i<=180;i++)xs.add(end*i/180);
  const arr=[...xs].sort((a,b)=>a-b).map(x=>[x,M.at(x)]);
  return {arr,peak:d3.greatest(arr,d=>d[1])};
 }
 return {M,src,horizon,sample,link,close,reopen,via};
}
const noModel=()=>t('Sin simulación','Not modeled','Sem simulação');
function legend(state){
 const {sim,k,loading}=state;
 const bar=$(sim?'#gw-sim .gw-reach':'#gw-main .gw-reach');
 bar.hidden=!flags.w;
 if(!flags.w)return;
 const step=cuts[k];
 bar.setAttribute('aria-busy',String(loading));
 const dots=(i,label)=>'<span><i style="background:'+swatches[i]+(i===4?';border-color:'+borde(4):'')+'"></i>'+label+'</span>';
 const medido=!sim&&medidos.some(m=>m.valores.some(v=>v.parametro===k))?'<span><i class="gw-rombo"></i>'+t('Pozo medido','Measured well','Poço medido')+'</span>':'';
 if(!step){
  bar.innerHTML='<div class="gw-scale-items">'+dots(4,t('Sin modelo para este parámetro. Elige manganeso, cobre o sulfato.','No model for this parameter. Select manganese, copper or sulfate.','Sem modelo para este parâmetro. Escolha manganês, cobre ou sulfato.'))+medido+'</div>';
  return;
 }
 const [a,b,c]=step.map(x=>nf(x,3)),a_=' '+t('a','to','a')+' ';
 bar.innerHTML='<strong>'+t('Pozos · aumento de','Wells · increase in','Poços · aumento de')+' '+options()[k].toLowerCase()+' (mg/L)</strong>'+
 '<div class="gw-scale-items">'+dots(0,t('Sin cambio','No change','Sem mudança'))+dots(1,a+a_+b)+dots(2,b+a_+c)+dots(3,c+' '+t('o más, sobre la','or more, above the','ou mais, acima da')+' '+norma(k))+medido+'</div>'+
 '<label class="gw-esc-mapa">'+t('El agua subterránea avanza','Groundwater moves','A água subterrânea avança')+' <select data-esc>'+opcionesEsc()+'</select></label>'+
 '<p class="gw-total" role="status"></p><button type="button" class="gw-como" data-como>'+t('Cómo se calcula','How it is calculated','Como se calcula')+'</button>';
}
// Una frase dice cuántos pozos cambian a la hora elegida y cuántos cambiarían al cumplirse un año.
function countAt(state){
 const {sim,k}=state,bar=$(sim?'#gw-sim .gw-reach':'#gw-main .gw-reach'),node=bar.querySelector('.gw-total');
 if(!node||!cuts[k])return;
 if(state.loading){node.textContent=t('Calculando los pozos…','Calculating wells…','Calculando os poços…');return}
 const [first,,limit]=cuts[k],v=[...state.values.values()],N=v.length,n=v.filter(x=>x>=first).length,m=v.filter(x=>x>=limit).length,A=state.anual,dia=clockDays[+sim];
 const d=Math.round(dia),es=!sim?'Al '+fechaDe(dia):d?'A los '+nf(d,0)+' '+(d===1?'día':'días'):'Al inicio',en=!sim?'By '+fechaDe(dia):d?'After '+nf(d,0)+' '+(d===1?'day':'days'):'At the start',pt=!sim?'Em '+fechaDe(dia):d?'Aos '+nf(d,0)+' '+(d===1?'dia':'dias'):'No início';
 const sobre=!m?'':m===n&&n>1?t(' y los '+m+' pasarían la norma',' and all '+m+' would exceed the standard',' e os '+m+' passariam da norma'):t(' y '+m+(m===1?' pasaría la norma':' pasarían la norma'),' and '+m+' would exceed the standard',' e '+m+(m===1?' passaria da norma':' passariam da norma'));
 const hoy=n?t(es+' llegaría a '+n+' de '+N+' pozos',en+' it would reach '+n+' of '+N+' wells',pt+' chegaria a '+n+' de '+N+' poços')+sobre+'.':t(es+' no llegaría a ningún pozo.',en+' it would not reach any well.',pt+' não chegaria a nenhum poço.');
 const ano=A?t(' En un año, a ',' After one year, ',' Em um ano, a ')+A+'.':n?'':t(' Tampoco en un año.',' Nor after one year.',' Nem em um ano.');
 node.textContent=hoy+ano+t(' Es un cálculo, no una medición.',' This is a calculation, not a measurement.',' É um cálculo, não uma medição.');
}
function shade(state){
 countAt(state);
 const {k,sim,values}=state;
 const group=$(sim?'#sim-water .gw-dots':'#water .gw-dots');
 if(!group)return;
 // Mantener todos los códigos, pero separar los que alcanzan el primer corte.
 const view=group.__view;
 if(view){
  const key=focusKey(view,state);
  if(view.key!==key)layout(group,view,state,key);
 }
 for(const node of group.children){
  if(!node.__data__)continue;
  const {rows,txt}=node.__data__;
  const lead=d3.greatest(rows,w=>values.get(w.id));
  const v=lead?values.get(lead.id):null, idx=band(v,k);
  const title=idx===4?txt:idx===0?txt+' · '+t('sin cambio','no change','sem mudança'):lead.name+' · '+lead.town+' · +'+fmt(v)+' mg/L';
  node.setAttribute('aria-label',title);node.dataset.lead=lead?.id||'';
  node.querySelector('title').textContent=title;
  node.dataset.band=idx;node.dataset.value=idx===4?'':v;
  const ink=tone(v,k),fill=node.querySelector('.gw-fill');
  fill.setAttribute('fill',ink);fill.setAttribute('stroke',borde(idx));
  const halo=node.querySelector('.gw-halo');
  if(halo)halo.setAttribute('stroke',ink);
  node.querySelector('.gw-count').setAttribute('fill',idx===3?'white':idx===4?borde(4):'#102d40');
 }
}
// Los dos mapas tienen relojes distintos. Solo se reutiliza el perfil si el
// episodio, los parámetros del acuífero y la sustancia se mantienen.
function readAt(c,day){return c.M.at(day)}
function sync(sim,h){
 const id=+sim,day=Math.max(0,h/24),state=states[id];
 if(!Number.isFinite(day)||day===clockDays[id])return;
 clockDays[id]=day;
 if(!flags.w||!state.curves||!cuts[state.k])return;
 for(const [code,c] of state.curves)state.values.set(code,readAt(c,day));
 state.day=day;shade(state);
}
function ensure(sim,k,revision){
 const state=states[+sim];
 const key=JSON.stringify([k,revision,p,escenario,propio]);
 if(state.key===key){
  if(state.day!==clockDays[+sim]){
   for(const [code,c] of state.curves)state.values.set(code,readAt(c,clockDays[+sim]));
   state.day=clockDays[+sim];shade(state);
  }
  return;
 }
 Object.assign(state,{key,k,sim,revision,day:clockDays[+sim],curves:new Map(),values:new Map(),anual:0,loading:!!cuts[k]});
 legend(state);shade(state);
 if(!cuts[k]){shade(state);return}
 let i=0;
 const batch=()=>{
  if(state.key!==key)return;
  const end=performance.now()+12;
  do{
   const w=wells[i++],c=curve(w,sim,k);
   if(c){state.curves.set(w.id,c);state.values.set(w.id,readAt(c,clockDays[+sim]));if(readAt(c,365)>=cuts[k][0])state.anual++}
  }while(i<wells.length&&performance.now()<end);
  if(i<wells.length)setTimeout(batch,0);
  else{state.loading=false;legend(state);shade(state)}
 };
 setTimeout(batch,0);
}
function reach(){
 for(const state of states){
  if(state.key&&flags.w){ensure(state.sim,state.k,state.revision);legend(state);shade(state)}
 }
}
function refresh(){

 reach();
 $$('[data-gw]').forEach(c=>c.checked=flags[c.dataset.gw]);
 for(const bar of $$('.gw-bar')){
  let txt=[];
  if(flags.r)txt.push('<i class="gw-line"></i>'+t('Río simulado','Simulated river','Rio simulado'));
  if(flags.c)txt.push('<i class="gw-line gw-dash"></i>'+(bar.id==='gw-main'?t('Canal · escenario de captación','Canal · intake scenario','Canal · cenário de captação'):t('Canal · valor en la toma o gris sin vínculo','Canal · intake value or gray if unlinked','Canal · valor na captação ou cinza sem vínculo')));
  bar.querySelector('.gw-reach').hidden=!flags.w;
  bar.querySelector('.gw-legend').innerHTML=flags.w&&!txt.length?'':txt.length?txt.map(x=>'<span>'+x+'</span>').join(''):'<span>'+t('Mapa base','Base map','Mapa base')+'</span>';
 }
}
function apply(){
 for(const k of ['r','c','w'])document.body.classList.toggle('gw-no-'+k,!flags[k]);
 refresh(); window.gwRepaint?.();window.gwSimRepaint?.();
}
// Rectángulos de los rótulos y puntos del propio mapa, para que los pozos no los tapen.
const rectangulos=(raiz,sel,W)=>{
 const m=raiz.getBoundingClientRect(),e=W/(m.width||W);
 return [...raiz.querySelectorAll(sel)].filter(n=>!n.closest('.gw-dots')).map(n=>n.getBoundingClientRect()).filter(q=>q.width).map(q=>[(q.left-m.left)*e,(q.top-m.top)*e,(q.right-m.left)*e,(q.bottom-m.top)*e]);
};
const getLayer=svg=>{let g=svg.select('g.gw-dots');if(g.empty())g=svg.append('g').attr('class','gw-dots').attr('translate','no');return g};
function dots(svg,project,W,H,sim,cajas=[]){
 const g=getLayer(svg);g.selectAll('*').remove();
 if(!flags.w)return;
 const visible=[];
 for(const w of wells){
  const [x,y]=project(w);
  if(x<6||x>W-6||y<6||y>H-6)continue;
  visible.push({w,x,y});
 }
 const fijos=sim?[]:medidos.map(m=>{const [x,y]=project(m);return {m,x,y}}).filter(o=>o.x>14&&o.x<W-14&&o.y>14&&o.y<H-14);
 g.node().__view={visible,W,H,cajas,fijos};
 g.raise();shade(states[+sim]);
}
// Un pozo medido aparece desde el día de su muestra y solo en los parámetros que se analizaron.
const valoresDe=(m,k)=>m.valores.filter(v=>v.parametro===k);
const conMuestra=(m,state)=>valoresDe(m,state.k).length&&clockDays[+state.sim]>=diaDe(m.fecha);
function focusKey(view,state){
 return (state.loading||!cuts[state.k]?'':view.visible.filter(o=>state.values.get(o.w.id)>=cuts[state.k][0]).map(o=>o.w.id).join(','))+'|'+view.fijos.filter(o=>conMuestra(o.m,state)).map(o=>o.m.id).join(',');
}
function layout(group,view,state,key){
 const {W,H,visible,cajas,fijos}=view,{sim}=state,hot=new Set(key.split('|')[0].split(',')),fichas=fijos.filter(o=>conMuestra(o.m,state));
 view.key=key;
 const g=d3.select(group),pinned=[],groups=[],gap=W<520?29:25;
 const focused=group.contains(document.activeElement)?document.activeElement.dataset.lead:null;
 g.selectAll('*').remove();
 for(const {w,x,y} of visible){
  if(hot.has(w.id)){pinned.push({x,y,rows:[w],active:true});continue}
  let q=groups.find(a=>Math.hypot(a.x-x,a.y-y)<gap);
  if(!q){q={x,y,rows:[]};groups.push(q)}
  q.rows.push(w);
 }
 // Separar símbolos en pantalla, sin modificar la posición geográfica usada en los cálculos.
 // Primero se busca un lugar que no tape rótulos ni otros puntos del mapa. Si no hay, basta con no tapar otro pozo.
 const chico=W<520,placed=fichas.map(o=>({x:o.x,y:o.y,r:12})),rm=chico?11:13;
 const ocupado=cajas.concat(sim?rectangulos(group.ownerSVGElement,'.sim-hito',W):[],fichas.map(o=>cajaRotulo(o,W)));
 const cabe=(x,y,r)=>x>=r&&x<=W-r&&y>=r&&y<=H-r&&placed.every(b=>Math.hypot(b.x-x,b.y-y)>=b.r+r+1);
 const despejado=(x,y,r)=>ocupado.every(([l,u,q,b])=>x+r<l||x-r>q||y+r<u||y-r>b);
 for(const a of [...pinned,...groups]){
  const r=a.active?rm:a.rows.length>1?10:7,lejos=chico?46:a.active?80:48;
  a.r=r;a.ox=a.x;a.oy=a.y;
  const busca=ok=>{
   if(ok(a.ox,a.oy))return [a.ox,a.oy];
   for(let d=4;d<=lejos;d+=4)for(let i=0;i<16;i++){
    const angle=(i*7%16)*Math.PI/8,x=a.ox+d*Math.cos(angle),y=a.oy+d*Math.sin(angle);
    if(ok(x,y))return [x,y];
   }
  };
  const lugar=busca((x,y)=>cabe(x,y,r)&&despejado(x,y,r))||busca((x,y)=>cabe(x,y,r));
  if(lugar)[a.x,a.y]=lugar;
  placed.push(a);
 }
 for(const a of [...groups,...pinned]){
  const n=a.rows.length,txt=n>1?n+' '+t('pozos','wells','poços'):a.rows[0].name+' · '+a.rows[0].town;
  const pin=g.append('g').datum({rows:a.rows,txt}).attr('role','button').attr('aria-label',txt).attr('tabindex',0).attr('transform','translate('+a.x+','+a.y+')');
  if(Math.hypot(a.x-a.ox,a.y-a.oy)>a.r){
   pin.append('line').attr('x2',a.ox-a.x).attr('y2',a.oy-a.y).attr('stroke','#224354').attr('stroke-width',1.3).attr('pointer-events','none');
  }
  if(a.active){
   pin.attr('class','gw-highlight');
   pin.append('circle').attr('class','gw-halo').attr('r',rm-1.5).attr('fill','white').attr('stroke-width',3);
  }
  pin.append('circle').attr('class','gw-fill').attr('r',a.active?rm-3.4:n===1?6.4:10).attr('fill',swatches[0]).attr('stroke','white').attr('stroke-width',a.active?1:1.6);
  if(n>1)pin.append('text').attr('class','gw-count').attr('text-anchor','middle').attr('dy','.34em').attr('fill','white').style('font','bold 11px sans-serif').text(n);
  else pin.append('circle').attr('class','gw-count').attr('r',a.active?3:1.7).attr('fill','white');
  pin.append('title').text(txt);
  const act=e=>{e.stopPropagation();e.preventDefault();open(a.rows,sim)};
  pin.on('click',act).on('pointerdown',e=>e.stopPropagation()).on('keydown',e=>{if([' ','Enter'].includes(e.key))act(e)})
 }
 for(const {m,x,y} of fichas)rombo(g,m,x,y,state.k,W);
 if(focused)for(const node of group.children)if(node.__data__?.rows.some(w=>w.id===focused)){node.focus({preventScroll:true});break}
}
// Pozo medido: rombo. Rojo si pasa la norma de agua potable y verde si no.
const NORMA_POTABLE={mn:.1,cu:2,so4:500};
const sobreNorma=(m,k)=>k==='ph'?valoresDe(m,k).some(v=>v.valor<6.5||v.valor>8.5):valoresDe(m,k).some(v=>!v.signo&&v.valor>NORMA_POTABLE[k]);
const lectura=(m,k)=>{const v=valoresDe(m,k),n=v.filter(x=>!x.signo).map(x=>x.valor),d=k==='ph'?1:2;return !n.length?'< '+nf(v[0].valor,3):(Math.min(...n)===Math.max(...n)?nf(n[0],3):Math.min(...n).toLocaleString(t('es-CL','en-US','pt-BR'),{minimumFractionDigits:d,maximumFractionDigits:d})+' '+t('a','to','a')+' '+Math.max(...n).toLocaleString(t('es-CL','en-US','pt-BR'),{minimumFractionDigits:d,maximumFractionDigits:d}))};
const nombreRombo=(m,W)=>W<520?t('Medido','Measured','Medido'):m.corto+' · '+t('medido','measured','medido');
const cajaRotulo=({m,x,y},W)=>{const w=nombreRombo(m,W).length*7;return x>W-150?[x-17-w,y-9,x-14,y+9]:[x+14,y-9,x+17+w,y+9]};
function rombo(g,m,x,y,k,W){
 const txt=t('Pozo medido','Measured well','Poço medido')+' · '+m.corto+' · '+(k==='ph'?'pH '+lectura(m,k):lectura(m,k)+' mg/L');
 const pin=g.append('g').attr('class','gw-medido').attr('data-medido',m.id).attr('role','button').attr('tabindex',0).attr('aria-label',txt).attr('transform','translate('+x+','+y+')');
 pin.append('path').attr('d','M0-12L12 0L0 12L-12 0Z').attr('fill',sobreNorma(m,k)?swatches[3]:swatches[0]).attr('stroke','white').attr('stroke-width',2.4).attr('stroke-linejoin','round');
 pin.append('circle').attr('r',3).attr('fill','white');
 const izq=x>W-150;
 pin.append('text').attr('class','gw-medido-txt'+(sobreNorma(m,k)?'':' gw-bajo')).attr('x',izq?-17:17).attr('dy','.34em').attr('text-anchor',izq?'end':'start').text(nombreRombo(m,W));
 pin.append('title').text(txt);
 const act=e=>{e.stopPropagation();e.preventDefault();abrirMedido(m)};
 pin.on('click',act).on('pointerdown',e=>e.stopPropagation()).on('keydown',e=>{if([' ','Enter'].includes(e.key))act(e)});
}
let simKey='';
function sim(svg,project,W,H,key,color,chem,revision){
 if(flags.w)ensure(true,chem,revision);
 if(key!==simKey||svg.select('.gw-network').empty()){
  simKey=key;
  svg.selectAll('.gw-network').remove();
  const line=d3.line().x(v=>project({lon:v[0],lat:v[1]})[0]).y(v=>project({lon:v[0],lat:v[1]})[1]);
  const paths=svg.insert('g',':first-child').attr('class','gw-network').selectAll('path').data([...D.canales,...D.red_adicional].filter(c=>c.trazos.length)).join('path')
   .attr('d',r=>r.trazos.map(a=>line(a)).join('')).attr('stroke-width',1.5).attr('stroke-dasharray','3 2').attr('stroke-linecap','round').attr('fill','none');
  paths.append('title').text(c=>c.nombre);
  dots(svg,project,W,H,true);
 }
 if(flags.c)svg.selectAll('.gw-network path').attr('stroke',r=>r.km_rio==null||chem==='ph'?'#8a989c':color(r.km_rio));
 if(flags.w&&svg.select('.gw-dots g').empty())dots(svg,project,W,H,true);
}
function map(svg,project,W,H,sea,chem,cajas){
 if(flags.w&&!sea)ensure(false,chem,0);
 $('#gw-main').hidden=sea;
 if(sea){svg.selectAll('.gw-dots').remove();return}
 dots(svg,project,W,H,false,cajas)
}
function download(name,rows){window.bajarCSV(name,rows)}
function open(group,sim){
 fromSim=sim;ficha=null;
 const state=states[+sim];
 scope=group;source=sim?'sim':'base';
 const k=sim?state.k:$('#par-vista').value;
 chemical=cuts[k]?k:'mn';
 if(state.loading&&group!==wells&&k===state.k){
  for(const w of group)if(!state.values.has(w.id)){
   const c=curve(w,sim,k);
   if(c){state.curves.set(w.id,c);state.values.set(w.id,readAt(c,clockDays[+sim]))}
  }
 }
 const top=d3.greatest(group,w=>state.values.get(w.id));
 if(group!==wells||cuts[k]&&k===state.k&&state.values.get(top?.id)>=cuts[k][0])chosen=top||group[0];
 mode=cuts[k]?'model':'history';
 if(!scope.includes(chosen))chosen=scope[0];
 build();if(!panel.open)panel.showModal();
}
const specs=()=>[
 ['K',t('Conductividad hidráulica','Hydraulic conductivity','Condutividade hidráulica'),'m/d',.1,500,.1],
 ['i',t('Gradiente hidráulico','Hydraulic gradient','Gradiente hidráulico'),'m/m',.0001,.1,.0001],
 ['ne',t('Porosidad efectiva','Effective porosity','Porosidade efetiva'),'',.05,.5,.01],
 ['R',t('Retardo','Retardation','Retardo'),'',1,10000,.1],
 ['a',t('Dispersividad','Dispersivity','Dispersividade'),'m',.1,200,.1],
 ['mix',t('Fracción transferida','Transferred fraction','Fração transferida'),'',0,1,.01]
];
// Pozos que ya cambiaron de color a la hora del mapa, del mayor al menor aumento.
const calientes=()=>{const s=states[+fromSim],c=cuts[s.k];return !c||!s.values?[]:wells.filter(w=>s.values.get(w.id)>=c[0]).sort((a,b)=>s.values.get(b.id)-s.values.get(a.id))};
function build(){
 panel.innerHTML=`<div class="gw-head"><div><small>DGA · Maipo / Mapocho</small><h2 id="gw-title">${caption()}</h2></div><button data-close aria-label="${t('Cerrar','Close','Fechar')}">×</button></div>
 <div class="gw-inside">
 <div class="gw-pick"><label>${t('Buscar comuna, nombre o código','Search town, name or code','Buscar município, nome ou código')}<input id="gw-q" type="search" placeholder="El Monte, 05730040…"></label>
 <label><span id="gw-n"></span><select id="gw-w"></select></label>
 <button id="gw-all">${t('Todos los pozos','All wells','Todos os poços')} · ${wells.length}</button></div>
 <div class="gw-tags"><button id="gw-hot">${t('Cambian de color','Change colour','Mudam de cor')} · ${calientes().length}</button><button id="gw-only">${t('Con análisis químicos','With chemistry','Com análises químicas')} · 21</button><button id="gw-near">${t('Hasta 5 km del eje','Within 5 km of river','Até 5 km do eixo')} · ${wells.filter(w=>w.dist<=5000).length}</button><button id="gw-dir">${t('Directorio CSV','Directory CSV','Diretório CSV')}</button>${medidos.map((m,i)=>'<button data-ficha="'+i+'"><i class="gw-rombo"></i>'+t('Pozo medido','Measured well','Poço medido')+' · '+safe(m.corto)+'</button>').join('')}</div>
 <div id="gw-location"></div>
 <div class="gw-tabs"><button data-view="model">${t('Simulación','Simulation','Simulação')}</button><button data-view="history">${t('Mediciones históricas','Historical data','Medições históricas')}</button><button data-view="method">${t('Método y fuentes','Method and sources','Método e fontes')}</button></div>
 <div id="gw-work"></div></div>`;
 panel.querySelector('[data-close]').onclick=()=>panel.close();
 const q=$('#gw-q'),w=$('#gw-w');
 function filter(){
  const text=normal(q.value.trim()),list=scope.filter(r=>normal([r.name,r.town,r.id].join(' ')).includes(text));
  if(!list.includes(chosen)&&list.length)chosen=list[0];
  $('#gw-n').textContent=t('Pozo','Well','Poço')+' · '+list.length;
  w.innerHTML=list.map(x=>'<option value="'+x.id+'">'+safe(x.town+' · '+x.name+' · '+x.id)+'</option>').join('');
  w.disabled=!list.length;w.value=chosen.id;
  if(list.length)work();else{$('#gw-work').innerHTML='';$('#gw-location').textContent=t('Sin coincidencias. Prueba con otra comuna.','No matches. Try another town.','Nenhum registro. Tente outro município.')}
  panel.querySelector('.gw-tabs').hidden=!list.length;
 }
 function reset(list){scope=list;q.value='';filter()}
 for(const b of panel.querySelectorAll('[data-ficha]'))b.onclick=()=>abrirMedido(medidos[+b.dataset.ficha]);
 $('#gw-all').onclick=()=>reset(wells);
 $('#gw-hot').disabled=!calientes().length;$('#gw-hot').onclick=()=>{const l=calientes();chosen=l[0];reset(l)};
 $('#gw-only').onclick=()=>reset(wells.filter(w=>w.lab.length));
 $('#gw-near').onclick=()=>reset(wells.filter(w=>w.dist<=5000));
 $('#gw-dir').onclick=()=>download('pozos_DGA',wells.map(({levels,lab,level,...w})=>({...w,n_niveles:levels.length,n_analisis:lab.length,nivel_m:level?.[1],fecha_nivel:level?.[0],ultimo_analisis:lab[0]?.[0]})));
 w.onchange=()=>{chosen=wells.find(x=>x.id===w.value);work()};q.oninput=filter;
 for(const b of panel.querySelectorAll('[data-view]'))b.onclick=()=>{mode=b.dataset.view;work()};
 filter()
}
function work(){
 const w=chosen,box=$('#gw-work');
 for(const b of panel.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 $('#gw-location').innerHTML='<b>'+safe(w.name)+' · '+safe(w.town)+'</b><span>'+w.id+' &nbsp; / &nbsp; '+w.lat+', '+w.lon+'</span><span>≈ '+distance(w.dist)+' '+t('al eje del río','to river centerline','até o eixo do rio')+'</span>';
 const route=nearby(w);
 if(route)$('#gw-location').innerHTML+='<span>'+safe(route.name)+' · ≈ '+distance(route.dist)+' '+t('al canal','to canal','até o canal')+'</span>';
 if(mode==='method'){method(box);return}
 if(mode==='history'){historyView(w,box);return}
 box.innerHTML=`<div class="gw-grid"><div class="gw-params">
 <label>${t('Serie fluvial de entrada','River input series','Série fluvial de entrada')}<select id="gw-source"><option value="base">${t('Mapa · evento reconstruido','Map · reconstructed event','Mapa · evento reconstruído')}</option>${window.gwSimSeries&&$('#sim-calc').textContent.trim()?'<option value="sim">'+t('Simulador · episodio actual','Simulator · current episode','Simulador · episódio atual')+'</option>':''}</select></label>
 <label>${t('El agua subterránea avanza','Groundwater moves','A água subterrânea avança')}<select id="gw-esc">${opcionesEsc()}</select></label>
 <label>${t('Sustancia','Substance','Substância')}<select id="gw-chem">${Object.entries(options()).map(([k,s])=>'<option value="'+k+'">'+s+'</option>').join('')}</select></label>
 <details class="gw-extra"><summary>${t('Parámetros del acuífero','Aquifer parameters','Parâmetros do aquífero')}</summary><div class="gw-fields">${specs().map(([k,name,u,min,max,step])=>`<label>${name} ${u}<input type="number" data-pz="${k}" min="${min}" max="${max}" step="${step}" value="${p[k]}"></label>`).join('')}</div>
 <div class="gw-tags"><button data-zero>${t('Sin conexión','No connection','Sem conexão')}</button><button data-reset>${t('Restablecer','Reset','Restaurar')}</button></div>
 </details></div><div class="gw-output"><div class="gw-warn">${t('Es un cálculo, no una medición. Supone que el agua del río y del canal más cercano llega a este pozo. No sirve para decidir si el agua se puede beber o usar en riego.','This is a calculation, not a measurement. It assumes that water from the river and the nearest canal reaches this well. Do not use it to decide whether the water is safe to drink or irrigate with.','É um cálculo, não uma medição. Supõe que a água do rio e do canal mais próximo chega a este poço. Não serve para decidir se a água pode ser bebida ou usada na irrigação.')}</div>
 <div id="gw-plot"></div><div class="gw-foot"><button id="gw-out">${t('Descargar escenario','Download scenario','Baixar cenário')} · CSV</button></div>
 </div></div>`;
 if(!fromSim){const a=box.querySelector('.gw-extra');a.querySelector('summary').remove();a.replaceWith(...a.children)}
 const src=$('#gw-source');src.value=source;if(!src.value)src.value=source='base';src.onchange=()=>{source=src.value;calc()};
 const c=$('#gw-chem');c.value=chemical;c.onchange=()=>{chemical=c.value;if(!propio)p=base(chemical);work()};
 const es=$('#gw-esc');es.onchange=()=>{escenario=es.value;propio=false;p=base(chemical);reach();work()};
 box.querySelector('[data-zero]').onclick=()=>{p.mix=0;propio=true;work();if(fromSim)panel.querySelector(".gw-extra").open=true};
 box.querySelector('[data-reset]').onclick=()=>{propio=false;p=base(chemical);reach();work()};
 box.querySelectorAll('[data-pz]').forEach(i=>i.oninput=()=>{
  if(![...box.querySelectorAll('[data-pz]')].every(e=>e.value!==''&&e.checkValidity())){
   $('#gw-out').disabled=true;$('#gw-plot').textContent=t('Revisa los valores y rangos de los campos.','Check the input ranges.','Verifique os intervalos dos campos.');return}
  for(const e of box.querySelectorAll('[data-pz]'))p[e.dataset.pz]=+e.value;
  propio=true;calc()
 });
 $('#gw-out').onclick=()=>download('escenario_'+w.id,lastCsv);calc()
}
function calc(){
 const w=chosen,el=$('#gw-plot');
 const data=curve(w,source==='sim',chemical);
 if(!data){el.textContent=t('Serie no disponible','Series unavailable','Série indisponível');$('#gw-out').disabled=true;return}
 const {M,src,link,via,close,reopen}=data,total=data.horizon;
 // El eje llega hasta que el aumento baja del 5 % de su máximo. Así no queda aplastado por años sin cambios.
 let {arr,peak}=data.sample();
 const cola=peak[1]?d3.max(arr.filter(q=>q[1]>=.05*peak[1]),q=>q[0]):0,horizon=Math.min(total,Math.max(60,clockDays[+fromSim]*1.15,cola*1.25));
 ({arr,peak}=data.sample(horizon));
 const mx=peak[1]||1;
 $('#gw-out').disabled=false;
 lastCsv=arr.map(([x,y])=>{
  const q=M.parts(x);
  return {id:w.id,escenario:source,sustancia:chemical,distancia_rio_m:w.dist,km_rio:w.km,...p,dias:x,canal:link?.name,matriz:link?.main,distancia_canal_m:link?.dist,km_desde_toma:link?.km,transito_canal_h:link?.lag,cierre_sup_h:close??'',reapertura_supuesta_h:reopen??'',peso_canal:M.upper/2,solo_rio_mgL:q.river,aporte_canal_mgL:q.canal,exceso_simulado_mg_L:y,escenario_superior_mgL:q.high}
 });
 const l=61,r=533,base=162,top=16,X=x=>l+(r-l)*x/horizon,Y=y=>base-(base-top)*y/mx;
 const visto=arr.filter(q=>q[0]<=horizon),path=d3.line().x(d=>X(d[0])).y(d=>Y(d[1]))(visto);
 const eje=x=>source==='sim'?nf(x,0):fechaDe(x,horizon<200?{day:'numeric',month:'short'}:{month:'short',year:'numeric'});
 const info=(n,v)=>'<div><small>'+n+'</small><b>'+v+'</b></div>';
 el.innerHTML=`<div class="gw-nums">${info(t('Velocidad del soluto','Solute speed','Velocidade do soluto'),p.mix?nf(M.v,5)+' m/d':'—')}${info(t('Viaje desde el río','Travel from river','Viagem desde o rio'),p.mix?days(M.travel):'—')}${info(t('Máximo simulado','Simulated peak','Pico simulado'),fmt(peak[1])+' mg/L')}</div>
 <div class="gw-via">${via?safe(link.name)+' · '+nf(link.lag,1)+' h '+t('desde la toma','from intake','desde a captação')+' · '+nf(100*M.upper/2,1)+' % '+t('de mezcla supuesta','assumed weight','de mistura hipotética'):t('Solo río','River only','Somente rio')}</div>
 <strong>${options()[chemical]} · ${t('exceso simulado sobre el fondo','simulated excess over baseline','excesso simulado sobre o fundo')} (mg/L)</strong>
 <svg viewBox="0 0 553 203" aria-label="${options()[chemical]}" role="img">
 ${[0,.5,1].map(y=>'<path d="M61 '+Y(y*mx)+' H533" stroke="#d7e4e7"/><text x="55" y="'+(Y(y*mx)+4)+'" text-anchor="end">'+fmt(y*mx)+'</text>').join('')}
 ${[0,.25,.5,.75,1].map(x=>'<text x="'+X(x*horizon)+'" y="184" text-anchor="'+(x===1?'end':x===0?'start':'middle')+'">'+eje(x*horizon)+'</text>').join('')}
 <text x="297" y="197" text-anchor="middle" font-size="11.5">${source==='sim'?t('días desde el inicio del episodio','days since the episode began','dias desde o início do episódio'):''}</text>
 <path d="${path} L${X(visto.at(-1)[0])} 162 L61 162 Z" fill="#dbefef"/><path d="${path}" stroke="#00716f" fill="none" stroke-width="2.7"/>
 <line id="gw-at" y1="12" y2="162" stroke="#244c82" stroke-dasharray="4 3"/><circle id="gw-circle" r="4" fill="#244c82"/>
 </svg>
 <label><span id="gw-now"></span><input id="gw-days" type="range" min="0" max="1000" value="${Math.round(peak[0]/horizon*1000)}"></label>
 ${p.mix===0?'<p>'+t('Sin intercambio, ambos aportes simulados son cero. La calidad real del agua sigue siendo desconocida.','No exchange gives zero simulated contribution. Actual water quality remains unknown.','Sem troca, o aporte simulado é zero. A qualidade da água permanece desconhecida.')+'</p>':''}
 <p>${t('Entrada en el km','Input at km','Entrada no km')} ${nf(w.km,2)} · ${t('máximo sobre el fondo en el río','peak river excess','pico acima do fundo no rio')} ${fmt(d3.max(src,x=>x[1]))} mg/L. ${t('Tras la última hora se supone aporte adicional nulo.','Additional input is assumed zero after the last time step.','Após a última hora, supõe-se aporte adicional nulo.')}</p>`;
 const slider=$('#gw-days');
 const locate=x=>{const y=M.at(x);$('#gw-now').textContent=(source==='sim'?days(x):fechaDe(x,{day:'numeric',month:'long',year:'numeric'}))+' · '+aumento(y);
 for(const k of ['x1','x2'])$('#gw-at').setAttribute(k,X(x));$('#gw-circle').setAttribute('cx',X(x));$('#gw-circle').setAttribute('cy',Y(y));$('#gw-circle').setAttribute('fill',tone(y,chemical));$('#gw-circle').setAttribute('r',5.5);$('#gw-circle').setAttribute('stroke','#183949')};
 slider.oninput=()=>locate(horizon*(+slider.value/1000));
 const exact=clockDays[+fromSim];
 slider.value=Math.round(Math.min(exact,horizon)/horizon*1000);locate(Math.min(exact,horizon));
 const q=M.parts(exact);
 const v=x=>x>0&&x<1e-5?'&lt; 0,00001':fmt(x);
 const cr=cruce(M,arr,cuts[chemical][0]),antes=previo(w,chemical),hondo=w.level?.[1]>0?w.level:null;
 const cuando=fromSim?days(exact):fechaDe(exact,{day:'numeric',month:'long',year:'numeric'});
 const cambio=cr==null?t('Con este supuesto no cambia de color.','Under this assumption its colour does not change.','Com esta suposição a cor não muda.'):
  source==='sim'?t('Cambia de color a los ','Its colour changes after ','A cor muda aos ')+days(cr)+'.':
  t('Cambia de color ','Its colour changes ','A cor muda ')+(cr<200?t('el ','on ','em ')+fechaDe(cr,{day:'numeric',month:'long',year:'numeric'}):t('hacia ','around ','por volta de ')+fechaDe(cr,{month:'long',year:'numeric'}))+'.';
 el.insertAdjacentHTML('afterbegin','<div class="gw-at-day"><i class="gw-chip" style="background:'+tone(q.total,chemical)+'"></i>'+cuando+' · '+aumento(q.total)+'</div>'+
 '<div class="gw-split">'+cambio+(q.total>=cuts[chemical][0]?' '+(q.canal>q.river?t('La mayor parte llega por el canal.','Most of it arrives through the canal.','A maior parte chega pelo canal.'):t('La mayor parte llega desde el río.','Most of it arrives from the river.','A maior parte chega do rio.')):'')+'</div>'+
 '<div class="gw-split">'+(antes?t('Última medición antes del derrame','Last measurement before the spill','Última medição antes do derramamento')+' · '+(antes[3]==='<'?'< ':'')+nf(+antes[4],3)+' mg/L ('+date(antes[0])+'). ':'')+t('No hay mediciones publicadas de este pozo después del derrame.','No measurements of this well have been published after the spill.','Não há medições publicadas deste poço depois do derramamento.')+(hondo?' '+t('El agua estaba a ','The water table was ','A água estava a ')+nf(hondo[1],1)+t(' m bajo el suelo',' m below ground',' m abaixo do solo')+' ('+hondo[0].slice(0,4)+t('). El modelo no calcula esa bajada.','). The model does not include that descent.','). O modelo não calcula essa descida.'):'')+'</div>')
}
const aumento=x=>x<1e-5?t('sin aumento','no increase','sem aumento'):'+'+fmt(x)+' mg/L';
// Primer día en que el aumento alcanza el corte, afinado entre dos puntos de la curva.
function cruce(M,arr,corte){
 const i=arr.findIndex(p=>p[1]>=corte);
 if(i<0)return null;if(!i)return arr[0][0];
 let a=arr[i-1][0],b=arr[i][0];
 for(let n=0;n<24;n++){const m=(a+b)/2;if(M.at(m)>=corte)b=m;else a=m}
 return b;
}
const previo=(w,k)=>w.lab.filter(x=>x[2]===({mn:'Manganeso total',cu:'Cobre total',so4:'Sulfato'})[k]).sort((a,b)=>a[0]<b[0]?1:-1)[0];
// Ficha del pozo medido: qué se midió, contra qué norma y qué se sabía antes.
let ficha=null;
function abrirMedido(m){
 ficha=m;
 const L=lang(),de=o=>o[L]||o.es,dec=(x,d=3)=>x.toLocaleString(t('es-CL','en-US','pt-BR'),{minimumFractionDigits:d,maximumFractionDigits:d});
 const mn=valoresDe(m,'mn').map(x=>x.valor),veces=mn.map(x=>nf(x/.1,0)).sort((a,b)=>a-b);
 const fila=(n,k,pot,rie)=>{const vs=valoresDe(m,k);return vs.length?'<tr><td>'+n+'</td>'+['PUCV','UPLA'].map(l=>{const x=vs.find(q=>q.laboratorio===l);return '<td class="lb-num">'+(x?(x.signo?x.signo+' ':'')+dec(x.valor,k==='ph'?1:3):'—')+'</td>'}).join('')+'<td class="lb-num">'+pot+'</td><td class="lb-num">'+rie+'</td></tr>':''};
 panel.innerHTML=`<div class="gw-head"><div><small>${t('Pozo medido','Measured well','Poço medido')} · ${safe(m.comuna)}</small><h2 id="gw-title">${safe(de(m.nombre))}</h2></div><button data-close aria-label="${t('Cerrar','Close','Fechar')}">×</button></div>
 <div class="gw-inside gw-ficha">
 <p class="gw-cifra"><i class="gw-rombo"></i><b>${lectura(m,'mn')} mg/L</b> ${t('de manganeso','of manganese','de manganês')} · ${fechaDe(diaDe(m.fecha),{day:'numeric',month:'long',year:'numeric'})}</p>
 <p>${t(`Es de ${veces[0]} a ${veces[1]} veces la norma de agua potable. La muestra se tomó antes de la planta de tratamiento, así que no es el agua que llega a las casas.`,`This is ${veces[0]} to ${veces[1]} times the drinking-water standard. The sample was taken before the treatment plant, so it is not the water that reaches homes.`,`É de ${veces[0]} a ${veces[1]} vezes a norma de água potável. A amostra foi coletada antes da estação de tratamento, portanto não é a água que chega às casas.`)}</p>
 <div class="lb-scroll"><table class="lb-t"><thead><tr><th>mg/L</th><th class="lb-num">PUCV</th><th class="lb-num">UPLA</th><th class="lb-num">${t('Agua potable','Drinking water','Água potável')}</th><th class="lb-num">${t('Riego','Irrigation','Irrigação')}</th></tr></thead><tbody>
 ${fila(t('Manganeso total','Total manganese','Manganês total'),'mn',dec(.1,1),dec(.2,1))}${fila(t('Cobre total','Total copper','Cobre total'),'cu','2,0'.replace(',',L==='en'?'.':','),dec(.2,1))}${fila('pH','ph',t('6,5 a 8,5','6.5 to 8.5','6,5 a 8,5'),t('5,5 a 9','5.5 to 9','5,5 a 9'))}</tbody></table></div>
 <h3>${t('¿Viene del derrame?','Does it come from the spill?','Vem do derramamento?')}</h3>
 <p>${t('No se sabe, y hay motivos para dudarlo. No se publicó una medición anterior con la cual comparar.','It is not known, and there are reasons to doubt it. No earlier measurement has been published for comparison.','Não se sabe, e há motivos para duvidar. Não foi publicada uma medição anterior para comparar.')}</p>
 <ul>${m.antecedentes.map(a=>'<li><b>'+safe(a.quien)+'</b>, '+date(a.fecha)+'. '+safe(a[L]||a.es)+' <a href="'+safe(a.url)+'" target="_blank" rel="noopener">'+t('Ver publicación','View source','Ver publicação')+'</a></li>').join('')}</ul>
 <p>${t('El modelo no usa este pozo para calcular los demás.','The model does not use this well to calculate the others.','O modelo não usa este poço para calcular os demais.')}</p>
 <p class="gw-fina">${t('El informe no publica coordenadas. El símbolo se ubica en la localidad de Cuncumén.','The report gives no coordinates. The symbol is placed at the village of Cuncumén.','O relatório não publica coordenadas. O símbolo está na localidade de Cuncumén.')} ${t('Fuente','Source','Fonte')}: <a href="${safe(m.fuente.url)}" target="_blank" rel="noopener">${safe(m.fuente.titulo)}</a></p>
 <div class="gw-foot"><button data-todos>${t('Ver los otros pozos','See the other wells','Ver os outros poços')} →</button></div></div>`;
 panel.querySelector('[data-close]').onclick=()=>panel.close();
 panel.querySelector('[data-todos]').onclick=()=>open(wells,false);
 if(!panel.open)panel.showModal();
}
function historyView(w,box){
 const labs=[...new Set(w.lab.map(r=>r[2]))].sort();
 const water=w.level?nf(w.level[1])+' m · '+date(w.level[0]):'—';
 box.innerHTML=`<div class="gw-warn">${t('Antecedentes anteriores al derrame. El nivel indica la posición del agua en el pozo. No mide contaminación. El signo < indica un límite de laboratorio.','Pre-spill data. Water level does not measure contamination. The < sign indicates a laboratory limit.','Dados anteriores ao derrame. O nível não mede contaminação. O sinal < indica um limite de laboratório.')}</div>
 <div class="gw-nums"><div><small>${t('Último nivel estático seleccionado','Latest selected static level','Último nível estático selecionado')}</small><b>${water}</b></div><div><small>${t('Registros de nivel','Level records','Registros de nível')}</small><b>${nf(w.levels.length)}</b></div><div><small>${t('Resultados de laboratorio','Lab results','Resultados de laboratório')}</small><b>${nf(w.lab.length)}</b></div></div>
 <div class="gw-tags"><select id="gw-param" aria-label="${t('Variable','Variable','Variável')}">${w.levels.length?'<option value="">'+t('Nivel y observaciones','Levels and notes','Níveis e observações')+'</option>':''}${labs.map(v=>'<option>'+safe(v)+'</option>').join('')}</select><button id="gw-csv">CSV · ${t('Este pozo','This well','Este poço')}</button></div><div id="gw-list"></div>`;
 const sel=$('#gw-param');
 if(labs.includes('Manganeso total'))sel.value='Manganeso total';
 sel.onchange=()=>{
 const items=sel.value?w.lab.filter(r=>r[2]===sel.value).map(r=>[date(r[0])+' '+r[1],safe(r[3]+' '+String(r[4]).replace(/(\d)\.(\d)/,t('$1,$2','$1.$2','$1,$2'))+' '+r[5]),safe(r[2])]):w.levels.map(r=>[date(r[0]),r[1]==null?'—':nf(r[1])+' m',safe(r[2])||'—']);
 $('#gw-list').innerHTML=items.length?'<table><thead><tr><th>'+t('Fecha','Date','Data')+'</th><th>'+t('Valor','Value','Valor')+'</th><th>'+t('Parámetro u observación','Parameter or note','Parâmetro ou observação')+'</th></tr></thead><tbody>'+items.map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('')+'</tbody></table>':t('Estación de catastro sin serie publicada en estas bases.','Inventory station with no series in these datasets.','Estação cadastrada sem série nestas bases.');
 sel.disabled=!items.length;$('#gw-csv').disabled=!items.length};
 sel.onchange();$('#gw-csv').onclick=()=>download('DGA_'+w.id,[...w.levels.map(([fecha,valor,nota])=>({codigo:w.id,fecha,parametro:'Nivel',valor,nota,unidad:'m'})),...w.lab.map(([fecha,hora,parametro,signo,valor,unidad,cod])=>({codigo:w.id,fecha,hora,parametro,signo,valor,unidad,cod}))])
}
function methods(){
 const gates=D.estado_oficial.bocatomas,order=gates.apertura_total;
 const announced=date(order.fecha)+' · '+order.leida;
 return `<h4>${t('¿Cómo llega el agua del río a un pozo?','How does river water reach a well?','Como a água do rio chega a um poço?')}</h4>
 <p>${t('El Mapocho y el Maipo pierden agua hacia el acuífero al entrar a la cuenca de Santiago (Iriarte y otros 2009; Herrera y otros 2025), así que la filtración existe. Lo que no se ha medido es cuánta agua llega a cada pozo ni cuánto demora. Por eso el mapa muestra un cálculo y no una medición.','The Mapocho and Maipo rivers lose water to the aquifer as they enter the Santiago basin (Iriarte et al. 2009; Herrera et al. 2025), so seepage does occur. What has not been measured is how much water reaches each well or how long it takes. The map therefore shows a calculation, not a measurement.','O Mapocho e o Maipo perdem água para o aquífero ao entrar na bacia de Santiago (Iriarte et al. 2009; Herrera et al. 2025), portanto a infiltração existe. O que não foi medido é quanta água chega a cada poço nem quanto demora. Por isso o mapa mostra um cálculo e não uma medição.')}</p>
 <p>${t('Para cada código DGA, el modelo toma el aumento de concentración respecto del fondo a la misma hora en dos puntos del río. Uno es el más cercano al pozo. El otro alimenta la bocatoma del canal o ramal más próximo entre 107 trazados con ruta calculable. La cercanía no acredita conexión con el acuífero.','Each well uses the increase over the baseline at the same hour at two river points. One is closest to the well. The second feeds the nearest of 107 routable irrigation lines. Proximity cannot establish groundwater connectivity.','Cada poço usa o aumento em relação ao fundo na mesma hora em dois pontos. Um é o mais próximo no rio. O outro abastece o canal ou ramal mais próximo entre 107 traçados com rota. Proximidade não comprova conexão subterrânea.')}</p>
 <p>${t('El recorrido por el canal se calcula desde la bocatoma hasta el punto más cercano al pozo. El tiempo de viaje es distancia dividida por velocidad. Se supone que el agua sigue por el canal sin perder concentración. Luego se aplica el transporte subterráneo a la distancia horizontal restante.','The channel delay is the along-channel distance from the intake to the closest point divided by the assumed speed. The channel is lossless in concentration. Groundwater transport uses the remaining horizontal distance.','O tempo no canal é a distância da captação ao ponto mais próximo dividida pela velocidade. Supõe-se concentração constante no canal. O transporte subterrâneo usa a distância horizontal restante.')}</p>
 <h4>${t('Tres escenarios del acuífero','Three aquifer scenarios','Três cenários do aquífero')}</h4>
 <p>${t('No existe un modelo local del acuífero para cada pozo. La app usa tres supuestos con parámetros publicados para la cuenca. El mapa abre con el caso de precaución, porque su velocidad de 4 m por día coincide con la única medida en Santiago, de 3 a 4 m por día. Ese caso supone además que el suelo no retiene el manganeso. En la barra del mapa se puede cambiar por el caso central o el lento.','No local aquifer model exists for each well. The app uses three assumptions with parameters published for the basin. The map opens with the precaution case because its speed of 4 m per day matches the only one measured in Santiago, 3 to 4 m per day. That case also assumes that the soil does not retain manganese. The central and slow cases can be selected above the map.','Não existe um modelo local do aquífero para cada poço. O app usa três suposições com parâmetros publicados para a bacia. O mapa abre com o caso de precaução, porque sua velocidade de 4 m por dia coincide com a única medida em Santiago, de 3 a 4 m por dia. Esse caso supõe também que o solo não retém o manganês. Na barra do mapa é possível escolher o caso central ou o lento.')}</p>
 <div class="lb-scroll"><table class="lb-t"><thead><tr><th>${t('Parámetro','Parameter','Parâmetro')}</th><th class="lb-num">${t('Lento','Slow','Lento')}</th><th class="lb-num">${t('Central','Central','Central')}</th><th class="lb-num">${t('Precaución','Precaution','Precaução')}</th><th>${t('Fuente','Source','Fonte')}</th></tr></thead><tbody>
 <tr><td>K (m/d)</td><td class="lb-num">${nf(ESC.lento.K,2)}</td><td class="lb-num">${ESC.central.K}</td><td class="lb-num">${ESC.rapido.K}</td><td>DGA 2016 (S.I.T. 390) · CNR 2020 · DGA 2007 (S.D.T. 250) · Reyes 2015</td></tr>
 <tr><td>i (m/m)</td><td class="lb-num">${nf(ESC.lento.i,3)}</td><td class="lb-num">${nf(ESC.central.i,3)}</td><td class="lb-num">${nf(ESC.rapido.i,3)}</td><td>${t('Derivado de las cargas del modelo DGA 2007; el rápido, de Brown y Eychaner 1996','Derived from DGA 2007 model heads; fast case from Brown and Eychaner 1996','Derivado das cargas do modelo DGA 2007; o rápido, de Brown e Eychaner 1996')}</td></tr>
 <tr><td>nₑ</td><td class="lb-num">${nf(ESC.lento.ne,2)}</td><td class="lb-num">${nf(ESC.central.ne,2)}</td><td class="lb-num">${nf(ESC.rapido.ne,2)}</td><td>Reyes 2015 · CNR 2020</td></tr>
 <tr><td>v = K·i/nₑ (m/d)</td><td class="lb-num">${nf(ESC.lento.K*ESC.lento.i/ESC.lento.ne,2)}</td><td class="lb-num">${nf(ESC.central.K*ESC.central.i/ESC.central.ne,1)}</td><td class="lb-num">${nf(ESC.rapido.K*ESC.rapido.i/ESC.rapido.ne,1)}</td><td>${t('Única velocidad medida en Santiago: 3 a 4 m/d con tritio (Iriarte y otros 2009)','Only measured velocity in Santiago: 3 to 4 m/d with tritium (Iriarte et al. 2009)','Única velocidade medida em Santiago: 3 a 4 m/d com trítio (Iriarte et al. 2009)')}</td></tr>
 <tr><td>R · ${t('sulfato','sulfate','sulfato')}</td><td class="lb-num">1</td><td class="lb-num">1</td><td class="lb-num">1</td><td>Iriarte, Aravena y Rudolph 2006</td></tr>
 <tr><td>R · Mn</td><td class="lb-num">${nf(ESC.lento.R.mn,0)}</td><td class="lb-num">${ESC.central.R.mn}</td><td class="lb-num">1</td><td>Sheppard ${t('y otros','et al.','et al.')} 2009 (SKB R-09-27) · Stollenwerk 1996</td></tr>
 <tr><td>R · Cu</td><td class="lb-num">${nf(ESC.lento.R.cu,0)}</td><td class="lb-num">${nf(ESC.central.R.cu,0)}</td><td class="lb-num">${ESC.rapido.R.cu}</td><td>Allison y Allison 2005 (EPA/600/R-05/074)</td></tr>
 <tr><td>α (m)</td><td class="lb-num">${ESC.lento.a}</td><td class="lb-num">${ESC.central.a}</td><td class="lb-num">${ESC.rapido.a}</td><td>${t('Sin dato local. Valores de sensibilidad dentro del rango de campo (de Lange 2022)','No local data. Sensitivity values within the field range (de Lange 2022)','Sem dado local. Valores de sensibilidade dentro da faixa de campo (de Lange 2022)')}</td></tr>
 <tr><td>f ${t('(fracción del río en el pozo)','(river fraction in the well)','(fração do rio no poço)')}</td><td class="lb-num">${nf(ESC.lento.mix,2)}</td><td class="lb-num">${nf(ESC.central.mix,2)}</td><td class="lb-num">${nf(ESC.rapido.mix,2)}</td><td>${t('Sin dato local. Supuesto de sensibilidad: no hay recarga medida desde el lecho ni pérdidas de canales por kilómetro','No local data. Sensitivity assumption: no measured bed recharge or canal losses per kilometre','Sem dado local. Suposição de sensibilidade: não há recarga medida do leito nem perdas de canais por quilômetro')}</td></tr>
 </tbody></table></div>
 <p>${t('En los casos central y lento, el suelo retiene el manganeso y el cobre, y ningún pozo cambia de color por ellos ni en diez años. En el caso de precaución sí cambian los pozos cercanos al río o a un canal. Los pozos de agua potable rural de la Región Metropolitana ya tenían entre 0,02 y 3,08 mg/L de manganeso antes del derrame (DGA 2016), así que cada pozo debe compararse con su propio valor anterior. El pozo medido de Cuncumén es un ejemplo. Tiene manganeso desde 1995 y por eso no se usó para ajustar el modelo.','In the central and slow cases the soil retains manganese and copper, and no well changes colour because of them even after ten years. In the precaution case, wells close to the river or a canal do change. Rural drinking-water wells in the Metropolitan Region already had 0.02 to 3.08 mg/L of manganese before the spill (DGA 2016), so each well must be compared with its own earlier value. The measured well at Cuncumén is an example. It has contained manganese since 1995, so it was not used to fit the model.','Nos casos central e lento, o solo retém o manganês e o cobre, e nenhum poço muda de cor por causa deles nem em dez anos. No caso de precaução, mudam os poços próximos do rio ou de um canal. Os poços de água potável rural da Região Metropolitana já tinham entre 0,02 e 3,08 mg/L de manganês antes do derramamento (DGA 2016), então cada poço deve ser comparado com seu próprio valor anterior. O poço medido de Cuncumén é um exemplo. Tem manganês desde 1995 e por isso não foi usado para ajustar o modelo.')}</p>
 <h4>${t('Cuánta agua del pozo viene del río o del canal','How much of the well water comes from the river or canal','Quanta água do poço vem do rio ou do canal')}</h4>
 <p>${t('El caso de precaución supone que el 30 % del agua del pozo viene del río. Para el canal se comparan dos supuestos, ningún aporte o el mismo 30 %, y se usa la mitad, 15 %. El caso central usa 10 % y 5 %, y el lento, 5 % y 2,5 %. Son supuestos para explorar el resultado, porque nadie midió esa fracción. Si se cambia la fracción del río f, el peso del canal es ½ × mín(f, 1 − f). Así los dos pesos sumados no pasan del 100 %.','The precaution case assumes that 30% of the well water comes from the river. Two assumptions are compared for the canal, no contribution or the same 30%, and the midpoint of 15% is used. The central case uses 10% and 5%, and the slow case 5% and 2.5%. These assumptions serve to explore the result, because nobody has measured that fraction. If the river fraction f changes, the canal weight is ½ × min(f, 1 − f). The two weights together never exceed 100%.','O caso de precaução supõe que 30 % da água do poço vem do rio. Para o canal comparam-se duas suposições, nenhum aporte ou os mesmos 30 %, e usa-se a metade, 15 %. O caso central usa 10 % e 5 %, e o lento, 5 % e 2,5 %. São suposições para explorar o resultado, porque ninguém mediu essa fração. Se a fração do rio f mudar, o peso do canal é ½ × mín(f, 1 − f). Assim os dois pesos somados não passam de 100 %.')}</p>
 <p><b>ΔC(t) = f · R(t) + ½ · min(f, 1 − f) · C(t)</b></p>
 <p>${t('R y C son las respuestas a las entradas del río y del canal después del transporte. El control Sin conexión anula ambos aportes. El CSV incluye los dos extremos y el caso medio. Son escenarios y no intervalos de confianza.','R and C denote the responses after transport. No connection sets both to zero. The CSV includes both endpoints and the midpoint. These are scenarios, not confidence intervals.','R e C são as respostas após o transporte. Sem conexão zera os dois aportes. O CSV inclui os extremos e o ponto médio. São cenários, não intervalos de confiança.')}</p>
 <p><strong>v = K i / (nₑ R) · D = α v · t = L / v</strong></p>
 <p>${t('La respuesta de Ogata y Banks se aplica a cada cambio de concentración en un medio homogéneo. En la ecuación de velocidad R es el factor de retardo. En el caso de precaución la velocidad del agua es 4 m por día. La dispersión permite una respuesta antes de ese tiempo medio. No se resuelven el flujo vertical, el bombeo, las reacciones químicas ni la percolación desde predios individuales. Faltan datos locales para estimar esas vías.','Ogata–Banks step responses are superposed in a homogeneous aquifer. Here R denotes retardation. In the precaution case the water speed is 4 m per day. Dispersion allows earlier responses. Vertical flow, pumping, reactions and field percolation are not resolved.','Usam-se respostas ao degrau de Ogata e Banks em aquífero homogêneo. Aqui R significa retardo. No caso de precaução a velocidade da água é 4 m por dia. A dispersão permite resposta anterior. Faltam dados locais de fluxo vertical, bombeamento, reações e percolação agrícola.')}</p>
 <h4>${t('Cierres y datos faltantes','Closures and missing data','Fechamentos e lacunas')}</h4>
 <p>${t(`Para los pozos se supone un cierre conjunto el 19 de diciembre a mediodía. El agua ya captada sigue en tránsito. Aunque se autorizó reabrir ${gates.abierta} el ${date(gates.fecha)}, este escenario usa una sola hora de reapertura para toda la red. Se toma como referencia la publicación de la orden general (${announced}, hora de Chile). Se desconocen la hora y el caudal reales en cada toma. Los escenarios libres y la capa superficial de canales suponen captación continua.`,`For wells, a common closure is assumed at noon on December 19. Water already in transit keeps moving. Although ${gates.abierta} was cleared to reopen on ${date(gates.fecha)}, this scenario uses one reopening time for all intakes, when the general order was reported (${announced}, Chilean time). Actual timing and flow at each intake are unknown. Free scenarios and the surface canal layer assume continuous intake.`,`Para os poços supõe-se o fechamento conjunto ao meio-dia de 19 de dezembro. A água já captada segue em trânsito. Embora a reabertura de ${gates.abierta} tenha sido autorizada em ${date(gates.fecha)}, este cenário usa um único horário de reabertura para toda a rede, o da publicação da ordem geral (${announced}, hora do Chile). Desconhecem-se o horário e a vazão reais de cada captação. Os cenários livres e a camada superficial dos canais supõem captação contínua.`)}</p>
 <p><a href="https://dga.mop.gob.cl/dga-ordena-el-cierre-de-bocatomas-del-rio-san-francisco-y-de-cauces-canales-o-sistemas-que-reciben-sus-aportes/" target="_blank" rel="noopener">DGA · 19/12/2026</a> · <a href="https://www.minsal.cl/minsal-prohibe-venta-de-lechugas-regadas-con-agua-del-rio-mapocho-como-medida-preventiva-y-autoriza-la-apertura-de-la-bocatoma-mallarauco/" target="_blank" rel="noopener">MINSAL · ${date(gates.fecha)}</a> · <a href="${safe(order.url)}" target="_blank" rel="noopener">${safe(order.medio)} · ${announced}</a></p>
 <p>${t('Todos los pozos parten en verde. El color muestra el aumento calculado a la hora elegida, sobre lo que el pozo ya tenía. Al 10 %, al 50 % y al 100 % de la norma más exigente entre agua potable y riego, el pozo pasa a amarillo, naranjo y rojo, y se separa de su grupo con un aro. Antes del primer cambio el verde se aclara de a poco. Los números cuentan pozos agrupados. Algunos símbolos se corren para no taparse. En estos 180 pozos no hay análisis publicados después del derrame que permitan confirmar contaminación.','All wells start green. Colour shows the calculated increase at the selected time, on top of what the well already had. At 10%, 50% and 100% of the stricter standard, drinking water or irrigation, the well turns yellow, orange and red and is drawn apart from its group with a ring. Before the first change the green lightens gradually. Numbers count grouped wells. Some symbols shift to avoid overlap. No analyses published after the spill confirm contamination in these 180 wells.','Todos os poços começam em verde. A cor mostra o aumento calculado na hora escolhida, sobre o que o poço já tinha. Aos 10 %, 50 % e 100 % da norma mais exigente entre água potável e irrigação, o poço passa a amarelo, laranja e vermelho e se separa do grupo com um aro. Antes da primeira mudança o verde clareia aos poucos. Os números contam poços agrupados. Alguns símbolos são deslocados para não se sobreporem. Não há análises publicadas depois do derramamento que confirmem contaminação nestes 180 poços.')}</p>`;
}
function methodsPage(){
 const title=t('Pozos y simulación nacional','Wells and national simulation','Poços e simulação nacional');
 $('#model-nav7').textContent=title;
 $('#met-vias').innerHTML=`<h3><span>13</span>${title}</h3>${methods()}
 <h4>${t('¿Hasta dónde sigue el pulso?','How far does the pulse travel?','Até onde vai o pulso?')}</h4>
 <p>${t('El simulador de Chile sigue el eje de estudio hacia Llolleo cuando coincide con la ruta local. Para el resto se busca una línea de drenaje a 1,15 km o menos del punto seleccionado, o 600 m en estaciones sin línea MOP. Se favorecen cauces mayores cercanos. Los enlaces aguas abajo continúan por confluencias hasta la salida cartográfica o una cuenca cerrada. Si falta el enlace, se señala el tramo parcial. La distancia de consulta solo sitúa el punto de lectura.','The Chile simulation follows the local route to Llolleo where applicable. Elsewhere it matches a drainage line within 1.15 km or 600 m for isolated stations, favoring larger nearby streams. It follows downstream links to the outlet or an inland sink. Broken links are marked partial. The evaluation distance only locates a reading.','O simulador segue o eixo local até Llolleo quando aplicável. Nos demais locais identifica a drenagem a até 1,15 km, ou 600 m em estações isoladas, favorecendo cursos maiores próximos. Segue conexões até a foz ou bacia fechada. Trechos incompletos são indicados. A distância de consulta só posiciona a leitura.')}</p>
 <p>${t('La ruta es aproximada. El pulso usa mezcla completa y transporte conservativo con velocidad, caudal y dispersión constantes. No incorpora dilución en confluencias, operación de embalses, cauces secos ni mareas. Llegar al mar en el esquema no confirma que haya flujo real al océano.','Routing is approximate. The pulse assumes full mixing, conservative transport, constant speed, flow and dispersion. It omits tributary dilution, reservoir operations, dry reaches and tides. A mapped outlet does not prove actual flow to the ocean.','A rota é aproximada. Supõe-se mistura completa, transporte conservativo, velocidade, vazão e dispersão constantes. Não se modelam diluição em confluências, reservatórios, trechos secos ou marés. Uma foz no mapa não comprova vazão real ao oceano.')}</p>
 <p><a href="https://www.hydrosheds.org/products/hydrorivers" target="_blank" rel="noopener">HydroRIVERS v1 · HydroSHEDS</a> · Lehner &amp; Grill (2013), Hydrological Processes, 27, 2171–2186 · MOP · © OpenStreetMap contributors</p>`;
}
function method(box){box.innerHTML='<div class="gw-method">'+methods()+'</div>'}
function links(){return '<a target="_blank" rel="noopener" href="https://mapas2.mop.gob.cl/">DGA · Red Hidrométrica</a> · <a target="_blank" rel="noopener" href="https://mapas2.mop.gob.cl/niveles_estaticos_pozos_historico.zip">DGA · '+t('niveles','levels','níveis')+' (ZIP)</a> · <a target="_blank" rel="noopener" href="https://mapas2.mop.gob.cl/calidad_agua_historico.zip">DGA · '+t('calidad','quality','qualidade')+' (ZIP)</a> · <a target="_blank" rel="noopener" href="https://pubs.usgs.gov/twri/twri3-b7/pdf/TWRI_3-B7.pdf">USGS · TWRI 3-B7</a>'}
function info(){
 methodsPage();
 {const O=window.__DATOS.estado_oficial,c=O.bocatomas,dec=(v,d)=>v.toLocaleString(document.querySelector('#idioma')?.value==='en'?'en-GB':'es-CL',{minimumFractionDigits:d,maximumFractionDigits:d}),x=dec(O.maximo_mg_L,1),lim=dec(.2,2),U=O.ultima,V=O.vigente,w=dec(V.mn_mg_L,3),lin=dec(V.linea_captacion_mg_L,1),bajo=U.bajo_la_linea,dia=r=>+r.fecha.slice(8,10),sin=V.sin_descarga.map(d=>+d.slice(8,10)),baja=Math.round(100*(1-V.mn_mg_L/O.maximo_mg_L)),fd=s=>s.split('-').reverse().join('/');
 $('#gw-waternews').innerHTML='<b>'+t('Estado informado por el Gobierno','Status reported by the Government','Situação informada pelo Governo')+' · '+fd(V.fecha)+'</b><p>'+t(`El Reporte Mapocho informó ${w} mg/L de manganeso en la captación San Enrique el ${dia(V)} de diciembre, sin indicar la hora. Es el mismo valor que publicó el ${dia(U)} a las ${U.hora}. Equivale a un ${baja} % menos que el máximo de ${x} mg/L del 19 de diciembre, pero sigue sobre el límite de riego de ${lim} mg/L. Para captar agua potable debe mantenerse bajo ${lin} mg/L, y el ${dia(U)} a las ${bajo.join(' y ')} estuvo bajo esa línea. El Gobierno informó que no hubo derrames al estero el ${sin.join(' ni el ')} de diciembre y que las ${c.abiertas.n} bocatomas de riego están abiertas. Las había cerrado el 19 y la noche del 25 ordenó abrirlas todas.`,`The Government report gave ${w} mg/L of manganese at the San Enrique intake on December ${dia(V)}, without the hour. It is the same value it published on December ${dia(U)} at ${U.hora}. That is ${baja}% below the ${x} mg/L peak of December 19, but still above the ${lim} mg/L irrigation limit. To draw drinking water it must stay below ${lin} mg/L, and on December ${dia(U)} at ${bajo.join(' and ')} it was below that line. The Government reported no spills into the stream on December ${sin.join(' or ')} and said the ${c.abiertas.n} irrigation intakes are open. They were closed on the 19th, and on the night of the 25th the Government ordered all of them to be opened.`,`O relatório do Governo informou ${w} mg/L de manganês na captação San Enrique em ${dia(V)} de dezembro, sem indicar a hora. É o mesmo valor que publicou no dia ${dia(U)} às ${U.hora}. Equivale a ${baja} % menos que o máximo de ${x} mg/L de 19 de dezembro, mas segue acima do limite de irrigação de ${lim} mg/L. Para captar água potável deve ficar abaixo de ${lin} mg/L, e no dia ${dia(U)} às ${bajo.join(' e ')} esteve abaixo dessa linha. O Governo informou que não houve derramamentos no riacho em ${sin.join(' nem em ')} de dezembro e que as ${c.abiertas.n} tomadas de irrigação estão abertas. Elas foram fechadas no dia 19, e na noite do dia 25 o Governo ordenou abrir todas.`)+'</p><p>'+t('En pozos, los únicos valores publicados después del derrame que se encontraron son los de Cuncumén, en San Antonio, con 0,403 y 1,004 mg/L de manganeso el 20 de diciembre. Ese pozo tiene manganeso desde 1995. El 21 de diciembre el MOP informó que no había detectado problemas en los pozos que controlan Aguas Andinas y Esval, sin publicar los valores. Los análisis de la DGA incluidos llegan al 15/10/2025.','For wells, the only values found that were published after the spill are those from Cuncumén, San Antonio, with 0.403 and 1.004 mg/L of manganese on December 20. That well has contained manganese since 1995. On December 21 the Ministry of Public Works said no problems had been detected in the wells monitored by Aguas Andinas and Esval, without publishing the values. The DGA analyses included here end on 15/10/2025.','Nos poços, os únicos valores publicados depois do derramamento que foram encontrados são os de Cuncumén, em San Antonio, com 0,403 e 1,004 mg/L de manganês em 20 de dezembro. Esse poço tem manganês desde 1995. Em 21 de dezembro o MOP informou que não havia detectado problemas nos poços controlados por Aguas Andinas e Esval, sem publicar os valores. As análises da DGA incluídas vão até 15/10/2025.')+' <a href="https://www.mop.gob.cl/mop-mantiene-seguimiento-preventivo-de-fuentes-de-agua-potable-rural-tras-emergencia-en-minera-los-bronces/" target="_blank" rel="noopener">MOP</a></p>'+O.fuentes.map(f=>`<a href="${f.url}" target="_blank" rel="noopener">${f.nombre}</a>`).join(' · ')+' · <a href="https://www.gob.cl/reportemapocho/" target="_blank" rel="noopener">Reporte Mapocho</a> · <a href="https://ocdmapocho.cl/mediciones.php" target="_blank" rel="noopener">Observatorio Ciudadano</a>'}
 $('#gw-references').innerHTML='<b>'+caption()+'</b><p>'+t('180 códigos DGA · 22.711 registros de nivel y terreno hasta el 12/11/2026 · 31.921 determinaciones históricas en 21 pozos hasta el 15/10/2025.','180 DGA codes · 22,711 field records through 12/11/2026 · 31,921 lab results at 21 wells through 15/10/2025.','180 códigos DGA · 22.711 registros de campo até 12/11/2026 · 31.921 análises em 21 poços até 15/10/2025.')+'</p>'+links();
}
window.GW={flags,map,sim,wells,sync,cajas:rectangulos,parameter:k=>ensure(false,k,0)};
document.body.classList.add("gw-no-w");renderBars();info();
$('#idioma').addEventListener('change',()=>{renderBars();info();if(panel.open)ficha?abrirMedido(ficha):build()});
window.addEventListener('load',()=>{renderBars();info()});
panel.addEventListener('close',()=>{reach()});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)panel.close()}});
})();
