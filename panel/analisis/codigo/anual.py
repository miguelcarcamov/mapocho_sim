# Proyección a un año del manganeso en el Mapocho, con el sedimento y el ciclo anual del río.
#
# A un año el agua sola no explica nada: con la vida media ajustada a las mediciones (13 días), el exceso
# desaparece en semanas. Lo que sostiene la concentración a esa escala es el manganeso que quedó en el lecho
# y que vuelve al agua, más el ciclo estacional propio del río.
#
# Modelo de dos compartimentos:
#   agua(t)     = fondo estacional del mes + cola de la descarga + aporte del sedimento
#   sedimento   dM/dt = -k_sed · M,  aporte al agua = k_sed · M(t)
#
# Entradas: web/datos.json (masa descargada, pérdida calibrada, caudal), datos_dash/recuperacion.json,
#           datos_dash/dga_clima.json (ciclo anual medido en Los Almendros).
# Salida:   datos_dash/anual.json, datos_dash/anual_escenarios.json
import json, math, os, numpy as np, pandas as pd

R = '.'; OUT = 'datos_dash'
D = json.load(open(f'{R}/web/datos.json')); E = D['evento']
rec = {r['punto']: r for r in json.load(open(f'{OUT}/recuperacion.json'))['rows']}
clima = json.load(open(f'{OUT}/dga_clima.json'))['rows']
SCRIPT = open('codigo/anual.py', encoding='utf-8').read()

PUNTO, EST = 'RM-LA', '05722002'            # Junta Molina, con el ciclo anual de la estación Los Almendros
UMB_LARGO = next(u['max'] for u in D['umbrales']['mn'] if u['id'] == 'vida')      # 0,53 mg/L
UMB_RIEGO = next(u['max'] for u in D['umbrales']['mn'] if u['id'] == 'nch1333')   # 0,2 mg/L
Q = E['q_la']['mediana']                     # m³/s en Los Almendros
K_MN = E['calibracion']['parametros']['k_mn']['mejor']    # 1/h, pérdida del Mn hacia el lecho
Q_MOD = E['calibracion']['mejor']['Q_LA']     # m³/s, caudal de la mejor corrida en Junta Molina
M_DESC = E['mar']['mn']['kg_descargado']     # kg de Mn descargados, según la calibración
INICIO = pd.Timestamp('2026-12-18T12:00')

# masa retenida en el cauce aguas arriba de Junta Molina
# Calculada en cada simulación aceptada (lo descargado menos lo que pasó por Junta Molina sobre el fondo sin descarga)
# por scripts/calibrar.py; se usa la mediana. Restar medianas de simulaciones distintas daba otra cifra.
_r = E['mar']['mn']['kg_retenido_jm']
M0 = {'mejor': _r['p50'], 'p05': _r['p05'], 'p95': _r['p95']}
frac_ret = M0['mejor'] / M_DESC['p50']
print(f'retenido aguas arriba de Junta Molina: {M0["mejor"]/1000:.0f} t de Mn ({frac_ret*100:.0f} % de lo descargado)')

# ciclo anual medido: mediana de cada mes en la estación, interpolada donde no hay datos
cm = {int(r['mes']): r['p50'] for r in clima if r['estacion'] == EST and r['param'] == 'mn'}
meses = np.arange(1, 13)
vals = np.array([cm.get(m, np.nan) for m in meses], float)
idx = np.isfinite(vals)
ciclo = np.interp(meses, meses[idx], vals[idx], period=12) if idx.sum() < 12 else vals
print('ciclo anual del Mn en Los Almendros (mg/L):', {int(m): round(v, 3) for m, v in zip(meses, ciclo)})

# escenarios de liberación del sedimento, anclados a los ríos que documenta el informe
ESC = [
 {'id': 'rapido', 'nombre': 'Liberación rápida', 'vida_media_anios': 0.5,
  'ancla': 'En el Animas el agua volvió a sus valores previos tras el deshielo siguiente, aunque hubo excedencias esporádicas durante nueve meses.'},
 {'id': 'medio', 'nombre': 'Liberación media', 'vida_media_anios': 4.0,
  'ancla': 'En el Sonora, que recibió una solución del mismo tipo, las concentraciones de metales seguían elevadas nueve años después.'},
 {'id': 'lento', 'nombre': 'Liberación lenta', 'vida_media_anios': 8.0,
  'ancla': 'En el Arkansas la recuperación se retrasó donde quedó sedimento contaminado, y el seguimiento duró diecisiete años.'},
]
k_agua = math.log(2) / rec[PUNTO]['vida_media_d']          # 1/día, ajustado a las mediciones del 8 al 18-12
exceso0 = rec[PUNTO]['exceso_18dic']                        # mg/L sobre el fondo al 18 de diciembre
fondo_prev = rec[PUNTO]['fondo_previo']

