"""El segundo derrame del 19-12 contra el primero, y qué tan bien lo reproduce el modelo (issue #8).

El 19-12 el titular descargó de nuevo al estero San Francisco. El balance publicado en el SNIFA
llega hasta las 14:00 del 20-12 y la empresa dice que detuvo las descargas a las 23:51; el modelo
supone que siguió el último caudal informado (451 L/s de PLS). Este script contrasta esa suposición
con lo que midió el río: la conductividad y el pH de la estación DGA en línea de Los Almendros,
cada 30 min, que no entran en la calibración del evento.
"""
import datetime as dt, json, math, statistics as st, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ))
from riosim.evento import Evento   # noqa: E402

ev = Evento(RAIZ)
dga = {r["fecha_hora"]: r for r in ev.dga_linea}
est = {e["fecha_hora"]: e["mn"] for e in ev.mn_desde_ce_dga()}

P1 = (dt.datetime(2026, 12, 2), dt.datetime(2026, 12, 8), "Pulso principal (02 al 07-12)")
P2 = (dt.datetime(2026, 12, 19), dt.datetime(2026, 12, 22), "Segundo derrame (19 al 21-12)")

def rango(a, b, campo):
    v = [r[campo] for f, r in dga.items() if r.get(campo) is not None and a <= dt.datetime.fromisoformat(f) < b]
    return (max(v), st.median(v), min(v)) if v else (None, None, None)

print("Lo que midió el río en Los Almendros (DGA en línea, cada 30 min)\n")
print(f"{'':34} {'CE máx':>9} {'CE med':>9} {'pH mín':>8} {'Mn máx':>8} {'Mn med':>8}")
for a, b, nom in (P1, P2):
    ce = rango(a, b, "ce_uScm")
    ph = rango(a, b, "ph")
    mn = [v for f, v in est.items() if a <= dt.datetime.fromisoformat(f) < b]
    print(f"{nom:34} {ce[0]:9.0f} {ce[1]:9.0f} {ph[2]:8.2f} {max(mn):8.1f} {st.median(mn):8.1f}")

print("\nMuestras de la SMA (mg/L de Mn)\n")
for pu in ("SF-AYL", "RM-LA"):
    s = sorted((m["fecha"], m["valor"]) for m in ev.serie(pu, "mn"))
    p1 = [v for f, v in s if "2026-12-02" <= f < "2026-12-08"]
    p2 = [v for f, v in s if f >= "2026-12-19"]
    print(f"  {pu:7} pulso principal máx {max(p1):6.1f} (n {len(p1)})   segundo derrame {', '.join(f'{v:.0f}' for v in p2)}")

# --- llegada y término del frente en Los Almendros
ser = sorted((f, r) for f, r in dga.items() if r.get("ce_uScm") is not None and f >= "2026-12-19")
fondo = 400.0
sub = next(f for f, r in ser if r["ce_uScm"] > fondo)
baj = next(f for f, r in ser if f > sub and r["ce_uScm"] < fondo)
print(f"\nFrente en Los Almendros: sube sobre {fondo:.0f} µS/cm el {sub}, baja el {baj}"
      f" ({(dt.datetime.fromisoformat(baj) - dt.datetime.fromisoformat(sub)).total_seconds() / 3600:.0f} h de agua cargada)")

# --- qué tan bien lo reproduce el modelo
d = json.loads((RAIZ / "web/datos.json").read_text())["evento"]
t0 = dt.datetime.fromisoformat(d["t0"])
mod = d["calibracion"]["bandas"]["DGA-LA"]["mn"]["mejor"]
print("\nModelo contra el Mn estimado desde la conductividad DGA (que no entra en la calibración)\n")
for a, b, nom in (P1, P2):
    pares = []
    for f, obs in sorted(est.items()):
        t = dt.datetime.fromisoformat(f)
        i = round((t - t0).total_seconds() / 3600)
        if a <= t < b and 0 <= i < len(mod) and mod[i] > 0:
            pares.append((obs, mod[i], f))
    lr = [math.log10(m / o) for o, m, _ in pares]
    peor = sorted(pares, key=lambda p: -abs(math.log10(p[1] / p[0])))[:3]
    print(f"  {nom:34} n {len(pares):3}  sesgo mediano ×{10 ** st.median(lr):.2f}  RMSE log10 {math.sqrt(sum(x * x for x in lr) / len(lr)):.3f}")
    print(f"      peores horas: {', '.join(f'{f[5:16]} obs {o:.0f} mod {m:.0f}' for o, m, f in peor)}")
print("""
Lectura: el modelo acierta la magnitud del segundo pulso, pero lo cuadra en los bordes. Llega unas
2 h tarde y se va unas 3 h tarde, porque el tramo final de la descarga no está publicado y se supone
constante hasta las 23:51 del 20-12. El ajuste es peor que en el pulso principal (RMSE log10 0,44
contra 0,26).""")
