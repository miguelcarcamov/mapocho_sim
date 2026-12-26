# Geometría del río y pluma en el tiempo para el mapa del dashboard.
# Entradas: web/datos.json (evento.modelo.tramos, evento.km_nodo, evento.calibracion.bandas), data/sma/puntos.json
# Salidas: datos_dash/mapa_rio.json, mapa_puntos.json, pluma.json
import json, math, os, numpy as np, pandas as pd

R = '.'; OUT = 'datos_dash'; os.makedirs(OUT, exist_ok=True)
from hora_derrame import corregir
D = corregir(json.load(open(f'{R}/web/datos.json'))); E = D['evento']
KM = dict(E['km_nodo']); T0 = pd.Timestamp(E['t0'])
SCRIPT = open('codigo/mapa.py', encoding='utf-8').read()

def r4(x):
    if x is None or (isinstance(x, float) and not math.isfinite(x)): return None
    if isinstance(x, (float, np.floating)): return float(f'{x:.5g}')
    if isinstance(x, (np.integer,)): return int(x)
    return x

def guardar(nombre, rows, entrada):
    rows = [{k: r4(v) for k, v in r.items()} for r in rows]
    meta = [{'label': 'mapa.py', 'value': SCRIPT, 'type': 'code', 'lang': 'python'}, {'label': 'Entrada', 'value': entrada}]
    json.dump({'rows': rows, 'meta': meta}, open(f'{OUT}/{nombre}.json', 'w', encoding='utf-8'), ensure_ascii=False, allow_nan=False)
    print(f'{nombre}: {len(rows)} filas, {os.path.getsize(f"{OUT}/{nombre}.json")/1024:.0f} KB')

# ---------------------------------------------------------------- trazado del río con kilómetro acumulado
# El estero San Francisco (km 0 a 29,4) no está en los datos OSM del repositorio: ahí el modelo usa rectas entre estaciones.
# Desde la junta con el Molina hasta el mar se usa el trazado OSM completo (5.484 puntos).
tz = json.load(open(f'{R}/data/osm/trazado.json'))
KM_SF = KM['C-MOL']                                   # donde empieza el Mapocho en la numeración del modelo
esc = (KM['MAR'] - KM_SF) / tz['km_total']            # el trazado OSM mide 186,24 km; el modelo cuenta 187,3 con sinuosidad
pts = []
for t in E['modelo']['tramos']:
    if KM[t['de']] >= KM_SF: break
    k0, k1 = KM[t['de']], KM[t['a']]; cs = t['coords']; d = [0.0]
    for i in range(1, len(cs)):
        dx = (cs[i][0] - cs[i-1][0]) * math.cos(math.radians(cs[i][1])) * 111.32
        dy = (cs[i][1] - cs[i-1][1]) * 110.57
        d.append(d[-1] + math.hypot(dx, dy))
    tot = d[-1] or 1
    for c, dd in zip(cs, d):
        pts.append({'lon': c[0], 'lat': c[1], 'km': k0 + (k1 - k0) * dd / tot, 'rio': t['rio']})
prev = None
for c, k in zip(tz['coords'], tz['km']):
    kmm = KM_SF + k * esc
    if prev is not None and kmm - prev < 0.12: continue   # un punto cada 120 m: suficiente para la curva del cauce
    prev = kmm
    pts.append({'lon': c[0], 'lat': c[1], 'km': kmm, 'rio': 'Río Mapocho' if kmm < KM['MAI'] else 'Río Maipo'})
P = pd.DataFrame(pts).drop_duplicates(subset=['lon', 'lat']).sort_values('km').reset_index(drop=True)
guardar('mapa_rio', P.to_dict('records'), 'data/osm/trazado.json (relaciones del Mapocho y el Maipo en OpenStreetMap, un punto cada 120 m) desde la junta con el Molina al mar; aguas arriba, las rectas entre estaciones de web/datos.json')
print('puntos del trazado:', len(P), '| OSM desde km', round(KM_SF, 1))

