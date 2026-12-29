// Observaciones nuevas. Tanto la serie ampliada como los filtros quedan fuera del modelo.
(()=>{
'use strict';
const D=window.panelData, $=s=>document.querySelector(s), lang=$('#idioma');
const t=(es,en,pt)=>({en,pt})[lang.value]||es;
const dec=()=>t('dic','Dec','dez');
const n=(x,min=0)=>x.toLocaleString(t('es-CL','en-US','pt-BR'),{minimumFractionDigits:min,maximumFractionDigits:7});
const day=s=>s.slice(8,10)+' '+dec();
const esc=x=>String(x??'—').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon=k=>window.LB.icono(k,'ico').outerHTML;
const ext=(url,txt,tip='')=>`<a href="${esc(url)}" target="_blank" rel="noopener" title="${esc(tip||txt)}">${esc(txt)} <span aria-hidden="true">↗</span></a>`;
const insert=(tag,cl='')=>{const el=document.createElement(tag);el.className=cl;el.setAttribute('translate','no');return el};
const intro=$('#medido>.lb-intro'), online=$('#datos-dga'), card=insert('div','lb-blq'), archive=insert('div','mx-archive');
card.id='datos-recientes';
intro.setAttribute('translate','no');
intro.after(card,online,archive);
const old=$('#medido>.aviso-uso');
if(old)archive.after(old);
const dgaReading=window.__DATOS.dga_lecturas.concat(D.dga), last=dgaReading.at(-1);
const sites=[...D.puntos].sort((a,b)=>b.utm_19s_norte-a.utm_19s_norte);
const siteByName=new Map(sites.map(p=>[p.punto,p]));
const data={
 muestras:D.muestras.map(r=>({...r,lugar:siteByName.get(r.punto).nombre,sigla:siteByName.get(r.punto).sigla})),
 puntos:D.puntos,procesos:D.procesos,balances:D.balances,laboratorio_dga:D.laboratorio_dga,
 dga_los_almendros:dgaReading,agua_distribuida:D.potable,san_enrique:window.__DATOS.san_enrique_28
};
const exports=insert('details','mc-download');
exports.name='files';
$('#exports>strong').after(exports);
const fileLabels={
 agua_distribuida:['Agua potable · SISS','Drinking water · SISS','Água potável · SISS'],san_enrique:['San Enrique · 28 dic','San Enrique · Dec 28','San Enrique · 28 dez'],
 muestras:['Agua superficial · 68 muestras','Surface water · 68 samples','Água superficial · 68 amostras'],
 puntos:['Ubicación de las 17 estaciones','Locations of the 17 sites','Localização das 17 estações'],
 laboratorio_dga:['Laboratorio DGA · 15 muestras','DGA laboratory · 15 samples','Laboratório DGA · 15 amostras'],
 dga_los_almendros:['DGA · Los Almendros hasta el 28 dic','DGA · Los Almendros through Dec 28','DGA · Los Almendros até 28 dez'],
 balances:['Filtraciones al estero · 24–27 dic','Seepage into the stream · Dec 24–27','Infiltrações no curso de água · 24–27 dez'],
 procesos:['Solución de proceso · 4 muestras','Process solution · 4 samples','Solução de processo · 4 amostras']
};
function menu(){
 for(const [key,text] of [
  ['mediciones',t('Muestras SMA hasta el 23 dic','SMA samples through Dec 23','Amostras da SMA até 23 dez')],
  ['dga_lecturas',t('DGA · Serie original hasta el 26 dic','DGA · Original series through Dec 26','DGA · Série original até 26 dez')]
 ]){
  const button=$('#exports [data-csv="'+key+'"]');
  if(button){button.setAttribute('translate','no');button.innerHTML=text+' <span>CSV</span>'}
 }
 exports.innerHTML=`<summary><em>${t('Mediciones recientes','Recent readings','Medições recentes')}</em>${icon('chevron')}</summary>
  <div class="menu-grupo">${Object.entries(fileLabels).map(([key,labels])=>`<button type="button" data-mx-file="${key}">${t(...labels)} <span>CSV</span></button>`).join('')}</div>`;
}
exports.addEventListener('click',e=>{
 const btn=e.target.closest('[data-mx-file]');if(!btn)return;
 const key=btn.dataset.mxFile;window.bajarCSV(key+'_202612',data[key]);
 if(!$('#exports').hidden)$('#csv').click();
});
const params={
 mn:['Manganeso total','Total manganese','Manganês total'],
 mn_dis:['Manganeso disuelto','Dissolved manganese','Manganês dissolvido'],
 cu:['Cobre total','Total copper','Cobre total'],
 as:['Arsénico total','Total arsenic','Arsênio total'],
 cd:['Cadmio total','Total cadmium','Cádmio total'],
 fe:['Hierro total','Total iron','Ferro total'],
 mo:['Molibdeno total','Total molybdenum','Molibdênio total'],
 ph:['pH en terreno','Field pH','pH em campo'],
 ph_lab:['pH en laboratorio','Laboratory pH','pH no laboratório'],
 ce:['Conductividad eléctrica','Electrical conductivity','Condutividade elétrica'],
 od:['Oxígeno disuelto','Dissolved oxygen','Oxigênio dissolvido'],
 redox:['Potencial redox','Redox potential','Potencial redox'],
 sdt:['Sólidos disueltos totales','Total dissolved solids','Sólidos dissolvidos totais'],
 temp:['Temperatura','Temperature','Temperatura']
};
let site='RM-LA',param='mn';
window.seleccionarMuestra=(id,field)=>{if(!siteByName.has(id)||!Object.hasOwn(params,field))return false;site=id;param=field;$('#mx-site').value=site;$('#mx-param').value=param;draw();return true};
const chosen=()=>data.muestras.filter(r=>r.punto===site&&r.param===param).sort((a,b)=>a.t.localeCompare(b.t));
function draw(){
 const rows=chosen(), max=Math.max(...rows.filter(r=>r.op==='=').map(r=>r.valor),0);
 const unit=rows[0].unidad.replace('uS/cm','µS/cm').replace('unidad pH','');
 const place=siteByName.get(site);
 const label=t(...params[param]);
 const note=t('El signo < indica un resultado bajo el límite informado.','The < sign means the result is below the reported limit.','O sinal < indica um resultado abaixo do limite informado.');
 $('#mx-readings').innerHTML=`<div class="mx-caption"><strong>${esc(place.nombre)}</strong><span>${label}${unit?' · '+unit:''}</span></div>
 <ul>${rows.map(r=>{
  const cens=r.op==='<';
  const tip=t('Descargar anexos','Download appendices','Baixar anexos')+' · '+day(r.t)+' · '+t('informe','report','relatório')+' '+r.informe+' · ZIP';
  return `<li><time datetime="${r.t}">${day(r.t)} <span>${r.t.slice(11,16)}</span></time>
   <div class="mx-track${cens?' mx-censored':''}" aria-hidden="true">${cens?'':`<i style="width:${max?100*r.valor/max:0}%"></i>`}</div>
   <b>${cens?'&lt; ':''}${n(r.valor)}</b>
   ${ext(r.url,t('Anexo','Annex','Anexo')+' '+r.documento,tip)}</li>`;
 }).join('')}</ul>
 ${rows.some(r=>r.op==='<')?`<p class="mx-limit">${esc(note)}</p>`:''}`;
}
const resultKeys=['mn','mn_dis','cu','cu_dis','so4','ph'];
function lab(){
 const headers=[t('Muestra','Sample','Amostra'),t('Lugar','Site','Local'), 'Mn total','Mn '+t('disuelto','dissolved','dissolvido'),'Cu total','Cu '+t('disuelto','dissolved','dissolvido'),'SO₄','pH',t('Informe','Report','Relatório')];
 const val=x=>esc(lang.value==='en'?x.replace(',','.'):x);
 return `<details class="mx-lab">
 <summary>${icon('matraz')}<span>${t('Laboratorio DGA','DGA laboratory','Laboratório DGA')} <em>· ${t('15 muestras del 18 al 22 dic','15 samples from Dec 18–22','15 amostras de 18 a 22 dez')}</em></span>${icon('chevron')}</summary>
 <p>${t('Los cinco informes se emitieron el 24 y el 28 de diciembre. La tabla indica cuándo se tomó cada muestra.','The five reports were issued on December 24 and 28. The table shows when samples were collected.','Os cinco relatórios foram emitidos em 24 e 28 de dezembro. A tabela indica o momento da coleta.')}
 ${t('Concentraciones en mg/L. El pH no tiene unidad. El asterisco indica análisis pendiente.','Concentrations in mg/L. pH is unitless. An asterisk indicates a pending analysis.','Concentrações em mg/L. O pH não tem unidade. O asterisco indica análise pendente.')}</p>
 <div class="mx-scroller" tabindex="0" role="region" aria-label="${t('Resultados DGA','DGA results','Resultados DGA')}"><table>
 <thead><tr>${headers.map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead>
 <tbody>${data.laboratorio_dga.map(r=>`<tr><td>${day(r.t)} · ${r.t.slice(11,16)}</td><td>${esc(r.lugar)}</td>
 ${resultKeys.map((key,i)=>`<td data-label="${headers[i+2]}">${val(r[key])}</td>`).join('')}
 <td>${ext(r.url,r.informe,'PDF · '+day(r.emision))}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function render(){
 const wasOpen=card.querySelector('details')?.open;
 intro.textContent=t('Compara las muestras de 17 estaciones del 24 al 27 de diciembre de 2026 y las lecturas de la DGA hasta el 28. Los datos recientes se presentan por separado de la simulación.','Compare samples from 17 sites on December 24–27, 2026 and DGA readings through December 28. Recent observations are shown separately from the simulation.','Compare amostras de 17 estações de 24 a 27 de dezembro de 2026 e leituras da DGA até o dia 28. Os dados recentes são apresentados separadamente da simulação.');
 const save=t('Descargar las cuatro lecturas','Download all four readings','Baixar as quatro leituras');
 card.innerHTML=`<div class="mx-header"><h3>${icon('gota')}${t('Agua superficial','Surface water','Água superficial')}</h3>
 <span>24–27 ${dec()} 2026</span></div>
 <div class="mx-choose">
 <label>${t('Estación','Station','Estação')}<select id="mx-site">${sites.map(r=>`<option value="${esc(r.punto)}">${esc(r.sigla)} · ${esc(r.nombre)}</option>`).join('')}</select></label>
 <label>${t('Parámetro','Parameter','Parâmetro')}<select id="mx-param">${Object.entries(params).map(([key,title])=>`<option value="${key}">${t(...title)}</option>`).join('')}</select></label>
 <button type="button" id="mx-csv" aria-label="${save} · CSV" title="${save}">${icon('download')} CSV</button>
 </div><div id="mx-readings" aria-live="polite" aria-atomic="true"></div>
 <p class="mx-source">${t('Muestras puntuales del Centro de Ecología Aplicada. Anglo American Sur presentó los anexos a la SMA.','Samples collected by Centro de Ecología Aplicada. Anglo American Sur submitted the annexes to the SMA.','Amostras pontuais do Centro de Ecología Aplicada. A Anglo American Sur apresentou os anexos à SMA.')} ${ext('https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536','SNIFA · MP-016-2026')}</p>
 ${lab()}`;
 if(wasOpen)card.querySelector('details').open=true;
 const place=$('#mx-site'),field=$('#mx-param');
 place.value=site;field.value=param;
 place.onchange=()=>{site=place.value;draw()};
 field.onchange=()=>{param=field.value;draw()};
 $('#mx-csv').onclick=()=>window.bajarCSV(siteByName.get(site).sigla+'_'+param+'_20261224_27',chosen());
 draw();menu();
 archive.innerHTML=`<h3>${t('Series históricas y comparaciones','Historical data and comparisons','Séries históricas e comparações')}</h3>
 <p>${t('Las comparaciones de la SMA llegan hasta el 23 de diciembre. Las fechas de corte de las demás series varían según la fuente.','SMA comparisons run through December 23. Other series end on different dates depending on their source.','As comparações da SMA vão até 23 de dezembro. As demais séries terminam em datas diferentes conforme a fonte.')}</p>`;
 const write=(selector,html)=>{
  const el=$(selector);if(!el)return;el.setAttribute('translate','no');el.innerHTML=html;
 };
 const stamp=day(last.t)+' 2026 · '+last.t.slice(11,16);
 write('#datos-dga>.lb-p',`<b>${stamp}</b> · ${t('La DGA registró el pH, la conductividad y el caudal del Mapocho. Para conocer la concentración de manganeso se necesitan análisis específicos.','The DGA recorded pH, conductivity and river flow in the Mapocho. Determining manganese concentrations requires separate analyses.','A DGA registrou o pH, a condutividade e a vazão do Mapocho. Para determinar a concentração de manganês são necessárias análises específicas.')}`);
 [n(last.ph,2),n(last.ce_uScm,1)+' <small>µS/cm</small>',n(last.q_m3s,3)+' <small>m³/s</small>'].forEach((html,i)=>write('#datos-dga .metrics>div:nth-child('+(i+1)+')>b',html));
 write('.dgajump>b',n(last.ph,2)+' <small>'+day(last.t)+' · '+last.t.slice(11,16)+'</small>');
 write('#datos-dga>.lb-pie',`${t('Lecturas preliminares de la Dirección General de Aguas cada 30 minutos. Se agregaron 94 registros a la serie de','Preliminary DGA readings every 30 minutes. The updated series includes 94 additional readings from','Leituras preliminares da Dirección General de Aguas a cada 30 minutos. Foram adicionados 94 registros à série de')} ${ext('https://mineriatransparente.cl/data/los-bronces/dga/datos_dga_mapocho.xlsx','Minería Transparente')} · ${ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}.`);
}
lang.addEventListener('change',render);
render();
if(location.hash==='#datos-recientes')window.panelNavigate('datos-recientes',false,true);
})();
