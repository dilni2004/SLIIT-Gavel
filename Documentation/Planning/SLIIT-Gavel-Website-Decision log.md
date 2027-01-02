# SLIIT Gavel Website: Decision Log

| # | Date | Decision | Decided by | Notes |
|---|---|---|---|---|
| 1 | 2026-12-04 | Backend Go, frontend React, DB PostgreSQL | User | Go reviewed against Node/Python; kept (see plan §2.1) |
| 2 | 2026-12-04 | No paid services; free tiers / open source only | User | |
| 3 | 2026-12-04 | Host on free cloud tiers | User | Cloudflare Pages + Render + Neon proposed |
| 4 | 2026-12-04 | Notifications via in-app + email | User | WhatsApp/Telegram not in v1 |
| 5 | 2026-12-04 | CC tracker uses classic 10-project CC manual | User | |
| 6 | 2026-12-04 | Student ID is the identifier for everyone (incl. prospects) | User | |
| 7 | 2026-12-04 | Attendance passcode is a per-meeting code shown at the venue | User | |
| 8 | 2026-12-04 | Membership fees paid by bank transfer (slip upload + Treasurer verification) | User | No payment gateway |
| 9 | 2026-12-04 | One ExCo position per person per term | User | |
| 10 | 2026-12-04 | Member marks tracked by Membership Committee = GotM points | User | |
| 11 | 2026-12-04 | Super Admin controls built in the same phase as each feature | User | Enforced via Definition of Done |
| 12 | 2026-12-04 | PR Marketing Tracker deferred to a later version | User | |
| 13 | 2026-12-04 | ExCo organised as hierarchical teams: Lead/VP → Assistant VP → Standing Committee; lead tier required, other tiers optional and configurable per team per term | User | Plan §3.2 |
| 14 | 2026-12-04 | ExCo teams: Membership, Education, PR, Sergeant-at-Arms, Secretary, Treasurer, Additional Roles, President, Immediate Past President | User | |
| 15 | 2026-12-04 | IPP has read-only access to the President view | User | |
| 16 | 2026-12-04 | ExCo members are members: one login showing both the member view and the ExCo view | User | Plan §3.6 |
| 17 | 2026-12-04 | Prospect becomes a member by submitting extra member details + bank receipt; Treasurer acknowledges and accepts. No prerequisites, no path-to-membership checklist, no Membership Committee approval | User | Plan §6.3 |
| 18 | 2026-12-05 | Member auto-generated certificates not required | User | |
| 19 | 2026-12-05 | Education does not define roles per meeting; it owns the general meeting role catalogue (which roles exist, what they do) with full CRUD, plus CRUD for CC projects | User | |
| 20 | 2026-12-05 | Role assignment status is just Assigned + notification to the assignee (no acknowledge/ready tracking, no readiness board) | User | |
| 21 | 2026-12-05 | Meeting creation is fully automatic: Education fills a Super Admin-configured template; on create the notice goes to everyone, role players/speakers are notified, an attendance link + passcode are generated | User | |
| 22 | 2026-12-05 | Attendance passcode visible only to the Membership team; running attendance is the Membership team's responsibility | User | |
| 23 | 2026-12-05 | Each meeting role (and CC project) has a useful artifacts area listing links and files | User | |
| 24 | 2026-12-05 | Every ExCo team has its own dashboard | User | |
| 25 | 2026-12-05 | A QR code of each meeting's attendance link is generated and sent to all ExCo members, downloadable/savable | User | |
| 26 | 2026-12-05 | Whole site must work on mobile | User | |
| 27 | 2026-12-05 | Dropped: Education recommendations readiness board, live meeting reports, Table Topics bank; meeting awards moved to the Membership team | User | |
| 28 | 2026-12-05 | Dropped: point disputes (Membership), minutes approval workflow (Secretary), President approvals inbox and term report export | User | |
| 29 | 2026-12-05 | Sergeant-at-Arms scope reduced to logistics checklist + inventory (venue management, attendance desk, first-timer welcome dropped); IPP advisor recommendation dropped | User | |
| 30 | 2026-12-05 | Gavelier of the Month is decided, accepted and sent out by the Membership team; nobody else sees the result until it is sent out | User | |
| 31 | 2026-12-05 | Wall of Glory is never updated automatically; all entries are added manually | User | |
| 32 | 2026-12-05 | Site targets desktop and mobile equally (not mobile-first) | User | |
| 33 | 2026-12-05 | Role tracking is per member per meeting (not per team) | User | |
| 34 | 2026-12-05 | Optional ExCo tiers (AVP, Standing Committee) configurable by Super Admin | User | |
| 35 | 2026-12-05 | ExCo positions assigned by Super Admin and President | User | |
| 36 | 2026-12-05 | Additional Roles: not decided yet | User | |
| 37 | 2026-12-05 | Each ExCo position gets an artifacts area, managed by the holders in their own view | User | |
| 38 | 2026-12-05 | ExCo access continues if an ExCo member's membership lapses; no warning | User | |
| 39 | 2026-12-05 | Membership period is 12 months from payment, with a grace period; configurable by the Membership team | User | |
| 40 | 2026-12-05 | Fee amounts defined by the Treasurer | User | |
| 41 | 2026-12-05 | GotM eligibility: members only (prospects excluded); a person can win any number of times | User | |
| 42 | 2026-12-05 | GotM tie-break: Membership lead picks | User | |
| 43 | 2026-12-05 | Role players shown on the public notices page | User | |
| 44 | 2026-12-05 | CC evaluations are free text | User | |
| 45 | 2026-12-05 | Club has a domain; details to be defined later (on the TODO list) | User | |
| 46 | 2026-12-05 | Team: 3-4 developers, beginners in Go, AI-assisted development; need CLAUDE.md, CONTRIBUTING.md and AGENT.md | User | |
| 47 | 2026-12-05 | Target: roughly end of February 2027; indicative phase windows only | User | |
| 48 | 2026-12-05 | Existing data is in spreadsheets and must be imported | User | |
| 49 | 2026-12-05 | Super Admins: the project lead and Sawanya, possibly up to 4; Super Admin is tied to a member account | User | |
| 50 | 2026-12-05 | GotM is built before Education (phase order swapped) | User | |
| 51 | 2026-12-05 | Treasurer tracks recurring payments (e.g. domain) with due dates | User | |
| 52 | 2026-12-05 | AI-agent rules file is named `AGENTS.md` (plural), not `AGENT.md`. It is the single source of truth; `CLAUDE.md` imports it with `@AGENTS.md`; `CONTRIBUTING.md` is the human guide | User | `AGENTS.md` is the name most AI coding tools read by default; one file avoids drift (GV-10) |
| 53 | 2026-12-05 | Deploys use the platforms' Git integrations: Cloudflare Pages builds `web/` on push to `main`; Render Blueprint (`render.yaml`) deploys `api/` on push to `main` only after CI checks pass | GV-11 | No deploy secrets in GitHub; red CI never deploys |
| 54 | 2026-12-05 | Render and Neon both in Singapore | GV-11 | Closest region to Sri Lanka; API and DB in the same region |
| 55 | 2026-12-05 | API uses Neon's direct (non-pooled) connection string | GV-11 | Pooler (PgBouncer transaction mode) lacks LISTEN/NOTIFY and session advisory locks needed by river and goose |
| 56 | 2026-12-05 | `/livez` (no DB) for Render health checks and keep-warm; `/healthz` (with DB) only for humans/status display | GV-11 | Frequent DB pings would keep Neon awake 24/7 and exhaust 100 CU-hours/month |
| 57 | 2026-12-05 | Cloudflare proxy sends a shared `PROXY_SECRET`; the API rejects `/api` requests without it and trusts the forwarded client IP only then | GV-11 | Stops direct calls to Render bypassing the proxy and IP spoofing (rate limits, audit) |
| 58 | 2026-12-05 | Keep-warm: cron-job.org pings `/livez` every 10 min, 06:00–22:00 Asia/Colombo | GV-11 | ~500 of 750 free Render hours/month |
| 59 | 2026-12-05 | Pages PR previews are frontend-only until preview databases (Neon branches) are set up | GV-11 | Previews must never touch production data |
| 60 | 2026-12-07 | Backend switches from Go to **Node.js (TypeScript)**; React, PostgreSQL and hosting unchanged. Exact Node libraries to be confirmed when the migration is done | User | The Go code so far (GV-9 to GV-11) is a small skeleton, so the switch is cheap now |
| 61 | 2026-12-13 | Node API stack: Node.js 26 LTS + TypeScript run directly by Node (type stripping, no build step), Fastify 5, `pg`, pino; planned: Drizzle ORM + drizzle-kit migrations, pg-boss job queue, Zod schemas per route as the API contract; tests with Vitest + `app.inject()`, lint with oxlint + strict `tsc` | Node migration | Same tools as the web app; small, well-known libraries; no build step for beginners to learn. Drizzle/pg-boss/Zod are added by the first story that needs them. Neon's direct connection (decision 55) stays: one small instance doesn't need the pooler, and the pooler's transaction mode drops session features |
| 62 | 2026-12-13 | `api/` and `web/` stay separate npm projects (each with its own `package-lock.json`); a shared `packages/shared` with npm workspaces is added together with the first shared Zod schema | Node migration | Avoids changing the Cloudflare Pages and Render build setup before there is anything to share |
| 63 | 2026-12-13 | The whole repo uses Node 26: API, web app, CI, Docker images and Cloudflare Pages (`NODE_VERSION=26`) | Node migration | One Node version for developers to install |
| 64 | 2026-12-13 | CI job names, including `API (lint, test, build)`, are kept unchanged | Node migration | They are required status checks in branch protection; renaming them would block every PR |
| 65 | 2027-01-02 | A person is identified by their university ID (the SLIIT student ID for students) and can be a member or not. One person can have one or more users, such as Member, an ExCo position or an extra role | User | Replaces the single-account part of decision 16; extends decision 6 |
| 66 | 2027-01-02 | Login: university ID (or email) and password, then pick which user to log in as. Only the active user's screens are shown; switching needs no password | User | Replaces the combined member + ExCo view in decision 16. The list of users appears only after the password is checked. GV-12, GV-15 |
| 67 | 2027-01-02 | Someone with an ExCo position can also hold extra roles. Still one ExCo position per person per term | User | Decision 9 unchanged |
| 68 | 2027-01-02 | Super Admin creates roles, assigns them to users, and builds permission sets that are configurable down to create, read, update and delete | User | Covers the undecided Additional Roles (decision 36) |
| 69 | 2027-01-02 | Members can see their own running GotM points during the month | User | Plan §12 question |
| 70 | 2027-01-02 | Evaluations are written by the assigned evaluator, or by the Education team if the evaluator does not | User | Plan §12 question |
| 71 | 2027-01-02 | The PR team can edit the Wall of Glory, as well as Super Admin | User | Plan §12 question |
| 72 | 2027-01-02 | Look: black and white with accent colours, fun but professional | User | Accent colours and fonts: decision 73 |
| 73 | 2027-01-02 | Design style is "minimal playful": black primary, violet `#5B3DF5` secondary, marigold `#FFC53D` and coral `#F2545B` accents; Bricolage Grotesque headings and Inter text; rounded and soft; dark mode follows the device plus a switch; English only. Playful on public pages, calm on forms and money | User | Completes decision 72 |
| 74 | 2027-01-02 | Front page opens with a curtain onto a stage with a spotlight, works on phones, and uses free Streamline Pixel icons with a visible credit link | User | The icons are CC BY 4.0, so the credit is required |
| 75 | 2027-01-02 | The design system lives in the repo (`Documentation/Design/`). Figma holds a small copy: tokens, main components and the front page. If they differ, the repo wins | User | One place to trust; Figma is for trying out screens |
| 76 | 2027-01-02 | The website keeps its own colours, fonts and logo | User | The Toastmasters Brand Manual asks Gavel Clubs to use its fonts and colours and no custom logo (p. 40). Known, and chosen anyway |
| 77 | 2027-01-02 | ExCo and Super Admin screens look professional, like an admin tool. Public pages stay playful | User | Extends decision 73 |
| 78 | 2027-01-02 | The Membership team can create, read, update and delete the fields of the member form. The form starts with sample fields | User | Before this only Super Admin could configure it (plan §6.3). Super Admin keeps that access |
| 79 | 2027-01-02 | Registration asks the club's own questions in six parts, after a notice that says questions are coming. Order: basic information, membership fee, personal information, Gavel journey, skills and growth, fun facts. Gavel journey and fun facts can be skipped | User | Questions: `SLIIT-Gavel-Website-Sign-up questions.md`. Replaces the sample fields in decision 78; the Membership team can still edit them |
| 80 | 2027-01-02 | The annual membership fee is Rs. 1,200 | User | Starting value. The Treasurer can change it (D19) |
| 81 | 2027-01-02 | The Treasurer sets and changes the club's bank details. The joining and renewal forms show them | User | Extends D19. Jira GV-33 |
| 82 | 2027-01-02 | People who answer "Not yet" skip the membership fee part. The "Yes" answer shows the price | User | Adds to decision 79 |
| 83 | 2027-01-02 | The Instagram question has an "I do not have Instagram" tick box | User | Adds to decision 79 |
| 84 | 2027-01-02 | The consent at registration also covers photos and quotes in club posts and flyers | User | Before this it covered running meetings and the membership |
| 85 | 2027-01-02 | In Figma, the design system and the screens are kept apart, and each set of screens has its own labelled frame | User | Same file, separate pages, so screens stay linked to the components |
| 86 | 2027-01-02 | The faculty list is Faculty of Computing, Faculty of Engineering, Faculty of Humanities & Sciences and SLIIT Business School | User | Used in the sign-up questions; the Membership team can change it later (decision 78) |
| 87 | 2027-01-02 | In Figma, the committee screens sit under their own "EXCO SCREENS" heading, with one page for each team | User | Adds to decision 85 |
| 88 | 2027-01-02 | Every team's leader and assistant can look up a member. Only Membership sees personal details, except name, phone number, faculty and year, which they all see | User | Replaces the member's own switch for hiding their phone number |
| 89 | 2027-01-02 | The rest of what they see is club activity: membership status, position, mentor, attendance, parts, speech count, awards, past Gavelier wins and competitions | Design | User asked us to define it; waiting for review. Feedback, slips and running points are left out |
| 90 | 2027-01-02 | Every team can see all meetings and their details, as a view | User | Education still makes and changes them; the passcode stays with Membership |
