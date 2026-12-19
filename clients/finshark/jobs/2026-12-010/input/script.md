---
id: 2026-12-010-script
clientId: finshark
jobId: 2026-12-010
title: CRN kata bata line?
status: draft
version: 3
createdAt: 2026-12-19
sources: research.md
---
# CRN kata bata line? (How-to)

## Before you shoot (read first)

- **Posts:** Fri 15 Jan 7am · **edit due:** Thu 14 Jan · **shoot by:** Wed 13 Jan
- **Your clips go in:** `clients/finshark/shoot/2027-01-15 Fri - CRN kata bata/`. It is this job's folder, so this script sits in it too. Drop phone clips in as they are; no renaming needed.
- **Already found and saved** (in `sources/` of that folder):
  - `sources/bank-crn-help.png`: one bank's help page on getting a CRN online (shown as "euta bank ko udaharan").
- **You need to find or capture:**
  - Optional: record your own bank app's C-ASBA / CRN screen, saved as `screen-crn.mp4` (numbers blurred). Otherwise the illustrated screens are used.

How-to · Trigger: observed search phrase "what is CRN" + pairs with the Demat reel (22 Jan); the 2024 C-ASBA/CRN reel got 62K · Hook A FACE · First frame **CRN · BANK LE DINCHHA** · 170 words ≈ 69 s on paper → ≈ 77–82 s recorded · Fri 15 Jan 2027 7am · Face: hook, turn, ending · Experiment: one real bank help page as the proof shot · Search phrase **CRN number kasari line** · Checklist 11/11 (re-check the bank's help page before capture)

**v5 (19 Dec, re-sequence):** Sahil: transitions out of order. Order now: stuck moment → what it is (with why, one line) → mistake → tip → where to get it → where to use it (new line); ending asks about getting it. Facts unchanged.

**v4 (19 Dec, funnel):** one tip (CRN from your own bank, same bank in My ASBA). The bank-mismatch point moved up as the wrong belief, the "purano video" aside cut, the how-to-get lines merged after the tip, Sahil's 006 voice edits applied.

**v3 (19 Dec):** one story from "what is it" to "the one check that matters"; references the Demat reel instead of re-explaining it. NIC Asia is shown only as one bank's example.

## Tip
CRN Meroshare le haina, aafno bank le dinchha: bank bata CRN linuhos, ani My ASBA ma tyahi bank chhannuhos.

## Funnel
1. Hook: the IPO form asks for a CRN; your bank gives it, not Meroshare → *what is it?*
2. What: the number linking the form to your bank account, so the bank knows which account to block → *so where do people go wrong?*
3. Mistake: they look in Meroshare, or mix one bank's CRN with another bank in My ASBA → *what's right?*
4. Tip: get it from your own bank, pick that same bank in My ASBA → *how do I get it?*
5. Where to get it: the bank's app/website (C-ASBA), else the branch form → *then what do I do with it?*
6. Where to use it: My ASBA form, same bank, CRN field → ending (online or branch?).

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | IPO form le CRN magyo, tara thaha chhaina? Yo number Meroshare le haina, tapai ko bank le dinchha. | **CRN · BANK LE DINCHHA** | The viewer's stuck moment + a surprise answer (open loop: how?) |
| B | Meroshare chha, IPO pani bharna khojnu bhayo, tara CRN chhaina? Chinta nagarnuhos. | **CRN CHHAINA?** | Viewer's situation + reassurance |
| C | CRN ra demat number eutai ho? Haina, ani yo farak bujhe pachhi IPO form ek choti mai bharinchha. | **CRN = DEMAT?** | Common confusion + payoff |

Hooks rejected 19 Dec: "IPO form le CRN magyo? Yo bank bata painchha." (v2): close to A but gives the answer with no premise and no reason to stay.

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | IPO form le CRN magyo, tara thaha chhaina? Yo number Meroshare le haina, tapai ko bank le dinchha. | CRN · BANK LE DINCHHA | Face, lime band; `CrnLink` field blinks empty |
| 2 | What it is | VOICE | **CRN bhaneko** tapai ko IPO form lai bank khata sanga jodne number ho, jasle garda bank lai kun khata bata paisa rokne bhanne thaha hunchha. | CRN = FORM ↔ BANK KHATA | `CrnLink`: the field draws a line to the bank account card; a lock appears on it |
| 3 | Mistake | FACE | **Tara** dherai jana CRN Meroshare mai khojnuhunchha, ya euta bank ko CRN halera, My ASBA ma arkai bank chhannuhunchha. | MEROSHARE MA? ✕ · BANK A + CRN B ✕ | Hard cut to face on "Tara"; cut-in `MatchChips` bounce apart |
| 4 | Tip | FACE | CRN aafno bank bata linuhos, ani My ASBA ma tyahi bank chhannuhos. Bank ra CRN, euta bank kai hunu parchha. | EUTA BANK: CRN + MY ASBA ✓ | Face; cut-in `MatchChips` snap together ✓ |
| 5 | Where to get it | VOICE | **CRN linu**, dherai bank ko official app ya website bata C-ASBA register garna milchha, online bhetiena bhane branch ma C-ASBA form bharnuhos, ani bank le CRN dinchha. | APP / WEBSITE · natra BRANCH → C-ASBA form | Real help-page crop labelled "euta bank ko udaharan" (`ScreenshotZoom`, input/sources/bank-crn-help.png); the form slides across `BankCounter` |
| 6 | Where to use it | VOICE | **CRN paepachhi**, IPO bharda My ASBA ko form ma tyahi bank chhanera, CRN ko thau ma yahi number halnuhos. | My ASBA → bank · CRN | `ApplyFormScreen` light "bank" then "crn" (CRN types in) |
| 7 | Ending | FACE | Pahilo patak IPO bhardai gareko sathi lai yo video pathaunuhos, **ani** tapai ko bank le CRN online diyo ta, ki branch janu paryo, comment ma bhannuhos. | Online ki branch? | Face, hold 0.6 s → end |

## Flow
1. Hook "bank le dinchha" → "CRN bhaneko": what it is and why the bank needs it, in one line.
2. → "Tara": the two mistakes → the tip on camera (same bank for both).
3. → "CRN linu": where to get it → "CRN paepachhi": where to type it → ending.

## Learn check
CRN Meroshare le haina, aafno bank le dinchha: bank bata CRN linuhos, ani My ASBA ma tyahi bank chhannuhos.

## Retention map
- 0–4 s: the stuck moment + "bank le dinchha" (surprise).
- ≈ 12 s: face names both mistakes; ≈ 18 s the tip.
- ≈ 25–35 s: get it, then use it (real help page, the form); saves.
- Visual change every 2–3 s; hard cut on "Tara".

## Caption
CRN kata bata line? 🏦 CRN Meroshare le haina, tapai ko bank le dinchha: bank ko app/website ma C-ASBA register, natra branch ma form. My ASBA ma jun bank chhannuhunchha, CRN pani tyahi bank ko! Tapai ko bank le online diyo ki branch janu paryo? 👇 Educational only, not investment advice.
#CRN #CASBA #MeroShare #NepalIPO #FinShark
Cover: **CRN KATA BATA? BANK!**
