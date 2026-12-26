---
id: 2026-12-009-script
clientId: finshark
jobId: 2026-12-009
title: Utai 2,000 dirham, ghar ma 3,300 kam
status: draft
version: 7
createdAt: 2026-12-17
sources: research.md
---
# Utai 2,000 dirham, ghar ma 3,300 rupaiya kam (Price day)

## Before you shoot (read first)

- **SPARE since 26 Dec: no post date.** Replaced on 12 Jan by 2026-12-022 (home loan). Before recording, the writer refreshes the rate to that week.
- **Your clips go in:** `clients/finshark/shoot/Spare - Dirham rate farak/`.
- **Already found and saved** (in `sources/` of that folder):
  - `sources/nrb-forex-2026-10-12.png`: NRB's own forex page for 12 Oct (AED 42.06). `nrb-forex-2026-12-17.png` is no longer used.
- **You need to find or capture:**
  - **Any day before the edit:** open nrb.org.np/forex, pick **26 Dec 2026**, screenshot the date heading and the table down to the UAE Dirham row (40.41), save as `sources/nrb-forex-2026-12-26.png`. NRB blocks automated browsers, so this one is yours.
  - **Mon 11 Jan:** the writer checks the live rate. Every number is dated, so nothing is re-recorded; the post is held only if the dirham is back at 42.06 or above.

Price day · Trigger: NRB AED buying rate 42.06 (12 Oct 2026) → 40.41 (26 Dec 2026) (NRB API; checked 26 Dec) · Hook A FACE · First frame **2,000 AED = −Rs 3,300** · 163 words ≈ 67 s on paper → ≈ 75–80 s recorded · Tue 12 Jan 2027 7pm · Face: hook, turn, ending; voice + graphics between · Experiment: one diaspora topic (18% of followers abroad) · Search phrase **dirham rate Nepal** · Checklist 11/11. Numbers are fixed to 12 Oct and 26 Dec, so the video can be recorded on 27 Dec.

**v7 (26 Dec, pre-shoot check):** refreshed from 17 Dec (40.04, −Rs 4,040) to 26 Dec (40.41, −Rs 3,300), because the dirham has recovered since. "Aba" became "December 26 ma", so the line stays true on 12 Jan. Posts at 7pm (evening for Gulf workers); swaps slots with 013.

**v6 (19 Dec, funnel):** one tip (compare the final amount in two apps). The two-line mechanism merged into one, the wrong belief added (sending through the usual app without checking), Sahil's 006 voice edits applied.

**v5 (19 Dec):** one UAE example, dates spoken, the mechanism restored in two plain sentences (dirham ↔ dollar, rupee ↔ Indian rupee at 1.6), the turn is NRB rate vs what actually reaches home.

## Tip
Dirham ko rate tapai ko haat ma chhaina, tara pathaunu aghi duita app ma utai dirham halera, rate ra fee pachhi ghar ma kati pugchha, tyo rakam milaunuhos.

## Funnel
1. Hook: 2,000 dirham, Rs 3,300 less at home in December → *why?*
2. Proof: NRB rate 42.06 → 40.41 → *how much is that?*
3. Math: Rs 84,120 → Rs 80,820 → *why did it fall?*
4. Why: AED is tied to USD, NPR to INR; a stronger INR → fewer rupees per dirham → *what can I do?*
5. Wrong belief: you can't change the rate, and most send through the usual app without checking → *so what is in my hands?*
6. Tip: what reaches home depends on the app's rate and fee; compare the final amount in two apps → ending.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | Dubai bata 2,000 dirham pathaunu bhayo bhane, October bhanda December ma, ghar ma 3,300 rupaiya kam pugyo. Kina? | **2,000 AED = −Rs 3,300** | Loss to the family + specific number + open question |
| B | Dollar 154 bata 148 ma jharyo. Bidesh ma kaam garne lai yo ramro khabar hoina. | **$ 154 → 148** | Contradiction (a "stronger rupee" that hurts) + number |
| C | Qatar, Dubai, Saudi: riyal ra dirham sabai sasto bhaye. Ghar ma kati kam pugchha? | **RIYAL, DIRHAM SASTO?** | Names the countries + the family's stake |

