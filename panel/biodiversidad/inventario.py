import re,json,collections,csv,math
from pathlib import Path
from collections import Counter
import os
os.chdir(Path(__file__).resolve().parent)
D=json.load(open('../datos.json'))
def read(n): return ['']+open(n+'.txt').read().split('\n')
r,e=read('rio'),read('exp')
a={}
alias={'Daptrius chimango':'Milvago chimango','Xolmis pyrope':'Pyrope pyrope','Anas cyanoptera':'Spatula cyanoptera','Tachycineta meyeni':'Tachycineta leucopyga','Agelaius thilius':'Agelasticus thilius','Sturnella loyca':'Leistes loyca','Turdus falklandii':'Turdus falcklandii','Charadrius collaris':'Anarhynchus collaris','Charadrius modestus':'Zonibyx modestus','Charadrius nivosus':'Anarhynchus nivosus','Gallinago paraguaiae':'Gallinago magellanica','Larus pipixcan':'Leucophaeus pipixcan','Himantopus melanurus':'Himantopus mexicanus','Columba livia domestica':'Columba livia','Eischolzia californica':'Eschscholzia californica','Chenopodium ambrossoides':'Dysphania ambrosioides','Carduus pycnocephallus':'Carduus pycnocephalus','Equus ferus':'Equus caballus','Canis lupus':'Canis familiaris','Larus modestus':'Leucophaeus modestus','Phalacrocorax brasilianus':'Nannopterum brasilianum','Bubulcus ibis':'Ardea ibis','Phalacrocorax bougainvillii':'Leucocarbo bougainvillii','Spatula cyanopteras':'Spatula cyanoptera','Amaryllis belladona':'Amaryllis belladonna','Hippodamia variegata':'Hippodamia variegata','Hipodamia variegata':'Hippodamia variegata','Linepithema humble':'Linepithema humile'}
def add(g,n,c,src,sites=[]):
 n=n.strip();n=n[0].upper()+n[1:]; key=alias.get(n,n)
 c=c.strip().replace(' comun',' común').replace('Codorníz','Codorniz').replace('Perdíz','Perdiz').replace('coscorba','coscoroba').replace('vuelvuepiedras','vuelvepiedras')
 item=a.setdefault(key,{'n':key,'c':c,'g':g,'s':[],'p':[]})
 if src not in item['s']:item['s'].append(src)
 item['p']=sorted(set(item['p']+sites))
 if n!=key:item['alias']=n
def table(g,src,rows):
 for pair in rows.split('|'):
  x,y=pair.split(':');add(g,x,y,src)
def sites(line):
 vals=re.findall(r'\d+,\d+',line)
 if len(vals)!=18:print('missing',line[:36],len(vals));return []
 return [j+1 for j in range(9) if float(vals[2*j].replace(',','.'))>0]
names='Geranoaetus melanoleucus:Águila mora|Anairetes parulus:Cachudito|Falco sparverius:Cernícalo|Callipepla californica:Codorniz|Lessonia rufa:Colegial|Troglodytes aedon:Chercán|Zonotrichia capensis:Chincol|Sicalis luteola:Chirihue|Elaenia albiceps:Fío-fío|Egretta thula:Garza chica|Ardea cocoi:Garza cuca|Ardea alba:Garza grande|Larus dominicanus:Gaviota dominicana|Tachycineta meyeni:Golondrina chilena|Pygochelidon cyanoleuca:Golondrina de dorso negro|Passer domesticus:Gorrión|Nycticorax nycticorax:Huairavo|Coragyps atratus:Jote de cabeza negra|Sturnella loyca:Loica|Columba livia:Paloma doméstica|Anas cyanoptera:Pato colorado|Anas georgica:Pato jergón grande|Sephanoides sephaniodes:Picaflor chico|Tringa flavipes:Pitotoy chico|Vanellus chilensis:Queltehue|Leptasthenura aegithaloides:Tijeral|Milvago chimango:Tiuque|Curaeus curaeus:Tordo|Zenaida auriculata:Tórtola|Columbina picui:Tortolita cuyana|Agelaius thilius:Trile|Turdus falklandii:Zorzal'.split('|')
rr=[x for x in r[6412:6484] if len(re.findall(r'\d+,\d+',x))>=17]
assert len(names)==len(rr),(len(names),len(rr))
for pair,line in zip(names,rr):add('bird',*pair.split(':'),'r5',sites(line))
for ln in r[6197:6245]:
 m=re.search(r'^\s*\d+\s+([\d,]+).*?([A-Z][a-z]+ [a-z-]+)\s+(?:Introducida|Nativa)',ln)
 if m:add('plant',m[2],'','r1',list(map(int,m[1].split(','))))
