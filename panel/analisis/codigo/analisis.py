# Análisis para el dashboard "Derrame de Los Bronces" a partir del repositorio riosim (M. Cárcamo).
# Entradas: web/datos.json, data/sma/mediciones.csv, data/dga_mapocho_alto.csv, data/dga_linea/*.csv, data/sma/documentos.json
# Salidas: un JSON {rows, meta} por conjunto de datos en datos_dash/
import glob, json, os, math, numpy as np, pandas as pd
from scipy import stats

R = '.'
OUT = 'datos_dash'; os.makedirs(OUT, exist_ok=True)
from hora_derrame import corregir
D = corregir(json.load(open(f'{R}/web/datos.json'))); E = D['evento']; V = D['vida']
T0 = pd.Timestamp(E['t0']); INI = pd.Timestamp('2026-11-25')  # inicio del evento (rebalse de PLS)
PTS = ['SF-VTO', 'SF-PMS', 'SF-AYL', 'RM-LA']                  # puntos del río con mediciones de laboratorio
PMEZ = {p['id']: p['mezcla'] for p in E['puntos'] if p.get('mezcla')}
NOM = {p['id']: p['corto'] for p in E['puntos']}; NOM['YL-ASF'] = 'Yerba Loca (control)'; NOM['DESC'] = 'Descarga'
KM = dict(E['km_nodo']); KMP = {'SF-VTO': 0.8, 'SF-PMS': KM['PMS'], 'SF-AYL': KM['C-YL'] - 0.4, 'RM-LA': KM['C-MOL'], 'DGA-LA': KM['LA'], 'C-ARR': KM['C-ARR'], 'HUA': KM['HUA'], 'NIL': KM['C-MOL'] + 12 * 0.4, 'PFA': KM['HUA'] + 48 * 0.4, 'COL': KM['COL'], 'MAI': KM['MAI'], 'CAB': KM['CAB'], 'MAR': KM['MAR']}
# riosim exporta el km de cada punto (scripts/build.py), incluidos los que no estaban en esta
# tabla: Camino El Bajo y la bocatoma Las Mercedes. Lo propio manda; lo exportado completa.
KMP = {p['id']: p['km'] for p in E['puntos'] if p.get('km') is not None} | KMP
FDIS = V['fdis']                                               # fracción disuelta del Mn en el río (0,89)
SCRIPT = open('codigo/analisis.py', encoding='utf-8').read()

def r4(x):
    if x is None or (isinstance(x, float) and not math.isfinite(x)): return None
    if isinstance(x, (float, np.floating)):
        return float(f'{x:.4g}')
    if isinstance(x, (np.integer,)): return int(x)
    return x

def guardar(nombre, rows, entrada, extra=None):
    rows = [{k: r4(v) for k, v in r.items()} for r in rows]
    meta = [{'label': 'analisis.py', 'value': SCRIPT, 'type': 'code', 'lang': 'python'}, {'label': 'Entrada', 'value': entrada}] + (extra or [])
    json.dump({'rows': rows, 'meta': meta}, open(f'{OUT}/{nombre}.json', 'w', encoding='utf-8'), ensure_ascii=False, allow_nan=False)
    print(f'{nombre}: {len(rows)} filas, {os.path.getsize(f"{OUT}/{nombre}.json")/1024:.0f} KB')
    return rows

# ---------------------------------------------------------------- 1. mediciones del evento (SMA)
med = []
for pt in PTS + ['YL-ASF']:
    for par, serie in E['mediciones'][pt].items():
        for a in serie:
            med.append({'punto': pt, 'lugar': NOM[pt], 't': a[0], 'param': par, 'valor': a[1], 'marcado_qc': a[2], 'documento': a[3]})
M = pd.DataFrame(med); M['ts'] = pd.to_datetime(M['t'])
print('mediciones marcadas por QC en estos puntos:', int((M.marcado_qc != 0).sum()))
M = M[M.marcado_qc == 0]
guardar('mediciones', M.drop(columns=['ts', 'marcado_qc']).to_dict('records'), 'web/datos.json → evento.mediciones (SMA, ficha MP 536)', [{'label': 'Filas excluidas', 'value': '2 valores marcados por el control de calidad de riosim (pH 850 en Paso Marchant el 30-06; conductividad del PLS con un dígito perdido el 04-12)'}])

# ---------------------------------------------------------------- 2. descarga diaria
nh = pd.DataFrame(E['descarga']['no_informada']); nh['ts'] = T0 + pd.to_timedelta(nh.h, unit='h')
nh['q'] = nh.drop(columns=['h', 'ts']).sum(axis=1) * 1.0
desc = []
for d in E['descarga']['ultima']:
    a, b = pd.Timestamp(d['inicio']), pd.Timestamp(d['fin'])
    sub = nh[(nh.ts >= a) & (nh.ts < b)]
    desc.append({'inicio': d['inicio'], 'fin': d['fin'], 'dia': d['inicio'][:10], 'q_informado_ls': d['q_ls'],
                 'q_no_informado_ls': float(sub.q.sum() / ((b - a).total_seconds() / 3600)) if len(sub) else 0.0})
guardar('descarga', desc, 'web/datos.json → evento.descarga (balance del titular, reportes locales 49 y 53; no informado = simulación representativa de la calibración, la más parecida a la mediana)')

# ---------------------------------------------------------------- 3. simulación calibrada (bandas)
th = np.array(E['calibracion']['t_h']); B = E['calibracion']['bandas']
sim = []
for nodo in ['SF-VTO', 'SF-PMS', 'SF-AYL', 'RM-LA', 'DGA-LA', 'C-ARR', 'COL', 'MAI', 'MAR']:
    for par in ['mn', 'cu', 'so4']:
        b = B[nodo][par]
        for i in sorted(set(range(0, len(th), 3)) | {len(th)-1}):
            sim.append({'punto': nodo, 'param': par, 't': (T0 + pd.Timedelta(hours=float(th[i]))).strftime('%Y-%m-%dT%H:%M'),
                        'mejor': b['mejor'][i], 'p05': b['p05'][i], 'p95': b['p95'][i]})
guardar('simulacion', sim, 'web/datos.json → evento.calibracion.bandas (100 corridas aceptadas, cada 3 h)')

