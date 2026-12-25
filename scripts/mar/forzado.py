"""Forzado de la deriva en el mar (#63): corrientes superficiales y viento sobre la costa de San Antonio.

Corrientes: HYCOM ESPC-D-V02, global 1/12°, una foto diaria a las 12 UTC (data.hycom.org, «freely available»).
El archivo de cada día pesa ~3 GB por variable, pero está en netCDF3 sin comprimir: se lee la cabecera y se
piden por rango HTTP solo las filas de latitud del dominio en la capa superficial (~0,3 MB por variable y día).
No pide cuenta. Limitación: una foto diaria, sin marea ni deriva de Stokes.

Corrientes, segundo forzado: Mercator SMOC (Copernicus Marine, doi:10.48670/moi-00017) tal como lo sirve la API
Marine de Open-Meteo, sin cuenta. Horario, 1/12°, y suma corriente media + deriva de Stokes + marea («Eulerian,
Waves and Tides»). Es el forzado del estudio de Álvarez, así que permite separar el efecto de las corrientes del
de nuestros supuestos de deriva.

Viento a 10 m: Open-Meteo (CC BY 4.0), horario, en una grilla de puntos del dominio. Los días con reanálisis
(archive-api, ERA5) salen de ahí; los últimos, que el reanálisis aún no cubre, del pronóstico con días pasados.

Todo queda en una caché (data/mar/cache/, fuera de git) con un archivo por día y fuente; volver a correr solo
descarga lo que falta. La deriva (scripts/mar/deriva.py) arma el forzado desde la caché.

    python scripts/mar/forzado.py                    # del inicio del evento al último día disponible
    python scripts/mar/forzado.py --hasta 2026-12-20
"""
import argparse
import datetime as dt
import json
import struct
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[2]
CACHE = RAIZ / "data/mar/cache"
UA = {"User-Agent": "riosim (investigacion)"}

# Dominio: desde la desembocadura del Maipo (-33,63, -71,63) hacia el mar abierto y a lo largo de la costa
DOMINIO = dict(lat=(-35.0, -32.5), lon=(-73.6, -71.5))
INICIO = "2026-11-24"
HYCOM = ("https://data.hycom.org/datasets/ESPC-D-V02/data/daily_netcdf/{a}/"
         "US058GCOM-OPSnce.espc-d-031-hycom_fcst_glby008_{d}12_M0000_{v}3z.nc")
PASO_VIENTO = 0.25   # grados
MARINE = "https://marine-api.open-meteo.com/v1/marine"
PASO_SMOC = 1 / 12   # grados; la malla de SMOC está corrida 1/24° respecto de los grados enteros


# ------------------------------------------------------------------ netCDF3 por rangos
def rango(url, a, b):
    """Bytes [a, b] de un archivo remoto."""
    req = urllib.request.Request(url, headers={**UA, "Range": f"bytes={a}-{b}"})
    with urllib.request.urlopen(req, timeout=120) as r:
        if r.status != 206:
            raise RuntimeError(f"el servidor no respetó el rango ({r.status}): {url}")
        return r.read()


TIPOS = {1: ("b", 1), 2: ("c", 1), 3: (">i2", 2), 4: (">i4", 4), 5: (">f4", 4), 6: (">f8", 8)}


