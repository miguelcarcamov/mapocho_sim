"""Casos de referencia del simulador de un tramo uniforme de río."""
from pathlib import Path
import json
import subprocess
import shutil
import pytest

D = Path(__file__).resolve().parents[1]/'panel/fuentes'


def test_catastro_chile_y_lineas():
    data=json.loads((D/'chile-datos.js').read_text().split('=',1)[1].strip().rstrip(';'))
    assert len(data['dep'])==len(set(r[0] for r in data['dep']))==839
    assert len(data['rivers'])==1505
    assert set(data['refs'])==set(data['rivers'])==set(data['zone'])
    linked=[r for group in data['refs'].values() for r in group]
    assert len(linked)==756 and len(data['otherStations'])==475
    assert all(0<=r[5]<=1000 for r in linked)
    assert len({r[0] for r in linked+data['otherStations']})==1231
    assert any(r[0]=='05722002' for r in data['refs']['Río Mapocho'])
    assert all(-77<r[6]<-65 and -56<r[7]<-17 for r in data['dep'])
    assert all(len(line)>=2 for river in data['rivers'].values() for line in river)
    assert all(len(r)==9 for r in data['dep'])


@pytest.mark.skipif(not shutil.which('node'),reason='requiere Node')
def test_pulso_chile():
    record=subprocess.check_output(['node','-e',"""
    const solve=require('./chile.js').solveReach, step=require('./acuifero.js').GWphysics.step;
    const p={Q:20,q:10,c:100,h:2,D:20,L:10,u:.8};
    const calc=o=>solve({...p,...o},step);
    const m=calc({});
    let integral=0;
    for(let t=0;t<50000;t+=2)integral+=2*m.at(t);
    let errors=0;
    for(const k of ['Q','u','L','D','h'])try{calc({[k]:0})}catch(e){errors++}
    console.log(JSON.stringify([m.kg,m.adv,m.mix,m.peak[1],m.at(0),integral*(p.Q*1000+p.q)/1e6,
      calc({q:0}).peak[1],calc({c:0}).peak[1],calc({u:1.6}).adv,calc({Q:40}).peak[1],errors]));
    """],cwd=D,text=True)
    kg,hrs,mix,peak,init,area,nul,zero,faster,dilute,invalid=json.loads(record)
    assert kg==pytest.approx(7.2)
    assert hrs==pytest.approx(10000/.8/3600)
    assert mix==pytest.approx(1000/20010)
    assert init==nul==zero==0
    assert area==pytest.approx(kg,rel=1e-5)
    assert 0<dilute<peak<=mix
    assert faster==pytest.approx(hrs/2)
    assert invalid==5


@pytest.mark.skipif(not shutil.which('node'), reason='requiere Node')
def test_tramos_y_distancia():
    subprocess.run(['node','-e',"""
    const assert=require('node:assert/strict'),T=require('./tramo.js').Tramo;
    const lines=[[[0,0],[1,0]],[[1,0],[2,0]],[[3,0],[4,0]]];
    const [west,east]=T.routes(lines,[.8,0]);
    assert.deepEqual(west.at(-1).p,[0,0]);
    assert.deepEqual(east.at(-1).p,[2,0]);
    assert.equal(T.pieces(east,10).length,160);
    assert(Math.abs(T.km([.8,0],T.at(east,10))-10)<1e-6);
    assert.deepEqual(T.routes(null,null),[]);
    const site=(x,y)=>['a','test','','','','',x,y];
    const near=T.nearby([site(.9,.10),site(.5,.01),site(.9,.4)],lines,null,25);
    assert.equal(near.length,2);
    assert(Math.abs(near[0].d-1.11195)<.001);
    assert(near[0].d<near[1].d);
    assert.equal(T.nearby([site(.9,.1)],null,[.9,.11],2).length,1);
    """],cwd=D,check=True)


@pytest.mark.skipif(not shutil.which('node'), reason='requiere Node')
def test_recorridos_nacionales():
    subprocess.run(['node','-e',"""
    const assert=require('node:assert/strict'),T=require('./tramo.js').Tramo;
    global.window=global;require('./chile-datos.js');
    const {rivers,dep}=CHILE_SIM;
    for(const [k,lines] of Object.entries(rivers)){
      const entry=T.reference(lines),options=T.routes(lines,entry);
      assert(options.length>0,k);
      for(const path of options){
        assert(path.at(-1).s>0,k);
        assert(path.slice(1).every((n,i)=>n.s>path[i].s),k);
        const parts=T.pieces(path,15,20);
        assert.equal(parts.length,20);
        assert(parts.every(r=>r.pts.flat().every(Number.isFinite)),k);
      }
    }
    for(const [k,n] of [['Río Mapocho',12],['Río Maipo',6],['Río Copiapó',138],['Río Biobio',0]]){
      assert.equal(T.nearby(dep,rivers[k],null,25).length,n);
    }
    """],cwd=D,check=True)
