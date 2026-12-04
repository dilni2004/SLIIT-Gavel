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
