"""Actualización de fuentes, red de riego, mediciones y áreas agrícolas."""
from pathlib import Path
import csv, json
def leer(n):
 return json.loads(Path('data/'+n).read_text(encoding='utf-8'))
def actualizar(db,E):
 src=leer('referencias22.json')
 db['canales']=leer('red_cnr.json')
 db['destinos_riego']=leer('destinos_riego.json')
 db['fuentes_22']=[dict(clave=k,url=v) for k,v in src.items()]
 db['pulsos_22']=[dict(desde=r['desde'],hasta=r['hasta'],ce_max_uScm=r['ce_max'],ph_min=r['ph_min'],mn_estimado_max_almendros=r['mn_max'],mn_estimado_mediana_almendros=r['mn_mediana'],mn_max_junta_molina=max(x['valor'] for x in db['mediciones'] if x['param']=='mn' and x['punto']=='RM-LA' and r['desde']<=x['t'][:10]<=r['hasta']),n_junta_molina=r['sma']['RM-LA']['n']) for r in E['segundo']['tramos']]
 # Lecturas de la DGA en Los Almendros, del mismo archivo que usa el modelo (data/dga_linea).
 f=lambda x:None if x=='' else float(x)
 dga=[dict(t=r['fecha_hora'],q_m3s=f(r['q_m3s']),ce_uScm=f(r['ce_uScm']),ph=f(r['ph']),temperatura_C=f(r['temp_c']),turbiedad_NTU=f(r['turbiedad_ntu']))
      for r in csv.DictReader(open('../../data/dga_linea/los_almendros.csv',encoding='utf-8'))]
 v=dga[-1]
 assert v['t']=='2026-12-22T16:44'
 db['dga_lecturas']=[r for r in dga if r['t']>=db['dga_lecturas'][0]['t']]
 db['cortes'][0]['fin_dga']=v['t']
 db['cortes'][0]['corte_fuentes']='2026-12-22'
 for j in [2,8]:db['fuentes'][j].update(periodo='01-11-2026 00:14 a 22-12-2026 16:44',registros=len(dga),consultado='2026-12-22')
 db['fuentes'][0].update(consultado='2026-12-22',aporta='Ficha 536 con 44 documentos. La carta del 21 describe el seguimiento, sin una tabla nueva de muestras en el documento visible.')
 db['documentos_sma'].append(dict(n=44,nombre='Carta de Anglo American Sur S.A. del 21 de diciembre',tipo='Presentación-Reporte Titular',fecha='21-12-2026',url=src['sn']))
 # Los múltiplos de la norma se conservan como tales cuando no se dispone del resultado analítico exacto.
 campos=['fecha','sitio','agua','mn_mg_L','veces_limite_riego','fuente','url']
 db['contraste_mn']=[dict(zip(campos,v)) for v in [
 ('2026-11-26','Camino La Disputada','San Francisco',10.9,54.5,'AirTestLab · Lo Barnechea',src['lb']),
 ('2026-11-26','Camino El Bajo','Mapocho',1.542,7.71,'AirTestLab · Lo Barnechea',src['lb']),
 ('2026-12-01','Camino La Disputada','San Francisco',45.05,225.3,'AirTestLab · Lo Barnechea',src['lb']),
 ('2026-12-01','Corral Quemado','San Francisco',None,96.8,'AirTestLab · Lo Barnechea',src['lb']),
 ('2026-12-01','Camino El Bajo','Mapocho',8.233,41.165,'AirTestLab · Lo Barnechea',src['lb']),
 ('2026-12-02','Las Mercedes','Bocatoma',5.56,27.8,'Documento difundido por ADN',db['canal_metales'][0]['url']),
 ('2026-12-04','El Arrayán','Mapocho',18.772,93.86,'Gobierno de Santiago',src['gore']),
 ('2026-12-04','Parque de la Familia','Mapocho',14.446,72.23,'Gobierno de Santiago',src['gore']),
 ('2026-12-14','Junta Molina','Mapocho',10.86,54.3,'SNIFA · documento 29',db['documentos_sma'][28]['url']),
 ('2026-12-19','Junta Molina','Mapocho',94.1,470.5,'SNIFA · muestra de las 10:44',db['fuentes'][0]['url']),
 ('2026-12-20','Junta Molina','Mapocho',95.25,476.25,'SNIFA · muestra de las 10:06',db['fuentes'][0]['url'])]]
 for i,val in enumerate([18.772,14.446]):
  db['prensa'][i].update(mn=val,url=src['gore'],fuente='Gobierno de Santiago · 15 dic')
 for i,r in enumerate(db['prensa']):
  if i>6:
   r['valor']=r['valor'].replace('≈','aprox. ')
   if 'veces' not in r['valor']:r['valor']=r['valor'].split(' (')[0]+' mg/L'
   if i in [10,12]:r['lugar']='Cobre · '+r['lugar']
   if i in [9,10,11,12]:r['nota']='La fecha es la de publicación. Los análisis municipales incluyen muestras del 26 de noviembre. El múltiplo permite aproximar la concentración.'
 # El anexo municipal distingue los resultados bajo el límite de los valores numéricos.
 db['metales_municipales']=[dict(metal=m,fecha='2026-12-01',disputada_veces=a,corral_veces=b,el_bajo_veces=c,nota='Las celdas vacías corresponden a resultados bajo el límite.'+(' En El Bajo la diferencia es menor que la incertidumbre de medición.' if m=='Zinc' else ''),fuente=src['lb']) for m,a,b,c in [
 ('Manganeso',225.3,96.8,41.2),('Cobre',277.5,119.4,41.9),('Aluminio',20.8,10.3,6.1),('Cobalto',20.9,None,3.9),('Hierro',9.6,6.8,6.8),('Zinc',6.1,2.6,1.01),('Cadmio',5.8,None,None),('Plata',4.6,None,None),('Níquel',3.0,None,None)]]
 db['fuentes'][5]['registros']=len(db['prensa'])
 db['agricultura']=[
  dict(zona=z,frutales_ha=f,hortalizas_ha=h,nota=nota,fuente=src['lt']) for z,f,h,nota in [
  ('Ocho comunas',10524.16,5565.3,'Superficie comunal según GPS Property. No equivale a superficie dañada.'),
  ('María Pinto y Curacaví',6636,2144,'Cifras agregadas redondeadas.'),
  ('María Pinto',5338.60,850.9,'Hortalizas estimadas por diferencia con el total de ambas comunas.'),
  ('Curacaví',1297.40,1293.1,'Frutales estimados por diferencia con el total de ambas comunas.'),
  ('El Monte, Talagante, Padre Hurtado, Peñaflor, Maipú y Pudahuel',3888.16,3421.3,'Estimación por diferencia entre las ocho comunas y las dos del valle.')]]
 db['contexto_agricola']=[dict(comunas=8,frutales_porcentaje_rm=19.8,upa_ha=67266,valor_ha_con_agua_clp_min=30000000,valor_ha_con_agua_clp_max=45000000,las_mercedes_riego_aprox_ha=10000,sna_dependencia_aprox_ha=32000,sna_agricultores_aprox=5000,nota='Universos diferentes. No sumar las áreas ni calcular daños a partir del valor del suelo.',url=src['lt'])]
 for k,n,desc,periodo,tipo in [
 ('cogrid','Delegación Presidencial RM · COGRID','La DGA comunicó el cierre de 19 bocatomas. El comunicado no identifica las 19 por nombre.','21 dic 2026','Comunicado oficial'),
 ('minagri','CNR · IDE Minagri','142 trazados y 41 bocatomas vinculadas por código. Cartografía histórica de los tres cursos de agua.','2020 y 2021','Cartografía de riego'),
 ('res','DGA RM · Resolución 2425','Cierre de bocatomas desde la notificación y suspensión de la entrega de agua de los tramos afectados.','19 dic 2026','Resolución'),
 ('lt','La Tercera · Pulso / GPS Property','Superficie agrícola de ocho comunas, dependencia del riego y referencias de valor de la tierra.','22 dic 2026','Análisis agrícola'),
 ('sma22','La Tercera · Nacional','Situación de las 19 bocatomas y antecedentes de la Sociedad Nacional de Agricultura.','22 dic 2026','Prensa'),
 ('22lt','La Tercera · Los Bronces','La paralización y el riesgo de nuevos vertidos durante los deshielos.','22 dic 2026','Prensa'),
 ('can2','El Labrador','Cese de la captación de Las Mercedes el 19 de diciembre.','21 dic 2026','Prensa local'),
 ('mall22','El Maipo · Mallarauco','Cierre preventivo informado en Mallarauco. La publicación no identifica cada compuerta.','22 dic 2026','Prensa local'),
 ('gore','Gobierno de Santiago','Manganeso en El Arrayán y Parque de la Familia.','4 dic 2026','Muestreo regional'),
 ('lb','Municipalidad de Lo Barnechea','AirTestLab comparó dos muestreos en tres puntos de los ríos San Francisco y Mapocho.','26 nov y 1 dic 2026','Informe municipal'),
 ('bajo22','ADN · Camino El Bajo','Concentraciones informadas para las dos fechas de muestreo municipal.','17 dic 2026','Prensa'),
 ('mmap','Ministerio del Medio Ambiente · Líneas de Base Públicas','La descarga de aguas, sedimentos y biota consultada contiene datos de 1993 a 2023. Queda fuera del episodio de 2026.','1993–2023','Inventario revisado'),
 ('mar22','Ministerio del Medio Ambiente','Plan especial de seguimiento de los ecosistemas acuáticos y evaluación de la biodiversidad.','21 dic 2026','Seguimiento ambiental'),
 ('cana4','Junta de Vigilancia del Mapocho · Tercera Sección','Sentido de los aportes, secciones de riego y ubicación relativa de las captaciones.','Cuenca del Mapocho','Organización de usuarios')]:
  db['fuentes'].append(dict(fuente=n,aporta=desc,periodo=periodo,registros=None,url=src[k],consultado='2026-12-22',tipo=tipo))
