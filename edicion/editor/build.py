"""Aplicar el diseño al HTML autocontenido v2026.12.28.1.
Uso: python build.py original.html salida [--web]
--web separa los juegos de datos más grandes para alojamiento estático.
"""
import sys,re
from pathlib import Path
source=Path(sys.argv[1]).read_text(encoding='utf-8')
src=Path(__file__).parent
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
assert 'name="version" content="2026.12.28.1"' in source, 'Comprueba el código de la nueva versión antes de aplicar la interfaz.'
def replace(a,b):
 global source
 assert source.count(a)==1, a
 source=source.replace(a,b)
replace('  if(location.hash) openPage(hash(),false);','  window.panelNavigate=openPage;\n  if(location.hash) openPage(hash(),false);')
replace('    if(scroll) window.scrollTo(0,0);',"    document.dispatchEvent(new Event('panel-route'));\n    if(scroll) window.scrollTo(0,0);")
replace("const ver=$('#stage-ver'),hay=!line.hidden","const ver=$('#stage-ver'),hay=!!$('#stage-corto').textContent||!line.hidden")
replace("$('[data-tab=medido]').click()||$('#datos-cruzados').scrollIntoView()","window.panelNavigate('datos-cruzados')")
replace('    closeMenus();\n    if(save', """    if(section.id==='mapa-rio'&&document.querySelector('#explore.od-on'))document.querySelector('#od-modos [data-m="0"]')?.click();
    closeMenus();
    if(save""")
exec((src/"patch.py").read_text())
replace('</head>','<style>\n'+"\n".join((src/n).read_text() for n in ["panel.css","informe.css","mediciones.css"])+'\n</style>\n</head>')
replace('</body>','<script>\n'+"\n".join((src/n).read_text() for n in ["panel.js","informe.js","mediciones.js","agua.js"])+'\n</script>\n</body>')
replace('<meta name="theme-color" content="#ffffff">','<meta name="theme-color" content="#0b3948">\n<meta name="interface-version" content="2026-12-29">')
if '--web' in sys.argv:
 files=iter(['cuenca','mar','litoral','pozos','traducciones','chile','red'])
 def split(m):
  js=m.group(1)
  if len(js)<800000:return m.group(0)
  name='informes.js' if 'window.panelData=' in js else next(files)+'.js'
  (out/name).write_text(js)
  return '<script src="'+name+'"></script>'
 source=re.sub(r'<script>(.*?)</script>',split,source,flags=re.DOTALL)
 links=''.join('<link rel="preload" as="script" href="'+p.name+'">' for p in sorted(out.glob('*.js')))
 replace('</head>',links+'</head>')
(out/'index.html').write_text(source,encoding='utf-8')
