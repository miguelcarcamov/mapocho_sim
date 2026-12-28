import math
from pathlib import Path
import json, os, runpy, datetime, hashlib
os.chdir(Path(__file__).resolve().parent)
from hora_derrame import corregir
M=corregir(json.loads(Path('web/datos.json').read_text(encoding='utf-8')))
E=M['evento']
for nombre,huella in M['procedencia']['entradas'].items():
    p=Path(nombre)
    if p.is_file() and not hashlib.sha256(p.read_bytes()).hexdigest().startswith(huella):
        raise ValueError('Se modificó un insumo de la simulación archivada. Revise '+nombre)
for nombre in ['analisis','mapa','anual','informe','traduccion','relieve']:
    runpy.run_path('codigo/'+nombre+'.py')
G={p.stem:json.loads(p.read_text(encoding='utf-8'))['rows'] for p in Path('datos_dash').glob('*.json')}
import datetime as dt
def iso(t):return dt.datetime.fromisoformat(t)
# Las fechas de corte (fin de la simulación, última lectura DGA) salen de los datos; el texto las lee de «resumen»
# (cifras_texto.py). El balance de la empresa sí está transcrito más abajo (documento 49): si cambia, falla aquí.
assert E['ficha']['n_documentos']>=49 and E['horas']==len(E['calibracion']['t_h'])-1
assert G['descarga'][-1]['fin']=='2026-12-23T18:18'
# Keep the source's timestamps and values alongside the 3-hour aggregates.
G['dga_lecturas']=[dict(t=t,q_m3s=q,ce_uScm=ce,ph=ph) for t,q,ce,ph in E['dga_linea']['serie']]
G['dga_mn']=[dict(t=t,mn_est=v,mn_lo=a,mn_hi=b) for t,v,a,b in E['dga_linea']['mn']]
G['balance_modelo']=[dict(t=(iso(E['t0'])+dt.timedelta(hours=r['h'])).isoformat(timespec='minutes'),**r) for r in E['descarga']['no_informada']]
# cese_informado: fin de la última descarga del balance (el mapa la usa); cese_principal: cese del 4.º episodio
# informado por la empresa (data/evento.json, cierre.desde), contra el que se lee la recuperación.
G['cortes']=[dict(inicio=E['t0'],fin_mapa=G['pluma'][-1]['t'],fin_balance=G['descarga'][-1]['fin'],cese_informado=G['descarga'][-1]['fin'],cese_principal=json.loads((Path(__file__).resolve().parents[2]/'data/evento.json').read_text(encoding='utf-8'))['cierre']['desde'],fin_dga=G['dga_lecturas'][-1]['t'],fin_dga_mn=G['dga_mn'][-1]['t'],modelo=M['procedencia']['commit'],url='https://miguelcarcamov.github.io/mapocho_sim/')]
G['fuentes'].append(dict(fuente='Simulación de Los Bronces · Miguel Cárcamo Vásquez',aporta='Estimaciones de manganeso en 13 puntos del río cada hora. El modelo incluye la descarga informada en Trampa de Piedra el 23 de diciembre.',periodo='{} a {}'.format(*(iso(t).strftime('%d-%m-%Y %H:%M') for t in (E['t0'],G['pluma'][-1]['t']))),registros=len(G['pluma']),url=G['cortes'][0]['url'],consultado='2026-12-24',tipo='Modelo fluvial · parámetros previos'))
G['fuentes'][2]['aporta']='Caudal, conductividad y pH en Los Almendros cada 30 minutos. La concentración de manganeso se estima a partir de la conductividad.'
G['fuentes'][2]['tipo']='DGA, datos preliminares recopilados por Minería Transparente (CC BY 4.0)'
G['fuentes'][5]['fuente']='Prensa y antecedentes de la cronología'
G['fuentes'][5]['aporta']='Fechas y mediciones difundidas por medios de comunicación. Cada hito enlaza las fuentes consultadas.'
G['fuentes'].append(dict(fuente='Minería Transparente · Los Almendros',aporta='Planilla de lecturas de la DGA, recopilada por Minería Transparente y adaptada para los gráficos.',periodo=G['fuentes'][2]['periodo'],registros=E['dga_linea']['meta']['filas'],url=E['dga_linea']['meta']['recopilacion'].split(', ')[-1],consultado='2026-12-22',tipo='Recopilación bajo licencia CC BY 4.0'))
# The regulatory balance is distinct from the calibrated input to the river model.
for row in G['descarga']:
 t1,t2=map(iso,(row['inicio'],row['fin']))
 rows=[r for r in G['balance_modelo'] if row['inicio']<=r['t']<row['fin']]
 row['q_no_informado_ls']=round(sum(r.get(k,0) for r in rows for k in ('rebalse','no_informada','residual'))*3600/(t2-t1).total_seconds(),5)
 row['q_supuesto_ls']=0
