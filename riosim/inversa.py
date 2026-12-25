"""La descarga como problema inverso lineal (#45): reconstruir s(t) sin suponer su forma.

Con la hidráulica de un miembro fija (caudales, velocidad, dispersión, pérdida), la concentración de una
especie en cualquier punto del río es afín en el flujo de masa que entra por la descarga:

    c(t) = c₀(t) + Σ_b G_b(t) · s_b

- s_b: flujo de masa en exceso sobre el fondo del San Francisco (g/s), constante en el bloque b de la base.
- c₀: el río sin esa masa (el agua de Q_hid entra con la química de fondo).
- G_b: la respuesta a 1 g/s durante el bloque b (función de Green), simulada con el mismo modelo y fondo
  cero. Todas las columnas salen de una sola simulación por lotes, repartida entre núcleos.

La afinidad es exacta en el modelo (la pérdida actúa sobre el exceso sobre el fondo y la descarga nace en
la cabecera, donde la mezcla del nodo es el fondo), salvo por el limitador de van Leer, que no es lineal:
`Transporte.prueba_superposicion` mide cuánto pesa.

La verosimilitud es la de scripts/calibrar_nautilus.py (log-normal, σ por serie integrada con Jeffreys):

    f(s) = Σ_j (n_j / 2) · log( media de e² en la serie j ),   e = log10(modelo / medido),

y se minimiza f(s) + λ·R(s) con s ≥ 0 (L-BFGS-B). R es la variación total suavizada (fuente casi constante
por tramos, con saltos) o la suma de diferencias al cuadrado (fuente suave). λ sale de la curva L.
"""
from __future__ import annotations

import math
import multiprocessing
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass, field
from typing import NamedTuple

import numpy as np
from scipy.optimize import minimize

from .red_nb import ESPECIES, Red

Q_INYECCION = 1e-3   # m³/s con que entra la masa en las respuestas: con fondo cero da lo mismo cualquiera ≤ Q_hid
PISO = 1e-6          # concentración mínima antes del logaritmo, como en calibrar_nautilus


# ── Base temporal ─────────────────────────────────────────────────────────────────────────────────────

@dataclass(frozen=True)
class Base:
    """Bloques de `bloque_h` horas entre `inicio_h` y `fin_h` (el último puede ser más corto)."""
    inicio_h: float
    fin_h: float
    bloque_h: float

    @property
    def bordes(self) -> np.ndarray:
        return np.append(np.arange(self.inicio_h, self.fin_h - 1e-9, self.bloque_h), self.fin_h)

    @property
    def n(self) -> int:
        return len(self.bordes) - 1

    @property
    def centros(self) -> np.ndarray:
        b = self.bordes
        return (b[:-1] + b[1:]) / 2

    @property
    def duracion_h(self) -> np.ndarray:
        return np.diff(self.bordes)

    def horaria(self, horas: int) -> np.ndarray:
        """(horas, n): fracción de cada hora [h, h+1) que cae en cada bloque. s_horaria = horaria · s."""
        h = np.arange(horas, dtype=float)[:, None]
        b = self.bordes
        return np.clip(np.minimum(h + 1, b[None, 1:]) - np.maximum(h, b[None, :-1]), 0.0, 1.0)

    def promediar(self, s_horaria: np.ndarray) -> np.ndarray:
        """De una serie horaria al promedio de cada bloque."""
        return self.horaria(len(s_horaria)).T @ s_horaria / self.duracion_h

    def masa_kg(self, s: np.ndarray) -> float:
        return float(np.sum(s * self.duracion_h) * 3.6)   # g/s · h → kg


# ── El modelo con la hidráulica fija ──────────────────────────────────────────────────────────────────

_TRABAJO: dict = {}


def _simular_trozo(ab):
    """Columnas [a, b) de la respuesta, en este proceso o en uno hijo (fork: hereda _TRABAJO sin copiarlo)."""
    a, b = ab
    tr, S = _TRABAJO["transporte"], _TRABAJO["S"]
    return tr._simular(tr._modelo_respuesta(S[:, a:b]))


