"""Química de carbonatos en agua dulce (Carbonate chemistry for fresh water).

Transport variables are total alkalinity (Alk, eq/m^3 == meq/L) and dissolved
inorganic carbon (DIC, mol/m^3 == mmol/L). A strong-acid spill enters as
negative alkalinity; DIC is treated as conservative (no CO2 degassing in v0).

pH is recovered from (Alk, DIC, T) by solving the charge balance

    Alk = [HCO3-] + 2[CO3--] + [OH-] - [H+]

with a vectorised bisection on pH, robust over pH 0-14. web/riosim.js
ports the same functions; tests/test_js.py checks they agree.
"""
import numpy as np


def constants(T_c: float):
    """Return K1, K2, Kw (mol/L) for fresh water at temperature T_c [degC].

    K1, K2: Plummer & Busenberg (1982). Kw: Harned & Owen fit.
    """
    T = T_c + 273.15
    logK1 = -356.3094 - 0.06091964 * T + 21834.37 / T + 126.8339 * np.log10(T) - 1684915 / T**2
    logK2 = -107.8871 - 0.03252849 * T + 5151.79 / T + 38.92561 * np.log10(T) - 563713.9 / T**2
    logKw = -4470.99 / T + 6.0875 - 0.01706 * T
    return 10.0**logK1, 10.0**logK2, 10.0**logKw


def alkalinity(h, dic, K1, K2, Kw):
    """Alkalinity (mol/L) from [H+] (mol/L) and DIC (mol/L)."""
    denom = h * h + h * K1 + K1 * K2
    return dic * (h * K1 + 2.0 * K1 * K2) / denom + Kw / h - h


def ph_desde_alk_dic(alk_meq, dic_mmol, T_c=15.0, iters=60):
    """pH from alkalinity [meq/L] and DIC [mmol/L]; arrays of any shape."""
    K1, K2, Kw = constants(T_c)
    alk = np.asarray(alk_meq, dtype=float) * 1e-3
    dic = np.asarray(dic_mmol, dtype=float) * 1e-3
    lo = np.full(alk.shape, 0.0)    # pH bounds
    hi = np.full(alk.shape, 14.0)
    # alkalinity(pH) is monotonically increasing in pH
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        f = alkalinity(10.0**-mid, dic, K1, K2, Kw) - alk
        lo = np.where(f < 0, mid, lo)
        hi = np.where(f < 0, hi, mid)
    return 0.5 * (lo + hi)


def dic_desde_ph_alk(ph, alk_meq, T_c=15.0):
    """Background DIC [mmol/L] consistent with a measured pH and alkalinity."""
    K1, K2, Kw = constants(T_c)
    h = 10.0**-ph
    alk = alk_meq * 1e-3
    frac = (h * K1 + 2 * K1 * K2) / (h * h + h * K1 + K1 * K2)
    return (alk - Kw / h + h) / frac * 1e3


def kh_co2(T_c):
    """Constante de Henry del CO2 [mol/L/atm] (Plummer & Busenberg 1982)."""
    T = T_c + 273.15
    return 10.0 ** (108.3865 + 0.01985076 * T - 6919.53 / T - 40.45154 * np.log10(T) + 669365.0 / T**2)


def alk_dic_desde_ph_pco2(ph, pco2_atm, T_c=15.0):
    """(alcalinidad [meq/L], DIC [mmol/L]) de un agua con pH dado en equilibrio
    con una presión parcial de CO2. Se usa para el fondo porque en aguas
    ácidas la alcalinidad de laboratorio no es coherente con el pH."""
    K1, K2, Kw = constants(T_c)
    h = 10.0**-ph
    co2 = kh_co2(T_c) * pco2_atm
    dic = co2 * (1 + K1 / h + K1 * K2 / h**2)
    return float(alkalinity(h, dic, K1, K2, Kw) * 1e3), float(dic * 1e3)


def log10_pco2_desde_ph_alk(ph, alk_meq, T_c=15.0):
    """log10 de la presión parcial de CO2 [atm] de un agua con pH y alcalinidad [meq/L] medidos en la misma
    muestra: el DIC que cierra el balance de cargas, su fracción de CO2 disuelto y la ley de Henry."""
    K1, K2, Kw = constants(T_c)
    h = 10.0 ** -np.asarray(ph, float)
    dic = dic_desde_ph_alk(np.asarray(ph, float), np.asarray(alk_meq, float), T_c) * 1e-3
    co2 = dic * h * h / (h * h + h * K1 + K1 * K2)
    return np.log10(co2 / kh_co2(T_c))


