"""Colores de los pozos en Chromium con Playwright, en el mapa principal y en el simulador. Ejecutar después de generar el HTML.

No trae valores esperados escritos a mano, así sigue valiendo cuando cambian los datos. Comprueba que todos los pozos partan
en verde, que los colores del final correspondan al recuento que la app escribe bajo la leyenda, que el resultado sea el
mismo al volver a la misma hora y que la ficha de un pozo abra al tocarlo.

    CHROMIUM=/ruta/a/chrome python scripts/verificar_colores_pozos.py [ruta/index.html]
"""
import os
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

APP = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / "panel/index.html").resolve()
MAPAS = (("main", "water", "mp-rango"), ("sim", "sim-water", "sim-rango"))
ESCALA = {1: "rgb(255, 202, 40)", 2: "rgb(255, 132, 39)", 3: "rgb(207, 22, 70)"}     # 0,01 · 0,05 · 0,1 mg/L o más
LEE = """([raiz, barra]) => ({frase: document.querySelector(barra + ' .gw-total').textContent,
  grupos: [...document.querySelectorAll('#' + raiz + ' .gw-dots > g')].filter(e => !e.dataset.medido).map(e => {
    const c = e.querySelector('.gw-fill'), r = c.getBoundingClientRect();
    return {id: e.dataset.lead, banda: +e.dataset.band, n: e.__data__.rows.length, color: getComputedStyle(c).fill, visible: r.width > 0 && r.height > 0}; })})"""


def recuento(frase):
    """(pozos que cambian, pozos sobre la norma) según la frase de la leyenda."""
    n = re.search(r"llegaría a (\d+) de \d+ pozos", frase)
    m = re.search(r"y (?:los )?(\d+) pasarían? la norma", frase)
    return int(n[1]) if n else 0, int(m[1]) if m else 0


with sync_playwright() as w:
    nav = w.chromium.launch(executable_path=os.getenv("CHROMIUM"), args=["--no-sandbox"])
    for ancho in (1350, 390, 360):
        p = nav.new_page(viewport={"width": ancho, "height": 900}, has_touch=ancho < 600, offline=True)
        errores = []
        p.on("pageerror", lambda err: errores.append(str(err)))
        p.set_default_timeout(60000)
        p.goto(APP.as_uri() + "#mapa-rio")
        for modo, raiz, reloj in MAPAS:
            if modo == "sim":
                p.locator("[data-tab=simulador]").first.evaluate("e => e.click()")
                p.wait_for_function("!document.querySelector('#sim-numeros').innerText.includes('…')")
            p.locator(f"#gw-{modo} input[data-gw=w]").check()
            p.locator(f"#gw-{modo} .gw-reach[aria-busy=false]").wait_for()
            r = p.locator("#" + reloj)
            fin, vistos = int(r.get_attribute("max")), {}
            for hora in (0, fin // 2, fin, 0, fin):
                r.evaluate("(i, v) => { i.value = v; i.dispatchEvent(new Event('input', {bubbles: true})); }", str(hora))
                p.wait_for_timeout(300)
                e = p.evaluate(LEE, [raiz, f"#gw-{modo}"])
                cambian = {g["id"]: (g["banda"], g["color"]) for g in e["grupos"] if g["banda"]}
                assert all(g["n"] == 1 and g["visible"] for g in e["grupos"] if g["banda"]), "cada pozo que cambia se ve por separado"
                assert all(color == ESCALA[banda] for banda, color in cambian.values()), cambian
                for g in e["grupos"]:
                    if not g["banda"]:      # sin cambio: siempre dentro de los verdes, nunca gris
                        rojo, verde, azul = map(int, re.findall(r"\d+", g["color"])[:3])
                        assert verde > rojo and verde > azul, g
                assert (len(cambian), sum(b == 3 for b, _ in cambian.values())) == recuento(e["frase"]), (e["frase"], cambian)
                assert vistos.setdefault(hora, cambian) == cambian, "a la misma hora, los mismos colores"
                assert p.evaluate("document.documentElement.scrollWidth") <= ancho
            assert not vistos[0] and vistos[fin], "todo parte en verde y al final hay pozos que cambian"
            p.locator(f"#{raiz} .gw-dots .gw-highlight").first.evaluate("e => e.dispatchEvent(new MouseEvent('click', {bubbles: true}))")
            assert p.locator("#gw-w").input_value() in vistos[fin]
            p.keyboard.press("Escape")
            print("OK", ancho, modo, f"{len(vistos[fin])} pozos cambian al final", flush=True)
        assert not errores, errores
        p.close()
    nav.close()
