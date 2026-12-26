// Utilidades compartidas del dashboard (formato, marcos de gráfico, tooltip, tablas, estado de los controles)
(() => {
  const nf = (x, d) => x == null || !isFinite(x) ? '—' : Number(x).toLocaleString('es-CL', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const fv = (x) => x == null || !isFinite(x) ? '—' : Math.abs(x) >= 100 ? nf(x, 0) : Math.abs(x) >= 10 ? nf(x, 1) : Math.abs(x) >= 1 ? nf(x, 2) : Math.abs(x) >= 0.01 ? nf(x, 3) : nf(x, 4);
  const tp = d3.timeParse('%Y-%m-%dT%H:%M'), dp = d3.timeParse('%Y-%m-%d');
  const tm = (s) => tp(s) || dp(String(s).slice(0, 10));
  const fD = d3.timeFormat('%d-%m'), fDH = d3.timeFormat('%d-%m %H:%M');
  const COL = ['#00877F', '#dc782f', '#4a71bd', '#9c6da8'];
  const GRIS = 'var(--cds-chart-muted)';
  const PT = { 'SF-VTO': { n: 'Túnel Ortiga', c: COL[0] }, 'SF-PMS': { n: 'Paso Marchant', c: COL[1] }, 'SF-AYL': { n: 'Antes de Yerba Loca', c: COL[2] }, 'RM-LA': { n: 'Junta Molina', c: COL[3] }, 'YL-ASF': { n: 'Yerba Loca (control)', c: GRIS } };
  const PAR = { mn_dis: 'Manganeso disuelto', cu_dis: 'Cobre disuelto', mn: 'Manganeso total', cu: 'Cobre total', so4: 'Sulfato', ph: 'pH', fe: 'Hierro total', ce: 'Conductividad', as: 'Arsénico total', al: 'Aluminio total', zn: 'Zinc total', cl: 'Cloruro', cd: 'Cadmio total', ni: 'Níquel total', pb: 'Plomo total', mo: 'Molibdeno total' };
  const uni = (p) => p === 'ph' ? '' : p === 'ce' ? 'µS/cm' : 'mg/L';
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // Estado de los controles: cada control lleva data-st (nombre) y data-redraw (dibujos que vuelve a pintar)
  const ST = { umb: 'vida_corto', est: '05722002', estT: '05722002' };
  document.querySelectorAll('[data-st]').forEach((c) => {
    if (!c.hasAttribute('data-draw')) ST[c.dataset.st] = c.value;
    c.addEventListener('input', () => {
      ST[c.dataset.st] = c.value;
      (c.dataset.redraw || '').split(',').filter(Boolean).forEach((n) => dash.draw(n));
    });
  });

  // Crea un <svg><use> con uno de los íconos del documento
  function icono(nombre, clase) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('aria-hidden', 'true'); if (clase) s.setAttribute('class', clase);
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', '#ic-' + nombre); s.append(u); return s;
  }

  // Devuelve las filas de cada conjunto o null si alguno no está listo; en ese caso deja el aviso en el elemento
  function need(el, ...ids) {
    const out = []; let bad = null;
    ids.forEach((id) => { const g = dash.data(id); if (g.status !== 'ok') bad = bad === 'error' ? bad : g.status; out.push(g.data); });
    if (bad) {
      if (el.tagName === 'TBODY' || el.tagName === 'SELECT' || el.tagName === 'UL') el.replaceChildren();
      else el.textContent = bad === 'error' ? 'No se pudieron cargar los datos de esta sección.' : '—';
      return null;
    }
    return out;
  }

  function frame(el, o) {
    o = o || {};
    const minWidth = {'inf-med':905,'inf-casos':730,'inf-rec':810,'a-otros':452,'vi-ssd':560,'a-perfil':480,'t-meses':530,'t-anios':555,'t-clima':494,'onda-canal':245,'onda-mar':245,'serie-red':235,'oceano':280}[el.dataset.draw] || 300;
    const p=getComputedStyle(el);
    const W = Math.round(Math.max(minWidth, (el.clientWidth || 600)-parseFloat(p.paddingLeft)-parseFloat(p.paddingRight))), H = o.h || 280, m = Object.assign({ t: 22, r: 28, b: 30, l: 63 }, o.m);
    el.replaceChildren();
    const box = d3.select(el).append('div').attr('class', 'lb-box').style('width', W+'px');
    const svg = box.append('svg').attr('width', W).attr('height', H).attr('role', 'img').attr('aria-label', o.label || 'Gráfico');
    const g = svg.append('g').attr('transform', 'translate(' + m.l + ',' + m.t + ')');
    const tip = box.append('div').attr('class', 'lb-tip').attr('hidden', '');
    return { el, box, svg, g, w: W - m.l - m.r, h: H - m.t - m.b, m, tip, W, H };
  }
  function showTip(f, x, y, lines) {
    const t = f.tip; t.attr('hidden', null); t.selectAll('*').remove();
    lines.forEach((l, i) => {
      const r = t.append('div').attr('class', i ? 'lb-tr' : 'lb-th');
      if (typeof l === 'string') r.text(l);
      else { if (l[2]) r.append('span').attr('class', 'lb-key').style('background', l[2]); r.append('b').text(l[1]); r.append('span').text(' ' + l[0]); }
    });
    const tw = t.node().offsetWidth, th = t.node().offsetHeight;
    t.style('left', Math.min(Math.max(4, x + f.m.l + 14), f.W - tw - 4) + 'px').style('top', Math.min(Math.max(0, y + f.m.t - 12), f.H - th - 2) + 'px');
  }
  const hideTip = (f) => f.tip.attr('hidden', '');

  function yscale(f, vals, log, pad) {
    vals = vals.filter((v) => v != null && isFinite(v) && (!log || v > 0));
    if (!vals.length) vals = [log ? 0.1 : 0, 1];
    if (log) return d3.scaleLog().domain([d3.min(vals) / 1.6, d3.max(vals) * 1.6]).range([f.h, 0]).clamp(true);
    const a = d3.min(vals), b = d3.max(vals), e = (b - a) * 0.08 || 1;
    return d3.scaleLinear().domain([pad === 0 ? Math.min(0, a) : a - e, b + e]).range([f.h, 0]).nice();
  }
  function axes(f, x, y, o) {
    o = o || {};
    const ay = d3.axisLeft(y).tickSizeOuter(0);
    if (o.log) { const d = y.domain(); ay.tickValues(d3.range(Math.ceil(Math.log10(d[0])), Math.floor(Math.log10(d[1])) + 1).map((e) => Math.pow(10, e))).tickFormat((v) => fv(v)); }
    else ay.ticks(5).tickFormat((v) => Number(v).toLocaleString('es-CL'));
    const gy = f.g.append('g').attr('class', 'lb-ax').call(ay);
    gy.selectAll('.tick').append('line').attr('class', 'lb-grid').attr('x2', f.w);
    gy.select('.domain').remove();
    if (x) {
      const ax = d3.axisBottom(x).tickSizeOuter(0).ticks(Math.max(2, Math.floor(f.w / (o.xgap || 80))));
      if (o.xticks) ax.ticks(o.xticks);
      if (o.xf) ax.tickFormat(o.xf);
      f.g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + f.h + ')').call(ax);
    }
    if (o.ylab) f.svg.append('text').attr('class', 'lb-lab').attr('x', 4).attr('y', 13).text(o.ylab);
  }
  function refline(f, y, v, label, cls, der) {
    if (v == null || v < y.domain()[0] || v > y.domain()[1]) return;
    f.g.append('line').attr('class', 'lb-ref ' + (cls || '')).attr('x1', 0).attr('x2', f.w).attr('y1', y(v)).attr('y2', y(v));
    if (label) f.g.append('text').attr('class', 'lb-reft').attr('x', der ? f.w - 2 : 4).attr('y', y(v) - 4).attr('text-anchor', der ? 'end' : 'start').text(label);
  }
  // Capa de lectura: busca el punto más cercano en x y muestra el tooltip con una línea guía
  function hover(f, x, pts) {
    pts = pts.slice().sort((a, b) => a.x - b.x);
    const hl = f.g.append('line').attr('class', 'lb-hair').attr('y1', 0).attr('y2', f.h).attr('hidden', '');
    const bis = d3.bisector((d) => d.x).center;
    f.g.append('rect').attr('width', f.w).attr('height', f.h).attr('fill', 'transparent')
      .on('pointermove', (ev) => {
        if (!pts.length) return;
        const p = d3.pointer(ev, f.g.node()), d = pts[bis(pts, x.invert(p[0]))];
        hl.attr('hidden', null).attr('x1', x(d.x)).attr('x2', x(d.x));
        showTip(f, x(d.x), p[1], d.rows);
      })
      .on('pointerleave', () => { hl.attr('hidden', ''); hideTip(f); });
  }
  function legend(f, items) {
    const l = f.box.append('div').attr('class', 'lb-leg');
    items.forEach((it) => { const s = l.append('span').attr('class', 'lb-legi'); s.append('span').attr('class', 'lb-key' + (it.dot ? ' lb-dot' : '') + (it.band ? ' lb-band' : '')).style('background', it.c); s.append('span').text(it.n); });
  }
  // Tabla: cols = [{f: fila => texto, num, url: fila => enlace, bar: fila => 0..1}]
  function tabla(tb, rows, cols, key) {
    tb.replaceChildren();
    rows.forEach((r) => {
      const tr = document.createElement('tr'); if (key) tr.dataset.key = key(r);
      cols.forEach((c) => {
        const td = document.createElement('td'); if (c.num) td.className = 'lb-num';
        const v = c.f(r), u = c.url && c.url(r);
        if (u && /^https?:\/\//.test(u)) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = v; td.append(a); }
        else td.textContent = v == null ? '—' : v;
        if (c.bar) { const b = document.createElement('span'); b.className = 'lb-cellbar'; b.style.width = Math.round(100 * Math.max(0, Math.min(1, c.bar(r)))) + '%'; td.append(b); td.classList.add('lb-hasbar'); }
        tr.append(td);
      });
      tb.append(tr);
    });
  }
  function opciones(sel, items, st) {
    sel.replaceChildren(...items.map((it) => new Option(it[1], it[0])));
    if (!items.some((it) => it[0] === ST[st])) ST[st] = items.length ? items[0][0] : '';
    sel.value = ST[st];
  }
  window.LB = { nf, fv, tm, fD, fDH, COL, GRIS, PT, PAR, uni, MES, MESL, ST, icono, need, frame, showTip, hideTip, yscale, axes, refline, hover, legend, tabla, opciones };

  // Cada sección conserva su selección y se puede enlazar por separado.
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const toggle=(b,n)=>{b.classList.toggle('lb-on',n);b.setAttribute('aria-selected',String(n))};
  function closeMenus(){
    $('#exports').hidden=true; $('#csv').setAttribute('aria-expanded','false');
    $('#principal').classList.remove('visible'); $('#opennav').setAttribute('aria-expanded','false');
  }
  // Cada tema conserva un gráfico principal. Los análisis complementarios se abren en la misma página.
  function grupo(titulo,items){
    if(!items.length)return;
    const bloque=document.createElement('details'), rotulo=document.createElement('summary'),interior=document.createElement('div');
    bloque.className='fila-mas';interior.className='detalle-interior';rotulo.textContent=titulo;
    items[0].before(bloque);bloque.append(rotulo,interior);interior.append(...items)
  }
  function elegir(titulo,selector){grupo(titulo,$$(selector))}
  elegir('Origen y volumen de las descargas','#datos-fallas,#datos-descarga');
  elegir('Comparación con las muestras históricas','#datos-historico,#datos-calidad');
  elegir('Límites de referencia y otros parámetros','#an-excedencias,#an-parametros');
  elegir('Manganeso por estación','#medido>.lb-dos,#datos-cruzados');
  elegir('Otras mediciones y reportes','#datos-informe,#municipal,#datos-prensa');
  elegir('Metales y tiempos de viaje','#sim-resumen,#sim-controles');
  elegir('Mediciones y avisos de cierre','#dosis-red');

  const inCanal=$('#regantes .red-titulo');
  const docs=[...inCanal.querySelectorAll(':scope>details:not(.fila-mas)')];
  if(docs.length)$('#met-canales').append(...docs);
  elegir('Comparar bocatomas','#red-comparar');
 const masCanales=$('#red-comparar').closest('.fila-mas').querySelector('.detalle-interior');
 masCanales.prepend($('#atajos-dir'));
  elegir('Sensibilidad de las especies y ensayos','#vida-ssd,#vida-paf,#vida-modelos,#vida-ensayos');
  elegir('Exposición y efectos en la salud','#personas-tox,#personas-pendiente');
  elegir('Clima y tendencias históricas','#tiempo-clima,#tiempo-tendencias');
  elegir('Recuperación en otros derrames','#otros-recuperacion,#otros-plazos');
  elegir('Referencias y cartografía','#fuentes-umbrales,#met-referencias,#cartografia');
  for (const [id,titulo] of [['af-cultivos','Riego y exposición de cultivos'],['af-mar','Efectos en el estuario'],['du-anio','Evolución durante un año']]){
    grupo(titulo,$$('#'+id+'>.lb-blq').slice(1))
  }

  $('.met-main').append($('#alcance'));
  function openPage(id,save=true,scroll=true) {
    const target=document.getElementById(id);
    const section=target?.closest('.lb-sec') || $('#mapa-rio');
    if(section.id==='metodologia'){
      const selected=target?.closest('.met-part, #alcance') || $('#met-alcance');
      for(const block of $$('.met-part, #alcance'))block.hidden=block!==selected;
      for(const a of $$('.met-side [data-go]')){
        if(a.dataset.go===selected.id)a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current')
      }
    }
    const sub=target?.closest('.lb-sub') || (id==='alcance'?document.getElementById('recorrido'):null);
    $$('.lb-sec').forEach(s=>s.hidden=s!==section);
    $$('[data-tab]').forEach(b=>toggle(b,b.dataset.tab===section.id));
    if (sub) {
      section.querySelectorAll('.lb-sub').forEach(s=>s.hidden=s!==sub);
      section.querySelectorAll('[data-sub]').forEach(b=>toggle(b,b.dataset.sub===sub.id));
    }
    for(let p=target;p&&p!==section;p=p.parentElement) if(p.tagName==='DETAILS')p.open=true;
    if(section.id!=='mapa-rio')document.dispatchEvent(new Event('leave-map'));
    closeMenus();
    if(save && location.hash!=='#'+id)history.pushState({},'','#'+id);
    if(scroll) window.scrollTo(0,0);
    window.__redibujar();
    // Un enlace que abre una sub-pestaña del alcance interactivo (canal, mar) debe dejarla a la vista.
    if(scroll && target && target===sub && target.closest('#alcance'))(document.querySelector('#alcance .lb-subtabs')||target).scrollIntoView({block:'start'});
    if(target && target!==sub && section!==target && !target.classList.contains('lb-sec'))(target.classList.contains('lb-sub') && target.closest('#alcance') ? document.getElementById('alcance') : target).scrollIntoView();
  }
  $$('[data-tab],[data-sub],[data-go]').forEach(b=>b.addEventListener('click',e=>{if(b.matches('a[data-go]'))e.preventDefault();openPage(b.dataset.tab||b.dataset.sub||b.dataset.go,true,!b.dataset.sub)}));
  $$('.lb-sec,.lb-sub').forEach(s=>s.setAttribute('role','tabpanel'));
  $$('[role=tablist]').forEach(l=>l.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    const bs=[...l.querySelectorAll('[role=tab]')],i=bs.indexOf(document.activeElement);
    const t=bs[e.key==='Home'?0:e.key==='End'?bs.length-1:(i+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];
    e.preventDefault();t.click();t.focus();
  }));
  $('.brand').addEventListener('click',e=>{e.preventDefault();openPage('mapa-rio')});
  $('#opennav').onclick=()=>{const open=!$('#principal').classList.contains('visible');closeMenus();$('#opennav').setAttribute('aria-expanded',open);$('#principal').classList.toggle('visible',open)};
  $('#csv').onclick=()=>{const open=$('#exports').hidden;closeMenus();$('#exports').hidden=!open;$('#csv').setAttribute('aria-expanded',open)};
  document.addEventListener('click',e=>{if(!e.target.closest('.export,#opennav,#principal'))closeMenus()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus()});
  // Todas las descargas salen con el mismo formato: punto y coma, coma decimal, UTF-8 con BOM y nombre con el prefijo Mapocho_.
  window.bajarCSV=(nombre,filas,columnas)=>{
    const v=x=>typeof x==='number'?(Number.isFinite(x)?String(+x.toPrecision(7)).replace('.',','):''):x??'';
    const url=URL.createObjectURL(new Blob(['\uFEFF'+d3.dsvFormat(';').format(filas.map(r=>Object.fromEntries(Object.entries(r).map(([k,x])=>[k,v(x)]))),columnas)],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='Mapocho_'+nombre+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  $$('[data-csv]').forEach(b=>b.onclick=()=>{
    const k=b.dataset.csv, all=k==='todo', data=window.__DATOS, fmt=d3.dsvFormat(';');
    const str=all?JSON.stringify(data):'\uFEFF'+fmt.format(data[k].map(r=>Object.fromEntries(Object.entries(r).map(([l,v])=>[l,typeof v==='number'?String(v).replace('.',','):v]))));
    const url=URL.createObjectURL(new Blob([str],{type:all?'application/json':'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='Mapocho_'+k+(all?'.json':'.csv');a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);closeMenus();
  });
  const hash=()=>decodeURIComponent(location.hash.slice(1));
  if(location.hash) openPage(hash(),false);
  addEventListener('popstate',()=>openPage(hash(),false));
  let before=null,pliegues=[];
  addEventListener('beforeprint',()=>{if(before)return;pliegues=$$('details.fila-mas').filter(el=>!el.open);pliegues.forEach(el=>el.open=true);before=$$('.lb-sec,.lb-sub,.met-part,#alcance').map(s=>[s,s.hidden]);before.forEach(([s])=>s.hidden=false);window.__redibujar()});
  addEventListener('afterprint',()=>{if(!before)return;before.forEach(([s,h])=>s.hidden=h);before=null;pliegues.forEach(el=>el.open=false);pliegues=[];window.__redibujar()});
})();
