"""Escenarios ilustrativos independientes, calculados al preparar el paquete."""
from pathlib import Path
from statistics import median
import csv,math
from interpolar import en_rio
raiz=Path(__file__).resolve().parent
# Duración de la descarga del 19 y 20 de diciembre, de las 00:15 a las 23:51 del día siguiente (cronología).
DESCARGA_H=47+36/60

def simular(db):
 nombres={'mn_dis':'Manganeso','cu_dis':'Cobre','al_dis':'Aluminio','id78':'Hierro','zn_dis':'Zinc','id41':'Cobalto','id107':'Plata','id95':'Níquel','id27':'Cadmio'}
 with (raiz/'data/sma/mediciones.csv').open(encoding='utf-8-sig') as f:
  brutos=[r for r in csv.DictReader(f) if r['punto']=='RM-LA' and r['grupo']=='laboratorio' and r['unidad']=='mg/L' and '2026-11-25'<=r['fecha']<='2026-12-23']
 met=db['referencias_metales']=[]
 for par,metal in nombres.items():
  rows=[r for r in brutos if r['parametro']==par]
  val=[float(r['valor']) for r in rows if r['indicador']=='=' and r['valor']]
  assert val and all('Disuelt' in r['nombre'] for r in rows)
  met.append(dict(metal=metal,parametro=par,mediana_cuantificados_mg_L=round(median(val),8),cuantificados=len(val),total=len(rows),referencia='Junta Molina, SMA MP 536. Fracción disuelta. Solo resultados cuantificados del 25 nov al 22 dic de 2026.'))
 cat={r['codigo']:r for r in db['inventario_cnr']}
 canales=db['canales']+db['red_adicional']
 sims=db['simulaciones_canales']=[];metales=db['resultados_metales']=[]
 # Solo los canales del recorrido del derrame llevan concentraciones. Para el resto se calcula el tiempo de viaje.
 vinculados={c['codigo'] for c in db['canales']}|{'MAL-UNION','JV-LOMATTA'}
 DESCARGA=DESCARGA_H*3600
 for c in canales:
  k=c['codigo'];m=cat[k];L=(m['longitud_km'] or 5)*1000
  es_mer=k=='05753010001100000000000'
  if es_mer: b,y,clase=4.75,1.6,'Las Mercedes'
  elif c['nombre'].startswith('SD. '):b,y,clase=.45,.25,'Subderivado'
  elif c['tipo']=='Ramal':b,y,clase=1.,.5,'Ramal'
  elif c['nombre']=='Mallarauco':b,y,clase=4.,1.4,'Tronco de Mallarauco'
  else:b,y,clase=2.,.85,'Sección principal'
  A=(b+y)*y; R=A/(b+2*math.sqrt(2)*y)
  # Sección trapezoidal, talud 1:1. Hipótesis de flujo uniforme.
  Q=10.16 if es_mer else A*R**(2/3)*math.sqrt(.0005)/.025
  v=Q/A; T=L/v; sigma=min(L*.06,100);D=5.
  # Fracción de la concentración de entrada que llega al final del tramo.
  # Con una descarga que dura Td, el máximo es erf(v·Td / (4·raíz(D·t))). Con una entrada breve es σ₀/σ(t).
  sostenida=math.erf(v*DESCARGA/(4*math.sqrt(D*T)));breve=sigma/math.sqrt(sigma**2+2*D*T)
  fila=dict(codigo=k,canal=c['nombre'],perfil=clase,km=L/1000,fondo_m=b,profundidad_m=y,area_m2=round(A,6),caudal_m3_s=round(Q,7),velocidad_m_s=round(v,8),fuente_caudal='Media histórica en Carena, referencia para Las Mercedes' if es_mer else 'Supuesto hidráulico según perfil, sin aforo local',tiempo_s=round(T,4),dispersion_m2_s=D,ancho_inicial_m=round(sigma,5),duracion_breve_s=round(4*sigma/v,1),vinculado=k in vinculados,tiempo_min_s=round(T/1.5,3),tiempo_max_s=round(T/.5,3),sentido=m['sentido'],nota='Simulación local con flujo. No demuestra exposición ni apertura de la toma.')
  sims.append(fila)
  if k not in vinculados:continue
  for ref in met:
   base=ref['mediana_cuantificados_mg_L']
   metales.append(dict(codigo=k,canal=c['nombre'],metal=ref['metal'],inicio_mg_L=base,fin_descarga_48h_mg_L=round(base*sostenida,9),fin_entrada_breve_mg_L=round(base*breve,9),duracion_descarga_h=round(DESCARGA/3600,2),duracion_breve_min=round(4*sigma/v/60,2),tiempo_h=round(T/3600,6),caudal_m3_s=fila['caudal_m3_s'],velocidad_m_s=fila['velocidad_m_s'],tipo='Simulación local. Entrada hipotética según Junta Molina. Sin validación en el canal.'))
 assert len(vinculados)==144 and len(metales)==144*9
 # Estimación independiente del manganeso total para 107 ubicaciones con vínculo fluvial.
 final=db['pluma'][-1]; porid={c['codigo']:c for c in canales};hid={r['codigo']:r for r in sims}
 casos=db['viajes_22']=[]
 for d in db['destinos_riego']:
  k=d['codigo'];c=porid[k];p=porid[c['codigo_matriz']];km=p['km_rio']
  # Velocidad uniforme representativa de la ruta, según el perfil de destino.
  v=hid[k]['velocidad_m_s'];dist=21. if k=='05753010001100000000000' else d['km_desde_toma']
  lag=dist/3.6/v;z=final['h']-lag
  assert 0<=z<=final['h']
  casos.append(dict(codigo=k,canal=c['nombre'],toma=p['nombre'],fecha=final['t'],km_desde_toma=dist,velocidad_m_s=v,tiempo_h=round(lag,5),mn_total_mg_L=round(en_rio(db,km,z),7),estado=p['estado'],nota='Escenario con toma siempre abierta. Velocidad uniforme del perfil de destino, sin dilución ni pérdidas. Sin confirmación de ingreso.'))
 assert len(casos)==107
 for nombre,url,desc in [
 ('FAO · Estructuras de conducción del agua','https://www.fao.org/fishery/docs/CDrom/FAO_Training/FAO_Training/General/x6708s/x6708s08.htm','Cálculo de velocidad y caudal mediante la ecuación de Manning, apartado 25. Las dimensiones son supuestas.'),
 ('CNR · Proyecto Santiago Sur, 1998','https://bibliotecadigital.ciren.cl/handle/123456789/10181','Referencia histórica del canal Las Mercedes en la central Carena, p. 10.'),
 ('Canal Las Mercedes · serie de Carena','https://es.wikipedia.org/wiki/Canal_Las_Mercedes#Caudal_y_r%C3%A9gimen','Transcripción de la tabla histórica de la CNR. Media de 10,16 m³/s en Carena. No corresponde a un aforo del derrame.')]:
  db['fuentes'].append(dict(fuente=nombre,aporta=desc,periodo='Referencia',registros=None,url=url,consultado='2026-12-23',tipo='Cartografía y métodos'))
