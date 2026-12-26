"""Lectura de planillas de monitoreo en el formato estándar de la SMA.

Las planillas que los titulares entregan a la SMA (y que el SNIFA publica)
tienen las hojas `PuntosMonitoreo` (UTM WGS84) y `DatosMonitoreo` (una fila por
parámetro y muestra). Este módulo las lee sin modificar los valores:
`ValorTipo` ("Igual", "Menor a", "Mayor a") se conserva como indicador de censura.
"""
from __future__ import annotations

import datetime as dt
import re
from dataclasses import dataclass, asdict
from pathlib import Path

import openpyxl
from pyproj import Transformer

# ParametroId del catálogo SMA (hoja "Validacion (Uso SMA)") -> clave interna
PARAMETROS = {
    114: "ph", 88: "mn", 87: "mn_dis", 44: "cu", 43: "cu_dis", 51: "ce",
    127: "sdt", 79: "fe", 28: "cd", 13: "as", 93: "mo", 139: "temp", 106: "od",
    131: "so4", 132: "so4", 145: "turbiedad",
    7: "al", 6: "al_dis", 5: "alcalinidad", 35: "zn", 34: "zn_dis", 40: "cl", 110: "pb", 54: "cr", 96: "ni",
    -2: "acidez",
}
POR_NOMBRE = {
    "potencial de hidrógeno": 114, "ph": 114, "manganeso total": 88, "manganeso disuelto": 87,
    "cobre total": 44, "cobre disuelto": 43, "conductividad eléctrica": 51, "sólidos disueltos totales": 127,
    "hierro total": 79, "cadmio total": 28, "arsénico total": 13, "molibdeno total": 93, "temperatura": 139,
    "oxígeno disuelto": 106, "sulfato": 131, "turbiedad": 145, "turbidez": 145,
    "aluminio total": 7, "aluminio disuelto": 6, "alcalinidad total": 5, "cinc total": 35, "cinc disuelto": 34,
    "cloruro": 40, "plomo total": 110, "cromo total": 54, "níquel total": 96, "acidez": -2,
}
INDICADOR = {"Igual": "=", "Menor a": "<", "Mayor a": ">"}


@dataclass(frozen=True)
class MedicionSMA:
    punto: str
    fecha: str            # AAAA-MM-DD
    hora: str             # HH:MM si la planilla la trae, si no ''
    parametro: str        # clave interna, o "id<N>" si no está en PARAMETROS
    nombre: str           # nombre SMA del parámetro
    grupo: str            # "terreno" o "laboratorio"
    valor: float
    indicador: str        # '=', '<', '>'
    unidad: str
    informe: str          # N° de informe ETFA (Observaciones)
    archivo: str

    @property
    def censurado(self) -> bool:
        return self.indicador != "="


def _fecha(v) -> tuple[str, str]:
    """(AAAA-MM-DD, HH:MM o '' si la planilla no trae hora)."""
    if isinstance(v, dt.datetime):
        return v.date().isoformat(), (v.strftime("%H:%M") if (v.hour, v.minute) != (0, 0) else "")
    if isinstance(v, dt.date):
        return v.isoformat(), ""
    s = str(v).strip()
    for f in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%d-%m-%Y %H:%M", "%d-%m-%y %H:%M", "%d/%m/%Y %H:%M",
              "%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%d-%m-%y"):
        try:
            t = dt.datetime.strptime(s, f)
        except ValueError:
            continue
        return t.date().isoformat(), (t.strftime("%H:%M") if "%H" in f else "")
    raise ValueError(f"fecha no reconocida: {v!r}")


def _num(v) -> float:
    if isinstance(v, (int, float)):
        return float(v)
    return float(str(v).strip().replace(",", "."))


def _filas(ws):
    it = ws.iter_rows(values_only=True)
    cab = [str(c).strip() if c is not None else "" for c in next(it)]
    for r in it:
        if r and r[0] not in (None, ""):
            yield dict(zip(cab, r))


def es_planilla_sma(path: Path) -> bool:
    try:
        wb = openpyxl.load_workbook(path, read_only=True)
    except Exception:
        return False
    return {"DatosMonitoreo", "PuntosMonitoreo"} <= set(wb.sheetnames)


