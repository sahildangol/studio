---
name: edit-video
model: sonnet
description: Use when editing or reworking a vertical reel job — turns clients/<client>/jobs/<job>/input (a voice memo, talking-head video, several clips, or no recording) + script.md into a retention-first 1080×1920 reel (output/final.mp4 for TikTok, final_ig.mp4 for Instagram, cover.jpg) with engine/scripts/reel.py and shared Remotion components.
---

# Edit video (`--client <id> --job <job>`)

Goal: a reel people watch to the end, learn from, share and follow. Work autonomously; never ask mid-run. The user
reviews the final; no plan files, beat maps or QC reports. Run engine commands from `engine/` in the studio root;
`J="--client <id> --job <job>"` below.

**Client first.** Read the client skills listed in the session prompt that cover edits (e.g. a client's
`edit-look.md` and content rules): their look, hook, captions, length caps, sign-off and checklist override
everything here. Brand values come only from the client's `brand/tokens.json` via `src/theme.ts`; never invent them.

## Speed

- The slow part is rounds, not the machine: build to the client's look the first time.
- Fast loop: edit Scenes.tsx → `reel.py stills $J t1 t2 …` (one contact sheet, ~2 s a frame, ≤ 8) → fix → one
  `reel.py render $J` at the end. No `--draft` renders, no per-still montage scripts.
- `vo`/`prep` only when the audio, head clip or crop changes; `align` is cached on audio + wording (`--force` redoes it).
  Everything is word-anchored, so a re-cut never needs hand re-timing.
- Long steps (`render`, `vo` + `prep`) run in the background; check stills meanwhile.

## Inputs (whatever is in `input/`; everything becomes one plate, so prep → render never change)

| The client sent | Do |
|---|---|
| A voice memo (the default) | `input/voice.m4a` → retakes in `work/vo_keep.json`, then `reel.py vo $J` (step 2–3) |
| A talking-head video | `input/talking_head.mp4` → `reel.py prep $J` (long pauses: `reel.py tighten`, > 0.9 s → 0.6 s) |
| Several clips: face takes, VO files, retakes | `work/assemble.json` {"clips": [{"file", "in", "out"}, …]} in story order → `reel.py assemble $J` (audio-only files are fine) |
| Only an audio file, no memo clean-up wanted | `input/voice.*` straight to `prep` (builds a black plate) |
| No recording | `reel.py voice $J` (AI voiceover from `script.md` or `work/tts_script.txt`) |
| Photos, screenshots, screen recordings, b-roll | leave them in `input/`; scenes use `staticFile("input/<name>")` (`MediaKit`: `PhotoScene`, `ScreenshotZoom`, `ScreenRecording`, `TextBehind`, `Parallax25D`) |

## Workflow

1. `reel.py status $J` · `reel.py new $J [--series NAME]` (the client's own template and series scaffold are used when
   they exist). **Series:** `status` names it (`work/series.txt`); read `clients/<id>/series/<series>/README.md`: its
   rules override the generic ones for that series only. Never carry one series' (or client's) look, music, CTA,
   hashtags or story objects into another. Then, from the studio root: `./studio set <id> <job> editing`.
   `input/script.md` (and `brief.md` if there is one) come from the `script` skill. Never edit `input/`.
2. **Retakes** (voice memo). `reel.py takes $J` prints one line per phrase with raw start–end (cached); keep the later,
   complete take of a repeated line. Write `work/vo_keep.json` `{"keep": [[in, out], …]}` (raw seconds).
3. `work/voice.json`: `"head": {"file": "hook.mov", "in", "out"}` for an on-camera hook (tight crop added automatically),
   `"tail": "signoff"` for the client's face sign-off (`clients/<id>/assets/outro/`) or `{"file","in","out"}` for any
   input clip → `reel.py vo $J` (denoise + clear-voice EQ, matched to the client's `brand/voice_profile.json` when there is
   one; lead-in to 0.08 s; pauses > 0.8 s → 0.55 s, `{"pauses": "keep"}` opts out) → `reel.py prep $J` (word timings,
   face track, person cutout for a face hook).
4. **Recording wins.** Write the heard wording to `work/spoken.txt` → `reel.py align $J`. Check every spoken number and
   the hook against the audio (`.venv/bin/python scripts/verify_clip.py <file> START DUR --model large-v3`; two passes
   agree → trust them); fix a collapsed word in `work/onsets.json` {"index": start} → `reel.py align $J --onsets`.
   Captions = spoken words only. Report wording changes in the final reply.
