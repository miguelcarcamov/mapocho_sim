from pathlib import Path
import base64,re
dest=Path(__file__).resolve().parent
d=dest/'fuentes'

def asset(n,typ):return 'data:'+typ+';base64,'+base64.b64encode((d/n).read_bytes()).decode()
html=(d/'plantilla.html').read_text(encoding='utf-8')
html=re.sub('<link rel="stylesheet" href="(.*?)">',lambda m:'<style>'+ (d/m[1]).read_text(encoding='utf-8')+'</style>',html)
for f,t in [('logo-diinf.png','image/png'),('assets/cuenca.webp','image/webp'),('assets/dm-sans.woff2','font/woff2')]:html=html.replace(f,asset(f,t))
html=re.sub('<script src="(.*?)"></script>',lambda m:'<script>\n'+(d/m[1]).read_text(encoding='utf-8').replace('</script',r'<\/script')+'\n</script>',html)
html=html.replace('</head>','<!--\n'+(d/'assets/OFL.txt').read_text(encoding='utf-8').replace('--','—')+'\n-->\n</head>')
assert 'script src' not in html and 'src="assets/' not in html and 'stylesheet' not in html and not re.search('src="https?://',html)
(dest/'index.html').write_bytes(html.encode('utf-8'))

print("Listo",dest / "index.html")
