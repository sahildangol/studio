---
id: 2026-12-012-script
clientId: finshark
jobId: 2026-12-012
title: Bholi sun kati? Formula ko anuman
status: draft
version: 2
createdAt: 2026-12-19
sources: research.md
---
# Bholi sun kati? Formula ko anuman (Price day)

## Before you shoot (read first)

- **Writer, before recording (26 Dec):** 2026-12-021 (8 Jan) already teaches "rate ≠ bill, ask jyala". Lines 5 and 6 here must refer to that video ("purano video ma") or use a new tip.

- **Posts:** Tue 19 Jan 7pm · **edit due:** Mon 18 Jan · **shoot by:** Sun 17 Jan for the face lines (no numbers); number lines Mon 18 Jan after 8pm
- **Your clips go in:** `clients/finshark/shoot/2027-01-19 Tue - Bholi sun kati/`. It is this job's folder, so this script sits in it too. Drop phone clips in as they are; no renaming needed.
- **Already found and saved** (in `sources/` of that folder):
  - Nothing saved yet: every figure belongs to one specific evening.
- **You need to find or capture:**
  - **Mon 18 Jan, after 8pm:** screenshot the FENEGOSIDA rate page showing the **date** and the **fine gold per tola** row. Save it as `sources/fenegosida-2027-01-18.png`. The writer fills the `[ ]` numbers from it the same evening; record the number lines only after that.
  - **Tue 19 Jan, after the rate is published:** screenshot the new FENEGOSIDA rate as `sources/fenegosida-2027-01-19.png`. It is the actual price used to score the estimate (on the scoreboard later).

Price day · Trigger: next-day FENEGOSIDA fine-gold rate; FinShark's own formula (the 16 Nov 2026 format: 40K views, 485 saves, 113 follows) · Hook A FACE · First frame **BHOLI SUN: Rs [ANUMAN]** · 158 words ≈ 64 s on paper → ≈ 72–77 s recorded · Tue 19 Jan 2027 7pm · Face: hook, turn, ending; voice + real data card between · Experiment: estimate number in the first frame · Search phrase **bholi sun ko bhau, gold rate prediction Nepal** · Checklist: 11/11 once the [ ] fields are filled

**Data fields:** every `[ ]` is filled **by the writer on Mon 18 Jan, 8pm** from FENEGOSIDA, the NRB forex API and spot gold (USD/oz), with python, and logged in research.md (inputs, timestamp, target date). Sahil records only the VOICE lines that carry numbers (≈ 5 min). Face lines carry no numbers and can be shot any time. This post is the **first public, timestamped estimate**: next week's gold reel (job 2026-12-005) scores it against the published rate.

