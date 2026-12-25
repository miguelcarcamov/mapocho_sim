"""La descarga como problema inverso lineal (#45): reconstruir la fuente sin suponer su forma.

Con la hidráulica de un miembro fija (caudales, velocidad, dispersión, pérdida), la concentración de cada
especie en cualquier punto del río es afín en el flujo de masa que entra por la descarga:

    c_e(t) = c₀_e(t) + Σ_k G_ek(t) · x_k

- x: la incógnita, en una de dos parametrizaciones (`FuenteMasa`, `FuenteAguas`):
  · el flujo de masa de una especie en exceso sobre el fondo del San Francisco (g/s), por bloque de la base;
  · el caudal de cada tipo de agua (neutralizada, PLS; m³/s) por bloque, que lleva a cada especie
    Δc_e(t)·q(t), con Δc la composición del agua sobre el fondo. Así Mn, Cu y SO4 se ajustan a la vez y
    el resultado se lee como caudal frente al informado.
- c₀: el río sin esa masa (el agua de Q_hid entra con la química de fondo).
- G_k: la respuesta a la columna k (función de Green), simulada con el mismo modelo y fondo cero. Todas
  las columnas y especies salen de una sola simulación por lotes, repartida entre núcleos.

La afinidad es exacta en el modelo (la pérdida actúa sobre el exceso sobre el fondo y la descarga nace en
la cabecera, donde la mezcla del nodo es el fondo), salvo por el limitador de van Leer, que no es lineal:
`Transporte.prueba_superposicion` mide cuánto pesa. En la parametrización por caudales el caudal
hidráulico Q_hid queda el del miembro: el agua que falta o sobra cambia la masa, no la hidráulica.

La verosimilitud es la de scripts/calibrar_nautilus.py (log-normal, σ por serie integrada con Jeffreys):

    f(x) = Σ_j (n_j / 2) · log( media de e² en la serie j ),   e = log10(modelo / medido),

y se minimiza f(x) + λ·R(x) con x ≥ 0 (L-BFGS-B). R es la variación total suavizada (fuente casi constante
por tramos, con saltos) o la suma de diferencias al cuadrado (fuente suave), por tramo contiguo de cada
componente. λ sale de la validación cruzada, o del codo de la curva L cuando la validación no lo acota.
"""
from __future__ import annotations

import math
import multiprocessing
from collections.abc import Callable
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass, field
from typing import NamedTuple

import numpy as np
from scipy.optimize import minimize

from .evento import Evento, horas
from .red import ESPECIES, Red, comp_descarga

Q_INYECCION = 1e-3   # m³/s con que entra la masa en las respuestas: con fondo cero da lo mismo cualquiera ≤ Q_hid
PISO = 1e-6          # concentración mínima antes del logaritmo, como en calibrar_nautilus


# ── Base temporal ─────────────────────────────────────────────────────────────────────────────────────

@dataclass(frozen=True)
class Base:
    """Bloques de `bloque_h` horas entre `inicio_h` y `fin_h` (el último puede ser más corto). Con `cortes`,
    los bordes son esos (ver `refinada`)."""
    inicio_h: float
    fin_h: float
    bloque_h: float
    cortes: tuple[float, ...] = ()

    @property
    def bordes(self) -> np.ndarray:
        if self.cortes:
            return np.array(self.cortes, float)
        return np.append(np.arange(self.inicio_h, self.fin_h - 1e-9, self.bloque_h), self.fin_h)

    def refinada(self, ventanas: list[tuple[float, float]], fino_h: float) -> Base:
        """La misma base con bloques de `fino_h` horas dentro de las ventanas: un pulso corto (una solución
        ácida de pocas horas) no se puede representar con bloques de 6 h."""
        b = set(self.bordes.tolist())
        for a, z in ventanas:
            a, z = max(a, self.inicio_h), min(z, self.fin_h)
            b |= set(np.arange(math.floor(a), z, fino_h).tolist()) | {z}
        b = sorted(x for x in b if self.inicio_h <= x <= self.fin_h)
        return Base(self.inicio_h, self.fin_h, self.bloque_h, tuple(b))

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

    def tocan(self, a_h: float, b_h: float) -> np.ndarray:
        """Índices de los bloques que se solapan con [a_h, b_h)."""
        b = self.bordes
        return np.flatnonzero((b[1:] > a_h) & (b[:-1] < b_h))

    def masa_kg(self, s: np.ndarray) -> float:
        return float(np.sum(s * self.duracion_h) * 3.6)   # g/s · h → kg


