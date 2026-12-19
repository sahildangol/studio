---
id: 2026-12-018-script
clientId: finshark
jobId: 2026-12-018
title: IPO form radda hune 2 karan
status: draft
version: 1
createdAt: 2026-12-19
sources: research.md
---
# IPO form radda hune dui karan (How-to · Evergreen)

## Before you shoot (read first)

- **Posts:** not dated yet (evergreen bank). Shoot any time; any Fri slot when there's no live IPO to alert on, or the week of a big IPO. Pairs with 013 (Unverified): post them at least a week apart.
- **Your clips go in:** `clients/finshark/shoot/Evergreen - IPO form radda 2 karan/`. It is this job's folder, so this script sits in it too. Drop phone clips in as they are; no renaming needed.
- **Already found and saved** (in `sources/` of that folder):
  - `sources/cdsc-faq-p44-apply-check.png`: CDSC FAQ C-ASBA steps (7), (10), (11): keep enough money for the bank to block; more than one demat → all cancelled; Re-Apply before the issue closes.
  - `sources/cdsc-faq-p45-status-table.png`: CDSC FAQ status table: Rejected (Insufficient balance); Disqualify (duplicate application).
  - `sources/cdsc-faq.pdf`: the whole CDSC FAQ booklet.
- **You need to find or capture:**
  - Optional B-roll: your own Meroshare Application Report list (hide BOID, name, amounts).

How-to · Evergreen (banked, no date) · Trigger: CDSC FAQ: insufficient balance → Rejected; applying from more than one demat → all applications cancelled (Disqualify); Re-Apply allowed before close · Hook A FACE · First frame **IPO FORM RADDA?** · 120 words ≈ 49 s on paper → ≈ 57–62 s recorded · Full FACE with B-roll cut-ins · Search phrase **ipo rejected kina hunchha** · Checklist 11/11

**v1 (19 Dec, evergreen bank):** modelled on 008 (1247): one tip, every line FACE, action ladder, a family share line, official source shown once. Every claim checked against the primary source in `sources/`; see the fact-check log in research.md.

## Tip
IPO bharnu aghi bank khata ma pugne paisa rakhnuhos, ani euta demat bata matra bharnuhos: paisa napugera Rejected bhayo bhane, IPO band hunu aghi Re-Apply garna milchha.

## Funnel
1. Hook: the form got cancelled before the result; CDSC names two reasons → *what's the first?*
2. Reason 1: not enough money, the bank can't block it → Rejected → *and the second?*
3. Reason 2: one person, two demat accounts → Disqualify, every form cancelled → *but don't two forms double the chance?*
4. Wrong belief: two demat = double chance; the opposite, both go → *so what do I do?*
5. Tip: enough money, one demat → *and if it's already Rejected?*
6. How: Re-Apply in Meroshare before the issue closes → ending.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | IPO bharnubhayo, tara result aaunu aghi nai form radda bhayo? CDSC le nai yo dui karan bhaneko chha. | **IPO FORM RADDA?** | Loss + a numbered promise (two reasons) |
| B | Dui ota demat bata IPO bhare chance dobbar hunchha? Ulto, dubai radda hunchhan. | **2 DEMAT = 0** | Myth-break + the viewer's own trick |
| C | Meroshare ma Rejected dekhiyo? Kahile kahi, IPO band hunu aghi pheri bharna milchha. | **REJECTED → RE-APPLY** | Fear + a fix |

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | IPO bharnubhayo, tara result aaunu aghi nai form radda bhayo? CDSC le nai yo dui karan bhaneko chha. | IPO FORM RADDA? 2 KARAN | Face, lime band; `StatusChip` (share_app) "Rejected" drops in red |
| 2 | Reason 1 | FACE | Pahilo , bank khata ma paisa pugena. Bank le paisa rokka garna sakena bhane, status Rejected dekhinchha. | 1. PAISA PUGENA → REJECTED | Cut-in: `RupeeLock` (share_app) lock fails to close, ✕; `StatusChip` Rejected |
| 3 | Reason 2 | FACE | Dosro , euta manche le dui ota demat bata bharyo. Yesto bhaye Disqualify hunchha, ani sabai form radda hunchhan. | 2. DUI DEMAT → DISQUALIFY | Cut-in: two demat cards side by side, both stamp ✕ (`NumberCards` style); `ScreenshotZoom` on `sources/cdsc-faq-p45-status-table.png` (Disqualify row) |
| 4 | Wrong belief | FACE | **Tara** dherai jana dui demat bata bhare chance dobbar hunchha bhanne sochnuhunchha. Ulto, dubai form radda hunchhan. | CHANCE ×2? ✕ DUBAI RADDA | Cut-in: `KittaTicket` (share_app) two tickets → both torn |
| 5 | Tip | FACE | **Tesaile** , bharnu aghi khata ma pugne paisa rakhnuhos, ani euta demat bata matra bharnuhos. | PUGNE PAISA ✓ · EUTA DEMAT ✓ | Cut-in: `ChecklistCard` (story_kit) two ✓ rows |
| 6 | How | FACE | **Paisa napugera** Rejected bhaisakyo bhane, IPO band hunu aghi, Meroshare ma Re-Apply thichera pheri bharna milchha. | IPO BAND HUNU AGHI → RE-APPLY | Cut-in: `PathChips` My ASBA → Application Report → Re-Apply; `ScreenshotZoom` on `cdsc-faq-p44-apply-check.png` (step 11) |
| 7 | Ending | FACE | Pahilo choti IPO bharne sathi lai yo video pathaunuhos, **ani** tapai ko form kahile Rejected bhayeko chha ta, comment ma bhannuhos. | Sathi lai pathaunuhos | Face, hold 0.6 s → end |

## Flow
1. Hook: form cancelled → CDSC names two reasons.
2. → reason 1 (money) → reason 2 (two demat).
3. → "Tara" the double-chance belief → "Tesaile" the tip.
4. → the fix if it's already Rejected (Re-Apply) → ending.

## Learn check
IPO bharnu aghi bank khata ma pugne paisa rakhnuhos, ani euta demat bata matra bharnuhos: paisa napugera Rejected bhayo bhane, IPO band hunu aghi Re-Apply garna milchha.

## Retention map
- 0–3 s: "radda" + a numbered promise.
- ≈ 10 s: reason 1, the common one.
- ≈ 18 s: two demat = both cancelled, the surprise and share trigger.
- ≈ 30 s: Re-Apply; saves.
- Cut-in every 3–4 s on the full-face reel.

## Caption
IPO form radda kina? ❌ 1. Bank khata ma paisa pugena → Rejected 2. Euta manche, dui demat → Disqualify, sabai form radda. ✅ Pugne paisa + euta demat. Paisa napugera Rejected bhaye IPO band hunu aghi Re-Apply. Srot: CDSC FAQ. Sathi lai pathaunuhos 🙏 Educational only, not investment advice.
#IPO #Meroshare #CASBA #ShareMarketNepal #FinShark
Cover: **IPO FORM RADDA HUNE 2 KARAN**