class Cabecera:
    """Cabecera netCDF3 clásica (CDF-1 y CDF-2): dimensiones, atributos y, por variable, forma, tipo y
    posición de los datos en el archivo. Solo lo necesario para leer variables no registradas."""

    def __init__(self, url, n=1 << 20):
        self.url = url
        b = rango(url, 0, n - 1)
        if b[:3] != b"CDF" or b[3] not in (1, 2):
            raise ValueError(f"no es netCDF3 clásico: {url}")
        self.b, self.i, self.v8 = b, 4, b[3] == 2
        self.numrecs = self._int()
        self.dims = [(nombre, largo) for nombre, largo in self._lista(0x0A, self._dim)]
        self.atributos = dict(self._lista(0x0C, self._att))
        self.vars = dict(self._lista(0x0B, self._var))

    def _int(self):
        x = struct.unpack(">i", self.b[self.i:self.i + 4])[0]
        self.i += 4
        return x

    def _nombre(self):
        n = self._int()
        s = self.b[self.i:self.i + n].decode()
        self.i += (n + 3) // 4 * 4
        return s

    def _lista(self, marca, leer):
        tag, n = self._int(), self._int()
        if tag == 0 and n == 0:
            return []
        if tag != marca:
            raise ValueError(f"cabecera inesperada ({tag:#x})")
        return [leer() for _ in range(n)]

    def _dim(self):
        return self._nombre(), self._int()

    def _att(self):
        nombre, tipo, n = self._nombre(), self._int(), self._int()
        fmt, tam = TIPOS[tipo]
        crudo = self.b[self.i:self.i + n * tam]
        self.i += (n * tam + 3) // 4 * 4
        val = crudo.decode(errors="replace") if tipo == 2 else np.frombuffer(crudo, fmt)
        return nombre, (val if tipo == 2 or len(val) > 1 else val[0])

    def _var(self):
        nombre = self._nombre()
        dimids = [self._int() for _ in range(self._int())]
        atts = dict(self._lista(0x0C, self._att))
        tipo, _vsize = self._int(), self._int()
        if self.v8:
            begin = struct.unpack(">q", self.b[self.i:self.i + 8])[0]
            self.i += 8
        else:
            begin = self._int()
        forma = [self.dims[d][1] or self.numrecs for d in dimids]
        return nombre, dict(dims=[self.dims[d][0] for d in dimids], forma=forma, tipo=TIPOS[tipo], atts=atts, begin=begin)

    def leer(self, nombre, primero, cuantos):
        """Lee `cuantos` elementos contiguos desde el índice plano `primero` de una variable."""
        v = self.vars[nombre]
        fmt, tam = v["tipo"]
        a = v["begin"] + primero * tam
        return np.frombuffer(rango(self.url, a, a + cuantos * tam - 1), fmt)

    def todo(self, nombre):
        return self.leer(nombre, 0, int(np.prod(self.vars[nombre]["forma"])))


def escalar(v, crudo):
    """Aplica _FillValue, scale_factor y add_offset."""
    x = crudo.astype(np.float64)
    fill = v["atts"].get("_FillValue", v["atts"].get("missing_value"))
    if fill is not None:
        x[crudo == fill] = np.nan
    return x * float(v["atts"].get("scale_factor", 1.0)) + float(v["atts"].get("add_offset", 0.0))


# ------------------------------------------------------------------ HYCOM
def hycom_dia(dia: dt.date, malla=None):
    """u y v superficiales (m/s) del día en el dominio. Devuelve (dict, malla) para reutilizar la malla."""
    out = {}
    for var, nombre in (("u", "water_u"), ("v", "water_v")):
        url = HYCOM.format(a=dia.year, d=dia.strftime("%Y%m%d"), v=var)
        cab = Cabecera(url)
        if malla is None:
            lat, lon = cab.todo("lat").astype(float), cab.todo("lon").astype(float)
            lon_e = np.where(lon > 180, lon - 360, lon)
            j = np.where((lat >= DOMINIO["lat"][0]) & (lat <= DOMINIO["lat"][1]))[0]
            i = np.where((lon_e >= DOMINIO["lon"][0]) & (lon_e <= DOMINIO["lon"][1]))[0]
            if not len(i) or np.any(np.diff(i) != 1):
                raise RuntimeError("el dominio cruza el borde de la malla de HYCOM")
            malla = dict(lat=lat[j], lon=lon_e[i], j0=int(j[0]), nj=len(j), i0=int(i[0]), ni=len(i),
                         nlat=len(lat), nlon=len(lon), profundidad=float(cab.todo("depth")[0]))
        v = cab.vars[nombre]
        assert v["dims"][-2:] == ["lat", "lon"] and v["forma"][-2:] == [malla["nlat"], malla["nlon"]], v["dims"]
        # índice plano de (tiempo 0, profundidad 0, fila j0, columna 0): las filas del dominio son contiguas
        filas = cab.leer(nombre, malla["j0"] * malla["nlon"], malla["nj"] * malla["nlon"])
        bloque = escalar(v, filas.reshape(malla["nj"], malla["nlon"]))[:, malla["i0"]:malla["i0"] + malla["ni"]]
        out[var] = bloque.astype(np.float32)
        out["unidad_" + var] = str(v["atts"].get("units", ""))
    return out, malla


