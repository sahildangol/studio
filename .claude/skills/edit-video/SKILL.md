---
name: edit-video
description: Use when editing or reworking a vertical reel job — turns clients/<client>/jobs/<job>/input (talking_head.mp4, script.md, brief.md) into a retention-first explainer reel at output/final.mp4 using engine/scripts/reel.py and shared Remotion components.
---

# Edit video (`--client <id> --job <job-id>`)

Goal: retention, education and virality — a hook that earns the next second, visuals that
explain, voice that is clear. Work autonomously; never ask mid-run. Run engine commands from
`engine/` (in the studio root).

## Inputs (whatever is in `input/`; everything becomes one plate, so steps 3–8 never change)

| The client sent | Do |
|---|---|
| A talking-head video | name it `talking_head.mp4` |
| Only audio (a voice note, a VO take) | name it `voice.m4a` (any audio type); `prep` builds a black plate and the graphics cover 100% of it |
| Several clips: face takes, VO files, retakes | `work/assemble.json` {"clips": [{"file", "in", "out"}, …]} in story order, retakes cut out → `reel.py assemble`; audio-only files are fine |
| No recording | `reel.py voice` (AI voiceover from `script.md`, or `work/tts_script.txt`; `work/voice.json` "tail" adds a real outro clip). Mix with `"voice_chain": "clean"` |
| Photos, screenshots, b-roll | leave them in `input/`; use them in scenes as `staticFile("input/<name>")` (`Img`, `OffthreadVideo`, or `showreel-kit` cards). Real photos beat drawn stand-ins; never fake documents or logos |

Phone voice notes: in `work/audio.json` set `"gate": -10` (pulls room noise down between phrases).

## Workflow (no plan files, no QC loops — the user reviews the final)

1. `python3 scripts/reel.py status --client <id> --job <job>` (`new --client <id> --job <job>`
   scaffolds a missing job without modifying `job.json`). Then, from the studio root:
   `./studio set <id> <job> editing`. `input/script.md` and `input/brief.md` come from the `script` skill.
