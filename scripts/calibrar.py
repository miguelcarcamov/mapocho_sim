"""Calibración Montecarlo del modelo del evento contra las mediciones ETFA entregadas a la SMA.

    uv run python scripts/calibrar.py                      # -> data/calibracion.json (unos 3 min)
    uv run python scripts/calibrar.py --rehacer-bandas     # mismos parámetros aceptados, series nuevas
    RIOSIM_NUCLEOS=4 uv run python scripts/calibrar.py     # con menos núcleos
    uv run python scripts/calibrar.py --verificar-paralelo # comprueba que el reparto no cambia nada

Método (GLUE / ABC por rechazo, en dos rondas):
  1. Se muestrean N combinaciones de parámetros de sus rangos (data/evento.json, uniforme o
     log-uniforme) y se simulan todas a la vez (red.Red con `lote`).
  2. Puntaje de cada combinación: error cuadrático medio en log10 entre lo simulado y lo medido,
     Mn (peso 1) y Cu (peso 0,5), en Túnel Ortiga, Paso Marchant, antes de Yerba Loca y RM-LA.
  3. Segunda ronda: N combinaciones nuevas dentro de la caja que contiene al mejor 5 % de la
     primera (ampliada un 10 % y recortada a los rangos).
  4. Conjunto aceptado: las mejores M de todas. Las bandas de la página son los percentiles
     5–95 % de ese conjunto: muestran qué tan bien acotan los datos al modelo, no una
     probabilidad formal.
Las simulaciones se reparten entre los núcleos de la máquina. El resultado es idéntico bit a bit al
de una sola CPU: las combinaciones se sortean antes de repartir y el paso de tiempo se fija una vez
para todas (antes lo fijaba el miembro más restrictivo de cada lote, así que el resultado de una
combinación dependía de con quiénes le tocara compartir lote). En 16 núcleos, una ronda de 1.200
combinaciones baja de 108 a 20 s, y la calibración completa de unos 10 min a 3.

Las observaciones y el puntaje no están aquí: las series se arman en riosim/observaciones.py y el
puntaje es rmse_ponderado de riosim/objetivo.py, los mismos residuos que usa la verosimilitud de
scripts/calibrar_nautilus.py (#34).

Con el conjunto aceptado se corre la red completa (hasta después de Hualtatas) y se guardan,
cada 1 h, los percentiles de Mn, Cu, SO4 y pH en los puntos de control. Semilla fija:
el resultado es reproducible.
"""
from __future__ import annotations

import hashlib
import json
import math
import multiprocessing
import os
import sys
import time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ))
from riosim.evento import BalanceInvalido, Evento, muestrear  # noqa: E402
from riosim.red import ESPECIES, Red, serie_descarga  # noqa: E402
from riosim import objetivo as F  # noqa: E402
from riosim import observaciones as O  # noqa: E402

SEMILLA, N, LOTE, M = 2026, int(os.environ.get("RIOSIM_N", 1200)), 200, 100
# Los lotes son independientes y se reparten entre procesos. Los parámetros se sortean una sola vez
# antes de repartir y cada lote lleva exactamente las mismas filas que en serie, así que el resultado
# es idéntico, bit a bit, corra en uno o en dieciséis núcleos (tests/test_calibrar.py lo comprueba).
# NUCLEOS=1 vuelve al modo serie. RIOSIM_NUCLEOS lo cambia sin editar el archivo.
NUCLEOS = int(os.environ.get("RIOSIM_NUCLEOS", 0)) or (os.cpu_count() or 1)
# Paso de tiempo propio de cada miembro (#27). RIOSIM_PASO=lote vuelve al paso común del lote (E1–E7).
PASO_MIEMBRO = os.environ.get("RIOSIM_PASO", "miembro") == "miembro"
MIN_TROZO = 25
PESOS = {"mn": 1.0, "cu": 0.5, "so4": 1.0}   # so4: trazador sin pérdida, fija la dilución (issue #18)
if os.environ.get("RIOSIM_PESOS"):          # "mn:1,cu:0.5" para probar otras funciones objetivo (#20)
    PESOS = {k: float(v) for k, v in (x.split(":") for x in os.environ["RIOSIM_PESOS"].split(","))}
# Puntos que NO entran al puntaje, además de los marcados en data/evento.json: sirven para validar
# fuera de muestra (se simulan igual y se guardan sus bandas, pero la calibración no los ve).
EXCLUIR = {x for x in os.environ.get("RIOSIM_EXCLUIR", "").split(",") if x}
# Rangos distintos para un experimento, sin editar los datos: "Q_LA:21.08:21.08,fK:0.2:2".
# Con los dos extremos iguales, el parámetro queda fijo en ese valor.
RANGOS = dict(x.split(":", 1) for x in filter(None, os.environ.get("RIOSIM_RANGOS", "").split(",")))
PUBLICADA = RAIZ / "data" / "calibracion.json"
SALIDA = Path(os.environ.get("RIOSIM_SALIDA", PUBLICADA))
K_CU_ALTO = 0.06       # 1/h: la pérdida de Cu más alta que admiten las muestras DGA aguas abajo de Junta Molina (#70)
# Con RIOSIM_OBJETIVO=vero, las rondas ordenan por la verosimilitud de scripts/calibrar_nautilus.py
# (σ por serie integrada, n = días con muestra) en vez del puntaje con pesos fijos.
OBJETIVO = os.environ.get("RIOSIM_OBJETIVO", "glue")


