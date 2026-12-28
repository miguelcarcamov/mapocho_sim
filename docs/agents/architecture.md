# Architecture

How the repository is put together, what feeds what, and which invariants tests protect. Read
`AGENTS.md` first.

## 1. The pipeline in one picture

```
 primary sources                       repo inputs (versioned)                   local, heavy (maintainer)                CI (every push to master)
 ───────────────                       ───────────────────────                   ─────────────────────────                ──────────────────────────
 SMA / SNIFA ficha 536 ──bajar_sma.py──► data/sma/ (documentos.json,           ┌─ calibrar_nautilus.py ─┐               scripts/build.py      → web/datos.json
   (company balances, ETFA lab)  extraer_sma.py   mediciones.csv,              │  (posterior, log Z, σ)  │               scripts/panel_datos.py → simulator engine
 DGA real-time (30 min) ──importar_/bajar_dga_linea.py──► data/dga_linea/      │           │             │               panel/analisis/recalcular.py → tables + text figures
 DGA lab reports ──importar_dga_laboratorio.py──► data/dga_laboratorio/        │           ▼             │               panel/generar.py      → panel/index.html → GitHub Pages
 DGA historical quality ──extraer_dga.py──► data/dga_mapocho_alto.csv          │  data/calibracion.json ◄─┘
 OSM ──geometria_osm.py──► data/osm/                                           │           │
 press / citizen / municipal ──(hand-curated, cited)──► data/evento.json       │  calibrar.py --rehacer-bandas
       prensa_aguas_abajo, panel/analisis/data/observaciones24.json            │  (same parameters, current code+data)
 HYCOM / SMOC / Open-Meteo ──scripts/mar/forzado.py──► (cache, not versioned)  │           ├─► data/mar/flujo_mar.npz
                           scripts/mar/deriva.py (OpenDrift, env mar) ──► data/mar/respuesta/*.npz
                                                                                 └─► scripts/mar/ponderar.py → data/mar/campos.json
```

The model side of this picture runs as the stages P1–P8 of `calibration-pipeline.md`, which fixes their order and what feeds what.

CI never calibrates and never runs the sea drift. It rebuilds the page from what is committed. So
every regenerated artefact must be committed together with the change that requires it.

## 2. Modules

