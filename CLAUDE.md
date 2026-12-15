# Studio: client content system

One folder per client in `clients/<id>/`. The team asks in plain words ("write the script for FinShark's demat video",
"what's pending this week?"); you do the work and run the `./studio` commands yourself (`./studio help` lists them).
Engine for edits: `engine/` (`engine/ENGINE.md`). Data model: `schema/README.md`.

## Start of every task
- Work out which client the request is about (`./studio status` lists them). If it's unclear, ask once.
- Run `./studio context <id>` once per client per session: summary, status, recent activity, and the client's own
  skills. Skip it when the system prompt already has that client's context (sessions opened with `./studio <id>`).
- In skills, `$STUDIO_CLIENT` means that client's id: write the id itself (e.g. `./studio job finshark "…"`).
- Questions across clients (calendar, payments, what's due) are answered from `./studio status` and the dashboard data;
  don't open client folders one by one.

## Hard rules
- **One client per task.** Read and write only `clients/<id>/` for the client in hand, `engine/`, `schema/`,
  `pricing.json` and `.claude/skills/`. Never copy one client's material, look, series or outro into another.
  (`client-guard.py` enforces this in sessions opened with `./studio <id>`.)
- Use and expose only **dangolsahil100@gmail.com** (`email-guard.py`). Never publish artifacts or docs from here.
- Generated files (`brand/tokens.json`, `brand.md`, `voice.md`, `system.md`, `summary.md`, `status.md`) come from
  `intake.json` and the studio command: change the answers, not the generated files. Never invent brand values, logos,
  figures or sources.
- **Logging is automatic.** Saving a file in `research/`, `scripts/`, `jobs/<id>/` or `notes.md` writes the activity log
  (`log.jsonl`) and refreshes `status.md`. Don't write status or log lines yourself.
- **Keep the job stage true** with `./studio set <id> <job> <status>`, whenever the conversation says it moved:
  idea → research → script (drafting) → client-approval (sent) → footage (approved, waiting for the recording) →
  editing → revision (changes asked) → delivered (final approved) → posted (live). The dashboard shows only this.
  New job: `./studio job <id> "<title>" --publish YYYY-MM-DD --due YYYY-MM-DD`.
- Payments, plans, quotes: `./studio pay | plan | quote`. Client stage: `./studio stage`.
- "Open the dashboard": run `./studio dash` in the background (it keeps serving http://localhost:4317) and give the link.
- Respect the plan: if `status.md` shows the month's reels are used up, say so before starting a new video.
- When a piece of work is finished, run `./studio sync` so the team and the dashboard see it.

## Phases (shared skills in `.claude/skills/`; a client's own skills in `clients/<id>/skills/` override them)
| Phase | Skill | Writes |
|---|---|---|
| Brand setup | `onboard` | `intake.json` (via `./studio intake`), `research/*-brand-extract.md` |
| Plan | `plan-month` | `research/<YYYY-MM>-plan.md` + jobs with due/publish dates |
| Research + script | `script` | `jobs/<job>/research.md`, `input/script.md`, `input/brief.md` |
| Edit | `edit-video` (+ `remotion-best-practices`, `ffmpeg-skill`) | `jobs/<job>/output/final.mp4`, `final_ig.mp4`, `cover.jpg` |
| Post | `post` | live posts + links on the job |
| Analytics | `analytics` | `stats.jsonl` (via `./studio stat`), `research/<YYYY-MM>-review.md` |

## Working style
- Keep context small: open files only when the task needs them. Keep replies short: say what was saved and where.
  Don't paste files back.
- Tools: read files with Read (PDFs too, with `pages`), search with Grep/Glob, write with Write/Edit. Bash is for
  `./studio`, the engine and python3 maths, one simple command per call. `cd … && cat …` chains, loops and `/tmp`
  scripts get refused and waste a turn.
