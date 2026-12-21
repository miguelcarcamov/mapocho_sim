"""Red de tramos de río con confluencias.

Cada tramo es una malla 1D con su propio caudal, sección, velocidad y
dispersión. Se transporta el *exceso de ácido* a (eq/m^3) como trazador
conservativo; el pH de cada celda se calcula con la química de fondo de su
tramo (alcalinidad y DIC, que vienen de los datos de la estación):

    Alk = Alk_fondo - a,  DIC = DIC_fondo  ->  pH

En una confluencia, la concentración que entra al tramo de aguas abajo es el
promedio de las salidas de los tramos que llegan, ponderado por caudal.
Las extracciones (bocatomas) quedan implícitas: si el tramo siguiente lleva
menos caudal, sale masa de la red sin cambiar la concentración.
"""
from dataclasses import dataclass
import numpy as np
from pyproj import Geod

GEOD = Geod(ellps="WGS84")


def geometria_hidraulica(Q):
    """Ancho y profundidad desde el caudal (forma de Leopold & Maddock).
    Coeficientes ilustrativos; calibrar con aforos DGA."""
    return 4.5 * Q**0.5, 0.3 * Q**0.35


@dataclass
class Tramo:
    id: str
    rio: str
    de: str
    a: str
    Q: float
    pendiente: float
    fondo: str
    coords: list          # [(lon, lat), ...] trazado
    largo: float = 0.0    # m
    nx: int = 0

    def preparar(self, sinuosidad, dx):
        lons, lats = zip(*self.coords)
        self.largo = GEOD.line_length(lons, lats) * sinuosidad
        self.nx = max(4, int(round(self.largo / dx)))
        self.dx = self.largo / self.nx
        self.W, self.h = geometria_hidraulica(self.Q)
        self.A = self.W * self.h
        self.U = self.Q / self.A
        u_star = np.sqrt(9.81 * self.h * self.pendiente)
        self.K = 0.011 * self.U**2 * self.W**2 / (self.h * u_star)   # Fischer (1979)

    def punto(self, f):
        """(lon, lat) a una fracción f del trazado (por longitud de segmento)."""
        c = np.array(self.coords)
        seg = np.hypot(*np.diff(c, axis=0).T)
        s = np.concatenate(([0], np.cumsum(seg))) / seg.sum()
        return float(np.interp(f, s, c[:, 0])), float(np.interp(f, s, c[:, 1]))


def _van_leer(r):
    return (r + np.abs(r)) / (1.0 + np.abs(r))


class Red:
    def __init__(self, cfg, coords_nodos, dx=250.0):
        self.cfg = cfg
        self.nodos = coords_nodos
        self.tramos = []
        for t in cfg["tramos"]:
            pts = [coords_nodos[t["de"]]] + [tuple(v) for v in t.get("vertices", [])] + [coords_nodos[t["a"]]]
            tr = Tramo(t["id"], t["rio"], t["de"], t["a"], t["Q"], t["pendiente"], t["fondo"], pts)
            tr.preparar(cfg.get("sinuosidad", 1.25), dx)
            self.tramos.append(tr)
        self.por_id = {t.id: t for t in self.tramos}
        self.entrantes = {}                 # nodo -> tramos que llegan
        for t in self.tramos:
            self.entrantes.setdefault(t.a, []).append(t)
        self.orden = self._orden_topologico()

    def _orden_topologico(self):
        hecho, orden = set(), []
        pend = list(self.tramos)
        while pend:
            for t in list(pend):
                if all(u.id in hecho for u in self.entrantes.get(t.de, [])):
                    orden.append(t); hecho.add(t.id); pend.remove(t)
        return orden

    def simular(self, escenario, out_cada_s=600, cfl=0.8):
        T = escenario["horas"] * 3600
        dt = min(cfl / (t.U / t.dx + 2 * t.K / t.dx**2) for t in self.tramos)
        n_out = max(1, int(round(out_cada_s / dt)))
        dt = out_cada_s / n_out
        a = {t.id: np.zeros(t.nx) for t in self.tramos}
        ts = self.por_id[escenario["tramo"]]
        i_src = min(ts.nx - 1, int(escenario["fraccion"] * ts.nx))
        dur = escenario["duracion_min"] * 60
        tasa = escenario["eq"] / dur / (ts.A * ts.dx)

        tiempos, salida = [0.0], {k: [v.copy()] for k, v in a.items()}
        for n in range(int(round(T / dt))):
            t_now = n * dt
            for t in self.orden:
                ent = self.entrantes.get(t.de, [])
                if ent:      # mezcla por caudal de lo que sale de los tramos que llegan
                    c_in = sum(u.Q * a[u.id][-1] for u in ent) / sum(u.Q for u in ent)
                else:
                    c_in = 0.0
                c = a[t.id]
                g = np.concatenate(([c_in, c_in], c, [c[-1], c[-1]]))
                d = np.diff(g)
                nx = t.nx
                dj, djm = d[1:nx + 2], d[0:nx + 1]
                safe = np.where(np.abs(dj) > 1e-15, dj, 1.0)
                r = np.where(np.abs(dj) > 1e-15, djm / safe, 0.0)
                face = g[1:nx + 2] + 0.5 * (1 - t.U * dt / t.dx) * _van_leer(r) * dj
                flux = t.U * face - t.K * dj / t.dx
                c -= dt / t.dx * (flux[1:] - flux[:-1])
                if t is ts and t_now < dur:
                    c[i_src] += tasa * dt
            if (n + 1) % n_out == 0:
                tiempos.append((n + 1) * dt)
                for k in a:
                    salida[k].append(a[k].copy())
        return np.array(tiempos), {k: np.array(v) for k, v in salida.items()}, dict(dt=dt, i_src=i_src)