| Path | Role |
|---|---|
| `riosim/red.py` | 1-D multi-species transport on a river tree. Explicit finite volumes, MUSCL advection with a van Leer limiter, centred dispersion, first-order loss on the excess over background (operator splitting). Batched members (`lote`). Time loop `_nucleo`, compiled with numba (`NUMBA_DISABLE_JIT=1` to debug, bit-identical). |
| `web/riosim.js` | Same algorithm in the browser (Simulator tab). Parity: `tests/test_js.py`. |
| `riosim/evento.py` | Builds the event from `data/`: hourly discharge, backgrounds, network, observations, the mixing operator at RM-LA, and Mn estimated from conductivity (`estimar_mn_desde_ce`). Time is in hours since `t0`. |
| `riosim/observaciones.py` | **Observation operator H**: every series the model is compared with (SMA lab, CE-derived Mn/SO4, load windows at Los Almendros, DGA lab, press downstream, SO4/Mn slope). A new data source is added **here**, so calibration and contrasts see it. |
| `riosim/objetivo.py` | Residuals and aggregations: legacy GLUE weighted RMSE and the likelihood `log_l_sigma` (σ per series integrated with a Jeffreys prior, n = days with samples). |
| `riosim/incertidumbre.py` | Page bands. With nautilus: predictive band (ensemble spread ⊕ z·σ in log space). With GLUE: conformal factor F. `vista_pagina` chooses by `calibracion.metodo`. |
| `riosim/quimica.py` | Carbonate system (alkalinity, DIC → pH) and mineral acidity (Al, Fe(III), Cu(II), HSO4⁻). |
| `riosim/normas.py` | Thresholds (irrigation, drinking water NCh 409, aquatic life) with source and verification status. |
| `riosim/dga.py`, `calidad.py`, `sma.py`, `bna.py` | Readers, QC flags (mark, never delete), censored values (`<LD`). |
| `scripts/calibrar_nautilus.py` | **Reference calibration.** Nested sampling (nautilus). Defaults reproduce E4 (#73). `RIOSIM_SALIDA` writes an experiment elsewhere. |
| `scripts/calibrar.py` | Shared machinery (`simular`, `salidas`, mass to sea, sea weighting). Legacy GLUE. `--rehacer-bandas` re-runs the published parameter set with current code and data. |
| `scripts/contraste/` | Checks against data that did **not** enter calibration (downstream press, tracer SO4, k-profiles, second spill ...). |
| `scripts/mar/` | Sea: forcing download, OpenDrift unit-mass response (`deriva.py`, environment `environment-mar.yml`), coastline, and `ponderar.py` (weights the response by each member's mass flux; removal and mixing depth sampled with cited ranges). |
| `scripts/build.py` | Deterministic `web/datos.json` with provenance: input hashes, commit, library versions. |
| `panel/` | Manuel Villalobos's panel (integrated with his agreement). `panel/analisis/` computes tables (`codigo/analisis.py` → `datos_dash/*.json`) and text figures (`cifras_texto.py`). `panel/fuentes/` holds the template, CSS and JS: `mapa.js` is the summary map, `litoral.js` the sea, `simulador.js`, `metodo.js`, `analisis.js` and `idiomas.js` the translations. `panel/generar.py` inlines everything into one `index.html`. `panel/analisis/data/` symlinks to `data/`. |
| `tests/` | Mass balance, continuity, analytic solution, topology, chemistry, data integrity, Python–JS parity, deterministic build, calibration parallel = serial, sea weighting, text figures, published-calibration consistency. |

## 3. Key data files

| File | Content | Who writes it |
|---|---|---|
| `data/evento.json` | Network (`nodos`, `tramos`), tributaries (`aportes`), discharge sources and compositions, unreported windows, residual source, control points with the RM-LA mixing operator, fixed values with notes, **calibration priors** (`rangos`), sea assumptions (`mar_deriva`, cited), press data downstream. Many keys carry a `nota` explaining provenance. | humans (reviewed) |
| `data/calibracion.json` | Published calibration: method, objective, nautilus metadata (log Z, N_eff), parameters, 100 ensemble members, bands per point, σ per series, mass to the sea per species. | `calibrar_nautilus.py`, then `calibrar.py --rehacer-bandas` |
| `data/experimentos/` | Experiments (E1–E5, inverse results): json, log, npz posterior samples. Compared in the methodology (evidence table). | calibration runs with `RIOSIM_SALIDA` |
| `data/mar/` | `flujo_mar.npz` (member fluxes to the sea), `respuesta/` (drift responses, heavy), `campos.json` (sea fields and balances), `costa.json`. | calibrar.py / scripts/mar |
| `data/otros_2026/` | Twelve other 2026 mining spills in Chile: cases with source and `dato`/`supuesto` flag per input, tailings chemistry, monthly flows, routes, canals, wells, and the measured 2019 Andina spill used as a test. | hand-curated, cited (`fuentes.json`); read by `panel/analisis/otros_derrames.py` |
| `web/datos.json` | Everything the panel reads, with provenance. | `build.py` |

## 4. River network and reaches

Nodes, in order downstream (`data/evento.json → nodos`). Reaches (`tramos`) in brackets:

```
DESC ─[sf-a, passes SF-VTO]→ PMS (SF-PMS) ─[sf-b]→ C-YL (SF-AYL; + Yerba Loca) ─[sf-c]→ C-MOL (RM-LA; + Molina)
  ─[map-1]→ LA (DGA-LA, 30-min station) ─[map-2]→ C-ARR (+ Arrayán) ─[map-3]→ HUA ─[mb-1]→ COL (+ Colina)
  ─[mb-2]→ ZAN (+ Zanjón) ─[mb-3]→ MAI (+ Maipo) ─[my-1]→ CHO ─[my-2]→ PUA (+ Puangue) ─[my-3]→ CAB ─[my-4]→ MAR (Llolleo) → sea
```

- **Calibrated with laboratory data:** SF-VTO, SF-PMS, SF-AYL, RM-LA (SMA/ETFA), DGA-LA
  (Mn and SO4 from conductivity, load windows). DGA lab is optional.
- **Below Junta Molina:** no SMA lab data. Only press or municipal values (`prensa_aguas_abajo`,
  used as likelihood with `RIOSIM_ABAJO=1`, which is the E4 default) and contrasts. Losses there
  are weakly identified (#17, #70).

## 5. Invariants protected by tests (do not weaken them)

- Mass conservation at junctions and overall; SO4 conservative; no change without a discharge.
- `riosim/red.py` and `web/riosim.js` agree (`tests/test_js.py`).
- `build.py` is deterministic. The panel refuses to rebuild if an archived input changed
  (`recalcular.py` checks the hashes in `procedencia`).
- Parallel calibration equals serial, bit for bit.
- The published calibration is nautilus, and its `objetivo` equals the script defaults
  (`tests/test_sma.py`).
- `data/mar/campos.json` is consistent with `flujo_mar.npz` and with `evento.json → mar_deriva`.
  Every sea assumption has a source entry (`tests/test_mar.py`).
- Text figures exist for every `{{id}}` used in the template (`tests/test_cifras_texto.py`).

## 6. Where to change what

| You want to ... | Change | Then |
|---|---|---|
| add a measurement source | reader in `riosim/` or `scripts/importar_*`; series in `riosim/observaciones.py` | tests; decide (ask) whether it enters the likelihood or only contrasts |
| change physics | `riosim/red.py` **and** `web/riosim.js` | parity test, reference cases, `--rehacer-bandas` or recalibration (ask) |
| change a prior or fixed value | `data/evento.json` (`rangos`, `fijos`, with `nota` and source) | recalibration (ask; heavy) |
| change the page text | `panel/fuentes/plantilla.html` / `metodo.js` + `cifras_texto.py` + `idiomas.js` | build the page, check es/en/pt |
| add a panel table or figure | `panel/analisis/codigo/analisis.py` (`guardar`) + a draw in `panel/fuentes/*.js` | build the page, check desktop and mobile |
| change sea assumptions | `evento.json → mar_deriva` (with verified `fuentes`) | `scripts/mar/ponderar.py`, `tests/test_mar.py` |
