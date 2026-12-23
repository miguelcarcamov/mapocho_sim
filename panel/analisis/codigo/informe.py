# Datos adicionales del informe técnico de Manuel Villalobos Cid (20-12-2026) y simulación de la pluma en el océano.
# Entradas: el informe en PDF (transcrito aquí con su referencia), web/datos.json para la carga de Mn al mar.
# Salidas: datos_dash/inf_*.json y datos_dash/oceano.json
import json, math, os, numpy as np, pandas as pd

R = '.'; OUT = 'datos_dash'; os.makedirs(OUT, exist_ok=True)
from hora_derrame import corregir
D = corregir(json.load(open(f'{R}/web/datos.json'))); E = D['evento']
SCRIPT = open('codigo/informe.py', encoding='utf-8').read()
FUENTE = 'Informe técnico «Derrames de Los Bronces al río Mapocho», Manuel Villalobos Cid, 20-12-2026'

def r4(x):
    if x is None or (isinstance(x, float) and not math.isfinite(x)): return None
    if isinstance(x, (float, np.floating)): return float(f'{x:.5g}')
    if isinstance(x, (np.integer,)): return int(x)
    return x

def guardar(nombre, rows, entrada, extra=None):
    rows = [{k: r4(v) for k, v in r.items()} for r in rows]
    meta = [{'label': 'informe.py', 'value': SCRIPT, 'type': 'code', 'lang': 'python'}, {'label': 'Entrada', 'value': entrada}] + (extra or [])
    json.dump({'rows': rows, 'meta': meta}, open(f'{OUT}/{nombre}.json', 'w', encoding='utf-8'), ensure_ascii=False, allow_nan=False)
    print(f'{nombre}: {len(rows)} filas, {os.path.getsize(f"{OUT}/{nombre}.json")/1024:.0f} KB')

# ---------------------------------------------------------------- 1. mediciones recogidas en el informe
med = [
 {'fecha': 'sin fecha', 'lugar': 'Mapocho, Los Almendros', 'mn': 36.35, 'quien': 'Interferencia', 'nota': 'fecha de muestreo no informada', 'ref': '[7]'},
 {'fecha': '04-12-2026', 'lugar': 'Mapocho, El Arrayán', 'mn': 18.772, 'quien': 'Gobierno Regional', 'nota': 'casi 94 veces el límite de riego', 'ref': '[9]'},
 {'fecha': '04-12-2026', 'lugar': 'Mapocho, Quinta Normal', 'mn': 14.446, 'quien': 'Gobierno Regional', 'nota': 'dentro de Santiago', 'ref': '[9]'},
 {'fecha': '14-12-2026', 'lugar': 'Río San Francisco', 'mn': 16.93, 'quien': 'Aguas Andinas', 'nota': '', 'ref': '[7]'},
 {'fecha': '14-12-2026', 'lugar': 'Captación de agua potable', 'mn': 8.28, 'quien': 'Aguas Andinas', 'nota': 'en la bocatoma, no en la red', 'ref': '[7]'},
 {'fecha': '16-12-2026', 'lugar': 'Mapocho, Puente Ñilhue', 'mn': 0.8, 'quien': 'Anglo American', 'nota': 'medición de la empresa; tres días después vino el tercer derrame', 'ref': '[10]'},
 {'fecha': '19-12-2026', 'lugar': 'Mapocho, 10:00 h', 'mn': 27.52, 'quien': 'declaración reproducida por la prensa', 'nota': 'no proviene de un informe', 'ref': '[48]'},
]
for m in med:
    m['veces_riego'] = m['mn'] / 0.2; m['veces_potable'] = m['mn'] / 0.1
guardar('inf_mediciones', med, FUENTE + ', sección 3; límites NCh 1333 (0,2 mg/L) y agua potable (0,1 mg/L)')