def lee(path: Path) -> tuple[list[MedicionSMA], dict[str, dict]]:
    """Devuelve (mediciones, puntos {sigla: {lat, lon, este, norte, huso, codigo}})."""
    path = Path(path)
    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    puntos = {}
    for r in _filas(wb["PuntosMonitoreo"]):
        if r.get("CoordenadaUTMEste") in (None, ""):
            continue
        huso = int(r.get("Huso") or 19)
        tr = Transformer.from_crs(f"EPSG:327{huso:02d}", "EPSG:4326", always_xy=True)
        e, n = _num(r["CoordenadaUTMEste"]), _num(r["CoordenadaUTMNorte"])
        lon, lat = tr.transform(e, n)
        puntos[str(r["PuntoMonitoreo"]).strip()] = dict(
            este=e, norte=n, huso=huso, lon=round(lon, 5), lat=round(lat, 5),
            codigo=str(r.get("Observaciones") or "").strip("() "), cuerpo=r.get("CuerpoDeAgua"))
    meds = []
    for r in _filas(wb["DatosMonitoreo"]):
        if r.get("Valor") in (None, ""):
            continue
        try:
            pid = int(_num(r["ParametroId"]))
        except (TypeError, ValueError):     # '#N/A' en algunas planillas: se usa el nombre
            pid = POR_NOMBRE.get(str(r["Parametro"]).strip().lower(), -1)
        if pid == -1:   # sin id en la planilla (p. ej. Acidez): por nombre
            pid = POR_NOMBRE.get(str(r["Parametro"]).strip().lower(), -1)
        grupo = str(r.get("Grupo") or "")
        meds.append(MedicionSMA(
            punto=str(r["PuntoMonitoreo"]).strip(), fecha=_fecha(r["Fecha"])[0], hora=_fecha(r["Fecha"])[1],
            parametro=PARAMETROS.get(pid, f"id{pid}"), nombre=str(r["Parametro"]).strip(),
            grupo="terreno" if "terreno" in grupo.lower() else "laboratorio",
            valor=_num(r["Valor"]), indicador=INDICADOR.get(str(r.get("ValorTipo")).strip(), "?"),
            unidad=str(r.get("UnidadMedida") or "").strip(),
            informe=str(r.get("Observaciones") or "").strip(), archivo=path.name))
    return meds, puntos


def a_filas(meds: list[MedicionSMA]) -> list[dict]:
    return [asdict(m) for m in meds]


# --- Balance diario del Botadero San Francisco (anexo de los reportes MUT) ---

def lee_destinos(path: Path) -> list[dict]:
    """Hoja 'Destino PLS y Neutralizada': caudales medios (L/s) por intervalo y destino.

    Columnas por nombre exacto del encabezado (cambian entre reportes). La descarga al río
    es 'Descarga Río San Francisco Total' (reportes desde el 13-12) o 'Descarga Río San
    Francisco' (antes). Desde el 18-12 algunos días vienen también partidos en subintervalos
    (columna de horas): se marcan con `resumen=1` las filas de 24 h que tienen subintervalos.
    Son estimaciones del titular (flujómetros, cierre de balance o "criterio"), no
    mediciones en el río; el comentario de cada fila se conserva.
    """
    path = Path(path)
    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    hoja = next((h for h in ("Destino PLS y Neutralizada", "Destino PLS - Neutralizada") if h in wb.sheetnames), None)
    if hoja is None:
        return []
    filas = list(wb[hoja].iter_rows(values_only=True))
    i = next(k for k, r in enumerate(filas) if any(str(c).strip() == "Nombre" for c in r if c is not None))
    cab = [re.sub(r"\s+", " ", str(c)).strip() if c is not None else "" for c in filas[i]]
    destino = [str(c).strip() if c is not None else "" for c in filas[i + 1]] if i + 1 < len(filas) else []
    destino += [""] * (len(cab) - len(destino))

    def col(nombre, dest=None):
        for j, c in enumerate(cab):
            if c == nombre and (dest is None or destino[j].startswith(dest)):
                return j
        return None
    cols = {
        "pls_embalse": col("Piscina 2850 a Sentina San Francisco"),
        "pls_perez_caldera": col("Canaleta de Relaves a PC", "Tranque") if col("Canaleta de Relaves a PC", "Tranque") is not None and col("Canaleta de Relaves a PC", "Tranque") < (col("Over Espesador SF a Romana LB") or 99) else None,
        "neutralizada_tlt": col("Flujo a través del STR a Las Tórtolas"),
        "neutralizada_embalse": col("Over Espesador SF a Romana LB"),
        "rebose_canaleta_sf": col("Rebose canaleta de relaves a río San Francisco"),
        "falla_tuberia_sf": col("Descarga Río San Francisco (falla tubería dolores)"),
        "contenida_diques": col("Descarga BSF contenida en diques"),
        # parte de la descarga al río que es PLS (reportes desde el 19-12); el resto es agua neutralizada
        "descarga_pls": col("Descarga PLS"),
        "descarga_sf": col("Descarga Río San Francisco Total") if col("Descarga Río San Francisco Total") is not None else col("Descarga Río San Francisco"),
    }
    jc = col("Comentarios")
    out = []
    for r in filas[i + 2:]:
        fechas = [j for j, c in enumerate(r) if isinstance(c, dt.datetime)]
        if len(fechas) < 2 or fechas[1] != fechas[0] + 1:
            continue
        a, b = r[fechas[0]], r[fechas[1]]
        d = dict(inicio=a.isoformat(timespec="minutes"), fin=b.isoformat(timespec="minutes"),
                 horas=round((b - a).total_seconds() / 3600, 2), resumen=0, archivo=path.name)
        for k, j in cols.items():
            v = r[j] if j is not None and j < len(r) else None
            try:
                d[k] = _num(v) if v not in (None, "", " ") else None
            except ValueError:
                d[k] = None
        c = r[jc] if jc is not None and jc < len(r) else None
        d["comentario"] = re.sub(r"\s+", " ", str(c)).strip() if c else ""
        out.append(d)
    # filas de 24 h cubiertas por subintervalos
    for d in out:
        if d["horas"] >= 24 and any(x is not d and x["inicio"] >= d["inicio"] and x["fin"] <= d["fin"] and x["horas"] < 24 for x in out):
            d["resumen"] = 1
    return out
