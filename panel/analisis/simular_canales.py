"""Escenarios ilustrativos independientes, calculados al preparar el paquete."""
from pathlib import Path
from statistics import median
import csv,math
raiz=Path(__file__).resolve().parent
def simular(db):
 nombres={'mn_dis':'Manganeso','cu_dis':'Cobre','al_dis':'Aluminio','id78':'Hierro','zn_dis':'Zinc','id41':'Cobalto','id107':'Plata','id95':'Níquel','id27':'Cadmio'}
 with (raiz/'data/sma/mediciones.csv').open(encoding='utf-8-sig') as f:
  brutos=[r for r in csv.DictReader(f) if r['punto']=='RM-LA' and r['grupo']=='laboratorio' and r['unidad']=='mg/L' and '2026-11-25'<=r['fecha']<='2026-12-20']
 met=db['referencias_metales']=[]
 for par,metal in nombres.items():
  rows=[r for r in brutos if r['parametro']==par]
  val=[float(r['valor']) for r in rows if r['indicador']=='=' and r['valor']]
  assert val and all('Disuelt' in r['nombre'] for r in rows)
  met.append(dict(metal=metal,parametro=par,mediana_cuantificados_mg_L=round(median(val),8),cuantificados=len(val),total=len(rows),referencia='Junta Molina, SMA MP 536. Fracción disuelta. Solo resultados cuantificados del 25 nov al 20 dic de 2026.'))
 cat={r['codigo']:r for r in db['inventario_cnr']}
 canales=db['canales']+db['red_adicional']
 sims=db['simulaciones_canales']=[];metales=db['resultados_metales']=[]
 etapas=db['pasos_simulados']=[]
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
  def f(t):return sigma/math.sqrt(sigma**2+2*D*t)
  fila=dict(codigo=k,canal=c['nombre'],perfil=clase,km=L/1000,fondo_m=b,profundidad_m=y,area_m2=round(A,6),caudal_m3_s=round(Q,7),velocidad_m_s=round(v,8),fuente_caudal='Media histórica en Carena, referencia para Las Mercedes' if es_mer else 'Supuesto hidráulico según perfil, sin aforo local',tiempo_s=round(T,4),dispersion_m2_s=D,ancho_inicial_m=round(sigma,5),tiempo_min_s=round(T/1.5,3),tiempo_max_s=round(T/.5,3),sentido=m['sentido'],nota='Simulación local con flujo. No demuestra exposición ni apertura de la toma.')
  sims.append(fila)
  etapas.append(dict(codigo=k,fraccion_pico_por_paso=[round(f(T*i/200),8) for i in range(201)]))
  for ref in met:
   base=ref['mediana_cuantificados_mg_L']
   metales.append(dict(codigo=k,canal=c['nombre'],metal=ref['metal'],inicio_mg_L=base,cuarto_mg_L=round(base*f(T/4),9),mitad_mg_L=round(base*f(T/2),9),tres_cuartos_mg_L=round(base*f(3*T/4),9),fin_mg_L=round(base*f(T),9),tiempo_h=round(T/3600,6),caudal_m3_s=fila['caudal_m3_s'],velocidad_m_s=fila['velocidad_m_s'],tipo='Simulación local. Entrada hipotética según Junta Molina. Sin validación en el canal.'))
 assert len(metales)==8154
 # Estimación independiente del manganeso total para 107 ubicaciones con vínculo fluvial.
 tramos=[('SF-VTO',.8),('SF-PMS',10.44),('SF-AYL',22.94),('RM-LA',29.39),('NIL',34.19),('DGA-LA',35.57),('C-ARR',39.75),('HUA',44.1),('PFA',63.3),('COL',81.25),('MAI',128.78),('CAB',192.73),('MAR',216.72)]
 def rio(r,k):
  if k<=.8:return r['SF-VTO']
  for (a,x),(b,y) in zip(tramos,tramos[1:]):
   if k<=y:
    frac=(k-x)/(y-x);return math.exp((1-frac)*math.log(max(1e-6,r[a]))+frac*math.log(max(1e-6,r[b])))
  return r['MAR']
 ondas=db['pluma'];final=ondas[-1]; porid={c['codigo']:c for c in canales};hid={r['codigo']:r for r in sims}
 casos=db['viajes_22']=[]
 for d in db['destinos_riego']:
  k=d['codigo'];c=porid[k];p=porid[c['codigo_matriz']];km=p['km_rio']
  # Velocidad uniforme representativa de la ruta, según el perfil de destino.
  v=hid[k]['velocidad_m_s'];dist=21. if k=='05753010001100000000000' else d['km_desde_toma']
  lag=dist/3.6/v;z=(final['h']-lag)/2
  assert 0<=z<len(ondas)
  a=rio(ondas[math.floor(z)],km);b=rio(ondas[math.ceil(z)],km)
  casos.append(dict(codigo=k,canal=c['nombre'],toma=p['nombre'],fecha=final['t'],km_desde_toma=dist,velocidad_m_s=v,tiempo_h=round(lag,5),mn_total_mg_L=round(a+(z%1)*(b-a),7),estado=p['estado'],nota='Escenario con toma siempre abierta. Velocidad uniforme del perfil de destino, sin dilución ni pérdidas. Sin confirmación de ingreso.'))
 assert len(casos)==107
 for nombre,url,desc in [
 ('FAO · Estructuras de conducción del agua','https://www.fao.org/fishery/docs/CDrom/FAO_Training/FAO_Training/General/x6708s/x6708s08.htm','Cálculo de velocidad y caudal mediante la ecuación de Manning, apartado 25. Las dimensiones son supuestas.'),
 ('CNR · Proyecto Santiago Sur, 1998','https://bibliotecadigital.ciren.cl/handle/123456789/10181','Referencia histórica del canal Las Mercedes en la central Carena, p. 10.'),
 ('Canal Las Mercedes · serie de Carena','https://es.wikipedia.org/wiki/Canal_Las_Mercedes#Caudal_y_r%C3%A9gimen','Transcripción de la tabla histórica de la CNR. Media de 10,16 m³/s en Carena. No corresponde a un aforo del derrame.')]:
  db['fuentes'].append(dict(fuente=nombre,aporta=desc,periodo='Referencia',registros=None,url=url,consultado='2026-12-22',tipo='Cartografía y métodos'))