# ---------------------------------------------------------------- 2. otros metales
otros = [
 {'medicion': 'Informe de la Municipalidad de Lo Barnechea, tres puntos de la comuna', 'detalle': 'Manganeso 54,5 veces la norma de riego; cobre 42,1 veces; cadmio 10,1 veces; hierro 7,3 veces; cobalto 6,3 veces. También aluminio y zinc.', 'ref': '[16]'},
 {'medicion': 'Cobre en Los Almendros, muestra del 5 de diciembre', 'detalle': '28,37 mg/L. Es cerca de diez mil veces el nivel que altera el olfato de los peces en laboratorio.', 'ref': '[7]'},
 {'medicion': 'Salida de la planta de neutralización, 3 de diciembre', 'detalle': '1.371 mg/L de manganeso disuelto, es decir 1,371 gramos por litro.', 'ref': '[7]'},
 {'medicion': 'Descarga del 19 de diciembre comparada con la solución neutralizada anterior', 'detalle': 'Hierro 215 veces más, cobre 32 veces más y arsénico 16 veces más.', 'ref': '[2]'},
]
guardar('inf_otros_metales', otros, FUENTE + ', sección 3')

# ---------------------------------------------------------------- 3. las tres fallas de la planta
fallas = [
 {'n': 1, 'fecha': '25-11-2026', 'titulo': 'Se detienen las bombas', 'que': 'Una falla eléctrica detuvo las bombas de recirculación cuando el deshielo ya había reducido la capacidad disponible en las piscinas. Al rebalsar, la solución ácida llegó al río por un punto sin medidor de caudal.', 'ph': 'pH 2 a 3', 'aviso': 'La empresa avisó entre 12 y 16 horas después.', 'ref': '[4, 6, 53]'},
 {'n': 2, 'fecha': 'desde el 27-11-2026', 'titulo': 'La planta de neutralización no da abasto', 'que': 'La empresa desvió el excedente a la planta de neutralización, que añade cal para reducir la acidez, pero operaba un 47 % sobre su capacidad de diseño y una de sus dos líneas de cal estaba inactiva desde el 10 de noviembre. Al romperse el clarificador, el agua neutralizada llegó al río con sólidos en suspensión.', 'ph': 'agua neutralizada, con sólidos', 'aviso': 'Informado el 29 de noviembre.', 'ref': '[6, 7, 53]'},
 {'n': 3, 'fecha': '19-12-2026', 'titulo': 'Sale líquido sin neutralizar', 'que': 'Una nueva falla en la planta de neutralización liberó unos 340 litros por segundo de solución ácida sin tratar. El Mapocho se tiñó de verde.', 'ph': 'pH 3,6', 'aviso': 'Ese día el Tribunal Ambiental autorizó paralizar la faena.', 'ref': '[2, 55]'},
]
guardar('inf_fallas', fallas, FUENTE + ', sección 2')

# ---------------------------------------------------------------- 4. vías de exposición de las personas
vias = [
 {'via': 'Agua de la llave', 'icono': 'gota', 'estado': 'vía cortada', 'que': 'Desde el 1 de diciembre, seis plantas del Mapocho permanecían detenidas, y el agua que recibían Lo Barnechea, Vitacura y Las Condes provenía del Maipo (60 %) y de pozos (40 %). Según la autoridad sanitaria, el agua de las plantas detenidas no ingresó a la red.', 'ref': '[2, 8, 55]'},
 {'via': 'Hortalizas regadas con el río', 'icono': 'planta', 'estado': 'sin medir', 'que': 'El 4 de diciembre las mediciones ya indicaban que el agua no era apta para riego, pero las bocatomas se cerraron el 19, veinticuatro días después del primer derrame. El lavado no elimina los metales que la planta absorbe por las raíces.', 'ref': '[5, 7, 9, 17]'},
 {'via': 'Contacto con el río', 'icono': 'ola', 'estado': 'evitar', 'que': 'El agua del río es ácida y contiene metales, así que no se debe tocar, beber ni dar a los animales mientras dure la emergencia.', 'ref': '[11]'},
 {'via': 'Sedimento y polvo', 'icono': 'tanque', 'estado': 'sin medir', 'que': 'Los metales se acumulan en el lecho del río y, al bajar el caudal en verano, parte del sedimento podría secarse y dispersarse como polvo. No se han publicado mediciones de esta vía.', 'ref': '[7]'},
 {'via': 'Hervir el agua', 'icono': 'reloj', 'estado': 'no sirve', 'que': 'La ebullición elimina bacterias, pero los metales permanecen en el agua.', 'ref': '[47]'},
]
guardar('inf_exposicion', vias, FUENTE + ', sección 4')

