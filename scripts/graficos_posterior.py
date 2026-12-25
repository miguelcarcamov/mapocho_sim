"""Gráficos de una o más calibraciones: esquina (pares de parámetros), a priori contra a posteriori
y, para GLUE, dotty plots (puntaje contra cada parámetro).

    python scripts/graficos_posterior.py data/experimentos/G1_glue_vero.json data/experimentos/E1.json
    python scripts/graficos_posterior.py ... --salida data/experimentos/graficos

Cada calibración se lee de su .npz (toda la muestra, ver calibrar.guardar_muestra). Si no lo tiene,
se usan los miembros del .json con igual peso, y el gráfico lo dice. Los parámetros con escala
logarítmica en el rango se muestran en log10. Se comparan a lo más tres calibraciones a la vez.
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "scripts")); sys.path.insert(0, str(RAIZ))

import matplotlib                                           # noqa: E402
matplotlib.use("Agg")
import matplotlib.pyplot as plt                             # noqa: E402

COLORES = ["#257de0", "#f47230", "#00b894"]                 # paleta categórica validada, primeros tres puestos
TEXTO, TEXTO2, GRILLA = "#191919", "#666666", "#e6e6e6"


def _todos_extra():
    """Rangos de los parámetros de los experimentos, aunque la corrida no los use."""
    r = {f"residual_m{d:02d}": dict(min=0.1, max=10.0, log=True, nombre=f"Factor del residual desde el {d:02d}-12") for d in range(7, 18)}
    r["Q_arr"] = dict(min=0.3, max=5.0, log=True, nombre="Caudal del estero Arrayán (m³/s)")
    return r


def cargar(ruta: Path, R: dict) -> dict:
    npz = ruta.with_suffix(".npz")
    if npz.exists():
        z = np.load(npz, allow_pickle=False)
        nombres, X, w = [str(x) for x in z["nombres"]], z["valores"], z["peso"]
        extra = dict(log_l=z["log_l"], puntaje=z["puntaje"], metodo=str(z["metodo"]), completo=True)
    else:
        c = json.loads(ruta.read_text())
        nombres = list(c["conjunto"])
        X = np.column_stack([np.asarray(c["conjunto"][k], float) for k in nombres])
        w = np.ones(len(X))
        extra = dict(metodo="nautilus" if "nautilus" in c else "glue", completo=False)
    libres = [i for i, k in enumerate(nombres) if k in R and R[k]["max"] > R[k]["min"] and np.ptp(X[:, i]) > 0]
    return dict(nombre=ruta.stem, nombres=[nombres[i] for i in libres], X=X[:, libres], w=w, **extra)


def escala(k, v, R):
    return np.log10(v) if R[k].get("log") else v


def etiqueta(k, R):
    return ("log10 " if R[k].get("log") else "") + k


def esquina(corridas, R, destino):
    import corner
    comunes = [k for k in corridas[0]["nombres"] if all(k in c["nombres"] for c in corridas)]
    lims = [(escala(k, R[k]["min"], R), escala(k, R[k]["max"], R)) for k in comunes]
    fig = None
    for c, col in zip(corridas, COLORES):
        sel = c["w"] > 0
        Y = np.column_stack([escala(k, c["X"][sel, c["nombres"].index(k)], R) for k in comunes])
        fig = corner.corner(Y, weights=c["w"][sel], fig=fig, range=lims, color=col, bins=25, smooth=1.0,
                            labels=[etiqueta(k, R) for k in comunes], label_kwargs=dict(fontsize=11, color=TEXTO),
                            plot_datapoints=not c["completo"], plot_density=False, fill_contours=False,
                            levels=(0.393, 0.865), hist_kwargs=dict(density=True, linewidth=1.6),
                            contour_kwargs=dict(linewidths=1.4))
    nota = lambda c: c["nombre"] + ("" if c["completo"] else " (solo sus 100 miembros)")
    fig.legend(handles=[plt.Line2D([], [], color=col, lw=2, label=nota(c)) for c, col in zip(corridas, COLORES)],
               loc="upper right", fontsize=14, frameon=False)
    fig.subplots_adjust(top=0.93)
    fig.suptitle("Distribución de los parámetros: contornos de 1σ y 2σ", x=0.02, y=0.985, ha="left", fontsize=16, color=TEXTO)
    fig.savefig(destino, dpi=110); plt.close(fig)


def marginales(corridas, R, destino):
    ks = list(dict.fromkeys(k for c in corridas for k in c["nombres"]))
    nc = 4; nf = math.ceil(len(ks) / nc)
    fig, axs = plt.subplots(nf, nc, figsize=(4.2 * nc, 2.9 * nf), squeeze=False)
    for ax, k in zip(axs.flat, ks):
        lo, hi = escala(k, R[k]["min"], R), escala(k, R[k]["max"], R)
        ax.axhline(1 / (hi - lo), color=TEXTO2, lw=1.2, ls=(0, (4, 3)), label="a priori")   # uniforme en la escala mostrada
        for c, col in zip(corridas, COLORES):
            if k not in c["nombres"]:
                continue
            sel = c["w"] > 0
            v = escala(k, c["X"][sel, c["nombres"].index(k)], R)
            ax.hist(v, bins=25, range=(lo, hi), weights=c["w"][sel], density=True, histtype="step", lw=1.8, color=col, label=c["nombre"])
        ax.set_xlim(lo, hi); ax.set_yticks([])
        ax.set_title(etiqueta(k, R), fontsize=10, color=TEXTO, loc="left")
        for s in ("top", "right", "left"):
            ax.spines[s].set_visible(False)
        ax.tick_params(colors=TEXTO2, labelsize=8)
    for ax in list(axs.flat)[len(ks):]:
        ax.axis("off")
    h, l = axs.flat[0].get_legend_handles_labels()
    fig.legend(h, l, loc="upper right", ncol=len(l), fontsize=10, frameon=False)
    fig.suptitle("Cuánto aprendió cada parámetro de los datos (línea gris: a priori)", x=0.01, ha="left", fontsize=13, color=TEXTO)
    fig.tight_layout(rect=(0, 0, 1, 0.95)); fig.savefig(destino, dpi=110); plt.close(fig)


def dotty(c, R, destino):
    """GLUE: verosimilitud (o puntaje) de cada simulación contra cada parámetro; las aceptadas en color."""
    y, nombre_y = (c["log_l"], "log L") if np.isfinite(c["log_l"]).any() else (-c["puntaje"], "−puntaje")
    ks = c["nombres"]; nc = 4; nf = math.ceil(len(ks) / nc)
    fig, axs = plt.subplots(nf, nc, figsize=(4.2 * nc, 2.9 * nf), squeeze=False, sharey=True)
    acc = c["w"] > 0
    piso = np.percentile(y, 5)
    for ax, k in zip(axs.flat, ks):
        v = escala(k, c["X"][:, ks.index(k)], R)
        ax.scatter(v[~acc], np.maximum(y[~acc], piso), s=8, color="#b5b5b5", lw=0, label="rechazada")
        ax.scatter(v[acc], y[acc], s=14, color=COLORES[0], lw=0, label="aceptada")
        ax.set_xlim(escala(k, R[k]["min"], R), escala(k, R[k]["max"], R))
        ax.set_title(etiqueta(k, R), fontsize=10, color=TEXTO, loc="left")
        ax.grid(color=GRILLA, lw=0.6); ax.set_axisbelow(True)
        for s in ("top", "right"):
            ax.spines[s].set_visible(False)
        ax.tick_params(colors=TEXTO2, labelsize=8)
    for ax in axs[:, 0]:
        ax.set_ylabel(nombre_y, color=TEXTO2)
    for ax in list(axs.flat)[len(ks):]:
        ax.axis("off")
    h, l = axs.flat[0].get_legend_handles_labels()
    fig.legend(h, l, loc="upper right", ncol=2, fontsize=10, frameon=False, markerscale=2)
    fig.suptitle(f"{c['nombre']}: {nombre_y} de cada simulación según el valor del parámetro (abajo, recortado al percentil 5)",
                 x=0.01, ha="left", fontsize=13, color=TEXTO)
    fig.tight_layout(rect=(0, 0, 1, 0.95)); fig.savefig(destino, dpi=110); plt.close(fig)


def main(args):
    salida = Path(args[args.index("--salida") + 1]) if "--salida" in args else RAIZ / "data/experimentos/graficos"
    rutas = [Path(a) for a in args if a.endswith(".json")]
    if not 1 <= len(rutas) <= 3:
        raise SystemExit("de una a tres calibraciones")
    import calibrar as C
    from riosim.evento import Evento
    R = {**C.rangos(Evento()), **_todos_extra()}
    corridas = [cargar(r, R) for r in rutas]
    salida.mkdir(parents=True, exist_ok=True)
    base = "_".join(c["nombre"] for c in corridas)
    esquina(corridas, R, salida / f"esquina_{base}.png")
    marginales(corridas, R, salida / f"marginales_{base}.png")
    for c in corridas:
        if c["metodo"] == "glue" and c["completo"]:
            dotty(c, R, salida / f"dotty_{c['nombre']}.png")
    print("gráficos en", salida)


if __name__ == "__main__":
    main(sys.argv[1:])