G['intervalo_estimado']=[]  # El documento 49 cubre el intervalo.
G['comparaciones'][2].update(cifra=340281/2500, titulo='Volumen reconstruido',texto='Cada piscina olímpica contiene 2.500 m³. Los 340.281 m³ combinan el balance del 22 y el intervalo de la nota del 23 de diciembre.', origen='Volumen reconstruido dividido por 2.500 m³.')
for r in G['resumen']:
 if r['id']=='vol_no_informado':r['origen']='Suma de las medianas de dos aportes estimados. Parte del aporte residual podría ser manganeso que vuelve al agua desde el lecho.'
 if r['id']=='mn_mar_t':r['origen']='Manganeso por encima del nivel natural acumulado en la desembocadura hasta el '+iso(G['pluma'][-1]['t']).strftime('%d-%m-%Y %H:%M')+'. Mediana y percentiles 5 y 95.'
G['oceano_resumen'][0]['texto']='Concentración inicial en el centro de la franja de mezcla costera'
G['oceano_resumen'][1]['texto']='Distancia a la que la concentración baja de 7,98 mg/L, referencia para agua dulce'
G['oceano_resumen'][2]['texto']='Distancia a la que la concentración baja de 0,53 mg/L, referencia para agua dulce'
db=G
T=next(t for t in json.load(open('data/cnr.json'))['features'] if t['attributes']['CODCAN']=='05753010001100000000000')
lines=T['geometry']['paths']
assert len(lines)==4 and len(lines[0])>800
db['canal_trazado']=[dict(tramo=i+1,orden=j+1,lon=round(x,6),lat=round(y,6)) for i,k in enumerate([3,2,0,1]) for j,(x,y) in enumerate(lines[k])]
db['canal_bocatoma']=[dict(nombre='Canal de las Mercedes',origen='Río Mapocho',codcan=T['attributes']['CODCAN'],km_rio=90.47,lon=-70.8235,lat=-33.504806,nota='Ubicación aproximada de la captación en Maipú. La distancia se mide desde la descarga en Los Bronces, siguiendo el cauce.')]
adn='https://www.adnradio.cl/2026/12/16/contaminacion-del-mapocho-revelan-que-seremi-habria-detectado-metales-sobre-la-norma-pese-a-que-autoridad-asegura-no-tener-datos/'
db['canal_metales']=[dict(fecha='2026-12-02',lugar='Bocatoma del canal de las Mercedes',metal=k,total_mg_L=v,referencia_riego_mg_L=r,veces_limite=round(v/r,2),fuente='ADN Radio, documento enviado a canalistas. No forma parte de la serie de la SMA.',url=adn) for k,v,r in [('Manganeso',5.56,.2),('Cobre',3.98,.2),('Hierro',31.02,5.),('Aluminio',25.24,5.)]]
sources=[
 ('Comisión Nacional de Riego','Trazado del canal de las Mercedes, código '+T['attributes']['CODCAN']+'. Capa de la CNR publicada por la SMA.','2020','https://ideserver.sma.gob.cl/arcgis/rest/services/IDE/Recursos_hidricos_glaciares/MapServer/3','Cartografía'),
 ('Diario Oficial · CVE 2505294','Coordenadas de la bocatoma en una solicitud de derechos de agua publicada en el Diario Oficial.','2024','https://vlex.cl/vid/solicitud-jose-luis-benavente-1042365637','Referencia cartográfica'),
 ('Asociación Canal de las Mercedes','Captación en el Mapocho y distribución de agua para riego en los valles de Curacaví y María Pinto.','Historia del canal','https://canaldelasmercedes.cl/historia/','Asociación de usuarios'),
 ('ADN Radio','Valores de cuatro metales en la bocatoma según el documento difundido a los canalistas.','16-12-2026',adn,'Prensa'),
 ('El Maipo · María Pinto','Declaraciones de la alcaldesa sobre un análisis encargado por los canalistas.','18-12-2026','https://elmaipo.cl/contaminacion-del-mapocho-primer-estudio-en-canal-de-maria-pinto-no-detecta-manganeso-pero-falta-analisis-oficial/','Prensa'),
 ('El Diario de Curacaví','Cierre preventivo de la bocatoma del canal de las Mercedes.','20-12-2026','https://eldiariodecuracavi.cl/actualidad/ministerio-de-agricultura-decreta-emergencia-agricola-para-las-52-comunas-de-la-region-metropolitana-por-restricciones-de-riego/','Prensa local'),
 ('Diario Financiero','Muestreo de agua de mar de la Armada y seguimiento entre Santo Domingo y Algarrobo.','21-12-2026','https://www.df.cl/regiones/valparaiso/aguas-de-color-verde-llegan-al-litora-y-encienden-preocupacion-por-los','Prensa'),
 ('El Maipo · San Antonio','Muestras de agua y sedimentos en el río Maipo, desde Cuncumén.','22-12-2026','https://elmaipo.cl/contaminacion-del-mapocho-mundaca-encabeza-monitoreo-del-rio-maipo-en-la-provincia-de-san-antonio/','Prensa'),
 ('Ministerio del Medio Ambiente','Importancia del estuario y del humedal de la desembocadura del Maipo para las aves playeras.','Estuario del Maipo','https://mma.gob.cl/otorgan-reconocimiento-internacional-para-el-humedal-desembocadura-y-estuario-del-rio-maipo/','Información ambiental'),
 ('Delegación Presidencial de Valparaíso','Alcance del control del agua potable y coordinación de los estudios de la Armada y otros servicios.','21-12-2026','https://dprvalparaiso.dpr.gob.cl/2026/12/21/primeras-mediciones-realizadas-tras-vertimiento-de-agua-contaminada-desde-minera-los-bronces-dan-cuenta-que-en-la-region-de-valparaiso-el-agua-para-consumo-humano-no-tiene-nivel-de-contaminacion-que-a/','Autoridad regional')]