_TRABAJO = {}


def modelo_sin_descarga(m):
    """El mismo río, con los mismos caudales de cada día, sin la masa que trajo la descarga. Es el fondo contra
    el que se mide el exceso: el fondo NO es constante, porque el Molina (agua limpia) baja durante el evento
    (cifras mol_q_ini y mol_q_fin) y el San Francisco, que ya traía Mn, pesa cada vez más en la mezcla."""
    serie, q_hid = serie_descarga(m["descarga"])       # el caudal hidráulico se conserva: solo se quita la masa
    d = dict(m["descarga"], Q_hid=q_hid, serie=[dict(x, Q=np.zeros_like(np.asarray(x["Q"], float))) for x in serie])
    ap = {n: dict(a, Q_t=[[h, 0.0 * np.asarray(q, float)] for h, q in a.get("Q_t", [])]) if a.get("carga") else a
          for n, a in m["aportes"].items()}
    return dict(m, descarga=d, aportes=ap)


def caudal_en(red, tramo, t_h):
    """Caudal (nt, lote) de un tramo en cada tiempo de salida: el del régimen vigente, no el del primer día."""
    i = np.searchsorted(np.asarray(red.reg_ini), np.asarray(t_h, float) + 1e-9, side="right") - 1
    return np.stack([h[tramo]["Q"] for h in red.reg_h])[i]


def masa_acumulada(q, exceso, dt_s):
    """Integral en el tiempo (trapecios) de caudal × exceso de concentración, en kg. q y exceso: (nt, miembros)."""
    f = q * exceso
    return np.concatenate([np.zeros((1, f.shape[1])), np.cumsum((f[1:] + f[:-1]) / 2 * dt_s, axis=0)]) / 1000.0


def _lote(ab):
    """Un lote de combinaciones, en este proceso o en uno hijo. Lee el trabajo de la variable global
    que el padre dejó antes de abrir el pool: con fork, el hijo la hereda sin copiarla ni serializarla."""
    a, b = ab
    ev, p, hasta, puntos = _TRABAJO["ev"], _TRABAJO["p"], _TRABAJO["hasta"], _TRABAJO["puntos"]
    q = {k: np.asarray(v)[a:b] for k, v in p.items()}
    m = ev.modelo(q, lote=b - a, hasta=hasta)
    if _TRABAJO.get("sin_descarga"):
        m = modelo_sin_descarga(m)
    m["observar"], _ = ev.celdas_observadas(m, puntos)
    if _TRABAJO.get("horas"):            # simular solo hasta aquí (la última observación): el modelo es causal
        m["horas"] = min(m["horas"], _TRABAJO["horas"])
    if _TRABAJO.get("especies"):         # solo las que se comparan: las otras no cambian las que sí (#28)
        m["especies"] = _TRABAJO["especies"]
    if PASO_MIEMBRO:
        m["paso"] = "miembro"
    else:
        m["n_sub"] = _TRABAJO["n_sub"]
    t, y, _ = Red(m).simular()
    return t, y


def validos(ev, p, n, hasta="C-MOL"):
    """Máscara (n,) de los miembros cuyo balance de caudal cierra: con el caudal diario medido en Los Almendros,
    el Molina no puede quedar bajo 0,3 m³/s ningún día. Es un límite físico del espacio de parámetros: GLUE
    descarta esos sorteos y nautilus les da verosimilitud −∞."""
    try:
        ev.modelo({k: np.asarray(v) for k, v in p.items()}, lote=n, hasta=hasta)
    except BalanceInvalido as e:
        return ~np.broadcast_to(e.invalidos, (n,))
    return np.ones(n, bool)


def sorteo_valido(ev, sortear, n, fijos, hasta="C-MOL"):
    """n sorteos con balance de caudal válido: se sortea de a n y se descartan los inválidos (el prior queda
    truncado al espacio físico). `sortear(k)` devuelve k sorteos; `fijos(k)` los parámetros fijos."""
    partes, total, intentos = [], 0, 0
    while total < n:
        q = sortear(n)
        ok = validos(ev, {**q, **fijos(n)}, n, hasta)
        partes.append({k: v[ok] for k, v in q.items()})
        total += int(ok.sum())
        intentos += n
        if intentos > 50 * n:
            raise SystemExit("casi ningún sorteo cierra el balance de caudal en Los Almendros: revisar los rangos")
    if intentos > n:
        print(f"  balance de caudal: {n} válidos de {intentos} sorteos")
    return {k: np.concatenate([q[k] for q in partes])[:n] for k in partes[0]}