# ---------------------------------------------------------------- 5. toxicología de los metales medidos
tox = [
 {'metal': 'Manganeso', 'efecto': 'Es un nutriente necesario, pero en exceso daña el sistema nervioso. Los más sensibles son los fetos, los lactantes y los niños pequeños.', 'evidencia': 'La OMS recomienda no superar 0,08 mg/L en el agua potable, valor pensado para lactantes que toman fórmula. En Quebec, 362 niños que tomaron por años agua de pozo con manganeso mostraron 6,2 puntos menos de coeficiente intelectual en el grupo más expuesto respecto del menos expuesto.', 'ref': '[40, 41, 47]'},
 {'metal': 'Arsénico', 'efecto': 'Causa cáncer de vejiga y de pulmón.', 'evidencia': 'En Antofagasta el agua tuvo cerca de 860 microgramos por litro entre 1958 y 1970. Años después, la mortalidad por cáncer de vejiga era 6 veces la esperada en hombres y 8,2 veces en mujeres, y el riesgo seguía alto 40 años después.', 'ref': '[42, 43]'},
 {'metal': 'Cadmio', 'efecto': 'La exposición durante el embarazo y la infancia se asocia con alteraciones del desarrollo neurológico.', 'evidencia': 'Los efectos se asocian a una exposición sostenida por alimentos o agua. En el Mapocho se midió cadmio en 10,1 veces la norma de riego.', 'ref': '[16, 67]'},
 {'metal': 'Cobre y hierro', 'efecto': 'En estas concentraciones el efecto principal informado es sobre los cultivos y sobre la vida del río.', 'evidencia': 'El informe del Gobierno Regional habla de metales en niveles tóxicos para las raíces de cultivos sensibles.', 'ref': '[9, 18, 19]'},
]
guardar('inf_toxicologia', tox, FUENTE + ', sección 4')

# ---------------------------------------------------------------- 6. otros derrames mineros comparables
casos = [
 {'caso': 'Río Mapocho, Chile', 'anio': 2026, 'que': 'Solución ácida de cobre de Los Bronces', 'volumen_m3': 6500, 'vol_nota': 'solo el primer episodio, estimación inferior de la SMA', 'pais': 'Chile', 'ref': '[53]'},
 {'caso': 'Río Sonora, México', 'anio': 2014, 'que': 'Solución ácida de cobre, pH 2,2, desde una piscina de lixiviación', 'volumen_m3': 40000, 'vol_nota': 'el caso más parecido al del Mapocho', 'pais': 'México', 'ref': '[45]'},
 {'caso': 'Gold King, Estados Unidos', 'anio': 2015, 'que': 'Drenaje ácido de una mina abandonada al río Animas, en 9 horas', 'volumen_m3': 11400, 'vol_nota': '3 millones de galones convertidos a m³', 'pais': 'Estados Unidos', 'ref': '[44]'},
 {'caso': 'Baia Mare, Rumania', 'anio': 2000, 'que': 'Agua con cianuro y metales al río Tisza, afluente del Danubio', 'volumen_m3': 100000, 'vol_nota': 'lluvias intensas seguidas de deshielo', 'pais': 'Rumania', 'ref': '[62, 63]'},
 {'caso': 'Aznalcóllar, España', 'anio': 1998, 'que': 'Rotura de un depósito de lodos y aguas ácidas a los ríos Agrio y Guadiamar', 'volumen_m3': 6000000, 'vol_nota': '', 'pais': 'España', 'ref': '[62]'},
 {'caso': 'Mount Polley, Canadá', 'anio': 2014, 'que': 'Relaves y agua', 'volumen_m3': 25000000, 'vol_nota': '', 'pais': 'Canadá', 'ref': '[62]'},
 {'caso': 'Fundão (Mariana), Brasil', 'anio': 2015, 'que': 'Relaves al río Doce', 'volumen_m3': 35000000, 'vol_nota': '', 'pais': 'Brasil', 'ref': '[62]'},
 {'caso': 'Río Choapa, Chile', 'anio': 2009, 'que': 'Concentrado de cobre de Los Pelambres; 11 episodios entre 2008 y 2009', 'volumen_m3': 13, 'vol_nota': '13 mil litros', 'pais': 'Chile', 'ref': '[64]'},
 {'caso': 'Río Blanco, Chile', 'anio': 2016, 'que': 'Concentrado de cobre de Codelco Andina; también 300 m³ en 2011', 'volumen_m3': 50, 'vol_nota': 'rotura de una cañería', 'pais': 'Chile', 'ref': '[65]'},
]
guardar('inf_casos', casos, FUENTE + ', sección 6')

