"""Distancias de red desde la toma hasta cada unión del trazado. Misma topología que rutas_riego.py.
Los archivos de salida se incluyen en la distribución. No se requiere SIG al ver la aplicación.
"""
from pathlib import Path
import json, heapq, math, collections, bisect
from shapely.geometry import LineString, Point
from pyproj import Transformer
base=Path(__file__).resolve().parent/'data'
inv=Transformer.from_crs(4326,32719,always_xy=True).transform
capa=json.loads((base/'canales.geojson').read_text())['features']
fichas={r['properties']['codigo']:r['properties'] for r in capa}
lineas={r['properties']['codigo']:[LineString([inv(x,y) for x,y in seg]) for seg in r['geometry']['coordinates']] for r in capa}
def estimar(c):
 m=fichas[c['codigo_matriz']]
 if m['km_rio'] is None:return None
 ruta=[c]
 while ruta[-1]['codigo']!=m['codigo']:
  prev=ruta[-1]
  padres=[p for p in fichas.values() if p['nombre']==prev['origen'] and p['codigo_matriz']==m['codigo']]
  if len(padres)!=1 or padres[0] in ruta:return None
  ruta.append(padres[0])
 trozos=[(i,l) for i,item in enumerate(reversed(ruta)) for l in lineas[item['codigo']]]
 obj=max(lineas[c['codigo']],key=lambda l:l.length)
 meta=obj.interpolate(.5,normalized=True)
 toma=Point(inv(m['lon'],m['lat']))
 # En el catastro hay líneas digitalizadas en ambos sentidos. Se orientan por la toma.
 aristas=collections.defaultdict(list)
 def conectar(a,b,d,ida=False):
  aristas[a].append((d,b))
  if not ida:aristas[b].append((d,a))
 cortes=[{0.,l.length} for i,l in trozos]
 des=0
 for k,(i,l) in enumerate(trozos):
  if l is obj:
   t=l.length/2;cortes[k].add(t);conectar((k,t),(-2,0.),0,True)
  if i==0 and toma.distance(l)<=250:
   t=l.project(toma);cortes[k].add(t);conectar((-1,0.),(k,t),toma.distance(l),True)
  # Solo extremos a trazados del mismo canal o del canal que lo abastece.
  for j,(nivel,otro) in enumerate(trozos):
   if k==j or abs(i-nivel)>1:continue
   for u in (0.,l.length):
    p=l.interpolate(u);v=otro.project(p);dist=p.distance(otro.interpolate(v))
    if dist>60:continue
    cortes[k].add(u);cortes[j].add(v)
    if i<=nivel:conectar((k,u),(j,v),dist,True)
    if nivel<=i:conectar((j,v),(k,u),dist,True)
 for k,ts in enumerate(cortes):
  z=sorted(ts)
  for a,b in zip(z,z[1:]):conectar((k,a),(k,b),b-a)
 cola=[(0.,(-1,0.))];visitados=set();distancias={}
 while cola:
  d,v=heapq.heappop(cola)
  if v in visitados:continue
  visitados.add(v)
  distancias[v]=d
  for dd,b in aristas[v]:
   if b not in visitados:heapq.heappush(cola,(d+dd,b))
 if (-2,0.) not in distancias:return None
 out=[]
 for k,(i,seg) in enumerate(trozos):
  if i!=len(ruta)-1:continue
  if seg.length==0:out.append([]);continue
  out.append([[round(x/seg.length,8),round(distancias[k,x]/1000,5)] for x in sorted(cortes[k]) if (k,x) in distancias])
 return out
if __name__=="__main__":
 perfiles={}
 destinos=json.loads((base/'destinos_riego.json').read_text())
 for item in destinos:
  c=fichas[item['codigo']]
  curvas=estimar(c)
  assert curvas and any(abs(d-item['km_desde_toma'])<.001 for s in curvas for x,d in s if x==.5),c['nombre']
  perfiles[c['codigo']]=curvas
 assert len(perfiles)==107
 (base.parent.parent/'fuentes'/'perfiles.js').write_text('window.perfilesRiego='+json.dumps(perfiles,separators=(',',':'))+';\n')
 print(len(perfiles),'perfiles')
