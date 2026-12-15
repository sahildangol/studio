# Studio

Internal content system for client reels: research, scripts, editing, posting and analytics, one folder per client,
plus a local dashboard of clients, deadlines, the calendar and payments, where you can also edit scripts, job status and dates, and the client profile.

**How to use it:** open Claude Code (or another coding agent) in this folder and ask in plain words, e.g.
"plan FinShark's January", "write the script for the demat video", "client approved, they record tomorrow",
"mark the upfront payment paid", "open the dashboard". The agent runs the studio commands, follows the skills and
keeps the dashboard data current. `CLAUDE.md` is its rulebook.

Models are set per skill (the `model:` line in each `SKILL.md`), not in anyone's Claude settings: month planning on Opus,
scripts, edits, posting, stats and onboarding on Sonnet, doc sweeps on Haiku (the `docs` agent). Start a fresh session
per job instead of one long chat.

Setup on a new machine: Node 22+, ffmpeg, and the engine's Python environments (`engine/README.md`). Open Claude Code
here once and accept the trust prompt; until then it ignores the studio's permission list and logging hook.

| Path | What |
|---|---|
| `clients/<id>/` | one client: profile, brand, skills, series, jobs, billing, activity log (`schema/README.md`); text is in git; footage stays on the editing machine (Drive sync is not set up yet) |
| `.claude/skills/` | the shared skill for each phase; a client's own skills live in `clients/<id>/skills/` |
| `engine/` | the reel editor (`engine/ENGINE.md`) |
| `studio` | agent tool: jobs, plans, payments, quotes, intake, context, sync, dashboard (`./studio help`) |
| `pricing.json` | plans and rates, from `~/business/pitch/pricing-plan-v3.html` (the source of truth) |
| `app/` | dashboard page + data layer (`app/server/lib/store.js`, `pricing.js`; check: `node app/server/test.mjs`) |
