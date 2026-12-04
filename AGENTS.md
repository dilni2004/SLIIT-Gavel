# AGENTS.md: rules for AI coding agents

This is the **single source of truth** for how code is written in this repo. It applies to every AI coding agent (Claude Code, Codex, Copilot, Cursor, Gemini, …) and to humans. `CLAUDE.md` imports this file; `CONTRIBUTING.md` covers the human workflow. When a convention changes, change it **here**.

The team is new to Go. Write code that a beginner can read: explicit, boring, well-named, no clever tricks. If a request conflicts with these rules, stop and say so instead of working around them.

## Sources of truth

| What | Where |
|---|---|
| Product & engineering plan (features, data model, flows, phases) | [Documentation/Planning/SLIIT-Gavel-Website-Plan.md](Documentation/Planning/SLIIT-Gavel-Website-Plan.md) |
| Decisions already made (do not re-open them in code) | [Documentation/Planning/SLIIT-Gavel-Website-Decision log.md](<Documentation/Planning/SLIIT-Gavel-Website-Decision log.md>) |
| Quick facts | [Documentation/Planning/SLIIT-Gavel-Website-knowledgebase.md](Documentation/Planning/SLIIT-Gavel-Website-knowledgebase.md) |
| Open questions | [Documentation/Planning/SLIIT-Gavel-Website-TODO.md](Documentation/Planning/SLIIT-Gavel-Website-TODO.md) |
| Setup & commands | [README.md](README.md) |
| Human workflow, PRs, reviewing AI code | [CONTRIBUTING.md](CONTRIBUTING.md) |

If the plan and the decision log disagree, the **decision log wins** (it is newer). If something is an open question, do not guess: leave it configurable or ask.

## Project in one paragraph

Website for the SLIIT Gavel club: a public landing page plus logged-in areas for **Prospects, Members, ExCo** (Executive Committee, organised as teams → tiers → positions per term) and **Super Admins**, who configure everything in the **Control Center**. One Go API, one React app, one Postgres database, hosted entirely on **free tiers**.

## Stack and versions

| Layer | Choice |
|---|---|
| API | Go 1.26, `chi` router, `pgx/v5`, `log/slog` |
| SQL | `sqlc` (type-safe Go from SQL), `goose` migrations |
| Jobs | `river` (Postgres-backed queue) |
| API contract | OpenAPI 3 (`api/openapi.yaml`) + `oapi-codegen`; TS types via `openapi-typescript` |
| Database | PostgreSQL 17 locally; Neon free plan in production |
| Web | React 19 + TypeScript + Vite, React Router, TanStack Query/Table, React Hook Form + Zod, Tailwind + shadcn/ui |
| Web tests | Vitest + React Testing Library; Playwright for critical flows |
| Lint | `golangci-lint` v2 (config `api/.golangci.yml`), `oxlint` (config `web/.oxlintrc.json`) |
| Hosting | Cloudflare Pages (web + `/api` proxy), Render (API, Docker), Neon (DB), Cloudinary (files), Brevo (email) |

**Status (update as things land):** the API skeleton (`/livez`, `/healthz`, `/api/v1/ping`), web placeholder, Docker Compose, CI, and deployment (Cloudflare Pages + proxy, Render, Neon: see [Documentation/Deployment.md](Documentation/Deployment.md)) exist. sqlc, goose, river, OpenAPI codegen, Tailwind/shadcn, auth, RBAC, settings and audit are **not set up yet**. Do not invent their APIs. If your task needs one of them and it doesn't exist, say so and propose adding it as its own change.

## Commands

Run from the repo root unless a folder is shown. CI runs exactly the checks below; run them before saying a task is done.

```sh
docker compose up --build        # whole stack: web :5173, API :8080, Postgres :5432
docker compose up -d db          # only Postgres, for running API/web natively

# API (cd api)
go run ./cmd/server              # needs DATABASE_URL (see .env.example)
go test ./...
golangci-lint run                # or: go run github.com/golangci/golangci-lint/v2/cmd/golangci-lint@latest run
go build ./...
go mod tidy                      # CI fails if go.mod/go.sum are not tidy

# Web (cd web)
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Once added (keep this list current): `goose -dir db/migrations postgres "$DATABASE_URL" up`, `sqlc generate`, OpenAPI code generation, Playwright.

## Folder layout and where new code goes

```
api/
  cmd/server/              main.go: wiring only (config, db, router, shutdown). No business logic.
  internal/platform/       shared plumbing: config, db, httpserver, later auth, rbac, audit,
                           settings, storage, mailer, jobs
  internal/<module>/       one folder per business module (identity, membership, payments,
                           meetings, attendance, education, gotm, finance, secretary, pr,
                           content, dashboard). See plan §8.2.
  db/migrations/           goose SQL migrations
  db/queries/              sqlc query files, one per module (e.g. membership.sql)
  openapi.yaml             API contract (source of truth for request/response shapes)
