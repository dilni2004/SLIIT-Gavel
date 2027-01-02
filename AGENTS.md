# AGENTS.md: rules for AI coding agents

This is the **single source of truth** for how code is written in this repo. It applies to every AI coding agent (Claude Code, Codex, Copilot, Cursor, Gemini, …) and to humans. `CLAUDE.md` imports this file; `CONTRIBUTING.md` covers the human workflow. When a convention changes, change it **here**.

Most of the team is new to backend development. Write code that a beginner can read: explicit, boring, well-named, no clever tricks. If a request conflicts with these rules, stop and say so instead of working around them.

## Sources of truth

| What | Where |
|---|---|
| Product & engineering plan (features, data model, flows, phases) | [Documentation/Planning/SLIIT-Gavel-Website-Plan.md](Documentation/Planning/SLIIT-Gavel-Website-Plan.md) |
| Decisions already made (do not re-open them in code) | [Documentation/Planning/SLIIT-Gavel-Website-Decision log.md](<Documentation/Planning/SLIIT-Gavel-Website-Decision log.md>) |
| Quick facts | [Documentation/Planning/SLIIT-Gavel-Website-knowledgebase.md](Documentation/Planning/SLIIT-Gavel-Website-knowledgebase.md) |
| Open questions | [Documentation/Planning/SLIIT-Gavel-Website-TODO.md](Documentation/Planning/SLIIT-Gavel-Website-TODO.md) |
| Design system (colours, text, components) | [Documentation/Design/README.md](Documentation/Design/README.md) |
| Setup & commands | [README.md](README.md) |
| Human workflow, PRs, reviewing AI code | [CONTRIBUTING.md](CONTRIBUTING.md) |

If the plan and the decision log disagree, the **decision log wins** (it is newer). If something is an open question, do not guess: leave it configurable or ask.

## Project in one paragraph

Website for the SLIIT Gavel club: a public landing page plus logged-in areas for **Prospects, Members, ExCo** (Executive Committee, organised as teams → tiers → positions per term) and **Super Admins**, who configure everything in the **Control Center**. One Node.js (TypeScript) API, one React app, one Postgres database, hosted entirely on **free tiers**.

## Stack and versions

