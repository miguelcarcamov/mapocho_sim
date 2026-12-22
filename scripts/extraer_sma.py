"""Consolida las planillas de monitoreo del SNIFA (formato SMA) en un CSV.

    uv run python scripts/bajar_sma.py           # baja los documentos a data/sma/descargas/
    uv run python scripts/extraer_sma.py         # -> data/sma/mediciones.csv, descargas.csv, puntos.json

Lee las planillas dentro de los adjuntos (zip/rar, también anidados) sin escribirlas a disco.
Una medición se identifica por (punto, fecha, hora, parámetro, grupo). Si varios reportes traen
la misma medición con el mismo valor se guarda una vez, con el primer documento que la trajo;
si traen valores distintos se guardan todas y se marcan como 'conflicto'.
De los balances diarios se guarda la serie de caudal de descarga al río San Francisco de cada
reporte (cada reporte puede revisar los días anteriores).
"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import subprocess
import sys
import tempfile
import zipfile
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ))
from riosim import sma  # noqa: E402

DESC = RAIZ / "data" / "sma" / "descargas"
OUT = RAIZ / "data" / "sma"


def planillas(archivo: Path):
    """Itera (ruta interna, bytes) de cada .xlsx dentro de un zip/rar (recursivo)."""
    datos = archivo.read_bytes()
    if datos[:4] == b"PK\x03\x04":
        with zipfile.ZipFile(io.BytesIO(datos)) as z:
            for n in z.namelist():
                b = z.read(n) if not n.endswith("/") else b""
                if n.lower().endswith(".xlsx"):
                    yield n, b
                elif n.lower().endswith((".zip", ".rar")):
                    with tempfile.TemporaryDirectory() as t:
                        p = Path(t) / Path(n).name
                        p.write_bytes(b)
                        for nn, bb in planillas(p):
                            yield f"{n}/{nn}", bb
    elif datos[:4] == b"Rar!":
        with tempfile.TemporaryDirectory() as t:
            subprocess.run(["bsdtar", "-xf", str(archivo), "-C", t], check=True)
            for p in sorted(Path(t).rglob("*.xlsx")):
                yield str(p.relative_to(t)), p.read_bytes()


def main() -> None:
    indice = json.loads((OUT / "documentos.json").read_text())
    docs = {d["n"]: d for d in indice["documentos"]}
    filas = defaultdict(list)          # clave -> [(valor, ind, doc, ...)]
    puntos, descargas = {}, []
    for arch in sorted(DESC.iterdir()):
        n = int(arch.name[:2])
        for interno, b in planillas(arch):
            with tempfile.NamedTemporaryFile(suffix=".xlsx") as t:
                t.write(b); t.flush()
                p = Path(t.name)
                if sma.es_planilla_sma(p):
                    meds, pts = sma.lee(p)
                    puntos.update(pts)
                    for m in meds:
                        filas[(m.punto, m.fecha, m.hora, m.parametro, m.grupo)].append((m, n, interno))
                for d in sma.lee_destinos(p):
                    descargas.append(dict(d, documento=n, fecha_reporte=docs[n]["fecha"], archivo=Path(interno).name))
    # sin hora: si existe la misma medición con hora y mismo valor ese día, sobra
    con_hora = defaultdict(set)
    for (pu, f, h, pa, g), v in filas.items():
        if h:
            con_hora[(pu, f, pa, g)] |= {(m.valor, m.indicador) for m, _, _ in v}
    salida, n_conf = [], 0
    for (pu, f, h, pa, g), v in sorted(filas.items()):
        if not h and {(m.valor, m.indicador) for m, _, _ in v} <= con_hora.get((pu, f, pa, g), set()):
            continue
        distintos = {}
        for m, n, interno in sorted(v, key=lambda x: x[1]):
            distintos.setdefault((m.valor, m.indicador), (m, n, interno))
        conflicto = len(distintos) > 1
        n_conf += conflicto
        for m, n, interno in distintos.values():
            salida.append(dict(punto=pu, fecha=f, hora=h, parametro=pa, nombre=m.nombre, grupo=g,
                               valor=m.valor, indicador=m.indicador, unidad=m.unidad, informe=m.informe,
                               documento=n, archivo=Path(interno).name, conflicto=int(conflicto)))
    with open(OUT / "mediciones.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(salida[0]))
        w.writeheader(); w.writerows(salida)
    with open(OUT / "descargas.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(descargas[0]))
        w.writeheader(); w.writerows(sorted(descargas, key=lambda d: (d["documento"], d["inicio"])))
    (OUT / "puntos.json").write_text(json.dumps(puntos, ensure_ascii=False, indent=1, sort_keys=True) + "\n")
    h = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
    print(f"{len(salida)} mediciones ({n_conf} claves con valores distintos entre reportes), "
          f"{len(puntos)} puntos, {len(descargas)} filas de descarga; sha256 mediciones {h(OUT / 'mediciones.csv')[:12]}")


if __name__ == "__main__":
    main()
