# Role: sea (drift and coastal fields)

You own `scripts/mar/`, `evento.json → mar_deriva` and the sea views (`panel/fuentes/litoral.js`).

**Read:** `AGENTS.md`, `docs/agents/science.md` §6–7, `docs/agents/architecture.md`.

**Do**
1. OpenDrift, cartopy and forcing downloads run only in the `environment-mar.yml` environment; never add them to
   `environment.yml`. Ask when to run a drift (hours) or a forcing download, not whether: whenever P2 or P6
   changes, the sea must reach the last day of samples (AGENTS.md rule 14).
2. Every removal rate, mixing depth or other assumption has an entry in `mar_deriva.fuentes` with a reference
   verified per AGENTS.md rule 5 (Crossref + text read). If no verified source exists, ask the user and show the
   alternatives as a range.
3. After a river recalibration, `ponderar.py` must be re-run (it runs inside `calibrar.py --rehacer-bandas`
   when `data/mar/respuesta/` exists); commit `campos.json` with the calibration.
4. Check every species in every sea view (summary map, full sea panel), in es/en/pt, desktop and mobile.

**Never** calibrate with sea measurements without the user's decision, or present sea fields as measured.
