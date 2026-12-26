// Versión local del entorno del dashboard: sirve los conjuntos de datos incrustados
// en conjuntos.js y vuelve a dibujar cuando cambia el tamaño de la ventana.
(() => {
  const DATOS = window.__DATOS || {};
// Textos de presentación. Las tablas originales y los valores exportados se conservan.
const presentacion=Object.create(null);
function rotulos(k,fn){presentacion[k]=DATOS[k].map((r,i)=>({...r,...fn(r,i)}))}
for(const k of ['dga_anual','dga_clima','dga_tendencia'])rotulos(k,r=>({nombre:r.nombre.replaceAll('Rio ','Río ').replace('Arrayan','Arrayán').replace('Antes Junta','antes de la confluencia con el').replace('Antes Estero','antes del estero').replace('Antes Río','antes del río').replace('en Desembocadura','en la desembocadura')}));
rotulos('inf_fallas',(r,i)=>({
 fecha:['25 de noviembre','Desde el 27 de noviembre','19 de diciembre'][i],
 titulo:['Falla eléctrica en las bombas','Sobrecarga de la planta de neutralización','Nuevo derrame de solución ácida'][i],
 que:['El deshielo había dejado poco espacio en las piscinas. Cuando se cortó la luz, las bombas dejaron de funcionar y la solución ácida se desbordó. El punto por donde llegó al estero no tenía medidor de caudal.','La planta recibió un 47 % más de líquido del que podía procesar y solo funcionaba una de las dos líneas que añaden cal para reducir la acidez. Cuando falló el clarificador, el agua llegó al estero con sólidos en suspensión.','Tras una nueva falla en la planta, la solución ácida llegó al estero sin pasar por el proceso de neutralización. El agua del Mapocho adquirió un tono verdoso.'][i],
 aviso:['La empresa dio aviso entre 12 y 16 horas después.','La empresa informó de la descarga el 29 de noviembre.','El tribunal autorizó la paralización temporal de la faena.'][i]
}));
rotulos('inf_exposicion',(r,i)=>({
 via:['Agua potable','Hortalizas regadas con agua del río','Contacto con el río','Sedimentos y polvo','Agua hervida'][i],
 estado:['Abastecimiento alternativo','Faltan mediciones','Evitar el contacto','Faltan mediciones','Los metales permanecen'][i],
 que:['El 1 de diciembre, Aguas Cordillera detuvo seis plantas. Según el informe, Lo Barnechea, Vitacura y Las Condes recibieron agua del Maipo (60 %) y de pozos (40 %). El agua de las plantas detenidas no ingresó a la red.','Las raíces pueden absorber metales del agua de riego. Para saber cuánto llegó a la parte comestible se necesitan análisis de las hortalizas.','Durante la emergencia se recomendó evitar el contacto con el agua del río y no usarla para beber ni para dar de beber a los animales.','Cuando baja el caudal, parte del sedimento puede secarse y dispersarse como polvo. Faltan mediciones para estimar la exposición a los metales por esta vía.','Hervir el agua no elimina los metales disueltos.'][i]
}));
rotulos('inf_plazos',(r,i)=>({
 plazo:['De semanas a meses tras el fin de las descargas','Años o incluso décadas','Sin datos suficientes','Días en el agua y años en el sedimento','Sin datos suficientes'][i],
 por_que:['El tiempo que tarda en renovarse el agua depende de la velocidad de la corriente y de que no haya nuevas descargas.','Los metales se adhieren a partículas del fondo. Si aumenta el caudal o cambia la acidez, pueden volver al agua.','Faltan estudios de las poblaciones antes y después del derrame para determinar cuánto cambiaron y si se recuperaron.','La corriente puede renovar el agua costera en cuestión de días. Parte del manganeso podría permanecer en el fondo marino durante años. Faltan mediciones locales para comprobarlo.','El plazo depende de la cantidad de agua utilizada para regar, su concentración de metales, la acidez del suelo y su capacidad de drenaje.'][i]
}));
rotulos('inf_otros_metales',(r,i)=>({detalle:['Las concentraciones alcanzaron 54,5 veces el límite de riego para el manganeso, 42,1 para el cobre, 10,1 para el cadmio, 7,3 para el hierro y 6,3 para el cobalto. También se detectaron aluminio y zinc.','Se midieron 28,37 mg/L de cobre, unas diez mil veces la concentración que alteró el olfato de los peces en ensayos de laboratorio.','Se registraron 1.371 mg/L de manganeso disuelto, equivalentes a 1,371 g/L.','Respecto de la solución neutralizada anterior, las concentraciones se multiplicaron por 215 en el caso del hierro, por 32 en el del cobre y por 16 en el del arsénico.'][i]}));
rotulos('inf_toxicologia',(r,i)=>({evidencia:['La OMS propone un valor provisional de 0,08 mg/L en el agua potable para proteger a los lactantes que toman fórmula. En un estudio de 362 niños de Quebec, el grupo con mayor exposición obtuvo, en promedio, 6,2 puntos menos de coeficiente intelectual que el grupo con menor exposición.','Entre 1958 y 1970 se midieron cerca de 860 microgramos de arsénico por litro en el agua de Antofagasta. Años después, la mortalidad por cáncer de vejiga alcanzó 6 veces la esperada en hombres y 8,2 veces la esperada en mujeres. El riesgo seguía elevado cuatro décadas después.','Los estudios analizaron la exposición prolongada a través de alimentos o agua. En el Mapocho, el cadmio alcanzó 10,1 veces el límite para riego. Se desconoce cuánto ingirieron las personas.','El informe del Gobierno Regional identificó concentraciones de metales que podrían afectar las raíces de cultivos sensibles.'][i]}));
const lecturas={cociente_corto_max:'Máximo de manganeso disuelto dividido por 7,98 mg/L',cociente_largo_medio:'Promedio de manganeso disuelto durante 25 días dividido por 0,53 mg/L',media96_max:'Mayor concentración media de manganeso disuelto en 96 horas consecutivas',horas_sobre_corto:'Tiempo estimado con más de 7,98 mg/L de manganeso disuelto',ut_veces:'Cambio en la exposición conjunta al manganeso y al cobre respecto del 21 al 24 de noviembre'};
rotulos('vida_modelos',r=>({lectura:lecturas[r.indicador]||(r.indicador.includes('corto')?'Especies potencialmente afectadas por el máximo':'Especies potencialmente afectadas por la concentración media')}));
rotulos('prensa',(r,i)=>({nota:['Se desconoce la hora y si se midió manganeso total o disuelto. Se ubicó la muestra en la confluencia con el Arrayán.','Se desconoce la hora y si se midió manganeso total o disuelto.','La empresa informó el dato por la mañana. La nota no incluye el informe de laboratorio.','Se desconoce la ubicación exacta.','CIPER cita a BioBio Investiga.','La resolución de la SMA citada por Emol expresa el valor con coma decimal. Equivale a unos 7 mg/L.'][i]||r.nota}));

  const dibujos = {}, montados = {};
  const visible = (el) => !el.closest('[hidden]');

  function correr(nombre) {
    document.querySelectorAll('[data-draw="' + nombre + '"]').forEach((el) => {
      if (!visible(el)) return;
      const f = dibujos[nombre];
      try {
        if (typeof f === 'function') f(el);
        else {
          if (!montados[nombre]) { el.replaceChildren(); montados[nombre] = f.mount ? f.mount(el) : {}; }
          f.update(el, montados[nombre]);
        }
      } catch (e) { console.error(nombre, e); }
    });
  }
  const todos = () => Object.keys(dibujos).sort((a,b)=>Number(!['v-umb','v-est','t-est'].includes(a))-Number(!['v-umb','v-est','t-est'].includes(b))).forEach(correr);
  // Un gráfico o tabla que se desplaza de lado tiene que poder recorrerse también con el teclado.
  function desplazables() {
    document.querySelectorAll('.lb-scroll,.lb-chart').forEach((el) => {
      if (el.scrollWidth > el.clientWidth + 1) { if (!el.hasAttribute('tabindex')) { el.tabIndex = 0; el.dataset.desplaza = ''; } }
      else if ('desplaza' in el.dataset) { el.removeAttribute('tabindex'); delete el.dataset.desplaza; }
    });
  }
  let pendiente = 0;
  const revisar = () => { clearTimeout(pendiente); pendiente = setTimeout(desplazables, 250); };

  window.dash = {
    data: (id) => DATOS[id] ? { status: 'ok', data: presentacion[id] || DATOS[id], refreshing: false, truncated: false }
                            : { status: 'missing', data: [], message: 'conjunto no incluido: ' + id },
    draw(nombre, fn) { if (fn) { dibujos[nombre] = fn; correr(nombre); } else correr(nombre); },
    onData(fn) { try { fn(); } catch (e) { console.error(e); } },
    calc() {}, loader() {}, refresh() {}, setLink() {}, setParams() {}, resetParams() {},
    params: () => ({}),
    colors: ['#00877F', '#dc782f', '#4a71bd', '#9c6da8'],
  };

  let temporizador = null, ancho = window.innerWidth;
  addEventListener('resize', () => {
    if (window.innerWidth === ancho) return;
    ancho = window.innerWidth;
    clearTimeout(temporizador); temporizador = setTimeout(todos, 180);
  });
  addEventListener('DOMContentLoaded', () => setTimeout(todos, 0));
  addEventListener('resize', revisar);
  document.addEventListener('click', revisar);
  document.addEventListener('DOMContentLoaded', () => new MutationObserver(revisar).observe(document.body, {subtree: true, childList: true}));
  document.addEventListener('toggle', (e) => {if(e.target.tagName==='DETAILS' && e.target.open) todos();},true);
  window.__redibujar = todos;
})();