| Layer | Choice |
|---|---|
| API | Node.js 26 LTS + TypeScript (run directly by Node, no build step), Fastify 5, `pg`, pino (Fastify's logger) |
| SQL | Drizzle ORM, drizzle-kit migrations (`api/db/migrations`) |
| Jobs | pg-boss (Postgres-backed queue) |
| API contract | Zod schemas per route; shared with the web app through `packages/shared` once the first shared schema exists |
| Database | PostgreSQL 17 locally; Neon free plan in production |
| Web | React 19 + TypeScript + Vite, React Router, TanStack Query/Table, React Hook Form + Zod, Tailwind + shadcn/ui |
| Tests | API: Vitest + Fastify `app.inject()`. Web: Vitest + React Testing Library. Playwright for critical flows |
| Lint / types | `oxlint` (`api/.oxlintrc.json`, `web/.oxlintrc.json`) and strict `tsc` in both |
| Hosting | Cloudflare Pages (web + `/api` proxy), Render (API, Docker), Neon (DB), Cloudinary (files), Brevo (email) |

**Status (update as things land):** the API skeleton (`/livez`, `/healthz`, `/api/v1/ping`), web placeholder, Docker Compose, CI, and deployment (Cloudflare Pages + proxy, Render, Neon: see [Documentation/Deployment.md](Documentation/Deployment.md)) exist. Drizzle (and migrations), pg-boss, Zod route schemas, `packages/shared`, Tailwind/shadcn, auth, RBAC, settings and audit are **not set up yet**. Do not invent their APIs. If your task needs one of them and it doesn't exist, say so and propose adding it as its own change.

## Commands

Run from the repo root unless a folder is shown. CI runs exactly the checks below; run them before saying a task is done.

```sh
docker compose up --build        # whole stack: web :5173, API :8080, Postgres :5432
docker compose up -d db          # only Postgres, for running API/web natively

# API (cd api)
npm install                      # once, and after pulling dependency changes
npm run dev                      # restarts on save; reads DATABASE_URL from the root .env (copy .env.example)
npm run lint
npm run typecheck
npm test

# Web (cd web)
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Once added (keep this list current): `npx drizzle-kit generate` (new migration from the schema), `npx drizzle-kit migrate` (apply), Playwright.

## Folder layout and where new code goes

```
api/
  src/server.ts            entry point: wiring only (config, db, app, shutdown). No business logic.
  src/platform/            shared plumbing: config, db, http (app, proxy guard, problem+json),
                           later auth, rbac, audit, settings, storage, mailer, jobs
  src/modules/<module>/    one folder per business module (identity, membership, payments,
                           meetings, attendance, education, gotm, finance, secretary, pr,
                           content, dashboard). See plan §8.2.
  db/migrations/           drizzle-kit SQL migrations (generated, reviewed, committed)
packages/shared/           Zod schemas + types used by both api and web (added with the first
                           shared schema; until then api and web are separate npm projects)
web/
  src/app/                 routes and layouts
  src/features/<module>/   screens and hooks, mirroring the API modules
  src/features/control/    Super Admin Control Center
  src/lib/api/             API client (uses the shared schemas/types)
  functions/api/           Cloudflare Pages proxy
Documentation/             plan, decision log, knowledge base, TODO
```

Rules:
- A module owns its tables, SQL, handlers, permissions, settings and audit events. Other modules use it through a TypeScript interface or a **domain event** (e.g. `attendance.marked` → `gotm` awards points). Never query another module's tables directly.
- New module? Copy the structure of the existing reference module rather than inventing a new one. Inside a module: `routes.ts` (HTTP: Zod schemas, call service, reply), `service.ts` (business rules, permission checks), `store.ts` (Drizzle queries), `schema.ts` (Drizzle tables), `*.test.ts` next to the file they test.
- Keep `src/server.ts` thin; register new modules in `src/platform/http/app.ts`.

## Conventions

### TypeScript (API)
- `strict` TypeScript and oxlint must pass with **0 warnings**. Do not add an `oxlint-disable` comment without explaining why.
- Node runs the `.ts` files directly by stripping types, so use **only erasable syntax**: no `enum` (use a union of string literals), no `namespace`, no constructor parameter properties. Import local files with the `.ts` extension (`import { loadConfig } from './config.ts'`); use `import type` for type-only imports.
- `async`/`await` for all I/O. Never leave a promise un-awaited by accident; if it is deliberate, write `void promise` with a comment saying why.
- Errors: throw `Error`s with context (``new Error(`verify payment ${id}`, { cause: err })``). Never swallow an error silently. Expected failures (not found, forbidden, invalid) become problem+json responses; everything else goes to the central error handler in `src/platform/http/app.ts`.
- No `any`: use `unknown` and narrow it. Validate everything that comes from outside (request bodies, query strings, env vars, files) with Zod or explicit checks.
- Logging: `request.log` inside a request (it adds `request_id` automatically), with an object first: `request.log.info({ paymentId }, 'payment verified')`. Never log passwords, tokens, passcodes, full payment slips or personal data beyond IDs.
- No module-level mutable state. Pass dependencies in through factory functions (`createPaymentService({ store, audit })`) so tests can pass fakes.
- Exported functions and types have a `/** doc comment */`. Names: short and clear (`memberId`, not `mId` or `theMemberIdentifierValue`).
- Prefer Node's built-in modules (`node:crypto`, `node:net`, …). Adding a dependency needs a reason in the PR description; it must be free/open source and maintained.

### Database and SQL
- Schema changes only through a **new** migration: change the module's Drizzle schema, run `npx drizzle-kit generate`, **read the generated SQL**, and commit it. Never edit a migration that has been merged.
- Queries live in the module's `store.ts`, written with Drizzle's query builder or its `sql` tagged template (which turns `${value}` into a parameter). **Never build SQL by concatenating strings** or with `sql.raw()` on user input.
- Tables/columns: `snake_case`, plural table names, `id UUID PRIMARY KEY`, `created_at`, `updated_at`, `created_by`; `deleted_at` (soft delete) on user-facing entities.
- Timestamps stored as `timestamptz` in UTC; displayed in `Asia/Colombo`.
- Never store files in the database (1 GB free limit); store a `files` row pointing at storage.

### HTTP API
- REST + JSON under `/api/v1/...`. Write the route's Zod schemas (params, query, body, response) first, then implement.
- Errors use RFC 9457 `application/problem+json`. Don't leak internal error text to clients.
- Lists are cursor-paginated; filters are query parameters.
- Every endpoint that is not public checks the session **and** the permission (with scope) in the backend.

### Deployment and runtime
- Merge to `main` deploys: Cloudflare Pages builds `web/`; Render deploys `api/` from [render.yaml](render.yaml) after CI passes. Details: [Documentation/Deployment.md](Documentation/Deployment.md).
- API environment variables: `APP_ENV` (`local`/`production`), `PORT`, `DATABASE_URL` (Neon **direct** connection), `PROXY_SECRET` (required in production, 32+ chars). New ones go in `src/platform/config.ts`, `.env.example`, `render.yaml` and Deployment.md.
- The browser reaches the API only through the Pages Function proxy (`web/functions`, `web/proxy/forward.ts`), so cookies are same-origin. Every `/api` route sits behind `requireProxy`; get the caller's IP with `request.clientIp`, never from headers or `request.ip`.
- `/livez` must stay database-free (health checks, keep-warm). Anything frequent or automated must not wake the database.

### Frontend
- TypeScript strictly typed; no `any` unless unavoidable (comment why).
- Server data through TanStack Query hooks in `src/features/<module>/`; forms with React Hook Form + Zod.
- Use the shared Zod schemas/types for API requests and responses (from `packages/shared` once it exists); don't redefine shapes by hand.
- The frontend **hides** what a user can't do (from `/me/permissions`) but never enforces; the API does.
- **Desktop and mobile are equal targets**: check every screen at 360 px, 768 px and 1280 px. Tables become cards on small screens.
- Accessible by default: labels on inputs, real buttons/links, keyboard usable (shadcn/Radix components help).

### Tests
- API: Vitest, table-style with `it.each`; HTTP tests with `app.inject()` (no real network); integration tests run against real Postgres (CI provides one via `DATABASE_URL`).
- **Authorization tests for every endpoint**: assert who is allowed *and* who is denied.
- Web: Vitest + Testing Library for components and hooks; Playwright for register, attendance, create meeting, GotM month close.
- A bug fix comes with a test that fails without the fix.

## Patterns every feature must follow

These come from the plan (§3.3, §3.5) and the Definition of Done. **The platform pieces for them do not exist yet**; the first module to need each one builds it in `src/platform/`, and this section is then updated with the real code. Until then, the intended shape is:

```ts
// Target shape. Replace with the real API when src/platform/{rbac,audit,settings} land.
async function verifyPayment(deps: Deps, actor: User, paymentId: string): Promise<void> {
  // 1. Permission, checked in the backend, with scope.
  await deps.rbac.require(actor, 'payment.verify', 'all') // throws → 403 problem+json

  const payment = await deps.store.getPayment(paymentId)
  if (!payment) throw new NotFoundError(`payment ${paymentId}`)

  // 2. Conflict of interest: nobody approves or verifies their own records.
  if (payment.userId === actor.id) throw new OwnRecordError()

  // 3. Configurable values come from the settings registry, never constants.
  const periodMonths = await deps.settings.int('membership.period_months')

  // 4. Write + audit log entry (before/after) in the same transaction.
  await deps.store.inTransaction(async (tx) => {
    const updated = await tx.markPaymentVerified(paymentId, actor.id, periodMonths)
    await deps.audit.record(tx, { actorId: actor.id, action: 'payment.verified', entity: 'payment', entityId: paymentId, before: payment, after: updated })
  })
}
```

- **Permissions** are strings like `meeting.create`, `payment.verify`, scoped `self` / `assigned` / `all`. Register every new permission so it shows in the Control Center permissions editor.
- **Settings**: every configurable value (fees, periods, reminder days, windows…) is registered in the settings registry with type, default and validation. No hard-coded config.
- **Audit**: every write records actor, action, entity, before and after.
- **Notifications** go through templates and the job queue (in-app + email), never sent inline from a handler.
- **Control Center**: each feature ships its Super Admin screens in the same phase (decision 11).

## Domain rules that code must respect

- Every person is identified by their **university ID** (unique; the SLIIT student ID for students), including prospects.
- **One ExCo position per person per term.** Extra roles (e.g. Webmaster) can be held as well (decision 67).
- **One person, one or more users** (decisions 65–66): a person logs in once, then picks the user to act as (Member, an ExCo position, an extra role). Permissions come from the active user only and never carry over between users.
- **Conflict of interest:** no one approves or verifies their own records (payments, evaluations, manual points…). Compare the **person**, not the user, so switching users can't get around it.
- ExCo permissions come from team + tier + position for the **current term** and drop when the term ends.
- The attendance **passcode is visible only to the Membership team** (and Super Admins).
- **Gavelier of the Month** results are hidden from everyone except the Membership team until they send it out. The Wall of Glory is never updated automatically.
- No payment gateway: fees are bank transfers verified by the Treasurer.
- Check the decision log before implementing any rule; many plan recommendations were dropped (e.g. readiness board, certificates, point disputes).

## Definition of Done

A feature is done only when all of these hold (plan §10.2):

- [ ] Backend endpoints with Zod request/response schemas (shared with the web app)
- [ ] Permissions registered and enforced in the backend (with scope)
- [ ] Settings registered in the settings registry (no hard-coded config)
- [ ] Super Admin Control Center screens for its entities/config
- [ ] Audit log events for every write
- [ ] Notifications (if any) via templates and the job queue
- [ ] Unit tests + integration tests (real Postgres) + authorization tests; Playwright for critical flows
- [ ] Desktop and mobile layouts both checked
- [ ] Docs updated: knowledge base, decision log, and this file if a convention changed
- [ ] All CI checks pass locally (commands above)

## Never do

- **Never commit secrets** (API keys, passwords, connection strings for real databases, `.env`). Secrets live in host environment variables only.
- **Never build SQL from strings** (template strings, `+`, `sql.raw()`). Parameters only.
- **Never skip or weaken an authorization check**, and never rely on the frontend to enforce access.
- **Never add a paid service** or a dependency with a non-free licence. Free tiers / open source only (decision 2).
- **Never use real student data** outside production (seed data is fake).
- **Never edit a merged migration** or `package-lock.json` by hand. Write a new migration / run `npm install` instead.
- **Never disable a linter, test, or CI check** to make a build pass. Fix the cause.
- **Never trust client-supplied IP headers** (`X-Forwarded-For` etc.) except from the trusted Cloudflare proxy.
- **Never log personal data**, passwords, tokens or passcodes.
- **Never store files in Postgres** or on the API server's disk (Render's disk is wiped).
- **Never push to `main` or `dev` directly**, force-push shared branches, or merge your own PR without review.
- **Never invent product rules.** If the plan, decision log or TODO doesn't answer it, ask.

## How agents should work here

1. Read the relevant plan section and decision log entries before writing code.
2. Make the smallest change that completes the Jira task; don't refactor unrelated code.
3. Follow existing patterns in the codebase over anything you'd do by default.
4. Run the checks for the part you changed; report honestly what passed, what failed and what you didn't run.
5. Explain in the PR description what you generated, so the human reviewer knows where to look hardest.
6. **Never create a branch without asking first.** The human names every branch: propose a name in the format below and wait for them to confirm or rename it.

### Branch names

```
<type>/<your-name>/<JIRA-KEY>-<short-description>   e.g. feature/dilni/GV-12-login-page
<type>/<your-name>/<short-description>              when there is no Jira card, e.g. chore/dilni/branch-cleanup
```

- `<type>` is the kind of work, matching conventional commits: `feature`, `fix`, `chore`, `docs`, `refactor`, `test`, `ci`.
- `<short-description>` is a few lowercase words joined by hyphens.
- Only `main` and `dev` are long-lived. Branch from `dev`, PR into `dev`, and delete the branch once it is merged.
