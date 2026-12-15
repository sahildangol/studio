# Engine — multi-client vertical reel editor

Turn a client's voice memo (default), talking-head video, clips or no recording + script into a 1080×1920
reel built for retention, education and virality. For editing a job, use the `edit-video` skill — it holds
the workflow, hook, visual, caption and audio rules.

## Always

- The recording wins: captions and on-screen words follow what was spoken, at real word
  onsets (`scripts/reel.py prep/align/words --client <id> --job <job>`). Never time from guesses.
- Brand comes from the client's `brand/tokens.json`, `brand.md` and `voice.md`; the engine defaults
  (`brand/`) only fill missing values. Don't invent brand values.
- Reuse before writing: grep `src/reusable/registry.json`; extend a match, never copy.
  After an edit, extract anything reusable automatically (props, registry line) — don't ask.
- Get what's missing (fonts, music, SFX, licensed visuals) without asking; log the licence
  in `assets/licenses/README.md`.
- Never fabricate figures, documents or logos; never modify `input/` or `job.json`; never ask mid-run.
- Every video is portfolio work: professional, premium polish on the graphics. Meet the
  premium polish rules in the `edit-video` skill. A client's own look (`clients/<id>/skills/`, template,
  series) overrides the generic rules; never carry one client's look, series or outro into another.

## Map

| Path | What |
|---|---|
| `scripts/reel.py` | `new · takes · vo · voice · assemble · tighten · prep · align · words · mix · stills · render · check · clean · status` (`--client <id> --job <job>`) |
| `scripts/qc.py` | QC + auto-repair after render; prints TODOs to fix |
| `scripts/media.py` | licensed photo fetch + cutouts → `assets/media/` |
| `assets/media/` | licensed photos + cutouts (credits.json; licence rows in `assets/licenses/README.md`) |
| `scripts/check_registry.py` | registry + duplicate-code guard (fails on copies) |
| `src/theme.ts` | per-render brand token resolver over the engine defaults |
| `src/reusable/` + `registry.json` | shared Remotion components (import by path) |
| `../clients/<id>/series/<series>/` + `registry.json` | one client's series components (never shared) |
| `assets/audio/{music,sfx}/README.md` | libraries (lookup tables) |
| `brand/` | engine default tokens + Poppins fonts |
| `templates/` | brief template, job Remotion scaffold |
| `../clients/<id>/brand/` | `tokens.json`, `brand.md`, `voice.md`, client fonts/logos |
| `../clients/<id>/jobs/<job>/` | `input/` (never edited), `work/` (job code + derived files), `job.json` (external), `output/final.mp4` |
| `../.claude/skills/` | `edit-video`, `remotion-best-practices`, `ffmpeg-skill` |