# ---------------------------------------------------------------- puntos del mapa
NOMP = {p['id']: p['corto'] for p in E['puntos']}
con_med = {p['id'] for p in E['puntos'] if p['con_datos']}
mp = []
for nid, n in E['modelo']['nodos'].items():
    km = KM.get(nid)
    if km is None: continue
    mp.append({'id': nid, 'nombre': n['corto'], 'largo': n['nombre'], 'lat': n['lat'], 'lon': n['lon'], 'km': km,
               'tipo': 'descarga' if n['tipo'] == 'descarga' else ('mar' if nid == 'MAR' else 'nodo'), 'mide': False, 'altitud': n.get('z')})
sp = json.load(open(f'{R}/data/sma/puntos.json'))
PSMA = {'SF-VTO': 'Estero San Francisco en Trampa de Piedra Túnel Ortiga', 'SF-PMS': 'Estero San Francisco en Paso Marchant',
        'SF-AYL': 'Estero San Francisco antes del Yerba Loca', 'RM-LA': 'Río Mapocho en Los Almendros', 'YL-ASF': 'Estero Yerba Loca antes del San Francisco'}
KMP = {'SF-VTO': 0.8, 'SF-PMS': KM['PMS'], 'SF-AYL': KM['C-YL'] - 0.4, 'RM-LA': KM['C-MOL'], 'YL-ASF': KM['C-YL']}
for pid, largo in PSMA.items():
    c = sp.get(largo) or sp.get(pid)
    if not c: print('sin coordenadas:', pid); continue
    mp.append({'id': pid, 'nombre': NOMP.get(pid, pid), 'largo': largo, 'lat': c['lat'], 'lon': c['lon'], 'km': KMP[pid],
               'tipo': 'control' if pid == 'YL-ASF' else 'medicion', 'mide': True, 'altitud': None})
guardar('mapa_puntos', mp, 'web/datos.json → evento.modelo.nodos y data/sma/puntos.json (coordenadas de los puntos de muestreo)')

# ---------------------------------------------------------------- pluma: Mn a lo largo del río en cada hora
B = E['calibracion']['bandas']; th = np.array(E['calibracion']['t_h'])
KMB = {'SF-VTO': 0.8, 'SF-PMS': KM['PMS'], 'SF-AYL': KM['C-YL'] - 0.4, 'RM-LA': KM['C-MOL'], 'DGA-LA': KM['LA'],
       'NIL': KM['C-MOL'] + 4.8, 'C-ARR': KM['C-ARR'], 'HUA': KM['HUA'], 'PFA': KM['HUA'] + 19.2, 'COL': KM['COL'],
       'MAI': KM['MAI'], 'CAB': KM['CAB'], 'MAR': KM['MAR']}
nodos = sorted(KMB, key=lambda k: KMB[k])
kms = np.array([KMB[n] for n in nodos])
paso = 1                                                       # cada hora, la resolución del modelo
# Una pluma por parámetro: el mapa del resumen deja elegir entre los cuatro que calcula el modelo.
FUENTE = ('web/datos.json → evento.calibracion.bandas ({}: mediana del conjunto en 13 puntos, cada '
          'hora); entre puntos el mapa interpola en escala logarítmica, salvo el pH, que se interpola '
          'en forma lineal, y descuenta el tiempo de viaje del agua')
for par, etq in [('mn', 'Mn'), ('cu', 'Cu'), ('ph', 'pH'), ('so4', 'sulfato')]:
    M = np.array([B[n][par]['mejor'] for n in nodos])          # nodos x tiempo
    pl = [{'t': (T0 + pd.Timedelta(hours=float(th[j]))).strftime('%Y-%m-%dT%H:%M'), 'h': float(th[j]),
           **{n: float(M[i, j]) for i, n in enumerate(nodos)}} for j in range(0, len(th), paso)]
    guardar('pluma' if par == 'mn' else 'pluma_' + par, pl, FUENTE.format(etq))
    if par != 'ph':                                            # el mismo río sin la descarga (varía con el caudal)
        F0 = np.array([B[n][par]['fondo'] for n in nodos])
        guardar('fondo_' + par, [{'h': float(th[j]), **{n: float(F0[i, j]) for i, n in enumerate(nodos)}} for j in range(0, len(th), paso)],
                f'web/datos.json → evento.calibracion.bandas ({etq}: mediana del conjunto sin la descarga, con los caudales de cada día)')
print('nodos de la pluma:', [(n, round(KMB[n], 1)) for n in nodos])
print('extremos lat/lon:', P.lat.min(), P.lat.max(), P.lon.min(), P.lon.max())
