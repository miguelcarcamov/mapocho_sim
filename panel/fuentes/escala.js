// Escala de color del río, compartida por el mapa del resumen y el del simulador.
//
// Es continua y segura para daltonismo. Para las concentraciones usa hawaii, de las escalas
// científicas de Crameri, recorrida al revés: va del verde agua (bajo la referencia) al oliva en el
// límite, y de ahí al rojo y al magenta cuanto más grave. Su luminosidad baja de forma pareja de un
// extremo al otro, así que quien no distingue el rojo del verde la sigue leyendo como «más oscuro,
// peor». El pH usa vik, divergente en torno al 7, porque ahí lo que importa no es «más» sino «hacia
// qué lado»: ácido en rojo oscuro, alcalino en azul, y el agua neutra casi sin color.
//
// Las concentraciones se reparten en logaritmo, porque el derrame cubre cinco órdenes de magnitud:
// del fondo del río, centésimas de mg/L, a los miles de la solución sin neutralizar.
(() => {
  'use strict';

  // Rampas de Fabio Crameri, «Scientific colour maps» (zenodo.org/records/8409685, CC BY 4.0).
  // HAWAII es hawaii invertida desde el 10 % (sin el celeste del extremo), en 16 pasos.
  const HAWAII = [[147,234,227], [138,234,205], [141,231,171], [154,222,132], [168,205,92], [175,185,63], [177,164,48], [175,143,45], [172,125,48], [168,110,54], [165,96,61], [161,84,68], [158,71,77], [153,56,89], [147,37,103], [138,0,121]];
  // Probabilidad (mar, #63): rampa secuencial de un solo tono, morado de claro a oscuro, para que no se
  // confunda con la de concentraciones. Empieza en un lila ya visible: el 0 % no se dibuja y las probabilidades
  // bajas tienen que distinguirse del mar del fondo.
  const MORADO = [[196, 160, 212], [172, 125, 196], [160, 110, 182], [124, 72, 154], [84, 39, 119], [45, 12, 75]];
  const VIK = [[39, 4, 8], [84, 41, 35], [128, 78, 61], [167, 111, 85], [197, 154, 132],
               [224, 200, 188], [247, 245, 244], [188, 208, 221], [128, 166, 189], [81, 129, 160],
               [56, 92, 122], [31, 53, 83], [2, 10, 39]];

  // Dominio de cada parámetro. Las concentraciones se anclan a la referencia elegida: el color dice
  // cuántas veces la norma, desde la décima parte del límite hasta cien veces el límite. Así la
  // rampa entera sirve para el rango que importa, en vez de gastarse en concentraciones que el río
  // nunca tuvo. Si no hay referencia, se usa el límite de riego del manganeso.
  const BASE = {
    mn: {unidad: 'mg/L', nombre: 'Manganeso total', limite: 0.2},
    cu: {unidad: 'mg/L', nombre: 'Cobre total', limite: 0.2},
    so4: {unidad: 'mg/L', nombre: 'Sulfato', limite: 250},
    // Metales que el modelo no transporta, estimados con el SO₄ de la descarga (#13); límites de riego
    zn: {unidad: 'mg/L', nombre: 'Zinc total (estimado)', limite: 2},
    cd: {unidad: 'mg/L', nombre: 'Cadmio total (estimado)', limite: 0.01},
    ni: {unidad: 'mg/L', nombre: 'Níquel total (estimado)', limite: 0.2},
    ph: {unidad: '', nombre: 'pH', min: 1, max: 13, log: false, rampa: VIK, marcas: [1, 4, 7, 10, 13]},
    // El mar va dos o tres órdenes por debajo del río: el 85 % de la pluma queda bajo el piso de la
    // escala fluvial. Para que se lea algo usa sus propias décadas, con la misma rampa y el límite
    // de riego marcado igual. Un color no significa aquí lo mismo que en el río; por eso la leyenda
    // del mar lleva siempre sus números.
    mar: {unidad: 'mg/L', nombre: 'Manganeso disuelto en el mar', limite: 0.2,
          min: 0.001, max: 2, marcas: [0.001, 0.01, 0.2, 2]},
    // Los canales no muestran una concentración sino cuánto queda de la inicial: misma rampa, para
    // que cada color signifique lo mismo en todo el panel.
    prob: {unidad: '%', nombre: 'Probabilidad de superar el límite de riego', min: 0, max: 1, log: false,
           rampa: MORADO, marcas: [0, .25, .5, .75, 1], porciento: true},
    frac: {unidad: '%', nombre: 'Fracción del valor inicial', min: 0, max: 1, log: false,
           marcas: [0, .25, .5, .75, 1], porciento: true},
  };
  // Cada especie en el mar (mar_mn, mar_cu, …, #63): misma rampa, décadas del mar ancladas a su límite de
  // riego, de la 200.ª parte a diez veces el límite. Para el manganeso es exactamente la escala «mar».
  function delMar(param) {
    const e = BASE[param.slice(4)];
    if (!e || e.log === false) return null;
    const l = e.limite;
    return {unidad: e.unidad, nombre: e.nombre.replace(/ total| \(estimado\)/g, '') + ' en el mar', limite: l,
            min: l / 200, max: l * 10, marcas: [l / 200, l / 20, l, l * 10]};
  }
  function dominio(param, limite) {
    const b = (param.startsWith('mar_') && delMar(param)) || BASE[param] || BASE.mn;
    if (b.log === false) return b;
    const l = limite > 0 ? limite : b.limite;
    // Casi todas las concentraciones se anclan al límite de riego: una década por debajo, dos por
    // encima. El mar trae su propio rango escrito, porque está dos órdenes más abajo.
    if (b.min != null && b.max != null) return {...b, log: true, limite: l};
    return {...b, log: true, min: l / 10, max: l * 100, limite: l};
  }

  const lim = (x, a, b) => Math.max(a, Math.min(b, x));

  function interpolar(rampa, f) {
    const x = lim(f, 0, 1) * (rampa.length - 1), i = Math.min(rampa.length - 2, Math.floor(x)), u = x - i;
    const c = rampa[i].map((v, k) => Math.round(v + (rampa[i + 1][k] - v) * u));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }

  // Posición de un valor dentro del dominio, entre 0 y 1.
  function fraccion(param, v, limite) {
    const d = dominio(param, limite);
    if (!isFinite(v)) return 0;
    if (!d.log) return lim((v - d.min) / (d.max - d.min), 0, 1);
    const a = Math.log10(d.min), b = Math.log10(d.max);
    return lim((Math.log10(Math.max(v, d.min)) - a) / (b - a), 0, 1);
  }

  const rampaDe = (param) => (BASE[param] || BASE.mn).rampa || HAWAII;

  window.ESCALA = {
    dominio,
    fraccion,
    color: (param, v, limite) => interpolar(rampaDe(param), fraccion(param, v, limite)),
    // En pasos, para que tramos vecinos con el mismo color se dibujen como uno solo. Con 48 pasos
    // el ojo no distingue el escalón y el mapa anima holgado.
    colorQ: (param, v, limite, n = 48) =>
      interpolar(rampaDe(param), Math.round(fraccion(param, v, limite) * n) / n),
    // Degradado para la leyenda, en el mismo orden en que se recorre el dominio.
    gradiente(param) {   // el degradado no depende del dominio: es la rampa completa
      const r = rampaDe(param);
      return 'linear-gradient(90deg,' + r.map((_, i) => interpolar(r, i / (r.length - 1)) +
        ' ' + Math.round(i / (r.length - 1) * 100) + '%').join(',') + ')';
    },
    // Marcas del eje de la leyenda: múltiplos de la referencia, o el pH de 3 a 9.
    marcas(param, limite) {
      const d = dominio(param, limite);
      if (!d.log) return (d.marcas || [d.min, d.max]).map((v) => ({
        v, f: fraccion(param, v), t: d.porciento ? Math.round(v * 100) + ' %' : String(v)}));
      const dec = (x) => x >= 100 ? 0 : x >= 1 ? 1 : x >= 0.1 ? 2 : x >= 0.01 ? 3 : x >= 0.001 ? 4 : 5;
      // Por omisión las marcas son múltiplos del límite de riego, que es lo que importa en el río.
      // Si el parámetro trae las suyas escritas, como el mar, se respetan.
      return (d.marcas || [0.1, 1, 10, 100].map((k) => d.limite * k)).map((v0) => {
        const v = v0, k = v / d.limite;
        return {v, f: fraccion(param, v, limite),
                t: v.toLocaleString('es-CL', {minimumFractionDigits: dec(v), maximumFractionDigits: dec(v)}),
                veces: k};
      });
    },
  };
})();