2. Read `clients/<client>/brand/tokens.json`, `brand.md`, and `voice.md` for brand/tone, any client
   skill listed in the session prompt that covers edits (series format, fixed outro, partner card),
   then `clients/<client>/jobs/<job>/input/brief.md` for episode treatment only (headings first).
   Components: grep `engine/src/reusable/registry.json` (shared) and `clients/<client>/series/registry.json`
   (this client's series). Never import another client's series.
3. `python3 scripts/reel.py prep --client <id> --job <job>` → `work/manifest.json`, graded
   `work/public/face.mp4`, `work/words.json`, `work/captions.ts`, `work/script_check.md`.
   Then `python3 scripts/reel.py tighten --client <id> --job <job>` with `work/tighten.json`
   {"keep": 0.6, "min": 0.9, "lead": 0.38}: trims only unwanted long pauses (>0.9 s → 0.6 s)
   and keeps natural pace. Author cues on the original timeline and map with `CueWarpContext`
   + `words_source.json` → `words.json`.
4. Script vs recording: the recording wins. Read `work/script_check.md` (flags only). For each
   flag, confirm with `.venv/bin/python scripts/verify_clip.py ../clients/<id>/jobs/<job>/input/talking_head.mp4 START DUR --model large-v3`
   (two passes agree → trust them). Always check the hook this way. Write the heard wording
   to `work/spoken.txt`, rerun `python3 scripts/reel.py align --client <id> --job <job>`. Report
   wording changes in the final reply.
5. Cue lookup: `python3 scripts/reel.py words --client <id> --job <job> "regex"` or `--from A --to B`.
   Never open `words.json` or `captions.ts` whole. Every scene, reveal and SFX starts on a
   real word onset printed here.
6. Build `work/remotion/Video.tsx` (+ scene files) from `templates/remotion/`, importing shared
   components by path (search `src/reusable/registry.json` with grep; extend, never copy).
   Check 4–6 key moments with stills (set `REEL_CLIENT=<id>` so brand tokens resolve), then one draft:
   `REEL_CLIENT=<id> npx remotion still ../clients/<id>/jobs/<job>/work/remotion/index.ts main /tmp/s.jpg --frame=F --scale=0.5 --public-dir=../clients/<id>/jobs/<job>/work/public`
   `python3 scripts/reel.py render --client <id> --job <job> --draft` / `--frames A-B`. View ≤6 images per turn.
7. Audio: `work/sfx.json` ([{t, type, cause}], types in `assets/audio/sfx/README.md`) and
   optional `work/audio.json` ({music, vacuums:[reveal-word times], keys}) →
   `python3 scripts/reel.py mix --client <id> --job <job>`.
8. `python3 scripts/reel.py render --client <id> --job <job>` → `clients/<id>/jobs/<job>/output/final.mp4`;
   look at `work/sheet.jpg` once and check it against the "Premium standard" list below. Fix any failure before replying.
9. Reuse (automatic, never ask): move anything story-independent into `engine/src/reusable` (any client
   could use it; brand values only via `theme.ts` tokens) or `clients/<client>/series/<series>` (this
   client's look or format only) with props instead of episode copy, add one compact line to the matching registry,
   run `python3 scripts/check_registry.py` — it FAILS on duplicate exports or near-identical
   files: merge into the existing module, never ship two. New assets: shared folder + README
   row + licence row.
10. Final reply ≤12 lines: output path, wording changes vs script, deviations, open doubts,
    any premium-standard item you could not meet and why, music credit if CC BY.
    Record the length (it decides reel units: up to 90 s = 1, up to 3 min = 2):
    `./studio set <id> <job> --minutes <duration in minutes>`.
11. Revision requests: `./studio set <id> <job> revision --revisions <n>` (2 rounds are included; more are billed).
12. When the user approves the final: `./studio set <id> <job> delivered`, then
    `python3 scripts/reel.py clean --client <id> --job <job>` (drops face plate, alignment audio,
    mix and drafts; keeps inputs, `job.json`, code, timings, cues and `output/final.mp4`).

## Timing (non-negotiable)

- Use only real onsets (`work/words.json`). Spoken numbers are pinned by `align.py`; spot-check
  each on-screen price: caption word and on-screen label must match in a still.
- A verified timing exception goes in `work/onsets.json` {"word index": start_s} →
  `python3 scripts/reel.py align --client <id> --job <job> --onsets`.
- Captions show only spoken words — never `[VISUAL: …]` notes or script-only wording.

## Hook (0–~15 s)

- Frame one moves: face punch-in or a bold visual, plus a large on-screen promise or
  question tied to the first spoken claim. Open a loop; pay it off on the spoken answer.
- One idea at a time, each held ≥1.5 s; eased 0.5–0.7 s entrances, no shakes, no strobing
  flashes, soft dips between shots. Fast cuts must still be readable by a human eye.
- Cutaways to full-screen graphics are allowed in the hook; face overlays stay in the chest zone.

## Premium standard (every video is portfolio work)

These rules sit on top of the client brand rules. They are polish rules, not brand values. The
format stays as it is: face at the start and end, and a visuals-only narrated middle by
design. Premium means the graphics carry that middle with professional polish.

- **Fill the content band.** The hero visual uses most of the band from `SAFE.contentTop` to
  `SAFE.lowerThirdMaxY` (430–1290). No scene's content block may be shorter than ~55% of that
  band (≈470 px). Scale objects up, don't leave a small card floating. The band below 1290 is
  for captions and platform UI: keep it clear of content, but keep the canvas grid, ambient
  particles and grain running there so it never looks like a dead flat area.
- **Nothing static.** Every hold longer than ~1.2 s has slow camera life: `Cam` push/pan
  (PaperKit), `FocalCamera` on the thing being said, or the token micro push-in. That
  means no frozen frames, and also no constant wobble.
- **Variety.** Never three scenes in a row with the same layout (e.g. card, card, card).
  Rotate between chart, object metaphor (scale, vault, stack), flow or map, and a full-bleed
  hero number.
- **Connected transitions.** Prefer continuity, where an element from one scene carries into
  the next (a number becomes the next chart's label, a card slides to make room). Use
  `Whip`/`Dip` only between unrelated sections. Wipes never cut through text that is still
  being read.
- **One signature moment per video.** At least one multi-step animated build (live candle,
  map flow, balance tipping, cost stack). This is the shot a client remembers.
- **Sheet check.** In `work/sheet.jpg`, look for: a small floating content block, the same
  layout three times in a row, empty dead areas, text crossing 1290, or a frame caught
  halfway through a transition on a key word.

## Visual rules

- Brand comes from the client's `brand/tokens.json`, `brand.md` and `voice.md`; Gold Files is
  only the default for missing values. Don't invent brand values.
- Visuals first: a meaningful object, chart, flow, map or comparison over labels. Hero
  concepts large and graphical (50 px+ tokens, balances, dials, meters, live candles); never
  paragraphs or bullet cards. Holds 2.0–2.6 s on major equations/charts.
- Theme-consistent editorial surfaces: use `colors.paper`, `colors.cardBg`, `colors.ink`,
  `colors.primary`, `colors.accent`, `fontHeading`/`fontBody`, and `BrandLogo` resolved from
  `src/theme.ts` (defaults to Gold Files `#F7F8F4` light paper and `#17211C` ink when omitted).
- Kinetic contrast: connecting words light italic (`kind="soft"`), keywords `kind="key"`
  (`KineticHeadline` uses resolved `colors.keyword` + `colors.stroke`).
- Captions: ≤3 words per chunk, safe band y 1300–1460, 2-frame fades, ≤0.30 s gap
  bridging, active word spring 1.04–1.07x (`ChunkCaptions` reads resolved caption tokens).
- Talking-head overlays strictly in the chest zone y 860–1260 — never chin, neck, collar.
  Reactive lines: cut to the face, origin 47% 35%.
- Any black / audio-only stretch of the source is 100% covered by scene graphics.
- Layout and theme values only from `src/theme.ts`, `src/reusable/layout.ts`, `brand/DESIGN_TOKENS.json`.

## Audio rules

- Every SFX has a visible cause on its frame; no premature risers, no stacked hits, no SFX
  under plain talking-head speech, none over a key word, no shower in the last 20 s.
- Suspense vacuum before punchlines/answers/reveals: hold the visual 1.5–2 s, bed to
  near-silence (`mix.py` vacuums), punch back on the reveal with impact/chime.
- Music stays audible (≈10 dB under the voice); voice dominant. `mix.py` owns levels.

## Assets and facts

- Download or generate what the edit needs (fonts, CC-licensed music, SFX,
  public-domain/licensed visuals) without asking; record source + licence.
- Never fabricate figures, official documents, seals, logos or screenshots. Verify shown
  numbers against an official source when possible; list unverified ones in the reply.
- Educational only: no buy/sell calls or price targets.

## Stop and tell the user (don't guess)

Missing input; a brief-vs-recording factual conflict; two ASR passes disagreeing on a shown
number or noun; a tool failing twice.

## Don'ts

Don't modify `input/`, `job.json`, or invent brand values; don't write PROJECT.md/beat maps/QC JSON;
don't re-read files already in context; don't open whole transcripts, geometry or frame folders.
Remotion API details: `remotion-best-practices` skill (render via `reel.py`, not Studio).
Ad-hoc FFmpeg: `ffmpeg-skill`.
