"""Acid spill scenario on a Maipo-like reach (illustrative parameters).

Writes web/scenario.json for the viewer.
    python run_scenario.py
"""
import json
from pathlib import Path
import numpy as np
from riosim.solver import Reach, Spill, simulate
from riosim.chemistry import ph_from_alk_dic, dic_from_ph_alk

T_C = 15.0
PH_BG = 7.9          # background pH (to be replaced by DGA historical data)
ALK_BG = 1.5         # meq/L background alkalinity

reach = Reach(length_m=60_000, dx_m=100, Q_m3s=60, width_m=40, depth_m=1.2, slope=0.004)
spill = Spill(x_m=2_000, eq=2.04e5, duration_s=600)   # ~10 t H2SO4 in 10 min
dic_bg = dic_from_ph_alk(PH_BG, ALK_BG, T_C)

x, t, c, info = simulate(reach, spill, {"alk": ALK_BG, "dic": dic_bg},
                         t_end_s=14 * 3600, out_every_s=300)
ph = ph_from_alk_dic(c["alk"], c["dic"], T_C)

# mass balance check on alkalinity deficit (before the plume leaves the reach)
deficit = ((ALK_BG - c["alk"]) * reach.area * reach.dx_m).sum(axis=1)
k = np.searchsorted(t, 2 * 3600)
print(f"U={info['U']:.2f} m/s  K={info['K']:.1f} m2/s  dt={info['dt']:.1f} s")
print(f"acid in reach at t=2h: {deficit[k]:.3e} eq (injected {spill.eq:.3e})")
print(f"min pH: {ph.min():.2f}")

stations_km = [1.0, 5.0, 15.0, 30.0, 50.0]
stations = []
for km in stations_km:
    i = int(km * 1000 // reach.dx_m)
    s = ph[:, i]
    below = np.where(s < 6.5)[0]
    stations.append(dict(km=km, min_ph=round(float(s.min()), 2),
                         t_min_h=round(float(t[s.argmin()] / 3600), 2),
                         t_below65_h=round(float(len(below) * 300 / 3600), 2) if len(below) else 0.0,
                         series=np.round(s, 2).tolist()))
    print(f"km {km:5.1f}: min pH {s.min():.2f} at {t[s.argmin()]/3600:.2f} h")

out = dict(
    meta=dict(title="Derrame de ácido — tramo tipo Maipo (parámetros ilustrativos)",
              Q=reach.Q_m3s, U=round(info["U"], 3), K=round(info["K"], 1),
              ph_bg=PH_BG, alk_bg=ALK_BG, T=T_C, spill_km=spill.x_m / 1000,
              spill_eq=spill.eq, spill_min=spill.duration_s / 60),
    x_km=np.round(x[::2] / 1000, 2).tolist(),
    t_h=np.round(t / 3600, 3).tolist(),
    ph=np.round(ph[:, ::2], 2).tolist(),
    stations=stations,
)
Path("web").mkdir(exist_ok=True)
Path("web/scenario.json").write_text(json.dumps(out, separators=(",", ":")))
print("wrote web/scenario.json")
