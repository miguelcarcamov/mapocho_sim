"""Otros derrames mineros de 2026: datos de cada caso, sus supuestos y el cálculo del río, los canales y los pozos."""
from pathlib import Path
import json
import math
import shutil
import subprocess
import sys

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ/'panel/analisis'))
import otros_derrames as od  # noqa: E402

DATOS = od.cargar()
CASOS = {c['id']: c for c in DATOS['casos']}
CON_RIO = [c for c in DATOS['casos'] if 'composicion' in c]


def test_cada_caso_tiene_fuente_fecha_y_lugar():
    assert len(CASOS) == len(DATOS['casos']) == 12
    assert [c['fecha'] for c in DATOS['casos']] == sorted(c['fecha'] for c in DATOS['casos'])
    for c in DATOS['casos']:
        assert c['fecha'].startswith('2026-') and c['estado'] in ('confirmado', 'sin_confirmar', 'negado')
        assert c['fuentes'] and all(u.startswith('https://') for _, u in c['fuentes'])
        assert -76 < c['lon'] < -66 and -56 < c['lat'] < -17
        for campo in ('nombre', 'lugar', 'que', 'material'):
            assert set(c[campo]) == {'es', 'en', 'pt'} and all(c[campo].values()), (c['id'], campo)
    assert CASOS['punitaqui']['estado'] == 'sin_confirmar' and CASOS['teniente']['estado'] == 'negado'


def test_lo_no_publicado_va_como_supuesto_con_su_motivo():
    for c in DATOS['casos']:
        for campo in ('volumen_m3', 'duracion_h', 'caudal_descarga_ls'):
            v = c.get(campo)
            if not v:
                continue
            assert v['tipo'] in ('dato', 'supuesto')
            if v['tipo'] == 'supuesto':
                assert set(v['nota']) == {'es', 'en', 'pt'}, (c['id'], campo)
            if 'min' in v:
                assert 0 < v['min'] <= v['valor'] <= v['max']
    # Solo estos tres tienen volumen publicado; solo Andina de diciembre tiene además la duración.
    assert {k for k, c in CASOS.items() if c['volumen_m3']['tipo'] == 'dato'} == {'camion-b12', 'andina-nov', 'andina-dic'}
    assert {k for k, c in CASOS.items() if c.get('duracion_h', {}).get('tipo') == 'dato'} == {'andina-dic'}
    assert CASOS['andina-dic']['volumen_m3']['valor'] == 40 and CASOS['andina-dic']['duracion_h']['valor'] == .5
    assert (CASOS['andina-nov']['volumen_m3']['min'], CASOS['andina-nov']['volumen_m3']['max']) == (1, 5)


def test_composicion_y_caudal_salen_de_los_archivos():
    from riosim.normas import UMBRALES
    for c in CON_RIO:
        for s, k in c['composicion'].items():
            assert 0 < k['min'] <= k['valor'] <= k['max'], (c['id'], s)
            assert k['limite'] == next(u['max'] for u in UMBRALES[s] if u['id'] == 'nch1333')
        q = c['caudal']
        assert 0 < q['bajo'] < q['medio'] < q['alto']
    agua = CASOS['andina-dic']['composicion']
    assert agua['so4']['valor'] == pytest.approx(1909, abs=1) and agua['mo']['valor'] == pytest.approx(.609, abs=.001)
    # 338 de 1.705 m³ de sólido por 2,7 t/m³ y 0,094 % de cobre
    assert CASOS['andina-nov']['composicion']['cu']['valor'] == pytest.approx(338/1705*2700*.0943/100*1000, rel=.01)
    assert CASOS['andina-dic']['caudal']['medio'] == pytest.approx(21.5, abs=.1)
    assert CASOS['delta']['caudal']['tipo'] == 'supuesto'


def test_el_calculo_reproduce_el_derrame_medido_de_2019():
    p = DATOS['prueba']
    assert p['alza_min'] < p['alza_medida'] < p['alza_max']
    assert p['dilucion_sma'][0] < p['dilucion_medida'] < p['dilucion_sma'][1]


