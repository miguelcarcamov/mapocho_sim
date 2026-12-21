"""Transporte 1D de varias especies en una red de tramos de río (árbol).

Ecuación por tramo (A, Q, K constantes en el tramo):

    dc/dt + U dc/dx = K d2c/dx2 ,   U = Q/A

Volúmenes finitos explícitos: advección MUSCL con limitador de van Leer y
dispersión centrada. Todas las especies son conservativas (no hay
precipitación, sorción ni desgasificación): para los metales el resultado es
una cota superior.

Caudal: no se especifica por tramo. Cada nodo puede tener un `aporte`
(cabecera o afluente, con caudal y composición) y como máximo una `descarga`
(el derrame). El caudal de un tramo es la suma de los tramos que llegan a su
nodo de origen más el aporte y la descarga de ese nodo, así que la
continuidad se cumple por construcción. La descarga se incluye en el caudal
durante toda la simulación (hidráulica permanente); fuera de su ventana
activa trae la misma composición que la mezcla del nodo, de modo que no
agrega masa.

Conservación exacta: el flujo de masa que entra a un tramo es exactamente la
suma de lo que sale de los tramos que llegan (Q*c de su última celda) más
aporte y descarga. Todos los flujos de un paso se calculan con el estado
anterior, así que el orden de los tramos no importa.

Este archivo y web/riosim.js implementan el mismo algoritmo; el test
tests/test_js.py verifica que den lo mismo.
"""
import numpy as np
from pyproj import Geod

ESPECIES = ("alk", "dic", "mn", "cu", "so4")   # meq/L, mmol/L, mg/L, mg/L, mg/L
GEOD = Geod(ellps="WGS84")
GEOM = dict(aW=4.5, bW=0.5, ah=0.3, bh=0.35)   # Leopold & Maddock, ilustrativo


class ErrorRed(ValueError):
    pass


def _van_leer(r):
    return (r + np.abs(r)) / (1.0 + np.abs(r))


def largo_m(coords, sinuosidad):
    lons, lats = zip(*coords)
    return GEOD.line_length(lons, lats) * sinuosidad


