# /// script
# requires-python = ">=3.10"
# dependencies = ["playwright>=1.40"]
# ///
"""Descarga semiautomática de reportes de calidad de aguas del BNA (DGA).

    uv run scripts/bajar_bna.py                 # los dos lotes del Mapocho alto
    uv run scripts/bajar_bna.py --lote 1        # solo el primero
    uv run scripts/bajar_bna.py --desde 01/01/1980 --hasta 21/12/2026

Abre un Chromium visible y llena el formulario. La única acción manual es
marcar el reCAPTCHA ("No soy un robot") en cada lote: el script no lo
resuelve ni lo evita. Después elige las estaciones (máx. 10 por reporte),
pone las fechas, pide el reporte y guarda el archivo en data/bna/.

Cada paso deja una copia del HTML en data/bna/_debug/ para poder ajustar el
script si el sitio cambia.
"""
import argparse
import re
import sys
import time
import unicodedata
from datetime import date, datetime, timedelta
from pathlib import Path

from playwright.sync_api import TimeoutError as PWTimeout
from playwright.sync_api import sync_playwright

URL_BASE = "https://snia.mop.gob.cl/BNAConsultas/"
URL_REP = URL_BASE + "reportes"
RAIZ = Path(__file__).resolve().parents[1]
DESTINO = RAIZ / "data" / "bna"
DEBUG = DESTINO / "_debug"

# Lotes de máximo 10 estaciones (límite del BNA), por código BNA.
LOTES = {
    1: {"05722002": "Río Mapocho en Los Almendros",
        "05721016": "Río San Francisco antes junta Estero Yerba Loca",
        "05721002": "Río San Francisco antes Estero Yerba Loca",
        "05721003": "Río San Francisco después Estero Yerba Loca",
        "05721004": "Río San Francisco antes Río Molina",
        "05721008": "Río San Francisco antes tranque de relaves",
        "05721009": "Río San Francisco después tranque de relaves",
        "05721001": "Estero Yerba Loca antes junta San Francisco",
        "05720001": "Río Molina antes junta San Francisco",
        "05722006": "Estero Arrayán en desembocadura"},
    2: {"05730060": "Río Mapocho después junta Estero Hualtatas",
        "05721005": "Río San Francisco antes Río Plomo",
        "05721006": "Río Plomo antes laguna de captación",
        "05721007": "Río Plomo salida laguna de captación",
        "05721018": "Estero Manzanito en puente Manzanito",
        "05722001": "Estero Arrayán en La Montosa"},
}


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", s).strip().upper()


def esperar_ajax(pg, ms=800):
    """RichFaces muestra 'waitPanel' mientras hace ajax."""
    pg.wait_for_timeout(ms)
    try:
        pg.wait_for_load_state("networkidle", timeout=20_000)
    except PWTimeout:
        pass


def volcar(pg, nombre):
    DEBUG.mkdir(parents=True, exist_ok=True)
    (DEBUG / f"{nombre}.html").write_text(pg.content())
    vis = []
    for e in pg.query_selector_all("select, input, button, a"):
        try:
            if not e.is_visible():
                continue
            vis.append("{} id={} type={} value={!r} text={!r}".format(
                e.evaluate("x=>x.tagName"), e.get_attribute("id"), e.get_attribute("type"),
                (e.get_attribute("value") or "")[:40], (e.inner_text() or "")[:60]))
        except Exception:
            pass
    (DEBUG / f"{nombre}.txt").write_text("\n".join(vis))


def preparar_formulario(pg):
    pg.goto(URL_BASE, wait_until="networkidle")
    pg.goto(URL_REP, wait_until="networkidle")
    pg.click("input[id='filtroscirhform:j_idt33']")          # Parámetros Físico-Químicos (Mensual)
    esperar_ajax(pg, 1500)
    pg.select_option("select[id='filtroscirhform:region']", value="13")   # Metropolitana
    esperar_ajax(pg, 2000)
    pg.click("input[id='filtroscirhform:selectBusqForEstacion:0']")       # Cuenca o nombre
    esperar_ajax(pg, 2000)
    pg.select_option("select[id='filtroscirhform:cuenca']", value="7")    # Río Maipo
    esperar_ajax(pg, 2000)
    volcar(pg, "1_formulario")


