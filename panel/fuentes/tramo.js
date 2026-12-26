// Geometría de referencia para el escenario nacional. Coordenadas [longitud, latitud].
(function(root){
'use strict';
const rad=Math.PI/180;
function km(a,b){
 const h=Math.sin((a[1]-b[1])*rad/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((a[0]-b[0])*rad/2)**2;
 return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
}
const lerp=(a,b,f)=>[a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])];
function locate(p,lines){
 let best=Infinity,hit=null;
 const c=Math.cos(p[1]*rad);
 for(const l of lines)for(let i=1;i<l.length;i++){
  const a=l[i-1],b=l[i],x=(p[0]-a[0])*c,y=p[1]-a[1],dx=(b[0]-a[0])*c,dy=b[1]-a[1];
  const f=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy||1)));
  const d=(x-f*dx)**2+(y-f*dy)**2;
  if(d<best){best=d;hit={l,i,foot:lerp(a,b,f)}}
 }
 if(hit)hit.d=km(p,hit.foot);
 return hit;
}
function nearby(sites,lines,point,radius){
 let west=180,east=-180,south=90,north=-90;
 if(lines)for(const l of lines)for(const [x,y] of l){
  west=Math.min(west,x);east=Math.max(east,x);south=Math.min(south,y);north=Math.max(north,y)
 }
 const rows=[];
 for(const site of sites){
  const p=[site[6],site[7]];
  // Cota conservadora para Chile continental. Limita el trabajo antes de proyectar.
  if(lines&&(p[0]<west-radius/55||p[0]>east+radius/55||p[1]<south-radius/110||p[1]>north+radius/110))continue;
  const hit=lines?locate(p,lines):{d:point?km(p,point):null,foot:point};
  if(hit&&(hit.d==null||hit.d<=radius))rows.push({site,d:hit.d,foot:hit.foot})
 }
 return rows.sort((a,b)=>a.d-b.d||a.site[1].localeCompare(b.site[1],'es'));
}
// Construye un único recorrido sobre aristas realmente contiguas.
// Los arcos no tienen dirección hidrológica. La orientación es un supuesto editable.
function routes(lines,p){
 if(!lines||!p)return [];
 const hit=locate(p,lines);if(!hit)return [];
 const nodes=new Map();
 function node(q){
  const key=q.join(',');
  if(!nodes.has(key))nodes.set(key,{p:q,edges:new Map(),d:Infinity});
  return nodes.get(key)
 }
 function join(a,b){
  if(a===b)return;
  const d=km(a.p,b.p);a.edges.set(b,d);b.edges.set(a,d);
 }
 const left=node(hit.l[hit.i-1]),right=node(hit.l[hit.i]);
 const start=km(left.p,hit.foot)<.0001?left:km(right.p,hit.foot)<.0001?right:node(hit.foot);
 for(const l of lines)for(let i=1;i<l.length;i++){
  const a=node(l[i-1]),b=node(l[i]);
  if((a===left&&b===right)||(a===right&&b===left)){join(a,start);join(start,b)}
  else join(a,b);
 }
 start.d=0;
 const queue=[start],reachable=[];
 while(queue.length){
  queue.sort((a,b)=>b.d-a.d);
  const a=queue.pop();if(a.done)continue;a.done=true;
  if(a!==start)reachable.push(a);
  for(const [b,s] of a.edges){
   if(b.d>a.d+s){b.d=a.d+s;b.prev=a;b.first=a===start?b:a.first;queue.push(b)}
  }
 }
 if(!reachable.length)return [];
 const ends=reachable.filter(n=>n.edges.size===1);
 const western=(ends.length?ends:reachable).reduce((a,b)=>a.p[0]<b.p[0]||a.p[0]===b.p[0]&&a.d>b.d?a:b);
 const opposite=reachable.filter(n=>n.first!==western.first).sort((a,b)=>b.d-a.d)[0];
 return [western,opposite].filter(Boolean).map(end=>{
  const path=[];for(let a=end;a;a=a.prev)path.push({p:a.p,s:a.d});
  return path.reverse()
 });
}
function at(path,s){
 if(s<=0)return path[0].p;
 if(s>=path.at(-1).s)return path.at(-1).p;
 let i=0,j=path.length-1;
 while(j-i>1){const mid=(i+j)>>1;if(path[mid].s<s)i=mid;else j=mid}
 return lerp(path[i].p,path[j].p,(s-path[i].s)/(path[j].s-path[i].s));
}
function pieces(path,max,n=160){
 if(!path?.length)return [];
 const len=Math.min(max,path.at(-1).s),out=[];
 let j=1;
 for(let i=0;i<n;i++){
  const a=i*len/n,b=(i+1)*len/n,pts=[at(path,a)];
  while(j<path.length&&path[j].s<b){if(path[j].s>a)pts.push(path[j].p);j++}
  pts.push(at(path,b));out.push({pts,s:(a+b)/2});
 }
 return out;
}
// Una entrada inicial reproducible en una línea larga, sin atravesar vacíos.
function reference(lines){
 let best=0,base=lines[0];
 for(const row of lines){
  let d=0;for(let i=1;i<row.length;i++)d+=km(row[i-1],row[i]);
  if(d>best){base=row;best=d}
 }
 const options=routes(lines,base[Math.floor(base.length/2)]);
 const path=options.sort((a,b)=>b.at(-1).s-a.at(-1).s)[0];
 return path?at(path,path.at(-1).s*.42):base[0];
}
root.Tramo={reference,km,locate,nearby,routes,at,pieces};
})(typeof window==='undefined'?module.exports:window);
