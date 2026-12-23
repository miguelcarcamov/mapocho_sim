// Perfiles precalculados para los canales y escenarios independientes con aporte desde el río.
(()=>{
'use strict';
const $=s=>document.querySelector(s), D=window.__DATOS, L=window.LB, {nf,tm}=L;
const vasos=D.canales.concat(D.red_adicional), fichas=new Map(vasos.map(c=>[c.codigo,c])), pl=D.pluma;
const coord=d3.geoMercator().scale(1024*512/(2*Math.PI)).translate([(512-306)*512,(512-611)*512]);
const morado='#173e56',color='#007974';
const corto=d=>d.getDate()+' '+L.MES[d.getMonth()], dia=d=>corto(d)+' · '+L.fDH(d).slice(-5);
let active='mn';const riverName=()=>({mn:'Manganeso total',cu:'Cobre total',ph:'pH',so4:'Sulfato'})[active];
const conc=v=>nf(v,v<1?3:2)+(active==='ph'?'':' mg/L'), serie=new Map(), picos=new Map(), fin=pl.length-1;
const texto=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const limpieza=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const aviso=r=>r.estado.startsWith('Cierre')||r.estado.startsWith('Aviso de cierre');
const rios=r=>r.rio==='San Francisco'?'Estero San Francisco':'Río '+r.rio;
function rebuild(p){
active=p;serie.clear();picos.clear();
D.red_mn=[];
D.red_riego=D.canales.map(({trazos,...c})=>{
 if(c.km_rio==null||p==='ph')return {...c,max_antes_19_mg_L:null,fecha_max_antes:null,max_desde_19_mg_L:null,fecha_max_desde:null};
 const s=pl.map(r=>({x:tm(r.t),t:r.t,v:window.aguaRio(active,r.h,c.km_rio)}));
 serie.set(c.codigo,s);
 const a=d3.greatest(s.filter(d=>d.t<'2026-12-19'),d=>d.v), b=d3.greatest(s.filter(d=>d.t>='2026-12-19'),d=>d.v);
 picos.set(c.codigo,[a,b]);
 s.forEach(d=>D.red_mn.push({fecha_hora:d.t,codigo_cnr:c.codigo,canal:c.nombre,rio:c.rio,km_rio:c.km_rio,parametro:active,valor_simulado:+d.v.toFixed(5)}));
 return {...c,max_antes_19_mg_L:+a.v.toFixed(5),fecha_max_antes:a.t,max_desde_19_mg_L:+b.v.toFixed(5),fecha_max_desde:b.t};
});
}
rebuild('mn');
window.refreshWater=p=>{rebuild(p);detalle();comparar();if(!$('#regantes').hidden)window.__redibujar()};
const cat=new Map(D.inventario_cnr.map(r=>[r.codigo,r]));
const viaje=new Set(D.destinos_riego.map(v=>v.codigo)),originales=new Set(D.canales.map(c=>c.codigo));
const viasMall={'Mallarauco':'Canal Tronco','D. Pelvín':'Canal Pelvín','D. Mallarauco Norte':'Canal Norte','D. Mallarauco Sur':'Canal Sur','Cauce Unión':'Cauce Unión','D. Higuerillas':'Canal Higuerillas','Retamo':'Canal Retamo','D. Manzano':'Canal Manzano','D. Italiano':'Canal Italianos','D. Reforma Norte':'Canal Reforma Norte','D. Reforma Centro':'Canal Reforma Centro','D. Reforma Sur':'Canal Reforma Sur'};
const alt={'Esperanza Bajo':'Bajo de la Esperanza','Esperanza Alto':'Alto La Esperanza','TUC Vitacura':'Vitacura','Unidos':'Canal Unido','Inferior de Potrerillos':'Potrerillos Inferior','Potrerillos Alto':'Potrerillos Superior','TUC Castillo y Santa Cruz':'Toma común Castillo y Santa Cruz','Mallarauco':'Canal Tronco de Mallarauco','La Hermita':'La Ermita','San José Dos':'San José II'};
const nombre=c=>alt[c.nombre]||viasMall[c.nombre]||c.nombre.replace(/^SD\. /,'Subderivado ').replace(/^D\. /,'Derivado ');
const idPrimera=['TUC Vitacura','Lo Matta','La Dehesa','El Bollo','Inferior de Potrerillos','Potrerillos Alto','Unidos'];
const idTercera=['Castillo','Romero','Santa Cruz','Esperanza Bajo','Bombilla','Mallarauco'];
const meta=c=>cat.get(c.codigo);
const fuente=c=>meta(c).fuente.replace('Río Maipo 3A sección','Río Maipo · tercera sección').replace('Río Maipo 2A sección','Río Maipo · segunda sección').replace('Río Maipo 1A sección','Río Maipo · primera sección');
const corpus=c=>texto([c.nombre,nombre(c),viasMall[c.nombre]?'mallarauco':'',c.origen,c.codigo,meta(c).organizacion,c.matriz,fuente(c)].join(' '));
const fichado=new Map(vasos.map(c=>[c.codigo,corpus(c)]));
D.directorio_canales=vasos.map(c=>({codigo:c.codigo,registro:c.nombre,nombre_busqueda:nombre(c),fuente_hidrica:fuente(c),origen:meta(c).origen,organizacion:meta(c).organizacion,junta:meta(c).junta,km_trazado:c.km_trazado,km_simulacion_local:meta(c).longitud_km,sentido_de_referencia:meta(c).sentido,fuente_cartografica:c.referencia==='Primer tramo'?'Sin geometría':c.codigo==='MAL-UNION'?'Asociación de Mallarauco':'CNR',estimacion_desde_toma:viaje.has(c.codigo)?'Sí':'No',tipo:c.tipo}));
const prioridad=c=>c.rio==='Mapocho'?0:c.rio==='San Francisco'?1:c.rio==='Maipo'?2:3;
vasos.sort((a,b)=>prioridad(a)-prioridad(b)||nombre(a).localeCompare(nombre(b),'es'));
const atajos=['Romero','Bombilla','Castillo','Santa Cruz','Esperanza Alto','Mallarauco','Las Mercedes','San Carlos','El Bollo','La Dehesa','Retamo'];
const busca=$('#buscar-red'),curso=$('#rio-red'),tipo=$('#tipo-red'),lista=$('#lista-red');
for(const rio of Array.from(new Set(vasos.filter(c=>!originales.has(c.codigo)).map(c=>c.rio))).sort((a,b)=>a.localeCompare(b,'es'))){
 const r=vasos.find(c=>c.rio===rio);curso.add(new Option(fuente(r)+' · '+vasos.filter(c=>c.rio===rio).length,rio));
}
let elegido=vasos.find(c=>c.nombre==='Romero'),visibles=vasos,general=false,paso=window.pasoMapa??fin,marcador=null;
const matriz=()=>elegido&&fichas.get(elegido.codigo_matriz);
const tarjeta=c=>'<button type="button" data-reg="'+c.codigo+'" aria-pressed="'+(elegido===c)+'"><strong>'+limpieza(nombre(c))+'</strong><span>'+limpieza(fuente(c))+' · '+(c.tipo==='Referencia'?'Esquema · ':'')+hora(hidros.get(c.codigo).tiempo_s)+'</span></button>';
function listaActual(centrar){
 $('#cuenta-red').textContent=visibles.length===1?'1 registro':visibles.length+' registros';
 lista.innerHTML=visibles.map(tarjeta).join('')||'<p>Sin resultados. Prueba con otro nombre.</p>';
 for(const el of document.querySelectorAll('#atajos-dir [data-ejemplo]'))el.setAttribute('aria-pressed',String(el.dataset.ejemplo===elegido?.nombre));
 const b=lista.querySelector('[aria-pressed=true]');
 if(b&&centrar)lista.scrollTop=b.offsetTop-lista.clientHeight/2+b.offsetHeight/2;
}
lista.onclick=e=>{const b=e.target.closest('button');if(b)escoger(fichas.get(b.dataset.reg))};
function escoger(r,centrar=false){
 parar();elegido=r;general=false;autoNuevo=true;$('#sim-tiempo').value=500;
 listaActual(centrar);detalle();dash.draw('mapared');dash.draw('serie-red');
}
function reiniciar(){$('#filtro-ayuda').hidden=true;for(const op of tipo.options)op.disabled=false;busca.value='';curso.value='';tipo.value='todo';visibles=vasos}
window.elegirCanal=codigo=>{
 reiniciar();escoger(fichas.get(codigo)||vasos[0],true);
 if($('#regantes').hidden)$('[data-tab=regantes]').click();
 listaActual(true);
};
for(const bloque of document.querySelectorAll('[data-rapidos]')){
 for(const nombreLocal of atajos.slice(0,bloque.id==='atajos-dir'?11:6)){
  const b=document.createElement('button');b.type='button';b.dataset.ejemplo=nombreLocal;b.textContent=nombreLocal;
  b.onclick=()=>window.elegirCanal(vasos.find(c=>c.nombre===nombreLocal).codigo);
  bloque.append(b);
 }
}
function filtrar(){
 const q=texto(busca.value).replace(/^(canal(es)?|ramal)\s+(de\s+)?/,'').trim();
 const filtro=c=>{
  switch(curso.value){
   case '':return true;
   case '@mall':return !!viasMall[c.nombre];
   case '@primera':return idPrimera.includes(c.nombre);
   case '@tercera':return c.rio==='Mapocho'&&idTercera.includes(c.nombre);
   case '@san':return c.nombre==='San Carlos'||c.origen==='San Carlos';
   default:return c.rio===curso.value;
  }
 };
 const grupo=vasos.filter(filtro);
 const match=(c,k)=>({todo:true,directo:c.tipo==='Directo',ramal:c.tipo==='Ramal',modelo:c.km_rio!=null,viaje:viaje.has(c.codigo),cierre:aviso(c)})[k];
 for(const opt of tipo.options)opt.disabled=opt.value!=='todo'&&!grupo.some(c=>match(c,opt.value));
 const incompatible=tipo.selectedOptions[0]?.disabled;
 if(incompatible)tipo.value='todo';
 visibles=grupo.filter(c=>match(c,tipo.value)&&q.split(/\s+/).every(w=>fichado.get(c.codigo).includes(w)));
 const ayuda=$('#filtro-ayuda');ayuda.hidden=!incompatible;
 if(incompatible)ayuda.textContent='Ese filtro no tiene coincidencias en este sistema. Se muestran todos los tipos de registro.';
 const exact=visibles.find(c=>texto(c.nombre)===q||texto(nombre(c)).replace(/^canal /,'')===q);
 escoger(exact||(visibles.includes(elegido)?elegido:visibles[0]),true);
}
busca.oninput=curso.onchange=tipo.onchange=filtrar;
$('#limpiar-red').onclick=()=>{reiniciar();escoger(vasos.find(c=>c.nombre==='Romero'),true)};
$('#centrar-red').onclick=()=>{general=!general;dash.draw('mapared')};
const relojDer=$('#reloj-derrame input');
relojDer.oninput=()=>window.Rutas.hora(+relojDer.value);
// Escenario independiente de la reconstrucción del derrame.
// Los canales conectados con el recorrido del derrame llevan concentraciones. Para el resto solo se muestra el tiempo de viaje.
let autoNuevo=true,corriendo=0,moverPulso=null;
const hidros=new Map(D.simulaciones_canales.map(r=>[r.codigo,r]));
const conectado=c=>hidros.get(c.codigo).vinculado;
const sustancias=d3.group(D.resultados_metales,r=>r.codigo), eventos=new Map(D.viajes_22.map(r=>[r.codigo,r]));
const tiempo=$('#sim-tiempo'),play=$('#sim-play');
const limite=(v,a,b)=>Math.max(a,Math.min(v,b));
const hora=t=>{const min=Math.round(t/60),h=Math.floor(min/60);return t<60?nf(t,0)+' s':h?h+' h'+(min%60?' '+min%60+' min':''):min+' min'};
function parar(){
 cancelAnimationFrame(corriendo);corriendo=0;play.textContent='▶︎';play.setAttribute('aria-label','Reproducir simulación');
}
play.onclick=()=>{
 if(corriendo){parar();return}
 if(+tiempo.value>=1000)tiempo.value=0;
 const ini=performance.now()-Number(tiempo.value)*12;
 const avanzar=ahora=>{
  if($('#regantes').hidden||!elegido){parar();return}
  tiempo.value=limite((ahora-ini)/12,0,1000);
  moverPulso?.();if(+tiempo.value===1000)parar();else corriendo=requestAnimationFrame(avanzar);
 };
 play.textContent='Ⅱ';play.setAttribute('aria-label','Pausar simulación');corriendo=requestAnimationFrame(avanzar);
};
tiempo.oninput=()=>{parar();moverPulso?.()};
$('#sim-inicio').onclick=()=>{parar();tiempo.value=0;moverPulso?.()};
$('#sim-metal').onchange=()=>{parar();autoNuevo=true;dash.draw('mapared')};
// El color del canal indica si toma agua del recorrido del derrame. El reloj mueve el marcador.
// Los colores del río dependen de la hora real de la serie.
const paleta=window.aguaEnMapa;
const TONO_CON='#247e91',TONO_SIN='#738790';
const idiomaCanal=(es,en,pt)=>({es,en,pt})[document.documentElement.lang.slice(0,2)]||es;
// Misma escala continua que el río, sobre la fracción que queda del pulso de entrada.
const escalaLocal=()=>{
 if(!conectado(elegido))return '<div class="viaje-ley">Solo se calcula el tiempo de viaje</div>';
 const E=window.ESCALA;
 return '<div class="franja-mn franja-local"><div><i></i><b>Canal · Pico del pulso respecto de la entrada</b></div>'+
  '<div class="barra-mn"><span style="background:'+E.gradiente('frac')+'"></span></div>'+
  '<div class="cortes-cont">'+E.marcas('frac').map(m=>'<span style="left:'+(m.f*100).toFixed(1)+'%">'+m.t+'</span>').join('')+
  '</div></div>';
};
let repintarRio=null;
function pintarClaves(){
 if(!elegido)return;
 $('#clave-red-rio').innerHTML=elegido.trazos.length?paleta.rotuloRio():'';
 $('#clave-red-local').innerHTML=escalaLocal();
 $('#clave-red-rio').hidden=!elegido.trazos.length;
 $('#texto-claves').textContent=conectado(elegido)?'El círculo sigue el pulso de metal disuelto. El color que deja a su paso indica la concentración máxima en cada tramo respecto de la entrada. El río muestra '+riverName()+'.':'El círculo muestra el avance del agua. Este canal recibe agua de otra fuente.';
 const ref=eventos.get(elegido.codigo);
 if(!ref)return;
 const v=paleta.valorToma(elegido),k=elegido.nombre==='Las Mercedes'?window.Rutas.sol.km:ref.km_desde_toma;
 const estado=ref.toma==='Las Mercedes'?'La toma se cerró el 19 de diciembre.':ref.toma.includes('Mallarauco')?'Se informó un cierre preventivo en la zona.':'Se desconoce si ingresó agua del río.';
 $('#sim-derrame').innerHTML='<b>Si la toma de '+limpieza(ref.toma)+' hubiera seguido abierta</b> · '+(v==null?'La serie del río aún no cubre el tiempo de viaje.':'El modelo estima <b>'+conc(v)+' · '+riverName()+'</b> a '+nf(k,2)+' km de la toma. El viaje hasta ese punto tardaría '+hora(k*1000/ref.velocidad_m_s)+'.')+' '+estado;
}
// Trazo de un canal. El color de las demás rutas sigue la estimación del río, cuando está disponible.
function pintarCanal(g,pts,c,ancho,seleccion){
 if(pts.length<2)return;
 const line=d3.line(),patron=seleccion?'8 4.2':ancho>2?'5 3':'3.5 2.5';
 g.attr('fill','none').attr('stroke-linejoin','round').attr('stroke-linecap','butt').attr('class',seleccion?'canal-principal-punteado':'canal-punteado').attr('data-codigo',c.codigo);
 if(seleccion)g.append('path').attr('stroke','white').attr('stroke-width',ancho+3).attr('d',line(pts)).attr('opacity',.96);
 g.append('path').property('__canal',c).attr('class','ola').attr('d',line(pts)).attr('stroke-width',ancho).attr('stroke',seleccion?'#8ca4b2':(paleta.valorToma(c)==null?TONO_SIN:paleta.tono(paleta.valorToma(c)))).attr('stroke-dasharray',patron);
}

const fichaSim=(a,b)=>'<div><small>'+a+'</small><strong>'+b+'</strong></div>';
function pulso(c,svg,puntos,w,h,esquema){
 const m=meta(c),a=hidros.get(c.codigo),filas=sustancias.get(c.codigo)||[],con=conectado(c),Largo=a.km*1000;
 const velocidad=a.velocidad_m_s,disp=a.dispersion_m2_s,metal=$('#sim-metal').value,fila=filas.find(r=>r.metal===metal),base=fila?.inicio_mg_L;
 const tiempoTotal=a.tiempo_s,ancho=a.ancho_inicial_m;
 if(m.invertir)puntos=puntos.slice().reverse();
 const sd=t=>Math.sqrt(ancho**2+2*disp*t);
 const acum=[0];for(let i=1;i<puntos.length;i++)acum.push(acum.at(-1)+Math.hypot(puntos[i][0]-puntos[i-1][0],puntos[i][1]-puntos[i-1][1]));
 const xy=f=>{
  const z=f*acum.at(-1),j=limite(d3.bisectRight(acum,z),1,puntos.length-1),k=(z-acum[j-1])/(acum[j]-acum[j-1]||1);
  return puntos[j-1].map((v,i)=>v+k*(puntos[j][i]-v));
 };
 const g=svg.append('g').attr('class','pulso-grupo').style('pointer-events','none');
 pintarCanal(g.append('g'),puntos,c,w<490?4.4:5.4,true);
 // Máximo alcanzado por el pulso al pasar cada sección. El frente conserva
 // su posición continua. Los colores se expresan como fracción de C(0).
 const fraccion=t=>ancho/sd(t);
 const colorEn=t=>!con?'#137890':window.ESCALA.color('frac',fraccion(t));
 const piezas=[];
 const segmento=(a,b)=>{
  const j=d3.bisectRight(acum,a*acum.at(-1)),k=d3.bisectLeft(acum,b*acum.at(-1));
  return d3.line()([xy(a),...puntos.slice(j,k),xy(b)])
 };
 const n=140;
 for(let j=0;j<n;j++){
  const u=j/n,v=(j+1)/n;
  const path=g.append('path').attr('fill','none').attr('class','pulso-mn').attr('stroke',colorEn((u+v)*tiempoTotal/2)).attr('stroke-width',w<490?5:6.2).attr('stroke-linejoin','round').attr('stroke-linecap','round');
  piezas.push({path,full:segmento(u,v),u,v,estado:-1});
 }
 const estela=g.append('path').attr('fill','none').attr('stroke-width',13).attr('stroke-linecap','round').attr('opacity',.30);

 const extremos=[xy(0),xy(1)];
 extremos.forEach(([x,y],i)=>{
  g.append('circle').attr('cx',x).attr('cy',y).attr('r',5.3).attr('fill','#fff').attr('stroke','#3b295b').attr('stroke-width',2);
  g.append('text').attr('x',limite(x,25,w-25)).attr('y',y<h/2?y+22:y-13).attr('text-anchor','middle').attr('stroke','white').attr('stroke-width',3.5).attr('paint-order','stroke').attr('fill','#302442').attr('font-size',12).attr('font-weight',710).text(i?'Fin':'Inicio');
 });
 const foco=g.append('g');foco.append('circle').attr('r',15).attr('fill','#142948').attr('opacity',.17);foco.append('circle').attr('r',10).attr('fill','#173248');
 const centro=foco.append('circle').attr('r',7).attr('stroke','white').attr('stroke-width',3);
 const aviso=esquema?'Lo Matta figura en la Junta del primer tramo. Un inventario histórico del MOP lo describió sin extracción. No se verificó un trazado actual. Aquí se usa una línea esquemática con longitud supuesta.':(c.trazos.length>1?'Se simula el componente más largo del trazado. ':'')+(m.sentido==='toma'?'El extremo más próximo a la bocatoma sirve de referencia para el inicio.':m.sentido==='origen'?'El extremo más cercano al canal de origen sirve de referencia para el inicio.':'Sin dirección de flujo comprobada. Se usa el orden de la cartografía como referencia.');
 $('#sim-origen').innerHTML='<span>'+aviso+'</span>'+(con?' <span>Solo se consideran muestras cuantificadas. En el caso de la plata, 11 de 13 resultados estaban bajo el límite de detección y la referencia se basa en solo dos muestras.</span>':'');
 $('#sim-sub').textContent=(esquema?'Tramo supuesto':fuente(c))+' · '+nf(a.km,2)+' km';
 $('#sim-nombre').textContent=nombre(c);
 const ref=eventos.get(c.codigo);
 const valor=v=>nf(v,v>=1?2:v>=.1?3:v>=.001?4:6);
 const ficha=$('.salida-pulso');
 ficha.innerHTML=fichaSim('Tiempo para recorrer '+nf(a.km,2)+' km',hora(tiempoTotal))+fichaSim('Caudal medio '+(a.perfil==='Las Mercedes'?'histórico':'supuesto'),nf(a.caudal_m3_s,2)+' m³/s')+fichaSim('Velocidad estimada',nf(velocidad,2)+' m/s')+(con?fichaSim(metal+' al final del tramo',valor(fila.fin_descarga_48h_mg_L)+' mg/L'):fichaSim('Metales en el canal','Sin estimación'));
 $('#sim-encabezado').innerHTML='<b>'+limpieza(nombre(c))+'</b> · '+(esquema?'Esquema sin trazado verificado':'Simulación local')+(con?' · '+metal+' al inicio del tramo <b>'+valor(base)+' mg/L</b>':' · Solo tiempo de viaje');
 for(const k of ['#sim-controles','#sim-resumen','.cabeza-sim'])$(k).classList.toggle('sin-conexion',!con);
 if(!ref)$('#sim-derrame').innerHTML='<b>Sin trayectoria verificada desde el río.</b> La simulación empieza en el canal. '+(esquema?'Los 5 km de este esquema son supuestos.':'Se desconoce si entró agua del derrame.');
 if(!con)$('#sim-derrame').innerHTML='';
 pintarClaves();
 $('#seccion-hidraulica').textContent=nombre(c)+' · Se supone un fondo de '+nf(a.fondo_m,2)+' m y una profundidad de '+nf(a.profundidad_m,2)+' m. La sección mojada sería de '+nf(a.area_m2,3)+' m². Al aumentar el caudal un 50 % con la misma sección, el viaje tardaría '+hora(a.tiempo_min_s)+'. Al reducirlo a la mitad, tardaría '+hora(a.tiempo_max_s)+'.';
 $('#sim-frase').textContent='Para comparar los canales se supone que en todos entra agua con las concentraciones de Junta Molina, el último punto con muestras de la SMA. Se usó la mediana de las muestras de metal disuelto que se pudieron cuantificar entre el 25 de noviembre y el 20 de diciembre de 2026 (SMA, expediente 536).';
 $('#sim-explica').textContent='La descarga del 19 y 20 de diciembre duró casi 48 horas, más de lo que tarda el agua en recorrer cualquiera de estos canales. Por eso el final del canal alcanzaría la misma concentración que la entrada. Si el agua contaminada entrara solo unos minutos, la mezcla la reduciría. Los valores están en mg/L.';
 $('#sim-tabla').innerHTML=con?'<thead><tr><th>Metal disuelto</th><th>Al inicio del canal</th><th>Al final<small>Descarga de 48 h</small></th><th>Al final<small>Entrada de solo '+hora(a.duracion_breve_s)+'</small></th></tr></thead><tbody>'+filas.map(row=>'<tr class="'+(metal===row.metal?'fila-activa':'')+'"><th><button data-muestra="'+row.metal+'">'+row.metal+'</button></th>'+['inicio_mg_L','fin_descarga_48h_mg_L','fin_entrada_breve_mg_L'].map(k=>'<td>'+valor(row[k])+'</td>').join('')+'</tr>').join('')+'</tbody>':'';
 $('#sim-tabla').onclick=ev=>{const b=ev.target.closest('button');if(b){$('#sim-metal').value=b.dataset.muestra;$('#sim-metal').onchange()}};
 const salida=$('#lectura-animada');
 moverPulso=()=>{
  const f=+tiempo.value/1000,t=tiempoTotal*f,x=Largo*f;
  $('#sim-reloj').textContent=hora(t);tiempo.setAttribute('aria-valuetext',hora(t)+' desde el ingreso hipotético');
  const punto=xy(f);foco.attr('transform','translate('+punto[0]+' '+punto[1]+')');centro.attr('fill',colorEn(t));
  for(const seg of piezas){
   const status=f>=seg.v?2:f<=seg.u?0:1;
   if(status!==1&&status===seg.estado)continue;
   seg.estado=status;seg.path.attr('d',status===0?null:status===2?seg.full:segmento(seg.u,f))
  }
  if(con)estela.attr('stroke',colorEn(t)).attr('d',segmento(Math.max(0,f-2*sd(t)/Largo),Math.min(1,f+2*sd(t)/Largo)));
  salida.setAttribute('translate','no');
  const lang=document.documentElement.lang.slice(0,2),loc=lang==='en'?'en-US':lang==='pt'?'pt-BR':'es-CL';
  const form=(v,d)=>v.toLocaleString(loc,{maximumSignificantDigits:d});
  salida.textContent='Km '+form(x/1000,4)+(con?'  ·  '+idiomaCanal('Pico del pulso','Pulse peak','Pico do pulso')+'  '+form(base*fraccion(t),4)+' mg/L  ·  '+form(100*fraccion(t),3)+' % '+idiomaCanal('de la concentración inicial','of the initial concentration','da concentração inicial'):'  ·  '+idiomaCanal('Avance del agua','Water travel','Avanço da água'));
 };
 if(autoNuevo&& !$('#regantes').hidden){
  autoNuevo=false;
  tiempo.value=300;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play.click();
 }
 moverPulso();
 D.pulso_canal=!con?[]:Array.from({length:201},(_,i)=>{
  const t=tiempoTotal*i/200;return{tipo:'Simulación hipotética con captación abierta. No implica exposición real.',codigo:c.codigo,canal:nombre(c),metal,velocidad_m_s:velocidad,dispersion_m2_s:disp,concentracion_entrada_mg_L:base,longitud_m:+Largo.toFixed(2),geometria:esquema?'Esquema':c.codigo==='MAL-UNION'?'Asociación de Mallarauco':'CNR',sentido:m.sentido,caudal_m3_s:a.caudal_m3_s,origen_caudal:a.fuente_caudal,tiempo_s:+t.toFixed(3),distancia_m:+(velocidad*t).toFixed(2),con_descarga_48h_mg_L:base,con_entrada_breve_mg_L:+(base*ancho/sd(t)).toFixed(9),duracion_entrada_breve_s:a.duracion_breve_s};
 });
}
const resumen=(titulo,valor,pie)=>'<div><span>'+titulo+'</span><b>'+valor+'</b><small>'+pie+'</small></div>';
function detalle(){
 window.canalEnVista=elegido?.nombre;window.muestraCanal?.();
 const c=elegido, p=matriz(), info=$('#red-info'), leer=$('#red-lectura');
 marcador=null;info.replaceChildren();leer.replaceChildren();
 $('#centrar-red').disabled=!c||!c.trazos.length;$('#abrir-viaje').hidden=!c||!viaje.has(c.codigo);$('#abrir-viaje').onclick=()=>window.verCanalMapa(c.codigo);
 for(const k of ['#claves-red','#sim-resumen','#dosis-red','#sim-controles','#pie-sim','.cabeza-sim'])$(k).hidden=!c;
 $('#reloj-derrame').hidden=true;$('#sim-metal').disabled=!c||!conectado(c);if(!c){D.pulso_canal=[];return}
 $('#reloj-derrame').hidden=!serie.has(p.codigo);
 if(!originales.has(c.codigo)){
   const infoCanal=meta(c),enlace=D.referencias_red.find(r=>r.fuente===(c.codigo==='JV-LOMATTA'?'MOP':c.codigo==='MAL-UNION'?'Mapa local':'CNR'));
   info.innerHTML='<div><h4>'+limpieza(nombre(c))+'</h4><span>'+limpieza(c.nombre)+'</span></div><div><b>'+limpieza(fuente(c))+'</b><span>Origen según la fuente · '+limpieza(infoCanal.origen)+'</span></div><div><b>Sin medición local verificada</b><span><a href="'+enlace.url+'" target="_blank" rel="noopener">Consultar fuente</a></span></div>';
   leer.innerHTML='<p>Se desconoce si llegó agua de Los Bronces. La simulación empieza en el propio tramo.</p>';
   return;
 }
 const ram=c!==p;
 const zona=p.nombre.includes('Mallarauco');
 const vinculo=(clave,etiqueta)=>'<a target="_blank" rel="noopener noreferrer" href="'+D.fuentes_22.find(v=>v.clave===clave).url+'">'+etiqueta+'</a>';
 const avisoFuente=zona?'El aviso se refiere a la zona de Mallarauco, sin detallar cada compuerta. '+vinculo('mall22','El Maipo'):p.estado+' · '+vinculo('can2',p.referencia);
 info.innerHTML='<div><h4>'+limpieza(c.nombre)+'</h4><span>'+limpieza(ram?'Ramal de '+p.nombre:'Canal con captación directa')+' · '+nf(c.km_trazado,2)+' km de trazado</span></div>'+
 '<div><b>'+rios(p)+'</b><span>'+(p.km_rio!=null?'Km '+nf(p.km_rio,2)+' del recorrido'+(ram?' · Bocatoma de '+limpieza(p.nombre):''):'Sin una ubicación comparable en el río')+'</span></div>'+
 '<div><b>'+(zona?'Cierre en la zona · 22 dic':aviso(p)?'Cierre informado':'Estado sin confirmar')+'</b><span>'+(aviso(p)||zona?(ram?'Canal matriz · ':'')+avisoFuente:'No se encontró un aviso individual para este canal.')+'</span></div>';
 if(active==='ph'){leer.innerHTML='<p class="lb-p">No se estima el pH del río en las bocatomas. Más abajo están las 12 muestras que tomó la DGA en puntos de riego.</p>';return}
 if(!serie.has(p.codigo)){
  leer.innerHTML='<p class="lb-p">No se estimó la concentración. '+(p.lon==null?'No se pudo asociar una bocatoma a este trazado.':p.distancia_m>500?'La bocatoma queda a más de 500 metros del recorrido simulado.':'Esta captación está fuera del tramo simulado del Maipo.')+(p.nombre==='Corral Quemado'?' El 1 de diciembre se midió manganeso en el río San Francisco, en el sector de Corral Quemado. El resultado equivalía a 96,8 veces el límite de riego. Se desconoce la concentración dentro del canal.':'')+'</p>';return;
 }
 const [a,b]=picos.get(p.codigo);
 const tit=ram?'La curva corresponde al río frente a la captación de '+limpieza(p.nombre)+'. Se desconoce cuánto llegó a este ramal.':'La curva muestra el valor de '+(active==='ph'?'pH':riverName().toLowerCase())+' en el río junto a la bocatoma. Para saber cuánto entró al canal se necesitan datos de apertura y caudal.';
 leer.innerHTML='<div class="red-metricas"><div><span>Hora seleccionada</span><b id="red-ahora">'+conc(serie.get(p.codigo)[paso].v)+'</b><small id="red-fecha">'+dia(serie.get(p.codigo)[paso].x)+'</small></div>'+resumen('Máximo antes del 19 dic',conc(a.v),dia(a.x))+resumen('Máximo desde el 19 dic',conc(b.v),dia(b.x))+'</div><p class="lb-p">'+tit+(active==='mn'&&p.nombre==='Las Mercedes'?' En una muestra del 2 de diciembre se midieron <b>5,56 mg/L</b> en la bocatoma.':'')+'</p>';
 actualizar();
}
function actualizar(){
 repintarRio?.();pintarClaves();
 relojDer.value=paso;$('#reloj-derrame output').textContent='Derrame · '+dia(tm(pl[paso].t));const d=serie.get(matriz()?.codigo)?.[paso];if(!d)return;
 $('#red-ahora').textContent=conc(d.v);$('#red-fecha').textContent=dia(d.x);
 if(marcador)marcador(d);
}
window.pintarRed=h=>{paso=Math.min(fin,Math.max(0,Math.round(h)));if(!$('#regantes').hidden){actualizar();comparar()}};
listaActual(true);detalle();
new MutationObserver(()=>{if($('#regantes').hidden){parar();autoNuevo=true}}).observe($('#regantes'),{attributes:true,attributeFilter:['hidden']});
for(const b of document.querySelectorAll('[data-csv=todo]'))b.addEventListener('click',()=>{
 if(!D.pulso_canal)D.pulso_canal=[];
},true);
dash.draw('serie-red',el=>{
 el.replaceChildren();marcador=null;
 const s=serie.get(matriz()?.codigo);el.style.display=s?'':'none';if(!s)return;
 const f=L.frame(el,{h:213,m:{l:36,t:28,b:29,r:24},label:riverName()+' en el río junto a la bocatoma'});
 const x=d3.scaleTime().domain([s[0].x,s[fin].x]).range([0,f.w]), y=d3.scaleLinear().domain([0,d3.max(s,d=>d.v)*1.06]).nice().range([f.h,0]);
 const inicio=x(tm('2026-12-19'));
 f.g.append('rect').attr('x',inicio).attr('width',f.w-inicio).attr('height',f.h).attr('fill','#fff3e5');
 L.axes(f,x,y,{xf:L.fD,ylab:riverName()+(active==='ph'?'':' (mg/L)')+' · Simulación'});
 f.g.append('path').attr('d',d3.line().x(d=>x(d.x)).y(d=>y(d.v))(s)).attr('stroke',color).attr('stroke-width',2).attr('fill','none');
 f.g.append('text').attr('x',f.w).attr('text-anchor','end').attr('y',-3).attr('font-size',11).attr('fill','#95520b').text('Desde el 19 dic');
 const marca=f.g.append('line').attr('y2',f.h).attr('stroke',morado).attr('stroke-dasharray','3 2'), dot=f.g.append('circle').attr('r',4.5).attr('stroke','white').attr('fill',morado);
 marcador=d=>{marca.attr('x1',x(d.x)).attr('x2',x(d.x));dot.attr('cx',x(d.x)).attr('cy',y(d.v))};actualizar();
 L.hover(f,x,s.map(d=>({x:d.x,rows:[dia(d.x),['Río',conc(d.v),color]]})));
 f.g.on('click',ev=>window.Rutas.hora(Math.round(d3.pointer(ev,f.g.node())[0]*fin/f.w)));
});
const planos=new Map(vasos.map(c=>[c,c.trazos.map(seg=>seg.map(q=>coord(q)))])), rio=D.mapa_rio.map(r=>coord([r.lon,r.lat]));
dash.draw('mapared',el=>{
 comparar();el.classList.toggle('toda-la-red',general);
 el.replaceChildren();const c=elegido,p=matriz(),w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 $('#centrar-red').textContent=general?'Acercar al canal':'Ver toda la red';
 moverPulso=null;repintarRio=null;
 if(!c){el.innerHTML='<div class="mapa-vacio"><strong>No encontramos canales con esos filtros</strong><span>Prueba con otro nombre o cambia el río seleccionado.</span></div>';return}
 if(!c.trazos.length){
  const svg=d3.select(el).append('svg').attr('viewBox','0 0 '+w+' '+h);
  svg.append('rect').attr('width',w).attr('height',h).attr('fill','#edf4f8');
  svg.append('text').attr('x',w/2).attr('text-anchor','middle').attr('y',h*.23).attr('fill','#284759').attr('font-size',14).attr('font-weight',650).text('Esquema sin ubicación geográfica');
  pulso(c,svg,[[34,h*.45],[w-34,h*.45]],w,h,true);return;
 }
 const toma=p.lon!=null?coord([p.lon,p.lat]):null;
 const refs=general?vasos.flatMap(r=>planos.get(r).flat()).concat(rio):planos.get(c).flat();if(toma)refs.push(toma);
 const [l,r]=d3.extent(refs,q=>q[0]), [a,b]=d3.extent(refs,q=>q[1]);
 const z=Math.min((w-72)/(r-l||1),(h-(general?40:85))/(b-a||1),26);
 const dx=4096*z<w?(w-4096*z)/2:limite(w/2-(l+r)*z/2,w-4096*z,0),dy=2560*z<h?(h-2560*z)/2:limite(h/2-(a+b)*z/2,h-2560*z,0);
 const raster=$('.basemap').cloneNode(false);raster.removeAttribute('style');raster.className='zone-base';raster.alt='';raster.style.transform='translate('+dx+'px,'+dy+'px) scale('+z+')';el.append(raster);
 const svg=d3.select(el).append('svg').attr('viewBox','0 0 '+w+' '+h);
 const tr=d3.line().x(q=>dx+q[0]*z).y(q=>dy+q[1]*z);
 function ruta(seg,col,gr,op=1){
  return svg.append('path').attr('d',seg.map(s=>tr(s)).join('')).attr('stroke',col).attr('opacity',op).attr('fill','none').attr('stroke-width',gr).attr('stroke-linejoin','round').attr('stroke-linecap','round');
 }
 const visibleSet=new Set(visibles);
 for(const v of vasos){
  if(!v.trazos.length)continue;
  const partes=planos.get(v),m=meta(v);
  if(!general&&!partes.some(g=>g.some(q=>q[0]*z+dx>-8&&q[0]*z+dx<w+8&&q[1]*z+dy>-8&&q[1]*z+dy<h+8)))continue;
  const ok=visibleSet.has(v);
  const extras=partes.filter((s,j)=>j!==m.componente);
  if(extras.length)ruta(extras,'#78628c',1.7,.68).attr('stroke-dasharray','3 4');
  if(v===c)continue;
  const pp=partes[m.componente].map(q=>[dx+q[0]*z,dy+q[1]*z]);
  if(m.invertir)pp.reverse();
  const capa=svg.append('g').attr('opacity',v===p ? .96:general ? .72:ok ? .66:.45);
  pintarCanal(capa,pp,v,v===p?3.5:v.tipo==='Directo'?2.35:1.55,false);
  const zona=ruta(partes,'transparent',general?3:6).style('cursor','pointer').on('click',()=>{if(!ok)reiniciar();escoger(v,true)});
  zona.append('title').text(nombre(v)+' · Ver simulación');
 }
 const rioActivo=paleta.cauceEnMapa(svg,dx,dy,z,w<500?5.6:7.2);
 repintarRio=()=>{rioActivo();svg.selectAll('.canal-punteado .ola').attr('stroke',function(){const v=paleta.valorToma(this.__canal);return v==null?TONO_SIN:paleta.tono(v)})};
 if(toma)svg.append('circle').attr('cx',toma[0]*z+dx).attr('cy',toma[1]*z+dy).attr('r',6).attr('stroke',morado).attr('stroke-width',3).attr('fill','#fff').append('title').text('Bocatoma de '+p.nombre);
 pulso(c,svg,planos.get(c)[meta(c).componente].map(p=>[dx+p[0]*z,dy+p[1]*z]),w,h,false);
 if(toma&&serie.has(p.codigo)&&!general){
  const tx=toma[0]*z+dx,ty=toma[1]*z+dy;
  const marca=svg.append('g').attr('class','dato-toma').attr('transform','translate('+tx+' '+ty+')').style('pointer-events','none');
  const textoToma=marca.append('text').attr('text-anchor',tx>w*.65?'end':'start').attr('x',tx>w*.65?-10:10).attr('y',ty>h*.5?(w<560?-48:-20):(w<560?49:26)).attr('font-size',w<480?11:13).attr('font-weight',760).attr('fill','#113447').attr('stroke','white').attr('stroke-width',4).attr('paint-order','stroke');
  const refrescar=repintarRio;const r=p.rio==='San Francisco'?'San Francisco':p.rio;
  repintarRio=()=>{refrescar();const valor=serie.get(p.codigo)[paso].v;textoToma.text(r+' · '+conc(valor))};repintarRio();
 }
 d3.select(el).append('small').text('CNR · A. Mallarauco · © OpenStreetMap');
 const btn=lista.querySelector('[aria-pressed=true]');
 if(btn&&(btn.offsetTop<lista.scrollTop||btn.offsetTop+btn.offsetHeight>lista.clientHeight+lista.scrollTop))lista.scrollTop=btn.offsetTop-lista.clientHeight/2;
});
const zonas=['María Pinto','Curacaví','Otras seis comunas'], tonos=['#007a75','#725499','#c6d4df'];
for(const [campo,titulo,dec] of [['frutales_ha','Frutales',2],['hortalizas_ha','Hortalizas',1]]){
 const total=D.agricultura[0][campo],reg=D.agricultura.slice(2), v=reg.map(r=>r[campo]);
 const seg=v.map((n,i)=>'<i style="width:'+100*n/total+'%;background:'+tonos[i]+'"></i>').join('');
 const fil=v.map((n,i)=>'<div><span><i style="background:'+tonos[i]+'"></i>'+zonas[i]+'</span><b>'+(i===2||i===(dec===2?1:0)?'≈ ':'')+nf(n,dec)+' ha</b><small>'+nf(n*100/total,1)+' %</small></div>').join('');
 $('#areas-agro').insertAdjacentHTML('beforeend','<article><b>'+titulo+'</b><div class="agro-barra">'+seg+'</div>'+fil+'</article>');
}
$('#contraste-mn').innerHTML=D.contraste_mn.map(r=>'<tr><td>'+corto(tm(r.fecha))+'</td><td>'+limpieza(r.sitio)+'</td><td>'+limpieza(r.agua)+'</td><td>'+(r.mn_mg_L==null?'Sin cifra en mg/L':nf(r.mn_mg_L,3).replace(/0+$/,'')+' mg/L')+'</td><td>'+nf(r.veces_limite_riego,1)+' ×</td><td><a target="_blank" rel="noopener noreferrer" href="'+r.url+'">'+limpieza(r.fuente)+'</a></td></tr>').join('');

function comparar(){
 const orden=$('#orden-red').value, filas=vasos.filter(c=>serie.has(c.codigo)).map(c=>{
  const [a,b]=picos.get(c.codigo);
  return {canal:c,actual:serie.get(c.codigo)[paso].v,antes:a.v,despues:b.v,km:c.km_rio};
 });
 filas.sort((a,b)=>orden==='km'?a.km-b.km:b[orden]-a[orden]||a.km-b.km);
 const mayor=d3.max(filas,r=>r.actual);
 $('#red-hora').textContent=dia(tm(pl[paso].t))+' · '+riverName()+' · Simulación';
 const tabla=$('#ranking-red');
 $('#red-comparar').style.display=active==='ph'?'none':'';
 tabla.innerHTML=filas.map(r=>'<tr><td><button data-elegir="'+r.canal.codigo+'">'+limpieza(r.canal.nombre)+'</button></td><td>'+rios(r.canal)+'</td><td>'+nf(r.km,2)+'</td><td><div style="--porc:'+100*r.actual/mayor+'%">'+conc(r.actual)+'</div></td><td>'+conc(r.antes)+'</td><td>'+conc(r.despues)+'</td></tr>').join('');
}
$('#orden-red').onchange=()=>{comparar();$('.red-tabla').scrollTop=0};
$('#ranking-red').onclick=ev=>{
 const b=ev.target.closest('button');if(!b)return;
 reiniciar();escoger(fichas.get(b.dataset.elegir),true);
 $('.red-cuerpo').scrollIntoView({block:'start'});
};
const veces=x=>x==null?'Bajo el límite':nf(x,x===1.01?2:1)+' ×';
$('#tabla-municipal').innerHTML=D.metales_municipales.map(r=>'<tr><td><b>'+r.metal+'</b></td>'+[r.disputada_veces,r.corral_veces,r.el_bajo_veces].map(x=>'<td>'+veces(x)+'</td>').join('')+'</tr>').join('');
})();