rec = [
 {'rio': 'Río Animas, EE.UU.', 'que_midio': 'sedimento', 'anios': 1, 'recuperado': True, 'texto': 'Normal tras el deshielo siguiente', 'ref': '[44]'},
 {'rio': 'Río Guadiamar, España', 'que_midio': 'peces', 'anios': 2, 'recuperado': True, 'texto': 'Volvieron al tramo afectado', 'ref': '[82]'},
 {'rio': 'Río Guadiamar, España', 'que_midio': 'invertebrados', 'anios': 5, 'recuperado': False, 'texto': 'Recuperación solo parcial', 'ref': '[83]'},
 {'rio': 'Río Sonora, México', 'que_midio': 'metales en el agua', 'anios': 9, 'recuperado': False, 'texto': 'Seguían elevados', 'ref': '[45]'},
 {'rio': 'Río Guadiamar, España', 'que_midio': 'comunidad de peces', 'anios': 13, 'recuperado': False, 'texto': 'Seguía cambiando', 'ref': '[82]'},
 {'rio': 'Río Arkansas, EE.UU.', 'que_midio': 'invertebrados', 'anios': 17, 'recuperado': False, 'texto': 'Recuperación lenta donde quedó sedimento', 'ref': '[89]'},
]
guardar('inf_recuperacion', rec, FUENTE + ', sección 5; cada barra llega hasta el plazo medido en ese estudio')

plazos = [
 {'parte': 'El agua', 'plazo': 'Semanas a meses desde que el vertido termine', 'por_que': 'El río renueva su agua, y el plazo depende de la velocidad de la corriente y de que cesen las descargas.', 'ref': '[18]'},
 {'parte': 'El sedimento', 'plazo': 'Años, posiblemente décadas', 'por_que': 'Los metales no se degradan: se adhieren a las partículas, quedan en el fondo y vuelven al agua cuando cambia la acidez o sube el caudal.', 'ref': '[17, 46]'},
 {'parte': 'Peces, invertebrados y aves', 'plazo': 'Sin datos', 'por_que': 'Un especialista considera probable una mortandad en algunos tramos, pero no hay línea de base ni estudios publicados.', 'ref': '[7, 19]'},
 {'parte': 'La zona costera', 'plazo': 'El agua, días; el sedimento, años', 'por_que': 'La pluma costera se renueva con la corriente en cuestión de días una vez que cesa la descarga. Lo que no se va con el agua es el manganeso que se oxida y precipita al fondo marino, que queda ahí. Nadie ha publicado mediciones en la costa.', 'ref': 'simulación propia de este dashboard'},
 {'parte': 'Suelos regados', 'plazo': 'Sin datos', 'por_que': 'Depende de cuánto se regó entre el 25 de noviembre y el 19 de diciembre, y de la acidez y el drenaje de cada suelo.', 'ref': '[7]'},
]
guardar('inf_plazos', plazos, FUENTE + ', sección 5')

# ---------------------------------------------------------------- 7. la pluma en el océano
# Modelo de dilución física en la zona costera. Supuestos, todos declarados en la página:
#   - El río entrega su carga de Mn en la desembocadura con el caudal y la concentración del modelo fluvial.
#   - En el mar la pluma avanza con una corriente costera constante y se ensancha por difusión turbulenta.
#   - El ensanchamiento sigue la ley de Okubo (1971): la varianza horizontal crece como 0,0108 · t^2,34 en cm² con t en segundos.
#   - La pluma se mezcla en una capa superficial de espesor fijo.
#   - El modelo representa SOLO la dilución física. En agua de mar el Mn(II) se oxida y precipita a los sedimentos
#     costeros, de modo que la concentración disuelta real baja más rápido que acá.
V_COSTERA = 0.15      # m/s, corriente costera media supuesta
H_CAPA = 5.0          # m, espesor de la capa superficial donde se mezcla la pluma
ESCEN = [(0.05, 2.0), (0.30, 10.0)]   # extremos: corriente lenta con capa delgada, y corriente rápida con capa gruesa
Q_RIO = sum(E["calibracion"]["mejor"][k] for k in ("Q_LA","Q_arr","Q_col","Q_mai","Q_pua","Q_zan"))          # m³/s en la desembocadura: suma de los aportes del modelo (DESC, C-YL, C-MOL, C-ARR, COL, ZAN, MAI, PUA)
th = np.array(E['calibracion']['t_h'])
acum = np.array(E['mar']['mn']['acum_kg']['mejor'])
flujo = np.gradient(acum, th)                      # kg/h de Mn que entran al mar
c_rio = flujo / 3600 * 1000 / Q_RIO                # mg/L en la desembocadura
i_max = int(np.argmax(flujo))
F_MAX = float(flujo[i_max] / 3600)                 # kg/s en el peor momento
C_RIO_MAX = float(c_rio[i_max])
print(f'flujo máximo al mar: {flujo[i_max]:.1f} kg/h ({C_RIO_MAX:.2f} mg/L en el río, {th[i_max]:.0f} h del inicio)')

