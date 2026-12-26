// Actualización editorial del 25 de diciembre. Las mediciones y los balances conservan sus fechas originales.
(()=>{
 const d=window.__DATOS;
 const anteriores=Object.fromEntries(d.cronologia.map(e=>[e.fecha,e.url]));
 const sma='https://portal.sma.gob.cl/index.php/';
 const fuentes={
 reporte24:['Gobierno de Chile · Reporte Mapocho','https://www.gob.cl/reportemapocho/'],anexo23:['SNIFA · 23 dic','https://snifa.sma.gob.cl/General/Descargar/2071400009425'],
lt:["La Tercera · Pulso", "https://www.latercera.com/pulso/noticia/valen-hasta-45-millones-por-hectarea-los-campos-de-ocho-comunas-de-la-rm-que-podria-complicar-la-crisis-de-los-bronces/"],res:["DGA · Resolución 2425", "https://dga.mop.gob.cl/uploads/sites/13/2026/12/Res-ex-2425-1.pdf"],mall22:["El Maipo · Mallarauco", "https://elmaipo.cl/mallarauco-enfrenta-incertidumbre-por-el-riego-melipilla-se-suma-a-acciones-legales-contra-anglo-american/"],gore:["Gobierno de Santiago", "https://www.gobiernosantiago.cl/2026/12/15/informe-del-gobierno-de-santiago-revela-que-el-manganeso-en-el-rio-mapocho-alcanzo-casi-94-veces-el-limite-para-riego/"],lb:["Municipalidad de Lo Barnechea", "https://lobarnechea.cl/Noticias/nuevo-informe-municipal-revela-que-concentracion-de-manganeso-en-la-cuenca-del-rio-mapocho-aumento-hasta-un-434-cinco-dias-despues-de-la-emergencia-ambiental/"],sn:["SNIFA · documento 44", "https://snifa.sma.gob.cl/General/Descargar/2071300009408"],
muestra:["ADN Radio", "https://www.adnradio.cl/2026/12/16/contaminacion-del-mapocho-revelan-que-seremi-habria-detectado-metales-sobre-la-norma-pese-a-que-autoridad-asegura-no-tener-datos/"],cierre:["El Diario de Curacaví", "https://eldiariodecuracavi.cl/actualidad/ministerio-de-agricultura-decreta-emergencia-agricola-para-las-52-comunas-de-la-region-metropolitana-por-restricciones-de-riego/"],armada:["Diario Financiero", "https://www.df.cl/regiones/valparaiso/aguas-de-color-verde-llegan-al-litora-y-encienden-preocupacion-por-los"],maipo:["El Maipo · San Antonio", "https://elmaipo.cl/contaminacion-del-mapocho-mundaca-encabeza-monitoreo-del-rio-maipo-en-la-provincia-de-san-antonio/"],

  costa:['SECOS · Observatorio de la Costa UC','https://adprensa.cl/investigadores-toman-muestras-en-la-desembocadura-del-maipo-tras-contaminacion-del-mapocho/'],
  sn49:['SNIFA · 49','https://snifa.sma.gob.cl/General/Descargar/2071200009413'],
  dga:['DGA · Los Almendros','https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm'],
  datos:['Datos de la estación','https://mineriatransparente.cl/data/los-bronces/dga/datos_dga_mapocho.xlsx'],
  monitoreo:['CNN Chile',"https://www.cnnchile.com/pais/gobierno-anuncia-tres-nuevas-medidas-ambientales-crisis-los-bronces-reforzaran-monitoreo-mapocho-tres-meses/"],
  agro:['Delegación Presidencial RM','https://dprmetropolitana.dpr.gob.cl/2026/12/21/delegacion-presidencial-rm-gestiona-emergencia-agricola-regional-por-restriccion-de-riego-en-el-rio-san-francisco/'],
  salud:['Ministerio de Salud','https://www.minsal.cl/comunicado-de-prensa-como-ministerio-de-salud-hemos-decidido-decretar-alerta-sanitaria-en-la-region-metropolitana/'],
  emol:['Emol',anteriores['2026-11-25']],ciper:['CIPER',anteriores['2026-11-29']],
  medidas:['SMA',sma+'sma-dicta-medidas-urgentes-a-anglo-american-por-contingencia-en-los-bronces-y-cita-a-declarar-a-representantes-de-la-empresa/'],
  seguimiento:['SMA',sma+'sma-dicta-nuevas-medidas-urgentes-a-anglo-american-por-contingencia-en-los-bronces-y-avanza-con-expediente-de-investigacion/'],
  cargos:['SMA',sma+'sma-formula-cargos-a-anglo-american-los-bronces-por-descargas-al-estero-san-francisco-que-habrian-causado-dano-ambiental-y-por-el-reporte-tardio-e-incompleto-de-la-contingencia/'],
  tribunal:['Segundo Tribunal Ambiental','https://tribunalambiental.cl/por-10-dias-corridos-tribunal-autorizo-paralizacion-de-faenas-de-los-bronces/'],
  balance:['SMA · documentos 42 y 43','https://snifa.sma.gob.cl/MedidaProvisional/Ficha/536'],
  empresa:['Cooperativa','https://www.cooperativa.cl/noticias/site/artic/20261221/pags-amp/20261221095703.html'],
  descarga:['T13','https://www.t13.cl/noticia/reportajes-teletrece/bomba-averiada-filtraciones-muro-superado-relaves-obstruidos-asi-fue-emergencia'],
  cautelares24:['CNN Chile · 24 dic','https://www.cnnchile.com/pais/segundo-tribunal-ambiental-nuevas-cautelares-anglo-american-declara-admisible-demanda-consejo-defensa-del-estado/'],
  cde:['T13','https://www.t13.cl/noticia/nacional/cde-solicita-medidas-cautelares-urgentes-anglo-american-frenar-nuevas-21-12-2026'],
  comite:['Ministerio de Minería','https://www.minmineria.gob.cl/?noticia=ministro-daniel-mas-encabezo-comite-de-expertos-para-evaluar-y-levantar-medidas-urgentes-frente-a-emergencia-de-los-bronces'],
  plazo:['Sernageomin','https://www.sernageomin.cl/con-equipos-permanentes-en-los-bronces-ministerio-de-mineria-y-sernageomin-dan-plazo-hasta-el-22-de-diciembre-para-cumplir-medidas/'],
  lechugas:['Ministerio de Salud · 24 dic','https://www.minsal.cl/minsal-prohibe-venta-de-lechugas-regadas-con-agua-del-rio-mapocho-como-medida-preventiva-y-autoriza-la-apertura-de-la-bocatoma-mallarauco/'],
  querella:['La Cuarta','https://www.lacuarta.com/chile/noticia/gobierno-confirma-querella-contra-anglo-american-por-ley-de-seguridad-del-estado/'],
  balance25:['Chilevisión · 25 dic','https://www.chilevision.cl/noticias/nacional/gobierno-entrega-nuevo-balance-por-emergencia-en-el-rio-mapocho-tras-derrames-en-los-bronces'],
  extension:['Chicureo Hoy','https://www.chicureohoy.cl/actualidad/contaminacion-del-mapocho-gobierno-pedira-extender-la-paralizacion/'],
  apertura:['Meganoticias','https://www.meganoticias.cl/nacional/539493-gobierno-anuncia-reapertura-total-de-bocatomas-rio-mapocho-agua-segura-para-el-riego-25-12-2026.html'],
  sag:['Radio Universidad de Chile','https://radio.uchile.cl/2026/12/25/sag-monitorea-fauna-silvestre-del-rio-mapocho-y-pide-ayuda-para-ubicar-animales-afectados/'],
  citacion:['Radio Bío-Bío','https://www.biobiochile.cl/noticias/nacional/region-metropolitana/2026/12/21/sma-cita-a-declarar-por-tercera-vez-a-maximos-ejecutivos-de-anglo-american-tras-crisis-en-los-bronces.shtml']
 };
 const hitos=[
 ['11-25','Un corte de luz detuvo las bombas de recirculación. Durante unas tres horas, la solución ácida que se usa para extraer cobre se desbordó y llegó al estero San Francisco.','emol','medidas'],
 ['11-26','La SMA, la autoridad sanitaria y la Dirección General de Aguas inspeccionaron las instalaciones para investigar el origen del derrame.','medidas'],
 ['11-27','La planta de neutralización comenzó a descargar agua tratada al estero. Al inicio, el caudal rondaba los 150 litros por segundo.','emol','medidas'],
 ['11-29','Anglo American informó a la Superintendencia del Medio Ambiente (SMA) de la descarga del día 27. El permiso ambiental exigía dar aviso en un plazo de 24 horas.','ciper'],
 ['11-30','Sernageomin constató que dos piscinas estaban al 90,5 % y al 94,4 % de su capacidad. Ordenó bajar sus niveles e investigar la causa de la falla.','plazo'],
 ['12-01','Aguas Cordillera suspendió por precaución el funcionamiento de seis de sus ocho plantas de agua potable. La empresa recurrió al río Maipo y a pozos para abastecer a Lo Barnechea, Vitacura y Las Condes.','emol'],
 ['12-02','La SMA ordenó a la empresa reducir de inmediato las descargas al estero y medir a diario la calidad del agua en cinco puntos. Según un documento publicado por ADN, ese día se tomó una muestra en la bocatoma del canal de las Mercedes.','medidas','muestra'],
 ['12-04','Tras las inspecciones del 3 y 4 de diciembre, Sernageomin exigió medidas inmediatas para contener los escurrimientos y pidió informes diarios.','plazo'],
 ['12-07','La SMA exigió mantener los informes diarios hasta al menos siete días después de que cesaran las descargas. La empresa informó luego de seis vertidos los días 7, 12, 13 y 14.','seguimiento','ciper'],
 ['12-09','En las gestiones del 7 y el 9 de diciembre, la empresa reconoció ante Sernageomin que el volumen de líquido superaba su capacidad de manejo hasta en 360 litros por segundo.','plazo'],
 ['12-13','Entre el 11 y el 13, Sernageomin detectó un desborde de 450 m³ en una canaleta hacia la quebrada Valenzuela. La rotura de una tubería en el túnel Dolores provocó otro derrame de 216 m³.','plazo'],
 ['12-16','Sernageomin inspeccionó el tranque Pérez Caldera y constató que la estación de bombeo del sector Romana estaba fuera de servicio.','plazo'],
 ['12-17','La SMA formuló cargos contra Anglo American por los posibles daños al agua, la entrega tardía e incompleta de información y la falta de transmisión en línea de datos del tranque Pérez Caldera.','cargos'],
 ['12-18','Sernageomin fijó plazos para reparar las instalaciones. A las 23:00 se interrumpió el funcionamiento de la planta de neutralización.','plazo','agro'],
 ['12-19','A las 00:15 comenzó una nueva descarga de solución ácida al estero. El Ministerio de Salud anunció una alerta sanitaria en la Región Metropolitana. El Segundo Tribunal Ambiental autorizó a la SMA a detener la extracción y el procesamiento de cobre por diez días. Las labores de emergencia y de seguridad quedaron exentas. La DGA ordenó cerrar las bocatomas que reciben agua del tramo afectado. Las Mercedes dejó de captar agua del Mapocho.','res','cierre','tribunal','salud','agro'],
 ['12-20','En Junta Molina, la muestra de las 10:06 registró 95,25 mg/L de manganeso total. La empresa informó que entre las 14:00 del 19 y las 14:00 del 20 se vertieron 41.026 m³, en su mayoría solución ácida sin neutralizar. Según informó Anglo American al día siguiente, las descargas al estero cesaron a las 23:51. La SMA constató unos 10 L/s la mañana del 21 de diciembre. La Armada tomó muestras en el mar y el Gobierno Regional de Valparaíso inició el muestreo del bajo Maipo.','balance','empresa','descarga','armada','maipo'],
 ['12-21','El Consejo de Defensa del Estado pidió al Segundo Tribunal Ambiental medidas urgentes para evitar nuevos vertidos. La DGA informó del cierre de 19 bocatomas y la Delegación Presidencial solicitó declarar una emergencia agrícola. El Ministerio del Medio Ambiente anunció que reforzaría por tres meses el monitoreo del Mapocho hasta su confluencia con el Maipo. La empresa presentó una nueva carta a la SMA.','sn','cde','agro','monitoreo'],
 ['12-22','En Junta Molina se midieron 3,30 mg/L de manganeso total a las 10:13. A las 16:44, la DGA registró un pH de 7,41 y una conductividad de 313,3 µS/cm en Los Almendros. El agua era menos ácida que el día 19. Sernageomin fijó este día como plazo para detener los vertidos al tranque Pérez Caldera, reparar cuatro bombas e instalar un respaldo eléctrico, entre otras medidas. El cierre de captaciones comprometía el riego. La Tercera informó sobre la dependencia agrícola de ocho comunas y El Maipo reportó el cierre preventivo en Mallarauco.','lt','mall22','sn49','dga','datos','plazo','citacion'],
 ['12-23','En Junta Molina se midieron 2,34 mg/L de manganeso total. La empresa informó una descarga de 1 L/s en Trampa de Piedra entre las 11:00 y las 18:18. La DGA registró un pH de 7,61, conductividad de 283 µS/cm y caudal de 7,884 m³/s a las 20:44 en Los Almendros. SECOS y el Observatorio de la Costa UC tomaron muestras en el estuario del Maipo.','datos','costa','anexo23'],
 ['12-24','El Gobierno informó la apertura de la bocatoma de Mallarauco a las 08:00 y 18 de 19 bocatomas cerradas. A las 12:00, la SISS reportó 0,795 mg/L de manganeso en el río en la captación San Enrique. El Ministerio de Salud prohibió vender lechugas regadas con agua del Mapocho. El Gobierno anunció una querella contra la empresa por la Ley de Seguridad del Estado. El Segundo Tribunal Ambiental ordenó a la empresa presentar en tres días hábiles un catastro de las zonas fuera del cauce que pudieron recibir contaminantes, y tomar muestras de agua, sedimentos, suelos y cultivos.','reporte24','lechugas','querella','cautelares24'],
 ['12-25','En la captación San Enrique se midieron 0,693 mg/L de manganeso a las 07:00 y 0,601 mg/L a las 19:00. El Gobierno informó que no hay nuevas descargas y que quedan restos de un dique en contacto con el río. También anunció que pedirá al Tribunal Ambiental extender la paralización de la faena. Por la noche ordenó abrir todas las bocatomas de riego que seguían cerradas. El SAG pidió avisar si se encuentran animales desorientados o que no puedan volar.','reporte24','balance25','extension','apertura','sag']
 ];
 d.cronologia_original=d.cronologia;
 d.cronologia=hitos.map(([fecha,texto,...claves])=>{
    const refs=claves.map(k=>({medio:fuentes[k][0],url:fuentes[k][1]}));
    return {fecha:'2026-'+fecha,texto,medio:refs[0].medio,url:refs[0].url,fuentes:refs};
 });
})();
