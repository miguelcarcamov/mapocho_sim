# Perfil de elevación del recorrido, desde la descarga hasta el mar.
# Entrada: web/datos.json → evento.modelo.nodos (altitud de cada nodo) y evento.km_nodo
# Salida: datos_dash/relieve.json
import json, math, os, numpy as np

R = '.'; OUT = 'datos_dash'
D = json.load(open(f'{R}/web/datos.json')); E = D['evento']
KM = dict(E['km_nodo']); N = E['modelo']['nodos']
SCRIPT = open('codigo/relieve.py', encoding='utf-8').read()

filas = []
for nid, n in N.items():
    if nid not in KM or n.get('z') is None: continue
    filas.append({'id': nid, 'nombre': n['corto'], 'km': KM[nid], 'altitud': float(n['z']),
                  'supuesta': 'supuesta' in (n.get('nota') or '') or 'interpolada' in (n.get('nota') or ''),
                  'origen': n.get('nota') or ''})
filas.sort(key=lambda f: f['km'])
# pendiente media de cada tramo, en metros por kilómetro
for i, f in enumerate(filas):
    if i:
        a = filas[i - 1]
        f['pendiente_m_km'] = (a['altitud'] - f['altitud']) / (f['km'] - a['km']) if f['km'] > a['km'] else None
    else:
        f['pendiente_m_km'] = None
json.dump({'rows': [{k: (float(f'{v:.5g}') if isinstance(v, float) else v) for k, v in f.items()} for f in filas],
           'meta': [{'label': 'relieve.py', 'value': SCRIPT, 'type': 'code', 'lang': 'python'},
                    {'label': 'Entrada', 'value': 'web/datos.json → evento.modelo.nodos; las altitudes vienen de las estaciones DGA, salvo las marcadas como supuestas o interpoladas'}]},
          open(f'{OUT}/relieve.json', 'w', encoding='utf-8'), ensure_ascii=False, allow_nan=False)
for f in filas: print(f"{f['km']:7.1f} km  {f['altitud']:6.0f} m  {f['nombre']}  {'(supuesta)' if f['supuesta'] else ''}")
print('caída total:', filas[0]['altitud'], 'm en', filas[-1]['km'], 'km')
