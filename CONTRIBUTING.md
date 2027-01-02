# Contributing to the SLIIT Gavel website

Welcome! This guide is for the developers building the site. Most of us are new to backend development and use AI assistants, so this guide focuses on doing that **safely**: the AI writes code fast, and you are responsible for every line that gets merged.

- Coding rules (stack, layout, conventions, Definition of Done, never-do list): **[AGENTS.md](AGENTS.md)**. Read it once fully; your AI tool reads it too.
- Product plan: [SLIIT-Gavel-Website-Plan.md](Documentation/Planning/SLIIT-Gavel-Website-Plan.md)
- Decisions already made: [Decision log](<Documentation/Planning/SLIIT-Gavel-Website-Decision log.md>)
- Open questions: [TODO](Documentation/Planning/SLIIT-Gavel-Website-TODO.md)

## 1. Setup

Install Docker Desktop, Node.js 26 LTS and Git, then follow the [README](README.md):

```powershell
git clone https://github.com/dilni2004/SLIIT-Gavel.git
cd SLIIT-Gavel
git switch dev
docker compose up --build
```

Open http://localhost:5173. You should see **"API and database are up"**. If you don't, check `docker compose logs api` and the README (a port clash can be fixed by copying `.env.example` to `.env` and changing the port).

Recommended editor: VS Code with the **oxc** (oxlint) extension. TypeScript support is built in. Turn on format-on-save.

## 2. Picking up work

1. Take a Jira issue (`GV-<number>`) and move it to *In Progress*. Unclear requirements? Ask in the issue before coding, not after.
2. Read the plan section and decision log entries it refers to.
3. Create your branch from the latest `dev`.

## 3. Branching

```
<type>/<your-name>/GV-<number>-<short-description>   →  PR into dev  →  (release PR) dev → main
```

