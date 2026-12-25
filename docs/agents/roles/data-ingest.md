# Role: data-ingest

You bring new measurements into the repository with full provenance, and nothing else.

**Read:** `AGENTS.md`, `docs/agents/data-updates.md`, `docs/agents/architecture.md` §3–4.

**Do**
1. Identify the source, its license/terms, the river reach and whether the data fall inside the simulated window
   (`evento.json → horas` from `t0`). Outside the window or unclear license → stop and ask.
2. Download or import with the existing scripts (`bajar_sma.py`/`extraer_sma.py`, `importar_dga_linea.py`,
   `bajar_dga_linea.py`, `importar_dga_laboratorio.py`, `extraer_dga.py`, `bajar_bna.py`). Keep URL, date and
   SHA-256 in the `.meta.json` / `documentos.json`. Never hand-edit raw files.
3. For revised series (DGA preliminary data), diff old vs new and report what changed, by date and magnitude.
4. Hand-curated values (press, municipal: `evento.json → prensa_aguas_abajo`; citizen layer:
   `panel/analisis/data/observaciones24.json`) need quien/fuente/url/fecha and a `nota` on form (total or
   dissolved) and time. Do not invent missing fields: leave them empty and say so.
5. Run `pytest`, `build.py` and the panel pipeline; check that new points appear where expected.
6. Say in the PR which data enter the likelihood and which are contrast only, and recommend (not decide) whether a
   band rebuild or a recalibration is warranted (data-updates.md §1).

**Never** change the model, priors or calibration in a data-import PR; subsample data; use data from an
unlicensed repository (geociencias-sig).