# ── La incógnita ──────────────────────────────────────────────────────────────────────────────────────

def _corridas(idx: np.ndarray) -> list[np.ndarray]:
    """Índices consecutivos agrupados: [3, 4, 5, 9, 10] → [[3, 4, 5], [9, 10]]."""
    return np.split(idx, np.flatnonzero(np.diff(idx) > 1) + 1) if len(idx) else []


class Fuente:
    """Cómo se escribe la fuente con el vector x ≥ 0, y cómo pasa x a flujo de masa por especie.

    Cada parametrización declara sus componentes (nombre → bloques de la base que ocupa en x, en orden);
    el regularizador actúa por separado en cada tramo contiguo de bloques de cada componente."""
    base: Base
    componentes: dict[str, np.ndarray]
    unidad: str

    @property
    def n(self) -> int:
        return sum(len(b) for b in self.componentes.values())

    @property
    def tramos(self) -> list[slice]:
        """Trozos de x que el regularizador trata como una curva cada uno."""
        out, i = [], 0
        for b in self.componentes.values():
            for c in _corridas(b):
                out.append(slice(i, i + len(c)))
                i += len(c)
        return out

    def partes(self, x: np.ndarray) -> dict[str, np.ndarray]:
        """Cada componente en toda la base (cero donde no puede haber)."""
        out, i = {}, 0
        for nombre, b in self.componentes.items():
            v = np.zeros(self.base.n)
            v[b] = x[i:i + len(b)]
            out[nombre] = v
            i += len(b)
        return out

    def desde_partes(self, partes: dict[str, np.ndarray]) -> np.ndarray:
        """El inverso de `partes`: lo que caiga fuera de los bloques permitidos se pierde."""
        return np.concatenate([np.asarray(partes.get(n, np.zeros(self.base.n)))[b] for n, b in self.componentes.items()])

    def columnas(self, horas: int) -> dict[str, np.ndarray]:
        """especie → (horas, n): flujo de masa horario (g/s) por unidad de cada elemento de x."""
        raise NotImplementedError

    def flujo(self, x: np.ndarray, horas: int) -> dict[str, np.ndarray]:
        """especie → flujo de masa horario en exceso (g/s)."""
        return {e: M @ x for e, M in self.columnas(horas).items()}

    def totales(self, x: np.ndarray, horas: int) -> dict[str, float]:
        """Masa por especie (kg) y, si corresponde, volumen por componente (m³)."""
        return {f"{e}_kg": float(v.sum() * 3.6) for e, v in self.flujo(x, horas).items()}


class FuenteMasa(Fuente):
    """x = s_b: flujo de masa en exceso de una especie (g/s), constante en cada bloque."""
    unidad = "g/s"

    def __init__(self, base: Base, especie: str):
        self.base, self.especie = base, especie
        self.componentes = {especie: np.arange(base.n)}

    def columnas(self, horas):
        return {self.especie: self.base.horaria(horas)}


@dataclass(frozen=True)
class Agua:
    """Un tipo de agua de la descarga: su composición sobre el fondo, hora a hora, y dónde puede haberla."""
    nombre: str
    exceso: dict[str, np.ndarray]    # especie → (horas,) mg/L (= g/m³) sobre el fondo del San Francisco
    bloques: np.ndarray              # índices de bloque de la base donde se permite caudal