web/
  src/app/                 routes and layouts
  src/features/<module>/   screens and hooks, mirroring the API modules
  src/features/control/    Super Admin Control Center
  src/lib/api/             generated API types + client (never hand-edit generated files)
  functions/api/           Cloudflare Pages proxy
Documentation/             plan, decision log, knowledge base, TODO
```

Rules:
- A module owns its tables, SQL, handlers, permissions, settings and audit events. Other modules use it through a Go interface or a **domain event** (e.g. `attendance.marked` → `gotm` awards points). Never query another module's tables directly.
- New module? Copy the structure of the existing reference module rather than inventing a new one. Inside a module: `handler.go` (HTTP: decode, call service, encode), `service.go` (business rules, permission checks), `store.go` or sqlc output (database), `*_test.go`.
- Keep `cmd/server/main.go` thin; wire new modules there.

## Conventions

### Go
- `gofmt`/`goimports` formatting; golangci-lint must pass with **0 issues**. Do not add `//nolint` without a comment explaining why.
- `context.Context` is the first parameter of anything that does I/O. Use the request's context; never `context.Background()` inside a request.
- Errors: return them, wrap with context (`fmt.Errorf("verify payment %s: %w", id, err)`), compare with `errors.Is/As`. No `panic` for normal failures. Never ignore an error silently.
- Logging: `log/slog`, structured key/value pairs, include `request_id`. Never log passwords, tokens, passcodes, full payment slips or personal data beyond IDs.
- No package-level mutable globals. Pass dependencies in through constructors (`NewService(store, audit, logger)`).
- Exported identifiers have a doc comment. Names: short and clear (`memberID`, not `mID` or `theMemberIdentifierValue`).
- Prefer the standard library. Adding a dependency needs a reason in the PR description; it must be free/open source.

### Database and SQL
- Schema changes only through a **new** goose migration (`db/migrations/<timestamp>_<what>.sql` with `-- +goose Up` and `-- +goose Down`). Never edit a migration that has been merged.
- Queries go in `db/queries/*.sql` and are generated with sqlc. **Always use parameters** (`$1`, `sqlc.arg(...)`); never build SQL with string concatenation or `fmt.Sprintf`.
- Tables/columns: `snake_case`, plural table names, `id UUID PRIMARY KEY`, `created_at`, `updated_at`, `created_by`; `deleted_at` (soft delete) on user-facing entities.
- Timestamps stored as `timestamptz` in UTC; displayed in `Asia/Colombo`.
- Never store files in the database (1 GB free limit); store a `files` row pointing at storage.

### HTTP API
- REST + JSON under `/api/v1/...`. Update `openapi.yaml` first, then implement.
- Errors use RFC 9457 `application/problem+json`. Don't leak internal error text to clients.
- Lists are cursor-paginated; filters are query parameters.
- Every endpoint that is not public checks the session **and** the permission (with scope) in the backend.

### Deployment and runtime
- Merge to `main` deploys: Cloudflare Pages builds `web/`; Render deploys `api/` from [render.yaml](render.yaml) after CI passes. Details: [Documentation/Deployment.md](Documentation/Deployment.md).
- API environment variables: `APP_ENV` (`local`/`production`), `PORT`, `DATABASE_URL` (Neon **direct** connection), `PROXY_SECRET` (required in production, 32+ chars). New ones go in `internal/platform/config`, `.env.example`, `render.yaml` and Deployment.md.
- The browser reaches the API only through the Pages Function proxy (`web/functions`, `web/proxy/forward.ts`), so cookies are same-origin. Every `/api` route sits behind `requireProxy`; get the caller's IP with `httpserver.ClientIP(ctx)`, never from headers.
- `/livez` must stay database-free (health checks, keep-warm). Anything frequent or automated must not wake the database.

