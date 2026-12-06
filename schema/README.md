# Data model

Files now, database later: each section below is a future table, each file a row with a stable `id`.
All dates ISO-8601. Money in NPR (integers). Months as `YYYY-MM`.

## clients/<id>/client.json — table `clients`
```json
{ "id": "online-securities", "name": "Online Securities", "createdAt": "...", "updatedAt": "...",
  "stage": "lead | free-edit | proposal | active | paused | ended",
  "plan": { "track": "edit | full", "tier": "basic | standard | premium | custom | single",
            "reels": 8, "price": 22000, "payment": "full | half", "startedAt": "2026-12-05" },
  "industry": "...", "language": "...", "platforms": [], "presenter": "...",
  "approver": "...", "approverContact": "...", "driveFolder": "...", "notes": "" }
```
`plan.reels/price` are filled from `pricing.json` when tier is set (track `edit` = Pro Edit, `full` = Full Service); custom is typed in. Limits count reels: a video up to
90 s = 1 reel, up to 3 min = 2 (from the client PDF). `payment`: `full` = 100% upfront, `half` = 50% at start + 50% mid-month.

## clients/<id>/intake.json — table `intake_answers`
`{ "updatedAt": "...", "answers": { "<field id from schema/intake.json>": value } }`. Fields have `source`: ask / find / studio
(studio fields use their `default` until answered). Files are stored as
paths relative to the client folder. Generated from it: `brand/tokens.json`, `brand.md`, `voice.md`,
`system.md`, `summary.md` (never edit those by hand; edit the answers).

## clients/<id>/jobs/<job-id>/job.json — table `jobs` (one per video)
```json
{ "id": "2026-12-001", "clientId": "...", "title": "...", "createdAt": "...", "updatedAt": "...",
  "status": "idea | research | script | client-approval | footage | editing | revision | delivered",
  "revisions": 0, "minutes": 1.2, "priority": false, "deliveredAt": null,
  "research": [], "scripts": [], "output": "jobs/<job-id>/output/final.mp4", "notes": "" }
```
Job folder also holds `input/`, `work/`, `output/` (owned by the engine).

## clients/<id>/billing/<YYYY-MM>.json — table `billing`
```json
{ "month": "2026-12", "package": "Full Standard", "price": 22000,
  "paymentOption": "50% at start + 50% mid-month",
  "payments": [ { "label": "At start 50%", "amount": 11000, "status": "pending | paid", "paidAt": null, "method": "" },
                { "label": "Mid-month 50%", "amount": 11000, "status": "pending", "paidAt": null, "method": "" } ],
  "notes": "" }
```

## clients/<id>/research/*.md and scripts/*.md — tables `research`, `scripts`
Markdown with front matter: `id, clientId, jobId, title, status (draft|final|approved), version, createdAt, sources`.

## clients/<id>/chats/<chat-id>.json + .jsonl — table `chats`
`.json`: `{ id, clientId, jobId, kind: research|script|edit|general, title, model, sessionId, createdAt, updatedAt, costUsd, turns, recap, recapAt }`.
`<chat-id>.recap.md`: the latest recap. After 10 idle minutes (or a heavy context) the session writes a recap and closes;
the next message starts a fresh session from the recap instead of reloading the transcript.
`.jsonl`: display log, one event per line (`user`, `assistant`, `tool`, `denied`, `error`, `result`, `system`).

## clients/<id>/index.json — the client's memory
`{ "entries": [ { "at": "...", "type": "research|script|chat|delivery|note", "id": "...", "jobId": "...", "title": "...", "path": "..." } ] }`
Every chat reads it first; every finished research/script/delivery appends one line.

## clients/<id>/status.md
Generated status block (usage this month, payments, open jobs). Refreshed on every change.
