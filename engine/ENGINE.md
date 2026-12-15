# Engine Reference

## Commands (run from `engine/` in the studio root)
Every pipeline command takes `--client <id> --job <job-id>` and uses `.venv/bin/python`:
- `python3 scripts/reel.py new --client <id> --job <job>` — scaffold `input/`, `work/remotion/`, `output/`, asset symlinks (`job.json` untouched).
- `python3 scripts/reel.py assemble --client <id> --job <job>` — merge `work/assemble.json` clips (video or audio-only) into `work/assembled.mov`.
- `python3 scripts/reel.py voice --client <id> --job <job>` — no recording: AI voiceover (Kokoro locally, ElevenLabs with `ELEVENLABS_API_KEY` in `engine/.env`) → black plate.
- `python3 scripts/reel.py prep --client <id> --job <job>` — probe media, grade `work/public/face.mp4`, force-align `words.json` / `captions.ts`.
- `python3 scripts/reel.py tighten --client <id> --job <job>` — trim dead air → `work/source.mov` + `work/cuts.json`, then re-prep.
- `python3 scripts/reel.py align --client <id> --job <job> [--onsets]` — re-align from `work/spoken.txt` (or fast-apply `work/onsets.json`).
- `python3 scripts/reel.py words --client <id> --job <job> [regex] [--from A --to B]` — query aligned word onsets.
- `python3 scripts/reel.py mix --client <id> --job <job>` — level voice + SFX + music ducking/vacuums → `work/mix.wav`.
- `python3 scripts/reel.py render --client <id> --job <job> [--draft] [--frames A-B]` — render Remotion + mux → `output/final.mp4` + `work/sheet.jpg`.
- `python3 scripts/reel.py clean --client <id> --job <job>` — remove regenerable working media; keep `input/`, `job.json`, code, cues, `output/final.mp4`.
- `python3 scripts/reel.py status --client <id> --job <job>` — show job progress and next step.

## Job Layout (`clients/<client-id>/jobs/<job-id>/` in the studio root)
- `input/` — `script.md`, `brief.md`, and the recording: `talking_head.*`, an audio file (`voice.m4a`: prep builds a black plate), or clips for `assemble`. Photos and b-roll here are `staticFile("input/<name>")` in scenes. Never edited.
- `work/` — `remotion/` (`index.ts`, `Root.tsx`, `Video.tsx`), `public/` (symlinks + `face.mp4`), `words.json`, `captions.ts`, `mix.wav`, `sheet.jpg`.
- `output/final.mp4` — final rendered and muxed vertical reel.
- `job.json` — owned by the `studio` command; `reel.py` never creates or overwrites it.

## Brand Token Resolution
1. `clients/<client-id>/brand/tokens.json` (shape: `schema/tokens.example.json`; any field may be missing or empty).
2. `reel.py render` (and `remotion.config.ts` for direct `npx remotion` CLI calls) reads `tokens.json`, validates logo/font files against `work/public/client/`, and passes per-process `REMOTION_BRAND_TOKENS` (no shared mutable active-brand file, safe for concurrent multi-client renders).
3. `src/theme.ts` merges input props (`--props` `tokens`/`brand`) over `REMOTION_BRAND_TOKENS` over Gold Files defaults (`brand/DESIGN_TOKENS.json` + default `theme.ts`), deriving light/dark surfaces, keyword/caption colors, font stacks (`FontGate`), logo variants/placement (`BrandLogo`), and motion presets.