def simular(ev, p, n, hasta, puntos, sin_descarga=False, horas=None, especies=None):
    """Corre n combinaciones. Con `sin_descarga`, el río de fondo: los mismos caudales sin la masa vertida.
    Con `horas`, la simulación se corta ahí; hasta esa hora el resultado es el mismo, bit a bit. Con `especies`
    (nombres), solo esas se transportan: dan lo mismo, bit a bit, y las demás salen como NaN."""
    # Con PASO_MIEMBRO (por omisión, #27) cada miembro usa su propio paso de tiempo: su resultado no depende del
    # lote ni del reparto. Con RIOSIM_PASO=lote, el paso común de antes, el del miembro más restrictivo de todo el lote.
    # Trozos ni muy grandes (dejarían núcleos ociosos) ni muy chicos (numpy vectoriza peor y se
    # quema CPU de más): se reparte entre los núcleos con un piso de MIN_TROZO.
    trozo = min(LOTE, max(MIN_TROZO, math.ceil(n / NUCLEOS))) if NUCLEOS > 1 else LOTE
    trozos = [(a, min(n, a + trozo)) for a in range(0, n, trozo)]
    # El paso de tiempo se fija una vez con TODAS las combinaciones, antes de repartir: así cada
    # miembro avanza igual en uno o en dieciséis procesos.
    n_sub = None
    if not PASO_MIEMBRO:
        m0 = ev.modelo({k: np.asarray(v) for k, v in p.items()}, lote=n, hasta=hasta)
        n_sub = max(1, int(math.ceil((m0.get("salida_min", 10) * 60.0) / Red(m0).paso_maximo(m0.get("cfl", 0.8)))))
    _TRABAJO.update(ev=ev, p=p, hasta=hasta, puntos=puntos, n_sub=n_sub, sin_descarga=sin_descarga, horas=horas, especies=especies)
    if NUCLEOS == 1 or len(trozos) == 1:
        res = []
        for ab in trozos:
            res.append(_lote(ab))
            print(f"  {ab[1]}/{n}", flush=True)
    else:
        ctx = multiprocessing.get_context("fork")     # el hijo hereda _TRABAJO; nada que serializar
        with ProcessPoolExecutor(max_workers=min(NUCLEOS, len(trozos)), mp_context=ctx) as pool:
            fut = [pool.submit(_lote, ab) for ab in trozos]
            res = []
            for i, f in enumerate(fut):               # en orden: el resultado no depende del reparto
                res.append(f.result())
                print(f"  {trozos[i][1]}/{n}", flush=True)
    return res[0][0], np.concatenate([y for _, y in res], axis=2)   # (nt, npuntos, n, ns)


def rangos(ev):
    """Los rangos del prior, con las anulaciones de RIOSIM_RANGOS. Se conserva la escala (log o
    lineal) del rango original; con los dos extremos iguales el parámetro queda fijo."""
    out = dict(ev.cfg["rangos"])
    for k, v in RANGOS.items():
        lo, hi = (float(x) for x in v.split(":"))
        out[k] = {**out.get(k, {}), "min": lo, "max": hi, "log": out.get(k, {}).get("log", False) and lo > 0 and hi > lo}
    return out


def observaciones(ev):
    """Las series del puntaje de GLUE (riosim/observaciones.py): laboratorio SMA y conductividad en los
    puntos de control, más la carga integrada en Los Almendros si PESO_CARGA > 0."""
    if id(ev) not in _OBS:
        _OBS[id(ev)] = O.armar(ev, especies=tuple(PESOS), excluir=EXCLUIR, carga=PESO_CARGA > 0)
    return _OBS[id(ev)]


_OBS = {}


def puntaje(ev, t, y, puntos, orden=None):
    """Puntaje de GLUE (riosim/objetivo.py, rmse_ponderado) y el error por serie. `puntos` son los puntos de
    control con que se arman las observaciones; `orden`, el de las columnas de y si se simularon más."""
    obs = observaciones(ev)
    if [pc["punto_sma"] for pc in obs.puntos] != [pc["punto_sma"] for pc in puntos]:
        raise ValueError("puntaje: los puntos no son los puntos de control de evento.json")
    return F.rmse_ponderado(F.residuos(ev, obs, t, y, orden or puntos), PESOS, PESO_CARGA)


PESO_CARGA = float(os.environ.get("RIOSIM_PESO_CARGA", 1.0))
# compatibilidad con los contrastes que los leen de aquí
VENTANAS_CARGA, FONDO_LA_MN, carga_obs, serie_observable = O.VENTANAS_CARGA, O.FONDO_LA_MN, O.carga_obs, F.serie_observable


def a_unidad(ev, p):
    u = {}
    for k, r in rangos(ev).items():
        x = np.asarray(p[k], float)
        u[k] = (np.log10(x) - math.log10(r["min"])) / (math.log10(r["max"]) - math.log10(r["min"])) if r.get("log") \
            else (x - r["min"]) / (r["max"] - r["min"])
    return u


