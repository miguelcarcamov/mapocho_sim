"""La mochila de prioridades (scripts/mochila.py): óptimo exacto, precedencias, pesados y obligatorios."""
import itertools
import random
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from mochila import desde_gh, elegir  # noqa: E402

EJEMPLO = [   # docs/agents/workflow.md §3.3
    dict(numero=70, valor=3, costo=6, pesado=True, depende_de=[]),
    dict(numero=59, valor=2, costo=5, pesado=True, depende_de=[]),
    dict(numero=49, valor=4, costo=3, pesado=False, depende_de=[]),
    dict(numero=77, valor=2, costo=2, pesado=False, depende_de=[45]),
    dict(numero=45, valor=1, costo=20, pesado=True, depende_de=[]),
]


def nums(sel):
    return sorted(it["numero"] for it in sel)


def test_ejemplo_de_la_documentacion():
    sel, valor, costo = elegir(EJEMPLO, 10)
    assert nums(sel) == [49, 70] and valor == 7 and costo == 9


def test_dependencia_cerrada_no_bloquea():
    items = [it for it in EJEMPLO if it["numero"] != 45]   # #45 cerrado: #77 queda libre
    sel, valor, _ = elegir(items, 11)
    assert nums(sel) == [49, 70, 77] and valor == 9


def test_dependencia_abierta_entra_junto():
    sel, _, _ = elegir(EJEMPLO, 40)
    assert 77 in nums(sel) and 45 in nums(sel)
    orden = [it["numero"] for it in sel]
    assert orden.index(45) < orden.index(77)


def test_maximo_de_pesados():
    sel, _, _ = elegir(EJEMPLO, 14, max_pesados=1)
    assert sum(it["pesado"] for it in sel) <= 1


def test_obligatorios_con_sus_dependencias():
    sel, _, _ = elegir(EJEMPLO, 25, obligatorios=[77])
    assert {45, 77} <= set(nums(sel))
    with pytest.raises(ValueError):
        elegir(EJEMPLO, 10, obligatorios=[77])


def test_circular():
    with pytest.raises(ValueError):
        elegir([dict(numero=1, valor=1, costo=1, depende_de=[2]), dict(numero=2, valor=1, costo=1, depende_de=[1])], 5)


def test_igual_a_fuerza_bruta():
    rng = random.Random(3)
    for _ in range(60):
        n = rng.randint(1, 9)
        items = [dict(numero=i, valor=rng.randint(1, 5), costo=rng.randint(1, 8), pesado=rng.random() < 0.3,
                      depende_de=[j for j in range(i) if rng.random() < 0.15]) for i in range(n)]
        cap, tope = rng.randint(0, 25), rng.choice([None, 1, 2])
        mejor = 0
        for k in range(n + 1):
            for comb in itertools.combinations(items, k):
                s = {it["numero"] for it in comb}
                if (sum(it["costo"] for it in comb) <= cap and all(set(it["depende_de"]) <= s for it in comb)
                        and (tope is None or sum(it["pesado"] for it in comb) <= tope)):
                    mejor = max(mejor, sum(it["valor"] for it in comb))
        _, valor, costo = elegir(items, cap, tope)
        assert valor == mejor and costo <= cap


def test_desde_etiquetas_de_github():
    gh = [dict(number=70, title="Cu", body="texto\nDepende de: #45, #62\n", labels=[{"name": "valor:3"}, {"name": "costo:8h"}, {"name": "pesado"}]),
          dict(number=49, title="cifras", body=None, labels=[{"name": "valor:4"}, {"name": "costo:2h"}, {"name": "enhancement"}]),
          dict(number=17, title="sin costo", body="", labels=[{"name": "valor:2"}])]
    items, sin = desde_gh(gh)
    assert [it["numero"] for it in sin] == [17]
    a, b = sorted(items, key=lambda it: -it["numero"])
    assert (a["valor"], a["costo"], a["pesado"], a["depende_de"]) == (3, 8.0, True, [45, 62])
    assert (b["valor"], b["costo"], b["pesado"], b["depende_de"]) == (4, 2.0, False, [])
