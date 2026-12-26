// Mediciones publicadas por otras instituciones entre el 26-11 y el 25-12 (data/mediciones_terceros.csv).
// Se muestran tal como las informa cada fuente, con su enlace. No entran en la calibración del modelo.
(()=>{
const T=window.__DATOS.mediciones_terceros, host=document.getElementById('terceros');
if(!T||!host)return;
const lang=document.querySelector('#idioma'), t=(es,en,pt)=>({en,pt})[lang.value]||es;
const safe=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const filas=T.filas.map(f=>Object.fromEntries(T.columnas.map((c,i)=>[c,f[i]])));
const MATRIZ={rio:()=>t('Río','River','Rio'),canal:()=>t('Canal de riego','Irrigation canal','Canal de irrigação'),pozo:()=>t('Pozo','Well','Poço'),potable:()=>t('Agua potable','Drinking water','Água potável'),mar:()=>t('Mar','Sea','Mar'),sedimento:()=>t('Sedimento','Sediment','Sedimento')};
const PAR={mn:'Mn',cu:'Cu',so4:'SO₄',ph:'pH',ce:()=>t('Conductividad','Conductivity','Condutividade'),zn:'Zn',cd:'Cd',ni:'Ni',al:'Al',fe:'Fe',caudal:()=>t('Caudal','Flow','Vazão')};
const par=k=>typeof PAR[k]==='function'?PAR[k]():PAR[k]||k;
const CONF={alta:()=>t('documento oficial','official document','documento oficial'),media:()=>t('citado por prensa','cited by the press','citado pela imprensa'),baja:()=>t('recopilador, sin fuente primaria','aggregator, no primary source','agregador, sem fonte primária')};
const num=v=>v===''?'':Number(v).toLocaleString(t('es-CL','en-GB','pt-BR'),{maximumFractionDigits:4});
const fecha=f=>f.fecha?f.fecha.slice(8,10)+'/'+f.fecha.slice(5,7)+(f.hora?' '+f.hora:''):t('sin fecha','no date','sem data');
const st={matriz:'canal',par:'mn',ver:40};
function csv(){
 // Los valores y límites van como número, para que salgan con coma decimal igual que en las demás descargas.
 window.bajarCSV('mediciones_otras_instituciones',T.filas.map(f=>Object.fromEntries(T.columnas.map((c,i)=>[c,(c==='valor'||c==='limite_deteccion')&&f[i]!==''?+f[i]:f[i]]))),T.columnas);
}
function render(){
 const tit=document.getElementById('terceros-titulo');if(tit)tit.textContent=t('¿Qué midieron otras instituciones?','What did other institutions measure?','O que outras instituições mediram?');
 const cuenta=(c,v)=>filas.filter(f=>f[c]===v).length;
 const lista=filas.filter(f=>(!st.matriz||f.matriz===st.matriz)&&(!st.par||f.parametro===st.par)).sort((a,b)=>(b.fecha+b.hora).localeCompare(a.fecha+a.hora)||a.lugar.localeCompare(b.lugar));
 const pars=[...new Set(filas.filter(f=>!st.matriz||f.matriz===st.matriz).map(f=>f.parametro))];
 if(st.par&&!pars.includes(st.par)){st.par=pars.includes('mn')?'mn':pars[0];return render()}
 const inst=new Set(filas.map(f=>f.institucion)).size;
 host.innerHTML=`<p class="lb-p">${t(`Otras instituciones publicaron ${filas.length} resultados de laboratorio y de terreno que no vienen de la empresa. Los más útiles son los de cuatro canales de riego, medidos dos veces al día entre el 21 y el 23 de diciembre por encargo de la SEREMI de Agricultura. Cada valor se muestra como lo informa su fuente y no se usó para calibrar el modelo.`,`Other institutions published ${filas.length} laboratory and field results that do not come from the company. The most useful are those from four irrigation canals, sampled twice a day between December 21 and 23 for the Agriculture SEREMI. Each value is shown as its source reports it and was not used to calibrate the model.`,`Outras instituições publicaram ${filas.length} resultados de laboratório e de campo que não vêm da empresa. Os mais úteis são os de quatro canais de irrigação, medidos duas vezes ao dia entre 21 e 23 de dezembro a pedido da SEREMI de Agricultura. Cada valor é mostrado como sua fonte o informa e não foi usado para calibrar o modelo.`)}</p>
 <div class="lb-ctrl"><label>${t('Dónde se midió','Where it was measured','Onde foi medido')} <select data-k="matriz">${Object.keys(MATRIZ).filter(k=>cuenta('matriz',k)).map(k=>`<option value="${k}"${st.matriz===k?' selected':''}>${MATRIZ[k]()} (${cuenta('matriz',k)})</option>`).join('')}</select></label>
 <label>${t('Qué se midió','What was measured','O que foi medido')} <select data-k="par">${pars.map(k=>`<option value="${k}"${st.par===k?' selected':''}>${safe(par(k))}</option>`).join('')}</select></label>
 <button type="button" class="rg-csv">${'<svg class="ico" aria-hidden="true"><use href="#ic-download"/></svg>'}${t('Descargar todo (CSV)','Download all (CSV)','Baixar tudo (CSV)')}</button></div>
 <div class="lb-scroll"><table class="lb-t"><thead><tr><th>${t('Fecha y hora','Date and time','Data e hora')}</th><th>${t('Lugar','Place','Local')}</th><th class="lb-num">${safe(par(st.par))}</th><th>${t('Fracción','Fraction','Fração')}</th><th>${t('Laboratorio o institución','Laboratory or institution','Laboratório ou instituição')}</th><th>${t('Respaldo','Support','Respaldo')}</th></tr></thead><tbody>${lista.slice(0,st.ver).map(f=>`<tr><td>${fecha(f)}</td><td>${safe(window.nombrar(f.lugar))}</td><td class="lb-num">${f.valor===''?'&lt; '+safe(f.limite_deteccion):num(f.valor)} ${safe(f.unidad)}</td><td>${f.fraccion?({total:t('total','total','total'),disuelto:t('disuelto','dissolved','dissolvido')})[f.fraccion]||safe(f.fraccion):t('no informada','not reported','não informada')}</td><td><a target="_blank" rel="noopener" href="${safe(f.url)}">${safe(window.nombrar(f.institucion))}</a></td><td>${CONF[f.confiabilidad]()}</td></tr>`).join('')}</tbody></table></div>
 <p class="lb-foot">${t(`Se muestran ${Math.min(st.ver,lista.length)} de ${lista.length} resultados de este filtro, de ${inst} laboratorios o instituciones.`,`Showing ${Math.min(st.ver,lista.length)} of ${lista.length} results for this filter, from ${inst} laboratories or institutions.`,`Mostrando ${Math.min(st.ver,lista.length)} de ${lista.length} resultados deste filtro, de ${inst} laboratórios ou instituições.`)} ${lista.length>st.ver?`<button type="button" class="rg-mas">${t('Ver todos','Show all','Ver todos')}</button>`:''}</p>`;
 host.querySelectorAll('select').forEach(s=>s.onchange=()=>{st[s.dataset.k]=s.value;st.ver=40;render()});
 host.querySelector('.rg-csv').onclick=csv;
 const mas=host.querySelector('.rg-mas');if(mas)mas.onclick=()=>{st.ver=1e9;render()};
}
lang.addEventListener('change',render);render();
})();
