// Interfaz alternativa, 29/12/2026. Reorganiza los nodos originales sin copiar las series.
(()=>{
'use strict';
const $=s=>document.querySelector(s), all=(s,n=document)=>Array.from(n.querySelectorAll(s));
const lang=$('#idioma'), root=$('#explore'), header=$('#cabecera'), nav=$('#principal'), card=$('#explore>.mapcard');
const t=(es,en,pt)=>({en,pt})[lang.value]||es;
const mk=(tag,cls,parent)=>{const n=document.createElement(tag);n.className=cls;if(parent)parent.append(n);return n};
const icon=(k)=>window.LB.icono(k,'ico');
const words=[];
function local(node,...labels){
 node.setAttribute('translate','no'); words.push(()=>node.textContent=t(...labels));words.at(-1)();return node;
}
function btn(cls,ic,labels,parent){
 const b=mk('button',cls,parent);b.type='button';if(ic)b.append(icon(ic));
 if(labels)local(mk('span','',b),...labels);return b;
}
const jump=id=>window.panelNavigate(id,true,true);
const item=id=>nav.querySelector('[data-tab="'+id+'"]');
const home=item('mapa-rio');
function rename(b,labels){
 const svg=b.querySelector('svg');b.replaceChildren();if(svg)b.append(svg);local(mk('span','',b),...labels);
}
rename(home,['Mapa','Map','Mapa']);
rename($('#csv'),['Descargar','Download','Baixar']);
const groups=[
 ['barras',['Datos','Data','Dados'],['medido','regantes','km-tiempo']],
 ['prensa',['Informe','Report','Relatório'],['reporte','origen','afecta','duracion']],
 ['libro',['Método y fuentes','Methods & sources','Método e fontes'],['metodologia','fuentes-limites','fuentes']]
];
const more={
 'reporte':['prensa',['Reporte de la cuenca','Basin update','Boletim da bacia']],
 'km-tiempo':['trend',['Diagrama km–tiempo','Distance–time plot','Diagrama km–tempo']],
 'fuentes-limites':['alerta',['Limitaciones','Limitations','Limitações']]
};
rename(item('regantes'),['Canales de riego','Irrigation canals','Canais de irrigação']);
rename(item('afecta'),['Impacto del derrame','Spill impacts','Impacto do vazamento']);
rename(item('fuentes'),['Fuentes y créditos','Sources & credits','Fontes e créditos']);
nav.removeAttribute('role');
all('[data-tab]',nav).forEach(n=>n.removeAttribute('role'));
nav.addEventListener('keydown',e=>{if(['Home','End','ArrowLeft','ArrowRight'].includes(e.key))e.stopImmediatePropagation()},true);
let menus=[];
function closeMenus(keep){
 for(const {button,popup} of menus)if(popup!==keep){button.setAttribute('aria-expanded','false');popup.hidden=true}
}
for(const [ic,title,ids] of groups){
 const box=mk('div','mc-group',nav);
 const button=btn('mc-trigger',ic,title,box);button.append(icon('chevron'));
 const popup=mk('div','mc-menu',box);popup.hidden=true;popup.id='mc-'+ids[0];
 button.setAttribute('aria-controls',popup.id);button.setAttribute('aria-expanded','false');
 for(const id of ids){
   const node=item(id)||btn('lb-tab',...more[id]);
   if(!node.dataset.tab){node.dataset.panel=id;node.onclick=()=>jump(id)}
   popup.append(node);
 }
 const open=()=>{closeMenus(popup);if(!$('#exports').hidden)$('#csv').click();button.setAttribute('aria-expanded','true');popup.hidden=false};
 button.onclick=()=>{if(popup.hidden)open();else closeMenus()};
 box.onkeydown=e=>{
   if(e.key==='Escape'){button.focus();closeMenus();return}
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
   e.preventDefault();open();
   const a=all('button',popup),i=a.indexOf(e.target);
   a[e.key==='Home'?0:e.key==='End'?a.length-1:e.key==='ArrowUp'?(i<0?a.length-1:(i-1+a.length)%a.length):(i+1)%a.length].focus()
 };
 menus.push({box,button,popup,ids});
}
function markPage(){
 const id=$('main>.lb-sec:not([hidden])')?.id||'mapa-rio';
 const key=id==='metodologia'&&!$('#fuentes-limites').hidden?'fuentes-limites':id;
 const links=all('button[data-tab],button[data-panel]',nav);
 for(const node of links){
  const active=(node.dataset.tab||node.dataset.panel)===key;
  node.classList.toggle('lb-on',active);node.removeAttribute('aria-selected');
  if(active)node.setAttribute('aria-current','page');else node.removeAttribute('aria-current');
 }
 menus.forEach(g=>g.button.classList.toggle('mc-active',g.ids.includes(key)));
 closeMenus();
}
document.addEventListener('panel-route',markPage);
document.addEventListener('click',e=>{
 if(!e.target.closest('.mc-group'))closeMenus();
 if(!e.target.closest('#mc-wrap'))showLayers(false);
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.mc-group'))closeMenus();if(!e.target.closest('#mc-wrap'))showLayers(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenus();if(!gw.hidden&&layer.getAttribute('aria-expanded')==='true'){showLayers(false);layer.focus()}}});
home.addEventListener('click',()=>{if(root.classList.contains('od-on'))$('#od-modos [data-m="0"]').click()});
$('.brand').addEventListener('click',()=>{if(root.classList.contains('od-on'))$('#od-modos [data-m="0"]').click()});
const code=mk('b','mc-lang',$('.idiomas'));code.setAttribute('aria-hidden','true');
words.push(()=>code.textContent=lang.value.toUpperCase());
// Los grupos usan los botones de descarga originales y conservan sus controladores.
for(const group of all('#exports .menu-grupo')){
 const fold=mk('details','mc-download');group.before(fold);fold.name='files';
 const head=mk('summary','',fold);head.append(group.querySelector('em'),icon('chevron'));fold.append(group);
}
const act=mk('div','mc-actions',$('.vista-resumen'));
// Curvas de nivel decorativas, independientes de los datos geográficos.
const lines=mk('div','mc-art');lines.setAttribute('aria-hidden','true');$('.vista-resumen').prepend(lines);
let contours='';
for(let i=-34;i<46;i++){
 const h=3.9*i;
 contours+='<path d="M -5 '+(65+h)+' C 174 '+(140+h)+' 182 '+(-57+h*.73)+' 327 '+(30+h*.93)+' S 468 '+(151+h*.55)+' 584 '+(34+h*.78)+' S 745 '+(50+h*1.22)+' 840 '+(73+h*.77)+' S 945 '+(76+h*.68)+' 1020 '+(-29+h*.94)+'" stroke-width="'+(i%6===0?1.15:.68)+'"/>';
}
lines.innerHTML='<svg viewBox="0 0 1000 120" preserveAspectRatio="none" width="100%" height="100%" fill="none" stroke="#76ddd0" stroke-opacity=".34">'+contours+'</svg>';
const when=btn('mc-when','prensa',['Reporte · 28 dic','Report · Dec 28','Boletim · 28 dez'],act);when.onclick=()=>jump('reporte');
act.append($('#od-modos'));
const ux=$('#ux-tools'), gw=$('#gw-main'), points=$('#ux-points'),obs=$('#obs24'), area=$('#ux-area'), param=$('#par-vista'), scope=$('#ux-more');
const shelf=mk('div','mc-shelf');card.prepend(shelf);
ux.removeAttribute('translate');gw.setAttribute('translate','no');area.setAttribute('translate','no');scope.setAttribute('translate','no');
shelf.append(ux,points,obs);
const route=$('.ux-route');route.remove();
function field(s,k,cls){
 const label=mk('label','mc-select '+cls,ux);label.append(icon(k),s,icon('chevron'));return label;
}
field(area,'mapa','mc-area');field(param,'gota','mc-param');
const wrap=mk('div','mc-layers',ux);wrap.id='mc-wrap';
const layer=btn('mc-layer','layers',['Capas','Layers','Camadas'],wrap);
const count=mk('b','',layer);layer.append(icon('chevron'));
layer.setAttribute('aria-controls',gw.id);wrap.append(gw);
scope.prepend(icon('pin'));ux.append(scope);
function showLayers(yes){layer.setAttribute('aria-expanded',String(yes));wrap.classList.toggle('mc-open',yes)}
showLayers(false);
layer.onclick=()=>showLayers(layer.getAttribute('aria-expanded')!=='true');
function syncLayers(){
 count.textContent=gw.querySelectorAll('[data-gw]:checked').length;
 wrap.hidden=gw.hidden;
}
new MutationObserver(syncLayers).observe(gw,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true});
document.addEventListener('change',syncLayers);syncLayers();
const indicator=$('.indicador-ruta'), clock=$('.periodo-vista'), stage=$('#river-stage');
stage.prepend(clock,indicator);
$('#stage-mas').prepend($('#stage-corto'));
$('.seleccion-tiempo').prepend(icon('calendar'));
// Una sola ficha. Acceso directo a las estaciones anterior y siguiente sin desplegar la tabla.
const stepper=mk('div','mc-stepper',$('.reading .pt-top'));
for(const target of ['#punto-prev','#punto-next']){
 const control=$(target), b=btn('mc-step','chevron',null,stepper);
 const sync=()=>{b.disabled=control.disabled;b.title=control.getAttribute('aria-label')||control.title;b.setAttribute('aria-label',b.title)};
 b.onclick=()=>control.click();sync();
 new MutationObserver(sync).observe(control,{attributes:true,attributeFilter:['disabled','title','aria-label']});
}
const moreData=$('#moreData');
function labelData(){
 if(moreData.lastChild?.nodeType===3 && /[→↗]/.test(moreData.lastChild.data))moreData.lastChild.data=moreData.lastChild.data.replace(/[→↗]/g,'').trim();
}
new MutationObserver(labelData).observe(moreData,{childList:true});labelData();
const context=mk('div','mc-caution');
const warn=local(mk('span','',context),'El mapa no determina si el agua es apta para consumo, riego o baño.','The map cannot determine whether water is safe for drinking, irrigation or bathing.','O mapa não determina se a água é adequada para consumo, irrigação ou banho.');
context.prepend(icon('info'));const limits=btn('mc-link',null,['Ver limitaciones','View limitations','Ver limitações'],context);limits.onclick=()=>jump('fuentes-limites');
const stats=$('.cinta-mapa'), foot=$('.pie-recorrido');foot.before(context,stats);
const statTitle=mk('div','mc-stat-title');statTitle.append(icon('trend'),$('#alcance-vista'));stats.prepend(statTitle);
const phone=btn('mc-phone','pin',null,undefined);card.append(phone);
const pointName=mk('span','',phone), short=mk('b','',phone);phone.append(icon('chevron'));
function mobilePoint(){
 pointName.textContent=$('#nombre-punto').textContent;
 short.textContent=$('#ficha-rio').hidden?t('Ver ficha','View site','Ver ficha'):$('#mn').textContent+' '+$('#mn-unidad').textContent;
}
for(const id of ['#nombre-punto','#mn','#mn-unidad','#ficha-rio'])new MutationObserver(mobilePoint).observe($(id),{characterData:true,childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
phone.onclick=()=>$('.reading').scrollIntoView({block:'start'});
const back=btn('mc-phone-back',null,['Volver al mapa','Back to map','Voltar ao mapa'],$('.reading'));back.onclick=()=>card.scrollIntoView({block:'start'});
// Agrupa las secciones extensas. Las anclas siguen abriendo todos sus detalles contenedores.
function fold(target,names){
 const n=$(target);if(!n)return;
 const d=mk('details','fila-mas mc-fold');n.before(d);
 local(mk('summary','',d),...names);mk('div','detalle-interior',d).append(n);
 if(location.hash && n.contains(document.getElementById(decodeURIComponent(location.hash.slice(1)))))d.open=true;
 return d;
}
fold('#gw-waternews',['Archivo del 26 dic · Aguas subterráneas','Dec 26 archive · Groundwater','Arquivo de 26 dez · Águas subterrâneas']);
fold('#datos-terceros',['Mediciones de otras instituciones desde el 21 de diciembre','Other institutions’ measurements since December 21','Medições de outras instituições a partir de 21 de dezembro']);
fold('#disuelto-total',['Metal disuelto y metal total','Dissolved and total metals','Metal dissolvido e metal total']);
fold('#verificacion-abajo',['Validación del modelo aguas abajo','Downstream model validation','Validação do modelo a jusante']);
fold('#gw-references',['Fuentes de aguas subterráneas','Groundwater sources','Fontes de águas subterrâneas']);
fold('#bio-fuentes',['Referencias sobre biodiversidad','Biodiversity references','Referências sobre biodiversidade']);
const dga=$('#datos-dga'), material=$('#fuentes-tabla');
$('#medido .aviso-uso').after(dga);
$('#fuentes>.chemrow').after(material);
const search=mk('label','mc-search');search.append(icon('lupa'));
const input=mk('input','',search);input.type='search';input.autocomplete='off';
const empty=local(mk('div','mc-empty'),'No hay coincidencias.','No matches.','Nenhuma correspondência.');empty.hidden=true;
words.push(()=>{input.placeholder=t('Buscar en la cronología','Search the timeline','Buscar na cronologia');input.setAttribute('aria-label',input.placeholder)});
const timeline=$('[data-draw="linea-tiempo"]');
const simplify=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filter(){
 const q=simplify(input.value.trim());let shown=0;
 for(const row of timeline.children){row.hidden=!simplify([...row.children].map(c=>c.textContent).join(' ')).includes(q);if(!row.hidden)shown++}
 empty.hidden=!!shown||!q;
}
if(timeline){
 timeline.before(search,empty);input.oninput=filter;
 new MutationObserver(filter).observe(timeline,{childList:true,subtree:true,characterData:true});
}
const topic=$('#od'), other=$('#od-modos');
function labelCases(){
 const n=$('.od-casos');if(!n||n.previousElementSibling?.classList.contains('mc-choose'))return;
 const label=mk('label','mc-choose');label.append(icon('pin'));
 const st=mk('span','',label);st.textContent=t('Elegir derrame','Choose spill','Escolher vazamento');
 const select=mk('select','',label);select.setAttribute('aria-label',st.textContent);
 function sync(){
  const options=all('button',n);
  select.replaceChildren(...options.map((b,i)=>new Option(Array.from(b.children).map(x=>x.innerText||x.textContent).join(' · '),i,false,b.getAttribute('aria-pressed')==='true')));
 }
 select.onchange=()=>all('button',n)[+select.value]?.click();label.append(icon('chevron'));n.before(label);sync();
 new MutationObserver(sync).observe(n,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
}
new MutationObserver(labelCases).observe(topic,{childList:true});labelCases();
function translate(){
 words.forEach(update=>update());mobilePoint();
 const sta=$('.mc-choose span');if(sta)sta.textContent=t('Elegir derrame','Choose spill','Escolher vazamento');
}
lang.addEventListener('change',translate);translate();markPage();
const build=mk('span','mc-version',$('#version-aplicacion'));
local(build,'Modelo base v2026.12.28.1','Model v2026.12.28.1','Modelo base v2026.12.28.1');
document.documentElement.classList.add('mc-ready');
window.dispatchEvent(new Event('resize'));
})();