def descargar_hycom(desde, hasta):
    d = CACHE / "hycom"
    d.mkdir(parents=True, exist_ok=True)
    malla = None
    dia = desde
    while dia <= hasta:
        f = d / f"{dia:%Y%m%d}.npz"
        if not f.exists():
            try:
                x, malla = hycom_dia(dia, malla)
            except urllib.error.HTTPError as e:
                print(f"  HYCOM {dia}: sin archivo ({e.code})")
                dia += dt.timedelta(days=1)
                continue
            np.savez_compressed(f, u=x["u"], v=x["v"], lat=malla["lat"], lon=malla["lon"],
                                hora=f"{dia:%Y-%m-%d}T12:00", profundidad=malla["profundidad"])
            print(f"  HYCOM {dia}: {x['u'].shape}, {np.isfinite(x['u']).mean():.0%} de celdas de mar")
        dia += dt.timedelta(days=1)


# ------------------------------------------------------------------ viento (Open-Meteo)
def puntos_viento():
    lats = np.arange(DOMINIO["lat"][0], DOMINIO["lat"][1] + 1e-9, PASO_VIENTO)
    lons = np.arange(DOMINIO["lon"][0], DOMINIO["lon"][1] + 1e-9, PASO_VIENTO)
    return lats, lons


def open_meteo(base, lats, lons, extra):
    la, lo = np.meshgrid(lats, lons, indexing="ij")
    q = (f"{base}?latitude={','.join(f'{x:.3f}' for x in la.ravel())}&longitude={','.join(f'{x:.3f}' for x in lo.ravel())}"
         f"&hourly=wind_speed_10m,wind_direction_10m&wind_speed_unit=ms&timezone=GMT&{extra}")
    with urllib.request.urlopen(urllib.request.Request(q, headers=UA), timeout=300) as r:
        res = json.loads(r.read())
    res = res if isinstance(res, list) else [res]
    horas = res[0]["hourly"]["time"]
    vel = np.array([x["hourly"]["wind_speed_10m"] for x in res], float).T.reshape(len(horas), len(lats), len(lons))
    dirn = np.array([x["hourly"]["wind_direction_10m"] for x in res], float).T.reshape(len(horas), len(lats), len(lons))
    # dirección meteorológica (de dónde viene) → componentes hacia donde sopla
    u, v = -vel * np.sin(np.radians(dirn)), -vel * np.cos(np.radians(dirn))
    return horas, u.astype(np.float32), v.astype(np.float32)


def descargar_viento(desde, hasta):
    d = CACHE / "viento"
    d.mkdir(parents=True, exist_ok=True)
    lats, lons = puntos_viento()
    faltan = [desde + dt.timedelta(days=k) for k in range((hasta - desde).days + 1)
              if not (d / f"{desde + dt.timedelta(days=k):%Y%m%d}.npz").exists()]
    if not faltan:
        return
    a, b = faltan[0], faltan[-1]
    fuentes = [("reanálisis ERA5 (archive-api)", "https://archive-api.open-meteo.com/v1/archive",
                f"start_date={a}&end_date={b}")]
    hoy = dt.date.today()
    fuentes.append(("pronóstico con días pasados", "https://api.open-meteo.com/v1/forecast",
                    f"past_days={min(92, (hoy - a).days + 1)}&forecast_days=1"))
    for nombre, base, extra in fuentes:
        try:
            horas, u, v = open_meteo(base, lats, lons, extra)
        except Exception as e:      # noqa: BLE001 - la otra fuente puede cubrirlo
            print(f"  viento, {nombre}: {e}")
            continue
        por_dia = {}
        for k, h in enumerate(horas):
            if np.isfinite(u[k]).all():
                por_dia.setdefault(h[:10], []).append(k)
        for dia in faltan:
            f, ks = d / f"{dia:%Y%m%d}.npz", por_dia.get(f"{dia}", [])
            if f.exists() or len(ks) < 24:
                continue
            np.savez_compressed(f, u=u[ks], v=v[ks], lat=lats, lon=lons, horas=np.array([horas[k] for k in ks]),
                                fuente=nombre)
            print(f"  viento {dia}: {nombre}")


# ------------------------------------------------------------------ SMOC (Open-Meteo Marine)
def puntos_smoc():
    eje = lambda a, b: np.arange(np.ceil((a - PASO_SMOC / 2) / PASO_SMOC) * PASO_SMOC + PASO_SMOC / 2, b + 1e-9, PASO_SMOC)
    return eje(*DOMINIO["lat"]), eje(*DOMINIO["lon"])


