import json
def data(tag):return json.loads((src/(tag+'.json')).read_text())
def js(a):return json.dumps(a,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
new=dict(muestras=data('muestras'),dga=data('dga'),procesos=data('procesos'),documentos=data('documentos'))
for k in ['laboratorio_dga','balances','puntos','potable']:
 new[k]=data(k)
assert len(new['muestras'])==952 and len(new['dga'])==94 and len(new['documentos'])==8
replace('<section class="lb-sec" id="origen" hidden>', '<section class="lb-sec" id="reporte" hidden translate="no"></section>\n<section class="lb-sec" id="origen" hidden>')
replace('id="cifras-derrame" open','id="cifras-derrame"')
replace("const serie=['ph','ce_uScm'].includes(campo)?D[0].filter(r=>r.t>='2026-12-18'):D[0];","const serie=['ph','ce_uScm'].includes(campo)?D[0].concat(window.panelData.dga).filter(r=>r.t>='2026-12-18'):D[0];")
start=source.index(' // Última muestra del río que usa el modelo:')
end=source.index(" $('#ocean-byline').hidden=!mar",start)
note=source[start:end]
replace(note,' avisoDeSerie();\n')
replace('function update(){\n window.GW.sync(false,data[step].h);',"""function avisoDeSerie(){
 const etiqueta=$('#explore .supuesto'),mar=vista==='mar',enRed=vista==='red';
"""+note+"""}
function update(){
 avisoDeSerie();
 window.GW.sync(false,data[step].h);""")
replace('// Actualización editorial del 27 de diciembre.', 'window.panelData='+js(new)+';\n// Actualización editorial del 27 de diciembre.')
replace('for(const c of cr){','for(const c of [...cr].reverse()){')
replace("links=nodo('div','tl-enlaces');","links=nodo('div','tl-enlaces');\n     if(c.fecha>='2026-12-24')pie.replaceChildren();")
replace("const bloque=6;\nlet limite=bloque","const bloque=3;\nlet limite=bloque")
replace('Ver los 56 documentos de la ficha 536 del Sistema Nacional de Información de Fiscalización Ambiental (SNIFA)','Ver los 64 documentos de la ficha 536 del Sistema Nacional de Información de Fiscalización Ambiental (SNIFA)')
replace('id="river-stage" translate="no"','id="river-stage"')
replace('<div id="stage-mas" hidden>','<div id="stage-mas" translate="no" hidden>')
replace('id="stage-ver" aria-expanded','id="stage-ver" translate="no" aria-expanded')
replace("id=\"stage-clock\"","id=\"stage-clock\" translate=\"no\"")
replace('meta name="version" content="2026.12.28.1"', 'meta name="version" content="2026.12.29.1"')
replace('DIINF USACH · v2026.12.28.1</title>','DIINF USACH · v2026.12.29.1</title>')
replace('<span>Versión</span> <span translate="no">2026.12.28.1</span>','<span>Versión</span> <span translate="no">2026.12.29.1</span>')
replace('datetime="2026-12-28T11:30:00-03:00">28/12/2026 · 11:30 · Santiago (UTC−3)','datetime="2026-12-29">29/12/2026 · Santiago (UTC−3)') if 'datetime="2026-12-28T11:30:00-03:00">28/12/2026 · 11:30 · Santiago (UTC−3)' in source else None
source=source.replace('Proyección · muestras hasta el ', 'Proyección · modelo con muestras hasta el ')
source=source.replace('Projection · samples through Dec ', 'Projection · model inputs through Dec ')
source=source.replace('Projeção · amostras até ', 'Projeção · modelo com amostras até ')
replace('{{dga_ult_ph:2}} <small>última lectura</small>', '7,55 <small>28/12 · 09:44</small>')
replace('const links=nodo(\'div\',\'tl-enlaces\');',"""const links=nodo('div','tl-enlaces');
     if(c.fecha>='2026-12-24'&&c.fecha<='2026-12-27'){
       const b=window.panelData.balances.find(r=>r.fin.slice(0,10)===c.fecha);
       if(b)pie.append(nodo('span','tl-q','Filtración estimada · 1 L/s · 24 h hasta las 14:00'));
     }""")
replace('L.tabla(tb, D[0], [{ f: (r) => String(r.n), num: true }, { f: (r) => r.nombre, url: (r) => r.url }, { f: (r) => r.tipo }, { f: (r) => r.fecha }]', 'L.tabla(tb, [...D[0]].reverse(), [{ f: (r) => String(r.n), num: true }, { f: (r) => r.nombre, url: (r) => r.url }, { f: (r) => r.tipo }, { f: (r) => r.fecha }]')
replace('id="ley-ref" translate="no"','id="ley-ref"')
replace('<div class="nn-preview"><strong>2026.12.28.1</strong>',"""<div class="nn-preview"><strong>2026.12.29.1</strong><span>29/12/2026 · Santiago</span></div>
 <p>${t('Se reorganiza la navegación y se incorporan el reporte de la cuenca, los anexos 57 a 64 de la SMA, los controles de agua potable de la SISS y las lecturas de la DGA hasta el 28 de diciembre. Se conservan los resultados de la simulación de la versión 2026.12.28.1.','Updated navigation, basin report, SMA documents 57–64, SISS drinking water controls and DGA readings through December 28. Simulation results from version 2026.12.28.1 are preserved.','Nova navegação, boletim da bacia, documentos 57 a 64 da SMA, controles da SISS e leituras da DGA até 28 de dezembro. Mantêm-se os resultados da versão 2026.12.28.1.')}</p>
 <div class="nn-preview prev"><strong>2026.12.28.1</strong>""")
replace('versión 2026.12.28.1. DIINF, Universidad de Santiago de Chile.</span>', 'versión 2026.12.28.1. DIINF, Universidad de Santiago de Chile. Interfaz y datos complementarios del 29/12/2026.</span>')
source=source.replace('El mapa se actualizó con la versión 2cd3b0b del modelo de transporte.', 'El tablero conserva la simulación de la versión 2026.12.28.1 del sitio original.')
replace("""$('[data-st=hpar]').value=PAR}$(d?'[data-tab="medido"]'""", """$('[data-st=hpar]').value=PAR;
    if(window.seleccionarMuestra?.(p.id,PAR))return window.panelNavigate('medido');
    if(PAR==='so4')return window.panelNavigate('datos-historico')
   }$(d?'[data-tab="medido"]'""")
