# FinShark edit look

Use for every FinShark edit (with the shared `edit-video` skill): the default look, face hook, lime hook card, captions, ending (no sign-off clip since 19 Dec) and length caps. Overrides the shared defaults. Sahil set these 12–15 Dec 2026 (approved reel 2026-12-002); never make him repeat them.

Sources: video-editor `AGENTS.md` ("Default look") and `.claude/skills/edit-video/SKILL.md` (commit ca7f31d, 2026-12-14).
Script and format rules: `content-rules.md`. Phase and slot: `../research/current-values.md`.

## Analytics behind it (2026-12-12)
Viewers leave at 0:01–0:02 and watch 14–18 s, so frame 1 and the first spoken second decide the reel. Length: scripts ≤ 185 words (≈ 75 s on paper), because Sahil's delivery adds ≈ 10–15 s, so they land ≈ 85–90 s recorded (Sahil 17 Dec: "keep the script under 80 s, when I speak it becomes 90"); data shows length isn't what lost views (top 20 % median 2:30), but every line must earn its place; hard cap 90 s.

## Default look (approved reel: 2026-12-002, Sahil 15 Dec: "the output is amazing now")
Build to this on the first cut. Everything below is wired into `../template/` (`reel.py new` copies it) or the engine;
the per-episode work is the content, not the look.

### Before any visuals: the audio (fix first, Sahil 15 Dec: "first fix the duplicates, clean the audio, then we work")
1. `reel.py status $J` must show no `✗ setup` line (DeepFilterNet `.venv-df`, Apple Vision, node modules).
2. `reel.py takes $J`: every silence-split chunk transcribed alone; DROP = false start / earlier take. Read every line
   against the script: each script line said exactly once, the later complete take kept. It writes `work/vo_keep.json`;
   fix it by hand if a DROP is wrong. Whole-range transcripts hide repeats ("Hari dai le… Hari dai le aba").
3. Natural pauses stay: `voice.json` `"pauses": "keep"` (template). Joins between takes ≈ 0.4–0.5 s. After `prep`, list
   gaps in words.json: no sentence gap < 0.35 s, no dead air > 1.3 s.
4. Voice = 002's settings (Sahil 15 Dec on 003: "make the body audio clear as in 002"): DeepFilterNet at its default
   (no `denoise_db`), `audio.json` `"gate": -10`, `"duck_ratio": 2`, `"duck_release_ms": 300`, no `voice_eq`; the
   on-camera hook gets the same clean-up (`work/head_df.wav`, automatic). QC voice tone within ±3 dB of
   `../brand/voice_profile.json`.

### Face hook (≈ 10 s; viewers leave at 0:01–0:02)
- **Framing:** tight face + chest, little headroom: the engine's auto crop (face 35.5 % of frame height, eyes high) is
  the approved framing; check one still. Last complete take of the hook line.
- **Start and hand-off (15 Dec):** no lead-in: the head clip starts ≤ 0.1 s before the first word (a 0.5 s pause was
  "a split second too long"); the face settles from a gentle 4 % push while he speaks and the orbs arrive after the
  first words. Head `out` ≈ last word + 0.35 s, memo lead ≈ 0.25 s, so ~0.6 s of silence holds the wipe
  (`HOOK_OUT = 0.5`); 1.5 s was too long.
