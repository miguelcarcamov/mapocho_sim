// Perfiles precalculados para los canales y escenarios independientes con aporte desde el río.
(()=>{
'use strict';
const $=s=>document.querySelector(s), D=window.__DATOS, L=window.LB, {nf,tm}=L;
const vasos=D.canales.concat(D.red_adicional), fichas=new Map(vasos.map(c=>[c.codigo,c])), pl=D.pluma;
const coord=d3.geoMercator().scale(1024*512/(2*Math.PI)).translate([(512-306)*512,(512-611)*512]);
const morado='#173e56',color='#007974';
const corto=d=>d.getDate()+' '+L.MES[d.getMonth()], dia=d=>corto(d)+' · '+L.fDH(d).slice(-5);
let active='mn';const riverName=()=>({mn:'Manganeso total',cu:'Cobre total',ph:'pH',so4:'Sulfato'})[active];
const conc=v=>nf(v,v<1?3:2)+(active==='ph'?'':' mg/L'), serie=new Map(), picos=new Map(), horasRiego=new Map(), fin=pl.length-1;
// Límite de riego de la NCh 1333 (normas.py) para el parámetro activo. Con Mn y Cu el nivel previo al derrame del modelo
// ya supera ese límite en todas las tomas (Mn 0,21–1,02; Cu 0,26–1,98 mg/L), así que la tabla cuenta las horas sobre el
// límite y, además, sobre el doble del nivel previo (la primera hora simulada, antes del primer rebalse).
const normaRiego=p=>(window.__RIOSIM?.umbrales?.[p]||[]).find(u=>u.id==='nch1333')?.max??null;
const texto=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const limpieza=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const aviso=r=>!!r?.estado&&(r.estado.startsWith('Cierre')||r.estado.startsWith('Aviso de cierre'));
const rios=r=>r.rio==='San Francisco'?'Estero San Francisco':'Río '+r.rio;
function rebuild(p){
active=p;serie.clear();picos.clear();horasRiego.clear();const lim=normaRiego(p);
D.red_mn=[];
D.red_riego=D.canales.map(({trazos,...c})=>{
 if(c.km_rio==null||p==='ph')return {...c,max_antes_19_mg_L:null,fecha_max_antes:null,max_desde_19_mg_L:null,fecha_max_desde:null};
 const s=pl.map(r=>({x:tm(r.t),t:r.t,v:window.aguaRio(active,r.h,c.km_rio)}));
 serie.set(c.codigo,s);
 const a=d3.greatest(s.filter(d=>d.t<'2026-12-19'),d=>d.v), b=d3.greatest(s.filter(d=>d.t>='2026-12-19'),d=>d.v);
 picos.set(c.codigo,[a,b]);
 const previo=s[0].v,umbral=lim==null?null:Math.max(lim,2*previo),h=umbral==null?null:s.filter(d=>d.v>umbral).length;horasRiego.set(c.codigo,h);
 s.forEach(d=>D.red_mn.push({fecha_hora:d.t,codigo_cnr:c.codigo,canal:c.nombre,rio:c.rio,km_rio:c.km_rio,parametro:active,valor_simulado:+d.v.toFixed(5)}));
 return {...c,max_antes_19_mg_L:+a.v.toFixed(5),fecha_max_antes:a.t,max_desde_19_mg_L:+b.v.toFixed(5),fecha_max_desde:b.t,norma_riego_mg_L:lim,nivel_previo:+previo.toFixed(5),horas_sobre_norma_y_doble_del_previo:h};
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
 parar();elegido=r;general=false;$('#sim-tiempo').value=0;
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
 // Con texto en el buscador, primero el canal que se llama así, después los que empiezan con ese texto y al final sus derivados.
 if(q){const orden=c=>{const n=texto(c.nombre),m=texto(nombre(c)).replace(/^canal /,'');return n===q||m===q?0:n.startsWith(q)||m.startsWith(q)?1:2};visibles=visibles.map((c,i)=>[orden(c),i,c]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}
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
// ▶︎ hace entrar un pulso por la toma a la hora `horaEntrada`: el círculo lo sigue por el canal y el reloj del río avanza con
// él (horaEntrada + tiempo desde el ingreso), así que el río se repinta con su escala. El canal queda pintado con el pico
// del pulso en cada tramo respecto de la entrada (dispersión longitudinal, como en la versión 12 del panel).
let corriendo=0,moverPulso=null,pulsoS=null,horaEntrada=null;
const MS_POR_PASO=12;
const hidros=new Map(D.simulaciones_canales.map(r=>[r.codigo,r]));
const tiempo=$('#sim-tiempo'),play=$('#sim-play');
const limite=(v,a,b)=>Math.max(a,Math.min(v,b));
const hora=t=>{const min=Math.round(t/60),h=Math.floor(min/60);return t<60?nf(t,0)+' s':h?h+' h'+(min%60?' '+min%60+' min':''):min+' min'};
function parar(){
 cancelAnimationFrame(corriendo);corriendo=0;play.textContent='▶︎';play.setAttribute('aria-label',trc('Seguir el agua','Follow the water','Acompanhar a água'));
}
// lleva el reloj del río a la hora en que el pulso está en la posición del deslizador
const sincronizar=()=>{horaEntrada??=paso;const h=Math.min(fin,Math.max(0,Math.round(horaEntrada+pulsoS(+tiempo.value)/3600)));if(h!==paso)window.Rutas.hora(h);else moverPulso?.()};
play.onclick=()=>{
 if(corriendo){parar();return}
 if(!pulsoS)return;
 horaEntrada??=paso;
 if(+tiempo.value>=1000){tiempo.value=0;horaEntrada=paso}
 // si el pulso no alcanza a recorrer el canal antes del final de la serie (p. ej. con la hora por defecto, la última),
 // entra con el primer máximo del río en la toma
 const total=pulsoS(1000)/3600;
 if(horaEntrada+total>fin){const pico=picos.get(matriz()?.codigo)?.[0],i=pico?pl.findIndex(r=>r.t===pico.t):0;horaEntrada=Math.max(0,Math.min(fin-Math.ceil(total),i))}
 const v0=+tiempo.value,t0=performance.now();
 const avanzar=ahora=>{
  if($('#regantes').hidden||!elegido){parar();return}
  const v=limite(v0+(ahora-t0)/MS_POR_PASO,0,1000);
  tiempo.value=v;sincronizar();
  if(v>=1000)parar();else corriendo=requestAnimationFrame(avanzar);
 };
 play.textContent='Ⅱ';play.setAttribute('aria-label',trc('Pausar','Pause','Pausar'));corriendo=requestAnimationFrame(avanzar);
 sincronizar();
};
// mover la fecha deja el pulso donde está y cambia su hora de entrada
relojDer.addEventListener('input',()=>{parar();if(pulsoS)horaEntrada=paso-pulsoS(+tiempo.value)/3600;moverPulso?.()});
tiempo.oninput=()=>{parar();if(pulsoS)sincronizar()};
$('#sim-inicio').onclick=()=>{parar();tiempo.value=0;if(pulsoS)sincronizar()};
const paleta=window.aguaEnMapa;
const trc=(es,en,pt)=>({es,en,pt})[document.documentElement.lang.slice(0,2)]||es;
const TONO_SIN=paleta.tono(null);
let repintarRio=null,pintarPerfil=null;
const tono=v=>v==null?TONO_SIN:paleta.tono(v);
const valorRed=(c,h,k)=>paleta.valorCanal(c,h,k,undefined,active);
const fechaISO=h=>{
 if(h==null||h<0||h>fin)return '';
 return new Date(Date.parse(pl[0].t+'Z')+Math.round(60*h)*60000).toISOString().slice(0,16)
};
const fechaRed=h=>{
 const s=fechaISO(h);if(!s)return '—';
 const lang=document.documentElement.lang;
 return new Date(s+'Z').toLocaleDateString(lang,{day:'numeric',month:'short',timeZone:'UTC'})+' · '+s.slice(11);
};
const mostrado=v=>v==null?trc('Sin estimación','No estimate','Sem estimativa'):conc(v);
const puntoValor=(label,v)=>'<div><small>'+label+'</small><b><i style="background:'+tono(v)+'"></i>'+mostrado(v)+'</b></div>';
const tituloQ=()=>({mn:trc('Manganeso total','Total manganese','Manganês total'),cu:trc('Cobre total','Total copper','Cobre total'),so4:trc('Sulfato','Sulfate','Sulfato'),ph:'pH'})[active];
const titToma=()=>trc('Río en la bocatoma','River at intake','Rio na captação');
function pintarClaves(){
 if(!elegido)return;
 const ley=$('#clave-red-rio');
 ley.innerHTML=active==='ph' ? 'pH · '+trc('Solo mediciones','Measurements only','Somente medições') :paleta.rotuloRio();
 const b=ley.querySelector('.franja-rio b');
 if(b)b.textContent=trc('Río','River','Rio')+' · '+tituloQ()+' (mg/L)';
 const r=ley.querySelector('.ley-riego');
 if(r)r.textContent=r.textContent.replace('Riego',trc('Referencia de riego','Irrigation reference','Referência de irrigação'));
 relojDer.max=fin;relojDer.value=paso;
 $('#reloj-derrame output').textContent=fechaRed(paso);
 relojDer.setAttribute('aria-valuetext',fechaRed(paso));
 pintarPerfil?.();
}
const fichaSim=(a,b)=>'<div><small>'+a+'</small><strong>'+b+'</strong></div>';
function trazado(c,j,pts){
 const coords=c.trazos[j],inv=j===meta(c).componente&&meta(c).invertir;
 const puntos=inv?pts.slice().reverse():pts,acum=[0];
 for(let i=1;i<puntos.length;i++)acum.push(acum.at(-1)+(coords?d3.geoDistance(coords[inv?pts.length-i:i-1],coords[inv?pts.length-1-i:i])*6371:1));
 const len=acum.at(-1);
 const xy=f=>{
  const z=f*len,j=limite(d3.bisectRight(acum,z),1,puntos.length-1),k=(z-acum[j-1])/(acum[j]-acum[j-1]||1);
  return puntos[j-1].map((v,i)=>v+k*(puntos[j][i]-v));
 };
 const segmento=(a,b)=>d3.line()([xy(a),...puntos.slice(d3.bisectRight(acum,a*len),d3.bisectLeft(acum,b*len)),xy(b)]);
 const km=f=>paleta.kmCanal(c,j,inv?1-f:f,len);
 return {xy,segmento,km,len};
}
function pintarCanal(g,pts,c,ancho,j){
 if(pts.length<2)return;
 const {segmento,km,len}=trazado(c,j,pts);
 const n=km(.5)==null?1:Math.min(120,Math.max(3,Math.ceil(len/.55)));
 g.attr('class','canal-punteado').attr('fill','none').attr('stroke-width',ancho).attr('stroke-dasharray',ancho>2?'5 3':'3.5 2.5').attr('data-codigo',c.codigo);
 g.selectAll('path').data(d3.range(n).map(i=>({c,k:km((i+.5)/n),d:segmento(i/n,(i+1)/n)}))).join('path').attr('class','ola').attr('d',q=>q.d).attr('stroke',q=>tono(valorRed(c,paso,q.k)));
}
function pulso(c,svg,puntos,w,h,esquema){
 const m=meta(c),a=hidros.get(c.codigo),velocidad=a.velocidad_m_s;
 const {xy,segmento,km}=trazado(c,m.componente,puntos);
 const con=viaje.has(c.codigo)&&active!=='ph'&&km(.5)!=null;
 const g=svg.append('g').attr('class','pulso-grupo').attr('fill','none').attr('stroke-linecap','round').attr('stroke-linejoin','round');
 g.append('path').attr('d',segmento(0,1)).attr('stroke','white').attr('stroke-width',w<490?8:10);
 g.append('path').attr('d',segmento(0,1)).attr('stroke','#8fa6ab').attr('stroke-width',2).attr('stroke-dasharray','4 3');
 const perfil=d3.range(201).map(i=>({f:i/200,k:km(i/200)}));
 // pulso de ancho inicial `ancho_inicial_m` que se dispersa con `dispersion_m2_s`: el pico baja como ancho/σ(t)
 const T=a.tiempo_s,sd=t=>Math.sqrt(a.ancho_inicial_m**2+2*a.dispersion_m2_s*t),fraccion=t=>a.ancho_inicial_m/sd(t);
 const colorFrac=t=>con?window.ESCALA.color('frac',fraccion(t)):'#137890';
 const estela=g.append('path').attr('stroke-width',13).attr('opacity',.3);
 const piezas=g.append('g').selectAll('path').data(perfil).join('path').attr('class','pulso-mn').attr('d',q=>segmento(Math.max(0,q.f-.0025),Math.min(1,q.f+.0025))).attr('stroke-width',w<490?5:6.2).attr('stroke',q=>colorFrac(T*q.f));
 const entrada=trc('Inicio','Start','Início'),final=trc('Final','End','Fim');
 const bordes=[0,1].map((f,i)=>{
  const [x,y]=xy(f);
  const nodo=g.append('circle').attr('cx',x).attr('cy',y).attr('r',5.5).attr('fill','white').attr('stroke','#133444').attr('stroke-width',2);
  g.append('text').attr('x',x).attr('y',y<30?y+21:y-13).attr('text-anchor','middle').attr('stroke','white').attr('stroke-width',4).attr('paint-order','stroke').attr('font-size',12).attr('font-weight',700).attr('fill','#102e43').text(i?final:entrada);
  return nodo;
 });
 const foco=g.append('g').attr('class','punto-canal');
 foco.append('circle').attr('r',10).attr('stroke','#133444').attr('stroke-width',2).attr('fill','white');
 const centro=foco.append('circle').attr('r',6.7);
 const sinPerfil=active==='ph'?trc('El pH solo se muestra donde se midió. Consulta las muestras de la DGA.','pH is shown only at sampling sites. See DGA measurements.','O pH aparece apenas nos locais de coleta. Consulte as medições da DGA.'):trc('Sin ruta continua desde una bocatoma del modelo. Solo se calcula el tiempo de viaje local.','No continuous route from a modeled intake. Local travel time only.','Sem trajeto contínuo desde uma captação do modelo. Apenas tempo de viagem local.');
 const sinHora=trc('La hora de entrada queda fuera de la serie.','Entry time falls outside the series.','A hora de entrada está fora da série.');
 const cierre=matriz()?.nombre==='Las Mercedes'?trc('Cierre informado el 19 de diciembre. El 25 el Gobierno ordenó abrir todas las bocatomas.','Closure reported on December 19. On December 25 the Government ordered all intakes to be opened.','Fechamento informado em 19 de dezembro. No dia 25 o Governo ordenou abrir todas as tomadas.'):matriz()?.nombre?.includes('Mallarauco')?trc('Reabierta el 24 de diciembre, según informó el Gobierno. Antes hubo un cierre preventivo en la zona.','Reopened on December 24, as the Government reported. A preventive closure had been in place in this area.','Reaberta em 24 de dezembro, segundo o Governo. Antes houve um fechamento preventivo na área.'):aviso(matriz()||c)?trc('Tuvo aviso de cierre. El 25 de diciembre el Gobierno ordenó abrir todas las bocatomas.','A closure was reported. On December 25 the Government ordered all intakes to be opened.','Teve aviso de fechamento. Em 25 de dezembro o Governo ordenou abrir todas as tomadas.'):'';
 $('#sim-sub').textContent=(esquema?trc('Esquema','Schematic','Esquema'):fuente(c))+' · '+nf(a.km,2)+' km';
 $('#sim-nombre').textContent=nombre(c);
 $('#sim-encabezado').textContent=nombre(c)+' · '+tituloQ();
 $('#sim-derrame').textContent=con?trc('Se supone que la toma permaneció abierta. El resultado no confirma que el agua haya entrado al canal.','The intake is assumed open. Actual inflow is unconfirmed.','A simulação supõe a captação aberta. A entrada de água não foi confirmada.'):sinPerfil;
 $('#texto-claves').textContent=con?cierre+' '+trc('El círculo sigue un pulso que entra por la toma. El color que deja en el canal es el máximo del pulso en cada tramo respecto de la entrada. El río muestra la concentración a la hora del reloj.','The circle follows a pulse entering at the intake. The colour it leaves on the canal is the pulse peak in each reach relative to the inflow. The river shows the concentration at the clock time.','O círculo acompanha um pulso que entra pela captação. A cor que ele deixa no canal é o pico do pulso em cada trecho em relação à entrada. O rio mostra a concentração no horário do relógio.'):sinPerfil;
 const etiquetas=['#sim-inicio','#sim-tiempo','#sim-play'].map(s=>$(s));
 etiquetas[2].title=trc('Simular un pulso','Simulate a pulse','Simular um pulso');
 const inicio=trc('Volver al inicio','Back to start','Voltar ao início');
 etiquetas[0].title=inicio;etiquetas[0].setAttribute('aria-label',inicio);
 etiquetas[1].setAttribute('aria-label',trc('Tiempo desde la entrada del pulso','Time since the pulse entered','Tempo desde a entrada do pulso'));
 if(!corriendo)etiquetas[2].setAttribute('aria-label',trc('Simular un pulso','Simulate a pulse','Simular um pulso'));
 const tabla=$('#sim-tabla'),filas=D.resultados_metales.filter(r=>r.codigo===c.codigo);
 $('#ensayo-independiente').hidden=!filas.length||active==='ph';
 tabla.innerHTML=filas.length?'<thead><tr><th>'+trc('Metal disuelto','Dissolved metal','Metal dissolvido')+' · mg/L</th><th>'+entrada+'</th><th>'+final+' · 48 h</th><th>'+final+' · '+hora(a.duracion_breve_s)+'</th></tr></thead><tbody>'+filas.map(row=>'<tr><th>'+limpieza(row.metal)+'</th>'+['inicio_mg_L','fin_descarga_48h_mg_L','fin_entrada_breve_mg_L'].map(k=>'<td>'+nf(row[k],row[k]<.001?6:4)+'</td>').join('')+'</tr>').join('')+'</tbody>':'';
 const descargar=$('[data-csv=pulso_canal]');
 descargar.hidden=!con;descargar.textContent=trc('Descargar perfil a esta hora','Download profile for this time','Baixar perfil para este horário')+' ↓';
 $('#seccion-hidraulica').textContent=nombre(c)+' · '+nf(a.fondo_m,2)+' m × '+nf(a.profundidad_m,2)+' m · '+nf(a.area_m2,3)+' m²';
 horaEntrada??=paso;
 pulsoS=v=>T*v/1000;
 moverPulso=()=>{
  const f=+tiempo.value/1000,t=T*f,[x,y]=xy(f),fr=fraccion(t);
  foco.attr('transform','translate('+x+','+y+')');centro.attr('fill',colorFrac(t));
  piezas.attr('visibility',q=>q.f<=f+1e-9?'visible':'hidden');
  if(con)estela.attr('stroke',colorFrac(t)).attr('d',segmento(Math.max(0,f-2*sd(t)/(a.km*1000)),Math.min(1,f+2*sd(t)/(a.km*1000))));
  // concentración con que entró el pulso: la del río al inicio del tramo a la hora de entrada
  const base=con&&horaEntrada!=null?valorRed(c,Math.round(horaEntrada),perfil[0].k):null;
  const lectura='Km '+nf(a.km*f,2)+' · '+(con?(base!=null?trc('Pico del pulso','Pulse peak','Pico do pulso')+' '+conc(base*fr)+' · ':'')+nf(100*fr,fr>.9995?0:1)+' % '+trc('de la entrada','of the inflow','da entrada')+(base!=null?' · '+trc('entró con','entered at','entrou com')+' '+conc(base)+', '+fechaRed(Math.round(horaEntrada)):''):trc('Avance del agua','Water travel','Avanço da água')+' '+hora(t));
  $('#lectura-animada').textContent=lectura;tiempo.setAttribute('aria-valuetext',lectura);
  $('#sim-reloj').textContent=hora(t);
 };
 piezas.style('pointer-events','stroke').style('cursor','pointer').on('click',(e,q)=>{parar();tiempo.value=Math.round(1000*q.f);sincronizar()});
 pintarPerfil=()=>{
  const ahora=serie.get(matriz()?.codigo)?.[paso]?.v??null;
  for(const q of perfil){q.lag=q.k==null?null:window.Rutas.atraso(q.k,velocidad);q.src=q.lag==null?null:paso-q.lag;q.v=valorRed(c,paso,q.k)}
  const finP=perfil.at(-1),E=window.ESCALA;
  $('#clave-red-local').innerHTML=active==='ph'?trc('Sin proyección de pH en el canal','No pH projection in canals','Sem projeção de pH no canal'):!con?'<div class="viaje-ley">'+trc('Solo se calcula el tiempo de viaje','Travel time only','Apenas o tempo de viagem')+'</div>':
   '<div class="franja-mn franja-local"><div><i></i><b>'+trc('Canal · Pico del pulso respecto de la entrada','Canal · Pulse peak relative to inflow','Canal · Pico do pulso em relação à entrada')+'</b></div><div class="barra-mn"><span style="background:'+E.gradiente('frac')+'"></span></div><div class="cortes-cont">'+E.marcas('frac').map(m=>'<span style="left:'+(m.f*100).toFixed(1)+'%">'+m.t+'</span>').join('')+'</div></div>';
  $('.salida-pulso').innerHTML=fichaSim(trc('Tiempo en el tramo','Reach travel time','Tempo no trecho'),hora(a.tiempo_s))+fichaSim(trc('Caudal de referencia','Reference flow','Vazão de referência'),nf(a.caudal_m3_s,2)+' m³/s')+fichaSim(trc('Velocidad estimada','Estimated speed','Velocidade estimada'),nf(velocidad,2)+' m/s')+fichaSim(trc('Desde la toma al final','Intake to end','Da captação ao fim'),finP.lag==null?'—':hora(finP.lag*3600));
  D.pulso_canal=con?perfil.map(q=>({codigo:c.codigo,canal:nombre(c),parametro:active,fecha_hora:pl[paso].t,km_tramo:+(a.km*q.f).toFixed(5),km_desde_toma:q.k==null?null:+q.k.toFixed(6),velocidad_m_s:velocidad,tiempo_viaje_h:q.lag==null?null:+q.lag.toFixed(6),entrada_estimada:fechaISO(q.src),rio_ahora_mg_L:ahora,estimacion_mg_L:q.v,escenario:'Bocatoma abierta, sin pérdidas ni mezcla. Simulación.'})):[];
  moverPulso();
 };
 pintarClaves();
}

const resumen=(titulo,valor,pie)=>'<div><span>'+titulo+'</span><b>'+valor+'</b><small>'+pie+'</small></div>';
function detalle(){
 window.canalEnVista=elegido?.nombre;window.muestraCanal?.();
 const c=elegido, p=matriz(), info=$('#red-info'), leer=$('#red-lectura');
 marcador=null;repintarRio=pintarPerfil=moverPulso=pulsoS=null;D.pulso_canal=[];info.replaceChildren();leer.replaceChildren();
 $('#centrar-red').disabled=!c||!c.trazos.length;$('#abrir-viaje').hidden=!c||!viaje.has(c.codigo);$('#abrir-viaje').onclick=()=>window.verCanalMapa(c.codigo);
 for(const k of ['#claves-red','#sim-resumen','#dosis-red','#sim-controles','#pie-sim','.cabeza-sim'])$(k).hidden=!c;
 $('#reloj-derrame').hidden=!c;if(!c)return;
 pintarClaves();
 if(!originales.has(c.codigo)){
   const infoCanal=meta(c),enlace=D.referencias_red.find(r=>r.fuente===(c.codigo==='JV-LOMATTA'?'MOP':c.codigo==='MAL-UNION'?'Mapa local':'CNR'));
   info.innerHTML='<div><h4>'+limpieza(nombre(c))+'</h4><span>'+limpieza(c.nombre)+'</span></div><div><b>'+limpieza(fuente(c))+'</b><span>Origen según la fuente · '+limpieza(infoCanal.origen)+'</span></div><div><b>Sin medición local verificada</b><span><a href="'+enlace.url+'" target="_blank" rel="noopener">Consultar fuente</a></span></div>';
   leer.innerHTML='<p>Se desconoce si llegó agua de Los Bronces. Solo se estima el tiempo de viaje en el tramo.</p>';
   return;
 }
 const ram=c!==p;
 const zona=p.nombre.includes('Mallarauco');
 const vinculo=(clave,etiqueta)=>'<a target="_blank" rel="noopener noreferrer" href="'+D.fuentes_22.find(v=>v.clave===clave).url+'">'+etiqueta+'</a>';
 const apertura=D.estado_oficial.bocatomas.apertura_total;
 const avisoFuente=zona?'El Gobierno informó la apertura de la bocatoma de Mallarauco el 24 de diciembre. El 25 ordenó abrir todas las demás. El aviso de cierre del 22 se refería a la zona, sin detallar cada compuerta. '+vinculo('mall22','El Maipo'):p.estado+' · '+vinculo('can2',p.referencia)+' <span>El 25 de diciembre el Gobierno ordenó abrir todas las bocatomas de riego.</span> <a target="_blank" rel="noopener noreferrer" href="'+apertura.url+'">'+apertura.medio+'</a>';
 info.innerHTML='<div><h4>'+limpieza(c.nombre)+'</h4><span>'+limpieza(ram?'Ramal de '+p.nombre:'Canal con captación directa')+' · '+nf(c.km_trazado,2)+' km de trazado</span></div>'+
 '<div><b>'+rios(p)+'</b><span>'+(p.km_rio!=null?'Km '+nf(p.km_rio,2)+' del recorrido'+(ram?' · Bocatoma de '+limpieza(p.nombre):''):'Sin una ubicación comparable en el río')+'</span></div>'+
 '<div><b>'+(zona?'Reabierta el 24 dic · cierre previo del 22 dic':aviso(p)?'Cierre informado':'Estado sin confirmar')+'</b><span>'+(aviso(p)||zona?(ram?'Canal matriz · ':'')+avisoFuente:'No se encontró un aviso individual para este canal.')+'</span></div>';
 if(active==='ph'){leer.innerHTML='<p class="lb-p">No se estima el pH del río en las bocatomas. Consulta las muestras de la DGA en los 12 puntos de riego.</p>';return}
 if(!serie.has(p.codigo)){
  leer.innerHTML='<p class="lb-p">No se estimó la concentración. '+(p.lon==null?'No se pudo asociar una bocatoma a este trazado.':p.distancia_m>500?'La bocatoma queda a más de 500 metros del recorrido simulado.':'Esta captación está fuera del tramo simulado del Maipo.')+(p.nombre==='Corral Quemado'?' El 1 de diciembre se midió manganeso en el río San Francisco, en el sector de Corral Quemado. El resultado equivalía a 96,8 veces el límite de riego. Se desconoce la concentración dentro del canal.':'')+'</p>';return;
 }
 const [a,b]=picos.get(p.codigo);
 const tit=ram?'La curva corresponde al río frente a la captación de '+limpieza(p.nombre)+'. Se desconoce cuánto llegó a este ramal.':'La curva muestra el valor de '+(active==='ph'?'pH':riverName().toLowerCase())+' en el río junto a la bocatoma. Para saber cuánto entró al canal se necesitan datos de apertura y caudal.';
 leer.innerHTML='<div class="red-metricas"><div><span>Hora seleccionada</span><b id="red-ahora">'+conc(serie.get(p.codigo)[paso].v)+'</b><small id="red-fecha">'+dia(serie.get(p.codigo)[paso].x)+'</small><small id="red-veces">'+frenteAlLimite(serie.get(p.codigo)[paso].v)+'</small></div>'+resumen('Máximo antes del 19 dic',conc(a.v),dia(a.x))+resumen('Máximo desde el 19 dic',conc(b.v),dia(b.x))+(normaRiego(active)?resumen('Límite de riego',nf(normaRiego(active),normaRiego(active)<1?2:0)+(active==='ph'?'':' mg/L'),b.v>normaRiego(active)?'El máximo desde el 19 dic lo supera '+(b.v/normaRiego(active)).toLocaleString('es-CL',{maximumFractionDigits:1})+' veces':'El máximo desde el 19 dic queda bajo el límite'):'')+'</div>'+cuando(serie.get(p.codigo))+'<p class="lb-p">'+tit+(active==='mn'&&p.nombre==='Las Mercedes'?' En una muestra del 2 de diciembre se midieron <b>5,56 mg/L</b> en la bocatoma.':'')+'</p>';
 actualizar();
}
// La hora elegida frente al límite de riego del parámetro, con el mismo cálculo de la portada.
function frenteAlLimite(v){
 const n=normaRiego(active);if(!n||!Number.isFinite(v))return'';
 return v<=n?'Bajo el límite de riego':(v/n).toLocaleString('es-CL',{maximumFractionDigits:v/n<10?1:0})+' veces el límite de riego';
}
// Desde cuándo el río junto a la bocatoma queda bajo el límite de riego en la simulación, o si no baja antes de que termine.
function cuando(s){
 const n=normaRiego(active);if(!n||!s?.length)return'';
 let i=s.length-1;while(i>=0&&!(s[i].v>n))i--;
 return '<p class="lb-p"><b>'+(i<0?'En la simulación el río no supera el límite de riego en este punto.':i===s.length-1?'Al terminar la simulación ('+dia(s[i].x)+') el río junto a la bocatoma sigue sobre el límite de riego.':'En la simulación el río junto a la bocatoma queda bajo el límite de riego desde el '+dia(s[i+1].x)+'.')+'</b> Es una proyección del modelo. No reemplaza un análisis del agua del canal.</p>';
}
function actualizar(){
 repintarRio?.();pintarClaves();
 const d=serie.get(matriz()?.codigo)?.[paso];if(!d||!$('#red-ahora'))return;
 $('#red-ahora').textContent=conc(d.v);$('#red-fecha').textContent=dia(d.x);if($('#red-veces'))$('#red-veces').textContent=frenteAlLimite(d.v);
 if(marcador)marcador(d);
}
window.pintarRed=h=>{paso=Math.min(fin,Math.max(0,Math.round(h)));if(!$('#regantes').hidden){actualizar();comparar()}else if(pintarPerfil)pintarPerfil()};
listaActual(true);detalle();
$('#idioma').addEventListener('change',()=>requestAnimationFrame(()=>{if(!$('#regantes').hidden)dash.draw('mapared')}));
new MutationObserver(()=>{if($('#regantes').hidden){parar();}}).observe($('#regantes'),{attributes:true,attributeFilter:['hidden']});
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
 const tope=normaRiego(active);
 if(tope&&tope<=y.domain()[1]){
  f.g.append('line').attr('x2',f.w).attr('y1',y(tope)).attr('y2',y(tope)).attr('stroke','#b3261e').attr('stroke-width',1.4).attr('stroke-dasharray','5 3');
  const ley=f.g.append('g').attr('transform','translate(6,10)');
  ley.append('line').attr('x2',22).attr('stroke','#b3261e').attr('stroke-width',1.4).attr('stroke-dasharray','5 3');
  ley.append('text').attr('x',28).attr('dy','.34em').attr('font-size',12).attr('fill','#9c1f18').attr('paint-order','stroke').attr('stroke','#fff').attr('stroke-width',3).text('Límite de riego · '+nf(tope,tope<1?2:0)+(active==='ph'?'':' mg/L'));
 }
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
 moverPulso=null;repintarRio=null;pintarPerfil=null;
 if(!c){el.innerHTML='<div class="mapa-vacio"><strong>No encontramos canales con esos filtros</strong><span>Prueba con otro nombre o cambia el río seleccionado.</span></div>';return}
 if(!c.trazos.length){
  const svg=d3.select(el).append('svg').attr('viewBox','0 0 '+w+' '+h);
  svg.append('rect').attr('width',w).attr('height',h).attr('fill','#edf4f8');
  svg.append('text').attr('x',w/2).attr('text-anchor','middle').attr('y',h*.23).attr('fill','#284759').attr('font-size',14).attr('font-weight',650).text('Esquema sin ubicación geográfica');
  pulso(c,svg,[[34,h*.45],[w-34,h*.45]],w,h,true);return;
 }
 const toma=p?.lon!=null?coord([p.lon,p.lat]):null;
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
  if(extras.length)partes.forEach((s,j)=>{if(j!==m.componente)pintarCanal(svg.append('g').attr('opacity',v===c ? .95:.6),s.map(q=>[dx+q[0]*z,dy+q[1]*z]),v,v===c?3.2:1.7,j)});
  if(v===c)continue;
  const pp=partes[m.componente].map(q=>[dx+q[0]*z,dy+q[1]*z]);

  const capa=svg.append('g').attr('opacity',v===p ? .96:general ? .72:ok ? .66:.45);
  pintarCanal(capa,pp,v,v===p?3.5:v.tipo==='Directo'?2.35:1.55,m.componente);
  const zona=ruta(partes,'transparent',general?3:6).style('cursor','pointer').on('click',()=>{if(!ok)reiniciar();escoger(v,true)});
  zona.append('title').text(nombre(v)+' · Ver simulación');
 }
 const rioActivo=paleta.cauceEnMapa(svg,dx,dy,z,w<500?5.6:7.2);
 repintarRio=()=>{rioActivo();svg.selectAll('.canal-punteado .ola').attr('stroke',q=>tono(valorRed(q.c,paso,q.k)))};
 const circuloToma=toma?svg.append('circle').attr('cx',toma[0]*z+dx).attr('cy',toma[1]*z+dy).attr('r',6).attr('class','toma-real').attr('stroke','#fff').attr('stroke-width',2).attr('fill',tono(serie.get(p.codigo)?.[paso]?.v)):null;
 if(circuloToma)circuloToma.append('title').text('Bocatoma de '+p.nombre);
 pulso(c,svg,planos.get(c)[meta(c).componente].map(p=>[dx+p[0]*z,dy+p[1]*z]),w,h,false);
 if(circuloToma){const previo=repintarRio;repintarRio=()=>{previo();circuloToma.attr('fill',tono(serie.get(p.codigo)?.[paso]?.v))};circuloToma.raise()}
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
  return {canal:c,actual:serie.get(c.codigo)[paso].v,antes:a.v,despues:b.v,km:c.km_rio,horas:horasRiego.get(c.codigo)??-1};
 });
 filas.sort((a,b)=>orden==='km'?a.km-b.km:b[orden]-a[orden]||a.km-b.km);
 const mayor=d3.max(filas,r=>r.actual);
 $('#red-hora').textContent=dia(tm(pl[paso].t))+' · '+riverName()+' · Simulación';
 const tabla=$('#ranking-red');
 $('#red-comparar').style.display=active==='ph'?'none':'';
 tabla.innerHTML=filas.map(r=>'<tr><td><button translate="no" data-elegir="'+r.canal.codigo+'">'+limpieza(r.canal.nombre)+'</button></td><td>'+rios(r.canal)+'</td><td>'+nf(r.km,2)+'</td><td><div style="--porc:'+100*r.actual/mayor+'%">'+conc(r.actual)+'</div></td><td>'+conc(r.antes)+'</td><td>'+conc(r.despues)+'</td><td>'+(r.horas<0?'—':nf(r.horas,0)+' h')+'</td></tr>').join('');
 const lim=normaRiego(active),con=filas.filter(r=>r.horas>0),med=d3.median(filas.filter(r=>r.horas>=0),r=>r.horas);
 $('#red-resumen-riego').innerHTML=lim==null?'':'<b>'+con.length+' de '+filas.length+'</b> <span>bocatomas tuvieron el río sobre la norma de riego</span> <span>('+nf(lim,lim<1?2:0)+' mg/L, NCh 1333)</span> <span>y sobre el doble de su nivel previo al derrame al menos una hora.</span> <span>Mediana:</span> <b>'+nf(med,0)+' h</b> <span>de '+nf(pl.at(-1).h-pl[0].h,0)+'.</span>';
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
