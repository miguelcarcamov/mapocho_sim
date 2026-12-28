"""Datos de la vista «Otros derrames» de la portada: los derrames mineros de 2026 en Chile fuera de Los Bronces.

Lee data/otros_2026/ y deja listas las entradas del cálculo de cada caso. Nada se escribe a mano aquí: el volumen, la
duración y su origen (dato o supuesto) vienen de casos.json; la composición sale de las muestras de SERNAGEOMIN o de los
análisis de la SMA; y el caudal, de las series mensuales de la DGA. El navegador simula con las mismas ecuaciones que ya
usa el panel: panel/fuentes/chile.js para el río y panel/fuentes/acuifero.js para los pozos.
"""
from pathlib import Path
import csv
import json
import statistics
import sys

RAIZ = Path(__file__).resolve().parents[2]
D = RAIZ/'data/otros_2026'
# Densidad de los granos del relave (t/m³): valor habitual y rango. La fracción de sólido por volumen es la que midió la
# SMA en el relave de Andina (338 de 1.705 m³). Con eso, un m³ de relave lleva unos 535 kg de sólido.
DENSIDAD = (2.6, 2.7, 2.8)
# Relave en suspensión en el agua de contacto (g/L). Nadie lo midió en estos casos: es un supuesto.
SOLIDO_CONTACTO = (1, 10, 30)
MNO_A_MN = 54.938/70.937
COLUMNA = dict(cu='cu_ppm', zn='zn_ppm', pb='pb_ppm', mo='mo_ppm', cd='cd_ppm', **{'as': 'as_ppm'})


def lee(nombre):
    return json.loads((D/nombre).read_text(encoding='utf-8'))


def percentil(valores, p):
    v = sorted(valores)
    x = (len(v)-1)*p
    i = int(x)
    return v[i]+(v[min(i+1, len(v)-1)]-v[i])*(x-i)


def limites():
    sys.path.insert(0, str(RAIZ))
    from riosim.normas import UMBRALES
    return {k: next(u['max'] for u in UMBRALES[k] if u['id'] == 'nch1333') for k in ('so4', 'cu', 'mn', 'zn', 'pb', 'as', 'mo')}


def composicion(caso, sustancia, muestras, sma):
    """Concentración de lo derramado, en mg/L: valor central, mínimo y máximo."""
    q = caso['quimica']
    if q == 'agua_relave':
        v = [x for x in sma['agua_ovejeria'][sustancia] if x is not None]
        return statistics.mean(v), min(v), max(v)   # la SMA publica el promedio de sus seis muestras
    if q == 'cola_andina':
        ppm = [x*1e4 for x in sma['relave_andina'][sustancia]]
    else:
        filas = [m for m in muestras if m['clave'] == q]
        if q == 'cauq':
            filas += [m for m in muestras if m['clave'] == 'care']
        ppm = [float(m['mno_pct'])*1e4*MNO_A_MN if sustancia == 'mn' else float(m[COLUMNA[sustancia]]) for m in filas]
    med, lo, hi = (statistics.mean if q == 'cola_andina' else statistics.median)(ppm), min(ppm), max(ppm)
    if caso['clase'] == 'contacto':
        a, b, c = SOLIDO_CONTACTO
        return b*med/1000, a*lo/1000, c*hi/1000
    f = sma['derrame_2019']['relave_seco_m3']/sma['derrame_2019']['volumen_m3']
    kg = [f*x*1000 for x in DENSIDAD]
    return kg[1]*med/1000, kg[0]*lo/1000, kg[2]*hi/1000


def prueba(sma):
    """Derrame del 23 de enero de 2019 en el río Blanco: lo que midió la SMA contra la mezcla que usa la simulación."""
    p = sma['derrame_2019']
    relave = statistics.mean(sma['agua_ovejeria']['ce_uScm'])
    previa = p['ce_maxima_uScm']/(1+p['alza_pct']/100)
    alza = p['ce_maxima_uScm']-previa
    a, b = p['dilucion_sma']
    return dict(volumen_m3=p['volumen_m3'], duracion_h=p['duracion_h'], distancia_km=p['distancia_bl10_km'], ce_previa=previa, ce_maxima=p['ce_maxima_uScm'],
                alza_medida=alza, alza_min=(relave-previa)/b, alza_max=(relave-previa)/a, dilucion_medida=(relave-previa)/alza, dilucion_sma=[a, b], url=sma['url'])


def quebradas():
    """Quebradas y esteros de la DGA alrededor de cada recorrido, solo como fondo del mapa."""
    salida = {}
    for linea in (D/'quebradas_dga.txt').read_text(encoding='utf-8').splitlines():
        zona, trazos = linea[1:].split(' ', 1)
        salida[zona] = trazos
    return salida


def cargar():
    sma, casos, rutas, canales, pozos = (lee(f) for f in ('sma_andina.json', 'casos.json', 'recorridos.json', 'canales_cnr.json', 'pozos.json'))
    muestras = list(csv.DictReader(open(D/'geoquimica_sernageomin.csv', encoding='utf-8')))
    caudales = list(csv.DictReader(open(D/'caudales_dga_cr2.csv', encoding='utf-8')))
    norma, salida = limites(), []
    for c in casos:
        if not all(u.startswith('https://') for _, u in c['fuentes']):
            raise ValueError('Caso sin fuente: '+c['id'])
        c = dict(c)
        if 'quimica' in c:
            comp = {}
            for s in c['sustancias']:
                med, lo, hi = composicion(c, s, muestras, sma)
                comp[s] = dict(valor=float('%.4g' % med), min=float('%.4g' % lo), max=float('%.4g' % hi), limite=norma[s])
            c['composicion'] = comp
            n = sum(m['clave'] in ((c['quimica'], 'care') if c['quimica'] == 'cauq' else (c['quimica'],)) for m in muestras)
            c['muestras'] = n or (6 if c['quimica'] == 'agua_relave' else 3)
            c['solido'] = dict(contacto=SOLIDO_CONTACTO[1]) if c['clase'] == 'contacto' else {}
        if 'estacion' in c:
            q = [(int(r['anio']), float(r['caudal_m3s'])) for r in caudales if r['codigo'] == c['estacion'] and r['mes'] == c['mes']]
            v = [x for _, x in q]
            c['caudal'] = dict(bajo=float('%.3g' % percentil(v, .1)), medio=float('%.3g' % percentil(v, .5)), alto=float('%.3g' % percentil(v, .9)), tipo='dato',
                               estacion=next(r['estacion'] for r in caudales if r['codigo'] == c['estacion']), anios=len(v), desde=min(a for a, _ in q), hasta=max(a for a, _ in q))
        elif 'caudal_supuesto' in c:
            a, b, d = c.pop('caudal_supuesto')
            c['caudal'] = dict(bajo=a, medio=b, alto=d, tipo='supuesto')
        salida.append(c)
    return dict(casos=salida, recorridos=rutas, canales=canales, pozos=pozos, quebradas=quebradas(), prueba=prueba(sma), fuentes=lee('fuentes.json'))


if __name__ == '__main__':
    r = cargar()
    for c in r['casos']:
        print(c['id'], c.get('caudal', {}), {k: (v['valor'], v['min'], v['max'], v['limite']) for k, v in c.get('composicion', {}).items()})
    print(r['prueba'])
