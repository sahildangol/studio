# Shared face sign-off

Faceless reels (Paisa Files batch 2026-12 onward) end on this clip; everything before it is voiceover + graphics.

| File | Source | Words (clip time) | Length |
|---|---|---|---|
| `cta_follow_share.wav` | video_018 `work/voice_clean.wav` 75.20–80.22 s (already VO-cleaned: DeepFilterNet + clear-voice EQ + dynamics; re-cut 2026-12-12 after the de-puff fix) | "Video kaam lagyo bhane follow gardinu hola, ani chahine sathi lai share pani gardinu hola." | 5.02 s |
| `signoff_share_follow.mp4` | raw IMG_6654.MOV (shot 13 Dec 2026) 5.0–13.6 s, tight crop `980:1742:462:553` (head high, little wall; re-cut 13 Dec evening) + unsharp → 1080×1920 (face + chest only, like the hook; user 13 Dec). Wide copy: `signoff_share_follow_wide.mp4` | "Video man pareko bhaye sathi haru lai, pariwar lai share pani gardinu hola, FinShark lai follow pani gardinu hola. Aaja ko lagi eti nai, dhanyabaad." (speech 0.30–8.10) | 8.6 s (used 0.15–8.40) |

- Own footage; no licence needed.
- Raw lav audio, −23.6 LUFS integrated: run it through the same voice chain/level as the VO in `reel.py mix`.
- From 13 Dec 2026 this replaces the 2 s "dhanyabaad" clip (`outro.json` `signoff`); don't re-time the words.
- The CTA is never re-recorded: `work/voice.json` `{"tail": "outro"}` makes `reel.py vo` cut the dead air after the verdict to 0.45 s, append `cta_follow_share.wav`, then the face clip. `scripts/align.py` adds both lines to the spoken text. File paths and texts live in `outro.json` (read by both scripts).

## Animated overlay (13 Dec 2026)

- `src/reusable/OutroKit.tsx` `OutroShareFollow` sits on the clip (template `SignOff`): share card with friends (Sathi) + family (Pariwar) and paper planes on "share"; FinShark card (`avatar.png`, the channel's real 400 px profile photo, from video_013/015; `avatar.jpg` is an older crop of this clip) with a "+ Follow" tap → "Following" on "follow"; hearts on "dhanyabaad". Soft springs, no bounce; the clip itself opens through `FaceReveal` (clip-path window, 0.9 s ease).
- Timing comes from `outro.json` `signoff.cues` (clip-file seconds); SFX from `signoff.sfx`, added by `scripts/mix.py` whenever `voice.json` `tail` is `"signoff"` (episode SFX after the outro start are dropped). Re-cut the clip → re-time both lists.
- Projects reach it through `work/public/outro` → `assets/outro` (linked by `reel.py`).
