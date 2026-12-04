# SLIIT Gavel Website: Knowledge Base

Reference point for all project information. Updated as work progresses.

## Project summary
- Website for SLIIT Gavel with a public landing page and logged-in areas for Prospects, Members, ExCo positions and a Super Admin.
- Main plan: `Planning/SLIIT-Gavel-Website-Plan.md`

## Stack
- Frontend: React + TypeScript + Vite, Tailwind + shadcn/ui, TanStack Query/Table, React Hook Form + Zod, Recharts, TipTap
- Backend: Go (chi, pgx, sqlc, goose, river job queue, OpenAPI + oapi-codegen)
- Database: PostgreSQL (Neon free plan)
- Hosting: Cloudflare Pages (web + /api proxy), Render free web service (API), Neon (DB)
- Storage: Cloudinary free tier. Email: Brevo HTTP API (fallback Gmail SMTP)
- Constraint: no paid services; free tiers / open source only

## Free-tier facts (checked 2026-12-04, re-verify in Phase 0)
- Render free web service: spins down after 15 min without traffic, ~1 min to wake; 750 free instance hours/month per workspace; ephemeral filesystem; free Postgres expires (don't use it)
- Neon free: 1 GB storage/project, 100 CU-hours/project/month, scale-to-zero after 5 min idle, no credit card needed

## Roles
- Public, Prospect, Member, ExCo, Super Admin
- Super Admin = all permissions + Control Center + "View as"

## ExCo structure (plan §3.2)
- Hierarchical teams: Lead/VP → Assistant VP → Standing Committee. Lead tier required; AVP and Standing Committee optional per team, configurable per term
- Teams: Membership, Education, PR, Sergeant-at-Arms, Secretary, Treasurer, Additional Roles, President, Immediate Past President (IPP)
- IPP: read-only access to the President view
- One ExCo position per person per term
- Permissions attach at team, tier and position level; Super Admin edits them

## Login model (plan §3.6)
- ExCo are members: one account, one login
- Sidebar: "My Gavel" (member view) + "ExCo workspace" (while holding a position) + "Control Center" (Super Admin)
- No approving/verifying your own records (conflict-of-interest rule)

## Key domain rules
- Everyone identifies with their SLIIT student ID
- Attendance: meeting link + student ID + per-meeting code shown at the venue
- Becoming a member: prospect submits extra member details + bank receipt; Treasurer acknowledges and accepts. No prerequisites, no Membership Committee approval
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
- Developers: 3-4, beginners in Go, AI-assisted; rules in `AGENTS.md` (single source; `CLAUDE.md` imports it), human workflow in `CONTRIBUTING.md` (decision 52)
- Target: core site around end of February 2027. Phase order: 0 Foundations, 1 Landing, 2 Membership, 3 Meetings, 4 GotM, 5 Education, 6 Secretary/Treasurer/PR, 7 President (6-7 may slip to March)

## Membership & finance
- Membership period: 12 months from payment + grace period; Membership team configures both
- Fees defined by the Treasurer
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
