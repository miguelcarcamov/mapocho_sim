"""Lista las cifras escritas a mano en el texto de la página, para revisarlas después de recalibrar (etapa P8).

    uv run python scripts/auditar_cifras.py            # todas
    uv run python scripts/auditar_cifras.py --modelo   # solo las que parecen salir del modelo o de los datos
    uv run python scripts/auditar_cifras.py --copias   # solo las que coinciden con una cifra calculada (requiere el build)

Las cifras con marca {{id}} se recalculan solas en cada build (panel/analisis/cifras_texto.py). Este script
busca las que no la tienen:
- el texto visible de panel/fuentes/plantilla.html, sin fórmulas, scripts ni estilos;
- las cadenas de texto de panel/fuentes/*.js, como t('es','en','pt') y textos de tablas y gráficos.

Para cada cifra, decide si es un hecho fijo (una fecha del evento, el límite de una norma, una cita) o si sale
del modelo o de los datos. Si sale del modelo o de los datos, pásala a {{id}} en el mismo PR (AGENTS.md, regla 4).
El script no decide: solo lista. --modelo filtra por unidades que suelen venir del modelo (mg/L, t, m³, %, días,
horas, veces, km, m³/s), así que también puede dejar fuera cifras que habría que revisar.
--copias es la revisión mínima después de recalibrar: marca las cifras fijas cuyo valor, tal como se escribe
(coma decimal, 0 a 3 decimales; solo números con decimales o de tres o más dígitos), coincide con un valor de la tabla «resumen» del build actual
(panel/fuentes/conjuntos.js). Son las más probables de ser copias a mano de una cifra calculada.
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
FUENTES = RAIZ / "panel/fuentes"
DATOS = {"conjuntos.js", "datos_riosim.js", "cifras.js", "idiomas.js", "chile-datos.js", "mar_deriva.js"}
NUM = r"\d{1,3}(?:\.\d{3})*(?:,\d+)?"
UNIDAD = r"(?:mg/L|µS/cm|m³/s|m³|L/s|toneladas|t\b|kg|%|km|veces|días|horas|h\b|×)"
CIFRA = re.compile(rf"(?<![\w{{.]){NUM}\s?{UNIDAD}|(?<![\w{{.×]){NUM}(?![\w}}])")
MODELO = re.compile(rf"{NUM}\s?{UNIDAD}")


def _texto_html(s: str) -> list[tuple[int, str]]:
    s = re.sub(r"<(script|style)\b.*?</\1>", lambda m: "\n" * m.group(0).count("\n"), s, flags=re.S)
    s = re.sub(r"<math\b.*?</math>", lambda m: "\n" * m.group(0).count("\n"), s, flags=re.S)
    s = re.sub(r"<[^>]+>", " ", s)
    return list(enumerate(s.splitlines(), 1))


def _texto_js(s: str) -> list[tuple[int, str]]:
    out = []
    for i, linea in enumerate(s.splitlines(), 1):
        if linea.lstrip().startswith("//"):
            continue
        cadenas = re.findall(r"'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`|\"((?:[^\"\\]|\\.)*)\"", linea)
        txt = " ".join(x for c in cadenas for x in c if x and re.search(r"[a-záéíóúñ]{3}", x, re.I) and " " in x)
        if txt:
            out.append((i, txt))
    return out


def _resumen() -> set[str]:
    import json
    f = FUENTES / "conjuntos.js"
    if not f.is_file():
        raise SystemExit("falta panel/fuentes/conjuntos.js: corre antes el build (AGENTS.md §4)")
    s = f.read_text(encoding="utf-8")
    D = json.loads(s[s.index("=") + 1:].rstrip().rstrip(";"))
    vistos = set()
    for r in D.get("resumen", []):
        for v in (r.get("valor"), r.get("lo"), r.get("hi")):
            if isinstance(v, (int, float)) and not isinstance(v, bool) and abs(v) >= 0.01:
                for d in range(4):
                    t = f"{v:,.{d}f}".replace(",", "_").replace(".", ",").replace("_", ".")
                    if any(c in "123456789" for c in t):
                        vistos.add(t)
    return vistos


def auditar(solo_modelo: bool, copias: set[str] | None = None) -> list[str]:
    archivos = [FUENTES / "plantilla.html"] + sorted(p for p in FUENTES.glob("*.js") if p.name not in DATOS)
    hallazgos = []
    for f in archivos:
        lineas = _texto_html if f.suffix == ".html" else _texto_js
        for n, linea in lineas(f.read_text(encoding="utf-8")):
            limpia = re.sub(r"\{\{[^}]*\}\}|\$\{[^}]*\}", "§", linea)
            for m in (MODELO if solo_modelo else CIFRA).finditer(limpia):
                if copias is not None:
                    v = re.match(NUM, m.group(0)).group(0)
                    # un entero chico (2, 5, 24, 100...) coincide con muchas cifras por azar: cuenta con decimales o ≥ 3 dígitos
                    if v not in copias or ("," not in v and len(v.replace(".", "")) < 3):
                        continue
                a, b = max(0, m.start() - 50), m.end() + 30
                hallazgos.append(f"{f.relative_to(RAIZ)}:{n}: …{limpia[a:b].strip()}…")
    return hallazgos


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--modelo", action="store_true", help="solo cifras con unidades que suelen salir del modelo o de los datos")
    ap.add_argument("--copias", action="store_true", help="solo cifras fijas cuyo valor coincide con una cifra calculada")
    a = ap.parse_args()
    h = auditar(a.modelo or a.copias, _resumen() if a.copias else None)
    print("\n".join(h))
    print(f"\n{len(h)} cifras sin marca {{{{id}}}}. Revisa cada una: hecho fijo, o pásala a {{{{id}}}} (AGENTS.md, regla 4).")


if __name__ == "__main__":
    main()
