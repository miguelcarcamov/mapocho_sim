// Pestañas Análisis, Tiempo, Vida acuática y Fuentes
(() => {
  const L = window.LB, { nf, fv, tm, fD, fDH, COL, GRIS, PT, PAR, uni, MES, ST } = L;
  const pct = (v) => v == null ? '—' : nf(v, 0) + ' %';
  const pv = (p) => p < 0.001 ? '< 0,001' : nf(p, 3);
  const sig = (x) => x == null ? '—' : x === 0 ? '0' : Number(x.toPrecision(2)).toLocaleString('es-CL', { maximumFractionDigits: 6 });

  // ---------- Análisis 1: excedencia de umbrales
  dash.draw('a-exc', (tb) => {
    const D = L.need(tb, 'excedencias'); if (!D) return;
    L.tabla(tb, D[0].filter((r) => r.param === ST.epar), [
      { f: (r) => r.lugar }, { f: (r) => r.umbral }, { f: (r) => typeof r.limite === 'number' ? fv(r.limite) : String(r.limite).replace(/\./g, ',').replace('–', ' a '), num: true }, { f: (r) => nf(r.n, 0), num: true },
      { f: (r) => pct(r.pct_fuera), num: true, bar: (r) => r.pct_fuera / 100 }, { f: (r) => r.n_previo ? pct(r.pct_fuera_previo) + ' de ' + r.n_previo : '—', num: true }, { f: (r) => r.veces_sobre == null ? '—' : nf(r.veces_sobre, r.veces_sobre < 10 ? 1 : 0), num: true }, { f: (r) => r.estado }], (r) => r.clave);
  });

  // ---------- Análisis 2: todos los parámetros SMA, evento frente a los meses previos
  dash.draw('a-otros', (el) => {
    const D = L.need(el, 'parametros_sma'); if (!D) return;
    const rows = D[0].filter((r) => r.punto === ST.opt && r.unidad === 'mg/L' && !/Disuelt/.test(r.nombre)).sort((a, b) => b.veces_max - a.veces_max).slice(0, 16);
    const f = L.frame(el, { h: 30 + rows.length * 24, m: { l: 150, r: 64, t: 22, b: 8 }, label: 'Máximo del derrame dividido por la mediana previa, por parámetro' });
    const x = d3.scaleLog().domain([1, d3.max(rows, (r) => r.veces_max) * 1.3]).range([0, f.w]).clamp(true);
    const y = d3.scaleBand().domain(rows.map((r) => r.nombre)).range([0, f.h]).padding(0.25);
    f.svg.append('text').attr('class', 'lb-lab').attr('x', 4).attr('y', 13).text('Máximo dividido por la mediana previa (escala logarítmica)');
    const g = f.g.selectAll(null).data(rows).join('g').attr('transform', (r) => 'translate(0,' + y(r.nombre) + ')');
    g.append('text').attr('class', 'lb-cat').attr('x', -8).attr('y', y.bandwidth() / 2).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.nombre.replace(' Total', ''));
    g.append('rect').attr('height', y.bandwidth()).attr('width', (r) => Math.max(2, x(r.veces_max))).attr('rx', 3).style('fill', COL[0]).style('opacity', (r) => r.pct_bajo_deteccion_previo > 50 ? 0.4 : 1);
    g.append('text').attr('class', 'lb-val').attr('x', (r) => x(r.veces_max) + 6).attr('y', y.bandwidth() / 2).attr('dy', '0.35em').text((r) => nf(r.veces_max, r.veces_max < 10 ? 1 : 0) + ' ×');
    g.append('rect').attr('x', -150).attr('width', f.W).attr('height', y.bandwidth()).attr('fill', 'transparent')
      .on('pointermove', (ev, r) => L.showTip(f, d3.pointer(ev, f.g.node())[0], y(r.nombre), [r.nombre, ['máximo del derrame', fv(r.maximo_evento) + ' mg/L'], ['mediana previa (' + r.n_previo + ' muestras)', fv(r.mediana_previa) + ' mg/L'], ['de las muestras previas bajo el límite de detección', pct(r.pct_bajo_deteccion_previo)]]))
      .on('pointerleave', () => L.hideTip(f));
    L.legend(f, [{ n: 'Detectado antes del derrame', c: COL[0] }, { n: 'Casi siempre por debajo del límite de detección antes del derrame', c: 'color-mix(in srgb, ' + COL[0] + ' 40%, transparent)' }]);
  });

  // ---------- Banda del modelo frente a lo medido (Análisis 3 y escala de días)
  function banda(el, punto, par, conMed) {
    const D = L.need(el, 'simulacion', 'mediciones'); if (!D) return;
    const s = D[0].filter((r) => r.punto === punto && r.param === par).map((r) => ({ x: tm(r.t), m: +r.mejor, lo: +r.p05, hi: +r.p95 }));
    const o = conMed ? D[1].filter((r) => r.punto === punto && r.param === par).map((r) => ({ x: tm(r.t), v: +r.valor })).filter((r) => r.x >= s[0].x) : [];
    const f = L.frame(el, { h: 300, label: PAR[par] + ' simulado' + (conMed ? ' y medido' : '') + ' en el punto elegido' });
    const x = d3.scaleTime().domain([s[0].x, d3.max([s[s.length - 1].x].concat(o.map((r) => r.x)))]).range([0, f.w]);
    // En Los Almendros se agrega el manganeso estimado con la conductividad que mide la DGA.
    const ce = punto === 'DGA-LA' && par === 'mn' ? L.need(el, 'dga_mn')[0].map((r) => ({ x: tm(r.t), v: +r.mn_est, lo: r.mn_lo, hi: r.mn_hi })) : [];
    const y = L.yscale(f, s.map((r) => r.lo).concat(s.map((r) => r.hi), s.map((r) => r.m), o.map((r) => r.v), ce.map((r) => r.v)), true);
    L.axes(f, x, y, { log: true, xf: fD, ylab: PAR[par] + ' (mg/L), escala logarítmica' });
    f.g.append('path').attr('class', 'lb-area').style('fill', COL[2]).attr('d', d3.area().x((r) => x(r.x)).y0((r) => y(r.lo)).y1((r) => y(r.hi))(s));
    f.g.append('path').attr('class', 'lb-line').style('stroke', COL[2]).attr('d', d3.line().x((r) => x(r.x)).y((r) => y(r.m))(s));
    f.g.selectAll(null).data(o).join('circle').attr('class', 'lb-pt').attr('r', 3).attr('cx', (r) => x(r.x)).attr('cy', (r) => y(r.v)).style('fill', COL[1]);
    f.g.selectAll(null).data(ce).join('circle').attr('r', 1.9).attr('cx', (r) => x(r.x)).attr('cy', (r) => y(r.v)).style('fill', COL[3]);
    const pts = s.map((r) => ({ x: r.x, rows: [fDH(r.x), ['mediana', fv(r.m) + ' mg/L', COL[2]], [par === 'so4' ? window.LBcifras.texto('intervalo de las {{cal_m}} simulaciones del conjunto') : 'rango probable, con el error del modelo', fv(r.lo) + ' a ' + fv(r.hi)]] }))
      .concat(o.map((r) => ({ x: r.x, rows: [fDH(r.x), ['medido', fv(r.v) + ' mg/L', COL[1]]] })))
      .concat(ce.map((r) => ({ x: r.x, rows: [fDH(r.x), ['estimado con la conductividad', fv(r.v) + ' mg/L', COL[3]], ['rango de la estimación', fv(r.lo) + ' a ' + fv(r.hi)]] })));
    L.hover(f, x, pts);
    L.legend(f, [{ n: window.LBcifras.texto('Mediana de las {{cal_m}} simulaciones'), c: COL[2] }, { n: par === 'so4' ? 'Intervalo entre los percentiles 5 y 95' : 'Rango probable, con el error del modelo', c: COL[2], band: 1 }].concat(conMed ? [{ n: 'Mediciones entregadas a la SMA', c: COL[1], dot: 1 }] : [], ce.length ? [{ n: 'Estimación con la conductividad de la DGA', c: COL[3], dot: 1 }] : []));
  }
  dash.draw('a-sim', (el) => banda(el, ST.spt, ST.spar, true));
  dash.draw('t-dias', (el) => banda(el, ST.dpt, ST.dpar, false));
  dash.draw('a-aj', (tb) => {
    const D = L.need(tb, 'ajuste'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.lugar }, { f: (r) => PAR[r.param] }, { f: (r) => nf(r.n, 0), num: true }, { f: (r) => pct(r.pct_en_banda), num: true, bar: (r) => r.pct_en_banda / 100 },
      { f: (r) => nf(r.factor_error, 1) + ' ×', num: true }, { f: (r) => nf(r.sesgo_factor, 2), num: true }, { f: (r) => r.entra_al_puntaje ? 'sí' : 'no' }], (r) => r.punto + ',' + r.param);
  });

  // ---------- Análisis 4: máximo de Mn a lo largo del río
  dash.draw('a-perfil', (el) => {
    const D = L.need(el, 'perfil', 'prensa'); if (!D) return;
    const s = D[0].slice().sort((a, b) => a.km - b.km), pr = D[1].filter((r) => r.km != null && r.mn != null);
    const f = L.frame(el, { h: 320, label: 'Manganeso máximo simulado y medido según la distancia a la descarga' });
    const x = d3.scaleLinear().domain([0, d3.max(s, (r) => r.km) * 1.02]).range([0, f.w]);
    const y = L.yscale(f, s.map((r) => r.max_p05).concat(s.map((r) => r.max_p95), s.map((r) => r.max_mejor), s.map((r) => r.medido_max), pr.map((r) => r.mn)), true);
    L.axes(f, x, y, { log: true, xf: (v) => v + ' km', ylab: 'Mn máximo (mg/L), escala logarítmica' });
    const fin = d3.max(s.filter((r) => r.con_mediciones), (r) => r.km);
    f.g.append('rect').attr('class', 'lb-zona').attr('x', x(fin)).attr('width', f.w - x(fin)).attr('height', f.h);
    f.g.append('text').attr('class', 'lb-reft').attr('x', x(fin) + 6).attr('y', 12).text('fin del tramo con muestras');
    f.g.append('path').attr('class', 'lb-area').style('fill', COL[2]).attr('d', d3.area().x((r) => x(r.km)).y0((r) => y(Math.min(r.max_p05, r.max_mejor))).y1((r) => y(Math.max(r.max_p95, r.max_mejor)))(s));
    f.g.append('path').attr('class', 'lb-line').style('stroke', COL[2]).attr('d', d3.line().x((r) => x(r.km)).y((r) => y(r.max_mejor))(s));
    f.g.selectAll(null).data(s.filter((r) => r.medido_max != null)).join('circle').attr('class', 'lb-pt').attr('r', 4).attr('cx', (r) => x(r.km)).attr('cy', (r) => y(r.medido_max)).style('fill', COL[1]);
    f.g.selectAll(null).data(pr).join('rect').attr('class', 'lb-pt').attr('width', 7).attr('height', 7).attr('x', (r) => x(r.km) - 3.5).attr('y', (r) => y(r.mn) - 3.5).attr('transform', (r) => 'rotate(45,' + x(r.km) + ',' + y(r.mn) + ')').style('fill', COL[3]);
    L.hover(f, x, s.map((r) => ({ x: r.km, rows: [r.lugar + ', km ' + nf(r.km, 0), ['máximo simulado', fv(r.max_mejor) + ' mg/L', COL[2]], ['intervalo de las simulaciones', fv(r.max_p05) + ' a ' + fv(r.max_p95)], ['máximo informado a la SMA', r.medido_max == null ? 'sin mediciones' : fv(r.medido_max) + ' mg/L', COL[1]], ['horas hasta la llegada del primer pulso', r.horas_llegada == null ? '—' : nf(r.horas_llegada, 0)]] }))
      .concat(pr.map((r) => ({ x: r.km, rows: [r.lugar, ['dato de prensa, ' + r.fecha.slice(8) + '-' + r.fecha.slice(5, 7), fv(r.mn) + ' mg/L', COL[3]]] }))));
    L.legend(f, [{ n: 'Máximo simulado', c: COL[2] }, { n: 'Intervalo de las simulaciones', c: COL[2], band: 1 }, { n: 'Máximo informado a la SMA', c: COL[1], dot: 1 }, { n: 'Dato de prensa', c: COL[3], dot: 1 }]);
  });

  // ---------- Análisis 5: manganeso acumulado en la desembocadura
  dash.draw('a-mar', (el) => {
    const D = L.need(el, 'mar'); if (!D) return;
    const s = D[0].map((r) => ({ x: tm(r.t), m: +r.mejor, lo: +r.p05, hi: +r.p95, sp: +r.sin_perdida }));
    const f = L.frame(el, { h: 280, label: 'Toneladas de manganeso acumuladas en la desembocadura del Maipo según el modelo' });
    const x = d3.scaleTime().domain(d3.extent(s, (r) => r.x)).range([0, f.w]);
    const y = L.yscale(f, [0].concat(s.map((r) => r.hi), s.map((r) => r.sp)), false, 0);
    L.axes(f, x, y, { xf: fD, ylab: 'Mn acumulado en el mar (toneladas)' });
    f.g.append('path').attr('class', 'lb-area').style('fill', COL[2]).attr('d', d3.area().x((r) => x(r.x)).y0((r) => y(r.lo)).y1((r) => y(r.hi))(s));
    f.g.append('path').attr('class', 'lb-line').style('stroke', COL[2]).attr('d', d3.line().x((r) => x(r.x)).y((r) => y(r.m))(s));
    f.g.append('path').attr('class', 'lb-line lb-dash').style('stroke', GRIS).attr('d', d3.line().x((r) => x(r.x)).y((r) => y(r.sp))(s));
    L.hover(f, x, s.map((r) => ({ x: r.x, rows: [fDH(r.x), ['mediana', nf(r.m, 1) + ' t', COL[2]], ['intervalo de las simulaciones', nf(r.lo, 1) + ' a ' + nf(r.hi, 1) + ' t'], ['si el río no retuviera nada', nf(r.sp, 0) + ' t', GRIS]] })));
    L.legend(f, [{ n: 'Mediana', c: COL[2] }, { n: 'Rango entre el 5 % y el 95 %', c: COL[2], band: 1 }, { n: 'Si el río no retuviera manganeso', c: GRIS }]);
  });

  // ---------- Tiempo, escala de meses: proyección de la cola tras el cierre
  dash.draw('t-meses', (el) => {
    const D = L.need(el, 'recuperacion', 'mediciones', 'vida_ssd', 'simulacion'); if (!D) return;
    const r = D[0].find((q) => q.punto === ST.mpt); if (!r) return;
    const vm = { ajuste: r.vida_media_d, rapido: r.vida_media_rapida_d, modelo: r.vida_media_modelo_d, lento: r.vida_media_modelo_hi_d }[ST.mritmo];
    const meses = +ST.mhz, k = Math.log(2) / vm, t0 = tm(r.inicio), fin = d3.timeDay.offset(t0, meses * 30.4);
    const ult = D[1].filter(q=>q.punto===r.punto && q.param==='mn').sort((a,b)=>b.t.localeCompare(a.t))[0];
    const resumen=(es,en,pt)=>({en,pt})[document.querySelector('#idioma').value]||es;
    const medida=ult?PT[r.punto].n+' · '+ult.t.slice(8,10)+'/12 '+ult.t.slice(11,16)+' · '+resumen('Mn total medido','Measured total Mn','Mn total medido')+' '+nf(+ult.valor,2)+' mg/L. ':'';
    document.querySelector('#last-sample').textContent=medida+resumen('La proyección parte del valor simulado','The projection starts from the simulated value','A projeção parte do valor simulado')+' ('+(f=>f.slice(8,10)+'/'+f.slice(5,7)+' '+f.slice(11,16))(window.__DATOS.cortes[0].fin_mapa)+') '+nf(r.mn_inicial,3)+' mg/L ('+nf(r.mn_inicial_lo,3)+' – '+nf(r.mn_inicial_hi,3)+' mg/L).';
    const curva = d3.range(0, meses * 30.4 + 0.5, 0.5).map((d) => ({ x: d3.timeHour.offset(t0, d * 24), v: r.fondo_previo + r.exceso_inicial * Math.exp(-k * d), lo: r.fondo_previo + r.exceso_lo * Math.exp(-k * d), hi: r.fondo_previo + r.exceso_hi * Math.exp(-k * d) }));
    const paso19 = D[3].filter((q) => q.punto === ST.mpt && q.param === 'mn' && q.t >= '2026-12-18T12:00' && q.t <= r.inicio).map((q) => ({ x: tm(q.t), v: +q.mejor }));
    const o = D[1].filter((q) => q.punto === ST.mpt && q.param === 'mn').map((q) => ({ x: tm(q.t), v: +q.valor })).filter((q) => q.x >= tm('2026-12-06T00:00'));
    const uL = D[2].find((q) => q.exposicion === 'largo').umbral_ccme, uC = D[2].find((q) => q.exposicion === 'corto').umbral_ccme;
    const f = L.frame(el, { h: 320, label: 'Proyección del manganeso si no hubiera nuevas descargas, en el punto y con el ritmo elegidos' });
    const x = d3.scaleTime().domain([tm('2026-12-06T00:00'), fin]).range([0, f.w]);
    const y = L.yscale(f, curva.map((q) => q.v).concat(curva.map((q) => q.hi), paso19.map((q) => q.v), o.map((q) => q.v), [uL, uC, r.fondo_previo]), true);
    L.axes(f, null, y, { log: true, ylab: 'Mn total (mg/L), escala logarítmica' });
    const paso = meses <= 2 ? d3.timeWeek.every(1) : d3.timeMonth.every(Math.ceil(meses / Math.max(2, Math.floor(f.w / 90))));
    f.g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + f.h + ')').call(d3.axisBottom(x).tickSizeOuter(0).ticks(paso).tickFormat(meses <= 2 ? fD : (d) => MES[d.getMonth()] + ' ' + d.getFullYear()));
    L.refline(f, y, uC, 'Exposición breve · ' + fv(uC), 'lb-lim');
    L.refline(f, y, uL, 'Exposición prolongada · ' + fv(uL), 'lb-lim', true);
    L.refline(f, y, r.fondo_previo, 'nivel previo al evento: ' + fv(r.fondo_previo));
    f.g.append('path').attr('class', 'lb-area').style('fill', COL[0]).attr('d', d3.area().x((q) => x(q.x)).y0((q) => y(q.lo)).y1((q) => y(q.hi))(curva));
    f.g.append('path').attr('class', 'lb-line').style('stroke', COL[2]).attr('d', d3.line().x((q) => x(q.x)).y((q) => y(q.v))(paso19));
    f.g.append('path').attr('class', 'lb-line lb-dash').style('stroke', COL[0]).attr('d', d3.line().x((q) => x(q.x)).y((q) => y(q.v))(curva));
    f.g.selectAll(null).data(o).join('circle').attr('class', 'lb-pt').attr('r', 3).attr('cx', (q) => x(q.x)).attr('cy', (q) => y(q.v)).style('fill', COL[1]);
    const plazo = (ex) => ex <= 0.2 * r.fondo_previo ? 0 : Math.log(ex / (0.2 * r.fondo_previo)) / k;
    f.g.append('text').attr('class', 'lb-note').attr('x', f.w).attr('y', 10).attr('text-anchor', 'end').text('En ' + nf(Math.ceil(plazo(r.exceso_inicial)), 0) + ' días quedaría un 20 % por encima del nivel previo. Rango de ' + nf(plazo(r.exceso_lo), 0) + ' a ' + nf(plazo(r.exceso_hi), 0) + ' días');
    L.hover(f, x, curva.filter((q, i) => i % 4 === 0).map((q) => ({ x: q.x, rows: [fD(q.x) + '-' + q.x.getFullYear(), ['proyección', fv(q.v) + ' mg/L', COL[0]], ['rango de la proyección', fv(q.lo) + ' a ' + fv(q.hi)]] })).concat(paso19.map((q) => ({ x: q.x, rows: [fDH(q.x), ['simulado', fv(q.v) + ' mg/L', COL[2]]] }))).concat(o.map((q) => ({ x: q.x, rows: [fDH(q.x), ['medido', fv(q.v) + ' mg/L', COL[1]]] }))));
    L.legend(f, [{ n: 'Proyección sin nuevos vertidos', c: COL[0] }, { n: 'Rango según el punto de partida', c: COL[0], band: 1 }, { n: 'Paso de la última descarga según el modelo', c: COL[2] }, { n: 'Mediciones entregadas a la SMA', c: COL[1], dot: 1 }]);
  });
  dash.draw('t-rec', (tb) => {
    const D = L.need(tb, 'recuperacion'); if (!D) return;
    // Encabezados con la fecha de cada columna, tomada de los datos. Si los puntos no comparten el día, cada celda lleva el suyo.
    const dia = (t) => +t.slice(8, 10) + ' ' + (t.slice(5, 7) === '11' ? 'nov.' : 'dic.'), th = (k) => tb.closest('table').querySelector(`th[data-field="${k}"]`);
    const comun = (k) => new Set(D[0].map((r) => r[k] && r[k].slice(0, 10))).size === 1;
    const col = (k, v, titulo) => { const uno = comun(k); th(v).textContent = titulo + (uno ? ', ' + dia(D[0][0][k]) : '') + ' (mg/L)'; return { f: (r) => r[v] == null ? '—' : nf(r[v], 2) + (uno ? '' : ' · ' + dia(r[k])), num: true }; };
    th('mn_inicial').textContent = 'Simulado, ' + dia(D[0][0].inicio) + ' (mg/L)';
    L.tabla(tb, D[0], [{ f: (r) => r.lugar }, col('muestra_cese', 'mn_cese', 'Al cese'), col('muestra_ult', 'mn_ult', 'Última muestra'), { f:r=>nf(r.mn_inicial,2)+' ('+nf(r.mn_inicial_lo,2)+' a '+nf(r.mn_inicial_hi,2)+')',num:true }, { f: (r) => nf(r.n, 0), num: true }, { f: (r) => fv(r.fondo_previo), num: true }, { f: (r) => nf(r.vida_media_d, 1), num: true }, { f: (r) => nf(r.vida_media_rapida_d, 1), num: true },
      { f: (r) => r.vida_media_lenta_d == null ? 'Podría no disminuir' : nf(r.vida_media_lenta_d, 1) }, { f: (r) => nf(r.p_valor, 2), num: true }, { f: (r) => nf(r.vida_media_modelo_d, 1) + ' (' + nf(r.vida_media_modelo_lo_d, 1) + ' a ' + nf(r.vida_media_modelo_hi_d, 1) + ')', num: true }], (r) => r.punto);
  });

  // ---------- Tiempo, escala de años: tendencia y ciclo anual
  dash.draw('t-est', (sel) => {
    const D = L.need(sel, 'dga_tendencia'); if (!D) return;
    L.opciones(sel, D[0].filter((r) => r.param === ST.tpar).map((r) => [r.estacion, r.nombre]).sort((a, b) => a[1].localeCompare(b[1])), 'estT');
  });
  dash.draw('t-anios', (el) => {
    const D = L.need(el, 'dga_anual', 'dga_tendencia'); if (!D) return;
    const rows = D[0].filter((r) => r.param === ST.tpar && r.estacion === ST.estT).sort((a, b) => a.anio - b.anio), t = D[1].find((r) => r.param === ST.tpar && r.estacion === ST.estT);
    if (!rows.length || !t) { el.textContent = 'Faltan años de mediciones para estimar la tendencia en esta estación.'; return; }
    const hz = +ST.thz, yr = (a) => { const v = t.intercepto + t.pendiente_anual * a; return ST.tpar === 'ph' ? v : Math.max(0, v); }, a0 = rows[0].anio, a1 = rows[rows.length - 1].anio;
    const f = L.frame(el, { h: 300, label: 'Mediana anual, tendencia y su prolongación en la estación elegida' });
    const x = d3.scaleLinear().domain([a0 - 1, a1 + hz + 1]).range([0, f.w]);
    const y = L.yscale(f, rows.map((r) => +r.mediana).concat([yr(a0), yr(a1 + hz)]), false);
    L.axes(f, x, y, { xf: d3.format('d'), ylab: 'Mediana de cada año' + (uni(ST.tpar) ? ' (' + uni(ST.tpar) + ')' : '') });
    f.g.selectAll(null).data(rows).join('circle').attr('class', 'lb-pt').attr('r', 3).attr('cx', (r) => x(r.anio)).attr('cy', (r) => y(+r.mediana)).style('fill', COL[2]);
    f.g.append('line').attr('class', 'lb-line').style('stroke', COL[0]).attr('x1', x(a0)).attr('x2', x(a1)).attr('y1', y(yr(a0))).attr('y2', y(yr(a1)));
    if (hz > 0) f.g.append('line').attr('class', 'lb-line lb-dash').style('stroke', COL[0]).attr('x1', x(a1)).attr('x2', x(a1 + hz)).attr('y1', y(yr(a1))).attr('y2', y(yr(a1 + hz)));
    f.g.append('text').attr('class', 'lb-note').attr('x', f.w).attr('y', 10).attr('text-anchor', 'end').text('Tendencia: ' + t.lectura + ' (' + sig(t.pendiente_decada) + ' por década, p ' + (t.p_valor < 0.001 ? '' : '= ') + pv(t.p_valor) + ')');
    L.hover(f, x, rows.map((r) => ({ x: r.anio, rows: [String(r.anio), ['mediana del año', fv(+r.mediana), COL[2]], ['tendencia', fv(yr(r.anio)), COL[0]], ['muestras', String(r.n)]] })));
    L.legend(f, [{ n: 'Mediana de cada año', c: COL[2], dot: 1 }, { n: 'Tendencia de Theil–Sen y proyección en línea discontinua', c: COL[0] }]);
  });
  dash.draw('t-clima', (el) => {
    const D = L.need(el, 'dga_clima'); if (!D) return;
    const rows = D[0].filter((r) => r.param === ST.tpar && r.estacion === ST.estT).sort((a, b) => a.mes - b.mes);
    if (!rows.length) { el.textContent = 'Sin mediciones suficientes por mes.'; return; }
    const f = L.frame(el, { h: 240, label: 'Mediana y rango habitual por mes del año en la estación elegida' });
    const x = d3.scalePoint().domain(d3.range(1, 13)).range([0, f.w]).padding(0.4);
    const y = L.yscale(f, rows.map((r) => +r.p10).concat(rows.map((r) => +r.p90)), false);
    L.axes(f, null, y, { ylab: 'Mediana mensual e intervalo entre los percentiles 10 y 90' });
    f.g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + f.h + ')').call(d3.axisBottom(x).tickSizeOuter(0).tickFormat((m) => MES[m - 1]));
    const g = f.g.selectAll(null).data(rows).join('g').attr('transform', (r) => 'translate(' + x(r.mes) + ',0)');
    g.append('line').attr('class', 'lb-whisk').style('stroke', COL[2]).attr('y1', (r) => y(+r.p10)).attr('y2', (r) => y(+r.p90));
    g.append('circle').attr('class', 'lb-pt').attr('r', 4).attr('cy', (r) => y(+r.p50)).style('fill', COL[2]);
    g.append('rect').attr('x', -14).attr('width', 28).attr('height', f.h).attr('fill', 'transparent')
      .on('pointermove', (ev, r) => L.showTip(f, x(r.mes), d3.pointer(ev, f.g.node())[1], [MES[r.mes - 1] + ', ' + r.n + ' muestras', ['mediana', fv(+r.p50), COL[2]], ['rango habitual', fv(+r.p10) + ' a ' + fv(+r.p90)]]))
      .on('pointerleave', () => L.hideTip(f));
  });
  dash.draw('t-tend', (tb) => {
    const D = L.need(tb, 'dga_tendencia'); if (!D) return;
    L.tabla(tb, D[0].filter((r) => r.param === ST.tpar).sort((a, b) => a.nombre.localeCompare(b.nombre)), [{ f: (r) => r.nombre }, { f: (r) => r.desde + ' a ' + r.hasta }, { f: (r) => nf(r.n_anios, 0), num: true }, { f: (r) => fv(r.mediana_total), num: true },
      { f: (r) => sig(r.pendiente_decada) + ' (' + sig(r.pend_lo) + ' a ' + sig(r.pend_hi) + ')', num: true }, { f: (r) => pv(r.p_valor), num: true }, { f: (r) => r.lectura }], (r) => r.clave);
  });

  // ---------- Vida acuática
  dash.draw('vi-ssd', (el) => {
    const D = L.need(el, 'vida_ensayos', 'vida_ssd', 'vida_modelos'); if (!D) return;
    const ex = ST.vexp, e = D[0].filter((r) => r.exposicion === ex).sort((a, b) => a.mg_L - b.mg_L), fits = D[1].filter((r) => r.exposicion === ex);
    const coc = D[2].find((r) => r.punto === ST.vpt && r.indicador === (ex === 'corto' ? 'cociente_corto_max' : 'cociente_largo_medio')), um = fits[0].umbral_ccme, conc = coc ? coc.valor * um : null;
    const f = L.frame(el, { h: 330, label: 'Curva de sensibilidad de especies al manganeso y concentración en el punto elegido' });
    const x = d3.scaleLog().domain([Math.min(um, e[0].mg_L) / 3, Math.max(conc || 0, e[e.length - 1].mg_L) * 2]).range([0, f.w]);
    const y = d3.scaleLinear().domain([0, 100]).range([f.h, 0]);
    L.axes(f, null, y, { ylab: '% de especies potencialmente afectadas' });
    const d = x.domain();
    f.g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + f.h + ')').call(d3.axisBottom(x).tickSizeOuter(0).tickValues(d3.range(Math.ceil(Math.log10(d[0])), Math.floor(Math.log10(d[1])) + 1).map((p) => Math.pow(10, p))).tickFormat((v) => fv(v) + ' mg/L'));
    const erf = (z) => { const t = 1 / (1 + 0.3275911 * Math.abs(z)), yv = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z); return z >= 0 ? yv : -yv; };
    const cdf = { lognormal: (c, m) => 0.5 * (1 + erf((Math.log10(c) - m.centro_log10) / (m.escala_log10 * Math.SQRT2))), loglogistico: (c, m) => 1 / (1 + Math.exp(-(Math.log10(c) - m.centro_log10) / m.escala_log10)) };
    const xs = d3.range(0, 1.001, 0.01).map((t) => d[0] * Math.pow(d[1] / d[0], t));
    fits.forEach((m, i) => f.g.append('path').attr('class', 'lb-line' + (i ? ' lb-dash' : '')).style('stroke', COL[i ? 3 : 0]).attr('d', d3.line().x((c) => x(c)).y((c) => y(100 * cdf[m.modelo](c, m)))(xs)));
    f.g.selectAll(null).data(e).join('circle').attr('class', 'lb-pt').attr('r', 4).attr('cx', (r) => x(r.mg_L)).attr('cy', (r, i) => y(100 * (i + 0.5) / e.length)).style('fill', (r) => /vive|género/.test(r.presencia) ? COL[2] : GRIS);
    [[um, 'umbral CCME', 'lb-lim'], [conc, ex === 'corto' ? 'máximo medido' : 'promedio estimado', 'lb-med']].forEach((v) => { if (v[0] == null) return; f.g.append('line').attr('class', 'lb-ref ' + v[2]).attr('x1', x(v[0])).attr('x2', x(v[0])).attr('y1', 0).attr('y2', f.h); f.g.append('text').attr('class', 'lb-reft').attr('x', x(v[0]) - 4).attr('y', v[2] === 'lb-med' ? 24 : 10).attr('text-anchor', 'end').text(v[1] + ': ' + fv(v[0])); });
    L.hover(f, x, e.map((r, i) => ({ x: r.mg_L, rows: [r.comun + ' (' + r.especie + ')', [r.efecto + ', ' + r.duracion, fv(r.mg_L) + ' mg/L', COL[2]], [r.presencia, '']] })));
    L.legend(f, [{ n: 'Curva lognormal', c: COL[0] }, { n: 'Curva loglogística (guiones)', c: COL[3] }, { n: 'Especie o género presente en la cuenca o en Chile', c: COL[2], dot: 1 }, { n: 'Especie de laboratorio, ausente o sin verificar', c: GRIS, dot: 1 }]);
  });
  dash.draw('vi-paf', (el) => {
    const D = L.need(el, 'vida_serie'); if (!D) return;
    const s = D[0].filter((r) => r.punto === ST.vpt).map((r) => ({ x: tm(r.t), a: +r['paf_' + ST.vexp + '_lognormal'], b: +r['paf_' + ST.vexp + '_loglogistico'], mn: +r.mn_disuelto_est, med: r.disuelto_medido })).sort((p, q) => p.x - q.x);
    const f = L.frame(el, { h: 260, label: 'Porcentaje de especies potencialmente afectadas en cada muestra, según dos curvas' });
    const x = d3.scaleTime().domain(d3.extent(s, (r) => r.x)).range([0, f.w]), y = d3.scaleLinear().domain([0, 100]).range([f.h, 0]);
    L.axes(f, x, y, { xf: fD, ylab: '% de especies potencialmente afectadas en cada muestra' });
    f.g.append('path').attr('class', 'lb-line').style('stroke', COL[0]).attr('d', d3.line().x((r) => x(r.x)).y((r) => y(r.a))(s));
    f.g.append('path').attr('class', 'lb-line lb-dash').style('stroke', COL[3]).attr('d', d3.line().x((r) => x(r.x)).y((r) => y(r.b))(s));
    L.hover(f, x, s.map((r) => ({ x: r.x, rows: [fDH(r.x), ['curva lognormal', pct(r.a), COL[0]], ['curva loglogística', pct(r.b), COL[3]], [r.med ? 'Mn disuelto medido' : 'Mn disuelto estimado', fv(r.mn) + ' mg/L']] })));
    L.legend(f, [{ n: 'Curva lognormal', c: COL[0] }, { n: 'Curva loglogística (guiones)', c: COL[3] }]);
  });
  dash.draw('vi-mod', (tb) => {
    const D = L.need(tb, 'vida_modelos'); if (!D) return;
    const ind = []; D[0].forEach((r) => { if (!ind.some((q) => q.indicador === r.indicador)) ind.push(r); });
    const val = (i, p) => { const r = D[0].find((q) => q.indicador === i.indicador && q.punto === p); return r && r.valor != null ? nf(r.valor, r.valor < 10 ? 1 : 0) : '—'; };
    L.tabla(tb, ind, [{ f: (r) => r.modelo }, { f: (r) => r.lectura }, { f: (r) => r.unidad }].concat(['SF-VTO', 'SF-PMS', 'SF-AYL', 'RM-LA'].map((p) => ({ f: (r) => val(r, p), num: true }))));
  });
  dash.draw('vi-ssdt', (tb) => {
    const D = L.need(tb, 'vida_ssd'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.exposicion === 'corto' ? 'Breve (efectos agudos)' : 'Prolongada' }, { f: (r) => r.modelo === 'lognormal' ? 'Lognormal' : 'Loglogística' }, { f: (r) => nf(r.n_especies, 0), num: true },
      { f: (r) => fv(r.hc5) + ' (' + fv(r.hc5_lo) + ' a ' + fv(r.hc5_hi) + ')', num: true }, { f: (r) => fv(r.umbral_ccme), num: true }, { f: (r) => nf(r.ks_p, 2), num: true }], (r) => r.clave);
  });
  dash.draw('vi-ens', (tb) => {
    const D = L.need(tb, 'vida_ensayos'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.exposicion === 'corto' ? 'Corta' : 'Larga' }, { f: (r) => r.comun }, { f: (r) => r.especie }, { f: (r) => r.efecto + ', ' + r.duracion }, { f: (r) => fv(r.mg_L), num: true }, { f: (r) => r.presencia }]);
  });

  // ---------- Fuentes y método
  dash.draw('f-fuentes', (tb) => {
    const D = L.need(tb, 'fuentes'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.fuente, url: (r) => r.url }, { f: (r) => r.aporta }, { f: (r) => r.periodo }, { f: (r) => r.registros == null ? '—' : nf(r.registros, 0), num: true }, { f: (r) => r.tipo }, { f: (r) => r.consultado.split('-').reverse().join('-') }]);
  });
  dash.draw('f-docs', (tb) => {
    const D = L.need(tb, 'documentos_sma'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => String(r.n), num: true }, { f: (r) => r.nombre, url: (r) => r.url }, { f: (r) => r.tipo }, { f: (r) => r.fecha }], (r) => r.n);
  });
  dash.draw('f-umb', (tb) => {
    const D = L.need(tb, 'umbrales'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => PAR[r.param] || r.param }, { f: (r) => r.referencia }, { f: (r) => typeof r.limite === 'number' ? fv(r.limite) : String(r.limite).replace(/\./g, ','), num: true }, { f: (r) => r.que_es }, { f: (r) => r.estado }]);
  });
  // ---------- Posterior de nautilus: cuánto acotan los datos cada parámetro, frente al prior y a otra corrida
  // (mismos datos, otro prior). Densidad por tramo del rango a priori; en log10 si el prior es log-uniforme.
  const etiquetaCorrida = (e, ref) => e.referencia ? 'Calibración usada'
    : (e.q_sf_min !== ref.q_sf_min || e.q_sf_max !== ref.q_sf_max) ? 'Caudal del San Francisco acotado a ' + fv(e.q_sf_min) + '–' + fv(e.q_sf_max) + ' m³/s' : e.corrida;
  dash.draw('f-post', (el) => {
    const D = L.need(el, 'posterior', 'evidencia'); if (!D) return;
    const rows = D[0], ev = D[1].slice().sort((a, b) => b.referencia - a.referencia), ref = ev[0];
    const color = new Map(ev.map((e, i) => [e.corrida, COL[i === 0 ? 0 : i]]));
    const pars = [...new Set(rows.map((r) => r.parametro))];
    const W0 = el.clientWidth || 900, cols = W0 > 860 ? 4 : W0 > 560 ? 3 : W0 > 480 ? 2 : 1, ch = cols === 1 ? 92 : 104;
    const f = L.frame(el, { h: Math.ceil(pars.length / cols) * ch + 8, m: { t: 6, r: 6, b: 2, l: 6 }, label: 'Distribución posterior de cada parámetro según nautilus, frente al rango a priori' });
    const cw = f.w / cols, pad = { l: 14, r: cols === 1 ? 30 : 18, t: 24, b: 20 };
    pars.forEach((k, n) => {
      const R = rows.filter((r) => r.parametro === k), lg = R[0].log;
      const g = f.g.append('g').attr('transform', 'translate(' + (n % cols) * cw + ',' + Math.floor(n / cols) * ch + ')');
      const w = cw - pad.l - pad.r, h = ch - pad.t - pad.b;
      const x = (lg ? d3.scaleLog() : d3.scaleLinear()).domain([d3.min(R, (r) => r.x0), d3.max(R, (r) => r.x1)]).range([pad.l, pad.l + w]);
      const y = d3.scaleLinear().domain([0, d3.max(R, (r) => Math.max(r.densidad, r.prior)) * 1.08]).range([pad.t + h, pad.t]);
      // el nombre completo queda en el texto (así lo traduce idiomas.js); el svg interior lo recorta al ancho del panel
      g.append('svg').attr('width', w + pad.r - 6).attr('height', 20).style('overflow', 'hidden').append('text').attr('class', 'lb-lab').attr('x', pad.l).attr('y', 14).text(R[0].nombre)
        .append('title').text(R[0].nombre);
      // en escala log, solo potencias de 10 (y los extremos si no cabe ninguna), para que no se monten las cifras
      const [d0, d1] = x.domain(), pot = d3.range(Math.ceil(Math.log10(d0) - 1e-9), Math.floor(Math.log10(d1) + 1e-9) + 1).map((e) => 10 ** e);
      const marcas = lg ? (pot.length >= 2 ? pot : [d0, ...pot, d1].filter((v, i, a) => a.indexOf(v) === i)) : x.ticks(w > 150 ? 3 : 2);
      g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + (pad.t + h) + ')')
        .call(d3.axisBottom(x).tickSizeOuter(0).tickValues(marcas).tickFormat((v) => fv(v)));
      g.append('line').attr('class', 'lb-ref').attr('x1', x.range()[0]).attr('x2', x.range()[1]).attr('y1', y(R[0].prior)).attr('y2', y(R[0].prior));
      ev.forEach((e) => {
        const S = R.filter((r) => r.corrida === e.corrida); if (!S.length) return;
        const pts = S.flatMap((r) => [[x(r.x0), y(r.densidad)], [x(r.x1), y(r.densidad)]]);
        if (e.referencia) g.append('path').attr('class', 'lb-area').style('fill', color.get(e.corrida))
          .attr('d', d3.area().x((p) => p[0]).y0(y(0)).y1((p) => p[1])(pts));
        g.append('path').attr('class', 'lb-line').style('stroke', color.get(e.corrida)).style('stroke-width', e.referencia ? 2 : 1.6).attr('d', d3.line()(pts));
      });
      g.append('rect').attr('x', pad.l).attr('y', pad.t).attr('width', w).attr('height', h).attr('fill', 'transparent')
        .on('pointermove', (evt) => {
          const p = d3.pointer(evt, f.g.node()), xv = x.invert(d3.pointer(evt, g.node())[0]);
          const lin = [R[0].nombre + ': ' + fv(xv)];
          ev.forEach((e) => { const r = R.find((q) => q.corrida === e.corrida && q.x0 <= xv && xv <= q.x1); if (r) lin.push([etiquetaCorrida(e, ref), (r.densidad / r.prior).toLocaleString('es-CL', { maximumFractionDigits: 1 }) + ' × el prior', color.get(e.corrida)]); });
          L.showTip(f, p[0], p[1], lin);
        })
        .on('pointerleave', () => L.hideTip(f));
    });
    L.legend(f, ev.map((e) => ({ n: etiquetaCorrida(e, ref), c: color.get(e.corrida), band: e.referencia ? 1 : 0 })).concat([{ n: 'A priori (uniforme en el rango)', c: GRIS }]));
  });
  dash.draw('f-evid', (tb) => {
    const D = L.need(tb, 'evidencia'); if (!D) return;
    const ev = D[0].slice().sort((a, b) => b.referencia - a.referencia), ref = ev[0];
    L.tabla(tb, ev, [{ f: (e) => etiquetaCorrida(e, ref) }, { f: (e) => nf(e.log_z, 1), num: true }, { f: (e) => e.referencia ? '—' : nf(e.dlog_z, 1), num: true },
      { f: (e) => nf(e.n_efectivo, 0), num: true }, { f: (e) => fv(e.q_sf_p50) + ' (' + fv(e.q_sf_p05) + '–' + fv(e.q_sf_p95) + ')', num: true },
      { f: (e) => nf(e.mn_descargado_t, 0) + ' t', num: true }, { f: (e) => nf(e.mn_mar_t, 0) + ' t (' + nf(e.mn_mar_p05_t, 0) + '–' + nf(e.mn_mar_p95_t, 0) + ')', num: true }], (e) => e.corrida);
  });
  dash.draw('f-cal', (tb) => {
    const D = L.need(tb, 'calibracion'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.parametro }, { f: (r) => fv(r.mejor), num: true }, { f: (r) => fv(r.p05) + ' a ' + fv(r.p95), num: true }, { f: (r) => fv(r.minimo_buscado) + ' a ' + fv(r.maximo_buscado), num: true }, { f: (r) => pct(100 * r.amplitud), num: true, bar: (r) => r.amplitud }], (r) => r.parametro);
  });
})();
