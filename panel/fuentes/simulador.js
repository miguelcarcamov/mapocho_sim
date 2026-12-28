// Pestaña «Simulador»: corre el modelo de transporte de riosim en el navegador y dibuja el
// resultado sobre el mismo relieve, la misma proyección y la misma paleta que el mapa del resumen,
// para que sea una parte más del panel y no una página aparte.
//
//   riosim.js        el motor (idéntico al de riosim/red.py; tests/test_js.py verifica la paridad)
//   datos_riosim.js  la red, los episodios y las mediciones (scripts/panel_datos.py)
//   window.__DATOS   los conjuntos del panel; de aquí salen mapa_rio y mapa_puntos
//
// El motor se vuelve a correr con cada cambio del formulario: una simulación de 48 h toma menos de
// un segundo, así que no hace falta trabajar en segundo plano.
(() => {
  'use strict';
  const D = window.__RIOSIM, R = window.riosim, DP = window.__DATOS;
  if (!D || !R) return;

  // Todo lo que busca el simulador vive dentro de su propia sección. Se acota ahí a propósito:
  // el panel es una sola página y otras pestañas usan ids que empiezan igual (sim-play, por
  // ejemplo, es también el botón del pulso en Canales).
  const RAIZ = document.getElementById('simulador');
  const $ = (s) => RAIZ.querySelector(s);
  const $$ = (s) => RAIZ.querySelectorAll(s);
  const nf = (x, d = 2) => Number(x).toLocaleString('es-CL', {minimumFractionDigits: d, maximumFractionDigits: d});
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  // ---------------------------------------------------------------- datos base
  const T0 = new Date(D.evento.t0);
  const fechaHora = (h) => {
    const t = new Date(T0.getTime() + h * 3600e3);
    return `${t.getDate()} ${MES[t.getMonth()]} ${String(t.getHours()).padStart(2, '0')}:00`;
  };
  const CAMPOS = [
    ['Q_ls', 'Caudal de la descarga', 'L/s', 0, 2000, 10],
    ['duracion_h', 'Duración', 'h', 0.25, 240, 0.25],
    ['ph', 'pH de la descarga', '', 1, 9, 0.1],
    ['mn', 'Manganeso', 'mg/L', 0, 20000, 10],
    ['cu', 'Cobre', 'mg/L', 0, 20000, 10],
    ['so4', 'Sulfato', 'mg/L', 0, 100000, 100],
  ];
  const SELLO = {pub: ['s-dato', 'publicado'], sup: ['s-explora', 'supuesto'],
                 sin: ['s-no', 'sin dato'], sma: ['s-dato', 'medido'], est: ['s-explora', 'estimado'], cal: ['s-modelo', 'calibrado'], tuyo: ['s-explora', 'tu valor']};
  // Zn, Cd y Ni no se transportan: se estiman con el Mn que trajo la descarga (el simulado sobre el de la celda al
  // inicio) por el cociente metal/ΔMn medido cerca de la descarga (#13). Solo los que siguen a la descarga hasta
  // Los Almendros (D.modelo.metales); igual que Evento.otros_metales y scripts/contraste/otros_metales.py.
  const NOMBRE_METAL = {zn: 'Zinc (estimado)', cd: 'Cadmio (estimado)', ni: 'Níquel (estimado)',
                        as: 'Arsénico (estimado)', mo: 'Molibdeno (estimado)', pb: 'Plomo (estimado)'};
  const METALES = (D.evento.modelo || D.modelo).metales || {};
  const PARAMS = [['mn', 'Manganeso total'], ['cu', 'Cobre total'], ['ph', 'pH'], ['so4', 'Sulfato'],
                  ...Object.keys(NOMBRE_METAL).filter((k) => k in METALES).map((k) => [k, NOMBRE_METAL[k]])];
  const esMetal = (p) => p in METALES;
  const IDX = {mn: 2, cu: 3, so4: 4};
  const NS = R.ESPECIES.length;
  const UNIDAD = {mn: 'mg/L', cu: 'mg/L', so4: 'mg/L', ph: '', zn: 'mg/L', cd: 'mg/L', ni: 'mg/L'};
  const PRESETS = Object.assign(
    {evento: {nombre: 'Evento 24-11 → ' + ((f) => f.slice(8, 10) + '-' + f.slice(5, 7))(window.__DATOS.cortes[0].fin_mapa) + ' (simulado)'}}, D.presets);
  const PUNTOS = ['SF-VTO', 'RM-LA', 'MAI', 'MAR']
    .map((id) => D.evento.puntos.find((p) => p.id === id)).filter(Boolean);

  let revision = 0, preset = 'evento', param = 'mn', refI = 0, ti = 0, S = null, timer = null, montado = false;

  // ---------------------------------------------------------------- formulario
  function campo(id, nombre, unidad, lo, hi, paso, valor) {
    return `<label class="sim-campo" for="${id}"><span>${esc(nombre)}${unidad ? ` <i>(${unidad})</i>` : ''}` +
      `<b class="lb-sello" id="${id}-sello"></b></span>` +
      `<input type="number" id="${id}" min="${lo}" max="${hi}" step="${paso}" value="${valor}">` +
      `<small id="${id}-nota"></small></label>`;
  }

  function construirFormulario() {
    $('#sim-presets').innerHTML = Object.entries(PRESETS)
      .map(([k, p]) => `<button type="button" class="sim-preset" data-k="${k}">${esc(p.nombre)}</button>`).join('');
    $('#sim-elegir').replaceChildren(...Object.entries(PRESETS).map(([k,p])=>new Option(p.nombre,k)));
    $('#sim-elegir').onchange=e=>aplicarPreset(e.target.value);
    $('#sim-descarga').innerHTML = CAMPOS.map(([k, n, u, lo, hi, st]) =>
      campo('sim-d-' + k, n, u, lo, hi, st, '')).join('') +
      campo('sim-d-acidez', 'Acidez extra', 'meq/L', 0, 500, 1, 0);
    $('#sim-caudales').innerHTML = Object.keys(D.modelo.aportes).map((n) =>
      `<label class="sim-campo" for="sim-q-${n}"><span>${esc(APORTES[n]?.[0] || nombreNodo(n))}` +
      `<b class="lb-sello" id="sim-q-${n}-sello"></b></span>` +
      `<input type="number" id="sim-q-${n}" min="0.05" max="500" step="any"></label>`).join('');
    $('#sim-params').innerHTML = PARAMS.map(([k, n]) =>
      `<button type="button" class="sim-chip" data-p="${k}">${esc(n)}</button>`).join('');
    $('#cl-species').replaceChildren(...PARAMS.map(([k,name])=>new Option(name,k)));
    $('#cl-species').onchange=e=>$('#sim-params [data-p="'+e.target.value+'"]').click();
  }
  // Qué agua entra en cada nodo. Se nombra el afluente que se suma ahí y no el punto («Junta Molina»), que se leería
  // como el caudal del Mapocho en ese lugar.
  const APORTES = {DESC: ['San Francisco sobre la descarga', 'cal'], 'C-YL': ['Estero Yerba Loca', 'cal'],
    'C-MOL': ['Río Molina', 'cal'], 'C-ARR': ['Estero Arrayán', 'cal'], COL: ['Mapocho urbano y Estero Colina', 'sup'],
    ZAN: ['Zanjón de la Aguada y aguas tratadas', 'sup'], MAI: ['Río Maipo antes del Mapocho', 'sma'],
    PUA: ['Estero Puangue', 'sma']};
  const vigente = (a, h) => (a.Q_t || []).reduce((q, [t, v]) => (+t <= h ? v : q), a.Q);
  // Caudal de cada aporte al empezar el episodio. El Molina sigue la serie diaria de la DGA.
  const caudalInicial = (n, k) => +vigente(D.modelo.aportes[n], (PRESETS[k] || {}).desde_h || 0).toFixed(3);
  function ponerCaudales(k) {
    for (const n in D.modelo.aportes) {
      $('#sim-q-' + n).value = caudalInicial(n, k);
      marcar($('#sim-q-' + n + '-sello'), (APORTES[n] || [])[1] || 'sup');
    }
  }
  const nombreNodo = (id) => ((D.modelo.nodos || {})[id] || {}).corto || id;

  function aplicarPreset(k) {
    preset = k;
    const p = PRESETS[k], ev = k === 'evento';
    for (const [c] of CAMPOS.concat([['acidez']])) {
      const inp = $('#sim-d-' + c), sello = $('#sim-d-' + c + '-sello'), nota = $('#sim-d-' + c + '-nota');
      if (!inp) continue;
      inp.disabled = ev;
      if (ev) {
        inp.value = ''; inp.placeholder = 'serie';
        marcar(sello, {Q_ls: 'cal', duracion_h: 'cal', so4: 'est', acidez: 'cal'}[c] || 'sma'); if (nota) nota.textContent = c === 'Q_ls'
          ? 'serie horaria: lo informado a la SMA × el factor calibrado, más lo no informado estimado'
          : c === 'duracion_h' ? `${fechaHora(0)} → ${fechaHora(D.evento.horas)}`
          : c === 'acidez' ? 'sin acidez adicional: el Al, el Fe y el Cu ya cuentan'
          : c === 'so4' ? 'estimado con el cociente SO₄/Mn medido en el río'
          : 'muestra diaria del efluente o del PLS, interpolada entre muestras';
        continue;
      }
      const v = p[c];
      inp.placeholder = '';
      inp.value = v ? v.v : 0;
      marcar(sello, v ? v.fuente : 'sup');
      if (nota) nota.textContent = v ? (v.nota || '') : 'sin acidez adicional';
    }
    ponerCaudales(k);
    $('#sim-horas').disabled = ev;
    $('#sim-horas').value = ev ? D.evento.horas : Math.min(240, Math.ceil((p.duracion_h.v + 72) / 24) * 24);
    $('#sim-horasnota').textContent = ev
      ? `Fijo en ${D.evento.horas} h: ${fechaHora(0)} → ${fechaHora(D.evento.horas)}.`
      : 'Entre 6 y 240 horas.';
    $('#sim-presetnota').textContent = ev
      ? 'Reconstrucción del evento con una sola simulación, la más parecida a la mediana de las 100 que mejor se ajustaron. Los caudales del río se pueden cambiar.'
      : 'Escenario hipotético: una descarga constante desde la hora 0, con el caudal que tenía el río ese día. Al cambiar cualquier valor pasa a ser tuyo.';
    $('#sim-elegir').value=k;
    for (const b of $$('.sim-preset')) b.setAttribute('aria-pressed', String(b.dataset.k === k));
    ti = 0;
    recalcular();
  }
  function marcar(sello, fuente) {
    if (!sello) return;
    const [clase, texto] = SELLO[fuente] || SELLO.sup;
    sello.className = 'lb-sello ' + clase; sello.textContent = texto;
  }

  // ---------------------------------------------------------------- simulación
  const num = (id) => { const v = parseFloat(($(id) || {}).value); return isFinite(v) ? v : 0; };

  // La descarga que escribe el usuario: con acidez mineral (m.quimica), su alcalinidad cuenta el Al y el Fe
  // que trae según su SO₄, el Cu y el HSO₄⁻, igual que Evento.comp_agua.
  function compUsuario(m) {
    const ph = num('#sim-d-ph'), mn = num('#sim-d-mn'), cu = num('#sim-d-cu'), so4 = num('#sim-d-so4'), q = m.quimica;
    const alk = q ? R.alkMineralMeq(ph, 0, cu, so4, q.al * so4, q.fe * so4, m.temperatura_c) : null;
    return R.compDescarga(ph, mn, cu, so4, num('#sim-d-acidez'), alk);
  }

  function recalcular() {
    const base = preset === 'evento' ? D.evento.modelo : D.modelo;
    const m = JSON.parse(JSON.stringify(base));
    for (const n in m.aportes) {
      const a = m.aportes[n], q = Math.max(0.05, num('#sim-q-' + n)), q0 = caudalInicial(n, preset);
      // El evento conserva la forma diaria medida y la escala con el valor que escribe el usuario, para que
      // cambiar un caudal tenga efecto en todos los días.
      if (preset === 'evento') { if (q !== q0 && a.Q_t) a.Q_t = a.Q_t.map(([h, v]) => [h, v * q / q0]); }
      else delete a.Q_t;
      if (q !== q0 || preset !== 'evento') a.Q = q;
    }
    if (preset !== 'evento') {
      // Un episodio propio no tiene fecha: usa la condición del día con que se asocia. La velocidad ajustada del Mapocho
      // bajo vale solo si ese día las bocatomas ya estaban cerradas (`f_vel_desde`).
      const dia = (PRESETS[preset] || {}).desde_h || 0;
      for (const t of m.tramos) if (t.f_vel_desde != null) { if (dia < t.f_vel_desde) delete t.f_vel; delete t.f_vel_desde; }
      m.horas = Math.min(240, Math.max(6, num('#sim-horas')));
      m.salida_min = 10;
      const Q = Math.max(0, num('#sim-d-Q_ls')) / 1000;
      m.descarga = Q === 0 ? null : {
        nodo: D.nodo_descarga, Q, inicio_h: 0,
        duracion_h: Math.max(0.01, num('#sim-d-duracion_h')),
        comp: compUsuario(m),
      };
    }
    const t0 = performance.now();
    try { S = R.simular(m); S.m = m; S.fondo = null; revision++; } catch (e) {
      $('#sim-calc').textContent = 'No se pudo simular: ' + e.message; return;
    }
    $('#sim-calc').innerHTML =
      `<span>Calculado en</span> ${nf((performance.now() - t0) / 1000, 1)} s · ` +
      `<span>paso de tiempo</span> ${nf(S.dt, 0)} s.`;
    const rango = $('#sim-rango');
    rango.max = S.t_h.length - 1;
    ti = Math.min(ti, S.t_h.length - 1);
    rango.value = ti;
    dibujarDias();
    dibujar();
    // El fondo toma otra corrida igual de larga: se calcula después de dibujar, para no demorar la respuesta.
    const actual = S;
    clearTimeout(recalcular.t);
    recalcular.t = setTimeout(() => { if (S === actual) { fondo(); dibujar(); } }, 30);
  }

  // El río de fondo: los mismos caudales sin la descarga. Con caudales fijos es el estado inicial; en el evento
  // el Molina baja y el fondo sube, así que restar el valor inicial le cargaba a la descarga Mn que ya venía.
  function fondo() {
    if (S.fondo) return S.fondo;
    const varia = Object.values(S.m.aportes).some((a) => a.Q_t) || (S.m.descarga || {}).Q_hid_t;
    const F = varia ? R.simular(R.sinDescarga(S.m)) : null;
    S.fondo = F ? (tramo, k, j) => F.c[tramo][k * NS * S.h[tramo].nx + j] : (tramo, k, j) => S.c[tramo][j];
    return S.fondo;
  }
  // valor de la especie s sin la descarga, en la celda i y el paso k
  const valorFondo = (tramo, k, s, i) => fondo()(tramo, k, s * S.h[tramo].nx + i);

  function valor(tramo, k, i) {
    const h = S.h[tramo], c = S.c[tramo], nx = h.nx, o = (s) => (k * NS + s) * nx + i;
    if (param === 'ph') return R.phEstado(S.m, c[o(0)], c[o(1)], c[o(3)], c[o(4)], c[o(5)]);
    if (esMetal(param)) return METALES[param].r * Math.max(c[o(2)] - valorFondo(tramo, k, 2, i), 0);   // sin el fondo
    return c[o(IDX[param])];
  }

  // Valor a lo largo del cauce: para cada km, la celda del tramo que le corresponde.
  const KM = D.evento.km_nodo;
  function porKm() {
    const pares = [];
    for (const t of S.m.tramos) {
      const nx = S.h[t.id].nx, km0 = KM[t.de] ?? 0, largo = t.largo_m / 1000;
      for (let i = 0; i < nx; i++) pares.push([km0 + (i + 0.5) / nx * largo, t.id, i]);
    }
    return pares.sort((a, b) => a[0] - b[0]);
  }

  // ---------------------------------------------------------------- escala de color
  // La misma que el mapa del resumen: continua y segura para daltonismo (escala.js).
  const umbrales = () => (D.umbrales[param] || []);
  const refActual = () => umbrales()[Math.min(refI, umbrales().length - 1)];
  // Las normas de concentración son un techo; las de pH, una banda entre un mínimo y un máximo.
  function limites(u) {
    if (!u) return {};
    if (Array.isArray(u.rango)) return {bajo: u.rango[0], alto: u.rango[1]};
    const alto = u.max ?? u.min;
    return alto == null ? {} : {alto};
  }
  const fueraDeNorma = (v, L) => (L.bajo != null && v < L.bajo) || (L.alto != null && v > L.alto);
  const textoRef = (u) => {
    const L = limites(u), d = window.ESCALA.dominio(param);
    const n = (x) => nf(x, x < 1 ? 2 : 1);
    if (L.bajo != null) return `${u.nombre} · ${n(L.bajo)} – ${n(L.alto)}`;
    return L.alto == null ? u.nombre : `${u.nombre} · ${n(L.alto)} ${d.unidad}`;
  };
  const limiteRef = () => limites(refActual()).alto || 0;
  const color = (v) => window.ESCALA.color(param, v, limiteRef());

  // ---------------------------------------------------------------- mapa
  const proj = d3.geoMercator().scale(1024 * 512 / (2 * Math.PI))
    .translate([(512 - 306) * 512, (512 - 611) * 512]);
  const rio = (DP.mapa_rio || []).map((p) => ({...p, xy: proj([p.lon, p.lat])}));
  // Los mismos hitos y los mismos kilómetros que el mapa del resumen, para que las dos vistas se
  // lean igual. PFA (Santiago) no es un nodo de la red: va por su kilómetro del cauce.
  const HITOS = [['DESC', 0, 'Descarga'], ['RM-LA', 29.39, 'Junta Molina'], ['DGA-LA', 35.57, 'Los Almendros'],
                 ['PFA', 63.3, 'Santiago'], ['COL', 81.25, 'Mapocho Colina'], ['MAI', 128.78, 'Junta Maipo'],
                 ['MAR', 216.72, 'Mar']];

  // Encuadre: el trazado completo centrado en la caja, con el relieve escalado igual. Lo usan el
  // mapa de la pantalla y el video, que solo cambian de tamaño.
  function encuadre(W, H, margen, arriba = 0, abajo = 0) {
    const xs = rio.map((p) => p.xy[0]), ys = rio.map((p) => p.xy[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const ancho = W - 2 * margen, alto = H - 2 * margen - arriba - abajo;
    const s = Math.min(ancho / (x1 - x0), alto / (y1 - y0));
    const tx = margen + (ancho - (x1 - x0) * s) / 2 - x0 * s;
    const ty = margen + arriba + (alto - (y1 - y0) * s) / 2 - y0 * s;
    return {s, tx, ty, px: (p) => [p.xy[0] * s + tx, p.xy[1] * s + ty]};
  }

  // Etiquetas de los hitos. Junta Molina, Los Almendros y Santiago caen muy juntos a esta escala: para cada una se
  // prueban posiciones a ambos lados y a distinta altura hasta encontrar una que no pise otra etiqueta, otro punto
  // ni el borde del mapa. `sep` es el alto de una línea y `letra`, el ancho medio de un carácter.
  function etiquetasHitos(enc, pares, k, W, sep, letra = 6.3, libre = null) {
    const es = HITOS.map(([, km, nombre]) => {
      const [x, y] = enc.px(hitoCerca(km));
      const texto = `${nombre} · ${textoValor(valorKm(pares, km, k))}`;
      return {x, y, texto, ancho: texto.length * letra};
    });
    const cajas = es.map((e) => [e.x - sep * .4, e.y - sep * .4, e.x + sep * .4, e.y + sep * .4]).concat(libre ? [libre] : []);
    const choca = (c, otras) => otras.filter((o) => c[0] < o[2] && c[2] > o[0] && c[1] < o[3] && c[3] > o[1]).length;
    const alturas = [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5];
    for (const e of [...es].sort((p, q) => p.y - q.y)) {
      let mejor = null;
      for (const d of alturas) for (const izq of e.x > W * .6 ? [true, false] : [false, true]) {
        const x0 = izq ? e.x - sep * .6 - e.ancho : e.x + sep * .6, ty = e.y + d * sep;
        const c = [x0, ty - sep * .5, x0 + e.ancho, ty + sep * .5];
        const fuera = x0 < 3 || x0 + e.ancho > W - 3;
        const costo = choca(c, cajas) * 100 + (fuera ? 1000 : 0) + Math.abs(d) * 3;
        if (!mejor || costo < mejor.costo) mejor = {costo, izq, ty, c};
      }
      e.izq = mejor.izq; e.ty = mejor.ty; cajas.push(mejor.c);
    }
    return es;
  }
  // Valor simulado en un kilómetro del cauce, en el paso de tiempo k.
  function valorKm(pares, km, k) {
    let lo = 0, hi = pares.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (pares[mid][0] < km) lo = mid + 1; else hi = mid; }
    const [, t, i] = pares[lo];
    return valor(t, k, i);
  }
  const hitoCerca = (km) => rio.reduce((best, q) => Math.abs(q.km - km) < Math.abs(best.km - km) ? q : best, rio[0]);

  // La geometría del río no cambia de un instante al siguiente: solo cambian los colores. Antes
  // cada cuadro borraba y recreaba los 2.496 segmentos, 37 ms de trabajo que bloqueaban la
  // animación. Ahora se montan una vez por encuadre y en cada cuadro solo se repinta el trazo.
  let montaje = null;
  function dibujarMapa() {
    const caja = $('#sim-cuenca');
    if (!caja || !caja.clientWidth || !rio.length) return;
    const W = caja.clientWidth, H = caja.clientHeight;
    const {s, tx, ty, px} = encuadre(W, H, 46);
    const img = caja.querySelector('.basemap');
    img.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;

    const pares = porKm();
    const vAt = (km) => valorKm(pares, km, ti);
    const svg = d3.select('#sim-water').attr('viewBox', `0 0 ${W} ${H}`);
    const clave = `${W}x${H}|${rio.length}`;
    if (montaje !== clave) {
      svg.selectAll('*').remove();
      const seg = [];
      for (let k = 1; k < rio.length; k++) {
        const a = px(rio[k - 1]), b = px(rio[k]);
        seg.push({x1: a[0], y1: a[1], x2: b[0], y2: b[1], km: (rio[k - 1].km + rio[k].km) / 2});
      }
      // el contorno oscuro va en su propia capa, debajo: así ningún color del río, por claro que
      // sea, se pierde contra el relieve
      const trazo = (sel, ancho, color) => sel.data(seg).join('line')
        .attr('x1', (d) => d.x1).attr('y1', (d) => d.y1).attr('x2', (d) => d.x2).attr('y2', (d) => d.y2)
        .attr('stroke-width', ancho).attr('stroke-linecap', 'round').attr('stroke', color);
      trazo(svg.append('g').attr('class', 'sim-contorno').selectAll('line'), 8, '#15242c')
        .attr('stroke-opacity', .5);
      trazo(svg.append('g').attr('class', 'sim-cauce').selectAll('line'), 4.6, null);
      svg.append('g').attr('class', 'sim-marcas');
      montaje = clave;
    }
    svg.select('.sim-cauce').selectAll('line').attr('stroke', (d) => color(vAt(d.km)));

    window.GW.sync(true,S.t_h[ti]);
    window.GW.sim(svg,q=>px({xy:proj([q.lon,q.lat])}),W,H,clave,km=>color(vAt(km)),param,revision);
    const marcas = svg.select('.sim-marcas');
    marcas.selectAll('*').remove();
    const ley = caja.parentElement.querySelector('.mapkey'), lr = ley && ley.getBoundingClientRect(), cr = caja.getBoundingClientRect();
    const libre = lr && lr.top < cr.bottom && lr.bottom > cr.top ? [lr.left - cr.left, lr.top - cr.top, lr.right - cr.left + 4, lr.bottom - cr.top + 4] : null;
    for (const e of etiquetasHitos({px}, pares, ti, W, 17, 6.6, libre)) {
      marcas.append('circle').attr('cx', e.x).attr('cy', e.y).attr('r', 4.5)
        .attr('fill', '#fff').attr('stroke', '#163547').attr('stroke-width', 1.6);
      if (Math.abs(e.ty - e.y) > 1)
        marcas.append('line').attr('x1', e.x).attr('y1', e.y).attr('x2', e.x + (e.izq ? -6 : 6))
          .attr('y2', e.ty).attr('stroke', '#16354788').attr('stroke-width', 1);
      marcas.append('text').attr('x', e.x + (e.izq ? -8 : 8)).attr('y', e.ty + 4).attr('class', 'sim-hito')
        .attr('text-anchor', e.izq ? 'end' : 'start').text(e.texto);
    }
  }
  window.gwSimRepaint=()=>{if(S&&montado)dibujarMapa()};
  window.gwEvent=()=>preset==='evento';
  window.gwSimSeries=(km,p)=>{
    if(!S)return null;
    const pares=porKm(), [,id,i]=pares.find(x=>x[0]>=km)||pares.at(-1);
    const nx=S.h[id].nx,values=S.c[id];
    return S.t_h.map((h,k)=>[h/24,values[(k*NS+IDX[p])*nx+i],valorFondo(id,k,IDX[p],i)]);
  };
  const textoValor = (v) => param === 'ph' ? `pH ${nf(v, 1)}`
    : `${nf(v, v >= 10 ? 0 : v >= 1 ? 2 : v >= 0.01 ? 3 : 4)} mg/L`;
  // color de una posición de la barra, para dibujar el degradado en el canvas del video
  const colorEnFraccion = (f) => {
    const l = limiteRef(), d = window.ESCALA.dominio(param, l);
    return window.ESCALA.color(param, d.log ? 10 ** (Math.log10(d.min) + f * (Math.log10(d.max) - Math.log10(d.min)))
                                            : d.min + f * (d.max - d.min), l);
  };

  // ---------------------------------------------------------------- cifras y leyenda
  function cifras() {
    const u = refActual(), L = limites(u);
    let frente = null;
    for (const t of S.m.tramos) {
      const nx = S.h[t.id].nx, km0 = KM[t.de] ?? 0, largo = t.largo_m / 1000;
      for (let i = 0; i < nx; i++) {
        const v = valor(t.id, ti, i);
        const v0 = !S.fondo || param === 'ph' || esMetal(param) ? valor(t.id, 0, i) : valorFondo(t.id, ti, IDX[param], i);
        const fuera = fueraDeNorma(v, L), antes = fueraDeNorma(v0, L);
        if (fuera && (!antes || (param === 'ph' ? Math.abs(v - v0) > 0.3 : v > 1.5 * v0)))
          frente = Math.max(frente ?? 0, km0 + (i + 0.5) / nx * largo);
      }
    }
    const ult = S.m.tramos.find((t) => t.a === 'MAR');
    let kg = 0;
    if (ult && param !== 'ph' && S.fondo) {
      const h = S.h[ult.id], nx = h.nx, s = R.ESPECIES.indexOf(esMetal(param) ? 'mn' : param);
      const f = esMetal(param) ? METALES[param].r : 1;
      const flujo = (j) => S.caudal(ult.id, S.t_h[j]) * f * (S.c[ult.id][(j * NS + s) * nx + nx - 1] - valorFondo(ult.id, j, s, nx - 1));
      for (let j = 1; j <= ti; j++) kg += (flujo(j) + flujo(j - 1)) / 2 * (S.t_h[j] - S.t_h[j - 1]) * 3600 / 1000;
    }
    const masa = !S.fondo ? '…' : kg < 1 ? '0' : kg < 1000 ? `${nf(kg, 0)} kg` : `${nf(kg / 1000, kg < 1e4 ? 1 : 0)} t`;
    $('#sim-numeros').innerHTML =
      `<div><span><span>Frente sobre</span> ${esc(u ? u.nombre : 'la referencia')}</span>` +
      `<b>${frente == null ? '<span>ninguno</span>' : `km ${nf(frente, 0)}`}</b></div>` +
      (param === 'ph' ? '' :
        `<div><span><span>${esMetal(param) ? NOMBRE_METAL[param].split(' ')[0] : param === 'cu' ? 'Cobre' : param === 'so4' ? 'Sulfato' : 'Manganeso'}</span>` +
        `<span> que ya llegó al mar</span></span><b>${masa}</b></div>`) +
      `<div><span>Momento</span><b>${preset === 'evento' ? fechaHora(S.t_h[ti]) : `${nf(S.t_h[ti], 1)} h`}</b></div>`;

    dibujarLeyenda(u);
  }

  // Leyenda continua: la barra de color con sus marcas y, encima, la referencia elegida.
  function dibujarLeyenda(u) {
    const E = window.ESCALA, lim = limiteRef(), d = E.dominio(param, lim);
    $('#sim-leytitulo').innerHTML = `${esc(d.nombre)} <span>(${esc(d.unidad || 'unidades de pH')})</span>`;
    $('#sim-escala').style.background = E.gradiente(param);
    $('#sim-leynums').innerHTML = E.marcas(param, lim)
      .map((m) => `<span style="left:${(m.f * 100).toFixed(1)}%">${esc(m.t)}</span>`).join('');
    const marca = $('#sim-leymarca'), L = limites(u);
    if (!u || (L.alto == null && L.bajo == null)) {
      marca.hidden = true; $('#sim-leyref').textContent = ''; return;
    }
    marca.hidden = false;
    // en pH la norma es una banda, y se dibuja como tal sobre la barra
    const f0 = L.bajo != null ? E.fraccion(param, L.bajo, lim) : E.fraccion(param, L.alto, lim);
    marca.style.left = (f0 * 100).toFixed(1) + '%';
    marca.style.width = L.bajo != null ? ((E.fraccion(param, L.alto, lim) - f0) * 100).toFixed(1) + '%' : '';
    marca.classList.toggle('banda', L.bajo != null);
    $('#sim-leyref').textContent = textoRef(u);
  }

  // ---------------------------------------------------------------- serie
  function dibujarSerie() {
    const svg = d3.select('#sim-grafico');
    const caja = $('#sim-grafico').parentElement;
    const W = Math.max(320, caja.clientWidth - 8), H = 300;
    svg.attr('viewBox', `0 0 ${W} ${H}`).attr('width', '100%').attr('height', H);
    svg.selectAll('*').remove();
    const mg = {t: 12, r: 14, b: 28, l: 52};
    const series = PUNTOS.map((p) => ({
      p, v: S.t_h.map((_, k) => valor(p.tramo, k, p.celda)),
    }));
    const todos = series.flatMap((s) => s.v).filter((v) => isFinite(v) && v > 0);
    const x = d3.scaleLinear().domain([0, S.t_h[S.t_h.length - 1]]).range([mg.l, W - mg.r]);
    const log = param !== 'ph';
    const y = (log ? d3.scaleLog().domain([Math.max(1e-4, d3.min(todos) || 1e-3), Math.max(1e-3, d3.max(todos) || 1)])
                   : d3.scaleLinear().domain([Math.min(3, d3.min(todos) || 3), Math.max(9, d3.max(todos) || 9)]))
      .range([H - mg.b, mg.t]).nice();
    const ejeX = d3.axisBottom(x).ticks(6)
      .tickFormat((h) => preset === 'evento' ? fechaHora(h).slice(0, 6) : `${h} h`);
    svg.append('g').attr('transform', `translate(0,${H - mg.b})`).attr('class', 'sim-eje').call(ejeX);
    svg.append('g').attr('transform', `translate(${mg.l},0)`).attr('class', 'sim-eje')
      .call(d3.axisLeft(y).ticks(5).tickFormat((v) => log && !Number.isInteger(+Math.log10(v).toFixed(6)) ? '' : v.toLocaleString('es-CL', {maximumFractionDigits: 4})));
    const u = refActual(), lim = u ? (u.max ?? u.min) : null;
    if (lim != null && lim >= y.domain()[0] && lim <= y.domain()[1]) {
      svg.append('line').attr('x1', mg.l).attr('x2', W - mg.r).attr('y1', y(lim)).attr('y2', y(lim))
        .attr('class', 'sim-umbral');
    }
    const col = ['#006f68', '#ecac0b', '#ef5a12', '#810831'];
    series.forEach((s, i) => {
      const linea = d3.line().defined((v) => isFinite(v) && (!log || v > 0))
        .x((_, k) => x(S.t_h[k])).y((v) => y(Math.max(v, y.domain()[0])));
      svg.append('path').datum(s.v).attr('fill', 'none').attr('stroke', col[i % col.length])
        .attr('stroke-width', 2).attr('d', linea);
    });
    if (lim != null && lim >= y.domain()[0] && lim <= y.domain()[1])
      svg.append('text').attr('x', mg.l + 6).attr('y', y(lim) - 6)
        .attr('class', 'sim-umbral-t').text(textoRef(u));
    svg.append('line').attr('class', 'sim-ahora')
      .attr('x1', x(S.t_h[ti])).attr('x2', x(S.t_h[ti])).attr('y1', mg.t).attr('y2', H - mg.b);
    $('#sim-serieley').innerHTML = series.map((s, i) =>
      `<span><i style="background:${col[i % col.length]}"></i>${esc(s.p.corto || s.p.id)}</span>`).join('');
    $('#sim-serienota').textContent = param === 'ph'
      ? 'pH calculado desde la alcalinidad, el carbono inorgánico disuelto y la acidez del aluminio, el hierro y el cobre de la descarga. Reproduce el pulso ácido, aunque algo más ácido que lo medido; en los días sin pulso queda bajo lo medido, porque el modelo todavía no deja escapar CO₂ al aire. El mapa del Resumen usa solo mediciones.'
      : esMetal(param)
        ? `Estimado como el manganeso que trajo la descarga por el cociente ${NOMBRE_METAL[param].split(' ')[0].toLowerCase()}/manganeso medido en SF-VTO (mediana de ${METALES[param].n} muestras; la mitad central entre ${nf(METALES[param].p25 / METALES[param].r * 100, 0)} % y ${nf(METALES[param].p75 / METALES[param].r * 100, 0)} % de la mediana). En Los Almendros el cociente medido es ${nf(METALES[param].deriva, 2)} veces el de SF-VTO. Es solo lo que aportó la descarga, sin el fondo del río. Escala logarítmica.`
        : 'Escala logarítmica. La línea vertical marca el momento que muestra el mapa.';
  }

  // ---------------------------------------------------------------- barra de tiempo
  function dibujarDias() {
    const n = 6, ult = S.t_h[S.t_h.length - 1];
    $('#sim-dias').innerHTML = Array.from({length: n}, (_, i) => {
      const h = ult * i / (n - 1);
      return `<span>${preset === 'evento' ? fechaHora(h).slice(0, 6) : `${nf(h, 0)} h`}</span>`;
    }).join('');
  }
  function botonPlay(reproduciendo) {
    const b = $('#rs-play');
    b.setAttribute('aria-pressed', String(reproduciendo));
    b.setAttribute('aria-label', reproduciendo ? 'Pausar' : 'Reproducir');
    b.title = reproduciendo ? 'Pausar' : 'Reproducir';
    b.querySelector('use').setAttribute('href', reproduciendo ? '#ic-pause' : '#ic-play');
  }
  function reproducir() {
    const activo = $('#rs-play').getAttribute('aria-pressed') === 'true';
    clearInterval(timer); timer = null;
    botonPlay(!activo);
    if (activo) return;
    // El cuadro se mantiene en 90 ms, que es lo que cuesta repintar con holgura; la velocidad
    // cambia cuántos pasos avanza cada cuadro, no cada cuánto se dibuja. Así 4x es de verdad
    // cuatro veces más rápido y no una sucesión de cuadros perdidos.
    let resto = 0;
    timer = setInterval(() => {
      resto += Number($('#rs-rate').value) || 1;
      while (resto >= 1 && ti < S.t_h.length - 1) { ti++; resto--; }
      if (resto >= 1) { ti = 0; resto = 0; }
      $('#sim-rango').value = ti;
      dibujar();
      if (ti === S.t_h.length - 1) { clearInterval(timer); timer = null; botonPlay(false); }
    }, 90);
  }

  function dibujar() { if (!S) return; cifras(); dibujarMapa(); dibujarSerie(); }

  // ---------------------------------------------------------------- video
  // El mismo encuadre, dibujado cuadro a cuadro en un canvas y grabado con MediaRecorder. Todo
  // ocurre en el navegador: el relieve ya está en la página, así que no se baja nada.
  const FORMATOS = [['video/mp4;codecs=avc1.640028', 'mp4'], ['video/mp4;codecs=avc1', 'mp4'],
                    ['video/mp4', 'mp4'], ['video/webm;codecs=vp9', 'webm'],
                    ['video/webm;codecs=vp8', 'webm'], ['video/webm', 'webm']];
  const formatoVideo = () => typeof MediaRecorder === 'undefined'
    ? null : FORMATOS.find(([m]) => MediaRecorder.isTypeSupported(m));
  let grabando = false;

  function marcoVideo(g, W, H, enc, pares, k) {
    const e = Math.max(1, Math.min(2.4, W / 1280 * 1.15));       // escala tipográfica
    const img = $('#sim-cuenca .basemap');
    g.fillStyle = '#e7f2f2'; g.fillRect(0, 0, W, H);
    g.save(); g.translate(enc.tx, enc.ty); g.scale(enc.s, enc.s);
    try { g.drawImage(img, 0, 0, 4096, 2560); } catch (_) { /* el relieve aún no carga */ }
    g.restore();
    // cauce
    // Primero el borde oscuro de todo el cauce, en un solo trazo, y después el color de cada tramo. Los tramos
    // miden menos que el ancho del borde: si cada uno pintara su borde y su color, el borde del siguiente taparía
    // el color del anterior y el video quedaría casi negro.
    g.lineCap = 'round'; g.lineJoin = 'round';
    const pts = rio.map((q) => enc.px(q));
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.strokeStyle = 'rgba(21,36,44,.55)'; g.lineWidth = 8 * e; g.stroke();
    g.lineWidth = 4.6 * e;
    for (let i = 1; i < pts.length; i++) {
      g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]);
      g.strokeStyle = color(valorKm(pares, (rio[i - 1].km + rio[i].km) / 2, k));
      g.stroke();
    }
    // hitos
    g.font = `650 ${12 * e}px "DM Sans", system-ui, sans-serif`; g.textBaseline = 'middle';
    for (const et of etiquetasHitos(enc, pares, k, W, 17 * e, 6.7 * e)) {
      g.beginPath(); g.arc(et.x, et.y, 4.5 * e, 0, 7);
      g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.6 * e; g.strokeStyle = '#163547'; g.stroke();
      if (Math.abs(et.ty - et.y) > 1) {
        g.beginPath(); g.moveTo(et.x, et.y); g.lineTo(et.x + (et.izq ? -6 : 6) * e, et.ty);
        g.lineWidth = e; g.strokeStyle = '#16354788'; g.stroke();
      }
      g.textAlign = et.izq ? 'right' : 'left';
      g.lineWidth = 3.4 * e; g.strokeStyle = 'rgba(255,255,255,.85)';
      g.strokeText(et.texto, et.x + (et.izq ? -8 : 8) * e, et.ty);
      g.fillStyle = '#163547'; g.fillText(et.texto, et.x + (et.izq ? -8 : 8) * e, et.ty);
    }
    g.textAlign = 'left';
    // cabecera
    const pad = 16 * e;
    g.fillStyle = 'rgba(0,112,106,.92)'; g.fillRect(0, 0, W, 64 * e);
    g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    g.font = `800 ${21 * e}px "DM Sans", system-ui, sans-serif`;
    g.fillText(`${PARAMS.find((x) => x[0] === param)[1]} · ${PRESETS[preset].nombre}`.slice(0, 80), pad, 27 * e);
    g.font = `500 ${13 * e}px "DM Sans", system-ui, sans-serif`; g.globalAlpha = .92;
    g.fillText('Derrame de Los Bronces · estero San Francisco, río Mapocho y Maipo · simulación riosim', pad, 49 * e);
    g.globalAlpha = 1;
    g.font = `800 ${26 * e}px "DM Sans", system-ui, sans-serif`; g.textAlign = 'right';
    g.fillText(preset === 'evento' ? fechaHora(S.t_h[k]) : `${nf(S.t_h[k], 1)} h`, W - pad, 41 * e);
    g.textAlign = 'left';
    // leyenda continua, con la referencia marcada sobre la barra
    const E = window.ESCALA, limV = limiteRef(), dom = E.dominio(param, limV);
    const bw = 300 * e, bh = 16 * e, bx = pad, by = H - 54 * e;
    g.fillStyle = 'rgba(255,255,255,.94)';
    g.fillRect(bx - 10 * e, by - 30 * e, bw + 20 * e, 72 * e);
    g.fillStyle = '#163547'; g.font = `700 ${13 * e}px "DM Sans", system-ui, sans-serif`;
    g.fillText(dom.unidad ? `${dom.nombre} (${dom.unidad})` : dom.nombre, bx, by - 12 * e);
    for (let i = 0; i < bw; i++) {
      const f = i / (bw - 1);
      g.fillStyle = colorEnFraccion(f);
      g.fillRect(bx + i, by, 1.2, bh);
    }
    g.fillStyle = '#4c606d'; g.font = `600 ${11 * e}px "DM Sans", system-ui, sans-serif`; g.textAlign = 'center';
    for (const m of E.marcas(param, limV)) g.fillText(m.t, bx + m.f * bw, by + bh + 13 * e);
    const u = refActual(), lim = limV || null;
    if (lim != null) {
      const fx = bx + E.fraccion(param, lim, limV) * bw;
      g.strokeStyle = '#163547'; g.lineWidth = 2 * e;
      g.beginPath(); g.moveTo(fx, by - 3 * e); g.lineTo(fx, by + bh + 3 * e); g.stroke();
      g.textAlign = 'left';
      g.fillText(`${u.nombre} · ${nf(lim, lim < 1 ? 2 : 1)}`, bx, by + bh + 27 * e);
    }
    g.textAlign = 'left';
    // atribución
    g.textAlign = 'right'; g.font = `500 ${11 * e}px "DM Sans", system-ui, sans-serif`;
    const at = 'Relieve © OpenFreeMap, OpenMapTiles y colaboradores de OpenStreetMap · github.com/miguelcarcamov/mapocho_sim';
    const aw = g.measureText(at).width + 12 * e;
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(W - aw - 4, H - 20 * e, aw, 18 * e);
    g.fillStyle = '#163547'; g.fillText(at, W - 10, H - 7 * e); g.textAlign = 'left';
  }

  async function grabarVideo() {
    const est = $('#sim-vid-est'), prog = $('#sim-vid-prog'), btn = $('#sim-vid-btn');
    if (grabando || !S) return;
    const fmt = formatoVideo();
    if (!fmt) { est.textContent = 'Este navegador no puede grabar video (MediaRecorder).'; return; }
    const [W, H] = $('#sim-vid-res').value.split('x').map(Number);
    const seg = +$('#sim-vid-dur').value, fps = 30, N = seg * fps;
    grabando = true; btn.disabled = true; prog.hidden = false; prog.value = 0;
    try {
      const e0 = Math.max(1, Math.min(2.4, W / 1280 * 1.15));
      // deja libre la franja de la cabecera y la de la leyenda
      const enc = encuadre(W, H, 30 * e0, 48 * e0, 44 * e0), pares = porKm();
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d');
      const flujo = cv.captureStream(0), pista = flujo.getVideoTracks()[0];
      const rec = new MediaRecorder(flujo, {mimeType: fmt[0], videoBitsPerSecond: W >= 1920 ? 10e6 : 6e6});
      const trozos = [];
      rec.ondataavailable = (ev) => ev.data.size && trozos.push(ev.data);
      const fin = new Promise((r) => { rec.onstop = r; });
      marcoVideo(g, W, H, enc, pares, 0); rec.start();
      if (pista.requestFrame) pista.requestFrame();
      const nT = S.t_h.length, t0 = performance.now();
      for (let f = 0; f < N; f++) {
        const k = Math.round(f / (N - 1) * (nT - 1));
        marcoVideo(g, W, H, enc, pares, k);
        if (pista.requestFrame) pista.requestFrame();
        prog.value = (f + 1) / N;
        est.innerHTML = `<span>Grabando</span> ${f + 1}/${N} <span>cuadros; mantén esta pestaña visible.</span>`;
        const espera = t0 + (f + 1) * 1000 / fps - performance.now();
        await new Promise((r) => setTimeout(r, Math.max(0, espera)));
      }
      rec.stop(); await fin;
      const blob = new Blob(trozos, {type: fmt[0].split(';')[0]});
      const a_ = document.createElement('a');
      a_.href = URL.createObjectURL(blob);
      a_.download = `riosim_${param}_${preset}_${W}x${H}.${fmt[1]}`;
      document.body.appendChild(a_); a_.click(); a_.remove();
      setTimeout(() => URL.revokeObjectURL(a_.href), 60000);
      est.textContent = `Listo: ${a_.download} (${nf(blob.size / 1e6, 1)} MB, ${fmt[1].toUpperCase()}).`;
    } catch (err) {
      est.textContent = `No se pudo grabar: ${err.message}`;
    }
    grabando = false; btn.disabled = false; prog.hidden = true;
  }

  // ---------------------------------------------------------------- arranque
  function montar() {
    construirFormulario();
    $('#sim-presets').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (b) aplicarPreset(b.dataset.k);
    });
    $('#sim-params').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      param = b.dataset.p; $('#cl-species').value=param;
      for (const x of $$('.sim-chip')) x.setAttribute('aria-pressed', String(x.dataset.p === param));
      refI = 0; llenarReferencias(); dibujar();
    });
    $('#sim-referencia').addEventListener('change', (e) => { refI = +e.target.value; dibujar(); });
    $('#sim-form').addEventListener('input', (e) => {
      if(e.target.id==='sim-elegir')return;
      if (e.target.id.startsWith('sim-d-') || e.target.id.startsWith('sim-q-')) marcar($('#' + e.target.id + '-sello'), 'tuyo');
      clearTimeout(montar.t); montar.t = setTimeout(recalcular, 250);
    });
    $('#sim-reset').addEventListener('click', () => aplicarPreset(preset));
    $('#sim-rango').addEventListener('input', (e) => { ti = +e.target.value; dibujar(); });
    $('#rs-play').addEventListener('click', reproducir);
    $('#sim-vid-btn').addEventListener('click', grabarVideo);
    {
      const fmt = formatoVideo();
      if (!fmt) $('#sim-vid-est').textContent = 'Este navegador no permite grabar video.';
      else $('#sim-vid-est').innerHTML = `<span>Se descargará en</span> ${fmt[1].toUpperCase()}, ` +
        '<span>con el episodio, el parámetro y la referencia que tengas elegidos. Mantén la pestaña visible mientras graba.</span>';
    }
    $('#sim-prev').addEventListener('click', () => { ti = Math.max(0, ti - 6); $('#sim-rango').value = ti; dibujar(); });
    $('#sim-next').addEventListener('click', () => { ti = Math.min(S.t_h.length - 1, ti + 6); $('#sim-rango').value = ti; dibujar(); });
    for (const x of $$('.sim-chip')) x.setAttribute('aria-pressed', String(x.dataset.p === param));
    llenarReferencias();
    aplicarPreset('evento');
  }
  function llenarReferencias() {
    const us = umbrales();
    const i = us.findIndex((u) => u.id === 'nch1333');       // la referencia del mapa del resumen
    refI = i >= 0 ? i : 0;
    $('#sim-referencia').value = String(refI);
    $('#sim-referencia').innerHTML = us.map((u, i) =>
      `<option value="${i}"${i === refI ? ' selected' : ''}>${esc(textoRef(u))}</option>`).join('')
      || '<option value="0">sin referencia</option>';
  }

  window.dash.draw('simulador', () => {
    if (!montado) { montado = true; montar(); return; }
    dibujar();                                  // al volver a la pestaña o al cambiar el ancho
  });
})();
