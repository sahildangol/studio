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
- Refresh the local dashboard to see saved jobs, scripts and dashboard UI changes. Restart the dashboard server
  after changing its server code. Run `./studio sync` only when the user asks to share changes with the team.

## Phases (shared skills in `.claude/skills/`; a client's own skills in `clients/<id>/skills/` override them)
| Phase | Skill | Writes |
|---|---|---|
| Brand setup | `onboard` | `intake.json` (via `./studio intake`), `research/*-brand-extract.md` |
| Plan | `plan-month` | `research/<YYYY-MM>-plan.md` + jobs with due/publish dates |
| Research + script | `script` | `jobs/<job>/research.md`, `input/script.md`, `input/brief.md` |
| Edit | `edit-video` (+ `remotion-best-practices`, `ffmpeg-skill`) | `jobs/<job>/output/final.mp4`, `final_ig.mp4`, `cover.jpg` |
| Post | `post` | live posts + links on the job |
| Analytics | `analytics` | `stats.jsonl` (via `./studio stat`), `research/<YYYY-MM>-review.md` |

## Video edits: the first cut is the approved cut
- Follow `edit-video` + the client's `skills/edit-look.md` (FinShark's is the reference: reel 2026-12-002). Their
  template and engine defaults already carry the approved look; per episode only the content changes.
- Order: `reel.py status` shows no `✗ setup` → **audio first** (`reel.py takes`: every duplicate/false start dropped,
  each script line said once, natural pauses kept, clean voice) → engineered hook (generic vector orbs, no real company logos; a beat every 1.5–2 s,
  bounce-in, hand-off into the first scene) → body → audible music + SFX → QC clean. Don't show the team a cut
  that fails any of these.
- Any correction the team gives goes, in the same task, into the client's `skills/` file and, when it would help every
  client, into `edit-video` or the engine/template defaults. A correction is never needed twice.

## Client feedback during a revision

- When a client asks for a change in chat, record their request with `./studio feedback <client> <job> "<request>"`, then apply it to that job and check the result. `./studio feedback <client>` lists existing requests and their IDs, including those recorded in this session.
- After the check, run `./studio resolve-feedback <client> <feedback-id> "<change made and how it was checked>"`. Add `--rule "<preference for future work>"` only when the client intends the preference to carry forward. Use plain, actionable wording. If scope is ambiguous, resolve the current job and keep the request job-specific.
- Each client's approved preferences load in `./studio context <client>` and the next client session. Apply them to existing client-owned skills, templates, brand inputs or assets when needed to implement the preference. For an intake-backed change, edit the client's intake and regenerate. Keep the shared Studio defaults, skills and engine independent of client feedback.
- If a preference changes, update the prior feedback record with `--rule "<replacement>"` or remove its standing preference with `--rule=""`. Resolve the current request as usual. Tell the user whether the change was saved for future work.

## Meetings and follow-ups

- Use `./studio meeting add "<title>" --date YYYY-MM-DD --notes "<notes>"` when the user asks you to log a meeting. Repeat `--action "<next step>" --follow-up YYYY-MM-DD` for each dated step. If some steps have no date, pair them with `--follow-up=""`. Resolve relative dates from the user's context.
- The dashboard is the place to edit notes, add multiple dated actions, mark work done, close a meeting, or reject it and explicitly retain only a reference or open follow-ups. The meeting log is Studio-wide and local to this checkout. A meeting alone is never a request to create a client.

## Models (set in the skills, so they apply on any machine)
Opus only for important planning: `plan-month` runs on Opus. Other big calls with no skill (a new series or template look,
a custom proposal, a rework after a rejected cut): if the session isn't on Opus, say once that `/model opus` would
help, then go on. Every other skill (script, edit, post, analytics, onboard) runs on Sonnet. Doc sweeps across several
files go to the `docs` agent (Haiku) with the exact change; one-line fixes you make yourself.
**Claude does the editing itself (Sahil, 24 Dec 2026).** Sonnet 5.6 or Opus writes every scene, component, graphic, animation,
script and asset. Never hand studio work to `agy` (Antigravity/Gemini), `oc` (OpenCode/DeepSeek) or any other non-Claude
model, even for bulk work or in parallel. In this repo this overrides the global Baton delegation rule.

## Reuse: look up, never browse
Grep the index, open only the match: components `engine/src/reusable/registry.json` + `clients/<id>/series/registry.json`;
music and SFX `engine/assets/audio/{music,sfx}/README.md`; photos `engine/assets/licenses/README.md` (fetch only if
missing); earlier research `clients/<id>/research/` + `clients/<id>/jobs/*/research.md`. New reusable work gets its
index row in the same task (shared for explicitly requested Studio-wide work, otherwise in the client's folder).

## Working style
- Keep context small: open files only when the task needs them. Keep replies short: say what was saved and where.
  Don't paste files back.
- Tools: read files with Read (PDFs too, with `pages`), search with Grep/Glob, write with Write/Edit. Bash is for
  `./studio`, the engine and python3 maths, one simple command per call. `cd … && cat …` chains, loops and `/tmp`
  scripts get refused and waste a turn.
