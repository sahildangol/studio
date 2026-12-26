# FinShark edit look

Use for every FinShark edit (with the shared `edit-video` skill): the default look, face hook, lime hook card, captions, ending (no sign-off clip since 19 Dec) and length caps. Overrides the shared defaults. Sahil set these 12–15 Dec 2026 (approved reel 2026-12-002); never make him repeat them.

Sources: video-editor `AGENTS.md` ("Default look") and `.claude/skills/edit-video/SKILL.md` (commit ca7f31d, 2026-12-14).
Script and format rules: `content-rules.md`. Phase and slot: `../research/current-values.md`.

## Sahil's standing corrections (20 Dec 2026, rounds 1–2 on 006 + 008): these override anything older below
Do all of this on the first cut; Sahil should never have to say it again.
- **Story, calm, face clear.** One idea at a time, each replacing the last, told as a story; never pile things up. On
  footage only shoulder-level orbs (x ≤ 190 / ≥ 890, y ≈ 1000) or one chest item (y ≈ 1030–1260, above the captions),
  nothing on the face. Fewer, bigger paper objects; no floating dust; ≈ 25–30 SFX.
- **Real documents carry the story:** every reel shows the real source more than once: a cut-in on the hook's claim (e.g.
  006: ShareSansar headline + the key number big) and on each step a document backs (e.g. 008: NRB notice point 2 under
  "account block"). Marks cover the whole spoken phrase; the document is never cropped (zoom 1.0).
- **Nothing clipped:** paper `Cam` with `clipTop={0} clipBottom={1920}`.
- **Meroshare look for app steps:** `series/share_app/BlueAppKit.tsx` (navy header, white cards, blue buttons, no logo).
- **Grade:** the clean FinShark grade in `template/work/grade.txt` (wall calmed, natural skin, slight lift, no
  vignette). The engine's old warm/vignette grade looked "bad".
- **Voice: natural.** `voice.json` `"natural": true` (DeepFilterNet cap 18 dB, rumble cut, soft 2:1, no EQ match, no
  de-esser, no clarity curve; clips only evened against each other ±6 dB). The brand-profile match made him sound
  "unnatural". No pause `gate` in `audio.json`.
- **Natural pacing (004, 006 and 008).** Keep a continuous take through breaths, gestures and spoken numbers.
  Preserve the space between digits as recorded in 008. Remove restarts, mistakes and genuine stalls at a
  phrase boundary. Check the original audio and picture before cutting. Keep the necessary changes of shot.
  Never alternate the zoom to mask a cut. Use a steady crop and smooth tracking.
- **Framing.** Use 008 as the reference. Center the presenter on the full frame, with eyes in the upper third,
  a little clear space above the hair, and shoulders visible. Check the hook, turns and ending separately.
  Head (hair to chin) ≈ 45 % of the frame height; the worn chair arms, curtain and desk stay out of frame. In a small
  window the whole head shows, with space above the hair: zoom out or change the window's shape, never crop the head
  (pitch 2026-12-020, 23 Dec).
- **A line re-recorded later should sit close to the first take, but stay his real voice** (pitch 2026-12-020). Match level, pauses and
  room sound, and only gently the tone. New lines sit under full-frame graphics. Ask for pick-ups with the same mic in the same place.
  **His own voice comes first** (24 Dec: "you made my voice sound a lot different… that was never the goal"): never a voice model, never
  EQ that moves from moment to moment (it sounded like reverb), never the heavy voice preset on a roomy recording. A small difference
  from the older lines is fine. Light cleanup only: job 020's `work/vc/prepare.py` → `match.py` (echo and room noise down, one fixed
  tone of at most 4 dB, soft levelling, real pace). `match.py` prints dryness and decay next to the original's. A person listens
  before it goes to a client.
- **Cut in silence, never inside a breath of speech** (24 Dec, "jasle tapai ko…" cut after "jasle"): the removed word's echo stays
  under the next one. Move the cut to the last real pause, or keep the linking word.
- **Transitions: one picture is gone before the next arrives, nothing travels across the screen** (24 Dec: a half-second page
  slide was "very jittery", overlapping fades left "something of the old video"). Face to graphic and back: plain paper wipes
  over the shot with a soft edge in 0.5 s, the graphic fades in only once his face is covered and is gone before he shows
  again. Graphic to graphic: the old one fades out fully, then the new one fades in. Never see-through over his face. If a
  word was cut, hold the face still until he speaks, so it is never mouthed. Reference: `Page` in job 020's `Video.tsx`.
