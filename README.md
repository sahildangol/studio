# Studio

Internal content system for client reels: research, scripts, editing, posting and analytics, one folder per client,
plus a local dashboard of clients, deadlines, the calendar and payments, where you can also edit scripts, job status and dates, and the client profile, and a private meeting log.

**How to use it:** open Claude Code (or another coding agent) in this folder and ask in plain words, e.g.
"plan FinShark's January", "write the script for the demat video", "client approved, they record tomorrow",
"mark the upfront payment paid", "open the dashboard". The agent runs the studio commands, follows the skills and
keeps the dashboard data current. `CLAUDE.md` is its rulebook.

**Local dashboard updates:** refresh the browser to see saved jobs, scripts and dashboard UI changes.
Restart the dashboard if you edit its server code. Use `./studio sync` to share changes through Git.

**Batch recording** · In a client's Jobs tab, **Shoot plan** lists dated work before editing and anything marked **Ready to shoot**. Check the status to distinguish drafts from approved work. **Read lines** shows scripted takes in publish order. Open the job to set it to **Editing** once recording is complete. It then appears under **Already shot**. Find unscheduled drafts under **All jobs**. Each tab remembers the client's filters when you reload.

Models are set per skill (the `model:` line in each `SKILL.md`), not in anyone's Claude settings: month planning on Opus,
scripts, edits, posting, stats and onboarding on Sonnet, doc sweeps on Haiku (the `docs` agent). Start a fresh session
per job instead of one long chat.

Setup on a new machine: Node 22+, ffmpeg, and the engine's Python environments (`engine/README.md`). Open Claude Code
here once and accept the trust prompt; until then it ignores the studio's permission list and logging hook.

**During a revision:** say “For this reel, remove the flash at the start” or “For this client, skip strobe transitions on future reels.” The agent records the request against the job, applies and checks the edit, and saves confirmed standing preferences in that client's feedback folder. Those preferences load automatically in the next client session. `./studio feedback <client>` shows the requests, their resolutions and any standing rules.

**After a meeting:** use **Log meeting** in the dashboard, or ask the agent to capture the notes and next action in a studio-wide session. The dashboard shows overdue and upcoming follow-ups, and keeps meeting records independent of client creation. When rejecting a meeting, keep a short reference or selected open actions if needed. The rest of the meeting record is removed. Meeting data lives in `.studio/meetings/` in this checkout and is excluded from git; the dashboard shows reminders without sending notifications.

| Path | What |
|---|---|
| `clients/<id>/` | one client: profile, brand, skills, series, jobs, billing, activity log (`schema/README.md`); text is in git; footage stays on the editing machine (Drive sync is not set up yet) |
| `.claude/skills/` | the shared skill for each phase; a client's own skills live in `clients/<id>/skills/` |
| `engine/` | the reel editor (`engine/ENGINE.md`) |
| `studio` | agent tool: jobs, feedback, plans, payments, quotes, intake, context, sync, dashboard (`./studio help`) |
| `pricing.json` | plans and rates, the same as the pitch PDF in `pitch/` (the source of truth); prices include TDS |
| `pitch/` | the current pitch PDFs, one each for finance, study abroad consultancies, and law and tax firms (same prices), built by `clients/finshark/jobs/2026-12-020/deck/build_deck_v16.py`; words per version in `kinds.py` beside it. Outreach: `duet-outreach.md` is the prompt for Claude Duet, `contacted.md` is who not to email again |
| `app/pitch/` | the pitch PDFs shown on the dashboard: `local.pdf` (NPR) is the finance pitch in `pitch/`, copied here by its build script; `international.pdf` (USD) is copied from `~/business/pitch/`. When a price changes, update `pricing.json` too |
| `app/` | dashboard page + data layer (`app/server/lib/store.js`, `pricing.js`; check: `node app/server/test.mjs`) |
