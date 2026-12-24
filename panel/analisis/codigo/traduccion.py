# Traduce las cifras del evento a comparaciones que cualquier persona entiende.
# Entradas: datos_dash/resumen.json, web/datos.json (umbrales), datos_dash/vida_modelos.json
# Salida: datos_dash/comparaciones.json
import json, math, os, numpy as np

R = '.'; OUT = 'datos_dash'
D = json.load(open(f'{R}/web/datos.json'))
res = {r['id']: r for r in json.load(open(f'{OUT}/resumen.json'))['rows']}
vm = json.load(open(f'{OUT}/vida_modelos.json'))['rows']
SCRIPT = open('codigo/traduccion.py', encoding='utf-8').read()
PISCINA = 2500.0            # m³ de una piscina olímpica (50 × 25 × 2 m)
CAMION = 30.0               # m³ de un camión aljibe grande

def mil(x, dec=0):          # número en formato chileno: miles con punto, decimales con coma
    s = f'{x:,.{dec}f}'
    return s.replace(',', '\x00').replace('.', ',').replace('\x00', '.')

def u(par, uid):
    return next(x for x in D['umbrales'][par] if x['id'] == uid)

NCH409_MN = u('mn', 'nch409')['max']      # 0,1 mg/L, agua potable
RIEGO_MN = u('mn', 'nch1333')['max']      # 0,2 mg/L, riego
VIDA_C = u('mn', 'vida_corto')['max']     # 7,98 mg/L, muerte en días
PLANTA = u('mn', 'planta')['max']         # 1,2 mg/L, máximo tratable

mn_max = res['mn_dis_max']['valor'];   # disuelto, igual que la referencia del CCME
mn_rmla = res['mn_max_rmla']['valor']
VIDA_L = u('mn', 'vida')['max']          # 0,53 mg/L, daño crónico a la vida acuática
vol_inf = res['vol_informado']['valor']; vol_no = res['vol_no_informado']['valor']
q_max = res['q_max']['valor']; mar_t = res['mn_mar_t']['valor']
horas = next(x['valor'] for x in vm if x['punto'] == 'RM-LA' and x['indicador'] == 'horas_sobre_corto')

C = [
 {'id': 'vida', 'icono': 'pez', 'titulo': 'Frente a lo que resiste el río',
  'cifra': mn_max / VIDA_L, 'formato': 'veces', 'unidad': 'veces el umbral de la vida acuática',
  'texto': f'En el estero San Francisco, a 800 metros de la descarga, el manganeso disuelto llegó a {mil(mn_max/VIDA_L)} veces la concentración que daña a los organismos del río en semanas. Ese punto es prácticamente el efluente de la faena.',
  'origen': f'Mn disuelto máximo medido ({mil(mn_max)} mg/L, Túnel Ortiga) dividido por el criterio de vida acuática de largo plazo del CCME ({mil(VIDA_L,2)} mg/L)'},
 {'id': 'potable', 'icono': 'gota', 'titulo': 'Donde están las captaciones',
  'cifra': mn_rmla / NCH409_MN, 'formato': 'veces', 'unidad': 'veces el límite del agua potable',
  'texto': f'En Junta Molina, junto a las captaciones de agua potable, el manganeso llegó a {mil(mn_rmla/NCH409_MN)} veces lo que la norma chilena permite en el agua de la llave. El agua de esas plantas no entró a la red: seis de las ocho se detuvieron.',
  'origen': f'Mn máximo en Junta Molina ({mil(mn_rmla,2)} mg/L) dividido por el límite de la NCh 409 ({mil(NCH409_MN,1)} mg/L)'},
 {'id': 'piscinas', 'icono': 'tanque', 'titulo': 'Lo que entró al estero',
  'cifra': (vol_inf + vol_no) / PISCINA, 'formato': 'entero', 'unidad': 'piscinas olímpicas',
  'texto': f'Entre lo informado por la empresa y lo que el modelo estima sin informar, al estero entraron unos {mil((vol_inf+vol_no)/1000)} mil metros cúbicos de agua con metales. Es el contenido de {mil((vol_inf+vol_no)/PISCINA)} piscinas olímpicas.',
  'origen': f'({mil(vol_inf)} m³ informados más {mil(vol_no)} m³ estimados) dividido por {mil(PISCINA)} m³ de una piscina olímpica de 50 por 25 por 2 metros'},
 {'id': 'caudal', 'icono': 'reloj', 'titulo': 'El ritmo del peor día',
  'cifra': q_max * 3.6 / PISCINA, 'formato': 'coma1', 'unidad': 'piscinas por hora',
  'texto': f'En el día más fuerte la faena descargó {mil(q_max)} litros por segundo. A ese ritmo, cada hora entraba al río casi una piscina olímpica.',
  'origen': f'{mil(q_max)} L/s por 3.600 segundos da {mil(q_max*3.6)} m³ por hora, dividido por {mil(PISCINA)} m³'},
 {'id': 'dias_muerte', 'icono': 'pez', 'titulo': 'Agua letal para la fauna',
  'cifra': horas / 24, 'formato': 'entero', 'unidad': 'días seguidos',
  'texto': f'En Junta Molina, el último punto con mediciones, el agua estuvo {mil(horas/24)} días por encima de la concentración que mata peces e invertebrados en ensayos de 2 a 4 días.',
  'origen': f'{mil(horas)} horas sobre {mil(VIDA_C,2)} mg/L de Mn disuelto, con interpolación lineal entre muestras, dividido por 24'},
 {'id': 'plantas', 'icono': 'alerta', 'titulo': 'Las plantas de agua potable',
  'cifra': mn_rmla / PLANTA, 'formato': 'veces', 'unidad': 'veces lo que pueden tratar',
  'texto': f'El manganeso en Junta Molina llegó a {mil(mn_rmla/PLANTA)} veces el máximo que las plantas de agua potable declaran poder tratar. Aguas Cordillera detuvo 6 de sus 8 plantas.',
  'origen': f'Mn máximo en Junta Molina ({mil(mn_rmla,2)} mg/L) dividido por el máximo tratable informado por la prensa ({mil(PLANTA,1)} mg/L)'},
 {'id': 'mar', 'icono': 'ola', 'titulo': 'Lo que llegaría al mar',
  'cifra': mar_t, 'formato': 'entero', 'unidad': 'toneladas de manganeso',
  'texto': f'El modelo estima que unas {mil(mar_t)} toneladas de manganeso alcanzarían la desembocadura del Maipo, repartidas en todo el caudal del río. El rango de las corridas va de {mil(res["mn_mar_t"]["lo"])} a {mil(res["mn_mar_t"]["hi"])} toneladas.',
  'origen': f'Modelo extrapolado al mar, {len(D["evento"]["calibracion"]["t_h"]) - 1} horas; hay {mil(res["km_total"]["valor"] - res["km_medidos"]["valor"])} km sin mediciones que lo respalden'},
]
for c in C: c['cifra'] = float(f"{c['cifra']:.5g}")
json.dump({'rows': C, 'meta': [{'label': 'traduccion.py', 'value': SCRIPT, 'type': 'code', 'lang': 'python'},
          {'label': 'Entrada', 'value': 'datos_dash/resumen.json, datos_dash/vida_modelos.json y los umbrales de web/datos.json'}]},
          open(f'{OUT}/comparaciones.json', 'w', encoding='utf-8'), ensure_ascii=False, allow_nan=False)
for c in C: print(c['id'], round(c['cifra'], 1), c['unidad'], '|', c['texto'][:90])
