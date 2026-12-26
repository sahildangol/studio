---
name: edit-video
model: sonnet
description: Use when editing or reworking a vertical reel job — turns clients/<client>/jobs/<job>/input (a voice memo, talking-head video, several clips, or no recording) + script.md into a retention-first 1080×1920 reel (output/final.mp4 for TikTok, final_ig.mp4 for Instagram, cover.jpg) with engine/scripts/reel.py and shared Remotion components.
---

# Edit video (`--client <id> --job <job>`)

Goal: a reel people watch to the end, learn from, share and follow. Work autonomously; never ask mid-run. The user
reviews the final; no plan files, beat maps or QC reports. Run engine commands from `engine/` in the studio root;
`J="--client <id> --job <job>"` below.

**Claude edits.** You (Sonnet 5.6 or Opus) build every scene and graphic yourself; never hand edit work to `agy`, `oc` or
another non-Claude model.

**Client first.** Read the client skills listed in the session prompt that cover edits (e.g. a client's
`edit-look.md` and content rules): their look, hook, captions, length caps, sign-off and checklist override
everything here. Brand values come only from the client's `brand/tokens.json` via `src/theme.ts`; never invent them.

## Speed

- The slow part is rounds, not the machine: build to the client's look the first time. The bar is the first cut being
  the approved cut: clean audio (no duplicates, natural pauses), an engineered hook, audible music and SFX, client
  framing. Every correction a client gives goes into their `skills/` file and, when it is generic, into this skill or the
  engine/template defaults in the same task, so it is never asked twice.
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

1. `reel.py status $J`: fix every `✗ setup` line first (missing DeepFilterNet, Apple Vision or node modules silently
   degrade the voice, the face crop or the render). `reel.py new $J [--series NAME]` (the client's own template and series scaffold are used when
   they exist). **Series:** `status` names it (`work/series.txt`); read `clients/<id>/series/<series>/README.md`: its
   rules override the generic ones for that series only. Never carry one series' (or client's) look, music, CTA,
   hashtags or story objects into another. Then, from the studio root: `./studio set <id> <job> editing`.
   `input/script.md` (and `brief.md` if there is one) come from the `script` skill. Never edit `input/`.
2. **Audio first: retakes and duplicates** (voice memo; ~1 min on the Apple GPU via MLX). `reel.py takes $J` splits the
   memo at every silence, transcribes each chunk on its own (large-v3; whole-range passes merge "X le… X le aba" into
   one phrase and hide repeats), flags false starts and earlier takes `DROP` and writes a suggested `work/vo_keep.json`
   (raw seconds). Read every line against the script: each script line is said exactly once, the later complete take is
   kept, a DROP is really a repeat. Never keep a "stall" without reading what is said in it. No visuals before this.
3. `work/voice.json`: `"head": {"file": "hook.mov", "in", "out"}` for an on-camera hook (tight crop added automatically),
   `"faces": [{"file", "in", "out", "after"|"at"}]` for mid-narration face clips (same auto crop + denoise; writes `work/faces.json`),
   `"tail": "signoff"` for the client's face sign-off (`clients/<id>/assets/outro/`) or `{"file","in","out"}` for any
   input clip → `reel.py vo $J` (denoise + clear-voice EQ, matched to the client's `brand/voice_profile.json` when there is
   one; `"denoise_db"` caps suppression, 24 sounds natural, 30 can sound processed; the on-camera head clip gets the same
   DeepFilterNet clean-up; lead-in to 0.08 s; natural pauses stay, only dead air > 1.6 s → 0.9 s, `{"pauses": "keep"}`
   keeps everything) → `reel.py prep $J` (word timings, face track, person cutout for a face hook). Then check the
   gaps in words.json: no sentence gap < 0.35 s, no dead air > 1.3 s; takes joined at ≈ 0.4–0.5 s.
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
  face + chest only, head high, little wall. `vo` adds the crop (`face_track.py --crop-at`: face 35.5 % of the frame
  height, eyes high, the approved framing; written back to voice.json; tune by hand only if a still looks off); `prep`
  makes `face_track.json` + `face_cut.webm` (person cutout).
- Template: `HEAD_END` turns the Hook into `FaceTextBehind`: `HOOK.word` (the subject, one giant word in a colour that
  never blends into the wall) rises from behind the head as it is spoken (`HOOK.wordAt` = its onset). No text ON the
  face: captions carry the sentence. Tune `wordY` on a still so the head hides only the word's lower part.
- **Engineer the hook: a face plus one word is "boring".** Over the ~10 s face hook, a new element every ~1.5–2 s on
  the spoken words, each with one soft SFX, all around the face, never on it:
  1. frame 0: the real logos of the named companies/institutions (official site → `work/public/`, lanczos upscale,
     source noted in the reply) as floating `LogoOrb`s (`src/reusable/LogoOrb.tsx`) at chest height beside the face,
     bouncing in (spring overshoot, staggered, settled before the 0.5 s cover frame);
  2. the subject word rises behind the head; 3. each orb glows on its spoken name; ✓ badges on the approval word;
  4. number chips + `RisingBlocks` on the stake word; 5. at the wipe the orbs carry into the first scene (one docks on
     a card, the rest float away), drawn in a layer above hook + first scene, so the hook flows into the story.
  Clients with a template (e.g. FinShark) have this wired: fill `HOOK` + `ORBS`. No named entity → use the subject's
  real object/notice the same way.