for name,note,date,url,typ in sources:db['fuentes'].append(dict(fuente=name,aporta=note,periodo=date,registros=None,url=url,consultado='2026-12-22',tipo=typ))
E=corregir(json.load(open('web/datos.json')))['evento']
t0=datetime.datetime.fromisoformat(E['t0'])
series=E['calibracion']['bandas']['MAR']['mn']
acc=E['mar']['mn']['acum_kg']
db['desembocadura']=[]
for i,t in enumerate(E['calibracion']['t_h']):
 rec={'t':(t0+datetime.timedelta(hours=t)).isoformat(timespec='minutes')}
 for k in ['mejor','p05','p95']:
  rec['mn_'+k+'_mg_L']=series[k][i]
  rec['mn_fondo_mg_L']=series['fondo'][i]
  rec['exceso_'+k+'_t']=round((acc[k][i] if i<len(E['calibracion']['t_h'])-1 else E['mar']['mn']['kg_mar'][k])/1000,6)
 db['desembocadura'].append(rec)
print('MAR',db['desembocadura'][-1],max(db['desembocadura'],key=lambda r:r['mn_mejor_mg_L']))
print('Primeros',[(r['t'],r['mn_mejor_mg_L']) for r in db['desembocadura'] if r['mn_mejor_mg_L']>.185][:4])
print('valores',[r for r in db['desembocadura'] if r['t'] in ('2026-12-19T00:00','2026-12-21T06:00')])
# Cap the mass transported per unit volume at the peak excess above the modelled upstream background at the mouth.
max_exceso=round(max(a-b for a,b in zip(series['mejor'],series['fondo'])),4)
for r in db['oceano']:
 for k in ('mn','mn_alto','mn_bajo'):r[k]=min(max_exceso,r[k])
 r.pop('sobre_corto');r.pop('sobre_largo')
db['oceano_resumen']=[r for r in db['oceano_resumen'] if r['id'] in ('flujo','ancho')]
db['oceano_resumen'].append(dict(id='c_boca',valor=max_exceso,unidad='mg/L',texto='Máxima concentración fluvial simulada menos el fondo del río a esa misma hora en la desembocadura. Límite superior del ejercicio de mezcla.'))
db['supuestos_costa']=[dict(corriente_m_s=v,profundidad_m=p,flujo_pico_kg_h=500,exceso_maximo_mg_L=max_exceso,calculo='Dispersión horizontal de Okubo. El aporte se limita al exceso máximo en el río antes de la mezcla. No incluye el manganeso natural del mar.') for v,p in [(.15,5),(.05,2),(.30,10)]]
orden=['comparaciones', 'cronologia', 'pluma', 'resumen', 'inf_plazos', 'oceano', 'inf_fallas', 'anual_escenarios', 'vida_ssd', 'parametros_sma', 'inf_exposicion', 'dga_tendencia', 'ajuste', 'umbrales', 'mapa_rio', 'documentos_sma', 'dga_linea', 'mediciones', 'recuperacion', 'vida_modelos', 'prensa', 'calibracion', 'inf_otros_metales', 'inf_mediciones', 'mapa_puntos', 'excedencias', 'simulacion', 'perfil', 'oceano_resumen', 'vida_serie', 'inf_casos', 'descarga', 'dga_clima', 'vida_ensayos', 'dga_anual', 'inf_recuperacion', 'mar', 'fuentes', 'relieve', 'inf_toxicologia', 'anual', 'dga_lecturas', 'dga_mn', 'balance_modelo', 'cortes', 'intervalo_estimado', 'canal_trazado', 'canal_bocatoma', 'canal_metales', 'desembocadura', 'supuestos_costa']
# Reconstrucción horaria en el río frente a la bocatoma. Misma interpolación que el mapa.
from interpolar import preparar,en_rio
db['tiempo_viaje'],db['serie_horaria']=preparar(E['calibracion']['bandas'],E['t0'],E['calibracion']['mejor']['rebalse_inicio_h'])
# Estimación del modelo al final de la simulación en los cuatro puntos SMA, para las tarjetas de la pestaña de
# recuperación: mediana de la simulación representativa (mejor) y rango probable p05–p95, con el error del modelo.
_B=E['calibracion']['bandas']; _tf=(iso(E['t0'])+dt.timedelta(hours=len(_B['RM-LA']['mn']['mejor'])-1)).isoformat(timespec='minutes')
db['estimacion_final']=[dict(punto=pt,param=par,t=_tf,mejor=_B[pt][par]['mejor'][-1],p05=_B[pt][par]['p05'][-1],p95=_B[pt][par]['p95'][-1])
                        for pt in ('SF-VTO','SF-PMS','SF-AYL','RM-LA') for par in ('mn','cu','so4','ph') if par in _B[pt]]
