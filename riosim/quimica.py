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