Hooks rejected 19 Dec: "Utai dui hajar dirham. Rate ko hisab ma ghar ko rupaiya 4,040 le farak." (v4): no dates and no question; the viewer doesn't know whether it's more or less.

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | Dubai bata 2,000 dirham pathaunu bhayo bhane, October bhanda December ma, ghar ma 3,300 rupaiya kam pugyo. Kina? | 2,000 AED = −Rs 3,300 | Face, lime band; `RollingNumber` −3,300 rolls on the word |
| 2 | Proof | VOICE | **Rastra Bank ko rate anusar**, October 12 ma ek dirham ko 42 rupaiya 6 paisa thiyo, December 26 ma 40 rupaiya 41 paisa matra. | 12 Oct: 42.06 · 26 Dec: 40.41 | NRB rate table crop (`ScreenshotZoom`), the AED row highlighted on both dates |
| 3 | Math | VOICE | **Tesaile** 2,000 dirham ko pahile 84 hajar 120 rupaiya parthyo, December 26 ma 80 hajar 820 rupaiya matra. | Rs 84,120 → Rs 80,820 | `BilateralConduit` Gulf → Nepal; the counter rolls down |
| 4 | Why | VOICE | **Ab yesto kina bhayo ta?** Dirham dollar sanga bandhiyeko chha, ani hamro rupaiya Indian rupaiya sanga, tesaile Indian rupaiya baliyo hunda, dirham le kam rupaiya kinna thalyo. | AED = USD · NPR = 1.6 INR | `PegChain` AED → USD → INR → NPR; the USD–INR link tightens, the NPR stack shrinks |
| 5 | Wrong belief | FACE | **Tara** yo rate tapai ko haat ma chhaina, ani dherai jana, sadhai pathaune app bata nai, bina herai pathaunuhunchha. | RATE ✕ · APP ✓ | Hard cut to face on "Tara" |
| 6 | Tip | FACE | Ghar ma kati pugchha bhanne chai, remit company ko rate ra fee le tay garchha, jun farak huna sakchha. **Tesaile** pathaunu aghi duita app ma utai dirham halera, ghar ma kati pugchha, tyo rakam milayera hernuhos. | DUITA APP · UTAI DIRHAM · GHAR MA KATI? | Face; cut-in `QuoteCards` (no brands), the payout field highlights |
| 7 | Ending | FACE | Gulf ma kaam garne dai-bhai lai yo video pathaunuhos, **ani** tapai kun desh bata ghar paisa pathaunuhunchha ta, comment ma bhannuhos. | Kun desh bata? | Face, hold 0.6 s → end |

## Flow
1. Hook "Kina?" → the NRB proof → the rupee maths.
2. → "Ab yesto kina bhayo ta?": one mechanism line (peg chain).
3. → "Tara": what's in the viewer's hands (not the rate) and the habit most have → the tip on camera: compare the final amount in two apps → ending.

## Learn check
Dirham ko rate tapai ko haat ma chhaina, tara pathaunu aghi duita app ma utai dirham halera, rate ra fee pachhi ghar ma kati pugchha, tyo rakam milaunuhos.

## Retention map
- 0–4 s: the family's loss in rupees + "Kina?".
- ≈ 10–20 s: proof and maths (dated, NRB).
- ≈ 28 s: the why in one line; ≈ 35 s face: what the viewer can actually do (the share trigger for Gulf workers).
- Visual change every 2–3 s; hard cut on "Tara".

## Caption
Dubai bata 2,000 dirham: October ma Rs 84,120, December ma Rs 80,820 📉 (NRB buying rate, 12 Oct vs 26 Dec 2026). Kina? Dirham dollar sanga, hamro rupaiya Indian rupaiya sanga 1.6 ma. Pathaunu aghi duita app ma "receiver gets" milaunuhos. Kun desh bata pathaunuhunchha? 👇 Educational only, not investment advice.
#Remittance #DirhamRate #NepaliAbroad #NRB #FinShark
Cover: **2,000 DIRHAM = Rs 3,300 KAM**