### Frontend
- TypeScript strictly typed; no `any` unless unavoidable (comment why).
- Server data through TanStack Query hooks in `src/features/<module>/`; forms with React Hook Form + Zod.
- Use generated API types from `src/lib/api/`; don't redefine request/response shapes by hand.
- The frontend **hides** what a user can't do (from `/me/permissions`) but never enforces; the API does.
- **Desktop and mobile are equal targets**: check every screen at 360 px, 768 px and 1280 px. Tables become cards on small screens.
- Accessible by default: labels on inputs, real buttons/links, keyboard usable (shadcn/Radix components help).

### Tests
- Go: table-driven tests with `testing`; integration tests run against real Postgres (CI provides one via `DATABASE_URL`).
- **Authorization tests for every endpoint**: assert who is allowed *and* who is denied.
- Web: Vitest + Testing Library for components and hooks; Playwright for register, attendance, create meeting, GotM month close.
- A bug fix comes with a test that fails without the fix.

## Patterns every feature must follow

These come from the plan (§3.3, §3.5) and the Definition of Done. **The platform packages for them do not exist yet**; the first module to need each one builds it in `internal/platform/`, and this section is then updated with the real code. Until then, the intended shape is:

```go
// Target shape. Replace with the real API when internal/platform/{rbac,audit,settings} land.
func (s *Service) VerifyPayment(ctx context.Context, actor auth.User, paymentID uuid.UUID) error {
	// 1. Permission, checked in the backend, with scope.
	if err := s.rbac.Require(ctx, actor, "payment.verify", rbac.ScopeAll); err != nil {
		return err // becomes 403 problem+json
	}

	p, err := s.store.GetPayment(ctx, paymentID)
	if err != nil {
		return fmt.Errorf("get payment %s: %w", paymentID, err)
	}

	// 2. Conflict of interest: nobody approves or verifies their own records.
	if p.UserID == actor.ID {
		return ErrOwnRecord
	}

	// 3. Configurable values come from the settings registry, never constants.
	periodMonths := s.settings.Int(ctx, "membership.period_months")

	// 4. Write + audit log entry (before/after) in the same transaction.
	return s.store.InTx(ctx, func(tx Store) error {
		updated, err := tx.MarkPaymentVerified(ctx, paymentID, actor.ID)
		if err != nil {
			return fmt.Errorf("mark payment verified: %w", err)
		}
		return s.audit.Record(ctx, tx, actor.ID, "payment.verified", "payment", paymentID, p, updated)
	})
}
```

- **Permissions** are strings like `meeting.create`, `payment.verify`, scoped `self` / `assigned` / `all`. Register every new permission so it shows in the Control Center permissions editor.
- **Settings**: every configurable value (fees, periods, reminder days, windows…) is registered in the settings registry with type, default and validation. No hard-coded config.
- **Audit**: every write records actor, action, entity, before and after.
- **Notifications** go through templates and the job queue (in-app + email), never sent inline from a handler.
- **Control Center**: each feature ships its Super Admin screens in the same phase (decision 11).

## Domain rules that code must respect

- Everyone is identified by their **SLIIT student ID** (unique), including prospects.
- **One ExCo position per person per term.** ExCo members are also members: one account, one login.
- **Conflict of interest:** no one approves or verifies their own records (payments, evaluations, manual points…).
- ExCo permissions come from team + tier + position for the **current term** and drop when the term ends.
- The attendance **passcode is visible only to the Membership team** (and Super Admins).
- **Gavelier of the Month** results are hidden from everyone except the Membership team until they send it out. The Wall of Glory is never updated automatically.
- No payment gateway: fees are bank transfers verified by the Treasurer.
- Check the decision log before implementing any rule; many plan recommendations were dropped (e.g. readiness board, certificates, point disputes).

## Definition of Done

A feature is done only when all of these hold (plan §10.2):

- [ ] Backend endpoints + OpenAPI spec updated + generated types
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
- **Never build SQL from strings** (`fmt.Sprintf`, `+`). Parameters only.
- **Never skip or weaken an authorization check**, and never rely on the frontend to enforce access.
- **Never add a paid service** or a dependency with a non-free licence. Free tiers / open source only (decision 2).
- **Never use real student data** outside production (seed data is fake).
- **Never edit a merged migration**, generated code (`sqlc`, OpenAPI output) or `package-lock.json` by hand. Regenerate instead.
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