- **Mixed recordings: as few switches as possible.** Keep all new lines together in one block instead of weaving them
  between old ones. After any cut, read the script aloud from the top: each line must follow from the one before; if a
  line lost its follow-up ("dui din lagthyo"), cut it too. More than a few new lines = ask for the whole script in one take.
  A new subject needs its lead-in line too: going from "10 years" straight to "tapai ko research verify garnu" felt like "some
  random switch" (24 Dec). Keep the lead-in and carry one layout across the join; never leave an empty page between two scenes.
  The picture must introduce it as well: show the list first, light up the item, then open it (020: five service steps → Research).
- **Positioning in pitches:** quality people return to and the full content cycle. Never "low rate", never a promise of
  views. End on the thank-you, then a closing card; no extra line after it.
- **Pitches show real work (24 Dec, on 2026-12-020: "boring… everything feels repeated").** Fill the frames with shots from finished
  reels and real source documents, each shot used once; no icon placeholder where a real shot exists. Mix face hooks with graphic
  shots. How: that job's `work/reels.json` + `cut_reels.py`; for the pricing PDF, `deck/build_deck.py`.
- **Before/after (24 Dec: "not much satisfactory… make it a lot clearer").** Same photo, same size, side by side: plain on the left; on the
  right a designed frame (new background, big title behind the head, 2–3 drawn graphics breaking out of the phone, one caption).
  Reference: `jobs/2026-12-020/deck/page5/`.
- **Never show raw recordings of Sahil (24 Dec).** Nothing from a job's `input/*.MOV` in a video, PDF, cover or still that leaves the
  studio: no wide shot of the room or home clothes, no crop of one. For "before", use a plain close-up from a finished reel or a drawing.
- **Stills of Sahil: a natural smile, eyes open, looking at the camera, never mid-word (24 Dec).** Pick the frame by looking at the mouth at
  full size, then heal smudges. Reference: `jobs/2026-12-020/deck/stills/stills.py` (pitch "Our work" photos).
- **Outreach emails tell the whole story (24 Dec: "doesn't tell a complete story").** In order: who Sahil is and what we make, what we noticed
  about them, the video idea with its opening line, how it works, past work in a full sentence that says what it was, the attached proposal, one easy question.
  Never drop a client or agency name on its own ("We worked on X, via Y").
- **Pitch drawings look grown-up (24 Dec: "a little childish").** No cartoon faces or characters: show the video in real settings (a chat,
  a training laptop, an event screen, a lesson slide). Mint, sand, muted gold and deep green, with orange-red as the only accent; no confetti.
  Files clients receive are named `Sahil Dangol - <Field> Video Proposal.pdf`, with no version numbers.
- **Graphics.** Let captions carry the sentence. Use a visual instead of a second headline or an extra
  explanatory line. Keep source evidence, necessary interface labels and details people need to act.
- **Music: calm, low, continuous (round 3, 20 Dec: "very loud… party music… restarting in the middle").** Educational,
  never party/driving: `inspired.mp3` (steadiest bed, 1 dB swing; phone-audible) unless Sahil picks another; never
  `voxel_revolution` or other driving/electro beds, never bass-only beds (`stay_the_course`, `wallpaper`: inaudible).
  About 18 dB under the voice: `audio.json` `boost` ≈ 0.12 (0.09 on 004-style dark sets), `hook_lift: 0`, no `keys`,
  no `vacuums`, no `pocket`/`gate`, soft ducking `duck_ratio` 1.4 / `duck_release_ms` 900 so the bed never pumps or
  "restarts". One unbroken bed from first word to the end fade. Credit Kevin MacLeod (CC BY 4.0) in the caption.
- **Never two of him:** after `reel.py tighten`, the hook cut-out (`public/face_cut.webm`) and `face_track.json` must
  be rebuilt from the trimmed video (the engine now deletes them; check their timestamps are newer than `source.mov`).
  Scrub the hook on a 1 fps tile of `output/final.mp4` before delivering: one head per frame.
- **Text behind the head:** white with an ink outline (`stroke`).
- **Ending:** the comment prompt sits on the chest (`top ≈ 1035`, one-line text), never over the forehead.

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
3. Keep `"pauses": "keep"` in `voice.json`. Skip automatic pause tightening. When an edit is needed after
   assembly, give `reel.py tighten` explicit keep segments in `work/tighten.json`. Recheck onsets and captions
   against the new audio and rebuild face layers before previewing.
4. Voice (20 Dec): `voice.json` `"natural": true`; `audio.json` `"voice_chain": "clean"`, `"duck_ratio": 2`,
   `"duck_release_ms": 400`, no `gate`, no `voice_eq`. The on-camera clips get the same light clean-up (automatic). QC
   checks the clips agree with each other (±4.5 dB), not a target curve.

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
  `riser` into the wipe, whoosh on the wipe. No music lift on the hook (`hook_lift: 0`, see standing corrections).

