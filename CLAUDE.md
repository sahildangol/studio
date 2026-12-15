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
- Keep context small: the system prompt already has summary and status. Open other files only when the task needs them.
- Keep replies short: say what was saved and where. Don't paste files back.
