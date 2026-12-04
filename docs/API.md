# Studio server API (contract between app/server and app/web)

Server: Node, `http://localhost:4317`, JSON in/out unless noted. Errors: `{ "error": "message" }` with 4xx/5xx.
Data shapes: `schema/README.md`. Intake form definition: `schema/intake.json`.

## Clients
| Method | Path | Body / notes | Returns |
|---|---|---|---|
| GET | /api/clients | | `[{ id, name, stage, plan, completeness, status }]` |
| POST | /api/clients | `{ name }` (id = slug of name) | client detail (below) |
| GET | /api/clients/:id | | `{ client, intake, tokens, completeness, status, files: { brand: [..], assets: [..] } }` |
| PATCH | /api/clients/:id | partial client.json (stage, plan, notes, ...). Setting `plan.tier`+`plan.track` fills videos/minutes/price from pricing unless tier is `custom` | client detail |
| PUT | /api/clients/:id/intake | `{ answers }` (merged into existing answers) | client detail (regenerates tokens/brand/voice/system/summary/status) |
| PUT | /api/clients/:id/files?path=brand/logo-light.png | raw body (any content-type). Path must start with `brand/` or `assets/` | `{ path }` (path relative to client folder) |
| GET | /api/clients/:id/files?path=... | | the file (for previews) |
| GET | /api/schema/intake | | schema/intake.json |

`completeness`: `{ pct, missing: [ { id, label, section } ] }` over required fields.
`status`: `{ line, month, videosUsed, videosCap, minutesUsed, minutesCap, payments: { paid, pending, total }, openJobs: [ { id, title, status } ], last: [ index entries ] }`. `line` is the one-line summary shown at the top of every chat.

## Jobs
| GET | /api/clients/:id/jobs | | `[job]` newest first |
| POST | /api/clients/:id/jobs | `{ title, priority? }` | job |
| PATCH | /api/clients/:id/jobs/:jobId | partial job (status, minutes, revisions, notes, title, priority). Setting status `delivered` sets `deliveredAt` | job |

## Billing
| GET | /api/clients/:id/billing/:month | creates from plan (20/60/20) if missing | billing |
| PUT | /api/clients/:id/billing/:month | full billing object | billing |

## Chats (each chat = one persistent Claude Code session, bound to ONE client)
| GET | /api/clients/:id/chats | | `[chat]` newest first |
| POST | /api/clients/:id/chats | `{ kind: research|script|edit|general, jobId?, model?: "sonnet"|"opus", title? }` | chat |
| GET | /api/chats/:chatId | | `{ chat, events: [event], live: { running, busy } }` |
| POST | /api/chats/:chatId/messages | `{ text }` → 202. 409 if busy, 429 if 4 chats are already busy | `{ ok: true }` |
| GET | /api/chats/:chatId/events | **SSE**. Each message `data: <event JSON>`. Sends history first, then live events | stream |
| POST | /api/chats/:chatId/stop | interrupt current turn | `{ ok }` |
| PATCH | /api/chats/:chatId | `{ model?, title? }` (model applies from next message) | chat |
| POST | /api/chats/:chatId/plan | `{ on: true|false }` plan mode (Opus, read-only) from next message | chat |
| POST | /api/chats/:chatId/approve | approve the plan: switches to Sonnet + edit mode and sends "Plan approved. Implement it." | `{ ok }` |
| POST | /api/clients/:id/chats/from-checkpoint | `{ fromChatId }` new chat seeded with status + last chat summary | chat |

Event shapes (`t` = type): `{ t:"user", text, at }`, `{ t:"assistant", text, at }`, `{ t:"tool", name, summary, at }`,
`{ t:"denied", name, summary, at }`, `{ t:"error", text, at }`, `{ t:"result", costUsd, durationMs, turnTokens, at }`,
`{ t:"system", text, at }`, `{ t:"state", busy, running }` (live only, not stored).
`chat` = `{ id, clientId, jobId, kind, title, model, plan, sessionId, createdAt, updatedAt, costUsd, turns }`.

## Usage, workers, pricing
| GET | /api/usage | | `{ fiveHour: { pct, resetsAt }, sevenDay: { pct, resetsAt }, updatedAt, openChats, busyChats, maxChats, perClient: { id: costUsd } }` |
| GET | /api/workers | delegated agy/oc jobs from ~/.claude/baton/logs | `[ { name, worker, startedAt, sizeBytes, running } ]` newest first, max 30 |
| GET | /api/workers/:name | | `{ name, text }` last 400 lines |
| GET | /api/pricing | | pricing.json |
| POST | /api/quote | `{ track: edit|full, videos, avgSeconds, priorityReels? }` | `{ options: [ { label, price, videosCap, minutesCap, perVideo, split: [{label, amount}], notes: [] } ], warnings: [] }` cheapest first |