# ---------------------------------------------------------------- 4. ajuste del modelo: cobertura de la banda y error
aj = []
for pt in PTS:
    for par in ['mn', 'cu', 'so4']:
        o = M[(M.punto == pt) & (M.param == par) & (M.ts >= T0) & (M.ts <= T0 + pd.Timedelta(hours=E["horas"]))]
        if not len(o): continue
        h = (o.ts - T0).dt.total_seconds().values / 3600
        b = B[pt][par]; lo, hi, me = (np.interp(h, th, b[k]) for k in ('p05', 'p95', 'mejor'))
        dentro = (o.valor.values >= lo) & (o.valor.values <= hi)
        # Donde los brazos aún no se mezclan del todo, el error se mide como en la calibración: el agua mezclada
        # más beta veces lo que el brazo indicado excede a esa agua. La franja sigue siendo la del agua mezclada.
        mz = PMEZ.get(pt)
        ref = me + mz['beta'] * (np.interp(h, th, B[mz['desde']][par]['mejor']) - me) if mz else me
        lr = np.log10(np.maximum(ref, 1e-9) / o.valor.values)
        e = E['calibracion']['error_por_punto'].get(f'{par}|{pt}')
        aj.append({'punto': pt, 'lugar': NOM[pt], 'param': par, 'n': len(o), 'pct_en_banda': 100 * dentro.mean(),
                   'factor_error': 10 ** float(np.sqrt(np.mean(lr ** 2))), 'sesgo_factor': 10 ** float(np.median(lr)),
                   'entra_al_puntaje': e is not None})
guardar('ajuste', aj, 'mediciones SMA frente a evento.calibracion.bandas, interpoladas a la hora de cada muestra')

# ---------------------------------------------------------------- 5. excedencia de umbrales
exc = []
ev = M[M.ts >= INI]
# Muestras de laboratorio de enero al 24 de noviembre en los mismos puntos, para saber cuántas ya incumplían cada límite.
prev = pd.read_csv(f'{R}/data/sma/mediciones.csv'); prev['f'] = pd.to_datetime(prev.fecha)
prev = prev[(prev.grupo == 'laboratorio') & prev.valor.notna() & (prev.f < INI)]
prev = prev[(prev.parametro != 'ph') | prev.valor.between(0, 14)]
for pt in PTS:
    for par in ['mn', 'cu', 'so4', 'ph', 'fe', 'zn', 'cd', 'ni', 'al', 'as', 'pb', 'mo']:
        o = ev[(ev.punto == pt) & (ev.param == par)]
        if not len(o): continue
        pv = prev[(prev.punto == pt) & (prev.parametro == par)].valor
        for u in D['umbrales'].get(par, []):
            if 'rango' in u:
                fuera = (o.valor < u['rango'][0]) | (o.valor > u['rango'][1]); lim = f"{u['rango'][0]}–{u['rango'][1]}"; razon = None; antes = (pv < u['rango'][0]) | (pv > u['rango'][1])
            else:
                fuera = o.valor > u['max']; lim = u['max']; razon = o.valor.max() / u['max']; antes = pv > u['max']
            exc.append({'punto': pt, 'lugar': NOM[pt], 'param': par, 'umbral_id': u['id'], 'umbral': u['nombre'], 'limite': lim, 'estado': u['estado'],
                        'n': len(o), 'n_fuera': int(fuera.sum()), 'pct_fuera': 100 * fuera.mean(), 'maximo': o.valor.max(), 'minimo': o.valor.min(),
                        'veces_sobre': razon, 'n_previo': len(pv), 'n_fuera_previo': int(antes.sum()), 'pct_fuera_previo': 100 * antes.mean() if len(pv) else None, 'clave': f'{pt}|{par}|{u["id"]}'})
guardar('excedencias', exc, 'mediciones SMA desde el 25-11-2026 frente a web/datos.json → umbrales')

# ---------------------------------------------------------------- 6. todos los parámetros SMA: evento frente a los meses previos
sm = pd.read_csv(f'{R}/data/sma/mediciones.csv'); sm['f'] = pd.to_datetime(sm.fecha)
sm = sm[sm.punto.isin(PTS + ['YL-ASF']) & (sm.grupo == 'laboratorio') & sm.valor.notna()]
print('SMA laboratorio, 5 puntos:', len(sm), 'filas;', sm.parametro.nunique(), 'parámetros; desde', sm.fecha.min(), 'hasta', sm.fecha.max(), '; conflicto=', int(sm.conflicto.sum()))
otros = []
for (pt, par), g in sm.groupby(['punto', 'parametro']):
    pre, pos = g[g.f < INI], g[g.f >= INI]
    if len(pre) < 5 or len(pos) < 5 or pre.valor.median() <= 0: continue
    if g.unidad.iloc[0] not in ('mg/L', 'mg/L CaCO3'): continue
    otros.append({'punto': pt, 'lugar': NOM[pt], 'param': par, 'nombre': g.nombre.iloc[0], 'unidad': g.unidad.iloc[0],
                  'n_previo': len(pre), 'mediana_previa': pre.valor.median(), 'p95_previo': pre.valor.quantile(.95),
                  'n_evento': len(pos), 'mediana_evento': pos.valor.median(), 'maximo_evento': pos.valor.max(),
                  'veces_max': pos.valor.max() / pre.valor.median(), 'veces_mediana': pos.valor.median() / pre.valor.median(),
                  'pct_bajo_deteccion_previo': 100 * (pre.indicador == '<').mean(), 'clave': f'{pt}|{par}'})
guardar('parametros_sma', otros, 'data/sma/mediciones.csv (laboratorio ETFA, 9-ene a 20-dic-2026): evento (desde el 25-11) frente a los meses previos; valores bajo el límite de detección se toman en el límite')

# ---------------------------------------------------------------- 7. carga al mar y perfil a lo largo del río
mar = []
for i in sorted(set(range(0, len(th), 3)) | {len(th)-1}):
    mar.append({'t': (T0 + pd.Timedelta(hours=float(th[i]))).strftime('%Y-%m-%dT%H:%M'), **{k: E['mar']['mn']['acum_kg'][k][i] / 1000 for k in ('mejor', 'p05', 'p95', 'sin_perdida')}})
for k in ('mejor','p05','p95'):
    mar[-1][k]=E['mar']['mn']['kg_mar'][k]/1000
mar[-1]['sin_perdida']=E['mar']['mn']['kg_mar_sin_perdida']['mejor']/1000
guardar('mar', mar, 'web/datos.json → evento.mar.mn.acum_kg (toneladas de Mn acumuladas en la desembocadura)')
perfil = []
prensa = {p['punto']: p for p in E['prensa']}
for nodo in ['SF-VTO', 'SF-PMS', 'SF-AYL', 'RM-LA', 'DGA-LA', 'C-ARR', 'HUA', 'COL', 'MAI', 'CAB', 'MAR']:
    b = B[nodo]['mn']; me = np.array(b['mejor']); base = me[0]; umb = base + 0.1 * (me.max() - base)
    lleg = float(th[np.argmax(me > umb)]) if (me > umb).any() else None
    o = ev[(ev.punto == nodo) & (ev.param == 'mn') & (ev.ts <= T0 + pd.Timedelta(hours=E["horas"]))]
    perfil.append({'punto': nodo, 'lugar': NOM.get(nodo, nodo), 'km': KMP[nodo], 'max_mejor': me.max(), 'max_p05': max(b['p05']), 'max_p95': max(b['p95']),
                   'medido_max': o.valor.max() if len(o) else None, 'n_medido': len(o), 'horas_llegada': lleg, 'horas_maximo': float(th[me.argmax()]),
                   'con_mediciones': bool(len(o))})
