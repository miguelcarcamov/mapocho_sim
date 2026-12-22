"""Integra los trazados CNR de la cuenca 057 y las referencias publicadas por las organizaciones de usuarios."""
import json
from pathlib import Path
def cargar(db):
 def leer(n):return json.loads((Path(__file__).resolve().parent/'data'/n).read_text(encoding='utf-8'))
 db['red_adicional']=leer('red_adicional.json')
 db['inventario_cnr']=leer('inventario_cnr.json')
 sitios=leer('fuentes_canales.json')
 sitios['USGS']='https://pubs.usgs.gov/publication/70019464'
 sitios['MSU']='https://www.egr.msu.edu/igw/testing/dispersion%20in%20uniform%20flow%20without%20teta.pdf'
 db['referencias_red']=[{'fuente':k,'url':v} for k,v in sitios.items()]
 for k,n,desc,periodo in [
 ('CNR','CNR · Red de canales de la cuenca del Maipo','904 trazados con código de cuenca 057. La pertenencia a la cuenca no implica exposición al derrame.','Catastro 2020'),
 ('Primer tramo','Junta de Vigilancia del primer tramo del Mapocho','Nombres de los canales y organizaciones. Incluye Lo Matta, La Dehesa y Potrerillos.','Directorio'),
 ('Tercera sección','Junta de Vigilancia de la tercera sección','Castillo, Santa Cruz, Romero, Bajo de la Esperanza, Bombilla y Mallarauco.','Directorio'),
 ('Mallarauco','Asociación de Canalistas de Mallarauco','Descripción de los doce canales de la asociación y sus conexiones.','Red de riego'),
 ('Mapa local','Cartografía de la Asociación de Canalistas de Mallarauco','Recorrido de Cauce Unión y referencias de nombres de canales.','Mapa de la asociación'),
 ('MOP','MOP · Anexo de organizaciones de usuarios, registro 10','Antecedente histórico sobre Lo Matta. No acredita su operación durante el derrame.','Inventario histórico'),
 ('USGS','USGS · Predicción del transporte en ríos','Fundamentos de los tiempos de viaje y la dispersión de un trazador conservativo.','Referencia metodológica'),
 ('MSU','Michigan State University · Dispersión de un pulso gaussiano','Ejemplo analítico de transporte en flujo uniforme. El tablero utiliza una versión unidimensional.','Referencia metodológica')]:
  db['fuentes'].append(dict(fuente=n,aporta=desc,periodo=periodo,registros=904 if k=='CNR' else None,url=sitios[k],consultado='2026-12-22',tipo='Cartografía y métodos'))
 fichas=db['canales']+db['red_adicional']
 assert len(set(r['codigo'] for r in fichas))==len(fichas)==906
 assert {r['codigo'] for r in db['inventario_cnr']}=={r['codigo'] for r in fichas}