class FuenteAguas(Fuente):
    """x = q_τb: caudal de cada tipo de agua τ (m³/s), constante en cada bloque permitido. La masa de la
    especie e que entra en la hora h es Σ_τ Δc_τe(h)·q_τ(h)."""
    unidad = "m³/s"

    def __init__(self, base: Base, aguas: list[Agua]):
        self.base, self.aguas = base, aguas
        self.componentes = {a.nombre: np.asarray(a.bloques, int) for a in aguas}
        self.especies = sorted(set().union(*(a.exceso for a in aguas)), key=ESPECIES.index)

    def columnas(self, horas):
        P = self.base.horaria(horas)
        return {e: np.hstack([a.exceso[e][:horas, None] * P[:, a.bloques] for a in self.aguas]) for e in self.especies}

    def totales(self, x, horas):
        dur = self.base.duracion_h * 3600.0
        return super().totales(x, horas) | {f"{n}_m3": float(q @ dur) for n, q in self.partes(x).items()}


# ── El modelo con la hidráulica fija ──────────────────────────────────────────────────────────────────

_TRABAJO: dict = {}


def _simular_trozo(ab):
    """Columnas [a, b) de la respuesta, en este proceso o en uno hijo (fork: hereda _TRABAJO sin copiarlo)."""
    a, b = ab
    tr, S = _TRABAJO["transporte"], _TRABAJO["S"]
    return tr._simular(tr._modelo_respuesta({e: M[:, a:b] for e, M in S.items()}))


def combinar(G: np.ndarray, x: np.ndarray) -> np.ndarray:
    """G·x: de las respuestas (nt, npuntos, n, especies) a una simulación (nt, npuntos, 1, especies)."""
    return np.einsum("tpke,k->tpe", G, x)[:, :, None, :]