def desde_unidad(ev, u):
    p = {}
    for k, r in rangos(ev).items():
        p[k] = 10 ** (math.log10(r["min"]) + u[k] * (math.log10(r["max"]) - math.log10(r["min"]))) if r.get("log") \
            else r["min"] + u[k] * (r["max"] - r["min"])
    return p


def retenida_jm(ev, pa, M, t, y_jm, y0_jm):
    """Manganeso retenido aguas arriba de Junta Molina en cada miembro (kg): lo descargado menos lo que pasó
    por ese punto sobre el fondo sin descarga (`y0_jm`), con el caudal de Los Almendros del mismo miembro. Restar medianas
    de miembros distintos no da la mediana de la diferencia."""
    e = y_jm - y0_jm
    if "escala_Q_LA" in pa:   # caudal diario medido × escala, en el punto medio de cada paso
        qla = ev.caudal_la_diario()
        hs, qs = np.array([h for h, _ in qla]), np.array([q for _, q in qla])
        tm = (np.asarray(t)[1:] + np.asarray(t)[:-1]) / 2
        q = qs[np.searchsorted(hs, tm, side="right") - 1][:, None] * np.broadcast_to(np.asarray(pa["escala_Q_LA"], float), (M,))
    else:
        q = np.broadcast_to(np.asarray(pa["Q_LA"], float), (M,))[None, :]
    pasa = ((e[1:] + e[:-1]) / 2 * np.diff(t)[:, None] * 3600 * q).sum(0) / 1000
    desc = sum(np.broadcast_to(np.asarray(x["Q"], float), (M,)) * np.broadcast_to(np.asarray(x["comp"]["mn"], float), (M,))
               for x in ev.serie_descarga(pa)) * 3600 / 1000.0
    return desc - pasa


def protegida(rehacer: bool, publicar: bool, salida: Path = None) -> bool:
    """La calibración publicada es la de nautilus (scripts/calibrar_nautilus.py, #73). Una corrida GLUE nueva
    no la sobrescribe salvo que se pida con --glue-publicar; con RIOSIM_SALIDA va a otro archivo."""
    salida = SALIDA if salida is None else salida
    return not rehacer and not publicar and Path(salida).resolve() == PUBLICADA.resolve()


