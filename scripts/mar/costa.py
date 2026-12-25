"""Línea de costa del mapa del mar (#63): el continente dentro del recuadro de la imagen de fondo del panel.

Fuente: GSHHG (Wessel y Smith, LGPL), resolución completa, nivel 1, la misma familia de costa que usa OpenDrift.
cartopy la baja de NOAA la primera vez. Se guarda simplificada (~150 m) en data/mar/costa.json; el panel la usa
para recortar la pluma y dibujar la costa.

    micromamba run -n mapocho_mar python scripts/mar/costa.py
"""
import json
from pathlib import Path

import cartopy.io.shapereader as shp
from shapely.geometry import box

RAIZ = Path(__file__).resolve().parents[2]
RECUADRO = (-74.53125, -36.59789, -68.90625, -28.30438)   # lon0, lat0, lon1, lat1 de assets/litoral.webp
TOLERANCIA = 0.0015                                         # grados


def main():
    caja = box(*RECUADRO)
    partes = []
    for g in shp.Reader(shp.gshhs("f", 1)).geometries():
        if g.intersects(caja):
            x = g.intersection(caja)
            partes += list(getattr(x, "geoms", [x]))
    tierra = max((p for p in partes if p.geom_type == "Polygon"), key=lambda p: p.area)
    anillo = tierra.simplify(TOLERANCIA, preserve_topology=True).exterior
    pts = [[round(x, 5), round(y, 5)] for x, y in anillo.coords]
    sal = RAIZ / "data/mar/costa.json"
    sal.write_text(json.dumps(dict(fuente="GSHHG f, nivel 1 (Wessel y Smith), simplificada a ~150 m",
                                   recuadro=RECUADRO, puntos=pts), separators=(",", ":")) + "\n")
    print(f"costa: {len(pts)} puntos → {sal.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