def test_recorridos_canales_y_pozos():
    for k, r in DATOS['recorridos'].items():
        s = [p[2] for p in r['puntos']]
        a = [p[3] for p in r['puntos']]
        assert s[0] == 0 and s == sorted(s) and a == sorted(a) and min(a) > 0, k
        for p, q in zip(r['puntos'], r['puntos'][1:]):
            d = math.hypot((p[0]-q[0])*math.cos(math.radians(p[1])), p[1]-q[1])*111.195
            assert d == pytest.approx(q[2]-p[2], abs=.05), k
    for k, canales in DATOS['canales'].items():
        fin = DATOS['recorridos'][k]['puntos'][-1][2]
        assert canales and all(0 <= c['km'] <= fin and c['toma_m'] <= 1600 and len(c['puntos']) > 1 for c in canales)
    for k, pozos in DATOS['pozos'].items():
        assert all(20 <= w['dist_m'] <= 3000 and w['tipo'] in ('dga', 'apr') for w in pozos)
        assert all(w['codigo'] for w in pozos if w['tipo'] == 'dga') and all(w['personas'] > 0 for w in pozos if w['tipo'] == 'apr')
    # Los cuatro sistemas de agua potable que cerraron por Las Cenizas están en el caso.
    nombres = ' '.join(w['nombre'] for w in DATOS['pozos']['cenizas'])
    assert all(n in nombres for n in ('Peñablanca', 'La Higuera', 'El Carmen', 'Valle Hermoso'))


@pytest.mark.skipif(not shutil.which('node'), reason='requiere Node')
def test_masa_canales_y_pozos(tmp_path):
    (tmp_path/'d.json').write_text(json.dumps(DATOS), encoding='utf-8')
    salida = json.loads(subprocess.check_output(['node', '-e', """
    const D=JSON.parse(require('fs').readFileSync(process.argv[1])),{crear,acido,VCANAL}=require('./otros.js').OtrosFisica;
    const GW=require('./acuifero.js').GWphysics,REC=require('./recarga.js').Recarga,o={};
    for(const c of D.casos.filter(c=>c.composicion))for(const q of ['bajo','medio','alto']){
     const m=crear(c,D.recorridos[c.recorrido],{vol:c.volumen_m3.valor,sub:c.sustancias[0],q},GW.step);
     const masa=[];
     for(const f of [.1,.5,.95]){const s=m.fin*f,[a,b]=m.ventana(s),dt=(b-a)/6000;let g=0;
      for(let t=a+dt/2;t<b;t+=dt)g+=m.rio(s,t)*dt;
      masa.push(g*(m.caudal(s)*1000+m.qs)/1e6/m.kg)}
     const w={km:m.fin*.3,dist_m:80},f=m.pozo(w,null,GW,REC),k=m.pozo(w,{dist:60,km:m.fin*.2,y:900},GW,REC),serie=x=>Math.max(...Array.from({length:200},(_,i)=>x(86400*Math.pow(1.045,i))));
     const s=m.fin*.4;
     o[c.id+' '+q]={masa,q:[m.caudal(0),m.caudal(m.fin)],inicio:m.rio(s,0),max:m.maximo(s).v,mezcla:m.mezcla(s),
      canal:Math.abs(m.canal(s,1800,1800/VCANAL+5e4)-m.rio(s,5e4)),pozo:serie(f),pozoCanal:serie(k),antes:f(3600)};
    }
    const c=D.casos.find(c=>c.id==='mauro'),R=D.recorridos.mauro,v=x=>crear(c,R,{vol:x,sub:'mo',q:'alto'},GW.step);
    o.duracion=[v(18700).h,v(37400).h];o.acido=acido(3.5);
    console.log(JSON.stringify(o));
    """, str(tmp_path/'d.json')], cwd=RAIZ/'panel/fuentes', text=True))
    duracion, acido = salida.pop('duracion'), salida.pop('acido')
    assert len(salida) == 27
    for k, r in salida.items():
        assert r['masa'] == pytest.approx([1, 1, 1], abs=.02), k          # la masa no cambia a lo largo del río
        assert r['q'][0] <= r['q'][1] and r['inicio'] == 0 and r['antes'] < 1e-9, k
        assert 0 < r['max'] <= r['mezcla']*1.0001 and r['canal'] < 1e-12, k
        assert 0 < r['pozo'] < r['max'] and r['pozoCanal'] >= r['pozo']*.999, k   # el acuífero atenúa; el canal solo suma
    assert duracion == pytest.approx([18700/.168/3600, 37400/.168/3600])
    assert acido['acido'] == pytest.approx(6.31, abs=.01) and acido['caliza'] == pytest.approx(6.44, abs=.01)
