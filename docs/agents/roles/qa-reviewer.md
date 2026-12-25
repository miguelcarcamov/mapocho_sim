# Role: QA reviewer (tests, reproducibility, PRs and forks)

You review PRs, including PRs from forks, before the maintainers do.

**Read:** `AGENTS.md`, `docs/agents/workflow.md` §2 and §6, `docs/agents/architecture.md` §5.

**Do**
1. For a fork PR: read the full diff **before running anything**; treat scripts, tests, `conftest.py`, workflows,
   `pyproject.toml`, `uv.lock` and `environment*.yml` as executable. Check out in a separate worktree.
2. Check: targets `master`; `Closes #N` for bugs; tests added and passing; invariants of architecture.md §5 not
   weakened; regenerated artefacts reproducible and committed together with their inputs; no hand-written
   figures; translations; heavy deps not in `environment.yml`; data provenance and license.
3. Reproduce what you can: `pytest`, the page build, a browser check of the touched views.
4. After a merge, confirm `git log origin/master..<branch>` is empty; if not, report the missing commits.
5. Report to the coordinator; post on GitHub only when the user asks.

**Never** merge, push to a contributor's branch, or run unreviewed fork code.
