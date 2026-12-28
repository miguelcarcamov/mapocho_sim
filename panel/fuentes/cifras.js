// Cifras del texto que salen de los datos: {{id}}, {{id.campo}}, {{id.campo:decimales}} o {{id:sN}} (N cifras
// significativas), donde id es una fila de
// la tabla «resumen» (panel/analisis/codigo/analisis.py) y campo es valor (por defecto), lo o hi. Se reemplazan
// en el texto de la página antes de que corra la traducción, así que cada frase conserva su traducción: el
// diccionario reconoce la frase con cualquier número. Una recalibración cambia las cifras sin tocar el texto.
(() => {
  const filas = Object.fromEntries(((window.__DATOS || {}).resumen || []).map((r) => [r.id, r]));
  const marca = /\{\{([a-z0-9_]+)(?:\.(valor|lo|hi))?(?::(s?\d))?\}\}/g;
  const cifra = (id, campo = 'valor', d = 0) => {
    const v = filas[id]?.[campo];
    if (typeof v === 'string') return v;              // fechas y horas: «20/12», «20:44»
    if (v == null || !isFinite(v)) { console.warn('cifra sin dato:', id, campo); return '—'; }
    const sig = String(d).startsWith('s');
    const o = sig ? { maximumSignificantDigits: +String(d).slice(1), minimumSignificantDigits: +String(d).slice(1) }
      : { minimumFractionDigits: +d, maximumFractionDigits: +d };
    return Number(v).toLocaleString('es-CL', { ...o, useGrouping: 'always' }).replace(/^-/, '−');   // signo menos tipográfico
  };
  const texto = (s) => s.replace(marca, (_, id, campo, d) => cifra(id, campo || 'valor', d || 0));
  window.LBcifras = { cifra, texto };
  // Último día simulado en el idioma elegido: «26 de diciembre», «December 26», «26 de dezembro».
  const LOC = { es: 'es-CL', en: 'en-US', pt: 'pt-BR' };
  window.fechaFin = (anio) => new Intl.DateTimeFormat(LOC[document.querySelector('#idioma')?.value] || LOC.es,
    { day: 'numeric', month: 'long', ...(anio ? { year: 'numeric' } : {}), timeZone: 'UTC' })
    .format(new Date(window.__DATOS.cortes[0].fin_mapa.slice(0, 10) + 'T12:00Z'));
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) if (n.data.includes('{{') && !n.parentElement.closest('script,style')) n.data = texto(n.data);
})();
