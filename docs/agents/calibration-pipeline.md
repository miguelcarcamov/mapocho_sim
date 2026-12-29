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
| **P5** Source as a linear inverse problem | Per posterior member, with its hydraulics fixed, estimate the discharge per time block (`x ≥ 0`, TV or smooth regularisation, λ by validation or the L-curve). See `science.md` §5 | `riosim/inversa.py`, `scripts/fuente_inversa.py` (`uv run --group inversa`), `panel/analisis/descarga_reconstruida.py` (export) | `panel/analisis/data/descarga_reconstruida.json` | **required check, diagnostic only**: re-run after every P4 (§2c) and shown in Methodology §04. It does not feed P6–P8 (#45, #77) |
| **P6** Bands and mass to the sea | Re-runs the published parameter set (P3 + P4) with the current code and data | `scripts/calibrar.py --rehacer-bandas` | bands and mass to the sea in `data/calibracion.json`, `data/mar/flujo_mar.npz` | production |
| **P7** Sea | Drift with OpenDrift, weighted by the member fluxes of P6 | `scripts/mar/deriva.py`, `scripts/mar/ponderar.py` | `data/mar/respuesta/`, `data/mar/campos.json` | production. **Always** re-run when P2 or P6 changes, with ocean forcing up to the last day of samples (AGENTS.md rule 14) |
| **P8** Contrasts and page | Checks against data that did **not** enter P2–P4, then the page build (CI), then the audit of hand-written figures (§2b) | `scripts/contraste/*`, `scripts/build.py`, `panel/analisis/recalcular.py`, `panel/generar.py` | `data/contraste_*.json`, `web/datos.json`, `panel/index.html` | production |

Heavy stages are P2 (hours), P4 (minutes to an hour), P5 (hours), P6 (about 17 min) and P7 (hours).
Run them one at a time (AGENTS.md rule 7).

## 2. What triggers what

Run from the first affected stage down to P8. Never skip a stage in between.

| Change | First stage to re-run | Ask the user first? |
|---|---|---|
| new samples that enter P2 | §2d decides between an incremental update and a full P2 | yes |
| a longer window (`evento.json → horas`) or new flows, with the P2 series unchanged (§2d) | P6 (and `ajuste_cierre.py --evaluar`), then P7 | yes: extending the window is the user's call (AGENTS.md §3) |
| a prior, a fixed value or the observation operator | P2 | yes |
| physics in `riosim/red.py` and `web/riosim.js` | P2, or P6 if parameters stay valid | yes |
| a new promoted experiment (P3) | P4 → P8, P5 included (§2c) | P3 itself is the user's decision |
| only data that do not enter P2–P4 (contrasts, press downstream not used, panel-only tables) | P8 | no |
| P5 code or settings | P5 → page | no for the diagnostic. Yes if P5 should start feeding P6 |

Any row that re-runs P4 also re-runs P5. Approving a chain that includes P4 approves its P5 too; it is still run alone, after P4 and before P6 (AGENTS.md rule 7).

## 2b. After P6 or P7: figures written by hand

Marked figures (`{{id}}`) update by themselves in P8. Hand-written figures do not. After any re-run of
P6 or P7, and after a promotion (P3), build the page and run:

```bash
uv run python scripts/auditar_cifras.py --copias   # hand-written figures equal to a computed figure (minimum check)
uv run python scripts/auditar_cifras.py --modelo   # every hand-written figure with a model unit (full check)
```

If the flows changed and P4 was not repeated, run `scripts/ajuste_cierre.py --evaluar` before building the page. It compares
the current parameters with the samples and the SISS readings again, without fitting.

For each hit, decide:
- **A fixed fact** (an event date, a regulatory limit, a quoted measurement or a source's value):
  leave it.
- **A value that comes from the model or the data:** turn it into `{{id}}` in
  `panel/analisis/cifras_texto.py`, or compute it in JS from `window.__DATOS`, in the same PR, with
  its range (AGENTS.md rule 4).

`--copias` only catches copies of figures that are in the `resumen` table. A value copied from
another table, or one whose computed source is gone, needs `--modelo`. List the reviewed hits in the PR.

## 2c. P5 as a check of the calibrated source

P5 is re-run after every P4, on the members of the promoted experiment (its `.npz` sits next to its `.json`):

```bash
uv run --group inversa --group graficos python scripts/fuente_inversa.py --agua --miembros 200 --lambda-por-miembro 20 \
  --referencia data/experimentos/<promoted E>.json \
  --salida data/experimentos/inversa_mn_cu_so4_agua.json --figura data/experimentos/graficos/inversa_mn_cu_so4_agua.png
uv run python panel/analisis/descarga_reconstruida.py
```

It takes about an hour. Compare the reconstruction with the parametric source of P2 + P4 and write
the comparison in the PR:

- **Mn that entered:** the 90 % ranges of the reconstruction and of the parametric source must overlap
  (E6: 294–405 t reconstructed, 329–432 t parametric).
- **Timing:** the blocks where the reconstruction concentrates the discharge must agree with the
  shape P2 imposes: the stop of 5-12 (`fin_descarga_h`) and the episode of 19–20-12.
- **λ:** report it and how it was chosen (CV or the L-curve corner). A flat CV is a warning.

If the ranges do not overlap or the timing disagrees, tell the user before promoting: it points to a
source shape in P2 that the river data do not support. Also check that the text of Methodology §04
still holds, since part of it is written from this comparison.

## 2d. Updating with new data: what each kind of data requires

Samples are published every morning. The goal is to put them on the page the same day. P2 takes about 30 h (E6:
697,600 likelihood calls in 105,847 s on 8 cores), so it runs only when the data require it.

1. **First check whether the P2 likelihood changed:** `python scripts/comprobar_p2.py` (seconds to minutes).
   - It recomputes log L for 64 points of the published nautilus sample with the current data and code, and compares
     them with the stored log L. That covers the series, the flows and discharge up to the last observation, and the
     code. It also prints the hash of the P2 series and, for calibrations from now on (`huella_p2` in the output),
     which series changed.
   - The likelihood ends at the last observation that enters P2. The model is causal, so flows and window hours after
     that observation cannot change it. Checked on 28-12-2026: the 25 series were identical with `horas` = 777 and
     825, and 64 members of E6 gave exactly the same log L (difference 0.0). Flows or discharges revised **before**
     the last observation do change it; the script catches that.
   - **Exit 0, unchanged** (typically a longer window, flows after the last observation, SISS readings used as checks,
     data that only feed contrasts or the panel): skip P2. Run P6 (with `ajuste_cierre.py --evaluar` if the flows
     changed), then P7 and P8.
   - **Exit 2, changed:** it reports the relative ESS that reweighting the sample would leave. Go to step 2.
   - **Exit 1:** the objective options (`RIOSIM_*`) differ from the published calibration's, or a prior changed: a
     full P2 is needed.
2. **Check whether the source function still holds.** The parametric discharge of P2 is:
   - until the stop of 5-12 (`fin_descarga_h`): the reported discharge × `factor`, the PLS overflow and the
     unreported discharge;
   - from the stop: an exponential residual (`residual_Q`, `residual_tau_h`) with one factor per day from 5 to 17-12
     (`residual_m05` … `residual_m17`, `riosim/evento.py`);
   - from 18-12: the exponential alone;
   - from the cessation of 20-12: the level and decay fitted by P4 (`ajuste_cierre.py`).

   Compare the new day's samples with the current posterior, point by point and species by species.
   - **No systematic misfit:** the source function holds. Use the incremental update (step 3).
   - **Systematic misfit** (the model sits above or below the day's samples at several points, for example a pulse
     the exponential does not follow): propose to the user to extend the daily residual factors to those days. It
     changes the model, so the user decides. If approved, run a full P2 with the new function.
   - The threshold for "systematic" is still to be defined with the implementation (#110), for example the median
     log10 residual of the day against the σ of its series.
3. **Incremental update (planned, #110; not implemented yet).**
   - Take the previous posterior and its stored log L, recompute log L with the new data, and reweight each sample by
     L_new / L_old.
   - If the effective sample size stays above the threshold, that is the new posterior. Otherwise, resample and move
     with SMC, tempering from the old likelihood to the new one (Buchholz, Chopin and Jacob 2021,
     https://doi.org/10.1214/20-BA1222).
   - It is valid only while the source function, the priors and the observation operator are unchanged. A
     nautilus checkpoint (#100) cannot do this: resuming needs the same likelihood.
   - Reweighting alone was not enough for the 23-12 samples. Measured on 64 members of E6, the relative ESS was 0.08
     (0.05–0.15). The 30,000 stored samples come from a posterior with N_eff ≈ 2,000, so the ESS would be about 160,
     below the 200 members of the bands. The SMC step was needed.
   - Until this exists, step 2 without a misfit still means a full P2.
4. **The sea always reaches the last day of samples.** Every time P2 or P6 changes, P7 runs with forcing up to that
   day (AGENTS.md rule 14).

## 3. Experiments

- An experiment is a P2 run written with `RIOSIM_SALIDA` to `data/experimentos/E<n>_<name>`.
  - Numbers are never reused. `E6_corte_canales` already exists, so the next experiment is `E7`.
- log Z compares experiments only when the likelihood uses **the same data** (`science.md` §4).
  An experiment that adds series (for example the DGA canals) is compared by its fit to common
  data and by contrasts, not by log Z.
- Promotion (P3) needs explicit approval from the user. After it, re-run P4 → P8 and follow
  `data-updates.md` §3: before → after table, coverage, and why the headline figures moved.

## 5. Speed-ups (#100, #110)

From fastest to implement to largest. None changes the published numbers by itself; each one that touches P2
needs a test that reproduces the current posterior.

1. **Done: skip P2 when its likelihood does not change** (§2d step 1, `scripts/comprobar_p2.py`). nautilus runs
   store the hash of their series (`huella_p2`), and `--rehacer-bandas` keeps it.
2. **Incremental update** (§2d step 3): reweighting, then SMC when the ESS falls. A full nautilus run stays for
   changes of the model, a prior or the source function.
3. **nautilus settings (#100):**
   - done: checkpoint. `RIOSIM_CONTROL=<file>.h5` saves the state and resumes from it if it exists;
     `RIOSIM_LIMITE_H` stops after that many hours with the state saved; `RIOSIM_SOLO_POSTERIOR=1` writes the posterior
     of a checkpoint without running (its `completa` is false). It only resumes the same likelihood (§2d step 3).
     Needs `h5py`;
   - the `.npz` in the repository is a systematic resample with equal weights (E6: 30,000 of 470,400 points, N_eff
     ≈ 2,000); the full weighted sample stays outside the repository for its size. The incremental update should start
     from the full one, so it needs a place to keep it (for example the release assets, #80): to decide;
   - done: in P2, simulate only up to the last observed hour (`Problema.horas_sim`, `RIOSIM_HASTA_OBS=0` turns it
     off). log L is identical bit for bit; with `horas` = 825 it is about 16 % less work per call;
   - `RIOSIM_NEF` from 2,000 to 1,000: the user's decision.
4. **Order of the chain:** P5 is diagnostic and does not feed P6–P8, so the page could be published after P6–P8 with
   P5 run afterwards. Changing the order is the user's decision (§1).
5. **A faster simulator.**
   - Profile (28-12-2026, P2 likelihood, one core): 86 % in the numba kernel (`riosim/red.py`), 13 % building the
     discharge series in Python (`Evento.serie_descarga`), 4 % in `calibrar.validos`.
   - Done (#27): each member uses its own time step (`Red` with `paso="miembro"`, the default in `scripts/calibrar.py`;
     `RIOSIM_PASO=lote` restores the common step of E1–E7). Before, the most restrictive member of a batch of 400 set
     the step for all: median member 18 substeps, batch 49. On 32 points of E6: CPU 136 → 66 s (×2.1); log L changes
     by −0.07 ± 0.15 against a posterior spread of 4.4; reweighting between the two keeps 98 % of the sample.
     A member's result no longer depends on its batch. With a common step the kernel gives the same result bit for
     bit as before (`tests/test_red_referencia.py`).
   - Done (#116): the discharge series skips blocks outside each source's support (2.49 → 0.45 s per batch of 64,
     bit for bit). In nautilus it is built once per batch, so it saves only ~2 % there.
   - Done: P2 transports only the species in the likelihood (`Problema.especies`: Mn, Cu, SO4; the slopes add Mn and
     SO4). Species do not interact in the transport, so log L is identical bit for bit; alkalinity, DIC and dissolved
     SO4 come out as NaN. E7 profile (one core, 36 valid members): 1.13 → 0.59 s per member (×1.9).
     `RIOSIM_ESPECIES_OBS=0` transports all six. P6 bands need pH, so they keep all.
   - Next (superseded in part by the two items above): then a batched GPU version (JAX or numba). That is the
     same work as the differentiable model of #110 (NUTS for the joint hydraulics and discharge, SMC-HMC for the
     evidence). The GPU is shared: one job at a time.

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

Why it is not production yet (27-12-2026): λ is not stable. It was 10 with E4 and 0,68 with E6, because
cross-validation came out flat and the L-curve corner decided. Published figures would then move with a
regularisation setting. The two sources are already compatible in total Mn (E6: 346 t reconstructed,
376 t parametric, overlapping ranges), so the gain for the mass to the sea would be small. Revisit when
λ is chosen by a stable criterion and the hand-off to P6 exists in code.