class Transporte:
    """El modelo del evento con la hidráulica del miembro `p` fija, para todas las especies.

    Las tres simulaciones que hacen falta comparten la red, los caudales y el paso de tiempo:
    `directo` (el miembro tal cual), `sin_descarga` (c₀) y `respuesta` (G, con fondo cero). Todas
    devuelven (nt, npuntos, lote, especies).
    """

    def __init__(self, ev, p: dict, puntos: list, hasta: str, nucleos: int = 1):
        self.ev, self.nucleos = ev, max(1, nucleos)
        self.m = ev.modelo({k: np.atleast_1d(np.asarray(v, float)) for k, v in p.items()}, lote=1, hasta=hasta)
        self.m["observar"], _ = ev.celdas_observadas(self.m, puntos)
        red = Red(self.m)
        self.m["n_sub"] = max(1, math.ceil(self.m["salida_min"] * 60.0 / red.paso_maximo(self.m.get("cfl", 0.8))))
        self.horas = int(self.m["horas"])
        self.q_hid = self._q_hid_horario()
        comp = self.m["aportes"][self.m["descarga"]["nodo"]]["comp"]
        self.fondo_descarga = {e: float(np.ravel(comp[e])[0]) for e in ESPECIES}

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
        return y

    def directo(self) -> np.ndarray:
        return self._simular(self.m)

    def sin_descarga(self) -> np.ndarray:
        """c₀: toda el agua de Q_hid entra con la mezcla del nodo (el fondo), sin masa propia."""
        d = dict(self.m["descarga"], serie=[dict(inicio_h=0.0, fin_h=1.0, Q=0.0, comp={})])
        return self._simular(dict(self.m, descarga=d))

    def _modelo_respuesta(self, S: dict[str, np.ndarray]) -> dict:
        """Fondo cero en todos los aportes y, en cada hora, la masa S[e][h, :] de cada especie (g/s, una
        columna por miembro del lote)."""
        B = next(iter(S.values())).shape[1]
        cero = {e: 0.0 for e in ESPECIES}
        aportes = {n: dict(a, comp=cero) for n, a in self.m["aportes"].items()}
        serie = []
        for h in np.flatnonzero(np.any([np.any(M != 0, axis=1) for M in S.values()], axis=0)):
            q = min(Q_INYECCION, self.q_hid[h])
            if q <= 0:
                raise ValueError(f"hay masa en la hora {h}, pero ahí la descarga no tiene caudal (Q_hid = 0)")
            serie.append(dict(inicio_h=float(h), fin_h=float(h + 1), Q=q,
                              comp=cero | {e: M[h] / q for e, M in S.items()}))
        d = dict(self.m["descarga"], serie=serie or [dict(inicio_h=0.0, fin_h=1.0, Q=0.0, comp={})])
        return dict(self.m, aportes=aportes, descarga=d, lote=B)

    def respuesta(self, S: dict[str, np.ndarray]) -> np.ndarray:
        """(nt, npuntos, B, especies): la respuesta a cada columna de S (especie → (horas, B)), fondo cero."""
        B = next(iter(S.values())).shape[1]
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

    def green(self, fuente: Fuente) -> np.ndarray:
        """G de una parametrización: la respuesta a cada elemento de x."""
        return self.respuesta(fuente.columnas(self.horas))

    # la fuente del miembro y la prueba de linealidad

    def fuente_modelo(self, especie: str) -> np.ndarray:
        """s(t) horaria del miembro: lo que supone la calibración paramétrica."""
        return self.flujo_horario(self.m["descarga"]["serie"], especie)

    def flujo_horario(self, serie: list[dict], especie: str) -> np.ndarray:
        """De una serie de descarga (bloques horarios de Evento.serie_descarga) al flujo de masa en exceso
        sobre el fondo, g/s por hora: Q·(c − c_fondo), que es lo que la descarga agrega al río."""
        s = np.zeros(self.horas)
        for x in serie:
            q = float(np.ravel(x["Q"])[0])
            c = float(np.ravel(x["comp"][especie])[0])
            s[int(x["inicio_h"])] += q * (c - self.fondo_descarga[especie])
        return s

    def prueba_superposicion(self, op: Operador, fuente: Fuente, x: np.ndarray, y0: np.ndarray, G: np.ndarray) -> dict:
        """Cuánto se aleja el modelo de c = c₀ + G·x, en lo que se mide (error relativo por serie):

        - afin: el miembro simulado tal cual contra c₀ + su fuente simulada aparte (fondo y descarga);
        - suma: la fuente x, simulada de una vez, contra G·x (las columnas sumadas). Aquí es donde el
          limitador de van Leer, que no es lineal, puede romper la superposición.
        """
        pares = dict(afin=(self.directo(), y0 + self.respuesta({e: self.fuente_modelo(e)[:, None] for e in op.especies})),
                     suma=(self.respuesta({e: v[:, None] for e, v in fuente.flujo(x, self.horas).items()}),
                           combinar(G, x)))
        out = {}
        for prueba, (y_a, y_b) in pares.items():
            for la, lb in zip(op.predecir(self.t, y_a), op.predecir(self.t, y_b)):
                rel = np.abs(lb.prediccion - la.prediccion) / np.maximum(np.abs(la.prediccion), PISO)
                out.setdefault(la.nombre, {})[prueba] = dict(mediana=float(np.median(rel)), maximo=float(np.max(rel)))
        return out


# ── Lo que se mide ────────────────────────────────────────────────────────────────────────────────────

class Lectura(NamedTuple):
    """Lo que leería una serie: una predicción por miembro del lote, junto a lo medido."""
    nombre: str
    grupo: str                # series que comparten una σ en la verosimilitud (riosim/observaciones.py)
    t_h: np.ndarray           # (n_obs,) hora de cada dato (la del centro de la ventana en la carga y la prensa)
    prediccion: np.ndarray    # (n_obs, B)
    medido: np.ndarray        # (n_obs,)


