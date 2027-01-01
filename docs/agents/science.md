# Scientific background

What an agent needs to know before touching the model, the calibration, the uncertainty, the
chemistry, the sea or the inverse problem. This is orientation, not a source. **Never cite this file**:
cite the primary references, verified as `AGENTS.md` rule 5 requires. When something here and the
code disagree, the code and its tests are right. Report the mismatch.

## 1. The event and the geochemistry

- **What was spilled.** Two kinds of water reached the San Francisco creek:
  - **neutralized water**: treated, near-neutral pH, still rich in Mn and SO4;
  - **PLS** (pregnant leach solution): very acidic, rich in Cu, Fe and Al.
  Compositions per sample are in `data/sma/mediciones.csv`. The discharge timeline comes from the
  company's balances (`descargas.csv`) plus windows the company did not report (`evento.json`).
- **Species simulated:** Mn, Cu and SO4 (total), alkalinity and DIC (for pH), and `so4d`, the SO4
  that came with the discharge, used to carry Al and Fe for the mineral acidity.
- **Manganese.** It stays about 90 % dissolved all along the river. Mn(II) oxidation is slow at
  river pH unless catalysed, so Mn travels far. Loss is modelled as first order on the
  **excess over background** (`k_mn`, 1/h).
- **Copper.** Dissolved fraction is controlled by pH (adsorption edge around pH 5.4 in the data).
  The model does not predict pH well enough to use that edge, so it carries total Cu with
  first-order loss (`k_cu`). The page reads dissolved Cu with the measured 56 %. Cu loss below
  Junta Molina is poorly constrained (#70).
- **Sulfate.** Conservative in the river. SO4/Mn ratios act as a tracer of dilution vs. loss
  (`scripts/contraste/pendiente_so4_mn.py`, #46).
- **pH.** Carbonate system (`riosim/quimica.py`) plus mineral acidity from Al, Fe(III), Cu(II) and
  HSO4⁻. Simulated pH during the discharge is **not reliable**: the water is buffered by metals
  and sulfate beyond the model. CO₂ degassing is not modelled (#59). Never show simulated pH in
  the summary unless its bias is ≲ 0.3 against measurements.
- **Dilution.** Tributaries (Yerba Loca, Molina, Arrayán, Colina, Zanjón, Maipo, Puangue) dilute
  but do not remove mass. Unmodelled inflows in the San Francisco are compensated by `k_mn` (#62).
  Distinguishing dilution from loss is the central identifiability problem of the river.
- **Junta Molina (RM-LA).** The SMA sample is taken where the two branches are not mixed yet. The
  observation operator compares with mixed water plus β·(SF-AYL excess). β = 0.244 comes only from
  conductivity (25 pairs).
- **Thresholds.** `riosim/normas.py` holds the irrigation (NCh 1333), drinking-water (NCh 409/1)
  and aquatic-life thresholds (CCME, US EPA), each with its source and verification status.

## 2. Transport model

1-D advection–dispersion–reaction per reach, `∂c/∂t + U ∂c/∂x = K ∂²c/∂x² − k (c − c_bg)`:

- finite volumes, MUSCL with a van Leer limiter, explicit; continuity by construction (flow =
  sum of upstream inflows);
- exact mass flux at junctions; steady hydraulics;
- Leopold & Maddock hydraulic geometry with **illustrative** coefficients (#10 would replace it);
- Fischer dispersion × `fK`;
- velocity multiplier `fU` above Los Almendros.
- after the calibration, two small rejection fits add parameters to the accepted ensemble (stage P4 of
  `calibration-pipeline.md`). Re-run them in this order after any recalibration, then `scripts/calibrar.py --rehacer-bandas`:
  - `scripts/ajuste_cierre.py`: `cierre_m`, `cierre_tau_h` (residual input after the stop reported on December 20);
  - `scripts/ajuste_abajo.py`: `fU_bajo`, `k_cu_bajo` for the Mapocho below Los Almendros. Urban inflows are not adjusted:
    the model flow already matches the DGA gauge at Rinconada de Maipú (`scripts/contraste/caudal_rinconada.py`). `fU_bajo` acts only
    from `cierre_bocatomas` (`data/evento.json`, December 19), when the irrigation intakes were closed.
    `k_cu_bajo` replaces the natural copper loss of `decaimiento_fondo` in `data/evento.json` (#84) while it is in the
    ensemble; remove it and that one applies again. Trial F in `data/ajuste_abajo_pruebas.json` says why.

Consequences:
- arrival times depend on `fU`, `fK` and the geometry;
- dilution is overestimated when the real discharge is below the hydraulic discharge `Q_hid` (see
  the `riosim/red.py` docstring).

## 3. Data analysis and observation operator

- **Series** (`riosim/observaciones.py`):
  - point samples (SMA lab; Mn and SO4 from conductivity at DGA-LA; DGA lab);
  - **load windows** at Los Almendros (Mn excess × DGA flow over time windows: constrains mass,
    not shape);
  - press and municipal values downstream (with `RIOSIM_ABAJO=1`);
  - SO4/Mn slope.
- **Mn from conductivity.** A log–log regression of lab Mn on field conductivity at the same
  point, applied to the 30-min DGA series. Check r² and the residual; never extrapolate beyond the
  fitted range without saying so.
- **Censored values** (`<LD`) are kept as censored. QC flags mark points; they never delete them.
- **Errors in log space.** Residuals are `log10(model / measured)`. Concentrations span four orders
  of magnitude.
- **Measurement disagreement.** Simultaneous SMA vs DGA lab pairs differ by about ×1.8. Treat
  inter-lab bias as a source of uncertainty, not as truth for either side.

## 4. Calibration and uncertainty (the inverse problem for parameters)

- **Reference method: nested sampling with `nautilus`** (`scripts/calibrar_nautilus.py`).
  - **Likelihood:** per series j, a log-normal error with unknown σ_j, integrated with a Jeffreys
    prior. This gives `−(n_j/2)·log(mean e²)`, with n_j = days with samples (not samples, to
    avoid pseudo-replication by dense series).
  - Series with known errors add their normal term, with covariance.
- **Priors** are `evento.json → rangos` (uniform or log-uniform, each with a note and source). Some
  are fixed by documented chronology (`rebalse_inicio_h`).
- **Evidence (log Z)** compares experiments with different objectives or priors: E1–E5 in
  `data/experimentos/`.
  - E4 is the published reference (Δ log Z = +12.4 over `E5_caudal_diario`). The next experiment number is E6
    (`calibration-pipeline.md` §3).
  - Comparing log Z is valid only with the **same data** in the likelihood.
- **Ensemble.** 100 members drawn from the posterior. Bands are the **predictive** band: ensemble
  spread ⊕ z·σ_j (z = 1.645, 90 %). Expect about 90 % coverage of lab samples. Report the actual
  coverage.
- **Legacy GLUE / ABC** (`scripts/calibrar.py` without `--rehacer-bandas`): informal likelihood and
  a conformal factor F. It is kept for comparison and refuses to overwrite the published
  calibration.
- **Identifiability.** Expect strong correlations, and report them from the posterior (corner
  plots in the methodology):
  - `factor` vs `Q_SF` (mass vs dilution);
  - `k_mn` vs unmodelled dilution (#62);
  - `residual_Q` vs `residual_tau_h`.
  Losses below Junta Molina are weakly identified (#17, #70): show their range, not a point
  value.
- **Prior sensitivity.** A posterior piled at a prior edge means the prior is binding. Say so and ask
  the user before widening or narrowing it. Example: #18 concluded that DGA flows support bounding
  `Q_SF` to 3.85–6.55 m³/s, but `evento.json` still has 1.27–9.0. Changing a prior is a decision
  for the user, followed by a recalibration.

## 5. The source as a linear inverse problem (#45)

With a member's hydraulics fixed, the river is **affine in the discharge**:
`c_e(t) = c0_e(t) + Σ_k G_ek(t)·x_k`.

- `G` holds Green's functions, simulated in one batched run.
- `x` is the discharge per time block, either as the mass flux of a species or as the flow of
  each water type (neutralized and PLS), which carry Mn, Cu and SO4 at once.

Solving it:
- Minimise the same likelihood plus `λ·R(x)` with `x ≥ 0` (L-BFGS-B).
- R is either smoothed total variation (piecewise-constant source) or squared differences
  (smooth source).
- λ comes from cross-validation, or from the L-curve elbow when validation does not bound it.
  The comparison between λ is paired and per fold: each fold is scaled by its own score at the best λ,
  and the standard error is that of the paired differences (#192). Without this, one fold with a badly
  predicted day inflated the error until every λ looked equally good, and E11's P5 took the elbow (λ 14.7)
  while 4 of 5 folds preferred λ ≈ 0.3.
- After the cease, with the post-cease residual (#166), the "neutralized" water of the inversion is P2's
  residual: its mix of neutralized water and PLS on the sample of `residual.desde` (#188). Before the cease
  the inversion keeps one neutralized water type with the interpolated samples, while P2 has two (the
  reported discharge with interpolated samples and the residual with the fixed sample), so the split
  by water type from 7 to 20-12 is not exact.
- This is the same machinery as regularised image synthesis.
- Repeat over posterior members to get a range.

Status (stage P5 of `calibration-pipeline.md`, diagnostic only until the user decides otherwise, #77):
- The code is on branch `fuente-inversa` (`riosim/inversa.py`, `scripts/fuente_inversa.py`).
- `master` holds the result (`data/descarga_reconstruida.json`) and its panel reader
  (`panel/analisis/descarga_reconstruida.py`).
- Caveat: the van Leer limiter is not linear. `prueba_superposicion` measures how much that
  matters.
- Do not present reconstructed volumes as measurements. They are estimates, with a range,
  conditional on the model.

## 6. The sea

- **Drift response** (`scripts/mar/deriva.py`): OpenDrift OceanDrift particles, with HYCOM or
  Mercator SMOC currents plus Open-Meteo wind, released hourly at the Maipo mouth.
  - A dissolved tracer is linear in mass, so one unit-mass run serves every species and member.
  - Variants of wind drift and horizontal diffusivity represent the sea's own uncertainty.
- **Weighting** (`scripts/mar/ponderar.py`):
  - concentration = counts × member mass per release block × e^(−k·age) / (cell area × H);
  - mixing depth H is sampled 2–10 m, log-uniform;
  - removal k is sampled per species. Mn is 0.002–0.30 /d, log-uniform; every range comes from a
    **verified** source in `evento.json → mar_deriva.fuentes`.
- Results are an **excess over sea background**, with bands from river ensemble × sea assumptions.
  Sea measurements, if they ever exist, are validation, never calibration input, unless the user
  decides otherwise.

## 7. Scientific conduct

- Every number comes with its range. State which uncertainties are **not** included.
- Separate *measured*, *modelled* and *assumed* in text and in data (`pub` / `sup` / `sin` in
  `los_bronces.json`).
- Prefer adding a contrast against independent data (`scripts/contraste/`) to tuning the model.
- When a result depends on an assumption without data, show the alternatives (scenarios) rather
  than choosing silently. Example: `k_mn_abajo` in #17.
- New references go through Crossref plus reading the text. Record what was read in the PR.
