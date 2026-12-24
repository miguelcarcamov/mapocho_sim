"""Transporte 1D de varias especies en una red de tramos de río (árbol). VERSIÓN DE REFERENCIA.

No se usa: el código importa riosim/red_nb.py, que hace lo mismo con el bucle de tiempo compilado
(numba) y ~4 veces más rápido. Este archivo queda para leer el cálculo paso a paso en numpy;
tests/test_red_nb.py verifica que las dos versiones den lo mismo bit a bit (salvo
la masa perdida del balance, que numpy suma en otro orden: difiere en ~1e-16).

Ecuación por tramo (A, Q, K constantes en el tramo):

    dc/dt + U dc/dx = K d2c/dx2 - k c ,   U = Q/A

Volúmenes finitos explícitos: advección MUSCL con limitador de van Leer y
dispersión centrada. El término -k c (opcional, por especie, `decaimiento`)
representa la pérdida de metales por precipitación o sorción; se aplica por
separación de operadores después del transporte y la masa perdida se lleva
en el balance. Sin `decaimiento` todas las especies son conservativas.

Caudal: no se especifica por tramo. Cada nodo puede tener un `aporte`
(cabecera o afluente, con caudal y composición) y como máximo una `descarga`.
El caudal de un tramo es la suma de los tramos que llegan a su nodo de origen
más el aporte y la descarga de ese nodo, así que la continuidad se cumple por
construcción. La hidráulica es permanente: la descarga aporta siempre su
caudal hidráulico `Q_hid` (por defecto el máximo de su serie). En cada
instante entra Q(t)·comp(t) y el resto, (Q_hid − Q(t)), entra con la mezcla
del nodo, de modo que no agrega masa. Consecuencia: cuando la descarga real es
menor que Q_hid la dilución queda sobreestimada en un factor
(Q_río + Q_hid)/(Q_río + Q(t)).

Descarga: un pulso {Q, inicio_h, duracion_h, comp} o una serie
{serie: [{inicio_h, fin_h, Q, comp}, ...]}; opcionalmente `factor` (multiplica
todos los caudales de la descarga).

Decaimiento: primer orden sobre el exceso respecto del fondo inicial de cada celda
(c − c_fondo)·e^(−k·dt): representa la remoción del metal aportado por la descarga
(precipitación, sorción) sin agotar el fondo natural, que ya está en equilibrio.

Lote: con `lote = B` los caudales de los aportes, el `factor` de la descarga,
el decaimiento y `fK` (multiplicador de la dispersión) pueden ser vectores de
largo B; se simulan B variantes a la vez (para Montecarlo). El estado tiene
forma (B, especies, celdas).

Conservación exacta: el flujo de masa que entra a un tramo es exactamente la
suma de lo que sale de los tramos que llegan (Q*c de su última celda) más
aporte y descarga. Todos los flujos de un paso se calculan con el estado
anterior, así que el orden de los tramos no importa.

Este archivo y web/riosim.js implementan el mismo algoritmo; el test
tests/test_js.py verifica que den lo mismo.
"""
import bisect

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


def serie_descarga(d):
    """Normaliza la descarga a (serie, Q_hid). La serie va ordenada y sin traslapes."""
    if "serie" in d:
        s = sorted(d["serie"], key=lambda x: x["inicio_h"])
    else:
        s = [dict(inicio_h=d["inicio_h"], fin_h=d["inicio_h"] + d["duracion_h"], Q=d["Q"], comp=d["comp"])]
    for a, b in zip(s, s[1:]):
        if b["inicio_h"] < a["fin_h"] - 1e-9:
            raise ErrorRed(f"la serie de descarga se traslapa en t = {b['inicio_h']} h")
    # Q de cada intervalo puede ser un vector (una variante por elemento del lote)
    q_max = np.max(np.broadcast_arrays(*[np.asarray(x["Q"], dtype=float) for x in s], np.asarray(d.get("Q", 0.0), dtype=float)), axis=0)
    q_hid = np.asarray(d["Q_hid"], dtype=float) if "Q_hid" in d else q_max
    if np.any(q_max > q_hid + 1e-12):
        raise ErrorRed("Q_hid debe ser mayor o igual que todos los caudales de la serie")
    return s, q_hid