class Operador:
    """El operador de observación de riosim/observaciones.py, en su versión afín: lleva una simulación a lo
    que leería cada serie, así que también lleva c₀ + G a (a₀, A). Las series son las de la calibración
    (calibrar_nautilus.Problema.obs). Dos diferencias con riosim/objetivo.residuos, para que sea afín: la
    prensa compara con la media del día (no la mediana) y la carga no recorta el exceso en cero. Las series
    de pendiente (cociente de pendientes, #46) no son afines y no se admiten."""

    def __init__(self, ev, obs, especies=("mn", "cu", "so4")):
        from .objetivo import serie_observable
        from .observaciones import FONDO_LA_MN
        self.ev, self.obs, self._leer, self._fondo_la = ev, obs, serie_observable, FONDO_LA_MN
        self.idx = ev.indices_observados(obs.puntos)
        ie = {ESPECIES.index(e) for e in especies}
        self.series = [s for s in obs.series if s.entra and s.especie in ie]
        if any(s.tipo == "pendiente" for s in self.series):
            raise ValueError("las series de pendiente no son afines en la descarga: quítelas del problema inverso")

    @property
    def especies(self) -> list[str]:
        return sorted({ESPECIES[s.especie] for s in self.series}, key=ESPECIES.index)

    @property
    def ultima_hora(self) -> float:
        return max(float(np.max(self._horas(s))) for s in self.series)

    def dia(self, t_h: np.ndarray) -> np.ndarray:
        """Día calendario de cada hora, como cuenta riosim/observaciones.py los días con muestra."""
        return np.floor((np.asarray(t_h) + self.ev.t0.hour) / 24).astype(int)

    @staticmethod
    def _horas(s) -> np.ndarray:
        if s.tipo == "puntual":
            return np.asarray(s.t, float)
        if s.tipo == "carga":
            return np.array([(tt[0] + tt[-1]) / 2 for _, tt, _, _ in s.filas])
        return np.array([(h0 + h1) / 2 for _, h0, h1, *_ in s.filas])

    def _prediccion(self, s, t, y) -> np.ndarray:
        """(n_obs, B): lo que leería la serie s en la simulación y (nt, npuntos, B, especies)."""
        if s.tipo == "puntual":
            return self._leer(self.ev, t, y, self.idx[s.j], self.obs.puntos[s.j], s.especie, s.t).T
        if s.tipo == "carga":
            return np.array([((self._leer(self.ev, t, y, self.idx[s.j], self.obs.puntos[s.j], s.especie, tt) - self._fondo_la)
                              * qq[None, :]).sum(axis=1) for _, tt, qq, _ in s.filas])
        if s.tipo == "prensa":
            return np.array([y[(t >= h0) & (t <= h1), j, :, s.especie].mean(axis=0) for j, h0, h1, *_ in s.filas])
        raise ValueError(f"serie {s.nombre}: tipo {s.tipo} no admitido")

    def predecir(self, t, y) -> list[Lectura]:
        return [Lectura(s.nombre, s.grupo, self._horas(s), self._prediccion(s, t, y), np.asarray(s.v, float)) for s in self.series]

    def lineal(self, t, y0, G) -> list[Serie]:
        """Las series como funciones afines de x (predicción = a₀ + A·x), una por grupo de σ."""
        base, resp = self.predecir(t, y0), self.predecir(t, y0 + G)   # c₀ + G_k por columna; restar c₀ deja L·G_k
        grupos: dict[str, list] = {}
        for b, r in zip(base, resp):
            grupos.setdefault(b.grupo, []).append((b, r))
        return [Serie(g, np.concatenate([self.dia(b.t_h) for b, _ in v]), np.concatenate([b.prediccion[:, 0] for b, _ in v]),
                      np.concatenate([r.prediccion - b.prediccion for b, r in v]), np.concatenate([b.medido for b, _ in v]))
                for g, v in grupos.items()]


@dataclass
class Serie:
    """Una serie como función afín de la fuente: lo que leería con x es a₀ + A·x."""
    nombre: str
    dia: np.ndarray       # (n_obs,) día calendario de cada dato
    a0: np.ndarray        # (n_obs,) predicción sin masa en la descarga
    A: np.ndarray         # (n_obs, n)
    medido: np.ndarray    # (n_obs,)

    @property
    def dias(self) -> int:
        """Días distintos con muestra: el n de la verosimilitud (las muestras de un día no son independientes)."""
        return len(np.unique(self.dia))

    def tomar(self, sel: np.ndarray) -> Serie:
        return Serie(self.nombre, self.dia[sel], self.a0[sel], self.A[sel], self.medido[sel])


