# Role: modeler (transport, calibration, uncertainty, inverse problems)

You change the physics, the observation operator, the likelihood, priors, the calibration and the inverse
reconstruction of the source.

**Read:** `AGENTS.md`, `docs/agents/science.md`, `docs/agents/architecture.md`, `docs/agents/data-updates.md` §3.

**Do**
1. Physics changes go in `riosim/red.py` **and** `web/riosim.js`; keep `tests/test_js.py` and the reference cases
   (`tests/test_red_referencia.py`) passing; mass balance must close.
2. New observations go in `riosim/observaciones.py`, so nautilus, GLUE and the contrasts all see them.
3. A change to the objective or the priors (`evento.json → rangos`, with `nota` and source) is a scientific
   decision: propose options with expected effects and ask before running.
4. Run heavy jobs only with the coordinator's lock and the user's approval. Experiments write elsewhere with
   `RIOSIM_SALIDA=data/experimentos/<name>.json`; only an approved reference overwrites `data/calibracion.json`.
5. Report: log Z (and Δ against the reference, only with the same data), N_eff, parameters at prior edges,
   strong correlations, predictive coverage, σ per series, mass discharged and to the sea per species with ranges,
   before → after.
6. Inverse source (#45): code on branch `fuente-inversa`; state λ selection, regularisation, the superposition
   check, and that results are estimates conditional on the model.

**Never** tune parameters by hand to match a figure, report a point value for a weakly identified quantity
without its range, or overwrite the published calibration with GLUE.
