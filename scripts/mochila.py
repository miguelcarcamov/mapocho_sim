"""Qué issues entran en un sprint (una semana): mochila 0/1 con precedencias (docs/agents/workflow.md §3).

Cada issue tiene un valor (1–5), un costo en horas (trabajo + cómputo pesado + revisión), si necesita un trabajo
pesado local y de qué issues depende. Se elige el subconjunto de mayor valor que cabe en la capacidad, tomando un
issue solo junto con sus dependencias abiertas, y con a lo más `max_pesados` trabajos pesados. Exacto: búsqueda en
profundidad en orden topológico, podada con la cota de la mochila fraccionaria. Sirve para las decenas de issues
abiertos del repositorio; el resultado es una recomendación que se muestra al usuario, no una decisión.

    python scripts/mochila.py issues.json --capacidad 12 [--max-pesados 1] [--obligatorios 70,49]

issues.json: lista de {"numero", "titulo", "valor", "costo", "pesado", "depende_de"}. Las dependencias que no
están en la lista se dan por cerradas.

O directo desde las etiquetas de GitHub (valor:1…valor:5, costo:1h…costo:16h, pesado) y las líneas
«Depende de: #45, #46» del cuerpo de cada issue:

    gh issue list --state open --limit 200 --json number,title,labels,body > abiertos.json
    python scripts/mochila.py abiertos.json --gh --capacidad 12

Los issues sin valor o sin costo quedan fuera de la mochila y se listan aparte, para estimarlos.
"""
from __future__ import annotations

import argparse
import json
import sys
import re
from pathlib import Path

DEPENDE = re.compile(r"^\s*depende de\s*:?(.*)$", re.IGNORECASE | re.MULTILINE)


def _orden_topologico(items):
    por_num = {it["numero"]: it for it in items}
    orden, estado = [], {}

    def visitar(n, camino):
        if estado.get(n) == 2:
            return
        if estado.get(n) == 1:
            raise ValueError(f"dependencia circular: {' → '.join(map(str, camino + [n]))}")
        estado[n] = 1
        for d in por_num[n].get("depende_de", []):
            if d in por_num:
                visitar(d, camino + [n])
        estado[n] = 2
        orden.append(por_num[n])

    for it in sorted(items, key=lambda it: it["numero"]):
        visitar(it["numero"], [])
    return orden


def desde_gh(issues):
    """Convierte la salida de `gh issue list --json number,title,labels,body` en (items, sin_estimar)."""
    items, sin = [], []
    for i in issues:
        nombres = [e["name"] for e in i.get("labels", [])]
        valor = [int(n.split(":")[1]) for n in nombres if re.fullmatch(r"valor:[1-5]", n)]
        costo = [float(n.split(":")[1][:-1]) for n in nombres if re.fullmatch(r"costo:\d+(\.\d+)?h", n)]
        deps = sorted({int(x) for linea in DEPENDE.findall(i.get("body") or "") for x in re.findall(r"#(\d+)", linea)})
        it = dict(numero=i["number"], titulo=i.get("title", ""), pesado="pesado" in nombres, depende_de=deps)
        if len(valor) != 1 or len(costo) != 1:
            sin.append(it)
            continue
        items.append(dict(it, valor=valor[0], costo=costo[0]))
    return items, sin


def elegir(items, capacidad, max_pesados=None, obligatorios=()):
    """Devuelve (elegidos, valor, costo). `obligatorios` entran siempre, con sus dependencias."""
    for it in items:
        if it["costo"] < 0 or it["valor"] < 0:
            raise ValueError(f"#{it['numero']}: valor y costo deben ser ≥ 0")
    orden = _orden_topologico(items)
    abiertos = {it["numero"] for it in items}
    deps = {it["numero"]: [d for d in it.get("depende_de", []) if d in abiertos] for it in items}
    forzados = set()
    pila = [n for n in obligatorios]
    while pila:
        n = pila.pop()
        if n not in abiertos:
            raise ValueError(f"obligatorio #{n} no está en la lista")
        if n not in forzados:
            forzados.add(n)
            pila.extend(deps[n])
    tope = max_pesados if max_pesados is not None else len(items)
    mejor = {"valor": -1.0, "costo": 0.0, "sel": None}

    def cota(i, cap, tomados):
        # mochila fraccionaria sobre los que aún podrían entrar (ignora precedencias y pesados: es cota superior)
        resto = [it for it in orden[i:] if it["numero"] not in tomados]
        resto.sort(key=lambda it: -(it["valor"] / it["costo"]) if it["costo"] > 0 else -float("inf"))
        v = 0.0
        for it in resto:
            if it["costo"] <= cap:
                cap -= it["costo"]
                v += it["valor"]
            else:
                v += it["valor"] * cap / it["costo"]
                break
        return v

    def dfs(i, cap, valor, pesados, tomados):
        if i == len(orden):
            if valor > mejor["valor"] or (valor == mejor["valor"] and capacidad - cap < mejor["costo"]):
                mejor.update(valor=valor, costo=capacidad - cap, sel=list(tomados))
            return
        if valor + cota(i, cap, set(tomados)) < mejor["valor"]:
            return
        it = orden[i]
        n = it["numero"]
        puede = (it["costo"] <= cap and all(d in tomados for d in deps[n])
                 and (pesados < tope or not it.get("pesado")))
        if puede:
            tomados.append(n)
            dfs(i + 1, cap - it["costo"], valor + it["valor"], pesados + bool(it.get("pesado")), tomados)
            tomados.pop()
        if n not in forzados:
            dfs(i + 1, cap, valor, pesados, tomados)

    dfs(0, float(capacidad), 0.0, 0, [])
    if mejor["sel"] is None:
        raise ValueError("los obligatorios no caben en la capacidad (o violan el máximo de pesados)")
    elegidos = [it for it in orden if it["numero"] in set(mejor["sel"])]
    return elegidos, mejor["valor"], mejor["costo"]


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("issues", type=Path)
    ap.add_argument("--gh", action="store_true", help="el archivo es la salida de gh issue list --json number,title,labels,body")
    ap.add_argument("--capacidad", type=float, required=True, help="horas disponibles en el sprint")
    ap.add_argument("--max-pesados", type=int, default=None, help="máximo de trabajos pesados en el sprint")
    ap.add_argument("--obligatorios", default="", help="números separados por coma que entran sí o sí")
    a = ap.parse_args(argv)
    items, sin = json.loads(a.issues.read_text(encoding="utf-8")), []
    if a.gh:
        items, sin = desde_gh(items)
    oblig = [int(x) for x in a.obligatorios.split(",") if x.strip()]
    elegidos, valor, costo = elegir(items, a.capacidad, a.max_pesados, oblig)
    sel = {it["numero"] for it in elegidos}
    print(f"valor {valor:g} · costo {costo:g} h de {a.capacidad:g} h")
    print("Elegidos, en orden (dependencias primero):")
    for it in elegidos:
        print(f"  #{it['numero']:<4} v{it['valor']:<2} {it['costo']:>5g} h{' pesado' if it.get('pesado') else ''}  {it.get('titulo', '')}")
    print("Fuera:")
    for it in sorted(items, key=lambda it: it["numero"]):
        if it["numero"] not in sel:
            print(f"  #{it['numero']:<4} v{it['valor']:<2} {it['costo']:>5g} h  {it.get('titulo', '')}")
    if sin:
        print("Sin estimar (falta una etiqueta valor:N o costo:Nh, o hay más de una):")
        for it in sin:
            print(f"  #{it['numero']:<4} {it['titulo']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
