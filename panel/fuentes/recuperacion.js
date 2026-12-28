// Escenario condicionado a la hora de cese informada por la empresa. No modifica mediciones ni la simulación fluvial.
// La proyección parte del último valor simulado, cuando la descarga del 19 y 20 ya pasó por los cuatro puntos.
// Los insumos y los resultados de la versión de referencia siguen disponibles en conjuntos.js.
(()=>{
 const db=window.__DATOS;
 // Columnas de la tabla: la última muestra hasta el cese del 4.º episodio, la última muestra disponible y el valor
 // simulado al final de la simulación (punto de partida de la proyección). Las fechas salen de los datos.
 const cese=db.cortes[0].cese_principal,partida=db.cortes[0].fin_mapa;
 const metales=db.mediciones.filter(r=>r.param==='mn'&&Number.isFinite(r.valor)&&r.t<=partida);
 const ultima=(pt,hasta)=>metales.filter(r=>r.punto===pt&&r.t<=hasta).sort((a,b)=>b.t.localeCompare(a.t))[0];
 const simulado=pt=>db.simulacion.find(r=>r.punto===pt&&r.param==='mn'&&r.t===partida);
 const rec=db.recuperacion.map(r=>{
   const a=ultima(r.punto,cese),b=ultima(r.punto,partida);
   const s=simulado(r.punto),sobre=v=>Math.max(0,v-r.fondo_previo),exceso=sobre(s.mejor);
   const plazo=(vm,ex)=>vm==null?null:ex<=.2*r.fondo_previo?0:vm*Math.log2(ex/(.2*r.fondo_previo));
   const dias=vm=>plazo(vm,exceso);
   const {exceso_18dic,...params}=r;
   return {...params,inicio:partida,cese:cese,muestra_cese:a.t,mn_cese:a.valor,muestra_ult:b.t,mn_ult:b.valor,mn_inicial:s.mejor,mn_inicial_lo:s.p05,mn_inicial_hi:s.p95,exceso_inicial:exceso,exceso_lo:sobre(s.p05),exceso_hi:sobre(s.p95),
    dias_a_fondo:dias(r.vida_media_d),dias_a_fondo_lento:dias(r.vida_media_lenta_d),dias_a_fondo_rapido:dias(r.vida_media_rapida_d)};
 });
 // Repetir el ciclo estacional del modelo original, con las medianas DGA en Los Almendros.
 const c=Array(12).fill(null);
 db.dga_clima.filter(r=>r.param==='mn'&&r.estacion==='05722002').forEach(r=>c[r.mes-1]=r.p50);
 const meses=c.map((v,i)=>{
  if(v!==null)return v;
  let a=1,b=1;
  while(c[(i+12-a)%12]===null)a++;
  while(c[(i+b)%12]===null)b++;
  return (c[(i+12-a)%12]*b+c[(i+b)%12]*a)/(a+b);
 });
 const diaMs=86400000;
 const start=Date.parse(partida.slice(0,10)+'T00:00:00Z');
 function estacion(t) {
  const pos=((t-Date.UTC(t.getUTCFullYear(),0,1))/diaMs+1-15)/30.44;
  const idx=Math.floor(pos),f=pos-idx;
  return (1-f)*meses[(idx+12)%12]+f*meses[(idx+13)%12];
 }
 const jm=rec.find(r=>r.punto==='RM-LA');
 const inicioBase=estacion(new Date(start));
 // La masa retenida aguas arriba de Junta Molina viene de anual.py: mediana de las 100 simulaciones aceptadas.
 const escenarios=db.anual_escenarios;
 const anual=Array.from({length:366},(_,dia)=>{
   const t=new Date(start+dia*diaMs),base=estacion(t);
   const row={dia,t:t.toISOString().slice(0,10),base};
   for(const e of escenarios){
    // Evitar contar el sedimento dos veces. Cada escenario comienza en la concentración que el modelo estima para esa fecha.
    const sed=e.aporte_inicial*2**(-dia/(365.25*e.vida_media_anios));
    const cola=(jm.mn_inicial-inicioBase-e.aporte_inicial)*2**(-dia/jm.vida_media_d);
    row[e.id+'_sed']=sed;row[e.id+'_cola']=cola;
    row[e.id]=base+cola+sed;
   }
   return row;
 });
 const resumen=escenarios.map(e=>{
  const fin=anual[365],v=fin[e.id];
  return {...e,aporte_un_anio:fin[e.id+'_sed'],mn_un_anio:v,veces_fondo_un_anio:v/fin.base,
   dias_bajo_umbral:anual.find(r=>r[e.id]<=.53)?.dia??null,sobre_umbral_un_anio:v>.53,sobre_riego_un_anio:v>.2};
 });
 for(const [k,v] of Object.entries({recuperacion:rec,anual,anual_escenarios:resumen})){
   db[k]=v;
 }
})();
