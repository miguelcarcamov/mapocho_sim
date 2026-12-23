// Las comparaciones entre períodos conservan el punto y la fracción medida.
(()=>{
 const {ST,PAR,PT,uni,nf,MES}=window.LB,D=window.__DATOS;
 const fmt=(x,d=4)=>x==null?'Sin dato':Number(x).toLocaleString('es-CL',{maximumFractionDigits:d});
 const when=t=>Number(t.slice(8,10))+' '+MES[+t.slice(5,7)-1]+' '+t.slice(0,4)+' · '+t.slice(11,16)+' h';
 const list=(p,k)=>D.mediciones.filter(r=>r.punto===p&&r.param===k&&r.valor!=null).sort((a,b)=>a.t.localeCompare(b.t));
 const cell=(title,value,unit,caption)=>'<div><span>'+title+'</span><b>'+value+' <small>'+unit+'</small></b><em>'+caption+'</em></div>';
 const samples=n=>n+' muestra'+(n===1?'':'s');
 const point=(key,value)=>{ST[key]=value;document.querySelector('[data-st="'+key+'"]').value=value};
 document.querySelector('.comparejump').addEventListener('click',()=>{point('cmppt','RM-LA');point('hpar','mn')},true);
 document.querySelector('.fieldjump').addEventListener('click',()=>point('croppt','RM-LA'),true);
 dash.draw('antes',el=>{
   const p=ST.cmppt,k=ST.hpar,u=uni(k),rows=list(p,k),pre=rows.filter(r=>r.t<'2026-11-25'),ev=rows.filter(r=>r.t>='2026-11-25'),last=ev.at(-1);
   const summary=D.parametros_sma.find(r=>r.punto===p&&r.param===k);
   const a=summary?.mediana_previa??d3.median(pre,r=>r.valor),b=summary?.mediana_evento??d3.median(ev,r=>r.valor),v=last?.valor??b;
   const n=summary?.n_previo??pre.length,m=summary?.n_evento??ev.length;
   const diff=k==='ph',ratio=diff?v-a:v/a,answer=Number.isFinite(ratio)?(diff&&ratio>0?'+':'')+fmt(ratio,2):'Sin dato';
   const ref=last?'Última medición':'Mediana durante el derrame';
   el.innerHTML='<div class="readout"><strong>'+PAR[k]+' en '+PT[p].n+'</strong><span>Datos de 2026</span></div><div class="metrics">'+
      cell('Antes del derrame',fmt(a),u,'Mediana de '+samples(n))+
      cell('Durante el derrame',fmt(b),u,'Mediana de '+samples(m))+
      (last?cell('Última medición',fmt(last.valor),u,when(last.t)):cell('Última medición','Sin dato individual','','Solo hay datos agrupados'))+
      cell(diff?'Cambio de pH':'Cambio respecto de la mediana previa',answer,diff?'unidades':'×',ref+(diff?' menos la mediana previa':' dividida por la mediana previa'))+
      '</div><p class="lb-pie">'+(summary?'El período previo abarca de enero al 24 de noviembre de 2026.':'Para este parámetro solo hay muestras previas del 21 al 24 de noviembre.')+
      ' El derrame comenzó el 25 de noviembre.'+
      (summary?.pct_bajo_deteccion_previo>0?' El '+fmt(summary.pct_bajo_deteccion_previo,1)+' % de las muestras previas quedó bajo el límite de detección. La comparación es aproximada.':'')+
      (last?' La última medición corresponde a una sola muestra.':' La base no incluye la fecha ni el valor de la última muestra individual para este parámetro.')+'</p>';
 });
 dash.draw('plantas',el=>{
   const p=ST.plantpt,r=D.vida_modelos.find(x=>x.punto===p&&x.indicador==='cociente_largo_medio');
   if(!r){el.textContent='Sin estimación de exposición en este punto.';return}
   const v=r.valor*.53;
   const ens=D.vida_ensayos.filter(e=>['alga','planta'].includes(e.grupo)).sort((a,b)=>b.grupo.localeCompare(a.grupo));
   el.innerHTML='<p class="flow-example">En <b>'+PT[p].n+'</b>, el promedio estimado de manganeso disuelto durante el derrame fue de <b>'+nf(v,2)+' mg/L</b>. Igualó o superó el valor de referencia en '+ens.filter(e=>v>=e.mg_L).length+' de los '+ens.length+' ensayos.</p><div class="taxa three">'+ens.map(e=>{
     const planta=e.grupo==='planta',pct=e.efecto.includes('50')?50:10;
     const what=planta?'el número de frondas':pct===10?'el crecimiento':'el contenido de clorofila';
     return '<article><svg aria-hidden="true"><use href="#ic-'+(planta?'planta':'micro')+'"/></svg><h4>'+(planta?'Lenteja de agua':'Microalga verde')+'</h4><i>'+e.especie+'</i><b>'+fmt(e.mg_L)+' mg/L · '+e.duracion.replace(/ d$/,' días')+'</b><p>El ensayo registró un cambio del '+pct+' % en '+what+' (CE'+pct+').</p><span class="'+(v>=e.mg_L?'reached':'below')+'">'+(v>=e.mg_L?'Iguala o supera el valor del ensayo':'Por debajo del valor del ensayo')+'</span></article>';
   }).join('')+'</div>';
 });
 dash.draw('riego',el=>{
   const p=ST.croppt;
   const ex=D.excedencias.filter(r=>r.punto===p&&r.umbral_id==='nch1333');
   el.innerHTML='<div class="readout"><strong>Agua del río en '+PT[p].n+'</strong><span>Muestras fuera de los límites para riego</span></div><div class="irrigation">'+ex.map(e=>{
     const k=e.param,ph=k==='ph',u=uni(k),a=list(p,k).filter(r=>r.t>='2026-11-25').at(-1);
     const out=a&&(ph?(a.valor<5.5||a.valor>9):a.valor>e.limite);
     return '<article><h4>'+PAR[k]+'</h4><span>'+(ph?'Rango de 5,5 a 9,0':'Máximo de '+nf(e.limite,e.limite<1?2:0)+' '+u)+'</span><div class="bar"><i style="width:'+e.pct_fuera+'%"></i></div><b>'+e.n_fuera+' de '+e.n+'</b> muestras ('+fmt(e.pct_fuera,1)+' %)<p>'+(e.n_previo?'Antes del derrame · '+e.n_fuera_previo+' de '+e.n_previo+' muestras fuera del límite':'')+'</p><p>Última muestra · '+(a?when(a.t)+'<br><strong>'+fmt(a.valor)+' '+u+'</strong> · '+(out?'Fuera del límite':'Dentro del límite'):'Sin dato')+'</p></article>';
   }).join('')+'</div>';
 });
})();
