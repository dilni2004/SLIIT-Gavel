# SLIIT Gavel Website: Product & Engineering Plan

| | |
|---|---|
| **Version** | 0.3 (draft for review): hierarchical ExCo teams, single login, simplified join flow |
| **Date** | 2026-12-04 |
| **Status** | Planning. Open questions in §12 must be answered before Phase 1 starts |
| **Stack** | React (frontend) · Go (backend) · PostgreSQL · free tiers / open source only |

---

## 0. How to read this document

- **§1–2**: Decisions already made and the tech stack (including the Go vs Node vs Python verdict).
- **§3**: Access model. Who can see and do what, and how the Super Admin "Control Center" works.
- **§4**: Features, module by module. Each module lists **Your requirements**, **Super Admin controls** (built in the same phase) and **Recommendations** (items I've added for you to accept or reject; marked 💡).
- **§5–8**: Data model, key flows, non-functional requirements, architecture.
- **§9**: Delivery phases. Each phase ships its Super Admin controls alongside it.
- **§10–13**: Engineering workflow, risks, open questions, glossary.

---

## 1. Decisions confirmed so far

| # | Decision | Source |
|---|---|---|
| D1 | Backend: Go. Frontend: React. DB: PostgreSQL | Requirement |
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

---

## 2. Tech stack

### 2.1 Backend language: is Go the right call?

**Verdict: yes, keep Go**, with one condition (team continuity, below).

| Criterion | Go | Node (TypeScript) | Python (Django/FastAPI) |
|---|---|---|---|
| Fits free-tier RAM (~512 MB) | ✅ Excellent (~20–40 MB) | ⚠️ OK (~100–200 MB) | ⚠️ OK (~100–250 MB) |
| Cold start after free-tier sleep | ✅ Very fast (single static binary) | ⚠️ Slower | ⚠️ Slower |
| Deployment | ✅ One binary in a tiny Docker image | npm deps | pip deps |
| Type safety / refactor safety | ✅ Strong | ✅ Strong (TS) | ⚠️ Weaker |
| Shared types with React | ⚠️ Needs codegen (solved via OpenAPI, §8) | ✅ Native | ⚠️ Needs codegen |
| Speed of building CRUD/admin | ⚠️ More boilerplate | ✅ Good | ✅ Best (Django Admin is free out of the box) |
| Student-club maintainability | ⚠️ Fewer SLIIT students know Go | ✅ Most know JS | ✅ Many know Python |

**Why Go wins here:** free tiers are memory-constrained and sleep when idle, and Go's small footprint and instant startup suit that well. Go is also strict and explicit, which keeps a codebase readable as ExCo developers change every year.

**The condition:** a Gavel club's dev team turns over annually. If the people who will maintain this next year don't know Go, Node + TypeScript is the safer choice. Django's built-in admin would cover part of the Control Center, but your requirement for a feature-by-feature, custom Control Center means you'd be building custom UI anyway, so that advantage is smaller than it looks.

Mitigations if you keep Go: generated SQL (sqlc) and a generated API spec (OpenAPI) cut boilerplate. A `CONTRIBUTING.md` and an onboarding guide for the next term's developers are part of Phase 0.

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
| API types | `openapi-typescript` generated from the backend spec | Shared types without sharing a language |
| **Backend** | Go 1.2x | §2.1 |
| HTTP router | `chi` | Small, idiomatic, middleware-friendly |
| DB driver | `pgx/v5` | Best Postgres driver for Go |
| SQL | `sqlc` (type-safe Go generated from SQL) | No ORM magic; real SQL; type safety |
| Migrations | `goose` | Versioned SQL migrations |
| Background jobs | `river` (Postgres-backed job queue, OSS) | Email retries, scheduled jobs, no Redis needed |
| API contract | OpenAPI 3 spec + `oapi-codegen` | Single source of truth for FE/BE |
| Validation | `go-playground/validator` | Request validation |
| Logging | `log/slog` (std lib) | Structured logs |
| Password hashing | Argon2id | Current best practice |
| **Database** | PostgreSQL 16+ | Required |
| **Hosting: frontend** | Cloudflare Pages (free) | Static hosting with a global CDN, generous free tier, always on |
| **Hosting: API** | Render free web service (Docker) | Free; spins down after 15 min idle, ~1 min wake-up (see §11 risks) |
| **Hosting: DB** | Neon free plan | Always-free Postgres: 1 GB storage, 100 CU-hours/month, scales to zero when idle. Render's free Postgres **expires**, so don't use it |
| Same-origin API proxy | Cloudflare Pages Function proxying `/api/*` to Render | Keeps auth cookies first-party (no paid custom domain needed) |
| **File/image storage** | Cloudinary free tier (public images); private/authenticated assets for payment slips | Render's disk is ephemeral, so uploads can't live on the server |
| **Email** | Brevo free tier via **HTTP API** (fallback: club Gmail via SMTP) | Free daily quota; HTTP API avoids SMTP port restrictions on free hosts |
| **Scheduled jobs trigger** | GitHub Actions cron calls a protected `/internal/jobs/tick` endpoint + `river` periodic jobs | A sleeping free server can't run its own cron reliably |
| **Keep-warm ping** | cron-job.org (free) pings `/healthz` every 10 min during active hours | Reduces cold starts for members |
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
| **Prospect** | Registered, not (yet) a paid member | Self-registers with student ID + email |
| **Member** | Paid, active membership period | Membership approved + payment verified |
| **ExCo** | Member holding an ExCo **position** for the current term (always also a Member; see §3.6) | Assigned by Super Admin (or President, if allowed) |
| **Super Admin** | System owner(s) | Assigned by another Super Admin only; separate from ExCo positions |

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
- The structure is **copied forward** when a new term is created, then edited. Past terms stay frozen for history and the Wall of Glory.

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

Which optional tiers exist for 2026/27 is an open question (§12).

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
- An **org chart** (generated from the structure) is shown on the Intro / "Current ExCo" page and in the Wall of Glory for past terms.

### 3.3 Permission design (RBAC + scopes)

- Every action is a **permission string**, e.g. `meeting.create`, `attendance.mark`, `cc.evaluate`, `payment.verify`, `gotm.award.manual`.
- Each permission has a **scope**: `self`, `assigned` (e.g. my mentees, my role assignments), or `all`.
- **Base role permission sets**: Prospect, Member.
- **Tier and position permission sets**: permissions are attached at three levels, from general to specific: **team** (everyone in the team), **tier** (e.g. all VPs, all Standing Committee members of that team) and **individual position** (overrides). **Super Admin can edit these mappings** in the Control Center, so if the Secretary should also create meetings next year, nobody has to change code.
- **Effective permissions** = base role (Member) ∪ team set ∪ tier set ∪ position overrides, for the current term. The frontend reads `/me/permissions` to build menus. **The backend enforces every permission**; the frontend only hides things.
- **Super Admin** = wildcard `*` + Control Center + "View as" (read-only impersonation of any role, audit-logged) to check what each role sees.

### 3.4 Access matrix (default for team leads, editable by Super Admin)

Columns are teams; AVP and Standing Committee rights inside each team follow the tier rules in §3.2. SaA = Sergeant-at-Arms, IPP = Immediate Past President, SA = Super Admin.

| Capability | Public | Prospect | Member | Edu | Mem. | PR | SaA | Treas. | Sec. | Pres. | IPP | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Landing page, public notices | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Own notices, attendance history, role briefs | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Become a member / renew (details + receipt) | | ✅ | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ (renew) | ✅ |
| Own CC tracker, mentor, GotM points | | | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create meetings, assign roles & speakers | | | | ✅ | | | (view) | | | (view) | (view) | ✅ |
| CC evaluations, mentor assignment | | | | ✅ | | | | | | (view) | (view) | ✅ |
| Attendance admin, membership periods, GotM | | | | | ✅ | | (mark attendance) | | | (view) | (view) | ✅ |
| Accept membership (verify receipt) | | | | | (view) | | | ✅ | | (view) | (view) | ✅ |
| Meeting logistics, show attendance code | | | | (code) | | | ✅ | | | (view) | (view) | ✅ |
| Verify payments, finance ledger | | | | | | | | ✅ | | (view) | (view) | ✅ |
| Marketing material, public content | | | | | | ✅ | | | | (approve) | (view) | ✅ |
| Meeting minutes | | | (published) | | | | | | ✅ | ✅ | (view) | ✅ |
| President dashboard & reports | | | | | | | | | | ✅ | ✅ (read-only) | ✅ |
| Approvals inbox | | | | | | | | | | ✅ | | ✅ |
| Control Center (config, users, audit) | | | | | | | | | | | | ✅ |

Every ExCo member is also a Member, so they also get all Member features in the same login (§3.6).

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

### 3.6 One login: Member view + ExCo view together

ExCo members are members. They have **one account and one login**, with no separate ExCo account and no role switching.

- **Navigation** has two clearly separated areas in the same sidebar:
  - **"My Gavel"** (personal): my notices, my roles and briefs, my attendance, my CC tracker and evaluations, my mentor, my GotM points, my membership and renewal. Identical to what any member sees.
  - **"ExCo workspace"** (only shown while holding a position): my team workspace (e.g. Membership), team task board, the module screens my tier allows, and, for the President/IPP, the President view.
  - Super Admins additionally see **"Control Center"**.
- **Home dashboard** combines both: personal items (e.g. "You're Timer on Friday, brief not acknowledged") above team items (e.g. "3 payment slips waiting").
- **Conflict of interest**: an ExCo member can't approve or verify their own records, e.g. a Treasurer can't verify their own payment slip, an Education member can't release an evaluation of their own speech, a Membership member can't award themselves manual GotM points. These go to another member of the team or to the lead (and, for leads, to the President). Enforced in the backend.
- **When the term ends**, ExCo permissions drop automatically on the term end date; the member view is untouched. Past positions stay on the profile ("VP Membership 2026/27").
- **If an ExCo member's membership lapses**: behaviour is an open question (§12). The default is a warning on their dashboard and an alert to the President, without removing ExCo access.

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
9. **Wall of Glory**: Gavelier of the Month board (current + archive), competition participation and wins, current and previous ExCos.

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
3. **Become a member**: one form with the extra member details + the bank receipt upload. No prerequisites (no minimum meetings or roles). The Treasurer acknowledges and accepts it (§6.3).
4. **Role assignments**: if they're doing a role in a meeting, they see the role brief, the requirements from the Education team, deadlines, and their status. Communication is **tracked** (see 4.5.3).

**💡 Recommendations**
- **Profile** (name, faculty, year, contact, photo; privacy toggles).
- **Role sign-up requests**: a prospect can volunteer for an open role; Education approves.
- **Post-meeting feedback** (1-minute form: rating + comment), visible to the Education Committee.
- **Resource hub**: role guides and how-tos. For CC manual content, store project names, objectives and links only, not copied manual text (Toastmasters copyright).

### 4.3 Member

All Prospect features, plus:

**Your requirements**
1. **CC level tracker**: the 10 classic CC projects; each speech shows date, meeting, status, and the **evaluation once the Education Team releases it**.
2. **Mentor**: see the assigned mentor and contact details.
3. **My marks**: own GotM points for the month and history, with a breakdown of where each point came from (D10).

**💡 Recommendations**
- **Role history**: every role taken, with counts per role type ("You've been Timer 3×, never General Evaluator").
- **Speech slot request**: request the next CC project slot; Education approves and schedules it.
- **Mentor notes**: a shared log between mentor and mentee (meetings held, goals). The Education Committee can view it.
- **Membership card / status**: active until X, with a renewal button and slip upload.
- **Certificates**: auto-generated PDF/printable certificate when CC is completed or for awards (browser print-to-PDF, free).
- **Leaderboard visibility**: monthly GotM leaderboard (top N only, configurable, to keep it motivating rather than shaming).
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
- Per-member CC progress (10 projects), schedule speeches, assign evaluators, **enter evaluations** (draft → released to member).
- Assign/reassign mentors (history kept).
- Role tracking per member: what roles each person has done, filterable by person and by **team** (open question §12: what is a "team"?).

**4.5.2 Prospects**
- Same role tracking for prospects; see which active prospects to encourage to become members.

**4.5.3 Create a meeting**
- Fields: title/theme, meeting number (auto), date, start/end time, **location** (venue list or online link), description.
- **Agenda template**: choose a template (configurable), auto-fills the agenda with roles and timings; editable per meeting.
- **Define roles**: pick role types from the list, assign people (members/prospects/ExCo), mark open roles.
- **Speakers**: assign speaker → CC project → evaluator.
- **Role requirements communication**: per assignment, Education writes requirements/brief (or uses the role type's default brief), sets a deadline (e.g. "send speech title by Wed"), and the system **tracks**: `Assigned → Notified → Seen → Acknowledged → Requirement submitted (e.g. speech title/intro) → Ready`, with reminders and a per-meeting readiness board.
- **Publish**: sends the **notice** automatically (in-app + email) to members, prospects and ExCo, and posts it to the public notices page (configurable what's public).
- **Attendance link** generated automatically (see §6.2). Members, prospects and ExCo enter **student ID + the per-meeting code**.
- Changes after publishing notify only those affected (e.g. a role reassignment).

**Super Admin controls**: agenda templates, meeting role types (with default briefs and default GotM points), venues, CC project list (seeded with the 10 projects), reminder timings, which meeting fields are public.

**💡 Recommendations**
- **Readiness board**: one screen per meeting showing every role and its status (red/amber/green) for the days before the meeting.
- **Role rotation suggestions**: suggest people who haven't done a role yet, to spread opportunities.
- **Live meeting reports**: Timer, Ah-Counter and Grammarian enter their reports on their phones during the meeting; these attach to the meeting record.
- **Awards per meeting** (Best Speaker, Best Evaluator, Best Table Topics, Best Role Player): recorded here and fed **automatically** into GotM points.
- **Table Topics bank**: reusable questions.
- **Educational sessions / workshops** as a meeting type.
- **Printable agenda** (print-to-PDF) for the venue.

### 4.6 Membership Committee

**Your requirements**
1. **Attendance tracking**: per meeting, per person, trends; manual corrections (with reason, audit-logged) for people who couldn't use the link.
2. **Membership period tracking**: start/end dates, status, history of renewals.
3. **Gavelier of the Month point system**:
   - **Point rules** (configurable): attendance, taking roles (per role type), internal/external competitions and events (participation vs win), awards (best speaker/evaluator/role player), helping out, etc.
   - **Automatic points** from system events (attendance logged, role completed, award recorded).
   - **Manual points** with a reason and category (e.g. "helped at open house").
   - **Month close**: committee reviews the leaderboard, applies the **tie-break rule** (configurable), confirms the Gavelier of the Month, and **locks the month**. The result goes to the Wall of Glory.
   - Members see their own points and breakdown (4.3).
4. **Automatic membership renewal notifications**: configurable reminders (e.g. 30 / 7 / 0 days before expiry, then during grace).

**Super Admin controls**: point rules and values, eligibility rules (e.g. ExCo excluded? prospects eligible? minimum attendance?), tie-break order, month lock/unlock (audit-logged), membership period lengths, grace period, reminder schedule, member details form fields.

**💡 Recommendations**
- **New members feed**: see who became a member after the Treasurer accepted their receipt, to welcome them and assign a mentor (with Education). No approval step for this team.
- **Inactive member alerts**: e.g. missed 3 meetings in a row, so the committee can reach out.
- **Prospect conversion funnel**: registered → attended → submitted receipt → accepted.
- **Member directory** (ExCo-only; contact info respects privacy toggles).
- **Point disputes**: a member can flag a points entry; the committee resolves it before month close.
- **Competition & event participation register** (internal/external): who participated, what they won. Feeds GotM and the Wall of Glory.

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

**💡 Recommendations (answering "other budget tracking?")**
- **Simple ledger**: income and expenses with category, date, description, receipt upload, and who recorded it. Categories configurable (membership fees, sponsorships, event costs, refreshments, printing, prizes…).
- **Event budgets**: plan vs actual per event (e.g. open house: planned LKR X, actual Y).
- **Reimbursement claims**: ExCo member submits a claim + receipt → Treasurer approves → marks paid.
- **Sponsorship tracking**: sponsor, promised amount, received, what they get in return.
- **Monthly / term financial report**: auto-generated summary for ExCo and the President, exportable to CSV.
- **Fee settings** live in the Control Center (amount per period, early-bird or discounts if any).
- No payment gateway (D8; gateways charge fees). The system records and verifies bank transfers only.

### 4.9 Secretary

**Your requirements**
1. **Log meeting minutes** using a **template per meeting type** (club meeting, ExCo meeting, special).

**💡 Recommendations**
- **Minutes pre-filled from the meeting record**: date, venue, attendance (from the attendance module), role players, awards, so the Secretary only writes the discussion.
- **Action items**: owner and due date, linked to the ExCo task board.
- **Draft → Approved → Published** (publish visibility: ExCo-only or members).
- **Document archive**: constitution, letters, official correspondence log.
- **Agenda for ExCo meetings** (separate from club meeting agendas).

### 4.10 President

**Your requirements**
1. **Overall status view**: attendance dashboard, CC levels of **members vs ExCo separately**, and the status of every other area.

**Dashboard tiles (proposal)**
- Attendance trend per meeting; members vs prospects; average attendance.
- Membership: active / grace / expired; renewals due this month; receipts pending verification.
- Education: CC progress distribution (members vs ExCo); speeches this month; role coverage; meetings with unready roles.
- GotM: current leaderboard; last winners.
- Finance: balance, income vs expense this term, pending verifications and claims.
- PR: content pending approval.
- ExCo tasks: overdue items per position.

**💡 Recommendations**
- **Approvals inbox** (PR content, membership edge cases, budget items above a threshold).
- **Read access to everything** by default, with write access only where configured.
- **Term report export** for the annual general meeting.

### 4.11 Sergeant-at-Arms

**Responsibilities in the system** (proposed, based on the usual Sergeant-at-Arms role; confirm in §12)
- **Meeting logistics checklist** per meeting: venue booked, equipment (mic, projector, timer lights), refreshments, banners, setup/teardown, with an owner for each item.
- **Venue management**: venue list, capacity, booking contact, booking status per meeting.
- **Attendance desk**: show the per-meeting **attendance code and QR code** on their phone or the projector; mark walk-ins manually (reason logged, visible to the Membership team).
- **Guest/first-timer welcome**: see first-timers who checked in, to greet them and hand them to the Membership team.
- **Inventory**: club property (banners, gavel, timer device, stationery), who holds it, its condition.

**Super Admin controls**: logistics checklist template, venue list, inventory categories.

### 4.12 Immediate Past President (IPP)
- Read-only President view: all dashboards and term reports (§4.10).
- 💡 Can be assigned as an **advisor** on ExCo tasks (comment-only) and can read handover notes from all teams, since the IPP usually guides the new ExCo.

### 4.13 Additional Roles
- Each additional role gets a lightweight workspace: its tasks, a notes page, and whatever permissions Super Admin assigns (e.g. a Webmaster could get content-editing rights).

---

## 5. Data model (core tables)

> Naming: `snake_case`, UUID primary keys, `created_at/updated_at/created_by`, soft delete (`deleted_at`) on user-facing entities.

**Identity & access**
- `users` (student_id UNIQUE, email UNIQUE, name, phone, faculty, year, photo_url, status, email_verified_at, password_hash)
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
- `agenda_templates` (name, items JSONB)
- `role_types` (name, default_brief, default_points, is_speaker_role)
- `meeting_roles` (meeting_id, role_type_id, assignee_id, status, brief, deadline)
- `role_assignment_events` (meeting_role_id, event: notified/seen/acknowledged/submitted/ready, payload, at) ← the tracked communication
- `cc_projects` (number 1–10, title, objectives_summary, time_min, time_max)
- `speeches` (user_id, cc_project_id, meeting_id, title, evaluator_id, status)
- `evaluations` (speech_id, evaluator_id, content, released_at)
- `mentorships` (mentor_id, mentee_id, start, end); `mentor_notes`

**Attendance**
- `attendance_sessions` (meeting_id, link_token, code_hash, opens_at, closes_at)
- `attendance` (meeting_id, user_id NULLABLE, student_id, guest_name, method: link/manual, marked_at, marked_by, ip) UNIQUE(meeting_id, student_id)

**GotM**
- `point_rules` (key, label, category, points, is_auto, active)
- `point_entries` (user_id, rule_id, points, month, source_entity, reason, awarded_by, status)
- `gotm_months` (month, status: open/closed, winner_id, closed_by, notes)
- `awards` (meeting_id, award_type, user_id)
- `competitions` + `competition_participants` (result)

**Content & PR**
- `pages`, `sections`, `history_items`, `success_stories`, `events`, `albums`, `album_photos`, `notices`
- `marketing_items` (media_url, caption, status, approved_by)

**Finance**
- `ledger_entries`, `budgets`, `budget_lines`, `reimbursement_claims`, `sponsors`

**Secretary & ExCo**
- `minutes` (meeting_id, template_id, content, status), `minute_templates`, `action_items`, `exco_tasks`, `handover_notes`

**Platform**
- `notifications` (user_id, type, title, body, link, read_at), `email_outbox` (river jobs), `files` (storage_key, mime, size, visibility, owner)

---

## 6. Key flows

### 6.1 Create & publish a meeting
1. Education creates a draft → chooses agenda template → assigns roles/speakers/evaluators → writes requirements.
2. **Publish** → status `published` → jobs queued: notice email + in-app to the configured audience; role-specific emails to each assignee; public notice page updated; attendance session created (link + code generated, closed until the opening window).
3. Reminders run on schedule (e.g. 3 days and 1 day before) to anyone not yet `Acknowledged/Ready`.
4. Edits after publish → diff → notify only affected people.

### 6.2 Attendance link
1. Link: `/<site>/a/<random-token>` (also as a QR code to display at the venue).
2. Opens from `starts_at − X min` to `ends_at + Y min` (configurable). The **code** is shown to the meeting chair/Sergeant-at-Arms on their phone and announced or displayed at the venue (optionally rotating every N minutes).
3. Person enters **student ID + code**. Server checks: window open, code matches, student ID known (if unknown → asks for name + email and records a **guest/first-timer** entry, and invites them to register), not already marked.
4. Rate-limited per IP and token to stop guessing.
5. On success: attendance saved → GotM attendance points auto-created (if the rule applies) → Membership Committee dashboard updates.
6. Manual corrections by the Membership Committee require a reason (audit-logged).

### 6.3 Prospect → member
1. Prospect clicks **Become a member** → fills in the extra member details (fields configurable by Super Admin) → pays by bank transfer → uploads the receipt → status `Pending verification`.
2. Treasurer gets a task (in-app + email) → checks the receipt against the bank statement → **accepts** or **rejects with a reason**.
3. **Accepted** → system creates a `membership_period` (dates from settings) → status `Active` → welcome email → Member features unlock → Membership and Education teams are notified (welcome + mentor assignment).
4. **Rejected** → prospect sees the reason and can upload a corrected receipt.

No Membership Committee approval and no prerequisites.

### 6.4 Renewal
Daily scheduled job checks `membership_periods.end_date` → sends reminders on configured offsets → on expiry moves to `Grace` (configurable days) → then `Expired` (access drops to prospect level). Renewal follows 6.3 (details pre-filled; member just confirms, pays and uploads the receipt).

### 6.5 Gavelier of the Month
Points accrue all month (auto + manual) → on the configured close day, the committee gets a "Review month" task → disputes resolved → apply eligibility + tie-break → confirm winner → month locked → Wall of Glory + announcement.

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
- Members control visibility of phone/email in the directory.
- Data export and account deletion requests handled through the Control Center.
- Retention policy for expired accounts and payment slips (configurable).

### 7.4 Performance & UX
- Mobile-first (attendance and role briefs are used on phones).
- Target: public pages < 2 s on 4G once warm; API p95 < 300 ms once warm.
- Accessibility: WCAG 2.1 AA basics (Radix components help).

### 7.5 Observability
- Structured logs; request IDs; Sentry (optional); a "System health" page in the Control Center showing DB size vs the 1 GB limit, job failures, and last scheduled-job run.

---

## 8. Architecture

### 8.1 Shape: modular monolith
One Go service, split internally into modules with clear boundaries. Microservices would add cost and ops burden for no benefit at this scale.

```
Browser ──► Cloudflare Pages (React SPA + pre-rendered public pages)
              │  /api/*  (Pages Function proxy, same origin)
              ▼
           Render (Go API, Docker) ──► Neon Postgres
              │            │
              │            └─► river job queue (in Postgres)
              ├─► Cloudinary (images, private slips)
              └─► Brevo HTTP API (email)
GitHub Actions cron ──► /internal/jobs/tick (secret header)
cron-job.org ──► /healthz (keep-warm)
```

### 8.2 Repository layout (monorepo)
```
sliit-gavel/
├── api/                      # Go backend
│   ├── cmd/server/           # main.go
│   ├── internal/
│   │   ├── platform/         # db, auth, rbac, audit, settings, storage, mailer, jobs, http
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
│   ├── db/migrations/        # goose SQL
│   ├── db/queries/           # sqlc SQL
│   └── openapi.yaml          # API contract (source of truth)
├── web/                      # React app
│   ├── src/app/              # routes, layouts
│   ├── src/features/<module>/  # mirrors backend modules
│   ├── src/features/control/   # Super Admin Control Center
│   ├── src/lib/api/          # generated types + client
│   └── functions/api/[[path]].ts  # Cloudflare Pages proxy
├── docs/                     # this plan, ADRs, onboarding
└── .github/workflows/        # CI, deploy, cron jobs, backups
```

Each backend module owns its tables, SQL, handlers, permissions, settings registrations, and audit events. Modules talk to each other through Go interfaces or **domain events** (e.g. `attendance.marked` → GotM listens and awards points), which keeps GotM rules decoupled.

### 8.3 API conventions
- REST, JSON, `/api/v1/...`; OpenAPI spec first → generate server stubs and TS types.
- Pagination: cursor-based for lists; filtering via query params.
- Errors: RFC 9457 problem+json.
- All timestamps UTC in the DB; displayed in Asia/Colombo.

---

## 9. Delivery phases

Every phase ships its **Super Admin controls**, **permissions**, **audit events**, **settings**, and **tests**. Each phase ends with a demo to the ExCo.

### Phase 0: Foundations
- Repo, CI (lint, test, build), environments (local via Docker Compose; production on free tiers), deploy pipelines.
- Re-verify free-tier limits and record them.
- Auth (register, login, verify email, reset password), sessions.
- Users, terms, teams, tiers, positions, position holders (hierarchical ExCo, §3.2), single-login navigation with My Gavel + ExCo workspace (§3.6).
- RBAC engine + permissions editor.
- Settings registry + lists manager.
- Audit log.
- Notifications (in-app + email via job queue) + templates.
- File storage abstraction.
- **Control Center shell**: Users & roles, Org structure editor, Permissions, Settings, Lists, Audit log, Notifications, System health, View-as.
- Onboarding docs for future developers.

### Phase 1: Public landing page
- All 9 landing sections (Wall of Glory shows ExCos + manually entered competitions at first; GotM board fills from Phase 5).
- **Control Center**: content manager for every section.

### Phase 2: Prospects & membership
- Prospect profile, "Become a member" form (details + receipt upload), Treasurer accept/reject, membership periods, renewal reminders, grace/expiry.
- **Control Center**: member details form fields, fee settings, period/grace lengths, reminder offsets, manual status overrides.

### Phase 3: Meetings & attendance
- Create meeting, agenda templates, role types, role/speaker assignment, role requirement communication + tracking, readiness board, publishing notices, public notices, attendance link + code + QR, manual attendance, attendance history for users.
- Sergeant-at-Arms: logistics checklist, venues, attendance desk (code/QR display, walk-ins), first-timer list. Inventory can slip to Phase 6.
- **Control Center**: agenda templates, role types, venues, reminder timings, attendance window/code settings, logistics checklist template.

### Phase 4: Education
- CC tracker (10 projects), speech scheduling, evaluations (draft/release), mentor assignment + notes, role history per person/team, meeting awards.
- **Control Center**: CC project list, evaluation form fields, award types.

### Phase 5: Gavelier of the Month & Wall of Glory
- Point rules, automatic points from events, manual points, member "My marks" view, disputes, month close, leaderboard, Wall of Glory GotM board, competitions register.
- **Control Center**: point rules, eligibility, tie-break order, month lock/unlock.

### Phase 6: Secretary, Treasurer, PR
- Minutes templates + pre-filled minutes + action items; finance ledger, budgets, reimbursement claims, sponsors, reports; PR material sharing + approval.
- **Control Center**: minute templates, finance categories, approval thresholds, PR workflow settings.

### Phase 7: President & ExCo tools
- President dashboard, approvals inbox, ExCo task board, term handover, term report export.
- **Control Center**: dashboard tile configuration, handover templates.

### Later (backlog)
- PR Marketing Tracker. Speech slot requests. Live meeting reports (Timer/Ah-Counter/Grammarian). Table Topics bank. Certificates. Telegram/WhatsApp share links. Point disputes v2. Analytics.

> Phases 4–5 could swap order if GotM is more urgent for the committee. See §12.

---

## 10. Engineering workflow

### 10.1 Practices
- Trunk-based development with short-lived feature branches; PR review required (at least 1 reviewer).
- Conventional commits; automated changelog.
- **Architecture Decision Records** (`docs/adr/`) for every significant choice, mirrored in the project Decision Log.
- Environments: `local` (Docker Compose: Postgres + API + web), `preview` (Cloudflare Pages preview per PR + a Neon branch), `production`.
- Seed script with realistic fake data (no real student data in non-prod).

### 10.2 Definition of Done (per feature)
- [ ] Backend endpoints + OpenAPI spec updated + generated types
- [ ] Permissions registered and enforced (with scope)
- [ ] Settings registered in the settings registry (no hard-coded config)
- [ ] Super Admin Control Center screens for its entities/config
- [ ] Audit log events for every write
- [ ] Notifications (if any) via templates
- [ ] Unit tests (domain logic) + integration tests (DB via Testcontainers or Compose) + key UI flows (Playwright)
- [ ] Mobile layout checked
- [ ] Docs updated (knowledge base + decision log)

### 10.3 Testing
- Go: `testing` + table tests; integration tests against a real Postgres.
- Frontend: Vitest + React Testing Library; Playwright for critical paths (register, attendance, publish meeting, month close).
- Authorization tests: for each endpoint, assert who is allowed and who is denied.

---

## 11. Risks & mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Render free service sleeps (~1 min wake-up) | First visitor waits; attendance at meeting start could be slow | Keep-warm ping during active hours; pre-warm 30 min before each meeting via scheduled job; friendly loading state |
| Free-tier limits/terms change | Outage or forced migration | Provider interfaces; documented alternatives (Koyeb/Fly/Oracle Free VM for API; Supabase for DB); usage on the System health page |
| Neon 1 GB storage | DB fills with files | Never store files in DB; prune logs; monitor size |
| Developer turnover each year | Codebase rots | Go + sqlc readable code, onboarding guide, ADRs, handover module, CI quality gates |
| Attendance gaming (sharing the code) | Inflated GotM points | Time window + optional rotating code + manual audit by Membership Committee + IP/device anomaly flag |
| Personal data leak | Reputational/legal | §7.1/§7.3; least-privilege defaults; audit log |
| Scope creep | Never ships | Phased delivery; backlog for recommendations not accepted |

---

## 12. Open questions (please answer before Phase 1)

1. **"Team"** in "Role tracking per member per team": is this the ExCo team (Membership, Education…), or something else (e.g. groups members are split into)?
2. **Optional tiers for 2026/27**: which teams currently have an Assistant VP and/or a Standing Committee, and how many seats each?
3. **Who can assign ExCo positions**: Super Admin only, or the President too?
3a. **Additional Roles**: which additional roles exist today, and what does each one do?
3b. **Sergeant-at-Arms duties**: confirm the responsibilities in §4.11 (logistics, venue, attendance desk, inventory).
3c. **Lapsed ExCo membership**: if an ExCo member's membership expires mid-term, should ExCo access continue (with a warning), be suspended, or is ExCo exempt from fees?
4. **Membership period**: fixed academic year (all expire on the same date) or rolling (12 months from payment)? Is there a grace period?
5. **Fee**: single amount, or different rates (e.g. new vs renewing, mid-year joiners)?
6. **GotM eligibility**: are ExCo members eligible? Prospects? Can someone win twice in a row?
7. **GotM tie-break rule**: e.g. more meetings attended → more roles → committee vote?
9. **What is public**: should role players' names appear on the public notices page, or only to logged-in users?
10. **Evaluation format**: free text, or a structured form (scores per criterion + comments)? Who can write them (only assigned evaluator, or Education Committee)?
11. **Domain**: is there a club/SLIIT domain or subdomain we can use for free, or do we stay on `*.pages.dev`?
12. **Team & timeline**: how many developers, their experience with Go/React, and any target launch date (e.g. before the next intake)? This decides phase sizes.
13. **Existing data**: is there current member/attendance data (spreadsheets) to import?
14. **Super Admins**: who are they (people), and how many?
15. **Phase priority**: is GotM (Phase 5) more urgent than Education (Phase 4)?

---

## 13. Glossary

| Term | Meaning |
|---|---|
| ExCo | Executive Committee |
| Team | Functional ExCo unit (Membership, Education, PR, Sergeant-at-Arms, Secretary, Treasurer, President, IPP, Additional Roles) |
| Tier | Level inside a team: Lead (VP) → Assistant VP → Standing Committee |
| IPP | Immediate Past President |
| AVP | Assistant Vice President |
| CC | Competent Communicator: the 10-project speech manual |
| GotM | Gavelier of the Month |
| Term | One ExCo year (e.g. 2026/27) |
| Position | An ExCo seat held by one person in a term |
| Control Center | Super Admin area for configuring everything |
| Settings registry | Central, typed store of all configurable values |
| Readiness board | Per-meeting view of whether each role player is prepared |
