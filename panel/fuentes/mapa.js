// Proyección idéntica a las capas de elevación y de calles (Web Mercator).
(()=>{
'use strict';
const $=s=>document.querySelector(s), L=window.LB, {nf,tm}=L, D=window.__DATOS;
// El mapa muestra los cuatro parámetros que calcula el modelo, no solo el manganeso. Los límites
// salen de las referencias verificadas de riosim (datos_riosim.js), para no repetir cifras.
const refRiego=par=>((((window.__RIOSIM||{}).umbrales)||{})[par]||[]).find(u=>u.id==='nch1333');
const PARS={
 mn:{clave:'pluma',nombre:'Manganeso total',titulo:'Manganeso estimado',corto:'manganeso',unidad:' mg/L'},
 cu:{clave:'pluma_cu',nombre:'Cobre total',titulo:'Cobre estimado',corto:'cobre',unidad:' mg/L'},
 ph:{clave:'ph_medido',nombre:'pH',titulo:'pH medido',corto:'pH',unidad:''},
 so4:{clave:'pluma_so4',nombre:'Sulfato',titulo:'Sulfato estimado',corto:'sulfato',unidad:' mg/L'}};
// El pH se muestra solo con mediciones. Con la acidez mineral (#31) el modelo reproduce el pulso ácido, pero en calma
// queda ~0,4 bajo lo medido (falta la desgasificación de CO₂); con error ≲ 0,3 se podría volver a pH simulado.
// En cada punto vale la última lectura de las 24 horas previas a la hora elegida. Los tramos usan phTramo, más abajo.
const lecturasPH={},horaPH=t=>(Date.parse(t+'Z')-Date.parse(D.pluma[0].t+'Z'))/3600000;
for(const r of D.mediciones)if(r.param==='ph'&&Number.isFinite(r.valor))(lecturasPH[r.punto]??=[]).push({t:r.t,valor:r.valor,src:'SMA'});
lecturasPH['DGA-LA']=D.dga_lecturas.filter(r=>Number.isFinite(r.ph)).map(r=>({t:r.t,valor:r.ph,src:'DGA'}));
for(const s of Object.values(lecturasPH)){for(const r of s)r.h=horaPH(r.t);s.sort((a,b)=>a.h-b.h)}
window.lecturasPH=lecturasPH;
const revisionPH=D.ph_revision.map(r=>({...r,h:horaPH(r.t)}));
const revisarPH=(id,h)=>revisionPH.find(r=>r.punto===id&&r.h<=h&&h-r.h<=24&&!(lecturasPH[id]||[]).some(q=>q.h>r.h&&q.h<=h));
window.revisarPH=revisarPH;
const phMedido=(id,h)=>{if(revisarPH(id,h))return null;const s=lecturasPH[id];if(!s)return null;const r=s[d3.bisector(q=>q.h).right(s,h)-1];return r&&h-r.h<=24?r:null};
D.ph_medido=D.pluma.map(({t,h,...sitios})=>({t,h,...Object.fromEntries(Object.keys(sitios).map(id=>[id,phMedido(id,h)?.valor??null]))}));
const SIN_DATO='#8d9ca5';
let PAR='mn';
const par=()=>PARS[PAR];
let data=D[par().clave], last=data.length-1;
const fmt=x=>x==null?'—':Number(x).toLocaleString('es-CL',{minimumFractionDigits:1,maximumFractionDigits:Math.abs(x)<1?3:2});
const day=i=>{const t=tm(data[i].t);return t.getDate()+' '+L.MES[t.getMonth()]};
const hour=i=>data[i].t.slice(-5);
const R=window.Rutas;
let enCanal=false,step=last, current='PFA', timer=null;
// En pH la norma es una banda entre un mínimo y un máximo; en los demás, un techo.
const bandaRiego=()=>{const u=refRiego(PAR);return u&&Array.isArray(u.rango)?u.rango:null};
const limiteDe=par=>{const u=refRiego(par);return u?(Array.isArray(u.rango)?u.rango[1]:(u.max??u.min)):.20};
let limiteRiego=.20;   // se fija de verdad en el primer dibujo, ya cargadas las referencias
// Escala compartida con el simulador. Los números complementan los colores del límite de
// riego, desde la décima parte del límite hasta cien veces el límite.
const tone=v=>v==null?SIN_DATO:window.ESCALA.color(PAR,v,limiteRiego);
const toneQ=v=>v==null?SIN_DATO:window.ESCALA.colorQ(PAR,v,limiteRiego);
// La leyenda del mapa: la barra de color, sus marcas en múltiplos del límite y el límite señalado.
function pintarLeyenda(){
 const E=window.ESCALA,b=$('#ley-barra'),c=$('#ley-cortes'),t=$('#ley-titulo'),r=$('#ley-ref');
 if(!b||!c)return;
 limiteRiego=limiteDe(PAR);
 const u=par(),banda=bandaRiego();
 b.querySelector('span').style.background=E.gradiente(PAR);
 const i=b.querySelector('i');
 const f0=banda?E.fraccion(PAR,banda[0],limiteRiego):E.fraccion(PAR,limiteRiego,limiteRiego);
 i.style.left=(f0*100).toFixed(1)+'%';
 i.style.width=banda?((E.fraccion(PAR,banda[1],limiteRiego)-f0)*100).toFixed(1)+'%':'';
 i.classList.toggle('banda',!!banda);
 c.innerHTML=E.marcas(PAR,limiteRiego).map(m=>'<span style="left:'+(m.f*100).toFixed(1)+'%">'+m.t+'</span>').join('');
 if(t)t.innerHTML=u.nombre+(u.unidad?' <span>('+u.unidad.trim()+')</span>':'');
 if(r)r.innerHTML=banda?'<span>Banda de riego</span> · '+nf(banda[0],1)+' – '+nf(banda[1],1)
   :'<span>Límite de riego</span> · '+nf(limiteRiego,limiteRiego<1?2:0)+u.unidad;


 const nota=$('#nota-mn-canales');
 if(nota)nota.hidden=true;
}
function comparacion(v){
 if(v==null)return 'Sin medición en las 24 horas previas';
 const c=Number(v.toFixed(10)),banda=bandaRiego();
 if(banda){
  if(c<banda[0])return nf(banda[0]-c,1)+' unidades bajo la banda de riego';
  if(c>banda[1])return nf(c-banda[1],1)+' unidades sobre la banda de riego';
  return 'Dentro de la banda de riego';
 }
 if(c<=limiteRiego)return c<limiteRiego?'Bajo el límite de riego':'En el límite de riego';
 const ratio=c/limiteRiego;
 return (ratio<1.05?(ratio<1.01?'> 1':nf(ratio,2)):nf(ratio,1))+' veces el límite de riego';
}
$('#santiago-mn').onclick=()=>{pause();change('PFA')};

const proj=d3.geoMercator().scale(1024*512/(2*Math.PI)).translate([(512-306)*512,(512-611)*512]);
const base=p=>proj([p.lon,p.lat]);
const river=D.mapa_rio.map(p=>({...p,xy:base(p)}));
const near=km=>river[d3.bisector(d=>d.km).center(river,km)];
// El extremo medido por la SMA en cada punto, del parámetro que esté a la vista. En pH el extremo
// es el valor más bajo, que es el más ácido.
const obsDe=(id,p)=>p==='ph'?d3.least((lecturasPH[id]||[]).filter(r=>r.t>='2026-11-25'),r=>r.valor):D.mediciones.filter(r=>r.param===p&&r.punto===id&&r.t>='2026-11-25')
 .sort((a,b)=>p==='ph'?a.valor-b.valor:b.valor-a.valor)[0];
const points=[
 ['SF-VTO',.8,'Túnel Ortiga'],['SF-PMS',10.44,'Paso Marchant'],['SF-AYL',22.94,'Antes de Yerba Loca'],['RM-LA',29.39,'Junta Molina'],
 ['NIL',34.19,'Punto NIL'],['DGA-LA',35.57,'Los Almendros'],['C-ARR',39.75,'El Arrayán'],['HUA',44.1,'Hualtatas'],['PFA',63.3,'Santiago'],['COL',81.25,'Mapocho Colina'],
 ['MAI',128.78,'Junta con el Maipo'],['CAB',192.73,'Cabimbao'],['MAR',216.72,'Llolleo · mar']
].map(([id,km,name],i)=>{
 const station=D.mapa_puntos.find(p=>p.id===id);
 const obs=obsDe(id,'mn');
 const water=i<3?'Estero San Francisco':i<10?'Río Mapocho':'Río Maipo';
 const xy=i<4?base(station):near(km).xy;
 const peak=d3.maxIndex(data,d=>d[id]);
 return {id,km,name,xy,obs,peak,water};
});
const site=()=>libre||paradas.find(p=>p.id===current);
const select=$('#station');
const c=$('#cuenca'), svg=d3.select('#water'), img=$('.basemap'), input=$('#mp-rango');
input.max=last;document.querySelectorAll('.days span').forEach((s,i,a)=>s.textContent=day(Math.round(last*i/(a.length-1))));
const node=(g,tag,attrs={})=>{const n=g.append(tag);for(const [k,v] of Object.entries(attrs))n.attr(k,v);return n};
const coast=node(svg,'g'),casing=node(svg,'path',{class:'casing'}),flow=node(svg,'g'), marks=node(svg,'g'),labels=node(svg,'g'),scale=node(svg,'g');
labels.classed('gw-labels',true);scale.classed('gw-scale',true);for(const node of [coast,casing,flow])node.classed('gw-river',true);
marks.classed('gw-markers',true);
const grupoRed=svg.insert('g',()=>casing.node()).attr('class','red-mapa-principal');
const dibujoRed=d3.line().x(p=>proj(p)[0]).y(p=>proj(p)[1]);
function abrirRedDe(r){verResumenCanal(r)}
window.gwRepaint=()=>{if(!W||!H||vista==='mar')return;ocultarCanal();mostrarRed=window.GW.flags.c;menu();paint()};
const redTotal=D.canales.concat(D.red_adicional.filter(r=>r.trazos.length));
const extremosRed=(()=>{const vertices=river.map(q=>q.xy).concat(redTotal.flatMap(q=>q.trazos.flat().map(proj)));
 const [l,r]=d3.extent(vertices,p=>p[0]),[u,b]=d3.extent(vertices,p=>p[1]);
 return [[l,u],[r,b]]})();
const rotulosCanal=redTotal.map(c=>{
 const linea=d3.greatest(c.trazos,t=>t.length);
 return {c,xy:proj(linea[Math.floor(linea.length/2)])}
}).sort((a,b)=>Number(b.c.tipo==='Directo')-Number(a.c.tipo==='Directo')||b.c.km_trazado-a.c.km_trazado);
const centrales=new Set(D.canales.map(r=>r.codigo));
grupoRed.selectAll('path').data(redTotal.filter(r=>r.nombre!=='Las Mercedes')).join('path').attr('d',r=>r.trazos.map(p=>dibujoRed(p)).join('')).attr('vector-effect','non-scaling-stroke').attr('stroke',r=>r.tipo==='Directo'?'#754495':'#a47aba').attr('stroke-width',r=>centrales.has(r.codigo)?(r.tipo==='Directo'?2.2:1.35):(r.tipo==='Directo'?1.25:1)).attr('fill','none').attr('class','hit-label').on('click',(ev,r)=>{if(!ev.defaultPrevented)abrirRedDe(r)}).append('title').text(r=>r.nombre);
grupoRed.style('display','none');
const toma=D.canal_bocatoma[0], mercedes=proj([toma.lon,toma.lat]);
const pathCanal=Array.from(d3.group(D.canal_trazado,d=>d.tramo).values(),g=>d3.line().x(d=>base(d)[0]).y(d=>base(d)[1])(g)).join('');
const abrirCanal=()=>abrirRedDe(D.canales.find(r=>r.nombre==='Las Mercedes'));
const cauce=svg.insert('g',()=>marks.node()).attr('class','ramal');
for(const [stroke,width] of [['white',6.4],['#714299',3.6],['transparent',15]]){
 node(cauce,'path',{d:pathCanal,stroke,'stroke-width':width,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round','stroke-linecap':'round',fill:'none',class:'hit-label'}).on('click',abrirCanal);
}
const realceCanal=svg.insert('g',()=>marks.node()).classed('gw-canal',true);
const resaltado=svg.insert('g',()=>marks.node()).classed('gw-canal',true);
const project=t=>[t[0]*S+X,t[1]*S+Y];
let S=0,X=0,Y=0,W=0,H=0,minS=0,zoom=1,inicioVista=1,origenVista=null;
const leyRango=$('.mapkey'),marcoMapa=$('.scape');
const leyExterna=matchMedia('(max-width:690px)');
function leyendaMovil(){
 if(leyExterna.matches)marcoMapa.before(leyRango);else marcoMapa.insertBefore(leyRango,$('.tools'));
}
leyendaMovil();leyExterna.addEventListener('change',()=>{leyendaMovil();requestAnimationFrame(()=>baseLayout(true))});
const path=d3.line().curve(d3.curveCatmullRom.alpha(.5));
const riverLine=path(river.map(r=>r.xy));
casing.attr('d',riverLine);
let frameMap, legendBox;
const centers={'Santiago':[2578.88,1034.88],'Colina':[2544.25,625],'Curacaví':[1882.38,973],'Casablanca':[1473.5,830.62],'Melipilla':[1758.25,1468],'Talagante':[2172.25,1431.12],'San Antonio':[1177.62,1285],'San José de Maipo':[3013.38,1389.12],'Buin':[2446.5,1549.38],'Lampa':[2255.75,771.12],'Peñaflor':[2247.62,1328.75],'Algarrobo':[1097.88,915.38],'María Pinto':[1896,1171.62],'Isla de Maipo':[2210.62,1587.5],'Valparaíso':[1168.25,352.62],'Paine':[2450.88,1686.25]};
const fixed=points.map(p=>p.km);
window.mnEnRio=(r,k,s)=>mnAt(r,k,s,'mn');
window.aguaRio=(p,h,k)=>mnAt({h},k,'mejor',p);
// Río sin la descarga, con los caudales de cada día. Contra esta serie se mide lo que aportó el derrame.
const sinDerrame={};
window.aguaFondo=(p,h,k)=>{
 const rows=D['fondo_'+p];if(!rows)return null;
 return mnAt({h},k,'mejor',p,sinDerrame[p]??=Object.fromEntries(points.map(pt=>[pt.id,rows.map(r=>r[pt.id])])));
};
// Entre dos puntos se descuenta el tiempo de viaje del agua. Así el color avanza con el frente y no aparece antes de que llegue.
// Es el mismo cálculo de analisis/interpolar.py.
// horario[serie][parámetro][punto]: mediana (mejor) y rango probable (p05, p95) de Mn, Cu y sulfato, cada hora; fondo, solo Mn.
const viaje=new Map(D.tiempo_viaje.map(r=>[r.punto,r.horas])),horario={mejor:{},p05:{},p95:{},fondo:{}};
for(const r of D.serie_horaria)for(const p of ['mn','cu','so4'])if(r[p])(horario[r.serie][p]??={})[r.punto]=r[p];
const conRango=()=>PAR!=='ph';   // el pH se muestra medido, sin simulación ni rango
const finSerie=horario.mejor.mn.MAR.length-1,derrameH=D.tiempo_viaje[0].derrame_h??0;
// pH por tramo, sin simulación: cada tramo lleva la medición del punto con pH más cercano aguas arriba,
// tomada a la hora en que salió de ahí el agua que ahora pasa por el tramo (mismo tiempo de viaje que los
// metales). No se interpola entre puntos ni se calcula mezcla. Aguas abajo de Los Almendros, el último
// punto con pH, el río queda sin estimación.
const conPH=points.filter(p=>lecturasPH[p.id]);
const viajeKm=km=>{const i=d3.bisectLeft(fixed,km);if(i===0)return viaje.get(points[0].id);if(i===points.length)return viaje.get(points.at(-1).id);
 const a=points[i-1],b=points[i];return viaje.get(a.id)+(km-a.km)/(b.km-a.km)*(viaje.get(b.id)-viaje.get(a.id))};
function phTramo(h,km){
 if(km>conPH.at(-1).km+.006)return null;
 const a=conPH.filter(p=>p.km<=km+.006).at(-1)||conPH[0],d=Math.max(0,viajeKm(km)-viajeKm(a.km)),r=phMedido(a.id,h-d);
 return r?{...r,punto:a,viaje_h:d,estimado:Math.abs(a.km-km)>.006}:null;
}
window.phTramo=phTramo;
const aHora=(s,h)=>{h=Math.min(finSerie,Math.max(0,h));const i=Math.floor(h);return i>=finSerie?s[finSerie]:s[i]+(s[i+1]-s[i])*(h-i)};
function mnAt(row,km,serie='mejor',p=PAR,tabla=null) {
 if(p==='ph')return phTramo(row.h,km)?.valor??null;
 const s=tabla||horario[serie][p],i=d3.bisectLeft(fixed,km);
 // Antes del primer rebalse todo el río está en su nivel previo: el borde del frente no puede adelantarse.
 if(row.h<=derrameH)row={...row,h:-1e4};
 if(i===0)return aHora(s[points[0].id],row.h);
 if(i===points.length)return aHora(s.MAR,row.h);
 const a=points[i-1],b=points[i],f=(km-a.km)/(b.km-a.km),d=viaje.get(b.id)-viaje.get(a.id);
 const u=aHora(s[a.id],row.h-f*d),futuro=row.h+(1-f)*d;
 // Al final de la serie falta el valor aguas abajo. Se usa la última razón conocida entre ambos puntos.
 const v=futuro<=finSerie?aHora(s[b.id],futuro):u*aHora(s[b.id],finSerie)/aHora(s[a.id],finSerie-d);
 return u<=0||v<=0?u*(1-f)+f*v:Math.exp((1-f)*Math.log(u)+f*Math.log(v));
}
// Una sola selección controla la extensión, los indicadores, la ficha y el reloj.
const vistas={
 todo:{de:0,a:216.72,titulo:'Todo el recorrido',origen:'Los Bronces',fin:'Llolleo',nota:'Desde Los Bronces hasta el Pacífico, por el San Francisco, el Mapocho y el Maipo.',inicio:'DESC'},
 sf:{de:0,a:29.39,titulo:'Estero San Francisco',origen:'Los Bronces',fin:'Junta Molina',nota:'Desde la descarga hasta la junta con el río Molina, donde nace el Mapocho.',inicio:'SF-PMS'},
 mapocho:{de:29.39,a:128.78,titulo:'Río Mapocho',origen:'Junta Molina',fin:'Junta con el Maipo',nota:'Desde la unión del San Francisco y el Molina hasta la confluencia con el Maipo.',inicio:'PFA'},
 maipo:{de:128.78,a:216.72,titulo:'Tramo final del Maipo',origen:'Junta con el Mapocho',fin:'Llolleo',nota:'Desde la desembocadura del Mapocho hasta el océano Pacífico, en Llolleo.',inicio:'CAB'}
};
const canalPorId=new Map(D.canales.map(r=>[r.codigo,r]));
const destinos=new Map(D.destinos_riego.map(r=>[r.codigo,r]));
let vista='todo',libre=null,mostrarRed=true,canal=D.canales.find(r=>r.nombre==='Las Mercedes'),rutaActiva=null;
const principal=r=>canalPorId.get(r.codigo_matriz),las=r=>r.nombre==='Las Mercedes';
const elegido=()=>vistas[vista], fluvial=()=>!!elegido(), contiene=(p,z=elegido())=>z&&p.km>=z.de-1e-6&&p.km<=z.a+1e-6;
const fmtMn=x=>x==null?(PAR==='ph'?'Sin medición':'Sin dato'):PAR==='ph'?nf(x,2):nf(x,x<1?3:2)+par().unidad;
const num=x=>x==null?null:+x.toFixed(6);
const corte=(a,b)=>a===b?a:(b-a)/Math.log(b/a);
const lerp=(a,b,t)=>a+t*(b-a);
const posXY=km=>{
 const i=clip(d3.bisector(r=>r.km).right(river,km),1,river.length-1),a=river[i-1],b=river[i],f=clip((km-a.km)/(b.km-a.km||1),0,1);
 return a.xy.map((x,k)=>lerp(x,b.xy[k],f));
};
// Los puntos de referencia se ordenan por distancia al origen, independientemente del nivel de zoom.
const salidaRio={id:'DESC',name:'Los Bronces',water:'Estero San Francisco',km:0,xy:river[0].xy,peak:points[0].peak};
const paradas=[salidaRio,...points].sort((a,b)=>a.km-b.km);
const rutaPuntos=()=>paradas.filter(p=>contiene(p));
const nombreP=p=>p.id==='MAI'&&vista==='maipo'?'Junta con el Mapocho':p.name;
const guia=$('#punto-label'),anteriorP=$('#punto-prev'),siguienteP=$('#punto-next');
function ordenPuntos(){
 const mar=vista==='mar';
 const arr=mar?R.marKm:rutaPuntos(),idx=mar?arr.indexOf(+R.sol.mar):arr.findIndex(p=>p.id===current);
 const nombre=mar?'Mar':'Punto';
 guia.textContent=idx<0?'Sobre el río':nombre+' '+(idx+1)+' de '+arr.length;
 $('#navegar-puntos').hidden=vista==='red';
 const desde=mar?R.sol.mar:site().km;
 for(const [b,delta] of [[anteriorP,-1],[siguienteP,1]]){
  const opciones=delta===1?arr:arr.slice().reverse();
  const p=opciones.find(x=>((mar?x:x.km)-desde)*delta>.001);
  const alMar=vista==='todo'&&!p&&delta===1;
  const alRio=mar&&!p&&delta===-1;
  b.disabled=!p&&!alMar&&!alRio;
  const t=p?(mar?p+' km de Llolleo':nombreP(p)):alMar?'Océano Pacífico':alRio?'Llolleo':'';
  b.title=(delta===1?'Siguiente punto':'Punto anterior')+(t?' · '+t:'');
  b.setAttribute('aria-label',b.title);
  b.onclick=()=>{
   if(alMar){cambiarVista('mar');controlRuta('mar',R.marKm[0]);return}
   if(alRio){cambiarVista('todo','MAR');return}
   if(p&&mar){controlRuta('mar',p);return}
   if(p)change(p.id)
  };
 }
 if(fluvial()){
  $('#clase-punto').textContent=(idx<0?'Punto libre':('Punto '+(idx+1)+' de '+arr.length))+' · '+site().water;
  $('#perfil-pasos').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',String(current===b.dataset.parada)));
 }
}
function perfilParadas(){
 const z=elegido(),rail=$('#perfil-pasos');if(!z||rail.dataset.enTramo===vista)return;
 rail.dataset.enTramo=vista;rail.replaceChildren();
 const filas=rutaPuntos();
 filas.forEach((p,i)=>{
  const b=document.createElement('button');b.type='button';b.dataset.parada=p.id;
  b.title=nombreP(p)+' · km '+nf(p.km-z.de,2);b.setAttribute('aria-label',b.title);
  b.onclick=()=>change(p.id);
  b.textContent=(i+1);rail.append(b)
 });
}
const directorio=new Map(D.inventario_cnr.map(x=>[x.codigo,x])), localPorId=new Map(D.simulaciones_canales.map(x=>[x.codigo,x]));
const sobreCanal=$('#resumen-canal');
let canalAbierto=null;
function ocultarCanal(){
 if(!canalAbierto)return;
 canalAbierto=null;sobreCanal.hidden=true;realceCanal.selectAll('*').remove()
}
function verResumenCanal(r){
 detener();if(!fluvial()){if(vista==='red'&&canalPorId.has(r.codigo)){canal=r;return cambiarVista('red')}return window.elegirCanal(r.codigo)}
 hideTip();canalAbierto=r;const a=localPorId.get(r.codigo),m=directorio.get(r.codigo);
 sobreCanal.hidden=false;
 $('#rc-nombre').textContent=r.nombre.replace(/^SD\. /,'Subderivado ').replace(/^D\. /,'Derivado ');
 $('#rc-origen').textContent=m.fuente+' · '+nf(a.km,2)+' km de tramo';
 const mins=Math.round(a.tiempo_s/60);
 $('#rc-datos').textContent='Tiempo estimado · '+(mins>=60?Math.floor(mins/60)+' h ':'')+mins%60+' min · '+nf(a.velocidad_m_s,2)+' m/s';
 $('#rc-mn').textContent=notaToma(r);
 $('#rc-ver').onclick=()=>window.elegirCanal(r.codigo);
 const trazo=r.trazos.map(dibujoRed).join('');
 realceCanal.selectAll('*').remove();
 for(const [color,w] of [['white',7],[tonoToma(r),4.8]])node(realceCanal,'path',{d:trazo,stroke:color,'stroke-dasharray':color==='white'?null:'6 4',class:color==='white'?'fondo':'canal-referencia',fill:'none','stroke-width':w,'vector-effect':'non-scaling-stroke','pointer-events':'none','stroke-linejoin':'round'}).datum(r);
}
$('#rc-cerrar').onclick=ocultarCanal;
$('#cuenca').addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){ocultarCanal();return}
 if(ev.altKey||ev.ctrlKey||ev.metaKey||vista==='red')return;
 const b=ev.key==='ArrowLeft'?anteriorP:ev.key==='ArrowRight'?siguienteP:null;
 if(!b)return;
 ev.preventDefault();b.click()
});

const textoKm=km=>'Km '+nf(km,2);
// Los puntos del modelo y un lugar cada 2 km entre ellos.
const cadaDos=z=>d3.sort(new Set([z.de,...fixed.filter(k=>k>z.de&&k<z.a),...d3.range(Math.ceil(z.de/2)*2+2,z.a-1,2),z.a]));
function resumenPH(row,z){
 const q=points.filter(p=>contiene(p,z)).map(p=>({km:p.km,v:phMedido(p.id,row.h)?.valor})).filter(p=>p.v!=null),a=d3.least(q,p=>p.v),b=d3.greatest(q,p=>p.v);
 return {fecha_hora:row.t,tramo:z.titulo,desde:z.origen,hasta:z.fin,longitud_km:num(z.a-z.de),puntos_con_medicion:q.length,min_mg_L:a?.v??null,max_mg_L:b?.v??null,km_min_desde_inicio:a?num(a.km-z.de):null,km_max_desde_inicio:b?num(b.km-z.de):null};
}
function promedio(row,z){
 if(PAR==='ph')return resumenPH(row,z);
 const dist=cadaDos(z),v=dist.map(k=>mnAt(row,k));
 let integral=0;
 for(let i=1;i<dist.length;i++)integral+=(dist[i]-dist[i-1])*corte(v[i-1],v[i]);
 const imax=d3.maxIndex(v),imin=d3.minIndex(v);
 return {fecha_hora:row.t,tramo:z.titulo,desde:z.origen,hasta:z.fin,longitud_km:num(z.a-z.de),promedio_espacial_mg_L:num(integral/(z.a-z.de)),min_mg_L:num(v[imin]),max_mg_L:num(v[imax]),km_min_desde_inicio:num(dist[imin]-z.de),km_max_desde_inicio:num(dist[imax]-z.de)};
}
const calcAgregados=()=>Object.fromEntries(Object.entries(vistas).map(([k,z])=>[k,data.map(r=>promedio(r,z))]));
let agregados=calcAgregados();
D.perfil_fluvial=Object.values(agregados).flat();
const listaCanal=$('#canal-vista'),filtroCanal=$('#filtrar-canal'),distancia=$('#perfil-pos'),marVista=$('#mar-vista'),kmLas=$('#km-las');
const acentos=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function cargarCanales(filtrar=false){
 const bus=acentos(filtroCanal.value).trim().replace(/^canal (de )?/,'');
 const grupos=new Map(),opc=D.canales.filter(c=>acentos(c.nombre+' '+c.matriz+' '+c.rio).includes(bus)).sort((a,b)=>(a.nombre===b.nombre?0:a.nombre.localeCompare(b.nombre,'es')));
 listaCanal.replaceChildren();
 for(const tipo of ['Directo','Ramal'])for(const rio of ['Mapocho','San Francisco','Maipo']){
  const arr=opc.filter(x=>x.rio===rio&&x.tipo===tipo);
  if(!arr.length)continue;
  const grupo=document.createElement('optgroup');grupo.label=(tipo==='Directo'?'Canales':'Ramales')+' · '+rio+' ('+arr.length+')';
  for(const r of arr)grupo.append(new Option(r.nombre,r.codigo));listaCanal.append(grupo);
 }
 listaCanal.disabled=!opc.length;
 if(!opc.length){listaCanal.add(new Option('Sin resultados',''));$('#mensaje-filtro').hidden=false;return}
 $('#mensaje-filtro').hidden=true;
 if(filtrar&&bus){
  const r=opc.find(c=>acentos(c.nombre)===bus)||opc.find(c=>acentos(c.nombre).startsWith(bus))||opc[0];
  canal=r;
 }
 listaCanal.value=canal.codigo;
 if(filtrar)cambiarVista('red',null,false);
}
for(const n of R.marKm)marVista.add(new Option(n+' km',n));
for(const op of $('[data-ruta=km]').options)kmLas.add(new Option(op.textContent,op.value));
function rutaDe(c){
 const dest=destinos.get(c.codigo);
 if(!dest)return null;
 if(las(c))return {...R.locationAt(R.sol.km),km_desde_toma:R.sol.km};
 return dest;
}
// El mismo cálculo para Resumen, Canales y el CSV. La distancia incluye la matriz.
const hidraulica=new Map(D.simulaciones_canales.map(a=>[a.codigo,a]));
function valorCanal(c,h,km,v=hidraulica.get(c.codigo)?.velocidad_m_s,p=PAR){
 const m=principal(c);
 if(p==='ph'||!destinos.has(c.codigo)||m?.km_rio==null||!Number.isFinite(h)||!Number.isFinite(km)||km<0||!(v>0))return null;
 const t=h-R.atraso(km,v);
 if(t<0||t>last)return null;
 const value=mnAt({h:t},m.km_rio,'mejor',p);
 return Number.isFinite(value)?value:null;
}
function kmCanal(c,j,f,len){
 const legs=window.perfilesRiego[c.codigo]?.[j];
 if(!legs||legs.length<2||!(len>0))return null;
 const i=clip(d3.bisector(p=>p[0]).right(legs,f),1,legs.length-1);
 const a=legs[i-1],b=legs[i];
 return Math.max(0,Math.min(a[1]+(f-a[0])*len,b[1]+(b[0]-f)*len));
}
const proyeccion=(c,h,v)=>{
 const m=principal(c),d=rutaDe(c),k=m?.km_rio,viaje=d?R.atraso(d.km_desde_toma,v):null;
 const enRio=k==null||PAR==='ph'?null:mnAt({h},k);
 return {enRio,valor:valorCanal(c,h,d?.km_desde_toma,v),viaje};
};
function exportarViajes(){
 D.viajes_riego=D.canales.map(c=>{
  const velocidad=hidraulica.get(c.codigo).velocidad_m_s,m=principal(c),d=rutaDe(c),p=proyeccion(c,data[step].h,velocidad);
  return {fecha_hora:data[step].t,codigo:c.codigo,trazado:c.nombre,matriz:m.nombre,rio:c.rio,km_bocatoma_desde_derrame:m.km_rio,parametro:PAR,unidad:par().unidad.trim(),valor_rio:num(p.enRio),destino_lon:d?.lon??null,destino_lat:d?.lat??null,km_desde_toma:d?.km_desde_toma??null,velocidad_supuesta_m_s:velocidad,transito_h:num(p.viaje),valor_si_captara:num(p.valor),supuesto:'Captación continua sin pérdidas ni mezcla. Se desconoce la concentración real en el canal.',estado_matriz:m.estado};
 });
}
function cargarPuntos(){
 select.replaceChildren();
 if(!fluvial())return;
 for(const p of rutaPuntos()){
  const rot=p.id==='MAI'&&vista==='maipo'?'Junta con el Mapocho':p.name;
  select.add(new Option(rot,p.id));
 }
 const extra=new Option('Otro punto del cauce','libre');select.add(extra);
 if(libre)extra.textContent=libre.name;
 select.value=libre?'libre':current;
}
function menu(){
 const z=elegido(),enRed=vista==='red',mar=vista==='mar';
 document.querySelectorAll('[data-vista]:not(#explore)').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vista===(window.coastMode?'mar':vista)));
 $('#explore').dataset.vista=vista;
 window.uxZone?.(window.coastMode?'mar':vista);
 const etiqueta=$('#explore .supuesto');
 $('#alcance-vista').textContent=mar?par().nombre+' en el mar':enRed?par().nombre+' en el canal':par().titulo;
 $('.medallon use').setAttribute('href',mar?'#ic-ola':enRed?'#ic-canal':'#ic-gota');
 // Última muestra del río que usa el modelo: manganeso en San Enrique, 24 dic 12:00 (SISS); cobre y sulfato, 23 dic.
 const ultima=PAR==='mn'?'2026-12-24T12:00':'2026-12-23T23:59',dia=ultima.slice(8,10),forecast=!mar&&!enRed&&PAR!=='ph'&&data[step].t>ultima;
 etiqueta.dataset.forecast=forecast?'yes':'no';
 etiqueta.textContent=forecast?({en:'Projection · samples through Dec '+dia,pt:'Projeção · amostras até '+dia+' dez'}[$('#idioma').value]||'Proyección · muestras hasta el '+dia+' dic'):PAR==='ph' &&!mar?'Mediciones de la SMA y la DGA, sin simulación.':mar?'Simulación de deriva con OpenDrift.':enRed?'Escenario con la toma abierta.':'Modelo basado en muestras del río.';
 $('#ocean-byline').hidden=!mar;window.Litoral.vista(vista,step);$('#clave-mar').hidden=!window.Litoral.tieneMar(PAR)||!['todo','maipo','mar'].includes(vista);
 $('#zoombase').title=vista==='todo'?'Encuadrar todo el recorrido':'Centrar este tramo';
 $('#zoombase').setAttribute('aria-label',$('#zoombase').title);
 $('#station').hidden=!z;
 $('.op-canal').hidden=!enRed;$('#mar-label').hidden=!mar;
 $('#sentido').textContent=enRed?'Busca un canal o ramal para ver el escenario con la toma abierta.':mar?'Elige la distancia desde la desembocadura del Maipo.':'Sigue el río con el cursor, toca el mapa o usa las flechas para recorrer los puntos.';$('#perfil-rio').hidden=!z;$('#zona-canal').hidden=!enRed;
 $('#toggle-red').hidden=!z;
 $('#toggle-red').setAttribute('aria-pressed',mostrarRed);$('#marca-canales').hidden=!mostrarRed&&!enRed;
 $('#toggle-red').setAttribute('aria-label',mostrarRed?'Ocultar canales de riego':'Mostrar canales de riego');
 if(z){
  cargarPuntos();perfilParadas();
  $('#zona-titulo').textContent=z.titulo+' · '+nf(z.a-z.de,2)+' km';
  $('#zona-bajada').textContent=z.nota;
  distancia.max=(z.a-z.de).toFixed(2);
  $('.perfil-ends span:first-child').textContent=z.origen;
  $('.perfil-ends span:last-child').textContent=z.fin;
 }else if(enRed){
  listaCanal.value=canal.codigo;kmLas.value=R.sol.km;
  $('#zona-titulo').textContent=canal.nombre+' · '+nf(canal.km_trazado,2)+' km de trazado';
  const m=principal(canal),r=rutaDe(canal);
  // Cada frase va en su propio elemento para que el diccionario la traduzca.
  $('#zona-bajada').replaceChildren(...[canal.tipo==='Ramal'&&'Ramal de '+canal.matriz,m.nombre==='Las Mercedes'?'La toma se cerró el 19 de diciembre. El 25 el Gobierno ordenó abrir todas las bocatomas.':m.nombre.includes('Mallarauco')&&'La toma de Mallarauco se cerró y volvió a abrir el 24 de diciembre.',r?'¿Qué concentración llegaría a '+nf(r.km_desde_toma,1)+' km de la toma si estuviera abierta?':'No se pudo reconstruir el recorrido del agua hasta este punto.'].filter(Boolean).flatMap((x,i)=>{const s=document.createElement('span');s.textContent=x;return[s,i===0&&canal.tipo==='Ramal'?'. ':' ']}));
 }else{
  marVista.value=R.sol.mar;
  $('#zona-titulo').textContent=par().nombre+' en el mar';
  $('#zona-bajada').textContent='Simulación de las corrientes frente a la costa de Chile.';
 }
 $('#leyenda-tramo').innerHTML=enRed?'El cuadrado indica la bocatoma y el círculo, el punto de referencia.':mar?'Simulación de deriva oceánica con OpenDrift.':'<i class="circle"></i> Estación con muestras de la SMA <i class="dot"></i> Punto del modelo'+(vista==='todo'?' · El triángulo marca la descarga.':' · El trazo fino muestra el resto del río.');
 $('#aviso-trazos').hidden=!mostrarRed||enRed;
 $('#aviso-trazos').textContent=PAR==='ph'?'No se estima el pH en los canales. Las muestras de la DGA están en la sección Canales.':'Las líneas punteadas muestran la concentración estimada en cada canal si la toma siguiera abierta. El gris indica que falta una estimación.';
 $('#nombre-punto').textContent=enRed?canal.nombre:mar?'A '+R.sol.mar+' km de Llolleo':(select.selectedOptions[0]?.dataset.original||select.selectedOptions[0]?.textContent);
 $('#clase-punto').textContent=enRed?'Escenario de riego':mar?'Aporte al mar':'Punto seleccionado';
 $('.map-caption button').textContent=enRed?'Cómo se estimó':mar?'Cómo se estimó':'Cómo se calcula el promedio';
 grupoRed.style('display',mostrarRed||enRed?null:'none');
 cauce.style('display',mostrarRed?null:'none');
 grupoRed.selectAll('path').attr('opacity',r=>enRed ? .17:centrales.has(r.codigo)?(destinos.has(r.codigo)?1:r.tipo==='Directo' ? .79:.62):r.tipo==='Directo' ? .57:.38);
 ordenPuntos();
}
const mas=(titulo,valor,extra='')=>'<div><span>'+titulo+'</span><b>'+valor+'</b>'+extra+'</div>';
// Curvas de concentración de cada indicador, con un marcador sincronizado con el reloj.
const seriesCinta=new Map();
function dibujarMini(el,key,getValues){
 if(!seriesCinta.has(key)){
  const valores=getValues(),maximo=d3.max(valores)||1;
  const coords=valores.map((y,j)=>[3+76*j/(valores.length-1),28-24*y/maximo]);
  seriesCinta.set(key,{coords,linea:d3.line()(coords)});
 }
 const {coords,linea}=seriesCinta.get(key),[x,y]=coords[step];
 const svg='<svg class="onda-mini" viewBox="0 0 82 32" aria-hidden="true"><path d="'+linea+' V30 H3 Z" fill="currentColor" opacity=".09"/><path d="'+linea+'" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="'+x+'" cy="'+y+'" r="3.1" fill="currentColor" stroke="#fff" stroke-width="1.3"/></svg>';
 const slot=el.querySelector('.mini-serie');
 if(slot)slot.innerHTML=svg;else el.insertAdjacentHTML('beforeend',svg);
}