def esperar_captcha_y_buscar(pg, lote):
    print(f"\n>>> Lote {lote}: marca 'No soy un robot' en la ventana del navegador.")
    print("    El script presiona 'Buscar' solo cuando el captcha queda aceptado.")
    boton = pg.locator("input[id='filtroscirhform:buscar']")
    t0 = time.time()
    while time.time() - t0 < 600:
        if boton.is_enabled():
            # el sitio habilita el botón en el callback del captcha
            token = pg.evaluate("()=>{const t=document.querySelector('[name=g-recaptcha-response]');return t?t.value:''}")
            if token:
                break
        pg.wait_for_timeout(700)
    else:
        sys.exit("No se marcó el captcha en 10 minutos.")
    boton.click()
    esperar_ajax(pg, 3000)
    pg.wait_for_selector("input[type=checkbox]", timeout=120_000)
    volcar(pg, f"2_resultado_lote{lote}")


def elegir_estaciones(pg, codigos):
    """Marca las casillas cuya fila trae estacionCode en `codigos`; desmarca el resto."""
    filas = pg.evaluate("""() => [...document.querySelectorAll('input[type=checkbox]')].map((x, i) => {
        const tr = x.closest('tr'); const a = tr && tr.querySelector('a[onclick*=estacionCode]');
        const m = a && a.getAttribute('onclick').match(/estacionCode\\W+(\\d+)/);
        return {i, codigo: m ? m[1] : null, nombre: a ? a.innerText.trim() : '', marcada: x.checked};
    })""")
    cajas = pg.query_selector_all("input[type=checkbox]")
    elegidas = []
    for f in filas:
        if not f["codigo"]:
            continue
        quiero = f["codigo"] in codigos
        if f["marcada"] != quiero:
            cajas[f["i"]].click()
        if quiero:
            elegidas.append(f["codigo"])
    print(f"    estaciones marcadas ({len(elegidas)}/{len(codigos)}):")
    for c in elegidas:
        print(f"      {c}  {codigos[c]}")
    faltan = sorted(set(codigos) - set(elegidas))
    if faltan:
        print("    ! no aparecen en la lista:", ", ".join(faltan))
    if not elegidas:
        volcar(pg, "estaciones_no_encontradas")
        sys.exit("✘ No marqué ninguna estación; revisa data/bna/_debug/.")
    return elegidas


def poner_fechas(pg, desde, hasta):
    """Asigna las fechas con la API del calendario RichFaces (el campo no acepta tipeo)."""
    for campo, valor in (("fechaDesde", desde), ("fechaHasta", hasta)):
        d, m, y = (int(x) for x in valor.split("/"))
        pg.evaluate("""([id, d, m, y, txt]) => {
            const comp = (window.RichFaces && (RichFaces.component ? RichFaces.component(id) : RichFaces.$(id)));
            if (comp && comp.setValue) { try { comp.setValue(new Date(y, m - 1, d)); } catch (e) {} }
            const inp = document.getElementById(id + 'InputDate');
            if (inp.value !== txt) { inp.value = txt; inp.dispatchEvent(new Event('change', {bubbles: true})); }
            const cur = document.getElementById(id + 'InputCurrentDate');
            if (cur) cur.value = String(m).padStart(2, '0') + '/' + y;
        }""", [f"filtroscirhform:{campo}", d, m, y, valor])
    leidas = [pg.input_value(f"input[id='filtroscirhform:{c}InputDate']") for c in ("fechaDesde", "fechaHasta")]
    print(f"    fechas en el formulario: {leidas[0]} → {leidas[1]}")
    if leidas != [desde, hasta]:
        sys.exit(f"✘ El formulario no tomó las fechas (quería {desde} → {hasta}).")


