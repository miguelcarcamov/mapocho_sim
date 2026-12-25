"""Respuesta del mar a una unidad de masa soltada en la desembocadura del Maipo (#63).

La deriva de una sustancia disuelta es lineal en la masa: lo que se suelta en cada hora deriva igual, sea mucho
o poco, y de cualquier especie. Por eso esta corrida, la cara, se hace una sola vez para un forzado dado. Suelta
partículas a lo largo de todo el período, cada una con la hora en que salió, y guarda dónde está cada hora.
La ponderación (scripts/mar/ponderar.py) le pone después a cada bloque de sueltas la masa de cada especie y de
cada miembro del conjunto calibrado, y la remoción de cada especie según la edad (e^(−k·edad)). Así cada
recalibración da campos y bandas sin volver a correr la deriva.

Modelo: OpenDrift, OceanDrift, con corrientes superficiales de HYCOM (o, con --corrientes smoc, Mercator SMOC,
que ya trae Stokes y marea; salida en data/mar/respuesta/smoc/) y viento de Open-Meteo (scripts/mar/forzado.py)
y la línea de costa GSHHG de OpenDrift. Variantes (incertidumbre del propio mar): arrastre del viento en la capa
superficial (wind_drift_factor) y difusividad horizontal.

Salida: data/mar/respuesta_<variante>.npz, conteos dispersos de partículas por (hora de salida, celda, bloque de
sueltas), más la malla, los tiempos y cuántas partículas salieron en cada bloque. Fuera de git (data/mar/cache/
guarda el forzado). Las respuestas (.npz, unos MB) se versionan; las trayectorias (.nc) no.

Entorno aparte: micromamba run -n mapocho_mar python scripts/mar/deriva.py [--dias 2] [--variante base]
"""
import argparse
import datetime as dt
import json
import logging
import sys
from pathlib import Path

import numpy as np
import xarray as xr

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "scripts/mar"))
from forzado import CACHE, DOMINIO   # noqa: E402

SALIDA = RAIZ / "data/mar/respuesta"
# Punto de suelta: frente a la desembocadura del Maipo (Llolleo / Rocas de Santo Domingo), en la primera celda
# de mar de HYCOM. Radio de suelta ~ ancho de la boca.
SUELTA = dict(lat=-33.630, lon=-71.660, radio_m=600)
UTC_LOCAL = -3          # el modelo del río usa la hora de Chile continental en verano (UTC−3)
PASO_S, SALIDA_S = 900, 3600
BLOQUE_H = 3            # horas por bloque de sueltas (la ponderación reparte la masa del río por bloque)
POR_HORA = 20           # partículas por hora de suelta
CELDA = 0.02            # grados (~2 km)
VARIANTES = {           # arrastre del viento (fracción) y difusividad horizontal (m²/s)
    "base": dict(viento=0.02, difusividad=10.0),
    "sin_viento": dict(viento=0.0, difusividad=10.0),
    "viento_alto": dict(viento=0.035, difusividad=10.0),
    "difusiva": dict(viento=0.02, difusividad=50.0),
}


CORRIENTES = {   # forzado de corrientes: carpeta de la caché y descripción
    "hycom": "HYCOM ESPC-D-V02, foto diaria 12 UTC",
    "smoc": "Mercator SMOC vía Open-Meteo Marine, horario (corriente + Stokes + marea)",
}


def carpeta(corrientes):
    """HYCOM es el forzado de referencia (data/mar/respuesta/); los demás van en una subcarpeta, para que la
    ponderación no los mezcle con él sin decidirlo."""
    return SALIDA if corrientes == "hycom" else SALIDA / corrientes


_CF = {}


def forzado_cf(corrientes="hycom"):
    """Arma, desde la caché, dos netCDF CF que OpenDrift lee con su lector genérico. Una vez por proceso: con
    --variante todas, los lectores de la variante anterior siguen abiertos y el archivo no se puede reescribir."""
    if corrientes not in _CF:
        _CF[corrientes] = _forzado_cf(corrientes)
    return _CF[corrientes]


