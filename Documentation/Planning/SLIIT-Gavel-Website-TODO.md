# SLIIT Gavel Website: TODO

Open items to resolve. Tick them off and move the answer into the plan and the decision log.

## Reminders for you
- [ ] **Define the domain**: name, registrar, renewal date and cost. Needed for Phase 0 deployment, and it becomes the Treasurer's first recurring payment.
- [ ] **Decide the Additional Roles**: which ones exist and what each one does.
- [ ] **Share the existing spreadsheets** (members, attendance, roles, CC progress, GotM history), or anonymised samples, so the import mappings can be defined before Phase 2.
- [ ] **Design the club logo and any brand artwork.** Until then the site uses the general Gavel Clubs badge.

## Questions still open (plan §12)
- [x] Evaluations: the assigned evaluator, or the Education team if the evaluator doesn't (decision 70)
- [x] Members see their own running GotM points during the month (decision 69)
- [x] The PR team can edit the Wall of Glory as well as Super Admin (decision 71)
- [x] AI-docs filename: `AGENTS.md` (decision 52)

## Phase 0 setup
- [x] Write `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md` (plan §10.4, GV-10)
- [x] Re-verify free-tier limits (Render, Neon, Cloudflare Pages, Cloudinary, Brevo): recorded in the knowledge base (GV-11)
- [ ] **Node migration:** run `npm install` in `api/` and commit `api/package-lock.json` (CI, Docker and Render need it), then run `npm run lint`, `npm run typecheck` and `npm test` there
- [ ] If Cloudflare Pages is already set up, change its `NODE_VERSION` variable from 22 to 26 (decision 63)
- [ ] Do the one-time hosting setup in `Documentation/Deployment.md` (Neon, Render, Cloudflare Pages, cron-job.org)
- [ ] Create accounts for the free services under a club email, not a personal one