for ln in r[6259:6358]:
 m=re.match(r'([A-Z][a-z]+ [a-z.-]+).*?\d+,\d+',ln)
 if m:add('algae',m[1],'','r2',sites(ln))
for i,x in enumerate('Acari indet.:Ácaros|Poduridae indet.:Colémbolos|Elmidae indet.:Escarabajos acuáticos|Chironomidae indet.:Quironómidos|Dolichopodidae indet.:Moscas de patas largas|Andesiops sp.:Efímeras|Smicridea sp.:Tricópteros|Hyalella sp.:Anfípodos|Physa sp.:Caracoles de agua dulce|Hirudinea indet.:Sanguijuelas|Lumbriculidae indet.:Lombrices acuáticas|Nais sp.:Gusanos acuáticos'.split('|')):add('invert',*x.split(':'),'r3',sites(r[6373+i]))
add('fish','Trichomycterus areolatus','Bagrecito','r4',[8,9]);add('fish','Jenynsia multidentata','Madrecita','r4',[8,9]);add('fish','Cyprinus carpio','Carpa','r4',[7]);add('fish','Trichomycterus areolatus','','paper')
table('fish','r0','Basilichthys australis:Pejerrey chileno|Gambusia affinis:Gambusia')
add('mammal','Canis lupus','Perro','r6',[1,2]);add('mammal','Equus ferus','Caballo','r6',[9]);add('mammal','Myocastor coypus','Coipo','r0')
add('reptile','Liolaemus tenuis','Lagartija esbelta','r7',[3]);add('reptile','Colubridae indet.','Culebra','r7',[3,7]);add('reptile','Liolaemus lemniscatus','Lagartija lemniscata','r0')
add('reptile','Philodryas chamissonis','Culebra de cola larga','mma');add('amph','Calyptocephalella gayi','Rana chilena','mma');add('fish','Basilichthys australis','','mma');add('fish','Trichomycterus areolatus','','mma')
table('bird','vit','Cygnus melancoryphus:Cisne de cuello negro|Merganetta armata:Pato cortacorrientes|Bubo magellanicus:Tucúquere|Parabuteo unicinctus:Peuco|Tachuris rubrigastra:Sietecolores|Spatula platalea:Pato cuchara')
for line in e[1152:1342]:
 m=re.search(r'\b([A-Z][a-z]+ [a-z]+)\s+([A-ZÁÉÍÓÚÑ][^\d]+)$',line.strip())
 if m:add('bird',m[1],m[2],'e5')
for line in e[10268:10401]:
 m=re.match(r'^(?:[A-Z][a-z]+formes\s+)?(.+?)\s+([A-Z][a-z]+ [a-z]+)$',line.strip())
 if m:add('bird',m[2],m[1],'e4')
