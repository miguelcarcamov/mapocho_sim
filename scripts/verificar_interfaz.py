"""Recorre panel/index.html en Chromium sin conexión y falla si algo se rompe.

    python panel/generar.py && python scripts/verificar_interfaz.py [ruta/index.html]

Requiere Playwright para Python. La variable CHROMIUM permite indicar la ruta al navegador.
"""
import os
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1]
PAGINA = Path(sys.argv[1] if len(sys.argv) > 1 else RAIZ / "panel/index.html").resolve()
SECCIONES = ["mapa-rio", "regantes", "origen", "medido", "afecta", "duracion", "metodologia", "simulador", "fuentes"]
IR = """id => [...document.querySelectorAll('nav button, nav a')].find(e => e.outerHTML.includes('"' + id + '"')).click()"""
FINAL = """() => { const r = document.querySelector('#sim-rango'); r.value = r.max;
  r.dispatchEvent(new Event('input', {bubbles: true}));
  return {numeros: document.querySelector('#sim-numeros').innerText.replace(/\\s+/g, ' '),
          hitos: Object.fromEntries([...document.querySelectorAll('.sim-hito')].map(e => e.textContent.split(' · ')))}; }"""
CHOQUES = """() => { const b = [...document.querySelectorAll('.sim-hito')].map(e => [e.textContent, e.getBoundingClientRect()]);
  const m = document.querySelector('#sim-cuenca').getBoundingClientRect(), o = [];
  b.forEach(([t, r], i) => { if (r.left < m.left - 1 || r.right > m.right + 1) o.push(t + ' se sale del mapa');
    b.slice(i + 1).forEach(([u, q]) => { const x = Math.min(r.right, q.right) - Math.max(r.left, q.left),
      y = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (x > 2 && y > 4) o.push(t + ' pisa ' + u); }); });
  return o; }"""


POZOS = """hora => { const i = document.querySelector('#mp-rango'); i.value = hora; i.dispatchEvent(new Event('input', {bubbles: true}));
  const g = [...document.querySelectorAll('#water .gw-dots > g')];
  return {bandas: g.filter(n => n.dataset.band).map(n => +n.dataset.band), medidos: g.filter(n => n.dataset.medido).length,
          tintas: [...new Set(g.map(n => n.querySelector('.gw-fill')?.getAttribute('fill')).filter(Boolean))],
          frase: document.querySelector('#gw-main .gw-total').textContent}; }"""


FILTRO = """() => { const q = s => document.querySelector('#registros ' + s);
  return {grupo: q('[data-rg=grupo]').value, tramo: q('[data-rg=tramo]').value, nivel: q('[data-nivel][aria-pressed=true]')?.dataset.nivel || '',
          aviso: q('.rg-foco') ? 1 : 0, fichas: document.querySelectorAll('#registros .rg-caso').length}; }"""
TOCA = "s => [...document.querySelectorAll('#registros ' + s.split(', ').join(', #registros '))][0].dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true}))"


OTROS = """pos => { OtrosDerrames.hora(pos); const n = {};
  document.querySelectorAll('.od-pozo > *').forEach(e => { const c = getComputedStyle(e).fill; n[c] = (n[c] || 0) + 1; }); return n; }"""


def masa(texto):
    """Toneladas que llegaron al mar según los indicadores del simulador."""
    m = re.search(r"([\d.,]+) (t|kg)\b", texto)
    return 0.0 if not m else float(m[1].replace(".", "").replace(",", ".")) / (1 if m[2] == "t" else 1000)


