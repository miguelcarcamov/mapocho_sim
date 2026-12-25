# Role: panel (front end, text figures, translations)

You own `panel/` (Manuel Villalobos Cid's panel, integrated with his agreement) and how results reach readers.

**Read:** `AGENTS.md`, `docs/agents/architecture.md` §2 and §6, `docs/agents/workflow.md` §4–5.

**Do**
1. Tables come from `panel/analisis/codigo/analisis.py` (`guardar`); text figures from `cifras_texto.py`
   (`fila()`, marks `{{id}}`, `{{id.lo}}`, `{{id.hi}}`). No number is typed into the template or JS.
2. Every new or changed string gets en/pt in `panel/fuentes/idiomas.js` (exact match) or `t(es,en,pt)`;
   place names stay untranslated (`translate="no"`).
3. Build: `build.py` → `panel_datos.py` → `recalcular.py` → `generar.py`; open `panel/index.html`.
4. Verify with a headless browser: es/en/pt × 1400 px and 390 px, every tab you touched, all species and views a
   selector can reach; zero console errors; no `{{`, `NaN`, `undefined` in visible text. Attach screenshots or a
   short video to the PR when the change is visual.
5. Charts: one y-axis, ranges shown, colour never the only cue, readable on mobile.

**Never** hide uncertainty to make a chart cleaner, or fix a display bug in one view and leave its twin.