**v3 (19 Dec, funnel):** one tip (the estimate is an idea; check the day's rate + jyala). Mechanism merged into one line (USD and rate now on screen only, two fewer fields to fill), the wrong belief added (rate ≠ what you pay), Sahil's 006 voice edits applied.

**v2 (19 Dec):** replaces the v1 "private test missed by 1,285" angle. A miss on an unposted test isn't a reason to watch; tomorrow's price is. The 1,285 miss is kept as the honest caveat.

## Tip
Formula ko anuman euta idea matra ho: sun kinnu aghi, Mahasangh le tokeko tyo din ko bhau hernuhos, ani pasal ma jyala ra suddhata chhuttai sodhnuhos.

## Funnel
1. Hook: tomorrow's tola estimate, "but how reliable is it?" → *who sets the price?*
2. Premise: the Mahasangh sets it daily, following the world price → *so how does the formula work?*
3. Mechanism: three public inputs give tomorrow's estimate → *and how reliable?*
4. How reliable: it's an estimate; last check off by 1,285 (≈ 0.5%) → *so what do I do with it?*
5. Wrong belief: people look at the rate alone, but jyala is added at the shop → *then what should I check?*
6. Tip: check the Mahasangh price on the day, ask jyala and purity separately → ending.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | Bholi ek tola sun kati parchha? Mero formula ko anuman: [ANUMAN_SPOKEN] rupaiya. Tara yo kati bharpardo chha ta? | **BHOLI SUN: Rs [ANUMAN]** | Searched question + specific number + doubt (open loop) |
| B | Sun kinna bholi samma kurne ki aajai? Pahila mero formula ko anuman hernuhos. | **AAJAI KI BHOLI?** | The viewer's own decision + curiosity (no buy advice: the answer is an estimate + caveat) |
| C | Tin wata number le bholi ko sun ko bhau aajai anuman garna sakinchha. | **3 NUMBER = BHOLI KO BHAU** | Surprise method + number |

Hooks rejected 19 Dec: "Sun ko anuman aadha percent le chukda kati farak parchha?" (v1): about an unposted private test, no stake for the viewer.

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | Bholi ek tola sun kati parchha? Mero formula ko anuman: [ANUMAN_SPOKEN] rupaiya. Tara yo kati bharpardo chha ta? | BHOLI SUN: Rs [ANUMAN] | Face, lime band; `RollingNumber` counts up on the number |
| 2 | Premise | VOICE | **Pahila bujhnuhos**, Nepal ma sun ko bhau Nepal Suncha Chandi Byawasayi Mahasangh le roj tokchha, ra tyo bidesh ko bhau ma bhar parchha. | MAHASANGH KO BHAU | FENEGOSIDA rate page crop (`ScreenshotZoom`), zoom on the fine-gold tola row |
| 3 | Mechanism | VOICE | **Tesaile** mero formula le bidesh ko sun ko dollar bhau, Rastra Bank ko dollar rate ra bhansar sahit ko kharcha jodchha, ani [DATE_SPOKEN] ko data le bholi ko anuman [ANUMAN_SPOKEN] rupaiya aauchha. | $ BHAU × DOLLAR RATE × KHARCHA → Rs [ANUMAN] (1 tola = 0.375 oz) | `EquationBar` fills with the real inputs; the hook number lands at the end |
| 4 | How reliable | FACE | **Tara** imaandari sanga bhanchhu, yo anuman matra ho. December 13 ko mero jaanch ma, formula 1,285 rupaiya, arthat aadha percent jati, le chukeko thiyo. | ANUMAN · pahila 0.5% chukyo | Hard cut to face on "Tara"; cut-in `AnumanScoreboard` 2,51,415 vs 2,52,700 |
| 5 | Wrong belief | VOICE | **Ani** dherai jana bhau matra herera pasal jaanuhunchha, tara pasal ma tirne rakam ma jyala chhuttai lagchha. | BHAU ≠ TIRNE RAKAM | `JewelleryBill`: the rate line, then the jyala line lands and the total grows |
| 6 | Tip | FACE | **Tesaile** sun kinnu aghi, bholi Mahasangh le tokeko bhau hernuhos, ani pasal ma jyala ra suddhata chhuttai sodhnuhos. | MAHASANGH KO BHAU + JYALA + SUDDHATA | Face; the bill's three lines highlight one by one |
| 7 | Ending | FACE | Sun kinna khojirahnu bhayeko sathi lai yo video pathaunuhos, **ani** bholi ko bhau tapai ko anuman ma kati ta, comment ma lekhnuhos, arko video ma milayera herau. | Tapai ko anuman? | Face, hold 0.6 s → end |

## Flow
1. Hook gives the number and doubts it → premise: who sets the price.
2. → mechanism: the three inputs land the hook number again.
3. → "kati bharpardo?" answered on camera: an estimate, with the documented 0.5% miss (trust beat).
4. → the wrong belief (rate = what you pay) → the tip: the day's Mahasangh rate + jyala and purity asked separately.
5. Ending: share + the viewer's own guess (seeds next week's scoreboard, job 005).

## Learn check
Formula ko anuman euta idea matra ho: sun kinnu aghi, Mahasangh le tokeko tyo din ko bhau hernuhos, ani pasal ma jyala ra suddhata chhuttai sodhnuhos.

## Retention map
- 0–3 s: tomorrow's number + "kati bharpardo?" (open loop).
- ≈ 20 s: the formula lands the number again on the equation bar.
- ≈ 28 s: face, the honest 0.5% miss: the trust beat that makes the number worth saving.
- ≈ 40 s: rate ≠ what you pay (the bill), then the tip on camera.
- Visual change every 2–3 s; hard cuts on "Tara" and "Tesaile".

## Caption
Bholi sun ko bhau kati? 🪙 Mero formula ko anuman: Rs [ANUMAN]/tola ([TARGET_DATE] ko lagi; anuman rakheko [TIMESTAMP]). Pahilo jaanch ma 0.5% jati chukeko thiyo. Anuman matra ho, kinne-bechne salaha hoina. Tapai ko anuman? 👇 Educational only, not investment advice.
#GoldPriceNepal #SunKoBhau #GoldRatePrediction #FinShark
Cover: **BHOLI SUN: Rs [ANUMAN]?**
