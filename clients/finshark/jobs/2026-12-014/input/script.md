---
id: 2026-12-014-script
clientId: finshark
jobId: 2026-12-014
title: Bank dubyo bhane paisa: 5 lakh guarantee
status: draft
version: 1
createdAt: 2026-12-19
sources: research.md
---
# Bank band bhayo bhane, 5 lakh samma surakshit (How-to · Evergreen)

## Before you shoot (read first)

- **Posts:** not dated yet (evergreen bank). Shoot any time; it fits any Tue slot, best after bank or cooperative news.
- **Your clips go in:** `clients/finshark/shoot/Evergreen - Bank paisa 5 lakh guarantee/`. It is this job's folder, so this script sits in it too. Drop phone clips in as they are; no renaming needed.
- **Already found and saved** (in `sources/` of that folder):
  - `sources/dcgf-5lakh-crop.png`: DCGF site, the coverage line: Rs 5,00,000 per individual natural depositor per member institution, savings + fixed deposits.
  - `sources/dcgf-welcome-page.png`: full DCGF welcome page (19 Dec), incl. the four BFI types covered.
  - `sources/dcgf-liquidation-crop.png`: DCGF Deposit Guarantee page: liquidator sends the depositor list, DCGF pays through the liquidator.
  - `sources/dcgf-deposit-guarantee-page.png`: full page of the above.
- **You need to find or capture:**
  - Nothing to capture.

How-to · Evergreen (banked, no date) · Trigger: evergreen question 'bank ma rakheko paisa surakshit chha?' + DCGF's own coverage rule · Hook A FACE · First frame **BANK BAND? 5 LAKH** · 158 words ≈ 64 s on paper → ≈ 72–77 s recorded · Full FACE with B-roll cut-ins · Search phrase **bank ma paisa surakshit chha** · Checklist 11/11

**v1 (19 Dec, evergreen bank):** modelled on 008 (1247): one tip, every line FACE, action ladder, a family share line, official source shown once. Every claim checked against the primary source in `sources/`; see the fact-check log in research.md.

## Tip
Bank ya bittiya sanstha ma rakheko bachat ra muddati, ek jana ko euta sanstha ma 5 lakh samma surakshit chha: 5 lakh bhanda badhi chha bhane, euta matra sanstha ma nathupaarnuhos.