class Transporte:
    """El modelo del evento para una especie, con la hidráulica del miembro `p` fija.

    Las tres simulaciones que hacen falta comparten la red, los caudales y el paso de tiempo:
    `directo` (el miembro tal cual), `sin_descarga` (c₀) y `respuesta` (G, con fondo cero).
    """

    def __init__(self, ev, p: dict, especie: str, puntos: list, hasta: str, nucleos: int = 1):
        self.ev, self.especie, self.nucleos = ev, especie, max(1, nucleos)
        self.i = ESPECIES.index(especie)
        self.m = ev.modelo({k: np.atleast_1d(np.asarray(v, float)) for k, v in p.items()}, lote=1, hasta=hasta)
        self.m["observar"], _ = ev.celdas_observadas(self.m, puntos)
        red = Red(self.m)
        self.m["n_sub"] = max(1, math.ceil(self.m["salida_min"] * 60.0 / red.paso_maximo(self.m.get("cfl", 0.8))))
        self.horas = int(self.m["horas"])
        self.q_hid = self._q_hid_horario()
        d = self.m["descarga"]
        self.fondo_descarga = float(np.ravel(self.m["aportes"][d["nodo"]]["comp"][especie])[0])

    def _q_hid_horario(self) -> np.ndarray:
        d = self.m["descarga"]
        q = np.full(self.horas, float(np.ravel(d["Q_hid"])[0]))
        for h, v in d.get("Q_hid_t", []):
            q[int(math.ceil(h)):] = float(np.ravel(v)[0])
        return q

    # simulaciones

    def _simular(self, m) -> np.ndarray:
        t, y, _ = Red(m).simular()
        self.t = t
        return y[..., self.i]                                    # (nt, npuntos, B)

    def directo(self) -> np.ndarray:
        return self._simular(self.m)

    def sin_descarga(self) -> np.ndarray:
        """c₀: toda el agua de Q_hid entra con la mezcla del nodo (el fondo), sin masa propia."""
        d = dict(self.m["descarga"], serie=[dict(inicio_h=0.0, fin_h=1.0, Q=0.0, comp={})])
        return self._simular(dict(self.m, descarga=d))

    def _modelo_respuesta(self, S: np.ndarray) -> dict:
        """Fondo cero en todos los aportes y, en cada hora, la masa S[h, :] (g/s, una columna por miembro)."""
        B = S.shape[1]
        cero = {e: 0.0 for e in ESPECIES}
        aportes = {n: dict(a, comp=cero) for n, a in self.m["aportes"].items()}
        serie = []
        for h in np.flatnonzero(np.any(S != 0, axis=1)):
            q = min(Q_INYECCION, self.q_hid[h])
            if q <= 0:
                raise ValueError(f"hay masa en la hora {h}, pero ahí la descarga no tiene caudal (Q_hid = 0)")
            serie.append(dict(inicio_h=float(h), fin_h=float(h + 1), Q=q, comp={**cero, self.especie: S[h] / q}))
        d = dict(self.m["descarga"], serie=serie or [dict(inicio_h=0.0, fin_h=1.0, Q=0.0, comp={})])
        return dict(self.m, aportes=aportes, descarga=d, lote=B)

    def respuesta(self, S: np.ndarray) -> np.ndarray:
        """(nt, npuntos, B): la respuesta a cada columna de S (horas, B), con fondo cero."""
        B = S.shape[1]
        trozo = max(1, math.ceil(B / self.nucleos))
        trozos = [(a, min(B, a + trozo)) for a in range(0, B, trozo)]
        if len(trozos) == 1:
            return self._simular(self._modelo_respuesta(S))
        _TRABAJO.update(transporte=self, S=S)
        ctx = multiprocessing.get_context("fork")
        with ProcessPoolExecutor(max_workers=len(trozos), mp_context=ctx) as pool:
            partes = list(pool.map(_simular_trozo, trozos))
        self.t = np.arange(partes[0].shape[0]) * self.m["salida_min"] / 60.0
        return np.concatenate(partes, axis=2)

    # la fuente del miembro y la prueba de linealidad

    def fuente_modelo(self) -> np.ndarray:
        """s(t) horaria del miembro: lo que supone la calibración paramétrica."""
        return self.flujo_horario(self.m["descarga"]["serie"])

    def flujo_horario(self, serie: list[dict]) -> np.ndarray:
        """De una serie de descarga (bloques horarios de Evento.serie_descarga) al flujo de masa en exceso
        sobre el fondo, g/s por hora: Q·(c − c_fondo), que es lo que la descarga agrega al río."""
        s = np.zeros(self.horas)
        for x in serie:
            q = float(np.ravel(x["Q"])[0])
            c = float(np.ravel(x["comp"][self.especie])[0])
            s[int(x["inicio_h"])] += q * (c - self.fondo_descarga)
        return s

    def prueba_superposicion(self, obs: "Observaciones", base: Base, y0: np.ndarray, G: np.ndarray) -> dict:
        """Cuánto se aleja el modelo de c = c₀ + G·s, en lo que se mide (error relativo por serie):

        - afin: el miembro simulado tal cual contra c₀ + su fuente simulada aparte (fondo y descarga);
        - suma: la fuente del miembro por bloques, simulada de una vez, contra G·s (las columnas sumadas).
          Aquí es donde el limitador de van Leer, que no es lineal, puede romper la superposición.
        """
        s_b = base.promediar(self.fuente_modelo())
        pares = dict(afin=(self.directo(), y0 + self.respuesta(self.fuente_modelo()[:, None])),
                     suma=(self.respuesta(base.horaria(self.horas) @ s_b[:, None]), G @ s_b[:, None]))
        out = {}
        for prueba, (y_a, y_b) in pares.items():
            for la, lb in zip(obs.predecir(self.t, y_a), obs.predecir(self.t, y_b)):
                rel = np.abs(lb.prediccion - la.prediccion) / np.maximum(np.abs(la.prediccion), PISO)
                out.setdefault(la.nombre, {})[prueba] = dict(mediana=float(np.median(rel)), maximo=float(np.max(rel)))
        return out


