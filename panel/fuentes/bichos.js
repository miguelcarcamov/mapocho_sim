// Galería de especies de los ensayos de toxicidad: un dibujo por especie y una calavera
// cuando el manganeso medido en el punto elegido supera la concentración que la daña.
(() => {
  const L = window.LB, { nf, fv, ST } = L;

  // Dibujos: cada uno es un trazado sobre una caja de 64 × 44
  const DIB = {
    salmonido: 'M4 22c8-11 20-16 30-16 9 0 16 5 20 10l6-7v26l-6-7c-4 5-11 10-20 10-10 0-22-5-30-16z M34 10c3 2 5 6 5 12s-2 10-5 12 M18 22c3-4 7-6 11-7',
    pez: 'M6 22c7-9 17-13 25-13 8 0 14 4 18 9l9-6-3 10 3 10-9-6c-4 5-10 9-18 9-8 0-18-4-25-13z M28 13c2 3 3 6 3 9s-1 6-3 9',
    cebra: 'M6 22c7-9 17-13 25-13 8 0 14 4 18 9l9-6-3 10 3 10-9-6c-4 5-10 9-18 9-8 0-18-4-25-13z M18 11v22 M24 10v24 M30 11v22 M36 13v18',
    anfipodo: 'M10 20c4-8 13-13 23-13 9 0 16 4 20 10 3 5 2 11-3 14-8 5-20 6-29 2-8-3-13-7-11-13z M18 31l-3 9 M25 34l-2 9 M32 35v9 M39 33l3 9 M46 29l5 8 M50 14l7-5 M52 19l8-2 M16 17a1.6 1.6 0 1 0 .1 0',
    daphnia: 'M24 9c11-2 20 6 21 16 1 9-6 16-15 16-9 0-17-6-18-15-1-7 4-15 12-17z M24 9 13 3 M18 18c2-3 6-4 9-3 M39 33l11 9 M28 15a2 2 0 1 0 .1 0',
    larva: 'M8 26c4-8 10-10 14-6 4 4 2 10 6 12 5 2 9-3 12-8 3-6 9-7 13-2 M10 20c2-2 4-2 5 0',
    almeja: 'M32 8c12 0 22 8 24 18 1 5-3 10-9 10H17c-6 0-10-5-9-10C10 16 20 8 32 8z M32 8v28 M22 13 16 34 M42 13l6 21',
    caracol: 'M26 36c-9 0-16-7-16-15 0-7 5-13 12-13 6 0 11 4 11 10 0 5-3 8-7 8-3 0-5-2-5-5 0-2 1-4 3-4 M26 36h20c4 0 7-3 7-7 M48 16l4-7 M53 18l5-5',
    gusano: 'M4 30c6-10 12 6 18-4s12 6 18-4 12 6 18-4 M8 26c1-1 2-1 3 0',
    alga: 'M32 38c-7 0-13-6-13-13s6-13 13-13 13 6 13 13-6 13-13 13z M32 12v26 M19 25h26 M23 16l18 18 M41 16 23 34',
    planta: 'M20 22c0-6 5-10 12-10s12 4 12 10-5 10-12 10-12-4-12-10z M32 32v10 M28 42c0 2 2 3 4 3s4-1 4-3 M10 28c0-4 3-7 7-7 M47 28c0-4 3-7 7-7',
    sapo: 'M32 12c9 0 16 7 16 15 0 6-4 11-10 13H26c-6-2-10-7-10-13 0-8 7-15 16-15z M24 13a4 4 0 1 1 8 0 M32 13a4 4 0 1 1 8 0 M26 12a1.4 1.4 0 1 0 .1 0 M38 12a1.4 1.4 0 1 0 .1 0 M16 28c-4 1-7 5-7 9 M48 28c4 1 7 5 7 9 M26 32c4 2 8 2 12 0',
    isopodo: 'M18 15c9-5 20-5 28 2 4 4 4 10 0 14-8 7-20 7-28 1-5-4-5-13 0-17z M22 14l-1-7 M30 12v-8 M38 13l2-7 M22 32l-2 8 M30 34v8 M38 33l2 8 M46 30l5 7 M12 18l-6-5 M12 26l-7 2',
    tubifex: 'M6 34c3-9 8-11 11-6 3 5 0 12 4 14 5 3 9-4 10-11 2-9 7-13 12-9 M44 22c3-2 7-1 9 2 M8 28c1-1 2-1 3 0',
  };
  const ESPECIE = {
    'Oncorhynchus kisutch': 'salmonido', 'Oncorhynchus mykiss': 'salmonido', 'Salvelinus fontinalis': 'salmonido', 'Salmo trutta': 'salmonido',
    'Pimephales promelas': 'pez', 'Agosia chrysogaster': 'pez', 'Danio rerio': 'cebra',
    'Hyalella azteca': 'anfipodo', 'Daphnia magna': 'daphnia', 'Ceriodaphnia dubia': 'daphnia',
    'Chironomus tentans': 'larva', 'Megalonaias nervosa': 'almeja', 'Lampsilis siliquoidea': 'almeja',
    'Lymnaea stagnalis': 'caracol', 'Aeolosoma sp.': 'gusano', 'Tubifex tubifex': 'tubifex',
    'Bufo boreas boreas': 'sapo', 'Asellus aquaticus': 'isopodo', 'Crangonyx pseudogracilis': 'anfipodo', 'Salmo trutta': 'salmonido',
    'Pseudokirchneriella subcapitata': 'alga', 'Scenedesmus quadricauda': 'alga', 'Lemna minor': 'planta',
  };
  function dibujo(clave, clase) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 64 46'); s.setAttribute('class', clase); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', DIB[clave] || DIB.pez); s.append(p); return s;
  }
  dash.draw('bichos', (el) => {
    const D = L.need(el, 'vida_ensayos', 'vida_modelos'); if (!D) return;
    const [ens, mods] = D;
    const exp = ST.bexp, pt = ST.bpt;
    const ind = exp === 'corto' ? 'cociente_corto_max' : 'cociente_largo_medio';
    const fila = mods.find((m) => m.punto === pt && m.indicador === ind);
    const umbral = exp === 'corto' ? 7.98 : 0.53;
    const conc = fila ? fila.valor * umbral : null;               // Mn disuelto en ese punto, en mg/L
    const lista = ens.filter((e) => e.exposicion === exp).sort((a, b) => a.mg_L - b.mg_L);
    const afectadas = conc == null ? 0 : lista.filter((e) => conc >= e.mg_L).length;

    el.replaceChildren();
    const cab = document.createElement('p'); cab.className = 'bi-cab';
    cab.textContent = conc == null ? 'Sin dato para este punto.'
      : (exp==='corto'?'El máximo estimado':'El promedio estimado')+' de manganeso disuelto en '+L.PT[pt].n+' fue de '+fv(conc)+' mg/L. Ese valor igualó o superó el de '+afectadas+' de los '+lista.length+' ensayos. Para saber qué ocurrió con las especies del río se necesitan observaciones en terreno.';
    el.append(cab);

    const grid = document.createElement('div'); grid.className = 'bi-grid';
    lista.forEach((e) => {
      const muere = conc != null && conc >= e.mg_L;
      const vive = /vive|género/.test(e.presencia);
      const c = document.createElement('figure');
      c.className = 'bi-c' + (muere ? ' bi-muere' : '') + (vive ? ' bi-vive' : '');
      const marco = document.createElement('div'); marco.className = 'bi-marco';
      marco.append(dibujo(ESPECIE[e.especie], 'bi-dib'));

      const cap = document.createElement('figcaption');
      const n = document.createElement('div'); n.className = 'bi-n'; n.textContent = e.comun[0].toUpperCase()+e.comun.slice(1);
      const sp = document.createElement('div'); sp.className = 'bi-sp'; sp.textContent = e.especie;
      const v = document.createElement('div'); v.className = 'bi-v';
      v.textContent = e.efecto+' · '+e.duracion+' · '+fv(e.mg_L)+' mg/L';
      const p = document.createElement('div'); p.className = 'bi-p'; p.textContent = e.presencia;
      cap.append(n, sp, v, p);
      if(muere){const badge=document.createElement('span');badge.className='reached';badge.textContent='Iguala o supera el valor del ensayo';cap.append(badge);} c.append(marco, cap);
      c.title = e.detalle_presencia || '';
      grid.append(c);
    });
    el.append(grid);
  });
})();
