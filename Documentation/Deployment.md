# Deployment

How the site is hosted for free, and the one-time setup to connect the services. After setup, **merging to `main` deploys automatically**: no manual steps, no paid plans.

```
Browser ──► Cloudflare Pages: https://<project>.pages.dev
              │  static React app (free, unlimited)
              │  /api/* and /healthz ──► Pages Function proxy (web/functions, web/proxy)
              │        adds X-Proxy-Secret + X-Client-IP
              ▼
           Render free web service (Node API, Docker, Singapore) ──► Neon Postgres (Singapore)
cron-job.org ──► https://<service>.onrender.com/livez (keep-warm, active hours)
```

| Piece | Deploys when | Config in repo |
|---|---|---|
| Web (Cloudflare Pages) | Push to `main` (preview deploys for PR branches) | `web/` (build `npm run build`, output `dist`, functions in `web/functions`) |
| API (Render) | Push to `main` that changes `api/`, **after CI checks pass** | [render.yaml](../render.yaml), [api/Dockerfile](../api/Dockerfile) |
| Database (Neon) | Not deployed; it's a hosted database the API connects to | `DATABASE_URL` on Render |

**Why the proxy:** the browser only ever talks to the Pages domain, so API cookies are same-origin (first-party, no CORS). The API rejects `/api` requests that don't carry the shared `PROXY_SECRET`, so nobody can bypass the proxy or fake their IP by calling Render directly.

**Why `/livez` and `/healthz`:** `/livez` answers without touching the database, and is used by Render's health check and the keep-warm ping. `/healthz` also pings the database; using it for frequent pings would keep Neon awake 24/7 and use up the free 100 CU-hours/month.

## One-time setup

Create every account with the **club email**, not a personal one (TODO list), and add a second ExCo admin where the service allows it, so access survives the yearly handover. Write down which email owns which account in the knowledge base.

Do the steps in this order; each one needs a value from the previous one.

### 1. Neon (database)

1. Sign up at https://neon.com (free plan, no card).
2. Create a project `sliit-gavel`, Postgres 17, region **AWS Asia Pacific (Singapore)**.
3. Dashboard → **Connect** → turn **Connection pooling off** and copy the **direct** connection string. It looks like `postgresql://<user>:<password>@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`.
   *Why direct, not pooled:* the pooled endpoint runs PgBouncer in transaction mode, which drops session features (LISTEN/NOTIFY, session advisory locks, session settings) that job queues and migration tools can rely on. With a single small API instance (max 5 connections) we don't need the pooler, so we avoid those limits entirely (decisions 55 and 61).
4. Keep the string somewhere safe (a password manager). **Never commit it.**

### 2. Render (API)

1. Sign up at https://render.com with GitHub and give Render access to the `SLIIT-Gavel` repo.
2. **New → Blueprint**, pick the repo, branch `main`. Render reads [render.yaml](../render.yaml) and proposes the `sliit-gavel-api` service (free, Singapore).
3. When asked for `DATABASE_URL`, paste the Neon direct connection string. `PROXY_SECRET` is generated automatically.
4. Apply. The first deploy takes a few minutes. Then open `https://<service>.onrender.com/livez` and it should return `{"status":"ok"}`.
5. Service → **Environment** → reveal and copy `PROXY_SECRET` (needed for Cloudflare).
6. Check that `https://<service>.onrender.com/api/v1/ping` returns **403**. That proves direct calls are blocked.

### 3. Cloudflare Pages (web + proxy)

1. Sign up at https://dash.cloudflare.com.
2. **Workers & Pages → Create → Pages → Connect to Git**, pick the repo.
3. Build settings:

   | Setting | Value |
   |---|---|
   | Production branch | `main` |
   | Framework preset | Vite (or None) |
   | Root directory | `web` |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

4. **Environment variables → Production**:

   | Name | Value | Type |
   |---|---|---|
   | `NODE_VERSION` | `26` | Text |
   | `API_ORIGIN` | `https://<service>.onrender.com` | Text |
   | `PROXY_SECRET` | the value copied from Render | **Secret (encrypt)** |

   For **Preview** set only `NODE_VERSION`. Previews then build the frontend but show "API is offline"; that's intended until preview databases (Neon branches) are set up, so PR previews never touch production data.
5. Save and deploy. Open `https://<project>.pages.dev` and it should show **"API and database are up"** (the first load can take ~1 minute while Render wakes up).
6. Check `https://<project>.pages.dev/api/v1/ping` returns `{"message":"pong"}`. That shows the proxy works.

When the club domain is ready (TODO), add it under the Pages project → **Custom domains**.

### 4. Keep-warm ping (cron-job.org)

Render's free instance sleeps after 15 min without traffic and takes ~1 min to wake. A ping every 10 minutes during the hours people use the site avoids most cold starts.

1. Sign up at https://cron-job.org (free).
2. **Create cronjob**:
   - Title: `SLIIT Gavel keep-warm`
   - URL: `https://<service>.onrender.com/livez` (**`/livez`, not `/healthz`**, so the database can still sleep)
   - Schedule: every **10 minutes**, hours **06–22**, time zone **Asia/Colombo**
   - Notifications: on failure, to the club email
3. Save and check the first runs succeed (HTTP 200).

*Budget:* Render gives 750 free instance hours/month per workspace. One service awake 06:00–22:00 uses ~500 h; even 24/7 would be 744 h. Don't add a second always-on free service in the same workspace.

### 5. GitHub

Branch protection on `main` (see README) must require the CI checks. Render's `checksPass` waits for them, so a red build never deploys.

## Day-to-day

- Merge PR into `dev` → nothing deploys. Release PR `dev` → `main` → web and API deploy automatically.
- Watch deploys: Cloudflare Pages → project → **Deployments**; Render → service → **Events / Logs**.
- **Roll back**: Cloudflare Pages → Deployments → older deployment → *Rollback*; Render → Events → older deploy → *Rollback*. Then fix forward with a PR.
- Secrets change: update `PROXY_SECRET` in **both** Render and Cloudflare (Render first, then Cloudflare, then redeploy Pages), or the site returns 403s.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Site says "API is offline" for ~1 min, then works | Render cold start (normal on the free plan) |
| `/api/...` returns 500 "Proxy not configured" | `API_ORIGIN` or `PROXY_SECRET` missing in Cloudflare Production variables |
| `/api/...` returns 403 "requests must come through the website" | `PROXY_SECRET` differs between Render and Cloudflare |
| `/healthz` says database unreachable | Wrong `DATABASE_URL`, or Neon compute suspended for the month (CU-hours used up; check Neon usage) |
| Render deploy didn't start after merge | CI failed on `main`, or the change didn't touch `api/` |
| Render deploy fails health check | API crashed on start: check Render logs (e.g. missing env var; production requires a 32+ char `PROXY_SECRET`) |
