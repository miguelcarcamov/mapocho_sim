// Series horarias en las dos rutas. Los cálculos se hacen en horas transcurridas del modelo (hora local de Chile).
(()=>{
'use strict';
const D=window.__DATOS,B=D.bocatoma_horaria,M=D.desembocadura,P=D.base_transporte[0];
const b=B.map(r=>r.rio_mg_L),m=M.map(r=>Math.max(0,r.mn_mejor_mg_L-r.mn_fondo_mg_L)),be=B.map(r=>Math.max(0,r.rio_mg_L-r.fondo_mg_L));
const ini=B.findIndex(r=>r.t===P.fecha_cierre+'T00:00'),fin=ini+24,N=B.length-1;
// caudal de referencia de Las Mercedes: la cifra merc_q de la tabla «resumen» (panel/analisis/cifras_texto.py)
const sol={km:21,v:1,q:D.resumen.find(r=>r.id==='merc_q').valor,cierre:ini,mar:5,mezcla:0};
const mez=D.supuestos_costa;
const num=v=>v==null?null:Math.round(v*1e6)/1e6;
const at=(s,h)=>h<0||h>N?null:s[Math.floor(h)]+(s[Math.ceil(h)]-s[Math.floor(h)])*(h%1);
const atraso=(km,v)=>km/3.6/v;
// Se interrumpe el ingreso de agua nueva. El agua ya captada se desplaza sin pérdidas ni aportes laterales.
function canal(h,km=sol.km,v=sol.v,cut=sol.cierre){
 const src=h-atraso(km,v);
 return src>=cut?null:at(b,src);
}
// La mezcla se evalúa en el eje del recorrido. Se desconoce la dirección de la corriente costera.
function params(km,j){
 const {corriente_m_s:v,profundidad_m:h}=mez[j],t=km*1000/v;
 const sy=Math.max(15,Math.sqrt(0.0108*Math.pow(t,2.34))/100);
 return {lag:t/3600,f:km===0?1:Math.min(1,P.q_maipo_m3s/(Math.sqrt(2*Math.PI)*sy*h*v))};
}
function mar(h,km=sol.mar,j=sol.mezcla){
 const {lag,f}=params(km,j),c=at(m,h-lag);
 return c==null?null:c*f;
}
// Comparar el mismo pulso máximo en los tres escenarios, con las mismas unidades que la serie horaria.
const alta=Math.max(...m);
for(const r of D.oceano){
 const v=mez.map((_,j)=>alta*params(r.km,j).f);
 r.mn=num(v[0]);r.mn_bajo=num(Math.min(...v));r.mn_alto=num(Math.max(...v));
}
const pico=3.6*alta*P.q_maipo_m3s;
for(const r of D.supuestos_costa)r.flujo_pico_kg_h=num(pico);
for(const r of D.oceano_resumen)if(r.id==='flujo')r.valor=num(pico);
const acumulado=[0];
for(let i=1;i<=N;i++)acumulado[i]=acumulado[i-1]+3.6*(be[i-1]+be[i])/2;
const masa=(h,cut=sol.cierre)=>sol.q*acumulado[Math.min(h,cut)];
const canalKm=[0,5,15,21,28,50,75,100],marKm=[1,2,5,10];
function calcular(){
 D.escenario_canal=B.map(({t,rio_mg_L},h)=>{
  const r={t,rio_mg_L,caudal_sup_m3_s:sol.q,velocidad_sup_m_s:sol.v,cierre_sup:B[sol.cierre]?.t||'sin cierre',km_elegido:sol.km,transito_h:num(atraso(sol.km,sol.v)),mn_canal_mg_L:num(canal(h)),estado:h<atraso(sol.km,sol.v)?'Sin hora de origen':canal(h)==null?'Sin nueva entrada en este tramo':'Captación supuesta',kg_adicionales_captados:num(masa(h)),kg_adicionales_si_sigue_abierto:num(masa(h,N+1))};
  for(const k of canalKm)r['mg_L_km_'+k]=num(canal(h,k));return r;
 });
 D.escenario_mar=M.map((d,h)=>{
  const r={t:d.t,rio_mg_L:d.mn_mejor_mg_L,exceso_rio_mg_L:num(m[h]),km_elegido:sol.mar,corriente_sup_m_s:mez[sol.mezcla].corriente_m_s,profundidad_sup_m:mez[sol.mezcla].profundidad_m,transito_h:num(params(sol.mar,sol.mezcla).lag),aporte_mg_L:num(mar(h))};
  for(let j=0;j<3;j++)for(const k of marKm)r[['central','lenta','rapida'][j]+'_mg_L_km_'+k]=num(mar(h,k,j));
  return r;
 });
}
calcular();
const line=D.canal_trazado.map((r,i,a)=>({lon:r.lon,lat:r.lat,km:0}));
for(let i=1;i<line.length;i++){
 const u=line[i-1],w=line[i];
 w.km=u.km+Math.hypot((u.lon-w.lon)*111.32*Math.cos(w.lat*Math.PI/180),(u.lat-w.lat)*110.92);
}
const locationAt=k=>line[d3.bisector(x=>x.km).center(line,k)];
const R=window.Rutas={sol,mez,canal,mar,params,calcular,masa,ini,fin,N,atraso,b,m,locationAt,line,canalKm,marKm};
})();
