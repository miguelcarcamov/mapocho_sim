// Datos adicionales del informe técnico y simulación de la pluma en el océano.
(() => {
  const L = window.LB, { nf, fv, COL, GRIS } = L;
  const ALERTA = '#b23748', TEAL = '#00877F', AZUL = '#4a71bd', NARANJA = '#dc782f';

  // ---------- mediciones recogidas en el informe
  dash.draw('inf-med', (el) => {
    const D = L.need(el, 'inf_mediciones'); if (!D) return;
    const rows = D[0].slice().sort((a, b) => b.mn - a.mn);
    const f = L.frame(el, { h: 40 + rows.length * 38, m: { l: 280, r: 78, t: 61, b: 24 }, label: 'Manganeso medido en cada punto según el informe, frente a los límites de referencia' });
    const x = d3.scaleLog().domain([0.05, d3.max(rows, (r) => r.mn) * 1.5]).range([0, f.w]);
    const y = d3.scaleBand().domain(rows.map((r) => r.lugar + r.fecha)).range([0, f.h]).padding(0.42);
    f.svg.append('text').attr('class', 'lb-lab').attr('x', 4).attr('y', 13).text('Manganeso (mg/L), escala logarítmica');
    f.g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + f.h + ')')
      .call(d3.axisBottom(x).tickValues([0.1, 1, 10, 100]).tickFormat((v) => fv(v)).tickSizeOuter(0));
    [[0.1, 'agua potable'], [0.2, 'riego'], [0.6, 'reapertura de plantas']].forEach(([v, n]) => {
      f.g.append('line').attr('class', 'lb-ref lb-lim').attr('x1', x(v)).attr('x2', x(v)).attr('y1', -6).attr('y2', f.h);
      f.g.append('text').attr('class', 'lb-reft').attr('x', x(v)).attr('y', v===.2 ? -24 : -8).attr('text-anchor', v===.6?'start':'middle').text(n);
    });
    const g = f.g.selectAll(null).data(rows).join('g').attr('transform', (r) => 'translate(0,' + y(r.lugar + r.fecha) + ')');
    g.append('text').attr('class', 'lb-cat').attr('x', -10).attr('y', y.bandwidth() / 2 - 4).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.lugar);
    g.append('text').attr('class', 'lb-lab').attr('x', -10).attr('y', y.bandwidth() / 2 + 10).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.fecha + ' · ' + r.quien);
    g.append('rect').attr('height', y.bandwidth()).attr('x', x(0.05)).attr('width', (r) => Math.max(2, x(r.mn) - x(0.05))).attr('rx', 2)
      .style('fill', (r) => r.mn > 7.98 ? ALERTA : r.mn > 0.6 ? NARANJA : TEAL);
    g.append('text').attr('class', 'lb-val').attr('x', (r) => x(r.mn) + 7).attr('y', y.bandwidth() / 2).attr('dy', '0.35em').text((r) => fv(r.mn));
    g.append('rect').attr('x', -210).attr('width', f.W).attr('height', y.bandwidth()).attr('fill', 'transparent')
      .on('pointermove', (ev, r) => L.showTip(f, d3.pointer(ev, f.g.node())[0], y(r.lugar + r.fecha), [r.lugar, ['manganeso', fv(r.mn) + ' mg/L'], ['veces el límite de riego', nf(r.veces_riego, 0)], ['veces el límite del agua potable', nf(r.veces_potable, 0)], r.nota || '']))
      .on('pointerleave', () => L.hideTip(f));
  });

  dash.draw('inf-otros', (tb) => {
    const D = L.need(tb, 'inf_otros_metales'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.medicion }, { f: (r) => r.detalle }, { f: (r) => r.ref }]);
  });

  // ---------- las tres fallas
  dash.draw('inf-fallas', (el) => {
    const D = L.need(el, 'inf_fallas'); if (!D) return;
    el.replaceChildren();
    D[0].forEach((r) => {
      const d = document.createElement('div'); d.className = 'fa-c';
      const n = document.createElement('div'); n.className = 'fa-n'; n.textContent = r.n;
      const cab = document.createElement('div'); cab.className = 'fa-cab';
      const fe = document.createElement('div'); fe.className = 'fa-fecha'; fe.textContent = r.fecha;
      const ti = document.createElement('div'); ti.className = 'fa-t'; ti.textContent = r.titulo;
      cab.append(fe, ti);
      const q = document.createElement('p'); q.className = 'fa-q'; q.textContent = r.que;
      const pie = document.createElement('div'); pie.className = 'fa-pie';
      const ph = document.createElement('span'); ph.className = 'fa-ph'; ph.textContent = r.ph;
      const av = document.createElement('span'); av.textContent = r.aviso;
      pie.append(ph, av);
      d.append(n, cab, q, pie); el.append(d);
    });
  });

  // ---------- vías de exposición de las personas
  dash.draw('inf-expo', (el) => {
    const D = L.need(el, 'inf_exposicion'); if (!D) return;
    el.replaceChildren();
    D[0].forEach((r) => {
      const d = document.createElement('div'); d.className = 'ex-c ex-' + r.estado.replace(/ /g, '-');
      const ic = document.createElement('span'); ic.className = 'ex-ic'; ic.append(L.icono(r.icono));
      const t = document.createElement('div'); t.className = 'ex-t'; t.textContent = r.via;
      const e = document.createElement('span'); e.className = 'ex-e'; e.textContent = r.estado;
      const q = document.createElement('p'); q.className = 'ex-q'; q.textContent = r.que;
      d.append(ic, t, e, q); el.append(d);
    });
  });

  dash.draw('inf-tox', (tb) => {
    const D = L.need(tb, 'inf_toxicologia'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.metal }, { f: (r) => r.efecto }, { f: (r) => r.evidencia }]);
  });

  // ---------- otros derrames: volumen
  dash.draw('inf-casos', (el) => {
    const D = L.need(el, 'inf_casos'); if (!D) return;
    const rows = D[0].slice().sort((a, b) => a.volumen_m3 - b.volumen_m3);
    const f = L.frame(el, { h: 34 + rows.length * 28, m: { l: 208, r: 100, t: 24, b: 24 }, label: 'Volumen derramado en otros accidentes mineros, en escala logarítmica' });
    const x = d3.scaleLog().domain([8, d3.max(rows, (r) => r.volumen_m3) * 2.2]).range([0, f.w]);
    const y = d3.scaleBand().domain(rows.map((r) => r.caso + r.anio)).range([0, f.h]).padding(0.28);
    f.svg.append('text').attr('class', 'lb-lab').attr('x', 4).attr('y', 13).text('Volumen derramado (m³), escala logarítmica');
    f.g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + f.h + ')')
      .call(d3.axisBottom(x).tickValues([10, 1e2, 1e3, 1e4, 1e5, 1e6, 1e7]).tickFormat((v) => v >= 1e6 ? (v / 1e6) + ' mill.' : v >= 1000 ? (v / 1000) + ' mil' : String(v)).tickSizeOuter(0));
    const g = f.g.selectAll(null).data(rows).join('g').attr('transform', (r) => 'translate(0,' + y(r.caso + r.anio) + ')');
    g.append('text').attr('class', 'lb-cat').attr('x', -8).attr('y', y.bandwidth() / 2 - 3).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.caso);
    g.append('text').attr('class', 'lb-lab').attr('x', -8).attr('y', y.bandwidth() / 2 + 9).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.anio);
    g.append('rect').attr('height', y.bandwidth()).attr('x', x(8)).attr('width', (r) => Math.max(2, x(r.volumen_m3) - x(8))).attr('rx', 2)
      .style('fill', (r) => /Mapocho/.test(r.caso) ? ALERTA : /Sonora/.test(r.caso) ? NARANJA : GRIS)
      .style('opacity', (r) => /Mapocho|Sonora/.test(r.caso) ? 1 : 0.55);
    g.append('text').attr('class', 'lb-val').attr('x', (r) => x(r.volumen_m3) + 7).attr('y', y.bandwidth() / 2).attr('dy', '0.35em')
      .text((r) => r.volumen_m3 >= 1e6 ? nf(r.volumen_m3 / 1e6, 0) + ' mill. m³' : nf(r.volumen_m3, 0) + ' m³');
    g.append('rect').attr('x', -190).attr('width', f.W).attr('height', y.bandwidth()).attr('fill', 'transparent')
      .on('pointermove', (ev, r) => L.showTip(f, d3.pointer(ev, f.g.node())[0], y(r.caso + r.anio), [r.caso + ', ' + r.anio, r.que, r.vol_nota || '']))
      .on('pointerleave', () => L.hideTip(f));
    L.legend(f, [{ n: 'Mapocho, primer episodio', c: ALERTA }, { n: 'Río Sonora (misma solución ácida)', c: NARANJA }, { n: 'Otros accidentes', c: GRIS }]);
  });

  // ---------- cuánto tardaron en recuperarse otros ríos
  dash.draw('inf-rec', (el) => {
    const D = L.need(el, 'inf_recuperacion'); if (!D) return;
    const rows = D[0].slice().sort((a, b) => a.anios - b.anios);
    const f = L.frame(el, { h: 40 + rows.length * 30, m: { l: 210, r: 320, t: 24, b: 26 }, label: 'Duración de los estudios sobre otros derrames' });
    const x = d3.scaleLinear().domain([0, d3.max(rows, (r) => r.anios) + 1]).range([0, f.w]);
    const y = d3.scaleBand().domain(rows.map((r, i) => i + r.rio)).range([0, f.h]).padding(0.3);
    f.svg.append('text').attr('class', 'lb-lab').attr('x', 4).attr('y', 13).text('Años desde el derrame');
    f.g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + f.h + ')').call(d3.axisBottom(x).ticks(6).tickFormat((v) => v + (v===1?' año':' años')).tickSizeOuter(0));
    const g = f.g.selectAll(null).data(rows).join('g').attr('transform', (r, i) => 'translate(0,' + y(i + r.rio) + ')');
    g.append('text').attr('class', 'lb-cat').attr('x', -8).attr('y', y.bandwidth() / 2 - 3).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.rio);
    g.append('text').attr('class', 'lb-lab').attr('x', -8).attr('y', y.bandwidth() / 2 + 9).attr('dy', '0.35em').attr('text-anchor', 'end').text((r) => r.que_midio);
    g.append('rect').attr('height', y.bandwidth()).attr('width', (r) => Math.max(2, x(r.anios))).attr('rx', 2).style('fill', (r) => r.recuperado ? TEAL : NARANJA);
    g.append('text').attr('class', 'lb-val').attr('x', (r) => x(r.anios) + 7).attr('y', y.bandwidth() / 2).attr('dy', '0.35em').text((r) => r.anios + (r.anios===1?' año · ':' años · ') + r.texto.toLowerCase());
    L.legend(f, [{ n: 'Recuperación observada durante el estudio', c: TEAL }, { n: 'Aún afectado al final del estudio', c: NARANJA }]);
  });

  dash.draw('inf-plazos', (tb) => {
    const D = L.need(tb, 'inf_plazos'); if (!D) return;
    L.tabla(tb, D[0], [{ f: (r) => r.parte }, { f: (r) => r.plazo }, { f: (r) => r.por_que }]);
  });

  // ---------- la pluma en el océano
  dash.draw('oceano', (el) => {
    const D = L.need(el, 'oceano'); if (!D) return;
    const rows = D[0];
    const f = L.frame(el, { h: 300, m: { l: 58, r: 20, t: 26, b: 34 }, label: 'Aporte adicional de manganeso según la distancia a la desembocadura' });
    const x = d3.scaleLinear().domain([0, 10]).range([0, f.w]);
    const y = L.yscale(f, [0.07,2.2], true);
    L.axes(f, x, y, { log: true, xf: (v) => v + ' km', ylab: 'Aporte adicional (mg/L), escala logarítmica' });
    const dentro = rows.filter((r) => r.km <= 10);
    const lim = (v) => y(Math.min(Math.max(v, y.domain()[0]), y.domain()[1]));
    f.g.append('path').attr('class', 'lb-area').style('fill', AZUL)
      .attr('d', d3.area().x((r) => x(r.km)).y0((r) => lim(r.mn_bajo)).y1((r) => lim(r.mn_alto))(dentro));
    f.g.append('path').attr('class', 'lb-line').style('stroke', AZUL).attr('d', d3.line().x((r) => x(r.km)).y((r) => y(Math.max(r.mn, y.domain()[0])))(dentro));
    L.hover(f, x, dentro.map((r) => ({ x: r.km, rows: ['A ' + fv(r.km) + ' km de la desembocadura', ['escenario central', fv(r.mn) + ' mg/L', AZUL], ['según los supuestos', fv(r.mn_bajo) + ' a ' + fv(r.mn_alto) + ' mg/L'], ['ancho de la pluma', fv(r.ancho_m / 1000) + ' km'], ['horas desde la llegada al mar', nf(r.horas, 1)]] })));
    L.legend(f, [{ n: 'Escenario central', c: AZUL }, { n: 'Intervalo de los escenarios de dilución', c: AZUL, band: 1 }]);
  });

})();

