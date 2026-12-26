# Engine Reference

## Commands (run from `engine/` in the studio root)
Every pipeline command takes `--client <id> --job <job-id>` and uses `.venv/bin/python`:
- `python3 scripts/reel.py new --client <id> --job <job> [--series NAME]` — scaffold `input/`, `work/remotion/`, `output/`, asset symlinks (`job.json` untouched). Template: `clients/<id>/template/remotion/` if the client has one, else `templates/remotion/`; `--series` adds `clients/<id>/series/NAME/template/`.
- `python3 scripts/reel.py takes --client <id> --job <job>` — raw memo split at every silence, each chunk transcribed alone (large-v3 on the Apple GPU via MLX, else faster-whisper on CPU; `scripts/takes.py`, cached `work/takes.json`); false starts / earlier takes flagged `DROP`; writes a suggested `work/vo_keep.json` (and `vo_keep.suggested.json`).
- `python3 scripts/reel.py vo --client <id> --job <job>` — voice memo (`input/voice.*`): retakes (`work/vo_keep.json`), lead-in trim, natural pauses kept (only dead air > 1.6 s → 0.9 s), denoise (DeepFilterNet in `.venv-df`, `"denoise_db"`; the head and mid-narration `"faces"` clips too → `work/head_df.wav`, `work/face_*_df.wav`; else RNNoise with a warning) + EQ (to the client's `brand/voice_profile.json`), `work/voice.json` `"head"` / `"faces"` (`[{"file","in","out","after"|"at"[,"crop"]}]`, writes `work/faces.json`) / `"tail"` clips → `work/assembled.mov`.
- `python3 scripts/reel.py assemble --client <id> --job <job>` — merge `work/assemble.json` clips (video or audio-only) into `work/assembled.mov`.
- `python3 scripts/reel.py voice --client <id> --job <job>` — no recording: AI voiceover (Kokoro locally, ElevenLabs with `ELEVENLABS_API_KEY` in `engine/.env`) → black plate.
- `python3 scripts/reel.py prep --client <id> --job <job>` — probe media, grade `work/public/face.mp4`, force-align `words.json` / `captions.ts`.
- `python3 scripts/reel.py tighten --client <id> --job <job>` — trim dead air → `work/source.mov` + `work/cuts.json`, then re-prep.
- `python3 scripts/reel.py align --client <id> --job <job> [--onsets]` — re-align from `work/spoken.txt` (or fast-apply `work/onsets.json`).
- `python3 scripts/reel.py words --client <id> --job <job> [regex] [--from A --to B]` — query aligned word onsets.
- `python3 scripts/reel.py mix --client <id> --job <job>` — level voice + SFX + music ducking/vacuums → `work/mix.wav`. `audio.json`: `boost`, `duck_ratio` / `duck_release_ms` (tokens 2 / 300), `hook_lift` (bed under a face hook, default 1.45), `keys` (`[t, gain]` or `["^word", gain, dt]`), `vacuums`, `music_in`, `voice_eq`, `gate`; SFX/vacuum `after` takes seconds or a word regex.
- `python3 scripts/reel.py stills --client <id> --job <job> T1 T2 …` — check frames (≤ 8) → one contact sheet `work/stills.jpg` (the fast edit loop).
- `python3 scripts/reel.py render --client <id> --job <job> [--draft] [--frames A-B]` — render Remotion + mux → `output/final.mp4` (TikTok), `output/final_ig.mp4` (Instagram encode), `output/cover.jpg`, `work/sheet.jpg`, then `check`.
- `python3 scripts/reel.py check --client <id> --job <job>` — QC + auto-repair (`scripts/qc.py`): crop, music gap, voice tone, SFX spacing, loudness, hook, length, pace, ending; client rules in `clients/<id>/brand/qc.json`.
- `python3 scripts/reel.py clean --client <id> --job <job>` — remove regenerable working media; keep `input/`, `job.json`, code, cues, `output/final.mp4`.
- `python3 scripts/reel.py status --client <id> --job <job>` — `✗ setup` lines first (missing `.venv-df`, Apple Vision bindings, node modules: fix before editing), then job progress and next step.

## Job Layout (`clients/<client-id>/jobs/<job-id>/` in the studio root)
- `input/` — `script.md`, `brief.md`, and the recording: `talking_head.*`, an audio file (`voice.m4a`: prep builds a black plate), or clips for `assemble`. Photos and b-roll here are `staticFile("input/<name>")` in scenes. Never edited.
- `work/` — `remotion/` (`index.ts`, `Root.tsx`, `Video.tsx`), `public/` (symlinks + `face.mp4`), `words.json`, `captions.ts`, `mix.wav`, `sheet.jpg`.
- `output/final.mp4` — final rendered and muxed vertical reel.
- `job.json` — owned by the `studio` command; `reel.py` never creates or overwrites it.

## Client-owned engine inputs (all optional; the engine works without them)
- `clients/<id>/template/remotion/` — the client's own reel template (its default look).
- `clients/<id>/series/<series>/` + `registry.json` — the client's series kits; `template/` = `--series` scaffold.
- `clients/<id>/template/work/` (optional) — the client's default `voice.json` / `audio.json`, copied by `reel.py new`.
- `clients/<id>/assets/outro/outro.json` (+ clip) — face sign-off for `voice.json` `"tail": "signoff"` (vo, align, mix read it).
- `clients/<id>/brand/voice_profile.json` — lav-mic voice reference for `vo` EQ and QC voice tone (`scripts/voice_match.py profile`).
- `clients/<id>/brand/qc.json` — `{"hookCard": bool, "ending": {label: word}, "caps": [[format, seconds, name]]}`.

## Other tools
- `.venv/bin/python scripts/media.py fetch "<query>" --slug X` — openly licensed photos → `assets/media/<slug>/` (credits + licence row); `media.py cutout <img>` → `_cut.png`.
- `scripts/face_track.py`, `scripts/person_matte.py` — face tracking and person cutout (Apple Vision), run by `vo`/`prep`.
- `.venv/bin/python scripts/library.py --client <id> [--only REGEX]` — every shared part drawn with that client's real tokens → `out/library/<id>/index.html` + contact sheets. Look here before drawing something new; run it after changing a kit.
- `python3 scripts/check_registry.py` — registry and duplicate check; must pass after adding a part.
- `.venv/bin/python -I scripts/measure_beds.py out.json track.mp3 …` — swing, phone-audible share, speech-band share and best start of a music bed, before it goes in the library.
- `.venv/bin/python scripts/generators/make_sfx_pack.py [soft|playful|name]` — the in-house SFX packs (soft: card_slide, page_wipe, typing …; playful: coin, page_flip, swish …).

## Brand Token Resolution
1. `clients/<client-id>/brand/tokens.json` (shape: `schema/tokens.example.json`; any field may be missing or empty).
2. `reel.py render` (and `remotion.config.ts` for direct `npx remotion` CLI calls) reads `tokens.json`, validates logo/font files against `work/public/client/`, and passes per-process `REMOTION_BRAND_TOKENS` (no shared mutable active-brand file, safe for concurrent multi-client renders).
3. `src/theme.ts` merges input props (`--props` `tokens`/`brand`) over `REMOTION_BRAND_TOKENS` over the engine defaults (`brand/DESIGN_TOKENS.json` + default `theme.ts`), deriving light/dark surfaces, keyword/caption colors, font stacks (`FontGate`), logo variants/placement (`BrandLogo`), and motion presets.