guardar('perfil', perfil, 'evento.calibracion.bandas (Mn) y evento.km_nodo; llegada = primera hora en que la mediana supera el fondo más 10 % de su alza máxima')

# ---------------------------------------------------------------- 8. DGA en línea (Los Almendros)
la = pd.read_csv(f'{R}/data/dga_linea/los_almendros.csv', parse_dates=['fecha_hora']).set_index('fecha_hora')
la = la[la.index >= '2026-11-20'][['q_m3s', 'ce_uScm', 'ph']].resample('3h').median().dropna(how='all').reset_index()
mnl = pd.DataFrame(E['dga_linea']['mn'], columns=['t', 'mn_est', 'mn_lo', 'mn_hi']); mnl['fecha_hora'] = pd.to_datetime(mnl.t)
mnl = mnl.set_index('fecha_hora')[['mn_est', 'mn_lo', 'mn_hi']].resample('3h').median().reset_index()
la = la.merge(mnl, on='fecha_hora', how='left'); la['t'] = la.fecha_hora.dt.strftime('%Y-%m-%dT%H:%M')
guardar('dga_linea', la.drop(columns='fecha_hora').replace({np.nan: None}).to_dict('records'), 'data/dga_linea/los_almendros.csv (DGA en línea, preliminar; mediana cada 3 h) y Mn estimado desde la conductividad (evento.dga_linea.mn)')

# ---------------------------------------------------------------- 9. histórico DGA: clima mensual y tendencia anual
dg = pd.read_csv(f'{R}/data/dga_mapocho_alto.csv', dtype=str); dg.columns = [c.strip() for c in dg.columns]
for c in dg.columns: dg[c] = dg[c].str.strip()
PAR = {'Manganeso total': 'mn', 'Cobre total': 'cu', 'Sulfato': 'so4', 'Ph': 'ph', 'Fierro total': 'fe', 'Arsenico total': 'as', 'Conductividad Especifica': 'ce', 'Aluminio Total': 'al', 'Zinc total': 'zn', 'Cloruro': 'cl'}
dg = dg[dg.PARAMETRO.isin(PAR)].copy(); dg['param'] = dg.PARAMETRO.map(PAR); dg['valor'] = pd.to_numeric(dg.VALOR, errors='coerce')
dg['fecha'] = pd.to_datetime(dg['FECHA MEDICION'], format='%d-%m-%Y', errors='coerce'); dg['cod'] = dg['COD. ESTACIÓN'].str[:8]
n0 = len(dg); dg = dg[dg.valor.notna() & dg.fecha.notna()]
malo = ((dg.param == 'ph') & ((dg.valor <= 0) | (dg.valor > 14))) | ((dg.param != 'ph') & (dg.valor <= 0))
medst = dg[~malo].groupby(['cod', 'param']).valor.transform('median'); ratio = dg.valor / medst
atip = (~malo) & (dg.param != 'ph') & ((ratio > 100) | (ratio < 0.01))
print(f'DGA: {n0} filas de 10 parámetros; sin valor o fecha: {n0-len(dg)}; no positivas o pH fuera de 0–14: {int(malo.sum())}; a más de 100 veces de la mediana de su estación: {int(atip.sum())}')
EXCL_DGA = {'no_positivas_o_ph_invalido': int(malo.sum()), 'atipicas_x100': int(atip.sum()), 'usadas': int((~malo & ~atip).sum())}
dg = dg[~malo & ~atip]; dg['cens'] = dg.CALIDAD == '<'
EST = {k: v['nombre'] for k, v in D['estaciones'].items()}
clima, anual, tend = [], [], []
for (cod, par), g in dg.groupby(['cod', 'param']):
    if cod not in EST or len(g) < 24: continue
    for mes, gm in g.groupby(g.fecha.dt.month):
        if len(gm) >= 3:
            clima.append({'estacion': cod, 'nombre': EST[cod], 'param': par, 'mes': int(mes), 'n': len(gm), 'p10': gm.valor.quantile(.1), 'p50': gm.valor.median(), 'p90': gm.valor.quantile(.9)})
    ya = g.groupby(g.fecha.dt.year).valor.agg(['median', 'count']).reset_index()
    for _, r in ya.iterrows():
        anual.append({'estacion': cod, 'nombre': EST[cod], 'param': par, 'anio': int(r.fecha), 'mediana': r['median'], 'n': int(r['count'])})
    if len(ya) >= 10:
        x, y = ya.fecha.values.astype(float), ya['median'].values
        sl, ic, lo, hi = stats.theilslopes(y, x, 0.95); tau, pv = stats.kendalltau(x, y)
        tend.append({'estacion': cod, 'nombre': EST[cod], 'param': par, 'desde': int(x.min()), 'hasta': int(x.max()), 'n_anios': len(ya), 'n_muestras': len(g),
                     'pendiente_decada': 10 * sl, 'pend_lo': 10 * lo, 'pend_hi': 10 * hi, 'intercepto': ic, 'pendiente_anual': sl, 'tau': tau, 'p_valor': pv,
                     'mediana_total': g.valor.median(), 'pct_bajo_deteccion': 100 * g.cens.mean(),
                     'lectura': 'sube' if (pv < 0.05 and sl > 0) else 'baja' if (pv < 0.05 and sl < 0) else 'sin tendencia clara', 'clave': f'{cod}|{par}'})
ex_meta = [{'label': 'Filas excluidas', 'value': f"{EXCL_DGA['no_positivas_o_ph_invalido']} no positivas o con pH fuera de 0–14; {EXCL_DGA['atipicas_x100']} a más de 100 veces (o menos de 1/100) de la mediana de su estación; quedan {EXCL_DGA['usadas']}"}]
guardar('dga_clima', clima, 'data/dga_mapocho_alto.csv (DGA, 1968–2025): percentiles por mes del año, todas las fechas', ex_meta)
guardar('dga_anual', anual, 'data/dga_mapocho_alto.csv: mediana de cada año', ex_meta)
guardar('dga_tendencia', tend, 'data/dga_mapocho_alto.csv: pendiente de Theil–Sen sobre las medianas anuales e IC 95 %; prueba de Mann–Kendall', ex_meta)