## Funnel
1. Hook: if the bank shut down, how much comes back? → 5 lakh → *says who?*
2. Premise: DCGF, the government's fund, guarantees savings + fixed deposits → *where does it apply?*
3. Scope: commercial, development, finance, microfinance; not cooperatives → *so is all my money safe?*
4. Wrong belief: no, it's per person per institution, 5 lakh cap; 20 lakh in one bank = 5 lakh covered → *so what do I do?*
5. Tip: above 5 lakh, don't pile it into one institution → *and how would I actually get it?*
6. How: the liquidator lists depositors, the fund pays through them → ending.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | Tapai ko bank nai band bhayo bhane, paisa kati samma surakshit chha? Yaad garnuhos , 5 lakh. | **BANK BAND? 5 LAKH** | Loss to the viewer + specific number + who-says curiosity |
| B | Sahakari ma rakheko paisa ra bank ma rakheko paisa, ekai kisim le surakshit hudaina. | **SAHAKARI ≠ BANK** | Pattern break + a comparison every family has |
| C | Euta bank ma 20 lakh rakhnubhayo bhane, guarantee kati ko hunchha thaha chha? | **20 LAKH → ?** | Number + question the viewer can't answer |

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | Tapai ko bank nai band bhayo bhane, paisa kati samma surakshit chha? Yaad garnuhos , 5 lakh. | BANK BAND? 5 LAKH | Face, lime band; `RollingNumber` rolls to 5,00,000 on the spoken number |
| 2 | Premise | FACE | Nepal sarkar ko Nikshep tatha Karja Surakshan Kosh le, bank ma rakheko bachat ra muddati, ek jana ko 5 lakh samma guarantee garchha. | NIKSHEP TATHA KARJA SURAKSHAN KOSH | Cut-in: `ScreenshotZoom` on `sources/dcgf-5lakh-crop.png`, the Rs 5,00,000 line lit |
| 3 | Scope | FACE | Yo commercial bank, bikas bank, finance company ra laghubitta ma lagu hunchha. **Tara** sahakari ma rakheko paisa, yo guarantee ma pardaina. | BANK ✓ · BIKAS BANK ✓ · FINANCE ✓ · LAGHUBITTA ✓ · SAHAKARI ✕ | Cut-in: `ChecklistCard` (story_kit), four ✓ rows drop in, the fifth lands ✕ on "sahakari" |
| 4 | Wrong belief | FACE | **Ani** dherai jana sabai paisa surakshit bhanne sochnuhunchha. Tara yo ek jana ko, euta sanstha ko 5 lakh ho: euta bank ma 20 lakh chha bhane, guarantee 5 lakh ko matra. | 20 LAKH → 5 LAKH SURAKSHIT | Cut-in: `GuaranteeCap` (story_kit), one bar of 20 lakh, shield covers up to the 5 lakh line, the rest goes red |
| 5 | Tip | FACE | **Tesaile** , 5 lakh bhanda badhi bachat chha bhane, euta matra sanstha ma nathupaarnuhos; arko sanstha ma pani 5 lakh samma surakshit hunchha. | 5 LAKH +? → DUI SANSTHA | Cut-in: `GuaranteeCap` with two bars, both fully under the shield |
| 6 | How | FACE | **Ani** sanstha nai band bhayo bhane, liquidator le nikshepkarta ko list Kosh lai pathauchha, ra Kosh le tyahi marfat paisa dinchha. | LIQUIDATOR → LIST → KOSH → TAPAI | Cut-in: `PathChips` (share_app) Liquidator → List → Kosh → Tapai; then `ScreenshotZoom` on `dcgf-liquidation-crop.png` |
| 7 | Ending | FACE | Bank ma bachat garne aama-buwa lai yo video pathaunuhos, **ani** tapai ko bachat euta sanstha ma chha ki dherai ma ta, comment ma bhannuhos. | Aama-buwa lai pathaunuhos | Face, hold 0.6 s → end |

## Flow
1. Hook "5 lakh" → premise says who guarantees it.
2. → where it applies, and "Tara" the one place it doesn't (sahakari).
3. → "Ani" the belief that everything is safe → the per-person, per-institution cap.
4. → "Tesaile" the tip → "Ani" how the money would actually come → ending.

## Learn check
Bank ya bittiya sanstha ma rakheko bachat ra muddati, ek jana ko euta sanstha ma 5 lakh samma surakshit chha: 5 lakh bhanda badhi chha bhane, euta matra sanstha ma nathupaarnuhos.

## Retention map
- 0–3 s: "bank band" + 5 lakh (fear + number).
- ≈ 12 s: sahakari ✕, the share trigger for families.
- ≈ 22 s: 20 lakh → 5 lakh, the surprise.
- ≈ 35 s: the tip on screen; saves.
- Cut-in every 3–4 s on the full-face reel.

## Caption
Bank ma rakheko paisa kati samma surakshit? 🏦 Nikshep tatha Karja Surakshan Kosh: ek jana ko, euta bank/bittiya sanstha ma bachat + muddati 5 lakh samma. Sahakari yo guarantee ma pardaina. 5 lakh bhanda badhi chha bhane euta matra sanstha ma nathupaarnuhos. Srot: dcgf.gov.np. Aama-buwa lai pathaunuhos 🙏 Educational only, not investment advice.
#DepositGuarantee #BankNepal #Bachat #FinancialLiteracyNepal #FinShark
Cover: **BANK BAND BHAYO BHANE? 5 LAKH**
