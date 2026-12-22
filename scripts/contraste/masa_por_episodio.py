import json, numpy as np
from pathlib import Path
from riosim.evento import Evento, horas
RAIZ = Path(__file__).resolve().parents[2]
ev = Evento(RAIZ); cal = json.loads((RAIZ / "data/calibracion.json").read_text())
p = dict(cal["mejor"])
EP = [("Rebalse 25–26-11", "2026-11-24T14:00", "2026-11-27T00:00"), ("Principal 27-11 al 07-12", "2026-11-27T00:00", "2026-12-08T00:00"),
      ("Menores 08 al 18-12", "2026-12-08T00:00", "2026-12-19T00:00"), ("Cuarto 19 al 21-12", "2026-12-19T00:00", "2026-12-22T06:00")]
EPh = [(n, horas(ev.t0, *a.split("T")), horas(ev.t0, *b.split("T"))) for n, a, b in EP]
tabla = {n: {} for n, *_ in EP}
for fu in ev.fuentes_descarga(p):
    mn = fu["crudo"]["mn"] if "crudo" in fu else None
    for h0 in range(int(ev.cfg["horas"])):
        q = float(np.asarray(fu["q"](float(h0))))
        if q <= 0: continue
        for n, a, b in EPh:
            if a <= h0 < b:
                d = tabla[n].setdefault(fu["nombre"], [0.0, 0.0]); d[0] += q * 3600; d[1] += q * 3600 * fu["comp"]["mn"] / 1e6  # g/m3*m3 = g -> t
tot = [0, 0]
for n, d in tabla.items():
    print(n)
    for k, (v, m) in d.items():
        vi, mi = (v / p["factor"], m / p["factor"]) if k in ("informada", "supuesta") else (v, m)
        print(f"   {k:13} vol {v/1000:7.1f} mil m³  Mn {m:6.1f} t" + (f"   (sin factor: {vi/1000:6.1f} mil m³, {mi:6.1f} t)" if k in ("informada", "supuesta") else ""))
        tot[0] += v; tot[1] += m
print(f"TOTAL mejor ajuste: {tot[0]/1000:.0f} mil m³, {tot[1]:.0f} t")