# ---------------------------------------------------------------- 10. recuperación tras el cierre informado (escala de meses)
rec = []
A, Bf = pd.Timestamp('2026-12-08'), pd.Timestamp('2026-12-19')     # entre el cierre informado y la nueva descarga de PLS
tau_cal = E['calibracion']['parametros']['residual_tau_h']
for pt in PTS:
    s = M[(M.punto == pt) & (M.param == 'mn')]
    fondo = s[s.ts < INI].valor.median(); o = s[(s.ts >= A) & (s.ts < Bf)]
    x = (o.ts - A).dt.total_seconds().values / 86400; exces = o.valor.values - fondo
    ok = exces > 0; lr = stats.linregress(x[ok], np.log(exces[ok])); k = -lr.slope
    tcrit = stats.t.ppf(.975, ok.sum() - 2); klo, khi = k - tcrit * lr.stderr, k + tcrit * lr.stderr
    c18 = float(np.exp(lr.intercept + lr.slope * (pd.Timestamp('2026-12-18T12:00') - A).total_seconds() / 86400))
    obj = 0.2 * fondo                                                # volver a menos de 20 % sobre el fondo
    dias = lambda kk: (math.log(c18 / obj) / kk) if kk > 0 and c18 > obj else None
    rec.append({'punto': pt, 'lugar': NOM[pt], 'n': int(ok.sum()), 'n_descartadas': int((~ok).sum()), 'fondo_previo': fondo, 'exceso_18dic': c18,
                'k_dia': k, 'k_lo': klo, 'k_hi': khi, 'vida_media_d': math.log(2) / k if k > 0 else None,
                'vida_media_lenta_d': math.log(2) / klo if klo > 0 else None, 'vida_media_rapida_d': math.log(2) / khi if khi > 0 else None,
                'r2': lr.rvalue ** 2, 'p_valor': lr.pvalue, 'dias_a_fondo': dias(k), 'dias_a_fondo_lento': dias(klo), 'dias_a_fondo_rapido': dias(khi),
                'tau_modelo_d': tau_cal['mejor'] / 24, 'vida_media_modelo_d': math.log(2) * tau_cal['mejor'] / 24,
                'vida_media_modelo_lo_d': math.log(2) * tau_cal['p05'] / 24, 'vida_media_modelo_hi_d': math.log(2) * tau_cal['p95'] / 24})
guardar('recuperacion', rec, 'Mn total SMA entre el 8 y el 18-12-2026: regresión lineal de ln(Mn − fondo) contra el tiempo; fondo = mediana del 21 al 24-11 en el mismo punto; IC 95 % de la pendiente')

# ---------------------------------------------------------------- 11. vida acuática: cinco modelos
ens = []
for tipo in ('corto', 'largo'):
    for e in V[tipo]:
        ens.append({'exposicion': tipo, 'especie': e['especie'], 'comun': e['comun'], 'grupo': e['grupo'], 'efecto': e['efecto'], 'duracion': e['duracion'],
                    'mg_L': e['mg_L'], 'ajustado_dureza': e['ajustado'], 'presencia': {'si': 'vive en la cuenca', 'gen': 'género presente en Chile', 'no': 'no está en la cuenca', 'sv': 'sin verificar'}.get(e['vive'], e['vive']),
                    'detalle_presencia': e['vive_txt']})
guardar('vida_ensayos', ens, 'web/datos.json → vida (CCME 2019, tablas 3 y 4; Mn disuelto llevado a dureza 123 mg/L CaCO3)')
UC = next(u['max'] for u in D['umbrales']['mn'] if u['id'] == 'vida_corto'); UL = next(u['max'] for u in D['umbrales']['mn'] if u['id'] == 'vida')
UCU = next(u['max'] for u in D['umbrales']['cu'] if u['id'] == 'vida')
es = lambda v: str(v).replace('.', ',')
dmy = lambda s: '-'.join(reversed(str(s)[:10].split('-')))
rng = np.random.default_rng(2026); ssd = []; FIT = {}
for tipo in ('corto', 'largo'):
    x = np.log10(np.array([e['mg_L'] for e in V[tipo]], float))
    def ajusta(x):
        mu, sd = x.mean(), x.std(ddof=1); loc, sc = stats.logistic.fit(x); return (mu, sd), (loc, sc)
    (mu, sd), (loc, sc) = ajusta(x); FIT[tipo] = {'lognormal': (mu, sd), 'loglogistico': (loc, sc)}
    bo = [ajusta(rng.choice(x, len(x))) for _ in range(2000)]
    h_ln = [10 ** stats.norm(a[0], a[1]).ppf(.05) for a, _ in bo]; h_ll = [10 ** stats.logistic(b[0], b[1]).ppf(.05) for _, b in bo]
    ks_ln = stats.kstest(x, stats.norm(mu, sd).cdf).pvalue; ks_ll = stats.kstest(x, stats.logistic(loc, sc).cdf).pvalue
    ssd.append({'exposicion': tipo, 'modelo': 'lognormal', 'n_especies': len(x), 'centro_log10': mu, 'escala_log10': sd, 'hc5': 10 ** stats.norm(mu, sd).ppf(.05), 'hc5_lo': np.quantile(h_ln, .025), 'hc5_hi': np.quantile(h_ln, .975), 'ks_p': ks_ln, 'umbral_ccme': UC if tipo == 'corto' else UL, 'clave': f'{tipo}|lognormal'})
    ssd.append({'exposicion': tipo, 'modelo': 'loglogistico', 'n_especies': len(x), 'centro_log10': loc, 'escala_log10': sc, 'hc5': 10 ** stats.logistic(loc, sc).ppf(.05), 'hc5_lo': np.quantile(h_ll, .025), 'hc5_hi': np.quantile(h_ll, .975), 'ks_p': ks_ll, 'umbral_ccme': UC if tipo == 'corto' else UL, 'clave': f'{tipo}|loglogistico'})
guardar('vida_ssd', ssd, 'ensayos CCME 2019: distribución de sensibilidad de especies ajustada a log10(mg/L); HC5 = concentración que afecta al 5 % de las especies; IC 95 % por remuestreo (2.000 réplicas, semilla 2026)')
paf = lambda c, tipo, mod: float((stats.norm if mod == 'lognormal' else stats.logistic)(*FIT[tipo][mod]).cdf(np.log10(max(c, 1e-9))))
vs, vm = [], []
# Se usa el manganeso disuelto que midió el laboratorio. Si falta en una muestra, se estima con la fracción habitual (FDIS).
DIS = {(r.punto, r.t): r.valor for r in M[M.param == 'mn_dis'].itertuples()}
def disuelto(pt, t, total):
    v = DIS.get((pt, t)); return (FDIS * total, False) if v is None else (min(v, total), True)
