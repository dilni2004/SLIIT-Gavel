# CLAUDE.md

All project rules live in **AGENTS.md** so every AI tool follows the same ones. It is imported here in full:

@AGENTS.md

## Claude Code specifics

These add to AGENTS.md; they never override it.

- **Plan before big changes.** For anything touching more than one module, a migration, permissions or the Control Center, use plan mode first and get the plan approved.
- **Read before writing.** Open the relevant plan section and decision log entries, and the nearest existing code to copy, before editing.
- **Shells.** Team machines are mostly Windows. Give commands for PowerShell when explaining setup, and note POSIX differences where they matter (CI runs on Ubuntu).
- **Git.** Don't commit, push or open PRs unless asked. Never commit to `main` or `dev`; work on a branch named as in AGENTS.md → "Branch names", and **always ask the user before creating a branch** (they choose the name). Use conventional commit messages (see CONTRIBUTING.md).
- **Verify, then report.** Run the checks from AGENTS.md for whatever you changed. Say exactly which passed, which failed and which you didn't run.
- **Keep docs in step.** If you change a convention, command or folder, update AGENTS.md (not this file) in the same change. If you make a product decision with the user, add it to the decision log.
- **Explain for beginners.** Most of the team is new to backend development. When you write non-obvious TypeScript or Node code, add a short comment on *why*, and mention the idea in your summary so the reviewer learns it.
- Personal, machine-specific settings go in `.claude/settings.local.json` (git-ignored), not in this file.
