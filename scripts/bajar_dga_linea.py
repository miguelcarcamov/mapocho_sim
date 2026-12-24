"""Descarga series de estaciones DGA en línea (DGASAT) aguas abajo de Junta Molina.

    uv run python scripts/bajar_dga_linea.py                      # todas las de ESTACIONES
    uv run python scripts/bajar_dga_linea.py cabimbao rinconada   # solo esas

El Sistema Hidrométrico en Línea de la DGA (https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm)
no tiene API: es un formulario que devuelve tablas HTML paginadas con valores instantáneos cada 30 min.
Este script envía el mismo formulario que una persona («Ver Tabla», valores instantáneos, rango de fechas),
recorre las páginas y escribe data/dga_linea/<nombre>.csv y .meta.json (estación, parámetros, consulta,
SHA-256). Pide una página a la vez. La DGA advierte que los datos en línea son preliminares.

Las estaciones de Los Almendros y del San Francisco siguen viniendo de scripts/importar_dga_linea.py.
"""
import csv
import hashlib
import html
import http.cookiejar
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
BASE = "https://snia.mop.gob.cl/dgasat/pages/dgasat_param/"
AGENTE = "riosim (descarga de datos publicos DGA)"
DESDE, HASTA = "20/11/2026", "23/12/2026"
# nombre: (código BNA, nombre DGA, parámetros DGASAT: 12 caudal, 23 conductividad, 24 pH)
ESTACIONES = {
    "arrayan_montosa": ("05722001-5", "Estero Arrayán en La Montosa", ("12",)),
    "colina_peldehue": ("05735001-6", "Río Colina en Peldehue", ("12",)),
    "rinconada_maipu": ("05737029-7", "Río Mapocho en Puente Rinconada de Maipú", ("12",)),
    "puangue_ruta78": ("05746001-6", "Estero Puangue en Ruta 78", ("12",)),
    "maipo_manzano": ("05710001-K", "Río Maipo en El Manzano", ("12", "23", "24")),
    "maipo_cabimbao": ("05748001-7", "Río Maipo en Cabimbao", ("12", "23", "24")),
}


def sesion():
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    op.addheaders = [("User-Agent", AGENTE)]
    op.open(BASE + "dgasat_param.jsp?param=1", timeout=60).read()
    return op


def post(op, url, campos):
    datos = urllib.parse.urlencode(campos, encoding="latin-1").encode()
    r = op.open(urllib.request.Request(BASE + url, datos, headers={"Referer": BASE + "dgasat_param.jsp?param=1"}), timeout=180)
    return r.read().decode("latin-1")


def celdas(fila):
    return [html.unescape(re.sub(r"<[^>]+>|\s+", " ", x)).strip() for x in re.findall(r"<td[^>]*>(.*?)</td>", fila, re.S)]


def bajar(nombre):
    codigo, nombre_dga, quiere = ESTACIONES[nombre]
    op = sesion()
    # 1. elegir la estación: el formulario vuelve con sus parámetros como casillas
    s = post(op, "dgasat_param_1.jsp", [("estacion1", codigo), ("estacion2", "-1"), ("estacion3", "-1"), ("accion", "refresca"),
                                         ("param", "1"), ("tipo", "ANO"), ("UserID", "nobody"), ("EsDL1", "0"), ("EsDL2", "0"), ("EsDL3", "0")])
    form = s[s.find('name="frm_param_estac"'):]
    campos, disponibles = [], []
    for m in re.finditer(r"<input([^>]*)>", form):
        a = m.group(1)
        n, v = re.search(r'name="([^"]+)"', a), re.search(r'value\s*=\s*"([^"]*)"', a)
        if not n:
            continue
        n, v = n.group(1), (v.group(1) if v else "")
        tipo = (re.search(r'type="([^"]+)"', a) or [None, "text"])[1].lower()
        if n == "parametros":
            disponibles.append(v)
            if v.split("_")[1] in quiere:
                campos.append((n, v))
        elif tipo == "radio":
            if (n, v) in (("tiporep", "I"), ("period", "rango")):
                campos.append((n, v))
        elif tipo not in ("button", "submit", "checkbox") and n not in ("fechaInicioTabla", "fechaFinTabla", "accion"):
            campos.append((n, v))
    campos += [("estacion1", codigo), ("estacion2", "-1"), ("estacion3", "-1"), ("fechaInicioTabla", DESDE), ("fechaFinTabla", HASTA), ("accion", "refresca")]
    pedidos = [v for n, v in campos if n == "parametros"]
    if not pedidos:
        raise SystemExit(f"{nombre}: la estación no ofrece {quiere}; tiene {disponibles}")
    # 2. la tabla, página a página
    s = post(op, "dgasat_param_tablas.jsp", campos)
    total = int(re.search(r"Pagina 1 de (\d+)", s).group(1))
    cab = [html.unescape(re.sub(r"<[^>]+>|\s+", " ", x)).strip() for x in re.findall(r"<th[^>]*>(.*?)</th>", s, re.S)][1:]   # sin «Nro.»
    filas = []
    for pag in range(1, total + 1):
        if pag > 1:
            time.sleep(1.0)
            s = op.open(urllib.request.Request(BASE + f"dgasat_param_tablas_instantaneos.jsp?pag={pag}"), timeout=180).read().decode("latin-1")
        for fila in re.findall(r"<tr[^>]*>(.*?)</tr>", s, re.S):
            c = celdas(fila)
            if len(c) >= 3 and c[0].isdigit():
                filas.append(c[1:])
    # 3. CSV con columnas cortas y fecha ISO
    corto = {"Caudal": "q_m3s", "Conductividad": "ce_us_cm", "PH": "ph"}
    cols = ["fecha_hora"] + [next(v for k, v in corto.items() if k in c) for c in cab[1:]]
    destino = RAIZ / "data" / "dga_linea" / f"{nombre}.csv"
    with open(destino, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(cols)
        for f in filas:
            d, h = f[0].split()
            dd, mm, aa = d.split("/")
            w.writerow([f"{aa}-{mm}-{dd}T{h}"] + f[1:])
    meta = dict(estacion=nombre_dga, codigo_bna=codigo,
                fuente="DGA, Sistema Hidrométrico en Línea (datos preliminares)",
                url_dga="https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm",
                consulta=dict(desde=DESDE, hasta=HASTA, tipo="valores instantáneos", parametros=pedidos, fecha=str(date.today())),
                filas=len(filas), con_dato={c: sum(1 for f in filas if f[i + 1]) for i, c in enumerate(cols[1:])},
                sha256_csv=hashlib.sha256(destino.read_bytes()).hexdigest())
    destino.with_suffix(".meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{nombre}: {len(filas)} filas en {total} páginas, con dato {meta['con_dato']}")


if __name__ == "__main__":
    for n in sys.argv[1:] or ESTACIONES:
        bajar(n)
        time.sleep(3)