MAXDIS = {}
for pt in PTS:
    s = M[(M.punto == pt) & (M.param == 'mn') & (M.ts >= pd.Timestamp('2026-11-21'))].sort_values('ts')
    for _, r in s.iterrows():
        d, es_medido = disuelto(pt, r.t, r.valor)
        vs.append({'punto': pt, 'lugar': NOM[pt], 't': r.t, 'mn_total': r.valor, 'mn_disuelto_est': d, 'disuelto_medido': es_medido, 'cociente_corto': d / UC, 'cociente_largo': d / UL,
                   'paf_corto_lognormal': 100 * paf(d, 'corto', 'lognormal'), 'paf_corto_loglogistico': 100 * paf(d, 'corto', 'loglogistico'),
                   'paf_largo_lognormal': 100 * paf(d, 'largo', 'lognormal'), 'paf_largo_loglogistico': 100 * paf(d, 'largo', 'loglogistico')})
    e_ = s[s.ts >= INI]; d_ = np.array([disuelto(pt, t, v)[0] for t, v in zip(e_.t, e_.valor)]); dmax = float(d_.max()); MAXDIS[pt] = dmax
    h = pd.Series(d_, index=e_.ts).resample('1h').mean().interpolate('time')
    m96 = h.rolling('96h', min_periods=72).mean(); m30 = h.mean(); dias = (h.index[-1] - h.index[0]).total_seconds() / 86400
    horas_sobre = int((h > UC).sum()); pre = s[s.ts < INI].valor.median() * FDIS
    cu_ev = M[(M.punto == pt) & (M.param == 'cu') & (M.ts >= INI)].valor; cu_pre = M[(M.punto == pt) & (M.param == 'cu') & (M.ts < INI)].valor
    ut_ev = float(np.median(d_)) / UL + cu_ev.median() / UCU; ut_pre = pre / UL + cu_pre.median() / UCU
    f = lambda modelo, indicador, valor, unidad, lectura: vm.append({'punto': pt, 'lugar': NOM[pt], 'modelo': modelo, 'indicador': indicador, 'valor': valor, 'unidad': unidad, 'lectura': lectura, 'clave': f'{pt}|{indicador}'})
    f('1. Cociente con el umbral', 'cociente_corto_max', dmax / UC, 'veces', f'Mn disuelto máximo dividido por el umbral de exposición corta ({es(UC)} mg/L)')
    f('1. Cociente con el umbral', 'cociente_largo_medio', m30 / UL, 'veces', f'Mn disuelto medio del evento ({dias:.0f} días) dividido por el umbral de exposición larga ({es(UL)} mg/L)')
    f('2. Sensibilidad de especies, lognormal', 'paf_corto_max_ln', 100 * paf(dmax, 'corto', 'lognormal'), '% de especies', 'especies de ensayo cuya CL50 queda bajo el máximo medido')
    f('3. Sensibilidad de especies, loglogística', 'paf_corto_max_ll', 100 * paf(dmax, 'corto', 'loglogistico'), '% de especies', 'lo mismo con otra forma de curva')
    f('2. Sensibilidad de especies, lognormal', 'paf_largo_medio_ln', 100 * paf(m30, 'largo', 'lognormal'), '% de especies', 'especies con efecto crónico (CE10) bajo la media del evento')
    f('3. Sensibilidad de especies, loglogística', 'paf_largo_medio_ll', 100 * paf(m30, 'largo', 'loglogistico'), '% de especies', 'lo mismo con otra forma de curva')
    f('4. Exposición acumulada', 'media96_max', m96.max(), 'mg/L', f'mayor promedio de 96 horas seguidas (los ensayos de muerte duran 48 a 96 h); umbral {es(UC)} mg/L')
    f('4. Exposición acumulada', 'horas_sobre_corto', horas_sobre, 'horas', f'horas con Mn disuelto sobre {es(UC)} mg/L, con interpolación lineal entre muestras')
    f('5. Mezcla de Mn y Cu', 'ut_veces', ut_ev / ut_pre, 'veces', f'suma de Mn disuelto/{es(UL)} y Cu total/{es(UCU)} en el evento, dividida por la misma suma del 21 al 24-11; el cobre ya superaba su umbral antes del derrame, así que solo el aumento informa algo')
guardar('vida_serie', vs, f'Mn disuelto medido por la SMA; si falta en una muestra, Mn total × {es(FDIS)}; frente a umbrales CCME 2019 y a las curvas de vida_ssd')
guardar('vida_modelos', vm, 'cinco modelos de efecto sobre la vida acuática aplicados a las mediciones SMA de cada punto')

# ---------------------------------------------------------------- 12. tablas de contexto y fuentes
REF = D['referencias']
guardar('cronologia', [{'fecha': c['fecha'], 'texto': c['texto'], 'medio': ', '.join(f"{REF[r]['medio']} {REF[r]['fecha']}" for r in c['refs']), 'url': REF[c['refs'][0]]['url']} for c in D['cronologia']], 'web/datos.json → cronologia y referencias (prensa)')
pr = [{'fecha': p['fecha'], 'lugar': p['lugar'], 'valor': (f"{p['mn']}" if 'mn' in p else f"{p['mn_rango'][0]} a {p['mn_rango'][1]}"), 'mn': p.get('mn', np.mean(p.get('mn_rango', [np.nan]))), 'km': KMP.get(p['punto']), 'quien': p['quien'], 'fuente': p['fuente'], 'url': p['url'], 'nota': p['nota']} for p in E['prensa']]
pr += [{'fecha': REF[p['ref']]['fecha'], 'lugar': p['lugar'], 'valor': p['valor'].replace(' mg/L', ''), 'mn': None, 'km': None, 'quien': 'citado por la prensa', 'fuente': f"{REF[p['ref']]['medio']} {REF[p['ref']]['fecha']}", 'url': REF[p['ref']]['url'], 'nota': p.get('nota', 'sin punto exacto')} for p in D['mediciones_prensa']]
guardar('prensa', pr, 'web/datos.json → evento.prensa y mediciones_prensa (no son datos oficiales)')
# Verificación fuera de la calibración: el modelo frente a las mediciones de aguas abajo de la
# junta con el Molina, que no entraron en el ajuste (riosim, scripts/contraste/aguas_abajo.py).
# Lo que el modelo supone que traía cada afluente antes del derrame: la mediana DGA de noviembre a
# febrero (2016-2025). Es la línea base contra la que se mide cuánto puso el derrame.
guardar('fondos_rio', [{'afluente': f['nombre'], 'nodo': k, 'mn': f['mn'], 'cu': f['cu'],
                        'so4': f['so4'], 'ph': f['ph'], 'fuente': f['nota']}
                       for k, f in E['fondos'].items()],
        'web/datos.json → evento.fondos (medianas DGA de riosim)')

