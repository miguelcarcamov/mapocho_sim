"""Mapa base de la cuenca: relieve sombreado con el agua, el verde, las ciudades y los caminos encima.

El mapa de la página dibujaba el río sobre las teselas planas de OpenStreetMap: no se veía que el
derrame parte a 3.500 m en la cordillera y baja 217 km hasta el mar, y cada lector le pedía las
teselas a un tercero. Aquí se arma una sola imagen, una vez, y queda guardada en el repositorio:

  1. el relieve se calcula desde las Terrain Tiles de Mapzen (elevación de la NASA, el USGS y la
     NOAA, en el registro de datos abiertos de AWS);
  2. encima se dibujan el agua, los bosques y pastizales, las manchas urbanas y los caminos, que se
     leen de las teselas vectoriales de OpenFreeMap (esquema OpenMapTiles, datos de OpenStreetMap).

Hacerlo así tiene tres razones: el navegador de quien lee la página no consulta a ningún tercero,
el resultado es reproducible y queda fechado como el resto de los datos, y el mapa funciona sin
conexión. Los colores son apagados a propósito: el mapa es el soporte, el dato es el río.

    uv run --group mapa python scripts/mapa_base.py           # baja las teselas y escribe la imagen
    uv run --group mapa python scripts/mapa_base.py --local   # rehace la imagen con lo ya bajado

Escribe:
  web/mapa_base.webp         imagen en Web Mercator, lista para ponerla bajo el trazado
  data/relieve/mapa_base.json  recuadro, zoom, fuentes y hash de la imagen
Deja las teselas originales en data/relieve/teselas/ y data/relieve/vectores/ (no se publican).

Fuentes y licencias:
  Terrain Tiles  https://registry.opendata.aws/terrain-tiles/  dominio público / sin restricciones
  OpenFreeMap    https://openfreemap.org  © OpenMapTiles, datos © colaboradores de OpenStreetMap (ODbL)
"""
import argparse
import hashlib
import json
import math
import sys
import time
import urllib.request
from datetime import date
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
DIR = RAIZ / "data/relieve"
TESELAS, VECTORES = DIR / "teselas", DIR / "vectores"
SALIDA = RAIZ / "web/mapa_base.webp"
URL_DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
URL_TJ = "https://tiles.openfreemap.org/planet"
UA = "riosim (mapa base para una simulacion de rios, uso no comercial)"

# Dos mapas: el de la cuenca, que es el que se usa, y el de Chile entero para el minimapa de
# ubicación y para el botón que aleja. Así la página no necesita teselas de nadie en ninguna vista.
MAPAS = {
    # desde la mina y el estero San Francisco hasta la desembocadura del Maipo, con margen
    "cuenca": dict(oeste=-71.72, este=-70.22, sur=-33.98, norte=-33.03, zoom=12, ancho=4400,
                   salida="web/mapa_base.webp"),
    "chile":  dict(oeste=-76.6, este=-65.9, sur=-56.3, norte=-17.3, zoom=7, ancho=1100,
                   salida="web/mapa_chile.webp"),
}
AZIMUT, ALTURA = 315.0, 45.0      # luz desde el noroeste, la convención cartográfica
EXAGERACION = 1.35
SS = 2                     # se dibujan los vectores al doble y se reduce: así las líneas quedan suaves

# Tintes por altura (m, RGB).
TINTES = [(-50, (176, 196, 208)), (0, (176, 196, 208)), (1, (232, 234, 221)), (400, (224, 227, 209)),
          (900, (219, 214, 193)), (1800, (211, 199, 178)), (2800, (203, 191, 182)),
          (3500, (208, 203, 202)), (4300, (234, 234, 236)), (5200, (247, 247, 249))]

