# Hora del primer derrame.
# La simulación archivada en web/datos.json comienza el primer derrame el 24-11 cerca de las 20:15. Ese valor salió de la
# calibración, que permitía cualquier hora entre las 20:00 del 24 y las 08:00 del 25.
# La falla eléctrica ocurrió el 25-11 a las 02:24, la solución ácida se rebalsó poco más de una hora después y la empresa
# controló el rebalse a las 06:30 (Malaespina Check, 09-12-2026). La muestra de Junta Molina de las 08:35 seguía limpia.
# Aquí se atrasa 7 horas el primer frente en cada punto. El resto de la simulación no cambia: después de ese frente
# el modelo mantiene un valor constante hasta el 27-11, así que ambos tramos se unen sin salto.
# El archivo web/datos.json queda intacto.
ATRASO = 7
CORTE = 72   # 27-11 14:00, hora en que cambia la descarga del modelo

def _atrasar(serie, llegada):
    """Desplaza el tramo inicial hasta que la serie se mantiene constante durante al menos 7 horas."""
    igual = lambda i: all(abs(serie[j] - serie[i]) <= .01 * abs(serie[i]) + .001 for j in range(i, i + ATRASO + 1))
    fin = next(i for i in range(llegada, len(serie)) if abs(serie[i] - serie[0]) > .05 * abs(serie[0]) and igual(i))
    return [serie[max(0, i - ATRASO)] if i < fin + ATRASO else v for i, v in enumerate(serie)], fin

def corregir(D):
    E = D['evento']
    if E.get('hora_derrame_corregida'):
        return D
    B = E['calibracion']['bandas']
    for params in B.values():
        for nombre in ('mn', 'cu', 'so4'):       # son los parámetros que muestra la página
            s = params[nombre]
            llegada = next(i for i, v in enumerate(s['mejor']) if v > 1.05 * s['mejor'][0])
            s['mejor'], fin = _atrasar(s['mejor'], llegada)
            s['p95'], fin95 = _atrasar(s['p95'], 1)
            tramo = max(fin, fin95) + ATRASO
            s['p95'] = [max(u, v) if i < tramo else u for i, (u, v) in enumerate(zip(s['p95'], s['mejor']))]
            # El percentil 5 sube más tarde. Solo se evita que supere a la mejor simulación.
            s['p05'] = [min(u, v) if i < tramo else u for i, (u, v) in enumerate(zip(s['p05'], s['mejor']))]
    # Masa acumulada en la desembocadura. No puede crecer antes de que llegue el frente.
    a = E['mar']['mn']['acum_kg']
    llega = next(i for i, v in enumerate(B['MAR']['mn']['mejor']) if v > 1.05 * B['MAR']['mn']['mejor'][0])
    for k in a:
        a[k] = [0.0 if i < llega else v for i, v in enumerate(a[k])]
    # Descarga que usa el modelo, hora a hora.
    filas = E['descarga']['no_informada']
    primeras = [r for r in filas if r['h'] < CORTE]
    movidas = [dict(r, h=r['h'] + ATRASO) for r in primeras if r['h'] + ATRASO < CORTE]
    E['descarga']['no_informada'] = movidas + [r for r in filas if r['h'] >= CORTE]
    E['hora_derrame_corregida'] = True
    return D
