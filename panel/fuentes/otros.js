// Otros derrames mineros de 2026: cálculo del río, los canales y los pozos de cada caso.
// Río: el pulso rectangular de un soluto conservativo de chile.js, con un caudal que crece con el área de cuenca.
// Canal: el agua del río en la bocatoma, desplazada por el tiempo que tarda en recorrer el canal.
// Pozo: la misma respuesta del acuífero que usa el mapa de Los Bronces (acuifero.js y recarga.js), caso de precaución.
(function(root){
'use strict';
const U=.8,DISP=20,VCANAL=.5;                       // m/s, m²/s y m/s: supuestos del simulador de Chile
const SUELO={K:75,i:.008,ne:.15,a:20,mix:.3},RET={cu:17};
function crear(caso,ruta,{vol,sub,q},paso){
 const c=caso.composicion[sub],h=caso.duracion_h?caso.duracion_h.valor:vol*1000/caso.caudal_descarga_ls.valor/3600;
 const seg=h*3600,qs=vol*1000/seg,R=ruta.puntos,fin=R.at(-1)[2],hid={v:U,D:DISP};
 // Área de cuenca aguas arriba: salta en cada confluencia y con ella sube el caudal que diluye.
 function area(s){
  let i=0,j=R.length-1;
  if(s<=R[0][2])return R[0][3];
  if(s>=R[j][2])return R[j][3];
  while(j-i>1){const m=(i+j)>>1;if(R[m][2]<=s)i=m;else j=m}
  return R[i][3];
 }
 const caudal=(s,k=q)=>caso.caudal[k]*area(s)/caso.area_estacion;
 const mezcla=(s,k=q,v=c.valor)=>qs*v/(1000*caudal(s,k)+qs);
 const forma=(s,t)=>t<=0?0:Math.max(0,paso(s*1000,t,hid)-(t>seg?paso(s*1000,t-seg,hid):0));
 const rio=(s,t)=>mezcla(s)*forma(s,t);
 // Ventana de tiempo en que pasa el pulso por el km s, en segundos.
 const ventana=s=>{const x=s*1000,w=Math.sqrt(2*DISP*x/(U*U*U));return [Math.max(0,x/U-4*w),x/U+seg+4*w]};
 function maximo(s){
  const [a,b]=ventana(s);let m=[0,0];
  for(let i=1;i<=240;i++){const t=a+(b-a)*i/240,v=forma(s,t);if(v>m[1])m=[t,v]}
  return {t:m[0],f:m[1],v:m[1]*mezcla(s)};
 }
 const canal=(km,y,t)=>rio(km,t-y/VCANAL);
 function dias(km,atraso=0){
  const [a,b]=ventana(km),n=60,r=[];
  for(let i=0;i<=n;i++){const t0=a+(b-a)*i/n;r.push([(t0+atraso)/86400,i===n?0:rio(km,t0+(b-a)/n/2)])}
  return r;
 }
 // Serie de un pozo en mg/L. «enlace» es el canal más cercano: distancia al pozo, km de la toma y metros recorridos.
 function pozo(w,enlace,GW,REC){
  const p={...SUELO,R:RET[sub]||1};
  const M=REC.combine(GW,p,w.dist_m,dias(w.km),enlace?{dist:enlace.dist}:null,enlace?dias(enlace.km,enlace.y/VCANAL):null);
  return t=>M.at(t/86400);
 }
 return {h,seg,qs,fin,area,caudal,mezcla,forma,rio,ventana,maximo,canal,pozo,kg:vol*c.valor/1000,limite:c.limite};
}
// Ácido sulfúrico concentrado de un camión: toneladas de ácido, caliza para neutralizarlo y suelo que moja.
function acido(vol){
 const t=vol*1.84*.98;                              // 1,84 t/m³ y 98 % de pureza
 return {acido:t,caliza:t*100.09/98.08,charco:vol/.01,hondo:.01/.3};
}
root.OtrosFisica={crear,acido,U,DISP,VCANAL,SUELO};
})(typeof window==='undefined'?module.exports:window);
// Vista de la portada.
if(typeof window!=='undefined')(()=>{
'use strict';
const D=window.__DATOS.otros_2026,F=window.OtrosFisica,GW=window.GWphysics,REC=window.Recarga,T=window.Tramo,E=window.ESCALA;
const raiz=document.querySelector('#explore'),od=document.querySelector('#od'),modos=document.querySelector('#od-modos'),titulo=document.querySelector('#od-titulo');
const $=s=>od.querySelector(s),idioma=()=>document.querySelector('#idioma').value,t=(es,en,pt)=>({en,pt})[idioma()]||es;
const tx=o=>typeof o==='string'?o:o?.[idioma()]||o?.es||'',loc=()=>t('es-CL','en-GB','pt-BR');
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const nf=(v,c=3)=>v>0&&v<1e-4?'< '+(1e-4).toLocaleString(loc(),{maximumFractionDigits:4}):v.toLocaleString(loc(),{maximumSignificantDigits:v>=1000?4:c});
const pc=()=>idioma()==='en'?'%':' %';
const casos=D.casos,NOMBRE=()=>({so4:t('Sulfato','Sulfate','Sulfato'),cu:t('Cobre','Copper','Cobre'),mn:t('Manganeso','Manganese','Manganês'),zn:t('Zinc','Zinc','Zinco'),pb:t('Plomo','Lead','Chumbo'),as:t('Arsénico','Arsenic','Arsênio'),mo:t('Molibdeno','Molybdenum','Molibdênio')});
const fecha=(f,o={day:'numeric',month:'short'})=>new Date(f+'T12:00Z').toLocaleDateString(loc(),{...o,timeZone:'UTC'}).replace(/\./g,'');
const fechas=(c,o)=>c.fecha_fin?new Date(c.fecha+'T12:00Z').getUTCDate()+(c.id==='cenizas'?t(' y ',' and ',' e '):t(' al ','–',' a '))+fecha(c.fecha_fin,o):fecha(c.fecha,o);
const ESTADO=()=>({confirmado:t('Confirmado','Confirmed','Confirmado'),sin_confirmar:t('Sin confirmar','Unconfirmed','Sem confirmação'),negado:t('La empresa lo niega','Denied by the company','A empresa nega')});
// El reloj va en escala logarítmica: el río cambia en horas y los pozos, en semanas o años.
const T0=60,T1=5*365.25*86400,aSeg=p=>p<=0?0:T0*Math.pow(T1/T0,p/1000),aPos=s=>s<=T0?0:1000*Math.log(s/T0)/Math.log(T1/T0);
const lapso=s=>{
 if(s<=0)return t('Comienza el derrame','The spill begins','Começa o vazamento');
 const m=s/60,h=m/60,d=h/24,a=d/365.25,f=(v,x,y,n=0)=>v.toLocaleString(loc(),{maximumFractionDigits:n})+' '+(v<1.5&&n===0?x:y);
 return m<90?f(m,'min','min'):h<36?f(h,'h','h',h<10?1:0):d<60?f(d,t('día','day','dia'),t('días','days','dias'),d<10?1:0):a<1?f(d/30.44,t('mes','month','mês'),t('meses','months','meses')):f(a,t('año','year','ano'),t('años','years','anos'),1);
};
const TICKS=()=>[[600,'10 min'],[3600,'1 h'],[21600,'6 h'],[86400,t('1 día','1 day','1 dia')],[604800,t('1 semana','1 week','1 semana')],[2629800,t('1 mes','1 month','1 mês')],[31557600,t('1 año','1 year','1 ano')]];
// Pozos: mismos cortes que el mapa principal (10, 50 y 100 % del límite) y mismo verde de partida.
const VERDE='#4ac69e',LIMA='#c3e96a',PASOS=['#ffca28','#ff8427','#cf1646'];
const tonoPozo=r=>r<.1?d3.interpolateRgb(VERDE,LIMA)(Math.log1p(9990*Math.max(0,r))/Math.log(1000)):PASOS[r<.5?0:r<1?1:2];
const colorAgua=r=>E.color('cu',r*.2),AGUA='#79aeca';
let trazo=null,activo=false,i=casos.findIndex(c=>c.id==='mauro'),sub,vol,q,pos=0,sel={tipo:'rio'},sim=null,jugando=false,raf=0,marca=0,vel=1,capa=null,llegada=true;

function modosHTML(){
 modos.setAttribute('aria-label',t('Qué derrames mostrar','Which spills to show','Quais vazamentos mostrar'));
 modos.innerHTML='<button type="button" aria-pressed="'+!activo+'" data-m="0">Los Bronces</button><button type="button" aria-pressed="'+activo+'" data-m="1">'+t('Otros derrames de 2026','Other 2026 spills','Outros vazamentos de 2026')+' <b>'+casos.length+'</b></button>';
 titulo.textContent=t('Otros derrames mineros de 2026 en Chile','Other mining spills in Chile in 2026','Outros vazamentos de mineração de 2026 no Chile');
}
modos.onclick=e=>{const b=e.target.closest('button');if(b)mostrar(b.dataset.m==='1')};
function mostrar(v){
 activo=v;raiz.classList.toggle('od-on',v);od.hidden=!v;titulo.hidden=!v;pausar();modosHTML();
 if(v){armar();elegir(i)}else window.dispatchEvent(new Event('resize'));
}
function armar(){
 od.innerHTML=`<div class="od-casos" role="group" aria-label="${t('Elegir un derrame','Choose a spill','Escolher um vazamento')}"></div>
 <div class="od-ajustes"></div>
 <div class="od-izq"><div class="od-mapa"><div class="od-lienzo"><svg id="od-svg" role="img"></svg>
  <div class="od-sup"><svg id="od-chile" viewBox="0 0 90 430" role="img" aria-label="${t('Ubicación de los derrames en Chile','Location of the spills in Chile','Localização dos vazamentos no Chile')}"></svg>
  <div class="od-leyenda"></div></div>
  <div class="od-zoom"><button type="button" data-z="1.6" aria-label="${t('Acercar','Zoom in','Aproximar')}">+</button><button type="button" data-z=".625" aria-label="${t('Alejar','Zoom out','Afastar')}">−</button><button type="button" data-z="0" aria-label="${t('Centrar recorrido','Center the route','Centralizar o percurso')}"><svg class="ico" aria-hidden="true"><use href="#ic-focus"/></svg></button></div>
  <div id="od-tip" hidden></div></div>
  <div class="od-ahora" aria-live="off"><b></b><span></span></div>
  <div class="od-barra"><div class="od-botones"><button type="button" id="od-ini" aria-label="${t('Volver al inicio','Restart','Voltar ao início')}"><svg class="ico" aria-hidden="true"><use href="#ic-back"/></svg></button><button type="button" id="od-play"></button></div>
  <div class="od-pista"><input type="range" id="od-rango" min="0" max="1000" step="1" aria-label="${t('Tiempo desde el derrame','Time since the spill','Tempo desde o vazamento')}"><div class="od-marcas">${TICKS().map(([s,l])=>'<span style="left:'+aPos(s)/10+'%">'+l+'</span>').join('')}</div></div>
  <label class="od-paso"><select id="od-vel" aria-label="${t('Velocidad de reproducción','Playback speed','Velocidade de reprodução')}">${[.5,1,2,4].map(v=>'<option value="'+v+'"'+(v===vel?' selected':'')+'>'+v.toLocaleString(loc())+'×</option>').join('')}</select><svg class="ico" aria-hidden="true"><use href="#ic-chevron"/></svg></label></div></div>
  <section class="od-con"></section><section class="od-prueba"></section></div>
 <div class="od-der"><aside class="od-ficha"></aside><section class="od-fuentes"></section></div>`;
 $('.od-casos').innerHTML=casos.map((c,k)=>'<button type="button" data-i="'+k+'" data-estado="'+c.estado+'"><time>'+fechas(c)+'</time><span>'+esc(tx(c.corto))+'</span></button>').join('');
 $('.od-casos').onclick=e=>{const b=e.target.closest('[data-i]');if(b)elegir(+b.dataset.i)};
 $('#od-rango').oninput=e=>{pausar();llegada=false;pos=+e.target.value;pintar()};
 $('#od-play').onclick=()=>jugando?pausar():correr();
 $('#od-ini').onclick=()=>{pausar();pos=0;pintar()};
 $('#od-vel').onchange=e=>vel=+e.target.value;
 $('.od-zoom').onclick=e=>{const z=e.target.closest('[data-z]')?.dataset.z;if(z&&capa)+z?capa.svg.transition().duration(200).call(capa.zoom.scaleBy,+z):capa.encuadrar(true)};
 botonPlay();chile();
}
const botonPlay=()=>{const b=$('#od-play');if(b){b.innerHTML='<svg class="ico" aria-hidden="true"><use href="#ic-'+(jugando?'pause':'play')+'"/></svg>';b.setAttribute('aria-label',jugando?t('Pausar','Pause','Pausar'):t('Reproducir','Play','Reproduzir'))}};
function pausar(){jugando=false;cancelAnimationFrame(raf);botonPlay()}
function correr(){
 if(pos>=1000||llegada)pos=0;llegada=false;jugando=true;marca=performance.now();botonPlay();
 const paso=a=>{if(!jugando)return;pos=Math.min(1000,pos+(a-marca)/32*vel);marca=a;pintar();if(pos>=1000)pausar();else raf=requestAnimationFrame(paso)};
 raf=requestAnimationFrame(paso);
}
function elegir(k){
 i=k;const c=casos[i];pausar();
 for(const b of od.querySelectorAll('.od-casos button')){const a=+b.dataset.i===i;b.setAttribute('aria-pressed',a);if(a)b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.clientWidth/2+b.clientWidth/2,behavior:'instant'})}
 od.querySelectorAll('#od-chile [data-i]').forEach(g=>g.classList.toggle('on',+g.dataset.i===i));
 llegada=true;vol=c.volumen_m3.valor;sub=c.sustancias?.[0];q=c.caudal_inicial;sel={tipo:'rio'};trazo=null;
 od.classList.toggle('od-acido',c.clase==='acido');
 calcular();mapa();ajustes();base();
 if(sim){const m=sim.maximo(sim.punto.km);pos=aPos(m.t)}else pos=0;
 pintar(true);
}
// Metros por canal desde la toma y pie de cada pozo en el canal más cercano.
function calcular(){
 const c=casos[i];sim=null;if(!c.composicion)return;
 const ruta=D.recorridos[c.recorrido],m=F.crear(c,ruta,{vol,sub,q},GW.step),path=ruta.puntos.map(p=>({p:[p[0],p[1]],s:p[2]}));
 const canales=(D.canales[c.canales]||[]).map(k=>{let s=0;return {...k,path:k.puntos.map((p,j)=>({p,s:j?s+=T.km(k.puntos[j-1],p):0}))}});
 const pozos=(D.pozos[c.recorrido]||[]).map(w=>{
  let en=null;
  for(const k of canales){const h=T.locate([w.lon,w.lat],[k.puntos]);if(h&&(!en||h.d<en.d))en={d:h.d,km:k.km,y:(k.path[h.i-1].s+T.km(k.path[h.i-1].p,h.foot))*1000,nombre:k.nombre}}
  const enlace=en&&en.d*1000<Math.min(1000,w.dist_m)?{...en,dist:Math.max(20,en.d*1000)}:null,f=m.pozo(w,enlace,GW,REC);
  const serie=d3.range(0,1001,8).map(p=>[p,f(aSeg(p))]),mx=d3.greatest(serie,a=>a[1]);
  return {...w,enlace,serie,max:mx[1],cuando:aSeg(mx[0])};
 });
 const h=c.punto.km==null&&T.locate([c.punto.lon,c.punto.lat],[ruta.puntos.map(p=>[p[0],p[1]])]);
 const pkm=c.punto.km??path[h.i-1].s+T.km(path[h.i-1].p,h.foot);
 for(const k of canales){const a=m.maximo(k.km);k.max=a.v;k.cuando=a.t}
 // Rango por composición y caudal, con el volumen elegido.
 const comp=c.composicion[sub],lo=m.maximo(pkm).f*m.mezcla(pkm,'alto',comp.min),hi=m.maximo(pkm).f*m.mezcla(pkm,'bajo',comp.max);
 sim={...m,path,canales,pozos,punto:{km:pkm,nombre:tx(c.punto.nombre)},rango:[lo,hi],techo:m.mezcla(0)};
}
const enPozo=(w,p)=>{const j=Math.min(w.serie.length-2,Math.floor(p/8)),a=w.serie[j],b=w.serie[j+1];return a[1]+(b[1]-a[1])*(p-a[0])/8};

