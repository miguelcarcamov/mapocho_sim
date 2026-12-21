"""1D advection-dispersion solver for a river reach (finite volume, explicit).

    d(A c)/dt + d(Q c)/dx = d/dx(A K dc/dx) + S

Uniform reach in v0 (constant A, Q, K). Advection uses a MUSCL scheme with a
van Leer limiter to keep the spill front sharp without oscillations;
dispersion is central. Upstream boundary: fixed background concentration.
Downstream: zero gradient.
"""
from dataclasses import dataclass, field
import numpy as np


@dataclass
class Reach:
    length_m: float = 60_000.0
    dx_m: float = 100.0
    Q_m3s: float = 60.0          # discharge
    width_m: float = 40.0
    depth_m: float = 1.2
    K_m2s: float | None = None   # longitudinal dispersion; None -> Fischer estimate
    slope: float = 0.004         # bed slope, used for shear velocity

    @property
    def area(self):
        return self.width_m * self.depth_m

    @property
    def velocity(self):
        return self.Q_m3s / self.area

    def dispersion(self):
        if self.K_m2s is not None:
            return self.K_m2s
        # Fischer (1979): K = 0.011 U^2 W^2 / (h u*), u* = sqrt(g h S)
        u_star = np.sqrt(9.81 * self.depth_m * self.slope)
        U = self.velocity
        return 0.011 * U**2 * self.width_m**2 / (self.depth_m * u_star)


@dataclass
class Spill:
    x_m: float = 2_000.0         # injection point along the reach
    eq: float = 2.04e5           # acid equivalents (10 t H2SO4 ~ 2.04e5 eq H+)
    duration_s: float = 600.0


def _van_leer(r):
    return (r + np.abs(r)) / (1.0 + np.abs(r))


def simulate(reach: Reach, spill: Spill, c_bg: dict, t_end_s=12 * 3600,
             out_every_s=300, cfl=0.8):
    """Advance several conservative tracers together.

    c_bg: {name: background concentration}. The spill removes alkalinity
    (tracer 'alk', in eq/m^3); other tracers are only transported.
    Returns x [m], t [s], {name: array (nt, nx)}.
    """
    nx = int(round(reach.length_m / reach.dx_m))
    dx = reach.dx_m
    x = (np.arange(nx) + 0.5) * dx
    U, K, A = reach.velocity, reach.dispersion(), reach.area
    dt = cfl / (U / dx + 2.0 * K / dx**2)      # combined advection+diffusion limit
    n_out = max(1, int(round(out_every_s / dt)))
    dt = out_every_s / n_out                       # land exactly on output times
    nsteps = int(round(t_end_s / dt))

    c = {k: np.full(nx, v, dtype=float) for k, v in c_bg.items()}
    i_spill = int(spill.x_m // dx)
    src_rate = spill.eq / spill.duration_s / (A * dx)   # eq/m^3/s in one cell

    times, out = [0.0], {k: [v.copy()] for k, v in c.items()}
    for n in range(nsteps):
        t = n * dt
        for k, ck in c.items():
            # ghosts: g[0:2] upstream, g[2:nx+2] interior, g[nx+2:] downstream
            g = np.concatenate(([c_bg[k]] * 2, ck, [ck[-1]] * 2))
            d = np.diff(g)                      # d[i] = g[i+1] - g[i]
            dj, djm = d[1:nx + 2], d[0:nx + 1]  # faces j+1/2 for j = 1..nx+1
            safe = np.where(np.abs(dj) > 1e-15, dj, 1.0)
            r = np.where(np.abs(dj) > 1e-15, djm / safe, 0.0)
            face = g[1:nx + 2] + 0.5 * (1 - U * dt / dx) * _van_leer(r) * dj
            flux = U * face - K * dj / dx       # advective + dispersive, nx+1 faces
            ck -= dt / dx * (flux[1:] - flux[:-1])
            if k == "alk" and t < spill.duration_s:
                ck[i_spill] -= src_rate * dt
        if (n + 1) % n_out == 0:
            times.append((n + 1) * dt)
            for k in c:
                out[k].append(c[k].copy())
    return x, np.array(times), {k: np.array(v) for k, v in out.items()}, dict(U=U, K=K, dt=dt)
