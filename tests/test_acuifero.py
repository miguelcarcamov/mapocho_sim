"""Comparación del módulo JS offline con una CDF independiente y controles físicos."""
import json,subprocess,shutil
from pathlib import Path
import pytest

MOTOR = Path(__file__).resolve().parents[1]/'panel/fuentes/acuifero.js'
pytestmark = pytest.mark.skipif(not shutil.which('node'),reason='requiere Node para el motor del navegador')


def run(code):
    return json.loads(subprocess.check_output(['node','-e',f'const G=require({json.dumps(str(MOTOR))}).GWphysics;'+code],text=True))


def test_step_agrees_with_independent_inverse_gaussian():
    dist=pytest.importorskip('scipy.stats').invgauss
    rows=run('''const rows=[];
    for(const x of [1,79,596,7105,36000])for(const a of [.1,10,200])
    for(const v of [.001,1,400])for(const factor of [.01,.1,.5,.9,.99,1,1.1,2,10,100]){
      const t=x/v*factor; rows.push([x,a,v,t,G.step(x,t,{v,D:a*v})])}
    console.log(JSON.stringify(rows))''')
    errors=[abs(val-dist.cdf(t,2*a/x,scale=x*x/(2*a*v))) for x,a,v,t,val in rows]
    print(len(rows),max(errors))
    assert max(errors)<2e-7


def test_pulse_area_and_limits():
    a=run('''const p={K:25,i:.01,ne:.25,a:10,R:1,mix:.2}, series=[[0,5],[2,0],[4,0]];
    const S=G.profile(100,series,p), B=G.profile(100,series,{...p,R:4}), Z=G.profile(100,series,{...p,mix:0});
    const arr=Array.from({length:10001},(_,i)=>S.at(i/10));
    console.log(JSON.stringify([S.at(0),S.v,S.travel,B.travel,Z.at(80),Math.min(...arr),Math.max(...arr),arr.reduce((a,b)=>a+b,0)/10]))''')
    assert a[:6]==[0,1,100,400,0,0]
    assert 0<a[6]<=1
    assert a[7]==pytest.approx(2,abs=1e-5)


def test_zero_input_and_invalid_parameters():
    assert run('''const p={K:5,i:.003,ne:.2,R:1,a:1,mix:1};let rejects=0;
    for(const w of [{K:0},{R:0},{i:-1},{ne:0},{a:0},{mix:2}]){try{G.hydraulic({...p,...w})}catch(e){rejects++}}
    console.log(JSON.stringify([rejects,G.profile(79,[[0,0],[2,0]],p).at(1000)]))''')==[6,0]