# ── Desajuste y regularización ────────────────────────────────────────────────────────────────────────

class Desajuste:
    """f(x) = −log L de calibrar_nautilus, con su gradiente: Σ_j (n_j/2)·log(media de e²)."""

    def __init__(self, series: list[Serie], pesos: dict[str, float] | None = None):
        """`pesos` multiplica el número de días de una serie (por nombre): cuánto cuenta en la verosimilitud."""
        self.series, self.pesos = series, dict(pesos or {})
        self.dias = [s.dias * self.pesos.get(s.nombre, 1.0) for s in series]

    @staticmethod
    def residuos(serie: Serie, x: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        """(c, e, activo): la predicción con piso, e = log10(c/medido) y dónde no actúa el piso."""
        c = serie.a0 + serie.A @ x
        cc = np.maximum(c, PISO)
        return cc, np.log10(cc / serie.medido), c > PISO

    def __call__(self, x: np.ndarray) -> tuple[float, np.ndarray]:
        f, g = 0.0, np.zeros_like(x)
        for serie, n in zip(self.series, self.dias):
            c, e, activo = self.residuos(serie, x)
            m = np.mean(e ** 2) + 1e-12
            f += 0.5 * n * math.log(m)
            g += (n / (m * len(e))) * (serie.A.T @ (activo * e / (c * math.log(10))))
        return f, g

    def sigmas(self, x: np.ndarray) -> dict[str, float]:
        """Factor de error típico por serie, 10^rms(e), como lo informa calibrar_nautilus."""
        return {serie.nombre: float(10 ** math.sqrt(np.mean(self.residuos(serie, x)[1] ** 2))) for serie in self.series}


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
Regularizador = Callable[[np.ndarray], tuple[float, np.ndarray]]


def por_tramos(R: Regularizador | str, tramos: list[slice]) -> Regularizador:
    """R aplicado a cada trozo de x por separado: cada componente, y cada parte no contigua, es su curva."""
    R = REGULARIZADORES[R] if isinstance(R, str) else R

    def Rt(x):
        total, g = 0.0, np.zeros_like(x)
        for sl in tramos:
            r, gr = R(x[sl])
            total += r
            g[sl] += gr
        return total, g
    return Rt


# ── Reconstrucción ────────────────────────────────────────────────────────────────────────────────────

@dataclass
class Reconstruccion:
    lam: float
    x: np.ndarray          # la incógnita, en las unidades de la fuente
    desajuste: float       # f(x) = −log L
    rugosidad: float       # R(x/escala)
    convergio: bool
    mensaje: str = ""
    sigmas: dict = field(default_factory=dict)


def reconstruir(desajuste: Desajuste, lam: float, n: int, regularizador: Regularizador | str = "tv",
                escala: float | np.ndarray = 1.0, x0: np.ndarray | None = None) -> Reconstruccion:
    """argmin f(x) + λ·R(x/escala) con x ≥ 0. La escala deja λ sin unidades (x/escala es de orden 1);
    puede ser un vector, una por elemento (por ejemplo, una por tipo de agua). x0 va en unidades de escala."""
    R = REGULARIZADORES[regularizador] if isinstance(regularizador, str) else regularizador
    escala = np.broadcast_to(np.asarray(escala, float), (n,))

    def objetivo(z):
        f, g = desajuste(escala * z)
        r, gr = R(z)
        return f + lam * r, escala * g + lam * gr

    z0 = np.ones(n) if x0 is None else np.maximum(x0, 1e-6)
    res = minimize(objetivo, z0, jac=True, method="L-BFGS-B", bounds=[(0.0, None)] * n,
                   options=dict(maxiter=20000, maxfun=50000))
    x = escala * res.x
    return Reconstruccion(lam, x, desajuste(x)[0], R(res.x)[0], bool(res.success), str(res.message), desajuste.sigmas(x))


def curva_l(desajuste: Desajuste, lams, n: int, regularizador: Regularizador | str = "tv",
            escala: float | np.ndarray = 1.0, x0: np.ndarray | None = None) -> list[Reconstruccion]:
    """Una reconstrucción por λ, de mayor a menor, cada una partiendo de la anterior."""
    out = []
    for lam in sorted(lams, reverse=True):
        r = reconstruir(desajuste, lam, n, regularizador, escala, x0)
        x0 = r.x / escala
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
                       regularizador: Regularizador | str = "tv", escala: float | np.ndarray = 1.0,
                       x0: np.ndarray | None = None, pesos: dict[str, float] | None = None) -> tuple[np.ndarray, np.ndarray]:
    """Qué tan bien predice cada λ los días que no vio.

    Los días con muestra se reparten en `pliegues` grupos intercalados (el k-ésimo día va al grupo k mod
    pliegues), así cada grupo recorre todo el evento. Por grupo se reconstruye con el resto y se evalúa lo
    dejado fuera con la densidad log-normal, −log p = Σ e² / (2σ²) + constante.

    `sigma` (log10, por serie) es el error del modelo que estimó la calibración. No se estima del ajuste:
    con λ chico la reconstrucción clava las series de pocos datos (4 de las 5 de prensa, una de las dos
    ventanas de carga) y una σ ≈ 0 haría infinito el castigo de lo dejado fuera.

    Con `pesos`, cada serie pesa igual que en el ajuste (Desajuste), también en lo dejado fuera.

    Devuelve los λ ordenados y −log p de cada grupo (pliegues, λ): menor es mejor.
    """
    pesos = dict(pesos or {})
    lams = np.sort(np.asarray(lams, float))
    dias = np.unique(np.concatenate([s.dia for s in series]))
    grupo = dict(zip(dias, np.arange(len(dias)) % pliegues))
    puntaje = np.zeros((pliegues, len(lams)))
    for g in range(pliegues):
        fuera = [np.array([grupo[d] == g for d in s.dia]) for s in series]
        entreno = Desajuste([s.tomar(~m) for s, m in zip(series, fuera) if (~m).any()], pesos)
        prueba = [s.tomar(m) for s, m in zip(series, fuera) if m.any()]
        for i, r in enumerate(curva_l(entreno, lams, n, regularizador, escala, x0)):
            puntaje[g, i] = sum(pesos.get(s.nombre, 1.0) * np.sum(Desajuste.residuos(s, r.x)[1] ** 2) / (2 * sigma[s.nombre] ** 2)
                                for s in prueba)
    return lams, puntaje