filas = []
for d in range(0, 366, 2):
    t = INICIO + pd.Timedelta(days=d)
    # el fondo del mes, interpolado día a día entre los centros de cada mes para que no haya escalones
    pos = (t.dayofyear - 15.0) / 30.44
    i0 = int(math.floor(pos)) % 12; i1 = (i0 + 1) % 12; fr = pos - math.floor(pos)
    base = float(ciclo[i0] * (1 - fr) + ciclo[i1] * fr)
    cola = exceso0 * math.exp(-k_agua * d)                  # lo que queda de la descarga en el agua
    fila = {'dia': d, 't': t.strftime('%Y-%m-%d'), 'base': base, 'cola': cola}
    for e in ESC:
        k_sed = math.log(2) / (e['vida_media_anios'] * 365.25)
        M = M0['mejor'] * math.exp(-k_sed * d)
        aporte = k_sed * M / (Q * 86400) * 1000             # kg/día liberados, pasados a mg/L
        fila[e['id']] = base + cola + aporte
        fila[e['id'] + '_sed'] = aporte
    filas.append(fila)

res = []
for e in ESC:
    k_sed = math.log(2) / (e['vida_media_anios'] * 365.25)
    s = [f for f in filas if f[e['id']] <= UMB_LARGO]
    d_umbral = s[0]['dia'] if s else None
    aporte0 = k_sed * M0['mejor'] / (Q * 86400) * 1000
    a365 = k_sed * M0['mejor'] * math.exp(-k_sed * 365) / (Q * 86400) * 1000
    f365 = next(f for f in filas if f['dia'] >= 364)
    res.append({'id': e['id'], 'nombre': e['nombre'], 'masa_retenida_t': M0['mejor'] / 1000, 'masa_retenida_p05_t': M0['p05'] / 1000, 'masa_retenida_p95_t': M0['p95'] / 1000, 'vida_media_anios': e['vida_media_anios'], 'ancla': e['ancla'],
                'aporte_inicial': aporte0, 'aporte_un_anio': a365, 'mn_un_anio': f365[e['id']],
                'veces_fondo_un_anio': f365[e['id']] / f365['base'],
                'dias_bajo_umbral': d_umbral, 'sobre_umbral_un_anio': bool(f365[e['id']] > UMB_LARGO),
                'sobre_riego_un_anio': bool(f365[e['id']] > UMB_RIEGO)})
    print(f"{e['nombre']}: aporte del sedimento {aporte0:.3f} mg/L hoy y {a365:.3f} a un año; "
          f"Mn total a un año {f365[e['id']]:.3f} mg/L; bajo el umbral a los {d_umbral} días")

def guardar(nombre, rows, entrada):
    rows = [{k: (float(f'{v:.5g}') if isinstance(v, float) else v) for k, v in r.items()} for r in rows]
    json.dump({'rows': rows, 'meta': [{'label': 'anual.py', 'value': SCRIPT, 'type': 'code', 'lang': 'python'}, {'label': 'Entrada', 'value': entrada}]},
              open(f'{OUT}/{nombre}.json', 'w', encoding='utf-8'), ensure_ascii=False, allow_nan=False)
    print(f'{nombre}: {len(rows)} filas, {os.path.getsize(f"{OUT}/{nombre}.json")/1024:.0f} KB')

guardar('anual', filas, f'modelo de dos compartimentos para Junta Molina: {M0["mejor"]/1000:.0f} t de Mn retenidas aguas arriba, caudal de {Q:.1f} m³/s, ciclo anual medido por la DGA en Los Almendros y cola de la descarga con vida media de {rec[PUNTO]["vida_media_d"]:.1f} días')
guardar('anual_escenarios', res, 'tres velocidades de liberación del sedimento, ancladas a los ríos documentados en el informe técnico')
print('umbral crónico', UMB_LARGO, '| riego', UMB_RIEGO, '| fondo previo', fondo_prev)
