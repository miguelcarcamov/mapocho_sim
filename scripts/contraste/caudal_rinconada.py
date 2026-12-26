"""Caudal del modelo bajo el Zanjón de la Aguada frente al que mide la DGA en el puente Rinconada de Maipú.

El modelo toma el caudal de la DGA en Los Almendros y le suma los aportes del Arrayán, el Colina y el Zanjón. La estación
Rinconada de Maipú queda aguas abajo de los tres y no se usó para fijar esos caudales, así que sirve para comprobar la
dilución. Sí entra en el caudal del Maipo (`Q_mai` en data/evento.json: Cabimbao menos Rinconada menos Puangue).
Se comparan las medianas de cada día. Hasta el 18-12 los canales de riego tomaban agua entre las dos estaciones y el
modelo no descuenta esas tomas; desde el 19-12 estaban cerradas. Guarda además la velocidad del agua que resulta en
cada tramo (mediana del conjunto, con el caudal del último día), para juzgar si el ajuste de velocidad es verosímil.

    uv run python scripts/contraste/caudal_rinconada.py [--guardar]     # data/contraste_caudal_rinconada.json
"""
import csv
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
from riosim.evento import Evento          # noqa: E402
from riosim.red import Red                # noqa: E402

DESDE, CIERRE, HASTA = "2026-11-25", "2026-12-19", "2026-12-23"


def por_dia(archivo):
    """Mediana diaria del caudal (m³/s) de una estación en línea de la DGA."""
    d = {}
    for r in csv.DictReader(open(archivo, encoding="utf-8")):
        if r["q_m3s"]:
            d.setdefault(r["fecha_hora"][:10], []).append(float(r["q_m3s"]))
    return {k: float(np.median(v)) for k, v in d.items()}


def comparar(ev, cal):
    la, ri = (por_dia(RAIZ / "data/dga_linea" / f) for f in ("los_almendros.csv", "rinconada_maipu.csv"))
    pa = {k: np.asarray(v, float) for k, v in cal["conjunto"].items()}
    M = len(next(iter(pa.values())))
    p = {**{k: np.full(M, v) for k, v in ev.cfg["fijos"].items()}, **pa}
    m = ev.modelo(p, lote=M)
    ap = m["aportes"]
    # velocidad media del agua en cada tramo del Mapocho bajo Los Almendros, con el caudal del último día (m/s)
    ultimo = Red(m).reg_h[-1]
    u = [float(np.median(np.broadcast_to(np.asarray(ultimo[t["id"]]["U"], float), (M,)))) for t in m["tramos"]
         if t["id"] not in ev.cfg["tramos_fU"] and not t["id"].startswith("my-")]
    aportes = sum(np.broadcast_to(np.asarray(ap[k]["Q"], float), (M,)) for k in ("C-ARR", "COL", "ZAN"))
    dias = [k for k in sorted(ri) if DESDE <= k <= HASTA and la.get(k, 0) > 0]
    r = np.array([(la[k] * p.get("escala_Q_LA", np.ones(M)) + aportes) / ri[k] for k in dias])     # (días, M)
    media = lambda sel: float(np.median(np.exp(np.log(r[sel]).mean(axis=0))))
    antes, desde = (np.array([c(k) for k in dias]) for c in (lambda k: k < CIERRE, lambda k: k >= CIERRE))
    dia = np.median(r, axis=1)
    return dict(dias=len(dias), razon=media(np.ones(len(dias), bool)), razon_antes_del_cierre=media(antes), razon_desde_el_cierre=media(desde),
                minimo=float(dia.min()), maximo=float(dia.max()),
                velocidad_m_s=dict(menor=round(min(u), 2), mayor=round(max(u), 2)),
                filas=[dict(fecha=k, dga=round(ri[k], 2), modelo=round(float(np.median(r[i])) * ri[k], 2)) for i, k in enumerate(dias)])


if __name__ == "__main__":
    s = comparar(Evento(RAIZ), json.loads((RAIZ / "data/calibracion.json").read_text()))
    print(f"{s['dias']} días: modelo / DGA ×{s['razon']:.2f} (hasta el 18-12 ×{s['razon_antes_del_cierre']:.2f}, desde el 19-12 ×{s['razon_desde_el_cierre']:.2f}; "
          f"por día entre ×{s['minimo']:.2f} y ×{s['maximo']:.2f}); velocidad del Mapocho bajo Los Almendros "
          f"{s['velocidad_m_s']['menor']:.2f} a {s['velocidad_m_s']['mayor']:.2f} m/s")
    if "--guardar" in sys.argv:
        (RAIZ / "data/contraste_caudal_rinconada.json").write_text(json.dumps(s, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
