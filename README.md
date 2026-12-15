# Studio

Internal content system: one folder per client, worked on with Claude Code in the terminal, plus a read-only dashboard.
Needs Node 22+ and the `claude` CLI. First time on a machine: run `./studio <client>` once and accept the trust prompt.
Until then Claude ignores the studio's permission list and the logging hook, so it asks about every step.

```bash
./studio finshark        # open Claude for one client, then ask in plain words: "research gold vs FD", "write script for 2026-12-003"
./studio status          # one line per client
./studio dash            # dashboard: clients, pipeline, calendar, payments, activity (http://localhost:4317)
./studio sync            # when you finish: commit, pull the team's work, push
./studio help            # every command (jobs, plans, payments, quotes, intake)
```

| Path | What |
|---|---|
| `clients/<id>/` | everything about one client (see `schema/README.md`); text is in git, media is in Drive |
| `pricing.json` | plans and rates, from `~/business/pitch/pricing-plan-v3.html` (the source of truth) |
| `schema/intake.json` | brand questionnaire; `docs/intake-questionnaire.md` is the printable copy (`node app/server/scripts/questionnaire.js`) |
| `engine/` | edit engine, per-client brand (`engine/ENGINE.md`) |
| `app/server/lib/` | data layer (`store.js`) and price calculator (`pricing.js`); check with `node app/server/test.mjs` |
| `app/dashboard.html` | the dashboard page |
| `.claude/` | skills, settings, hooks: `log.mjs` (activity log), `client-guard.py`, `email-guard.py` |
