"""Duelo: los dos modelos contra las mismas observaciones (issue #9).

geociencias-sig publica, junto a cada observación que usó para calibrar, el valor que su modelo
predice en ese punto y esa hora (datos/calibracion_observaciones.csv). Eso permite comparar los dos
modelos contra el mismo conjunto, sin reimplementar ni copiar nada: se descarga su archivo al vuelo,
se lee y se descarta.

Los dos modelos están calibrados con esas observaciones, así que esto mide bondad de ajuste, no
capacidad de predecir. Para lo segundo está scripts/contraste/aguas_abajo.py, que compara contra
las cinco mediciones de prensa, que no entran en ningún ajuste.

Error: razón modelo/observado. Se informa el sesgo (mediana de la razón) y el error típico
(10^RMSE del log10 de la razón), que se lee como «se equivoca en un factor de».
"""
import csv, datetime as dt, io, json, math, statistics as st, sys, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
URL = ("https://raw.githubusercontent.com/jaossandon/geociencias-sig/HEAD/"
       "derrame-mapocho-oceano/datos/calibracion_observaciones.csv")
# sus nombres de punto -> los nuestros en el modelo
MAPA = {"SF-VTO": "SF-VTO", "SF-PMS": "SF-PMS", "SF-AYL": "SF-AYL", "RM-LA": "RM-LA",
        "DGA Los Almendros (conductividad)": "DGA-LA", "El Arrayan": "C-ARR",
        "Trampa de piedras tunel La Ortiga": "SF-VTO", "Paso Marchant": "SF-PMS",
        "Camino La Disputada": "SF-AYL"}

print(f"Descargando las observaciones y predicciones de geociencias-sig\n  {URL}")
with urllib.request.urlopen(URL, timeout=120) as r:
    obs = list(csv.DictReader(io.StringIO(r.read().decode("utf-8"))))
print(f"  {len(obs)} filas\n")

d = json.loads((RAIZ / "web/datos.json").read_text())["evento"]
t0 = dt.datetime.fromisoformat(d["t0"])
bandas = d["calibracion"]["bandas"]

def nuestro(punto, t):
    b = bandas.get(punto)
    if not b or "mn" not in b:
        return None
    serie = b["mn"]["mejor"]
    h = (t - t0).total_seconds() / 3600
    if h < 0 or h > len(serie) - 1:
        return None
    i = int(h)
    if i >= len(serie) - 1:
        return serie[-1]
    return serie[i] + (serie[i + 1] - serie[i]) * (h - i)      # interpolación lineal horaria

filas = []
for o in obs:
    pu = MAPA.get(o["punto"])
    t = dt.datetime.fromisoformat(o["tiempo"])
    v, suyo = float(o["valor"]), float(o["modelo"])
    mio = nuestro(pu, t) if pu else None
    if mio is None or v <= 0 or suyo <= 0 or mio <= 0:
        continue
    filas.append((o["punto"], o["fuente"], v, mio, suyo))

def resumen(f):
    a = [math.log10(m / v) for _, _, v, m, _ in f]
    b = [math.log10(s / v) for _, _, v, _, s in f]
    r = lambda x: (10 ** st.median(x), 10 ** math.sqrt(sum(y * y for y in x) / len(x)))
    return r(a), r(b)

print("""ATENCIÓN. Solo las filas de la SMA y de prensa son mediciones. Las 77 filas «DGA» no son un
dato medido: son el Mn que geociencias-sig estima desde la conductividad con su propia relación, que
da alrededor de 1,6 veces la nuestra para la misma lectura de conductividad. Compararse contra ellas
castiga el desacuerdo sobre esa conversión, no el transporte. Van aparte.
""")
print(f"{'Punto':36} {'n':>4} {'riosim sesgo':>13} {'error':>8} {'geo-sig sesgo':>14} {'error':>8}  mejor")
puntos = sorted({f[0] for f in filas}, key=lambda p: -len([x for x in filas if x[0] == p]))
for p in puntos + ["TODOS"]:
    f = filas if p == "TODOS" else [x for x in filas if x[0] == p]
    (sa, ea), (sb, eb) = resumen(f)
    gana = "riosim" if ea < eb else "geociencias-sig"
    print(f"{p[:36]:36} {len(f):4} {'×' + f'{sa:.2f}':>13} {'×' + f'{ea:.2f}':>8} {'×' + f'{sb:.2f}':>14} {'×' + f'{eb:.2f}':>8}  {gana}")

justo = [x for x in filas if x[1] != "DGA"]
(sa, ea), (sb, eb) = resumen(justo)
print(f"\n{'SOLO MEDICIONES (SMA y prensa)':36} {len(justo):4} {'×' + f'{sa:.2f}':>13} {'×' + f'{ea:.2f}':>8} "
      f"{'×' + f'{sb:.2f}':>14} {'×' + f'{eb:.2f}':>8}  {'riosim' if ea < eb else 'geociencias-sig'}")

print("\nPor fuente de la observación")
for fu in sorted({f[1] for f in filas}):
    f = [x for x in filas if x[1] == fu]
    (sa, ea), (sb, eb) = resumen(f)
    print(f"  {fu:10} n {len(f):3}  riosim ×{sa:.2f} / error ×{ea:.2f}   geociencias-sig ×{sb:.2f} / error ×{eb:.2f}")

print("""
El sesgo es la mediana de modelo/observado: ×1 es insesgado, ×2 es el doble de lo medido.
El error típico se lee como «se equivoca en un factor de».""")
