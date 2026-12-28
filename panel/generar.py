from pathlib import Path
import base64,json,re,tomllib
dest=Path(__file__).resolve().parent
d=dest/'fuentes'

def asset(n,typ):return 'data:'+typ+';base64,'+base64.b64encode((d/n).read_bytes()).decode()
html=(d/'plantilla.html').read_text(encoding='utf-8')
# la versión es la de pyproject.toml (CalVer AAAA.M.D.N, scripts/version.py, #80): no se escribe a mano
version=tomllib.loads((dest.parent/'pyproject.toml').read_text(encoding='utf-8'))['project']['version']
a,m,dia,_=map(int,version.split('.'))
html=html.replace('__RIOSIM_VERSION__',version).replace('__RIOSIM_FECHA_ISO__',f'{a}-{m:02d}-{dia:02d}').replace('__RIOSIM_FECHA__',f'{dia:02d}/{m:02d}/{a}')
html=html.replace('__HORAS__',str(json.loads((dest.parent/'data/evento.json').read_text(encoding='utf-8'))['horas']))   # largo de la barra de tiempo
html=re.sub('<link rel="stylesheet" href="(.*?)">',lambda m:'<style>'+ (d/m[1]).read_text(encoding='utf-8')+'</style>',html)
html=re.sub('<script src="(.*?)"></script>',lambda m:'<script>\n'+(d/m[1]).read_text(encoding='utf-8').replace('</script',r'<\/script')+'\n</script>',html)
html=html.replace('/*POZOS_DGA*/null',(dest.parent/'data/pozos/pozos.json').read_text(encoding='utf-8').replace('</script',r'<\/script'))
html=html.replace('/*POZOS_MEDIDOS*/[]',(dest.parent/'data/pozos/pozos_medidos.json').read_text(encoding='utf-8').replace('</script',r'<\/script'))
for f,t in [('logo-diinf.png','image/png'),('assets/cuenca.webp','image/webp'),('assets/litoral.webp','image/webp'),('assets/dm-sans.woff2','font/woff2')]:html=html.replace(f,asset(f,t))
html=html.replace('</head>','<!--\n'+(d/'assets/OFL.txt').read_text(encoding='utf-8').replace('--','—')+'\n-->\n</head>')
assert '__RIOSIM_' not in html and 'script src' not in html and not re.search(r'(?<![a-z])assets/',html) and 'stylesheet' not in html and not re.search('src="https?://',html)
(dest/'index.html').write_bytes(html.encode('utf-8'))

print("Listo",dest / "index.html")
