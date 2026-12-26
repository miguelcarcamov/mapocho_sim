// Registros documentados de afectación (sección Impacto).
// Cada registro viene de data/evidencia_ambiental.csv y enlaza a su publicación original: la app no copia fotos ni videos.
// Un registro dice qué se publicó, dónde y cuándo. No prueba por sí solo que el derrame causó el daño: eso lo indica el nivel de evidencia.
(()=>{
const D=window.__DATOS, filas=D.evidencia_ambiental||[], host=document.getElementById('registros');
if(!host)return;
const lang=document.querySelector('#idioma');
const t=(es,en,pt)=>({en,pt})[lang.value]||es;
const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ico=k=>'<svg class="ico" aria-hidden="true"><use href="#ic-'+k+'"/></svg>';
// Niveles de evidencia, del más firme al más débil. El color va de oscuro a claro y cada nivel lleva además su letra.
const NIVEL={
 A:['#0b4f6c',()=>t('Confirmado por un organismo competente','Confirmed by a competent authority','Confirmado por órgão competente')],
 B:['#8a4b12',()=>t('Muerte o daño documentado, causa en investigación','Documented death or harm, cause under investigation','Morte ou dano documentado, causa em investigação')],
 C:['#5b4a8a',()=>t('Foto o video verificable','Verifiable photo or video','Foto ou vídeo verificável')],
 D:['#7a6a1a',()=>t('Reporte o declaración sin corroborar','Uncorroborated report or statement','Relato ou declaração sem corroboração')],
 E:['#4b6470',()=>t('Especie o ecosistema expuesto, sin daño observado','Exposed species or ecosystem, no harm observed','Espécie ou ecossistema exposto, sem dano observado')],
 F:['#5b6b74',()=>t('Presente en el ecosistema, sin evidencia de daño','Present in the ecosystem, no evidence of harm','Presente no ecossistema, sem evidência de dano')]};
const GRUPO={peces:['fauna-rio',()=>t('Peces','Fish','Peixes')],aves:['ave',()=>t('Aves','Birds','Aves')],mamiferos:['huella',()=>t('Mamíferos','Mammals','Mamíferos')],
 anfibios:['rana',()=>t('Anfibios','Amphibians','Anfíbios')],reptiles:['reptil',()=>t('Reptiles','Reptiles','Répteis')],invertebrados:['micro',()=>t('Invertebrados','Invertebrates','Invertebrados')],
 flora:['leaf',()=>t('Plantas y vegetación de ribera','Plants and riparian vegetation','Plantas e vegetação ribeirinha')],cultivos:['lechuga',()=>t('Cultivos y riego','Crops and irrigation','Culturas e irrigação')],
 animales_domesticos:['huella',()=>t('Animales domésticos y de producción','Domestic and farm animals','Animais domésticos e de produção')],ecosistema:['ola',()=>t('Ecosistemas y sectores','Ecosystems and areas','Ecossistemas e setores')]};
// Tramos ordenados desde la mina hasta el mar: así la cronología se lee de arriba (cordillera) hacia abajo (costa).
const TRAMO=[['cuenca',()=>t('Toda la cuenca','Whole basin','Toda a bacia')],['san_francisco',()=>t('Estero San Francisco','San Francisco stream','Estero San Francisco')],['mapocho_alto',()=>t('Mapocho alto','Upper Mapocho','Alto Mapocho')],
 ['mapocho_urbano',()=>t('Mapocho en Santiago','Mapocho in Santiago','Mapocho em Santiago')],['canales',()=>t('Canales, lagunas y parques','Canals, lagoons and parks','Canais, lagoas e parques')],
 ['agricola',()=>t('Sectores agrícolas','Farming areas','Áreas agrícolas')],['pozos',()=>t('Pozos y agua subterránea','Wells and groundwater','Poços e água subterrânea')],
 ['mapocho_bajo',()=>t('Mapocho bajo','Lower Mapocho','Baixo Mapocho')],['maipo',()=>t('Río Maipo','Maipo River','Rio Maipo')],['humedal_costa',()=>t('Humedal y costa','Wetland and coast','Zona úmida e costa')]];
const ENLACE={prensa:['prensa',()=>t('Prensa','Press','Imprensa')],oficial:['oficial',()=>t('Documento oficial','Official document','Documento oficial')],red_social:['red',()=>t('Red social','Social media','Rede social')],
 video:['play',()=>t('Video','Video','Vídeo')],foto:['foto',()=>t('Fotografía','Photograph','Fotografia')],ciencia_ciudadana:['lupa',()=>t('Ciencia ciudadana','Citizen science','Ciência cidadã')]};
const fecha=s=>s?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):'';
const dia=r=>r.fecha_obs||r.fecha_pub;
const L=o=>o?.[lang.value]||o?.es||'';   // texto en el idioma elegido; si falta la traducción, queda el castellano de la fuente
const nom=window.nombrar;   // lugares, cargos e instituciones en inglés y portugués (nombres.js)
// Un caso reúne todas las publicaciones del mismo hecho (misma raíz de id) sobre un mismo grupo de seres vivos y un mismo tramo:
// una nota que nombra aves y peces da dos casos, para que cada filtro encuentre el suyo. Lleva el nivel más firme de sus filas.
const distintos=k=>d3.rollup(filas,g=>new Set(g.map(r=>r[k])).size>1,r=>r.caso), variosG=distintos('grupo'), variosT=distintos('tramo');
const casos=[...d3.group(filas,r=>r.caso+(variosG.get(r.caso)?'-'+r.grupo:'')+(variosT.get(r.caso)?'-'+r.tramo:'')).entries()].map(([id,g])=>{
 const p=[...g].sort((a,b)=>a.nivel.localeCompare(b.nivel)||(a.fecha_pub||'').localeCompare(b.fecha_pub||''))[0];
 const nombres=[...new Map(g.filter(r=>r.nombre?.es).map(r=>[r.nombre.es,r])).values()];
 const f=k=>d3.min(g.map(r=>r[k]).filter(Boolean))||'';
 return {...p,caso:id,fecha_obs:f('fecha_obs'),fecha_pub:f('fecha_pub'),nombres,enlaces:g.flatMap(r=>[{tipo:r.tipo,url:r.url,medio:r.medio,autoria:r.autoria},...(r.otras||[]).map(u=>({tipo:'prensa',url:u,medio:new URL(u).hostname.replace(/^www\./,'')}))])
  .filter((e,i,a)=>e.url&&a.findIndex(x=>x.url===e.url)===i)};
}).sort((a,b)=>a.nivel.localeCompare(b.nivel)||(dia(b)||'').localeCompare(dia(a)||''));   // primero lo más firme, y dentro de cada nivel lo más reciente
// Estado de conservación, alimentación y foto de referencia de una especie. La foto es un enlace a quien la publicó: la app no la copia.
const CAT={EN:()=>t('En peligro','Endangered','Em perigo'),VU:()=>t('Vulnerable','Vulnerable','Vulnerável'),LC:()=>t('Preocupación menor','Least concern','Pouco preocupante'),EX:()=>t('Especie exótica en Chile','Exotic species in Chile','Espécie exótica no Chile')};
const categoria=e=>CAT[e.categoria]()+(e.categoria==='EX'?'':' ('+e.categoria+')');
const especie=(cientifico,comun)=>(D.especies_estado||[]).find(e=>cientifico?cientifico.split(' / ').includes(e.nombre_cientifico):comun&&comun.replace(/ \(.*/,'')===e.nombre_comun);
function ficha(e){
 if(!e)return[];
 const ext=(url,txt)=>`<a target="_blank" rel="noopener" href="${safe(url)}">${safe(txt)} ↗</a>`, papel=({en:e.papel_en,pt:e.papel_pt})[lang.value]||e.papel;
 return [[t('Estado de conservación','Conservation status','Estado de conservação'),e.categoria?`<b>${categoria(e)}</b>${e.alcance?' · '+safe(t(e.alcance,'From Maule northwards','Do Maule para o norte')):''}<br>${ext(e.url_categoria,nom(e.fuente_categoria))}`:''],
  [t('Papel en el ecosistema','Role in the ecosystem','Papel no ecossistema'),safe(papel)],[t('Foto de referencia','Reference photo','Foto de referência'),e.foto_url?ext(e.foto_url,e.foto_autoria):'']].filter(x=>x[1]);
}
// Un caso que nombra varias especies muestra el estado de conservación de las que tienen ficha oficial.
function varias(ns){
 const es=[...new Set(ns.flatMap(x=>(x.nombre.es||'').split(', ').map(c=>especie(x.cientifico,c))))].filter(e=>e?.categoria);
 return es.length?[[t('Estado de conservación','Conservation status','Estado de conservação'),es.map(e=>`<a target="_blank" rel="noopener" href="${safe(e.url_categoria)}">${safe(e.nombre_comun)}: ${categoria(e)} ↗</a>`).join('<br>')]]:[];
}
// `st` guarda los filtros que elige la persona. `foco` es lo que mira por un momento al tocar un círculo del mapa o al llegar
// desde una ficha de especie: se suma a los filtros sin cambiarlos, y al soltarlo se vuelve a ellos.
const st={grupo:'',tramo:'',nivel:''}; let foco={};
const cumple=(r,f)=>(!f.grupo||r.grupo===f.grupo)&&(!f.tramo||r.tramo===f.tramo)&&(!f.nivel||r.nivel===f.nivel)&&(!f.caso||r.caso===f.caso)&&(!f.dia||dia(r)===f.dia);
const vista=()=>({...st,...foco}), pasa=r=>cumple(r,vista());
const sello=n=>`<span class="rg-nivel" style="--c:${NIVEL[n][0]}"><b>${n}</b>${safe(NIVEL[n][1]())}</span>`;

// Un caso sobre un sector se titula con lo que se informó, porque el grupo ya va debajo.
const titulo=c=>L(c.nombre)||c.grupo==='ecosistema'&&L(c.afectacion)||GRUPO[c.grupo][1]();
function cronologia(lista){
 const usados=TRAMO.filter(([k])=>casos.some(r=>r.tramo===k)), con=casos.filter(r=>dia(r)); if(!usados.length||!con.length)return'';
 // El eje parte un día antes del primer caso: así el período con registros ocupa todo el ancho, también en un teléfono.
 const dia0=d3.min(con,dia), t0=new Date(new Date(dia0+'T00:00').getTime()-864e5), t1=new Date((D.cortes?.[0]?.fin_mapa||'2026-12-25').slice(0,10)+'T23:59');
 // El dibujo se arma al ancho real del contenedor (1 unidad = 1 px), para que la letra no se achique al escalar.
 const W=Math.max(320,Math.min(1000,host.clientWidth||1000)), angosto=W<620, izq=angosto?14:196, der=18, alto=angosto?48:36, r=angosto?5.8:8;   // en el teléfono un día mide unos 12 px: el círculo cabe en su día
 const H=usados.length*alto+38, x=d3.scaleTime([t0,t1],[izq,W-der]), cy=i=>i*alto+(angosto?30:22);
 const desc=(D.horas_descarga||[]).filter(d=>d.inicio&&d.fin&&new Date(d.fin)>t0).map(d=>{const a=Math.max(izq,x(new Date(d.inicio))),b=x(new Date(d.fin));return `<rect x="${a.toFixed(1)}" y="4" width="${Math.max(1,b-a).toFixed(1)}" height="${H-30}" fill="#c98b5b" opacity=".16"/>`}).join('');
 const ejes=x.ticks(d3.timeDay.every(angosto?5:2)).map(d=>`<g transform="translate(${x(d).toFixed(1)},0)"><line y1="4" y2="${H-26}" stroke="#d8e2e6"/><text y="${H-8}" text-anchor="middle">${d.getDate()}/${d.getMonth()+1}</text></g>`).join('');
 const filasSvg=usados.map(([k,n],i)=>(angosto?`<text x="${izq}" y="${cy(i)-16}" class="rg-fila">${safe(n())}</text>`:`<text x="${izq-12}" y="${cy(i)+4}" text-anchor="end">${safe(n())}</text>`)+`<line x1="${izq}" x2="${W-der}" y1="${cy(i)}" y2="${cy(i)}" stroke="#e3eaed"/>`).join('');
 // La línea vertical es la hora elegida en el mapa: une esta cronología con el avance de la simulación.
 const paso=window.mapaRio?.datos?.()[window.mapaRio.paso()], tm=paso&&new Date(paso.t), hora=tm&&tm>=t0&&tm<=t1?`<g class="rg-hora"><line x1="${x(tm).toFixed(1)}" x2="${x(tm).toFixed(1)}" y1="2" y2="${H-26}" stroke="#142f3e" stroke-width="1.5" stroke-dasharray="4 3"/></g>`:'';
 // Un círculo por día y tramo, con el número de casos que deja pasar el filtro y el color de su nivel más firme (los casos ya
 // vienen ordenados por nivel). Los que el filtro deja fuera quedan vacíos, y también se pueden abrir.
 const puntos=d3.groups(con,c=>c.tramo,dia).flatMap(([k,dias])=>dias.map(([d,g])=>{
  const i=usados.findIndex(([u])=>u===k); if(i<0)return'';
  const on=g.filter(c=>cumple(c,{...vista(),tramo:foco.dia?'':vista().tramo,dia:'',caso:''})), n=on.length, rr=r+(angosto?0:Math.min(5,(g.length-1)*1.2)), px=x(new Date(d+'T12:00')).toFixed(1), col=NIVEL[(n?on:g)[0].nivel][0], act=foco.dia===d&&foco.tramo===k||g.length===1&&foco.caso===g[0].caso;
  const nombre=safe(fecha(d)+' · '+usados[i][1]()+' · '+(g.length===1?titulo(g[0]):(n===g.length?n:n+'/'+g.length)+' '+t('casos','cases','casos')));
  return `<a href="#registros" role="button" data-dia-tramo="${d}|${k}"${g.length===1?` data-caso="${safe(g[0].caso)}"`:''} aria-pressed="${act}" aria-label="${nombre}"><circle cx="${px}" cy="${cy(i)}" r="${rr+(angosto?5:7)}" fill="transparent"/>${act?`<circle cx="${px}" cy="${cy(i)}" r="${rr+4}" fill="#fff" stroke="#142f3e" stroke-width="2"/>`:''}<circle class="rg-disco" cx="${px}" cy="${cy(i)}" r="${rr}" fill="${n?col:'#fff'}" stroke="${n?'#fff':col}" stroke-width="1.5"${n?'':' opacity=".45"'}/>${n?`<text x="${px}" y="${cy(i)+3.6}" text-anchor="middle" class="rg-letra"${angosto?' style="font-size:9px"':''}>${n}</text>`:''}<title>${nombre}</title></a>`;
 })).join('');
 return `<figure class="rg-crono"><figcaption>${t('Cada círculo reúne los casos observados en un tramo en un mismo día. El número indica cuántos hay y el color, su nivel de evidencia más firme. Toca un círculo para ver solo esos casos. Las franjas marcan las horas con descarga informada por la empresa, y la línea punteada, la hora elegida en el mapa.','Each circle gathers the cases observed in a reach on the same day. The number shows how many there are and the color shows their strongest evidence level. Tap a circle to see only those cases. Shaded bands mark the hours with discharge reported by the company, and the dashed line marks the time chosen on the map.','Cada círculo reúne os casos observados em um trecho no mesmo dia. O número indica quantos há e a cor, seu nível de evidência mais firme. Toque em um círculo para ver só esses casos. As faixas marcam as horas com descarga informada pela empresa, e a linha tracejada, a hora escolhida no mapa.')} ${t('El eje comienza el','The axis starts on','O eixo começa em')} ${fecha(t0.toISOString().slice(0,10))}.</figcaption><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${t('Cronología de los registros por tramo del río','Timeline of records by river reach','Cronologia dos registros por trecho do rio')}">${desc}${ejes}${filasSvg}${hora}${puntos}</svg></figure>`;
}

// Mapa de los registros: un círculo por tramo, con el número de casos y el color de su nivel más firme. Marca el tramo, no el lugar exacto.
// [km del recorrido, desvío en px para no tapar el río, punto del modelo más cercano]
const SITIO={san_francisco:[11,0,0,'SF-PMS'],mapocho_alto:[37,0,0,'DGA-LA'],mapocho_urbano:[63.3,0,0,'PFA'],canales:[86,-34,-6,'COL'],agricola:[106,34,8,'COL'],mapocho_bajo:[120,-8,16,'MAI'],maipo:[168,0,0,'CAB'],pozos:[193,10,32,'CAB'],humedal_costa:[214,0,0,'MAR']};
function mapa(lista){
 const via=(D.mapa_rio||[]).filter(p=>Number.isFinite(p.lat)); if(via.length<10)return'';
 const W=Math.max(320,Math.min(1000,host.clientWidth||1000)), chico=W<620, H=chico?300:360;
 const pr=d3.geoMercator().fitExtent([[chico?26:60,38],[W-(chico?40:130),H-34]],{type:'MultiPoint',coordinates:via.map(p=>[p.lon,p.lat])});
 const en=km=>{const q=via.reduce((a,b)=>Math.abs(b.km-km)<Math.abs(a.km-km)?b:a);return pr([q.lon,q.lat])};
 const rio=d3.line()(via.map(p=>pr([p.lon,p.lat]))), costa=en(216.7)[0], R=d3.scaleSqrt([0,30],[0,chico?25:30]);
 const lugar=(km,txt,dx,dy,a)=>{const q=en(km);return `<text x="${(q[0]+dx).toFixed(1)}" y="${(q[1]+dy).toFixed(1)}" text-anchor="${a}" class="rg-lugar">${txt}</text>`};
 const cs=TRAMO.filter(([k])=>SITIO[k]).map(([k,n])=>{
  const todos=casos.filter(r=>r.tramo===k), on=todos.filter(r=>cumple(r,{...vista(),tramo:''})); if(!todos.length)return'';
  const [km,dx,dy]=SITIO[k], q=en(km), x=q[0]+dx*(chico?.8:1), y=q[1]+dy*(chico?.8:1), r=Math.max(12,R(todos.length)), col=NIVEL[(on.length?on:todos)[0].nivel][0], act=vista().tramo===k, vacio=!on.length, aire=act?12:7, abajo=k==='maipo';
  const lin=dx||dy?`<line x1="${q[0].toFixed(1)}" y1="${q[1].toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#7a919c" stroke-dasharray="2 3"/>`:'';
  return `${lin}<g class="rg-sitio" role="button" tabindex="0" data-tramo="${k}" aria-pressed="${act}" aria-label="${safe(n()+' · '+(on.length===todos.length?todos.length:on.length+'/'+todos.length)+' '+t('casos','cases','casos'))}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(22,r+4)}" fill="transparent"/>${act?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r+5).toFixed(1)}" fill="#fff" stroke="#142f3e" stroke-width="2.5"/>`:''}<circle class="rg-disco" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${vacio?'#eef3f0':col}" stroke="${vacio?col:'#fff'}" stroke-width="2"/><text x="${x.toFixed(1)}" y="${(y+4.5).toFixed(1)}" text-anchor="middle" class="rg-num${vacio?' rg-vacio':''}">${on.length}</text>${chico?'':`<text x="${(abajo?x:dx<-20?x-r-aire:x+r+aire).toFixed(1)}" y="${(y+(abajo?r+aire+9:4.5)).toFixed(1)}" text-anchor="${dx<-20?'end':abajo?'middle':'start'}" class="rg-tramo">${safe(n())}</text>`}<title>${safe(n())}</title></g>`}).join('');
 const cuenca=casos.filter(r=>r.tramo==='cuenca').length;
 return `<figure class="rg-mapa"><figcaption>${t('Cada círculo reúne los casos de un tramo. El número indica cuántos hay y el color, su nivel de evidencia más firme. La posición corresponde al tramo, no al lugar exacto, porque casi ninguna publicación entrega coordenadas. Toca un círculo para ver solo esos casos.','Each circle gathers the cases of a reach. The number shows how many there are and the color shows their strongest evidence level. The position marks the reach, not the exact place, because almost no publication gives coordinates. Tap a circle to see only those cases.','Cada círculo reúne os casos de um trecho. O número indica quantos há e a cor, seu nível de evidência mais firme. A posição marca o trecho, não o local exato, porque quase nenhuma publicação informa coordenadas. Toque em um círculo para ver só esses casos.')}${cuenca?' '+t(`Otros ${cuenca} casos se refieren a toda la cuenca y no llevan círculo.`,`Another ${cuenca} cases refer to the whole basin and have no circle.`,`Outros ${cuenca} casos se referem a toda a bacia e não têm círculo.`):''}</figcaption><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group" aria-label="${t('Mapa de los registros por tramo','Map of records by reach','Mapa dos registros por trecho')}"><rect width="${W}" height="${H}" fill="#eef3f0"/><rect width="${Math.max(0,costa).toFixed(1)}" height="${H}" fill="#cfe4ec"/><path d="${rio}" fill="none" stroke="#3f8fb0" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>${lugar(0,'Los Bronces',chico?14:0,-12,chico?'end':'middle')}${cs}</svg>${chico?`<p class="rg-clave">${TRAMO.filter(([k])=>SITIO[k]&&casos.some(r=>r.tramo===k)).map(([k,n])=>`<button type="button" data-tramo="${k}" aria-pressed="${vista().tramo===k}">${safe(n())} <b>${casos.filter(r=>r.tramo===k&&cumple(r,{...vista(),tramo:''})).length}</b></button>`).join('')}</p>`:''}</figure>`;
}

function tarjeta(r){
 const g=GRUPO[r.grupo]||GRUPO.ecosistema, ns=r.nombres.map(x=>L(x.nombre));
 // Un caso puede nombrar varias especies (una galería, un listado de un servicio): el título muestra hasta tres y la ficha las lista todas.
 const nombre=ns.length>3?ns.slice(0,3).join(', ')+' '+t('y '+(ns.length-3)+' más','and '+(ns.length-3)+' more','e mais '+(ns.length-3)):ns.join(', ')||titulo(r);
 const unico=r.nombres.length===1?r.nombres[0]:null;
 const datos=[[t('Observado','Observed','Observado'),r.fecha_obs?fecha(r.fecha_obs):t('fecha no informada','date not reported','data não informada')],[t('Publicado','Published','Publicado'),fecha(r.fecha_pub)],[t('Especies nombradas','Species named','Espécies citadas'),ns.length>3?r.nombres.map(x=>L(x.nombre)+(x.cientifico?' ('+x.cientifico+')':'')).join(', '):''],
  [t('Lugar','Place','Local'),[r.sector,r.comuna].filter((v,i,a)=>v&&!(i&&a[0].includes(v))).map(nom).join(', ')],[t('Cantidad','Number','Quantidade'),L(r.cantidad)||t('no informada','not reported','não informada')],
  [t('Tipo de efecto','Type of effect','Tipo de efeito'),ns.length||r.grupo!=='ecosistema'?L(r.afectacion):''],[t('Identificación de la especie','Species identification','Identificação da espécie'),r.certeza?({alta:t('segura','certain','segura'),media:t('probable','probable','provável'),baja:t('dudosa, se asigna al grupo','uncertain, assigned to the group','duvidosa, atribuída ao grupo')})[r.certeza]:''],
  [t('Informa','Reported by','Informa'),nom(r.informa)]].filter(x=>x[1]);
 const enlaces=r.enlaces.map(e=>{const k=ENLACE[e.tipo]||ENLACE.prensa;return `<a class="rg-enlace" target="_blank" rel="noopener" href="${safe(e.url)}" aria-label="${safe(k[1]()+' · '+nom(e.medio||'')+' · '+t('se abre en otra pestaña','opens in a new tab','abre em outra aba'))}">${ico(k[0])}<span><b>${safe(k[1]())}</b>${safe(nom(e.medio||''))}${e.autoria?' · '+safe(nom(e.autoria)):''}</span><i aria-hidden="true">↗</i></a>`}).join('');
 const enModelo=dia(r)&&D.pluma?.length&&dia(r)>=D.pluma[0].t.slice(0,10)&&dia(r)<=D.pluma.at(-1).t.slice(0,10);
 return `<article class="rg-caso" id="rg-${safe(r.caso)}" tabindex="-1"><header>${ico(g[0])}<div><h4>${safe(nombre.charAt(0).toUpperCase()+nombre.slice(1))}${unico?.cientifico?' <i>'+safe(unico.cientifico)+'</i>':''}</h4><p>${safe(g[1]())} · ${safe((TRAMO.find(x=>x[0]===r.tramo)||TRAMO[2])[1]())}</p></div>${sello(r.nivel)}</header><p class="rg-desc">${safe(L(r.desc))}</p><dl>${datos.map(([a,b])=>'<div><dt>'+safe(a)+'</dt><dd>'+safe(b).replace(/\bR-[A-Z0-9]{5}\b/g,'<span class="rg-folio">$&</span>')+'</dd></div>').join('')}${(unico?ficha(especie(unico.cientifico,unico.nombre.es)):varias(r.nombres)).map(([a,b])=>'<div'+(unico?'':' class="rg-ancho"')+'><dt>'+safe(a)+'</dt><dd>'+b+'</dd></div>').join('')}</dl><div class="rg-enlaces" aria-label="${t('Publicaciones originales','Original publications','Publicações originais')}">${enlaces}</div>${enModelo?`<button type="button" class="rg-mas" data-dia="${dia(r)}" data-sitio="${SITIO[r.tramo]?.[3]||''}">${r.fecha_obs?t('Ver el río ese día en el mapa','See the river that day on the map','Ver o rio nesse dia no mapa'):t('Ver el río el día de la publicación','See the river on the publication day','Ver o rio no dia da publicação')}</button>`:''}</article>`;
}

function csv(){
 // Mismo formato que las demás descargas de la app (punto y coma). Trae una fila por enlace de los casos que deja pasar el filtro.
 const cols=['caso','nivel_evidencia','fecha_observacion','fecha_publicacion','sector','comuna','tramo','grupo','nombre_comun','nombre_cientifico','certeza_identificacion','tipo_afectacion','cantidad','quien_informa','tipo_enlace','medio','url'];
 window.bajarCSV('evidencia_ambiental',casos.filter(pasa).flatMap(c=>c.enlaces.map(e=>{const f=[c.caso,c.nivel,c.fecha_obs,c.fecha_pub,c.sector,c.comuna,c.tramo,c.grupo,c.nombres.map(n=>n.nombre.es).join(', '),c.nombres.length===1?c.nombres[0].cientifico:'',c.certeza,c.afectacion?.es,c.cantidad?.es,c.informa,e.tipo,e.medio,e.url];return Object.fromEntries(cols.map((k,i)=>[k,f[i]]))})),cols);
}

// Lleva el mapa al mediodía del día del caso y, si el tramo tiene un punto del modelo, lo deja elegido.
// Una barra sobre el mapa permite volver al caso: al hacerlo se recuperan la zona, el punto y la hora que la persona tenía.
let antes=null;
function volverAlCaso(caso,irse){
 document.getElementById('vuelta-caso')?.remove(); if(antes)window.mapaRio.restaura(antes); antes=null; if(!irse)return;
 document.querySelector('[data-tab="afecta"]').click();document.querySelector('[data-sub="af-registros"]').click();
 // la sección se dibuja de nuevo al quedar visible: se espera ese dibujo para llegar a la ficha
 setTimeout(()=>{const el=document.getElementById('rg-'+caso);if(el){el.scrollIntoView({block:'center'});el.focus({preventScroll:true})}},120);
}
function barra(d,caso){
 let b=document.getElementById('vuelta-caso'); if(!b){b=document.createElement('p');b.id='vuelta-caso';b.className='rg-foco';document.getElementById('explore').before(b)}
 const c=casos.find(x=>x.caso===caso);
 b.innerHTML=`${t('El mapa muestra el río el','The map shows the river on','O mapa mostra o rio em')} <b>${fecha(d)}</b>${c?', '+t('día del caso','the day of the case','dia do caso')+' <b>'+safe(titulo(c))+'</b>':''}. <button type="button" class="rg-mas" data-ir>${t('Volver al caso','Back to the case','Voltar ao caso')}</button> <button type="button" class="rg-mas" data-dejar>${t('Quedarme en este día','Stay on this day','Ficar neste dia')}</button>`;
 b.querySelector('[data-ir]').onclick=()=>volverAlCaso(caso,true); b.querySelector('[data-dejar]').onclick=()=>{antes=null;b.remove()};
}
function irAlMapa(d,sitio,caso){
 antes??=window.mapaRio.estado();
 const i=D.pluma.findIndex(r=>r.t>=d+'T12:00'); document.querySelector('[data-tab="mapa-rio"]').click();
 const sel=document.getElementById('station'); if(sitio&&sel&&[...sel.options].some(o=>o.value===sitio)){sel.value=sitio;sel.dispatchEvent(new Event('change'))}
 window.mapaRio.ir(i<0?D.pluma.length-1:i); barra(d,caso); document.getElementById('vuelta-caso').scrollIntoView({block:'center'});
}

// La paginación afecta sólo a la presentación. El mapa, los totales y el CSV usan la lista completa.
const bloque=6;
let limite=bloque,filtrosPrevios='';
function render(){
 const boton=document.querySelector('[data-sub="af-registros"]');if(boton)boton.textContent=t('Registros documentados','Documented records','Registros documentados');
 const tit=document.getElementById('registros-titulo');if(tit)tit.textContent=t('¿Qué se ha documentado en animales, plantas y sectores?','What has been documented for animals, plants and areas?','O que foi documentado em animais, plantas e setores?');
 // Cada número dice cuántos casos quedan con los demás filtros; las opciones están siempre, aunque marquen cero.
 const lista=casos.filter(pasa), con=(k,v)=>casos.filter(r=>r[k]===v&&cumple(r,{...vista(),[k]:''})).length, total=k=>casos.filter(r=>r.nivel===k).length, nEnl=new Set(casos.flatMap(c=>c.enlaces.map(e=>e.url))).size;
 const op=(sel,pares,todos)=>`<option value="">${safe(todos)}</option>`+pares.filter(([k])=>casos.some(r=>r[sel]===k)).map(([k,n])=>`<option value="${k}"${st[sel]===k?' selected':''}>${safe(n())} (${con(sel,k)})</option>`).join('');
 const act=document.activeElement?.closest?.('#registros [data-rg],#registros [data-nivel],#registros [data-tramo]'), vuelve=act&&(act.dataset.rg?`[data-rg="${act.dataset.rg}"]`:act.dataset.nivel?`[data-nivel="${act.dataset.nivel}"]`:`g[data-tramo="${act.dataset.tramo}"]`);
 const suelto=foco.caso&&casos.find(c=>c.caso===foco.caso), nomFoco=[foco.grupo&&GRUPO[foco.grupo]?.[1](),foco.tramo&&TRAMO.find(([k])=>k===foco.tramo)?.[1](),suelto&&titulo(suelto)+', '+nom(suelto.sector),foco.dia&&fecha(foco.dia)].filter(Boolean).join(' · '), hayFiltro=st.grupo||st.tramo||st.nivel;
 const quitar=`<button type="button" class="rg-mas" data-quitar>${t('Quitar filtros','Clear filters','Limpar filtros')}</button>`;
 if(!casos.length){host.innerHTML=`<p class="lb-p">${t('Esta versión no incluye registros documentados.','This version has no documented records.','Esta versão não inclui registros documentados.')}</p>`;return}
 const filtros=JSON.stringify(vista());
 if(filtros!==filtrosPrevios){limite=bloque;filtrosPrevios=filtros}
 const cronograma=cronologia(lista), abierta=host.querySelector('.rg-fechas')?.open;
 const visibles=Math.min(limite,lista.length);
 const avance=t(`Mostrando ${visibles} de ${lista.length} casos`,`Showing ${visibles} of ${lista.length} cases`,`Mostrando ${visibles} de ${lista.length} casos`);
 host.innerHTML=`<p class="lb-p">${t(`${casos.length} casos · ${nEnl} enlaces a fuentes. Filtra por nivel de evidencia. Solo una autoridad competente puede confirmar si el derrame causó la muerte de un animal.`,`${casos.length} cases · ${nEnl} source links. Filter by evidence level. Only a competent authority can confirm whether the spill caused an animal’s death.`,`${casos.length} casos · ${nEnl} links para fontes. Filtre por nível de evidência. Somente uma autoridade competente pode confirmar se o derramamento causou a morte de um animal.`)}</p>
 <div class="rg-niveles" role="group" aria-label="${t('Filtrar por nivel de evidencia','Filter by evidence level','Filtrar por nível de evidência')}">${Object.keys(NIVEL).map(k=>`<button type="button" data-nivel="${k}" aria-pressed="${st.nivel===k}" style="--c:${NIVEL[k][0]}"${total(k)?'':' disabled'}${con('nivel',k)?'':' class="rg-cero"'}><b>${k}</b><span>${safe(NIVEL[k][1]())}</span><em>${con('nivel',k)}</em></button>`).join('')}</div>
 <div class="lb-ctrl"><label>${t('Ser vivo o componente','Organism or component','Ser vivo ou componente')} <select data-rg="grupo">${op('grupo',Object.entries(GRUPO).map(([k,v])=>[k,v[1]]),t('Todos','All','Todos'))}</select></label>
 <label>${t('Sector','Area','Setor')} <select data-rg="tramo">${op('tramo',TRAMO,t('Toda la cuenca','Whole basin','Toda a bacia'))}</select></label>
 <button type="button" class="rg-csv">${ico('download')}${t('Descargar registros (CSV)','Download records (CSV)','Baixar registros (CSV)')}</button></div>
 ${nomFoco?`<p class="rg-foco" role="status">${t('Estás viendo solo','You are viewing only','Você está vendo só')} <b>${safe(nomFoco)}</b>. ${hayFiltro?t('Tus filtros se conservan.','Your filters are kept.','Seus filtros foram mantidos.'):''} <button type="button" class="rg-mas" data-volver>${hayFiltro?t('Volver a mis filtros','Back to my filters','Voltar aos meus filtros'):t('Ver todos los casos','See all cases','Ver todos os casos')}</button></p>`:''}
 ${mapa(lista)}
 ${cronograma?`<details class="rg-fechas"${abierta?' open':''}><summary>${t('Cronología por tramo','Timeline by reach','Cronologia por trecho')}</summary>${cronograma}</details>`:''}
 <p class="rg-cuenta" aria-live="polite">${avance} ${hayFiltro?quitar:''}</p>
 <div class="rg-lista" id="rg-resultados">${lista.slice(0,visibles).map(tarjeta).join('')||'<p class="lb-p">'+t('Ningún caso cumple con el filtro elegido.','No case matches the chosen filter.','Nenhum caso corresponde ao filtro escolhido.')+'</p>'}</div>
 ${visibles<lista.length?`<button type="button" class="rg-siguientes" aria-controls="rg-resultados">${t('Ver más','Show more','Ver mais')} · ${visibles} ${t('de','of','de')} ${lista.length}</button>`:''}
 <p class="lb-foot">${t('Las fotografías y los videos pertenecen a sus autores y se abren en el sitio que los publicó. Los casos sin fecha de observación se ubican en la fecha de publicación.','Photographs and videos belong to their authors and open on the site that published them. Cases without an observation date are placed at the publication date.','As fotografias e os vídeos pertencem aos seus autores e abrem no site que os publicou. Os casos sem data de observação ficam na data de publicação.')}</p>
 <p class="lb-foot">${t('Este registro no recibe reportes. Si viste animales o plantas afectados, el','This record does not take reports. If you saw affected animals or plants, the','Este registro não recebe relatos. Se você viu animais ou plantas afetados, o')} <a target="_blank" rel="noopener" href="https://ocdmapocho.cl/">Observatorio Ciudadano Río Mapocho</a> ${t('recibe reportes de vecinos.','takes reports from residents.','recebe relatos de moradores.')}</p>
 <p class="lb-foot rg-creditos"><b>${t('Créditos','Credits','Créditos')}.</b> ${t('Los reportes ciudadanos y las mediciones de la comunidad son del','Citizen reports and community measurements come from the','Os relatos cidadãos e as medições da comunidade são do')} Observatorio Ciudadano Río Mapocho (<a target="_blank" rel="noopener" href="https://ocdmapocho.cl/mapa.php">${t('mapa','map','mapa')}</a>, <a target="_blank" rel="noopener" href="https://ocdmapocho.cl/mediciones.php">${t('mediciones','measurements','medições')}</a>, <a target="_blank" rel="noopener" href="https://ocdmapocho.cl/especies.php">${t('especies','species','espécies')}</a>), ${t('que impulsan','run by','promovido por')} <a target="_blank" rel="noopener" href="https://cee.cl">Centro de Estudios Ecológicos</a>, <a target="_blank" rel="noopener" href="https://verdenativo.org">Verde Nativo</a> ${t('y','and','e')} <a target="_blank" rel="noopener" href="https://frentederio.cl">Frente de Río</a>. ${t('Se leyeron el 25 de diciembre de 2026. Las cuatro mediciones de la comunidad se ven en el mapa del Resumen, como «Mediciones ciudadanas». Las observaciones de especies vienen de iNaturalist y sus fotos pertenecen a cada autor.','They were read on December 25, 2026. The four community measurements are shown on the Overview map as “Citizen measurements”. Species observations come from iNaturalist and the photos belong to each author.','Foram lidos em 25 de dezembro de 2026. As quatro medições da comunidade aparecem no mapa do Resumo como “Medições cidadãs”. As observações de espécies vêm do iNaturalist e as fotos pertencem a cada autor.')}</p>`;
 const siguientes=host.querySelector('.rg-siguientes');
 if(siguientes)siguientes.onclick=()=>{
  limite=visibles+bloque;
  render();
  const nueva=host.querySelector('.rg-lista').children[visibles];
  nueva?.focus({preventScroll:true});
  nueva?.scrollIntoView({block:'start'});
 };
 const alSelector=()=>host.querySelector('[data-rg]').focus({preventScroll:true}), elige=(k,v)=>{st[k]=v;if(k in foco)foco={};render()};
 host.querySelectorAll('[data-nivel]').forEach(b=>b.onclick=()=>elige('nivel',vista().nivel===b.dataset.nivel?'':b.dataset.nivel));
 host.querySelectorAll('[data-rg]').forEach(s=>s.onchange=()=>elige(s.dataset.rg,s.value));
 host.querySelectorAll('[data-quitar]').forEach(b=>b.onclick=()=>{st.grupo=st.tramo=st.nivel='';foco={};render();alSelector()});
 host.querySelectorAll('[data-volver]').forEach(b=>b.onclick=()=>{foco={};render();alSelector()});
 host.querySelectorAll('[data-tramo]').forEach(b=>{const f=()=>{foco=foco.tramo===b.dataset.tramo?{}:{tramo:b.dataset.tramo};render()};b.onclick=f;if(b.matches('g'))b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}}});
 host.querySelectorAll('[data-dia]').forEach(b=>b.onclick=()=>irAlMapa(b.dataset.dia,b.dataset.sitio,b.closest('.rg-caso').id.slice(3)));
 host.querySelector('.rg-csv').onclick=csv;
 host.querySelectorAll('[data-dia-tramo]').forEach(a=>{const f=e=>{e.preventDefault();
  const [d,k]=a.dataset.diaTramo.split('|'), uno=a.dataset.caso, suave=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
  if(!uno&&foco.dia===d&&foco.tramo===k){foco={};render();return}   // segundo toque: vuelve a los filtros
  if(uno){if(!document.getElementById('rg-'+uno)){foco={grupo:'',tramo:'',nivel:'',caso:uno};render()}}
  else{const hay=casos.some(c=>cumple(c,{...st,tramo:k,dia:d}));foco=hay?{tramo:k,dia:d}:{grupo:'',nivel:'',tramo:k,dia:d};render()}
  const el=uno?document.getElementById('rg-'+uno):host.querySelector('.rg-caso');if(el){el.scrollIntoView({block:'center',behavior:suave});el.focus({preventScroll:true})}};
  a.onclick=f;a.onkeydown=e=>{if(e.key===' ')f(e)}});
 if(vuelve)host.querySelector(vuelve)?.focus({preventScroll:true});   // al volver a dibujar, el teclado sigue en el mismo control
}
// Para las fichas de especies: cuántos casos documentados tiene un grupo y cómo abrir la pestaña ya filtrada.
window.Registros={ficha:(cientifico)=>ficha(especie(cientifico)).map(([a,b])=>'<p class="ec-doc"><b>'+safe(a)+'.</b> '+b+'</p>').join(''),cuenta:g=>casos.filter(r=>r.grupo===g).length,abrir:g=>{foco=g?{grupo:g,tramo:'',nivel:''}:{};render();document.querySelector('[data-sub="af-registros"]')?.click()}};
lang.addEventListener('change',()=>{render();document.querySelector('#vuelta-caso [data-dejar]')?.click()});render();
// La pestaña nace oculta (ancho 0): se vuelve a dibujar cuando se abre o cambia el ancho.
let ancho=0;new ResizeObserver(()=>{const w=host.clientWidth;if(!w){ancho=0;return}if(Math.abs(w-ancho)>24){ancho=w;render()}}).observe(host);
})();
