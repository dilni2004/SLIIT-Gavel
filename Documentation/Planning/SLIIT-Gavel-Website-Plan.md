# SLIIT Gavel Website: Product & Engineering Plan

| | |
|---|---|
| **Version** | 0.6 (draft for review): backend is Node.js + TypeScript (decision 60) |
| **Date** | 2026-12-04 |
| **Status** | Planning. Remaining open items in §12 and in `SLIIT-Gavel-Website-TODO.md` |
| **Stack** | React (frontend) · Node.js + TypeScript (backend) · PostgreSQL · free tiers / open source only |

---

## 0. How to read this document

- **§1–2**: Decisions already made and the tech stack (including why the backend is Node.js).
- **§3**: Access model. Who can see and do what, and how the Super Admin "Control Center" works.
- **§4**: Features, module by module. Each module lists **Your requirements**, **Super Admin controls** (built in the same phase) and **Recommendations** (items I've added for you to accept or reject; marked 💡).
- **§5–8**: Data model, key flows, non-functional requirements, architecture.
- **§9**: Delivery phases. Each phase ships its Super Admin controls alongside it.
- **§10–13**: Engineering workflow, risks, open questions, glossary.

---

## 1. Decisions confirmed so far

| # | Decision | Source |
|---|---|---|
| D1 | Backend: Node.js + TypeScript (decision 60). Frontend: React. DB: PostgreSQL | Requirement |
| D2 | No paid services. Free tiers or open source only | Requirement |
| D3 | Hosting on **free cloud tiers** | Answered |
| D4 | Notifications via **in-app + email** (no WhatsApp/Telegram in v1) | Answered |
| D5 | CC tracker follows the **classic 10-project Competent Communicator manual** | Answered |
| D6 | Everyone (prospects, members, ExCo) identifies with their **SLIIT student ID** | Answered |
| D7 | Attendance passcode is a **per-meeting code** shown/announced at the venue | Answered |
| D8 | Membership fees are paid by **bank transfer**: member uploads the slip, Treasurer verifies | Answered |
| D9 | **One ExCo position per person per term** | Answered |
| D10 | "Member marks" tracked by the Membership Committee **= Gavelier of the Month (GotM) points** | Answered |
| D11 | Super Admin controls for a feature ship **in the same phase** as the feature | Requirement |
| D12 | Marketing Tracker (PR) deferred to a later version | Requirement |
| D13 | Gavelier of the Month is **decided, accepted and sent out by the Membership team**; nobody else sees the result until then | Requirement |
| D14 | **Wall of Glory is never updated automatically**; every entry is added manually | Requirement |
| D15 | The site must work **equally well on desktop and mobile** (not mobile-first) | Requirement |
| D16 | Super Admin is a capability **tied to a member's account** (currently the project lead and Sawanya; max 4) | Answered |
| D17 | ExCo positions assigned by **Super Admin and the President** | Answered |
| D18 | Membership period: **12 months from payment**, with a grace period; both configurable **by the Membership team** | Answered |
| D19 | Fee amounts and the club's **bank details** are **set by the Treasurer** (decision 81) | Answered |
| D20 | GotM: **only members** are eligible (ExCo included, prospects not); repeat wins allowed; **ties decided by the Membership lead** | Answered |
| D21 | Role players are **shown on the public notices page** | Answered |
| D22 | CC evaluations are **free text** | Answered |
| D23 | **GotM (was Phase 5) is built before Education** | Answered |
| D24 | ExCo access **continues** if an ExCo member's membership lapses, with no warning | Answered |

The full, dated history is in `SLIIT-Gavel-Website-Decision log.md`.

---

## 2. Tech stack

### 2.1 Backend language: Node.js + TypeScript

The backend is **Node.js + TypeScript** (decision 60).

| Criterion | Node + TypeScript |
|---|---|
| Team familiarity | ✅ Same language as the React app |
| Shared types with React | ✅ Shared Zod schemas and types |
| Fits free-tier RAM (~512 MB) | ✅ ~60–120 MB, comfortably inside the limit |
| Cold start after free-tier sleep | ⚠️ A few seconds, small next to Render's ~1 min wake-up |
| Type safety | ✅ Strong with `strict` TypeScript |

**Why Node:** one language across the whole repo, types and validation shared between the API and the web app, and a team that already knows JavaScript. The memory and cold-start costs are small on the free tiers we use.

**Keeping it maintainable:** strict TypeScript, Node running the `.ts` files directly (no build step to understand), a small set of well-known libraries (§2.2), and `AGENTS.md`, `CLAUDE.md` and `CONTRIBUTING.md` (§10.4) plus an onboarding guide as Phase 0 deliverables. The team develops with AI assistance, which these files are written to support.

### 2.2 Full stack (all free / open source)

| Layer | Choice | Why |
|---|---|---|
| **Frontend** | React + TypeScript + Vite | Required. TS catches bugs early |
| Routing | React Router | Standard |
| Server state | TanStack Query | Caching, retries, loading states |
| Forms / validation | React Hook Form + Zod | Typed forms, same rules client-side |
| UI kit | Tailwind CSS + shadcn/ui (Radix) | Accessible, themeable, copy-in components (no lock-in) |
| Tables | TanStack Table | Sorting/filtering for admin lists |
| Charts | Recharts | President/committee dashboards |
| Rich text (minutes, notices) | TipTap (MIT core) | Templates for meeting minutes |
| API types | Shared Zod schemas (`packages/shared`, added with the first shared schema) | One definition for validation and types on both sides |
| **Backend** | Node.js 26 LTS + TypeScript | §2.1. Node runs the `.ts` files directly (type stripping), so there is no build step |
| HTTP framework | Fastify 5 | Fast, light on memory, built-in JSON logging and request IDs, per-route schemas |
| DB driver | `pg` (node-postgres) | The standard Postgres driver for Node |
| SQL | Drizzle ORM | Type-safe, SQL-like queries; parameters always escaped |
| Migrations | drizzle-kit | Generates versioned SQL migrations from the schema; SQL is reviewed and committed |
| Background jobs | pg-boss (Postgres-backed job queue, OSS) | Email retries, scheduled jobs, no Redis needed |
| API contract | Zod schemas per route (request, params, response) | Single source of truth for FE/BE validation and types |
| Validation | Zod | Same library as the web app's forms |
| Logging | pino (Fastify's built-in logger) | Structured JSON logs |
| Tests / lint | Vitest, oxlint, `tsc --noEmit` | Same tools as the web app |
| Password hashing | Argon2id | Current best practice |
| **Database** | PostgreSQL 16+ | Required |
| **Hosting: frontend** | Cloudflare Pages (free) | Static hosting with a global CDN, generous free tier, always on |
| **Hosting: API** | Render free web service (Docker) | Free; spins down after 15 min idle, ~1 min wake-up (see §11 risks) |
| **Hosting: DB** | Neon free plan | Always-free Postgres: 1 GB storage, 100 CU-hours/month, scales to zero when idle. Render's free Postgres **expires**, so don't use it |
| Same-origin API proxy | Cloudflare Pages Function proxying `/api/*` to Render | Keeps auth cookies first-party (no paid custom domain needed) |
| **File/image storage** | Cloudinary free tier (public images); private/authenticated assets for payment slips | Render's disk is ephemeral, so uploads can't live on the server |
| **Email** | Brevo free tier via **HTTP API** (fallback: club Gmail via SMTP) | Free daily quota; HTTP API avoids SMTP port restrictions on free hosts |
| **Scheduled jobs trigger** | GitHub Actions cron calls a protected `/internal/jobs/tick` endpoint + pg-boss scheduled jobs | A sleeping free server can't run its own cron reliably |
| **Keep-warm ping** | cron-job.org (free) pings `/livez` (no DB, so Neon can still sleep) every 10 min, 06:00–22:00 | Reduces cold starts for members |
| CI/CD | GitHub Actions | Free for public repos and has a free quota for private ones |
| Error monitoring | Sentry free developer tier *(optional)* or logs only | Visibility on errors |
| Analytics *(optional)* | Cloudflare Web Analytics (free, cookie-less) | Landing page traffic |

> ⚠️ **Free-tier limits change.** The limits above were checked in December 2026. Phase 0 includes re-verifying each one and recording it in the knowledge base. All providers sit behind interfaces (`Storage`, `Mailer`) so they can be swapped without touching feature code.

---

## 3. Access model

### 3.1 Principals

| Principal | Who | How they get it |
|---|---|---|
| **Public** | Anyone on the internet | No login |
| **Prospect** | Registered, not (yet) a paid member | Self-registers with university ID + email |
| **Member** | Paid, active membership period | Membership approved + payment verified |
| **ExCo** | Member holding an ExCo **position** for the current term (the same person also has a Member user; see §3.6) | Assigned by Super Admin or the President |
| **Super Admin** | A **member** with a Super Admin user under the same login. Today: the project lead and Sawanya; maximum 4 (configurable cap) | Granted by another Super Admin only; independent of ExCo positions and terms |

Membership status is a state machine: `Prospect → Pending verification → Active → Grace → Expired` (plus `Rejected → back to Prospect` if the Treasurer rejects the receipt). There are **no prerequisites** to become a member: a prospect only submits the extra member details, pays, and uploads the receipt. An expired member keeps the account and history but drops back to prospect-level access (configurable).

### 3.2 ExCo structure: teams, tiers and positions (hierarchical, configurable)

The ExCo is modelled as **teams**, each with an ordered **hierarchy of tiers**. Everything is configurable by Super Admin per term, because not every team has every tier.

**Building blocks**

| Concept | Meaning | Example |
|---|---|---|
| **Term** | One ExCo year with start/end dates | 2026/27 |
| **Team** | A functional unit of the ExCo | Membership |
| **Tier** | A level inside a team, ordered top → bottom | 1 = Vice President, 2 = Assistant Vice President, 3 = Standing Committee |
| **Position** | A tier inside a team for a term, with a display title and a seat count | "Vice President Membership" (1 seat), "Standing Committee – Membership" (4 seats) |
| **Position holder** | A person in a position for a term | Kasun → VP Membership, 2026/27 |

**Rules**
- Every team has exactly **one lead tier** (tier 1: VP / lead / the role itself, e.g. "Treasurer"). **All other tiers are optional** and can be added or removed per team per term.
- Each tier has a **title pattern** (e.g. "Assistant Vice President {team}") so titles stay consistent, and can be overridden.
- Each tier has a **seat count** (e.g. VP = 1, AVP = 1–2, Standing Committee = N).
- **One position per person per term** (D9) still applies across the whole ExCo.
- **Reporting line**: each tier reports to the tier above it in the same team; team leads report to the President. This drives approvals, task assignment and the President dashboard.
- The structure is **copied forward** when a new term is created, then edited (Super Admin decides which optional tiers exist each term). Past terms stay frozen for history.

**Default structure (seeded, editable)**

| Team | Tier 1 (lead) | Tier 2 | Tier 3 |
|---|---|---|---|
| President | President | – | – |
| Immediate Past President | IPP | – | – |
| Membership | Vice President Membership | Assistant Vice President Membership *(optional)* | Standing Committee – Membership *(optional)* |
| Education | Vice President Education | Assistant Vice President Education *(optional)* | Standing Committee – Education *(optional)* |
| Public Relations | Vice President Public Relations | Assistant Vice President PR *(optional)* | Standing Committee – PR *(optional)* |
| Sergeant-at-Arms | Sergeant-at-Arms | Assistant Sergeant-at-Arms *(optional)* | – |
| Secretary | Secretary | Assistant Secretary *(optional)* | – |
| Treasurer | Treasurer | Assistant Treasurer *(optional)* | – |
| Additional Roles | Each additional role is its own lead position (see below) | – | – |

Which optional tiers exist in a term is configured by the Super Admin in the org structure editor.

**Permissions by tier** (defaults; all editable in the permissions editor)
- **Lead (VP / role holder)**: full permissions for the team's module, including approvals, configuration the team owns (e.g. GotM month close for Membership), and assigning work to lower tiers.
- **Assistant (AVP)**: same as lead **except** final approvals/locks (e.g. can prepare the GotM month close, cannot lock it). Acts as lead when the lead is marked unavailable (delegation, audit-logged).
- **Standing Committee**: operational permissions only (e.g. mark attendance, enter evaluations, upload marketing drafts), scoped to work assigned to them where it makes sense.
- Super Admin can override any of these per tier, or per individual position.

**Special teams**
- **President**: read access to everything plus the President dashboard and approvals (§4.10).
- **Immediate Past President (IPP)**: **read-only access to the President view** (dashboard and reports). No approvals, no edits. Configurable like any other position.
- **Sergeant-at-Arms**: owns meeting logistics; module in §4.11.
- **Additional Roles**: a container team for positions that don't belong to a functional team (e.g. Webmaster, Editor, Competition Coordinator, Faculty Liaison). Each one has a title, seat count, optional "reports to" (any position) and its own permission set. What these roles are for SLIIT Gavel is an open question (§12).

**Teams in the UI**
- Each team gets a **team workspace**: its members by tier, its task board, its module screens, and its handover notes.
- An **org chart** (generated from the structure) is shown on the Intro / "Current ExCo" page. The Wall of Glory's ExCo lists are entered manually (D14).
- **Artifacts area per ExCo position**: each position has its own useful artifacts list (links, files, templates), managed by the position holders **in their own team view**, and inherited by the next term's holders.

### 3.3 Permission design (RBAC + scopes)

- Every action is a **permission string**, e.g. `meeting.create`, `attendance.mark`, `cc.evaluate`, `payment.verify`, `gotm.award.manual`.
- Each permission has a **scope**: `self`, `assigned` (e.g. my mentees, my role assignments), or `all`.
- **Base role permission sets**: Prospect, Member.
- **Tier and position permission sets**: permissions are attached at three levels, from general to specific: **team** (everyone in the team), **tier** (e.g. all VPs, all Standing Committee members of that team) and **individual position** (overrides). **Super Admin can edit these mappings** in the Control Center, so if the Secretary should also create meetings next year, nobody has to change code.
- **Effective permissions** = base role (Member) ∪ team set ∪ tier set ∪ position overrides, for the current term. The frontend reads `/me/permissions` to build menus. **The backend enforces every permission**; the frontend only hides things.
- **Super Admin** = a user on a member's login giving wildcard `*` + Control Center + "View as" (read-only impersonation of any role, audit-logged). The same person keeps their Member user and any ExCo user, and switches between them (§3.6).

### 3.4 Access matrix (default for team leads, editable by Super Admin)

Columns are teams; AVP and Standing Committee rights inside each team follow the tier rules in §3.2. SaA = Sergeant-at-Arms, IPP = Immediate Past President, SA = Super Admin.

| Capability | Public | Prospect | Member | Edu | Mem. | PR | SaA | Treas. | Sec. | Pres. | IPP | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Landing page, public notices | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Own notices, attendance history, role assignments & role artifacts | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Become a member / renew (details + receipt) | | ✅ | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ |
| Own CC tracker, mentor, GotM points | | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create meetings from template, assign role players & speakers | | | | ✅ | | | (view) | | | (view) | (view) | ✅ |
| Manage meeting role catalogue, CC projects & their artifacts (CRUD) | | | | ✅ | | | | | | (view) | (view) | ✅ |
| CC evaluations, mentor assignment | | | | ✅ | | | | | | (view) | (view) | ✅ |
| Attendance admin, membership periods, GotM, meeting awards | | | | | ✅ | | | | | (view) | (view) | ✅ |
| Accept membership (verify receipt) | | | | | (view) | | | ✅ | | (view) | (view) | ✅ |
| See / regenerate the meeting attendance passcode | | | | | ✅ | | | | | | | ✅ |
| Receive & download the meeting attendance QR code | | | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| See every meeting and its details (view only) | | | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Look up a member: summary (team leader and assistant only) | | | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Look up a member: personal details | | | | | ✅ | | | | | | | ✅ |
| Meeting logistics checklist, inventory | | | | | | | ✅ | | | (view) | (view) | ✅ |
| Verify payments, finance ledger | | | | | | | | ✅ | | (view) | (view) | ✅ |
| Marketing material, public content | | | | | | ✅ | | | | (approve) | (view) | ✅ |
| Meeting minutes | | | (if shared) | | | | | | ✅ | ✅ | (view) | ✅ |
| President dashboard | | | | | | | | | | ✅ | ✅ (read-only) | ✅ |
| Team dashboard (own team) | | | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ (all teams) | ✅ (all teams, read-only) | ✅ |
| Control Center (config, users, audit) | | | | | | | | | | | | ✅ |

**Looking up a member (decisions 88 and 89).** The summary shows name, phone number, faculty, year, membership status, member since, position, mentor, attendance, meeting parts taken, number of speeches done, awards, past Gavelier of the Month wins and competitions. It leaves out all other personal details (university ID, email, date of birth, address, Instagram, sign-up answers), and also speech feedback, payment slips and running Gavelier points. Those stay with the team that works with them.

**Looking at meetings (decision 90).** The view shows date, time, place, theme, parts, speakers, agenda, the check-in QR code, and for past meetings the number of people and the awards. The attendance passcode stays with Membership.

Every ExCo member is also a Member, so they also get all Member features by switching to their Member user (§3.6).

### 3.5 Super Admin "Control Center"

A dedicated area (`/control`) that grows with each feature. Its fixed parts (built in Phase 0):

1. **Users & roles**: search, edit any profile, change status, reset passwords, deactivate, merge duplicates, bulk import (CSV).
2. **Org structure editor**: create terms; add/remove teams; add/remove/reorder tiers per team (VP → AVP → Standing Committee); set seat counts and titles; assign holders; preview the org chart; copy structure into the next term; run the **term handover**.
3. **Permissions editor**: position ↔ permission matrix.
4. **Settings registry**: every configurable value (club name, fee amount, renewal reminder days, GotM rules, attendance window, email templates…), each with a type, a default value and validation. It renders as forms automatically, so new features register their settings instead of building new screens.
5. **Lists manager**: generic editable lookups (venues, meeting role types, award types, event categories, etc.).
6. **Content manager**: all landing page content.
7. **Audit log**: who changed what, when, with before/after values. Filterable, exportable.
8. **Notifications center**: email/in-app templates, send log, failed sends, resend.
9. **System health**: job queue status, last scheduled-job run, storage/DB usage against free-tier limits.
10. **Data tools**: CSV export for every module, soft-delete recovery ("trash"), backup status.
11. **View as**: preview the site as any role or user (read-only).

### 3.6 One person, several users

A **person** is identified by their university ID and has one password. A **user** is what they log in as: Member, an ExCo position, an extra role or Super Admin. One person can have several users, and a person can be a member or not (decisions 65–67).

- **Logging in**: university ID (or email) + password, then pick a user. The list appears only after the password is checked. Someone with one user goes straight in.
- **Switching** user from the menu needs no password.

- **Navigation** shows only the active user's area:
  - **"My Gavel"** (personal): my notices, my roles and briefs, my attendance, my CC tracker and evaluations, my mentor, my GotM points, my membership and renewal. Identical to what any member sees.
  - **"ExCo workspace"** (ExCo user, only while holding a position): my team workspace (e.g. Membership), team task board, the module screens my tier allows, and, for the President/IPP, the President view.
  - **Extra role screens** (extra role user): whatever its permission sets allow.
  - **"Control Center"** (Super Admin user).
- **Home dashboard** shows the active user's items. The user switcher shows how many things are waiting for each other user.
- **Conflict of interest**: an ExCo member can't approve or verify their own records, e.g. a Treasurer can't verify their own payment slip, an Education member can't release an evaluation of their own speech, a Membership member can't award themselves manual GotM points. The check compares people, not users, so switching users can't get around it. These go to another member of the team or to the lead (and, for leads, to the President). Enforced in the backend.
- **When the term ends**, the ExCo user ends automatically on the term end date; the Member user is untouched. Past positions stay on the profile ("VP Membership 2026/27").
- **If an ExCo member's membership lapses**: ExCo access continues for the term, with no warning (D24).

### 3.7 Team dashboards

Every team has its own **dashboard** as the landing screen of its ExCo workspace. All tiers in the team see it (Standing Committee sees the same status, with actions limited by their permissions). The President sees every team's dashboard; the IPP sees them read-only. Tiles are configurable (show/hide/reorder) by Super Admin.

| Team | Dashboard shows |
|---|---|
| **Education** | Upcoming meetings and their open (unassigned) roles; speeches scheduled; members' CC progress (members vs ExCo); members without a mentor; members who haven't taken a role recently; evaluations pending release |
| **Membership** | Attendance per meeting and trend; **upcoming meeting passcodes**; active / grace / expired members; renewals due this month; new members this month (to welcome); inactive members (e.g. missed 3 in a row); GotM leaderboard for the current month (private to this team) and days left to announce; awards to record for the last meeting |
| **PR** | Marketing items by status; upcoming events needing material; content calendar for the next 2 weeks |
| **Sergeant-at-Arms** | Logistics checklist status for the next meeting; inventory items checked out |
| **Secretary** | Meetings without minutes; open action items by owner |
| **Treasurer** | Receipts pending verification; **recurring payments due soon**; income vs expense this term; balance; pending reimbursement claims |
| **President** | Summary tile from each team above + overdue ExCo tasks (§4.10) |
| **IPP** | Same as President, read-only |
| **Additional Roles** | Their tasks and notes |

**Rule (Definition of Done, §10.2):** no feature is "done" until its entities can be managed from the Control Center, its configurable values are in the settings registry, its actions write to the audit log, and its permissions appear in the permissions editor.

---

## 4. Features by module

### 4.1 Public landing page

**Your requirements**
1. **Intro to SLIIT Gavel**: what the club is, the current ExCo (auto-pulled from the current term), "What happens in a meeting" (structure + role explainers).
2. **History**: timeline.
3. **Membership benefits**: "Why join Gavel?"
4. **Success stories**: member stories with photo, quote, and achievement.
5. **Events**: past and current/upcoming, with detail pages.
6. **Photo albums**: per event/meeting.
7. **Public notices**: upcoming meetings, agenda, role players (pulled from the Meetings module once published).
8. **Login and basics**: login, register (prospect), forgot password, email verification, contact form.
9. **Wall of Glory**: Gavelier of the Month board (current + archive), competition participation and wins, current and previous ExCos. **Updated manually only** (D14): nothing is pushed here automatically, including GotM winners, competition results and ExCo changes. Who may edit it is a permission (default: Super Admin), grantable to any position.

**Super Admin controls**
- CRUD for every section; draft/publish; ordering; show/hide each section; SEO title/description per page; images.
- PR committee gets editor rights to events, albums, and success stories (configurable).

**💡 Recommendations**
- **"Join us" call-to-action** across the site leading to prospect registration.
- **Meeting roles explainer**: one card per role (Toastmaster of the Evening, Table Topics Master, General Evaluator, Timer, Ah-Counter, Grammarian, speakers, evaluators), so a first-timer knows what to expect.
- **Upcoming meetings calendar** (with "Add to Google Calendar" `.ics` links; free).
- **FAQ** (Do I need experience? What does membership cost? How often are meetings?).
- **Contact / social links** and the club's location.
- **Partners / sponsors** strip (if any).
- **Alumni / "Where are they now"** as part of success stories.
- **Privacy notice** (required, since we store student data. See §7.3).
- Albums: store a cover + highlights in Cloudinary and **link to the full album** in Google Photos/Drive to stay inside free storage.
- Pre-render public pages so search engines and link previews (WhatsApp/LinkedIn) work.

### 4.2 Prospect

**Your requirements**
1. **Notices** for upcoming meetings.
2. **Attendance**: own attendance history; log attendance via the meeting link.
3. **Become a member**: pay and upload the bank receipt. The member details come from the sign-up questions (decision 79), so a prospect is not asked twice. No prerequisites (no minimum meetings or roles). The Treasurer acknowledges and accepts it (§6.3).
4. **Role assignments**: when assigned a role in a meeting they get a **notification** (in-app + email) and can open the role page: what the role is, what to do, and its **useful artifacts** (guides, scripts, templates, links; §4.5.3).

**💡 Recommendations**
- **Profile** (name, faculty, year, contact, photo; privacy toggles, except that team leaders and assistants always see the phone number).
- **Role sign-up requests**: a prospect can volunteer for an open role; Education approves.
- **Post-meeting feedback** (1-minute form: rating + comment), visible to the Education Committee.
- **Resource hub**: role guides and how-tos. For CC manual content, store project names, objectives and links only, not copied manual text (Toastmasters copyright).

### 4.3 Member

All Prospect features, plus:

**Your requirements**
1. **CC level tracker**: the 10 classic CC projects; each speech shows date, meeting, status, and the **evaluation once the Education Team releases it**.
2. **Mentor**: see the assigned mentor and contact details.
3. **My marks**: own GotM points and history, with a breakdown of where each point came from (D10). Members never see other people's points or a leaderboard; the month's winner is visible only once the Membership team announces it (D13).

**💡 Recommendations**
- **Role history**: every role taken, with counts per role type ("You've been Timer 3×, never General Evaluator").
- **Speech slot request**: request the next CC project slot; Education schedules it.
- **Mentor notes**: a shared log between mentor and mentee (meetings held, goals). The Education Committee can view it.
- **Membership card / status**: active until X, with a renewal button and slip upload.
- **Notification preferences** (which emails to receive; in-app always on).

### 4.4 ExCo (all positions)

**💡 Recommendations, shared by every ExCo position**
- **ExCo task board**: tasks with owner, due date and status (simple Kanban). This underpins the President's overview.
- **ExCo meetings**: schedule internal meetings, with Secretary minutes and action items.
- **Term handover**: at term end, outgoing holders write a handover note per position; incoming holders see it. This is the biggest continuity problem in student clubs.
- **Announcements to members** (targeted: all / members / prospects / a committee), sent in-app + email.

### 4.5 Education Committee

**Your requirements**

**4.5.1 Members: CC speech tracking + mentor assignment + role tracking**
- Per-member CC progress (10 projects), schedule speeches, assign evaluators, **enter evaluations as free text** (draft → released to member).
- Assign/reassign mentors (history kept).
- **Role tracking per member per meeting**: for every meeting, who did which role; for every member, the list of meetings and the roles they took (filterable by person, meeting, role and date range).

**4.5.2 Prospects**
- Same role tracking for prospects; see which active prospects to encourage to become members.

**4.5.3 Meeting role catalogue & CC projects (Education owns these; full CRUD)**
- Education does **not** define roles meeting by meeting. It owns the **general catalogue**: which meeting roles exist (Toastmaster of the Evening, Table Topics Master, General Evaluator, Timer, Ah-Counter, Grammarian, Speaker, Evaluator…) and **what each role does** (description, responsibilities, time limits, tips).
- Same for the **10 CC projects** (title, objectives summary, time limits, notes). Seeded with the classic manual; Education can create, edit, reorder and deactivate.
- **Useful artifacts area per role and per CC project**: a list of links and files (role guides, scripts, report sheets, sample speeches, videos, templates), each with a title and short note. Education manages them; anyone assigned to that role/project sees them on the role page and via the link in their assignment notification. Files go to object storage; videos are links.
- Deactivating a role or project hides it from new meetings but keeps history.

**4.5.4 Create a meeting (fully automatic)**
1. Education presses **New meeting**. A **meeting template** opens (templates are configured by Super Admin: which roles the meeting has, the agenda order and timings, default location, default notice text).
2. Education fills in only the variable parts: **date, start/end time, location** (venue list or online link), theme, **who** plays each role, **speakers** (with their CC project) and their evaluators. Unfilled roles are allowed and shown as "open".
3. Education presses **Create**. The system then automatically, with no extra steps:
   - publishes the **meeting notice** (agenda, roles, speakers, time, location) to everyone (members, prospects, ExCo) in-app + email, and to the public notices page (what's public is configurable);
   - sends each **role player and speaker an assignment notification** (in-app + email) linking to their role page and its artifacts. Status is simply **Assigned**; no acknowledgement steps;
   - generates the **attendance link** and a **per-meeting passcode**. The passcode is visible **only to the Membership team** (and Super Admin); running attendance is the Membership team's responsibility (§4.6);
   - generates a **QR code of the attendance link** and sends it to **all ExCo members** (in-app + email), with a **Download** button (PNG, plus a print-friendly page) so it can be saved, projected or printed.
4. Later edits (e.g. reassigning a role, changing the time) notify only the affected people; a time/location change re-sends the notice to everyone.

**Super Admin controls**: meeting templates (roles, agenda, timings, default notice text), venues, notification texts, which meeting fields are public, attendance window and passcode format. Super Admin can also do everything Education can on the role catalogue and CC projects.

**💡 Recommendations**
- **Role rotation suggestions**: when filling roles, suggest people who haven't done that role yet, to spread opportunities.
- **Educational sessions / workshops** as a meeting template.
- **Printable agenda** (print-to-PDF) for the venue.

### 4.6 Membership Committee

**Your requirements**
1. **Attendance tracking**: per meeting, per person, trends; manual corrections (with reason, audit-logged) for people who couldn't use the link.
2. **Membership period tracking**: start/end dates, status, history of renewals. Period = **12 months from the payment being accepted**, followed by a grace period. Period length, grace period and reminder offsets are **configured by the Membership team in their own view** (D18).
3. **Gavelier of the Month point system**:
   - **Point rules** (configurable): attendance, taking roles (per role type), internal/external competitions and events (participation vs win), awards (best speaker/evaluator/role player), helping out, etc.
   - **Automatic points** from system events (attendance logged, role completed, award recorded).
   - **Manual points** with a reason and category (e.g. "helped at open house").
   - **Eligibility**: members only (ExCo included, as they're members; prospects excluded). The same person can win any number of times. Configurable.
   - **Leaderboard is private to the Membership team** (and Super Admin) all month.
   - **Decide & announce**: the Membership team reviews the leaderboard; if there's a tie, **the Membership lead picks** the winner; they **accept** the result and press **Send out**, which announces it to everyone (in-app + email) and locks the month. **Until then, nobody else sees the result**, including the President.
   - The result does **not** go to the Wall of Glory automatically (D14); it's added there manually.
   - Members see their own points and breakdown (4.3).
4. **Automatic membership renewal notifications**: configurable reminders (e.g. 30 / 7 / 0 days before expiry, then during grace).
5. **Running meeting attendance**: the Membership team is the only team that sees each meeting's **attendance passcode**. They announce/display it at the meeting, can **regenerate** it, and mark manual attendance with a reason.
6. **Awards per meeting** (Best Speaker, Best Evaluator, Best Table Topics, Best Role Player): recorded by the Membership team after each meeting and fed **automatically** into GotM points. Award types are configurable.

**Super Admin controls**: point rules and values, eligibility rules, month unlock (audit-logged), award types, plus everything the Membership team configures (member details form fields, period length, grace, reminders).

**💡 Recommendations**
- **New members feed**: see who became a member after the Treasurer accepted their receipt, to welcome them and assign a mentor (with Education). No approval step for this team.
- **Inactive member alerts**: e.g. missed 3 meetings in a row, so the committee can reach out.
- **Prospect conversion funnel**: registered → attended → submitted receipt → accepted.
- **Member directory** (ExCo-only; what each team sees is in §3.4).
- **Competition & event participation register** (internal/external): who participated, what they won. Feeds GotM points only (Wall of Glory entries are added manually).

### 4.7 PR Committee

**Your requirements**
1. **Share marketing material**: upload image/video + caption; others can view, copy the caption, and download the media for posting.
2. **Marketing tracker**: **deferred** (later version).

**💡 Recommendations**
- **Approval workflow**: Draft → Submitted → Approved (President or PR Head) → Published/Shared.
- **Content calendar**: what's posting when, on which channel.
- **Brand kit**: logos, colours, templates (stored files, downloadable).
- **One-click "publish to site"**: turn approved material into an event post or album on the landing page.
- Video: store **links** (YouTube unlisted / Drive) rather than uploading video files, to stay within free storage.

### 4.8 Treasurer

**Your requirements**
1. **Membership payment tracking**: list of payments (member, amount, period, bank slip), **verify/reject** with reason, totals, outstanding list.
2. **Membership fees and bank details**: the Treasurer **sets the fee amounts and the club's bank details** (bank, branch, account name, account number, payment reference) in their own view (D19, decision 81); the "Become a member" and renewal forms show the current ones. If no bank details are set, the forms say so and do not ask for payment. Every change is audit-logged.
3. **Recurring payments**: the club's repeating costs (e.g. **domain renewal**, hosting add-ons, subscriptions, venue hire). Each has a name, payee, amount, frequency (monthly / yearly / custom), **next due date** and reminder offsets. The Treasurer gets reminders before it's due (in-app + email, and on the Treasurer dashboard); marking one as paid records the expense (with receipt) and rolls the due date forward.

**💡 Recommendations (answering "other budget tracking?")**
- **Simple ledger**: income and expenses with category, date, description, receipt upload, and who recorded it. Categories configurable (membership fees, sponsorships, event costs, refreshments, printing, prizes…).
- **Event budgets**: plan vs actual per event (e.g. open house: planned LKR X, actual Y).
- **Reimbursement claims**: ExCo member submits a claim + receipt → Treasurer approves → marks paid.
- **Sponsorship tracking**: sponsor, promised amount, received, what they get in return.
- **Monthly / term financial report**: auto-generated summary for ExCo and the President, exportable to CSV.
- No payment gateway (D8; gateways charge fees). The system records and verifies bank transfers only.

### 4.9 Secretary

**Your requirements**
1. **Log meeting minutes** using a **template per meeting type** (club meeting, ExCo meeting, special).

**💡 Recommendations**
- **Minutes pre-filled from the meeting record**: date, venue, attendance (from the attendance module), role players, awards, so the Secretary only writes the discussion.
- **Action items**: owner and due date, linked to the ExCo task board.
- **Document archive**: constitution, letters, official correspondence log.
- **Agenda for ExCo meetings** (separate from club meeting agendas).

### 4.10 President

**Your requirements**
1. **Overall status view**: attendance dashboard, CC levels of **members vs ExCo separately**, and the status of every other area.

**Dashboard tiles (proposal)**
- Attendance trend per meeting; members vs prospects; average attendance.
- Membership: active / grace / expired; renewals due this month; receipts pending verification.
- Education: CC progress distribution (members vs ExCo); speeches this month; role coverage; upcoming meetings with open roles.
- GotM: last **announced** winners only (D13).
- Finance: balance, income vs expense this term, pending verifications and claims.
- PR: content pending approval.
- ExCo tasks: overdue items per position.

**💡 Recommendations**
- **Read access to everything** by default, with write access only where configured.

### 4.11 Sergeant-at-Arms

**Responsibilities in the system**
- **Meeting logistics checklist** per meeting: venue booked, equipment (mic, projector, timer lights), refreshments, banners, setup/teardown, with an owner for each item. Created automatically with each meeting.
- **Inventory**: club property (banners, gavel, timer device, stationery), who holds it, its condition.

**Super Admin controls**: logistics checklist template, inventory categories.

### 4.12 Immediate Past President (IPP)
- Read-only President view: the President dashboard and every team dashboard (§3.7, §4.10).

### 4.13 Additional Roles
- Each additional role gets a lightweight workspace: its tasks, a notes page, and whatever permissions Super Admin assigns (e.g. a Webmaster could get content-editing rights).

---

## 5. Data model (core tables)

> Naming: `snake_case`, UUID primary keys, `created_at/updated_at/created_by`, soft delete (`deleted_at`) on user-facing entities.

**Identity & access**
- `users` (is_super_admin, student_id UNIQUE, email UNIQUE, name, phone, faculty, year, photo_url, status, email_verified_at, password_hash)
- `sessions` (token hash, user_id, expires_at, ip, user_agent)
- `terms` (name, start_date, end_date, is_current)
- `teams` (key, name, description, is_special: president/ipp/additional, sort_order)
- `team_tiers` (team_id, term_id, level 1..n, title_pattern, seat_count, is_lead, reports_to_tier_id) — level 1 is required, others optional
- `positions` (term_id, team_id, tier_id, title, seat_count, reports_to_position_id NULLABLE) — generated from tiers, editable; additional roles are positions in the "Additional Roles" team
- `position_holders` (user_id, position_id, term_id, delegated_from NULLABLE) UNIQUE(user_id, term_id)
- `permissions` (key, description); `permission_grants` (grantee_type: base_role/team/tier/position, grantee_id, permission_key, scope)
- `audit_log` (actor_id, action, entity, entity_id, before JSONB, after JSONB, at, ip)

**Configuration**
- `settings` (key, value JSONB, type, schema JSONB, updated_by)
- `lookup_lists` / `lookup_items` (list_key, value, label, sort, active)

**Membership**
- `membership_requests` (user_id, type: join/renew, member_details JSONB, payment_id, status: pending/accepted/rejected, decided_by, decided_at, reject_reason)
- `membership_periods` (user_id, start_date, end_date, status, payment_id)
- `payments` (user_id, amount, purpose, slip_file_id, status, verified_by, verified_at, reject_reason)

**Meetings & education**
- `meetings` (number, title, theme, type, starts_at, ends_at, venue_id/online_url, status: draft/published/completed/cancelled, agenda JSONB)
- `meeting_templates` (name, role_type_ids + order, agenda items JSONB, default venue, default notice text) — Super Admin
- `role_types` (name, description, responsibilities, time_limits, default_points, is_speaker_role, active) — Education CRUD
- `meeting_roles` (meeting_id, role_type_id, assignee_id NULLABLE, status: open/assigned, notified_at)
- `cc_projects` (number, title, objectives_summary, time_min, time_max, active) — Education CRUD
- `artifacts` (owner_type: role_type/cc_project/position, owner_id, title, note, url NULLABLE, file_id NULLABLE, sort_order) — the useful artifacts area
- `speeches` (user_id, cc_project_id, meeting_id, title, evaluator_id, status)
- `evaluations` (speech_id, evaluator_id, content, released_at)
- `mentorships` (mentor_id, mentee_id, start, end); `mentor_notes`

**Attendance**
- `attendance_sessions` (meeting_id, link_token, passcode_encrypted (readable by Membership only), qr_file_id, opens_at, closes_at, regenerated_by)
- `attendance` (meeting_id, user_id NULLABLE, student_id, guest_name, method: link/manual, marked_at, marked_by, ip) UNIQUE(meeting_id, student_id)

**GotM**
- `point_rules` (key, label, category, points, is_auto, active)
- `point_entries` (user_id, rule_id, points, month, source_entity, reason, awarded_by, status)
- `gotm_months` (month, status: open/decided/announced, winner_id, tie_broken_by, announced_by, announced_at, notes)
- `wall_of_glory_entries` (category: gotm/competition/exco/other, title, person/team, date, image, description, sort) — manual only
- `awards` (meeting_id, award_type, user_id, recorded_by) — Membership team
- `competitions` + `competition_participants` (result)

**Content & PR**
- `pages`, `sections`, `history_items`, `success_stories`, `events`, `albums`, `album_photos`, `notices`
- `marketing_items` (media_url, caption, status, approved_by)

**Finance**
- `fee_schedules` (amount, applies_to: join/renew, effective_from, set_by)
- `bank_details` (bank, branch, account_name, account_number, payment_reference, effective_from, set_by)
- `recurring_payments` (name, payee, amount, frequency, next_due_date, reminder_offsets, active), `recurring_payment_runs` (recurring_payment_id, due_date, paid_at, ledger_entry_id)
- `ledger_entries`, `budgets`, `budget_lines`, `reimbursement_claims`, `sponsors`

**Secretary & ExCo**
- `minutes` (meeting_id, template_id, content, visibility), `minute_templates`, `action_items`, `exco_tasks`, `handover_notes`
- `logistics_checklists` (meeting_id, items JSONB), `inventory_items` (name, category, holder_id, condition)

**Platform**
- `notifications` (user_id, type, title, body, link, read_at), `email_outbox` (pg-boss jobs), `files` (storage_key, mime, size, visibility, owner)
- `import_jobs` (type, file_id, mapping JSONB, status: uploaded/validated/committed/failed, report JSONB, run_by)

---

## 6. Key flows

### 6.1 Create a meeting (one click after filling the template)
1. Education → **New meeting** → template (Super Admin-configured) pre-fills roles, agenda and defaults → Education fills date, time, location, theme, role players, speakers (+ CC project) and evaluators → **Create**.
2. In one transaction the meeting is saved as `published`; then jobs are queued:
   - meeting notice → everyone (in-app + email) + public notices page;
   - assignment notification → each role player and speaker (status `Assigned`), linking to their role page and artifacts;
   - attendance session → link token + passcode (passcode visible to Membership team only);
   - QR code of the attendance link → generated (`qrcode` npm package, MIT) and stored as a PNG → sent to all ExCo with a download button;
   - Sergeant-at-Arms logistics checklist created from its template.
3. One reminder to assignees before the meeting (offset configurable, e.g. 2 days).
4. Edits → diff → notify only affected people (time/location change → everyone).

### 6.2 Attendance link
1. Link: `/<site>/a/<random-token>`, also as a downloadable QR code sent to all ExCo (§4.5.4).
2. Opens from `starts_at − X min` to `ends_at + Y min` (configurable). The **passcode** is visible only to the Membership team, who announce or display it at the venue; they can regenerate it at any time (e.g. if it leaks).
3. Person enters **student ID + code**. Server checks: window open, code matches, student ID known (if unknown → asks for name + email and records a **guest/first-timer** entry, and invites them to register), not already marked.
4. Rate-limited per IP and token to stop guessing.
5. On success: attendance saved → GotM attendance points auto-created (if the rule applies) → Membership Committee dashboard updates.
6. Manual corrections by the Membership Committee require a reason (audit-logged).

### 6.3 Prospect → member
1. At registration the person answers the sign-up questions (decision 79; fields configurable by the Membership team and Super Admin). If they pick "official member", they pay by bank transfer and upload the receipt in part 2 → status `Pending verification`. The "official member" answer shows the fee. If they pick "not yet", they skip part 2, stay a Prospect and can click **Become a member** later to pay and upload the receipt.
2. Treasurer gets a task (in-app + email) → checks the receipt against the bank statement → **accepts** or **rejects with a reason**.
3. **Accepted** → system creates a `membership_period` (dates from settings) → status `Active` → welcome email → Member features unlock → Membership and Education teams are notified (welcome + mentor assignment).
4. **Rejected** → prospect sees the reason and can upload a corrected receipt.

No Membership Committee approval and no prerequisites.

### 6.4 Renewal (12 months from payment)
Daily scheduled job checks `membership_periods.end_date` → sends reminders on configured offsets → on expiry moves to `Grace` (configurable days) → then `Expired` (access drops to prospect level). Renewal follows 6.3 (details pre-filled; member just confirms, pays and uploads the receipt).

### 6.5 Gavelier of the Month
Points accrue all month (auto + manual), visible per person only to themselves and to the Membership team → at month end the Membership team gets a "Decide GotM" task → apply eligibility → if tied, the Membership lead picks → **Accept** (status `decided`, still hidden) → **Send out** (status `announced`): announcement to everyone in-app + email, month locked. Nothing is written to the Wall of Glory.

---

## 7. Non-functional requirements

### 7.1 Security
- Session cookies: `HttpOnly`, `Secure`, `SameSite=Lax`, served same-origin via the Cloudflare proxy. Sessions are stored in DB so they can be revoked.
- CSRF protection for state-changing requests; strict CORS.
- Argon2id passwords; email verification; password reset tokens (single-use, 30 min).
- Login, register and attendance endpoints are rate-limited.
- Authorization enforced in the backend for every endpoint, including scope checks (`self`/`assigned`/`all`).
- Private files (bank slips, receipts) served via short-lived signed URLs only.
- Secrets only in host environment variables; never in the repo.
- Dependency scanning (GitHub Dependabot, free).

### 7.2 Reliability on free tiers
- Expect cold starts; the UI shows a friendly "waking up the server…" state.
- All email/notification sends go through the job queue with retries, so nothing is lost if the provider hiccups.
- **Backups**: Neon has point-in-time restore inside its limits; additionally a weekly GitHub Actions job runs `pg_dump`, **encrypts** it (age), and keeps it as a workflow artifact with limited retention. Restore drill once per term.

### 7.3 Privacy (Sri Lanka PDPA, Act No. 9 of 2022)
- Collect only what's needed; privacy notice on registration; consent checkbox.
- Each team's leader and assistant can see a member's phone number; email and other personal details are for Membership only (§3.4).
- Data export and account deletion requests handled through the Control Center.
- Retention policy for expired accounts and payment slips (configurable).

### 7.4 Performance & UX
- **Desktop and mobile are equal targets** (D15): every screen is designed for both, including ExCo workspaces, team dashboards, meeting creation and the Control Center. Desktop layouts use the extra space (multi-column dashboards, full data tables); mobile layouts adapt (tables become cards, actions stay within thumb reach). Tested at 360 px, 768 px and 1280 px+ widths, on Chrome/Edge/Firefox desktop and on Android Chrome and iOS Safari.
- The attendance QR is downloadable on mobile (save to photos) as well as desktop.
- 💡 Installable as a **PWA** ("Add to home screen"), free, no app store needed.
- Target: public pages < 2 s on 4G once warm; API p95 < 300 ms once warm.
- Accessibility: WCAG 2.1 AA basics (Radix components help).

### 7.5 Observability
- Structured logs; request IDs; Sentry (optional); a "System health" page in the Control Center showing DB size vs the 1 GB limit, job failures, and last scheduled-job run.

---

## 8. Architecture

### 8.1 Shape: modular monolith
One Node.js service, split internally into modules with clear boundaries. Microservices would add cost and ops burden for no benefit at this scale.

```
Browser ──► Cloudflare Pages (React SPA + pre-rendered public pages)
              │  /api/*  (Pages Function proxy, same origin)
              ▼
           Render (Node API, Docker) ──► Neon Postgres
              │            │
              │            └─► pg-boss job queue (in Postgres)
              ├─► Cloudinary (images, private slips)
              └─► Brevo HTTP API (email)
GitHub Actions cron ──► /internal/jobs/tick (secret header)
cron-job.org ──► /livez (keep-warm, no DB)
```

### 8.2 Repository layout (monorepo)
```
sliit-gavel/
├── api/                      # Node.js + TypeScript backend (Fastify)
│   ├── src/server.ts         # entry point: wiring only
│   ├── src/
│   │   ├── platform/         # config, db, http, later auth, rbac, audit, settings, storage, mailer, jobs
│   │   ├── identity/         # users, sessions, terms, positions
│   │   ├── content/          # landing page CMS
│   │   ├── membership/       # join/renew requests, periods, renewals
│   │   ├── payments/         # slips, verification
│   │   ├── meetings/         # meetings, roles, agenda, notices
│   │   ├── attendance/
│   │   ├── education/        # cc, speeches, evaluations, mentors
│   │   ├── gotm/             # points, rules, month close
│   │   ├── finance/          # ledger, budgets, claims
│   │   ├── secretary/        # minutes, action items
│   │   ├── pr/               # marketing items
│   │   └── dashboard/        # president/committee aggregates
│   └── db/migrations/        # drizzle-kit SQL migrations
├── packages/shared/          # Zod schemas + types shared by api and web (added when first needed)
├── web/                      # React app
│   ├── src/app/              # routes, layouts
│   ├── src/features/<module>/  # mirrors backend modules
│   ├── src/features/control/   # Super Admin Control Center
│   ├── src/lib/api/          # API client (uses the shared schemas)
│   └── functions/api/[[path]].ts  # Cloudflare Pages proxy
├── docs/                     # this plan, ADRs, onboarding
└── .github/workflows/        # CI, deploy, cron jobs, backups
```

Each backend module owns its tables, SQL, handlers, permissions, settings registrations, and audit events. Modules talk to each other through TypeScript interfaces or **domain events** (e.g. `attendance.marked` → GotM listens and awards points), which keeps GotM rules decoupled.

### 8.3 API conventions
- REST, JSON, `/api/v1/...`; Zod schemas for each route first (validation + types shared with the web app), then the handler.
- Pagination: cursor-based for lists; filtering via query params.
- Errors: RFC 9457 problem+json.
- All timestamps UTC in the DB; displayed in Asia/Colombo.

---

## 9. Delivery phases

Every phase ships its **Super Admin controls**, **permissions**, **audit events**, **settings**, and **tests**. Each phase ends with a demo to the ExCo.

### Indicative timeline

Target: core site live **by around the end of February 2027**, with 2–4 developers, working with AI assistance. These dates are a guide, not a commitment. Phase 1 runs in parallel with Phases 0 and 2 because it is mostly frontend work.

| Phase | Scope | Indicative window |
|---|---|---|
| 0 | Foundations + AI-dev docs | 8 – 21 Dec 2026 |
| 1 | Public landing page (parallel) | 15 Dec 2026 – 10 Jan 2027 |
| 2 | Prospects & membership + spreadsheet import | 4 – 17 Jan 2027 |
| 3 | Meetings & attendance | 18 – 31 Jan 2027 |
| 4 | Gavelier of the Month (moved ahead, D23) | 1 – 14 Feb 2027 |
| 5 | Education | 15 – 28 Feb 2027 |
| 6 | Secretary, Treasurer, PR | March 2027 |
| 7 | President & ExCo tools | March 2027 |

If time runs short, Phases 6–7 move after launch; Phases 0–4 are the minimum for launch. The December holidays and exam periods will affect this; adjust after Phase 0.

### Phase 0: Foundations
- Repo, CI (lint, test, build), environments (local via Docker Compose; production on free tiers), deploy pipelines.
- **AI-development docs**: `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md` (§10.4), onboarding guide.
- Re-verify free-tier limits and record them.
- Auth (register, login, verify email, reset password), sessions.
- Users (with the Super Admin flag on member accounts), terms, teams, tiers, positions, position holders (hierarchical ExCo, §3.2), position artifacts areas, single-login navigation with My Gavel + ExCo workspace (§3.6).
- RBAC engine + permissions editor.
- Settings registry + lists manager.
- Audit log.
- Notifications (in-app + email via job queue) + templates.
- File storage abstraction.
- **Import framework** (§10.5): upload → map columns → validate → dry run → commit.
- **Control Center shell**: Users & roles, Org structure editor, Permissions, Settings, Lists, Audit log, Notifications, Import, System health, View-as.

### Phase 1: Public landing page
- All 9 landing sections; Wall of Glory managed manually (D14); public notices show role players.
- **Control Center**: content manager for every section, Wall of Glory editor.

### Phase 2: Prospects & membership
- Prospect profile, "Become a member" form (details + receipt upload), Treasurer fee and bank details + accept/reject, 12-month membership periods, renewal reminders, grace/expiry, Membership team's period/grace/reminder settings and member form editor (add, change, remove fields).
- **Spreadsheet import**: existing members and membership periods (accounts get a "claim your account" email to set a password).
- **Control Center**: member details form fields, manual status overrides, Super Admin cap.

### Phase 3: Meetings & attendance
- Meeting role catalogue + CC projects (Education CRUD) with artifacts areas; meeting templates; one-click meeting creation; automatic notice, assignment notifications, attendance link + Membership-only passcode, QR sent to ExCo; public notices (with role players); manual attendance; attendance history for users; role tracking per member per meeting.
- **Spreadsheet import**: past attendance and role history.
- Team dashboards framework (§3.7) with Education and Membership dashboards first; other teams' dashboards ship with their phase.
- Sergeant-at-Arms logistics checklist (inventory can slip to Phase 6).
- **Control Center**: meeting templates, venues, notification texts, attendance window/passcode settings, logistics checklist template, dashboard tile configuration.

### Phase 4: Gavelier of the Month
- Meeting awards (Membership team), point rules, automatic points from events, manual points, member "My marks" view, private leaderboard, decide → accept → send out flow, competitions register.
- **Spreadsheet import**: past GotM winners/points if they exist.
- **Control Center**: award types, point rules, eligibility, month unlock.

### Phase 5: Education
- CC tracker, speech scheduling, free-text evaluations (draft/release), mentor assignment + notes.
- **Spreadsheet import**: existing CC progress.
- **Control Center**: evaluation settings.

### Phase 6: Secretary, Treasurer, PR
- Minutes templates + pre-filled minutes + action items; recurring payments with due-date reminders; finance ledger, budgets, reimbursement claims, sponsors, reports; PR material sharing + approval.
- **Control Center**: minute templates, finance categories, PR workflow settings.

### Phase 7: President & ExCo tools
- President dashboard (all teams), IPP read-only view, ExCo task board, term handover.
- **Control Center**: handover templates.

### Later (backlog)
- PR Marketing Tracker. Speech slot requests. Telegram/WhatsApp share links. Analytics.

---

## 10. Engineering workflow

### 10.1 Practices
- Trunk-based development with short-lived feature branches; PR review required (at least 1 reviewer).
- Conventional commits; automated changelog.
- **Architecture Decision Records** (`docs/adr/`) for every significant choice, mirrored in the project Decision Log.
- Environments: `local` (Docker Compose: Postgres + API + web), `preview` (Cloudflare Pages preview per PR + a Neon branch), `production`.
- Seed script with realistic fake data (no real student data in non-prod).

### 10.2 Definition of Done (per feature)
- [ ] Backend endpoints with Zod request/response schemas (shared with the web app)
- [ ] Permissions registered and enforced (with scope)
- [ ] Settings registered in the settings registry (no hard-coded config)
- [ ] Super Admin Control Center screens for its entities/config
- [ ] Audit log events for every write
- [ ] Notifications (if any) via templates
- [ ] Unit tests (domain logic) + integration tests (DB via Testcontainers or Compose) + key UI flows (Playwright)
- [ ] Desktop and mobile layouts both checked
- [ ] Docs updated (knowledge base + decision log)

### 10.3 Testing
- API: Vitest (`it.each` tables) and Fastify's `app.inject()` for HTTP tests; integration tests against a real Postgres.
- Frontend: Vitest + React Testing Library; Playwright for critical paths (register, attendance, create meeting (notice + assignments + QR), month close).
- Authorization tests: for each endpoint, assert who is allowed and who is denied.

### 10.4 AI-assisted development docs (Phase 0)

The team is new to backend development and will build with AI coding assistants, so the repo carries explicit instructions for both humans and agents.

| File | Audience | Contents |
|---|---|---|
| `CLAUDE.md` | Claude Code | Imports `AGENTS.md` (`@AGENTS.md`) and adds only Claude Code specifics. The rules themselves live in `AGENTS.md`: project summary; stack and versions; how to run, test, lint, migrate, generate migrations (drizzle-kit); module layout and where new code goes; the Definition of Done (§10.2); conventions (errors, logging, naming, SQL style); permission/settings/audit patterns with a worked example; "never do" rules (no secrets in code, no direct SQL string building, no skipping authorization checks, no new paid services); links to this plan and the decision log |
| `AGENTS.md` | Every AI coding agent (and humans) | **Single source of truth** for the rules above, tool-neutral. `AGENTS.md` (plural) is the name most agents read by convention (decision 52) |
| `CONTRIBUTING.md` | Human developers | Local setup (Docker Compose), branching and commit conventions, PR checklist, how to review AI-generated code (read every line, run tests, check authorization), how to add a module, a migration, a permission, a setting, a Control Center screen |

Keep the rules in one place and have the others point to it to avoid drift. Update them whenever a convention changes (part of the Definition of Done).

### 10.5 Importing existing spreadsheets

Existing data (members, membership periods, attendance, roles, CC progress, possibly GotM history) is in spreadsheets and must be imported.

- **Import wizard in the Control Center**: upload `.xlsx` or `.csv` (read with `exceljs`, MIT-licensed) → choose the import type → **map columns** to fields → **validate** (student ID format, duplicates, unknown meetings/roles, dates) → **dry run** report (rows to create/update/skip, with reasons) → **commit**. Each run is stored with its report and can be audited.
- **Idempotent**: re-running the same file doesn't create duplicates (matched on student ID, meeting date, etc.).
- **Imported members** get a "claim your account" email to set their password.
- **Order**: members → membership periods → meetings → attendance → role history → CC progress → GotM history.
- **Before Phase 2**: share the current spreadsheets (or anonymised copies) so the mappings and cleaning rules can be defined (TODO).

---

## 11. Risks & mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Render free service sleeps (~1 min wake-up) | First visitor waits; attendance at meeting start could be slow | Keep-warm ping during active hours; pre-warm 30 min before each meeting via scheduled job; friendly loading state |
| Free-tier limits/terms change | Outage or forced migration | Provider interfaces; documented alternatives (Koyeb/Fly/Oracle Free VM for API; Supabase for DB); usage on the System health page |
| Neon 1 GB storage | DB fills with files | Never store files in DB; prune logs; monitor size |
| Developer turnover each year | Codebase rots | Strict TypeScript and readable code, onboarding guide, ADRs, handover module, CI quality gates |
| Team new to backend work, relying on AI-generated code | Subtle bugs, inconsistent patterns, security gaps | `AGENTS.md` rules, one reference module built first as the pattern to copy, mandatory human review + tests in CI, authorization tests per endpoint |
| Messy spreadsheet data | Wrong or duplicate records after import | Validation + dry run + idempotent imports (§10.5) |
| Attendance gaming (sharing the code) | Inflated GotM points | Time window + Membership-only passcode they can regenerate + manual audit by Membership team + IP/device anomaly flag |
| Personal data leak | Reputational/legal | §7.1/§7.3; least-privilege defaults; audit log |
| Scope creep | Never ships | Phased delivery; backlog for recommendations not accepted |

---

## 12. Open questions

Answered items are now in §1 and the decision log. Still open (also tracked in `SLIIT-Gavel-Website-TODO.md`):

1. **Additional Roles**: which additional roles exist and what each one does (not decided yet).
2. **Domain**: you have one; its details (name, registrar, renewal date) are to be defined later. Needed for Phase 0 deployment and as the first recurring payment.
3. **Spreadsheets**: copies (or anonymised samples) of the current spreadsheets, to define the import mappings.

---

## 13. Glossary

| Term | Meaning |
|---|---|
| ExCo | Executive Committee |
| Team | Functional ExCo unit (Membership, Education, PR, Sergeant-at-Arms, Secretary, Treasurer, President, IPP, Additional Roles) |
| Tier | Level inside a team: Lead (VP) → Assistant VP → Standing Committee |
| IPP | Immediate Past President |
| AVP | Assistant Vice President |
| Recurring payment | A repeating club cost (e.g. domain renewal) with a due date the Treasurer is reminded about |
| CC | Competent Communicator: the 10-project speech manual |
| GotM | Gavelier of the Month |
| Term | One ExCo year (e.g. 2026/27) |
| Position | An ExCo seat held by one person in a term |
| Control Center | Super Admin area for configuring everything |
| Settings registry | Central, typed store of all configurable values |
| Meeting template | Super Admin-defined starting point for a meeting: roles, agenda, timings, defaults |
| Artifacts area | List of useful links and files attached to a meeting role or CC project |
| Team dashboard | Status landing screen of each ExCo team's workspace |
