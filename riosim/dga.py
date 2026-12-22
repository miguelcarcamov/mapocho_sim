"""Lectura de la base nacional de calidad de aguas de la DGA.

Archivo `calidad_agua_historico.txt` descargado de https://mapas2.mop.gob.cl/
(Red Hidrométrica DGA): CSV UTF-8, una fila por medición, con columnas

    ESTACIÓN, COD. ESTACIÓN, ..., PARAMETRO, COD. PARAMETRO, ...,
    FECHA MEDICION (dd-mm-aaaa), HORA MEDICION, VALOR, CALIDAD, UNIDAD,
    LATITUD, LONGITUD (gggmmss, sin signo), ALTITUD, AguProfundidad

Algunas filas traen PARAMETRO vacío y solo el código; por eso el mapeo se hace
por COD. PARAMETRO (ver riosim.calidad.CODIGOS_DGA).
"""
import csv
from datetime import datetime

from .calidad import atipicos, CODIGOS_DGA, Medicion, control


def gms(x):
    """332214 -> 33.3706 (grados decimales, positivo)."""
    x = int(round(float(x)))
    g, resto = divmod(x, 10000)
    m, s = divmod(resto, 100)
    return g + m / 60 + s / 3600


def codigo(cod_estacion):
    return cod_estacion.strip().split("-")[0]


def filtra(path_txt, prefijos, path_out):
    """Copia a `path_out` las filas cuyas estaciones empiezan con `prefijos`.
    Devuelve (filas leídas, filas copiadas, fecha máxima de toda la base)."""
    n = k = 0
    fmax = None
    with open(path_txt, encoding="utf-8", newline="") as f, open(path_out, "w", encoding="utf-8", newline="") as g:
        r, w = csv.reader(f), csv.writer(g, lineterminator="\n")
        w.writerow(next(r))
        for row in r:
            n += 1
            try:
                d = datetime.strptime(row[10].strip(), "%d-%m-%Y").date()
                fmax = d if fmax is None or d > fmax else fmax
            except (ValueError, IndexError):
                pass
            if codigo(row[1]).startswith(prefijos):
                w.writerow(row)
                k += 1
    return n, k, fmax


def lee(path_csv):
    """Lee el subconjunto: devuelve (mediciones de parámetros conocidos, estaciones)."""
    meds, est = [], {}
    with open(path_csv, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            c = codigo(r["COD. ESTACIÓN"])
            if c not in est:
                est[c] = dict(codigo=c, nombre=r["ESTACIÓN"].strip(),
                              lat=-gms(r["LATITUD"]), lon=-gms(r["LONGITUD"]),
                              z=float(r["ALTITUD"]) if r["ALTITUD"].strip() else None)
            p = CODIGOS_DGA.get(r["COD. PARAMETRO"].strip())
            if p is None:
                continue
            try:
                valor = float(r["VALOR"])
            except ValueError:
                continue
            m = Medicion(codigo=c, fecha=datetime.strptime(r["FECHA MEDICION"].strip(), "%d-%m-%Y").date(),
                         parametro=p[0], fraccion=p[1], valor=valor, unidad=r["UNIDAD"].strip(),
                         indicador=r["CALIDAD"].strip(), fuente="DGA base nacional")
            meds.append(control(m))
    atipicos(meds)
    meds.sort(key=lambda m: (m.codigo, m.parametro, m.fecha))
    return meds, est