# Relleno de superficies: capa del esquema OpenMapTiles -> (clases, color RGBA)
AREAS = [
    ("landcover", {"wood", "forest"}, (142, 166, 128, 52)),
    ("landcover", {"grass", "grassland", "meadow"}, (180, 194, 155, 26)),
    ("landcover", {"farmland"}, (208, 208, 175, 30)),
    ("park", None, (150, 180, 140, 50)),
    ("landuse", {"residential", "suburb", "neighbourhood", "quarter"}, (198, 193, 188, 130)),
    ("landuse", {"industrial", "commercial", "retail"}, (196, 190, 190, 120)),
    ("water", None, (150, 182, 206, 235)),
]
# Caminos: clase -> (ancho en píxeles de la imagen final, color RGBA)
CAMINOS = {"motorway": (1.7, (255, 255, 255, 225)), "trunk": (1.5, (255, 255, 255, 215)),
           "primary": (1.3, (255, 255, 255, 200)), "secondary": (1.0, (255, 255, 255, 170)),
           "tertiary": (0.8, (255, 255, 255, 140)), "minor": (0.6, (255, 255, 255, 110)),
           "service": (0.5, (255, 255, 255, 70)), "rail": (0.7, (170, 165, 160, 120))}
AGUA_LINEA = (150, 182, 206, 200)


def n_tesela(lon, lat, z):
    """Tesela (x, y) de Web Mercator, en coordenadas fraccionarias."""
    x = (lon + 180.0) / 360.0 * 2 ** z
    s = math.sin(math.radians(lat))
    y = (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * 2 ** z
    return x, y


def bajar(url, destino, espera=0.05):
    if destino.exists():
        return destino
    destino.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            datos = r.read()
    except urllib.error.HTTPError as e:
        if e.code in (204, 404):      # tesela vacía: el servidor no la tiene porque no hay nada
            destino.write_bytes(b"")
            return destino
        raise
    destino.write_bytes(datos)
    time.sleep(espera)
    return destino


def mosaico(z, x0, x1, y0, y1, local):
    """Altura en metros de todas las teselas del recuadro, como una sola matriz."""
    from PIL import Image
    h = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), dtype=np.float32)
    n = (x1 - x0 + 1) * (y1 - y0 + 1)
    for i, x in enumerate(range(x0, x1 + 1)):
        for j, y in enumerate(range(y0, y1 + 1)):
            f = TESELAS / f"{z}/{x}/{y}.png"
            if not local:
                bajar(URL_DEM.format(z=z, x=x, y=y), f)
            if not f.exists():
                raise SystemExit(f"falta la tesela {f}; corre sin --local")
            t = np.asarray(Image.open(f).convert("RGB"), dtype=np.float32)
            # terrarium: la altura viene repartida en los tres canales
            h[j * 256:(j + 1) * 256, i * 256:(i + 1) * 256] = t[:, :, 0] * 256 + t[:, :, 1] + t[:, :, 2] / 256 - 32768
        print(f"  relieve {(i + 1) * (y1 - y0 + 1)}/{n}", end="\r", flush=True)
    print()
    return h


def sombreado(h, metros_px):
    """Sombreado clásico: pendiente y orientación del terreno contra una luz oblicua.

    `metros_px` puede ser un número o una columna con el valor de cada fila: en Web Mercator la
    escala cambia con la latitud, y en un mapa de Chile entero esa diferencia llega a 1,7 veces."""
    dy, dx = (g / np.asarray(metros_px) for g in np.gradient(h * EXAGERACION))
    pend = np.arctan(np.hypot(dx, dy))
    orient = np.arctan2(-dx, dy)
    cen, az = math.radians(90 - ALTURA), math.radians(AZIMUT)
    s = np.cos(cen) * np.cos(pend) + np.sin(cen) * np.sin(pend) * np.cos(az - orient)
    return np.clip(s, 0, 1)


def tintar(h):
    xs = np.array([t[0] for t in TINTES], dtype=np.float32)
    col = np.array([t[1] for t in TINTES], dtype=np.float32)
    return np.stack([np.interp(h, xs, col[:, i]) for i in range(3)], axis=-1)


