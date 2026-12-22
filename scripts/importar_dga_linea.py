"""Importa la serie en línea (cada 30 min) de la estación DGA Río Mapocho en Los Almendros.

    uv run python scripts/importar_dga_linea.py datos_dga_mapocho.xlsx

Fuente: Dirección General de Aguas, Sistema Hidrométrico en Línea
(https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm), estación 05722002-3.
El archivo de entrada es la recopilación diaria publicada por Minería Transparente
(https://mineriatransparente.cl/data/los-bronces/dga/datos_dga_mapocho.xlsx), que reúne las
descargas originales de la DGA; se verificó que coincide valor a valor con esas descargas
(repositorio github.com/estepaLabs/mineriatransparente, carpeta data/los-bronces/dga/originales).
La DGA advierte que los datos en línea son preliminares hasta su validación.

Escribe data/dga_linea/los_almendros.csv y .meta.json (hash de la entrada, conteos, fuente).
"""
import csv
import hashlib
import json
import sys
from pathlib import Path

import openpyxl

RAIZ = Path(__file__).resolve().parents[1]
SALIDA = RAIZ / "data" / "dga_linea"
COLS = [("fecha_hora", 0), ("temp_c", 1), ("q_m3s", 2), ("pp_mm", 3), ("ce_uScm", 4), ("ph", 5), ("turbiedad_ntu", 6)]


def main(origen):
    origen = Path(origen)
    wb = openpyxl.load_workbook(origen, read_only=True)
    filas = list(wb["Mediciones"].iter_rows(values_only=True))
    enc = filas[0]
    if not (str(enc[0]).startswith("Fecha") and "Caudal" in str(enc[2]) and "Conductividad" in str(enc[4]) and str(enc[5]) == "pH"):
        raise SystemExit(f"encabezado inesperado: {enc}")
    acerca = {str(r[0]): r[1] for r in wb["Acerca de"].iter_rows(values_only=True) if r[0]}
    if "05722002" not in str(acerca.get("Estación", "")):
        raise SystemExit(f"la planilla no es de la estación 05722002: {acerca.get('Estación')}")
    SALIDA.mkdir(parents=True, exist_ok=True)
    out = SALIDA / "los_almendros.csv"
    n = 0
    with open(out, "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow([c for c, _ in COLS])
        for r in filas[1:]:
            if r[0] is None:
                continue
            w.writerow([r[0].strftime("%Y-%m-%dT%H:%M")] + ["" if r[j] is None else r[j] for _, j in COLS[1:]])
            n += 1
    meta = dict(estacion="Río Mapocho en Los Almendros", codigo_bna="05722002-3",
                fuente="DGA, Sistema Hidrométrico en Línea (datos preliminares)",
                url_dga="https://snia.mop.gob.cl/dgasat/pages/dgasat_main/dgasat_main.htm",
                recopilacion="Minería Transparente, https://mineriatransparente.cl/data/los-bronces/dga/datos_dga_mapocho.xlsx",
                verificacion="coincide valor a valor con las descargas originales DGA del 14 al 21-12-2026 publicadas en github.com/estepaLabs/mineriatransparente",
                archivo=origen.name, sha256_archivo=hashlib.sha256(origen.read_bytes()).hexdigest(),
                filas=n, desde=str(acerca.get("Primera medición")), hasta=str(acerca.get("Última medición")),
                sha256_csv=hashlib.sha256(out.read_bytes()).hexdigest())
    (SALIDA / "los_almendros.meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n")
    print(f"{n} filas -> {out.relative_to(RAIZ)}")


if __name__ == "__main__":
    main(sys.argv[1])