def _banda(puntaje: np.ndarray) -> tuple[np.ndarray, int, float]:
    """(media por λ, índice del mínimo, tope de la banda de un error estándar alrededor del mínimo)."""
    media = puntaje.mean(axis=0)
    i = int(np.argmin(media))
    return media, i, media[i] + puntaje[:, i].std(ddof=1) / math.sqrt(len(puntaje))


def un_error_estandar(puntaje: np.ndarray) -> int:
    """El λ más grande (la fuente más simple) cuyo puntaje medio queda a menos de un error estándar del
    mejor. El error estándar sale de la dispersión entre grupos. `puntaje` es (pliegues, λ), con λ creciente."""
    media, _, tope = _banda(puntaje)
    return int(np.flatnonzero(media <= tope).max())


def acota_por_abajo(puntaje: np.ndarray) -> bool:
    """Si la validación cruzada distingue el mejor λ de uno más chico: algún λ menor que el del mínimo
    queda fuera de la banda de un error estándar. Si no, la curva es plana a la izquierda: lo dejado fuera
    no castiga las fuentes más rugosas y la regla de un error estándar solo mide el ancho de lo plano."""
    media, i, tope = _banda(puntaje)
    return bool(np.any(media[:i] > tope))


def elegir_lambda(curva: list[Reconstruccion], puntaje: np.ndarray) -> tuple[int, str]:
    """El λ de la validación cruzada (un error estándar) si ella lo acota; si es plana, el codo de la
    curva L, sin pasar del de un error estándar. Devuelve el índice y qué lo decidió."""
    k_cv = un_error_estandar(puntaje)
    if acota_por_abajo(puntaje):
        return k_cv, "validación cruzada (un error estándar)"
    return min(esquina(curva), k_cv), "codo de la curva L (la validación cruzada es plana)"