def ventanas(desde, hasta, anios=10):
    """Parte [desde, hasta] en tramos de menos de `anios` años, de lo más reciente a lo más antiguo."""
    d0, d1 = (datetime.strptime(x, "%d/%m/%Y").date() for x in (desde, hasta))
    out = []
    while d1 >= d0:
        ini = max(date(d1.year - anios, d1.month, d1.day) + timedelta(days=1), d0)
        out.append((ini, d1))
        d1 = ini - timedelta(days=1)
    return out


def aviso_visible(pg):
    """Texto del popup de mensajes del sitio, si está abierto."""
    return pg.evaluate("""() => { const p = document.getElementById('popupInfoMessage');
        const t = document.getElementById('popupInfoMessageText');
        return (p && p.style.visibility !== 'hidden' && t) ? t.innerText.trim() : ''; }""")


def cerrar_aviso(pg):
    pg.evaluate("() => { try { RichFaces.$('popupInfoMessage').hide(); } catch (e) {} }")
    esperar_ajax(pg, 500)


def pedir_reporte(pg, lote, etiqueta=""):
    DESTINO.mkdir(parents=True, exist_ok=True)
    descargas = []
    pg.on("download", descargas.append)
    try:
        print("    pidiendo 'Generar XLS'…")
        pg.click("input[id='filtroscirhform:generarxls']")
        t0 = time.time()
        while time.time() - t0 < 180 and not descargas:
            aviso = aviso_visible(pg)
            if aviso:
                print("    · el sitio responde:", " ".join(aviso.split())[:200])
                cerrar_aviso(pg)
                return False
            pg.wait_for_timeout(500)
        if not descargas:
            volcar(pg, f"3_sin_descarga_lote{lote}{etiqueta}")
            print("    ✘ no llegó la descarga en 3 min (HTML en data/bna/_debug/).")
            return False
        d = descargas[0]
        nombre = f"bna_calidad_lote{lote}{etiqueta}{Path(d.suggested_filename).suffix or '.xls'}"
        d.save_as(DESTINO / nombre)
        print(f"    ✔ guardado data/bna/{nombre}  ({(DESTINO / nombre).stat().st_size // 1024} KB)")
        return True
    finally:
        pg.remove_listener("download", descargas.append)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--lote", type=int, choices=sorted(LOTES), action="append")
    ap.add_argument("--desde", default="01/01/1960")
    ap.add_argument("--hasta", default=date.today().strftime("%d/%m/%Y"))
    ap.add_argument("--prueba", action="store_true", help="baja solo la ventana más reciente del primer lote")
    ap.add_argument("--chromium", default="/usr/bin/chromium", help="ejecutable del navegador")
    a = ap.parse_args()
    lotes = a.lote or sorted(LOTES)
    if a.prueba:
        lotes = lotes[:1]
    with sync_playwright() as p:
        ctx = p.chromium.launch_persistent_context(
            str(DESTINO / ".perfil"), headless=False, executable_path=a.chromium,
            accept_downloads=True, viewport={"width": 1280, "height": 900})
        pg = ctx.pages[0] if ctx.pages else ctx.new_page()
        for lote in lotes:
            preparar_formulario(pg)
            esperar_captcha_y_buscar(pg, lote)
            elegir_estaciones(pg, LOTES[lote])
            volcar(pg, f"2b_marcadas_lote{lote}")
            for d0, d1 in ventanas(a.desde, a.hasta):
                etiqueta = f"_{d0:%Y%m%d}-{d1:%Y%m%d}"
                if list(DESTINO.glob(f"bna_calidad_lote{lote}{etiqueta}.*")):
                    print(f"    ya existe {etiqueta[1:]}, lo salto")
                    continue
                print(f"  ventana {d0:%d/%m/%Y} → {d1:%d/%m/%Y}")
                poner_fechas(pg, f"{d0:%d/%m/%Y}", f"{d1:%d/%m/%Y}")
                pedir_reporte(pg, lote, etiqueta)
                if a.prueba:
                    break
        if aviso_visible(pg):
            cerrar_aviso(pg)
        print("\nListo. Archivos en data/bna/.")
        ctx.close()


if __name__ == "__main__":
    main()
