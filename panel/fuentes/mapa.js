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
 ph:{clave:'pluma_ph',nombre:'pH',titulo:'pH estimado',corto:'pH',unidad:''},
 so4:{clave:'pluma_so4',nombre:'Sulfato',titulo:'Sulfato estimado',corto:'sulfato',unidad:' mg/L'}};
let PAR='mn';
const par=()=>PARS[PAR];
let data=D[par().clave], last=data.length-1;
const fmt=x=>Number(x).toLocaleString('es-CL',{minimumFractionDigits:1,maximumFractionDigits:Math.abs(x)<1?3:2});
const day=i=>{const t=tm(data[i].t);return t.getDate()+' '+L.MES[t.getMonth()]};
const hour=i=>data[i].t.slice(-5);
const R=window.Rutas;
let enCanal=false,step=last, current='DESC', timer=null;
const coloresLocales=['#0079b9','#03a79b','#f1bc27','#f36a2d','#c22241'];
const colors=["#0069aa", "#ecac0b", "#ef5a12", "#d32238", "#810831"];
// En pH la norma es una banda entre un mínimo y un máximo; en los demás, un techo.
const bandaRiego=()=>{const u=refRiego(PAR);return u&&Array.isArray(u.rango)?u.rango:null};
const limiteDe=par=>{const u=refRiego(par);return u?(Array.isArray(u.rango)?u.rango[1]:(u.max??u.min)):.20};
let limiteRiego=.20;   // se fija de verdad en el primer dibujo, ya cargadas las referencias
const cortesRio=[.20,.40,1,10];
// Escala continua y segura para daltonismo (escala.js): el color dice cuántas veces el límite de
// riego, desde la décima parte del límite hasta cien veces el límite.
const tone=v=>window.ESCALA.color(PAR,v,limiteRiego);
const toneQ=v=>window.ESCALA.colorQ(PAR,v,limiteRiego);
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
 if(nota)nota.hidden=PAR==='mn';
}
function comparacion(v){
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
const obsDe=(id,p)=>D.mediciones.filter(r=>r.param===p&&r.punto===id&&r.t>='2026-11-25')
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
const grupoRed=svg.insert('g',()=>casing.node()).attr('class','red-mapa-principal');
const dibujoRed=d3.line().x(p=>proj(p)[0]).y(p=>proj(p)[1]);
function abrirRedDe(r){verResumenCanal(r)}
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
const realceCanal=svg.insert('g',()=>marks.node());
const resaltado=svg.insert('g',()=>marks.node());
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
window.mnEnRio=mnAt;
function mnAt(row,km) {
 const i=d3.bisectLeft(fixed,km);
 if(i===0)return row[points[0].id];
 if(i===points.length)return row.MAR;
 const a=points[i-1],b=points[i],f=(km-a.km)/(b.km-a.km);
 return Math.exp((1-f)*Math.log(Math.max(row[a.id],1e-6))+f*Math.log(Math.max(row[b.id],1e-6)));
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
const fmtMn=x=>x==null?'Sin dato':PAR==='ph'?nf(x,2):nf(x,x<1?3:2)+par().unidad;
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
 detener();if(!fluvial())return window.elegirCanal(r.codigo);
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
function promedio(row,z){
 const dist=[z.de,...fixed.filter(k=>k>z.de&&k<z.a),z.a],v=dist.map(k=>mnAt(row,k));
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
const proyeccion=(c,h,v)=>{
 const m=principal(c),d=rutaDe(c),k=m.km_rio,viaje=d?R.atraso(d.km_desde_toma,v):null;
 const t=d?h-viaje:null;
 const enRio=k==null?null:mnAt(data[Math.round(h/2)],k);
 let valor=null;
 if(t!=null&&t>=0&&k!=null){
  const i=Math.floor(t/2),j=Math.ceil(t/2);
  valor=las(c)?R.canal(h,R.sol.km,v,R.N+1):lerp(mnAt(data[i],k),mnAt(data[j],k),t/2-i);
 }
 return {enRio,valor,viaje};
};
const hidraulica=new Map(D.simulaciones_canales.map(a=>[a.codigo,a]));
function exportarViajes(){
 D.viajes_riego=D.canales.map(c=>{
  const velocidad=hidraulica.get(c.codigo).velocidad_m_s,m=principal(c),d=rutaDe(c),p=proyeccion(c,step*2,velocidad);
  return {fecha_hora:data[step].t,codigo:c.codigo,trazado:c.nombre,matriz:m.nombre,rio:c.rio,km_bocatoma_desde_derrame:m.km_rio,mn_en_rio_mg_L:num(p.enRio),destino_lon:d?.lon??null,destino_lat:d?.lat??null,km_desde_toma:d?.km_desde_toma??null,velocidad_supuesta_m_s:velocidad,transito_h:num(p.viaje),mn_si_captara_mg_L:num(p.valor),supuesto:'Captación continua sin pérdidas ni mezcla. Se desconoce la concentración real en el canal.',estado_matriz:m.estado};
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
 document.querySelectorAll('[data-vista]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vista===vista));
 $('#explore').dataset.vista=vista;$('#clave-mar').hidden=!['todo','maipo','mar'].includes(vista);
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
  $('#zona-bajada').textContent=(canal.tipo==='Ramal'?'Ramal de '+canal.matriz+'. ':'')+(m.nombre==='Las Mercedes'?'La toma se cerró el 19 de diciembre. ':m.nombre.includes('Mallarauco')?'Se informó un cierre en Mallarauco. ':'')+(r?'¿Qué concentración llegaría a '+nf(r.km_desde_toma,1)+' km de la toma si estuviera abierta?':'No se pudo reconstruir el recorrido del agua hasta este punto.');
 }else{
  marVista.value=R.sol.mar;
  $('#zona-titulo').textContent='Océano Pacífico · Llolleo';
  $('#zona-bajada').textContent='Simulación desde Llolleo hasta 10 km mar adentro. Se ilustra una corriente hacia el oeste porque se desconoce su dirección real.';
 }
 $('#leyenda-tramo').innerHTML=enRed?'<i class="canal-key"></i> Canal punteado · Cuadrado en la toma · Círculo en el destino':mar?'Los puntos muestran el aporte adicional de manganeso en mg/L. El guion indica que faltan datos.':'<i class="circle"></i> Estación con muestras de la SMA <i class="dot"></i> Punto del modelo'+(vista==='todo'?' · El triángulo marca la descarga.':' · El trazo fino muestra el resto del río.');
 $('#aviso-trazos').hidden=!(mostrarRed||enRed);
 $('#aviso-trazos').textContent='El río se muestra con una línea continua. En los canales punteados, el color indica el manganeso estimado en el punto de referencia si la toma siguiera abierta. El violeta indica que falta una estimación para esa hora.';
 $('#nombre-punto').textContent=enRed?canal.nombre:mar?'A '+R.sol.mar+' km de Llolleo':(select.selectedOptions[0]?.dataset.original||select.selectedOptions[0]?.textContent);
 $('#clase-punto').textContent=enRed?'Escenario de riego':mar?'Aporte al mar':'Punto seleccionado';
 $('.map-caption button').textContent=enRed?'Cómo se estimó':mar?'Cómo se estimó':'Cómo se calcula el promedio';
 grupoRed.style('display',mostrarRed||enRed?null:'none');
 cauce.style('display',enRed&&las(canal)||mostrarRed?null:'none');
 grupoRed.selectAll('path').attr('opacity',r=>enRed ? .17:centrales.has(r.codigo)?(destinos.has(r.codigo)?1:r.tipo==='Directo' ? .79:.62):r.tipo==='Directo' ? .57:.38);
 ordenPuntos();
}
const mas=(titulo,valor,extra='')=>'<div><span>'+titulo+'</span><b>'+valor+'</b>'+extra+'</div>';
function informar(){
 const z=elegido(),n=$('#zona-numeros'),row=data[step],h=step*2;
 const leg=$('#map-status');
 if(z){
  const a=agregados[vista][step],prom=a.promedio_espacial_mg_L;
  const saltar=(nombre,k)=>'<button class="ir-extremo" data-ubicar="'+k+'" title="Ubicar el '+nombre.toLowerCase()+' en el mapa">'+nombre+' <svg class="ico" aria-hidden="true"><use href="#ic-pin"/></svg></button>';
  n.innerHTML=mas(vista==='todo'?'Promedio en el río':'Promedio del tramo',fmtMn(prom))+mas(saltar('Mínimo',a.km_min_desde_inicio),fmtMn(a.min_mg_L))+mas(saltar('Máximo',a.km_max_desde_inicio),fmtMn(a.max_mg_L));
  const p=site(),avance=p.km-z.de;
  distancia.value=avance;distancia.setAttribute('aria-valuetext',nf(avance,2)+' km desde '+z.origen);
  const stops=[z.de,...fixed.filter(k=>k>z.de&&k<z.a),z.a],ramp=[];
  for(let j=1;j<stops.length;j++){
   const l=stops[j-1],r=stops[j],u=mnAt(row,l),v=mnAt(row,r);
   const n=Math.max(2,Math.min(24,Math.ceil((r-l)/.5)));
   for(let i=0;i<=n;i++){const k=l+(r-l)*i/n;ramp.push(tone(mnAt(row,k))+' '+(k-z.de)/(z.a-z.de)*100+'%')}
  }
  distancia.style.setProperty('--ribera','linear-gradient(to right,'+ramp.join(',')+')');
  $('#perfil-valor').textContent=(libre?'':nombreP(p)+' · ')+nf(avance,2)+' km · '+fmtMn(mnAt(row,p.km));
  const pmax=points.find(p=>Math.abs(p.km-(z.de+a.km_max_desde_inicio))<.01);
  const maxLugar=pmax?(pmax.id==='MAI'&&vista==='maipo'?'la junta con el Mapocho':pmax.name):(a.km_max_desde_inicio===0?z.origen:z.fin);
  leg.textContent=a.min_mg_L===a.max_mg_L?'A esta hora se estima la misma concentración en todo el tramo.':'A esta hora, el valor más alto del tramo se estima en '+maxLugar+'. El color indica cuánto '+par().corto+' calcula el modelo en cada lugar.';
 }else if(vista==='red'){
  const m=principal(canal),d=rutaDe(canal),v=hidraulica.get(canal.codigo).velocidad_m_s,pr=proyeccion(canal,h,v);
  n.innerHTML=mas('En el río, junto a la toma',fmtMn(pr.enRio))+mas('Tiempo de viaje',d?nf(pr.viaje,1)+' h':'Sin ruta')+mas('Con toma abierta',fmtMn(pr.valor));
  $('#titulo-canal').textContent='Si entrara agua del río';
  $('#mn-viaje').textContent=pr.valor==null?'Sin estimación':fmtMn(pr.valor);
  $('#referencia-viaje').textContent=!d?(m.km_rio==null?'Esta bocatoma queda fuera del tramo que se puede estimar.':'Falta una conexión continua desde la toma hasta este tramo.'):pr.valor==null?'El viaje habría comenzado antes del inicio de la simulación.':'A '+nf(d.km_desde_toma,1)+' km de la toma, con '+nf(v,2)+' m/s de velocidad.';
  $('#lectura-toma').textContent=m.nombre==='Las Mercedes'?'El 2 de diciembre se midieron 5,56 mg/L en la bocatoma de Las Mercedes.':'Se desconoce cuánto manganeso llegó efectivamente a los predios.';
  $('#cierre-vista').textContent=m.nombre==='Las Mercedes'?'Esta cifra supone que la toma siguió abierta. Se desconoce cuánto manganeso quedó en el canal después del cierre.':m.nombre.includes('Mallarauco')?'Se informó de un cierre en Mallarauco. La simulación mantiene la toma abierta para comparar escenarios.':'No hay confirmación individual de apertura o cierre. La simulación supone un flujo constante desde la toma de '+m.nombre+'.';
  leg.textContent=d?'El círculo señala '+(las(canal)?'el punto elegido en Las Mercedes.':'el punto medio del tramo más largo del trazado.')+' El cálculo considera cuánto demora en llegar el agua.':'La línea punteada muestra el trazado registrado por la CNR. No se asigna un valor a los tramos sin datos suficientes.';
  $('#dist-las').hidden=!las(canal);$('#rapidez-lectura').textContent='Velocidad estimada · '+nf(v,2)+' m/s';
  $('#viaje-grafico').move?.(step);
 }else{
  const lag=R.params(R.sol.mar,R.sol.mezcla).lag;
  n.innerHTML=mas('Maipo en Llolleo',fmtMn(row.MAR))+mas('Tiempo de viaje',nf(lag,1)+' h')+mas('Aporte al mar',fmtMn(R.mar(h)));
  leg.textContent='El modelo estima cuánto manganeso agrega el río al mar. Sin muestras locales no se puede determinar la concentración total en una playa.';
 }
}
function canalChart(){
 const root=$('#viaje-grafico');root.replaceChildren();root.move=null;
 if(!rutaDe(canal))return;
 const v=hidraulica.get(canal.codigo).velocidad_m_s, serie=data.map((_,i)=>proyeccion(canal,i*2,v).valor);
 const w=300,h=77, x=d3.scaleLinear([0,last],[5,w-5]), y=d3.scaleLinear([0,d3.max(serie)||1],[h-6,6]);
 const graph=d3.select(root).append('svg').attr('viewBox','0 0 300 77').attr('role','img').attr('aria-label','Concentración simulada si la toma estuviera abierta');
 graph.append('path').attr('fill','#f2ebf8').attr('d',d3.area().defined(a=>a!=null).x((a,i)=>x(i)).y0(h-6).y1(y)(serie));
 graph.append('path').attr('fill','none').attr('stroke','#744395').attr('stroke-width',2).attr('d',d3.line().defined(a=>a!=null).x((a,i)=>x(i)).y(y)(serie));
 const line=graph.append('line').attr('y2',h-4).attr('stroke','#58366b').attr('stroke-dasharray','3 3');
 const dot=graph.append('circle').attr('r',4).attr('fill','#754495');
 root.move=i=>{line.attr('x1',x(i)).attr('x2',x(i));dot.attr('cx',x(i)).attr('cy',y(serie[i])||0).style('display',serie[i]==null?'none':null)};
 root.onclick=e=>go(Math.round(last*(e.clientX-root.getBoundingClientRect().left)/root.clientWidth));
}

// Solo cambia el color al avanzar el reloj. Cada tramo continuo se pinta una sola vez.
const calcPaths=()=>data.map(row=>{
 const groups=[];let prev;
 for(let i=1;i<river.length;i++){
  const a=river[i-1],b=river[i];
  const count=Math.max(1,Math.ceil((b.km-a.km)/.6));
  for(let j=0;j<count;j++){
   const at=f=>[a.xy[0]+f*(b.xy[0]-a.xy[0]),a.xy[1]+f*(b.xy[1]-a.xy[1])];
   const color=toneQ(mnAt(row,a.km+(b.km-a.km)*(j+.5)/count));
   const medio=a.km+(b.km-a.km)*(j+.5)/count; const id=medio<29.39?'sf':medio<128.78?'mapocho':'maipo';if(color+id!==prev){groups.push({color,id,p:[at(j/count)]});prev=color+id}
   groups[groups.length-1].p.push(at((j+1)/count));
  }
 }
 return groups.map(g=>({color:g.color,id:g.id,d:path(g.p)}));
});
let paths=calcPaths();
// Todas las vistas usan la misma interpolación, hora, geometría y cortes de la escala del río.
function franjaAgua(texto,marcas,local=false){
 return '<div class="franja-mn '+(local?'franja-local':'franja-rio')+'"><div><i></i><b>'+texto+'</b></div><div class="cortes-mn">'+(local?coloresLocales:colors).map((col,j)=>'<span style="--tono:'+col+'">'+marcas[j]+'</span>').join('')+'</div></div>'
}
function rotuloRio(){
 const fecha=day(step)+' · '+hour(step)+' h';
 const E=window.ESCALA,marcas=E.marcas('mn',limiteRiego);
 const barra='<div class="barra-mn"><span style="background:'+E.gradiente('mn')+'"></span>'+
  '<i style="left:'+(E.fraccion('mn',limiteRiego,limiteRiego)*100).toFixed(1)+'%"></i></div>'+
  '<div class="cortes-cont">'+marcas.map(m=>'<span style="left:'+(m.f*100).toFixed(1)+'%">'+m.t+'</span>').join('')+'</div>';
 return '<div class="franja-mn franja-rio"><div><i></i><b>Río · Manganeso total (mg/L) <time>'+fecha+
  '</time></b></div>'+barra+'</div><div class="ley-riego">Límite de riego · 0,20 mg/L</div>'
}
function cauceEnMapa(svg,x,y,z,ancho){
 const capa=svg.append('g').attr('class','rio-continuo').attr('transform','translate('+x+' '+y+') scale('+z+')').attr('fill','none').attr('stroke-linejoin','round').attr('stroke-linecap','round');
 capa.append('path').attr('d',riverLine).attr('vector-effect','non-scaling-stroke').attr('stroke','#fff').attr('stroke-width',ancho+3.2);
 const tramos=capa.append('g');
 const pintar=()=>{
  tramos.selectAll('path').data(paths[step]).join('path').attr('d',r=>r.d).attr('class',d=>'tramo-rio '+d.id).attr('stroke',r=>r.color).attr('stroke-width',d=>d.id==='mapocho'?ancho:ancho*.91).attr('vector-effect','non-scaling-stroke');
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
const grisCanal='#78628c',lasM=D.canales.find(las);
const valorToma=r=>destinos.has(r.codigo)?proyeccion(r,step*2,hidraulica.get(r.codigo).velocidad_m_s).valor:null;
const tonoToma=r=>{const v=valorToma(r);return v==null?grisCanal:tone(v)};
const notaToma=r=>{const v=valorToma(r);return v==null?(destinos.has(r.codigo)?'Sin datos para esta hora':'Sin estimación desde el río'):fmtMn(v)+' en el punto de referencia si la toma siguiera abierta'};
const seleccionables=grupoRed.selectAll('path').filter(d=>destinos.has(d.codigo));
grupoRed.selectAll('path').attr('stroke',grisCanal).attr('stroke-dasharray',d=>destinos.has(d.codigo)?'4 3.6':'2.5 3').attr('stroke-linecap','butt').attr('stroke-width',d=>destinos.has(d.codigo)?d.tipo==='Directo'?3.5:2.2:d.tipo==='Directo'?1.55:1.05);
const mercedesTramo=cauce.selectAll('path').filter(function(){return this.getAttribute('stroke')==='#714299'}).attr('stroke-dasharray','6 4').attr('stroke-linecap','butt');
let ultimaHoraRed='';
function pintarCanalesResumen(){
 if(!mostrarRed&&vista!=='red')return;
 // Los escenarios de canal y la pluma del mar están calculados solo para el manganeso: con otro
 // parámetro se dibujan en gris, para no teñirlos con una escala que no es la suya.
 if(PAR!=='mn'){
  seleccionables.attr('stroke',grisCanal);mercedesTramo.attr('stroke',grisCanal);
  resaltado.selectAll('.canal-referencia').attr('stroke',grisCanal);
  if(canalAbierto)realceCanal.selectAll('.canal-referencia').attr('stroke',grisCanal);
  ultimaHoraRed='';return;
 }
 const clave=step+'-'+R.sol.km;
 if(clave!==ultimaHoraRed){
  seleccionables.attr('stroke',tonoToma);
  mercedesTramo.attr('stroke',tonoToma(lasM));ultimaHoraRed=clave;
 }
 resaltado.selectAll('.canal-referencia').attr('stroke',tonoToma);
 if(canalAbierto){
  realceCanal.selectAll('.canal-referencia').attr('stroke',tonoToma(canalAbierto));
  $('#rc-mn').textContent=notaToma(canalAbierto)
 }
}
window.aguaEnMapa={cauceEnMapa,rotuloRio,franjaAgua,colores:colors,coloresLocales,tono:tone,proyeccion,valorToma};

// Cambiar de parámetro rehace lo que depende de los valores: la serie, los máximos de cada punto
// (en pH el extremo es el mínimo, no el máximo), los trazos del mapa y la leyenda. La geometría,
// la hora y la selección no se tocan.
function cambiarParametro(p){
 if(!PARS[p]||p===PAR)return;
 PAR=p;data=D[par().clave]||D.pluma;limiteRiego=limiteDe(p);
 for(const q of points){
  q.peak=p==='ph'?d3.minIndex(data,r=>r[q.id]):d3.maxIndex(data,r=>r[q.id]);
  q.obs=obsDe(q.id,p);
 }
 const extremo=p==='ph'?'Mínimo':'Máximo';
 for(const [sel,txt] of [['#rot-sim',extremo+' simulado'],['#rot-obs',extremo+' medido · SMA']]){
  const el=$(sel);if(el)el.textContent=txt;
 }
 if(libre)libre.peak=p==='ph'?d3.minIndex(data,r=>mnAt(r,libre.km)):d3.maxIndex(data,r=>mnAt(r,libre.km));
 paths=calcPaths();agregados=calcAgregados();
 const h2=$('#titulo-parametro');if(h2)h2.textContent=par().titulo;
 for(const el of document.querySelectorAll('.metric-label>span'))el.textContent=par().titulo;
 const un=$('#mn-unidad');if(un)un.textContent=par().unidad.trim();
 const fr=$('#ficha-ref'),banda=bandaRiego();
 if(fr)fr.innerHTML=banda?'<span>Referencia para riego</span> · '+nf(banda[0],1)+' – '+nf(banda[1],1)
   :'<span>Referencia para riego</span> · '+nf(limiteRiego,limiteRiego<1?2:0)+par().unidad;
 pintarLeyenda();drawWater();drawChart();update();
}
window.cambiarParametro=cambiarParametro;
{const sel=$('#par-vista');if(sel)sel.addEventListener('change',()=>cambiarParametro(sel.value));}

function activo(d){return ['todo','red'].includes(vista)||vista===d.id||(vista==='mar'&&d.id==='maipo')}
// Aporte sobre el fondo inicial del Maipo. Oeste es un eje ilustrativo, no una corriente observada.
const marTonos=['#9966cc','#7041b1','#dc3784','#fa7018','#ad112e'];
const colorMar=v=>v==null?'#667582':v<=0?'#f5f7fc':marTonos[d3.bisectRight([.05,.20,.50,1],v)];
function trazarMar(g,x,y,s,detalle,w,alElegir){
 const largo=15.7*s,h=step*2;
 const layer=g.append('g').attr('class','pluma-mar').attr('transform','translate('+x+' '+y+')');
 const pts=Array.from({length:101},(_,i)=>{const km=i/10,v=R.mar(h,km),t=R.params(km,R.sol.mezcla).lag*3600;
 return {v,x:-km*largo,sy:largo*Math.max(15,Math.sqrt(.0108*t**2.34)/100)/1000}});
 const band=d3.area().x(p=>p.x);
 for(const [j,cut] of [.001,.05,.20,.50,1].entries()){
  const r=p=>p.sy*Math.sqrt(2*Math.max(0,Math.log((p.v||0)/cut)));
  layer.append('path').attr('d',band.y0(p=>-r(p)).y1(p=>r(p))(pts)).attr('fill',marTonos[j]).attr('opacity',.66).attr('pointer-events','none');
 }
 const ancho=detalle?6:9;
 const line=(a,b,col,sw,dash=null)=>layer.append('path').attr('d','M'+a+' 0H'+b).attr('stroke',col).attr('stroke-width',sw).attr('stroke-dasharray',dash).attr('fill','none');
 line(0,-10*largo,'white',ancho+3);
 let i=0;
 while(i<100){let j=i+1;const col=colorMar(pts[i].v);while(j<100&&colorMar(pts[j].v)===col)j++;
 line(pts[i].x,pts[j].x,col,ancho,pts[i].v==null?'3 3':null);i=j}
 const val=v=>v==null?'—':v>0&&v<.001?'< 0,001':nf(v,3);
 function action(a,k){
  a.attr('class','hit-label mar-nodo').attr('data-mar-km',k).attr('tabindex',0).attr('role','button').attr('aria-label',k+' km · '+val(R.mar(h,k))+' mg/L')
   .on('click',e=>{e.stopPropagation();alElegir(k)}).on('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();alElegir(k)}});
 }
 if(!detalle){
  const k=R.sol.mar,v=R.mar(h,k);
  const a=layer.append('g');action(a,k);
  a.append('circle').attr('cx',-k*largo).attr('r',5).attr('fill',colorMar(v)).attr('stroke','white').attr('stroke-width',1.8);
  a.append('path').attr('d','M0 0H'+(-10*largo)).attr('stroke','transparent').attr('stroke-width',22);
  return;
 }
 for(const k of [10,5,2,1]){
  const px=-k*largo,v=R.mar(h,k),sel=k===R.sol.mar;
  const a=layer.append('g').attr('transform','translate('+px+',0)');action(a,k);
  const dy=(k===2||k===10?-1:1)*(w<450?53:61),dx=Math.min(w-x-px-35,Math.max(35-x-px,k===2?-7:k===1?5:0));
  a.append('path').attr('d','M0 0L'+dx+' '+dy).attr('stroke','#343356').attr('stroke-width',1.4);
  a.append('circle').attr('r',sel?8:5.5).attr('stroke','#fff').attr('stroke-width',2.5).attr('fill',colorMar(v));
  a.append('rect').attr('x',dx-31).attr('y',dy-21).attr('width',62).attr('height',42).attr('rx',7).attr('fill',sel?'#232844':'white').attr('stroke',sel?'white':'#65798d').attr('stroke-width',sel?1.8:.8);
  for(const [t,yy] of [[k+' km',-5],[val(v),11]])a.append('text').attr('x',dx).attr('y',dy+yy).attr('text-anchor','middle').style('stroke','none').style('fill',sel?'white':'#172d47').style('font-size','12px').style('font-weight',yy>0?760:550).text(t);
 }
}
window.trazarMar=trazarMar;

function drawWater(){
 pintarCanalesResumen();
 flow.selectAll('path').data(paths[step]).join('path').attr('d',d=>d.d).attr('stroke',d=>d.color).attr('class',d=>'riverflow rio-'+d.id+(activo(d)?'':' secundario'));
 marks.selectAll('.gauge').attr('fill',p=>tone(mnAt(data[step],p.km)));
 marks.selectAll('.escenario-punto').attr('fill',k=>{const v=R.canal(step*2,k);return v==null?'#fff':tone(v)});
 coast.selectAll('*').remove();
 if(!['mar','todo','maipo'].includes(vista))return;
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
 const blocked=(l,t,w,h)=>l<6 || t<5 || l+w>W-5 || t+h>H-4 || avoid.some(([a,b,c,d])=>l<c+3 && l+w>a-3 && t<d+3 && t+h>b-3);
 function label(x,y,name,options,cls='town',size=12,weight=550,action=null){
  boxText.font=weight+' '+size+'px "DM Sans",sans-serif';
  const filled=cls==='origin'||cls==='chosen';
  const w=Math.ceil(boxText.measureText(name).width)+(filled?21:3),h=filled?size+13:size+2;
  for(let [dx,dy,pos='center'] of options){
   const l=Math.round(x+dx-(pos==='left'?0:pos==='right'?w:w/2)), t=Math.round(y+dy-h/2);
   if(blocked(l,t,w,h))continue;
   avoid.push([l,t,l+w,t+h]);
   const g=node(labels,'g',{class:'label-'+cls,transform:'translate('+l+','+t+')'});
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
  }
  if(canal!==m){let padre=canal;for(let j=0;j<8&&padre!==m;j++){padre=D.canales.find(q=>q.codigo_matriz===m.codigo&&q.nombre===padre.origen)||m;destaca(padre,'#9d7eb4',2.9)}}
  destaca(canal,'#713c91',4.4);
  if(m.lon!=null){
   const [tx,ty]=project(base(m));
   node(marks,'rect',{x:tx-6.5,y:ty-6.5,rx:2,width:13,height:13,stroke:'#fff','stroke-width':2,fill:'#602786'});
   label(tx,ty,'Bocatoma',[[12,2,'left'],[-12,0,'right'],[0,24],[0,-25],[15,24,'left']],'keyplace',12,750);
  }
  if(d){
   const [tx,ty]=project(base(d));
   node(marks,'circle',{cx:tx,cy:ty,r:8,stroke:'#683284','stroke-width':3,fill:'white'});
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
 if(vista==='todo'||vista==='maipo')label(mx-78*S,my,'Ver el mar', [[0,-24],[-8,-29,'right'],[0,25],[0,-43]],'keyplace',13,730,()=>window.mostrarZona('PAC'));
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
 if(!origenVista)origenVista=[X,Y];
 const enInicio=Math.abs(zoom-inicioVista)<.001&&Math.hypot(X-origenVista[0],Y-origenVista[1])<2;
 $('#toda-cuenca').hidden=vista==='todo'&&mostrarRed&&enInicio;
 $('#zoomin').disabled=zoom>=9.99;$('#zoomout').disabled=enInicio&&vista==='todo'&&mostrarRed;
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
 if(vista==='todo'||vista==='maipo'){const [u,v]=near(217).xy;xy=[...xy,[u-162,v]]}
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
$('#zoombase').onclick=()=>{ocultarCanal();if(vista==='todo'&&!mostrarRed){mostrarRed=true;menu()}baseLayout(true)};
$('#toda-cuenca').onclick=()=>{if(vista==='todo'){ocultarCanal();mostrarRed=true;menu();baseLayout(true)}else cambiarVista('todo')};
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
 const t=$('#tipMap');t.hidden=false;t.innerHTML='<b>'+p.name+'</b><br>km '+nf(p.km-(elegido()?.de||0),2)+' · '+fmt(mnAt(data[step],p.km))+' mg/L<br>'+(p.obs?'Punto de muestreo':'Solo simulación');
 t.style.left=clip(x-t.offsetWidth/2,6,W-t.offsetWidth-6)+'px';t.style.top=(y<105?y+21:y-t.offsetHeight-19)+'px';
}
function hideTip(){$('#tipMap').hidden=true}
function cambiarVista(id,station=null,limpia=true){
 pause();hideTip();ocultarCanal();detener();
 vista=id;libre=null;enCanal=id==='mar'?'PAC':false;mostrarRed=id==='todo'||id==='mapocho';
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
 libre={id:'libre',km,xy,name:textoKm(km-z.de),water:km<29.39?'Estero San Francisco':km<128.78?'Río Mapocho':'Río Maipo',peak:d3.maxIndex(data,r=>mnAt(r,km))};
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
const tactil=svg.insert('path',()=>cauce.node()).attr('d',riverLine).attr('fill','none').attr('stroke','transparent').attr('stroke-width',18).attr('vector-effect','non-scaling-stroke').attr('class','hit-label');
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
$('#zona-numeros').onclick=e=>{const b=e.target.closest('[data-ubicar]');if(b){pause();seleccionarKm(elegido().de+Number(b.dataset.ubicar))}};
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
document.querySelectorAll('[data-vista]').forEach(b=>b.onclick=()=>b.dataset.vista==='red'?$('[data-tab=regantes]').click():cambiarVista(b.dataset.vista));
$('#volver-final').onclick=()=>go(last);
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
  $('#detalle-tit').textContent=mar?'Aporte estimado en el mar':'Manganeso estimado en el canal';
  R.detalle?.(mar);
  return;
 }
 const p=site(),d=p.obs, t=d?tm(d.t):null;
 $('#pt-river').textContent=vista==='todo'?'Desde Los Bronces':'Desde '+elegido().origen;$('#pt-km').textContent='km '+nf(p.km-elegido().de,2);
 $('#peakObs').textContent=d?fmtMn(d.valor):'Sin dato de la SMA';
 $('#peakSim').textContent=fmtMn(mnAt(data[p.peak],p.km));
 $('#peakSim').title='Ir al '+day(p.peak)+', '+hour(p.peak);
 $('#siteNote').textContent=d?(p.id==='RM-LA'?'Aquí termina la serie de la SMA. ':'')+(PAR==='ph'?'El valor más ácido se midió el ':'El máximo se midió el ')+t.getDate()+' de '+L.MESL[t.getMonth()]+' a las '+d.t.slice(-5)+'.':p.id==='DGA-LA'?'La DGA midió pH, conductividad y caudal. Lo que muestra el mapa es una estimación.':'En este punto no hay muestras del derrame en la serie de la SMA.';
 $('#moreData').innerHTML=(p.id==='DGA-LA'?'Ver lecturas de la DGA':d?'Ver mediciones':'Ver el recorrido estimado')+'<svg class="ico" aria-hidden="true"><use href="#ic-arrow"/></svg>';
 $('#moreData').onclick=()=>{if(p.id==='DGA-LA')return $('.dgajump').click();if(d){const par=$('[data-st=par]');par.value='mn';L.ST.par='mn';L.ST.umb='vida_corto';L.ST.cmppt=p.id;$('[data-st=cmppt]').value=p.id;L.ST.hpar='mn';$('[data-st=hpar]').value='mn'}$('[data-tab='+(d?'medido':'alcance')+']').click()};
 if(p.id==='MAR'){
  $('#siteNote').textContent='Es la concentración estimada en el Maipo antes de que se mezcle con el agua de mar.';
  $('#moreData').innerHTML='Ver el análisis del mar <svg class="ico" aria-hidden="true"><use href="#ic-arrow"/></svg>';
  $('#moreData').onclick=()=>$('#detalle-mar').click();
 }
 if(p.id==='DESC'){$('#siteNote').textContent='En el origen se usa la concentración simulada en Túnel Ortiga, 800 m aguas abajo.'}
 else if(libre){
   $('#siteNote').textContent='El modelo usa las concentraciones de los dos puntos vecinos para estimar la de este lugar.';
  }else if(p.id==='C-ARR'||p.id==='PFA'){
   $('#siteNote').textContent='En las muestras del 4 de diciembre, el Gobierno de Santiago registró '+(p.id==='PFA'?'14,446 mg/L en el Parque de la Familia.':'18,772 mg/L en El Arrayán.')+' La muestra sirve de referencia para este sector.';
   $('#moreData').textContent='Comparar las muestras →';
   $('#moreData').onclick=()=>$('[data-tab=medido]').click()||$('#datos-cruzados').scrollIntoView();
  }
 const root=$('#mini');root.replaceChildren();
 const w=root.clientWidth;if(w<30){cursor=null;return}
 const h=root.clientHeight||145, top=10,bot=h-26,left=32,right=w-6;
 const plot=d3.select(root).append('svg').attr('width',w).attr('height',h).attr('role','img').attr('aria-label',par().nombre+' simulado en '+p.name+', '+(PAR==='ph'?'mínimo ':'máximo ')+fmt(mnAt(data[p.peak],p.km)));
 const x=d3.scaleLinear([0,last],[left,right]),y=d3.scaleLinear([0,d3.max(data,r=>mnAt(r,p.km))],[bot,top]).nice(3);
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
 node(plot,'path',{d:area(data),fill:'url(#fadeMN)'});
 node(plot,'path',{d:line(data),stroke:'#008882','stroke-width':2.1,'stroke-linejoin':'round',fill:'none'});
 const marker=node(plot,'line',{y1:top,y2:bot,stroke:'#213e50','stroke-width':1.3,'stroke-dasharray':'3,3'});
 const dot=node(plot,'circle',{r:5.3,stroke:'white','stroke-width':2});
 cursor=()=>{marker.attr('x1',x(step)).attr('x2',x(step));dot.attr('cx',x(step)).attr('cy',value(data[step])).attr('fill',tone(mnAt(data[step],p.km)))};
 const tooltip=d3.select(root).append('div').attr('class','graph-tip').attr('hidden','');
 const seek=e=>clip(Math.round(x.invert(d3.pointer(e,plot.node())[0])),0,last);
 plot.on('pointermove',e=>{
  const i=seek(e);tooltip.attr('hidden',null).html(day(i)+' · '+hour(i)+'<br><b>'+fmt(mnAt(data[i],p.km))+' mg/L</b>').style('left',clip(x(i)-60,0,w-123)+'px');
  if(e.buttons===1&&e.pointerType==='mouse')go(i);
 }).on('pointerleave',()=>tooltip.attr('hidden','')).on('click',e=>go(seek(e)));
}
function update(){
 window.pasoMapa=step;window.actualizarPlanos?.();
 R.actualizar?.(step*2,enCanal);
 const v=mnAt(data[step],site().km);$('#mn').textContent=fmt(v);
 $('#metric-when').hidden=true;
 const infoRiego=$('#riesgo-mn');
 infoRiego.querySelector('b').textContent=comparacion(v);
 infoRiego.style.setProperty('--color-ref',tone(v));
 const st=$('#santiago-mn');
 st.hidden=!(vista==='todo'||vista==='mapocho');
 if(!st.hidden){
   const cs=data[step].PFA;
   st.style.setProperty('--color-ref',tone(cs));
   st.querySelector('strong').textContent=fmtMn(cs);
   st.querySelector('span').textContent=comparacion(cs);
 }
 if(fluvial()&&current==='PFA'){
   const msg=$('#siteNote');
   if(!msg.dataset.originalPfa)msg.dataset.originalPfa=msg.textContent;
   msg.textContent=data[step].t.startsWith('2026-12-22')?'El valor de Santiago es una simulación. No hay una medición local de manganeso para el 22 de diciembre en esta serie.':msg.dataset.originalPfa;
 }
 $('#mn').style.setProperty('--valuecolor',tone(v));
 $('#mp-time').innerHTML='<b>'+day(step)+' 2026</b><span>'+hour(step)+' h</span>';
 $('#mp-time').dateTime=data[step].t;
 ajustarReloj();informar();$('#volver-final').disabled=step===last;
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
R.hora=h=>go(Math.round(h/2));
dash.draw('mapa',()=>{pintarLeyenda();baseLayout()});
new ResizeObserver(()=>baseLayout()).observe(c);
new ResizeObserver(()=>{if($('#mini').clientWidth){drawChart();update()}}).observe($('#mini'));
document.fonts.ready.then(()=>{if(W)paint()});
const info={
 promedio:['Cómo leer las estimaciones','Ríos. El promedio representa la concentración media a lo largo del tramo a la hora elegida. Cada kilómetro pesa lo mismo. Se integra la curva que une los puntos del modelo en escala logarítmica. El primer valor se prolonga desde el km 0,8 hasta el origen. El mínimo y el máximo se refieren al mismo momento.','Canales. Se supone una captación continua. Se divide la distancia desde la toma por la velocidad estimada para el canal y se busca la concentración que tenía el río cuando habría entrado esa agua. El cálculo omite pérdidas y mezclas. No permite saber qué pasó con el agua retenida tras un cierre.','Mar. Se estima el aporte adicional del Maipo después de la mezcla, en función del tiempo de viaje, la profundidad y la velocidad de la corriente. No hay una medición en el océano.'],
 leyenda:['Cómo leer el mapa','La NCh 1333 fija un máximo de 0,20 mg/L de manganeso para el agua de riego. El azul representa valores de hasta 0,20 mg/L. Desde el amarillo hasta el rojo oscuro, todos los tramos superan esa referencia. Los demás cortes solo permiten distinguir concentraciones en el mapa.','La línea continua muestra el manganeso total simulado en el río a la hora elegida. El color no indica el pH ni permite determinar si el agua es potable o apta para riego.','Las líneas punteadas representan canales. En el resumen, su color supone que la captación siguió abierta. El violeta indica que no hay estimación. En la simulación local de Canales, los porcentajes tienen su propia escala.'],
 simulacion:['Manganeso estimado','Cada dos horas, el modelo estima la concentración de manganeso total en 13 puntos del río. Para los tramos intermedios usa los valores de los puntos vecinos.','Elige una fecha en la curva para ver el mapa de ese momento. Si seleccionas el máximo simulado, verás cuándo se alcanzó. El máximo medido corresponde a una muestra de laboratorio y puede ser de otra fecha.','El balance de la empresa llega hasta las 14:00 del 20 de diciembre. El modelo estima cuánto se vertió desde esa hora hasta las 23:51, cuando la empresa dice que cesó la descarga. El mapa sigue el recorrido del manganeso hasta las 06:00 del 22 de diciembre.'],
 alcance:['¿Cómo se mide la distancia?','El modelo identifica el punto más alejado de la descarga donde la concentración estimada supera los 0,53 mg/L a la hora elegida. La distancia sigue el curso del río.','El cálculo se basa en 13 puntos. La concentración en algunos de ellos ya podía superar los 0,53 mg/L antes del derrame. Esa distancia no permite determinar con exactitud hasta dónde llegó la descarga.']
};
for(const b of document.querySelectorAll('[data-info]'))b.onclick=()=>{
 pause();const key=b.dataset.info,[head,...body]=info[key];$('#info-title').textContent=head;
 $('#info-text').innerHTML=body.map((t,i)=>'<p>'+t+'</p>'+(key==='leyenda'&&i===0?['≤ 0,20','> 0,20 – 0,40','> 0,40 – 1','> 1 – 10','> 10'].map((text,j)=>'<div class="bin"><i style="background:'+colors[j]+'"></i>'+text+' mg/L</div>').join(''):'')).join('');
 $('#explain').showModal();
};
$('#close').onclick=()=>$('#explain').close();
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
