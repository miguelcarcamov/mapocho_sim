"""Descarga los documentos de una medida provisional del SNIFA (SMA).

    uv run python scripts/bajar_sma.py            # ficha 536 (MP-016-2026, Los Bronces)
    uv run python scripts/bajar_sma.py 536 --solo-adjuntos

Guarda cada documento en data/sma/descargas/NN_<nombre original> y escribe
data/sma/documentos.json con número, nombre, tipo, fecha, URL y SHA-256.
Respeta el límite del sitio (10 descargas por minuto): espera entre archivos y,
si el sitio responde con la página de límite, espera 65 s y reintenta.
No vuelve a bajar lo que ya está.
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
BASE = "https://snifa.sma.gob.cl"
AGENTE = "riosim (descarga de documentos publicos SNIFA)"
PAUSA = 7.0


def pedir(url: str):
    req = urllib.request.Request(url, headers={"User-Agent": AGENTE})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read(), r.headers


def documentos(ficha: int) -> list[dict]:
    s = pedir(f"{BASE}/MedidaProvisional/Ficha/{ficha}")[0].decode("utf-8", "replace")
    out = []
    for fila in re.findall(r"<tr[^>]*>(.*?)</tr>", s, re.S):
        link = re.search(r'href="(/General/Descargar/\d+)"', fila)
        celdas = [re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", c))).strip()
                  for c in re.findall(r"<td[^>]*>(.*?)</td>", fila, re.S)]
        if link and len(celdas) >= 4:
            out.append(dict(n=int(celdas[0]), nombre=celdas[1], tipo=celdas[2], fecha=celdas[3], url=BASE + link.group(1)))
    return out


def nombre_archivo(headers) -> str | None:
    m = re.findall(r"filename\*?=(?:UTF-8'')?\"?([^\";\r\n]+)", headers.get("Content-Disposition", ""), re.I)
    return urllib.parse.unquote(m[-1].strip()).replace("/", "_") if m else None


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("ficha", nargs="?", type=int, default=536)
    ap.add_argument("--solo-adjuntos", action="store_true", help="solo 'Adjunto informe' (las planillas de monitoreo)")
    a = ap.parse_args()
    dest = RAIZ / "data" / "sma" / "descargas"
    dest.mkdir(parents=True, exist_ok=True)
    indice = RAIZ / "data" / "sma" / "documentos.json"
    previos = {d["n"]: d for d in json.loads(indice.read_text())["documentos"]} if indice.exists() else {}
    docs = documentos(a.ficha)
    for d in docs:
        if a.solo_adjuntos and not d["nombre"].lower().startswith("adjunto"):
            continue
        hechos = sorted(dest.glob(f"{d['n']:02d}_*"))
        if hechos:
            d.update(archivo=hechos[0].name, sha256=previos.get(d["n"], {}).get("sha256") or hashlib.sha256(hechos[0].read_bytes()).hexdigest())
            continue
        for _ in range(4):
            datos, h = pedir(d["url"])
            nombre = nombre_archivo(h)
            if nombre:
                break
            print(f"  límite del sitio en {d['n']}; espero 65 s", flush=True)
            time.sleep(65)
        else:
            raise SystemExit(f"no se pudo bajar el documento {d['n']}")
        p = dest / f"{d['n']:02d}_{nombre}"
        p.write_bytes(datos)
        d.update(archivo=p.name, sha256=hashlib.sha256(datos).hexdigest())
        print(f"{d['n']:2d} {d['fecha']} {p.name} ({len(datos) / 1e6:.1f} MB)", flush=True)
        time.sleep(PAUSA)
    indice.write_text(json.dumps(dict(ficha=a.ficha, url=f"{BASE}/MedidaProvisional/Ficha/{a.ficha}",
                                      consultado=time.strftime("%Y-%m-%d"), documentos=docs),
                                 ensure_ascii=False, indent=1) + "\n")
    print(f"{len(docs)} documentos en la ficha; índice en {indice.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
