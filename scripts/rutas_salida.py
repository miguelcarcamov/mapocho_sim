"""Build a simplified downstream routing graph from HydroRIVERS SA 1.0 and the MOP map.
Run from a folder with the extracted HydroRIVERS_v10_sa_shp directory.
Requires shapely 2, numpy, pyogrio. The input shapefile is not bundled.
"""
import json
from pathlib import Path
import numpy as np
import pyogrio
import shapely as S
import collections
base=Path(__file__).resolve().parents[1]/'panel/fuentes'
ch=json.loads((base/'chile-datos.js').read_text().split('=',1)[1].strip().rstrip(';'))
f='HydroRIVERS_v10_sa_shp/HydroRIVERS_v10_sa.shp'
a=pyogrio.raw.read(f,bbox=(-78,-57,-64,-16),columns=['HYRIV_ID','NEXT_DOWN','MAIN_RIV','ENDORHEIC','UPLAND_SKM'])
lines=S.from_wkb(a[2]);d=dict(zip(a[0]['fields'],a[3]))
ids={h:i for i,h in enumerate(d['HYRIV_ID'])}
tree=S.STRtree(lines)
groups={};selected=set()
# Spatial candidates only. Runtime checks the actual release coordinate.
for name,parts in ch['rivers'].items():
    geo=S.multilinestrings([S.LineString(p) for p in parts])
    cand=tree.query(geo,predicate='dwithin',distance=.021)
    pts=S.points(S.get_coordinates(S.segmentize(geo,.008)))
    sample=tree.query_nearest(pts,max_distance=.015,all_matches=False)
    counts=collections.Counter(d['MAIN_RIV'][j] for j in sample[1])
    basin,hits=counts.most_common(1)[0] if counts else (0,0)
    if hits>=.68*len(pts) and len(pts)>=5:
        cand=[j for j in cand if d['MAIN_RIV'][j]==basin]
    groups[name]=sorted(map(int,cand));selected.update(cand)
for row in ch['otherStations']:
    cand=tree.query(S.Point(row[3:5]),predicate='dwithin',distance=.010)
    groups[row[0]]=sorted(map(int,cand));selected.update(cand)
def nxt(i):
    j=ids.get(d['NEXT_DOWN'][i])
    if j is None:return None
    if S.distance(S.get_point(lines[i],-1),S.get_point(lines[j],0))>.00001:return None
    return j
for start in list(selected):
    j=nxt(start)
    while j is not None and j not in selected:
        selected.add(j);j=nxt(j)
index={i:k for k,i in enumerate(sorted(selected))}
out=[]
for i in sorted(selected):
    j=nxt(i)
    k=index.get(j,-2 if d['NEXT_DOWN'][i] else -1 if d['ENDORHEIC'][i] else -3)
    # Compact model mesh, simplified and quantized. Consecutive reaches share nodes.
    coords=np.rint(S.get_coordinates(lines[i].simplify(.00135))*10000).astype(int).tolist()
    out.append([k,round(float(d['UPLAND_SKM'][i])),coords])
result={'graph':out,'lookup':{k:[index[i] for i in g] for k,g in groups.items()}}
(base/'salidas.js').write_text('window.SALIDAS='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+';\n')
print('Arcos',len(out),'candidatos',sum(map(len,groups.values())), 'terminales',collections.Counter(n[0] for n in out if n[0]<0))