def sigma_okubo(t_s):                              # desviación estándar horizontal, en metros
    return np.sqrt(0.0108 * np.power(np.maximum(t_s, 1.0), 2.34)) / 100.0

UMB_LARGO, UMB_CORTO = 0.53, 7.98
filas = []
for km in np.concatenate([np.arange(0, 2, 0.05), np.arange(2, 60.5, 0.5)]):
    x = km * 1000.0; t = x / V_COSTERA
    sy = max(sigma_okubo(t), 15.0)                 # en la boca misma, ancho inicial de 15 m
    # pluma continua: toda la masa atraviesa cada sección transversal
    c = (F_MAX * 1000.0) / (math.sqrt(2 * math.pi) * sy * H_CAPA * V_COSTERA)   # mg/L
    ex = []
    for v, hc in ESCEN:
        sy2 = max(sigma_okubo(x / v), 15.0)
        ex.append((F_MAX * 1000.0) / (math.sqrt(2 * math.pi) * sy2 * hc * v))
    filas.append({'km': float(km), 'mn': c, 'mn_alto': max(ex), 'mn_bajo': min(ex), 'ancho_m': 4 * sy, 'horas': t / 3600,
                  'sobre_corto': bool(c > UMB_CORTO), 'sobre_largo': bool(c > UMB_LARGO)})
km_corto = next((f['km'] for f in filas if not f['sobre_corto']), None)
km_largo = next((f['km'] for f in filas if not f['sobre_largo']), None)
km_largo_lo = next((f['km'] for f in filas if f['mn_bajo'] <= UMB_LARGO), None)
km_largo_hi = next((f['km'] for f in filas if f['mn_alto'] <= UMB_LARGO), None)
print('rango del alcance crónico:', km_largo_lo, 'a', km_largo_hi, 'km')
guardar('oceano', filas, 'Modelo de dilución costera construido para este dashboard: carga de Mn del modelo fluvial, corriente costera de 0,15 m/s, capa superficial de 5 m y difusión horizontal según Okubo (1971)',
        [{'label': 'Supuestos', 'value': f'corriente {V_COSTERA} m/s; capa {H_CAPA} m; caudal del río {Q_RIO} m³/s; flujo máximo de Mn {F_MAX*3600:.0f} kg/h; solo dilución física, sin oxidación ni precipitación del Mn en agua salada'}])
print(f'bajo el umbral de muerte a los {km_corto} km; bajo el umbral de largo plazo a los {km_largo} km')

resumen_oc = [
 {'id': 'c_boca', 'valor': filas[0]['mn'], 'unidad': 'mg/L', 'texto': 'Manganeso en la boca del río, en el peor momento'},
 {'id': 'km_corto', 'valor': km_corto, 'unidad': 'km', 'texto': 'Distancia a la que la pluma baja del umbral que mata peces en días'},
 {'id': 'km_largo', 'valor': km_largo, 'lo': km_largo_lo, 'hi': km_largo_hi, 'unidad': 'km', 'texto': 'Distancia a la que baja del umbral de daño crónico'},
 {'id': 'flujo', 'valor': F_MAX * 3600, 'unidad': 'kg/h', 'texto': 'Manganeso que entra al mar en el peor momento'},
 {'id': 'ancho', 'valor': next(f['ancho_m'] for f in filas if f['km'] >= 10) / 1000, 'unidad': 'km', 'texto': 'Ancho de la pluma a 10 km de la boca'},
]
guardar('oceano_resumen', resumen_oc, 'cifras del modelo de dilución costera de oceano.json')
for r in resumen_oc: print(r['id'], round(r['valor'], 3), r.get('lo'), r.get('hi'), r['unidad'])
