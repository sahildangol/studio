# FinShark edit look

Use for every FinShark edit (with the shared `edit-video` skill): the default look, face hook, lime hook card, captions, sign-off and length caps. Overrides the shared defaults. Sahil set these on 12–13 Dec 2026; never make him repeat them.

Sources: video-editor `AGENTS.md` ("Default look") and `.claude/skills/edit-video/SKILL.md` (commit ca7f31d, 2026-12-14).
Script and format rules: `content-rules.md`. Phase and slot: `../research/current-values.md`.

## Analytics behind it (2026-12-12)
Viewers leave at 0:01–0:02 and watch 14–18 s, so frame 1 and the first spoken second decide the reel. Hold the
format's length cap (Alert / Price day ≤ 60–80 s, How-to ≤ 90 s; QC reads `brand/qc.json`); cut, never pad.

## Default look
- **Input:** voice memo (`input/voice.m4a`) by default; Sahil on camera for the hook sentence only (`input/hook.mov`,
  `voice.json` `"head"`), then voice + graphics + real visuals, then the face sign-off.
- **Face shots tight:** face + chest, head high, little wall (like 010/012/019); never the chair, room or legs.
- **Subject word white**, one giant word rising from behind the head as it is spoken; never ink (it blended into the
  wall). No pill, lime band or other text on the face: captions carry the number.
- **Calm camera:** smoothed tracking, subtle zoom pulses only on impactful words; never jumpy or shaky.
- **Soft transitions:** paper wipes up over the hook, the outro grows out; no hard cuts. Unhurried and sharp (Sahil,
  15 Dec, "fast and blurry"): hook wipe `HOOK_OUT = 0.8` with head `out` ≈ 0.8 s after the last hook word; body scenes
  crossfade 0.35 s (`Fade` in Video.tsx), no Dip; `FaceReveal dur={1.0} settle={0}` (no upscale); ≥ 1 s of memo after the
  comment question before the sign-off.
- **Visual first:** no label chips that repeat the captions ("Tapai", "Bank ma Rs 1,000", "Teti mai bechna paauchha",
  "Form pugdaina"…). Keep numbers, names of real things (SEBON, logos), honesty labels (Udaharan) and ≤ 1 keyword per
  scene; fill the gap with an object or number beat instead.
- **Natural pauses:** keep the memo's own pauses (`work/voice.json` `"pauses": "keep"`); capping them to 0.55 s made 003
  feel rushed (Sahil, 15 Dec). Cut only retakes and dead air before the first word; ~0.5 s between the face hook and the memo.
- **Voice clean-up:** light denoise (`"denoise_db": 24` in voice.json; 30 sounded processed on his quiet-room memos), no
  pause gate in `audio.json`.
- **Hook engineering (15 Dec):** a bare face + word is "boring". Give the hook 2–3 timed beats on the spoken words: real
  logos of the named companies as floating circular bubbles behind the head (`LogoCollage shape="circle"` via
  FaceTextBehind `behind`, scatter out on the hand-off), the stake as a price tag that gets struck/changed on the twist word,
  one SFX per beat.
- **Music:** upbeat and fun under the body (e.g. `electro_cabello.mp3`), not the slow thoughtful beds; vacuums still
  before the re-hook and the warning.
