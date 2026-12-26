from pathlib import Path
import csv,json,math,zipfile,re
from pyproj import Transformer
from shapely.geometry import Point,LineString
import sys
P=Path(__file__).resolve().parents[1]
if len(sys.argv)!=4:
    sys.exit("python scripts/extraer_pozos.py niveles.zip calidad.zip mapa_dga.html")
lz,qz,html=map(Path,sys.argv[1:])
def rows(path):
    with zipfile.ZipFile(path) as z, z.open(z.namelist()[0]) as src:
        next(src)
        for line in src:
            if path==lz and not line.startswith(b'057'): continue
            if path==qz and b',057' not in line: continue
            yield next(csv.reader([line.decode('utf-8')]))
data=Path(html).read_text(encoding='utf-8').split('var json = JSON.parse(',1)[1].splitlines()[0].split(');')[0]
stations=json.loads(json.loads(data))
dest=P/'data/pozos';dest.mkdir(exist_ok=True)
mapa=json.loads((P/'panel/fuentes/conjuntos.js').read_text().split(' = ',1)[1].rstrip(';\n'))['mapa_rio']
proj=Transformer.from_crs('EPSG:4326','EPSG:32719',always_xy=True).transform
xy=[proj(r['lon'],r['lat']) for r in mapa]
line=LineString(xy)
from numpy import interp
L=[0]
for a,b in zip(xy,xy[1:]):L.append(L[-1]+math.dist(a,b))
def deg(v):
 v=int(float(v));return round(-(v//10000+v//100%100/60+v%100/3600),6)
def date(t):return '-'.join(re.split('[-/]',t.strip())[::-1])
def take(p,nom,com,lat,lon,which):
 if p not in W:
  assert -35<lat<-32 and -72<lon<-69,(p,nom,lat,lon)
  point=Point(proj(lon,lat));r=line.project(point)
  W[p]=dict(id=p,name=nom.strip().title().replace('Apr ','APR ').replace('O"Higgins',"O’Higgins"),town=com.strip().title(),lat=lat,lon=lon,ref=which,dist=round(line.distance(point)),km=round(float(interp(r,L,[r['km'] for r in mapa])),3),levels=[],lab=[])
 elif math.dist([lat,lon],[W[p]['lat'],W[p]['lon']])>.001 and which=='quality':delta.add((p,lat,lon,W[p]['lat'],W[p]['lon']))
 return W[p]
W={};delta=set()
for row in rows(lz):
 p,nom,_,_,com,la,lo,_,_,_,day,note,tag,u=row
 if not p.startswith('057'):continue
 a=take(p,nom,com,deg(la),deg(lo),'levels')
 a['levels'].append([date(day),round(float(note),4) if note!='' else None,tag])
for row in stations:
 p=row['cod_estacion']
 if not p.startswith('057') or 'Pozo' not in row['glosa_tipo']:continue
 a=take(p,row['gls_estacion'],row['glosa_comuna'],row['val_latitud'],row['val_longitud'],'catalog')
 a['state']=row['estado_estacion']
for row in rows(qz):
 if not row[1].startswith('057') or not ('POZO' in row[0].upper() or row[1][:8] in W):continue
 p=row[1][:8];a=take(p,row[0],row[4],deg(row[15]),deg(row[16]),'quality')
 a['lab'].append([date(row[10]),row[11].strip(),row[5].strip() or 'DGA '+row[6],row[13].strip(),row[12].strip(),row[14].strip(),row[6].strip()])
for w in W.values():
 w['lab'].sort(reverse=True);w['levels'].sort(key=lambda x:x[0], reverse=True)
 w['level']=next((r for r in w['levels'] if not r[2] and r[1]!=None and r[1]>0 and r[0]>'1900-01-01'),None)
wells=sorted(W.values(),key=lambda x:(x['dist'],x['id']))
print(len(wells),sum(bool(w['level']) for w in wells),sum(bool(w['lab']) for w in wells),sum(len(w['lab']) for w in wells),sum(len(w['levels'])for w in wells),delta)
for w in wells[:10]:print(w['id'],w['name'],w['town'],w['dist'],w['km'],w['level'],len(w['lab']))
print('sites',[(w['id'],w['dist'])for w in wells if w['lab']])
print(max(w['level'][0] for w in wells if w['level']),min(r[0]for w in wells for r in w['lab']))
(dest/'pozos.json').write_text(json.dumps(wells,separators=(',',':'),ensure_ascii=False),encoding='utf-8')
