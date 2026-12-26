// Escenario de sensibilidad para transporte por río y por el canal de riego más cercano.
// distancias en m, tiempos del acuífero en días, tiempos hidráulicos en h.
(function(root){
'use strict';
function network(D,profiles,T){
 const canals=new Map(D.canales.map(c=>[c.codigo,c]));
 const speeds=new Map(D.simulaciones_canales.map(c=>[c.codigo,c.velocidad_m_s]));
 const routed=new Set(D.destinos_riego.map(c=>c.codigo));
 const reaches=[];
 for(const c of D.canales){
  const main=canals.get(c.codigo_matriz),speed=speeds.get(c.codigo);
  if(!routed.has(c.codigo)||!Number.isFinite(main?.km_rio)||!(speed>0))continue;
  c.trazos.forEach((line,i)=>{
   const legs=profiles[c.codigo]?.[i];
   if(!legs||legs.length<2||line.length<2)return;
   const lengths=[0];
   for(let j=1;j<line.length;j++)lengths.push(lengths[j-1]+T.km(line[j-1],line[j]));
   if(lengths.at(-1)>0)reaches.push({line,lengths,legs,c,main,speed});
  });
 }
 const cache=new Map();
 function nearest(w){
  if(cache.has(w.id))return cache.get(w.id);
  let best=null;
  for(const {line,lengths,legs,c,main,speed} of reaches){
   const hit=T.locate([w.lon,w.lat],[line]);
   if(!hit||best&&hit.d*1000>=best.dist)continue;
   const len=lengths.at(-1);
   const f=Math.min(1,(lengths[hit.i-1]+T.km(line[hit.i-1],hit.foot))/len);
   let j=1;while(j<legs.length-1&&legs[j][0]<=f)j++;
   const a=legs[j-1],b=legs[j];
   // Mismo perfil de distancias desde la toma que usa el mapa de riego.
   const km=Math.max(0,Math.min(a[1]+(f-a[0])*len,b[1]+(b[0]-f)*len));
   if(!Number.isFinite(km))continue;
   const cut='2026-12-19';
   const cutoff=cut?D.pluma.find(r=>r.t===cut+'T12:00')?.h:null;
   best={code:c.codigo,name:c.nombre,main:main.nombre,intake:main.km_rio,km,lag:km/3.6/speed,dist:hit.d*1000,foot:hit.foot,cut,cutoff};
  }
  cache.set(w.id,best);return best;
 }
 return {nearest,count:new Set(reaches.map(r=>r.c.codigo)).size}
}
function shifted(src,hours,closure){
 const lag=hours/24,stop=Math.min(src.at(-1)[0],closure==null?Infinity:closure/24);
 if(stop<=0)return [[0,0],[lag+src.at(-1)[0],0]];
 const rows=src.filter(([d])=>d<stop).map(([d,v])=>[d+lag,v]);
 rows.push([stop+lag,0]);return rows;
}
function combine(P,p,dist,src,link,via){
 const river=P.profile(dist,src,p);
 // Fracción de mezcla hipotética, sin inferir un caudal real de infiltración.
 const upper=link&&via?Math.min(p.mix,1-p.mix):0;
 const canal=upper>0?P.profile(link.dist,via,{...p,mix:upper}):null;
 function read(m,t){
  if(!m||t<=0)return 0;
  if(m.travel>t&&(m.travel-t)*m.v>54*Math.sqrt(m.D*t))return 0;
  return m.at(t)
 }
 function parts(t){
  const r=read(river,t),c=read(canal,t)/2;
  return {river:r,canal:c,total:r+c,high:r+2*c}
 }
 return {...river,river,canal,upper,parts,at:t=>parts(t).total};
}
root.Recarga={network,shifted,combine};
})(typeof window==='undefined'?module.exports:window);