def _forzado_cf(corrientes):
    fh = sorted((CACHE / corrientes).glob("*.npz"))
    fv = sorted((CACHE / "viento").glob("*.npz"))
    if not fh or not fv:
        raise SystemExit("Falta el forzado: correr scripts/mar/forzado.py")
    h = [np.load(f) for f in fh]
    if corrientes == "hycom":
        tc = np.array([np.datetime64(str(x["hora"])) for x in h])
        uu, vv = [x["u"] for x in h], [x["v"] for x in h]
    else:       # horario: un archivo por día con 24 horas
        tc = np.concatenate([np.array(x["horas"], dtype="datetime64[m]") for x in h])
        uu, vv = [x["u"] for x in h], [x["v"] for x in h]
    # HYCOM marca como tierra las celdas pegadas a la costa (1/12°, ~7 km): sin relleno, la suelta y la franja
    # costera quedarían con corriente cero. Se rellenan con la celda de mar más cercana.
    from scipy import ndimage
    tierra = ~np.isfinite(uu[0] if corrientes == "hycom" else uu[0][0])
    _, (jj, ii) = ndimage.distance_transform_edt(tierra, return_indices=True)
    rell = lambda a: np.where(np.isfinite(a), a, a[..., jj, ii])
    cor = xr.Dataset(
        dict(x_sea_water_velocity=(("time", "lat", "lon"), (np.stack if corrientes == "hycom" else np.concatenate)([rell(x) for x in uu]),
                                   dict(standard_name="x_sea_water_velocity", units="m s-1")),
             y_sea_water_velocity=(("time", "lat", "lon"), (np.stack if corrientes == "hycom" else np.concatenate)([rell(x) for x in vv]),
                                   dict(standard_name="y_sea_water_velocity", units="m s-1"))),
        coords=dict(time=tc, lat=("lat", h[0]["lat"], dict(standard_name="latitude", units="degrees_north")),
                    lon=("lon", h[0]["lon"], dict(standard_name="longitude", units="degrees_east"))))
    v = [np.load(f) for f in fv]
    tv = np.concatenate([np.array(x["horas"], dtype="datetime64[m]") for x in v])
    vie = xr.Dataset(
        dict(x_wind=(("time", "lat", "lon"), np.concatenate([x["u"] for x in v]), dict(standard_name="x_wind", units="m s-1")),
             y_wind=(("time", "lat", "lon"), np.concatenate([x["v"] for x in v]), dict(standard_name="y_wind", units="m s-1"))),
        coords=dict(time=tv, lat=("lat", v[0]["lat"], dict(standard_name="latitude", units="degrees_north")),
                    lon=("lon", v[0]["lon"], dict(standard_name="longitude", units="degrees_east"))))
    rc, rv = CACHE / f"corrientes_{corrientes}_cf.nc", CACHE / "viento_cf.nc"
    cor.to_netcdf(rc)
    vie.to_netcdf(rv)
    fin = min(tc[-1], tv[-1])
    fuentes = dict(corrientes=f"{CORRIENTES[corrientes]}, {len(fh)} días ({fh[0].stem}–{fh[-1].stem})",
                   viento=sorted({str(x["fuente"]) for x in v}))
    return rc, rv, tc[0], fin, fuentes


def malla():
    lats = np.arange(DOMINIO["lat"][0], DOMINIO["lat"][1] + 1e-9, CELDA)
    lons = np.arange(DOMINIO["lon"][0], DOMINIO["lon"][1] + 1e-9, CELDA)
    return lats, lons