// Chile completo, con todos los casos.
function chile(){
 const {regions}=window.CHILE_SIM,P=([x,y])=>[(x+76.2)*8.3,(-y-17)*10.6],l=d3.line().x(p=>P(p)[0]).y(p=>P(p)[1]);l.digits?.(1);
 const g=d3.select(od.querySelector('#od-chile'));g.selectAll('*').remove();
 g.append('path').attr('d',regions.flatMap(r=>r[1]).map(a=>l(a.filter((_,j)=>j%6===0||j===a.length-1))+'Z').join('')).attr('class','od-pais');
 const p=g.append('g').selectAll('g').data([...casos.map((c,k)=>({c,k})),{k:-1}]).join('g').attr('class',d=>d.k<0?'od-lb':'').attr('data-i',d=>d.k).attr('transform',d=>'translate('+P(d.k<0?[-70.28,-33.15]:[d.c.lon,d.c.lat])+')').on('click',(e,d)=>d.k<0?mostrar(false):elegir(d.k));
 p.append('circle').attr('r',4.4);p.append('title').text(d=>d.k<0?'Los Bronces':tx(d.c.nombre));
}
function mapa(){
 const c=casos[i],el=od.querySelector('#od-svg'),W=el.clientWidth||900,H=el.clientHeight||460,svg=d3.select(el);svg.selectAll('*').remove();svg.attr('aria-label',t('Mapa del derrame: ','Map of the spill: ','Mapa do vazamento: ')+tx(c.nombre)+', '+tx(c.lugar));
 el.setAttribute('viewBox','0 0 '+W+' '+H);
 const lat0=c.lat,cs=Math.cos(lat0*Math.PI/180),P=([x,y])=>[(x-c.lon)*cs*111.195,(c.lat-y)*111.195];
 const linea=d3.line().x(p=>P(p)[0]).y(p=>P(p)[1]);linea.digits?.(3);
 const {regions,rivers}=window.CHILE_SIM,base=svg.append('g');
 const pts=sim?sim.path.map(a=>a.p).concat([[c.lon,c.lat]],sim.pozos.map(w=>[w.lon,w.lat])):[[c.lon-.75,c.lat-.66],[c.lon+.75,c.lat+.5]];
 const b=[d3.extent(pts,p=>P(p)[0]),d3.extent(pts,p=>P(p)[1])],mar=60,caja=[b[0][0]-mar,b[1][0]-mar,b[0][1]+mar,b[1][1]+mar];
 const dentro=a=>a.some(p=>{const [x,y]=P(p);return x>caja[0]&&x<caja[2]&&y>caja[1]&&y<caja[3]});
 base.append('path').attr('class','od-vecino').attr('d',(window.VECINOS||[]).flatMap(v=>v[1]).map(a=>linea(a)+'Z').join(''));
 base.append('path').attr('class','od-tierra').attr('d',regions.flatMap(r=>r[1]).filter(dentro).map(a=>linea(a)+'Z').join(''));
 base.append('path').attr('class','od-rios').attr('d',Object.values(rivers).flat().filter(dentro).map(a=>linea(a)).join(''));
 base.append('path').attr('class','od-arroyos').attr('d',window.SALIDAS.graph.map(g=>g[2].map(([x,y])=>[x/1e4,y/1e4])).filter(dentro).map(a=>linea(a)).join(''));
 // Quebradas de la DGA: cada trazo parte en un punto y sigue con los pasos, en milésimas de grado.
 const fondo=(D.quebradas[c.recorrido]||'').split('|').filter(Boolean).map(z=>{let a=null;return z.split(' ').map(q=>{const [x,y]=q.split(',').map(Number);a=a?[a[0]+x,a[1]+y]:[x,y];return [a[0]/1e3,a[1]/1e3]})});
 base.append('path').attr('class','od-arroyos').attr('d',fondo.map(a=>linea(a)).join(''));
 const cana=base.append('g'),curso=base.append('g'),marcas=svg.append('g'),letras=svg.append('g').attr('class','od-letras');
 let piezas=[],pasos=[],zonas=[];
 if(sim){
  cana.selectAll('path.od-canal').data(sim.canales).join('path').attr('class','od-canal').attr('d',k=>linea(k.puntos));
  const trozos=sim.canales.flatMap((k,j)=>T.pieces(k.path,99,Math.max(2,Math.min(14,Math.ceil(k.path.at(-1).s*2)))).map(z=>({...z,k,j})));
  pasos=cana.selectAll('path.od-pulso').data(trozos).join('path').attr('class','od-pulso').attr('d',z=>linea(z.pts)).nodes();
  curso.append('path').attr('class','od-enlace').attr('d',linea([[c.lon,c.lat],sim.path[0].p]));
  curso.append('path').attr('class','od-cauce').attr('d',linea(sim.path.map(a=>a.p)));
  piezas=curso.selectAll('path.od-onda').data(T.pieces(sim.path,sim.fin,Math.min(420,Math.ceil(sim.fin*8)))).join('path').attr('class','od-onda').attr('d',z=>linea(z.pts)).nodes();
  zonas=[...cana.selectAll('path.od-toque').data(sim.canales).join('path').attr('class','od-toque').attr('d',k=>linea(k.puntos)).on('click',(e,k)=>marcar({tipo:'canal',k:sim.canales.indexOf(k)})).on('pointermove',(e,k)=>aviso(e,k.nombre,t('Canal, nace en el km ','Canal, starts at km ','Canal, nasce no km ')+nf(k.km))).on('pointerleave',()=>aviso()).nodes(),
   curso.append('path').attr('class','od-toque').attr('d',linea(sim.path.map(a=>a.p))).on('click',e=>{const p=inv(d3.pointer(e,el)),h=T.locate(p,[sim.path.map(a=>a.p)]);marcar({tipo:'rio',km:sim.path[h.i-1].s+T.km(sim.path[h.i-1].p,h.foot)})}).node()];
 }
 const punto=(lon,lat,cls)=>marcas.append('g').attr('class',cls).datum([lon,lat]);
 if(sim){const h=T.at(sim.path,sim.punto.km);punto(h[0],h[1],'od-parada').append('circle').attr('r',6.5)}
 const pozos=(sim?.pozos||[]).map((w,j)=>{const g=punto(w.lon,w.lat,'od-pozo '+w.tipo);
  w.tipo==='apr'?g.append('path').attr('d','M0 -9C4 -3.5 6.5 -.5 6.5 3A6.5 6.5 0 0 1 -6.5 3C-6.5 -.5 -4 -3.5 0 -9Z'):g.append('circle').attr('r',6);
  g.on('click',()=>marcar({tipo:'pozo',k:j})).on('pointermove',e=>aviso(e,w.nombre,w.tipo==='apr'?t('Agua potable rural','Rural drinking water','Água potável rural')+' · '+w.personas.toLocaleString(loc())+' '+t('personas','people','pessoas'):t('Pozo DGA ','DGA well ','Poço DGA ')+w.codigo)).on('pointerleave',()=>aviso());return g});
 const foco=marcas.append('g').attr('class','od-foco').datum([c.lon,c.lat]);foco.append('circle').attr('r',11);
 const sitio=punto(c.lon,c.lat,'od-sitio');sitio.append('path').attr('d','M0 -11L10.5 7.5H-10.5Z');
 const rot=[[c.lon,c.lat,tx(c.corto),'od-faena',-17]];
 if(sim){const h=T.at(sim.path,sim.punto.km);rot.push([h[0],h[1],sim.punto.nombre,'od-lugar',22]);
  const tr=c.nombres||[[0,c.rio]];tr.forEach(([a,n],j)=>{const m=T.at(sim.path,a+((tr[j+1]?.[0]??sim.fin)-a)*(tr.length>1?.45:.62));rot.push([m[0],m[1],n,'od-nombre',-13])})}
 else for(const [n,x,y] of [['Tocopilla',-70.197,-22.092],['Mejillones',-70.45,-23.1],['Antofagasta',-70.4,-23.65],['Calama',-68.933,-22.456],['María Elena',-69.667,-22.345],['Sierra Gorda',-69.32,-22.891]].filter(a=>a[0]!==tx(c.corto))){punto(x,y,'od-parada').append('circle').attr('r',4.5);rot.push([x,y,n,'od-lugar',18])}
 const et=rot.map(([x,y,s,cls,dy])=>letras.append('text').attr('class',cls).datum([x,y]).attr('dy',dy).attr('text-anchor','middle').text(s));
 const barra=svg.append('g').attr('class','od-escala');barra.append('path');barra.append('text').attr('y',-7).attr('text-anchor','middle');
 const zoom=d3.zoom().scaleExtent([1,900]).on('zoom',e=>{
  const z=e.transform;base.attr('transform',z);
  marcas.selectAll(':scope>g').attr('transform',p=>'translate('+z.apply(P(p))+')');
  for(const x of et)x.attr('transform',p=>'translate('+z.apply(P(p))+')');
  const kmPx=90/z.k,r=[1,2,5,10,20,50,100].filter(v=>v<=kmPx*1.3).at(-1)||.5,w=r*z.k;
  barra.attr('transform','translate('+(W-24-w/2)+','+(H-16)+')').select('path').attr('d','M'+-w/2+' -4V0H'+w/2+'V-4');barra.select('text').text(r.toLocaleString(loc())+' km');
 });
 const inv=p=>{const [x,y]=d3.zoomTransform(el).invert(p);return [x/(cs*111.195)+c.lon,c.lat-y/111.195]};
 const encuadrar=anim=>{
  const mini=od.querySelector('#od-chile').clientWidth,izq=mini?mini+44:30,der=mini?82:44,arr=!sim?30:mini?106:112,aba=46,k=Math.min((W-izq-der)/Math.max(4,b[0][1]-b[0][0]),(H-arr-aba)/Math.max(4,b[1][1]-b[1][0]));
  const z=d3.zoomIdentity.translate(izq+(W-izq-der)/2-k*(b[0][0]+b[0][1])/2,arr+(H-arr-aba)/2-k*(b[1][0]+b[1][1])/2).scale(k);
  (anim?svg.transition().duration(250):svg).call(zoom.transform,z);
 };
 svg.call(zoom).on('dblclick.zoom',null).on('wheel.zoom',null);encuadrar();
 capa={svg,zoom,encuadrar,piezas,pasos,pozos,foco,cs};
}
function aviso(e,a,b){
 const p=$('#od-tip');if(!e){p.hidden=true;return}
 const r=$('.od-lienzo').getBoundingClientRect();p.innerHTML='<b>'+esc(a)+'</b><span>'+esc(b)+'</span>';p.hidden=false;
 p.style.left=Math.min(r.width-190,Math.max(6,e.clientX-r.left+12))+'px';p.style.top=Math.max(6,e.clientY-r.top-52)+'px';
}
function marcar(s){sel=s;ficha();pintar()}