function informar(){
 const z=elegido(),n=$('#zona-numeros'),row=data[step],h=data[step].h;
 const leg=$('#map-status');
 if(z){
  const a=agregados[vista][step],prom=a.promedio_espacial_mg_L,esPH=PAR==='ph';
  const saltar=(nombre,k)=>'<button class="ir-extremo" data-ubicar="'+k+'" title="Ubicar el '+nombre.toLowerCase()+' en el mapa">'+nombre+' <svg class="ico" aria-hidden="true"><use href="#ic-pin"/></svg></button>';
  n.classList.toggle('sin-serie',esPH);
  if(esPH)n.innerHTML=mas('Puntos con medición',a.puntos_con_medicion+' / '+points.filter(p=>contiene(p,z)).length)+['Mínimo','Máximo'].map((t,j)=>{const v=j?a.max_mg_L:a.min_mg_L,k=j?a.km_max_desde_inicio:a.km_min_desde_inicio;return mas(k==null?t:saltar(t,k),fmtMn(v))}).join('');
  else n.innerHTML=mas(vista==='todo'?'Promedio en el río':'Promedio del tramo',fmtMn(prom))+mas(saltar('Mínimo',a.km_min_desde_inicio),fmtMn(a.min_mg_L))+mas(saltar('Máximo',a.km_max_desde_inicio),fmtMn(a.max_mg_L));
  const lista=agregados[vista];
  ['promedio_espacial_mg_L','min_mg_L','max_mg_L'].forEach((k,j)=>{
    n.children[j].style.setProperty('--color-ref',esPH&&!j?'transparent':tone(a[k]));
    n.children[j].querySelector('b').title=esPH&&!j?'':comparacion(a[k]);
  });
  if(!esPH)['promedio_espacial_mg_L','min_mg_L','max_mg_L'].forEach((key,j)=>dibujarMini(n.children[j],PAR+vista+key,()=>lista.map(x=>x[key])));
  if(!esPH&&(vista==='todo'||vista==='mapocho'))dibujarMini($('#santiago-mn'),PAR+'stgo',()=>data.map(x=>x.PFA));
  const p=site(),avance=p.km-z.de;
  distancia.value=avance;distancia.setAttribute('aria-valuetext',nf(avance,2)+' km desde '+z.origen);
  const stops=cadaDos(z),ramp=[];
  for(let j=1;j<stops.length;j++){
   const l=stops[j-1],r=stops[j],u=mnAt(row,l),v=mnAt(row,r);
   const n=Math.max(2,Math.min(24,Math.ceil((r-l)/.5)));
   for(let i=0;i<=n;i++){const k=l+(r-l)*i/n;ramp.push(waterTone(mnAt(row,k),k)+' '+(k-z.de)/(z.a-z.de)*100+'%')}
  }
  distancia.style.setProperty('--ribera','linear-gradient(to right,'+ramp.join(',')+')');
  $('#perfil-valor').textContent=(libre?'':nombreP(p)+' · ')+nf(avance,2)+' km · '+fmtMn(mnAt(row,p.km));
  const pmax=points.find(p=>Math.abs(p.km-(z.de+a.km_max_desde_inicio))<.01);
  const maxLugar=pmax?(pmax.id==='MAI'&&vista==='maipo'?'la junta con el Mapocho':pmax.name):(a.km_max_desde_inicio===0?z.origen:a.km_max_desde_inicio===a.longitud_km?z.fin:'el km '+nf(z.de+a.km_max_desde_inicio,0));
  leg.textContent=esPH?'Cada tramo lleva la última medición de pH aguas arriba, desplazada por el tiempo de viaje. El gris indica que no hay medición reciente o que el tramo queda aguas abajo de Los Almendros.':a.min_mg_L===a.max_mg_L?'A esta hora se estima la misma concentración en todo el tramo.':'A esta hora, el valor más alto del tramo se estima en '+maxLugar+'. El color indica cuánto '+par().corto+' calcula el modelo en cada lugar.';
 }else if(vista==='red'){
  const m=principal(canal),d=rutaDe(canal),v=hidraulica.get(canal.codigo).velocidad_m_s,pr=proyeccion(canal,h,v);
  n.innerHTML=mas('En el río, junto a la toma',fmtMn(pr.enRio))+mas('Tiempo de viaje',d?nf(pr.viaje,1)+' h':'Sin ruta')+mas('Con toma abierta',fmtMn(pr.valor));
  ['gota','reloj','canal'].forEach((icon,j)=>n.children[j].insertAdjacentHTML('afterbegin','<svg class="ico icono-riego" aria-hidden="true"><use href="#ic-'+icon+'"/></svg>'));
  $('#titulo-canal').textContent=par().nombre+' con la toma abierta';
  $('#mn-viaje').textContent=pr.valor==null?'Sin estimación':fmtMn(pr.valor);
  $('#referencia-viaje').textContent=PAR==='ph'?'No se estima el pH en los canales. Las muestras de la DGA están en la sección Canales.':!d?(m.km_rio==null?'Esta bocatoma queda fuera del tramo que se puede estimar.':'Falta una conexión continua desde la toma hasta este tramo.'):pr.valor==null?'El viaje habría comenzado antes del inicio de la simulación.':'A '+nf(d.km_desde_toma,1)+' km de la toma, con '+nf(v,2)+' m/s de velocidad.';
  $('#lectura-toma').textContent=PAR==='mn'&&m.nombre==='Las Mercedes'?'El 2 de diciembre se midieron 5,56 mg/L en la bocatoma de Las Mercedes.':'No hay mediciones en los predios.';
  $('#cierre-vista').textContent=m.nombre==='Las Mercedes'?'Las Mercedes cerró el 19 de diciembre y el 25 el Gobierno ordenó abrir todas las bocatomas. El cálculo supone que la toma siguió abierta.':m.nombre.includes('Mallarauco')?'La toma de Mallarauco se cerró y volvió a abrir el 24 de diciembre. La simulación la mantiene abierta para comparar escenarios.':'No hay confirmación individual de apertura o cierre. La simulación supone un flujo constante desde la toma de '+m.nombre+'.';
  leg.textContent=PAR==='ph'?'No se estima el pH en los canales. Las muestras de la DGA están en la sección Canales.':d?'El color muestra el valor estimado a lo largo del canal si la toma permaneciera abierta. El gris indica que faltan datos para esa hora o ese tramo.':'Falta una ruta continua desde la bocatoma.';
  $('#dist-las').hidden=!las(canal);$('#rapidez-lectura').textContent='Velocidad estimada · '+nf(v,2)+' m/s';
  $('#viaje-grafico').move?.(step);
 }else{
  const lag=R.params(R.sol.mar,R.sol.mezcla).lag;
  n.innerHTML=mas('Maipo en Llolleo',fmtMn(row.MAR))+mas('Tiempo de viaje',nf(lag,1)+' h')+mas('Aporte al mar',fmtMn(R.mar(h)));
  leg.textContent='La simulación estima cuánto aumenta la concentración de manganeso en el mar por el aporte del Maipo. Para conocer la concentración total en una playa se necesitan muestras de ese lugar.';
 }
}
function canalChart(){
 const root=$('#viaje-grafico');root.replaceChildren();root.move=null;
 if(!rutaDe(canal))return;
 const v=hidraulica.get(canal.codigo).velocidad_m_s, serie=data.map((_,i)=>proyeccion(canal,data[i].h,v).valor);
 const w=300,h=77, x=d3.scaleLinear([0,last],[5,w-5]), y=d3.scaleLinear([0,d3.max(serie)||1],[h-6,6]);
 const graph=d3.select(root).append('svg').attr('viewBox','0 0 300 77').attr('role','img').attr('aria-label','Concentración simulada si la toma estuviera abierta');
 graph.append('path').attr('fill','#f2ebf8').attr('d',d3.area().defined(a=>a!=null).x((a,i)=>x(i)).y0(h-6).y1(y)(serie));
 graph.append('path').attr('fill','none').attr('stroke','#744395').attr('stroke-width',2).attr('d',d3.line().defined(a=>a!=null).x((a,i)=>x(i)).y(y)(serie));
 const line=graph.append('line').attr('y2',h-4).attr('stroke','#58366b').attr('stroke-dasharray','3 3');
 const dot=graph.append('circle').attr('r',4).attr('fill','#754495');
 root.move=i=>{line.attr('x1',x(i)).attr('x2',x(i));dot.attr('cx',x(i)).attr('cy',y(serie[i])||0).style('display',serie[i]==null?'none':null)};
 root.onclick=e=>go(Math.round(last*(e.clientX-root.getBoundingClientRect().left)/root.clientWidth));
}

