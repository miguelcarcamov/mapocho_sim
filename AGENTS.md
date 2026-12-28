# AGENTS.md: instructions for AI agents working on `mapocho_sim` (riosim)

This file is the single source of truth for agents (Claude Code, opencode, Cursor, Codex, ...).
Tool-specific files (`CLAUDE.md`, `.claude/agents/`, `.opencode/agents/`, `.cursor/rules/`) only
point here and to `docs/agents/`. If they disagree with this file, this file wins. Fix the other
file in the same PR.

## 1. What this project is

A reproducible model and public web panel of the **Los Bronces spill (Nov–Dec 2026)**. Acidic
leach solution (PLS) and neutralized water reached the San Francisco creek and then flowed down the
Mapocho and Maipo rivers to the Pacific at Llolleo, about 217 km.

- Authors and maintainers: Miguel Cárcamo Vásquez and Manuel Villalobos Cid (DIINF, USACH).
- Public page: https://miguelcarcamov.github.io/mapocho_sim/. It is rebuilt and **published on every
  push to `master`**.
- Code license: GPL-3.0-or-later. Data under `data/` keeps the license of its source (see README).
- Human-facing language: **Spanish**. The panel is in es/en/pt. Code identifiers, commit messages,
  issues and PRs are in Spanish. Reply to the user in the language they write in.

Read next, as the task needs:

| File | When |
|---|---|
| `docs/agents/architecture.md` | before touching code or data: modules, data flow, pipeline, invariants |
| `docs/agents/data-updates.md` | when new measurements arrive, or data change in any river reach |
| `docs/agents/science.md` | before touching the model, calibration, uncertainty, chemistry, the sea or inverse problems |
| `docs/agents/calibration-pipeline.md` | before any calibration, fit, band rebuild or inverse run: the stages P1–P8, their order, what triggers what, experiment naming |
| `docs/agents/workflow.md` | issues, bugs, features, prioritisation (knapsack), branches, PRs, forks |
| `docs/agents/roles/*.md` | the role you were given in a multi-agent setup |
| `docs/publicar.md` | versions, releases, PyPI and Zenodo (Spanish) |

Multi-agent layout. Every tool file is a thin pointer to the role files:

| Tool | Project rules | Role agents |
|---|---|---|
| Claude Code | `CLAUDE.md` (imports this file) | `.claude/agents/<role>.md` |
| opencode | this file | `.opencode/agents/<role>.md` (`coordinator` is primary; the rest are sub-agents) |
| Cursor | this file + `.cursor/rules/project.mdc` | `.cursor/rules/<role>.mdc` (scoped by globs or description) |

Roles: `coordinator`, `data-ingest`, `modeler`, `sea`, `panel`, `science-reviewer`, `qa-reviewer`.
To add a role, write `docs/agents/roles/<role>.md` and the three pointer files.

## 2. Hard rules (never break these)

1. **Never push to `master` and never merge PRs.** A push to `master` publishes the site. Work on
   a branch, open a PR **against `master`**, and let a maintainer review and merge. Never
   stack PRs on feature branches: they have been merged into dead branches before.
2. **Ask, don't assume.** See §3. When in doubt, stop and ask the user one precise question.
3. **Every bug the user reports gets a GitHub issue first.** The PR that fixes it says
   `Closes #N`. Test every view the bug can affect, not only the one reported.
4. **No hand-written numbers in the page.** Every figure in the text comes from data through
   `panel/analisis/cifras_texto.py` (`{{id}}`, `{{id.lo}}`, `{{id:decimals}}`). Every figure
   comes with its error or range. Tables come from `panel/analisis/codigo/analisis.py`.
5. **Citations must be verified.** Take metadata from Crossref and read the claim in the actual
   text (PDF, open-access page or OpenAlex abstract). If you cannot read the source, do not cite it,
   or cite only what its title states. Never invent DOIs, volumes, pages or author initials. Each
   PR lists what was read for every new citation.
6. **Full datasets only.** Never subsample, channel-average or truncate data to make a run fit.
   Fix memory or time in code.
7. **One heavy job at a time on the user's machine.** Calibrations, `--rehacer-bandas` and sea
   drift each take minutes to hours. Chain them; never run two at once. Ask before starting one
   longer than about 10 min.
8. **Simulation changes go in two places:** `riosim/red.py` (Python and numba) and
   `web/riosim.js` (browser), with the parity test `tests/test_js.py`.
9. **Heavy or optional dependencies stay out of `environment.yml`.** This covers playwright,
   OpenDrift, cartopy and PHREEQC. Sea tools go in `environment-mar.yml`; download tools go in
   the `descarga` group of `pyproject.toml`.
