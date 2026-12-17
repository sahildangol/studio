# Research: Bholi sun kati? (2026-12-005)

**Question:** "What will one tola of gold cost tomorrow, and why does the Nepal price move?"
**Angle:** a usable formula + an honest scoreboard + the dollar twist most viewers don't know.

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
| Day-of inputs [X] [Y] [Z] [USD] [RATE] [ANUMAN] | FENEGOSIDA tola rate, NRB buy rate, spot gold USD/oz | **fill Mon 21 Dec 8pm** | – |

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