// Compare the same simulated location, rather than substituting an upstream sample.

function sameStart(value,k){
 const base=mnAt(data[0],k);if(!Number.isFinite(value)||!Number.isFinite(k)||!Number.isFinite(base))return false;
 const precision=Math.max(base,value)<1?3:2;
 return value.toFixed(precision)===base.toFixed(precision);
}
function waterTone(value,k,quant=false){
 return (quant?toneQ:tone)(value);
}

// Solo cambia el color al avanzar el reloj. Cada tramo continuo se pinta una sola vez.
const calcPath=row=>{
 const groups=[];let prev;
 for(let i=1;i<river.length;i++){
  const a=river[i-1],b=river[i];
  const count=Math.max(1,Math.ceil((b.km-a.km)/.6));
  for(let j=0;j<count;j++){
   const at=f=>[a.xy[0]+f*(b.xy[0]-a.xy[0]),a.xy[1]+f*(b.xy[1]-a.xy[1])];
   const midKm=a.km+(b.km-a.km)*(j+.5)/count; const color=waterTone(mnAt(row,midKm),midKm,false);
   const medio=a.km+(b.km-a.km)*(j+.5)/count; const id=medio<29.39?'sf':medio<128.78?'mapocho':'maipo';if(color+id!==prev){groups.push({color,id,p:[at(j/count)]});prev=color+id}
   groups[groups.length-1].p.push(at((j+1)/count));
  }
 }
 return groups.map(g=>({color:g.color,id:g.id,d:path(g.p)}));
};
let paths=[];
const pathsAt=i=>paths[i]??(paths[i]=calcPath(data[i]));
// Todas las vistas usan la misma interpolación, hora, geometría y cortes de la escala del río.
function rotuloRio(){
 const fecha=day(step)+' · '+hour(step)+' h';
 const E=window.ESCALA,marcas=E.marcas(PAR,limiteRiego);
 const barra='<div class="barra-mn"><span style="background:'+E.gradiente(PAR)+'"></span>'+
  '<i style="left:'+(E.fraccion(PAR,limiteRiego,limiteRiego)*100).toFixed(1)+'%"></i></div>'+
  '<div class="cortes-cont">'+marcas.map(m=>'<span style="left:'+(m.f*100).toFixed(1)+'%">'+m.t+'</span>').join('')+'</div>';
 return '<div class="franja-mn franja-rio"><div><i></i><b>Río · '+par().nombre+par().unidad+' <time>'+fecha+
  '</time></b></div>'+barra+'</div><div class="ley-riego">Riego · '+(PAR==='ph'?'5,5–9':nf(limiteRiego,2)+' mg/L')+'</div>'
}
function cauceEnMapa(svg,x,y,z,ancho){
 const capa=svg.append('g').attr('class','rio-continuo').attr('transform','translate('+x+' '+y+') scale('+z+')').attr('fill','none').attr('stroke-linejoin','round').attr('stroke-linecap','round');
 capa.append('path').attr('d',riverLine).attr('vector-effect','non-scaling-stroke').attr('stroke','#fff').attr('stroke-width',ancho+3.2);
 const tramos=capa.append('g');
 const pintar=()=>{
  tramos.selectAll('path').data(pathsAt(step)).join('path').attr('d',r=>r.d).attr('class',d=>'tramo-rio '+d.id).attr('stroke',r=>r.color).attr('stroke-width',d=>d.id==='mapocho'?ancho:ancho*.91).attr('vector-effect','non-scaling-stroke');
 };
 pintar();
 // La lectura puntual se calcula en el cauce, sin proyectarla sobre las acequias.
 const hit=capa.append('path').attr('d',riverLine).attr('stroke','transparent').attr('stroke-width',Math.max(13,ancho+5)).attr('vector-effect','non-scaling-stroke').style('cursor','crosshair');
 const div=svg.node().parentElement, tip=document.createElement('div');tip.className='consulta-rio';tip.hidden=true;div.append(tip);
 const consultar=e=>{
  const [u,v]=d3.pointer(e,svg.node()),km=kmCercano((u-x)/z,(v-y)/z);
  const nombre=km<29.39?'San Francisco':km<128.78?'Mapocho':'Maipo';
  tip.textContent=nombre+' · '+fmtMn(mnAt(data[step],km))+' de '+par().corto;
  tip.hidden=false;tip.style.left=clip(u+13,5,div.clientWidth-tip.offsetWidth-5)+'px';
  tip.style.top=clip(v-tip.offsetHeight-13,4,div.clientHeight-tip.offsetHeight-4)+'px'
 };
 hit.on('pointermove',consultar).on('click',consultar).on('pointerleave',()=>tip.hidden=true);
 return ()=>{pintar();tip.hidden=true};
}
const grisCanal=SIN_DATO,lasM=D.canales.find(las);
const valorToma=r=>destinos.has(r.codigo)?proyeccion(r,data[step].h,hidraulica.get(r.codigo).velocidad_m_s).valor:null;
const tonoToma=r=>{const v=valorToma(r);return v==null?grisCanal:waterTone(v,principal(r).km_rio)};
const notaToma=r=>{const v=valorToma(r);return v==null?(destinos.has(r.codigo)?'Sin datos para esta hora':'Sin estimación desde el río'):fmtMn(v)+' en el punto de referencia si la toma siguiera abierta'};
const seleccionables=grupoRed.selectAll('path').filter(d=>destinos.has(d.codigo));
grupoRed.selectAll('path').attr('stroke',grisCanal).attr('stroke-dasharray',d=>destinos.has(d.codigo)?'4 3.6':'2.5 3').attr('stroke-linecap','butt').attr('stroke-width',d=>destinos.has(d.codigo)?d.tipo==='Directo'?3.5:2.2:d.tipo==='Directo'?1.55:1.05);
const mercedesTramo=cauce.selectAll('path').filter(function(){return this.getAttribute('stroke')==='#714299'}).attr('stroke-dasharray','6 4').attr('stroke-linecap','butt');
let ultimaHoraRed='';
// En cada corte de la geometría se conoce la distancia mínima a la bocatoma.
// Las celdas se colorean con la señal del río a la hora de entrada t - d/U.
const rutasPreparadas=new Map();
function celdasDeCanal(r){
 if(rutasPreparadas.has(r.codigo))return rutasPreparadas.get(r.codigo);
 const perfiles=window.perfilesRiego[r.codigo],celdas=[];
 if(perfiles)r.trazos.forEach((coords,j)=>{
  const legs=perfiles[j];if(!legs||legs.length<2||coords.length<2)return;
  const xy=coords.map(p=>proj(p)),d=[0];
  for(let k=1;k<xy.length;k++)d.push(d[k-1]+d3.geoDistance(coords[k-1],coords[k])*6371);
  const len=d.at(-1);if(!len)return;
  const punto=u=>{
    const k=clip(d3.bisectRight(d,u),1,d.length-1),f=(u-d[k-1])/(d[k]-d[k-1]||1);
    return xy[k].map((v,p)=>lerp(xy[k-1][p],v,f))
  };
  const n=Math.min(250,Math.max(6,Math.ceil(len/.36)));
  const line=d3.line();
  for(let k=0;k<n;k++){
   const a=len*k/n,b=len*(k+1)/n,f=(k+.5)/n;
   const km=kmCanal(r,j,f,len);
   const geom=[punto(a),...xy.slice(d3.bisectRight(d,a),d3.bisectLeft(d,b)),punto(b)];
   celdas.push({km,viaje:R.atraso(km,hidraulica.get(r.codigo).velocidad_m_s),d:line(geom)});
  }
 });
 rutasPreparadas.set(r.codigo,celdas);return celdas;
}
function perfilDinamico(p,layer,width){
 const cells=celdasDeCanal(p);
 if(!cells.length)return;
 const m=principal(p);
 const rutas=layer.append('g').attr('class','viaje-real').attr('pointer-events','none').attr('fill','none').attr('stroke-linecap','round').attr('stroke-linejoin','round');
 rutas.selectAll('path').data(cells.map(q=>({...q,m,p}))).join('path').attr('d',q=>q.d).attr('stroke-width',width).attr('vector-effect','non-scaling-stroke');
}
function actualizarPerfil(){
 if(vista!=='red')return;
 resaltado.selectAll('.viaje-real path').each(function(q){
   const v=valorCanal(q.p,data[step].h,q.km);
   this.setAttribute('stroke',tone(v));this.setAttribute('data-mn',v==null?'':v.toFixed(5));
 });
 const v=valorToma(canal);
 marks.selectAll('.canal-destino').attr('fill',v==null?'white':waterTone(v,principal(canal).km_rio));
}

function pintarCanalesResumen(){
 actualizarPerfil();
 if(!mostrarRed&&vista!=='red')return;
 const clave=PAR+step+'-'+R.sol.km;
 if(clave!==ultimaHoraRed){
  seleccionables.attr('stroke',tonoToma);
  mercedesTramo.attr('stroke',tonoToma(lasM));ultimaHoraRed=clave;
 }
 resaltado.selectAll('.canal-referencia').attr('stroke',grisCanal);
 if(canalAbierto){
  realceCanal.selectAll('.canal-referencia').attr('stroke',tonoToma(canalAbierto));
  $('#rc-mn').textContent=notaToma(canalAbierto)
 }
}
window.aguaEnMapa={valorCanal,kmCanal,cauceEnMapa,rotuloRio,tono:tone,tonoMn:v=>window.ESCALA.color('mn',v,.2),proyeccion,valorToma};
// para el diagrama km–tiempo (hovmoller.js; window.hovmoller es el elemento #hovmoller)
window.mapaRio={par:()=>PAR,paso:()=>step,datos:()=>data,puntos:points,tono:v=>tone(v),valor:(h,km)=>mnAt({h},km),ir:i=>go(i),estado:()=>({vista,punto:current,paso:step}),restaura:e=>{cambiarVista(e.vista,e.punto,false);go(e.paso)},unidad:()=>par().unidad,mediciones:()=>D.mediciones};

// Cambiar de parámetro rehace lo que depende de los valores: la serie, los máximos de cada punto
// (en pH, el mínimo medido), los trazos del mapa y la leyenda. La geometría,
// la hora y la selección no se tocan.
function cambiarParametro(p){
 if(!PARS[p]||p===PAR)return;if(vista==='mar'&&!window.Litoral.tieneMar(p)){cambiarVista('maipo','MAR');window.coastMode=true} else if(window.coastMode&&window.Litoral.tieneMar(p)){window.coastMode=false;queueMicrotask(()=>cambiarVista('mar'))}
 PAR=p;$('#par-vista').value=p;data=D[par().clave]||D.pluma;limiteRiego=limiteDe(p);window.Litoral?.especie(p);
 for(const q of points){
  q.peak=Math.max(0,p==='ph'?d3.minIndex(data,r=>r[q.id]):d3.maxIndex(data,r=>r[q.id]));
  q.obs=obsDe(q.id,p);
 }
 salidaRio.peak=points[0].peak;
 $('#rot-sim').closest('.peak').style.display=p==='ph'?'none':'';
 for(const [sel,txt] of [['#rot-sim','Máximo simulado'],['#rot-obs',p==='ph'?'Mínimo medido':'Máximo medido · SMA']]){
  const el=$(sel);if(el)el.textContent=txt;
 }
 if(libre)libre.peak=Math.max(0,d3.maxIndex(data,r=>mnAt(r,libre.km)));
 paths=[];agregados=calcAgregados();
 D.perfil_fluvial=Object.values(agregados).flat().map(row=>Object.fromEntries([['parametro',PAR],...Object.entries(row).map(([k,v])=>[PAR==='ph'?k.replace('_mg_L','_pH'):k,v])]));
 $('#mini').setAttribute('aria-label',par().titulo);
 const h2=$('#titulo-parametro');if(h2)h2.textContent=par().titulo;
 for(const el of document.querySelectorAll('.metric-label>span'))el.textContent=par().titulo;
 const un=$('#mn-unidad');if(un)un.textContent=par().unidad.trim();
 const fr=$('#ficha-ref'),banda=bandaRiego();
 if(fr)fr.innerHTML=banda?'<span>Referencia para riego</span> · '+nf(banda[0],1)+' – '+nf(banda[1],1)
   :'<span>Referencia para riego</span> · '+nf(limiteRiego,limiteRiego<1?2:0)+par().unidad;
 pintarLeyenda();menu();drawWater();drawChart();update();
 if(window.GW.flags.w&&vista!=='mar')window.GW.parameter(PAR);
}
window.cambiarParametro=cambiarParametro;
{const sel=$('#par-vista');if(sel)sel.addEventListener('change',()=>cambiarParametro(sel.value));}