table('amph','e11','Rhinella arunco:Sapo de rulo|Calyptocephalella gayi:Rana chilena|Pleurodema thaul:Sapito de cuatro ojos|Xenopus laevis:Sapo africano')
table('reptile','e11','Philodryas chamissonis:Culebra de cola larga|Tachymenis chilensis:Culebra de cola corta|Liolaemus chiliensis:Lagarto chileno|Liolaemus fuscus:Lagartija oscura|Liolaemus lemniscatus:Lagartija lemniscata|Liolaemus nitidus:Lagarto nítido|Liolaemus tenuis:Lagartija esbelta|Liolaemus zapallarensis:Lagarto de Zapallar')
table('fish','e12','Acipenser transmontanus:Esturión blanco|Basilichthys microlepidotus:Pejerrey del norte|Odontesthes brevianalis:Cauque del norte|Odontesthes mauleanum:Cauque del Maule|Cheirodon interruptus:Mojarrita|Cheirodon pisciculus:Pocha|Carassius carassius:Carpín|Cyprinus carpio:Carpa|Tinca tinca:Tenca|Cnesterodon decemmaculatus:Gambusia manchada|Gambusia holbrooki:Gambusia|Mugil cephalus:Lisa|Galaxias maculatus:Puye|Eleginops maclovinus:Róbalo|Australoheros facetus:Pez chanchito|Percilia gillissi:Carmelita|Percichthys trucha:Perca|Trichomycterus areolatus:Bagrecito')
table('mammal','e13','Bos taurus:Vaca|Canis familiaris:Perro|Lycalopex culpaeus:Zorro culpeo|Lycalopex griseus:Zorro chilla|Leopardus guigna:Güiña|Galictis cuja:Quique|Thylamys elegans:Yaca|Lepus europaeus:Liebre|Oryctolagus cuniculus:Conejo|Equus caballus:Caballo|Tadarida brasiliensis:Murciélago de cola de ratón|Histiotus macrotus:Murciélago orejudo|Lasiurus cinereus:Murciélago ceniciento|Lasiurus varius:Murciélago colorado|Myotis chiloensis:Murciélago chileno|Abrothrix longipilis:Ratón lanudo|Abrothrix olivaceus:Ratón oliváceo|Oligoryzomys longicaudatus:Ratón de cola larga|Phyllotis darwini:Ratón de Darwin|Rattus norvegicus:Guarén|Rattus rattus:Rata negra|Myocastor coypus:Coipo|Octodon degus:Degú|Spalacopus cyanus:Cururo')
table('shore','beach','Orchestoidea tuberculata:Pulga de mar|Excirolana braziliensis:Isópodo de playa|Excirolana hirsuticauda:Isópodo de playa|Emerita analoga:Chanchito de mar')
for l in e[5927:6069]:
 w=l.split()
 if w and w[0] in ('Arachnida','Insecta','Malacostraca') and len(w)>=5:
  n=' '.join(w[3:]);add('land',n,'','e22');a[alias.get(n,n[:1].upper()+n[1:])]['order']=w[1]
for l in e[7716:8153]:
 m=re.search(r'\b([A-Z][a-z]+ (?:aff\. )?[a-z][a-z-]+)\b',l)
 if m and m[1].split()[1] not in ('ex','var') and not m[1].startswith(('Hierba ','Forma ')):add('plant',m[1].replace(' sp',' sp.') if m[1].endswith(' sp') else m[1],'','e43')
