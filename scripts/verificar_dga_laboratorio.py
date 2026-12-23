"""Comprueba las tablas de data/dga_laboratorio contra los informes de la DGA.

1. Cada PDF guardado tiene el sha256 que registra meta.json.
2. Con --red, cada PDF se vuelve a bajar del sitio de la DGA y se compara byte a byte.
3. Cada resultado de muestras.csv y parametros.csv aparece en el texto de su informe
   (pdftotext -layout, de poppler), y también la hora de cada muestra.

No corre en la integración continua porque necesita pdftotext. Uso:
    python scripts/verificar_dga_laboratorio.py [--red]
"""
from __future__ import annotations

import csv
import hashlib
import json
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
D = RAIZ / "data/dga_laboratorio"


def texto(pdf: Path) -> str:
    return subprocess.run(["pdftotext", "-layout", str(pdf), "-"], capture_output=True, text=True, check=True).stdout


def main(red: bool = False) -> int:
    meta = json.loads((D / "meta.json").read_text(encoding="utf-8"))
    malos = 0
    txt = {}
    for inf, m in meta["informes"].items():
        pdf = D / m["archivo"]
        h = hashlib.sha256(pdf.read_bytes()).hexdigest()
        if h != m["sha256"]:
            print(f"{inf}: el PDF guardado no tiene el sha256 registrado"); malos += 1
        if red:
            with urllib.request.urlopen(m["url"], timeout=60) as r:
                if hashlib.sha256(r.read()).hexdigest() != h:
                    print(f"{inf}: el PDF del sitio de la DGA cambió"); malos += 1
        txt[inf] = texto(pdf)
    n = 0
    def esta(inf, v):
        t = txt[inf]
        return v in t or v.replace(" ", "") in t.replace(" ", "")
    for r in csv.DictReader(open(D / "muestras.csv", encoding="utf-8")):
        for k in ("mn", "mn_dis", "cu", "cu_dis", "so4", "ph"):
            n += 1
            if not esta(r["informe"], r[k]):
                print(f"{r['informe']} {r['lugar'][:40]} {k}={r[k]}: no está en el informe"); malos += 1
        h = r["hora"]
        if not (esta(r["informe"], h) or esta(r["informe"], h.lstrip("0"))):
            print(f"{r['informe']} {r['lugar'][:40]}: la hora {h} no está en el informe"); malos += 1
    for r in csv.DictReader(open(D / "parametros.csv", encoding="utf-8")):
        n += 1
        if r["resultado"] and not esta(r["informe"], r["resultado"]):
            print(f"{r['informe']} {r['parametro']}={r['resultado']}: no está en el informe"); malos += 1
    print(f"{len(meta['informes'])} informes, {n} valores revisados, {malos} problemas")
    return 1 if malos else 0


if __name__ == "__main__":
    if not shutil.which("pdftotext"):
        sys.exit("falta pdftotext (poppler-utils)")
    sys.exit(main("--red" in sys.argv))
