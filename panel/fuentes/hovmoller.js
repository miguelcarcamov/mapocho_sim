// Diagrama km–tiempo (Hovmöller) del parámetro del mapa (#15). Cada columna es una hora de la simulación y cada fila
// un km del río, desde la descarga hacia el mar: el color es el mismo del mapa, así que un pulso se ve como una franja
// inclinada (su pendiente es la velocidad) que se aclara al diluirse. Encima van los puntos de control, las mediciones
// de la SMA con su color medido y una línea en la hora del reloj. Un clic lleva el mapa a esa hora. Vive en la subpestaña
// «Diagrama km–tiempo» de la metodología; su selector de parámetro maneja el del mapa.
(function(){
const M=window.mapaRio,caja=document.querySelector('#hovmoller');
if(!M||!caja)return;
const trc=(es,en,pt)=>({es,en,pt})[document.documentElement.lang.slice(0,2)]||es;
const KM_MAX=M.puntos.at(-1).km,DKM=.5,FILAS=Math.ceil(KM_MAX/DKM)+1;
// puntos que se rotulan en el eje (los demás quedan como líneas finas)
const ROTULOS=new Set(['SF-VTO','RM-LA','DGA-LA','PFA','MAI','MAR']);
const lienzo=document.createElement('canvas'),svg=d3.select(caja).append('svg').attr('class','hov-svg');
caja.prepend(lienzo);
let dibujado=null,ancho=0,x=null,y=null,M0={l:118,r:12,t:10,b:30};

function horaDe(t){return (Date.parse(t+'Z')-Date.parse(M.datos()[0].t+'Z'))/3600000}
function celdas(){
 // una imagen de (horas × filas de km): se calcula una vez por parámetro
 const datos=M.datos(),n=datos.length,img=new ImageData(n,FILAS);
 for(let i=0;i<n;i++)for(let j=0;j<FILAS;j++){
  const v=M.valor(datos[i].h,Math.min(KM_MAX,j*DKM)),c=d3.rgb(M.tono(v)),o=4*(j*n+i);
  img.data[o]=c.r;img.data[o+1]=c.g;img.data[o+2]=c.b;img.data[o+3]=255;
 }
 return img;
}
let cache={};
function dibujar(){
 const par=M.par();ancho=caja.clientWidth;if(!ancho)return;
 const movil=ancho<560,alto=movil?300:380;M0.l=movil?92:132;
 caja.style.height=alto+'px';
 const W=ancho-M0.l-M0.r,H=alto-M0.t-M0.b,datos=M.datos(),n=datos.length;
 x=d3.scaleLinear([0,n-1],[M0.l,M0.l+W]);y=d3.scaleLinear([0,KM_MAX],[M0.t,M0.t+H]);
 const img=cache[par]??=celdas();
 const dpr=window.devicePixelRatio||1;
 lienzo.width=Math.round(ancho*dpr);lienzo.height=Math.round(alto*dpr);lienzo.style.width=ancho+'px';lienzo.style.height=alto+'px';
 const g=lienzo.getContext('2d'),tmp=document.createElement('canvas');tmp.width=img.width;tmp.height=img.height;tmp.getContext('2d').putImageData(img,0,0);
 g.setTransform(dpr,0,0,dpr,0,0);g.imageSmoothingEnabled=true;g.clearRect(0,0,ancho,alto);
 g.drawImage(tmp,0,0,img.width,img.height,M0.l,M0.t,W,H*(FILAS-1)*DKM/KM_MAX+H*DKM/KM_MAX);
 svg.attr('width',ancho).attr('height',alto).attr('viewBox',[0,0,ancho,alto]).selectAll('*').remove();
 // puntos de control
 const pts=svg.append('g').attr('class','hov-puntos');let abajo=-99;
 for(const p of M.puntos){
  const yy=y(p.km),rot=ROTULOS.has(p.id);
  pts.append('line').attr('x1',M0.l).attr('x2',M0.l+W).attr('y1',yy).attr('y2',yy).attr('stroke','#fff').attr('stroke-opacity',rot?.75:.35).attr('stroke-width',rot?1:.6).attr('stroke-dasharray',rot?null:'3 3');
  // Dos puntos muy cercanos (Junta Molina y Los Almendros) dejan 13 px entre sus rótulos para que no se tapen.
  if(rot)pts.append('text').attr('x',M0.l-6).attr('y',abajo=Math.max(yy,abajo+13)).attr('dy','.32em').attr('text-anchor','end').text(movil?p.name.replace(' · mar','').split(' ').slice(-1)[0]:p.name.replace(' · mar',''));
 }
 // eje de fechas: un rótulo cada 5 días
 const ejeX=svg.append('g').attr('class','hov-eje').attr('transform','translate(0,'+(M0.t+H)+')');
 const lang=document.documentElement.lang||'es';
 datos.forEach((r,i)=>{if(r.t.endsWith('T00:00')&&(+r.t.slice(8,10))%5===0){
  ejeX.append('line').attr('x1',x(i)).attr('x2',x(i)).attr('y2',5).attr('stroke','#526d7a');
  ejeX.append('text').attr('x',x(i)).attr('y',18).attr('text-anchor','middle').text(new Date(r.t+'Z').toLocaleDateString(lang,{day:'numeric',month:'short',timeZone:'UTC'}));
 }});
 svg.append('text').attr('class','hov-titulo-eje').attr('x',2).attr('y',M0.t+H/2).attr('transform','rotate(-90 2 '+(M0.t+H/2)+')').attr('text-anchor','middle').attr('dy','.7em').text(trc('km desde la descarga','km from the discharge','km desde a descarga'));
 // mediciones de laboratorio de la SMA (círculos), con su color medido
 const km=new Map(M.puntos.map(p=>[p.id,p.km]));
 const med=(par==='ph'?Object.entries(window.lecturasPH||{}).flatMap(([id,s])=>s.map(r=>({punto:id,t:r.t,valor:r.valor}))):M.mediciones().filter(r=>r.param===par))
  .filter(r=>km.has(r.punto)&&Number.isFinite(r.valor)).map(r=>({...r,i:horaDe(r.t)})).filter(r=>r.i>=0&&r.i<=n-1);
 svg.append('g').selectAll('circle').data(med).join('circle').attr('class','hov-med').attr('cx',r=>x(r.i)).attr('cy',r=>y(km.get(r.punto))).attr('r',movil?2.8:3.8).attr('fill',r=>M.tono(r.valor))
  .append('title').text(r=>M.puntos.find(p=>p.id===r.punto).name+' · '+r.t.replace('T',' ')+' · '+(par==='ph'?r.valor.toFixed(2):r.valor.toLocaleString(lang,{maximumSignificantDigits:3})+' '+M.unidad().trim()));
 // muestras del Laboratorio Ambiental DGA en el cauce principal (cuadrados), con el mismo color del mapa
 const dgaV=v=>{if(v==null||v===''||String(v).includes('<'))return null;const n=+String(v).replace(/\./g,'').replace(',','.');return Number.isFinite(n)?n:null};
 const dga=((window.__DATOS||{}).muestras_dga||[]).filter(r=>r.punto&&km.has(r.punto)).map(r=>({...r,valor:dgaV(r[par])})).filter(r=>r.valor!=null)
  .map(r=>({...r,i:horaDe(r.t)})).filter(r=>r.i>=0&&r.i<=n-1),lado=movil?5.5:7.5;
 svg.append('g').selectAll('rect').data(dga).join('rect').attr('class','hov-med hov-dga').attr('x',r=>x(r.i)-lado/2).attr('y',r=>y(km.get(r.punto))-lado/2).attr('width',lado).attr('height',lado).attr('fill',r=>M.tono(r.valor))
  .append('title').text(r=>'DGA '+r.informe+' · '+M.puntos.find(p=>p.id===r.punto).name+' · '+r.t.replace('T',' ')+' · '+(par==='ph'?r.valor.toFixed(2):r.valor.toLocaleString(lang,{maximumSignificantDigits:3})+' '+M.unidad().trim()));
 // hora del reloj
 svg.append('line').attr('class','hov-ahora').attr('y1',M0.t).attr('y2',M0.t+H);
 svg.append('rect').attr('class','hov-zona').attr('x',M0.l).attr('y',M0.t).attr('width',W).attr('height',H).attr('fill','transparent').style('cursor','crosshair')
  .on('click',ev=>M.ir(Math.round(x.invert(d3.pointer(ev)[0]))))
  .on('mousemove',ev=>{const [px,py]=d3.pointer(ev),i=Math.round(x.invert(px)),k=y.invert(py),v=M.valor(datos[i].h,k);
   pista.hidden=false;pista.style.left=Math.min(px+12,ancho-190)+'px';pista.style.top=(py+12)+'px';
   pista.textContent=new Date(datos[i].t+'Z').toLocaleString(lang,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' · km '+k.toFixed(1)+' · '+(v==null?trc('Sin dato','No data','Sem dado'):par==='ph'?v.toFixed(2):v.toLocaleString(lang,{maximumSignificantDigits:3})+' '+M.unidad().trim())})
  .on('mouseleave',()=>{pista.hidden=true});
 dibujado=par;marcar(M.paso());leyenda(par);
 const sel=document.querySelector('#hov-par');if(sel)sel.value=par;
}
function leyenda(par){
 const E=window.ESCALA,div=document.querySelector('#hov-leyenda');if(!div)return;
 const nombre=document.querySelector('#hov-par option[value="'+par+'"]')?.textContent||par,u=M.unidad().trim();
 div.innerHTML='<div class="franja-mn"><div><b>'+nombre+(u?' ('+u+')':'')+'</b></div><div class="barra-mn"><span style="background:'+E.gradiente(par)+'"></span></div><div class="cortes-cont">'+
  E.marcas(par).map(m=>'<span style="left:'+(m.f*100).toFixed(1)+'%">'+m.t+'</span>').join('')+'</div></div>';
}
const pista=document.createElement('div');pista.className='hov-pista';pista.hidden=true;caja.append(pista);
function marcar(i){if(!x)return;svg.select('.hov-ahora').attr('x1',x(i)).attr('x2',x(i))}
// se dibuja cuando el bloque se ve por primera vez; después sigue al reloj y al parámetro del mapa
const visto=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&dibujado==null)dibujar()});visto.observe(caja);
// también al pasar de oculto (ancho 0) a visible, y cuando cambia el ancho
let ultimo=0;new ResizeObserver(()=>{const w=caja.clientWidth;if(w&&(dibujado==null||Math.abs(w-ultimo)>4)){ultimo=w;dibujar()}}).observe(caja);
window.diagramaKmT={hora(i){if(dibujado==null)return;if(M.par()!==dibujado)dibujar();else marcar(i)},dibujar};
document.querySelector('#idioma')?.addEventListener('change',()=>{if(dibujado!=null)requestAnimationFrame(dibujar)});
// el selector del diagrama cambia el parámetro del mapa, y el mapa avisa de vuelta (diagramaKmT.hora)
document.querySelector('#hov-par')?.addEventListener('change',e=>{const s=document.querySelector('#par-vista');s.value=e.target.value;s.dispatchEvent(new Event('change'));requestAnimationFrame(()=>{if(M.par()!==dibujado)dibujar()})});
})();