// Proyección a un año: sedimento y ciclo anual del río
(() => {
  const L = window.LB, { nf, fv, tm, MESL, ST } = L;
  const C = { rapido: '#C2663E', medio: '#4a71bd', lento: '#00877F' };
  const UMB = 0.53, RIEGO = 0.2;

  dash.draw('anual', (el) => {
    const D = L.need(el, 'anual', 'anual_escenarios'); if (!D) return;
    const [rows, esc] = D;
    const f = L.frame(el, { h: 330, m: { l: 56, r: 20, t: 26, b: 34 }, label: 'Manganeso proyectado a un año en Junta Molina, con tres velocidades de liberación del sedimento' });
    const x = d3.scaleTime().domain(d3.extent(rows, (r) => tm(r.t))).range([0, f.w]);
    const vals = rows.flatMap((r) => [r.base, r.rapido, r.medio, r.lento]).concat([UMB, RIEGO]);
    const y = L.yscale(f, vals, true);
    L.axes(f, null, y, { log: true, ylab: 'Manganeso total (mg/L), escala logarítmica' });
    f.g.append('g').attr('class', 'lb-ax').attr('transform', 'translate(0,' + f.h + ')')
      .call(d3.axisBottom(x).ticks(d3.timeMonth.every(Math.max(1, Math.round(2 - f.w / 700)))).tickFormat((d) => MESL[d.getMonth()].slice(0, 3) + ' ' + String(d.getFullYear()).slice(2)).tickSizeOuter(0));
    L.refline(f, y, UMB, 'Referencia para la vida acuática · ' + fv(UMB), 'lb-lim');
    L.refline(f, y, RIEGO, 'Límite para riego · ' + fv(RIEGO), 'lb-lim');
    // el río sin derrame: su propio ciclo anual
    f.g.append('path').attr('class', 'lb-area').style('fill', '#9BA49E')
      .attr('d', d3.area().x((r) => x(tm(r.t))).y0(f.h).y1((r) => y(Math.max(r.base, y.domain()[0])))(rows));
    f.g.append('path').attr('class', 'lb-line lb-thin lb-dash').style('stroke', '#7C857F')
      .attr('d', d3.line().x((r) => x(tm(r.t))).y((r) => y(r.base))(rows));
    esc.forEach((e) => {
      f.g.append('path').attr('class', 'lb-line').style('stroke', C[e.id])
        .attr('d', d3.line().x((r) => x(tm(r.t))).y((r) => y(Math.max(r[e.id], y.domain()[0])))(rows));
    });
    L.hover(f, x, rows.filter((r, i) => i % 2 === 0).map((r) => ({
      x: tm(r.t),
      rows: [tm(r.t).getDate() + ' de ' + MESL[tm(r.t).getMonth()] + ' de ' + tm(r.t).getFullYear()]
        .concat(esc.map((e) => [e.nombre.split(',')[0].toLowerCase(), fv(r[e.id]) + ' mg/L', C[e.id]]))
        .concat([['nivel habitual de ese mes', fv(r.base) + ' mg/L', '#7C857F']]),
    })));
    L.legend(f, esc.map((e) => ({ n: e.nombre, c: C[e.id] })).concat([{ n: 'Ciclo estacional del río sin derrame', c: '#7C857F' }]));
  });

  dash.draw('anual-tabla', (tb) => {
    const D = L.need(tb, 'anual_escenarios'); if (!D) return;
    L.tabla(tb, D[0], [
      { f: (r) => r.nombre }, { f: (r) => nf(r.vida_media_anios, 1) + ' años', num: true },
      { f: (r) => fv(r.aporte_inicial) + ' mg/L', num: true }, { f: (r) => fv(r.aporte_un_anio) + ' mg/L', num: true },
      { f: (r) => fv(r.mn_un_anio) + ' mg/L', num: true }, { f: (r) => r.dias_bajo_umbral == null ? 'No alcanza ese nivel en un año' : nf(r.dias_bajo_umbral, 0) + ' días', num: true },
      { f: (r) => r.ancla }], (r) => r.id);
  });
})();