# ------------------------------------------------------------------ acidez mineral (#31)
# El agua de la descarga trae, además de H⁺ libre, metales que se hidrolizan al subir el pH y liberan H⁺:
# el Al y el Fe(III) entre pH 3 y 5, el Cu(II) sobre ~5,5. Un modelo de solo carbonatos los ignora y la
# mezcla con el río la neutraliza demasiado rápido (en Los Almendros, pH 7 simulado contra 4,2 medido).
#
# Se transporta la alcalinidad con referencia de protones en el ion libre (Al³⁺, Fe³⁺, Cu²⁺, SO₄²⁻):
#     Alk* = [HCO₃⁻] + 2[CO₃²⁻] + [OH⁻] − [H⁺] − [HSO₄⁻] + Σ_metal (OH unidos al metal, disuelto o sólido)
# Alk* se conserva al mezclar y al precipitar, igual que la alcalinidad de carbonatos: el modelo de
# transporte no cambia. El pH se recupera resolviendo Alk*(pH) = transportada, que crece con el pH.
#
# Constantes a 25 °C (base wateq4f de PHREEQC); actividades con Davies y la fuerza iónica estimada del
# sulfato (en el PLS, con 45 g/L de SO₄, la constante efectiva del HSO₄⁻ baja ~4 veces). Hidrólisis M + jH₂O =
# M(OH)_j + jH⁺, log β_j; sólido amorfo M(OH)_z + zH⁺ = M + zH₂O, log Ks.
METALES = {
    #        masa molar  carga  log β_j (j = 1, 2, ...)                    log Ks del hidróxido
    "al": (26.982, 3, (-5.00, -10.1, -16.9, -22.7), 10.8),       # Al(OH)₃ amorfo
    "fe": (55.845, 3, (-2.19, -5.67, -12.56, -21.6), 4.891),     # Fe(OH)₃ amorfo (ferrihidrita)
    "cu": (63.546, 2, (-8.0, -13.68, -26.9, -39.6), 8.674),      # Cu(OH)₂
}
LOG_K_HSO4 = 1.988      # SO₄²⁻ + H⁺ = HSO₄⁻
M_SO4 = 96.06


def gamma(z, I):
    """Coeficiente de actividad de Davies para un ion de carga z a fuerza iónica I (mol/L)."""
    rI = np.sqrt(I)
    return 10.0 ** (-0.51 * z * z * (rI / (1.0 + rI) - 0.3 * I))


def fuerza_ionica(so4_mg):
    """Fuerza iónica (mol/L) estimada desde el sulfato: en estas aguas es el anión dominante y lo acompañan
    cationes divalentes (Mn, Cu, Mg, Ca), I ≈ 4·[SO₄²⁻]; más 0,002 del agua de fondo. Con 45 g/L (el PLS) da ~1,9,
    fuera del rango de Davies (~0,5): ahí se fija en 0,5."""
    return np.minimum(0.002 + 4.0 * np.asarray(so4_mg, float) / M_SO4 * 1e-3, 0.5)


def oh_unidos(h, total_mol, metal, I=0.0):
    """OH unidos por litro (mol/L) a un metal de concentración total `total_mol` con actividad de H⁺ = h: los de
    los complejos hidroxo disueltos más z por cada mol precipitado como hidróxido. Con actividades de Davies."""
    _, z, logb, logks = METALES[metal]
    total = np.asarray(total_mol, float)
    gz = gamma(z, I)
    b = [10.0 ** lb * gz / (gamma(z - j - 1, I) * h ** (j + 1)) for j, lb in enumerate(logb)]   # [M(OH)_j]/[M]
    suma = 1.0 + sum(b)
    libre = np.minimum(total / suma, 10.0 ** logks * h ** z / gz)     # el sólido fija [M] cuando satura
    disuelto = libre * suma
    oh_dis = libre * sum((j + 1) * bj for j, bj in enumerate(b))
    return oh_dis + z * np.maximum(total - disuelto, 0.0)


def alk_mineral(h, dic, cu=0.0, so4=0.0, al=0.0, fe=0.0, T_c=15.0):
    """Alk* (mol/L) con actividad de H⁺ = h (h = 10^−pH), DIC en mol/L y metales y SO₄ en mg/L."""
    K1, K2, Kw = constants(T_c)
    I = fuerza_ionica(so4)
    g1, g2 = gamma(1, I), gamma(2, I)
    co2 = dic / (1.0 + K1 / (h * g1) + K1 * K2 / (h * h * g2))
    a = co2 * (K1 / (h * g1) + 2.0 * K1 * K2 / (h * h * g2)) + Kw / (h * g1) - h / g1
    s = np.asarray(so4, float) / M_SO4 * 1e-3
    r = 10.0 ** LOG_K_HSO4 * g2 * h / g1                              # [HSO₄⁻]/[SO₄²⁻]
    a = a - s * r / (1.0 + r)
    for met, c in (("al", al), ("fe", fe), ("cu", cu)):
        if np.any(np.asarray(c) > 0):
            a = a + oh_unidos(h, np.asarray(c, float) / METALES[met][0] * 1e-3, met, I)
    return a


def alk_mineral_meq(ph, dic_mmol=0.0, cu=0.0, so4=0.0, al=0.0, fe=0.0, T_c=15.0):
    """Alk* [meq/L] de un agua con pH medido: la que se transporta (descarga o fondo)."""
    return alk_mineral(10.0 ** -np.asarray(ph, float), np.asarray(dic_mmol, float) * 1e-3, cu, so4, al, fe, T_c) * 1e3


def ph_mineral(alk_meq, dic_mmol, cu=0.0, so4=0.0, al=0.0, fe=0.0, T_c=15.0, iters=60):
    """pH desde Alk* [meq/L], DIC [mmol/L] y metales/SO₄ [mg/L]; arreglos de cualquier forma (se difunden)."""
    alk, dic = np.broadcast_arrays(np.asarray(alk_meq, float) * 1e-3, np.asarray(dic_mmol, float) * 1e-3)
    lo, hi = np.zeros(alk.shape), np.full(alk.shape, 14.0)
    for _ in range(iters):
        mid = 0.5 * (lo + hi)
        f = alk_mineral(10.0 ** -mid, dic, cu, so4, al, fe, T_c) - alk
        lo = np.where(f < 0, mid, lo)
        hi = np.where(f < 0, hi, mid)
    return 0.5 * (lo + hi)
