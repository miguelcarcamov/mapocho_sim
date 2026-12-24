(()=>{
 const {tm,nf,MESL,icono,need}=window.LB;
 function nodo(tipo,clase,texto){
  const n=document.createElement(tipo);n.className=clase;
  if(texto!=null)n.textContent=texto;
  return n;
 }
 dash.draw('linea-tiempo',el=>{
   const conjuntos=need(el,'cronologia','descarga');if(!conjuntos)return;
   const [cr,desc]=conjuntos;
   const qmax=d3.max(desc,r=>r.q_informado_ls);
   el.replaceChildren();
   for(const c of cr){
     const f=tm(c.fecha),end=d3.timeDay.offset(f,1);
     let qty=0,ms=0;
     for(const r of desc){
       const duration=Math.max(0,Math.min(+end,+tm(r.fin))-Math.max(+f,+tm(r.inicio)));
       ms+=duration;qty+=duration*(r.q_informado_ls);
     }
     // El balance de la empresa parte el 27 de noviembre a las 14:00. Antes de esa fecha no informa caudal.
     if(c.fecha<'2026-11-27')ms=0;
     const q=ms?qty/ms:null;
     const li=nodo('li','tl-item'),marca=nodo('div','tl-marca'),bar=nodo('span',ms?'tl-barra':'tl-sin');
     if(ms)bar.style.height=Math.round(6+34*Math.sqrt(q/qmax))+'px';
     bar.setAttribute('aria-hidden','true');marca.append(bar);
     const cuerpo=nodo('div','tl-cuerpo'),fecha=nodo('time','tl-fecha',f.getDate()+' de '+MESL[f.getMonth()]);
     fecha.dateTime=c.fecha;
     const pie=nodo('div','tl-pie');
     pie.append(nodo('span','tl-q',ms?nf(q,1)+' L/s informados'+(ms<end-f?' · hasta las 14:00':' · promedio del día'):c.fecha<'2026-11-27'?'Sin caudal en el balance de la empresa':'Sin balance de descarga'));
     if(c.fecha==='2026-11-25')pie.append(nodo('span','tl-q','La empresa estimó primero 5.600 m³ y después entre 6.500 y 8.500 m³'));
     const links=nodo('div','tl-enlaces');
     c.fuentes.forEach(({medio,url})=>{
       const a=nodo('a','tl-fuente',medio);a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);
     });
     pie.append(links);cuerpo.append(fecha,nodo('p','tl-txt',c.texto),pie);li.append(marca,cuerpo);el.append(li);
   }
 });
 const explicaciones={
  vida:['Manganeso disuelto en Túnel Ortiga','veces la referencia para la vida acuática',window.LBcifras.texto('El 19 de diciembre se midieron {{mn_dis_max}} mg/L de manganeso disuelto. La referencia para exposición prolongada es de 0,53 mg/L. La comparación es solo orientativa, porque esa referencia rige para aguas con un pH de 5,8 a 8,4 y ese día el pH era menor que 4.')],
  potable:['Agua del río en Junta Molina','veces el límite para el agua potable',window.LBcifras.texto('La muestra del río alcanzó los {{mn_max_rmla:2}} mg/L de manganeso. El límite para el agua potable es de 0,1 mg/L. La muestra se tomó en el río, antes del tratamiento. Las muestras anteriores al derrame también superaban ese límite.')],
  piscinas:['Volumen declarado por la empresa','piscinas olímpicas',window.LBcifras.texto('Los {{vol_informado}} m³ que la empresa informó hasta las 14:00 del 22 de diciembre llenarían unas {{piscinas_n}} piscinas de 2.500 m³ cada una. El cierre del balance se explica en Cronología.')],
  caudal:['Mayor caudal informado','piscinas olímpicas por hora',window.LBcifras.texto('Entre el {{q_max_dia1}} y el {{q_max_dia2}} de diciembre, la descarga promedió {{q_max}} litros por segundo. A ese ritmo se llenaría una piscina olímpica en poco más de una hora.')],
  dias_muerte:['Duración de la exposición en Junta Molina','días por encima de la referencia',window.LBcifras.texto('Entre una muestra y la siguiente se supone un cambio gradual. Con ese supuesto, el manganeso disuelto habría superado los 7,98 mg/L durante unas {{jm_horas_corto}} horas.')],
  plantas:['Capacidad de las plantas de agua potable','veces la concentración máxima tratable',window.LBcifras.texto('En Junta Molina, la concentración de manganeso llegó a {{mn_max_rmla:2}} mg/L. Según los antecedentes de prensa, las plantas podían tratar hasta 1,2 mg/L.')],
  mar:['Manganeso que habría llegado al mar','toneladas de manganeso',window.LBcifras.texto('Hasta las {{fin_hora}} del {{fin_dia}} de diciembre, la mediana de las simulaciones es de unas {{mn_mar_med}} toneladas por encima del aporte natural. El intervalo central del 90 % va de {{mn_mar_med.lo:1}} a {{mn_mar_med.hi:1}} toneladas.')]
 };
 dash.draw('comparaciones',el=>{
   const D=need(el,'comparaciones');if(!D)return;
   el.replaceChildren();
   for(const c of D[0]){
     const [titulo,unidad,texto]=explicaciones[c.id]||[c.titulo,c.unidad,c.texto];
     const d=nodo('div','cmp-c'),ic=nodo('span','cmp-ic');ic.append(icono(c.icono));
     d.append(ic,nodo('p','cmp-h',titulo),nodo('div','cmp-n',nf(c.cifra,c.formato==='coma1'||c.id==='potable'?1:0)),nodo('div','cmp-u',unidad),nodo('p','cmp-t',texto));
     el.append(d);
   }
 });
})();