table('bird','shorebird','Calidris alba:Playero blanco|Leucophaeus pipixcan:Gaviota de Franklin|Numenius phaeopus:Zarapito|Sterna hirundinacea:Gaviotín sudamericano|Thalasseus elegans:Gaviotín elegante|Haematopus palliatus:Pilpilén común|Rynchops niger:Rayador|Pelecanus thagus:Pelícano')
table('bird','plan','Charadrius collaris:Chorlo de collar|Charadrius falklandicus:Chorlo de doble collar|Charadrius modestus:Chorlo chileno|Pluvialis squatarola:Chorlo ártico|Himantopus mexicanus:Perrito|Leucophaeus modestus:Gaviota garuma|Leucophaeus pipixcan:Gaviota de Franklin|Thalasseus elegans:Gaviotín elegante|Chroicocephalus serranus:Gaviota andina|Rynchops niger:Rayador|Pelecanus thagus:Pelícano|Charadrius nivosus:Chorlo nevado|Haematopus palliatus:Pilpilén común')
table('plant','marsh','Schoenoplectus californicus:Totora|Typha domingensis:Totora de hoja angosta|Bolboschoenus maritimus:Junco marítimo|Cotula coronopifolia:Botón de oro|Sarcocornia neei:Hierba sosa|Triglochin striata:Hierba de marisma|Atriplex tatarica:Armuelle|Plantago major:Llantén|Helenium aromaticum:Manzanilla del campo')
table('mammal','bay','Lontra felina:Chungungo|Otaria flavescens:Lobo marino de un pelo')
table('bird','bay','Larus modestus:Gaviota garuma|Spheniscus humboldti:Pingüino de Humboldt|Phalacrocorax gaimardi:Lile|Larosterna inca:Monja|Sula variegata:Piquero|Thalassarche melanophris:Albatros de ceja negra|Phalacrocorax bougainvillii:Guanay')
table('shell','rock','Concholepas concholepas:Loco|Fissurella latimarginata:Lapa negra|Fissurella cumingi:Lapa rosada|Loxechinus albus:Erizo rojo|Austromegabalanus psittacus:Picoroco|Taliepus dentatus:Panchote|Cancer setosus:Jaiba peluda|Homalaspis plana:Jaiba mora|Pyura chilensis:Piure|Tegula atra:Caracol negro|Perumytilus purpuratus:Chorito maico')
table('invert','rock','Patiria chilensis:Estrella de mar|Meyenaster gelatinosus:Estrella de mar|Stichaster striatus:Estrella de mar|Tetrapygus niger:Erizo negro|Scurria scurra:Lapa de huiro|Collisella zebrina:Lapa cebra|Chiton latus:Quitón|Notochthamalus scabrosus:Cirrópedo')
table('algae','rock','Lessonia trabeculata:Huiro palo|Lessonia nigrescens:Huiro negro')
table('invert','ecim','Jehlius cirratus:Cirrópedo|Notochthamalus scabrosus:Cirrópedo')
table('shell','ecim','Concholepas concholepas:Loco|Perumytilus purpuratus:Chorito maico')
for q in a.values():
 if q['n']=='Phalacrocorax gaimardi':q['c']='Lile'
 if q['n']=='Lessonia nigrescens':q['c']='Huiro negro (nombre histórico)'
 if q['n']=='Perumytilus purpuratus':q['c']='Chorito maico'

table('fish','book','Helcogrammoides chilensis:Trombollito de tres aletas|Cheilodactylus variegatus:Bilagay|Graus nigra:Vieja|Pinguipes chilensis:Rollizo|Auchenionchus variolosus:Chalaco|Aplodactylus punctatus:Jerguilla|Scartichthys viridis:Borrachilla|Schroederichthys chilensis:Tiburón pintarroja|Myxodes ornatus:Doncellita de los huiros|Girella laevifrons:Baunco|Sicyases sanguineus:Pejesapo')
table('algae','kelp','Mazzaella laminarioides:Luga luga|Durvillaea antarctica:Cochayuyo')
table('invert','grazers','Chiton granosus:Quitón granuloso|Echinolittorina peruviana:Caracol cebra|Scurria araucana:Lapa araucana|Siphonaria lessonii:Falsa lapa')
add('shell','Fissurella crassa','Lapa ocho','grazers')
for q in a.values():
 if 'marsh' in q['s']:q['c']={'Atriplex tatarica':'Armuelle','Triglochin striata':'Hierba de marisma','Helenium aromaticum':'Manzanilla del campo','Sarcocornia neei':'Espárrago de mar'}.get(q['n'],q['c'])