class Red:
    """`modelo` es el mismo diccionario que usa web/riosim.js:

    nodos:   {id: {lon, lat, z?}}
    tramos:  [{id, de, a, coords: [[lon, lat], ...], pendiente?, largo_m?, f_vel?}]
             (f_vel: multiplica la velocidad del tramo; el agua va más rápida y menos profunda)
    aportes: {nodo: {Q, comp: {especie: valor}, Q_t?: [[desde_h, Q], ...]}}  (Q_t: caudal escalonado en el tiempo)
    descarga:{nodo, Q, inicio_h, duracion_h, comp} o {nodo, serie, Q_hid?, factor?}
    decaimiento: {especie: k (1/h)}
    sinuosidad, dx, geom (aW, bW, ah, bh, fK), horas, salida_min, cfl, lote
    observar: [[tramo, celda], ...]  -> guarda solo esas celdas (Montecarlo)
    """

    def __init__(self, modelo):
        self.m = modelo
        self.B = int(modelo.get("lote", 1))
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
        d = modelo.get("descarga")
        if d:
            self.serie, q_hid = serie_descarga(d)
            self.f_desc = self._v(d.get("factor", 1.0))
            self.q_hid = self._v(q_hid) * self.f_desc
            # Q_hid escalonado (opcional): [[desde_h, Q_hid], ...]; cada régimen usa el vigente a su inicio
            self.q_hid_t = [(float(h), self._v(q) * self.f_desc) for h, q in d.get("Q_hid_t", [])]
            self.q_serie = [self._v(x["Q"]) * self.f_desc for x in self.serie]
            self.comp_serie = [self._comp(x["comp"]) for x in self.serie]
        else:
            self.serie, self.q_hid_t = [], []
        self.ap = {n: dict(Q=self._v(a["Q"]), c=self._comp(a["comp"]), carga=bool(a.get("carga"))) for n, a in modelo.get("aportes", {}).items()}
        dec = modelo.get("decaimiento", {})
        self.k = np.stack([self._v(dec.get(s, 0.0)) for s in ESPECIES], axis=1) / 3600.0   # (B, ns), 1/s
        self.k_tramo = {t["id"]: np.stack([self._v(t.get("decaimiento", {}).get(s, dec.get(s, 0.0))) for s in ESPECIES], axis=1) / 3600.0
                        for t in tramos}
        # regímenes de caudal: la hidráulica se recalcula en cada cambio de un aporte con Q_t;
        # las concentraciones se conservan al cambiar (cuasi permanente)
        cortes = sorted({float(x[0]) for a in modelo.get("aportes", {}).values() for x in a.get("Q_t", []) if float(x[0]) > 0}
                        | {h for h, _ in self.q_hid_t if h > 0})
        q_hid0 = self.q_hid if d else None
        self.reg_qhid = []
        self.reg_ini = [0.0] + cortes
        self.reg_h, self.reg_Q = [], []
        for t0 in self.reg_ini:
            for n, a in modelo.get("aportes", {}).items():
                q = a["Q"]
                for d_h, qq in a.get("Q_t", []):
                    if float(d_h) <= t0:
                        q = qq
                self.ap[n]["Q"] = self._v(q)
            if d:
                self.q_hid = next((q for h, q in reversed(self.q_hid_t) if h <= t0), q_hid0)
            self.reg_qhid.append(self.q_hid if d else None)
            self._hidraulica()
            self.reg_h.append(self.h)
            self.reg_Q.append({n: a["Q"] for n, a in self.ap.items()})
        if d and self.q_hid_t:   # la descarga de cada tramo de la serie cabe en el Q_hid de los regímenes que toca
            fin = self.reg_ini[1:] + [np.inf]
            for x, q in zip(self.serie, self.q_serie):
                for r, (a, b) in enumerate(zip(self.reg_ini, fin)):
                    if x["inicio_h"] < b and x["fin_h"] > a and np.any(q > self.reg_qhid[r] + 1e-12):
                        raise ErrorRed(f"Q_hid del régimen que empieza en la hora {a:g} es menor que la descarga")
        self._regimen(0)

    def _regimen(self, i):
        self.h = self.reg_h[i]
        if self.reg_qhid and self.reg_qhid[i] is not None:
            self.q_hid = self.reg_qhid[i]
        for n, q in self.reg_Q[i].items():
            self.ap[n]["Q"] = q

    def _v(self, x):
        a = np.asarray(x, dtype=float).reshape(-1)
        if a.size not in (1, self.B):
            raise ErrorRed(f"un parámetro tiene largo {a.size} y el lote es {self.B}")
        return np.broadcast_to(a, (self.B,)).copy()

    def _comp(self, comp):
        """Composición (B, especies); cada valor puede ser escalar o vector del lote."""
        return np.stack([self._v(comp.get(s, 0.0)) for s in ESPECIES], axis=1)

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
        fK = self._v(g.get("fK", 1.0))
        desc = m.get("descarga")
        self.h = {}
        for t in self.orden:
            n = t["de"]
            Q = sum((self.h[u["id"]]["Q"] for u in self.llegan[n]), np.zeros(self.B))
            if n in self.ap:
                Q = Q + self.ap[n]["Q"]
            if desc and desc["nodo"] == n:
                Q = Q + self.q_hid
            if np.any(Q <= 0):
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
            K = fK * 0.011 * U**2 * W**2 / (h * np.sqrt(9.81 * h * S))      # Fischer (1979)
            fv = self._v(t.get("f_vel", 1.0))      # después de K: la dispersión la ajusta fK, no la velocidad
            h, A, U = h / fv, A / fv, U * fv
            self.h[t["id"]] = dict(Q=Q, L=L, nx=nx, dx=dx, S=S, W=W, h=h, A=A, U=U, K=K)

    def _segmento(self, tnow_h):
        if not hasattr(self, "_ini"):
            self._ini = [s["inicio_h"] for s in self.serie]
        i = bisect.bisect_right(self._ini, tnow_h) - 1
        return i if i >= 0 and tnow_h < self.serie[i]["fin_h"] else -1

    def _entrada(self, t, c, seg, fondo=False):
        """Flujo de masa que entra al tramo t, forma (B, especies), y la parte de la descarga.
        fondo=True: un aporte marcado `carga` entra con la composición de la mezcla (diluye, no agrega masa),
        para que el fondo no incluya su carga y la pérdida actúe sobre ella."""
        n = t["de"]
        F = np.zeros((self.B, len(ESPECIES)))
        Qm = np.zeros(self.B)
        for u in self.llegan[n]:
            F += self.h[u["id"]]["Q"][:, None] * c[u["id"]][:, :, -1]
            Qm += self.h[u["id"]]["Q"]
        if n in self.ap:
            a = self.ap[n]
            if fondo and a["carga"]:
                F += a["Q"][:, None] * np.where(Qm[:, None] > 0, F / np.where(Qm > 0, Qm, 1.0)[:, None], 0.0)
            else:
                F += a["Q"][:, None] * a["c"]
            Qm += a["Q"]
        d = self.m.get("descarga")
        Fd = np.zeros_like(F)
        if d and d["nodo"] == n:
            mezcla = np.where(Qm[:, None] > 0, F / np.where(Qm > 0, Qm, 1.0)[:, None], 0.0)
            if seg >= 0:
                q = self.q_serie[seg]
                Fd = q[:, None] * self.comp_serie[seg] + (self.q_hid - q)[:, None] * mezcla
            else:
                Fd = self.q_hid[:, None] * mezcla
        return F + Fd, Fd

    def paso_maximo(self, cfl=0.8):
        """Paso de tiempo más largo que cumple la condición de estabilidad en todo el lote."""
        return min(float(np.min(cfl / (h["U"] / h["dx"] + 2 * h["K"] / h["dx"] ** 2))) for hr in self.reg_h for h in hr.values())

    def simular(self):
        m = self.m
        cfl = m.get("cfl", 0.8)
        T = m["horas"] * 3600.0
        dt_out = m.get("salida_min", 10) * 60.0
        # El paso lo fija el miembro más restrictivo del lote. Si se pasa n_sub, se usa ese: así el
        # resultado de cada miembro no depende de con quiénes comparta lote y la corrida se puede
        # repartir entre procesos sin cambiar nada (scripts/calibrar.py).
        n_sub = m.get("n_sub") or max(1, int(np.ceil(dt_out / self.paso_maximo(cfl))))
        dt = dt_out / n_sub
        n_out = int(round(T / dt_out))
        ns, B = len(ESPECIES), self.B
        decae = {i: np.exp(-k * dt)[:, :, None] for i, k in self.k_tramo.items()}   # (B, ns, 1) por tramo
        hay_decaimiento = bool(any(np.any(k > 0) for k in self.k_tramo.values()))

        # estado inicial: régimen permanente sin descarga (fondo mezclado), uno por régimen de caudal
        fondos = []
        for i in range(len(self.reg_ini)):
            self._regimen(i)
            f = {}
            for t in self.orden:
                F, _ = self._entrada(t, f, -1, fondo=True)
                f[t["id"]] = np.repeat((F / self.h[t["id"]]["Q"][:, None])[:, :, None], self.h[t["id"]]["nx"], axis=2)
            fondos.append(f)
        self._regimen(0)
        reg = 0
        c = {k: v.copy() for k, v in fondos[0].items()}
        # la pérdida de primer orden actúa sobre el exceso sobre este fondo: sin descarga el estado no cambia
        fondo = fondos[0]

        observar = m.get("observar")
        if observar:
            obs = [(o[0], int(o[1]) if o[1] >= 0 else self.h[o[0]]["nx"] + int(o[1])) for o in observar]
            guardar = lambda: np.stack([c[tid][:, :, i] for tid, i in obs], axis=0)   # (npuntos, B, ns)
            salida = [guardar()]
        else:
            salida = {t["id"]: [c[t["id"]].copy()] for t in self.orden}
        balance = dict(entra=np.zeros((B, ns)), sale=np.zeros((B, ns)), descarga=np.zeros((B, ns)),
                       perdido=np.zeros((B, ns)), masa0=self.masa(c))
        terminales = [t for t in self.tramos if t["a"] not in {u["de"] for u in self.tramos}]

        for k in range(n_out * n_sub):
            seg = self._segmento(k * dt / 3600.0)
            while reg + 1 < len(self.reg_ini) and k * dt / 3600.0 >= self.reg_ini[reg + 1]:
                reg += 1
                self._regimen(reg)
                fondo = fondos[reg]
            nuevos = {}
            for t in self.orden:
                h = self.h[t["id"]]
                F_in, Fd = self._entrada(t, c, seg)
                cc = c[t["id"]]
                nx = h["nx"]
                U, K, A = h["U"][:, None, None], h["K"][:, None, None], h["A"]
                cg = (F_in / h["Q"][:, None])[:, :, None]
                g = np.concatenate([cg, cg, cc, cc[:, :, -1:], cc[:, :, -1:]], axis=2)
                dd = np.diff(g, axis=2)
                dj, djm = dd[:, :, 1:nx + 2], dd[:, :, 0:nx + 1]
                pequeno = np.abs(dj) <= 1e-15
                r = np.where(pequeno, 0.0, djm / np.where(pequeno, 1.0, dj))
                cara = g[:, :, 1:nx + 2] + 0.5 * (1 - U * dt / h["dx"]) * _van_leer(r) * dj
                flujo = U * cara - K * dj / h["dx"]
                flujo[:, :, 0] = F_in / A[:, None]               # entrada exacta (unión conservativa)
                nuevo = cc - dt / h["dx"] * (flujo[:, :, 1:] - flujo[:, :, :-1])
                if hay_decaimiento:
                    tras = fondo[t["id"]] + (nuevo - fondo[t["id"]]) * decae[t["id"]]
                    balance["perdido"] += (nuevo - tras).sum(axis=2) * (A * h["dx"])[:, None]
                    nuevo = tras
                nuevos[t["id"]] = nuevo
                # cada nodo tiene un solo tramo de salida: su aporte y descarga se cuentan una vez
                if t["de"] in self.ap:
                    a = self.ap[t["de"]]
                    balance["entra"] += dt * a["Q"][:, None] * a["c"]
                balance["entra"] += dt * Fd
                balance["descarga"] += dt * Fd
            for t in terminales:
                balance["sale"] += dt * self.h[t["id"]]["Q"][:, None] * c[t["id"]][:, :, -1]
            c = nuevos
            if (k + 1) % n_sub == 0:
                if observar:
                    salida.append(guardar())
                else:
                    for t in self.orden:
                        salida[t["id"]].append(c[t["id"]].copy())
        tiempos = np.arange(n_out + 1) * dt_out / 3600.0
        balance["masa"] = self.masa(c)
        if observar:
            return tiempos, np.array(salida), dict(dt=dt, balance=balance)     # (nt, npuntos, B, ns)
        campos = {k: np.array(v) for k, v in salida.items()}                   # (nt, B, ns, nx)
        if "lote" not in m:                                                    # interfaz simple: (nt, ns, nx)
            campos = {k: v[:, 0] for k, v in campos.items()}
            balance = {k: v[0] for k, v in balance.items()}
        return tiempos, campos, dict(dt=dt, balance=balance)

    def masa(self, c):
        """Masa en la red por especie (unidad*m3), forma (B, especies)."""
        return sum(c[t["id"]].sum(axis=2) * (self.h[t["id"]]["A"] * self.h[t["id"]]["dx"])[:, None] for t in self.tramos)


def comp_descarga(ph, mn=0.0, cu=0.0, so4=0.0, acidez_extra=0.0):
    """Composición de la descarga desde lo que el usuario conoce. La acidez es
    solo la del H+ libre (10^-pH) más una acidez adicional opcional (meq/L):
    la acidez mineral de metales disueltos (Fe, Al, Cu) no se cuenta, así que
    con pH bajo el efecto sobre el río queda subestimado. Sin carbonato (DIC = 0).
    Igual que compDescarga en web/riosim.js."""
    return dict(alk=-(10.0 ** -ph) * 1e3 - acidez_extra, dic=0.0, mn=mn, cu=cu, so4=so4)