## v2 additions

### Overview (home dashboard)
| GET | /api/overview | | `{ month, clients: { total, byStage: {stage: n} }, money: { billed, paid, pending }, videos: { delivered, cap }, pipeline: [ { clientId, clientName, color, jobId, title, status, updatedAt } ], due: [ { clientId, clientName, label, amount } ], recent: [ { clientId, clientName, at, type, title } ] }` |

### Client documents and memory
| GET | /api/clients/:id/docs | | `{ generated: [ { path, title } ], research: [doc], scripts: [doc] }` where doc = `{ path, title, status, jobId, version, createdAt }` |
| GET | /api/clients/:id/doc?path=scripts/x.md | | `{ path, text, editable }` (paths: research/*, scripts/*, brand.md, voice.md, system.md, summary.md, status.md) |
| PUT | /api/clients/:id/doc?path=scripts/x.md | `{ text }` (research/ and scripts/ only) | `{ path }` |
| GET | /api/clients/:id/memory | | index entries, newest first |

### Engine (per job)
| GET | /api/clients/:id/jobs/:jobId/media | | `{ input: [ { name, size } ], output: [ { name, size } ], sheet: bool, scaffolded: bool, running: run|null, runs: [run] }` |
| PUT | /api/clients/:id/jobs/:jobId/input?name=talking_head.mp4 | raw body; refuses to overwrite | `{ name }` |
| GET | /api/clients/:id/jobs/:jobId/file?path=output/final.mp4 | supports HTTP Range (video seeking). Paths: input/*, output/*, work/sheet.jpg | file |
| POST | /api/clients/:id/jobs/:jobId/engine | `{ step: new|prep|tighten|mix|render|status|clean, draft?: bool }`; 409 if a run is active for this job | run |
| GET | /api/clients/:id/jobs/:jobId/runs/:runId | | `{ ...run, text }` (last 300 lines) |
run = `{ id, step, startedAt, endedAt, exitCode, ok }`. Steps that need Claude's creative work (writing the episode composition, choosing visuals and SFX) happen in an Edit chat for the job; the engine panel runs the mechanical steps.

### Quote (custom 12+)
POST /api/quote also accepts `customRate` (per-video NPR, overrides the band), `discountPct` (0–50) and `extras` (`[ { label, amount } ]`). Custom options appear from 12 videos.

### Chat events
Init/version lines are no longer emitted. The UI shows only user and assistant messages by default; tool/denied/result events are folded into one "activity" line per turn that expands on click.
| POST | /api/chats/:chatId/wrap | save a recap of the session now and close it; the next message starts a fresh session from the recap | `{ ok }` |
Chat object gains `recapAt` and `recap` (string, ≤150 words). Intake fields gain `source: ask|find|studio`, `ask` (client wording) and `default` (studio fields).

## v3 (pricing from the client PDF; supersedes earlier pricing fields)
- `plan` = `{ track, tier, reels, price, payment: "full"|"half", startedAt }` (no videos/minutes). Limits count reels: up to 90 s = 1, up to 3 min = 2.
- `status` = `{ line, month, reelsUsed, reelsCap, reelsLeft, videosUsed, paymentOption, payments: { paid, pending, total, items: [ {label, amount, status, paidAt} ] }, openJobs, last, completeness }`.
- Billing payments: `full` → one "Upfront 100%" row; `half` → "Upfront 50%" + "Midway 50%". Nothing is due after delivery. Billing has `paymentOption`.
- POST /api/quote body: `{ track, shortReels (≤90 s), longReels (≤3 min, count 2), priorityReels?, extraRevisions?, customRate?, discountPct?, extras? }`.
  Returns `{ options: [ { label, kind: single|package|custom, tier?, reels, lines: [{label, amount}], subtotal, discount, price, perReel, includes: [..], notes: [..], payment: { full: { label, parts: [{label, amount}] }, half: {…} }, rate?, bandRate? } ], warnings, input }`.
- GET /api/overview `reels: { used, cap }` replaces `videos`, and adds `list: [ { id, name, stage, completeness, color } ]`.
- pricing.json: `reel`, `revisionsIncluded` (2), `extraRevision` (500), `priorityPct`, `payment.{full,half}`, `packages.{basic,standard,premium}.{reels, edit, full, extras}`, `single`, `custom.{minReels: 12, bands}`.
- `GET /api/clients/:id` also returns `intakeResolved`: answers with studio defaults applied (use it for display).