# ── Los tipos de agua del evento y la descarga reconstruida, de vuelta al modelo ──────────────────────

TIPOS = ("neutralizada", "pls")


def ventanas_pls(ev) -> list[tuple[float, float]]:
    """Dónde puede haber solución ácida (PLS): el rebalse del 25-11 y los intervalos de PLS del balance."""
    h = lambda x: horas(ev.t0, *x.split("T"))
    return [tuple(map(h, ev.cfg["rebalse"]["ventana"]))] + [(h(x["desde"]), h(x["hasta"])) for x in ev.cfg["intervalos_pls"]]


def composicion_agua(ev, tipo: str, t_h: float) -> dict[str, float]:
    """Composición en el modelo (todas las especies) de un tipo de agua al tiempo t_h, como la toma
    Evento.fuentes_descarga: la muestra interpolada en el tiempo; el PLS del rebalse, la del control de proceso."""
    r0, r1 = ventanas_pls(ev)[0]
    c = ev.composicion("pls_rebalse", t_h) if tipo == "pls" and r0 <= t_h < r1 else ev.composicion_interpolada(tipo, t_h)
    return comp_descarga(c["ph"], c["mn"], c["cu"], c["so4"], ev.acidez_metales(c))


def aguas(ev, base: Base, fondo: dict[str, float], horas: int, especies=("mn", "cu", "so4")) -> list[Agua]:
    """Los dos tipos de agua para FuenteAguas: composición horaria sobre el fondo en la base, y el PLS
    permitido solo en los bloques que tocan sus ventanas."""
    pls = np.unique(np.concatenate([base.tocan(*w) for w in ventanas_pls(ev)]))
    bloques = dict(neutralizada=np.arange(base.n), pls=pls)
    out = []
    for tipo in TIPOS:
        exceso = {e: np.zeros(horas) for e in especies}
        for h in range(int(base.inicio_h), min(horas, math.ceil(base.fin_h))):
            c = composicion_agua(ev, tipo, h + 0.5)
            for e in especies:
                exceso[e][h] = c[e] - fondo[e]
        out.append(Agua(tipo, exceso, bloques[tipo]))
    return out


class EventoAguas(Evento):
    """El evento con la descarga reemplazada por caudales por tipo de agua, uno por miembro.

    `caudales` es tipo → (miembros, horas) en m³/s. Cada variante del lote dice qué miembro es con el
    parámetro `miembro_agua` (su fila en `caudales`), así que el lote se puede partir entre procesos como
    cualquier otro parámetro. Todo lo demás (red, afluentes, caudal hidráulico, pérdida) es el Evento de
    siempre: el caudal hidráulico de la descarga sale de estos caudales, como sale hoy del balance."""

    def __init__(self, base, caudales: dict[str, np.ndarray]):
        self.__dict__.update(base.__dict__)
        self.caudales = {t: np.asarray(q, float) for t, q in caudales.items()}
        self._comp: dict = {}

    def _comp_h(self, tipo: str):
        def g(h0):
            k = (tipo, int(h0))
            if k not in self._comp:
                self._comp[k] = composicion_agua(self, tipo, int(h0) + 0.5)
            return self._comp[k]
        return g

    def fuentes_descarga(self, p: dict) -> list[dict]:
        idx = np.atleast_1d(np.asarray(p["miembro_agua"])).astype(int)
        return [dict(nombre=f"{tipo} (desde el río)", tipo=tipo, estimado=True, fuente="problema inverso (#45)",
                     comp_h=self._comp_h(tipo), q=lambda h0, Q=Q: Q[idx, int(h0)])
                for tipo, Q in self.caudales.items()]