# Cuánto del metal medido viaja disuelto: pares del mismo frasco con las dos fracciones (SMA).
FD = E.get('fraccion_disuelta') or {}
NOMPAR = {'mn': 'Manganeso', 'cu': 'Cobre'}
fd = [{'metal': NOMPAR[par], 'punto': NOM.get(pu, pu), 'n': x['n'], 'mediana': x['mediana'],
       'p10': x['p10'], 'p90': x['p90']}
      for par, v in FD.items() for pu, x in v['puntos'].items() if pu in NOM]
if fd:
    guardar('fraccion_disuelta', fd, 'web/datos.json → evento.fraccion_disuelta (pares total/disuelto de la SMA)')

CA = E.get('contraste_abajo')
if CA:
    guardar('aguas_abajo', [{'lugar': f['lugar'], 'km': f['km'], 'fecha': f['fecha'],
                             'medido': f['medido'], 'p05': f['p05'], 'modelo': f['p50'], 'p95': f['p95'],
                             'razon': f['razon'], 'quien': f['quien'], 'fuente': f['fuente'],
                             'url': f['url']} for f in CA['filas']],
            'web/datos.json → evento.contraste_abajo (riosim)')
um = [{'param': par, 'referencia': u['nombre'], 'limite': (f"{u['rango'][0]} a {u['rango'][1]}" if 'rango' in u else u['max']), 'que_es': u['tipo'], 'estado': u['estado']} for par, us in D['umbrales'].items() for u in us]
guardar('umbrales', um, 'web/datos.json → umbrales (riosim/normas.py)')
cp = [{'parametro': v['nombre'], 'mejor': v['mejor'], 'p05': v['p05'], 'p50': v['p50'], 'p95': v['p95'], 'minimo_buscado': v['min'], 'maximo_buscado': v['max'], 'amplitud': (v['p95'] - v['p05']) / (v['max'] - v['min'])} for v in E['calibracion']['parametros'].values() if v['max'] > v['min']]
CAL = E['calibracion']
guardar('calibracion', cp, 'web/datos.json → evento.calibracion.parametros (' + (
    f"nautilus, log Z {CAL['nautilus']['log_z']:.2f}, {CAL['aceptados']} simulaciones del posterior" if CAL.get('nautilus') else
    f"GLUE/ABC, {CAL['n_ronda']} corridas por ronda, {CAL['aceptados']} aceptadas, semilla {CAL['semilla']}") + ')')

# Posterior de nautilus: la calibración de referencia y las corridas con los mismos datos (solo entre ellas se
# comparan las log Z). La de referencia es la que tiene la log Z de evento.calibracion; su muestra completa está
# en data/experimentos/<corrida>.npz (scripts/calibrar_nautilus.py → guardar_muestra).
def experimentos():
    z = (CAL.get('nautilus') or {}).get('log_z')
    exps = {}
    for f in sorted(glob.glob(f'{R}/../../data/experimentos/*.json')):
        d = json.load(open(f))
        if d.get('nautilus') and os.path.exists(f[:-5] + '.npz'):
            exps[os.path.basename(f)[:-5]] = (d, f[:-5] + '.npz')
    ref = next((k for k, (d, _) in exps.items() if z is not None and abs(d['nautilus']['log_z'] - z) < 1e-9), None)
    if ref is None:
        return None, {}, exps
    huella = json.dumps(exps[ref][0].get('entradas'), sort_keys=True)
    return ref, {k: v for k, v in exps.items() if json.dumps(v[0].get('entradas'), sort_keys=True) == huella}, exps

REF_POST, EXPS, TODAS = experimentos()


# Prueba del prior del caudal del San Francisco: dos corridas con los mismos datos, una con Q_SF libre y otra acotada
# al trazador de sulfato. Si la calibración de referencia no tiene su par, se usa el último par que lo tenga (con los
# datos de entonces): la log Z solo se compara dentro del par.
def prueba_qsf():
    grupos = {}
    for k, (d, _) in TODAS.items():
        grupos.setdefault(json.dumps(d.get('entradas'), sort_keys=True), []).append(k)
    ancho = lambda k: TODAS[k][0]['rangos_usados']['Q_SF']['max'] - TODAS[k][0]['rangos_usados']['Q_SF']['min']
    pares = []
    for ks in grupos.values():
        ks = sorted(ks)
        libres = [k for k in ks if ancho(k) == max(map(ancho, ks))]
        acotadas = [k for k in ks if ancho(k) < max(map(ancho, ks))]
        if libres and acotadas:
            pares.append((REF_POST in ks, libres[-1], acotadas[-1]))
    if not pares:
        return []
    _, li, ac = max(pares)
    filas = []
    for k, papel in ((li, 'libre'), (ac, 'acotada')):
        d = TODAS[k][0]; q, r = d['parametros']['Q_SF'], d['rangos_usados']['Q_SF']
        filas.append({'corrida': k, 'papel': papel, 'log_z': d['nautilus']['log_z'],
                      'dlog_z': d['nautilus']['log_z'] - TODAS[li][0]['nautilus']['log_z'],
                      'q_sf_min': r['min'], 'q_sf_max': r['max'], 'q_sf_p50': q['p50'], 'q_sf_p05': q['p05'], 'q_sf_p95': q['p95']})
    return filas