- **Frame 1 (no face hook):** lime `HookCard` (`positive` #7df527) with the script card's 1–3 word label (max 6) in large
  ink Poppins Black + the one number, logo or notice; the label then shrinks into a small corner format chip
  (Alert / Price day / How-to) or dissolves. No series names or "Ep. N", ever.
- **Captions:** black + green only (`palette="inkGreen"`; never gold/yellow), `fontSize={64}`, ≤ 4 words a chunk,
  `palette="ink"` while the lime card is up, white pill on footage, bright and never blending into the background.
- **Paper body, high contrast:** paper `#F7F8F4`, ink `#17211C`, large saturated objects (ink, positive, negative, gold);
  no pale low-contrast cards or abstract illustrations.
- **Clean labelled visuals:** real photos show name + facts; lists roll, never blink; no guide lines on screen; visuals may
  cross the safe band a little, never cut by the frame.
- **Sign-off:** `work/voice.json` `{"tail": "signoff"}` appends the face clip (`../assets/outro/`); the script itself ends
  with the share line + comment question. The template's `SignOff` grows the clip out of the last paper scene
  (`FaceReveal`) with `OutroShareFollow` (`../series/outro/OutroKit.tsx`): friends + family share card on "share",
  FinShark follow tap on "follow", hearts on "dhanyabaad"; its SFX come from `outro.json` automatically. Never rebuild it.
- **Sahil, 15 Dec 2026 (job 2026-12-002):**
  - Keep natural pauses: `voice.json` `"pauses": "keep"`; joins between kept takes leave ≈ 0.5 s (sentence) / 0.35 s (comma).
  - Retakes: before the first render, split the raw memo at every silence (silencedetect −40 dB, 0.18 s) and transcribe
    each chunk on its own with large-v3 (`hi` + `en`). Whole-range passes merge repeats ("Hari dai le… Hari dai le aba"
    read as one phrase). Any chunk that restarts the next one is a false start: cut it in `vo_keep.json`, never keep a
    "stall" without checking what is said in it.
  - Named companies: their real logos (official site, upscaled into `work/public/`) as floating circular `LogoOrb`s
    (`engine/src/reusable/LogoOrb.tsx`) from frame 0 at chest height beside the face; glow on the spoken name, ✓ on the
    approval word, number chips + `RisingBlocks` on the stake word; at the wipe they fly into the first paper scene
    (dock on a card or float away). Draw them in a layer above hook + first scene. Reuse them in body scenes.
  - Hook must feel busy-but-clean: a new element every ~1.5–2 s across the 10 s face hook (orbs → glow → ✓ → chips/blocks
    → wipe), each with a soft SFX. A face with a single word behind it is "boring".
  - Music: upbeat light bed (`wallpaper.mp3` liked over calm piano), `duck_ratio` 2 + `duck_release_ms` 300 in
    `audio.json` so the bed stays present under the voice; the hook audio gets DeepFilterNet too (`work/head_df.wav`).
  - Hook framing: less headroom. Shift the auto crop down about 110 px and tighten it about 6 % (e.g. `940:1671:440:650`
    on a 2160×3840 clip). Zooms: 2 slow pulses (1.05–1.06, hold 1.3–1.6 s), never planPunches' faster defaults.
  - Music must be audible: start `boost` high (0.6) and let QC lower it to the 11 dB gap. Never deliver a bed QC set
    below 0.15; that means room noise was measured as "music" (check `.venv-df` and the `gate`).
  - Logo orbs bounce in on open (spring overshoot from 0, 0.14 s stagger, settled before the 0.5 s cover frame).
  - Lift the music in the face hook: `audio.json` `keys` [[0.31, 1.45], ["^<last hook word>", 1.45, 0], ["^<first memo word>", 0.72, 0.15]]
    (+6 dB under the hook), a soft `riser` into the wipe; then raise `boost` until QC's gap sits at ~11.5–12 dB.
  - Natural pauses are sacred: never let `vo`, `tighten` or a gate shorten them; check gaps in words.json after every re-cut.
  - SFX: a soft whoosh on every scene change, object sounds at −1…−4 dB (−5…−8 was inaudible).
- **Two cuts:** `final.mp4` (TikTok, opens on the hook line), `final_ig.mp4` (own encode, no TikTok watermark),
  `cover.jpg` = the hook frame. Run the 11-point checklist in `content-rules.md` on the cut.

## Where things are
- Template (this look, wired): `../template/remotion/` (used automatically by `reel.py new`).
- Series scaffolds: `reel.py new $J --series market_file | paisa_files` (`../series/<series>/README.md` rules apply to
  that series only; no series names on screen).
- Lav voice reference for `vo` and QC: `../brand/voice_profile.json` (rebuild: `.venv/bin/python scripts/voice_match.py
  profile <lav audio> ../clients/finshark/brand/voice_profile.json`).
- Raw files: the memo goes to `input/voice.m4a`, the script to `input/script.md`, a phone screen recording (if any) to
  `input/screen.mp4`, the face hook to `input/hook.mov`. (No Drive inbox yet: the team copies them in.)
