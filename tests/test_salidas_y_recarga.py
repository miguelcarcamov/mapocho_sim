"""Conectividad, aporte medio de canal y desfase de la señal."""
from pathlib import Path
import shutil
import subprocess
import pytest

F = Path(__file__).resolve().parents[1]/'panel/fuentes'
pytestmark = pytest.mark.skipif(not shutil.which('node'),reason='requiere Node')

# conjuntos.js no se versiona: lo arma panel/analisis/recalcular.py (la CI lo genera antes de correr las pruebas)
con_conjuntos = pytest.mark.skipif(not (F/'conjuntos.js').is_file(),
    reason='falta panel/fuentes/conjuntos.js: correr antes panel/analisis/recalcular.py')

def js(code):
    subprocess.run(['node','-e',"""
    const check=require('node:assert/strict');
    global.window=global;
    for (const m of ['tramo','recarga','acuifero','desembocadura'])require('./'+m+'.js');
    const p={K:25,i:.01,ne:.25,R:1,a:10,mix:.1};
    const src=[[0,0],[1,8],[2,3],[3,0]];
    """+code],check=True,cwd=F)

def test_cierre_y_travel():
    js("""
    const pulse=Recarga.shifted(src,12,36);
    check.deepEqual(pulse,[[.5,0],[1.5,8],[2,0]]);
    const m=Recarga.combine(GWphysics,p,30,src,{dist:0},pulse);
    check.equal(m.parts(1.4).canal,0);
    check.equal(m.parts(1.8).canal,.4);
    check.equal(m.parts(2.1).canal,0);
    check.equal(m.parts(1.8).river,GWphysics.profile(30,src,p).at(1.8));
    """)

def test_reapertura_supuesta_con_transito():
    js("""
    const pulse=Recarga.shifted(src,12,36,42);
    // La toma abre dentro de un intervalo. No adelantar la muestra del día 2.
    check.deepEqual(pulse,[[.5,0],[1.5,8],[2,0],[2.25,8],[2.5,3],[3.5,0]]);
    const m=Recarga.combine(GWphysics,p,30,src,{dist:0},pulse);
    check.equal(m.parts(1.8).canal,.4);
    check.equal(m.parts(2.1).canal,0);
    check.equal(m.parts(2.3).canal,.4);
    check.deepEqual(Recarga.shifted(src,12,36,48),[[.5,0],[1.5,8],[2,0],[2.5,3],[3.5,0]]);
    check.deepEqual(Recarga.shifted(src,12,36,72),Recarga.shifted(src,12,36));
    check.deepEqual(Recarga.shifted(src,12,null,42),Recarga.shifted(src,12));
    """)

def test_media_y_sin_conexion():
    js("""
    for(const mix of [0,.1,.5,.75,1]){
     const a=Recarga.combine(GWphysics,{...p,mix},2,src,{dist:3},src);
     for(const t of [0,.5,1.3,2,10,20]){
      const q=a.parts(t);
      check(Math.abs((q.river+q.high)/2-q.total)<1e-10);
      check(q.total>=q.river&&q.high<=8+1e-7);
      if(!mix)check.equal(q.total,0);
     }
    }
    const r=Recarga.combine(GWphysics,p,1,src,null,null);
    check.equal(r.at(2),GWphysics.profile(1,src,p).at(2));
    """)

@con_conjuntos
def test_desembocaduras():
    js("""
    for(const m of ['chile-datos','salidas'])require('./'+m+'.js');
    const D=JSON.parse(require('fs').readFileSync('conjuntos.js','utf8').split('window.__DATOS = ')[1].trim().replace(/;$/,''));
    const {rivers,refs}=CHILE_SIM;
    const counts={sea:0,inland:0,partial:0};
    for(const [key,lines] of Object.entries(rivers)){
      const origin=key==='Río Mapocho'?refs[key].find(r=>r[0]==='05722002').slice(3,5):Tramo.reference(lines);
      const r=Drainage.route(Tramo,SALIDAS,D.mapa_rio,lines,key,origin,null);
      check(r&&r.length>0,key);counts[r.end]++;
      check.deepEqual(r.path[0].p,origin);
      check(r.path.slice(1).every((v,i)=>v.s>r.path[i].s));
      if(key==='Río Mapocho'){
       check.equal(r.end,'sea');check(r.length>180&&r.length<190);
       check(Tramo.km(r.path.at(-1).p,[-71.628,-33.613])<.1)
      }
      if(['Río Loa','Río Maipo','Río Biobio','Río Aconcagua','Río Baker'].includes(key))check.equal(r.end,'sea',key);
    }
    check.deepEqual(counts,{sea:1444,inland:29,partial:32});
    check.equal(Drainage.route(Tramo,SALIDAS,[],null,'other',null,null),null)
    """)

@con_conjuntos
def test_recarga_geometria():
    js("""
    require('./perfiles.js');
    const D=JSON.parse(require('fs').readFileSync('conjuntos.js','utf8').split('window.__DATOS = ')[1].trim().replace(/;$/,''));
    const wells=require('../../data/pozos/pozos.json');
    const n=Recarga.network(D,perfilesRiego,Tramo);
    check.equal(n.count,107);
    for(const w of wells){
      const a=n.nearest(w);
      check(a&&Number.isFinite(a.lag)&&a.lag>=0&&a.dist>=0);
      if(w.id==='05730040'){check.equal(a.name,'Unidos');check(Math.abs(a.dist-40.2)<.2)}
      if(w.id==='05730019'){check.equal(a.main,'El Bollo');check(Math.abs(a.dist-61.9)<.2)}
    }
    """)