km=E['km_nodo']
frac=(db['canal_bocatoma'][0]['km_rio']-km['COL'])/(km['MAI']-km['COL'])
db['bocatoma_horaria']=[{'t':r['t'],'rio_mg_L':round(en_rio(db,db['canal_bocatoma'][0]['km_rio'],i),6),'fondo_mg_L':round(en_rio(db,db['canal_bocatoma'][0]['km_rio'],i,'fondo'),6)} for i,r in enumerate(db['desembocadura'])]
# Volumen informado, sumado con los intervalos del balance de la empresa.
def volumen(a,z):return round(sum(r['q_informado_ls']*(iso(r['fin'])-iso(r['inicio'])).total_seconds()/1000 for r in db['descarga'] if a<=r['inicio']<z))
# El balance de la empresa trae promedios de 24 horas. Sus comentarios indican la hora real de varias descargas.
def h(ini,fin,q,vol,tipo,que,fuente):return dict(inicio='2026-'+ini,fin='2026-'+fin,caudal_ls=q,volumen_m3=vol,tipo=tipo,descripcion=que,fuente=fuente)
bal='SMA, expediente 536, balance diario de la empresa, documento '
db['horas_descarga']=[
 h('11-25T03:40','11-25T06:50',round(5600/11.4),5600,'informada','Rebalse de solución ácida por una falla eléctrica','SMA, Res. Ex. N° 1, considerandos 36, 37, 38 y 52 (https://snifa.sma.gob.cl/General/Descargar/2060100101657). La falla fue a las 02:24; la solución superó el muro a las 03:40 y, según la empresa, el rebalse terminó a las 06:50. Caudal calculado con los 5.600 m³ que estimó primero la empresa, en 3 h 10 min')]
for r in db['descarga']:
    if '2026-11-27'<=r['inicio']<'2026-12-10' and r['q_informado_ls']>0:
        ini='2026-11-27T22:00' if r['inicio']=='2026-11-27T14:00' else r['inicio']
        db['horas_descarga'].append(dict(inicio=ini,fin=r['fin'],caudal_ls=r['q_informado_ls'],volumen_m3=round(r['q_informado_ls']*86.4),tipo='promedio diario',descripcion='Agua neutralizada' if ini<'2026-12-08' else 'Descarga menor',fuente=bal+'43, promedio de 24 horas'+('. La descarga comenzó a las 22:00, según Malaespina Check' if ini.endswith('22:00') else '')))
db['horas_descarga']+=[
 h('12-11T11:00','12-11T15:30',28,454,'informada','Rebalse de una canaleta de relaves',bal+'26'),
 h('12-13T08:15','12-13T11:15',20,216,'informada','Rotura de una tubería',bal+'28'),
 h('12-14T00:15','12-14T01:00',36,98,'informada','Falla de bombas',bal+'29'),
 h('12-14T09:00','12-14T18:00',50,1620,'informada','Descarga desde los diques de contención',bal+'31'),
 h('12-16T18:55','12-16T19:22',4.8,8,'informada','Rotura de una línea del tranque de relaves Pérez Caldera',bal+'35'),
 h('12-17T08:00','12-17T17:00',20,648,'informada','Filtración de agua neutralizada',bal+'35 y 38'),
 h('12-17T17:00','12-18T03:00',10,360,'informada','Filtración de agua neutralizada',bal+'38'),
 h('12-19T00:15','12-19T14:00',608,30096,'informada','Solución ácida sin neutralizar',bal+'41'),
 h('12-19T14:00','12-19T18:00',594,8554,'informada','Solución ácida sin neutralizar',bal+'43'),
 h('12-19T18:00','12-20T14:00',451,32472,'informada','Solución ácida sin neutralizar (381 L/s, 27.432 m³) y agua neutralizada (70 L/s, 5.040 m³)',bal+'43')]
db['horas_descarga'].append(h('12-20T14:00','12-21T00:00',175,6300,'informada','Promedio del balance. PLS 130 L/s y diferencia de 45 L/s atribuida a agua neutralizada',bal+'49'))
db['horas_descarga'].append(h('12-23T11:00','12-23T18:18',1,26.28,'informada','Trampa de Piedra, según el comentario de la fila 53',bal+'53'))
assert all(a['fin']<=b['inicio'] for a,b in zip(db['horas_descarga'],db['horas_descarga'][1:]))
fac=E['calibracion']['mejor']
import csv
balance=[r for r in csv.DictReader(open('data/sma/descargas.csv')) if r['documento']=='49' and r['resumen']=='0']
v_total=round(26.28+sum(float(r['horas'])*float(r['descarga_sf'] or 0)*3.6 for r in balance))
assert v_total==340281
for r in db['resumen']:
 if r['id']=='vol_informado':r['valor']=v_total
v_pls=26.28+608*14*3.6+594*4*3.6+381*20*3.6+130*10*3.6
db['volumen_modelo']=[dict(factor_neutralizada=fac['factor'],factor_solucion_acida=fac['factor_pls'],volumen_informado_m3=v_total,volumen_ajustado_m3=round((v_total-v_pls)*fac['factor']+v_pls*fac['factor_pls']))]
# Contraste con la conductividad de la DGA en Los Almendros durante las horas sin balance.
def contraste(a,z):
    q=[(r['mn_est'],(iso(r['t'])-iso(E['t0'])).total_seconds()/3600) for r in db['dga_mn'] if a<=r['t']<=z]
    c=E['calibracion']['bandas']['DGA-LA']['mn']['mejor']
    en=lambda h:c[int(h)]+(c[int(h)+1]-c[int(h)])*(h%1)
    return dict(desde=a,hasta=z,lecturas=len(q),mn_conductividad_mg_L=round(sum(v for v,_ in q)/len(q),1),mn_modelo_mg_L=round(sum(en(h) for _,h in q)/len(q),1))