# ── Lo que se mide ────────────────────────────────────────────────────────────────────────────────────

class Lectura(NamedTuple):
    """Lo que leería una serie: una predicción por miembro del lote, junto a lo medido."""
    nombre: str
    t_h: np.ndarray           # (n_obs,) hora de cada dato (la del centro de la ventana en la carga y la prensa)
    prediccion: np.ndarray    # (n_obs, B)
    medido: np.ndarray        # (n_obs,)


class Observaciones:
    """Las mediciones de una especie, con las mismas series de calibrar_nautilus.Problema, y el operador
    que lleva una simulación a lo que leería cada serie. El operador es afín en la simulación, así que
    también lleva c₀ + G a (a₀, A). Dos diferencias con Problema, para que sea afín:
    la prensa compara con la media del día (no la mediana) y la carga no recorta el exceso en cero."""

    def __init__(self, prob, especie: str):
        import calibrar as C                                  # scripts/: lo importa quien arma el Problema
        self.C, self.ev, self.puntos, self.idx = C, prob.ev, prob.puntos, prob.idx
        i = C.ESPECIES.index(especie)
        self.series = [(nombre, j, tt, v) for nombre, j, ii, tt, v, _ in prob.series if ii == i]
        self.prensa = prob.prensa if especie == "mn" else []
        self.carga = especie == "mn" and C.PESO_CARGA > 0 and "carga" not in C.EXCLUIR

    @property
    def ultima_hora(self) -> float:
        return max(float(tt.max()) for _, _, tt, _ in self.series)

    def dia(self, t_h: np.ndarray) -> np.ndarray:
        """Día calendario de cada hora, como cuenta Problema los días con muestra."""
        return np.floor((np.asarray(t_h) + self.ev.t0.hour) / 24).astype(int)

    def predecir(self, t, y) -> list[Lectura]:
        """Lo que leería cada serie en la simulación y (nt, npuntos, B)."""
        C, y4 = self.C, y[..., None]
        out = [Lectura(nombre, tt, C.serie_observable(self.ev, t, y4, self.idx[j], self.puntos[j], 0, tt).T, v)
               for nombre, j, tt, v in self.series]
        if self.carga:
            jla = next(j for j, pc in enumerate(self.puntos) if pc["punto_sma"] == "DGA-LA")
            th, pred, med = [], [], []
            for a, b in C.VENTANAS_CARGA:
                tt, qq, vv = C.carga_obs(self.ev, a, b)
                sim = C.serie_observable(self.ev, t, y4, self.idx[jla], self.puntos[jla], 0, tt)
                th.append((tt[0] + tt[-1]) / 2)
                pred.append(((sim - C.FONDO_LA_MN) * qq[None, :]).sum(axis=1))
                med.append((np.maximum(vv - C.FONDO_LA_MN, 0) * qq).sum())
            out.append(Lectura("carga|DGA-LA", np.array(th), np.array(pred), np.array(med)))
        if self.prensa:
            out.append(Lectura("prensa|aguas abajo",
                               np.array([(h0 + h1) / 2 for _, h0, h1, *_ in self.prensa]),
                               np.array([y[(t >= h0) & (t <= h1), j, :].mean(axis=0) for j, h0, h1, *_ in self.prensa]),
                               np.array([v for _, _, _, v, *_ in self.prensa])))
        return out

    def lineal(self, t, y0, G) -> list["Serie"]:
        """Las series como funciones afines de s: predicción = a₀ + A·s."""
        base = self.predecir(t, y0)
        resp = self.predecir(t, y0 + G)                       # c₀ + G_b por columna; restar c₀ deja L·G_b
        return [Serie(b.nombre, self.dia(b.t_h), b.prediccion[:, 0], r.prediccion - b.prediccion, b.medido)
                for b, r in zip(base, resp)]


