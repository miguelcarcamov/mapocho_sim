(()=>{
 const $=s=>document.querySelector(s),root=$('#explore'),area=$('#ux-area'),more=$('#ux-more');
 const t=(es,en,pt)=>({en,pt})[$('#idioma').value]||es;
 function update(){
  const prev=area.value||root.dataset.vista||'todo';
  const choices={todo:t('Toda la cuenca','Entire basin','Toda a bacia'),sf:'San Francisco',mapocho:'Mapocho',maipo:'Maipo',red:t('Red de riego','Irrigation network','Rede de irrigação'),mar:t('Desembocadura y mar','Estuary and sea','Estuário e mar')};
  area.replaceChildren(...Object.entries(choices).map(([k,label])=>new Option(label,k)));
  area.value=prev;
  area.setAttribute('aria-label',t('Zona del mapa','Map area','Área do mapa'));
  more.querySelector('span').textContent=t('Puntos y registros','Points and records','Pontos e registros');
 }
 function show(on){
  root.classList.toggle('ux-open',on);
  more.setAttribute('aria-expanded',String(on))
 }
 window.uxZone=k=>{
  const prev=area.value;
  area.value=k;
  if(k==='red'&&prev!=='red')show(true)
 };
 area.onchange=()=>{
  const k=area.value;
  if(k==='red'&&!window.GW.flags.c)$('#gw-main [data-gw=c]').click();
  if(['mapocho','sf','maipo'].includes(k)&&!window.GW.flags.r)$('#gw-main [data-gw=r]').click();
  $('.tramo-menu button[data-vista="'+k+'"]').click();
  if(k==='red'||k==='mar')show(true);
 };
 more.onclick=()=>show(more.getAttribute('aria-expanded')!=='true');
 root.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented&&root.classList.contains('ux-open')&&!document.querySelector('dialog[open]')&&!root.classList.contains('expanded')){
   show(false);more.focus({preventScroll:true})
  }
 });
 $('#idioma').addEventListener('change',update);update();window.addEventListener('load',update)
})();
// Último módulo: retira el aviso de carga y señala las tablas que no caben en la pantalla.
(()=>{
 const t=(es,en,pt)=>({en,pt})[document.querySelector('#idioma').value]||es;
 const cajas=()=>document.querySelectorAll('.lb-scroll,.nn-scroll');
 function revisar(b){
  const falta=b.scrollWidth-b.clientWidth-b.scrollLeft>6,ancha=b.scrollWidth-b.clientWidth>6;
  b.classList.toggle('con-mas',falta);
  let nota=b.previousElementSibling;
  if(ancha&&!nota?.classList.contains('desliza')){nota=document.createElement('p');nota.className='desliza';nota.setAttribute('translate','no');b.before(nota)}
  if(nota?.classList.contains('desliza')){nota.classList.toggle('ver',ancha);nota.textContent=t('Desliza la tabla hacia el lado para ver todas las columnas →','Swipe the table sideways to see all columns →','Deslize a tabela para o lado para ver todas as colunas →')}
  if(ancha){b.tabIndex=0;b.setAttribute('role','region');if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',t('Tabla con desplazamiento lateral','Table with sideways scrolling','Tabela com rolagem lateral'))}
  if(!b.dataset.vigila){b.dataset.vigila='1';b.addEventListener('scroll',()=>b.classList.toggle('con-mas',b.scrollWidth-b.clientWidth-b.scrollLeft>6),{passive:true})}
 }
 let espera=0;const todas=()=>{cancelAnimationFrame(espera);espera=requestAnimationFrame(()=>cajas().forEach(b=>{if(b.clientWidth)revisar(b)}))};
 // Se revisa al cambiar de sección, al cambiar el ancho y cuando un módulo vuelve a dibujar una tabla.
 new ResizeObserver(todas).observe(document.body);
 document.addEventListener('click',()=>setTimeout(todas,60),true);
 document.querySelector('#idioma').addEventListener('change',()=>setTimeout(todas,60));
 document.getElementById('cargando')?.remove();todas();
 // El atajo lleva el foco al contenido de la sección abierta, sin tocar la dirección (que cambiaría de sección).
 document.querySelector('.salto').addEventListener('click',e=>{e.preventDefault();const c=document.getElementById('contenido');c.focus({preventScroll:true});c.scrollIntoView()});
})();

// El texto del episodio permanece junto a sus opciones cuando hay espacio.
// En móvil se conserva dentro del detalle, sin duplicar el nodo ni su traducción.
(()=>{
 const compacto=matchMedia('(max-width:960px)');
 const nota=document.querySelector('#sim-presetnota');
 function ubicar(){
  document.querySelector(compacto.matches?'#sim-form .cl-advanced summary':'#sim-presets').after(nota);
 }
 ubicar();compacto.addEventListener('change',ubicar);
})();
