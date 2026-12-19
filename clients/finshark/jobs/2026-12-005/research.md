# Sun ko anuman kati milyo? · research

## Relaunch fact check · 19 December 2026

| Claim or method | Finding | Source |
|---|---|---|
| First scored episode | The two maintained entries are explicitly formula checks that were not posted. The earlier November video is a performance reference, and the repo has no matching timestamp, target date and source quote for an episode. Find and document a public timestamp or start a prospective log first. | [FinShark scoreboard](../../research/current-values.md), [FENEGOSIDA](https://www.fenegosida.org/) |
| Error | Signed error in rupees = estimate minus published actual. Absolute percent = abs(estimate − actual)/actual × 100. If exact, say “farak parena.” Carry estimate timestamp, target quote date, gold grade and unit in the log. Drop the average until comparable, public cases exist and include every qualifying case once an average is shown. | Calculation method |
| Mechanism | Remove “gold + USD explains the entire Nepal move,” the fitted multiplier as a tax rate, and the unsupported use of private backtests as a public track record. A new prediction would require its own approved model inputs, timestamp and clearly stated historical error. | [FENEGOSIDA live rate and unit selector](https://www.fenegosida.org/) |

## Earlier draft research and decisions

# Research: Sun ko anuman milyo? Scoreboard (2026-12-005)

**Question:** "Did FinShark's gold guess come true, and what moved the price?"
**Angle (v2, Sahil 17 Dec):** the formula was already a full video (`~/reels/projects/video_006`), so this is a recurring scoreboard that only *references* it: guess vs actual, the running average, which input moved, the next guess. Every other week.

## Key facts

| Figure | Value | Source | As of |
|---|---|---|---|
| Formula | NPR/tola = USD/oz × 0.375 × NRB USD buy × 1.218 (the 1.218 is an empirical duty + cost factor from our own back-test; never call it "20% duty" on screen) | FinShark's own method, `~/reels/projects/video_006/input/script.md` | Nov 2026 |
| 1 tola in troy oz | 11.6638 g ÷ 31.1035 g = 0.37500 | python, 17 Dec | 17 Dec 2026 |
| Back-test error | average 0.77%, max 3% (festive season) | video_006 (our own test) | Nov 2026 |
| Scoreboard | 11 Dec +0.33%, 13 Dec −0.51% | `research/current-values.md` | 13 Dec 2026 |
| NRB USD buying | 154.48 (12 Oct 2026) → 147.05 (17 Dec 2026), −4.81% | [NRB forex API](https://www.nrb.org.np/forex/) | 17 Dec 2026 |
| Gold, FENEGOSIDA | Rs 2,14,250 per 10 g (≈ Rs 2,49,897/tola by conversion), 2 Poush | [fenegosida.org](https://www.fenegosida.org/) | 17 Dec 2026, 10:40 |
| Dollar effect | 4.81% × Rs 2,49,897 ≈ Rs 12,019 a tola at constant world price → "12 hajar jati" | python | 17 Dec 2026 |
| Per-episode inputs [X] [Y] [Z] [N] [AVG] [A] [B] [C] [ANUMAN] | last posted guess; FENEGOSIDA tola rate; own scoreboard log; world gold and NRB USD change since the last guess; new guess from the formula | **fill the evening before posting (first: Mon 11 Jan 2027)** | – |
| Scoreboard log | 11 Dec +0.33%, 13 Dec −0.51% so far; keep logging every guess in `research/current-values.md` so [N] and [AVG] are real | own log | 13 Dec 2026 |

## Estimated or assumed
- The Rs 12,000 dollar effect holds world gold constant (said as "bidesh ko bhau usai rahe pani"). It's a mechanism example, not what actually happened since October.
- Spot gold source for [USD]: use one source consistently (e.g. the LBMA/Kitco spot at the time of recording) and write it in the scoreboard.

## Fact check

| Was | Problem | Now |
|---|---|---|
| "Customs duty 20%" (video_006 wording) | 1.218 is fitted, not a statute figure | Spoken as "bhansar sahit ko kharcha" |
| "Pasal le mann lagi tokchhan" as the wrong belief | That's a belief, not a claim | Kept as Gita's belief, corrected by the next line |
| Second pass | 0.375 ✓; 4.81% ✓; 12,019 ≈ 12 hajar ✓ | OK |

## Needs client sign-off
- Publishing a prediction each Price day (always "anuman", with the error stated).

## v3 fact check (17 Dec 2026)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 6 | 12 Oct → 17 Dec: NRB USD 154.48 → 147.05; at a constant world price a tola is Rs 12,000+ cheaper | ✓ 2,49,897 × (154.48 ÷ 147.05 − 1) = Rs 12,627 (vs the Oct rate); 4.81% of today's price = Rs 12,020; both > 12,000 → "12 hajar bhanda badhi" (was "jhandai 12 hajar") | NRB forex API re-read 17 Dec; FENEGOSIDA Rs 2,14,250 / 10 g × 1.16638 |
| 8 | Error up to 3% in the festive season | ✓ our own back-test (video_006: average 0.77%, max 3%) | own test |
| 3–5, 7 | [X] [Y] [Z] [N] [AVG] [A] [B] [C] [ANUMAN] | per-episode data, computed with python the evening before (first: Mon 11 Jan 2027) from FENEGOSIDA, NRB API, world gold and `research/current-values.md` | – |