guardar('prueba_qsf', prueba_qsf(), 'data/experimentos/<corrida>.json: par de corridas de nautilus con los mismos datos, Q_SF libre y acotado al trazador')
if REF_POST:
    post, evid = [], []
    for nom, (d, npz) in EXPS.items():
        z = np.load(npz)
        w = z['peso'] / z['peso'].sum()
        rangos = d['rangos_usados']
        for j, k in enumerate(map(str, z['nombres'])):
            r = rangos[k]
            if r['max'] <= r['min']:
                continue
            lg = bool(r.get('log'))
            tr = (lambda v: np.log10(v)) if lg else (lambda v: v)
            bordes = np.linspace(tr(r['min']), tr(r['max']), 21)
            dens, _ = np.histogram(tr(z['valores'][:, j]), bins=bordes, weights=w, density=True)
            nombre = d['parametros'].get(k, {}).get('nombre', k)
            for b in range(20):
                post.append({'corrida': nom, 'referencia': nom == REF_POST, 'parametro': k, 'nombre': nombre, 'log': lg,
                             'x0': 10 ** bordes[b] if lg else bordes[b], 'x1': 10 ** bordes[b + 1] if lg else bordes[b + 1],
                             'densidad': dens[b], 'prior': 1 / (bordes[-1] - bordes[0])})
        pa, mar = d['parametros'], d['mar']['mn']
        evid.append({'corrida': nom, 'referencia': nom == REF_POST, 'log_z': d['nautilus']['log_z'],
                     'dlog_z': d['nautilus']['log_z'] - EXPS[REF_POST][0]['nautilus']['log_z'],
                     'n_efectivo': d['nautilus']['n_efectivo'], 'n_muestras': d['nautilus']['n_muestras'],
                     'q_sf_min': d['rangos_usados']['Q_SF']['min'], 'q_sf_max': d['rangos_usados']['Q_SF']['max'],
                     'q_sf_p50': pa['Q_SF']['p50'], 'q_sf_p05': pa['Q_SF']['p05'], 'q_sf_p95': pa['Q_SF']['p95'],
                     'k_mn_p50': pa['k_mn']['p50'], 'mn_descargado_t': mar['kg_descargado']['p50'] / 1e3,
                     'mn_mar_t': mar['kg_mar']['p50'] / 1e3, 'mn_mar_p05_t': mar['kg_mar']['p05'] / 1e3,
                     'mn_mar_p95_t': mar['kg_mar']['p95'] / 1e3})
    guardar('posterior', post, 'data/experimentos/<corrida>.npz: muestra ponderada de nautilus, histograma en 20 tramos del rango a priori (log10 si el prior es log-uniforme)')
    guardar('evidencia', evid, 'data/experimentos/<corrida>.json: corridas de nautilus con los mismos datos que la calibración de referencia')
docs = json.load(open(f'{R}/data/sma/documentos.json'))
guardar('documentos_sma', [{'n': d['n'], 'nombre': d['nombre'], 'tipo': d['tipo'], 'fecha': d['fecha'], 'url': d['url']} for d in docs['documentos']], 'data/sma/documentos.json (ficha SNIFA 536, consultada el ' + docs['consultado'] + ')')
P = D['procedencia']; ml = E['dga_linea']['meta']
fu = [
 {'fuente': 'SMA, SNIFA: ficha de medida provisional 536', 'aporta': 'Mediciones de laboratorio ETFA y de terreno en el río, caudales del balance del titular y reportes diarios', 'periodo': f"{dmy(sm.fecha.min())} a {dmy(sm.fecha.max())}", 'registros': len(pd.read_csv(f'{R}/data/sma/mediciones.csv')), 'url': docs['url'], 'consultado': docs['consultado'], 'tipo': 'oficial, informado por el titular'},
 {'fuente': P['dga']['fuente'], 'aporta': 'Historial de calidad del agua en 21 estaciones del Mapocho alto y del trayecto al mar', 'periodo': f"1968 a {dmy(P['dga']['ultima_fecha_base'])}", 'registros': P['dga']['filas_extraidas'], 'url': P['dga']['url'], 'consultado': P['dga']['extraido'], 'tipo': 'oficial'},
 {'fuente': ml['fuente'], 'aporta': 'Caudal, conductividad y pH cada 30 minutos en Mapocho en Los Almendros; caudal del San Francisco', 'periodo': f"{ml['desde']} a {ml['hasta']}", 'registros': ml['filas'], 'url': ml['url_dga'], 'consultado': '2026-12-22', 'tipo': 'oficial, preliminar; recopilado por Minería Transparente'},
 {'fuente': 'OpenStreetMap (relaciones del Mapocho y el Maipo)', 'aporta': 'Trazado del río y distancias desde Hualtatas hasta el mar', 'periodo': 'vigente', 'registros': None, 'url': 'https://www.openstreetmap.org/copyright', 'consultado': '2026-12-22', 'tipo': 'datos abiertos (ODbL)'},
 {'fuente': V['fuente']['nombre'], 'aporta': 'Ensayos de toxicidad del manganeso por especie y umbrales de exposición corta y larga', 'periodo': '2019', 'registros': len(ens), 'url': V['fuente']['url'], 'consultado': '2026-12-22', 'tipo': 'guía técnica extranjera'},
 {'fuente': 'Prensa (' + ', '.join(sorted({r['medio'] for r in REF.values()})) + ', El Desconcierto, Canal 9)', 'aporta': 'Cronología y mediciones aguas abajo de Junta Molina; solo como contraste, no entran a la calibración', 'periodo': '09-12-2026 a 22-12-2026', 'registros': len(pr), 'url': REF['ciper-1612']['url'], 'consultado': '2026-12-22', 'tipo': 'no oficial'},
 {'fuente': 'Repositorio riosim de Miguel Cárcamo (GPL-3.0)', 'aporta': 'Modelo de transporte 1D, calibración, extracción y control de calidad de todos los datos anteriores', 'periodo': f"versión {P['riosim']}, commit {P['commit'][:7]}", 'registros': None, 'url': 'https://github.com/miguelcarcamov/mapocho_sim', 'consultado': '2026-12-22', 'tipo': 'código abierto'}]
guardar('fuentes', fu, 'web/datos.json → procedencia; data/sma/documentos.json; data/dga_linea/los_almendros.meta.json')

