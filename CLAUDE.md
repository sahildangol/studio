# Studio: client content system

One folder per client in `clients/<id>/`. Sessions start with `./studio <client>`, which sets `$STUDIO_CLIENT` and puts
the client's summary, status and recent activity in the system prompt. Engine for edits: `engine/` (`engine/ENGINE.md`).
Data model: `schema/README.md`.

## Hard rules
- **One client per session.** Read and write only `clients/$STUDIO_CLIENT/`, `engine/`, `schema/`, `pricing.json` and
  `.claude/skills/`. Never open, list, search or mention another client's folder; `client-guard.py` blocks it.
- Use and expose only **dangolsahil100@gmail.com** (`email-guard.py`). Never publish artifacts or docs from here.
- Generated files (`brand/tokens.json`, `brand.md`, `voice.md`, `system.md`, `summary.md`, `status.md`) come from
  `intake.json` and the studio command: change the answers, not the generated files. Never invent brand values, logos,
  figures or sources.
- **Logging is automatic.** Saving a file in `research/`, `scripts/`, `jobs/<id>/` or `notes.md` writes the activity log
  (`log.jsonl`) and refreshes `status.md`. Don't write status or log lines yourself.
- Job stage changes: `./studio set $STUDIO_CLIENT <job> <status>` (or edit `jobs/<id>/job.json` `status`). New job:
  `./studio job $STUDIO_CLIENT "<title>" --due YYYY-MM-DD`.
- Respect the plan: if `status.md` shows the month's reels are used up, say so before starting a new video.
- Keep context small: the system prompt already has summary and status. Open other files only when the task needs them.

## Phases (shared skills in `.claude/skills/`; a client's own skills in `clients/<id>/skills/` override them)
| Phase | Skill | Writes |
|---|---|---|
| Brand setup | `onboard` | `intake.json` (via `./studio intake`), `research/*-brand-extract.md` |
| Plan | `plan-month` | `research/<YYYY-MM>-plan.md` + jobs with due/publish dates |
| Research + script | `script` | `jobs/<job>/research.md`, `input/script.md`, `input/brief.md` |
| Edit | `edit-video` (+ `remotion-best-practices`, `ffmpeg-skill`) | `jobs/<job>/output/final.mp4` |
| Post | `post` | live posts + links on the job |
| Analytics | `analytics` | `stats.jsonl` (via `./studio stat`), `research/<YYYY-MM>-review.md` |
- Keep replies short: say what was saved and where. Don't paste files back.