10. **Third-party work without a license is not reused.** `jaossandon/geociencias-sig` has no
    license: ideas may be discussed and cited, but its code, data or figures are never copied.
    "Bomba Alvarez" in `panel/analisis/data/red_adicional.json` is a canal name, not that author.
11. **Privacy.** Never put the users' personal data in external requests. Use a generic
    User-Agent such as `riosim (investigacion)`.
12. **Do not overwrite the published calibration by accident.** `data/calibracion.json` is the
    nautilus calibration (currently experiment E4). `scripts/calibrar.py` without
    `--rehacer-bandas` refuses to overwrite it; keep it that way.
13. **Translations.** Every new or changed Spanish string in the panel needs en/pt in
    `panel/fuentes/idiomas.js` (exact-string dictionary), or `t(es,en,pt)` in JS. Never translate
    place names (Yerba Loca, San Francisco, Los Almendros, ...).
14. **The sea always reaches the last day of samples.** Whenever P2 or P6 changes, P7 runs again with
    ocean forcing up to that day. Ask only when to run it, not whether (rule 7). New data follow
    `docs/agents/calibration-pipeline.md` §2d: check whether the P2 likelihood changed, then whether the
    source function still holds, before proposing a full P2.
15. **Releases are the maintainer's.** Agents may prepare a «versión X» PR with `scripts/version.py --escribir`,
    but never create or push tags, never create GitHub releases and never publish to PyPI. A tag publishes
    irreversibly (`docs/publicar.md`). The version is CalVer `AAAA.M.D.N` from `pyproject.toml`; never type it
    anywhere by hand.

## 3. Ask, don't assume

Stop and ask the user (one question, with the options and your recommendation) when:

- the request can be read in two ways that lead to different code, data or text;
- a scientific choice is not settled by data or a verified source. Examples: a prior range, a
  removal rate, which experiment becomes the reference, whether to recalibrate or only rebuild
  bands;
- data change the **time window** (new samples after the simulated end, `evento.json → horas`), a
  river reach's boundary conditions, or the observation operator;
- you would start a heavy job, download large data, create GitHub labels or milestones, close
  issues by hand, or touch someone else's branch or fork;
- a source's license or provenance is unclear;
- results contradict a published figure by more than its stated range;
- you are about to delete, rewrite history, or overwrite data you did not generate.

Do **not** ask about things you can check: read the code, run the tests, read `git log`, or query
GitHub. When you ask, end your message with the question in its own paragraph.

## 4. Environment and commands

Python 3.12. Two equivalent setups: `uv` (`pyproject.toml` + `uv.lock`) or conda/micromamba
(`environment.yml`). Node.js is needed for the JS parity tests.

```bash
uv sync --group dev --group panel --group calibracion      # or: micromamba activate mapocho_sim
uv run --group dev pytest                                   # whole suite, about 2 min; must pass before any PR
# the page, as CI builds it (.github/workflows/pagina.yml):
uv run python scripts/build.py                              # -> web/datos.json (deterministic)
uv run python scripts/panel_datos.py                        # simulator engine for the panel
(cd panel/analisis && uv run --group panel python -X utf8 recalcular.py)   # panel tables and text figures
(cd panel && uv run python generar.py)                      # -> panel/index.html (open it locally)
# model, local only, heavy (ask first):
uv run --group calibracion python scripts/calibrar_nautilus.py   # full calibration (E4 objective by default), hours
uv run python scripts/calibrar.py --rehacer-bandas          # same parameters, current code and data, about 17 min
```

On the maintainer's machine without uv:
`PYTHONNOUSERSITE=1 ~/.local/share/micromamba/envs/mapocho_sim/bin/python ...`.
Set `RIOSIM_NUCLEOS=<n>` to parallelise.

Before opening a PR, run `pytest`, build the page locally, and look at the changed views in a
browser in es/en/pt, desktop and mobile width. Report any console errors.

## 5. Definition of done (any PR)

- [ ] A branch from up-to-date `origin/master`; the PR targets `master`; the description says what,
  why, how it was verified, and `Closes #N` where it applies.
- [ ] `pytest` passes. New behaviour has a test, and a bug fix has a test that fails without it.
- [ ] Regenerated artefacts are committed when inputs changed (`data/calibracion.json`,
  `data/mar/campos.json`, `web/datos.json`). Their regeneration is reproducible.
- [ ] No hand-written figures. New strings are translated. Citations are verified (rule 5).
- [ ] The page is built and checked in the browser if the panel changed.
- [ ] Commit messages in Spanish, one-line summary (recent commits use the prefixes `add:`, `chg:`,
  `fix:`, `docs:`), plus whatever attribution lines your tool requires.