def correr(variante, dias=None, corrientes="hycom"):
    from opendrift.models.oceandrift import OceanDrift
    from opendrift.readers import reader_netCDF_CF_generic

    par = VARIANTES[variante]
    rc, rv, t_ini_forz, t_fin_forz, fuentes = forzado_cf(corrientes)
    ev = json.loads((RAIZ / "data/evento.json").read_text())
    t0_local = dt.datetime.fromisoformat(ev["t0"])
    t0 = t0_local - dt.timedelta(hours=UTC_LOCAL)          # UTC
    t_fin = min(t_fin_forz.astype("datetime64[s]").astype(dt.datetime), t0 + dt.timedelta(days=dias)) if dias \
        else t_fin_forz.astype("datetime64[s]").astype(dt.datetime)
    # las corrientes son fotos diarias a las 12 UTC: antes de la primera se usa la primera
    print(f"Variante {variante}, corrientes {corrientes}: {par}; sueltas del {t0} al {t_fin} UTC")

    o = OceanDrift(loglevel=logging.WARNING)
    o.add_reader([reader_netCDF_CF_generic.Reader(str(rc)), reader_netCDF_CF_generic.Reader(str(rv))])
    o.set_config("general:coastline_action", "previous")     # disuelto: no queda varado en la costa
    o.set_config("environment:constant:horizontal_diffusivity", par["difusividad"])
    o.set_config("environment:fallback:x_sea_water_velocity", 0.0)
    o.set_config("environment:fallback:y_sea_water_velocity", 0.0)
    horas = int((t_fin - t0).total_seconds() // 3600)
    n = horas * POR_HORA
    o.seed_elements(lon=SUELTA["lon"], lat=SUELTA["lat"], radius=SUELTA["radio_m"], number=n,
                    time=[t0, t_fin], wind_drift_factor=par["viento"])
    sal = carpeta(corrientes)
    sal.mkdir(parents=True, exist_ok=True)
    nc = sal / f"trayectorias_{variante}.nc"
    o.run(end_time=t_fin, time_step=PASO_S, time_step_output=SALIDA_S, outfile=str(nc),
          export_variables=["lon", "lat", "status", "age_seconds"])

    # ---- conteos dispersos por (hora de salida, celda, bloque de sueltas)
    d = xr.open_dataset(nc)
    lon, lat, edad = d["lon"].values, d["lat"].values, d["age_seconds"].values      # (partícula, tiempo)
    tiempos = d["time"].values
    lats, lons = malla()
    vivo = np.isfinite(lon) & np.isfinite(edad)
    it = np.broadcast_to(np.arange(len(tiempos))[None, :], lon.shape)
    t_out_h = (tiempos - np.datetime64(t0, "s")) / np.timedelta64(1, "h")
    suelta_h = t_out_h[None, :] - edad / 3600.0
    entero = lambda x: np.where(np.isfinite(x), np.floor(np.nan_to_num(x, nan=-1.0)), -1).astype(int)
    blo = entero(suelta_h / BLOQUE_H)
    fi = entero((lat - lats[0]) / CELDA)
    co = entero((lon - lons[0]) / CELDA)
    ok = vivo & (fi >= 0) & (fi < len(lats)) & (co >= 0) & (co < len(lons)) & (blo >= 0)
    celda = fi[ok] * len(lons) + co[ok]
    clave = (it[ok].astype(np.int64) * (len(lats) * len(lons)) + celda) * 100000 + blo[ok]
    u, cuenta = np.unique(clave, return_counts=True)
    blo_u = (u % 100000).astype(np.int32)
    resto = u // 100000
    # partículas soltadas por bloque (de su primera aparición)
    primera = np.argmax(np.isfinite(lon), axis=1)
    sb = entero((t_out_h[primera] - edad[np.arange(len(primera)), primera] / 3600.0) / BLOQUE_H)
    soltadas = np.bincount(sb[sb >= 0], minlength=int(blo_u.max()) + 1)
    out = sal / f"respuesta_{variante}.npz"
    np.savez_compressed(out, t_salida_h=t_out_h.astype(np.float32), celda=(resto % (len(lats) * len(lons))).astype(np.int32),
                        it=(resto // (len(lats) * len(lons))).astype(np.int32), bloque=blo_u, cuenta=cuenta.astype(np.int32),
                        soltadas=soltadas.astype(np.int32), lats=lats, lons=lons, bloque_h=BLOQUE_H, t0_local=ev["t0"],
                        utc_local=UTC_LOCAL, variante=variante, parametros=json.dumps(par), fuentes=json.dumps(fuentes),
                        suelta=json.dumps(SUELTA), corrientes=corrientes)
    print(f"  {n} partículas, {len(tiempos)} horas de salida, {len(u)} registros → {out.relative_to(RAIZ)}")
    print(f"  dentro del dominio al final: {np.mean(ok[:, -1][np.isfinite(lon[:, -1])]) if np.isfinite(lon[:, -1]).any() else 0:.0%}")
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--variante", default="base", choices=[*VARIANTES, "todas"])
    ap.add_argument("--dias", type=float, default=None, help="acortar (pruebas)")
    ap.add_argument("--corrientes", default="hycom", choices=list(CORRIENTES))
    a = ap.parse_args()
    for v in (VARIANTES if a.variante == "todas" else [a.variante]):
        correr(v, a.dias, a.corrientes)


if __name__ == "__main__":
    main()
