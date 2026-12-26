// El mar frente al Maipo (#63): nuestra deriva (OpenDrift, scripts/mar/) ponderada con el conjunto calibrado.
// Los datos llegan en window.__MAR (data/mar/campos.json) y window.__COSTA (data/mar/costa.json).
(()=>{
'use strict';
const D=window.__DATOS, R=window.Rutas, $=k=>document.querySelector(k),short=()=>document.documentElement.lang.split('-')[0];
const t=(es,en,pt)=>({es,en,pt})[short()]||es;
const f=(x,n=1)=>x==null?'—':Number(x).toLocaleString(short()==='en'?'en-US':'es-CL',{minimumFractionDigits:n,maximumFractionDigits:n});
const fecha=s=>+s.slice(8,10)+' '+(s.slice(5,7)==='11'?t('nov','Nov','nov'):t('dic','Dec','dez'))+' · '+s.slice(11,16);
const MAR=window.__MAR, costa=(window.__COSTA||{puntos:[]}).puntos;
const t0Mar=Date.parse(MAR.t0_local.slice(0,16)+'Z'),NV=MAR.niveles_por_decada||20;
const horaDe=th=>new Date(t0Mar+th*36e5).toISOString().slice(0,16).replace('T',' ');
// Una fila por hora de salida de la deriva; los valores por especie se leen del balance.
const NT=MAR.especies.mn.balance.disuelto_t.p50.length;
const filas=Array.from({length:NT},(_,j)=>({hora:horaDe(j)}));
const times=filas.map(d=>d.hora);
const paso=fecha=>d3.bisectRight(times,fecha.replace('T',' '))-1;
const indice=k=>paso(D.pluma[k].t);
const fueraDeDeriva=hora=>hora.replace('T',' ').slice(0,16)>times[NT-1];
const ultimoBalance=()=>t('Balance hasta el ','Balance through ','Balanço até ')+fecha(times[NT-1]);
const ultimoMapa=()=>t('Último mapa marino','Latest marine map','Último mapa marinho');

// --- Campos por especie -------------------------------------------------------------------------
// Bandas del conjunto calibrado: OpenDrift con corrientes de HYCOM y de Mercator SMOC (las dos dentro del
// conjunto) y viento de Open-Meteo. Cada especie con las décadas del mar ancladas a su límite de riego
// (escala.js, mar_<especie>).
const ESPS=['mn','cu','zn','cd','ni','so4'].filter(e=>MAR.especies[e]);
const NOMBRES={mn:['Manganeso','Manganese','Manganês'],cu:['Cobre','Copper','Cobre'],zn:['Zinc','Zinc','Zinco'],cd:['Cadmio','Cadmium','Cádmio'],ni:['Níquel','Nickel','Níquel'],so4:['Sulfato','Sulfate','Sulfato']};
const capaSel={esp:'mn',q:1};
const nombreEsp=e=>t(...NOMBRES[e]);
const GRID_MAR={lon0:MAR.malla.lon0,lat0:MAR.malla.lat0,dlon:MAR.malla.celda,dlat:MAR.malla.celda};
const tablaMar=new Map();
function tablaDe(esp){
 if(!tablaMar.has(esp)){const d=window.ESCALA.dominio('mar_'+esp),a=Math.log10(d.min),b=Math.log10(d.max);
  tablaMar.set(esp,{a,b,table:Array.from({length:1001},(_,j)=>d3.rgb(window.ESCALA.color('mar_'+esp,10**(a+(b-a)*j/1000))))})}
 return tablaMar.get(esp)}
const capaCache=new Map();
const TABLA_PROB={table:Array.from({length:1001},(_,j)=>d3.rgb(window.ESCALA.color('prob',j/1000)))};
function propiaEn(i){
 const fila=filas[i],vacio=Object.assign([],{grid:GRID_MAR,key:'mar|vacío'});
 if(!fila)return vacio;
 const mapas=MAR.especies[capaSel.esp].mapas,paso=mapas.length>1?mapas[1].t_h-mapas[0].t_h:3;
 const th=(Date.parse(fila.hora.replace(' ','T')+'Z')-t0Mar)/36e5,k=Math.floor((th-mapas[0].t_h)/paso+1e-6);
 if(k<0||k>=mapas.length)return vacio;
 const key=capaSel.esp+'|'+capaSel.q+'|'+k;
 if(capaCache.has(key))return capaCache.get(key);
 const c=mapas[k].c,nl=MAR.malla.nlon,v=[],q=capaSel.q,prob=q===2;
 const tb=prob?TABLA_PROB:tablaDe(capaSel.esp);
 // Mediana: bajo el mínimo de la escala la celda queda transparente (si no, el piso del conjunto pinta todo el
 // mar). Probabilidad: las celdas en 0 % no se dibujan.
 const piso=prob?1:tb.a*NV;
 let cel=0;for(let j=0;j<c.length;j+=3){cel=MAR.celdas_delta?cel+c[j]:c[j];if(c[j+q]>=piso)v.push([Math.floor(cel/nl),cel%nl,c[j+q]])}
 Object.assign(v,{grid:GRID_MAR,key,t_h:mapas[k].t_h,table:tb.table,
  toIdx:prob?(P=>P*10):(L=>(L/NV-tb.a)/(tb.b-tb.a)*1000),
  valor:prob?(z=>z[2]/100):(z=>10**(z[2]/NV)),
  texto:prob?(z=>z[2]+' % '+t('de los miembros sobre el límite','of members above the limit','dos membros acima do limite')):(z=>{const x=10**(z[2]/NV);return '≈ '+f(x,x<1e-3?6:x<.01?4:x<10?3:0)+' mg/L'})});
 if(capaCache.size>80)capaCache.delete(capaCache.keys().next().value);
 capaCache.set(key,v);return v}
const finMar=()=>{const m=MAR.especies.mn.mapas,d=new Date(t0Mar+m[m.length-1].t_h*36e5);
 return d.getUTCDate()+' '+(d.getUTCMonth()===10?t('nov','Nov','nov'):t('dic','Dec','dez'))};
const xy=([a,b],g=GRID_MAR)=>[g.lon0+b*g.dlon,g.lat0+a*g.dlat];
// Balance por especie y hora (p05/p50/p95), para la ficha, el gráfico y el CSV.
const BAL=e=>MAR.especies[e].balance;
const fila=(i,e=capaSel.esp)=>{if(i<0||i>=NT)return null;const b=BAL(e),o={};for(const k in b)o[k]=[b[k].p05[i],b[k].p50[i],b[k].p95[i]];return o};
D.balance_litoral=filas.map((r,i)=>{const o={hora:r.hora,c_max_mgL:MAR.especies.mn.max_mg_L.p50[i]};
 for(const e of ESPS){const b=BAL(e);for(const k in b)o[e+'_'+k+'_p50']=b[k].p50[i];o[e+'_disuelto_t_p05']=b.disuelto_t.p05[i];o[e+'_disuelto_t_p95']=b.disuelto_t.p95[i]}
 return o});
D.fuente_litoral=[{modelo:'OpenDrift (OceanDrift)',corrientes:MAR.corrientes.join(' + '),viento:'Open-Meteo',miembros:MAR.miembros,variantes:MAR.variantes.join(' '),espesor_m:MAR.espesor_m.join('–'),t0_local:MAR.t0_local}];
const fondoMar=e=>MAR.especies[e].fondo_mar_mg_L||0;
const sinLimite=e=>fondoMar(e)>=MAR.especies[e].limite_riego_mg_L;   // SO₄: el mar ya trae ~2,8 g/L
const notaFondo=e=>t('El agua de mar ya tiene ≈ ','Seawater already holds ≈ ','A água do mar já tem ≈ ')+f(fondoMar(e),0)+' mg/L '+t('de ','of ','de ')+nombreEsp(e).toLowerCase()+' (Millero et al., 2008)'+t(', más que el límite de riego (',', more than the irrigation limit (',', mais que o limite de irrigação (')+limTxt(MAR.especies[e].limite_riego_mg_L)+' mg/L)'+t('. El mapa muestra solo el exceso que aporta el río; no se calcula la probabilidad de superar el límite.','. The map shows only the excess added by the river; the probability of exceeding the limit is not computed.','. O mapa mostra só o excesso trazido pelo rio; a probabilidade de superar o limite não é calculada.');
const escalaMar=()=>capaSel.q===2?'prob':'mar_'+capaSel.esp;
const labels=()=>{const E=window.ESCALA,P=escalaMar();
 const lim=P==='mar_'+capaSel.esp&&sinLimite(capaSel.esp)?null:E.dominio(P).limite;
 return '<div class="barra-mn"><span style="background:'+E.gradiente(P)+'"></span>'+
  (lim?'<i style="left:'+(100*E.fraccion(P,lim)).toFixed(1)+'%"></i>':'')+'</div>'+
  '<div class="cortes-cont">'+E.marcas(P).map(m=>'<span style="left:'+(m.f*100).toFixed(1)+
  '%">'+m.t+'</span>').join('')+'</div>';};
const aviso=()=>t('Simulación sin mediciones locales en el mar. Las celdas no confirman contaminación en una playa.','Simulation without local sea samples. Cells cannot establish contamination at a beach.','Simulação sem medições locais no mar. As células não confirmam contaminação em praias.');
const title=()=>capaSel.q===1?nombreEsp(capaSel.esp)+' '+t('en el mar','at sea','no mar')+(sinLimite(capaSel.esp)?' · '+t('exceso sobre el agua de mar','excess over seawater','excesso sobre a água do mar'):'')+' · '+t('mediana','median','mediana')
 :nombreEsp(capaSel.esp)+' · '+t('probabilidad de superar el límite de riego','probability of exceeding the irrigation limit','probabilidade de superar o limite de irrigação')+' ('+limTxt(MAR.especies[capaSel.esp].limite_riego_mg_L)+' mg/L)';
const unidadCapa=()=>capaSel.q===1?' (mg/L)':'';
const FORZ=MAR.corrientes.join(' + ');
const credCapa=()=>'OpenDrift · '+FORZ+' · Open-Meteo · '+t('conjunto calibrado','calibrated ensemble','conjunto calibrado');
const resol=()=>'2 × 2 km';
const tipo=i=>i<0?t('Sin datos','No data','Sem dados'):t('Simulación','Simulation','Simulação');
// Masa en t, o en kg si es chica (cadmio, níquel)
const limTxt=v=>f(v,v>=10?0:v>=0.1?1:v>=0.01?2:3);
const masa=v=>v==null?'—':v===0?'0 <small>t</small>':v>=100?f(v,0)+' <small>t</small>':v>=1?f(v,1)+' <small>t</small>':v>=0.01?f(v,2)+' <small>t</small>':f(v*1e3,v*1e3>=1?1:2)+' <small>kg</small>';
const ley=()=>'<div class="ocn-scale">'+labels()+'</div>';
let global=D.pluma.length-1,i=indice(global),timer=0;
const controles=[],lugares=[['La Serena',-71.25,-29.90],['Los Vilos',-71.51,-31.91],['Valparaíso',-71.62,-33.05],['Llolleo',-71.625,-33.627],['Pichilemu',-72,-34.39],['Constitución',-72.41,-35.33]];
const line=d3.line(), nulos=()=>t('La serie del mar comienza el ','The ocean series starts on ','A série do mar começa em ')+fecha(times[0])+'.';
// Render continuo de la grilla publicada. El promedio local se calcula únicamente
// para el color y la transparencia. La lectura puntual y el CSV conservan la celda.
const rasters=new Map(),clipKeys=new WeakMap();
let nextKey=0;
const capa=i=>propiaEn(i);
function surface(values){
 if(rasters.has(values))return rasters.get(values);
 const toIdx=values.toIdx,tab=values.table;
 const x0=d3.min(values,c=>c[1])-2,y0=d3.min(values,c=>c[0])-2,x1=d3.max(values,c=>c[1])+3,y1=d3.max(values,c=>c[0])+3;
 const res=16,w=(x1-x0)*res,h=(y1-y0)*res;
 const weights=new Float32Array(w*h),levels=new Float32Array(w*h);
 const kernel=[];
 for(let b=-30;b<=30;b++)for(let a=-30;a<=30;a++){
  const r2=((a+.5)**2+(b+.5)**2)/res**2;
  if(r2<3.5)kernel.push([a+b*w,Math.exp(-r2/.82)*(1-r2/3.5)**2])
 }
 for(const [row,col,n] of values){
  const p=((y1-row-.5)*w+col-x0+.5)*res;
  for(const [d,k] of kernel){weights[p+d]+=k;levels[p+d]+=k*n}
 }
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),out=ctx.createImageData(w,h),data=out.data;
 for(let p=0;p<weights.length;p++){
  const a=weights[p];if(a<.045)continue;
  const u=Math.min(1,(a-.045)/.86),c=tab[Math.max(0,Math.min(1000,Math.round(toIdx(levels[p]/a))))];
  data[4*p]=c.r;data[4*p+1]=c.g;data[4*p+2]=c.b;data[4*p+3]=Math.round(246*u*u*(3-2*u))
 }
 ctx.putImageData(out,0,0);
 const result={x0,y0,x1,y1,url:canvas.toDataURL('image/png')};
 if(rasters.size>=10)rasters.delete(rasters.keys().next().value);
 rasters.set(values,result);return result
}
function leer(q,proy,values,mini=false){
 const node=q.node();
 if(!values.length){q.selectAll('*').remove();return}
 let id=clipKeys.get(node);if(!id){id='mask-mar-'+(++nextKey);clipKeys.set(node,id)}
 const box=surface(values),g=values.grid,[x,y]=proy(xy([box.y1,box.x0],g)),[u,v]=proy(xy([box.y0,box.x1],g));
 const mask=q.selectAll('clipPath').data([id]).join('clipPath').attr('id',id);
 const geom=costa.filter(([lon,lat],i)=>!mini||i<3||lat< -31.9&&lat> -35.2||lon>-70.5);
 mask.selectAll('path').data([1]).join('path').attr('clip-rule','evenodd').attr('d','M-100000,-100000H100000V100000H-100000ZM'+geom.map(proy).map(([a,b])=>a.toFixed(2)+','+b.toFixed(2)).join('L')+'Z');
 const plume=q.selectAll('g.mar-continuo').data([1]).join('g').attr('class','mar-continuo').attr('clip-path','url(#'+id+')');
 const layer=plume.selectAll('image').data([box]).join('image').attr('class','celda').attr('preserveAspectRatio','none').attr('x',x).attr('y',y).attr('width',u-x).attr('height',v-y);
 if(layer.attr('href')!==box.url)layer.attr('href',box.url);
}
// En el mapa del río, el mar se colorea cuando el frente del modelo del río llega a Llolleo.
const llegaMar=D.pluma.findIndex(r=>r.MAR>1.05*D.pluma[0].MAR),espera=()=>t('Según el modelo del río, el primer frente todavía no llega al mar.','According to the river model, the first front has not reached the ocean yet.','Segundo o modelo do rio, a primeira frente ainda não chegou ao mar.');
function mini(g,k,project,action){
 const a=indice(k),q=g.append('g').attr('class','costa-real hit-label').on('click',action);
 leer(q,p=>project(...p),capa(a),true);
 const [x,y]=project(-71.625,-33.627);
 q.append('circle').attr('cx',x).attr('cy',y).attr('r',12).attr('fill','transparent');
}
function resumen(k){
 const j=indice(k),m=j<0||k<llegaMar?null:filas[j];
 const th=m?capa(j).t_h:null,fin=fueraDeDeriva(D.pluma[k].t);
 const rotulo=th==null?finMar():(fin?ultimoMapa():t('Mapa','Map','Mapa'))+' · '+fecha(horaDe(th));
 for(const e of [$('#clave-mar'),$('#clave-comparacion')]){
 if(!e)continue;
 e.innerHTML='<div><b>'+title()+(capaSel.q===1?' · mg/L':'')+'</b><div class="ocn-cred">'+credCapa()+'</div></div>'+(m?ley()+'<div><b>'+t('Simulación','Simulation','Simulação')+' · '+rotulo+'</b><div class="ocn-cred">'+t('Celdas de 2 km','2 km cells','Células de 2 km')+'</div></div>':'<small>'+espera()+'</small>')+'<button type="button" class="ocn-ir">'+t('Ver toda la costa ↗','View full coast ↗','Ver toda a costa ↗')+'</button>';
 e.querySelector('button').onclick=()=>window.mostrarZona('PAC')
 }
}
function tarjeta(el,h){
 const j=paso(D.bocatoma_horaria[h].t),row=D.bocatoma_horaria[h].t<D.pluma[llegaMar].t?null:filas[j];
 el.setAttribute('translate','no');
 el.querySelector('span').firstChild.data=t('Océano Pacífico','Pacific Ocean','Oceano Pacífico');
 const b=row&&fila(j,'mn');
 el.querySelector('strong').innerHTML=b?masa(b.disuelto_t[1]):'—';
 el.querySelector('em').textContent=row?tipo(j)+' · '+t('Mn disuelto, mediana','Dissolved Mn, median','Mn dissolvido, mediana')+' · '+(fueraDeDeriva(D.bocatoma_horaria[h].t)?ultimoBalance():t('nuestra deriva','our drift','nossa deriva')):espera();
 const spark=el.querySelector('i');
 if(!spark.querySelector('.ocline')){
  const seq=D.bocatoma_horaria.map(d=>{const j=paso(d.t);return j>=0&&j<NT&&!fueraDeDeriva(d.t)?BAL('mn').disuelto_t.p50[j]:null});
  const scale=d3.scaleLinear([0,d3.max(seq)],[37,2]);
  const g=d3.select(spark).html('').append('svg').attr('viewBox','0 0 320 40').attr('preserveAspectRatio','none');
  g.append('path').attr('d',d3.line().defined(v=>v!=null).x((v,n)=>320*n/R.N).y(scale)(seq)).attr('fill','none').attr('stroke','#963468').attr('stroke-width',2);
  g.append('path').attr('class','ocline').attr('stroke','#253a4c')
 }
 spark.querySelector('.ocline').setAttribute('d','M'+(320*h/R.N)+' 1v38')
}
// Sucesos en Los Bronces, con la hora que consta en las fuentes. Ninguno se muestra antes de esa hora.
function creditos(){
 const el=$('.ocn-author');if(!el)return;
 el.setAttribute('translate','no');
 el.innerHTML='<span>'+t('Deriva en el mar','Drift at sea','Deriva no mar')+'</span><strong>OpenDrift · '+FORZ+' · Open-Meteo</strong><span>'+t('Partículas sueltas en la desembocadura del Maipo con OpenDrift (OceanDrift). Corrientes de HYCOM ESPC-D-V02 y de Mercator SMOC (E.U. Copernicus Marine Service Information, servidas por Open-Meteo), viento de Open-Meteo (ERA5) y costa GSHHG. La masa de cada hora sale del conjunto calibrado del modelo del río.','Particles released at the Maipo mouth with OpenDrift (OceanDrift). Currents from HYCOM ESPC-D-V02 and Mercator SMOC (E.U. Copernicus Marine Service Information, served by Open-Meteo), wind from Open-Meteo (ERA5) and GSHHG coastline. The hourly mass comes from the calibrated ensemble of the river model.','Partículas soltas na foz do Maipo com o OpenDrift (OceanDrift). Correntes do HYCOM ESPC-D-V02 e do Mercator SMOC (E.U. Copernicus Marine Service Information, servidas pelo Open-Meteo), vento do Open-Meteo (ERA5) e costa GSHHG. A massa de cada hora vem do conjunto calibrado do modelo do rio.')+'</span>'
}
const inc=[
 ['11-25 03:40','11-25 06:50','red','Un corte eléctrico detuvo las bombas a las 02:24. A las 03:40 la solución ácida superó el muro de contención y llegó al estero San Francisco. Según la empresa, el rebalse terminó a las 06:50.','A power outage stopped the pumps at 02:24. At 03:40 acidic solution overtopped the containment wall and reached San Francisco Creek. According to the company, the overflow ended at 06:50.','Uma queda de energia parou as bombas às 02:24. Às 03:40 a solução ácida superou o muro de contenção e chegou ao riacho San Francisco. Segundo a empresa, o transbordamento terminou às 06:50.'],
 ['11-27 22:00','12-07 13:59','amber','La planta de neutralización vertió agua tratada al estero San Francisco desde las 22:00 del 27 de noviembre hasta el 7 de diciembre.','The neutralization plant discharged treated water into San Francisco Creek from 22:00 on November 27 until December 7.','A estação de neutralização lançou água tratada no riacho San Francisco das 22:00 de 27 de novembro até 7 de dezembro.'],
 ['12-08 14:00','12-09 13:59','amber','El balance de la empresa registra una descarga menor.','The company balance records a minor discharge.','O balanço da empresa registra um despejo menor.'],
 ['12-11 11:00','12-11 15:29','red','Se rebalsó una canaleta de relaves. Sernageomin informó un desborde de 450 m³.','A tailings channel overflowed. Sernageomin reported a 450 m³ spill.','Uma canaleta de rejeitos transbordou. O Sernageomin informou um transbordamento de 450 m³.'],
 ['12-13 08:15','12-13 11:14','red','Se rompió una tubería y se derramaron 216 m³.','A pipe ruptured and released 216 m³.','Uma tubulação se rompeu e liberou 216 m³.'],
 ['12-14 00:15','12-14 00:59','amber','Fallaron unas bombas y hubo una descarga breve.','Pumps failed and caused a brief discharge.','Bombas falharam e houve um despejo breve.'],
 ['12-14 09:00','12-14 17:59','amber','Se vació agua al estero desde los diques de contención.','Water was released into the creek from the containment dikes.','Água dos diques de contenção foi lançada no riacho.'],
 ['12-16 18:55','12-16 19:21','red','Se rompió una línea del tranque Pérez Caldera y llegaron 7,7 m³ de agua de proceso al estero.','A line at the Pérez Caldera tailings dam broke and 7.7 m³ of process water reached the creek.','Uma linha da barragem Pérez Caldera se rompeu e 7,7 m³ de água de processo chegaram ao riacho.'],
 ['12-17 08:00','12-18 02:59','red','Se filtró agua neutralizada al estero por la falla de una tubería.','Neutralized water leaked into the creek because of a pipe failure.','Água neutralizada vazou para o riacho por falha de uma tubulação.'],
 ['12-18 23:00','12-19 00:14','amber','La planta de neutralización dejó de funcionar.','The neutralization plant stopped operating.','A estação de neutralização parou de funcionar.'],
 ['12-19 00:15','12-20 23:50','red','Comenzó una nueva descarga de solución ácida sin neutralizar al estero San Francisco.','A new discharge of untreated acidic solution into San Francisco Creek began.','Começou um novo despejo de solução ácida não neutralizada no riacho San Francisco.'],
 ['12-20 23:51','12-20 23:59','end','Anglo American informó que dejó de verter al estero. La SMA constató unos 10 L/s la mañana del 21 de diciembre. La simulación sigue el manganeso que ya había entrado al río.','The company reported that discharges stopped at this time. The SMA observed about 10 L/s on the morning of December 21. Manganese already in the river continued downstream.','Segundo a empresa, os despejos cessaram nesse horário. A SMA constatou cerca de 10 L/s na manhã de 21 de dezembro. O manganês que já estava no rio continuou seu percurso.']
];
const stamp=s=>Date.parse('2026-'+s.replace(' ','T')+(s.length===5?'T00:00':'')+'Z');
const eventDay=s=>+s.slice(3,5)+' '+(s.startsWith('11')?t('nov','Nov','nov'):t('dic','Dec','dez'));
function cronica(root,iso,sea){
 if(!root)return;
 const moment=iso.replace('T',' ').slice(5,16),dt=moment.slice(0,5);
 const track=root.querySelector(sea?'.ocn-timebar':'.trackbox');
 let note=root.querySelector('.event-note');
 if(!note){
  note=document.createElement('div');note.className='event-note';note.setAttribute('translate','no');
  if(sea)track.parentElement.after(note);else root.querySelector('.playbar').after(note)
 }
 if(track.dataset.eventlang!==short()){
  track.dataset.eventlang=short();
  const start=stamp((sea?times[0]:D.pluma[0].t).slice(5)),end=stamp((sea?times.at(-1):D.pluma.at(-1).t).slice(5));
  const pos=s=>Math.max(0,Math.min(100,100*(stamp(s)-start)/(end-start)));
  const row=track.querySelector(sea?'div':'.days,.event-dates');row.className='event-dates';row.setAttribute('translate','no');
  row.innerHTML='';
  if(!sea){
   // Marcas de calendario, no etiquetas de derrame: las barras ya quedan en la hora exacta de cada evento.
   const days=[0,Math.round((D.pluma.length-1)*.25),Math.round((D.pluma.length-1)*.5),Math.round((D.pluma.length-1)*.75),D.pluma.length-1];
   days.forEach(index=>{
    const iso=D.pluma[index].t,tick=document.createElement('span');
    tick.className='tick-river';tick.style.left=pos(iso.slice(5))+'%';tick.textContent=eventDay(iso.slice(5));row.append(tick);
   });
  }else{
  // Los episodios cortos se marcan en su hora real, sin unir días sin vertido.
  for(const [a,b,k] of inc){
   if(k==='end'||a==='12-18 23:00'||stamp(b)<start)continue;
   const strip=document.createElement('span');strip.className='evt-strip '+k;
   strip.style.left=pos(a)+'%';strip.style.width=(pos(b)-pos(a)+100/((end-start)/60000))+'%';row.append(strip)
  }
  const events=[
   ['11-25 05:00','25 '+t('nov','Nov','nov'),t('Derrame','Spill','Derramamento'),'red'],
   ['12-02 12:00',t('27 nov – 7 dic','27 Nov – 7 Dec','27 nov – 7 dez'),t('Agua neutralizada','Neutralized water','Água neutralizada'),'amber'],
   ['12-09 02:00','8–9 '+t('dic','Dec','dez'),t('Descarga','Discharge','Despejo'),'amber'],
   ['12-13 06:00','11–14 '+t('dic','Dec','dez'),t('Varios episodios','Several events','Vários episódios'),'mixed'],
   ['12-17 09:00','16–18 '+t('dic','Dec','dez'),t('Fugas','Leaks','Vazamentos'),'red'],
   ['12-20 00:00','19–20 '+t('dic','Dec','dez'),t('Derrame','Spill','Derramamento'),'red']];
  events.forEach(([a,day,caption,key],j)=>{
   if(stamp(a)<start)return;
   const mark=document.createElement('span');mark.className='evt-date '+key+' e'+j;mark.style.left=pos(a)+'%';
   mark.innerHTML=day+'<small>'+caption+'</small>';row.append(mark)
  });
  if(sea)row.insertAdjacentHTML('beforeend','<span class="event-final">'+eventDay('12-31')+'</span>');

  }
 }
 const active=inc.filter(([a,b])=>moment>=a&&moment<=b+(b.length===5?' 23:59':''));
 const e=active[0]||inc.filter(([a])=>a<=moment).at(-1);
 if(!sea)root.dataset.episode=active.length?e[2]:'past';
 const key=(e?.[0]||'start')+active.length+short()+dt;
 if(note.dataset.key===key)return;
 note.dataset.key=key;
 const tag=!e?t('Antes del derrame','Before the spill','Antes do derramamento'):e[2]==='end'?t('Cese informado','Reported stop','Fim informado'):!active.length?t('Último episodio','Last event','Último episódio'):e[2]==='red'?t('Derrame','Spill','Derramamento'):e[0].includes('23:00')?t('Falla','Shutdown','Parada'):t('Descarga','Discharge','Despejo');
 const date=!e?'':e[0].startsWith('11-27')?eventDay(e[0])+t(' al ',' to ',' a ')+eventDay(e[1]):eventDay(e[0])+e[0].slice(5);
 const message=it=>t(...it.slice(3));
 const more=dt==='12-20'&&active[0]?.[0]==='12-19 00:15';
 const body=more?t('La descarga de solución ácida que comenzó el 19 a las 00:15 continuó durante el día 20.','The discharge of acidic solution that began on December 19 at 00:15 continued on December 20.','O despejo de solução ácida iniciado em 19 de dezembro às 00:15 continuou no dia 20.'):!e?t('El primer derrame ocurrió en la madrugada del 25 de noviembre.','The first spill occurred early on November 25.','O primeiro derramamento ocorreu na madrugada de 25 de novembro.'):active.length?active.map(message).join(' '):message(e);
 note.className='event-note '+(active.length?e[2]:'past');
 note.innerHTML='<strong>'+tag+(more?' · '+eventDay('12-20'):date?' · '+date:'')+'</strong><span>'+(sea?'<b>Los Bronces · </b>':'')+body+'</span>';
}

function chart(a){
 // Disuelto dentro del área (banda p05–p95 y mediana) y lo removido, de la especie elegida.
 const b=BAL(capaSel.esp),dis=b.disuelto_t,rem=b.removido_t.p50;
 const tope=d3.max([...dis.p95,...rem])||1;
 const escala=tope<0.05?1e3:1,u=v=>v*escala;          // kg si la masa es chica
 const paso10=Math.pow(10,Math.floor(Math.log10(u(tope))))/2,alto=Math.ceil(u(tope)*1.08/paso10)*paso10;
 const svg=d3.select(a).html('').attr('viewBox','0 0 430 122'),x=d3.scaleLinear([0,NT-1],[29,423]),y=d3.scaleLinear([0,alto],[100,5]);
 const decTick=Math.max(0,-Math.floor(Math.log10(d3.tickStep(0,alto,3))));
 for(const v of d3.ticks(0,alto,3)){
  svg.append('path').attr('d','M29 '+y(v)+'H423').attr('stroke','#dce5eb');
  svg.append('text').attr('x',24).attr('y',y(v)+3).attr('text-anchor','end').text(f(v,decTick))
 }
 const marcas=[0,.25,.5,.75,1].map(q=>Math.round(q*(NT-1)));
 for(const j of marcas)svg.append('text').attr('x',x(j)).attr('y',117).attr('text-anchor',j===NT-1?'end':j===0?'start':'middle').text(fecha(times[j]).split(' ·')[0]);
 svg.append('path').attr('d',d3.area().x((v,j)=>x(j)).y0(j=>y(u(dis.p05[j]))).y1(j=>y(u(dis.p95[j])))(d3.range(NT))).attr('fill','#f1dcea').attr('opacity',.8);
 for(const [s,c] of [[dis.p50,'#b32568'],[rem,'#145e83']])
  svg.append('path').attr('d',d3.line().x((v,j)=>x(j)).y(v=>y(u(v)))(s)).attr('fill','none').attr('stroke',c).attr('stroke-width',2.4);
 const mark=svg.append('path').attr('stroke','#192d49').attr('stroke-dasharray','3,3');
 svg.on('click',e=>{pause();cambiar(Math.round(x.invert(d3.pointer(e,svg.node())[0])))});
 const fn=j=>mark.attr('d',j<0?'':'M'+x(j)+' 3V101');fn.unidad=escala===1?t('Toneladas','Tonnes','Toneladas'):'kg';
 return fn
}
// Método, con las cifras de campos.json (miembros, variantes, espesor, remoción).
// Fuentes de los supuestos del mar (#64). Los rangos salen de campos.json; aquí solo la cita de cada uno.
const FUENTE_MAR={
 espesor:['La pluma del Maipo alcanza 10 a 15 m de espesor con los caudales altos de invierno y en verano se reduce mucho (Salcedo-Castro et al., 2020, 2023). El máximo de 10 m queda en el borde inferior de ese rango; el mínimo de 2 m es un supuesto.',
  'The Maipo plume reaches 10 to 15 m thick with high winter flows and shrinks markedly in summer (Salcedo-Castro et al., 2020, 2023). The 10 m maximum sits at the lower edge of that range; the 2 m minimum is an assumption.',
  'A pluma do Maipo chega a 10 a 15 m de espessura com as vazões altas de inverno e no verão se reduz muito (Salcedo-Castro et al., 2020, 2023). O máximo de 10 m fica no limite inferior dessa faixa; o mínimo de 2 m é uma suposição.'],
 mn:['Sin bacterias, el Mn(II) en agua de mar a pH 8 tiene una vida media de unos 340 días, unos 0,002 por día (Morgan, 2005). Con oxidación microbiana, el Mn disuelto de un estuario se renovó en 0,7 a 11 días (Sunda y Huntsman, 1987). El rango usado parte en el valor sin bacterias y llega a la mitad, en escala logarítmica, del rango microbiano; en ese estudio la tasa aumentaba con la temperatura.',
  'Without bacteria, Mn(II) in seawater at pH 8 has a half-life of about 340 days, about 0.002 per day (Morgan, 2005). With microbial oxidation, dissolved Mn in an estuary turned over in 0.7 to 11 days (Sunda and Huntsman, 1987). The range used starts at the abiotic value and reaches the middle, on a log scale, of the microbial range; in that study the rate increased with temperature.',
  'Sem bactérias, o Mn(II) na água do mar a pH 8 tem meia-vida de uns 340 dias, cerca de 0,002 por dia (Morgan, 2005). Com oxidação microbiana, o Mn dissolvido de um estuário se renovou em 0,7 a 11 dias (Sunda e Huntsman, 1987). A faixa usada parte do valor sem bactérias e chega ao meio, em escala logarítmica, da faixa microbiana; nesse estudo a taxa aumentava com a temperatura.'],
 cu:['Para el cobre no hay una fuente aplicable al Maipo: su remoción es un supuesto.','There is no source applicable to the Maipo for copper: its removal is an assumption.','Para o cobre não há fonte aplicável ao Maipo: sua remoção é uma suposição.'],
 zn:['Para el zinc no hay una fuente aplicable al Maipo: su remoción es un supuesto.','There is no source applicable to the Maipo for zinc: its removal is an assumption.','Para o zinco não há fonte aplicável ao Maipo: sua remoção é uma suposição.'],
 cd:['El cadmio se trata como casi conservativo: al mezclarse el río con el mar, se moviliza desde las partículas por complejación (Comans y van Dijk, 1988).','Cadmium is treated as nearly conservative: as river water mixes with the sea, it is mobilized from particles by complexation (Comans and van Dijk, 1988).','O cádmio é tratado como quase conservativo: ao se misturar o rio com o mar, ele se mobiliza das partículas por complexação (Comans e van Dijk, 1988).'],
 ni:['El níquel se trata como casi conservativo; es un supuesto sin fuente verificada.','Nickel is treated as nearly conservative; this is an assumption without a verified source.','O níquel é tratado como quase conservativo; é uma suposição sem fonte verificada.'],
 so4:['El sulfato es conservativo: es un ion mayor del agua de mar.','Sulfate is conservative: it is a major seawater ion.','O sulfato é conservativo: é um íon maior da água do mar.']};
const REFS_MAR=['Comans, R. N. J. y van Dijk, C. P. J. (1988). Role of complexation processes in cadmium mobilization during estuarine mixing. Nature 336, 151–154. https://doi.org/10.1038/336151a0',
 'Morgan, J. J. (2005). Kinetics of reaction between O2 and Mn(II) species in aqueous solutions. Geochimica et Cosmochimica Acta 69, 35–48. https://doi.org/10.1016/j.gca.2004.06.013',
 'Salcedo-Castro, J., Saldías, G. S., Saavedra, F. y Donoso, D. (2020). Climatology of Maipo and Rapel river plumes off Central Chile from numerical simulations. Regional Studies in Marine Science 38, 101389. https://doi.org/10.1016/j.rsma.2020.101389',
 'Salcedo-Castro, J. et al. (2023). Modeling the interannual variability in Maipo and Rapel river plumes off central Chile. Ocean Science 19, 1687–1703. https://doi.org/10.5194/os-19-1687-2023',
 'Sunda, W. G. y Huntsman, S. A. (1987). Microbial oxidation of manganese in a North Carolina estuary. Limnology and Oceanography 32, 552–564. https://doi.org/10.4319/lo.1987.32.3.0552'];
const fuenteTxt=k=>' '+FUENTE_MAR.espesor[k]+(FUENTE_MAR[capaSel.esp]?' '+FUENTE_MAR[capaSel.esp][k]:'');
function metodo(){
 const nv=MAR.variantes.length,nf=MAR.corrientes.length,par=MAR.parametros[MAR.variantes[0]]||{};
 const vi=[...new Set(Object.values(MAR.parametros).map(p=>p.viento))].sort((a,b)=>a-b).map(v=>f(100*v,1)+' %').join(', ');
 const di=[...new Set(Object.values(MAR.parametros).map(p=>p.difusividad))].sort((a,b)=>a-b).map(v=>f(v,0)).join(t(' y ',' and ',' e '));
 const rk=MAR.remocion_dia[capaSel.esp]||[0,0],logK=(MAR.remocion_log||[]).includes(capaSel.esp),kTxt=v=>v>0?limTxt(v):'0';
 const p=(es,en,pt)=>'<p>'+t(es,en,pt)+'</p>';
 return p('Se sueltan partículas cada hora en la desembocadura del Maipo y OpenDrift las mueve con la corriente superficial y una fracción del viento. Como la deriva de una sustancia disuelta no depende de cuánta masa lleva, se corre una sola vez y después se le asigna a cada hora de suelta la masa que el modelo del río entrega al mar, miembro por miembro del conjunto calibrado ('+MAR.miembros+' miembros).',
   'Particles are released every hour at the Maipo mouth and OpenDrift moves them with the surface current and a fraction of the wind. Because the drift of a dissolved substance does not depend on its mass, it runs once and each release hour then gets the mass the river model delivers to the sea, member by member of the calibrated ensemble ('+MAR.miembros+' members).',
   'Partículas são soltas a cada hora na foz do Maipo e o OpenDrift as move com a corrente superficial e uma fração do vento. Como a deriva de uma substância dissolvida não depende da massa, ela roda uma vez e cada hora de soltura recebe a massa que o modelo do rio entrega ao mar, membro a membro do conjunto calibrado ('+MAR.miembros+' membros).')
  +p('La incertidumbre del mar entra por '+nv+' variantes de deriva: '+nf+' forzados de corrientes ('+FORZ+'), arrastre del viento de '+vi+' y difusividad horizontal de '+di+' m²/s. A cada miembro le toca una variante, un espesor de mezcla entre '+f(MAR.espesor_m[0],0)+' y '+f(MAR.espesor_m[1],0)+' m y una remoción entre '+kTxt(rk[0])+' y '+kTxt(rk[1])+' por día para esta especie'+(logK?' (log-uniforme)':'')+'. El mapa muestra la mediana de esos miembros o, en la otra vista, el porcentaje de miembros que superan el límite de riego en cada celda: «30 %» quiere decir que 30 de cada 100 miembros lo superan ahí a esa hora.',
   'Sea uncertainty enters through '+nv+' drift variants: '+nf+' current forcings ('+FORZ+'), wind drag of '+vi+' and horizontal diffusivity of '+di+' m²/s. Each member gets a variant, a mixing depth between '+f(MAR.espesor_m[0],0)+' and '+f(MAR.espesor_m[1],0)+' m and a removal rate between '+kTxt(rk[0])+' and '+kTxt(rk[1])+' per day for this species'+(logK?' (log-uniform)':'')+'. The map shows the median of those members or, in the other view, the share of members above the irrigation limit in each cell: “30%” means 30 out of 100 members exceed it there at that time.',
   'A incerteza do mar entra por '+nv+' variantes de deriva: '+nf+' forçantes de correntes ('+FORZ+'), arrasto do vento de '+vi+' e difusividade horizontal de '+di+' m²/s. Cada membro recebe uma variante, uma espessura de mistura entre '+f(MAR.espesor_m[0],0)+' e '+f(MAR.espesor_m[1],0)+' m e uma remoção entre '+kTxt(rk[0])+' e '+kTxt(rk[1])+' por dia para esta espécie'+(logK?' (log-uniforme)':'')+'. O mapa mostra a mediana desses membros ou, na outra vista, a porcentagem de membros acima do limite de irrigação em cada célula: “30 %” quer dizer que 30 de cada 100 membros o superam ali naquela hora.')
  +p('«Removido» es lo que sale del agua por la remoción supuesta (oxidación, adsorción, sedimentación) sin separar los procesos; «salió del área» es lo que dejó el recuadro del mapa antes de removerse.'+fuenteTxt(0)+' Sin mediciones en el mar no se puede validar la concentración; el satélite solo muestra hacia dónde va el agua turbia del río. Los colores se suavizan entre celdas de 2 km; un área sin color no descarta presencia.',
   '“Removed” is what leaves the water through the assumed removal (oxidation, adsorption, settling), without separating processes; “left the area” is what crossed the map boundary before being removed.'+fuenteTxt(1)+' Without sea measurements concentrations cannot be validated; satellite images only show where the turbid river water goes. Colors are smoothed between 2 km cells; uncolored areas do not rule out presence.',
   '“Removido” é o que sai da água pela remoção suposta (oxidação, adsorção, sedimentação), sem separar processos; “saiu da área” é o que deixou o recorte do mapa antes de ser removido.'+fuenteTxt(2)+' Sem medições no mar não é possível validar a concentração; o satélite só mostra para onde vai a água turva do rio. As cores são suavizadas entre células de 2 km; áreas sem cor não descartam presença.')
  +'<p>'+t('Referencias de los supuestos: ','Sources for the assumptions: ','Referências das suposições: ')+REFS_MAR.map(r=>r.replace(/(https:\/\/\S+)/,'<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/ y /g,t(' y ',' and ',' e '))).join('; ')+'.</p>'
  +p('Corrientes: HYCOM ESPC-D-V02 y Mercator SMOC (generado con E.U. Copernicus Marine Service Information, servido por Open-Meteo). Viento: Open-Meteo (ERA5). Costa: GSHHG. Código: scripts/mar/ del repositorio.',
   'Currents: HYCOM ESPC-D-V02 and Mercator SMOC (generated using E.U. Copernicus Marine Service Information, served by Open-Meteo). Wind: Open-Meteo (ERA5). Coastline: GSHHG. Code: scripts/mar/ in the repository.',
   'Correntes: HYCOM ESPC-D-V02 e Mercator SMOC (gerado com E.U. Copernicus Marine Service Information, servido pelo Open-Meteo). Vento: Open-Meteo (ERA5). Costa: GSHHG. Código: scripts/mar/ do repositório.')
}
function construir(el){
 const home=el.id==='oceano-home',host=home?document.querySelector('#costa-comun'):null;
 const $=s=>el.querySelector(s)||host?.querySelector(s);
 const frameIndex=()=>home?(global<llegaMar?-1:indice(global)):i;
 el.innerHTML=`
 <div class="ocn-head"><div><h2>${t('Del Maipo al Pacífico','From the Maipo to the Pacific','Do Maipo ao Pacífico')}</h2><div class="ocn-cred">${t('Deriva propia','Own drift','Deriva própria')} · OpenDrift · ${FORZ} · Open-Meteo · ${t('conjunto calibrado','calibrated ensemble','conjunto calibrado')}</div></div>
 <div class="ocn-controls"><button class="ocn-start" type="button">‹</button><button class="ocn-play" type="button">▶︎</button><button class="ocn-next" type="button">›</button><span class="ocn-time"></span><button class="ocn-reset" type="button">${t('Hora del río','River time','Hora do rio')}</button></div></div>
 <div class="ocn-timebar"><input type="range" min="0" max="${NT-1}" step="1" aria-label="${t('Hora del análisis marino','Ocean model time','Hora do modelo marinho')}"><div>${[0,.25,.5,.75,1].map(q=>'<span>'+fecha(times[Math.round(q*(NT-1))]).split(' ·')[0]+'</span>').join('')}</div></div>
 <div class="ocn-grid"><div class="ocn-pane">
 <div class="ocn-map"><svg class="ocn-svg" role="img" aria-label="${title()}"></svg>
 <div class="ocn-mapkey"><b class="ocn-titulo">${title()}${unidadCapa()}</b><div class="ocn-ley">${ley()}</div><div class="ocn-hour"></div></div>
 ${`<div class="ocn-capas">${home?'':`<select class="ocn-esp" aria-label="${t('Especie','Species','Espécie')}">${ESPS.map(e=>`<option value="${e}">${nombreEsp(e)}</option>`).join('')}</select>`}<select class="ocn-q" aria-label="${t('Qué muestra el mapa','What the map shows','O que o mapa mostra')}"></select></div>`}
 <div class="ocn-modes"><button data-zoom="coast">${t('Costa','Coast','Costa')}</button><button data-zoom="fit">${t('Deriva','Drift','Deriva')}</button><button data-zoom="mouth">Llolleo</button></div>
 <div class="ocn-more"><button data-zoom="+">+</button><button data-zoom="−">−</button></div>
 <div class="ocn-foot">© OpenStreetMap · OpenFreeMap · Mapzen</div><div class="ocn-pop" hidden></div>
 </div><div class="ocn-notice"></div>
 </div><aside class="ocn-data">
 <div class="ocn-label"><span class="ocn-bal-tit"></span> <strong class="ocn-type"></strong></div>
 <div class="ocn-kpis"></div>
 <div class="ocn-key"><b>${t('Disuelto en el área','Dissolved in the area','Dissolvido na área')}</b><b>${t('Removido','Removed','Removido')}</b><span class="ocn-unidad"></span></div>
 <svg class="ocn-chart"></svg><p class="ocn-rango"></p><p class="ocn-extra"></p></aside></div>
 <details class="ocn-method"><summary>${t('Cómo se calculó la deriva y qué significan los colores','How drift and colors are calculated','Como a deriva e as cores foram calculadas')}</summary>
 <div class="ocn-metodo">${metodo()}</div>
 <button class="ocn-csv">${t('Descargar balance','Download balance','Baixar balanço')} ↓</button></details>`;
 let timeline;
 const root=$('.ocn-map'),svg=d3.select($('.ocn-svg')),panel=$('.ocn-pop');timeline=chart($('.ocn-chart'));
 const selE=$('.ocn-esp'),selQ=$('.ocn-q');
 // En el Resumen la especie la elige el selector de arriba (#68): aquí solo qué se muestra de ella.
 const opcionesQ=()=>{if(sinLimite(capaSel.esp))capaSel.q=1;
  const o=sinLimite(capaSel.esp)?[[1,t('Exceso sobre el agua de mar','Excess over seawater','Excesso sobre a água do mar')]]
   :[[1,t('Mediana','Median','Mediana')],[2,t('Prob. sobre el límite','Prob. above limit','Prob. acima do limite')]];
  if(selQ.dataset.esp!==capaSel.esp+short()){selQ.innerHTML=o.map(([v,n])=>`<option value="${v}">${n}</option>`).join('');selQ.dataset.esp=capaSel.esp+short()}
  if(selE)selE.value=capaSel.esp;selQ.value=String(capaSel.q)};
 {opcionesQ();
  const cambio=e=>{if(e?.target===selQ)capaSel.q=+selQ.value;if(selE)capaSel.esp=selE.value;opcionesQ();
   for(const a of controles)a.update(true);resumen(global);
   document.querySelectorAll('[data-zona=mar]').forEach(e=>tarjeta(e,global));
   window.cambiarParametro?.(capaSel.esp)};
  if(selE)selE.onchange=cambio;selQ.onchange=cambio}
 const plus=$('.ocn-next'),prev=$('.ocn-start'),play=$('.ocn-play'),slider=$('input');
 plus.title=t('Avanzar tres horas','Forward three hours','Avançar três horas');prev.title=t('Retroceder tres horas','Back three hours','Voltar três horas');
 plus.setAttribute('aria-label',plus.title);prev.setAttribute('aria-label',prev.title);
 play.onclick=()=>{if(timer)pause();else{if(i>=NT-1||i<0)cambiar(0);timer=setInterval(()=>{cambiar(i+3);if(i===NT-1)pause()},310);botones()}};
 plus.onclick=()=>{pause();cambiar(i<0?0:i+3)};prev.onclick=()=>{pause();cambiar(i-3)};
 slider.oninput=()=>{pause();cambiar(+slider.value)};
 $('.ocn-reset').onclick=()=>{pause();cambiar(indice(global),true)};
 $('.ocn-csv').onclick=()=>document.querySelector('[data-csv=balance_litoral]').click();
 let mode='fit',w=0,h=0,zoom=1,dx=0,dy=0,projection,prevFrame=-5;
 const fondo=svg.append('image').attr('href','assets/litoral.webp').attr('preserveAspectRatio','none'),base=svg.append('g'),cells=svg.append('g'),markers=svg.append('g').attr('pointer-events','none');
 function draw(frame=false){
  const i=frameIndex();
  if(!root.clientWidth)return;
  const values=capa(i),malla=values.key;
  if(!frame&&prevFrame===malla&&w===root.clientWidth&&h===root.clientHeight)return;
  prevFrame=malla;w=root.clientWidth;h=root.clientHeight;svg.attr('viewBox','0 0 '+w+' '+h);
  const toKm=([u,v])=>[(u+71.625)*93,-(v+33.627)*111.32];
  let bounds=mode==='coast'?[[-154,-430],[83,163]]:mode==='mouth'?[[-29,-23],[20,22]]:[[-40,-40],[26,39],...values.map(c=>toKm(xy(c,values.grid)))];
  const [l,r]=d3.extent(bounds,p=>p[0]),[up,down]=d3.extent(bounds,p=>p[1]);
  const top=w>550?37:93,pad=w>550?45:27;
  const factor=Math.min((w-2*pad)/(r-l),(h-top-36)/(down-up))*zoom;
  if(!(factor>0)){prevFrame=null;return}   // contenedor aún sin alto (móvil al cargar)
  const offset=w>550?Math.min(37,w*.06):0;
  projection=coord=>{const [a,b]=toKm(coord);return [w*.48+offset+dx+(a-(r+l)/2)*factor,top+(h-top-36)/2+dy+(b-(up+down)/2)*factor]};
  const [tx,ty]=projection([-74.53125,-28.304380682962773]),[bx,by]=projection([-68.90625,-36.59788913307021]);
  fondo.attr('x',tx).attr('y',ty).attr('width',bx-tx).attr('height',by-ty);
  base.selectAll('*').remove();markers.selectAll('*').remove();
  for(let lat=-35;lat<=-30;lat++){
    const yy=projection([0,lat])[1];if(yy<80||yy>h-40)continue;
    base.append('path').attr('d','M0 '+yy+'H'+w).attr('stroke','#97c2d6').attr('stroke-dasharray','3 6');
    base.append('text').attr('x',12).attr('y',yy-6).attr('font-size',11).attr('fill','#4a768c').text(-lat+'° S')
  }
  base.append('path').attr('d',line(costa.map(projection))+'Z').attr('fill','none').attr('stroke','#507b78').attr('stroke-width',.72);
  base.append('path').attr('d',line(D.mapa_rio.filter((v,k)=>k%3===0||k===D.mapa_rio.length-1).map(v=>projection([v.lon,v.lat])))).attr('stroke','#4899b8').attr('stroke-width',2).attr('fill','none');
  leer(cells,projection,values);
  const seen=[];
  for(const [name,lon,lat] of [lugares[3],...lugares.filter((_,m)=>m!==3)]){
    const [px,py]=projection([lon,lat]);if(px<1||py<18||px>w-2||py>h-16||seen.some(y=>Math.abs(py-y)<24))continue;seen.push(py);
    markers.append('circle').attr('cx',px).attr('cy',py).attr('r',name==='Llolleo'?5:3.6).attr('fill',name==='Llolleo'?'#0b384f':'#62766d').attr('stroke','#fff').attr('stroke-width',1.7);
    markers.append('text').attr('x',px+9).attr('y',py+4).attr('class','ocn-place').text(name)
  }
  const len=[1,2,5,10,20,50,100].filter(k=>k*factor<Math.min(110,w*.27)).pop()||1;
  markers.append('path').attr('d','M15 '+(h-24)+'v4h'+(len*factor)+'v-4').attr('stroke','#244b5b').attr('stroke-width',1.5).attr('fill','none');
  markers.append('text').attr('class','ocn-dist').attr('x',15).attr('y',h-29).text(len+' km');
  markers.append('text').attr('class','ocn-dist').attr('x',w-30).attr('y',91).text('↑ N');
  panel.hidden=true;
  for(const b of root.querySelectorAll('[data-zoom]'))b.setAttribute('aria-pressed',String(b.dataset.zoom===mode))
 }
 function pick(e){
  const i=frameIndex();
  const [px,py]=d3.pointer(e,svg.node());let found=null,best=Infinity;
  const vals=capa(i),g=vals.grid;
  for(const z of vals){
   const [a,b]=xy(z,g),[x,y]=projection([a+g.dlon/2,b+g.dlat/2]),[u,v]=projection([a,b]),dist=Math.max(Math.abs(x-px),Math.abs(y-py));
   if(dist<Math.max(6,Math.abs(u-x)+1,Math.abs(v-y)+1)&&dist<best){best=dist;found=z}
  }
  if(!found){panel.hidden=true;return}
  const [a,b]=xy(found,g);
  panel.textContent=vals.texto(found)+' · '+f(-b-g.dlat/2,2)+'° S · '+f(-a-g.dlon/2,2)+'° W';
  panel.hidden=false;panel.style.left=Math.max(5,Math.min(w-panel.offsetWidth-6,px+10))+'px';panel.style.top=(py<93?py+15:py-43)+'px'
 }
 svg.on('pointermove',e=>{if(!e.buttons)pick(e)}).on('click',pick).on('pointerleave',()=>panel.hidden=true);
 svg.call(d3.drag().on('drag',e=>{dx+=e.dx;dy+=e.dy;draw(true)}));
 for(const b of root.querySelectorAll('[data-zoom]'))b.onclick=()=>{
  const a=b.dataset.zoom;
  if(a==='+'||a==='−'){const old=zoom;zoom=Math.max(.65,Math.min(16,zoom*(a==='+'?1.5:1/1.5)));dx*=zoom/old;dy*=zoom/old}
  else{mode=a;zoom=1;dx=dy=0}
  draw(true)
 };
 if(home){
   host.replaceChildren(root);host.lang=short();
   const legend=document.querySelector('#ley-movil-mar');
   legend.innerHTML=$('.ocn-mapkey').innerHTML;
   legend.lang=short();
   const jump=document.createElement('a');jump.href='#mar';jump.className='ver-pronostico';
   jump.textContent=t('Ver la deriva completa →','See the full drift →','Ver a deriva completa →');
   jump.onclick=ev=>{ev.preventDefault();document.querySelector('[data-sub=mar]').click()};
   $('.ocn-data').append(jump);
 }else{
   const pane=$('.ocn-pane'),controls=$('.ocn-controls'),bar=$('.ocn-timebar');
   const group=document.createElement('div');group.className='reloj-mar';
   root.after(group);group.append(controls,bar);
 }
 const ob=new ResizeObserver(()=>{if(root.clientWidth)draw(true)});ob.observe(root);
 function update(forzar=false){
  const i=frameIndex(),a=filas[i],empty=!a,b=fila(i);
  $('.ocn-titulo').textContent=title()+unidadCapa();$('.ocn-ley').innerHTML=ley();
  opcionesQ();
  if(forzar||timeline.esp!==capaSel.esp){timeline=chart($('.ocn-chart'));timeline.esp=capaSel.esp;$('.ocn-metodo').innerHTML=metodo()}
  $('.ocn-bal-tit').textContent=t('Balance de ','Balance of ','Balanço de ')+nombreEsp(capaSel.esp).toLowerCase();
  $('.ocn-unidad').textContent=timeline.unidad;
  if(!home)cronica(el, a?.hora||D.pluma[global].t,true);
  slider.value=Math.max(0,i);prev.disabled=i<=0;plus.disabled=i>=NT-1;
  $('.ocn-time').textContent=!a?'—':fecha(a.hora);
  $('.ocn-type').textContent=tipo(i);
  const vp=capa(i);
  $('.ocn-hour').textContent=empty?(home?t('El frente aún no llega a Llolleo','The front has not reached Llolleo yet','A frente ainda não chegou a Llolleo'):nulos())
   :vp.t_h==null?t('Nuestra deriva cubre hasta el ','Our drift runs through ','Nossa deriva vai até ')+finMar()+t(' (último forzado disponible)',' (latest forcing available)',' (último forçante disponível)')
   :home&&fueraDeDeriva(D.pluma[global].t)?ultimoMapa()+' · '+fecha(horaDe(vp.t_h))+' · '+ultimoBalance()
   :t('Mapa cada 3 h','Map every 3 h','Mapa a cada 3 h')+' · '+fecha(new Date(t0Mar+vp.t_h*36e5).toISOString().slice(0,16))+' · '+resol();
  if(home)document.querySelector('#ley-movil-mar .ocn-hour').textContent=$('.ocn-hour').textContent;
  const data=[[t('Llegó al mar','Reached the sea','Chegou ao mar'),b?.entrada_t[1]],[t('Disuelto en el área','Dissolved in the area','Dissolvido na área'),b?.disuelto_t[1]],[t('Removido','Removed','Removido'),b?.removido_t[1]],[t('Salió del área','Left the area','Saiu da área'),b?.salio_t[1]]];
  $('.ocn-kpis').innerHTML=data.map(([l,v])=>'<div><span>'+l+'</span><b>'+masa(v)+'</b></div>').join('');
  if(home)document.querySelector('#cifras-costa').innerHTML=$('.ocn-kpis').innerHTML;
  $('.ocn-rango').innerHTML=!b?(home?t('El modelo fluvial aún no registra la llegada del derrame a Llolleo.','The river model has yet to show the spill reaching Llolleo.','O modelo fluvial ainda não indica a chegada do derramamento a Llolleo.'):nulos()):t('Medianas del conjunto. La franja es el rango del disuelto (percentiles 5 a 95): ','Ensemble medians. The band is the dissolved range (5th to 95th percentiles): ','Medianas do conjunto. A faixa é a faixa do dissolvido (percentis 5 a 95): ')+masa(b.disuelto_t[0])+' – '+masa(b.disuelto_t[2])+'.';
  $('.ocn-extra').innerHTML=!b?'':t('El 90 % de la masa disuelta está a menos de ','90% of the dissolved mass is within ','90% da massa dissolvida está a menos de ')+'<b>'+f(b.dist_p90_km[1],0)+' km</b>'+t(' de la desembocadura',' of the river mouth',' da foz')+' ('+f(b.dist_p90_km[0],0)+'–'+f(b.dist_p90_km[2],0)+'). '+(sinLimite(capaSel.esp)?notaFondo(capaSel.esp):'<b>'+f(b.area_sobre_limite_km2[1],0)+' km²</b> '+t('sobre el límite de riego','above the irrigation limit','acima do limite de irrigação')+' ('+limTxt(MAR.especies[capaSel.esp].limite_riego_mg_L)+' mg/L)'+t(' en la malla de 2 km.',' on the 2 km grid.',' na grade de 2 km.'));
  $('.ocn-notice').textContent=empty?nulos():aviso();
  timeline(i);draw(forzar)
 }
 return {update,play,el,stop:()=>ob.disconnect()}
}
function botones(){for(const a of controles){a.play.textContent=timer?'Ⅱ':'▶︎';a.play.setAttribute('aria-label',timer?t('Pausar','Pause','Pausar'):t('Reproducir','Play','Reproduzir'))}}
function pause(){clearInterval(timer);timer=0;botones()}
function cambiar(j,libre=false){i=Math.max(libre?-1:0,Math.min(NT-1,j));for(const a of controles)a.update()}
function idioma(){
 creditos();cronica(document.querySelector('.mapcard'),D.pluma[global].t,false);pause();for(const c of controles)c.stop();controles.length=0;
 for(const el of document.querySelectorAll('.ocn')){el.lang=short();controles.push(construir(el))}
 botones();cambiar(i,true);resumen(global);
 document.querySelectorAll('[data-zona=mar]').forEach(e=>tarjeta(e,global));
}
function hora(k){cronica(document.querySelector('.mapcard'),D.pluma[k].t,false);if(global===k)return;global=k;pause();cambiar(indice(k),true);resumen(k)}
function vista(v,k){pause();hora(k);if(v==='mar')for(const a of controles)if(a.el.id==='oceano-home')a.update()}
// El mapa del Resumen y el panel del mar muestran la misma especie (#63: ya no es solo el Mn)
const tieneMar=p=>!!MAR?.especies?.[p];
function especie(p){
 if(!tieneMar(p)||capaSel.esp===p)return;
 capaSel.esp=p;if(sinLimite(p))capaSel.q=1;
 for(const a of controles)a.update(true);resumen(global);
 document.querySelectorAll('[data-zona=mar]').forEach(e=>tarjeta(e,global));
}
window.Litoral={mini,hora,vista,tarjeta,idioma,tieneMar,especie};
document.addEventListener('leave-map',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('click',e=>{if(e.target.closest('[data-sub],[data-tab]'))pause()});
idioma();
})();
