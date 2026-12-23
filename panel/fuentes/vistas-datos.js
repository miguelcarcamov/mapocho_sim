// Resumen y pestaña Datos: lo medido y lo informado, sin interpretación
(() => {
  const L = window.LB, { nf, fv, tm, fD, fDH, COL, GRIS, PT, PAR, uni, ST } = L;

  // Cifras de cabecera: cada una lee una fila de «resumen»
  dash.draw('kpi', (el) => {
    const D = L.need(el, 'resumen'); if (!D) return;
    const r = D[0].find((x) => x.id === el.dataset.k); if (!r) { el.textContent = '—'; return; }
    const v = r[el.dataset.f || 'valor'];
    el.textContent = el.dataset.f === 'origen' ? (String(v).charAt(0).toUpperCase() + String(v).slice(1)).replace(/(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/, '$3-$2-$1 a las $4').replace(/(\d{4})-(\d\d)-(\d\d)/, '$3-$2-$1') + '.' : (v == null ? '—' : Math.abs(v) >= 1000 ? nf(v, 0) : Math.abs(v) >= 100 ? nf(v, 0) : nf(v, el.dataset.d ? +el.dataset.d : 0));
  });

  // Serie medida por punto, con el umbral elegido
  function serie(el, par, umbId) {
    const D = L.need(el, 'mediciones', 'excedencias'); if (!D) return;
    const rows = D[0].filter((r) => r.param === par).map((r) => ({ p: r.punto, x: tm(r.t), v: +r.valor })).filter((r) => r.x && isFinite(r.v));
    const log = par !== 'ph';
    const um = D[1].find((u) => u.punto === 'SF-VTO' && u.param === par && u.umbral_id === umbId);
    const lim = um && typeof um.limite === 'number' ? um.limite : null;
    const rango = um && typeof um.limite === 'string' ? um.limite.split('–').map(Number) : null;
    const f = L.frame(el, { h: 320, label: PAR[par] + ' medido en cuatro puntos del río y en el control Yerba Loca' });
    const x = d3.scaleTime().domain(d3.extent(rows, (r) => r.x)).range([0, f.w]);
    const y = L.yscale(f, rows.map((r) => r.v).concat(lim ? [lim] : [], rango || []), log);
    L.axes(f, x, y, { log, xf: fD, ylab: PAR[par] + (uni(par) ? ' (' + uni(par) + ')' + (log ? ', escala logarítmica' : '') : '') });
    if (lim) L.refline(f, y, lim, 'Referencia · ' + fv(lim) + ' ' + uni(par), 'lb-lim');
    if (rango) rango.forEach((v) => L.refline(f, y, v, 'Límite · ' + fv(v), 'lb-lim'));
    const line = d3.line().defined(r=>r.v!=null).x((r) => x(r.x)).y((r) => y(r.v));
    Object.keys(PT).forEach((p) => {
      const s = rows.filter((r) => r.p === p).sort((a, b) => a.x - b.x); if (!s.length) return;
      const trace=par==='ph'?s.concat(window.__DATOS.ph_revision.filter(q=>q.punto===p).map(q=>({x:tm(q.t),v:null}))).sort((a,b)=>a.x-b.x):s;
      f.g.append('path').attr('class', 'lb-line').style('stroke', PT[p].c).attr('d', line(trace)).style('opacity', p === 'YL-ASF' ? 0.7 : 1);
      f.g.selectAll(null).data(s).join('circle').attr('r', 2.6).attr('cx', (r) => x(r.x)).attr('cy', (r) => y(r.v)).style('fill', PT[p].c).attr('class', 'lb-pt');
    });
    L.hover(f, x, rows.map((r) => ({ x: r.x, rows: [fDH(r.x), [PT[r.p].n, fv(r.v) + ' ' + uni(par), PT[r.p].c]] })));
    L.legend(f, Object.keys(PT).map((p) => ({ n: PT[p].n, c: PT[p].c })));
  }
  dash.draw('r-serie', (el) => serie(el, 'mn', 'vida_corto'));
  dash.draw('v-serie', (el) => serie(el, ST.par, ST.umb));
  dash.draw('v-umb', (sel) => {
    const D = L.need(sel, 'excedencias'); if (!D) return;
    L.opciones(sel, D[0].filter((u) => u.punto === 'SF-VTO' && u.param === ST.par).map((u) => [u.umbral_id, u.umbral]), 'umb');
  });

  // Caudal descargado por día: informado y no informado estimado, apilados
  dash.draw('v-desc', (el) => {
    const D = L.need(el, 'descarga','intervalo_estimado'); if (!D) return;
    const rows = D[0].map((r) => ({ x: tm(r.inicio), x2: tm(r.fin), a: +r.q_informado_ls, b: +r.q_no_informado_ls }));
    // El primer aporte del modelo comienza en la madrugada del 25. La barra parte a esa hora y conserva su volumen.
    const primero=rows.find(r=>r.b>0),arranque=tm(window.__DATOS.horas_descarga[0].inicio);
    primero.b*=(primero.x2-primero.x)/(primero.x2-arranque);primero.x=arranque;
    for(const v of D[1])rows.push({x:tm(v.inicio),x2:tm(v.fin),a:0,b:v.q_supuesto_ls,supuesto:true});
    const f = L.frame(el, { h: 270, label: 'Litros de agua con metales vertidos al estero San Francisco por segundo, en promedio' });
    const x = d3.scaleTime().domain([tm(D[0][0].inicio), rows[rows.length - 1].x2]).range([0, f.w]);
    const y = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.a + r.b) * 1.08]).range([f.h, 0]).nice();
    L.axes(f, x, y, { xf: fD, ylab: 'Agua con metales vertida al estero (L/s)' });
    const wd = (r) => Math.max(1, x(r.x2) - x(r.x) - 2);
    const bar = f.g.selectAll(null).data(rows).join('g').attr('transform', (r) => 'translate(' + (x(r.x) + 1) + ',0)');
    bar.append('rect').attr('width', wd).attr('y', (r) => y(r.a)).attr('height', (r) => f.h - y(r.a)).attr('rx', 2).style('fill', '#396991');
    bar.append('rect').attr('width', wd).attr('y', (r) => y(r.a + r.b)).attr('height', (r) => Math.max(0, y(r.a) - y(r.a + r.b) - (r.a && r.b ? 2 : 0))).attr('rx', 2).style('fill',r=>r.supuesto?'#8661b0':COL[1]);
    bar.append('rect').attr('width', wd).attr('height', f.h).attr('fill', 'transparent')
      .on('pointermove', (ev, r) => L.showTip(f, x(r.x2), d3.pointer(ev, f.g.node())[1], ['Del ' + fDH(r.x) + ' al ' + fDH(r.x2), ...(r.supuesto?[[ 'Sin balance · caudal estimado',nf(r.b,1)+' L/s','#8661b0']]:[['Informado por la empresa', nf(r.a, 2) + ' L/s', '#396991'], ['Aporte estimado', nf(r.b, 2) + ' L/s', COL[1]]])]))
      .on('pointerleave', () => L.hideTip(f));
    L.legend(f, [{ n: 'Descarga informada por Los Bronces', c: '#396991' }, { n: 'Aporte estimado a partir de las muestras', c: COL[1] },{n:'Horas sin balance del 20 de diciembre',c:'#8661b0'}]);
  });

  // Hora de cada descarga. Los promedios diarios seguidos del agua neutralizada van en una sola fila.
  dash.draw('v-horas', (el) => {
    const D = L.need(el, 'horas_descarga'); if (!D) return;
    const filas = [];
    for (const r of D[0]) {
      const u = filas.at(-1);
      if (u && r.tipo === 'promedio diario' && u.descripcion === r.descripcion && u.fin === r.inicio) { u.fin = r.fin; u.lo = Math.min(u.lo, r.caudal_ls); u.hi = Math.max(u.hi, r.caudal_ls); }
      else filas.push({ ...r, lo: r.caudal_ls, hi: r.caudal_ls });
    }
    const q = (v) => nf(v, 0), hora = (t) => fDH(tm(t));
    el.innerHTML = filas.map((r) => '<tr><td>' + hora(r.inicio) + '</td><td>' + hora(r.fin) + '</td><td class="lb-num">' + (r.lo === r.hi ? q(r.lo) : q(r.lo) + ' a ' + q(r.hi)) + '</td><td>' + r.descripcion + '</td><td>' + r.fuente.split('. ')[0] + '</td></tr>').join('');
  });

  // DGA en línea, Los Almendros
  function linea(el, campo, lab, color, banda) {
    const D = L.need(el,banda?'dga_mn':'dga_lecturas'); if (!D) return;
    const serie=['ph','ce_uScm'].includes(campo)?D[0].filter(r=>r.t>='2026-12-18'):D[0];
    const rows = serie.map((r) => ({ x: tm(r.t), v: r[campo], lo: r.mn_lo, hi: r.mn_hi })).filter((r) => r.x && r.v != null);
    const f = L.frame(el, { h: 220, label: lab + ' en el río Mapocho, estación Los Almendros (DGA)' });
    const x = d3.scaleTime().domain(d3.extent(serie, (r) => tm(r.t))).range([0, f.w]);
    const y = L.yscale(f, rows.map((r) => r.v).concat(banda ? rows.map((r) => r.hi).concat(rows.map((r) => r.lo)) : []), banda);
    L.axes(f, x, y, { log: banda, xf: fD, ylab: lab, xticks: serie !== D[0] ? d3.timeDay.every(1) : null });
    if (banda) f.g.append('path').attr('class', 'lb-area').style('fill', color).attr('d', d3.area().x((r) => x(r.x)).y0((r) => y(r.lo)).y1((r) => y(r.hi))(rows));
    const seg = []; rows.forEach((r, i) => { if (!i || r.x - rows[i - 1].x > 45 * 60e3) seg.push([]); seg[seg.length - 1].push(r); });
    f.g.selectAll('.lb-area').remove();
    seg.forEach((sg) => {
      if (banda) f.g.append('path').attr('class', 'lb-area').style('fill', color).attr('d', d3.area().x((r) => x(r.x)).y0((r) => y(r.lo)).y1((r) => y(r.hi))(sg));
      f.g.append('path').attr('class', 'lb-line').style('stroke', color).attr('d', d3.line().x((r) => x(r.x)).y((r) => y(r.v))(sg));
    });
    L.hover(f, x, rows.map((r) => ({ x: r.x, rows: [fDH(r.x), [lab, nf(r.v,campo==="ce_uScm"?1:2), color]].concat(banda ? [['rango de la estimación', fv(r.lo) + ' a ' + fv(r.hi)]] : []) })));
  }
  dash.draw('v-dga-ph', el=>linea(el,'ph','pH',COL[0],false));
  dash.draw('v-dga-ce', el=>linea(el,'ce_uScm','Conductividad (µS/cm)',COL[2],false));
  dash.draw('v-linea-mn', (el) => linea(el, 'mn_est', 'Manganeso estimado a partir de la conductividad (mg/L)', COL[3], true));
  dash.draw('v-linea-q', (el) => linea(el, 'q_m3s', 'Caudal del río (m³/s)', COL[2], false));

  // Histórico DGA: mediana de cada año
  dash.draw('v-est', (sel) => {
    const D = L.need(sel, 'dga_anual'); if (!D) return;
    const m = new Map(); D[0].filter((r) => r.param === ST.hpar).forEach((r) => m.set(r.estacion, r.nombre));
    L.opciones(sel, [...m].sort((a, b) => a[1].localeCompare(b[1])), 'est');
  });
  dash.draw('v-hist', (el) => {
    const D = L.need(el, 'dga_anual'); if (!D) return;
    const rows = D[0].filter((r) => r.param === ST.hpar && r.estacion === ST.est).sort((a, b) => a.anio - b.anio);
    const note=document.getElementById('dga-note');
    if (!rows.length) {note.textContent=''; el.textContent = 'No hay mediciones de ese parámetro en esta serie.'; return; }
    const last=rows.at(-1);
    note.textContent=last.nombre+' · '+PAR[ST.hpar]+'. La última mediana anual corresponde a '+last.anio+' y fue de '+Number(last.mediana).toLocaleString('es-CL',{maximumFractionDigits:5})+(uni(ST.hpar)?' '+uni(ST.hpar):'')+'. Esta estación no tiene datos de 2026 en la serie de la DGA.';
    const log = ST.hpar !== 'ph' && d3.min(rows,r=>r.mediana)>0 && d3.max(rows,r=>r.mediana)/d3.min(rows,r=>r.mediana)>10;
    const f = L.frame(el, { h: 280, label: 'Mediana anual de ' + PAR[ST.hpar] + ' en la estación elegida' });
    const x = d3.scaleLinear().domain([d3.min(rows, (r) => r.anio) - .5, last.anio + .5]).range([0, f.w]);
    const y = L.yscale(f, rows.map((r) => +r.mediana), log);
    L.axes(f, x, y, { log, xf: n=>Number.isInteger(n)?n:'', ylab: PAR[ST.hpar]+' · mediana anual'+(log?' · escala logarítmica':'') + (uni(ST.hpar) ? ' (' + uni(ST.hpar) + ')' : '') });
    f.g.append('path').attr('class', 'lb-line lb-thin').style('stroke', COL[2]).attr('d', d3.line().x((r) => x(r.anio)).y((r) => y(+r.mediana))(rows));
    f.g.selectAll(null).data(rows).join('circle').attr('class', 'lb-pt').attr('r', 3).attr('cx', (r) => x(r.anio)).attr('cy', (r) => y(+r.mediana)).style('fill', COL[2]);
    L.hover(f, x, rows.map((r) => ({ x: r.anio, rows: [String(r.anio), [uni(ST.hpar), fv(+r.mediana), COL[2]], ['muestras ese año', String(r.n)]] })));
  });

  dash.draw('v-disuelto', (tb) => {
    const D = L.need(tb, 'fraccion_disuelta'); if (!D) return;
    const pc = (x) => Math.round(x * 100) + ' %';
    L.tabla(tb, D[0], [{ f: (r) => r.metal }, { f: (r) => r.punto }, { f: (r) => String(r.n), num: true },
      { f: (r) => pc(r.mediana), num: true }, { f: (r) => pc(r.p10) + ' a ' + pc(r.p90), num: true }]);
  });

  dash.draw('v-fondos', (tb) => {
    const D = L.need(tb, 'fondos_rio'); if (!D) return;
    const n = (x, d) => Number(x).toLocaleString('es-CL', {minimumFractionDigits: d, maximumFractionDigits: d});
    L.tabla(tb, D[0], [{ f: (r) => r.afluente }, { f: (r) => n(r.mn, 3), num: true },
      { f: (r) => n(r.cu, 3), num: true }, { f: (r) => n(r.so4, 1), num: true },
      { f: (r) => n(r.ph, 2), num: true }, { f: (r) => r.fuente }]);
  });

  dash.draw('v-abajo', (tb) => {
    const D = L.need(tb, 'aguas_abajo'); if (!D) return;
    const n = (x, d) => Number(x).toLocaleString('es-CL', {minimumFractionDigits: d, maximumFractionDigits: d});
    L.tabla(tb, D[0], [{ f: (r) => r.lugar }, { f: (r) => n(r.km, 0), num: true },
      { f: (r) => r.fecha.slice(8) + '-' + r.fecha.slice(5, 7) },
      { f: (r) => n(r.medido, 2), num: true },
      { f: (r) => n(r.modelo, 2) + ' (' + n(r.p05, 2) + ' a ' + n(r.p95, 2) + ')', num: true },
      { f: (r) => '×' + n(r.razon, 2), num: true },
      { f: (r) => r.quien, url: (r) => r.url }]);
  });

  dash.draw('v-prensa', (tb) => {
    const D = L.need(tb, 'prensa'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.fecha.slice(8) + '-' + r.fecha.slice(5, 7) }, { f: (r) => r.lugar }, { f: (r) => r.quien === 'citado por la prensa' ? r.valor : String(r.valor).replace(/\./g, ','), num: true }, { f: (r) => r.quien }, { f: (r) => r.fuente, url: (r) => r.url }, { f: (r) => r.nota }]);
  });
})();
