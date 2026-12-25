"""La descarga reconstruida desde el río (problema inverso, issue #45), para la sección 04 de Metodología.

El cálculo está en la rama fuente-inversa (riosim/inversa.py, scripts/fuente_inversa.py): con la hidráulica de
cada simulación fija, el río es lineal en la descarga, y se busca el caudal de agua neutralizada y de PLS que
explica a la vez el Mn, el Cu y el sulfato medidos. 200 simulaciones del posterior de la calibración E4.

    python descarga_reconstruida.py ruta/a/inversa_mn_cu_so4_agua.json   # rehace data/descarga_reconstruida.json

recalcular.py llama a `cargar` y agrega dos tablas: los bloques de 6 horas y el resumen por período.
"""
import datetime as dt
import json
import sys
from pathlib import Path

DATOS = Path(__file__).resolve().parent / 'data' / 'descarga_reconstruida.json'
TIPOS = ('neutralizada', 'pls')
PERIODOS = [   # (id, tipo, desde, hasta, texto)
    ('neutralizada_total', 'neutralizada', '2026-11-24T00:00', '2026-12-31T00:00', 'Agua neutralizada, todo el evento'),
    ('neutralizada_30nov_7dic', 'neutralizada', '2026-11-30T00:00', '2026-12-07T00:00', 'Agua neutralizada, 30-11 al 07-12'),
    ('neutralizada_7dic_19dic', 'neutralizada', '2026-12-07T00:00', '2026-12-19T00:00', 'Agua neutralizada, 07-12 al 19-12'),
    ('pls_rebalse', 'pls', '2026-11-24T00:00', '2026-11-28T00:00', 'PLS, rebalse del 25-11'),
    ('pls_19_20dic', 'pls', '2026-12-18T00:00', '2026-12-22T00:00', 'PLS, 19 y 20-12'),
]


def exportar(ruta: Path, destino: Path = DATOS):
    d = json.loads(Path(ruta).read_text(encoding='utf-8'))
    assert d['incognita'] == 'agua' and d['unidad'] == 'm³/s', 'se espera la reconstrucción por caudal de agua'
    t0 = dt.datetime.fromisoformat(d['t0'])
    b = d['bordes_h']
    iso = lambda h: (t0 + dt.timedelta(hours=h)).isoformat(timespec='minutes')   # noqa: E731
    ens, con = d['conjunto'], d['conocidas']
    ls = lambda v: round(v * 1000, 2)   # noqa: E731  m³/s → L/s
    bloques = []
    for i in range(len(b) - 1):
        fila = dict(inicio=iso(b[i]), fin=iso(b[i + 1]))
        for t in TIPOS:
            fila[t + '_informado_ls'] = ls(con['informada']['partes'][t][i])
            fila[t + '_calibrado_ls'] = ls(ens['partes_parametrica'][t]['p50'][i])
            for q in ('p05', 'p50', 'p95'):
                fila[f'{t}_reconstruido_{q}_ls'] = ls(ens['partes'][t][q][i])
        bloques.append(fila)

    def volumen(t, desde, hasta, serie):
        return round(sum(f[serie] * 3.6 * (dt.datetime.fromisoformat(f['fin']) - dt.datetime.fromisoformat(f['inicio'])).total_seconds() / 3600
                         for f in bloques if desde <= f['inicio'] < hasta))

    resumen = []
    for id_, t, desde, hasta, texto in PERIODOS:
        fila = dict(id=id_, texto=texto, unidad='m³', informado=volumen(t, desde, hasta, t + '_informado_ls'),
                    calibrado=volumen(t, desde, hasta, t + '_calibrado_ls'))
        for q in ('p05', 'p50', 'p95'):   # suma de percentiles por bloque: un rango aproximado, algo más ancho que el real
            fila[q] = volumen(t, desde, hasta, f'{t}_reconstruido_{q}_ls')
        resumen.append(fila)
    for e, nombre in (('mn', 'Manganeso'), ('cu', 'Cobre')):
        tot = ens['totales'][e + '_kg']
        resumen.append(dict(id=e + '_total', texto=f'{nombre} que entró al río', unidad='t',
                            informado=round(con['informada']['totales'][e + '_kg'] / 1000),
                            calibrado=round(ens['totales_parametrica'][e + '_kg']['p50'] / 1000),
                            **{q: round(tot[q] / 1000) for q in ('p05', 'p50', 'p95')}))
    salida = dict(
        procedencia=dict(rama='fuente-inversa', archivo='data/experimentos/inversa_mn_cu_so4_agua.json',
                         calibracion=d['referencia'], miembros=ens['miembros'], lam=d['elegida']['lam'],
                         criterio=d['motivo'], bloque_h=d['bloque_h'], incognitas=len(d['escala']),
                         series=len(d['elegida']['sigmas']), lambda_propio=len(ens['lambda_propio']),
                         menos_log_l=dict(reconstruida=d['elegida']['menos_log_l'], calibrada=con['miembro']['menos_log_l'],
                                          informada=con['informada']['menos_log_l']),
                         nota='Mediana y percentiles 5 y 95 de 200 simulaciones del posterior. Los rangos por período suman '
                              'los percentiles de cada bloque: son aproximados. Informado: balance del titular sin factores; '
                              'calibrado: la descarga paramétrica de la calibración.'),
        bloques=bloques, resumen=resumen)
    destino.write_text(json.dumps(salida, ensure_ascii=False, indent=1), encoding='utf-8')
    print('Listo', destino)


def cargar(db):
    d = json.loads(DATOS.read_text(encoding='utf-8'))
    db['descarga_reconstruida'] = d['bloques']
    db['descarga_reconstruida_resumen'] = d['resumen']
    pr = d['procedencia']
    db['descarga_reconstruida_procedencia'] = [dict({k: v for k, v in pr.items() if k != 'menos_log_l'},
                                                    **{f'menos_log_l_{k}': v for k, v in pr['menos_log_l'].items()})]


if __name__ == '__main__':
    exportar(Path(sys.argv[1]))
