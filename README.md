# SLIIT Gavel Website

Website for SLIIT Gavel: a public landing page plus logged-in areas for prospects, members, ExCo and Super Admins.

- Plan: [Documentation/Planning/SLIIT-Gavel-Website-Plan.md](Documentation/Planning/SLIIT-Gavel-Website-Plan.md)
- Decision log: [Documentation/Planning/SLIIT-Gavel-Website-Decision log.md](<Documentation/Planning/SLIIT-Gavel-Website-Decision log.md>)
- Knowledge base: [Documentation/Planning/SLIIT-Gavel-Website-knowledgebase.md](Documentation/Planning/SLIIT-Gavel-Website-knowledgebase.md)
- **New here?** Read [CONTRIBUTING.md](CONTRIBUTING.md) (workflow) and [AGENTS.md](AGENTS.md) (coding rules, also read by AI tools)

## Repository layout

```
api/                 Go backend (chi, pgx). Entry point: api/cmd/server
  internal/platform/ Shared plumbing: config, db, HTTP server
  db/migrations/     goose SQL migrations (from the auth story onwards)
  db/queries/        sqlc SQL queries
web/                 React + TypeScript + Vite frontend
compose.yaml         Local stack: Postgres + API + web
.github/workflows/   CI
Documentation/       Plan, decision log, knowledge base
```

## Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | recent | Running the whole stack |
| [Go](https://go.dev/dl/) | 1.26+ | Working on the API outside Docker |
| [Node.js](https://nodejs.org/) | 22 LTS | Working on the web app outside Docker |
| [golangci-lint](https://golangci-lint.run/welcome/install/) | v2 | Linting Go locally (optional; CI runs it) |

## Run everything with Docker

```sh
docker compose up --build
```

| Service | URL |
|---|---|
| Web app | http://localhost:5173 |
| API health | http://localhost:8080/healthz (with DB check), http://localhost:8080/livez (process only) |
| Postgres | `postgres://gavel:gavel@localhost:5432/gavel` |

The web page shows "API and database are up" when all three are connected. Edits under `web/src` reload live. After changing Go code, run `docker compose up --build api`.

If a port is taken, copy `.env.example` to `.env` and change it.

Stop with `Ctrl+C`; `docker compose down -v` also wipes the local database.

## Run the API or web app directly (faster feedback)

Start only Postgres in Docker, then run the app you are working on natively:

```sh
docker compose up -d db
```

**API** (PowerShell):

```powershell
cd api
$env:DATABASE_URL = "postgres://gavel:gavel@localhost:5432/gavel?sslmode=disable"
go run ./cmd/server
```

**Web**:

```sh
cd web
npm install
npm run dev        # proxies /api and /healthz to http://localhost:8080
```

## Checks (the same ones CI runs)

```sh
# API
cd api
go test ./...
golangci-lint run
go build ./...

# Web
cd web
npm run lint
npm run typecheck
npm test
npm run build
```

## CI

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs on every pull request and on pushes to `main` and `dev`:

- **API**: `go mod tidy` check, golangci-lint, tests (with a Postgres service available), build
- **Web**: oxlint, TypeScript typecheck, Vitest, production build
- **Docker**: both images build

Dependabot ([.github/dependabot.yml](.github/dependabot.yml)) opens weekly dependency update PRs.

## Deployment

Merging to `main` deploys automatically: the web app to **Cloudflare Pages** (which also proxies `/api/*` to the API), the API to **Render** (after CI passes), using a **Neon** Postgres database. All free tiers. One-time setup, rollback and troubleshooting: [Documentation/Deployment.md](Documentation/Deployment.md).

## Branch protection (one-time GitHub setup, repo admin)

To meet "PRs need 1 approval and green CI to merge", in GitHub go to **Settings → Branches → Add branch ruleset** (or classic rule) for `main` and `dev`:

1. Require a pull request before merging, with **1 required approval**. Dismiss stale approvals on new commits.
2. Require status checks to pass: `API (lint, test, build)`, `Web (lint, typecheck, test, build)`, `Docker images build`. The checks appear in the list only after CI has run once.
3. Require branches to be up to date before merging.
4. Block force pushes and deletions.

## Workflow

Short-lived branches `feature/<your-name>/GV-<number>` off `dev`, conventional commit messages, PR into `dev` with one approval and green CI. Full details in [CONTRIBUTING.md](CONTRIBUTING.md); Definition of Done in [AGENTS.md](AGENTS.md#definition-of-done).