- Hook sound: swish on the bounce-in, soft pops on the glows, sparkle on ✓, bubble/flutter on chips, a soft `riser`
  into the wipe, whoosh on the wipe; the bed is lifted ≈ +6 dB under the hook automatically (`audio.json` `hook_lift`).
- Hand-off, never a hard cut: `FaceHandOff` wipes the paper page up over the face in the last 0.5 s (`HOOK_OUT`); the
  first paper scene starts at `HEAD_END - HOOK_OUT` underneath.
- Calm camera: tracking averaged over ±1 s (`faceSmooth`); exactly two slow push-ins on the stake words (ease in 0.55 s
  to 1.05 / 1.06, hold 1.3–1.6 s, ease out 0.9 s). No jump cuts, shakes or sentence-start zooms.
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
- **Library first:** find the part in the registry (`explain-kit` steps, options, stats, tables, dates · `money-kit` transfers, wallet,
  lines, splits · `stage-kit` transitions · `look-kit` objects); see it in the client's colours with
  `engine/scripts/library.py --client <id>`. Draw something new only from `look.ts` + `LookKit.tsx`: depth, no black outlines.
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

- **Voice:** `reel.py vo` = DeepFilterNet (`engine/.venv-df`, 30 dB cap or `"denoise_db"`; RNNoise fallback skips the
  profile match, so `status` flags a missing `.venv-df`) → EQ to the client's lav profile + `CLARITY` offsets
  (`scripts/voice_match.py`) → de-ess → compression; the head clip gets the same denoise. QC fails beyond ±3 dB off the
  profile. Prefer no pause `gate` (natural room tone); QC's music check subtracts the voice's own pause noise.
- **Natural voice option:** `voice.json` `"natural": true` = DeepFilterNet capped at 18 dB, rumble cut, soft 2:1, no
  profile/CLARITY EQ; clips (memo, head, faces) are only evened against each other (`"even"` strength, default 0.45, two
  passes; QC: clips agree within ±4.5 dB). Use it when a client says the voice sounds processed.
- **Tight cuts:** `work/tighten.json` (`keep`, `keep_sentence`, `min`, `lead`, `tail`) → `reel.py tighten $J` after `prep`;
  it re-times `faces.json` and writes `cuts.json` (cut times = cumulative segment lengths, for punch-ins). Pinned
  `onsets.json` values are on the pre-tighten timeline: remove the file before tightening, then re-pin by RMS.
  Tighten also rebuilds `face_cut.webm` / `face_track.json`; a stale cut-out shows a second, out-of-sync person.
- **SFX = the object's real sound:** coin/coins, page_flip, cash, latch, nope, swish, bubble/soft_pop, sparkle, flutter,
  notify; for soft-look parts the soft pack (card_slide, paper_slide, page_wipe, marker_swipe, number_roll, soft_tap, typing,
  soft_success, soft_error, lock_close, hop, line_draw); `pop` only as fallback (`assets/audio/sfx/README.md`; new ones in `scripts/generators/make_sfx_pack.py`). Each
  has a visible cause on its frame; `pan` = (x − 540) / 540 × 0.6; object sounds at −1…−4 dB, repeats −4…−6 dB (−5…−8 dB
  everywhere was inaudible on a phone); a soft whoosh (−4…−6 dB) on every scene change; no SFX for camera glides, none
  over a key word, no shower in the last 20 s. A 90 s reel lands around 35–45 cues; QC drops stacked ones.
- **Music must reach a phone speaker** (nothing below ~250 Hz plays): a bed with most energy in the sub-bass
  (`stay_the_course`, `wallpaper`) is "missing" on a phone at any QC-safe level. The music README lists each bed's
  phone-band share, loudness swing and best `music_in`; measure a new one with
  `scripts/measure_beds.py` (≥ 15 % in 300 Hz–5 kHz, swing ≤ 7 dB).
- **Music:** the series bed, else grep `assets/audio/music/README.md`: upbeat and light for explainers (fun, never the
  slow thoughtful beds unless the client says so), chosen per topic. Start `boost` at 0.6; QC settles it at the loudest
  level that keeps ≥ 11 dB under the voice (a bed QC pushes below ~0.15 means a setup or noise problem: fix that, never
  ship a silent bed). Ducking 2:1 / 300 ms (tokens) keeps it present under the voice; `hook_lift` (default 1.45 ≈ +6 dB)
  lifts it under a face hook; `keys` take word anchors `["^word", gain, dt]`. First downbeat on the first spoken word
  (`music_in`); `vacuums` (bed near-silent) before the solution and the verdict.

## Facts and stops

- Get fonts, CC music, SFX and licensed visuals without asking; log the licence. Credit CC BY music.
- Never fabricate figures, documents, logos or screenshots; educational only, no buy/sell calls.
- Stop and tell the user: missing input, a script-vs-recording factual conflict, two ASR passes disagreeing on a shown
  number, a tool failing twice.
- Don't re-read files in context or open whole transcripts/frame folders. Remotion API: `remotion-best-practices`;
  ad-hoc FFmpeg: `ffmpeg-skill`.
