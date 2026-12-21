---
id: 2026-12-008-script
clientId: finshark
jobId: 2026-12-008
title: Online thagi bhayo bhane 1247
status: draft
version: 7
createdAt: 2026-12-17
sources: research.md
---
# Online thagi bhayo bhane, pahila 1247 (How-to)

## Before you shoot (read first)

- **Posts:** Tue 29 Dec 7am · **edit due:** Mon 28 Dec · **shoot by:** Sun 27 Dec
- **Your clips go in:** `clients/finshark/shoot/2026-12-29 Tue - Online thagi 1247/`. It is this job's folder, so this script sits in it too. Drop phone clips in as they are; no renaming needed.
- **Already found and saved** (in `sources/` of that folder):
  - `sources/nrb-1247-notice-crop.png`: NRB notice on the 1247 hotline (dated 2083/08/03), covering the hotline and both instructions. Full page: `sources/nrb-1247-notice-page.png`; original PDF: `sources/nrb-1247-notice.pdf`.
- **You need to find or capture:**
  - Nothing to capture.

How-to · Trigger: NRB notice asking fraud victims to call 1247 (24 hours, Cyber Bureau) + the searched question "online thagi bhayo bhane ke garne" · Hook A FACE · First frame **THAGI? 1247** · 174 words ≈ 71 s on paper → ≈ 79–84 s recorded · Tue 29 Dec 2026 7am · Hybrid: FACE 1, 3, 5, 7 · VOICE 2, 4, 6 (motion graphics) · Experiment: alternating FACE/VOICE beats · Search phrase **online thagi bhayo bhane ke garne** · Checklist 11/11

**v7 (20 Dec, shoot split):** no longer full face (Sahil). VOICE = the three graphic beats (2 NRB notice, 4 money hopping, 6 the details to keep ready); FACE = hook, wrong belief, tip, ending (≈ 52 % of words). Lines unchanged.

**v6 (19 Dec, funnel):** one tip (block first, then 1247 with three facts). Cut: how the scam works and "no bank asks OTP" (prevention is its own reel). Added the wrong belief (shame / waiting) and why speed matters, told as a description with no times or percentages. Sahil's 006 voice edits applied.

**v5 (19 Dec):** told as one story (how it happens now → reassure → what to do, in order → the fact that protects the family). No recovery promise, no timings or percentages (cut in the 19 Dec fact check).

## Tip
Online thagi bhayo bhane lajaunu pardaina: pahila aafno bank ya wallet ma account block garaunuhos, ani 1247 ma transaction ID, rakam ra samaya sahit report garnuhos.

## Funnel
1. Hook: money gone without you sending it → remember 1247 → *what is 1247?*
2. Premise: Cyber Bureau's 24-hour line, NRB says report there → *so people call it, right?*
3. Wrong belief: most stay quiet out of shame, or assume the money is gone → *does waiting matter?*
4. Why it matters: the money hops from account to account, so report fast → *what exactly do I do?*
5. Tip: no shame; block the account with your bank/wallet first, then call 1247 → *what do they ask?*
6. How: transaction ID, amount, time, plus screenshots → ending.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | Bank ya wallet bata tapai le napathai paisa gayo bhane, sabai bhanda pahila yo char ank yaad garnuhos: 1247. | **THAGI? 1247** | Loss to the viewer + specific number + curiosity (what is it?) |
| B | "Bank bata bolda chhu, OTP bhannuhos." Yo phone pachhi paisa gayo bhane ke garne? | **OTP BHANNUHOS?** | Pattern break (a line everyone has heard) + the viewer's fear |
| C | eSewa, Khalti ya bank, jun bata paisa gaye pani, pahilo phone yo number ma: 1247. | **1247** | Covers every viewer + number (names only as payment types, never "hacked") |

Hooks rejected 19 Dec: "Online thagi bhayo? Turuntai 1247 ma phone garnuhos." (v4): gives the answer away with no stake, nothing left to stay for.

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | Bank ya wallet bata tapai le napathai paisa gayo bhane, sabai bhanda pahila yo char ank yaad garnuhos: 1247. | THAGI? 1247 | Face, lime band; 1247 punches in digit by digit on the spoken number |
| 2 | Premise | VOICE | Yo Nepal Prahari ko Cyber Bureau ma 24 ghanta chalne number ho, jaha online thagi report garna Rastra Bank le nai bhaneko chha. | 1247 · 24 GHANTA · CYBER BUREAU | Full screen: NRB 1247 notice crop (`ScreenshotZoom`, from input/sources/), 1247 and 24 ghanta highlight on the words |
| 3 | Wrong belief | FACE | **Tara** paisa gayo bhane, dherai jana lajayera chup lagnuhunchha, ya paisa ta gaihalyo bhanera kurnuhunchha. | LAJ · KURAI ✕ | Face, softer punch-in; a phone face-down on a table |
| 4 | Why it matters | VOICE | **Kinaki** thag le paisa euta khata bata arko, ani arko bata arko khata ma sardai lagchha, tesaile chadai report garnu jaruri chha. | KHATA → KHATA → KHATA | Full screen: `Hopper` (ShareKit) money block hopping across three account cards |
| 5 | Tip | FACE | **Tesaile** lajaunu pardaina, tapai eklai hunuhunna. Pahila aafno bank ya wallet ko official number ma phone garera account block garaunuhos, ani 1247 ma phone garnuhos. | 1. BANK/WALLET: BLOCK · 2. 1247 | Face; cut-in `PhoneDial` 1247 (call rings on "1247") |
| 6 | How | VOICE | **1247 ma phone garda**, transaction ID, kati paisa ra kati baje gayo, yo tin kura tayar rakhnuhos, sangai thag ko number, message ra link ko screenshot pani nametaunuhos. | TXN ID · RAKAM · SAMAYA · SCREENSHOT | Full screen: `WalletTxnCard` (blurred), three fields highlight one by one; screenshot icons stack |
| 7 | Ending | FACE | Mobile banking chalaune aama-buwa lai yo video pathaunuhos, **ani** tapai lai yesto phone kahile aayeko chha ta, comment ma bhannuhos. | Aama-buwa lai pathaunuhos | Face, hold 0.6 s → end |

## Flow
1. Hook "1247" → premise says what it is.
2. → "Tara": what people actually do (stay quiet, wait) → "Kinaki": why waiting costs (money hops accounts).
3. → "Tesaile" the tip: no shame, block first, then 1247 → what to have ready → ending.

## Learn check
Online thagi bhayo bhane lajaunu pardaina: pahila aafno bank ya wallet ma account block garaunuhos, ani 1247 ma transaction ID, rakam ra samaya sahit report garnuhos.

## Retention map
- 0–3 s: "paisa gayo" + 1247 (fear + number).
- ≈ 12 s: the viewer's own reaction named (shame, waiting): the share trigger for families.
- ≈ 20 s: why waiting costs (money hops) → the two steps on camera.
- ≈ 35 s: the three things to keep ready; saves.
- FACE and VOICE alternate every beat; a graphic change every 2–3 s inside the VOICE beats.

## Caption
Online thagi bhayo bhane ke garne? ⏱️ Pahila bank/wallet ko official number ma account block → 1247 (Cyber Bureau, 24 ghanta) → transaction ID, rakam, samaya tayar → screenshot rakhnuhos. OTP, PIN, screen share kasailai nadinuhos. Aama-buwa lai pathaunuhos 🙏 Educational only, not investment advice.
#OnlineThagi #1247 #CyberSafetyNepal #DigitalPayment #FinShark
Cover: **THAGI BHAYO? PAHILA 1247**