for o,name in zip([q for q in a.values()if 'r1'in q['s']],'Aromo australiano|Maqui|Caña común|Chilca|Cardo|Paico|Correhuela|Cortadera|Cortadera|Botón de oro|Pasto bermuda|Cortadera|Dedal de oro|Alfilerillo|Eucalipto|Galega|Lengua de gato|Pasto miel|Cebadilla|Sombrerito de agua|Junco|Lechuga silvestre|Berro|Palqui inglés|Duraznillo|Cola de zorro|Rábano silvestre|Zarzamora|Romaza|Sauce chileno|Erísimo|Ñilhue|Artemisa|Diente de león|Brea|Verónica acuática'.split('|'),strict=True):o['c']=name
for q in a.values():
 if q['g']=='land':q['g']='invert' if q['order'] in ['Araneae','Scorpiones','Solifugae','Amphipoda'] else 'insect'
 if q['g']=='shore':q['g']='invert'
 if q['n'] in ['Elmidae indet.','Chironomidae indet.','Dolichopodidae indet.','Andesiops sp.','Smicridea sp.']:q['g']='insect'
 if q['g']=='bird' and q['c'].startswith('Passeriformes'):q['c']=q['c'][13:].strip()
 if not q['c'] and 'marsh' in q['s']: q['c']={'Schoenoplectus californicus':'Totora','Typha domingensis':'Totora de hoja angosta','Bolboschoenus maritimus':'Junco marítimo','Sarcocornia neei':'Hierba sosa','Plantago major':'Llantén'}.get(q['n'],'')
 q['z']=''.join(z for z,test in [('R',lambda s:re.fullmatch(r'r[0-7]',s) or s in ['paper','vit','mma']),('E',lambda s:re.fullmatch(r'e[0-9]+',s) or s=='marsh'),('C',lambda s:s in ['beach','shorebird','plan','bay','rock','ecim','book','kelp','grazers'])] if any(test(k) for k in q['s']))
 assert q['z']
# Proyección UTM WGS84 19S para asociar las estaciones al eje más próximo del Mapocho.
from math import sin,cos,tan,radians,sqrt
def utm(p):
 t=radians(p['lat']);A=radians(p['lon']+69)*cos(t);T=tan(t)**2;u=.00669437999014;v=u/(1-u);C=v*cos(t)**2
 N=6378137/sqrt(1-u*sin(t)**2)
 M=6378137*((1-u/4-3*u**2/64-5*u**3/256)*t-(3*u/8+3*u**2/32+45*u**3/1024)*sin(2*t)+(15*u**2/256+45*u**3/1024)*sin(4*t)-35*u**3/3072*sin(6*t))
 return (500000+.9996*N*(A+(1-T+C)*A**3/6+(5-18*T+T*T+72*C-58*v)*A**5/120),10000000+.9996*(M+N*tan(t)*(A*A/2+(5-T+9*C+4*C*C)*A**4/24+(61-58*T+T*T+600*C-330*v)*A**6/720)))
pts=[(utm(x),x['km'])for x in D['mapa_rio']if 'Mapocho' in x['rio']]
stations=[]
for name,(x,y) in zip(['Los Almendros','Puente La Dehesa','Parque Renato Poblete','Vespucio Norte','Puente Río Mapocho','La Farfana','Puente Esperanza','Puente Pelvín','Puente El Monte'],[(364987,6306667),(359158,6307028),(344544,6300212),(334306,6301428),(330653,6298791),(331699,6293973),(328464,6286359),(322866,6279868),(316249,6270835)]):
 def project(pair):
  ((x1,y1),a),((x2,y2),b)=pair;dx=x2-x1;dy=y2-y1;f=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy or 1)))
  return round(math.hypot(x-x1-f*dx,y-y1-f*dy)),round(a+f*(b-a),2)
 off,km=min(map(project,zip(pts,pts[1:])));stations.append(dict(name=name,km=km,off=off,x=x,y=y))
