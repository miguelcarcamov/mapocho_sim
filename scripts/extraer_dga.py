"""Extrae de la base nacional DGA las estaciones del Mapocho alto y del trayecto al mar.

    uv run python scripts/extraer_dga.py ~/Downloads/calidad_agua_historico.zip

Acepta el .zip descargado de https://mapas2.mop.gob.cl/ o el .txt ya
descomprimido. Escribe data/dga_mapocho_alto.csv (filas originales, sin
cambios) y data/dga_mapocho_alto.meta.json (hash del archivo de origen,
fecha de extracción y conteos) para poder rastrear la versión usada.
"""
import hashlib, json, sys, tempfile, zipfile
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from riosim.dga import filtra

RAIZ = Path(__file__).resolve().parents[1]
# 05720 Molina, 05721 San Francisco / Yerba Loca / Plomo / Manzanito,
# 05722 Mapocho alto y Arrayán, 05730060 Mapocho después de junta Hualtatas.
# Hacia el mar (fondo de la extensión al mar): Mapocho después del Estero Colina y del
# Zanjón de la Aguada, Maipo en Naltahua (antes del Mapocho), después del Cholqui y en
# Cabimbao, y Estero Puangue en ruta 78.
PREFIJOS = ("05720", "05721", "05722", "05730060",
            "05730058", "05737020", "05717005", "05740010", "05746001", "05748001")


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def main(origen):
    origen = Path(origen).expanduser()
    meta = dict(fuente="DGA, base nacional de calidad de aguas (Red Hidrométrica)",
                url="https://mapas2.mop.gob.cl/", archivo=origen.name, sha256_archivo=sha256(origen),
                prefijos_estacion=list(PREFIJOS), extraido=date.today().isoformat())
    with tempfile.TemporaryDirectory() as tmp:
        txt = origen
        if origen.suffix == ".zip":
            with zipfile.ZipFile(origen) as z:
                nombre = next(n for n in z.namelist() if n.endswith(".txt"))
                txt = Path(z.extract(nombre, tmp))
        meta["sha256_txt"] = sha256(txt)
        out = RAIZ / "data" / "dga_mapocho_alto.csv"
        n, k, fmax = filtra(txt, PREFIJOS, out)
    meta.update(filas_base=n, filas_extraidas=k, ultima_fecha_base=fmax.isoformat(), sha256_extracto=sha256(out))
    (RAIZ / "data" / "dga_mapocho_alto.meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n")
    print(f"{k} de {n} filas -> {out.relative_to(RAIZ)}; última fecha en la base: {fmax}")


if __name__ == "__main__":
    main(sys.argv[1])
