# Data model

Files now, database later: each section below is a future table, each file a row with a stable `id`.
All dates ISO-8601. Money in NPR (integers). Months as `YYYY-MM`.

## clients/<id>/client.json — table `clients`
```json
{ "id": "online-securities", "name": "Online Securities", "createdAt": "...", "updatedAt": "...",
  "stage": "lead | free-edit | proposal | active | paused | ended",
  "plan": { "tier": "edit-basic | edit-standard | edit-premium | basic | standard | premium | custom", "term": "1m | 3m",
            "reels": 8, "posts": 4, "price": 38000, "payment": "full | half", "startedAt": "2026-12-05",
            "proposal": "link or path to the custom proposal PDF, or null" },
  "industry": "...", "language": "...", "platforms": [], "presenter": "...",
  "approver": "...", "approverContact": "...", "driveFolder": "...", "notes": "" }
```
Set with `./studio plan`. `reels/posts/price` come from `pricing.json` for `edit-*` (You record, we edit) and basic/standard/premium (Done for you); custom deals type
them in and link the proposal. Prices are the client's total, 15% TDS included (we receive price × 0.85). Limits count
reels: a video up to 3 min = 1 reel, longer = 2. `payment`: `full` = 100% upfront, `half` = 50% + 50% mid-month.
`term`: `1m` trial (7 days' notice) or `3m` growth plan (price locked, +3 videos over the term).
`own` = the studio's own brand (FinShark): permanent (`term: "ongoing"`), price 0, no billing, `reels` typed in (default 8).

## clients/<id>/intake.json — table `intake_answers`
`{ "updatedAt": "...", "answers": { "<field id from schema/intake.json>": value } }`. Fields have `source`: ask / find / studio
(studio fields use their `default` until answered). Files are stored as
paths relative to the client folder. Generated from it: `brand/tokens.json`, `brand.md`, `voice.md`,
`system.md`, `summary.md` (never edit those by hand; edit the answers).

## clients/<id>/jobs/<job-id>/job.json — table `jobs` (one per video)
```json
{ "id": "2026-12-001", "clientId": "...", "title": "...", "createdAt": "...", "updatedAt": "...",
  "status": "idea | research | script | client-approval | footage | editing | revision | delivered | posted",
  "revisions": 0, "minutes": 1.2, "priority": false, "due": "2026-12-20", "publish": "2026-12-22", "deliveredAt": null,
  "output": "Drive link to the final video, or null", "links": { "tiktok": "https://…" }, "notes": "" }
```
Create with `./studio job`, move with `./studio set`. `due` = delivery deadline, `publish` = calendar date. Job folder
also holds `input/`, `work/`, `output/` (owned by the engine, not in git).

## clients/<id>/feedback/<feedback-id>.json — table `feedback`

`{ "id": "<UUID>", "job": "2026-12-001", "note": "…", "createdAt": "…", "resolvedAt": "…", "resolution": "…", "rule": "…" }`

`resolvedAt` and `resolution` appear when the revision is checked. An optional `rule` is a confirmed standing preference read by this client's context. `rule: null` clears it. The feedback command validates the client and job, and writes each record individually so requests on separate jobs do not overwrite each other. Feedback does not change the job stage or revision count.

## .studio/meetings/<id>.json — local meeting log

Each record has an `id`, `version`, `updatedAt`, and `actions` (each with `text`, `due`, and `done`). Open and closed meetings also have a `title`, `date`, and `notes`. Rejection deletes the file or replaces it with a `reference` record containing only the user-entered reference and selected open actions. Membership in this log does not constitute a client record. Files are excluded from git.

## clients/<id>/billing/<YYYY-MM>.json — table `billing`
```json
{ "month": "2026-12", "package": "Done for you, 8 videos", "price": 38000,
  "paymentOption": "50% upfront + 50% midway",
  "payments": [ { "label": "Upfront 50%", "amount": 19000, "status": "pending | paid", "paidAt": null, "method": "" },
                { "label": "Midway 50%",  "amount": 19000, "status": "pending", "paidAt": null, "method": "" } ],
  "notes": "" }
```
Created from the plan on the first `./studio pay` of the month; `./studio pay` marks the next pending part paid.

## clients/<id>/research/*.md and scripts/*.md — tables `research`, `scripts`
Markdown with front matter: `id, clientId, jobId, title, status (draft|final|approved), version, createdAt, sources`.

## clients/<id>/log.jsonl — table `activity`
One line per substantial change: `{ "at": "...", "who": "git user", "title": "...", "path": "scripts/...md", "job": "...", "status": "..." }`.
Written by the `studio` command and the `log.mjs` hook (when a session saves research, scripts, job files, notes,
intake), never by the model. Same path + status on the same day is logged once. Merged by union in git.
Chat transcripts are not kept here (Claude Code keeps its own in `~/.claude`).

## clients/<id>/status.md
Generated status block (usage this month, payments, open jobs). Refreshed by the command and the hook.