url={"rio":"https://lobarnechea.cl/wp-content/uploads/2025/11/DSS_MONITOREO-ECOSISTEMICO-RIO-MAPOCHO.pdf","maipo":"https://monitoreocientificohumedales.cl/documentos/informes/PLAN%20DE%20MANEJO%20HUMEDAL%20RIO%20MAIPO%20MARZO%202023.pdf","dir":"https://humedalriomaipo.cl/explora-el-humedal/descubre-la-biodiversidad/","sitio":"https://www.redobservadores.cl/proyectos/sitio-desembocadura-del-rio-maipo/","ojos":"https://www.sanantonio.cl/estudios-sin-tramitar-ni-aprobados/plan-regulador-comunal-global/item/download/1782_cd0af699d0f02fd1675f4a3f3e5b760f.html","peces":"https://bibliotecadigital.ciren.cl/server/api/core/bitstreams/5304026f-06b2-4374-af77-93a11ab125e7/content","exp":"https://expedientes.mma.gob.cl/storage/2025/05/28/expedientes/pdf/doc_6_20250528155051.pdf"}
refs={f'r{i}':[f'CEA · Mapocho 2018 · '+(f'Tab. 11.{i}' if i else '2017–2018'),url['rio']+'#page='+str(pg)] for i,pg in enumerate([69,167,169,172,172,173,175,175])}
refs.update({f'e{i}':['Humedal Río Maipo · Tab. '+('4-4' if i==4 else str(i)),url['exp']+'#page='+str(pg)]for i,pg in [(4,266),(5,26),(11,85),(12,86),(13,89),(22,145),(43,197)]})
refs.update(dict(shorebird=['Marbella · p. 113',url['exp']+'#page=113'],beach=['Marbella · Tab. 15–18',url['exp']+'#page=109'],plan=['Plan de manejo · Humedal Río Maipo',url['maipo']+'#page=55'],marsh=['Plan de manejo · Marismas',url['maipo']+'#page=57'],mma=['MMA · Humedal urbano río Mapocho','https://biodiversidadrm.mma.gob.cl/el-humedal-mas-emblematico-de-la-rm-es-una-realidad-autoridades-celebran-declaracion-de-rio-mapocho/'],vit=['Vitacura, el nuevo verde','https://sustentable.vitacura.cl/wp-content/uploads/2023/09/Vitacura-El-Nuevo-Verde.pdf#page=42'],paper=['Catalán-Muñoz et al. (2026)','https://doi.org/10.1016/j.envpol.2026.128034']))
refs.update(bay=['Bahía de San Antonio · p. 23',url['exp']+'#page=23'],rock=['Las Cruces · AMERB 255/2011, pp. 6 y 12','https://metadatos.mma.gob.cl/sinia/11-255_ESBA_y_PMEA_Las_Cruces_B_V_Accion.pdf#page=6'],ecim=['ECIM · Las Cruces (2010)','https://doi.org/10.4067/S0716-078X2010000100008'])
refs['beach']=['Llolleo · p. 23',url['exp']+'#page=23']
book='https://biologia.uc.cl/wp-content/uploads/2025/06/ECIM-UC_40-ISBN.pdf'
refs.update(book=['ECIM UC · 40 años en Ciencias del Mar, p. 147',book+'#page=147'],kelp=['ECIM UC · Macroalgas, pp. 104–105',book+'#page=104'],grazers=['Las Cruces · PeerJ (2022)','https://pmc.ncbi.nlm.nih.gov/articles/PMC9512015/'])
for q in a.values():
 if set(q['s'])&{'rock','ecim','book','kelp','grazers'}: q['locality']='Las Cruces'
bio=dict(taxa=list(a.values()),stations=stations,refs=refs)
Path('../listo/fuentes/inventario.js').write_text('window.BIO='+json.dumps(bio,ensure_ascii=False,separators=(',',':'))+';')
print('Fichas:',len(a))