with sync_playwright() as pw:
    nav = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
    n = otros = 0
    for ancho in (360, 390, 768, 1024, 1440, 1920):
        for lang in ("es", "en", "pt"):
            ctx = nav.new_context(viewport=dict(width=ancho, height=900), offline=True)
            p = ctx.new_page()
            fallas = []
            p.on("pageerror", lambda e: fallas.append(f"error: {e}"))
            p.on("console", lambda m: fallas.append(f"consola: {m.text}") if m.type in ("error", "warning") else None)
            p.on("request", lambda r: fallas.append(f"red: {r.url}") if not r.url.startswith(("file:", "data:", "blob:")) else None)
            p.goto(PAGINA.as_uri() + f"?lang={lang}")
            p.wait_for_timeout(700)
            for s in SECCIONES:
                p.evaluate(IR, s)
                p.wait_for_timeout(250)
                assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"desborde en {s}, {ancho}px, {lang}"
                assert "{{" not in p.evaluate("document.body.innerText"), f"cifra sin reemplazar en {s}"
                n += 1
            assert not fallas, (ancho, lang, fallas[:5])
            # Otros derrames de 2026: los doce casos, el reloj, los controles y la vuelta a Los Bronces.
            p.evaluate(IR, "mapa-rio")
            p.click('#od-modos [data-m="1"]')
            p.wait_for_timeout(200)
            for i in range(p.locator(".od-casos button").count()):
                p.evaluate("i => document.querySelectorAll('.od-casos button')[i].click()", i)
                p.wait_for_timeout(60)
                texto = p.inner_text("#od")
                assert not re.search(r"NaN|undefined|Infinity|\\{\\{", texto), (ancho, lang, i, texto[:300])
                assert p.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), f"desborde en otros derrames {i}, {ancho}px, {lang}"
                otros += 1
            p.evaluate("OtrosDerrames.elegir('mauro')")
            verdes = p.evaluate(OTROS, 0)
            assert verdes == {"rgb(74, 198, 158)": 3}, ("los pozos parten en verde", verdes)
            assert "rgb(255, 202, 40)" in p.evaluate(OTROS, 650), "a los diez días debe haber un pozo en amarillo"
            antes = p.inner_text(".od-con")
            p.select_option("#od-q", "bajo")
            p.evaluate("() => { const v = document.querySelector('#od-v'); v.value = 200; v.dispatchEvent(new Event('input')); }")
            p.wait_for_timeout(200)
            assert p.inner_text(".od-con") != antes, "mover el volumen o el caudal no cambia el cálculo"
            p.click("#od-play")
            p.wait_for_timeout(300)
            assert p.evaluate("OtrosDerrames.estado().pos") > 0
            p.click('#od-modos [data-m="0"]')
            assert p.is_visible("#cuenca") and not p.is_visible("#od"), "no vuelve a Los Bronces"
            assert not fallas, (ancho, lang, fallas[:5])
            if lang == "es" and ancho in (390, 1440):
                # Los pozos parten todos en verde y cambian de color con el reloj del mapa.
                p.evaluate(IR, "mapa-rio")
                p.check("#gw-main input[data-gw=w]")
                p.wait_for_function("document.querySelector('#gw-main .gw-reach').getAttribute('aria-busy') === 'false'", timeout=60000)
                inicio, fin = p.evaluate(POZOS, "0"), p.evaluate(POZOS, p.evaluate("document.querySelector('#mp-rango').max"))
                assert set(inicio["bandas"]) == {0} and not inicio["medidos"], ("al inicio debe estar todo en verde", inicio)
                assert {1, 3} <= set(fin["bandas"]) and fin["medidos"] == 1, ("al final debe haber pozos con cambio", fin)
                assert "ningún pozo" in inicio["frase"] and "llegaría a" in fin["frase"], (inicio["frase"], fin["frase"])
                assert not any(t.lower() in ("#87949f", "#808080", "gray", "grey") for t in inicio["tintas"] + fin["tintas"])
                p.uncheck("#gw-main input[data-gw=w]")
                assert p.evaluate("document.querySelector('#stage-mas').hidden"), "la nota bajo el mapa debe partir cerrada"
                # Registros de Impacto: mirar un tramo del mapa o el río de ese día no cambia los filtros elegidos.
                p.evaluate(IR, "afecta")
                p.locator('[data-sub="af-registros"]').evaluate("e => e.click()")
                p.wait_for_timeout(400)
                assert p.locator("#registros .rg-caso").count() == 6
                p.click("#registros .rg-siguientes")
                assert p.locator("#registros .rg-caso").count() == 12
                p.select_option("#registros [data-rg=grupo]", "peces")
                p.click("#registros [data-nivel=D]")
                elegido = p.evaluate(FILTRO)
                assert elegido["grupo"] == "peces" and elegido["nivel"] == "D" and elegido["fichas"] and not elegido["aviso"], elegido
                p.evaluate(TOCA, "g[data-tramo=mapocho_bajo], button[data-tramo=mapocho_bajo]")
                mirado = p.evaluate(FILTRO)
                assert mirado["aviso"] and dict(mirado, aviso=0, fichas=0) == dict(elegido, aviso=0, fichas=0), (elegido, mirado)
                p.evaluate(TOCA, "[data-volver]")
                assert p.evaluate(FILTRO) == elegido, "volver a los filtros no los recupera"
                punto = p.evaluate("window.mapaRio.estado()")
                p.evaluate(TOCA, "[data-dia]")
                p.wait_for_timeout(300)
                p.click("#vuelta-caso [data-ir]")
                p.wait_for_timeout(400)
                assert p.evaluate(FILTRO) == elegido and p.evaluate("window.mapaRio.estado()") == punto, "volver del mapa cambia la selección"
                assert not fallas, (ancho, fallas[:5])
            if lang == "es" and ancho in (360, 390, 1024, 1440):
                p.evaluate(IR, "simulador")
                p.wait_for_function("!document.querySelector('#sim-numeros').innerText.includes('…')", timeout=60000)
                base = p.evaluate(FINAL)
                assert not p.evaluate(CHOQUES), (ancho, p.evaluate(CHOQUES))
                p.evaluate("document.querySelectorAll('#simulador details').forEach(d => d.open = true)")
                p.fill("#sim-q-C-MOL", "39")
                p.wait_for_timeout(1500)
                p.wait_for_function("!document.querySelector('#sim-numeros').innerText.includes('…')", timeout=60000)
                otro = p.evaluate(FINAL)
                assert otro["hitos"]["Junta Molina"] != base["hitos"]["Junta Molina"], "editar el Molina no cambia nada"
                p.click("#sim-reset")
                p.wait_for_timeout(1500)
                p.wait_for_function("!document.querySelector('#sim-numeros').innerText.includes('…')", timeout=60000)
                assert p.evaluate(FINAL) == base, "restablecer no recupera el episodio"
                if p.is_visible("#sim-elegir"):
                    p.select_option("#sim-elegir", "pls")
                else:
                    p.click(".sim-preset[data-k=pls]")
                p.wait_for_timeout(1500)
                pls = p.evaluate(FINAL)
                assert masa(pls["numeros"]) > 0, "el PLS sin neutralizar no aporta manganeso"
                assert not fallas, (ancho, fallas[:5])
            ctx.close()
    nav.close()
    print(f"{n} vistas revisadas (9 secciones, 6 anchos, 3 idiomas) y {otros} de otros derrames (12 casos) sin errores, sin conexiones externas y sin desbordes.")
