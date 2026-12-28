// Cuenca y continuidad según la malla derivada de HydroRIVERS v1 (Lehner y Grill, 2013).
// Se conserva el eje del caso de estudio para la salida del Mapocho por el Maipo.
(function(root){
'use strict';
function route(T,network,local,lines,key,origin,station){
 if(!origin)return null;
 const {graph,lookup}=network;
 function make(points,end,gap,source){
  const path=[];let s=0;
  for(const p of points){
   if(path.length){const d=T.km(path.at(-1).p,p);if(d<1e-6)continue;s+=d}
   path.push({p,s});
  }
  return path.length>1?{path,end,gap,source,length:s}:null;
 }
 const metro=['Estero San Francisco','Río Mapocho','Río Maipo'].includes(key);
 if(metro&&local.length){
  const axis=local.map(p=>[p.lon,p.lat]),hit=T.locate(origin,[axis]);
  if(hit&&hit.d<1.15){
   const path=make([origin,hit.foot,...axis.slice(hit.i)],'sea',hit.d,'Mapocho–Maipo');
   if(path)return path;
  }
 }
 const decode=row=>row[2].map(([x,y])=>[x/1e4,y/1e4]);
 const cerca=[];
 for(const j of lookup[station||key]||[]){
  const row=graph[j],line=decode(row),hit=T.locate(origin,[line]);
  if(!hit||hit.d>(station ? 0.6 : 1.15))continue;
  cerca.push({line,hit,rank:hit.d-.052*Math.min(4,Math.log10(1+row[1])),j});
 }
 cerca.sort((a,b)=>a.rank-b.rank);
 // Sigue los enlaces aguas abajo desde un tramo de la red hasta su salida.
 function seguir({line,hit,j}){
  const coords=[origin,hit.foot,...line.slice(hit.i)];
  let next=graph[j][0];const seen=new Set([j]);
  while(next>=0&&!seen.has(next)){
   seen.add(next);
   const row=graph[next],part=decode(row);
   if(T.km(coords.at(-1),part[0])>.025){next=-2;break}
   coords.push(...part.slice(1));next=row[0]
  }
  return {coords,next};
 }
 // Cuántos km acompaña la ruta al trazado MOP del río elegido (a menos de 1 km), con tope de 5 km. En cabeceras hay
 // tramos de la red muy cercanos que pertenecen a otra cuenca: el más próximo al punto no siempre es el río elegido.
 function apego(coords){
  let s=0;
  for(let i=1;i<coords.length&&s<5;i++){const d=T.km(coords[i-1],coords[i]);if(T.locate(coords[i],lines).d>1)break;s+=d}
  return s;
 }
 let best=cerca[0],via=best&&seguir(best),mejor=null;
 if(best&&lines?.length&&!station){
  mejor=apego(via.coords);
  for(let i=1;i<cerca.length&&mejor<5;i++){const v=seguir(cerca[i]),a=apego(v.coords);if(a>mejor+.5){best=cerca[i];via=v;mejor=a}}
 }
 if(best){
  const {hit}=best,{coords,next}=via;
  const path=make(coords,next===-3?'sea':next===-1?'inland':'partial',hit.d,'HydroRIVERS');
  // Si la ruta deja el río elegido antes de 1 km y al trazado le quedan 3 km o más, la app lo advierte junto al resultado.
  if(path)return {...path,aparta:mejor!=null&&mejor<1&&(T.routes(lines,origin)[0]?.at(-1).s||0)>=3?mejor:null};
 }
 // Sin ruta en HydroRIVERS queda solo el trazado del MOP, que no trae sentido de escurrimiento. Se toma la ruta que
 // termina en el extremo más occidental (hacia el Pacífico): la más larga puede ir río arriba.
 const path=T.routes(lines,origin)[0];
 return path?{path,end:'partial',gap:null,source:'MOP',length:path.at(-1).s}:null;
}
root.Drainage={route};
})(typeof window==='undefined'?module.exports:window);