db['contraste_almendros']=[contraste('2026-12-19T02:00','2026-12-20T14:00'),contraste('2026-12-20T17:00','2026-12-21T09:59')]
# Caudal medio en Llolleo durante todo el evento: el del primer día no lo representa, porque el Molina traía 13 m³/s.
def medio(a):
 q=[[0.0,a['Q']]]+[x for x in a.get('Q_t',[]) if x[0]>0];q+=[[E['horas'],None]]
 return sum(v*(z[0]-h) for (h,v),z in zip(q,q[1:]))/E['horas']
q_llolleo=round(sum(medio(a) for a in E['modelo']['aportes'].values())+sum(r['q_informado_ls']*(iso(r['fin'])-iso(r['inicio'])).total_seconds() for r in db['descarga'])/1000/E['horas']/3600,1)
db['base_transporte']=[dict(q_maipo_m3s=q_llolleo,fraccion_tramo=frac,km_col=km['COL'],km_mai=km['MAI'],fecha_cierre='2026-12-19',fuente_dispersion='https://doi.org/10.1016/0011-7471(71)90046-5')]
orden+=['bocatoma_horaria','base_transporte']
from actualizar22 import actualizar
actualizar(db,E)
from ampliar_red import cargar
cargar(db)
from simular_canales import simular
simular(db)
from mediciones_nuevas import cargar as nuevas
nuevas(db,E)
db['observaciones_territoriales']=json.loads(Path('data/observaciones24.json').read_text(encoding='utf8'))
# Registros documentados de afectación en seres vivos y sectores (data/evidencia_ambiental.csv, una fila por publicación).
# Solo entran filas con enlace a la publicación original y nivel de evidencia A a F; la app enlaza, no copia imágenes.
import csv as _csv, re as _re
def _evidencia():
    filas=[]
    raiz=Path(__file__).resolve().parents[2]
    ft=raiz/'data/evidencia_ambiental_traduccion.csv'   # mismas filas en inglés y portugués, por id
    _trad={r['id']:r for r in _csv.DictReader(open(ft,encoding='utf-8'))} if ft.is_file() else {}
    for r in _csv.DictReader(open(Path(__file__).resolve().parents[2]/'data/evidencia_ambiental.csv',encoding='utf-8')):
        if not (r['url'].startswith('http') and r['nivel_evidencia'] in list('ABCDEF')):
            raise ValueError('Registro de evidencia sin enlace o sin nivel: '+r['id'])
        # Algunas publicaciones de redes sociales no muestran su fecha: quedan sin fecha, nunca con una fecha supuesta.
        if any(f and not '2026-11-25'<=f<='2026-12-31' for f in (r['fecha_observacion'],r['fecha_publicacion'])):
            raise ValueError('Registro fuera del período del derrame: '+r['id'])
        tr=_trad.get(r['id'],{})
        tres=lambda c:dict(es=r[c],en=tr.get(c+'_en') or r[c],pt=tr.get(c+'_pt') or r[c])
        num=lambda v:round(float(v),3) if v.strip() else None
        filas.append(dict(id=r['id'],caso=_re.sub(r'[a-z]$','',r['id']),fecha_pub=r['fecha_publicacion'],fecha_obs=r['fecha_observacion'],sector=r['sector'],comuna=r['comuna'],
            tramo=r['tramo'] or 'cuenca',lat=num(r['lat']),lon=num(r['lon']),grupo=r['grupo'],nombre=tres('nombre_comun'),cientifico=r['nombre_cientifico'],certeza=r['certeza_identificacion'],
            afectacion=tres('tipo_afectacion'),cantidad=tres('cantidad'),desc=tres('descripcion'),
            nivel=r['nivel_evidencia'],informa=r['quien_informa'],tipo=r['tipo_enlace'],url=r['url'],medio=r['medio'],autoria=r['autoria_imagen'],
            otras=[u.strip() for u in r['otras_fuentes'].split('|') if u.strip().startswith('http')]))
    if len({f['id'] for f in filas})!=len(filas): raise ValueError('Hay ids repetidos en data/evidencia_ambiental.csv')
    return filas
db['evidencia_ambiental']=_evidencia()
# Estado de conservación, alimentación y foto de referencia (solo enlaces) de las especies nombradas: data/especies_estado.csv.
db['especies_estado']=list(_csv.DictReader(open(Path(__file__).resolve().parents[2]/'data/especies_estado.csv',encoding='utf-8')))
# Mediciones publicadas por otras instituciones (ACHIPIA, PUCV y UPLA, SISS, municipio): data/mediciones_terceros.csv.
# Se muestran tal como las informa su fuente; las de confiabilidad baja (recopiladores sin fuente primaria) quedan marcadas.
def _terceros():
    cols=['fecha','hora','lugar','matriz','parametro','fraccion','valor','unidad','limite_deteccion','institucion','url','confiabilidad','nota']
    filas=list(_csv.DictReader(open(Path(__file__).resolve().parents[2]/'data/mediciones_terceros.csv',encoding='utf-8')))
    for f in filas:
        if not f['url'].startswith('http') or f['confiabilidad'] not in ('alta','media','baja'): raise ValueError('Medición de terceros sin fuente: '+str(f))
    return dict(columnas=cols,filas=[[f[c] for c in cols] for f in filas])
