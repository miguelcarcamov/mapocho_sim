// Bocatomas de agua potable de Aguas Cordillera en el Mapocho (#12). Cada ubicación se cruzó entre fuentes independientes:
// - DGA, registro de derechos de aprovechamiento de la Región Metropolitana (Derechos_Concedidos_XIII_Region.xls,
//   diciembre de 2026), columna «Referencia a puntos conocidos de captación»;
// - CNR, inventario de canales (bocatoma en PSAD56, la misma que usa la red de canales del panel);
// - OpenStreetMap (ODbL), trazado de los canales;
// - SMA, punto de monitoreo 9-268 «Aguas arriba planta San Enrique».
// km: distancia desde la descarga por el eje del modelo. Las tomas del estero El Arrayán (canales La Poza y El Arrayán)
// no van: captan agua del estero, aguas arriba de su junta con el Mapocho.
// Capas de infraestructura del menú «Capas del mapa» (observaciones.js); mapa.js las lee al dibujar.
window.capasMapa={potable:true,riego:false};
// Bocatomas de riego que captan directo del río, con ubicación de la CNR y su km por el eje del modelo.
window.tomasRiego=()=>(window.__DATOS.canales||[]).filter(c=>c.tipo==='Directo'&&c.lon!=null&&c.km_rio!=null);
window.CAPTACIONES=[
 {id:'bollo',nombre:'Canal El Bollo',km:38.48,lat:-33.363714,lon:-70.476775,ribera:'Ribera sur',
  plantas:'San Enrique y, por sus ramales, Los Domínicos',
  fuente:'DGA, expediente ND-1306-336: «Isla San Enrique, kilómetro 2, camino a Farellones». Coincide con la bocatoma del inventario de la CNR y con OpenStreetMap, y queda a 300 m del punto de la SMA «Aguas arriba planta San Enrique».'},
 {id:'dehesa',nombre:'Canal La Dehesa',km:39.77,lat:-33.36254,lon:-70.48874,ribera:'Ribera norte',
  plantas:'Sin confirmar',
  fuente:'DGA, derechos de Aguas Cordillera «mediante bocatoma del canal La Dehesa». Ubicada con el inicio del canal en OpenStreetMap; margen de unos 500 m.'},
 {id:'vitacura',nombre:'Toma unificada Vitacura',km:42.57,lat:-33.367641,lon:-70.517619,ribera:'Ribera norte',
  plantas:'Vitacura, por los canales Metropolitano y Conchalí Unificado',
  fuente:'DGA, derechos de Aguas Cordillera «a través de la bocatoma canal Vitacura». Ubicación del inventario de la CNR.'},
 {id:'logallo',nombre:'Canal Lo Gallo',km:43.87,lat:-33.37428,lon:-70.52703,ribera:'Ribera sur',
  plantas:'Lo Gallo',
  fuente:'DGA, expediente ND-1306-335: «al final de la Av. Escrivá de Balaguer y calle San Damián». Ubicada en esa esquina con OpenStreetMap; margen de unos 150 m.'},
];
