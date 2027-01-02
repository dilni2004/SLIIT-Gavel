# SLIIT Gavel Website: Knowledge Base

Reference point for all project information. Updated as work progresses.

## Project summary
- Website for SLIIT Gavel with a public landing page and logged-in areas for Prospects, Members, ExCo positions and a Super Admin.
- Main plan: `Planning/SLIIT-Gavel-Website-Plan.md`

## Stack
- Frontend: React + TypeScript + Vite, Tailwind + shadcn/ui, TanStack Query/Table, React Hook Form + Zod, Recharts, TipTap
- Backend: **Node.js 26 LTS + TypeScript** (decision 60). Fastify 5, `pg`, pino logs; Node runs the `.ts` files directly (no build step). Planned: Drizzle ORM + drizzle-kit migrations, pg-boss jobs, Zod route schemas (decision 61)
- api/ and web/ are separate npm projects for now; `packages/shared` (npm workspaces) comes with the first shared Zod schema (decision 62)
- Whole repo on Node 26: API, web, CI, Docker images, Cloudflare Pages `NODE_VERSION` (decision 63)
- Database: PostgreSQL (Neon free plan)
- Hosting: Cloudflare Pages (web + /api proxy), Render free web service (API), Neon (DB)
- Storage: Cloudinary free tier. Email: Brevo HTTP API (fallback Gmail SMTP)
- Constraint: no paid services; free tiers / open source only