db['mediciones_terceros']=_terceros()
# Caudal medio anual de los ríos principales (DGA, Atlas del Agua 2016, tabla 2.16): valor inicial del simulador nacional.
db['caudales_rios']=[dict(rios=f['rio_app'].split('|') if f['rio_app'] else [],codigo=f['codigo_dga'],estacion=f['estacion'],lon=float(f['lon']),lat=float(f['lat']),q=float(f['caudal_medio_anual_m3s']),fuente=f['fuente'],url=f['url'])
    for f in _csv.DictReader(open(Path(__file__).resolve().parents[2]/'data/caudales_rios_atlas2016.csv',encoding='utf-8'))]
# Estado informado por el Gobierno: lo leen el mapa y la vista de pozos (data/estado_oficial.json).
db['estado_oficial']=json.loads((Path(__file__).resolve().parents[2]/'data/estado_oficial.json').read_text(encoding='utf-8'))
# Ajuste y validación aguas abajo de Los Almendros (scripts/ajuste_abajo.py). El conjunto de parámetros no viaja al panel.
_aj=json.loads((Path(__file__).resolve().parents[2]/'data/ajuste_abajo.json').read_text(encoding='utf-8'))
db['ajuste_abajo']={k:v for k,v in _aj.items() if k!='conjunto'}
_lee=lambda f:json.loads((Path(__file__).resolve().parents[2]/'data'/f).read_text(encoding='utf-8'))
db['contraste_terceros']=_lee('contraste_terceros_abajo.json')
db['contraste_canales']=_lee('contraste_canales_dga.json')
db['contraste_caudal']=_lee('contraste_caudal_rinconada.json')
db['ajuste_cierre']={k:v for k,v in _lee('ajuste_cierre.json').items() if k!='conjunto'}
db['ajuste_abajo_pruebas']=_lee('ajuste_abajo_pruebas.json')
db['mar_masas']={e:{q:_lee('calibracion.json')['mar'][e]['kg_mar'][q]/1000 for q in ('p05','p50','p95')} for e in ('mn','cu')}
for fuente,url,nota,n,periodo in [
 ('Reporte Mapocho · SISS','https://www.gob.cl/reportemapocho/','Máximos diarios de la captación San Enrique hasta el 24 de diciembre y lecturas puntuales de la SISS desde el 23. Se distinguen las dos series.',sum(r['tipo'] in ('maximo','puntual') for r in db['observaciones_territoriales']),'25/11–26/12'),
 ('Observatorio Ciudadano Río Mapocho','https://ocdmapocho.cl/mediciones.php','Cuatro mediciones ciudadanas y cinco sitios del Gobierno de Santiago y Lo Barnechea. Se omiten duplicados del SNIFA.',9,'26/11–22/12'),
 ('Observatorio Ciudadano · reportes','https://ocdmapocho.cl/mapa.php','Reportes ambientales desde el primer derrame. Ubicaciones aproximadas. Se excluyen relatos, fotografías y datos de salud.',sum(r['tipo']=='reporte' for r in db['observaciones_territoriales']),'25/11–26/12'),
 ('Alerta Sanitaria','https://alertasanitaria.cl/data/mediciones.csv','Contraste de siete resultados por muestra en cinco estaciones durante tres días. Cada valor se cuenta una sola vez.',105,'21–23/12'),
 ('Laboratorio Ambiental DGA','https://sniaqa.mop.gob.cl/informes-laboratorio-ambiental/',f"{len({r['informe'] for r in db['muestras_dga']})} informes de laboratorio: el seguimiento del derrame y el monitoreo de rutina de la cuenca del Maipo desde enero, que da el nivel de fondo.",len(db['muestras_dga']),'{}–{}'.format(*(f"{int(t[8:10])}/{int(t[5:7])}" for t in (min(r['t'] for r in db['muestras_dga']),max(r['t'] for r in db['muestras_dga']))))),
 ('SECOS y Observatorio de la Costa UC',db['observaciones_territoriales'][0]['url'] if db['observaciones_territoriales'][0]['tipo']=='pendiente' else next(x['url'] for x in db['observaciones_territoriales'] if x['tipo']=='pendiente'),'Muestreo en el estuario. Ubicación de referencia, sin resultados incorporados.',1,'23/12')]:
 db['fuentes'].append(dict(fuente=fuente,url=url,aporta=nota,periodo=periodo+' de 2026',registros=n,consultado='2026-12-24',tipo='Seguimiento complementario'))
for title,path,n,period,desc in [
 ('DGA · Niveles estáticos','niveles_estaticos_pozos_historico.zip',22711,'Hasta el 12/11/2026','Registros y observaciones de terreno de 156 códigos de pozo de la cuenca 057.'),
 ('DGA · Calidad en pozos','calidad_agua_historico.zip',31921,'1975–15/10/2025','Determinaciones históricas en 21 códigos de pozo. Se conservan las unidades y límites de detección.'),
 ('DGA · Red Hidrométrica','',166,'24/12/2026','Estaciones con control de nivel en la cuenca 057. Los códigos repetidos entre fuentes se cuentan una vez.')]:
 db['fuentes'].append(dict(fuente=title,url='https://mapas2.mop.gob.cl/'+path,aporta=desc,periodo=period,registros=n,consultado='2026-12-24',tipo='Aguas subterráneas'))