- **Busy but clean:** a new element every ~1.5–2 s, each with one soft SFX. A face with one word behind it is "boring".
  Template beats (fill `HOOK` + `ORBS` in Scenes.tsx):
  1. floating circular orbs beside the face, **bouncing in** on the subject's first spoken word (spring overshoot,
     0.14 s stagger). **Generic vector marks only** (lucide icons such as ShieldCheck / Umbrella / HeartPulse on white or
     lime, `LogoCollage` `Icon`), never real company logos (Sahil 15 Dec on 003: "we don't want to misinterpret and get
     in trouble"). A real logo only when the reel is about that one named company's own notice, and Sahil asks for it;
  2. subject word (white, never ink) rises from behind the head on its spoken onset;
  3. each orb glows when its name is spoken; ✓ badges pop on the approval word (`checkRe`);
  4. number chips above the orbs + lime `RisingBlocks` on the stake word (`stakeRe`);
  5. paper wipes up (`FaceHandOff`); orb 0 flies into the first paper scene (`ORB_DOCK`, e.g. a card corner), the other
     floats away; reuse the same orbs in body scenes (card headers, the "company" beat).
- **Camera:** two slow push-ins on the stake words (1.05 / 1.06, hold 1.3–1.6 s, eased), never shaky, no jump cuts.
- **No text on the face itself:** captions carry the sentence; orbs, chips and the subject word sit around it.
- **Sound:** swish on the orbs' bounce-in, soft pops on glows, sparkle on ✓, bubble + flutter on chips/blocks, a soft
  `riser` into the wipe, whoosh on the wipe. Music lifted ≈ +6 dB under the hook (automatic `hook_lift`).

### Face segments (Sahil 17 Dec)
- Every script's line table marks each line FACE or VOICE.
- FACE = the hook, the mid-reel turn (the fact most people don't know; no fixed phrase) and the verdict/share ending
  (≈ 25–35 % of runtime). VOICE = the rest, covered by graphics.
- Mid-reel face clips go in `work/voice.json` `"faces"` (engine support added Dec 2026). If it's unavailable, use
  the re-hook as voice.
- A full-face reel (e.g. 2026-12-008) uses `input/talking_head.*` with graphic cut-ins every 4–6 s.

### Body
- **Paper, high contrast:** paper `#F7F8F4`, ink `#17211C`, large saturated objects (ink, positive, negative, gold);
  no pale low-contrast cards or abstract illustrations. Visual first: no label chips that repeat the captions; keep
  numbers, names of real things (SEBON), honesty labels (Udaharan) and ≤ 1 keyword per scene.
- **Proof once:** the real notice/article (headless-Chrome screenshot of the source in the brief, ads cropped out,
  marker on the number), or Sahil's screen recording. App and website steps use AppFlowKit (`engine/src/reusable/AppFlowKit.tsx`): an original illustrated, simplified app UI in the FinShark paper style with a "Simplified" chip, never styled to look like the real app (no real logos, colours or layouts). Screen recordings only when Sahil asks (Sahil 17 Dec: keep screen recordings minimal).
- **Signature build:** one recurring object (share blocks) carries the story: holdings → +right shares → price adjusts →
  unclaimed blocks to auction. One B&W `MoodGrade` beat (≤ 3 s) on the loss line, paired with a music vacuum.
- **Transitions:** soft; body scenes crossfade 0.35 s (`Fade`), no Dip; never three same layouts in a row.
- **Captions:** black + green only (`palette="inkGreen"`; never gold/yellow), `fontSize={64}`, ≤ 4 words a chunk,
  `palette="ink"` on the lime card, white pill on footage.

### Sound (002 standard)
- **SFX:** rich and audible, ≈ 35–45 cues: object sounds at −1…−4 dB (coins, cash, latch, page_flip, tap, notify,
  sparkle, bubble, thud, nope), a soft whoosh (−4…−6 dB) on every scene change; every cue has a visible cause on its
  frame; QC drops stacked ones.
- **Music:** upbeat and fun, chosen per topic (`wallpaper.mp3` light/bouncy, `electro_cabello.mp3` electro); never the
  slow thoughtful beds. Template `boost` 0.6 → QC settles it at the loudest level that keeps the 11 dB gap; ducking
  2:1 / 300 ms (engine default) keeps the bed present under the voice; the track's first downbeat on the first spoken
  word (`music_in`); vacuums before the story turns (Tara / Ani / Tesaile / the warning). A bed QC set below boost 0.15 means something is wrong: check `✗ setup` and the voice noise.

### Frame 1 without a face hook
Lime `HookCard` (`positive` #7df527) with the script card's 1–3 word label (max 6) in large ink Poppins Black + the one
number, logo or notice; the label then shrinks into a small corner format chip or dissolves. No series names or "Ep. N".

### Ending and delivery
- **No sign-off clip (Sahil 19 Dec).** The reel ends on the spoken comment question, held ~0.6 s, then it's over.
  Don't add `"tail": "signoff"` to `voice.json` and don't use `OutroShareFollow` (`outro-kit` is retired; the files
  stay in `../series/outro/` and `../assets/outro/` for reference only). The template shows `SignOff` only when a tail
  exists, so nothing else needs to change. Keep reels short.
- **Two cuts:** `final.mp4` (TikTok), `final_ig.mp4` (own encode), `cover.jpg` = the 0.5 s hook frame (orbs settled).
  QC must say clean; run the 11-point checklist in `content-rules.md`.

## Where things are
- Template (this look, wired): `../template/remotion/` (used automatically by `reel.py new`).
- No series scaffolds since 19 Dec (the `market_file` and `paisa_files` templates are retired; every reel starts from
  the template above). Client parts: `../series/share_app` (share-app screens, IssueAlertCard, PathChips, MatchChips,
  FormScreen), `../series/story_kit` (story objects, AnumanScoreboard, OwnershipPie), `../series/market_kit` (NEPSE
  and rate scenes), `../series/gold/reusables` (price-day parts). Look them up in `../series/registry.json`.
- Lav voice reference for `vo` and QC: `../brand/voice_profile.json` (rebuild: `.venv/bin/python scripts/voice_match.py
  profile <lav audio> ../clients/finshark/brand/voice_profile.json`).
- Sahil drops his clips into `../shoot/<post date> <Day> - <topic>/` (a link to the job's `input/`), unrenamed: list them in `work/assemble.json` (several clips) or rename the one memo to `voice.m4a`. Proof screenshots are in `input/sources/`.
- Raw files: the memo goes to `input/voice.m4a`, the script to `input/script.md`, a phone screen recording (if any) to
  `input/screen.mp4`, the face hook to `input/hook.mov`. (No Drive inbox yet: the team copies them in.)