### Face segments (Sahil 17 Dec)
- Every script's line table marks each line FACE or VOICE.
- FACE = the hook, the mid-reel turn (the fact most people don't know; no fixed phrase) and the verdict/share ending
  (≈ 25–35 % of runtime). VOICE = the rest, covered by graphics.
- Mid-reel face clips go in `work/voice.json` `"faces"` (engine support added Dec 2026). If it's unavailable, use
  the re-hook as voice.
- Everything shot on camera (no separate memo, e.g. 2026-12-006): link the clip holding the VOICE lines as
  `input/voice.mov` (symlink, raw files untouched), its retakes in `work/vo_keep.json`; hook = `"head"`, every FACE
  line = a `"faces"` entry with `"at"` (narration seconds after `vo_keep`). `takes` DROPs a following *new* line as a
  "restart" when it begins like the last one: read every DROP.
- A full-face reel uses `input/talking_head.*` with graphic cut-ins every 4–6 s. Even an evergreen awareness reel
  goes VOICE on any beat that is mostly a graphic (a notice, money flow, the details to keep ready): Sahil 20 Dec
  on 2026-12-008, which is now FACE 1, 3, 5, 7 · VOICE 2, 4, 6.

### Body
- **Paper, high contrast:** paper `#F7F8F4`, ink `#17211C`, large saturated objects (ink, positive, negative, gold);
  no pale low-contrast cards or abstract illustrations. Visual first: no label chips that repeat the captions; keep
  numbers, names of real things (SEBON), honesty labels (Udaharan) and ≤ 1 keyword per scene.
- **Proof once:** the real notice/article (headless-Chrome screenshot of the source in the brief, ads cropped out,
  marker on the number), or Sahil's screen recording. App and website steps use BlueAppKit (Meroshare-style blue, see Sahil's standing corrections; no real logos). Screen recordings only when Sahil asks (Sahil 17 Dec: keep screen recordings minimal).
- **Signature build:** one recurring object (share blocks) carries the story: holdings → +right shares → price adjusts →
  unclaimed blocks to auction. One B&W `MoodGrade` beat (≤ 3 s) on the loss line (no music vacuum: the bed stays continuous).
- **Transitions:** soft; body scenes crossfade 0.35 s (`Fade`), no Dip; never three same layouts in a row.
- **Captions:** black + green only (`palette="inkGreen"`; never gold/yellow), `fontSize={64}`, ≤ 4 words a chunk,
  `palette="ink"` on the lime card, white pill on footage.
  If a scene already writes out the spoken sentence, hide the captions there; never show it twice. Check numbers and words after
  a pause on the waveform: the aligner can light them up to 0.5 s early ("28 percent" in 020, 24 Dec).

### Sound (002 standard)
- **SFX:** rich and audible, ≈ 35–45 cues: object sounds at −1…−4 dB (coins, cash, latch, page_flip, tap, notify,
  sparkle, bubble, thud, nope), a soft whoosh (−4…−6 dB) on every scene change; every cue has a visible cause on its
  frame; QC drops stacked ones.
- **Music:** see Sahil's standing corrections (calm, low, continuous; no vacuums, no lift, no keys). Template settings
  carry it.

### Frame 1 without a face hook
Lime `HookCard` (`positive` #7df527) with the script card's 1–3 word label (max 6) in large ink Poppins Black + the one
number, logo or notice; the label then shrinks into a small corner format chip or dissolves. No series names or "Ep. N".

### Ending and delivery
- **No sign-off clip (Sahil 19 Dec).** Leave a clean beat after the spoken question. For 004, hold one second after the last word and fade out the bed.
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

### 2026-12-004 revisions
Sahil requested more readable typography, space for Reels controls, connected transitions and a quieter score on this edit.
The job uses Poppins Bold for speech and Black for the opening figures. Preview the long phrases and the transition frames
with the back button, right rail and collapsed description visible. Keep key text in x 86–890 and y 270–1248 on the
1080 × 1920 canvas. The illustrated cards in `../series/story_kit/BimaKit.tsx` recur through the phone and wallet scenes.
The revised 004 uses the quiet continuous music bed. Give the explanation about a second to land before the share line. Use the centered close-up through the final question.

### Library upgrade (25 Dec 2026)
All kits were redrawn in one look: soft depth, no black outlines, true gold, Poppins everywhere. See every part in FinShark's
colours: from `engine/`, `.venv/bin/python scripts/library.py --client finshark`, then `out/library/finshark/index.html`. New:
engine `explain-kit`, `money-kit`, `stage-kit`; FinShark `share-story-kit`. `inspired.mp3` stays the music default until Sahil
picks another from the calm beds in `engine/assets/audio/music/README.md`. SFX for these parts: the soft pack.