function activo(d){return ['todo','red'].includes(vista)||vista===d.id||(vista==='mar'&&d.id==='maipo')}
function trazarMar(g,x,y,s,detalle,w,alElegir){
 const [x0,y0]=river.at(-1).xy;
 window.Litoral.mini(g,step,(lon,lat)=>{const p=proj([lon,lat]);return [x+s*(p[0]-x0),y+s*(p[1]-y0)]},()=>cambiarVista('mar','MAR'));
}
window.trazarMar=trazarMar;
function drawWater(){
 pintarCanalesResumen();
 flow.selectAll('path').data(pathsAt(step)).join('path').attr('d',d=>d.d).attr('stroke',d=>d.color).attr('class',d=>'riverflow rio-'+d.id+(activo(d)?'':' secundario'));
 marks.selectAll('.gauge').attr('fill',p=>waterTone(mnAt(data[step],p.km),p.km));
 marks.selectAll('.escenario-punto').attr('fill',k=>{const v=PAR==='mn'?R.canal(data[step].h,k):null;return v==null?'#fff':waterTone(v,principal(lasM).km_rio)});
 coast.selectAll('*').remove();
 if(!window.Litoral.tieneMar(PAR)||!['todo','maipo'].includes(vista))return;
 const [mx,my]=project(near(217).xy);
 trazarMar(coast,mx,my,S,vista==='mar',W,k=>{pause();if(vista!=='mar')cambiarVista('mar');else controlRuta('mar',k)});
}
const clip=(x,a,b)=>Math.min(b,Math.max(a,x));
const boxText=document.createElement('canvas').getContext('2d');
function paint(){
 if(!S)return;
 X=4096*S<W?(W-4096*S)/2:clip(X,W-4096*S,0);
 Y=2560*S<H?(H-2560*S)/2:clip(Y,H-2560*S,0);
 c.style.setProperty('--borde-x',Math.max(0,X)+'px');
 c.style.setProperty('--borde-y',Math.max(0,Y)+'px');
 const tr='translate('+X+' '+Y+') scale('+S+')';
 img.style.transform='translate('+X+'px,'+Y+'px) scale('+S+')';
 realceCanal.attr('transform',tr);tactil.attr('transform',tr);resaltado.attr('transform',tr).selectAll('*').remove();grupoRed.attr('transform',tr);cauce.attr('transform',tr);flow.attr('transform',tr);casing.attr('transform',tr);
 marks.selectAll('*').remove();labels.selectAll('*').remove();scale.selectAll('*').remove();
 const small=W<625, tiny=W<435;
 const avoid=[(innerWidth<=495?[W-84,H-95,W,H]:[(window.innerWidth<=690?W-86:W-60),4,W,(window.innerWidth<=690?86:196)]),[0,H-44,150,H],[W-Math.min(W,270),H-21,W,H]];
 if(legendBox)avoid.push(legendBox);
 // Los puntos con mediciones se dibujan antes que los rótulos, para que ningún nombre quede debajo.
 window.obs24({project:r=>project(base(r)),w:W,h:H,sea:vista==='mar'},data[step].t);
 avoid.push(...window.GW.cajas(svg.node(),'#obs-puntos>*',W));
 const blocked=(l,t,w,h)=>l<6 || t<5 || l+w>W-5 || t+h>H-4 || avoid.some(([a,b,c,d])=>l<c+3 && l+w>a-3 && t<d+3 && t+h>b-3);
 function label(x,y,name,options,cls='town',size=12,weight=550,action=null){
  boxText.font=weight+' '+size+'px "DM Sans",sans-serif';
  const filled=cls==='origin'||cls==='chosen';
  const w=Math.ceil(boxText.measureText(name).width)+(filled?21:3),h=filled?size+13:size+2;
  for(let [dx,dy,pos='center'] of options){
   const l=Math.round(x+dx-(pos==='left'?0:pos==='right'?w:w/2)), t=Math.round(y+dy-h/2);
   if(blocked(l,t,w,h))continue;
   avoid.push([l,t,l+w,t+h]);
   const g=node(labels,'g',{class:'label-'+cls+(name==='Los Bronces'?' lb-origen':''),transform:'translate('+l+','+t+')'});
   if(filled){
    const px=clip(x-l,3,w-3),py=clip(y-t,3,h-3);
    node(g,'path',{d:'M'+(x-l)+','+(y-t)+'L'+px+','+py,stroke:cls==='origin'?'#203747':'#006a66','stroke-width':1.45});
    node(g,'rect',{width:w,height:h,rx:5});
   }
   const tx=node(g,'text',{x:w/2,y:h/2,'text-anchor':'middle',dy:'.34em',class:'map-label '+cls,'font-size':size,'font-weight':weight}).text(name);
   if(action)g.classed('hit-label',true).on('click',action);
   return true;
  }
  return false;
 }
 const p0=project(river[0].xy),active=project(site().xy);
 if(!$('#toda-cuenca').hidden)avoid.push(innerWidth<=690?[0,0,105,42]:[W-178,0,W-60,55]);
 const pins=(libre?[libre,...points]:points).filter(p=>contiene(p)).sort((a,b)=> (a.id===current?-3:b.id===current?3:a.obs&&!b.obs?-1:b.obs&&!a.obs?1:0));
  const red=vista==='red',zona=elegido();
 if(red){
  const m=principal(canal),d=rutaDe(canal);
  function destaca(p,color,width){
   const trazo=p.trazos.map(seg=>dibujoRed(seg)).join('');
   for(const [col,grosor] of [['white',width+2.8],[color,width]])node(resaltado,'path',{d:trazo,stroke:col,'stroke-dasharray':col==='white'?null:'6 4',class:col==='white'?'fondo':'canal-referencia','stroke-width':grosor,'vector-effect':'non-scaling-stroke','stroke-linecap':'round','stroke-linejoin':'round',fill:'none','pointer-events':'none'}).attr('stroke-linecap','butt').datum(p);
   perfilDinamico(p,resaltado,grosorPerfil(p));
  }
  const grosorPerfil=p=>p===canal?5.1:3.6;
  if(canal!==m){let padre=canal;for(let j=0;j<8&&padre!==m;j++){padre=D.canales.find(q=>q.codigo_matriz===m.codigo&&q.nombre===padre.origen)||m;destaca(padre,grisCanal,2.9)}}
  destaca(canal,grisCanal,4.4);
  if(m.lon!=null){
   const [tx,ty]=project(base(m));
   node(marks,'rect',{x:tx-6.5,y:ty-6.5,rx:2,width:13,height:13,stroke:'#fff','stroke-width':2,fill:'#193e50'});
   label(tx,ty,'Bocatoma',[[12,2,'left'],[-12,0,'right'],[0,24],[0,-25],[15,24,'left']],'keyplace',12,750);
  }
  if(d){
   const [tx,ty]=project(base(d));
   node(marks,'circle',{cx:tx,cy:ty,class:'canal-destino',r:8,stroke:'#183e4c','stroke-width':3,fill:'white'});
   label(tx,ty,canal.nombre,[[0,-27],[-9,28],[17,1,'left'],[-17,0,'right'],[25,-36,'left'],[-10,-32,'right']],'chosen',tiny?11:13,720);
  }
 }

 const used=[p0];
 for(const p of pins){
   const [x,y]=project(p.xy),selected=!enCanal&&current===p.id;
   if(x<-15||y<-15||x>W+15||y>H+15)continue;
   if(!selected && used.some(([a,b])=>Math.hypot(a-x,b-y)<(tiny?14:16)))continue;
   used.push([x,y]);avoid.push([x-7,y-7,x+7,y+7]);
   const g=node(marks,'g',{class:'mark',transform:'translate('+x+','+y+')',role:'button',tabindex:0,'aria-label':p.name,'aria-pressed':selected});
   if(selected){
    node(g,'circle',{r:16,fill:'#006f6a',opacity:.22});
    node(g,'circle',{r:10.2,fill:'#fff',stroke:'#005e5d','stroke-width':2.6});
   }
   if(p.obs||selected)node(g,'circle',{class:'gauge',r:selected?6:5.5,stroke:'white','stroke-width':selected?1:2.1}).datum(p);
   else node(g,'circle',{r:4.5,fill:'white',stroke:'#253f52','stroke-width':2});
   node(g,'circle',{r:tiny?11:10,fill:'transparent'});
   g.on('click',e=>{if(!e.defaultPrevented)(p.id==='libre'?distancia.focus({preventScroll:true}):change(p.id))})
    .on('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();(p.id==='libre'?distancia.focus({preventScroll:true}):change(p.id))}})
    .on('pointerenter',e=>{if(e.pointerType!=='touch')tip(p,x,y)}).on('pointerleave',hideTip)
    .on('focus',()=>tip(p,x,y)).on('blur',hideTip);
 }
 if(mostrarRed&&!red){
  const [bx,by]=project(mercedes);
  node(marks,'rect',{class:'mark gate',x:bx-6,y:by-6,width:12,height:12,rx:3,fill:'#714299',stroke:'white','stroke-width':2}).on('click',abrirCanal);
 }
 // Bocatomas de agua potable (potable.js): una gota azul en el río; las que se tapan van juntas en una gota con su
 // número. El clic abre la ficha, que también lista las demás.
 // Bocatomas de riego directas del río (CNR), si la capa está activa: un rombo morado en el río; las que se tapan
 // van juntas con su número. El clic abre el canal en la red de riego.
 if(!red&&fluvial()&&window.capasMapa?.riego){
  const grupos=[];
  for(const c of window.tomasRiego()){
   if(!contiene({km:c.km_rio}))continue;
   const [x,y]=project(near(c.km_rio).xy);
   if(x<-15||y<-15||x>W+15||y>H+15)continue;
   const g=grupos.find(q=>Math.hypot(q.x-x,q.y-y)<(tiny?12:14));
   if(g)g.cs.push(c);else grupos.push({x,y,cs:[c]});
  }
  // si la capa de agua potable está activa y una gota cae encima, el rombo baja un poco para que se vean ambos
  const gotas=window.capasMapa.potable&&PAR!=='ph'?(window.CAPTACIONES||[]).filter(q=>contiene(q)).map(q=>project(near(q.km).xy)):[];
  for(const q of grupos)if(gotas.some(([gx,gy])=>Math.hypot(gx-q.x,gy-q.y)<14))q.y+=15;
  for(const {x,y,cs} of grupos){
   const c=cs[0],n=cs.length;avoid.push([x-8,y-(n>1?14:8),x+(n>1?14:8),y+8]);
   const g=node(marks,'g',{class:'mark toma-riego',transform:'translate('+x+','+y+')',role:'button',tabindex:0,'aria-label':'Bocatoma de riego '+cs.map(q=>q.nombre).join(', ')});
   node(g,'rect',{x:-5,y:-5,width:10,height:10,rx:2,transform:'rotate(45)',fill:'#714299',stroke:'#fff','stroke-width':1.8});
   if(n>1){node(g,'circle',{cx:8,cy:-8,r:6,fill:'#fff',stroke:'#714299','stroke-width':1.4});node(g,'text',{x:8,y:-8,dy:'.35em','text-anchor':'middle','font-size':9,'font-weight':700,fill:'#714299'}).text(n)}
   node(g,'circle',{r:tiny?11:10,fill:'transparent'});
   const tipR=()=>{const t=$('#tipMap');t.hidden=false;t.innerHTML=cs.map(q=>'<b>'+q.nombre+'</b> · km '+nf(q.km_rio,1)+' · '+fmtMn(mnAt(data[step],q.km_rio))).join('<br>')+'<br>Bocatoma de riego · CNR';
    t.style.left=clip(x-t.offsetWidth/2,6,W-t.offsetWidth-6)+'px';t.style.top=(y<105?y+21:y-t.offsetHeight-19)+'px'};
   g.on('click',()=>abrirRedDe(c)).on('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();abrirRedDe(c)}})
    .on('pointerenter',e=>{if(e.pointerType!=='touch')tipR()}).on('pointerleave',hideTip).on('focus',tipR).on('blur',hideTip);
  }
 }
 if(!red&&fluvial()&&PAR!=='ph'&&window.capasMapa?.potable!==false){
  const grupos=[];
  for(const c of window.CAPTACIONES||[]){
   if(!contiene(c))continue;
   const [x,y]=project(near(c.km).xy);
   if(x<-15||y<-15||x>W+15||y>H+15)continue;
   const g=grupos.find(q=>Math.hypot(q.x-x,q.y-y)<(tiny?13:15));
   if(g)g.cs.push(c);else grupos.push({x,y,cs:[c]});
  }
  for(const {x,y,cs} of grupos){
   const c=cs[0],n=cs.length;avoid.push([x-7,y-12,x+(n>1?14:7),y+7]);
   const g=node(marks,'g',{class:'mark captacion',transform:'translate('+x+','+(y-4)+')',role:'button',tabindex:0,'aria-label':'Bocatoma de agua potable '+cs.map(q=>q.nombre).join(', ')});
   node(g,'path',{d:'M0-9C3-4 6.5-0.5 6.5 3A6.5 6.5 0 0 1-6.5 3C-6.5-0.5-3-4 0-9Z',fill:'#1f6fb2',stroke:'#fff','stroke-width':1.8,'stroke-linejoin':'round'});
   if(n>1){node(g,'circle',{cx:8,cy:-7,r:6,fill:'#fff',stroke:'#1f6fb2','stroke-width':1.4});node(g,'text',{x:8,y:-7,dy:'.35em','text-anchor':'middle','font-size':9,'font-weight':700,fill:'#1f6fb2'}).text(n)}
   node(g,'circle',{r:tiny?11:10,fill:'transparent'});
   const tipC=()=>{const t=$('#tipMap');t.hidden=false;t.innerHTML=cs.map(q=>'<b>'+q.nombre+'</b> · '+fmtMn(mnAt(data[step],q.km))).join('<br>')+'<br>Bocatoma de agua potable';
    t.style.left=clip(x-t.offsetWidth/2,6,W-t.offsetWidth-6)+'px';t.style.top=(y<105?y+21:y-t.offsetHeight-19)+'px'};
   g.on('click',()=>fichaCaptacion(c)).on('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fichaCaptacion(c)}})
    .on('pointerenter',e=>{if(e.pointerType!=='touch')tipC()}).on('pointerleave',hideTip).on('focus',tipC).on('blur',hideTip);
  }
 }
 if(vista==='todo'||vista==='sf'){
 const [x0,y0]=p0;
 if(current!=='SF-VTO'||Math.hypot(x0-active[0],y0-active[1])>18) {
  const g=node(marks,'g',{class:'mark inicio-rio',role:'button',tabindex:0,'aria-label':'Los Bronces','aria-pressed':current==='DESC',transform:'translate('+x0+','+y0+')'}).on('click',()=>change('DESC')).on('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();change('DESC')}});
  node(g,'circle',{r:current==='DESC'?13:9,fill:current==='DESC'?'white':'transparent',stroke:current==='DESC'?'#006f69':'none','stroke-width':2.5});
  node(g,'path',{d:'M0-10L9 6H-9Z',stroke:'#fff','stroke-width':2.4,fill:'#ac1736','stroke-linejoin':'round'});
 }
 avoid.push([x0-10,y0-9,x0+10,y0+8]);
 label(x0,y0,'Los Bronces',[[ -15,-16,'right'],[0,-24],[-16,0,'right'],[0,-27],[-14,13,'right'],[-17,18,'right'],[-16,25,'right']],current==='DESC'?'chosen':'origin',tiny?11:13,700,()=>change('DESC'));
 }
 const [x,y]=active;
 if(fluvial()&&current!=='DESC')label(x,y,(select.selectedOptions[0]?.dataset.original||select.selectedOptions[0]?.textContent)||site().name,[[18,24,'left'],[tiny?14:0,34,'right'],[-16,-29,'right'],[-14,-35,'right'],[2,33],[1,-34],[-19,25,'right'],[17,-27,'left'],[-19,1,'right'],[-5,47,'right'],[-10,66,'right']],'chosen',tiny?11:13,700,()=>select.focus());
 if(vista==='mapocho'||vista==='todo'||vista==='sf'){
  const [xx,yy]=project(near(29.39).xy);
  if(current!=='RM-LA')label(xx,yy,'Junta Molina',[[-12,23,'right'],[-12,-26,'right'],[0,-24],[-16,1,'right'],[-4,22,'left']],'keyplace',tiny?11:13,740,()=>change('RM-LA'));
 }
 if(mostrarRed&&!red&&W>570){
  for(const c of D.canales.filter(c=>(zoom<1.45?['Mallarauco','Romero','Las Mercedes']:['Mallarauco','Romero','Las Mercedes','Esperanza Alto','Las Casas de Pudahuel','El Bollo','La Palomera','El Paico','Cholqui','Carmen Alto']).includes(c.nombre))){
   const linea=d3.greatest(c.trazos,x=>x.length),[x,y]=project(proj(linea[Math.floor(linea.length*.5)]));
   label(x,y,c.nombre,[[0,-15],[6,17],[-11,-3,'right'],[13,5,'left']],'canalname',12,740,()=>abrirRedDe(c));
  }
 }
 const [sx,sy]=project(centers.Santiago);
 if(current!=='PFA'||!fluvial())label(sx,sy,'Santiago',[[0,23],[0,36],[-8,-31],[4,52],[-9,55],[-10,-45]],'city',tiny?14:small?16:20,780);
 const [mx,my]=project(near(217).xy);
 if(vista==='todo'||vista==='maipo')label(mx-155*S,my,'Ver el mar', [[0,-24],[-8,-29,'right'],[0,25],[0,-43]],'keyplace',13,730,()=>cambiarVista('mar','MAR'));
 if(['mar','todo','maipo'].includes(vista)&&current!=='MAR'||vista==='mar')label(mx,my,enCanal==='PAC'?'Llolleo':tiny?'Llolleo':'Llolleo · mar',[[11,6,'left'],[0,-20],[0,20],[10,-19,'left']],'keyplace',small?12:14,730,()=>change('MAR'));
 const [jx,jy]=project(near(128.78).xy);
 if(['mapocho','todo','maipo'].includes(vista)&&current!=='MAI')label(jx,jy,vista==='maipo'?'Junta con el Mapocho':'Junta con el Maipo',[[0,26],[10,19,'left'],[-7,23,'right'],[10,-17,'left'],[-10,-23,'right'],[12,-30,'left'],[13,-49,'left']],'keyplace',13,690,()=>change('MAI'));
 const onWater=(km,name,ops)=>{const [x,y]=project(near(km).xy);label(x,y,name,ops,'waterway',tiny?11:13,650)};
 if(!tiny||zoom>1.6)onWater(14,'Estero San Francisco',[[-14,1,'right'],[-15,13,'right'],[12,-4,'left']]);
 onWater(91,'Río Mapocho',[[-15,-8,'right'],[-12,7,'right'],[-35,-17,'right']]);
 onWater(169,'Río Maipo',[[5,33],[0,-27],[0,20]]);
 if(!tiny&&vista!=='mar'){
  const [a,b]=project([885,1130]);
  label(a,b,'Océano Pacífico',[[0,0],[-3,30],[25,-13]],'sea',small?12:14,520);
 }
 for(const [n,xy] of Object.entries(centers)){
  if(n==='Santiago' || (small&&zoom<1.7&&!['Melipilla','Curacaví','Colina','Buin','Casablanca'].includes(n)))continue;
  const [x,y]=project(xy);
  if(x<5||y<10||x>W-6||y>H-10)continue;
  if(label(x,y,n,['Peñaflor','Talagante'].includes(n)?[[14,3,'left'],[-12,-9,'right']]:[[0,-12],[7,1,'left'],[-7,1,'right'],[0,14]],'town',small?11:12,590))
    node(labels,'circle',{cx:x,cy:y,r:2.3,fill:'#597078',stroke:'#fff','stroke-width':.8});
 }
 if(mostrarRed&&zoom>inicioVista*1.28){
  let disponibles=Math.min(46,Math.ceil(W*H/29000));
  for(const {c,xy} of rotulosCanal){
   if(!disponibles)break;
   if(c.tipo!=='Directo'&&zoom<2.45)continue;
   const [x,y]=project(xy);
   if(x<8||x>W-8||y<12||y>H-15||c.km_trazado*S*15<32)continue;
   if(['Las Mercedes','Romero','Mallarauco','Esperanza Alto','Las Casas de Pudahuel','El Bollo','La Palomera','El Paico','Cholqui','Carmen Alto'].includes(c.nombre)&&W>570)continue;
   if(label(x,y,c.nombre,[[0,13],[0,-12],[-8,0,'right'],[8,0,'left']],'canalname',tiny?10:12,690,()=>abrirRedDe(c)))disponibles--;
  }
 }
 const km=[.5,1,2,5,10,20,50].filter(n=>n*S*15.7<(W<500?70:113)).pop()||.5;
 const len=km*S*15.7;
 const compass=node(scale,'g',{transform:'translate(25,'+(H-24)+')'});
 node(compass,'path',{d:'M0 -10 L6 7 L0 4 L-6 7 Z',fill:'#1b4151',stroke:'#fff','stroke-width':.9});
 node(compass,'text',{y:-13,class:'map-label compass','text-anchor':'middle'}).text('N');
 node(compass,'path',{d:'M22 2v5h'+len+'v-5',stroke:'#183b4c',fill:'none','stroke-width':1.8});
 node(compass,'text',{x:22+len/2,y:1,class:'map-label compass','text-anchor':'middle'}).text(nf(km,km<1?1:0)+' km');
 drawWater();
 window.GW.map(svg,r=>project(base(r)),W,H,vista==='mar',PAR,avoid);
 if(!origenVista)origenVista=[X,Y];
 const enInicio=Math.abs(zoom-inicioVista)<.001&&Math.hypot(X-origenVista[0],Y-origenVista[1])<2;
 $('#toda-cuenca').hidden=vista==='todo'&&enInicio;
 $('#zoomin').disabled=zoom>=9.99;$('#zoomout').disabled=enInicio&&vista==='todo';
}
function baseLayout(force=false){
 if(!c.clientWidth||!c.clientHeight)return;
 const w=c.clientWidth,h=c.clientHeight;
 if(!force && W===w && H===h){if(enCanal){paint();drawChart()}update();return}
 W=w;H=h;origenVista=null;
 const m=$('.mapkey');legendBox=leyExterna.matches||m.offsetTop<0||m.offsetTop>H?null:[0,0,m.offsetLeft+m.offsetWidth+4,m.offsetTop+m.offsetHeight+4];
 svg.attr('viewBox','0 0 '+W+' '+H);
 const phone=W<625,ctx=elegido();
 let xy;
 if(vista==='todo'&&mostrarRed)xy=extremosRed;
 else if(ctx)xy=river.filter(q=>contiene(q)).map(q=>q.xy);
 else if(vista==='red'){
  xy=canal.trazos.flat().map(q=>proj(q));
  const p=principal(canal);if(p.lon!=null)xy.push(base(p));if(canal!==p)xy.push(...p.trazos.flat().map(q=>proj(q)));
  }else {const [u,v]=near(217).xy;xy=[[u-175,v-62],[u+46,v+62]]}
 if(vista==='todo'||vista==='maipo'){const [u,v]=near(217).xy;xy=[...xy,[u-850,v]]}
 const [x0,x1]=d3.extent(xy,q=>q[0]),[y0,y1]=d3.extent(xy,q=>q[1]);
 const todo=vista==='todo'&&mostrarRed;
 const left=phone?32:55,right=phone?(W<450?18:39):67,top=todo?(phone?15:21):phone?32:42,bot=todo?(phone?22:22):phone?38:42;
 const dx=extremosRed[1][0]-extremosRed[0][0],dy=extremosRed[1][1]-extremosRed[0][1];
 const verTodo=Math.min((W-left-right)/dx,(H-(phone?37:43))/dy);
 const factor=Math.min((W-left-right)/(x1-x0||1),(H-top-bot)/(y1-y0||1));
 minS=Math.max(.012,Math.min(verTodo,Math.max(W/4096,H/2560)));
 S=Math.max(minS,Math.min((vista==='mar'?18:10)*minS,factor));zoom=S/minS;inicioVista=zoom;
 X=left+(W-left-right)/2-(x0+x1)/2*S;
 Y=top+(H-top-bot)/2-(y0+y1)/2*S;
 hideTip();paint();drawChart();update();
}
function zoomTo(k,x=W/2,y=H/2){
 const v=clip(k,1,vista==='mar'?18:10);
 if(v<=1.001){if(vista==='todo'&&mostrarRed)baseLayout(true);else cambiarVista('todo');return}
 
 X=x-(x-X)*v/zoom;Y=y-(y-Y)*v/zoom;zoom=v;S=minS*v;hideTip();paint();
}
$('#zoomin').onclick=()=>zoomTo(zoom*1.45);
$('#zoomout').onclick=()=>{if(vista==='todo'&&mostrarRed&&zoom/1.45<=inicioVista)baseLayout(true);else zoomTo(zoom/1.45)};
$('#zoombase').onclick=()=>{ocultarCanal();baseLayout(true)};
$('#toda-cuenca').onclick=()=>{if(vista==='todo'){ocultarCanal();menu();baseLayout(true)}else cambiarVista('todo')};
const fluid=d3.zoom().filter(e=>e.type==='wheel'?(e.ctrlKey||e.metaKey):!e.button&&!e.target.closest('.mark,.hit-label')).touchable(()=>true)
 .on('start',()=>{hideTip();c.classList.add('panning')})
 .on('zoom',e=>{
  const t=e.transform,k=t.k/prevZoom.k;
  const newZ=clip(zoom*k,1,vista==='mar'?18:10);
  if(k===1){X+=t.x-prevZoom.x;Y+=t.y-prevZoom.y}
  else if(newZ!==zoom){const zx=(t.x-k*prevZoom.x)/(1-k),zy=(t.y-k*prevZoom.y)/(1-k);X=zx-(zx-X)*newZ/zoom;Y=zy-(zy-Y)*newZ/zoom;zoom=newZ;S=minS*zoom}
  prevZoom=t;
  if(frameMap)cancelAnimationFrame(frameMap);frameMap=requestAnimationFrame(paint);
 }).on('end',()=>c.classList.remove('panning'));
let prevZoom=d3.zoomIdentity;
grupoRed.selectAll('path').on('pointerenter',function(e,r){
 if(e.pointerType!=='mouse'||e.buttons)return;
 const at=d3.pointer(e,c),t=$('#tipMap');
 t.textContent=r.nombre+' · '+notaToma(r);t.hidden=false;
 t.style.left=clip(at[0]+14,7,W-t.offsetWidth-7)+'px';
 t.style.top=clip(at[1]-t.offsetHeight-5,7,H-t.offsetHeight-7)+'px'
}).on('pointerleave',hideTip);

d3.select(c).call(fluid);
function expand(yes){
 $('#explore').classList.toggle('expanded',yes);document.documentElement.classList.toggle('no-scroll',yes);
 const b=$('#expand');b.setAttribute('aria-pressed',yes);b.title=yes?'Salir de la vista ampliada':'Ampliar mapa';b.setAttribute('aria-label',b.title);
 b.querySelector('use').setAttribute('href',yes?'#ic-collapse':'#ic-expand');
 baseLayout(true);
}
$('#expand').onclick=()=>expand(!$('#explore').classList.contains('expanded'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#explain').open&&$('#explore').classList.contains('expanded'))expand(false)});
document.addEventListener('leave-map',()=>{pause();if($('#explore').classList.contains('expanded'))expand(false)});
function tip(p,x,y){
 const t=$('#tipMap');t.hidden=false;t.innerHTML='<b>'+p.name+'</b><br>km '+nf(p.km-(elegido()?.de||0),2)+' · '+fmtMn(mnAt(data[step],p.km))+'<br>'+(p.obs?'Punto de muestreo':PAR==='ph'?'Sin medición de pH':'Solo simulación');
 t.style.left=clip(x-t.offsetWidth/2,6,W-t.offsetWidth-6)+'px';t.style.top=(y<105?y+21:y-t.offsetHeight-19)+'px';
}
function hideTip(){$('#tipMap').hidden=true}
function cambiarVista(id,station=null,limpia=true){
 window.coastMode=id==='mar'&&!window.Litoral.tieneMar(PAR);if(window.coastMode){id='maipo';station='MAR'}
 pause();hideTip();ocultarCanal();detener();
 vista=id;libre=null;enCanal=id==='mar'?'PAC':false;mostrarRed=window.GW.flags.c;
 if(id==='red'&&limpia){filtroCanal.value='';cargarCanales()}
 current=station||vistas[id]?.inicio||'MAR';
 menu();baseLayout(true);
}
function change(id,enMapa=false){
 if(!id)return;ocultarCanal();if(!enMapa)detener();
 const p=paradas.find(p=>p.id===id);
 if(!p)return;
 if(!contiene(p))return cambiarVista(p.km<29.39?'sf':p.km<128.78?'mapocho':'maipo',p.id);
 const focus=!enMapa&&document.activeElement?.classList.contains('mark');
 libre=null;current=id;hideTip();menu();
 const [x,y]=project(site().xy);
 if(!enMapa&&(x<25||x>W-48||y<28||y>H-25||(legendBox&&x<legendBox[2]&&y<legendBox[3]))){X+=W/2-x;Y+=H/2-y}
 paint();drawChart();update();
 if(focus)marks.select('[aria-pressed=true]').node()?.focus({preventScroll:true});
}
function seleccionarKm(km,enMapa=false){
 ocultarCanal();
 const z=elegido();if(!z)return;
 km=clip(km,z.de,z.a);
 const coincidente=paradas.find(p=>Math.abs(p.km-km)<.006);
 if(coincidente)return change(coincidente.id,enMapa);
 const xy=posXY(km);
 libre={id:'libre',km,xy,name:textoKm(km-z.de),water:km<29.39?'Estero San Francisco':km<128.78?'Río Mapocho':'Río Maipo',peak:Math.max(0,d3.maxIndex(data,r=>mnAt(r,km)))};
 current='libre';select.querySelector('option[value=libre]').textContent=libre.name;select.value='libre';$('#nombre-punto').textContent=libre.name;
 const [x,y]=project(xy);
 if(!enMapa&&(x<20||x>W-46||y<22||y>H-25||(legendBox&&x<legendBox[2]&&y<legendBox[3]))){X+=W/2-x;Y+=H/2-y}
 ordenPuntos();hideTip();paint();drawChart();update();
}
function kmPuntero(e){
 const [x,y]=d3.pointer(e,svg.node());return kmCercano((x-X)/S,(y-Y)/S)
}
function kmCercano(xx,yy){
 let menor=Infinity, k=0;
 for(let i=1;i<river.length;i++){
  const a=river[i-1],b=river[i],vx=b.xy[0]-a.xy[0],vy=b.xy[1]-a.xy[1];
  const f=clip(((xx-a.xy[0])*vx+(yy-a.xy[1])*vy)/(vx*vx+vy*vy||1),0,1);
  const d=(xx-a.xy[0]-vx*f)**2+(yy-a.xy[1]-vy*f)**2;
  if(d<menor){menor=d;k=lerp(a.km,b.km,f)}
 }
 return k;
}
const tactil=svg.insert('path',()=>cauce.node()).classed('gw-river',true).attr('d',riverLine).attr('fill','none').attr('stroke','transparent').attr('stroke-width',18).attr('vector-effect','non-scaling-stroke').attr('class','hit-label');
tactil.classed('rio-tocable',true);
// Mouse sobre el río o arrastre táctil siguiendo el cauce. Un arrastre sobre el fondo conserva el desplazamiento del mapa.
let traza=null,pendiente=0,ultimoEvento=null,ultimoCambio=-Infinity;
function recorrer(ev,fin=false){
 if(!fluvial()||c.classList.contains('panning')||ev.ctrlKey||ev.metaKey)return;
 const [x,y]=d3.pointer(ev,svg.node()),k=kmPuntero(ev),z=elegido();
 const ref=rutaPuntos().map(p=>{const [px,py]=project(p.xy);return {p,dist:Math.hypot(px-x,py-y)}}).sort((a,b)=>a.dist-b.dist)[0];
 const [u,v]=project(posXY(k)),umbral=ev.pointerType==='touch'?16:9;
 if(ref&&ref.dist<umbral){
   if(current!==ref.p.id||canalAbierto)change(ref.p.id,true);
   return;
 }
 if(k<z.de||k>z.a||Math.hypot(x-u,y-v)>(traza!==null?36:11))return;
 const valor=clip(Math.round(k*100)/100,z.de,z.a);
 if(Math.abs(site().km-valor)<.006)return;
 seleccionarKm(valor,true)
}
function sigue(ev){
 if(canalAbierto&&traza===null)return;
 if(!fluvial()||ev.pointerType==='touch'&&traza===null||traza===null&&ev.buttons||!ev.movementX&&!ev.movementY&&ev.pointerType==='mouse')return;
 if(traza===null&&!ev.target.closest('.rio-tocable,.mark:not(.gate)'))return;
 ultimoEvento=ev;if(pendiente)return;
 const ver=t=>{
  if(t-ultimoCambio<45){pendiente=requestAnimationFrame(ver);return}
  pendiente=0;ultimoCambio=t;
  if(ultimoEvento)recorrer(ultimoEvento)
 };
 pendiente=requestAnimationFrame(ver);
}
const detener=()=>{cancelAnimationFrame(pendiente);pendiente=0;ultimoEvento=null};
c.addEventListener('pointermove',sigue);
c.addEventListener('pointerleave',()=>{if(traza===null)detener()});
c.addEventListener('pointerdown',e=>{
 if(!fluvial()||e.button!==0||!e.isPrimary||!e.target.closest('.rio-tocable,.mark:not(.gate)'))return;
 detener();traza=e.pointerId;
 if(e.target.closest('.rio-tocable')){const k=kmPuntero(e);if(!contiene({km:k})){traza=null;return}c.setPointerCapture(e.pointerId);recorrer(e)}
});
c.addEventListener('pointerup',e=>{
 if(e.pointerId!==traza)return;
 detener();
 if(c.hasPointerCapture(e.pointerId)){recorrer(e,true);c.releasePointerCapture(e.pointerId)}
 traza=null
});
c.addEventListener('pointercancel',()=>{detener();traza=null});
tactil.on('click',e=>{
 const km=kmPuntero(e);
 if(!fluvial()||km<elegido().de||km>elegido().a){cambiarVista(km<29.39?'sf':km<128.78?'mapocho':'maipo');seleccionarKm(km);return}
 recorrer(e,true)
});
$('#zona-numeros').onclick=e=>{const b=e.target.closest('[data-ubicar]')||e.target.closest('#zona-numeros>div')?.querySelector('[data-ubicar]');if(b){pause();seleccionarKm(elegido().de+Number(b.dataset.ubicar))}};
distancia.oninput=()=>seleccionarKm(elegido().de+(+distancia.value));
select.onchange=()=>{
 if(select.value==='libre'){seleccionarKm(elegido().de+(elegido().a-elegido().de)/2);distancia.focus()}
 else change(select.value)
};
function controlRuta(k,value){
 const s=$('[data-ruta='+k+']');s.value=value;s.dispatchEvent(new Event('change'));
}
kmLas.onchange=()=>controlRuta('km',kmLas.value);

marVista.onchange=()=>controlRuta('mar',marVista.value);
listaCanal.onchange=()=>{canal=canalPorId.get(listaCanal.value);cambiarVista('red',null,false)};
filtroCanal.oninput=()=>cargarCanales(true);
$('#detalle-red').onclick=()=>window.elegirCanal(canal.codigo);
window.verCanalMapa=codigo=>{
 canal=canalPorId.get(codigo);
 if(!canal)return;
 if($('#mapa-rio').hidden)document.querySelector('[data-tab="mapa-rio"]').click();
 cambiarVista('red');
 $('#explore').scrollIntoView({block:'start'});
};
window.mostrarZona=id=>{
 if(id==='CANAL')return window.verCanalMapa(D.canales.find(las).codigo);
 if($('#mapa-rio').hidden)document.querySelector('[data-tab="mapa-rio"]').click();
 cambiarVista(id==='MAR'?'maipo':'mar','MAR');$('#explore').scrollIntoView({block:'start'});
};
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=()=>cambiarVista(b.dataset.vista));
$('#volver-final').onclick=()=>go(last);
// Con pH, el mapa solo se colorea cerca de una medición: este botón lleva a la última hora que tiene una.
$('#ir-ph').onclick=()=>{const h=Math.max(...Object.values(lecturasPH).flat().map(r=>r.h).filter(h=>h<=last));if(Number.isFinite(h))go(Math.ceil(h))};
$('#toggle-red').onclick=()=>{ocultarCanal();mostrarRed=!mostrarRed;menu();if(vista==='todo')baseLayout(true);else paint()};
for(const btn of document.querySelectorAll('[data-csv="viajes_riego"],[data-csv="todo"]'))btn.addEventListener('click',exportarViajes,true);
const diaVista=$('#dia-vista'),horaVista=$('#hora-vista');
const fechasVista=d3.group(data.map((r,i)=>({fecha:r.t.slice(0,10),h:r.t.slice(-5),i})),r=>r.fecha);
for(const [k,f] of fechasVista)diaVista.add(new Option(day(f[0].i)+' 2026',k));
function ajustarReloj(){
 const k=data[step].t.slice(0,10);
 if(horaVista.dataset.dia!==k){
  diaVista.value=k;horaVista.replaceChildren();
  for(const r of fechasVista.get(k))horaVista.add(new Option(r.h,r.i));
  horaVista.dataset.dia=k;
 }
 horaVista.value=step;
}
diaVista.onchange=()=>{
 const hs=fechasVista.get(diaVista.value);
 const objetivo=hs.find(r=>r.h===hour(step))||(hour(step)<hs[0].h?hs[0]:hs.at(-1));
 go(objetivo.i);
};
horaVista.onchange=()=>go(+horaVista.value);
cargarCanales();exportarViajes();menu();

let cursor;
function drawChart(){
 $('#ficha-bocatoma').hidden=!enCanal;
 $('#ficha-rio').hidden=!fluvial();
 $('.pt-bottom').hidden=!fluvial();
 if(vista==='red'){cursor=null;const m=principal(canal);$('#pt-river').textContent=canal.tipo==='Ramal'?'Ramal de '+m.nombre:'Canal principal';$('#pt-km').textContent=canal.rio;canalChart();return}
 if(enCanal){
  cursor=null;
  const mar=enCanal==='PAC';
  $('#pt-river').textContent=mar?'Desde Llolleo':'Desde la bocatoma';
  $('#pt-km').textContent=(mar?R.sol.mar:R.sol.km)+' km';
  $('#detalle-mar').hidden=!mar;
  $('#detalle-canal').hidden=mar;
  $('#detalle-tit').textContent=mar?'Aporte estimado en el mar':par().nombre+' en el canal';
  R.detalle?.(mar);
  return;
 }
 const p=site(),d=p.obs, t=d?tm(d.t):null;
 $('#pt-river').textContent=vista==='todo'?'Desde Los Bronces':'Desde '+elegido().origen;$('#pt-km').textContent='km '+nf(p.km-elegido().de,2);
 $('#peakObs').textContent=d?fmtMn(d.valor):PAR==='ph'?'Sin medición':'Sin dato de la SMA';
 $('#peakSim').textContent=fmtMn(mnAt(data[p.peak],p.km));
 $('#peakSim').title='Ir al '+day(p.peak)+', '+hour(p.peak);
 $('#siteNote').textContent=d?(p.id==='RM-LA'?'Aquí termina la serie de la SMA. ':'')+(PAR==='ph'?'El valor más ácido se midió el ':'El máximo se midió el ')+t.getDate()+' de '+L.MESL[t.getMonth()]+' a las '+d.t.slice(-5)+'.':p.id==='DGA-LA'?'La DGA midió pH, conductividad y caudal. Lo que muestra el mapa es una estimación.':'En este punto no hay muestras del derrame en la serie de la SMA.';
 $('#moreData').innerHTML=(p.id==='DGA-LA'?'Ver lecturas de la DGA':d?'Ver mediciones':'Ver el recorrido estimado')+'<svg class="ico" aria-hidden="true"><use href="#ic-arrow"/></svg>';
 $('#moreData').onclick=()=>{if(p.id==='DGA-LA')return $('.dgajump').click();if(d){const par=$('[data-st=par]');par.value=PAR;L.ST.par=PAR;L.ST.umb='vida_corto';L.ST.cmppt=p.id;$('[data-st=cmppt]').value=p.id;L.ST.hpar=PAR;$('[data-st=hpar]').value=PAR}$(d?'[data-tab="medido"]':'[data-go="alcance"]').click()};
 if(p.id==='MAR'&&window.Litoral.tieneMar(PAR)){
  $('#siteNote').textContent='Es la concentración estimada en el Maipo antes de que se mezcle con el agua de mar.';
  $('#moreData').innerHTML='Ver el análisis del mar <svg class="ico" aria-hidden="true"><use href="#ic-arrow"/></svg>';
  $('#moreData').onclick=()=>$('#detalle-mar').click();
 }
 if(p.id==='DESC'){$('#siteNote').textContent='En el origen se usa la concentración simulada en Túnel Ortiga, 800 m aguas abajo.'}
 else if(libre){
   $('#siteNote').textContent='La estimación combina los valores en los dos puntos vecinos y el tiempo que tarda el agua en pasar de uno a otro.';
  }else if(PAR==='mn'&&(p.id==='C-ARR'||p.id==='PFA')){
   $('#siteNote').textContent='En las muestras del 4 de diciembre, el Gobierno de Santiago registró '+(p.id==='PFA'?'14,446 mg/L en el Parque de la Familia.':'18,772 mg/L en El Arrayán.')+' La muestra sirve de referencia para este sector.';
   $('#moreData').textContent='Comparar las muestras →';
   $('#moreData').onclick=()=>$('[data-tab=medido]').click()||$('#datos-cruzados').scrollIntoView();
  }
 if(PAR==='ph'){
  if(p.id==='DESC')$('#siteNote').textContent='En el origen se muestra la medición de Túnel Ortiga, 800 m aguas abajo.';
  else if(!d){$('#siteNote').textContent='No hay mediciones de pH en este punto.';$('#moreData').innerHTML='Ver mediciones<svg class="ico" aria-hidden="true"><use href="#ic-arrow"/></svg>';$('#moreData').onclick=()=>$('[data-tab="medido"]').click()}
  return graficoPH(p);
 }
 const root=$('#mini');root.replaceChildren();
 const w=root.clientWidth;if(w<30){cursor=null;return}
 const h=root.clientHeight||145, top=10,bot=h-26,left=32,right=w-6;
 const plot=d3.select(root).append('svg').attr('width',w).attr('height',h).attr('role','img').attr('aria-label',par().nombre+' simulado en '+p.name+', '+(PAR==='ph'?'mínimo ':'máximo ')+fmt(mnAt(data[p.peak],p.km)));
 const x=d3.scaleLinear([0,last],[left,right]),y=d3.scaleLinear([0,d3.max(data,r=>conRango()?Math.max(mnAt(r,p.km),mnAt(r,p.km,"p95")):mnAt(r,p.km))],[bot,top]).nice(3);
 const defs=plot.append('defs').append('linearGradient').attr('id','fadeMN').attr('x2',0).attr('y2',1);
 for(const [k,v] of [[0,.27],[1,.022]])node(defs,'stop',{offset:k,'stop-color':'#028a84','stop-opacity':v});
 const yvalues=y.ticks(3);
 for(const v of yvalues){
  node(plot,'line',{x1:left,y1:y(v),x2:right,y2:y(v),stroke:'#dce5e9','stroke-dasharray':v?'3,3':'none'});
  node(plot,'text',{x:left-8,y:y(v)+4,'text-anchor':'end'}).text(v.toLocaleString('es-CL'));
 }
 [0,Math.round(last/3),Math.round(last*2/3),last].forEach(i=>node(plot,'text',{x:x(i),y:h-6,'text-anchor':i===last?'end':i===0?'start':'middle'}).text(day(i)));
 const value=r=>y(mnAt(r,p.km));
 const area=d3.area().x((r,i)=>x(i)).y0(bot).y1(value),line=d3.line().x((r,i)=>x(i)).y(value);
 if(conRango()){
  const envelope=d3.area().x((r,i)=>x(i)).y0(r=>y(mnAt(r,p.km,'p05'))).y1(r=>y(mnAt(r,p.km,'p95')));
  node(plot,'path',{d:envelope(data),fill:'#dbe2df',class:'mn-band'});
 }else node(plot,'path',{d:area(data),fill:'url(#fadeMN)'});
 node(plot,'path',{d:line(data),stroke:'#008882','stroke-width':2.1,'stroke-linejoin':'round',fill:'none'});
 const marker=node(plot,'line',{y1:top,y2:bot,stroke:'#213e50','stroke-width':1.3,'stroke-dasharray':'3,3'});
 const dot=node(plot,'circle',{r:5.3,stroke:'white','stroke-width':2});
 cursor=()=>{marker.attr('x1',x(step)).attr('x2',x(step));dot.attr('cx',x(step)).attr('cy',value(data[step])).attr('fill',waterTone(mnAt(data[step],p.km),p.km))};
 const tooltip=d3.select(root).append('div').attr('class','graph-tip').attr('hidden','');
 const seek=e=>clip(Math.round(x.invert(d3.pointer(e,plot.node())[0])),0,last);
 plot.on('pointermove',e=>{
  const i=seek(e);tooltip.attr('hidden',null).html(day(i)+' · '+hour(i)+'<br><b>'+fmtMn(mnAt(data[i],p.km))+'</b>').style('left',clip(x(i)-60,0,w-123)+'px');
  if(e.buttons===1&&e.pointerType==='mouse')go(i);
 }).on('pointerleave',()=>tooltip.attr('hidden','')).on('click',e=>go(seek(e)));
}
// Las lecturas de pH se dibujan como puntos, sin unirlas ni completar las horas sin datos.
function graficoPH(p){
 const root=$('#mini');root.replaceChildren();cursor=null;
 const w=root.clientWidth,s=(lecturasPH[p.id==='DESC'?'SF-VTO':p.id]||[]).filter(r=>r.h>=0&&r.h<=last);if(w<30||!s.length)return;
 const h=root.clientHeight||145,top=10,bot=h-26,left=32,right=w-6,[lo,hi]=bandaRiego();
 const x=d3.scaleLinear([0,last],[left,right]),y=d3.scaleLinear([3,9.5],[bot,top]);
 const plot=d3.select(root).append('svg').attr('width',w).attr('height',h).attr('role','img').attr('aria-label','pH medido en '+p.name+', mínimo '+fmt(d3.min(s,r=>r.valor)));
 node(plot,'rect',{x:left,width:right-left,y:y(hi),height:y(lo)-y(hi),fill:'#e4f3ea'});
 for(const v of [3,5,7,9]){
  node(plot,'line',{x1:left,y1:y(v),x2:right,y2:y(v),stroke:'#dce5e9','stroke-dasharray':'3,3'});
  node(plot,'text',{x:left-8,y:y(v)+4,'text-anchor':'end'}).text(v);
 }
 [0,Math.round(last/3),Math.round(last*2/3),last].forEach(i=>node(plot,'text',{x:x(i),y:h-6,'text-anchor':i===last?'end':i===0?'start':'middle'}).text(day(i)));
 for(const r of s)node(plot,'circle',{cx:x(r.h),cy:y(r.valor),r:s.length>100?1.7:3.2,fill:tone(r.valor)});
 const marker=node(plot,'line',{y1:top,y2:bot,stroke:'#213e50','stroke-width':1.3,'stroke-dasharray':'3,3'});
 cursor=()=>marker.attr('x1',x(step)).attr('x2',x(step));
 const tooltip=d3.select(root).append('div').attr('class','graph-tip').attr('hidden','');
 const seek=e=>x.invert(d3.pointer(e,plot.node())[0]);
 plot.on('pointermove',e=>{
  const r=s[d3.bisector(q=>q.h).center(s,seek(e))],t=tm(r.t);
  tooltip.attr('hidden',null).html(t.getDate()+' '+L.MES[t.getMonth()]+' · '+r.t.slice(-5)+' · '+r.src+'<br><b>pH '+fmtMn(r.valor)+'</b>').style('left',clip(x(r.h)-60,0,w-143)+'px');
 }).on('pointerleave',()=>tooltip.attr('hidden','')).on('click',e=>go(clip(Math.ceil(s[d3.bisector(q=>q.h).center(s,seek(e))].h),0,last)));
}
// Descargas al estero en cada momento, con la hora que informó la empresa. Nada se muestra antes de esa hora.
const horasDescarga=D.horas_descarga,CESE=D.cortes[0].cese_informado,INFORMES='2026-11-27T14:00';
const sinBalance=D.intervalo_estimado[0],aporteInicial=d3.max(D.balance_modelo.filter(b=>b.t<INFORMES),b=>b.no_informada||0);
// La altura representa caudal. El tipo de episodio usa la misma clave arriba y abajo.
const txtQ=(es,en,pt)=>({es,en,pt})[document.documentElement.lang.slice(0,2)]||es;
const colorQ={red:'#b51d43',amber:'#bb650b',extra:'#587187',none:'#768b99'};
const claseQ=d=>d.tipo==='modelo'?'extra':/^(11-25|12-(11|13|16|17|19|20))/.test(d.inicio.slice(5))?'red':'amber';
const qBlocks=[{inicio:horasDescarga[0].fin,fin:INFORMES,caudal_ls:aporteInicial,tipo:'modelo'},...horasDescarga].sort((a,b)=>a.inicio.localeCompare(b.inicio));
const datoQ=t=>qBlocks.find(d=>t>=d.inicio&&t<d.fin);
const qNum=q=>Number(q).toLocaleString(document.documentElement.lang,{maximumFractionDigits:1})+' L/s';
const qDate=t=>t.slice(8,10)+'/'+t.slice(5,7)+' '+t.slice(11);
const qName=d=>d.tipo==='modelo'?txtQ('Aporte estimado','Estimated input','Aporte estimado'):d.tipo==='supuesta'?txtQ('Sin balance (supuesto)','Assumed flow (no report)','Sem balanço (hipótese)'):d===horasDescarga[0]?txtQ('Caudal calculado a partir del volumen','Flow derived from volume','Vazão calculada a partir do volume'):d.tipo==='promedio diario'?txtQ('Promedio diario informado','Reported daily mean','Média diária informada'):txtQ('Caudal informado','Reported flow','Vazão informada');
const qLabel=d=>qDate(d.inicio)+' – '+qDate(d.fin)+' · '+qName(d)+' · '+qNum(d.caudal_ls);
const markerQ=t=>8.5+($('#franja-descargas').clientWidth-17)*(+tm(t)-+tm(data[0].t))/(+tm(data[last].t)-+tm(data[0].t));
function pintarDescargas(){
 const el=$('#franja-descargas'),w=el.clientWidth;if(w<60)return;
 const legend=$('.clave-descargas');
 const label=txtQ('Caudal al estero San Francisco (L/s)','Discharge to San Francisco Creek (L/s)','Vazão para o riacho San Francisco (L/s)');
 legend.innerHTML='<strong>'+label+'</strong>'+[
 ['red',txtQ('Derrame o filtración','Spill or leak','Derramamento ou vazamento')],
 ['amber',txtQ('Otras descargas','Other discharges','Outros despejos')],
 ['extra',txtQ('Aporte estimado','Estimated input','Aporte estimado')],
].map(([k,s])=>'<span><i class="q-'+k+'"></i>'+s+'</span>').join('');
 el.replaceChildren();
 const h=el.clientHeight||40,y=d3.scaleLinear([0,1000],[h-1,3]),x=markerQ;
 const g=d3.select(el).append('svg').attr('width',w).attr('height',h).attr('role','img').attr('aria-label',label);
 const pat=g.append('defs').append('pattern').attr('id','q-trama').attr('patternUnits','userSpaceOnUse').attr('width',5).attr('height',5).attr('patternTransform','rotate(38)');
 pat.append('rect').attr('width',5).attr('height',5).attr('fill','#f9dae3');
 pat.append('rect').attr('width',2.6).attr('height',5).attr('fill',colorQ.red);
 for(const tick of [0,500,1000]){
  g.append('line').attr('x1',8.5).attr('x2',w-8.5).attr('y1',y(tick)).attr('y2',y(tick)).attr('stroke',tick?'#dce6ea':'#c3d0d4').attr('stroke-dasharray',tick?'3 4':'');
 }
 const bars=g.append('g');
 for(const d of qBlocks){
  const a=x(d.inicio),b=x(d.fin),v=Math.max(1.7,h-1-y(d.caudal_ls));
  const k=claseQ(d),fill=d.tipo==='supuesta'?'url(#q-trama)':colorQ[k];
  const rect=bars.append('rect').attr('class','qbar').attr('x',a).attr('width',Math.max(1.8,b-a-(b-a>4?1:0))).attr('y',h-1-v).attr('height',v).attr('rx',Math.min(1.4,v/3)).attr('fill',fill).attr('data-type',k);
  rect.append('title').text(qLabel(d));
 }
 g.append('line').attr('id','q-now').attr('y1',0).attr('y2',h).attr('stroke','#122e40').attr('stroke-width',1.6).attr('pointer-events','none');
 const tip=document.createElement('div');tip.className='q-tip';tip.hidden=true;el.append(tip);
 const nearest=e=>{
  const pos=e.clientX-el.getBoundingClientRect().left;
  const d=qBlocks.find(r=>pos>=x(r.inicio)&&pos<x(r.fin))||qBlocks.find(r=>Math.abs(x(r.inicio)-pos)<2.5);
  return {pos,d}
 };
 el.onpointermove=e=>{
  const {pos,d}=nearest(e);tip.hidden=!d;if(!d)return;
  tip.textContent=qLabel(d);tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,pos-tip.offsetWidth/2))+'px'
 };
 el.onpointerleave=()=>tip.hidden=true;
 el.onclick=e=>{
  const {pos,d}=nearest(e);let idx=clip(Math.round((pos-8.5)/(w-17)*last),0,last);
  if(d&&datoQ(data[idx].t)!==d){
   const first=clip(Math.ceil((+tm(d.inicio)-+tm(data[0].t))/3600000),0,last);
   const after=clip(Math.ceil((+tm(d.fin)-+tm(data[0].t))/3600000)-1,0,last);
   idx=first>after?first:clip(idx,first,after)
  }
  go(idx);
 };
 marcarDescarga()
}
function marcarDescarga(){
 const t=data[step].t,d=datoQ(t),el=$('#estado-descarga'),k=d?claseQ(d):'none';
 const cur=$('#q-now');if(cur){const x=markerQ(t);cur.setAttribute('x1',x);cur.setAttribute('x2',x)}
 const prev=step?data[step-1].t:t,breve=horasDescarga.find(r=>r.inicio>prev&&r.fin<=t);
 let heading,body;
 if(d){
  heading=qName(d)+' · '+qNum(d.caudal_ls);
  body=d.tipo==='modelo'?txtQ('El modelo infiere este aporte a partir de las muestras del río. La empresa no declaró otro vertido en ese intervalo.','The model infers this input from river samples. The company reported no further discharge in this interval.','O modelo estima esse aporte com base nas amostras do rio. A empresa não declarou outro despejo nesse intervalo.'):

  d===horasDescarga[0]?txtQ('La empresa estimó primero 5.600 m³ de solución ácida en 3 horas y 10 minutos, y después entre 6.500 y 8.500 m³.','The company first estimated 5,600 m³ of acidic solution over 3 hours and 10 minutes, and later 6,500 to 8,500 m³.','A empresa estimou primeiro 5.600 m³ de solução ácida em 3 horas e 10 minutos, e depois entre 6.500 e 8.500 m³.'):
  qDate(d.inicio)+' – '+qDate(d.fin)+(d.tipo==='promedio diario'?txtQ(' · El promedio del balance puede diferir del caudal a esta hora.',' · The reported mean may differ from the flow at this time.',' · A média do balanço pode diferir da vazão neste horário.'):'');
 }else if(t>=CESE){
  heading=txtQ('Cese informado','Reported stop','Fim informado');body=txtQ('Anglo American informó que dejó de verter el 20 de diciembre a las 23:51. La SMA constató unos 10 L/s la mañana del 21 de diciembre. La simulación sigue el manganeso que ya estaba en el río.','Anglo American reported that discharges stopped on December 20 at 23:51. The SMA observed about 10 L/s on the morning of December 21. The model tracks the manganese already in the river.','A Anglo American informou que os despejos cessaram em 20 de dezembro às 23:51. A SMA constatou cerca de 10 L/s na manhã de 21 de dezembro. O modelo acompanha o manganês que já estava no rio.');
 }else if(breve){
  heading=txtQ('Episodio entre dos pasos del mapa','Event between map steps','Episódio entre dois passos do mapa');body=qLabel(breve)
 }else if(t<horasDescarga[0].inicio){
  heading=txtQ('Antes del primer derrame','Before the first spill','Antes do primeiro derramamento');body=txtQ('El rebalse comenzó a las 03:40 del 25 de noviembre.','The overflow began at 03:40 on November 25.','O transbordamento começou às 03:40 de 25 de novembro.')
 }else{
  heading=txtQ('Sin descarga informada a esta hora','No reported discharge at this time','Sem despejo informado neste horário');
  const residual=D.balance_modelo.find(r=>r.t===t)?.residual;
  body=residual?txtQ('El modelo estima un aporte residual equivalente a ','The model estimates a residual input equivalent to ','O modelo estima um aporte residual equivalente a ')+qNum(residual)+'.':txtQ('Los espacios sin barras indican que no hay un caudal asignado en esta cronología.','Gaps mean that the timeline has no assigned flow.','Os espaços sem barras indicam que não há vazão atribuída nesta cronologia.');
 }
 el.style.setProperty('--tono-descarga',colorQ[k]);el.dataset.estado=d?d.tipo:'ninguna';
 el.querySelector('b').textContent=heading;el.querySelector('span').textContent=body;
 $('#mp-rango').setAttribute('aria-valuetext',day(step)+' '+hour(step)+' · '+heading);
}
window.actualizarFranja=pintarDescargas;
new ResizeObserver(pintarDescargas).observe($('#franja-descargas'));
const rango=(i,km)=>fmt(mnAt(data[i],km,'p05'))+' a '+fmt(mnAt(data[i],km,'p95'));
const previas=new Map(D.parametros_sma.filter(r=>r.param==='mn').map(r=>[r.punto,r.mediana_previa]));
// Compare like parameters at one station and one sampling time. Never carry a sample to a later hour.
const checksByHour={};
for(const p of Object.keys(PARS)){
 if(p==='ph'){checksByHour[p]=new Map();continue}
 const rows=D[PARS[p].clave],start=Date.parse(rows[0].t+'Z');
 const limit=refRiego(p),inRange=x=>x<=limit.max;
 const samples=D.mediciones.filter(r=>r.param===p).map(r=>({...r,src:'SMA'}));
 checksByHour[p]=new Map();
 for(const r of samples){
  const h=(Date.parse(r.t+'Z')-start)/3600000,pt=points.find(x=>x.id===r.punto);
  if(!pt||!Number.isFinite(r.valor)||!(h>=0&&h<=last))continue;
  const j=Math.floor(h),v=rows[j][pt.id]+(rows[Math.min(j+1,last)][pt.id]-rows[j][pt.id])*(h-j);
  const key=Math.round(h),bad=inRange(v)!==inRange(r.valor);
  const item={pt,v,obs:r.valor,t:r.t,bad,src:r.src,h};
  if(!checksByHour[p].has(key))checksByHour[p].set(key,[]);
  checksByHour[p].get(key).push(item);
 }
}
function sampleCheck(tr,fmtV){
 const root=$('#sample-check'),z=elegido();root.hidden=true;
 if(!z||window.coastMode)return;
 const arr=(checksByHour[PAR].get(step)||[]).filter(q=>contiene(q.pt,z));
 const rank=q=>(q.bad?4:0)+(q.pt.id===site().id?2:0)-Math.abs(q.h-step);
 const q=arr.sort((a,b)=>rank(b)-rank(a))[0];
 if(!q)return;
 root.hidden=false;root.classList.toggle('diff',q.bad);
 const stamp=q.t.slice(8,10)+'/'+q.t.slice(5,7)+' · '+q.t.slice(11,16);
 root.textContent=(q.bad?tr('El modelo y la medición quedan a distintos lados del límite. ','Model and measurement fall on opposite sides of the limit. ','Modelo e medição ficam em lados diferentes do limite. '):'')+q.pt.name+' · '+stamp+' · '+q.src+' '+fmtV(q.obs)+' · '+tr('Modelo','Model','Modelo')+' '+fmtV(q.v);
}

// La nota bajo el mapa parte cerrada: una línea con lo principal. El resto se abre con «Ver detalle».
let notaAbierta=false;
$('#stage-ver').onclick=()=>{notaAbierta=!notaAbierta;stageReadout()};
function stageReadout(){
 const date=data[step].t, early=date<horasDescarga[0].inicio, late=date>=CESE;
 const tr=(es,en,pt)=>({en,pt,es})[$('#idioma').value]||es;
 const stamp=iso=>+iso.slice(8,10)+' '+(iso.slice(5,7)==='11'?tr('nov','Nov','nov'):tr('dic','Dec','dez'))+' 2026 · '+iso.slice(11,16);
 const panel=$('#river-stage'),title=$('#stage-clock'),line=$('#stage-explain');
 title.dateTime=date;title.textContent=stamp(date);
 panel.dataset.phase=early?'early':late?'late':'active';
 const p=site(),km=p.km,val=mnAt(data[step],km),base=mnAt(data[0],km),unchanged=sameStart(val,km);
 const delta=val-base;
 const fmtLocal=num=>num==null?'—':num.toLocaleString(({en:'en-US',pt:'pt-BR',es:'es-CL'})[$('#idioma').value]||'es-CL',{maximumFractionDigits:PAR==='ph'?2:3});
 const fmtV=n=>fmtLocal(n)+par().unidad;
 const diff=(delta>0?'+':'−')+fmtV(Math.abs(delta));
 const change=$('#point-change');
 change.innerHTML='<b>'+tr('Al inicio','At the start','No início')+' · '+fmtV(base)+'</b><span>'+(unchanged?tr('Sin cambio','Unchanged','Sem mudança'):diff)+'</span>';
 change.title=stamp(data[0].t);
 if(PAR==='ph'){
  const sourceId=p.id==='DESC'?'SF-VTO':p.id;
  const r=phMedido(sourceId,data[step].h),flag=revisarPH(sourceId,data[step].h);
  const e=r?null:phTramo(data[step].h,p.km);
  change.innerHTML=r?'<b>'+tr('Medido el','Measured on','Medido em')+' '+stamp(r.t)+' · '+r.src+'</b>':e?'<b>'+tr('Estimado con','Estimated from','Estimado com')+' '+e.punto.name+' · '+stamp(e.t)+'</b>':'';change.title='';
  if(flag){
   change.innerHTML='<b>'+stamp(flag.t)+' · '+tr('pH en revisión','pH under review','pH em revisão')+'</b>';
   $('#riesgo-mn b').textContent=tr('Dos informes discrepan. Ver Mediciones.','Two reports disagree. See Measurements.','Dois relatórios divergem. Veja Medições.');
  }
 }
 $('#mn-rango').textContent=conRango()?tr('Rango probable, con el error del modelo','Likely range, including model error','Faixa provável, com o erro do modelo')+' · '+fmtLocal(mnAt(data[step],km,'p05'))+' – '+fmtV(mnAt(data[step],km,'p95')):'';
 if(conRango()&&fmtLocal(mnAt(data[step],km,'p05'))===fmtLocal(mnAt(data[step],km,'p95')))$('#mn-rango').textContent=tr('El rango probable se reduce a un solo valor con este redondeo.','The likely range rounds to one value.','A faixa provável resulta em um valor após o arredondamento.');
 if(early&&PAR!=='ph')$('#mn-rango').textContent=tr('Valor inicial del modelo, antes del primer derrame.','Initial model value, before the spill.','Valor inicial do modelo, antes do derramamento.');
 const ev=datoQ(date), source=ev===horasDescarga[0];
 let msg,lectura='';
 if(early){
  msg=tr('Antes del derrame. El primer rebalse comienza el 25 nov a las 03:40. Los colores comparan el nivel inicial con la referencia de riego.','Before the spill. The first overflow starts on Nov 25 at 03:40. Colors compare initial levels with the irrigation reference.','Antes do derramamento. O primeiro transbordamento começa em 25 nov às 03:40. As cores comparam o nível inicial com a referência de irrigação.');
 }else if(date>=D.estado_oficial.fecha+'T00:00'&&PAR==='mn'&&fluvial()&&!window.coastMode){
  // Mostrar solo las lecturas que ya existían a la hora seleccionada. No modifican la proyección.
  const O=D.estado_oficial,A=O.bocatomas.apertura_total;
  const r=[O.vigente,O.ultima,O].find(x=>date>=x.fecha+'T'+x.hora);
  const C=window.LBcifras.cifra,V=O.dato_26;
  msg=tr(`Los colores muestran el cálculo del modelo, con caudales de la DGA hasta el ${C('dga_ult_dia')} de diciembre a las ${C('dga_ult_hora')}.`,`The map colors show the model result, with DGA flows up to December ${C('dga_ult_dia')} at ${C('dga_ult_hora')}.`,`As cores mostram o cálculo do modelo, com vazões da DGA até ${C('dga_ult_dia')} de dezembro às ${C('dga_ult_hora')}.`);
  if(r){
   const v=fmtLocal(r.mn_mg_L);
   const d=+r.fecha.slice(8,10);
   lectura=tr(`San Enrique · Mn medido el ${d} a las ${r.hora} · ${v} mg/L · Mapa calculado`,`San Enrique · Mn measured on Dec ${d} at ${r.hora} · ${v} mg/L · Modeled map`,`San Enrique · Mn medido no dia ${d} às ${r.hora} · ${v} mg/L · Mapa calculado`);
   const m=fmtLocal(D.pluma.find(x=>x.t===r.fecha+'T'+r.hora)[O.punto_modelo]);
   msg+=' '+tr(`El ${d} a las ${r.hora} el modelo estimó ${m} mg/L en San Enrique. Queda sobre la lectura oficial porque sigue a las muestras de laboratorio, que en ese punto también la superan.`,`On Dec ${d} at ${r.hora} the model estimated ${m} mg/L at San Enrique. It is above the official reading because it follows the laboratory samples, which also exceed it at that site.`,`No dia ${d} às ${r.hora} o modelo estimou ${m} mg/L em San Enrique. Fica acima da leitura oficial porque segue as amostras de laboratório, que nesse ponto também a superam.`);
  }
  if(date>=V.fecha+'T00:00')msg+=' '+tr(`El Reporte Mapocho mantuvo ${fmtLocal(V.mn_mg_L)} mg/L como dato del ${+V.fecha.slice(8,10)} de diciembre, sin indicar la hora.`,`The Government report kept ${fmtLocal(V.mn_mg_L)} mg/L as the figure for December ${+V.fecha.slice(8,10)}, without giving the hour.`,`O relatório do Governo manteve ${fmtLocal(V.mn_mg_L)} mg/L como dado de ${+V.fecha.slice(8,10)} de dezembro, sem indicar a hora.`);
  if(date>=A.fecha+'T'+A.leida)msg+=' '+tr('El Gobierno ordenó abrir todas las bocatomas de riego.','The Government ordered all irrigation intakes to be opened.','O Governo ordenou abrir todas as tomadas de irrigação.');
 }else if(date>='2026-12-23T11:00'){
  msg=tr('Trampa de Piedra · 23 dic, 11:00–18:18. La empresa informó 1 L/s. Los canales se muestran con toma abierta. Para los pozos se simula un cierre desde el 19 dic.','Trampa de Piedra · Dec 23, 11:00–18:18. The operator reported 1 L/s. Canals assume open intakes. Wells assume a closure from Dec 19.','Trampa de Piedra · 23 dez, 11h–18h18. A empresa informou 1 L/s. Os canais supõem captação aberta. Os poços simulam fechamento desde 19 dez.');
 }else if(late){
  msg=tr('La empresa informó el cese el 20 dic a las 23:51 y la SMA constató unos 10 L/s la mañana del 21. La última descarga sigue río abajo. El descenso simulado no confirma la recuperación.','The company reported a stop on Dec 20 at 23:51, and the SMA observed about 10 L/s on the morning of the 21st. The last discharge is still moving downstream. A simulated drop does not confirm recovery.','A empresa informou o fim do despejo em 20 dez às 23:51, e a SMA constatou cerca de 10 L/s na manhã do dia 21. A água segue rio abaixo. A queda simulada não confirma a recuperação.');
  if(PAR==='mn'&&fluvial()&&!window.coastMode){
   const count=points.filter(r=>data[step][r.id]>data[0][r.id]).length;
   msg=tr(`Tras el cese informado del 20 dic a las 23:51, el modelo aún estima más manganeso que al inicio en ${count} de ${points.length} puntos. La recuperación sigue sin confirmarse.`,`After the reported stop on Dec 20 at 23:51, manganese is still above its initial level at ${count} of ${points.length} model sites. Recovery remains unconfirmed.`,`Após o fim informado em 20 dez às 23:51, o modelo ainda indica mais manganês que no início em ${count} de ${points.length} locais. A recuperação segue sem confirmação.`);
  }
 }else if(date<'2026-11-26'){
  msg=(source?tr('Primer derrame en Los Bronces, de 03:40 a 06:50 según la empresa.','First spill at Los Bronces, 03:40 to 06:50 according to the company.','Primeiro derramamento em Los Bronces, das 03:40 às 06:50 segundo a empresa.'):tr('Según la empresa, el primer derrame terminó a las 06:50.','According to the company, the first spill ended at 06:50.','Segundo a empresa, o primeiro derramamento terminou às 06:50.'))+' '+(sameStart(data[step].PFA,63.3)?tr('En Santiago el modelo aún estima el nivel inicial.','Santiago is still at the initial level in the model.','Em Santiago o modelo ainda estima o nível inicial.'):tr('La simulación ya muestra cambios en Santiago.','The simulation now shows changes in Santiago.','A simulação já mostra mudanças em Santiago.'));
 }else{
  const label=$('.mapcard .event-note:not(.past) strong');
  const now=label?.textContent||$('#estado-descarga b').textContent;
  msg=now+(label?' · '+$('.mapcard .event-note span').textContent:'');
 }
 if(late&&fluvial()&&PAR!=='mn'&&PAR!=='ph'&&!window.coastMode){
  const band=bandaRiego(),out=points.filter(r=>{const v=data[step][r.id];if(!Number.isFinite(v))return false;return band?v<band[0]||v>band[1]:v>limiteRiego}).length;
  const label=({cu:tr('Cobre','Copper','Cobre'),ph:'pH',so4:tr('Sulfato','Sulfate','Sulfato')})[PAR];
  msg=label+' · '+tr(`${out} de 13 puntos fuera de la referencia de riego. La simulación evalúa este parámetro por separado. Un tramo dentro de la referencia no confirma la recuperación del río.`,`${out} of 13 sites outside the irrigation reference. The simulation evaluates this parameter on its own. A stretch within the reference does not confirm river recovery.`,`${out} de 13 locais fora da referência de irrigação. A simulação avalia este parâmetro separadamente. Um trecho dentro da referência não confirma a recuperação do rio.`);
 }
 if(vista==='mar')msg=early?tr('Antes de la primera descarga.','Before the first spill.','Antes do primeiro despejo.'):tr('El mapa del mar estima la dispersión '+{mn:'del manganeso',cu:'del cobre',so4:'del sulfato'}[PAR]+'. Las barras indican descargas en Los Bronces.','The sea map estimates the dispersion of '+{mn:'manganese',cu:'copper',so4:'sulfate'}[PAR]+'. Bars show releases at Los Bronces.','O mapa marinho estima a dispersão '+{mn:'do manganês',cu:'do cobre',so4:'do sulfato'}[PAR]+'. As barras indicam despejos em Los Bronces.');
 // El Cu que llega al mar no queda bien acotado (#70): se muestra entre la pérdida más alta que admiten las muestras y ninguna
 // Con la cota de pérdida alta calculada (kg_mar_k_alto) se muestran los dos extremos; sin ella, el rango del conjunto.
 if(vista==='mar'&&!early&&PAR==='cu'){const C=window.LBcifras.texto,E=window.__DATOS,m=E.contraste_terceros?.vigente?.maipo?.cu,sobre=m&&m.modelo[0]>m.medidos.at(-1);
  msg+=' '+(E.resumen.some(r=>r.id==='cu_mar_alto')?tr(
  C('Cuánto cobre llega al mar es incierto: los datos admiten entre {{cu_mar_alto:0}} t, con una pérdida de {{cu_k_alto:2}} por hora en el río, y {{cu_mar_sin:0}} t, sin pérdida. El mapa usa {{cu_mar:0}} t.'),
  C('How much copper reaches the sea is uncertain: the data allow between {{cu_mar_alto:0}} t, with a loss of {{cu_k_alto:2}} per hour in the river, and {{cu_mar_sin:0}} t, with no loss. The map uses {{cu_mar:0}} t.'),
  C('Quanto cobre chega ao mar é incerto: os dados admitem entre {{cu_mar_alto:0}} t, com uma perda de {{cu_k_alto:2}} por hora no rio, e {{cu_mar_sin:0}} t, sem perda. O mapa usa {{cu_mar:0}} t.')):tr(
  C('Cuánto cobre llega al mar es incierto: el modelo estima {{cu_mar:0}} t, con un rango de {{cu_mar.lo:0}} a {{cu_mar.hi:0}}. Sin pérdida en el río serían {{cu_mar_sin:0}} t.')+(sobre?' El 20 de diciembre el modelo superaba lo medido en el Maipo, así que la cifra real puede ser menor.':''),
  C('How much copper reaches the sea is uncertain: the model estimates {{cu_mar:0}} t, with a range from {{cu_mar.lo:0}} to {{cu_mar.hi:0}}. With no loss in the river it would be {{cu_mar_sin:0}} t.')+(sobre?' On December 20 the model exceeded the measurements in the Maipo, so the real figure may be lower.':''),
  C('Quanto cobre chega ao mar é incerto: o modelo estima {{cu_mar:0}} t, com uma faixa de {{cu_mar.lo:0}} a {{cu_mar.hi:0}}. Sem perda no rio seriam {{cu_mar_sin:0}} t.')+(sobre?' Em 20 de dezembro o modelo superava o medido no Maipo, então o valor real pode ser menor.':'')))}
 if(PAR==='ph'&&fluvial()&&(late||date<'2026-11-26')){
  msg=tr('Cada tramo muestra la última medición de pH aguas arriba, desplazada por el tiempo de viaje. El gris indica que no hay medición reciente o que el tramo queda aguas abajo de Los Almendros. No se usa el pH simulado porque el modelo no reprodujo la acidez medida.','Each reach shows the latest pH measurement upstream, shifted by the travel time. Gray means no recent measurement or a reach downstream of Los Almendros. Simulated pH is not used because the model did not reproduce the measured acidity.','Cada trecho mostra a última medição de pH a montante, deslocada pelo tempo de viagem. O cinza indica que não há medição recente ou que o trecho fica a jusante de Los Almendros. O pH simulado não é usado porque o modelo não reproduziu a acidez medida.');
 }
 if(PAR==='mn'&&fluvial()&&vista!=='mar'&&!window.coastMode){
  const n=points.filter(r=>data[step][r.id]>limiteRiego).length,k=points.length;
  msg=(n?tr(`${n} de ${k} puntos del río ${n===1?'supera':'superan'} el límite de riego.`,`${n} of ${k} river sites ${n===1?'exceeds':'exceed'} the irrigation limit.`,`${n} de ${k} pontos do rio ${n===1?'supera':'superam'} o limite de irrigação.`):tr('Ningún punto del río supera el límite de riego.','No river site exceeds the irrigation limit.','Nenhum ponto do rio supera o limite de irrigação.'))+' '+msg;
 }
 const corte=msg.search(/\.\s/),resto=corte<0?'':msg.slice(corte+1).trim();
 $('#stage-corto').textContent=lectura||(corte<0?msg.replace(/\.$/,''):msg.slice(0,corte));
 line.textContent=lectura?msg:resto;line.hidden=!line.textContent;sampleCheck(tr,fmtV);
 const hint=$('#stage-details');
 hint.hidden=!(late&&PAR==='mn'&&fluvial());
 if(!hint.hidden){
  const ex=(time,point)=>fmtV(data.find(r=>r.t===time)[point]);
  const before=ex('2026-12-21T16:00','PFA'),mid=ex('2026-12-21T17:00','PFA'),after=ex('2026-12-21T18:00','PFA');
  const s=fmtV(data[last].PFA),m=fmtV(data[last].MAI);
  hint.querySelector('summary').textContent=tr('¿Por qué baja tan rápido?','Why does it drop so quickly?','Por que cai tão rápido?');
  hint.querySelector('p').textContent=tr(
   `El modelo supone que la descarga terminó a medianoche y que después quedó un aporte menor. En Santiago, el 21 de diciembre estima ${before} a las 16:00, ${mid} a las 17:00 y ${after} a las 18:00. La corriente desplaza el agua con mayor concentración hacia el Maipo.`,
   `The model ends the last discharge at midnight and retains a smaller input. In Santiago on Dec 21 it estimates ${before} at 16:00, ${mid} at 17:00 and ${after} at 18:00. The current carries water with higher concentrations towards the Maipo.`,
   `O modelo encerra o último despejo à meia-noite e mantém um aporte menor. Em Santiago, em 21 de dezembro, estima ${before} às 16:00, ${mid} às 17:00 e ${after} às 18:00. A corrente leva a água com maior concentração em direção ao Maipo.`);
  hint.querySelector('p+p').textContent=tr(
   `${stamp(data[last].t)} · Se estiman ${s} en Santiago y ${m} en la confluencia con el Maipo. Las muestras del 21 y 22 se concentran aguas arriba.`,
   `${stamp(data[last].t)} · Estimates are ${s} in Santiago and ${m} at the Maipo confluence. Samples from December 21–22 are concentrated upstream.`,
   `${stamp(data[last].t)} · O modelo estima ${s} em Santiago e ${m} na confluência com o Maipo. As amostras de 21 e 22 se concentram a montante.`);
 }else hint.open=false;
 const ver=$('#stage-ver'),hay=!line.hidden||!$('#sample-check').hidden||!hint.hidden;
 ver.hidden=!hay;ver.setAttribute('aria-expanded',notaAbierta&&hay);ver.textContent=notaAbierta?tr('Ocultar detalle','Hide details','Ocultar detalhe'):tr('Ver detalle','Show details','Ver detalhe');
 $('#stage-mas').hidden=!(notaAbierta&&hay);
}

function update(){
 window.GW.sync(false,data[step].h);window.pasoMapa=step;window.diagramaKmT?.hora(step);window.compararRio?.(site().km,data[step].h,PAR,vista);window.Litoral.hora(step);window.actualizarPlanos?.();window.obs24(null,data[step].t);
 marcarDescarga();
 R.actualizar?.(data[step].h,enCanal);
 const v=mnAt(data[step],site().km);$('#mn').textContent=fmt(v);
 $('#metric-when').hidden=true;
 const infoRiego=$('#riesgo-mn');
 infoRiego.querySelector('b').textContent=comparacion(v);
 infoRiego.style.setProperty('--color-ref',tone(v));
 $('#ficha-rio .evolucion').firstChild.textContent=par().titulo;$('#mn-rango').hidden=!conRango();$('#mn-rango').textContent='Rango probable, con el error del modelo: de '+rango(step,site().km)+par().unidad+'.';
 const previa=libre?null:D.parametros_sma.find(q=>q.param===PAR&&q.punto===site().id)?.mediana_previa;
 $('#mn-previo').hidden=previa==null;
 if(previa!=null)$('#mn-previo').textContent='Mediana de enero a noviembre, antes del derrame · '+fmtMn(previa);
 $('#nota-maximo').hidden=true;
 const st=$('#santiago-mn');
 st.hidden=PAR==='ph'||!(vista==='todo'||vista==='mapocho');
 if(!st.hidden){
   const cs=data[step].PFA;
   st.style.setProperty('--color-ref',waterTone(cs,63.3));st.removeAttribute('title');
   st.querySelector('strong').textContent=fmtMn(cs);
   st.querySelector('span').textContent=comparacion(cs);
   st.querySelector('small').hidden=!conRango();st.querySelector('small').textContent='Rango · '+rango(step,63.3)+par().unidad;
 }
 if(fluvial()&&current==='PFA'){
   const msg=$('#siteNote');
   if(!msg.dataset.originalPfa)msg.dataset.originalPfa=msg.textContent;
   msg.textContent=PAR==='mn'&&data[step].t.startsWith('2026-12-22')?'Para el 22 de diciembre, el mapa muestra la concentración de manganeso estimada en Santiago. La serie de la SMA no incluye muestras locales de ese día.':(PAR==='mn'?msg.dataset.originalPfa:PAR==='ph'?'No hay mediciones de pH en este punto.':'La serie de la SMA no incluye muestras de este punto.');
 }
 if(PAR!=='mn'&&current==='MAR')$('#siteNote').textContent=PAR==='ph'?'No hay mediciones de pH en este punto.':'El valor corresponde al agua dulce del Maipo antes de la mezcla.';
 $('#mn').style.setProperty('--valuecolor',waterTone(v,site().km));
 $('#mp-time').innerHTML='<b>'+day(step)+' 2026</b><span>'+hour(step)+' h</span>';
 $('#mp-time').dateTime=data[step].t;
 ajustarReloj();informar();stageReadout();$('#volver-final').disabled=step===last;$('#ir-ph').hidden=PAR!=='ph';
 input.value=step;input.style.setProperty('--pct',step/last*100+'%');input.setAttribute('aria-valuetext',day(step)+' '+hour(step));
 $('#next').disabled=step===last;$('#prev').disabled=step===0;
 if(cursor)cursor();
}
function go(i,manual=true){
 if(manual)pause();step=clip(i,0,last);hideTip();drawWater();update();
}
function pause(){
 clearInterval(timer);timer=null;
 const b=$('#mp-play');b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Reproducir');b.title='Reproducir';b.querySelector('use').setAttribute('href','#ic-play');
}
function play(){
 if(timer)clearInterval(timer);
 if(step===last)go(0,false);
 const b=$('#mp-play');b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Pausar');b.title='Pausar';b.querySelector('use').setAttribute('href','#ic-pause');
 timer=setInterval(()=>{go(step+1,false);if(step===last)pause()},190/Number($('#rate').value));
}
$('#mp-play').onclick=()=>timer?pause():play();
$('#rate').onchange=()=>{if(timer)play()};
input.oninput=()=>go(+input.value);
$('#prev').onclick=()=>go(step-1);$('#next').onclick=()=>go(step+1);
$('#peakSim').onclick=()=>go(site().peak);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
R.repintar=()=>{menu();if(c.clientWidth){paint();drawChart()}update()};
R.hora=h=>go(Math.round(h));
dash.draw('mapa',()=>{pintarLeyenda();baseLayout()});
new ResizeObserver(()=>baseLayout()).observe(c);
new ResizeObserver(()=>{if($('#mini').clientWidth){drawChart();update()}}).observe($('#mini'));
document.fonts.ready.then(()=>{if(W)paint()});
$('#idioma').addEventListener('change',()=>requestAnimationFrame(()=>{pintarLeyenda();stageReadout()}));
window.leyendaActual=()=>{pintarLeyenda();stageReadout()};
// Qué incluye el rango del cobre río abajo. Con el ajuste del Mapocho bajo (data/ajuste_abajo.json) la pérdida varía en cada simulación; sin él, no.
function rangoCobre(){
 const P=D.ajuste_abajo?.parametros?.k_cu_bajo;
 if(!P)return window.LBcifras.texto('Aguas abajo de Junta Molina, el rango del cobre no incluye la incertidumbre de cuánto cobre pierde el río: los datos admiten de casi nada a {{cu_k_alto:2}} por hora, y el modelo usa una pérdida cercana a la menor.');
 const l=$('#idioma').value==='en'?'en-GB':'es-CL',f=v=>Number(v.toPrecision(2)).toLocaleString(l,{maximumFractionDigits:4}),a=f(P.p05),b=f(P.p95);
 return tr(`Bajo Los Almendros, el rango del cobre incluye la incertidumbre de cuánto cobre pierde el Mapocho: entre ${a} y ${b} por hora, según las muestras del canal Las Mercedes.`,`Below Los Almendros, the copper range includes the uncertainty in how much copper the Mapocho loses: between ${a} and ${b} per hour, according to the samples from the Las Mercedes canal.`,`Abaixo de Los Almendros, a faixa do cobre inclui a incerteza de quanto cobre o Mapocho perde: entre ${a} e ${b} por hora, segundo as amostras do canal Las Mercedes.`);
}
const info={
 promedio:['Cómo leer las estimaciones','Ríos. El promedio representa la concentración media a lo largo del tramo a la hora elegida. Cada kilómetro pesa lo mismo. Entre dos puntos del modelo se interpola en escala logarítmica y se descuenta el tiempo que tarda el agua en llegar. El primer valor se prolonga desde el km 0,8 hasta el origen. El mínimo y el máximo se refieren al mismo momento.','Canales. Se supone una captación continua. Se divide la distancia desde la toma por la velocidad estimada para el canal y se busca la concentración que tenía el río cuando habría entrado esa agua. El cálculo omite pérdidas y mezclas. No permite saber qué pasó con el agua retenida tras un cierre.','Mar. Se estima el aporte adicional del Maipo después de la mezcla, en función del tiempo de viaje, la profundidad y la velocidad de la corriente. No hay una medición en el océano.'],
 leyenda:['Cómo leer el mapa','La escala es continua y va de la décima parte del límite de riego a cien veces el límite, en escala logarítmica: el color dice cuántas veces la norma, no una cifra suelta. El verde es agua bajo la referencia; desde el límite pasa por el ocre y el rojo hasta el magenta, cien veces por encima. La marca sobre la barra señala el límite mismo.','La línea continua muestra el parámetro elegido, simulado en el río a la hora que marque el reloj. El color de un parámetro no dice nada de los otros ni permite determinar si el agua es potable o apta para riego.','Las líneas punteadas representan canales. En el resumen, su color supone que la captación siguió abierta. El violeta indica que no hay estimación. En la simulación local de Canales la rampa es la misma, aplicada a cuánto queda de la concentración inicial.'],
 simulacion:['Manganeso estimado','Cada hora, el modelo estima la concentración de manganeso total en 13 puntos del río. Para los tramos intermedios usa los valores de los puntos vecinos.',window.LBcifras.texto('La cifra principal es la mediana de las {{cal_m}} simulaciones del conjunto calibrado. El rango probable suma a la dispersión de esas simulaciones el error del modelo: {{val_dentro}} de las {{val_n}} mediciones de manganeso caen dentro.'),'Elige una fecha en la curva para ver el mapa de ese momento. Si seleccionas el máximo simulado, verás cuándo se alcanzó. El máximo medido corresponde a una muestra de laboratorio y puede ser de otra fecha.','El balance llega hasta las 14:00 del 22 de diciembre y la simulación hasta las '+window.LBcifras.texto('{{fin_hora}} del {{fin_dia}}')+' de diciembre.'],
 alcance:['¿Cómo se mide la distancia?','El modelo identifica el punto más alejado de la descarga donde la concentración estimada supera los 0,53 mg/L a la hora elegida. La distancia sigue el curso del río.','El cálculo se basa en 13 puntos. La concentración en algunos de ellos ya podía superar los 0,53 mg/L antes del derrame. Esa distancia no permite determinar con exactitud hasta dónde llegó la descarga.']
};
for(const b of document.querySelectorAll('[data-info]'))b.onclick=()=>{
 pause();const key=b.dataset.info,[head,...body]=info[key];$('#info-title').textContent=key==='simulacion'?par().titulo:head;
 if(PAR==='ph')body.splice(0,body.length,'El pH se muestra solo con mediciones. El modelo dio valores más altos que los medidos y no reprodujo la acidez de diciembre, por eso no se usa en el mapa ni en las fichas.','Se usa la última lectura de las 24 horas previas a la hora elegida. La SMA tiene cuatro puntos entre Túnel Ortiga y Junta Molina, y la DGA mide cada 30 minutos en Los Almendros desde el 2 de diciembre. Entre los puntos, cada tramo lleva la medición del punto anterior aguas arriba, desplazada por el tiempo de viaje del agua. Sin lectura reciente, o aguas abajo de Los Almendros, el mapa queda en gris.');
 else if(key==='simulacion'&&PAR!=='mn')body.splice(0,body.length,PAR==='cu'?'Cada hora, el modelo estima la concentración de cobre total en 13 puntos del río. En los tramos intermedios usa el tiempo de viaje y los valores de ambos extremos.':'Cada hora, el modelo estima la concentración de sulfato en 13 puntos del río. En los tramos intermedios usa el tiempo de viaje y los valores de ambos extremos.',
  window.LBcifras.texto(PAR==='cu'?'La cifra principal es la mediana de las {{cal_m}} simulaciones del conjunto calibrado. El rango probable suma a la dispersión de esas simulaciones el error del modelo: {{val_dentro_cu}} de las {{val_n_cu}} mediciones de cobre caen dentro.'
   :'La cifra principal es la mediana de las {{cal_m}} simulaciones del conjunto calibrado. El rango probable suma a la dispersión de esas simulaciones el error del modelo: {{val_dentro_so4}} de las {{val_n_so4}} mediciones de sulfato caen dentro.'),
  ...(PAR==='cu'?[rangoCobre()]:[]));
 $('#info-text').innerHTML=body.map((t,i)=>'<p>'+t+'</p>'+(key==='leyenda'&&i===0?'<div class="barra-mn" style="margin:10px 0 2px"><span style="background:'+
   window.ESCALA.gradiente(PAR)+'"></span></div><div class="cortes-cont">'+
   window.ESCALA.marcas(PAR,limiteRiego).map(x=>'<span style="left:'+(x.f*100).toFixed(1)+'%">'+x.t+'</span>').join('')+
   '</div>':'')).join('');
 $('#explain').showModal();
};
$('#close').onclick=()=>$('#explain').close();
// Ficha de una bocatoma de agua potable: horas sobre 1,2 y 0,6 mg/L de manganeso total en la toma, con el rango de las
// simulaciones (p05–p95), el máximo y desde cuándo hasta cuándo superó 1,2 mg/L.
const UMBRAL_PLANTAS=1.2,UMBRAL_REANUDAR=.6;
function fechaCorta(t){const [f,h]=t.split('T');return (+f.slice(8,10))+' '+(f.slice(5,7)==='11'?'nov':'dic')+' '+h}
function fichaCaptacion(c){
 pause();hideTip();
 const filas=D.pluma,serie=k=>filas.map(r=>mnAt(r,c.km,k,'mn')),m=serie('mejor'),lo=serie('p05'),hi=serie('p95');
 const horas=(v,u)=>v.filter(x=>x>u).length,rango=u=>{const a=horas(lo,u),b=horas(hi,u);return Math.min(a,b)+'–'+Math.max(a,b)+' h'};
 const i=m.findIndex(x=>x>UMBRAL_PLANTAS),j=m.length-1-[...m].reverse().findIndex(x=>x>UMBRAL_PLANTAS),imax=d3.maxIndex(m);
 const fila=(dt,dd)=>'<dt>'+dt+'</dt><dd>'+dd+'</dd>',h12=horas(m,UMBRAL_PLANTAS);
 $('#info-title').textContent=c.nombre;
 $('#info-text').innerHTML='<p class="cap-sub"><span>Bocatoma de agua potable</span> · <span>'+c.ribera+'</span> · <span>Desde Los Bronces</span> · <span>km '+nf(c.km,1)+'</span></p><dl class="cap-ficha">'+
  fila('Abastece',c.plantas)+
  fila('Horas sobre 1,2 mg/L','<b>'+h12+' h</b> <span class="cap-dias">≈ '+nf(h12/24,1)+' d</span> <span class="cap-rango">'+rango(UMBRAL_PLANTAS)+'</span>')+
  fila('Horas sobre 0,6 mg/L','<b>'+horas(m,UMBRAL_REANUDAR)+' h</b> <span class="cap-rango">'+rango(UMBRAL_REANUDAR)+'</span>')+
  fila('Máximo simulado','<b>'+nf(m[imax],1)+' mg/L</b> · <span>'+fechaCorta(filas[imax].t)+'</span>')+
  (i>=0?fila('Sobre 1,2 mg/L','<span>'+fechaCorta(filas[i].t)+'</span> → <span>'+fechaCorta(filas[j].t)+'</span>'):'')+
  fila('Ubicación',c.fuente)+'</dl>'+
  '<table class="cap-tabla"><thead><tr><th>Bocatoma</th><th>km</th><th>Horas sobre 1,2 mg/L</th><th>Horas sobre 0,6 mg/L</th></tr></thead><tbody>'+
  (window.CAPTACIONES||[]).map(q=>{const v=filas.map(r=>mnAt(r,q.km,'mejor','mn'));return '<tr'+(q===c?' class="activa"':'')+'><td><button type="button" class="actualidad" data-cap="'+q.id+'">'+q.nombre+'</button></td><td>'+nf(q.km,1)+'</td><td>'+horas(v,UMBRAL_PLANTAS)+'</td><td>'+horas(v,UMBRAL_REANUDAR)+'</td></tr>'}).join('')+'</tbody></table>'+
  '<p class="cap-nota">Manganeso total del modelo. El rango corresponde a las simulaciones entre los percentiles 5 y 95.</p>'+
  '<p class="cap-nota">1,2 mg/L es el máximo que, según la prensa, pueden tratar las plantas, y 0,6 mg/L la condición informada para reanudar la captación. Ninguno es una norma, y ambos se refieren al manganeso disuelto, que durante el pulso del 20 de diciembre fue menos de la mitad del total.</p>';
 for(const b of $('#info-text').querySelectorAll('[data-cap]'))b.onclick=()=>fichaCaptacion(window.CAPTACIONES.find(q=>q.id===b.dataset.cap));
 if(!$('#explain').open)$('#explain').showModal();
}
$('#explain').onclick=e=>{if(e.target===$('#explain')&&e.clientX<e.target.getBoundingClientRect().left || e.target===$('#explain')&&e.clientX>e.target.getBoundingClientRect().right)$('#explain').close()};
dash.draw('relieve',el=>{
 const rows=D.relieve,w=el.clientWidth;if(w<40)return;
 const mini=w<550,h=mini?142:156;
 el.replaceChildren();
 const chart=d3.select(el).append('svg').attr('width',w).attr('height',h).attr('role','img').attr('aria-label','Altitud del curso de agua en metros desde Los Bronces hasta Llolleo.');
 const grad=node(chart.append('defs'),'linearGradient',{id:'slope',x2:0,y2:1});
 for(const [k,v] of [[0,.35],[1,.045]])node(grad,'stop',{offset:k,'stop-color':'#159a91','stop-opacity':v});
 const x=d3.scaleLinear([0,216.72],[9,w-10]),y=d3.scaleLinear([0,2700],[h-26,30]);
 const dots=rows.filter(p=>(mini?['DESC','MAI','MAR']:['DESC','C-MOL','COL','MAI','MAR']).includes(p.id));
 for(const p of dots){
  node(chart,'line',{x1:x(p.km),x2:x(p.km),y1:32,y2:h-25,stroke:'#d2dfe3','stroke-dasharray':'3 4'});
  const a=p.id==='DESC'?'start':p.id==='MAR'?'end':'middle';
  node(chart,'text',{x:x(p.km),y:h-5,'text-anchor':a,class:'axis-alt'}).text(nf(p.km,0)+' km');
 }
 const area=d3.area().x(r=>x(r.km)).y0(h-26).y1(r=>y(r.altitud)).curve(d3.curveMonotoneX);
 node(chart,'path',{d:area(rows),fill:'url(#slope)'});
 node(chart,'path',{d:area.lineY1()(rows),fill:'none',stroke:'#007e79','stroke-width':2.35});
 node(chart,'line',{x1:9,x2:w-10,y1:h-26,y2:h-26,stroke:'#b5cccd'});
 for(const p of dots){
  const a=p.id==='DESC'?'start':p.id==='MAR'?'end':'middle';
  const n={DESC:'Los Bronces','C-MOL':'Junta Molina',COL:'Mapocho Colina',MAI:mini?'Maipo':'Junta con el Maipo',MAR:'Llolleo'}[p.id];
  const g=node(chart,'g',{transform:'translate('+x(p.km)+','+y(p.altitud)+')'});
  node(g,'circle',{r:4.5,fill:'#007e79',stroke:'white','stroke-width':1.8});
  node(g,'text',{y:-12,class:'alt-name','text-anchor':a}).text(n+' · '+nf(p.altitud,0)+' m');
 }
 const tt=d3.select(el).append('div').attr('class','graph-tip').attr('hidden','');
 chart.on('pointermove',e=>{
  const v=rows[d3.bisector(p=>p.km).center(rows,x.invert(d3.pointer(e,chart.node())[0]))];
  tt.attr('hidden',null).style('left',clip(x(v.km)-70,0,w-176)+'px').html('<b>'+v.nombre+'</b><br>'+nf(v.km,2)+' km · '+nf(v.altitud,0)+' m<br>'+(v.supuesta?'Altitud estimada':'Estación DGA')+(v.pendiente_m_km!=null?'<br>Descenso de '+nf(v.pendiente_m_km,1)+' m/km':''));
 }).on('pointerleave',()=>tt.attr('hidden',''));
});
})();
