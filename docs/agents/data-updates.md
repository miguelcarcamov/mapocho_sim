# What happens when data are updated

New measurements arrive irregularly: SMA documents, DGA real-time series, DGA lab reports,
press, citizen or municipal measurements, new ocean forcing. This file says, for each kind of
update and **each river reach**, what has to be re-run and what to ask the user. Read
`architecture.md` §1 and §4 first.

## 0. Always

1. **Provenance first.** Every new file keeps its source URL, download date and SHA-256 (see the
   existing `.meta.json` and `documentos.json`). Never edit raw files; corrections go in code or
   in `evento.json` with a `nota`.
2. **Quality control marks, it does not delete.** `riosim/calidad.py` and the `control_calidad`
   block flag outliers. Censored values (`<LD`) stay censored.
3. **Do not change the model in the same PR as a data import**, unless the user asks. Import →
   PR; recalibration or band rebuild → separate PR. Reviews stay legible that way.
4. **Ask before any heavy run** (`AGENTS.md` §3): full calibration takes hours, band rebuild
   about 17 min, sea drift hours.
5. Every published figure updates by itself through `cifras_texto.py`. Never edit numbers in
   the text.

## 1. Decision tree

```
new data
 ├─ only shown in the panel (citizen layer, panel/analisis/data/observaciones24.json, extra DGA lab tables)?
 │     → re-run recalcular.py + generar.py. No model run. (They never enter calibration.)
 ├─ changes the DISCHARGE (company balances, compositions, unreported windows)?        → §2 "Source"
 ├─ inside the simulated window (evento.json → horas, from t0) ?
 │     no → ASK: extend the window? (changes horas, the discharge after the last balance, the sea drift end,
 │          and every series length). Never extend silently.
 ├─ in which reach?  → §2 table
 └─ does it enter the likelihood (riosim/observaciones.py) or only a contrast (scripts/contraste/)?
       likelihood → the published parameters no longer reflect all the data:
                    ASK between (a) rebuild bands only: calibrar.py --rehacer-bandas, same parameters, ~17 min,
                    or (b) recalibrate: calibrar_nautilus.py, hours, then --rehacer-bandas is implicit in its outputs
       contrast   → re-run the contrast script and report whether the model still reproduces the data
```

Before recommending (b), apply `calibration-pipeline.md` §2d. A longer window or new flows never change the P2
likelihood, so (a) plus the sea is enough. For new samples, first check whether the source function still holds.

Rule of thumb for the recommendation: if the new data fall **within** the range the model already
reproduces, (a) is enough. If they are outside the predictive band, or add a new series, or change
the discharge, recommend (b). The user decides.

## 2. By river reach

Reaches and nodes are listed in `architecture.md` §4.

| Reach (nodes) | Typical new data | Enters | Parameters most affected | What to re-run |
|---|---|---|---|---|
| **Source** (DESC) | SMA/SNIFA balances (`data/sma/descargas.csv`), effluent compositions, unreported windows | the forcing of everything downstream | `factor`, `factor_pls`, `rebalse_*`, `no_informada_Q`, `residual_*` | `bajar_sma.py` + `extraer_sma.py` → PR. Then usually recalibration (ask). The inverse discharge reconstruction (#45) must also be redone; its code lives on branch `fuente-inversa`. `panel/analisis/descarga_reconstruida.py` only reads its result. |
| **San Francisco** (sf-a, sf-b, sf-c: SF-VTO, SF-PMS, SF-AYL) | SMA/ETFA lab samples, DGA flow above Yerba Loca (`data/dga_linea/san_francisco.csv`), DGA lab | likelihood (lab); flow is used as information on `Q_SF` | `Q_SF`, `Q_yl`, `factor`, `k_mn`, `k_cu`, `fK` (dilution vs loss, #62) | import, then (a) or (b). Re-run `scripts/contraste/caudal_sf_trazador.py` and `pendiente_so4_mn.py` if SO4 or Mn change. |
| **Junta Molina / Los Almendros** (sf-c→map-1: RM-LA, DGA-LA) | SMA lab at RM-LA; DGA 30-min Q, CE, pH, turbidity at Los Almendros | likelihood: lab, Mn and SO4 from conductivity, load windows | `escala_Q_LA`, mixing operator β (from conductivity only), `factor` | `importar_dga_linea.py` (or `bajar_dga_linea.py`). With `--agregar` a DGASAT download extends the Los Almendros series and the stored rows stay as they are. The CE→Mn regression (`estimar_mn_desde_ce`) is refitted automatically; check its r² in the log. The DGA revises preliminary series backwards: diff the new file against the old one and report the changes. |
| **Upper Mapocho to Maipo** (map-2 … mb-3: C-ARR, HUA, COL, ZAN, MAI) | press, municipal or citizen values; DGA lab; DGA flows of tributaries (Arrayán) | press is in the likelihood with `RIOSIM_ABAJO=1` (E4 default); the rest goes to contrasts | `fU`, `Q_arr`, and losses below Junta Molina (weakly identified, #17, #70) | add to `evento.json → prensa_aguas_abajo` with source and URL, then `scripts/contraste/aguas_abajo.py`. Ask before recalibrating. |
| **Lower Maipo to the mouth** (my-1 … my-4: CHO, PUA, CAB, MAR) | DGA flows Maipo and Puangue (`data/dga_linea/maipo_*`, `puangue_*`), estuary samples | fixed inputs (`fijos`: `Q_mai`, `Q_pua`) and contrasts | mass to the sea (dilution, not mass) | update `fijos` and `fijos_notas` with the DGA source, then (a). The mass to the sea and the sea fields change. |
| **Sea** (beyond MAR) | new forcing days (HYCOM, SMOC, Open-Meteo), sea measurements | drift response (unit mass); measurements would be validation only | removal and mixing depth (`mar_deriva`, cited) | when the river ensemble changes, `ponderar.py` runs inside `--rehacer-bandas` (needs `data/mar/respuesta/`). New forcing or a longer window needs `scripts/mar/forzado.py` + `deriva.py` in `environment-mar.yml` (hours; ask when). The sea always reaches the last day of samples (AGENTS.md rule 14). |

## 3. After any model re-run

1. Inspect the log: mass discharged, mass to the sea per species (p05–p50–p95), predictive
   coverage (`dentro_con / n`, expected about 90 %), σ per series.
2. Compare with the previous published values. If any headline figure moves outside its previous
   range, **tell the user before opening the PR** and say why.
3. Commit together: `data/calibracion.json`, `data/mar/flujo_mar.npz`, `data/mar/campos.json`,
   `web/datos.json`. Also commit `data/experimentos/*` when a calibration produced them.
4. Run `pytest`, build the page, check the methodology (posterior and evidence), the summary map
   (all species, all views) and the sea panel.
5. The PR description lists the before → after table of headline figures.
6. Run `scripts/auditar_cifras.py --copias` (and `--modelo` after a recalibration). Every hand-written figure that
   comes from the model or the data becomes `{{id}}` (`calibration-pipeline.md` §2b).