function ajustes(){
 const c=casos[i],V=c.volumen_m3,N=NOMBRE(),pub=V.tipo==='dato'&&V.min===V.max,lg=v=>Math.log(v);
 $('.od-ajustes').innerHTML=(sim?'<label>'+t('Sustancia','Substance','Substância')+'<select id="od-sub">'+c.sustancias.map(s=>'<option value="'+s+'"'+(s===sub?' selected':'')+'>'+N[s]+'</option>').join('')+'</select></label>':'')+
 '<label class="od-vol">'+t('Volumen derramado','Spilled volume','Volume derramado')+(pub?'':'<input id="od-v" type="range" min="0" max="200" value="'+Math.round(200*(lg(vol)-lg(V.min))/(lg(V.max)-lg(V.min)))+'">')+'<b id="od-vtxt"></b><em class="od-'+V.tipo+'">'+(V.tipo==='dato'?t('publicado','published','publicado'):t('supuesto','assumed','suposto'))+'</em></label>'+
 (sim?'<label>'+t('Caudal del río','River flow','Vazão do rio')+'<select id="od-q">'+[['bajo',t('Bajo','Low','Baixa')],['medio',t('Habitual','Typical','Habitual')],['alto',t('Alto','High','Alta')]].map(([k,n])=>'<option value="'+k+'"'+(k===q?' selected':'')+'>'+n+' · '+nf(c.caudal[k])+' m³/s</option>').join('')+'</select></label>':'');
 const txt=()=>$('#od-vtxt').textContent=vol<1?nf(vol*1000)+' L':nf(vol,vol<100?2:3)+' m³';txt();
 let espera=0;const otra=()=>{const e=pos;calcular();mapaDatos();ficha();base();pos=e;pintar()};
 const v=$('#od-v');if(v)v.oninput=()=>{const x=Math.exp(lg(V.min)+(lg(V.max)-lg(V.min))*v.value/200),g=Math.pow(10,Math.floor(Math.log10(x))-1);vol=Math.round(x/g)*g;txt();clearTimeout(espera);espera=setTimeout(otra,60)};
 if(sim){$('#od-sub').onchange=e=>{sub=e.target.value;otra()};$('#od-q').onchange=e=>{q=e.target.value;otra()}}
}
// Cambia el cálculo sin mover el mapa.
function mapaDatos(){
 if(!sim||!capa)return;
 d3.selectAll(capa.pasos).each(function(z){z.k=sim.canales[z.j]});
}
const veces=(v,l)=>{const r=v/l;return r>=1?nf(r,r<10?2:3)+' '+t('veces el límite de riego','times the irrigation limit','vezes o limite de irrigação'):r<1e-4?t('Menos del 0,01 % del límite de riego','Below 0.01% of the irrigation limit','Menos de 0,01 % do limite de irrigação'):nf(r*100,2)+pc()+' '+t('del límite de riego','of the irrigation limit','do limite de irrigação')};
function objeto(){
 if(sel.tipo==='canal'){const k=sim.canales[sel.k];return {nombre:k.nombre,clase:t('Canal de riego','Irrigation canal','Canal de irrigação'),at:p=>sim.rio(k.km,aSeg(p)),max:k.max,cuando:k.cuando,xy:k.puntos[0]}}
 if(sel.tipo==='pozo'){const w=sim.pozos[sel.k];return {nombre:w.nombre,clase:w.tipo==='apr'?t('Agua potable rural','Rural drinking water','Água potável rural'):t('Pozo de la DGA','DGA well','Poço da DGA'),at:p=>enPozo(w,p),max:w.max,cuando:w.cuando,xy:[w.lon,w.lat]}}
 const s=sel.km??sim.punto.km,m=sim.maximo(s),r=nombreRio(s);return {nombre:sel.km==null?sim.punto.nombre:r,clase:r+' · km '+nf(s),at:p=>sim.rio(s,aSeg(p)),max:m.v,cuando:m.t,xy:T.at(sim.path,s)};
}
const nombreRio=s=>(casos[i].nombres||[]).filter(a=>a[0]<=s).at(-1)?.[1]||casos[i].rio;
function ficha(){
 const c=casos[i],A=$('.od-ficha');
 const cab='<div class="od-cab"><em class="od-'+c.estado+'">'+ESTADO()[c.estado]+'</em><time>'+fechas(c,{day:'numeric',month:'long',year:'numeric'})+'</time></div><h3>'+esc(tx(c.nombre))+'</h3><p class="od-sitio-txt">'+esc(tx(c.lugar))+(c.ubicacion==='aproximada'?' · '+t('punto aproximado','approximate location','ponto aproximado'):'')+'</p><p class="od-que">'+esc(tx(c.que))+'</p>';
 if(!sim){
  const a=F.acido(vol);trazo=null;
  A.innerHTML=cab+'<dl class="od-acido-n"><div><dt>'+t('Ácido derramado','Acid spilled','Ácido derramado')+'</dt><dd>'+nf(a.acido,2)+' t</dd></div><div><dt>'+t('Caliza para neutralizarlo','Limestone to neutralise it','Calcário para neutralizá-lo')+'</dt><dd>'+nf(a.caliza,2)+' t</dd></div><div><dt>'+t('Suelo que mojaría un charco de 1 cm','Soil wetted by a 1 cm puddle','Solo molhado por uma poça de 1 cm')+'</dt><dd>'+nf(a.charco,2)+' m²</dd></div><div><dt>'+t('Profundidad que alcanzaría','Depth it would reach','Profundidade que alcançaria')+'</dt><dd>'+nf(a.hondo*100,2)+' cm</dd></div></dl><p class="od-nota">'+t('Ácido al 98 % y suelo con 30 % de poros. No cayó a un río ni a un canal. El pozo de la DGA más cercano, '+c.pozo_cercano.nombre+', está a unos '+nf(c.pozo_cercano.km)+' km, y el ácido no baja más que unos centímetros.','Acid at 98% and soil with 30% pores. It did not reach a river or canal. The nearest DGA well, '+c.pozo_cercano.nombre+', is about '+nf(c.pozo_cercano.km)+' km away, and the acid only sinks a few centimetres.','Ácido a 98 % e solo com 30 % de poros. Não caiu em rio nem em canal. O poço da DGA mais próximo, '+c.pozo_cercano.nombre+', fica a cerca de '+nf(c.pozo_cercano.km)+' km, e o ácido só desce alguns centímetros.')+'</p>';
  return;
 }
 const o=objeto(),N=NOMBRE()[sub],k=d3.greatest(sim.canales,a=>a.max),w=d3.greatest(sim.pozos,a=>a.max/1);
 const op=(v,n)=>'<option value="'+v+'"'+(v===(sel.tipo==='rio'?'rio':sel.tipo+sel.k)?' selected':'')+'>'+esc(n)+'</option>';
 A.innerHTML=cab+'<label class="od-elige"><span>'+t('Ver el efecto en','Show the effect at','Ver o efeito em')+'</span><select id="od-sel">'+op('rio',tx(c.rio)+', '+sim.punto.nombre)+(sim.canales.length?'<optgroup label="'+t('Canales','Canals','Canais')+'">'+sim.canales.map((a,j)=>op('canal'+j,a.nombre)).join('')+'</optgroup>':'')+(sim.pozos.length?'<optgroup label="'+t('Pozos y agua potable','Wells and drinking water','Poços e água potável')+'">'+sim.pozos.map((a,j)=>op('pozo'+j,a.nombre+(a.codigo?' · '+a.codigo:''))).join('')+'</optgroup>':'')+'</select></label>'+
 '<div class="od-valor"><small>'+esc(N)+' · '+esc(o.clase)+' <em class="od-supuesto">'+t('Simulación','Simulation','Simulação')+'</em></small><p><i></i><b id="od-num"></b> mg/L</p><span id="od-veces"></span></div>'+
 '<svg id="od-graf" viewBox="0 0 330 132" role="img" aria-label="'+esc(N+' · '+o.nombre)+'"></svg>'+
 '<ul class="od-tres">'+fila(t('Río','River','Rio'),sim.punto.nombre,sim.maximo(sim.punto.km).v,sim.maximo(sim.punto.km).t,'rio')+(k?fila(t('Canales','Canals','Canais')+' · '+sim.canales.length,k.nombre,k.max,k.cuando,'canal'+sim.canales.indexOf(k)):fila(t('Canales','Canals','Canais')))+(w?fila(t('Pozos','Wells','Poços')+' · '+sim.pozos.length,w.nombre,w.max,w.cuando,'pozo'+sim.pozos.indexOf(w)):fila(t('Pozos','Wells','Poços'),null,c.pozo_cercano))+'</ul>';
 $('#od-sel').onchange=e=>elegirSel(e.target.value);$('.od-tres').onclick=e=>{const b=e.target.closest('[data-s]');if(b)elegirSel(b.dataset.s)};
 grafico(o);
}
const elegirSel=v=>marcar(v==='rio'?{tipo:'rio'}:v.startsWith('canal')?{tipo:'canal',k:+v.slice(5)}:{tipo:'pozo',k:+v.slice(4)});
const corto=r=>r>=1?nf(r,r<10?2:3)+'× '+t('el límite','the limit','o limite'):(r<1e-4?'< '+(.01).toLocaleString(loc()):nf(r*100,2))+pc()+' '+t('del límite','of limit','do limite');
const fila=(n,lugar,v,s,id)=>lugar==null?'<li><strong>'+n+'</strong><span>'+(v?t('El más cercano está a '+nf(v.km)+' km del derrame','The nearest is '+nf(v.km)+' km from the spill','O mais próximo fica a '+nf(v.km)+' km do vazamento'):t('No hay registrados cerca','None on record nearby','Nenhum registrado perto'))+'</span></li>':'<li><button type="button" data-s="'+id+'"><strong>'+n+'</strong><span>'+esc(lugar)+'</span><b>'+corto(v/sim.limite)+'</b><small>'+t('tras ','after ','após ')+lapso(s)+'</small></button></li>';
function grafico(o){
 const g=d3.select(od.querySelector('#od-graf')),x=d3.scaleLinear([0,1000],[50,322]),serie=d3.range(0,1001,2).map(p=>[p,o.at(p)]),tope=Math.max(o.max,1e-12),y=d3.scaleLinear([0,tope],[104,10]);
 g.selectAll('*').remove();
 for(const v of [0,tope/2,tope]){g.append('path').attr('d','M50 '+y(v)+'H322').attr('class','od-guia');g.append('text').attr('x',45).attr('y',y(v)+4).attr('text-anchor','end').text(v?nf(v,2):0)}
 for(const [s,l] of TICKS().filter((_,j)=>[1,3,5,6].includes(j)))g.append('text').attr('x',x(aPos(s))).attr('y',124).attr('text-anchor','middle').text(l);
 const l=d3.line().x(d=>x(d[0])).y(d=>y(d[1]));
 g.append('path').attr('d',l(serie)+'L322 104H50Z').attr('class','od-area');g.append('path').attr('d',l(serie)).attr('class','od-curva');
 const r=g.append('path').attr('class','od-ahora-l'),d=g.append('circle').attr('r',5).attr('class','od-ahora-p');
 trazo={o,r,d,x,y};
}
function pintar(){
 const seg=aSeg(pos),c=casos[i],R=$('#od-rango');
 if(!sim){$('.od-ficha h3')||ficha();ficha();capa.foco.attr('display','none');return}
 if(!trazo||!$('#od-graf'))ficha();
 R.value=pos;R.setAttribute('aria-valuetext',lapso(seg));
 const corte=sim.techo*.004;
 for(const n of capa.piezas){const v=sim.rio(n.__data__.s,seg);if(v>corte){n.style.stroke=colorAgua(v/sim.limite);n.style.opacity=1}else n.style.opacity=0}
 let reciben=0;const vistos=new Set();
 for(const n of capa.pasos){const z=n.__data__,v=sim.canal(z.k.km,z.s*1000,seg);if(v>corte){n.style.stroke=colorAgua(v/sim.limite);n.style.opacity=1;vistos.add(z.j)}else n.style.opacity=0}
 reciben=vistos.size;let cambian=0;
 sim.pozos.forEach((w,j)=>{const r=enPozo(w,pos)/sim.limite;capa.pozos[j].select('path,circle').style('fill',tonoPozo(r));if(r>=1e-4)cambian++});
 const o=trazo.o,v=o.at(pos),P=x=>[(x[0]-c.lon)*capa.cs*111.195,(c.lat-x[1])*111.195];
 capa.foco.attr('display',null).datum(o.xy).attr('transform','translate('+d3.zoomTransform(od.querySelector('#od-svg')).apply(P(o.xy))+')');
 $('#od-num').textContent=(v>0?'+':'')+nf(v);$('.od-valor i').style.background=sel.tipo==='pozo'?tonoPozo(v/sim.limite):v>corte?colorAgua(v/sim.limite):AGUA;
 $('#od-veces').textContent=v>0?veces(v,sim.limite):t('Sin cambio a esta hora','No change at this time','Sem mudança nesta hora');
 trazo.r.attr('d','M'+trazo.x(pos)+' 6V104');trazo.d.attr('cx',trazo.x(pos)).attr('cy',trazo.y(v));
 const cabeza=Math.min(sim.fin,F.U*seg/1000),cola=F.U*(seg-sim.seg)/1000;
 const rio=seg<=0?t('El agua del río todavía no cambia.','The river water has not changed yet.','A água do rio ainda não muda.'):cola>=sim.fin?t('El pulso ya salió de este tramo del río.','The pulse has already left this stretch of the river.','O pulso já saiu deste trecho do rio.'):t('El pulso va entre el km ','The pulse is between km ','O pulso está entre o km ')+nf(Math.max(0,cola))+t(' y el km ',' and km ',' e o km ')+nf(cabeza)+'.';
 const can=sim.canales.length?(reciben?' '+reciben+' '+(reciben===1?t('canal lo recibe.','canal is receiving it.','canal o recebe.'):t('canales lo reciben.','canals are receiving it.','canais o recebem.')):' '+t('Ningún canal lo recibe.','No canal is receiving it.','Nenhum canal o recebe.')):'';
 const poz=sim.pozos.length?' '+(cambian?cambian+' '+(cambian===1?t('pozo muestra un aumento.','well shows an increase.','poço mostra um aumento.'):t('pozos muestran un aumento.','wells show an increase.','poços mostram um aumento.')):t('Los pozos siguen sin cambio.','The wells remain unchanged.','Os poços seguem sem mudança.')):'';
 $('.od-ahora b').textContent=seg<=0?lapso(0):lapso(seg)+' '+t('después','later','depois');$('.od-ahora span').textContent=rio+can+poz;
}
function base(){
 const c=casos[i],N=NOMBRE(),B=$('.od-con'),R=$('.od-prueba'),tag=k=>'<em class="od-'+k+'">'+(k==='dato'?t('Publicado','Published','Publicado'):t('Supuesto','Assumed','Suposto'))+'</em>';
 const ley=$('.od-leyenda');fuentes(c);R.hidden=!sim;
 if(!sim){
  ley.innerHTML='';ley.hidden=true;
  B.innerHTML='<h4>'+t('¿Con qué se calculó?','What was it calculated with?','Com que foi calculado?')+'</h4><dl><div><dt>'+t('Volumen','Volume','Volume')+' '+tag(c.volumen_m3.tipo)+'</dt><dd>'+esc(c.volumen_m3.nota?tx(c.volumen_m3.nota):t('Volumen que publicó Cooperativa.','Volume published by Cooperativa.','Volume publicado pela Cooperativa.'))+'</dd></div></dl>';return;
 }
 ley.hidden=false;const m=[.1,1,10,100];
 ley.innerHTML='<strong>'+t('Aumento respecto del límite de riego','Increase relative to the irrigation limit','Aumento em relação ao limite de irrigação')+'</strong><i style="background:'+E.gradiente('cu')+'"></i><div>'+m.map(v=>'<span>'+(v<1?'10'+pc():v===1?t('límite','limit','limite'):v+'×')+'</span>').join('')+'</div><p><span><svg viewBox="-9 -9 18 18"><circle r="6" fill="'+VERDE+'"/></svg>'+t('Pozo DGA','DGA well','Poço DGA')+'</span><span><svg viewBox="-9 -11 18 22"><path d="M0 -9C4 -3.5 6.5 -.5 6.5 3A6.5 6.5 0 0 1 -6.5 3C-6.5 -.5 -4 -3.5 0 -9Z" fill="'+VERDE+'"/></svg>'+t('Agua potable rural','Rural drinking water','Água potável rural')+'</span><span><svg viewBox="-9 -9 18 18"><path d="M-8 0H8" stroke="#8f6fb0" stroke-width="3" stroke-dasharray="4 2"/></svg>'+t('Canal','Canal','Canal')+'</span></p>';
 const k=c.composicion[sub],Q=c.caudal,h=c.duracion_h,P=D.prueba;
 const quim=c.quimica_nota?tx(c.quimica_nota):c.quimica==='cola_andina'?t('Relave de Andina analizado por la empresa e informado por la SMA en 2019.','Andina tailings analysed by the company and reported by the SMA in 2019.','Rejeito da Andina analisado pela empresa e informado pela SMA em 2019.'):c.clase==='contacto'?t('Supone '+c.solido.contacto+' gramos de relave por litro. La composición del relave sale de '+c.muestras+' muestras de Sernageomin.','Assumes '+c.solido.contacto+' grams of tailings per litre. The tailings composition comes from '+c.muestras+' Sernageomin samples.','Supõe '+c.solido.contacto+' gramas de rejeito por litro. A composição do rejeito vem de '+c.muestras+' amostras do Sernageomin.'):t(c.muestras+' muestras de Sernageomin en el depósito. Se suponen 535 kg de sólido por m³, como en el relave de Andina.',c.muestras+' Sernageomin samples from the deposit. 535 kg of solids per m³ are assumed, as in Andina tailings.',c.muestras+' amostras do Sernageomin no depósito. Supõem-se 535 kg de sólido por m³, como no rejeito da Andina.');
 const item=(n,v,tipo,d)=>'<div><dt>'+n+' '+tag(tipo)+'</dt><dd><b>'+v+'</b>'+esc(d)+'</dd></div>';
 B.innerHTML='<h4>'+t('¿Con qué se calculó?','What was it calculated with?','Com que foi calculado?')+'</h4><dl>'+
 item(t('Qué se derramó','What was spilled','O que foi derramado'),esc(tx(c.material)),'dato','')+
 item(t('Volumen','Volume','Volume'),vol<1?nf(vol*1000)+' L':nf(vol)+' m³',c.volumen_m3.tipo,c.volumen_m3.nota?tx(c.volumen_m3.nota):c.volumen_m3.min<c.volumen_m3.max?t('La empresa informó entre '+c.volumen_m3.min+' y '+c.volumen_m3.max+' m³.','The company reported between '+c.volumen_m3.min+' and '+c.volumen_m3.max+' m³.','A empresa informou entre '+c.volumen_m3.min+' e '+c.volumen_m3.max+' m³.'):t('Lo informó la empresa.','Reported by the company.','Informado pela empresa.'))+
 item(t('Duración','Duration','Duração'),lapso(sim.seg)+' · '+nf(sim.qs)+' L/s',h?h.tipo:'supuesto',h?(h.nota?tx(h.nota):t('Lo informó la empresa.','Reported by the company.','Informado pela empresa.')):tx(c.caudal_descarga_ls.nota))+
 item(N[sub]+' '+t('en lo derramado','in the spilled material','no material derramado'),nf(k.valor)+' mg/L',c.quimica==='cola_andina'?'dato':'supuesto',quim+' '+t('Rango','Range','Faixa')+': '+nf(k.min)+'–'+nf(k.max)+' mg/L.')+
 item(t('Caudal del río','River flow','Vazão do rio'),nf(sim.caudal(0))+' m³/s',Q.tipo,Q.tipo==='dato'?t(Q.estacion+' (DGA), '+Q.anios+' años entre '+Q.desde+' y '+Q.hasta+', mismo mes, llevado al punto de entrada según el área de cuenca.',Q.estacion+' (DGA), '+Q.anios+' years between '+Q.desde+' and '+Q.hasta+', same month, scaled to the entry point by catchment area.',Q.estacion+' (DGA), '+Q.anios+' anos entre '+Q.desde+' e '+Q.hasta+', mesmo mês, levado ao ponto de entrada segundo a área da bacia.'):t('La quebrada no tiene estación. El rango va de 0,05 a 5 m³/s.','The ravine has no gauge. The range is 0.05 to 5 m³/s.','A ravina não tem estação. A faixa vai de 0,05 a 5 m³/s.'))+
 item(t('Resultado','Result','Resultado')+' · '+esc(sim.punto.nombre),'+'+nf(sim.maximo(sim.punto.km).v)+' mg/L','supuesto',t('Máximo simulado. Con la composición y el caudal en sus extremos va de ','Simulated maximum. With composition and flow at their extremes it ranges from ','Máximo simulado. Com a composição e a vazão nos extremos vai de ')+nf(sim.rango[0])+t(' a ',' to ',' a ')+nf(sim.rango[1])+' mg/L.')+'</dl>';
 R.innerHTML='<h4>'+t('¿Se puede confiar en el cálculo?','Can the calculation be trusted?','Pode-se confiar no cálculo?')+'</h4><p>'+t('Se probó con un derrame medido. El 23 de enero de 2019 Andina derramó '+P.volumen_m3.toLocaleString(loc())+' m³ de relave en '+P.duracion_h+' horas al río Blanco. A '+nf(P.distancia_km)+' km, la conductividad subió '+Math.round(P.alza_medida)+' µS/cm. La misma mezcla que usa esta simulación da entre '+Math.round(P.alza_min)+' y '+Math.round(P.alza_max)+' µS/cm con la dilución que estimó la SMA.','It was tested against a measured spill. On 23 January 2019 Andina spilled '+P.volumen_m3.toLocaleString(loc())+' m³ of tailings into the Blanco river over '+P.duracion_h+' hours. '+nf(P.distancia_km)+' km downstream, conductivity rose by '+Math.round(P.alza_medida)+' µS/cm. The same mixing used here gives between '+Math.round(P.alza_min)+' and '+Math.round(P.alza_max)+' µS/cm with the dilution estimated by the SMA.','Foi testado com um vazamento medido. Em 23 de janeiro de 2019 a Andina derramou '+P.volumen_m3.toLocaleString(loc())+' m³ de rejeito em '+P.duracion_h+' horas no rio Blanco. A '+nf(P.distancia_km)+' km, a condutividade subiu '+Math.round(P.alza_medida)+' µS/cm. A mesma mistura usada aqui dá entre '+Math.round(P.alza_min)+' e '+Math.round(P.alza_max)+' µS/cm com a diluição estimada pela SMA.')+'</p><p>'+t('El agua avanza a 0,8 m/s en el río y a 0,5 m/s en los canales, y a unos 4 m por día bajo tierra. Todo el material sigue en el agua, sin decantar, así que los valores del río son un tope.','Water moves at 0.8 m/s in the river, 0.5 m/s in the canals and about 4 m per day underground. All the material stays in the water without settling, so river values are an upper bound.','A água avança a 0,8 m/s no rio, a 0,5 m/s nos canais e a cerca de 4 m por dia no subsolo. Todo o material segue na água, sem decantar, então os valores do rio são um teto.')+'</p>';
}
const fuentes=c=>{$('.od-fuentes').innerHTML='<h4>'+t('Fuentes','Sources','Fontes')+'</h4><ul>'+c.fuentes.map(([n,u])=>'<li><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(n)+'</a></li>').join('')+(c.composicion?[[t('Sernageomin, química de relaves','Sernageomin, tailings chemistry','Sernageomin, química de rejeitos'),D.fuentes[1].url],[t('DGA y CR2, caudales','DGA and CR2, river flows','DGA e CR2, vazões'),D.fuentes[2].url],[t('CNR, canales','CNR, canals','CNR, canais'),D.fuentes[4].url],[t('DGA, pozos','DGA, wells','DGA, poços'),D.fuentes[5].url],['© OpenStreetMap',D.fuentes[3].url]].map(([n,u])=>'<li><a href="'+u+'" target="_blank" rel="noopener">'+n+'</a></li>').join(''):'')+'</ul>'+(c.composicion?'<button type="button" class="od-csv">'+t('Descargar esta simulación','Download this simulation','Baixar esta simulação')+' · CSV</button>':'');const b=$('.od-csv');if(b)b.onclick=bajar};
function bajar(){
 const c=casos[i],h=v=>+(v/3600).toPrecision(4),g=v=>+v.toPrecision(4),comun={caso:c.id,fecha:c.fecha,estado:c.estado,sustancia:sub,volumen_m3:vol,origen_volumen:c.volumen_m3.tipo,duracion_h:g(sim.h),descarga_Ls:g(sim.qs),concentracion_derrame_mgL:c.composicion[sub].valor,caudal_entrada_m3s:g(sim.caudal(0)),limite_riego_mgL:sim.limite};
 const fila=(tipo,nombre,km,lon,lat,v,s,mas={})=>({...comun,tipo,nombre,km_recorrido:g(km),lon,lat,distancia_rio_m:'',aumento_maximo_mgL:g(v),veces_limite:g(v/sim.limite),horas_al_maximo:h(s),...mas});
 const rio=d3.range(0,sim.fin,1).map(s=>{const m=sim.maximo(s),p=T.at(sim.path,s);return fila('rio',nombreRio(s),s,+p[0].toFixed(5),+p[1].toFixed(5),m.v,m.t)});
 window.bajarCSV('derrame_'+c.id,[...rio,...sim.canales.map(k=>fila('canal',k.nombre,k.km,k.puntos[0][0],k.puntos[0][1],k.max,k.cuando)),...sim.pozos.map(w=>fila(w.tipo==='apr'?'agua potable rural':'pozo DGA',w.nombre,w.km,w.lon,w.lat,w.max,w.cuando,{distancia_rio_m:w.dist_m}))]);
}
document.querySelector('#idioma').addEventListener('change',()=>{modosHTML();if(activo){const p=pos;armar();calcular();mapa();od.querySelectorAll('.od-casos button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));od.querySelectorAll('#od-chile [data-i]').forEach(g=>g.classList.toggle('on',+g.dataset.i===i));ajustes();base();trazo=null;pos=p;pintar()}});
let medida='';new ResizeObserver(()=>{if(!activo)return;const v=od.querySelector('#od-svg'),m=v&&v.clientWidth?Math.round(v.clientWidth/3)+'x'+Math.round(v.clientHeight/3):'';if(m&&m!==medida){medida=m;mapa();pintar()}}).observe(od);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausar()});
window.OtrosDerrames={mostrar,elegir:id=>elegir(typeof id==='number'?id:casos.findIndex(c=>c.id===id)),hora:p=>{pausar();pos=p;pintar()},estado:()=>({caso:casos[i].id,sub,vol,q,pos,sim})};
modosHTML();
})();
