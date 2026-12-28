"""Cada marca {{id}} del texto de la página tiene una fila que la calcula en la tabla «resumen».

Las cifras del texto se leen de los datos (panel/fuentes/cifras.js); una marca sin fila se vería como «—».
"""
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
FUENTES = RAIZ / "panel/fuentes"
MARCA = re.compile(r"\{\{([a-z0-9_]+)(?:\.(?:valor|lo|hi))?(?::s?\d)?\}\}")


def _ids_definidos() -> set[str]:
    texto = "".join((RAIZ / "panel/analisis" / f).read_text(encoding="utf-8")
                    for f in ("cifras_texto.py", "codigo/analisis.py", "recalcular.py"))
    ids = set(re.findall(r"""fila\(\s*f?["']([a-z0-9_{}]+)["']""", texto))
    ids |= set(re.findall(r"""['"]id['"]\s*:\s*['"]([a-z0-9_]+)['"]""", texto))
    ids |= set(re.findall(r"""\(\s*'([a-z0-9_]+)',\s*'kg_""", texto))       # filas de masa en analisis.py
    # filas con f-string: jm_ult{i}_dia, contraste{i}_n, frac_{m}_n, muni_{k}, dga_ref_{k}, sim_{k}_fin...
    return ids


def _marcas() -> set[str]:
    out = set()
    for f in [FUENTES / "plantilla.html", *FUENTES.glob("*.js")]:
        if f.name in ("conjuntos.js", "datos_riosim.js", "cifras.js"):
            continue
        out |= set(MARCA.findall(f.read_text(encoding="utf-8")))
    return out


def test_cada_marca_tiene_su_calculo():
    ids = _ids_definidos()
    patrones = [re.compile("^" + re.sub(r"\\\{[a-z0-9_]+\\\}", "[a-z0-9_]+", re.escape(i)) + "$") for i in ids if "{" in i]
    faltan = sorted(m for m in _marcas() if m not in ids and not any(p.match(m) for p in patrones))
    assert not faltan, f"marcas sin fila en «resumen»: {faltan}"


def test_hay_marcas():
    assert len(_marcas()) > 30


# Ninguna masa en toneladas queda escrita a mano: la del estudio oceánico (327 t) salió con #82.
TONELADAS_FIJAS: set[str] = set()


def test_toneladas_con_marca():
    """Una masa en toneladas escrita a mano en el texto queda vieja al recalibrar: debe ser una marca {{id}}."""
    texto = (FUENTES / "plantilla.html").read_text(encoding="utf-8")
    sueltas = [m.group(1) for m in re.finditer(r"(?<![\w{.,])(\d[\d.,]*)\s*toneladas", texto)]
    assert not [n for n in sueltas if n not in TONELADAS_FIJAS], f"toneladas sin marca: {sueltas}"


def test_sin_cifras_viejas_del_mar_ni_de_la_red():
    """#82 y #49: cifras que dependen de la calibración o de los datos y estaban escritas a mano."""
    texto = (FUENTES / "plantilla.html").read_text(encoding="utf-8")
    viejas = ["estudio marino tarda", "327 toneladas", "67,9 m³/s", "0,194 mg/L", "216,72 km", "29,39 km",
              "47,6 horas", "el 89 % del total", "87 valores no positivos", "hacia las 09:30", "904 trazados",
              "142 trazados", "906 perfiles", "el mapa del mar es un pronóstico", "10,16 m", "13 a 3,6 m³/s"]
    assert not [v for v in viejas if v in texto]
