# CLAUDE.md

@AGENTS.md

Claude Code specifics:

- Role sub-agents live in `.claude/agents/` and point to `docs/agents/roles/`. Use them only when the user asks
  for multi-agent work; otherwise follow the coordinator role yourself.
- Use `AskUserQuestion` for the questions required by AGENTS.md §3.
- Put long outputs (calibration logs, drift runs) in a durable folder, not RAM-backed `/tmp`.
