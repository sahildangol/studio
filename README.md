# Studio

Per-client content system: one folder per client, persistent Claude chats per client, edit engine, price calculator.

```bash
./start.sh          # builds the UI if needed, serves http://localhost:4317 and opens it
```

| Path | What |
|---|---|
| `clients/<id>/` | everything about one client (see `schema/README.md`) |
| `schema/intake.json` | the brand questionnaire (form + printable version + generated files) |
| `docs/intake-questionnaire.md` | printable questionnaire (`node app/server/scripts/questionnaire.js` to refresh) |
| `pricing.json` | calculator rates, copied from `buisness/plan/packages.md` |
| `engine/` | edit engine copied from reels, per-client brand (`engine/ENGINE.md`) |
| `.claude/` | skills, settings, `email-guard.py`, `client-guard.py` |
| `app/server/` | Node API + chat manager (each chat = one `claude` session on your subscription) |
| `app/web/` | React UI |
