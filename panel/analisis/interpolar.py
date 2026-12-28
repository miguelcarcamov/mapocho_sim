# Concentración entre dos puntos del modelo.
# Antes se mezclaban los valores de ambos puntos a la misma hora. Así, cuando el frente llegaba a Colina, el tramo hasta el
# Maipo ya aparecía contaminado, aunque el agua tarda más de 10 horas en recorrerlo.
# Ahora cada lugar usa el valor que tuvo aguas arriba cuando esa agua pasó por ahí y el que tendrá aguas abajo cuando llegue.
# El tiempo de viaje entre puntos sale de la propia simulación (mitad del alza del primer pulso).
import math

TRAMOS = [('SF-VTO', .8), ('SF-PMS', 10.44), ('SF-AYL', 22.94), ('RM-LA', 29.39), ('NIL', 34.19), ('DGA-LA', 35.57), ('C-ARR', 39.75),
          ('HUA', 44.1), ('PFA', 63.3), ('COL', 81.25), ('MAI', 128.78), ('CAB', 192.73), ('MAR', 216.72)]

def preparar(bandas, inicio, derrame_h=0):
    """Tablas que usan la página y los demás cálculos: tiempo de viaje y series horarias.
    derrame_h es la hora del primer rebalse: hasta entonces todo el río está en su nivel previo."""
    viaje = []
    for punto, km in TRAMOS:
        # Llegada del primer pulso: hora en que el exceso sobre el río sin descarga alcanza la mitad de su primer máximo.
        # Se mide contra `fondo` porque el nivel previo también sube unas centésimas con el caudal de cada hora, y buscar
        # un alza de 5 % sobre la primera hora confundía ese cambio con la llegada del derrame.
        s = [m - f for m, f in zip(bandas[punto]['mn']['mejor'], bandas[punto]['mn']['fondo'])]
        u = .5 * max(s[:int(derrame_h) + 48])
        j = next(k for k in range(1, len(s)) if s[k] > u)
        viaje.append(dict(punto=punto, km=km, llegada_h=round(j - 1 + (u - s[j - 1]) / (s[j] - s[j - 1]), 3)))
    t0 = viaje[0]['llegada_h']
    for r in viaje:
        r['llegada_h'] = round(r['llegada_h'], 3)        # horas desde el inicio de la simulación
        r['horas'] = round(r['llegada_h'] - t0, 3)
        r['derrame_h'] = round(derrame_h, 3)
    assert all(a['horas'] < b['horas'] for a, b in zip(viaje, viaje[1:]))
    # mediana y rango probable (p05–p95, con el error del modelo) de los parámetros simulados que muestra el mapa (#85),
    # y el manganeso del río sin la descarga (fondo)
    series = [dict(serie=q, punto=p, inicio=inicio, paso_h=1, **{par: bandas[p][par][q] for par in (('mn',) if q == 'fondo' else ('mn', 'cu', 'so4'))})
              for q in ('mejor', 'p05', 'p95', 'fondo') for p, _ in TRAMOS]
    return viaje, series

def en_rio(db, km, h, serie='mejor'):
    viaje = {r['punto']: r['horas'] for r in db['tiempo_viaje']}
    s = {r['punto']: r['mn'] for r in db['serie_horaria'] if r['serie'] == serie}
    N = len(s['MAR']) - 1
    # El valor aguas abajo se lee en el futuro. Como el frente llega difuso, su borde delantero se colaba antes del
    # derrame: a las 02:00 del 25-11 los primeros kilómetros subían hasta 14 %. Antes del rebalse rige el nivel previo.
    if h <= db['tiempo_viaje'][0].get('derrame_h', 0):
        s = {p: [v[0]] * (N + 1) for p, v in s.items()}
    def a_hora(p, x):
        x = min(N, max(0, x)); i = math.floor(x)
        return s[p][i] if i >= N else s[p][i] + (s[p][i + 1] - s[p][i]) * (x - i)
    if km <= TRAMOS[0][1]:
        return a_hora('SF-VTO', h)
    for (a, x), (b, y) in zip(TRAMOS, TRAMOS[1:]):
        if km <= y:
            f = (km - x) / (y - x); d = viaje[b] - viaje[a]
            u = a_hora(a, h - f * d)
            futuro = h + (1 - f) * d
            # Al final de la serie falta el valor aguas abajo. Se usa la última razón conocida entre ambos puntos.
            v = a_hora(b, futuro) if futuro <= N else u * a_hora(b, N) / a_hora(a, N - d)
            return math.exp((1 - f) * math.log(u) + f * math.log(v))
    return a_hora('MAR', h)