def url_vectores():
    """La URL de las teselas vectoriales trae la fecha del planeta: se guarda como procedencia."""
    req = urllib.request.Request(URL_TJ, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        tj = json.loads(r.read())
    return tj["tiles"][0], tj.get("attribution", ""), tj.get("maxzoom", 14)


def vectores(z, x0, x1, y0, y1, ancho, alto, i0, j0, local, plantilla):
    """Dibuja agua, verde, ciudades y caminos sobre un lienzo transparente del tamaño de la imagen."""
    import mapbox_vector_tile
    from PIL import Image, ImageDraw
    lienzo = Image.new("RGBA", (ancho * SS, alto * SS), (0, 0, 0, 0))
    dib = ImageDraw.Draw(lienzo)
    n, hechas = (x1 - x0 + 1) * (y1 - y0 + 1), 0

    def pos(tesela_x, tesela_y, extent):
        """Pasa de coordenadas internas de la tesela a píxeles del lienzo."""
        esc = 256.0 * SS / extent
        return ((tesela_x - x0) * 256 - i0) * SS, ((tesela_y - y0) * 256 - j0) * SS, esc

    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            f = VECTORES / f"{z}/{x}/{y}.pbf"
            if not local:
                bajar(plantilla.format(z=z, x=x, y=y), f)
            hechas += 1
            print(f"  vectores {hechas}/{n}", end="\r", flush=True)
            if not f.exists() or not f.stat().st_size:
                continue
            t = mapbox_vector_tile.decode(f.read_bytes())
            ox, oy, esc = pos(x, y, 4096)

            def puntos(coords, extent):
                e = 256.0 * SS / extent
                return [(ox + cx * e, oy + (extent - cy) * e) for cx, cy in coords]

            for capa, clases, color in AREAS:
                c = t.get(capa)
                if not c:
                    continue
                ext = c.get("extent", 4096)
                for ft in c["features"]:
                    if clases and ft["properties"].get("class") not in clases:
                        continue
                    g = ft["geometry"]
                    anillos = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
                    if g["type"] not in ("Polygon", "MultiPolygon"):
                        continue
                    for poli in anillos:
                        if poli and len(poli[0]) >= 3:
                            dib.polygon(puntos(poli[0], ext), fill=color)
            for capa, color_fijo in (("waterway", AGUA_LINEA), ("transportation", None)):
                c = t.get(capa)
                if not c:
                    continue
                ext = c.get("extent", 4096)
                for ft in c["features"]:
                    cl = ft["properties"].get("class", "")
                    if color_fijo is None:
                        w, color = CAMINOS.get(cl.replace("_construction", ""), (None, None))
                        if w is None:
                            continue
                    else:
                        w, color = (1.1 if cl == "river" else 0.6), color_fijo
                    g = ft["geometry"]
                    lineas = [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]
                    if g["type"] not in ("LineString", "MultiLineString"):
                        continue
                    for ln in lineas:
                        if len(ln) >= 2:
                            dib.line(puntos(ln, ext), fill=color, width=max(1, round(w * SS)), joint="curve")
    print()
    return lienzo.resize((ancho, alto), Image.LANCZOS)


def armar(nombre, cfg, a):
    from PIL import Image
    OESTE, ESTE, SUR, NORTE = cfg["oeste"], cfg["este"], cfg["sur"], cfg["norte"]
    ANCHO_MAX, SALIDA = cfg["ancho"], RAIZ / cfg["salida"]
    z = cfg["zoom"]
    print(f"--- {nombre}")
    fx0, fy0 = n_tesela(OESTE, NORTE, z)
    fx1, fy1 = n_tesela(ESTE, SUR, z)
    x0, y0, x1, y1 = int(fx0), int(fy0), int(fx1), int(fy1)
    print(f"zoom {z}: {(x1 - x0 + 1) * (y1 - y0 + 1)} teselas ({x1 - x0 + 1} x {y1 - y0 + 1})")
    h = mosaico(z, x0, x1, y0, y1, a.local)

    # recorte exacto al recuadro pedido, en píxeles del mosaico
    i0, i1 = int(round((fx0 - x0) * 256)), int(round((fx1 - x0) * 256))
    j0, j1 = int(round((fy0 - y0) * 256)), int(round((fy1 - y0) * 256))
    h = h[j0:j1, i0:i1]
    alto, ancho = h.shape
    # escala real de cada fila: la latitud del píxel, deshaciendo la proyección
    filas = (j0 + np.arange(alto) + 0.5) / 256.0 + y0
    lats = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * filas / 2 ** z))))
    metros_fila = (156543.03392 * np.cos(np.radians(lats)) / 2 ** z)[:, None]
    metros_px = float(156543.03392 * math.cos(math.radians((NORTE + SUR) / 2)) / 2 ** z)
    print(f"imagen {ancho} x {alto} px, {metros_px:.1f} m/px al centro; alturas {h.min():.0f} a {h.max():.0f} m")

    s = sombreado(h, metros_fila)
    luz = (0.50 + 0.50 * s)[:, :, None]
    base = np.clip(tintar(h) * np.where(h[:, :, None] > 0, luz, 1.0), 0, 255).astype(np.uint8)
    im = Image.fromarray(base)

    atrib, plantilla, planeta = "", "", ""
    if not a.sin_vectores:
        plantilla, atrib, maxz = url_vectores()
        planeta = plantilla.split("/planet/")[1].split("/")[0]
        capa = vectores(min(z, maxz), x0, x1, y0, y1, ancho, alto, i0, j0, a.local, plantilla)
        im = Image.alpha_composite(im.convert("RGBA"), capa).convert("RGB")
        # el sombreado se vuelve a aplicar, suave, para que los rellenos no aplanen el relieve
        arr = np.asarray(im, dtype=np.float32) * (0.84 + 0.16 * s)[:, :, None] / 0.92
        im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

    if im.width > ANCHO_MAX:
        im = im.resize((ANCHO_MAX, round(im.height * ANCHO_MAX / im.width)), Image.LANCZOS)
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    im.save(SALIDA, "WEBP", quality=78, method=6)

    meta = dict(
        relieve=dict(fuente="Terrain Tiles (Mapzen) en el registro de datos abiertos de AWS; elevación de SRTM "
                            "(NASA), 3DEP (USGS), ETOPO1 y GMTED (NOAA/USGS)",
                     url="https://registry.opendata.aws/terrain-tiles/",
                     licencia="dominio público / sin restricciones de uso"),
        vectores=dict(fuente="OpenFreeMap (esquema OpenMapTiles), datos de OpenStreetMap", url="https://openfreemap.org",
                      licencia="datos © colaboradores de OpenStreetMap, ODbL", planeta=planeta, atribucion=atrib),
        bajado=date.today().isoformat(), zoom=z,
        recuadro=dict(oeste=OESTE, este=ESTE, sur=SUR, norte=NORTE),
        px=[im.width, im.height], metros_px=round(metros_px, 2),
        azimut=AZIMUT, altura_luz=ALTURA, exageracion=EXAGERACION,
        archivo=cfg["salida"], sha256=hashlib.sha256(SALIDA.read_bytes()).hexdigest(),
        kb=round(SALIDA.stat().st_size / 1024))
    print(f"{SALIDA} ({meta['kb']} KB, {im.width} x {im.height})")
    return meta


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--local", action="store_true", help="no bajar nada: usar las teselas guardadas")
    ap.add_argument("--mapa", choices=sorted(MAPAS), action="append", help="solo uno (por defecto, los dos)")
    ap.add_argument("--sin-vectores", action="store_true", help="solo el relieve, para probar")
    a = ap.parse_args()
    try:
        import PIL      # noqa: F401
    except ImportError:
        raise SystemExit("falta Pillow: corre con  uv run --group mapa python scripts/mapa_base.py")
    DIR.mkdir(parents=True, exist_ok=True)
    f = DIR / "mapa_base.json"
    meta = json.loads(f.read_text()) if f.exists() else {}
    for nombre in (a.mapa or sorted(MAPAS)):
        meta[nombre] = armar(nombre, MAPAS[nombre], a)
    f.write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    sys.exit(main())