# ---------------------------------------------------------------- 13. cifras de cabecera
dd = E['descarga']; mk = E['mar']['mn']['kg_mar']; evm = ev[ev.param == 'mn']; top = evm.loc[evm.valor.idxmax()]
qd = pd.DataFrame(desc); pk = qd.loc[qd.q_informado_ls.idxmax()]
res = [
 {'id': 'vol_informado', 'valor': dd['vol_informado_m3'], 'lo': None, 'hi': None, 'unidad': 'm³', 'origen': 'balance del titular, reportes locales 49 y 53'},
 {'id': 'vol_no_informado', 'valor': dd['vol_no_informada_m3']['p50'] + dd['vol_residual_m3']['p50'], 'lo': dd['vol_no_informada_m3']['p05'] + dd['vol_residual_m3']['p05'], 'hi': dd['vol_no_informada_m3']['p95'] + dd['vol_residual_m3']['p95'], 'unidad': 'm³', 'origen': 'calibración: ventana 25 a 27-11 más fuente residual desde el 7-12 (suma de medianas; los extremos suman p05 y p95)'},
 {'id': 'q_max', 'valor': pk.q_informado_ls, 'lo': None, 'hi': None, 'unidad': 'L/s', 'origen': f'promedio diario máximo informado, día que parte el {pk.dia}'},
 {'id': 'mn_max', 'valor': top.valor, 'lo': None, 'hi': None, 'unidad': 'mg/L', 'origen': f'{NOM[top.punto]}, {top.t}'},
 {'id': 'mn_max_rio_veces_corto', 'valor': MAXDIS['RM-LA'] / UC, 'lo': None, 'hi': None, 'unidad': 'veces', 'origen': f'Mn disuelto máximo medido en Junta Molina, el punto del Mapocho con mediciones, sobre el umbral de exposición corta CCME ({es(UC)} mg/L)'},
 {'id': 'mn_dis_max', 'valor': MAXDIS['SF-VTO'], 'lo': None, 'hi': None, 'unidad': 'mg/L', 'origen': 'Mn disuelto máximo medido en Túnel Ortiga'},
 {'id': 'mn_dis_max_rmla', 'valor': MAXDIS['RM-LA'], 'lo': None, 'hi': None, 'unidad': 'mg/L', 'origen': 'Mn disuelto máximo medido en Junta Molina'},
 {'id': 'mn_max_veces_corto', 'valor': MAXDIS[top.punto] / UC, 'lo': None, 'hi': None, 'unidad': 'veces', 'origen': f'Mn disuelto máximo medido sobre el umbral de exposición corta CCME ({es(UC)} mg/L)'},
 {'id': 'mn_max_rmla', 'valor': evm[evm.punto == 'RM-LA'].valor.max(), 'lo': None, 'hi': None, 'unidad': 'mg/L', 'origen': 'Junta Molina (RM-LA), último punto con mediciones'},
 {'id': 'mn_mar_t', 'valor': mk['mejor'] / 1000, 'lo': mk['p05'] / 1000, 'hi': mk['p95'] / 1000, 'unidad': 't', 'origen': 'modelo extrapolado al mar, 664 h; mediana y rango p05–p95'},
 # Cifras de la calibración que el texto cita: mediana y percentiles 5–95 de las simulaciones aceptadas
 *[{'id': i, 'valor': E['mar']['mn'][k]['p50'] / 1000, 'lo': E['mar']['mn'][k]['p05'] / 1000, 'hi': E['mar']['mn'][k]['p95'] / 1000,
    'unidad': 't', 'origen': o} for i, k, o in (
     ('mn_mar_med', 'kg_mar', 'Mn por encima del río sin derrame, acumulado en la desembocadura con el caudal de cada día; mediana y percentiles 5 y 95'),
     ('mn_desc_med', 'kg_descargado', 'Mn descargado al San Francisco según la calibración; mediana y percentiles 5 y 95'),
     ('mn_ret_jm_med', 'kg_retenido_jm', 'Mn retenido en el cauce aguas arriba de Junta Molina; mediana y percentiles 5 y 95'))],
 {'id': 'vol_no_informada_med', 'valor': dd['vol_no_informada_m3']['p50'], 'lo': dd['vol_no_informada_m3']['p05'], 'hi': dd['vol_no_informada_m3']['p95'], 'unidad': 'm³', 'origen': 'aporte no informado estimado del 25 al 27-11, incluido el primer derrame'},
 {'id': 'vol_residual_med', 'valor': dd['vol_residual_m3']['p50'], 'lo': dd['vol_residual_m3']['p05'], 'hi': dd['vol_residual_m3']['p95'], 'unidad': 'm³', 'origen': 'aporte residual estimado desde el 07-12'},
 {'id': 'mn_mar_razon', 'valor': E['mar']['mn']['kg_mar']['p95'] / E['mar']['mn']['kg_mar']['p05'], 'lo': None, 'hi': None, 'unidad': 'veces', 'origen': 'cociente entre los percentiles 95 y 5 del Mn al mar'},
 {'id': 'q_la_modelo', 'valor': E['calibracion']['mejor']['Q_LA'], 'lo': None, 'hi': None, 'unidad': 'm³/s', 'origen': 'caudal en Los Almendros de la simulación representativa (mediana diaria del período simulado)'},
 {'id': 'n_mediciones', 'valor': len(ev), 'lo': None, 'hi': None, 'unidad': 'mediciones', 'origen': 'cuatro puntos del río y el control Yerba Loca desde el 25-11'},
 {'id': 'n_docs', 'valor': len(docs['documentos']), 'lo': None, 'hi': None, 'unidad': 'documentos', 'origen': 'ficha SNIFA 536'},
 {'id': 'km_medidos', 'valor': KM['C-MOL'], 'lo': None, 'hi': None, 'unidad': 'km', 'origen': 'distancia de la descarga a Junta Molina'},
 {'id': 'km_total', 'valor': KM['MAR'], 'lo': None, 'hi': None, 'unidad': 'km', 'origen': 'distancia de la descarga al mar'},
 {'id': 'fdis_vida', 'valor': 100 * FDIS, 'lo': None, 'hi': None, 'unidad': '%', 'origen': 'fracción disuelta del Mn con que se completa el disuelto que falta (vida acuática)'},
 {'id': 'dga_excl_malas', 'valor': EXCL_DGA['no_positivas_o_ph_invalido'], 'lo': None, 'hi': None, 'unidad': 'valores', 'origen': 'serie histórica DGA: valores no positivos o con pH fuera de 0–14'},
 {'id': 'dga_excl_atipicas', 'valor': EXCL_DGA['atipicas_x100'], 'lo': None, 'hi': None, 'unidad': 'valores', 'origen': 'serie histórica DGA: valores a más de 100 veces (o menos de 1/100) de la mediana de su estación'},
 {'id': 'dias_evento', 'valor': (ev.ts.max() - INI).days, 'lo': None, 'hi': None, 'unidad': 'días', 'origen': f'del 25-11 a la última muestra ({ev.ts.max():%d-%m-%Y})'},
]
guardar('resumen', res, 'cifras de cabecera, cada una con su origen')
for r in res: print(r['id'], r['valor'], r['lo'], r['hi'], '|', r['origen'])

print(pd.DataFrame(vm)[['punto', 'indicador', 'valor']].pivot(index='indicador', columns='punto', values='valor').round(2).to_string())
x=pd.DataFrame(exc); print(x[x.param=='mn'][['punto','umbral_id','n','pct_fuera','veces_sobre']].round(1).to_string())
o=pd.DataFrame(otros); print(o[o.punto=='SF-PMS'].sort_values('veces_max',ascending=False)[['nombre','n_previo','mediana_previa','maximo_evento','veces_max','pct_bajo_deteccion_previo']].head(14).round(3).to_string())
t=pd.DataFrame(tend); print(t[t.param.isin(['mn','cu','so4','ph'])][['nombre','param','desde','hasta','n_anios','pendiente_decada','p_valor','lectura']].round(3).to_string())
print(pd.DataFrame(clima).query("estacion=='05722002' and param=='mn'")[['mes','n','p10','p50','p90']].to_string())
