// Cifras del texto que salen de los datos: {{id}}, {{id.campo}} o {{id.campo:decimales}}, donde id es una fila de
// la tabla «resumen» (panel/analisis/codigo/analisis.py) y campo es valor (por defecto), lo o hi. Se reemplazan
// en el texto de la página antes de que corra la traducción, así que cada frase conserva su traducción: el
// diccionario reconoce la frase con cualquier número. Una recalibración cambia las cifras sin tocar el texto.
(() => {
  const filas = Object.fromEntries(((window.__DATOS || {}).resumen || []).map((r) => [r.id, r]));
  const marca = /\{\{([a-z0-9_]+)(?:\.(valor|lo|hi))?(?::(\d))?\}\}/g;
  const cifra = (id, campo = 'valor', d = 0) => {
    const v = filas[id]?.[campo];
    if (v == null || !isFinite(v)) { console.warn('cifra sin dato:', id, campo); return '—'; }
    return Number(v).toLocaleString('es-CL', { minimumFractionDigits: +d, maximumFractionDigits: +d });
  };
  const texto = (s) => s.replace(marca, (_, id, campo, d) => cifra(id, campo || 'valor', d || 0));
  window.LBcifras = { cifra, texto };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) if (n.data.includes('{{') && !n.parentElement.closest('script,style')) n.data = texto(n.data);
})();
