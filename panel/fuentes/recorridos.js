(()=>{
'use strict';
const R=window.Rutas,D=window.__DATOS,L=window.LB,{tm,nf,fv}=L,{sol,N}=R;
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const u=v=>v==null?'Sin estimación':(v>0&&v<.001?'< 0,001':nf(v,v<1?3:2))+' mg/L';
const t=h=>D.bocatoma_horaria[h].t, fechas=R.b.map((_,i)=>tm(t(i)));
const fecha=h=>{const i=Math.round(h);if(i<0||i>N)return 'Fuera de la serie';const f=fechas[i];return f.getDate()+' '+L.MES[f.getMonth()]+' · '+t(i).slice(-5)};
const getH=()=>(window.pasoMapa??N);
const morado='#754495',aqua='#008982',azul='#176699';
const tramos=all('[data-zona]'),reloj=$('.reloj-zona input');
const celda=(tit,n,sub)=>'<article><span>'+tit+'</span><b>'+n+'</b><small>'+sub+'</small></article>';
const calcMax=(s,h)=>{let ix=-1;for(let i=0;i<=h;i++)if(s[i]!=null&&(ix<0||s[i]>s[ix]))ix=i;return {v:s[ix],i:ix}};
let series,dominios;
const sinCanal=h=>h<R.atraso(sol.km,sol.v)?'Sin dato previo':'Sin estimación';
const texto=(k,h)=>({toma:'Manganeso total estimado en el río',canal:series.canal[h]==null&&h>=sol.cierre?'Km '+sol.km+' · Se desconoce cuánto manganeso quedó tras el cierre.':'Km '+sol.km+' · '+(h<sol.cierre?'Captación supuesta':'Agua captada antes del cierre')+' · '+nf(sol.v,1)+' m/s',rio:'Manganeso total antes de la mezcla',mar:'Aporte adicional a '+sol.mar+' km · '+nf(R.mez[sol.mezcla].corriente_m_s,2)+' m/s'})[k];

function mini(e,k,alto=40){
 const s=series[k],color=dominios[k],height=alto,width=alto>50?320:270;
 const svg=d3.select(e).append('svg').attr('viewBox','0 0 '+width+' '+height).attr('preserveAspectRatio','none').attr('aria-hidden','true');
 const x=i=>4+(width-8)*i/N, y=d3.scaleLinear([0,d3.max(s)||1],[height-4,5]);
 svg.append('path').attr('fill',color).attr('opacity',.10).attr('d',d3.area().defined(d=>d!=null).x((_,i)=>x(i)).y0(height-4).y1(y)(s));
 svg.append('path').attr('fill','none').attr('stroke',color).attr('stroke-width',1.8).attr('vector-effect','non-scaling-stroke').attr('d',d3.line().defined(d=>d!=null).x((_,i)=>x(i)).y(y)(s));
 const line=svg.append('line').attr('stroke',color).attr('y1',0).attr('y2',height-2).attr('stroke-width',1.1),dot=svg.append('circle').attr('r',3.6).attr('fill',color).attr('stroke','#fff');
 e.move=h=>{line.attr('x1',x(h)).attr('x2',x(h));dot.attr('cx',x(h)).attr('cy',y(s[h])??0).style('display',s[h]==null?'none':'')};
}
function reiniciar(){
 series={toma:R.b,canal:D.escenario_canal.map(r=>r.mn_canal_mg_L),rio:D.desembocadura.map(r=>r.mn_mejor_mg_L),mar:D.escenario_mar.map(r=>r.aporte_mg_L)};
 series.abierto=R.b.map((_,h)=>R.canal(h,sol.km,sol.v,N+1));
 dominios={toma:aqua,canal:morado,abierto:morado,rio:aqua,mar:azul};
 for(const e of tramos){let g=e.querySelector('i');g.replaceChildren();mini(g,e.dataset.zona==='canal'&&e.closest('[data-serie=inicio]')?'abierto':e.dataset.zona)}
}
R.detalle=mar=>{
 const box=$('#lectura-tramos');
 box.innerHTML=(mar?R.marKm:[0,21,50,100]).map(k=>'<button type="button" aria-pressed="'+(k===(mar?sol.mar:sol.km))+'" data-km="'+k+'"><b>'+k+' km</b><span></span></button>').join('');
 box.querySelectorAll('button').forEach(button=>button.onclick=()=>{
 const sel=$('[data-ruta='+(mar?'mar':'km')+']');sel.value=button.dataset.km;sel.dispatchEvent(new Event('change'));
 });
 let e=$('#detalle-mini');e.replaceChildren();mini(e,mar?'mar':'canal',89);e.onclick=ev=>{let r=e.getBoundingClientRect();R.hora(N*(ev.clientX-r.left)/r.width)}};
function balanceCanal(h){
 const km=sol.km,lag=R.atraso(km,sol.v),masa=R.masa(h),total=R.masa(h,N+1),dif=total-masa;
 const kg=v=>v>=1000?nf(v/1000,2)+' t':nf(v,1)+' kg';
 const hasta=calcMax(series.toma,h),pico=calcMax(series.canal,h);
 const closed=h>=sol.cierre;
 $('#balance-canal').innerHTML=celda('Captación continua',kg(total),'Manganeso adicional hasta la hora elegida')+celda(sol.cierre>N?'Sin cierre':'Con el cierre elegido',kg(masa),'Entrada acumulada a '+nf(sol.q,2)+' m³/s')+celda('Diferencia por el cierre',kg(dif),total?nf(100*dif/total,1)+' % de lo que habría entrado':'Sin aporte adicional');
 $('#texto-canal').innerHTML='Con una velocidad de <b>'+nf(sol.v,1)+' m/s</b>, el agua '+(km?'tardaría <b>'+nf(lag,1)+' horas</b> en recorrer '+km+' km. ':'se evalúa en la entrada. ')+(pico.i>=0?'Hasta la hora elegida, el máximo estimado en este tramo sería <b>'+u(pico.v)+'</b> ('+fecha(pico.i)+'). ':'Aún falta información para estimar la concentración en este tramo. ')+(closed?'La curva del canal termina cuando pasa el último aporte anterior al cierre. El agua que quedó en el canal puede contener manganeso.':'El escenario supone captación continua hasta la hora elegida.');
 $('#canal-origen').innerHTML='El río frente a la bocatoma alcanzó un máximo estimado de <b>'+u(hasta.v)+'</b> ('+fecha(hasta.i)+'). '+(hasta.i>=sol.cierre?'En el escenario elegido, la compuerta ya estaba cerrada cuando pasó ese máximo.':'El escenario elegido permite que ese máximo entre al canal.');
 const muestra=R.b.filter((r,i)=>t(i).startsWith('2026-12-02'));
 $('#contraste-toma').innerHTML='Ese día se informaron <b>5,56 mg/L</b> en la bocatoma. En el río, la simulación varió entre <b>'+nf(d3.min(muestra),2)+' y '+u(d3.max(muestra))+'</b>. La muestra cae dentro de ese rango. Sin la hora exacta de la toma, no se puede calcular el error de la estimación.';
}
function balanceMar(h){
 const a=R.params(sol.mar,sol.mezcla),orig=h-a.lag,valor=R.mar(h),mx=calcMax(series.mar,h);
 $('#balance-mar').innerHTML=celda('Tiempo de viaje',nf(a.lag,1)+' h','Hasta '+sol.mar+' km desde Llolleo')+celda('Aporte a '+sol.mar+' km',u(valor),valor==null?'La salida es anterior al inicio de la serie':'Exceso de manganeso sobre el aporte inicial')+celda('Reducción por mezcla',nf((1-a.f)*100,1)+' %','Respecto del mismo aporte al salir del río');
 const aporte=valor==null?null:valor/a.f;
 $('#texto-mar').innerHTML=valor==null?'El agua que pasaría por este punto a la hora elegida salió del río antes del inicio de la simulación. Adelanta la hora para ver su evolución.':'El agua que pasaría ahora por el km '+sol.mar+' salió del Maipo con <b>'+u(aporte)+'</b> de manganeso adicional. La mezcla lo reduciría a <b>'+u(valor)+'</b>. '+(mx.v>0?'El mayor aporte hasta la hora elegida sería <b>'+u(mx.v)+'</b> ('+fecha(mx.i)+').':'Aún no se observa un aumento respecto del valor inicial.');
 $('#tabla-mar').innerHTML=R.marKm.map(k=>{
  const s=D.escenario_mar.map(r=>r[['central','lenta','rapida'][sol.mezcla]+'_mg_L_km_'+k]),p=calcMax(s,h);
  return '<tr class="'+(k===sol.mar?'elegida':'')+'"><td>'+k+' km</td><td>'+nf(R.params(k,sol.mezcla).lag,1)+' h</td><td>'+u(s[h])+'</td><td>'+u(p.v)+'</td><td>'+(p.v>0?fecha(p.i):'—')+'</td></tr>'
 }).join('');
 $('#maipo-ahora').textContent=u(series.rio[h]);
}
function onda(el,mar){
 const k=mar?'mar':'canal',s=series[k],ref=mar?R.m:R.b,c=dominios[k];
 const lab=mar?'Exceso de manganeso (mg/L)':'Manganeso total (mg/L)';
 const a=mar?'Salida del Maipo':'Río en la bocatoma',b=mar?'Mar a '+sol.mar+' km':'Canal en el km '+sol.km;
 const f=L.frame(el,{h:238,m:{l:39,t:24,r:15,b:29},label:lab+' · '+a+' y '+b});
 const x=d3.scaleTime().domain([fechas[0],fechas[N]]).range([0,f.w]),y=d3.scaleLinear().domain([0,d3.max(ref)*1.05]).range([f.h,0]).nice(4);
 L.axes(f,x,y,{xf:L.fD,ylab:lab,xgap:90});
 if(!mar&&sol.cierre<=N){
   let x0=x(fechas[sol.cierre]);
   f.g.append('rect').attr('x',x0).attr('width',f.w-x0).attr('height',f.h).attr('fill','#865bb3').attr('opacity',.08);
   f.g.append('line').attr('x1',x0).attr('x2',x0).attr('y2',f.h).attr('stroke',morado).attr('stroke-dasharray','4 4');
   f.g.append('text').attr('x',x0-6).attr('y',12).attr('fill',morado).attr('text-anchor','end').attr('font-size',11).text('Cierre supuesto');
 }
 for(const [arr,col] of [[ref,aqua],[s,c]]){
   f.g.append('path').attr('fill','none').attr('stroke',col).attr('stroke-width',arr===s?2.3:1.8).attr('stroke-dasharray',arr===s?null:'5 2').attr('d',d3.line().defined(v=>v!=null).x((v,i)=>x(fechas[i])).y(y)(arr));
 }
 const line=f.g.append('line').attr('stroke','#253a4c').attr('y2',f.h);
 const point=f.g.append('circle').attr('r',5).attr('fill',c).attr('stroke','white').attr('stroke-width',2);
 el.move=h=>{const px=x(fechas[h]);line.attr('x1',px).attr('x2',px);point.attr('cx',px).attr('cy',y(s[h])??0).style('display',s[h]==null?'none':'')};
 el.move(getH());
 L.hover(f,x,fechas.map((date,i)=>({x:date,rows:[fecha(i),[a,u(ref[i]),aqua],[b,s[i]==null&&!mar?sinCanal(i):u(s[i]),c]]})));
 L.legend(f,[{n:a,c:aqua},{n:b,c}]);
 f.svg.style('cursor','pointer').on('click',ev=>{const [pos]=d3.pointer(ev,f.g.node());R.hora(N*pos/f.w)});
}
R.actualizar=(h,modo)=>{
 window.pintarRed?.(h);
 const z=modo==='PAC'?'mar':'canal';
 for(const el of tramos){
  const k=el.dataset.zona;
  if(k==='mar'){window.Litoral.tarjeta(el,h);continue}
  const abierto=k==='canal'&&el.closest('[data-serie=inicio]'),v=abierto?series.abierto[h]:series[k][h];
  el.querySelector('strong').textContent=k==='canal'&&v==null?sinCanal(h):u(v);
  el.querySelector('i').move(h);el.querySelector('em').textContent=abierto?'Km '+sol.km+' · Si la toma siguiera abierta, con el agua a '+nf(sol.v,1)+' m/s.':texto(k,h)
 }
 if(modo){
   const v=series[z][h],mar=modo==='PAC';
   $('#detalle-valor').textContent=!mar&&v==null?sinCanal(h):u(v);
   $('#detalle-valor').classList.toggle('largo',v==null);
   $('#detalle-mini').move?.(h);
   all('#lectura-tramos button').forEach(btn=>{
    const k=+btn.dataset.km,w=mar?R.mar(h,k):R.canal(h,k);
    btn.querySelector('span').textContent=w==null?'—':w>0&&w<.001?'< 0,001':nf(w,w<1?3:2);
   });
   $('#detalle-txt').textContent=mar?'A '+sol.mar+' km de Llolleo, el agua tardaría '+nf(R.params(sol.mar,sol.mezcla).lag,1)+' h en llegar. El valor excluye el manganeso natural del mar.':('En el río frente a la bocatoma se estiman '+u(R.b[h])+'. '+(v==null&&h>=sol.cierre?'Tras el cierre, se desconoce cuánto manganeso queda en el canal.':'El recorrido supone una velocidad constante de '+nf(sol.v,1)+' m/s.'));
 }
 reloj.value=h;if(!$('#alcance').hidden&&!$('#metodologia').hidden)window.perfilMetodo?.(h);reloj.setAttribute('aria-valuetext',fecha(h));$('.reloj-zona output').textContent=fecha(h);
 $('#riego-tramo').textContent='A la hora seleccionada se estiman '+u(R.b[h])+' en el río frente a la bocatoma. '+(h>=sol.cierre?'En este escenario la captación ya se había detenido.':'El escenario contempla una captación de '+nf(sol.q,2)+' m³/s.');
 $('#mar-impacto').textContent=series.mar[h]==null?'Falta conocer el agua que salió al mar antes de la simulación.':'A la hora seleccionada, el aporte adicional a '+sol.mar+' km sería de '+u(series.mar[h])+'.';
 if(!$('#metodologia').hidden){
  if(!$('#canal').hidden)balanceCanal(h);
  if(!$('#mar').hidden)balanceMar(h);
  for(const e of all('.hora-curva'))e.move?.(h);
 }
};
reiniciar();
reloj.oninput=()=>R.hora(+reloj.value);
all('[data-ruta]').forEach(el=>el.onchange=()=>{
 const k=el.dataset.ruta,v=+el.value;
 sol[k]=k==='cierre'?(v===99?N+1:R.ini+v):v;
 R.calcular();reiniciar();R.repintar();
 for(const dr of ['onda-canal','onda-mar','zoom-canal'])dash.draw(dr);
});
dash.draw('onda-canal',el=>{balanceCanal(getH());onda(el,false)});
dash.draw('onda-mar',el=>{balanceMar(getH());onda(el,true)});
R.actualizar(getH(),false);
})();