def descargar_smoc(desde, hasta, tanda=100):
    """u y v horarias (m/s, hacia donde va la corriente). cell_selection=sea: un punto en tierra toma la celda de
    mar más cercana, que es el relleno costero que HYCOM necesita aparte."""
    d = CACHE / "smoc"
    d.mkdir(parents=True, exist_ok=True)
    faltan = [desde + dt.timedelta(days=k) for k in range((hasta - desde).days + 1)
              if not (d / f"{desde + dt.timedelta(days=k):%Y%m%d}.npz").exists()]
    if not faltan:
        return
    lats, lons = puntos_smoc()
    la, lo = (x.ravel() for x in np.meshgrid(lats, lons, indexing="ij"))
    res = []
    for k in range(0, len(la), tanda):
        q = (f"{MARINE}?latitude={','.join(f'{x:.4f}' for x in la[k:k + tanda])}"
             f"&longitude={','.join(f'{x:.4f}' for x in lo[k:k + tanda])}"
             f"&hourly=ocean_current_velocity,ocean_current_direction&wind_speed_unit=ms&timezone=GMT"
             f"&cell_selection=sea&start_date={faltan[0]}&end_date={faltan[-1]}")
        for intento in range(8):     # la API gratuita limita las llamadas por minuto (cada punto cuenta)
            try:
                with urllib.request.urlopen(urllib.request.Request(q, headers=UA), timeout=300) as r:
                    x = json.loads(r.read())
                break
            except urllib.error.HTTPError as e:
                if e.code != 429 or intento == 7:
                    raise
                print(f"  SMOC: límite por minuto de Open-Meteo, espero ({k}/{len(la)} puntos)")
                time.sleep(65)
        res += x if isinstance(x, list) else [x]
    assert res[0]["hourly_units"]["ocean_current_velocity"] == "m/s"
    horas = res[0]["hourly"]["time"]
    forma = (len(horas), len(lats), len(lons))
    vel = np.array([x["hourly"]["ocean_current_velocity"] for x in res], float).T.reshape(forma)
    dirn = np.array([x["hourly"]["ocean_current_direction"] for x in res], float).T.reshape(forma)
    u, v = vel * np.sin(np.radians(dirn)), vel * np.cos(np.radians(dirn))    # dirección oceanográfica: hacia
    celdas = len({(x["latitude"], x["longitude"]) for x in res})
    malos = ~np.isfinite(u).all(axis=0)
    if malos.any():       # celdas sin dato en todo el período (p. ej. una celda de mar sin corriente): vecina
        from scipy import ndimage
        _, (jj, ii) = ndimage.distance_transform_edt(malos, return_indices=True)
        u, v = u[:, jj, ii], v[:, jj, ii]
        print(f"  SMOC: {malos.sum()} de {malos.size} puntos sin dato, rellenos con la celda vecina")
    for dia in faltan:
        ks = [k for k, h in enumerate(horas) if h.startswith(f"{dia}") and np.isfinite(u[k]).all()]
        if len(ks) < 24:
            continue
        np.savez_compressed(d / f"{dia:%Y%m%d}.npz", u=u[ks].astype(np.float32), v=v[ks].astype(np.float32),
                            lat=lats, lon=lons, horas=np.array([horas[k] for k in ks]),
                            fuente="Mercator SMOC vía Open-Meteo Marine (corriente + Stokes + marea)")
        print(f"  SMOC {dia}: {u.shape[1:]}, {celdas} celdas de mar distintas")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--desde", default=INICIO)
    ap.add_argument("--hasta", default=None, help="por omisión, ayer")
    a = ap.parse_args()
    desde = dt.date.fromisoformat(a.desde)
    hasta = dt.date.fromisoformat(a.hasta) if a.hasta else dt.date.today() - dt.timedelta(days=1)
    print(f"Forzado del {desde} al {hasta}, dominio {DOMINIO}")
    print("Corrientes (HYCOM ESPC-D-V02, una foto diaria a las 12 UTC)")
    descargar_hycom(desde, hasta)
    print("Corrientes (Mercator SMOC vía Open-Meteo Marine, horario)")
    descargar_smoc(desde, hasta)
    print("Viento a 10 m (Open-Meteo)")
    descargar_viento(desde, hasta)


if __name__ == "__main__":
    sys.exit(main())