- Branch names: `<type>/<your-name>/GV-<number>-<short-description>`, e.g. `feature/dilni/GV-10-ai-docs`. No Jira card? Use `<type>/<your-name>/<short-description>`, e.g. `chore/dilni/branch-cleanup`. `<type>` is `feature`, `fix`, `chore`, `docs`, `refactor`, `test` or `ci`. Full rule: [AGENTS.md](AGENTS.md#branch-names).
- Only `main` and `dev` live long. Delete your branch after it is merged.
- AI agents must ask you before creating a branch, and you choose its name.
- `main` is what gets deployed. `dev` is the integration branch. **Nobody pushes directly to either**; everything goes through a pull request.
- Keep branches short-lived (a few days). Big feature? Split it into several PRs.

```powershell
git switch dev
git pull
git switch -c feature/<your-name>/GV-<number>-<short-description>
```

Keep your branch current while you work:

```powershell
git fetch origin
git merge origin/dev     # fix any conflicts, run the checks again
```

## 4. Commits

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <what changed, in the imperative> (GV-<number>)
```

| Type | Use for |
|---|---|
| `feat` | New user-facing behaviour |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `test` | Tests only |
| `refactor` | Code change with no behaviour change |
| `chore` | Tooling, CI, dependencies |

Examples: `feat: add payment slip upload (GV-21)`, `fix: reject attendance outside the meeting window (GV-34)`.

Small commits that each build are better than one giant commit. Never commit `.env`, secrets or real student data.

## 5. Pull requests

### Before opening

Run the same checks CI runs, for the part you changed:

```powershell
cd api; npm run lint; npm run typecheck; npm test; cd ..
cd web; npm run lint; npm run typecheck; npm test; npm run build; cd ..
```

### Opening

- Base branch: **`dev`**. Title: `GV-<number>: <summary>`.
- Fill in the PR template: what and why, how you tested (screenshots for UI, at desktop **and** mobile widths), and the Definition of Done checklist.
- **Say which parts were AI-generated**, so the reviewer knows where to look hardest.

### Checklist (from the Definition of Done)

- [ ] Backend checks the permission (with scope) for every new endpoint, with tests for allowed **and** denied users
- [ ] Configurable values are in the settings registry, not constants
- [ ] Every write records an audit log entry
- [ ] Super Admin can manage the new entities/settings in the Control Center
- [ ] Zod request/response schemas written for every new endpoint
- [ ] New migration (not an edited old one), with a working `Down`
- [ ] Works at 360 px, 768 px and 1280 px
- [ ] Knowledge base / decision log / AGENTS.md updated if anything changed
- [ ] CI is green

### Review and merge

- Every PR needs **1 approval** and **green CI** (enforced by branch protection).
- Reviewers: answer within a day if you can. Leave specific comments; "nit:" for optional ones.
- Authors: reply to every comment (fix it or explain). Don't merge your own PR without an approval.
- After merging, delete the branch and move the Jira issue to *Done*.

## 6. Reviewing AI-generated code

AI tools produce code that *looks* right. These are the checks that catch what it gets wrong. Apply them to your own AI-assisted code **before** opening the PR, and as a reviewer.

1. **Read every line.** If you can't explain what a line does, ask the AI to explain it, look it up, or remove it. "The AI wrote it" is never an answer in review.
2. **Run it.** Run the tests and click through the feature locally. Don't trust "this should work".
3. **Authorization.** Does every new endpoint check the session *and* the permission in the backend? Is there a test proving a user *without* the permission gets 403? Can someone approve their own record?
4. **SQL.** Only parameters, never string-built queries. Does a new query filter out soft-deleted rows? Could it return another user's data?
5. **Errors.** No swallowed errors (empty `catch {}`, promises that aren't awaited), errors thrown with context, no internal details sent to the client.
6. **Hard-coded values.** Fees, periods, limits, email text belong in settings or templates.
7. **Invented things.** AI often invents functions, packages, config options or product rules. Check that imported packages are real and free, that called functions exist, and that the behaviour matches the plan/decision log.
8. **Tests that test nothing.** Check that tests actually assert the behaviour, and that they'd fail if the code were wrong (break it on purpose once).
9. **Scope creep.** Reject unrelated rewrites, renamed files, or "improvements" nobody asked for. Smaller diffs get better reviews.
10. **Secrets and personal data.** Nothing sensitive in code, logs, test fixtures or screenshots.

Tips for prompting: point the AI at the Jira issue, the plan section and an existing file to copy ("follow the pattern in `src/modules/membership`"). Ask it to write the tests first or alongside. Ask "what could go wrong with this?" before accepting.

## 7. How to…

Some of the platform pieces below arrive during Phase 0. Until then, the steps show the intended pattern. **The first person to build each piece updates this section and AGENTS.md with the real commands.**

### …add a backend module
1. Create `api/src/modules/<module>/` with `routes.ts`, `service.ts`, `store.ts`, `schema.ts` and tests, copying the layout of the reference module.
2. Define its tables in `schema.ts` and generate a migration (below).
3. Register its routes in `api/src/platform/http/app.ts` under `/api/v1/<module>`.
4. Add a matching `web/src/features/<module>/` folder.
5. Other modules talk to it through an interface or domain event, never its tables.

### …add a database migration
1. Change the module's Drizzle schema (`schema.ts`). Follow the table conventions in AGENTS.md (UUID `id`, `created_at`, `updated_at`, `created_by`, `deleted_at`).
2. In `api/`, run `npx drizzle-kit generate --name <what_changes>`. **Read the generated SQL** in `api/db/migrations/` before committing it.
3. Apply locally: `npx drizzle-kit migrate` (uses `DATABASE_URL`). drizzle-kit doesn't write "down" migrations; to undo a change, write a new migration.
4. Never edit a migration after it's merged; write a new one.

### …add a permission
1. Pick a name `<area>.<action>` (e.g. `payment.verify`) and the scopes it supports (`self`, `assigned`, `all`).
2. Register it with a description so it appears in the Control Center permissions editor.
3. Check it in the **service** for every endpoint that needs it.
4. Add default grants (team/tier) through a migration or seed, matching the access matrix in plan §3.4.
5. Write tests: allowed user succeeds, user without it gets 403, wrong scope gets 403.

### …add a setting
1. Register a key `<module>.<name>` (e.g. `membership.grace_days`) with type, default, validation and a description.
2. Read it through the settings service at the point of use (not cached in a global).
3. It then appears automatically in the Control Center settings screen; check it there.

### …add a Control Center screen
1. Add it under `web/src/features/control/`, using the shared table/form components.
2. Show it in the menu only when the user has the matching permission (from `/me/permissions`); the API still enforces it.
3. Every change made from the screen must create an audit log entry (check it on the Audit log screen).
4. Check it at desktop and mobile widths.

## 8. Getting help

- Stuck for more than an hour? Ask in the team chat with what you tried, the error, and the branch name.
- Product question (how should X behave)? Ask in the Jira issue so the answer is recorded, then add it to the decision log.
- Found a mistake in these docs? Fix it in a PR. These files are only useful if they stay true.