## Free-tier facts (re-checked 2026-12-05 for GV-11; re-check each term)
- **Render** free web service: spins down after 15 min without inbound traffic, ~1 min to wake; 750 free instance hours/month per workspace (one service 24/7 = 744 h), reset monthly, no rollover; services are suspended (not billed) when hours run out; one instance only, no scaling; ephemeral filesystem; free Postgres expires (don't use it). [FAQ](https://render.com/docs/faq)
- **Neon** free: 1 GB storage/project (20 GB across projects), 100 CU-hours/project/month (~400 h at 0.25 CU), scale-to-zero after 5 min idle (can't be disabled), 10 branches/project, 5 GB public transfer/month; compute suspends until next month when CU-hours run out (data kept); no card needed. Pooler is PgBouncer transaction mode: no LISTEN/NOTIFY, SET or session advisory locks, so we use the **direct** connection. [Free plan FAQ](https://neon.com/faqs/free-plan-limits-and-quotas), [pooling](https://neon.com/docs/connect/connection-pooling)
- **Cloudflare Pages** free: static asset requests free and unlimited; Pages Functions count toward Workers Free: 100,000 requests/day (reset 00:00 UTC), 10 ms CPU per request; 500 deploys/month; 20,000 files/site. [Limits](https://developers.cloudflare.com/pages/platform/limits/), [Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- **Cloudinary** free: 25 credits/month, where 1 credit = 1,000 transformations, 1 GB storage or 1 GB bandwidth; rolling 30-day window; derived images count as storage; 3 users. [Billing](https://cloudinary.com/documentation/billing_and_plans)
- **Brevo** free: 300 emails/day, no rollover, no time limit. [Help center](https://help.brevo.com/hc/en-us/articles/208580669)
- What this means for us: keep-warm and health checks use `/livez` (no DB) so Neon can sleep; images in Cloudinary stay small (cover + highlights, full albums linked elsewhere); email batches (notices to everyone) must stay under 300/day, so the job queue spreads them out.

## Deployment (GV-11, see `Documentation/Deployment.md`)
- Merge to `main` → Cloudflare Pages builds `web/`; Render deploys `api/` (Blueprint `render.yaml`) only after CI passes (`autoDeployTrigger: checksPass`)
- Regions: Render Singapore + Neon AWS Singapore
- `/api/*` and `/healthz` go through the Pages Function proxy; the API rejects `/api` calls without `X-Proxy-Secret` (`PROXY_SECRET` on both sides) and trusts `X-Client-IP` only from the proxy
- Keep-warm: cron-job.org → `/livez` every 10 min, 06:00–22:00 Asia/Colombo
- PR previews on Pages are frontend-only (no API variables), so they never touch production data

## Roles
- Public, Prospect, Member, ExCo, Super Admin
- Super Admin = all permissions + Control Center + "View as"

## ExCo structure (plan §3.2)
- Hierarchical teams: Lead/VP → Assistant VP → Standing Committee. Lead tier required; AVP and Standing Committee optional per team, configurable per term
- Teams: Membership, Education, PR, Sergeant-at-Arms, Secretary, Treasurer, Additional Roles, President, Immediate Past President (IPP)
- IPP: read-only access to the President view
- Every team's leader and assistant can look up a member: name, phone, faculty, year, attendance, and club activity. Other personal details are for Membership only (plan §3.4)
- Every team can see all meetings and their details, view only (plan §3.4)
- One ExCo position per person per term
- Permissions attach at team, tier and position level; Super Admin edits them
- Super Admin also creates roles, assigns them to users, and builds permission sets down to create/read/update/delete (decision 68)

## Login model (plan §3.6)
- A person (identified by university ID, member or not) has one password and one or more users: Member, an ExCo position, an extra role, Super Admin (decisions 65–67)
- After the password is checked, they pick which user to log in as; with one user they go straight in
- Only the active user's area shows: "My Gavel", "ExCo workspace", extra role screens or "Control Center". Switching needs no password
- No approving/verifying your own records (conflict-of-interest rule, checked per person, not per user)

## Key domain rules
- Everyone identifies with their university ID (SLIIT student ID for students)
- Attendance: meeting link + student ID + per-meeting code shown at the venue
- Becoming a member: answer the sign-up questions when registering (decision 79, fields managed by the Membership team), pick "official member" and upload the bank receipt (Rs. 1,200 a year), or do it later; Treasurer acknowledges and accepts. No prerequisites, no Membership Committee approval
- Renewals use the same receipt + Treasurer acceptance flow
- CC tracker = classic 10-project Competent Communicator manual
- Member "marks" = Gavelier of the Month points
- Notifications: in-app + email

## Open questions
See §12 of the plan.

## Meetings (plan §4.5, §6.1)
- Education owns the meeting role catalogue and CC projects (full CRUD); each role and CC project has a useful artifacts area (links + files)
- Meeting creation: Education presses New meeting → Super Admin-configured template → fills date/time/location/theme/role players/speakers → Create
- On create: notice to everyone (in-app + email + public page); role players/speakers notified (status = Assigned only); attendance link + passcode generated; QR of the link sent to all ExCo (downloadable)
- Attendance passcode visible only to Membership team (+ Super Admin); Membership runs attendance and records meeting awards

## Dashboards
- Every ExCo team has a team dashboard (plan §3.7); President sees all, IPP read-only

## UX
- Desktop and mobile are equal targets

## Not in scope (decided 2026-12-05)
- Certificates, readiness board / acknowledgement tracking, live meeting reports, Table Topics bank, point disputes, minutes approval workflow, President approvals inbox, term report export, SaA venue management / attendance desk / first-timer welcome, IPP advisor role

## Team & timeline
- Super Admins: project lead + Sawanya (max 4); Super Admin is a flag on a member account
- Developers: 3-4, AI-assisted (backend now Node/TypeScript); rules in `AGENTS.md` (single source; `CLAUDE.md` imports it), human workflow in `CONTRIBUTING.md` (decision 52)
- Target: core site around end of February 2027. Phase order: 0 Foundations, 1 Landing, 2 Membership, 3 Meetings, 4 GotM, 5 Education, 6 Secretary/Treasurer/PR, 7 President (6-7 may slip to March)

## Membership & finance
- Membership period: 12 months from payment + grace period; Membership team configures both
- Fees and the club's bank details set by the Treasurer (decision 81); the joining and renewal forms show them
- Treasurer tracks recurring payments (e.g. domain renewal) with due dates and reminders
- ExCo access continues if their membership lapses (no warning)

## GotM & Wall of Glory
- Members only (prospects excluded); repeat wins allowed
- Leaderboard private to Membership team; ties decided by Membership lead; Membership team accepts and sends out; hidden from everyone else until then
- Wall of Glory is manual only; nothing is pushed there automatically

## Other answers
- ExCo positions assigned by Super Admin + President; optional tiers configured by Super Admin
- Each ExCo position has an artifacts area managed in its own view
- Role tracking is per member per meeting
- Public notices show role players
- Evaluations are free text
- Existing data in spreadsheets; import wizard planned (plan §10.5)
- Club has a domain; details pending (see TODO file)
- Open items: `SLIIT-Gavel-Website-TODO.md`
