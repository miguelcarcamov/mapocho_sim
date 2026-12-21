"""Importador de reportes XLS de calidad de aguas del BNA (DGA).

Formato del reporte "Parámetros Físico-Químicos (Mensual)" (Generar XLS):
- una hoja por estación;
- encabezado con 'Código BNA:', coordenadas, cuenca y subcuenca;
- bloques de hasta 5 parámetros. En cada bloque, la fila con 'FECHA :' trae
  las unidades; dos filas arriba están los nombres y una fila arriba el
  método. Debajo vienen las mediciones: fecha (serial Excel) en la columna 1,
  hora en la 2, profundidad en la 3 y luego pares (valor, indicador). El
  indicador '<' marca un valor bajo el límite de detección: se conserva como
  dato censurado, no se descarta.

    uv run python -m riosim.bna data/bna/*.xls > data/calidad_bna.csv
"""
import csv
import re
import sys
import unicodedata
from datetime import datetime, timedelta

import xlrd

# Nombre del parámetro en el BNA (normalizado) -> (parámetro canónico, fracción)
# Se revisa por expresión regular para tolerar variantes de método.
CANONICOS = [
    (r"^PH\b", "ph", None),
    (r"^MANGANESO DISUELTO", "mn", "disuelto"),
    (r"^MANGANESO", "mn", "total"),
    (r"^COBRE DISUELTO", "cu", "disuelto"),
    (r"^COBRE", "cu", "total"),
    (r"^SULFATO", "so4", None),
    (r"^ALCALINIDAD", "alcalinidad", None),
    (r"^BICARBONATO", "bicarbonato", None),
    (r"^TEMPERATURA", "temperatura", None),
    (r"^CONDUCTIVIDAD", "conductividad", None),
]


def _norm(s):
    s = unicodedata.normalize("NFKD", str(s)).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", s).strip().upper()


def canonico(nombre):
    n = _norm(nombre)
    for patron, canon, fraccion in CANONICOS:
        if re.search(patron, n):
            return canon, fraccion
    return None, None


def _fecha(serial, datemode):
    return xlrd.xldate_as_datetime(serial, datemode).date()


def _cabecera(sh):
    """Código BNA y nombre de la estación desde el encabezado de la hoja."""
    info = {"nombre": sh.name}
    for r in range(min(15, sh.nrows)):
        fila = [str(v).strip() for v in sh.row_values(r)]
        for i, v in enumerate(fila):
            if v.startswith("Código BNA") or v.startswith("Codigo BNA"):
                info["codigo"] = next(x for x in fila[i + 1:] if x).split("-")[0]
            elif v.startswith("Estación:") or v.startswith("Estacion:"):
                info["nombre"] = next((x for x in fila[i + 1:] if x), sh.name)
    return info


def lee_xls(path):
    """Devuelve filas en formato largo: una por medición."""
    wb = xlrd.open_workbook(path)
    filas = []
    for sh in wb.sheets():
        est = _cabecera(sh)
        if "codigo" not in est:
            raise ValueError(f"{path} [{sh.name}]: no encontré 'Código BNA' en el encabezado")
        r = 0
        while r < sh.nrows:
            if str(sh.cell_value(r, 1)).strip() == "FECHA :":
                nombres, metodos, unidades = sh.row_values(r - 2), sh.row_values(r - 1), sh.row_values(r)
                cols = [c for c in range(4, sh.ncols, 2) if str(nombres[c]).strip()]
                k = r + 1
                while k < sh.nrows and sh.cell_type(k, 1) in (xlrd.XL_CELL_NUMBER, xlrd.XL_CELL_DATE):
                    f = _fecha(sh.cell_value(k, 1), wb.datemode)
                    for c in cols:
                        v = sh.cell_value(k, c)
                        if v in ("", None):
                            continue
                        ind = str(sh.cell_value(k, c + 1)).strip() if c + 1 < sh.ncols else ""
                        canon, fraccion = canonico(nombres[c])
                        filas.append(dict(
                            codigo_estacion=est["codigo"], estacion=est["nombre"], fecha=f.isoformat(),
                            parametro_bna=str(nombres[c]).strip(), metodo=str(metodos[c]).strip(),
                            parametro=canon or "", fraccion=fraccion or "",
                            valor=float(v), unidad=str(unidades[c]).strip(),
                            censurado="<" if ind == "<" else "", indicador=ind, archivo=str(path)))
                    k += 1
                r = k
            else:
                r += 1
    return filas


CAMPOS = ["codigo_estacion", "estacion", "fecha", "parametro", "fraccion", "valor", "unidad",
          "censurado", "indicador", "parametro_bna", "metodo", "archivo"]


def main(paths):
    filas = []
    for p in paths:
        filas += lee_xls(p)
    # quitar duplicados exactos (las ventanas de descarga pueden solaparse)
    vistas, unicas = set(), []
    for f in filas:
        k = (f["codigo_estacion"], f["fecha"], f["parametro_bna"], f["valor"], f["indicador"])
        if k not in vistas:
            vistas.add(k)
            unicas.append(f)
    unicas.sort(key=lambda f: (f["codigo_estacion"], f["parametro_bna"], f["fecha"]))
    w = csv.DictWriter(sys.stdout, fieldnames=CAMPOS, extrasaction="ignore", lineterminator="\n")
    w.writeheader()
    w.writerows(unicas)
    print(f"{len(unicas)} mediciones de {len(paths)} archivo(s)", file=sys.stderr)


if __name__ == "__main__":
    main(sys.argv[1:])