@dataclass
class Serie:
    """Una serie como función afín de la fuente: lo que leería con s es a₀ + A·s."""
    nombre: str
    dia: np.ndarray       # (n_obs,) día calendario de cada dato
    a0: np.ndarray        # (n_obs,) predicción sin masa en la descarga
    A: np.ndarray         # (n_obs, n_bloques)
    medido: np.ndarray    # (n_obs,)

    @property
    def dias(self) -> int:
        """Días distintos con muestra: el n de la verosimilitud (las muestras de un día no son independientes)."""
        return len(np.unique(self.dia))

    def tomar(self, sel: np.ndarray) -> "Serie":
        return Serie(self.nombre, self.dia[sel], self.a0[sel], self.A[sel], self.medido[sel])


# ── Desajuste y regularización ────────────────────────────────────────────────────────────────────────

class Desajuste:
    """f(s) = −log L de calibrar_nautilus, con su gradiente: Σ_j (n_j/2)·log(media de e²)."""

    def __init__(self, series: list[Serie]):
        self.series = series
        self.dias = [s.dias for s in series]

    @staticmethod
    def residuos(serie: Serie, s: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        """(c, e, activo): la predicción con piso, e = log10(c/medido) y dónde no actúa el piso."""
        c = serie.a0 + serie.A @ s
        cc = np.maximum(c, PISO)
        return cc, np.log10(cc / serie.medido), c > PISO

    def __call__(self, s: np.ndarray) -> tuple[float, np.ndarray]:
        f, g = 0.0, np.zeros_like(s)
        for serie, n in zip(self.series, self.dias):
            c, e, activo = self.residuos(serie, s)
            m = np.mean(e ** 2) + 1e-12
            f += 0.5 * n * math.log(m)
            g += (n / (m * len(e))) * (serie.A.T @ (activo * e / (c * math.log(10))))
        return f, g

    def sigmas(self, s: np.ndarray) -> dict[str, float]:
        """Factor de error típico por serie, 10^rms(e), como lo informa calibrar_nautilus."""
        return {serie.nombre: float(10 ** math.sqrt(np.mean(self.residuos(serie, s)[1] ** 2))) for serie in self.series}


def variacion_total(x: np.ndarray, eps: float = 1e-3) -> tuple[float, np.ndarray]:
    """Σ √(Δx² + ε²) − ε: tramos casi constantes con saltos; ε la deja derivable en Δx = 0."""
    d = np.diff(x)
    r = np.sqrt(d * d + eps * eps)
    w = d / r
    g = np.zeros_like(x)
    g[:-1] -= w
    g[1:] += w
    return float(np.sum(r - eps)), g


def suavidad(x: np.ndarray) -> tuple[float, np.ndarray]:
    """Σ Δx²: fuente suave (Tikhonov de primer orden)."""
    d = np.diff(x)
    g = np.zeros_like(x)
    g[:-1] -= 2 * d
    g[1:] += 2 * d
    return float(np.sum(d * d)), g


REGULARIZADORES = {"tv": variacion_total, "suave": suavidad}


# ── Reconstrucción ────────────────────────────────────────────────────────────────────────────────────

@dataclass
class Reconstruccion:
    lam: float
    s: np.ndarray          # g/s por bloque
    desajuste: float       # f(s) = −log L
    rugosidad: float       # R(s/escala)
    convergio: bool
    mensaje: str = ""
    sigmas: dict = field(default_factory=dict)


def reconstruir(desajuste: Desajuste, lam: float, n: int, regularizador: str = "tv", escala: float = 1.0,
                x0: np.ndarray | None = None) -> Reconstruccion:
    """argmin f(s) + λ·R(s/escala) con s ≥ 0. La escala deja λ sin unidades (x = s/escala es de orden 1)."""
    R = REGULARIZADORES[regularizador]

    def objetivo(x):
        f, g = desajuste(escala * x)
        r, gr = R(x)
        return f + lam * r, escala * g + lam * gr

    x0 = np.ones(n) if x0 is None else np.maximum(x0, 1e-6)
    res = minimize(objetivo, x0, jac=True, method="L-BFGS-B", bounds=[(0.0, None)] * n,
                   options=dict(maxiter=20000, maxfun=50000))
    s = escala * res.x
    return Reconstruccion(lam, s, desajuste(s)[0], R(res.x)[0], bool(res.success), str(res.message), desajuste.sigmas(s))


def curva_l(desajuste: Desajuste, lams, n: int, regularizador: str = "tv", escala: float = 1.0,
            x0: np.ndarray | None = None) -> list[Reconstruccion]:
    """Una reconstrucción por λ, de mayor a menor, cada una partiendo de la anterior."""
    out = []
    for lam in sorted(lams, reverse=True):
        r = reconstruir(desajuste, lam, n, regularizador, escala, x0)
        x0 = r.s / escala
        out.append(r)
    return out[::-1]


def esquina(curva: list[Reconstruccion]) -> int:
    """El codo de la curva L: con f y log R llevados a [0, 1], el punto más cerca del origen (el mejor
    ajuste y la fuente más simple a la vez). Con λ chico la solución deja de cambiar y los puntos se
    repiten; no mueven el criterio. Ante un empate gana el λ mayor."""
    f = np.array([r.desajuste for r in curva])
    lr = np.log10(np.maximum([r.rugosidad for r in curva], 1e-12))
    dist = np.hypot((f - f.min()) / (np.ptp(f) or 1.0), (lr - lr.min()) / (np.ptp(lr) or 1.0))
    return int(len(dist) - 1 - np.argmin(dist[::-1]))


def validacion_cruzada(series: list[Serie], sigma: dict[str, float], lams, n: int, pliegues: int = 5,
                       regularizador: str = "tv", escala: float = 1.0, x0: np.ndarray | None = None
                       ) -> tuple[np.ndarray, np.ndarray]:
    """Qué tan bien predice cada λ los días que no vio.

    Los días con muestra se reparten en `pliegues` grupos intercalados (el k-ésimo día va al grupo k mod
    pliegues), así cada grupo recorre todo el evento. Por grupo se reconstruye con el resto y se evalúa lo
    dejado fuera con la densidad log-normal, −log p = Σ e² / (2σ²) + constante.

    `sigma` (log10, por serie) es el error del modelo que estimó la calibración. No se estima del ajuste:
    con λ chico la reconstrucción clava las series de pocos datos (4 de las 5 de prensa, una de las dos
    ventanas de carga) y una σ ≈ 0 haría infinito el castigo de lo dejado fuera.

    Devuelve los λ ordenados y −log p de cada grupo (pliegues, λ): menor es mejor.
    """
    lams = np.sort(np.asarray(lams, float))
    dias = np.unique(np.concatenate([s.dia for s in series]))
    grupo = dict(zip(dias, np.arange(len(dias)) % pliegues))
    puntaje = np.zeros((pliegues, len(lams)))
    for g in range(pliegues):
        fuera = [np.array([grupo[d] == g for d in s.dia]) for s in series]
        entreno = Desajuste([s.tomar(~m) for s, m in zip(series, fuera) if (~m).any()])
        prueba = [s.tomar(m) for s, m in zip(series, fuera) if m.any()]
        for i, r in enumerate(curva_l(entreno, lams, n, regularizador, escala, x0)):
            puntaje[g, i] = sum(np.sum(Desajuste.residuos(s, r.s)[1] ** 2) / (2 * sigma[s.nombre] ** 2) for s in prueba)
    return lams, puntaje


def un_error_estandar(puntaje: np.ndarray) -> int:
    """El λ más grande (la fuente más simple) cuyo puntaje medio queda a menos de un error estándar del
    mejor. El error estándar sale de la dispersión entre grupos. `puntaje` es (pliegues, λ), con λ creciente."""
    media = puntaje.mean(axis=0)
    i = int(np.argmin(media))
    tope = media[i] + puntaje[:, i].std(ddof=1) / math.sqrt(len(puntaje))
    return int(np.flatnonzero(media <= tope).max())
