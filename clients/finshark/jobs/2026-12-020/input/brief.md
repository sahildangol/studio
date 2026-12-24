# Pitch reel v2 · edit brief

The intro video sent to prospective clients (linked as "Watch the intro" in the pricing PDF). Moved from
`~/reels/projects/video_013` on 2026-12-23. **Not a FinShark content reel.**

## Goal (Sahil, 23 Dec)
- Sell the complete content service. No "AI" in the voice, captions or cards.
- Keep changes small: it must still feel like the original single video. Audio only, no new filming.
- Client names are not needed in the script (Sahil questioned the Nepal Life / eSewa line; dropped).

## Look: keep the original
`work/STYLE.md` is the look (calm, light paper, white cards). These FinShark defaults do **not** apply here: lime hook
card, word behind the head, orbs, share line + comment question, 90 s cap, disclaimer. `reel.py check` will list those
as TODOs; ignore only those. These still apply: natural voice (light clean-up), calm continuous music
(`clear_air.mp3`, already the bed), nothing covering the face, captions black + green.

## Edit map (seconds in `work/v1/source_clean_4k.mov` and `work/public/face.mp4`)

| # | Voice | Picture |
|---|---|---|
| 1 | source 0 → 32.9 (Namaste … "Ma Sahil Dangol") | as now; name card second line = "10+ years in content" |
| – | **cut 32.9 → 37.0** ("computer engineer ra AI engineer") | join hidden by the channel card coming in |
| 2 | source 37.0 → 47.9 ("bigat das barsa" … "dui din lagthyo") | as now |
| 3 | **NEW line 1**, up to "jasma tapai ko" (replaces source 47.9 → 52.05) | full-frame "Complete content service" card (Planning · Script · Edit · Posting); face fully hidden |
| 4 | source 52.05 → 80.55 ("research verify garnu" … "provide garna sakchhu") | as now; remove the "AI system / Mero AI editing system" card |
| 5 | **NEW line 2 + line 3** (inserted at 80.55) | two full-frame cards: 1 Edit service, 2 Full service; items appear on their words; face fully hidden |
| 6 | source 80.55 → 90.6 ("Aba tapailai bishwas nahola" … "Tesaile euta yesto garum na ta") | as now |
| 7 | **NEW line 4** (replaces source 90.6 → 111.8: free edit steps + "win-win situation") | full-frame number card, then: send company + topic · 48 hours; remove "Send a reel under 1 minute", "Edited within 1 day" and "Free"; face fully hidden |
| 8 | source 111.8 → end ("Tesaile ma expect garchhu" …) | as now; end card says "Content service", not "Reel editing" |

Expected length about 2:10.

## Technical notes
- Every cut point above sits in measured silence (≥ 0.25 s below −40 dB). Leave about 0.4–0.5 s between old and new voice.
- **Time base:** `words.json`, `captions.ts` and `kit.tsx` `WARP` follow the v1 final, which has 0.37 s added at 92.76 (a
  repeated "hunchha"). The source and `face.mp4` do not have it, so the face is 0.37 s off after 92.76 until this is
  rebuilt. For v2, work on the source time base, drop the warp and re-align.
- Voice match: light denoise on the new lines, then match level, tone and room sound to the source at the joins (room
  sound: take it from the pauses in the source). Music runs unbroken across them.
- `face.mp4` is already graded (`grade.txt`); don't grade it again and don't run `reel.py prep` over it.
- v1 for comparison: `work/v1/final_v1.mp4`. The original camera file (`IMG_6627.MOV`) is not on this Mac.

## Decided
- 2026-12-23, Sahil: no free video any more. Remove the offer everywhere (voice, cards, captions).

## Checks before showing it
- No "free" offer and no "AI" in the captions, cards or transcript of the final.
- No visible lips while a new line plays; lip sync correct at 5, 45, 85, 113 and 118 s of the source.
- Listen to every join on headphones; compare stills with v1.

## Open
- Channel card stats are from 2026-11-22 (5,414 followers, 119.9K likes); the PDF says 5.4K and 120K.
