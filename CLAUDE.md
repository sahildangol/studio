# Studio: client content system

One folder per client in `clients/<id>/`. Engine for edits: `engine/` (see `engine/ENGINE.md`). Data model: `schema/README.md`.

## Hard rules
- **One client per session.** `$STUDIO_CLIENT` names it. Read and write only `clients/$STUDIO_CLIENT/`, `engine/`,
  `schema/`, `pricing.json` and `.claude/skills/`. Never open, list, search or mention another client's folder;
  `client-guard.py` blocks it. Delegated workers (agy/oc) get only this client's job folder and facts.
- Start every session with the `client-context` skill. End every finished piece of work by saving the file and
  appending one line to `clients/$STUDIO_CLIENT/index.json`.
- Use and expose only **dangolsahil100@gmail.com** (`email-guard.py`). Never publish artifacts or docs from here.
- Generated files (`brand/tokens.json`, `brand.md`, `voice.md`, `system.md`, `summary.md`, `status.md`) come from
  `intake.json`: change the answers, not the generated files. Never invent brand values, logos, figures or sources.
- Keep context small: read `summary.md`, `status.md` and `index.json` first; open other files only when needed.
- Chats run unattended and can't ask for approval: use Read/Write/Edit for files, and keep Bash to single simple
  commands (no inline `python -c`, heredoc scripts or `&&` chains); those are refused and waste a turn.
