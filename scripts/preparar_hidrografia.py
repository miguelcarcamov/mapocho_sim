"""Actualiza la red nacional desde el MOP en una carpeta de trabajo con stations."""
from pathlib import Path
if not Path('stations').is_file():
    raise SystemExit("Falta el archivo stations del portal MOP en la carpeta actual")
import json,urllib.request,concurrent.futures,os
b='https://rest-sit.mop.gob.cl/arcgis/rest/services/MAPA_BASE/RED_HIDROGRAFICA/MapServer/10'
def get(t):
 i,t=t
 f='r10_'+str(i)
 if os.path.exists(f):return
 try:
  r=urllib.request.urlopen(b+t,timeout=60).read()
  j=json.loads(r);print(i,len(r),str(list(j))[:95],len(j.get('features',[])))
  if not j.get('error'):open(f,'wb').write(r)
  else: print(j['error'])
 except Exception as e:print(i,e)
get(('ids','/query?where=1%3D1&returnIdsOnly=true&f=json'))
ids=sorted(json.load(open('r10_ids'))['objectIds'])
print(len(ids),ids[:3],ids[-3:])
q=[f'/query?where=OBJECTID%3E{m}&outFields=OBJECTID,NOMBRE,TIPO,region&returnGeometry=true&outSR=4326&geometryPrecision=5&maxAllowableOffset=0.0008&f=json' for m in [0]+ids[999::1000]]
with concurrent.futures.ThreadPoolExecutor(5) as e:list(e.map(get,enumerate(q)))

from pathlib import Path
import json,collections,re,unicodedata,math
from shapely import STRtree
from shapely.geometry import Point,LineString,MultiLineString
from shapely.ops import nearest_points
def norm(s):
 return re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()))
p=Path(__file__).resolve().parents[1]/'panel/fuentes/chile-datos.js'
obj=json.loads(p.read_text().split('=',1)[1].strip().rstrip(';'))
data={v['attributes']['OBJECTID']:v for f in Path().glob('r10_[0-9]*') for v in json.load(f.open())['features']}
assert set(data)==set(json.load(open('r10_ids'))['objectIds'])
groups=collections.defaultdict(list)
for id,v in sorted(data.items()):
 a=v['attributes'];n=a['NOMBRE'].strip().replace('RíoHuina','Río Huina').replace('Río San Francisco','Estero San Francisco')
 if not n or n.startswith('Lago '):continue
 for path in v['geometry']['paths']:
  if len(path)>1 and len(set(map(tuple,path)))>1:groups[n].append((LineString(path),a['region']))
rivers={};refs={};geom={};meta={}
for name,rows in sorted(groups.items()):
 lines=[row[0] for row in rows]
 tree=STRtree(lines);left=set(range(len(lines)));parts=[]
 while left:
  ids=[min(left)];left.remove(ids[0])
  for j in ids:
   for k in tree.query(lines[j],predicate='dwithin',distance=.045):
    if k in left:ids.append(k);left.remove(k)
  parts.append(ids)
 parts.sort(key=lambda a:-sum(lines[i].length for i in a))
 for idx,ids in enumerate(parts):
  region=collections.Counter(rows[i][1] for i in ids).most_common(1)[0][0]
  region=re.sub(r'^Regi.n (de |del )?','',region).replace('Metropolitana de Santiago','Metropolitana').replace('Aísen del Gral. Carlos Ibañez del Campo','Aysén').replace('Magallanes y la Antartica Chilena','Magallanes').replace('Libertador Bernardo ','')
  k=name if len(parts)==1 or (idx==0 and name in ['Río Maipo','Río Mapocho','Estero San Francisco','Río Aconcagua','Río Biobio']) else name+' · '+region
  if k in rivers:k+=' '+str(idx+1)
  geo=MultiLineString([lines[j] for j in ids])
  geom[k]=geo;rivers[k]=[list(seg.simplify(.0012).coords) for seg in geo.geoms];refs[k]=[];meta[k]=region
codes={r['cod_estacion']:r for r in json.load(open('stations')) if ('Fluviometricas' in r['glosa_tipo'] or 'Calidad De Agua' in r['glosa_tipo']) and r['gls_estacion'].lower().startswith(('rio ','río ','estero '))}
others=[];tree=STRtree(list(geom.values()));keys=list(geom)
for code,r in codes.items():
 x,y=r['val_longitud'],r['val_latitud']
 if not(-77<x<-65 and -57<y<-16):continue
 n=r['gls_estacion'];pt=Point(x,y);matches=[]
 for i in tree.query(pt,predicate='dwithin',distance=.017):
  k=keys[i];short=k.split(' · ')[0].replace('Estero San Francisco','Río San Francisco')
  if not norm(n).startswith(norm(short).split('ominetue')[0]):continue
  z=nearest_points(geom[k],pt)[0]
  dist=111200*math.hypot((x-z.x)*math.cos(math.radians(y)),y-z.y)
  if dist<=1000:matches.append((dist,k,z))
 row=[code,n,r['glosa_comuna'],x,y,0,r['estado_estacion'],x,y]
 if matches:
  dist,k,z=min(matches);row[3:6]=[round(z.x,6),round(z.y,6),round(dist)];refs[k].append(row)
 else:others.append(row)
print('trazados',len(rivers),'nombres',len(groups),'refs',sum(map(len,refs.values())),'con refs',sum(bool(a) for a in refs.values()),'otras',len(others),'comunas',len(set(r['glosa_comuna'] for r in codes.values() if -57<r['val_latitud']<-16)))
print([(k,len(refs[k])) for k in rivers if k in ['Río Mapocho','Estero San Francisco','Río Maipo','Río Elqui','Río Biobio']])
obj.update(rivers=rivers,refs=refs,otherStations=others,zone=meta)
p.write_text('window.CHILE_SIM='+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+';\n')