def main(rehacer: bool = False, publicar: bool = False) -> None:
    """Con `rehacer` no sortea nada: vuelve a correr el conjunto ya aceptado (y su mejor miembro, el primero)
    con la descarga y los fijos vigentes. Sirve para corregir la descarga sin cambiar de parámetros."""
    if protegida(rehacer, publicar):
        sys.exit("calibrar.py sin --rehacer-bandas es GLUE y sobrescribiría data/calibracion.json, que es la "
                 "calibración de nautilus (#73). Para calibrar: scripts/calibrar_nautilus.py. Para un experimento "
                 "GLUE: RIOSIM_SALIDA=/ruta/x.json. Para publicar GLUE de todos modos: --glue-publicar.")
    t_ini = time.time()
    ev = Evento()
    rng = np.random.default_rng(SEMILLA)
    puntos = ev.cfg["puntos_control"]
    fijos = lambda n: {k: np.full(n, v) for k, v in ev.cfg["fijos"].items()}

    if rehacer:
        previa = json.loads(SALIDA.read_text())
        pa = {k: np.array(v, float) for k, v in previa["conjunto"].items()}
        for k in pa:
            pa[k][0] = previa["mejor"][k]      # el conjunto se guarda redondeado; el mejor, exacto
        if len(next(iter(pa.values()))) != M:
            raise ValueError("el conjunto guardado no tiene M miembros")
        # parámetros que solo existen en un experimento (factores diarios del residual de nautilus): su rango y
        # nombre vienen de la calibración guardada, para el resumen de salidas()
        for k in pa:
            if k not in ev.cfg["rangos"]:
                r = previa["parametros"][k]
                ev.cfg["rangos"][k] = dict(nombre=r["nombre"], min=r["min"], max=r["max"])
    else:
        if OBJETIVO == "vero":
            import calibrar_nautilus as CN
            prob = CN.Problema(ev)
            if [pc["punto_sma"] for pc in prob.puntos] != [pc["punto_sma"] for pc in puntos]:
                raise SystemExit("la verosimilitud con prensa aguas abajo no se puede usar en las rondas GLUE: "
                                 "RIOSIM_ABAJO=0 RIOSIM_RESIDUAL_DIAS=0 (nautilus las activa por defecto, #73)")
            global puntaje
            _puntaje_glue = puntaje
            puntaje = lambda ev_, t_, y_, pts, orden=None: (-prob.log_l(t_, y_), {})
        print("Ronda 1 (rangos completos)")
        p1 = sorteo_valido(ev, lambda k: muestrear(rangos(ev), k, rng), N, fijos, "C-MOL")
        t, y1 = simular(ev, {**p1, **fijos(N)}, N, "C-MOL", puntos)
        s1, _ = puntaje(ev, t, y1, puntos)

        print("Ronda 2 (caja del mejor 5 %)")
        mejores = np.argsort(s1)[: max(10, N // 20)]
        u1 = a_unidad(ev, p1)
        caja = {}
        for k in ev.cfg["rangos"]:
            lo, hi = u1[k][mejores].min(), u1[k][mejores].max()
            caja[k] = (max(0.0, lo - 0.1 * (hi - lo)), min(1.0, hi + 0.1 * (hi - lo)))
        p2 = sorteo_valido(ev, lambda n_: desde_unidad(ev, {k: lo + rng.random(n_) * (hi - lo) for k, (lo, hi) in caja.items()}),
                           N, fijos, "C-MOL")
        _, y2 = simular(ev, {**p2, **fijos(N)}, N, "C-MOL", puntos)
        s2, _ = puntaje(ev, t, y2, puntos)

        todos = {k: np.concatenate([p1[k], p2[k]]) for k in ev.cfg["rangos"]}
        s = np.concatenate([s1, s2])
        acept = np.argsort(s)[:M]
        pa = {k: v[acept] for k, v in todos.items()}
        print(f"puntaje (RMSE log10): mejor {s.min():.3f}, aceptado ≤ {s[acept].max():.3f}, mediana ronda 1 {np.median(s1):.3f}")
        # toda la muestra, no solo las aceptadas: para los dotty plots y la comparación con nautilus
        guardar_muestra(SALIDA, list(todos), np.column_stack([todos[k] for k in todos]),
                        log_l=-s if OBJETIVO == "vero" else None, puntaje=s,
                        peso=np.isin(np.arange(len(s)), acept).astype(float), ronda=np.repeat([1, 2], N), metodo="glue")

    if OBJETIVO == "vero" and not rehacer:
        puntaje = _puntaje_glue          # las salidas informan el error por punto con el puntaje de siempre
    extra = None
    if rehacer and previa.get("nautilus"):
        # rehacer las bandas de una calibración con nautilus: el método, el objetivo y la evidencia son los suyos
        meta = {k: previa[k] for k in ("objetivo", "metodo", "semilla", "n_ronda", "puntaje_mediana_ronda1")}
        extra = {k: previa[k] for k in ("nautilus", "error_modelo", "prensa_ajuste", "pendiente_ajuste", "rangos_usados", "ajuste_abajo", "ajuste_cierre", "huella_p2")
                 if k in previa}
        return salidas(ev, pa, puntos, meta, rehacer=True, t_ini=t_ini, extra=extra)
    meta = dict(objetivo=dict(ordena="verosimilitud" if OBJETIVO == "vero" else "puntaje", pesos=PESOS, peso_carga=PESO_CARGA, excluidos=sorted(EXCLUIR), n=N),
                metodo="GLUE/ABC por rechazo en dos rondas; puntaje = media cuadrática, por punto, del RMSE en log10 de Mn (peso 1) y Cu (peso 0,5); RM-LA no entra (mezcla incompleta); en Los Almendros, Mn estimado desde la conductividad DGA en línea",
                semilla=SEMILLA, n_ronda=N,
                puntaje_mediana_ronda1=previa["puntaje_mediana_ronda1"] if rehacer else float(np.median(s1)))
    # con la verosimilitud, el mejor es el de mayor verosimilitud: el primero de las aceptadas (están ordenadas)
    salidas(ev, pa, puntos, meta, rehacer=rehacer, mejor=0 if OBJETIVO == "vero" and not rehacer else None, t_ini=t_ini)


def guardar_muestra(salida, nombres, valores, log_l=None, puntaje=None, peso=None, ronda=None, metodo=""):
    """Toda la muestra de una calibración junto a su .json, en un .npz: nombres de los parámetros, valores
    (n, d), verosimilitud o puntaje y peso de cada punto (GLUE: 1 aceptado, 0 no; nautilus: peso del posterior)."""
    n = len(valores)
    nan = np.full(n, np.nan)
    np.savez_compressed(Path(salida).with_suffix(".npz"), nombres=np.array(nombres), valores=np.asarray(valores, float),
                        log_l=nan if log_l is None else np.asarray(log_l, float), puntaje=nan if puntaje is None else np.asarray(puntaje, float),
                        peso=np.ones(n) if peso is None else np.asarray(peso, float), ronda=np.zeros(n, int) if ronda is None else np.asarray(ronda),
                        metodo=np.array(metodo))


def salidas(ev, pa, puntos, meta, rehacer=False, mejor=None, t_ini=None, extra=None):
    """Con el conjunto aceptado `pa` (M miembros): red completa, bandas horarias, masa al mar y SALIDA.
    `mejor` fija el miembro de referencia; si falta, el de menor puntaje (o el primero, con `rehacer`)."""
    t_ini = t_ini or time.time()
    M = len(next(iter(pa.values())))
    fijos = lambda n: {k: np.full(n, v) for k, v in ev.cfg["fijos"].items()}
    print("Red completa con el conjunto aceptado")
    todos_puntos = puntos + ev.cfg["puntos_sin_datos"]
    tf, yf = simular(ev, {**fijos(M), **pa}, M, None, todos_puntos)
    sa, det = puntaje(ev, tf, yf, puntos, todos_puntos)
    if mejor is None:
        mejor = 0 if rehacer else int(np.argmin(sa))
    print(f"puntaje del mejor {sa[mejor]:.4f} (puesto {int((sa < sa[mejor]).sum()) + 1} de {M})")

    # salidas cada 1 h: percentiles 5, 50, 95 y el mejor ajuste
    paso = int(round(60 / ev.cfg["salida_min"]))
    th = tf[::paso]
    ph = ev.ph(yf[::paso])
    print("Red completa sin descarga (fondo con los caudales de cada día)")
    _, y0 = simular(ev, {**fijos(M), **pa}, M, None, todos_puntos, sin_descarga=True)
    var = {"mn": yf[::paso, :, :, ESPECIES.index("mn")], "cu": yf[::paso, :, :, ESPECIES.index("cu")],
           "so4": yf[::paso, :, :, ESPECIES.index("so4")], "ph": ph}
    r3 = lambda a: [float(f"{x:.3g}") for x in a]
    bandas = {}
    for j, pc in enumerate(todos_puntos):
        nombre = pc.get("punto_sma", pc.get("id"))
        bandas[nombre] = {v: dict(p05=r3(np.percentile(a[:, j, :], 5, axis=1)), p50=r3(np.percentile(a[:, j, :], 50, axis=1)),
                                  p95=r3(np.percentile(a[:, j, :], 95, axis=1)), mejor=r3(a[:, j, mejor]))
                          for v, a in var.items()}
        for v in ("mn", "cu", "so4"):      # mediana del río sin descarga: el exceso se mide contra esta serie
            bandas[nombre][v]["fondo"] = r3(np.median(y0[::paso, j, :, ESPECIES.index(v)], axis=1))
    # miembro representativo: el de curva de Mn más parecida a la mediana del conjunto, en todos los puntos y horas
    lmn = np.log10(np.maximum(var["mn"], 1e-6))
    dist = np.abs(lmn - np.median(lmn, axis=2, keepdims=True)).mean(axis=(0, 1))
    rep = int(np.argmin(dist))
    print(f"representativo: miembro {rep}, a ×{10 ** dist[rep]:.2f} de la mediana (el mejor, a ×{10 ** dist[mejor]:.2f})")
    # masa que llega al mar: caudal de cada día por el exceso sobre el fondo de ese mismo momento
    print("Masa al mar: conjunto sin pérdida (cota conservativa)")
    imar = next(j for j, pc in enumerate(todos_puntos) if pc.get("id") == "MAR")
    pf = {**fijos(M), **pa}
    mm = ev.modelo(pf, lote=M)
    q_mar = caudal_en(Red(mm), next(t["id"] for t in mm["tramos"] if t["a"] == "MAR"), tf)
    # sin pérdida en ningún tramo: también se anulan las pérdidas propias de aguas abajo (scripts/ajuste_abajo.py)
    psp = {**pf, "k_mn": np.zeros(M), "k_cu": np.zeros(M),
           **{k: np.zeros(M) for k in ("k_mn_abajo", "k_cu_bajo") if k in pf}}
    _, ycons = simular(ev, psp, M, None, [todos_puntos[imar]])
    _, ycons0 = simular(ev, psp, M, None, [todos_puntos[imar]], sin_descarga=True)
    # Cu con la pérdida más alta que admiten las muestras DGA aguas abajo (#70): junto con «sin pérdida», acota
    # el Cu que llega al mar, que la calibración no acota (k_cu queda pegado al borde inferior del prior)
    print(f"Masa al mar: Cu con k_cu = {K_CU_ALTO} /h (#70)")
    pca = {**pf, **{k: np.full(M, K_CU_ALTO) for k in ("k_cu", "k_cu_bajo") if k in pf}}
    _, ycu_alto = simular(ev, pca, M, None, [todos_puntos[imar]])
    _, ycu_alto0 = simular(ev, pca, M, None, [todos_puntos[imar]], sin_descarga=True)
    dts = ev.cfg["salida_min"] * 60.0
    serie = ev.serie_descarga(pf)
    mar = {}
    for esp in ("mn", "cu"):
        i = ESPECIES.index(esp)
        cal = masa_acumulada(q_mar, yf[:, imar, :, i] - y0[:, imar, :, i], dts)       # kg, (nt, M)
        con = masa_acumulada(q_mar, ycons[:, 0, :, i] - ycons0[:, 0, :, i], dts)
        desc = sum(np.broadcast_to(np.asarray(x["Q"], float), (M,)) * np.broadcast_to(np.asarray(x["comp"][esp], float), (M,))
                   for x in serie) * 3600 / 1000.0
        if np.any(con[-1] > desc * 1.001):      # sin pérdida no puede llegar más de lo que se vertió
            raise AssertionError(f"{esp}: la masa en el mar sin pérdida supera la descargada")
        q = lambda v: dict(p05=float(np.percentile(v, 5)), p50=float(np.median(v)), p95=float(np.percentile(v, 95)), mejor=float(v[mejor]))
        mar[esp] = dict(kg_descargado=q(desc), kg_mar=q(cal[-1]), kg_mar_sin_perdida=q(con[-1]),
                        **({"kg_mar_k_alto": q(masa_acumulada(q_mar, ycu_alto[:, 0, :, i] - ycu_alto0[:, 0, :, i], dts)[-1]), "k_alto": K_CU_ALTO}
                           if esp == "cu" else {}),
                        acum_kg=dict(p05=r3(np.percentile(cal[::paso], 5, axis=1)), p50=r3(np.median(cal[::paso], axis=1)), sin_perdida_p50=r3(np.median(con[::paso], axis=1)), p95=r3(np.percentile(cal[::paso], 95, axis=1)),
                                     mejor=r3(cal[::paso, mejor]), sin_perdida=r3(con[::paso, mejor]),
                                     sin_perdida_p95=r3(np.percentile(con[::paso], 95, axis=1))))
        if esp == "mn":
            jm = next(j for j, pc in enumerate(todos_puntos) if pc.get("punto_sma") == "RM-LA")
            mar[esp]["kg_retenido_jm"] = q(retenida_jm(ev, pf, M, tf, yf[:, jm, :, i], y0[:, jm, :, i]))
        print(f"  {esp}: descargado {mar[esp]['kg_descargado']['p50']/1000:.0f} t, al mar {mar[esp]['kg_mar']['p50']/1000:.1f} t "
              f"({mar[esp]['kg_mar']['p05']/1000:.1f}–{mar[esp]['kg_mar']['p95']/1000:.1f}); sin pérdida {mar[esp]['kg_mar_sin_perdida']['p50']/1000:.1f} t")

    campos_mar(ev, th, q_mar[::paso], yf[::paso, imar] - y0[::paso, imar], mejor)

    resumen = {k: dict(nombre=ev.cfg["rangos"][k]["nombre"], min=ev.cfg["rangos"][k]["min"], max=ev.cfg["rangos"][k]["max"],
                       p05=float(np.percentile(v, 5)), p50=float(np.median(v)), p95=float(np.percentile(v, 95)),
                       mejor=float(v[mejor])) for k, v in pa.items()}
    entradas = [RAIZ / "data" / "evento.json", RAIZ / "data" / "sma" / "mediciones.csv", RAIZ / "data" / "sma" / "descargas.csv",
                RAIZ / "data" / "dga_linea" / "los_almendros.csv",
                RAIZ / "data" / "dga_linea" / "san_francisco.csv",
                RAIZ / "data" / "osm" / "trazado.json", RAIZ / "data" / "dga_mapocho_alto.csv"]
    out = dict(
        **({"series_rehechas": "parámetros de la calibración anterior; series recalculadas con la descarga vigente"} if rehacer else {}),
        **meta, aceptados=M, puntaje_mejor=float(sa[mejor]), puntaje_corte=float(sa.max()),
        error_por_punto={f"{a}|{b}": dict(mejor=float(v[mejor]), mediana=float(np.median(v))) for (a, b), v in det.items()},
        parametros=resumen, mejor=ev.cfg["fijos"] | {k: float(v[mejor]) for k, v in pa.items()},
        representativo=dict(miembro=rep, distancia=float(10 ** dist[rep]), puntaje=float(sa[rep]),
                            parametros=ev.cfg["fijos"] | {k: float(v[rep]) for k, v in pa.items()}),
        conjunto={k: [float(f"{x:.4g}") for x in v] for k, v in pa.items()},
        t_h=[float(x) for x in th], bandas=bandas, mar=mar,
        entradas={str(p.relative_to(RAIZ)): hashlib.sha256(p.read_bytes()).hexdigest() for p in entradas},
        **(extra or {}))
    SALIDA.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")) + "\n")
    print(json.dumps(resumen, ensure_ascii=False, indent=1))
    print({k: round(v["mejor"], 3) for k, v in out["error_por_punto"].items()})
    print(f"listo en {time.time() - t_ini:.0f} s -> {SALIDA}")


def campos_mar(ev, th, q_mar, exceso, mejor):
    """Flujo al mar por especie y miembro (exceso sobre el río sin descarga, kg/s) y, con él, los campos en el mar
    con bandas (#63, scripts/mar/ponderar.py). q_mar: caudal vigente en cada hora, forma (nt, M). exceso:
    concentración en la desembocadura menos la del río sin descarga a la misma hora, forma (nt, M, especies)."""
    flujos = {esp: q_mar * exceso[:, :, ESPECIES.index(esp)] / 1000.0 for esp in ("mn", "cu", "so4")}
    sys.path.insert(0, str(RAIZ / "scripts" / "mar"))
    import ponderar as PM
    PM.guardar_flujo(th, flujos, mejor)
    PM.ponderar(ev)


def agregar_mar() -> None:
    """Rehace los campos en el mar con el conjunto vigente de data/calibracion.json, sin recalibrar: simula
    los miembros aceptados hasta la desembocadura y pondera la respuesta de la deriva.

        uv run python scripts/calibrar.py --mar
    """
    ev = Evento(RAIZ)
    cal = json.loads(SALIDA.read_text())
    pa = {k: np.asarray(v, float) for k, v in cal["conjunto"].items()}
    M = len(next(iter(pa.values())))
    pf = {**{k: np.full(M, v) for k, v in ev.cfg["fijos"].items()}, **pa}
    mar = [p for p in ev.cfg["puntos_sin_datos"] if p.get("id") == "MAR"]
    t, y = simular(ev, pf, M, None, mar)
    _, y0 = simular(ev, pf, M, None, mar, sin_descarga=True)
    mm = ev.modelo(pf, lote=M)
    q_mar = caudal_en(Red(mm), next(x["id"] for x in mm["tramos"] if x["a"] == "MAR"), t)
    paso = int(round(60 / ev.cfg["salida_min"]))
    mejor = 0     # el conjunto se guarda con el mejor primero (ver agregar_retenida)
    campos_mar(ev, t[::paso], q_mar[::paso], y[::paso, 0] - y0[::paso, 0], mejor)


def verificar_paralelo(n=40):
    """Comprueba que repartir el trabajo entre procesos no cambia ni un bit del resultado.

        uv run python scripts/calibrar.py --verificar-paralelo [n]
    """
    global NUCLEOS
    ev = Evento()
    fijos = lambda k: {c: np.full(k, v) for c, v in ev.cfg["fijos"].items()}
    rng = np.random.default_rng(SEMILLA)
    p = {**sorteo_valido(ev, lambda k: muestrear(rangos(ev), k, rng), n, fijos), **fijos(n)}
    ys = {}
    for nucleos in (1, max(2, os.cpu_count() or 2)):
        NUCLEOS = nucleos
        t0 = time.time()
        _, ys[nucleos] = simular(ev, p, n, "C-MOL", ev.cfg["puntos_control"])
        print(f"  {nucleos} núcleo(s): {time.time() - t0:.1f} s")
    a_, b_ = ys.values()
    iguales = np.array_equal(a_, b_)
    print(f"{'idéntico bit a bit' if iguales else 'DIFERENTE: máx |dif| = %.3e' % np.max(np.abs(a_ - b_))}")
    return 0 if iguales else 1


def agregar_retenida() -> None:
    """Agrega la masa retenida por miembro a data/calibracion.json sin tocar nada más: vuelve a simular el
    conjunto aceptado hasta Junta Molina con los mismos parámetros. No es una recalibración."""
    ev = Evento(RAIZ)
    cal = json.loads(SALIDA.read_text())
    pa = {k: np.asarray(v, float) for k, v in cal["conjunto"].items()}
    M = len(next(iter(pa.values())))
    pf = {**{k: np.full(M, v) for k, v in ev.cfg["fijos"].items()}, **pa}
    pc = [p for p in ev.cfg["puntos_control"] if p["punto_sma"] == "RM-LA"]
    t, y = simular(ev, pf, M, "C-MOL", pc)
    _, y0 = simular(ev, pf, M, "C-MOL", pc, sin_descarga=True)
    r = retenida_jm(ev, pf, M, t, y[:, 0, :, ESPECIES.index("mn")], y0[:, 0, :, ESPECIES.index("mn")])
    cal["mar"]["mn"]["kg_retenido_jm"] = dict(p05=float(np.percentile(r, 5)), p50=float(np.median(r)), p95=float(np.percentile(r, 95)), mejor=float(r[0]))
    SALIDA.write_text(json.dumps(cal, ensure_ascii=False, separators=(",", ":")) + "\n")
    print("retenido aguas arriba de Junta Molina (t):", {k: round(v / 1000, 1) for k, v in cal["mar"]["mn"]["kg_retenido_jm"].items()})


if __name__ == "__main__":
    if "--mar" in sys.argv:
        sys.exit(agregar_mar())
    if "--retenida" in sys.argv:
        sys.exit(agregar_retenida())
    if "--verificar-paralelo" in sys.argv:
        i = sys.argv.index("--verificar-paralelo")
        sys.exit(verificar_paralelo(int(sys.argv[i + 1]) if len(sys.argv) > i + 1 else 40))
    main(rehacer="--rehacer-bandas" in sys.argv, publicar="--glue-publicar" in sys.argv)
