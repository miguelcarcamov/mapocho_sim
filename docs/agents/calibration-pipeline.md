# Calibration pipeline: stages, order and what feeds what

This file defines **the** pipeline that produces the published numbers. Stages run in this order.
Each stage reads only the outputs of the stages above it. A stage that is not listed here does not
feed the page. If you add a stage or change the order, change this file in the same PR and ask the
user first: the order is a scientific decision (AGENTS.md §3).

Stages P1–P8 are pipeline steps. They are not experiments: experiments are named `E<n>_<name>` (§3).

## 1. Stages

| Stage | What | Script | Output | Status |
|---|---|---|---|---|
| **P1** Data and observation operator | Every series the model is compared with, built from the committed data | `riosim/observaciones.py` (series), `data/evento.json` (time window, sources, priors) | in memory, inside P2 | production |
| **P2** Parametric posterior | Nested sampling over the parameters of the discharge, the residual source and the river | `scripts/calibrar_nautilus.py` | `data/experimentos/E<n>_<name>.{json,log,npz}` with `RIOSIM_SALIDA`. Without it, `data/calibracion.json` | production |
| **P3** Promotion | The user chooses which experiment becomes the published calibration | — (user decision) | `data/calibracion.json` | production |
| **P4** Conditional fits on the ensemble | Rejection fits that add parameters without moving those of P2, in this order: (a) `ajuste_cierre.py` → `cierre_m`, `cierre_tau_h` (after the stop of 20-12); (b) `ajuste_abajo.py` → `fU_bajo`, `k_cu_bajo` (Mapocho below Los Almendros) | `scripts/ajuste_cierre.py`, `scripts/ajuste_abajo.py` | `data/ajuste_cierre.json`, `data/ajuste_abajo.json`, and both blocks inside `data/calibracion.json` | production (#92) |
| **P5** Source as a linear inverse problem | Per posterior member, with its hydraulics fixed, estimate the discharge per time block (`x ≥ 0`, TV or smooth regularisation, λ by validation or the L-curve). See `science.md` §5 | `riosim/inversa.py`, `scripts/fuente_inversa.py` (branch `fuente-inversa`, not in `master`) | `panel/analisis/data/descarga_reconstruida.json` | **diagnostic only**: shown in Methodology §04. It does not feed P6–P8 (#45, #77) |
| **P6** Bands and mass to the sea | Re-runs the published parameter set (P3 + P4) with the current code and data | `scripts/calibrar.py --rehacer-bandas` | bands and mass to the sea in `data/calibracion.json`, `data/mar/flujo_mar.npz` | production |
| **P7** Sea | Drift with OpenDrift, weighted by the member fluxes of P6 | `scripts/mar/deriva.py`, `scripts/mar/ponderar.py` | `data/mar/respuesta/`, `data/mar/campos.json` | production |
| **P8** Contrasts and page | Checks against data that did **not** enter P2–P4, then the page build (CI), then the audit of hand-written figures (§2b) | `scripts/contraste/*`, `scripts/build.py`, `panel/analisis/recalcular.py`, `panel/generar.py` | `data/contraste_*.json`, `web/datos.json`, `panel/index.html` | production |

Heavy stages are P2 (hours), P4 (minutes to an hour), P5 (hours), P6 (about 17 min) and P7 (hours).
Run them one at a time (AGENTS.md rule 7).

## 2. What triggers what

Run from the first affected stage down to P8. Never skip a stage in between.

| Change | First stage to re-run | Ask the user first? |
|---|---|---|
| new samples inside the simulated window, used by P2 | P2, or only P6 if the user decides not to recalibrate | yes |
| new samples **after** the simulated end, or a longer window (`evento.json → horas`) | P1 → P2, or P6 if the user decides not to recalibrate | yes (AGENTS.md §3) |
| a prior, a fixed value or the observation operator | P2 | yes |
| physics in `riosim/red.py` and `web/riosim.js` | P2, or P6 if parameters stay valid | yes |
| a new promoted experiment (P3) | P4 → P8 | P3 itself is the user's decision |
| only data that do not enter P2–P4 (contrasts, press downstream not used, panel-only tables) | P8 | no |
| P5 code or settings | P5 → page | no for the diagnostic. Yes if P5 should start feeding P6 |

## 2b. After P6 or P7: figures written by hand

Marked figures (`{{id}}`) update by themselves in P8. Hand-written figures do not. After any re-run of
P6 or P7, and after a promotion (P3), build the page and run:

```bash
uv run python scripts/auditar_cifras.py --copias   # hand-written figures equal to a computed figure (minimum check)
uv run python scripts/auditar_cifras.py --modelo   # every hand-written figure with a model unit (full check)
```

For each hit, decide:
- **A fixed fact** (an event date, a regulatory limit, a quoted measurement or a source's value):
  leave it.
- **A value that comes from the model or the data:** turn it into `{{id}}` in
  `panel/analisis/cifras_texto.py`, or compute it in JS from `window.__DATOS`, in the same PR, with
  its range (AGENTS.md rule 4).

`--copias` only catches copies of figures that are in the `resumen` table. A value copied from
another table, or one whose computed source is gone, needs `--modelo`. List the reviewed hits in the PR.

## 3. Experiments

- An experiment is a P2 run written with `RIOSIM_SALIDA` to `data/experimentos/E<n>_<name>`.
  - Numbers are never reused. `E5_caudal_diario` already exists, so the next experiment is `E6`.
  - The run started on 25-12-2026 as `E5_corte_canales` is renamed `E6_corte_canales` when it is
    committed.
- log Z compares experiments only when the likelihood uses **the same data** (`science.md` §4).
  An experiment that adds series (for example the DGA canals) is compared by its fit to common
  data and by contrasts, not by log Z.
- Promotion (P3) needs explicit approval from the user. After it, re-run P4 → P8 and follow
  `data-updates.md` §3: before → after table, coverage, and why the headline figures moved.

## 4. Where P5 would go if it becomes production (open decision, #77)

P5 is the only stage that estimates the source shape freely. P2 constrains that shape with blocks
and factors. If the user decides that the reconstructed source should feed the page:

- **Order:** it runs after P4, on the same posterior members.
- **Hand-off:** each member's reconstructed `x` replaces its parametric discharge in P6, so the
  bands, the mass to the sea and P7 use it.
- **What changes:** the predictive band must then include the spread of `x` across members, and
  the coverage check of `data-updates.md` §3 applies to it.
- **What is not allowed:** using P5 to choose P2 parameters. P5 conditions on the hydraulics, so
  that would be circular.

Until that decision is made, P5 stays diagnostic, and the page labels it as an estimate conditional
on the model.