class Red:
    """`modelo` es el mismo diccionario que usa web/riosim.js:

    nodos:   {id: {lon, lat, z?}}
    tramos:  [{id, de, a, coords: [[lon, lat], ...], pendiente?}]
    aportes: {nodo: {Q, comp: {especie: valor}}}
    descarga:{nodo, Q, inicio_h, duracion_h, comp}
    sinuosidad, dx, geom, horas, salida_min, cfl
    """

    def __init__(self, modelo):
        self.m = modelo
        nodos, tramos = modelo["nodos"], modelo["tramos"]
        for t in tramos:
            for k in ("de", "a"):
                if t[k] not in nodos:
                    raise ErrorRed(f"tramo {t['id']}: nodo '{t[k]}' no existe")
        sale = {}
        for t in tramos:
            if t["de"] in sale:
                raise ErrorRed(f"el nodo {t['de']} tiene dos tramos de salida (la red debe ser un árbol)")
            sale[t["de"]] = t
        self.tramos = tramos
        self.llegan = {n: [t for t in tramos if t["a"] == n] for n in nodos}
        self.orden = self._orden()
        self._hidraulica()

    def _orden(self):
        hecho, orden, pend = set(), [], list(self.tramos)
        while pend:
            listos = [t for t in pend if all(u["id"] in hecho for u in self.llegan[t["de"]])]
            if not listos:
                raise ErrorRed("la red tiene un ciclo: " + ", ".join(t["id"] for t in pend))
            for t in listos:
                orden.append(t)
                hecho.add(t["id"])
                pend.remove(t)
        return orden

    def _hidraulica(self):
        m, g = self.m, {**GEOM, **self.m.get("geom", {})}
        aportes, desc = m.get("aportes", {}), m.get("descarga")
        self.h = {}
        for t in self.orden:
            n = t["de"]
            Q = sum(self.h[u["id"]]["Q"] for u in self.llegan[n]) + aportes.get(n, {}).get("Q", 0.0)
            if desc and desc["nodo"] == n:
                Q += desc["Q"]
            if Q <= 0:
                raise ErrorRed(f"tramo {t['id']}: caudal nulo (falta un aporte en la cabecera {n})")
            L = t["largo_m"] if "largo_m" in t else largo_m(t["coords"], m.get("sinuosidad", 1.25))
            nx = max(4, int(round(L / m.get("dx", 200.0))))
            dx = L / nx
            if "pendiente" in t:
                S = t["pendiente"]
            else:
                z0, z1 = m["nodos"][t["de"]].get("z"), m["nodos"][t["a"]].get("z")
                S = max((z0 - z1) / L, 1e-4) if z0 is not None and z1 is not None else 1e-3
            W, h = g["aW"] * Q ** g["bW"], g["ah"] * Q ** g["bh"]
            A = W * h
            U = Q / A
            K = 0.011 * U**2 * W**2 / (h * np.sqrt(9.81 * h * S))      # Fischer (1979)
            self.h[t["id"]] = dict(Q=Q, L=L, nx=nx, dx=dx, S=S, W=W, h=h, A=A, U=U, K=K)

    def _entrada(self, t, c, activa):
        """Flujo de masa que entra al tramo t (por especie, en unidad*m3/s) y
        el caudal correspondiente, con el estado c."""
        n = t["de"]
        ap = self.m.get("aportes", {}).get(n)
        F = np.zeros(len(ESPECIES))
        Qm = 0.0
        for u in self.llegan[n]:
            F += self.h[u["id"]]["Q"] * c[u["id"]][:, -1]
            Qm += self.h[u["id"]]["Q"]
        if ap:
            F += ap["Q"] * np.array([ap["comp"].get(s, 0.0) for s in ESPECIES])
            Qm += ap["Q"]
        d = self.m.get("descarga")
        Fd = np.zeros(len(ESPECIES))
        if d and d["nodo"] == n:
            if activa:
                cd = np.array([d["comp"].get(s, 0.0) for s in ESPECIES])
            else:
                cd = F / Qm if Qm > 0 else np.zeros(len(ESPECIES))
            Fd = d["Q"] * cd
        return F + Fd, Fd

    def simular(self):
        m = self.m
        cfl = m.get("cfl", 0.8)
        T = m["horas"] * 3600.0
        dt_out = m.get("salida_min", 10) * 60.0
        dt = min(cfl / (h["U"] / h["dx"] + 2 * h["K"] / h["dx"] ** 2) for h in self.h.values())
        n_sub = max(1, int(np.ceil(dt_out / dt)))
        dt = dt_out / n_sub
        n_out = int(round(T / dt_out))
        ns = len(ESPECIES)

        # estado inicial: régimen permanente sin descarga (fondo mezclado)
        c = {}
        for t in self.orden:
            F, _ = self._entrada(t, c, activa=False)
            c[t["id"]] = np.repeat((F / self.h[t["id"]]["Q"])[:, None], self.h[t["id"]]["nx"], axis=1)

        d = m.get("descarga")
        t0 = d["inicio_h"] * 3600.0 if d else 0.0
        t1 = t0 + d["duracion_h"] * 3600.0 if d else 0.0
        salida = {t["id"]: [c[t["id"]].copy()] for t in self.orden}
        balance = dict(entra=np.zeros(ns), sale=np.zeros(ns), descarga=np.zeros(ns),
                       masa0=self.masa(c))
        terminales = [t for t in self.tramos if t["a"] not in {u["de"] for u in self.tramos}]

        for k in range(n_out * n_sub):
            tnow = k * dt
            activa = d is not None and t0 <= tnow < t1
            nuevos = {}
            for t in self.orden:
                h = self.h[t["id"]]
                F_in, Fd = self._entrada(t, c, activa)
                cc = c[t["id"]]
                nx = h["nx"]
                cg = F_in / h["Q"]
                g = np.concatenate([cg[:, None], cg[:, None], cc, cc[:, -1:], cc[:, -1:]], axis=1)
                dd = np.diff(g, axis=1)
                dj, djm = dd[:, 1:nx + 2], dd[:, 0:nx + 1]
                pequeno = np.abs(dj) <= 1e-15
                r = np.where(pequeno, 0.0, djm / np.where(pequeno, 1.0, dj))
                cara = g[:, 1:nx + 2] + 0.5 * (1 - h["U"] * dt / h["dx"]) * _van_leer(r) * dj
                flujo = h["U"] * cara - h["K"] * dj / h["dx"]
                flujo[:, 0] = F_in / h["A"]                      # entrada exacta (unión conservativa)
                nuevos[t["id"]] = cc - dt / h["dx"] * (flujo[:, 1:] - flujo[:, :-1])
                # cada nodo tiene un solo tramo de salida: su aporte y descarga se cuentan una vez
                ap = m.get("aportes", {}).get(t["de"])
                if ap:
                    balance["entra"] += dt * ap["Q"] * np.array([ap["comp"].get(s, 0.0) for s in ESPECIES])
                balance["entra"] += dt * Fd
                balance["descarga"] += dt * Fd
            for t in terminales:
                balance["sale"] += dt * self.h[t["id"]]["Q"] * c[t["id"]][:, -1]
            c = nuevos
            if (k + 1) % n_sub == 0:
                for t in self.orden:
                    salida[t["id"]].append(c[t["id"]].copy())
        tiempos = np.arange(n_out + 1) * dt_out / 3600.0
        balance["masa"] = self.masa(c)
        return tiempos, {k: np.array(v) for k, v in salida.items()}, dict(dt=dt, balance=balance)

    def masa(self, c):
        """Masa en la red por especie (unidad*m3)."""
        return sum(c[t["id"]].sum(axis=1) * self.h[t["id"]]["A"] * self.h[t["id"]]["dx"] for t in self.tramos)


def comp_descarga(ph, mn=0.0, cu=0.0, so4=0.0, acidez_extra=0.0):
    """Composición de la descarga desde lo que el usuario conoce. La acidez es
    solo la del H+ libre (10^-pH) más una acidez adicional opcional (meq/L):
    la acidez mineral de metales disueltos (Fe, Al, Cu) no se cuenta, así que
    con pH bajo el efecto sobre el río queda subestimado. Sin carbonato (DIC = 0).
    Igual que compDescarga en web/riosim.js."""
    return dict(alk=-(10.0 ** -ph) * 1e3 - acidez_extra, dic=0.0, mn=mn, cu=cu, so4=so4)