for nombre,url,n,descripcion in [
 ('SERNAGEOMIN · Depósitos de relaves','https://geoportal.cl/index.php/geoportal/catalog/44151/depositos-de-relaves-puntos',839,'Catastro 2026. Localización y estado de instalaciones. No evalúa riesgo de falla.'),
 ('MOP · Red hidrográfica de Chile','https://rest-sit.mop.gob.cl/arcgis/rest/services/MAPA_BASE/RED_HIDROGRAFICA/MapServer/10',21210,'Elementos consultados en la capa 10. Se agruparon los trazos identificables en 1.505 grupos cartográficos. Se excluyeron los trazos sin nombre y el lago.'),
 ('DGA · Estaciones fluviales','https://mapas2.mop.gob.cl/',1231,'Estaciones de referencia en ríos y esteros. Se consideran estaciones históricas e inactivas. 756 asociadas por nombre y distancia a un curso y 475 sin trazado asociado.'),
 ('Natural Earth · Límites regionales','https://www.naturalearthdata.com/',16,'Cartografía referencial de las regiones de Chile continental.')]:
 db['fuentes'].append(dict(fuente=nombre,url=url,aporta=descripcion,periodo='Catastro consultado en diciembre de 2026',registros=n,consultado='2026-12-24',tipo='Simulador nacional'))
# Fuentes que entraron con la versión 2026.12.25.4. El número de registros se cuenta en los archivos.
_n=lambda f,q=lambda r:True:sum(map(q,_csv.DictReader(open(Path(__file__).resolve().parents[2]/'data'/f,encoding='utf-8'))))
for nombre,url,n,periodo,descripcion,tipo in [
 ('ACHIPIA · Minutas Técnicas N°12 a 14','https://www.achipia.gob.cl/wp-content/uploads/2026/12/Minuta-Tecnica-N%C2%B014_-seguimiento-de-los-riesgos-agronomicos-y-de-inocuidad-evento-Los-Bronces.pdf',_n('achipia/canales_21_23dic.csv'),'19/12–23/12 de 2026','Agua de cuatro canales, analizada por ANAM para la SEREMI de Agricultura RM. Las muestras de la bocatoma Las Mercedes ajustan el Mapocho bajo Los Almendros.','Mediciones de otras instituciones'),
 ('PUCV y UPLA · Maipo bajo','https://www.biobiochile.cl/static/documentos/2026/12/rio-maipo.pdf',_n('mediciones_terceros.csv',lambda r:'PUCV' in r['institucion'] or 'UPLA' in r['institucion']),'20/12 de 2026','Informe preliminar del Centro de Acción Climática de la PUCV. No se usó en la calibración ni en el ajuste: sirve de prueba.','Mediciones de otras instituciones'),
 ('Balance del Gobierno del 25 de diciembre',db['estado_oficial']['fuentes'][0]['url'],1,'25/12 de 2026','Lectura de San Enrique a las 07:00. No entra al modelo: se compara con la proyección.','Mediciones de otras instituciones'),
 ('Reporte Mapocho · San Enrique',db['estado_oficial']['ultima']['url'],2,'25/12–26/12 de 2026','Lectura del 25 de diciembre a las 19:00 y dato del 26, sin hora y con el mismo valor. No entran al modelo: se comparan con su cálculo.','Mediciones de otras instituciones'),
 ('Vocería del Gobierno del 27 de diciembre','https://www.biobiochile.cl/noticias/nacional/chile/2026/12/27/gobierno-por-los-bronces-no-hay-nuevas-descargas-y-agua-continua-siendo-segura-desde-el-dia-1.shtml',_n('mediciones_terceros.csv',lambda r:r['fecha']=='2026-12-27' and r['institucion'].startswith('SISS')),'27/12 de 2026','Lectura de la SISS en San Enrique a las 07:00, posterior al fin de la simulación. No entra al modelo.','Mediciones de otras instituciones'),
 ('DGA · Visor ciudadano de calidad de aguas','https://snia.mop.gob.cl/calidad-de-las-aguas/',_n('mediciones_terceros.csv',lambda r:r['quien_informa'].startswith('DGA, Visor ciudadano')),'/'.join(json.loads((Path(__file__).resolve().parents[2]/'data/dga_visor/meta.json').read_text(encoding='utf-8'))['desde'].split('-')[:0:-1])+'–'+'/'.join(json.loads((Path(__file__).resolve().parents[2]/'data/dga_visor/meta.json').read_text(encoding='utf-8'))['hasta'].split('-')[:0:-1])+' de 2026','Manganeso y cobre que la SISS y Aguas Andinas midieron en el Mapocho, el San Francisco, el Molina y el Yerba Loca, y en el agua cruda que llega a una planta, más cuatro muestras de la DGA del 2 de diciembre. No entran al modelo.','Mediciones de otras instituciones'),
 ('Publicaciones sobre animales, plantas y sectores','https://ocdmapocho.cl/',_n('evidencia_ambiental.csv'),'15/12–26/12 de 2026','Prensa, documentos oficiales, redes sociales y ciencia ciudadana. Cada caso enlaza a su publicación original en Impacto.','Registros documentados'),
 ('Ministerio del Medio Ambiente · Clasificación de especies','https://clasificacionespecies.mma.gob.cl/',_n('especies_estado.csv',lambda r:bool(r['categoria'])),'Procesos 3.º a 16.º','Estado de conservación y alimentación de las especies nombradas en los registros.','Registros documentados'),
 ('Parámetros hidrogeológicos del acuífero de Santiago',next(r['url'] for r in _csv.DictReader(open(Path(__file__).resolve().parents[2]/'data/acuifero/parametros_hidrogeologicos.csv',encoding='utf-8')) if 'DGA (2016)' in r['referencia'] and r['url'].startswith('http')),_n('acuifero/parametros_hidrogeologicos.csv'),'Estudios publicados','Conductividad, gradiente y porosidad con la referencia de cada valor. Definen los tres escenarios de los pozos.','Aguas subterráneas'),
 ('DGA · Atlas del Agua, Chile 2016','https://gwp.org/globalassets/global/gwp-sam_files/noticias/atlas2016parte2-17marzo2016b-2.pdf',len(db['caudales_rios']),'Diciembre de 2014','Caudal medio anual de los ríos principales, tabla 2.16. Es el caudal inicial del simulador de Chile.','Simulador nacional'),
 ('HydroRIVERS v1 · HydroSHEDS','https://www.hydrosheds.org/products/hydrorivers',None,'Versión 1','Red de drenaje que sigue el simulador de Chile hasta el mar o una cuenca cerrada.','Simulador nacional'),
 ('Natural Earth · Países vecinos','https://www.naturalearthdata.com/',3,'Versión 4.1','Contorno de Argentina, Bolivia y Perú en el mapa nacional.','Simulador nacional')]:
 db['fuentes'].append(dict(fuente=nombre,url=url,aporta=descripcion,periodo=periodo,registros=n,consultado='2026-12-25',tipo=tipo))