5. Cues: `reel.py words $J "regex"` / `--from A --to B` (never open words.json whole). Every scene, entrance and SFX
   starts on a real onset.
6. Build `work/remotion/Video.tsx` + `Scenes.tsx` (template already wired: scenes, captions, sign-off). Grep
   `engine/src/reusable/registry.json` (shared) and `clients/<id>/series/registry.json` (this client's series) first;
   extend, never copy; never import another client's series. Check 4–8 frames in one call: `reel.py stills $J t1 t2 …`.
7. `work/sfx.json` [{word, after, dt, type, db, pan, cause}] (word-anchored: `"word": "^book"`, `after` s or regex, `dt`
   offset; `mix` resolves and writes `t`) + `work/audio.json` (`vacuums`: `"^word"` or `["^word", after]`; `voice_chain`
   `"clean"` after `vo`; `gate` dB for a noisy room; `music`, `music_in`, `boost`) → `reel.py mix $J`. **Never type
   absolute seconds** for scenes, cues, SFX or vacuums: scene starts use `on("^word")` from Scenes.tsx, so a re-cut
   voice re-times everything for free.
8. `reel.py render $J` → `output/final.mp4` (TikTok), `final_ig.mp4` (separately encoded Instagram file), `cover.jpg`
   (frame at 0.5 s), `work/sheet.jpg`, then **QC with auto-repair** (`reel.py check $J`): music level, stacked SFX and the
   audio mux are fixed in place; it reports crop, voice tone, loudness, first word ≤ 0.15 s, pace (no 3 s without a
   visual change), plus the client's own rules (`brand/qc.json`: hook card colour, length caps, ending words). Fix every
   `TODO` (change the scene, re-render, re-check) until clean. Never deliver with a TODO left. Look at the sheet once.
9. Reuse (automatic, never ask): story-independent parts → `engine/src/reusable` (any client could use it; brand values
   only via `theme.ts` tokens) or `clients/<id>/series/<series>` (this client's look only) with props, one line in the
   matching registry, `python3 scripts/check_registry.py` (fails on copies). New assets: shared folder + README row +
   `assets/licenses/README.md` row.
10. Final reply ≤ 12 lines: output paths, wording changes vs script, deviations, open doubts, QC result, cover text.
    Then paste-ready **Instagram + TikTok captions** (search phrase first, comment question, the client's disclaimer,
    music credit if CC BY, hashtags). Record the length: `./studio set <id> <job> --minutes <duration in minutes>`.
11. Use the client feedback workflow in `CLAUDE.md` for revision requests. Set the actual revision round with
    `./studio set <id> <job> revision --revisions <n>` (2 rounds included). When the user approves:
    `./studio set <id> <job> delivered`, then `reel.py clean $J`.

## Face hook (when `voice.json` has a `head`)

- Record the hook as `input/hook.mov` (lav on, HDR video off, eye level); the memo starts at sentence 2. Frame it tight:
  face + chest only, head high, little wall. `vo` adds the crop (`face_track.py --crop-at`, written back to voice.json;
  tune by hand only if a still looks off); `prep` makes `face_track.json` + `face_cut.webm` (person cutout).
- Template: `HEAD_END` turns the Hook into `FaceTextBehind`: `HOOK.word` (the subject, one giant word in a colour that
  never blends into the wall) rises from behind the head as it is spoken (`HOOK.wordAt` = its onset). No pill or other
  text on the face: captions carry the number. Tune `wordY` on a still so the head hides only the word's lower part.
- Hand-off, never a hard cut: `FaceHandOff` wipes the paper page up over the face in the last 0.5 s (`HOOK_OUT`); the
  first paper scene starts at `HEAD_END - HOOK_OUT` underneath.
- Calm camera: tracking averaged over ±1 s (`faceSmooth`); zooms are subtle pulses on impactful words only (ease in
  0.55 s to 1.05–1.07, hold, ease out 0.9 s, ≥ 2 s apart; `planPunches` → `mode: "pulse"`). No jump cuts, shakes or
  sentence-start zooms.
- Seamless join: head `out` ≈ 0.4 s after the last hook word, so the memo's first word lands after a natural pause and
  the wipe plays in that pause, never over a word.
- **B&W mood beat** (`MoodGrade`, motion.tsx): at most once per reel, 1.5–3 s, only on a loss/penalty/warning line; back
  to colour on the fix. Wrap the scene, never the captions or hook card; pair with a music vacuum.

## Hook (0–5 s): the subject on frame 1

- Frame 1 names the subject: `HookCard` (brand `positive` background, the 1–3 word label + one number, logo or notice)
  already visible on frame 0, held 2–3 s while the voice says subject + stake, then it hands over to the body. Or a face
  hook as above. Never a title, intro, series or "Ep. N" card; never a pale near-empty card.
- The cover = this frame. By 5 s the promise is spoken and the first proof is on screen.
- Relatable > loud: no bursts, shakes, flashes or stacked impacts; ≤ 1 soft SFX per beat; 0.4–0.6 s eased entrances.

## Visuals

- **Captions are the only words** after the hook, plus at most one 1–3 word keyword per scene (text-behind, kinetic
  number, hook label) and small format/step/source chips. Objects, icons (lucide-react), charts, motion, real UI.
- **Toolbox:** paper motion graphics · `ScreenshotZoom` (real notice/page, push + marker highlight + blurs) ·
  `ScreenRecording` (`input/screen.mp4`, zooms + tap rings) · `PhotoScene` (licensed photo/b-roll, slow push) ·
  `TextBehind` · `Parallax25D` · kinetic big numbers · maps · real-data charts. Assets: grep
  `assets/licenses/README.md` for a photo we already have, else `.venv/bin/python scripts/media.py fetch "<query>" --slug X` (licensed, logged) and `media.py cutout`; copy into
  `work/public/`. Mix at least two kinds per reel. Full-bleed photo → captions with `onFootage`.
- **Proof once per reel:** the real notice, price table or a screen recording. Blur names, account numbers and phone
  numbers; never show PIN/password entry; never fake a screenshot. AI visuals only as illustration, never real people,
  logos, documents or prices; realistic ones get the platform's AI label.
- **Pace:** something new every 2–3 s; no static hold > 3 s. One recurring object tells the story with visible cause →
  effect; every concept works with the sound off. One action at a time.
- **Never cut by the frame edge**, but don't shrink visuals to fit a guide: a visual may cross the safe band (y 300–1300) a
  little. Keep key text clear of platform UI (`PLATFORM_SAFE`: top 240, right rail x > 930 at y 960–1700, captions below
  1300). Never draw guide lines or frames on the video. Camera push ≤ 1.08. `Cam` `clipTop`/`clipBottom` hide anything
  outside them.
- **Lists and sequences move, never blink:** a changing list rolls and settles, then shows the consequence on every item.
  Real photos carry the name + facts (labelled chips); every visual has a readable label.
- **Premium polish:** hero visual fills ≥ 55 % of the band; every hold > 1.2 s has slow `Cam` life; never three same
  layouts in a row; continuity between scenes (Dip/Whip only between unrelated sections); one signature multi-step build
  per video. Every video is portfolio work.
- **Captions:** `ChunkCaptions` ≤ 4 words per chunk, `maxWidth={PLATFORM_SAFE.captionMaxWidth}`, above the bottom UI; the
  palette is the client's (`gold` = brand keyword colour by default; `palette="ink"` on a bright hook card).
- **Sign-off:** when the client has one, the template wires it (face clip grows out of the last scene); never rebuild it
  per episode.

## Sound (half the video)

- **Voice:** `reel.py vo` = DeepFilterNet (`engine/.venv-df`, 30 dB cap; else RNNoise) → EQ to the client's lav profile
  + `CLARITY` offsets (`scripts/voice_match.py`) → de-ess → compression. QC fails beyond ±3 dB off the profile.
- **SFX = the object's real sound:** coin/coins, page_flip, cash, latch, nope, swish, bubble/soft_pop, sparkle, flutter,
  notify; `pop` only as fallback (`assets/audio/sfx/README.md`; new ones in `scripts/generators/make_sfx_pack.py`). Each
  has a visible cause on its frame; `pan` = (x − 540) / 540 × 0.6; repeats −2…−6 dB; no SFX for camera glides, none over a
  key word, no shower in the last 20 s.
- **Music:** the series bed, else grep `assets/audio/music/README.md` for the mood; ≥ 11 dB under the voice (QC lowers `boost` itself). `vacuums`
  (bed near-silent) before the solution and the verdict.

## Facts and stops

- Get fonts, CC music, SFX and licensed visuals without asking; log the licence. Credit CC BY music.
- Never fabricate figures, documents, logos or screenshots; educational only, no buy/sell calls.
- Stop and tell the user: missing input, a script-vs-recording factual conflict, two ASR passes disagreeing on a shown
  number, a tool failing twice.
- Don't re-read files in context or open whole transcripts/frame folders. Remotion API: `remotion-best-practices`;
  ad-hoc FFmpeg: `ffmpeg-skill`.
