"""Prepara lo que el simulador necesita dentro del panel.

El panel de Manuel se arma con un solo index.html que lo lleva todo incrustado. La pestaña del
simulador corre nuestro motor en el navegador, así que necesita dos archivos más en panel/fuentes/:
el motor (web/riosim.js, sin cambios) y los datos que el motor pide.

De web/datos.json (1,5 MB) se copia solo lo que el simulador usa: la red y los episodios. Lo que
queda fuera es sobre todo evento.calibracion (875 KB de bandas por punto), que el panel ya resume
en sus propias tablas. Así la pestaña suma ~300 KB a un index.html que ya pesa 12 MB.

Los dos archivos se generan, no se versionan; los crea este guion antes de panel/generar.py.

    uv run python scripts/panel_datos.py
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
FUENTES = RAIZ / "panel/fuentes"

# Del evento: el modelo calibrado y la descarga real (el episodio «Evento real»), las mediciones
# para dibujarlas sobre la serie, y los textos que acompañan cada cifra.
EVENTO = ["modelo", "descarga", "horas", "km_nodo", "puntos", "mediciones", "t0",
          "nota_mar", "nota_acidez", "nota_rmla", "base", "fondos"]
RAIZ_CLAVES = ["modelo", "presets", "umbrales", "nodo_descarga", "medidos", "referencias",
               "nodos", "version"]


def main() -> None:
    d = json.loads((RAIZ / "web/datos.json").read_text())
    sim = {k: d[k] for k in RAIZ_CLAVES if k in d}
    sim["evento"] = {k: d["evento"][k] for k in EVENTO if k in d["evento"]}

    texto = "window.__RIOSIM = " + json.dumps(sim, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (FUENTES / "datos_riosim.js").write_text(texto, encoding="utf-8")
    (FUENTES / "riosim.js").write_text((RAIZ / "web/riosim.js").read_text(), encoding="utf-8")
    print(f"datos_riosim.js  {len(texto) / 1024:.0f} KB   (de {len(json.dumps(d)) / 1024:.0f} KB)")
    # El mar (#63): campos de la deriva ponderada (scripts/mar/ponderar.py) y la costa (scripts/mar/costa.py)
    campos, costa = RAIZ / "data/mar/campos.json", RAIZ / "data/mar/costa.json"
    mar = ("window.__MAR = " + (campos.read_text().strip() if campos.exists() else "null") + ";\n"
           "window.__COSTA = " + (costa.read_text().strip() if costa.exists() else "null") + ";\n")
    (FUENTES / "mar_deriva.js").write_text(mar, encoding="utf-8")
    print(f"mar_deriva.js    {len(mar) / 1024:.0f} KB" + ("" if campos.exists() else "   (sin data/mar/campos.json)"))


if __name__ == "__main__":
    main()