# Otros derrames mineros de 2026 en Chile (data/otros_2026/): la vista de la portada que los simula.
from otros_derrames import cargar as otros_derrames
db['otros_2026']=otros_derrames()
_ot=lambda f:json.loads((Path(__file__).resolve().parents[2]/'data/otros_2026'/f).read_text(encoding='utf-8'))
for nombre,url,n,periodo,descripcion in [
 ('Prensa, SMA y Ministerio del Medio Ambiente · otros derrames','https://portal.sma.gob.cl/index.php/contingencia-en-minera-las-cenizas-sma-abrio-investigacion-y-coordina-fiscalizaciones-en-el-lugar/',len(_ot('casos.json')),'30/01–08/12 de 2026','Doce derrames mineros fuera de Los Bronces. Cada caso enlaza a su fuente en la portada.'),
 ('SERNAGEOMIN · Geoquímica de depósitos de relaves','https://www.sernageomin.cl/catastro-relaves.html',_n('otros_2026/geoquimica_sernageomin.csv'),'Catastro 2026','Composición de los relaves de seis faenas. Con ella se estima lo que llevaba cada derrame.'),
 ('CR2 y DGA · Caudales medios mensuales','https://www.cr2.cl/datos-de-caudales/',_n('otros_2026/caudales_dga_cr2.csv'),'1914–2017','Caudal del mes de cada derrame en siete estaciones de la DGA.'),
 ('SMA · División Andina de Codelco','https://snifa.sma.gob.cl/General/Descargar/1104205618',1,'2018–2019','Composición del relave y de su agua, y mediciones del derrame del 23 de enero de 2019. Con ellas se prueba el cálculo.'),
 ('CNR · Canales de otras cuencas','https://ideserver.sma.gob.cl/arcgis/rest/services/IDE/Recursos_hidricos_glaciares/MapServer/3',sum(map(len,_ot('canales_cnr.json').values())),'Capa publicada por la SMA','Canales que nacen en los ríos de los otros derrames.'),
 ('DGA y DOH · Pozos y agua potable rural','https://mapas2.mop.gob.cl/',sum(map(len,_ot('pozos.json').values())),'Consultado el 26/12 de 2026','Pozos de la red de la DGA y sistemas de agua potable rural a menos de 3 km de esos ríos.')]:
 db['fuentes'].append(dict(fuente=nombre,url=url,aporta=descripcion,periodo=periodo,registros=n,consultado='2026-12-26',tipo='Otros derrames de 2026'))
from descarga_reconstruida import cargar as reconstruida   # sección 04: la descarga estimada desde el río (#45)
reconstruida(db)
# Cifras que cita el texto: se calculan aquí, después de todas las tablas (panel/analisis/cifras_texto.py).
from cifras_texto import filas as cifras_texto
db['resumen'] += cifras_texto(db, E)
orden += [k for k in db if k not in orden]
assert set(db)==set(orden)
datos={k:db[k] for k in orden}
destino = Path('../fuentes/conjuntos.js')
destino.write_bytes(('window.__DATOS = '+json.dumps(datos,ensure_ascii=False,allow_nan=False,separators=(',',':'))+';\n').encode('utf-8'))
print('Tablas preparadas',len(datos))
