---
id: 2026-12-017-script
clientId: finshark
jobId: 2026-12-017
title: Demat ra Meroshare renew
status: draft
version: 1
createdAt: 2026-12-19
sources: research.md
---
# Demat pani har barsa renew garnu parchha (How-to · Evergreen)

## Before you shoot (read first)

- **Posts:** not dated yet (evergreen bank). Shoot any time; evergreen, but best in Jestha–Asar (before the Asar-end deadline); any Tue slot otherwise.
- **Your clips go in:** `clients/finshark/shoot/Evergreen - Demat ra Meroshare renew/`. It is this job's folder, so this script sits in it too. Drop phone clips in as they are; no renaming needed.
- **Already found and saved** (in `sources/` of that folder):
  - `sources/cdsc-annual-fee-notice-2083-04-01.png`: CDSC notice 2083/04/01 (PDF beside it): annual fee due by Asar-end; unpaid accounts got Meroshare until 2083/04/15 and are frozen from 2083/04/16.
  - `sources/cdsc-faq-p41-meroshare-fee.png`: CDSC FAQ §130: Meroshare form at your DP, Rs 50 fee, "यो वार्षिक शुल्क हो".
  - `sources/cdsc-faq-p42-renew-wallets.png`: CDSC FAQ §130 (10): renew Meroshare and the demat account yearly through eSewa, Khalti, Prabhu Pay, IME Pay, connectIPS inside Meroshare.
  - `sources/cdsc-nid-notice-fee-no-nid.png`: CDSC notice 2083/03/15, P.S.: the national ID is not needed to pay the annual fee.
  - `sources/cdsc-faq.pdf`: the whole CDSC FAQ booklet.
- **You need to find or capture:**
  - B-roll from your own Meroshare: the renew/fee screen only (hide BOID, name, balance). If yours is already paid, skip it; the edit uses `PathChips`.

How-to · Evergreen (banked, no date) · Trigger: CDSC notice 2083/04/01: unpaid demat annual fees → accounts frozen (रोक्का) from 2083/04/16; renewal is due by Asar-end every year · Hook A FACE · First frame **DEMAT ROKKA?** · 138 words ≈ 56 s on paper → ≈ 64–69 s recorded · Full FACE with B-roll cut-ins · Search phrase **meroshare renew kasari garne** · Checklist 11/11

**v1 (19 Dec, evergreen bank):** modelled on 008 (1247): one tip, every line FACE, action ladder, a family share line, official source shown once. Every claim checked against the primary source in `sources/`; see the fact-check log in research.md.

## Tip
Demat ra Meroshare duitai ko barshik shulka, har barsa Asar masanta bhitra, Meroshare bhitrai tirnuhos: natire tapai ko demat khata rokka huna sakchha.

## Funnel
1. Hook: a demat account must be renewed yearly, or it gets frozen → *says who? when?*
2. Premise: CDSC rule, fee due by Asar-end; Meroshare has its own yearly fee → *what happens if I miss it?*
3. Proof: this year CDSC froze unpaid accounts from Saun 16 → *I paid Meroshare, isn't that enough?*
4. Wrong belief: demat and Meroshare are two separate renewals → *so what do I do?*
5. Tip: both, every year, before Asar-end, inside Meroshare → *how?*
6. How: the wallet/connectIPS options inside Meroshare; no NID needed → ending.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | Demat khata pani har barsa renew garnu parchha, natra khata nai rokka huna sakchha. Tapai le yo barsa tirnubhayo? | **DEMAT ROKKA?** | Loss + a yes/no the viewer must check |
| B | Meroshare ko 50 rupaiya tire pugchha bhanne lagchha? Tyo adha matra ho. | **ADHA MATRA** | Myth-break + specific number |
| C | 2083 Saun 16 dekhi, shulka natirne ko demat khata CDSC le rokka garyo. | **SAUN 16: ROKKA** | Real event + date |

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | Demat khata pani har barsa renew garnu parchha, natra khata nai rokka huna sakchha. Tapai le yo barsa tirnubhayo? | DEMAT ROKKA? | Face, lime band; `StatusChip` (share_app) "Rokka" in red pulses on "rokka" |
| 2 | Premise | FACE | CDSC ko niyam anusar, demat khata ko barshik shulka Asar masanta bhitra tirnu parchha. Ani Meroshare ko chhuttai barshik shulka , 50 rupaiya chha. | ASAR MASANTA · MEROSHARE RS 50 | Cut-in: `DateChip` (share_app) Asar masanta; then `ScreenshotZoom` on `sources/cdsc-faq-p41-meroshare-fee.png` (Rs 50 line) |
| 3 | Proof | FACE | **Ani** yo niyam kagaj ma matra haina: 2083 ma, shulka natirne ko khata Saun 16 dekhi rokka rakhne suchana CDSC le nai nikalyo. | 2083 SAUN 16 → ROKKA | Cut-in: `ScreenshotZoom` on `cdsc-annual-fee-notice-2083-04-01.png`, the 04/15 and 04/16 dates lit |
| 4 | Wrong belief | FACE | **Tara** dherai jana Meroshare ko matra tirera pugyo bhanne sochnuhunchha. Demat ra Meroshare, duita chhuttai renew ho. | DEMAT ≠ MEROSHARE | Cut-in: `MatchChips` (share_app) Demat / Meroshare bounce apart |
| 5 | Tip | FACE | **Tesaile** , har barsa Asar masanta bhitra, demat ra Meroshare duitai renew garnuhos. | DEMAT ✓ + MEROSHARE ✓ · ASAR MASANTA | Cut-in: `ChecklistCard` (story_kit) ✓ Demat ✓ Meroshare; `DateChip` beside |
| 6 | How | FACE | **Tirna** Meroshare mai login garnuhos; bhitrai eSewa, Khalti, Prabhu Pay, IME Pay ra connectIPS ko option chha. Yo shulka tirna, rashtriya parichayapatra chahindaina. | MEROSHARE → eSewa · Khalti · connectIPS | Cut-in: `PathChips` Meroshare → Renew → Wallet/connectIPS; then `ScreenshotZoom` on `cdsc-faq-p42-renew-wallets.png` |
| 7 | Ending | FACE | Share kinne sathi lai yo video pathaunuhos, **ani** tapai le yo barsa demat ra Meroshare duitai tirnubhayo ta, comment ma bhannuhos. | Sathi lai pathaunuhos | Face, hold 0.6 s → end |

## Flow
1. Hook: demat must be renewed, or frozen → the rule and the deadline.
2. → "Ani" proof it's enforced (2083 notice).
3. → "Tara" the half-renewal belief → "Tesaile" the tip.
4. → where to pay, no NID needed → ending.

## Learn check
Demat ra Meroshare duitai ko barshik shulka, har barsa Asar masanta bhitra, Meroshare bhitrai tirnuhos: natire tapai ko demat khata rokka huna sakchha.

## Retention map
- 0–3 s: "rokka" + a question about the viewer's own account.
- ≈ 12 s: the CDSC notice on screen (trust).
- ≈ 20 s: Demat ≠ Meroshare, the surprise.
- ≈ 32 s: where to pay; saves.
- Cut-in every 3–4 s on the full-face reel.

## Caption
Demat pani har barsa renew! 🗓️ CDSC: demat ko barshik shulka Asar masanta bhitra. Meroshare ko chhuttai Rs 50 barshik. Duitai Meroshare bhitrai eSewa, Khalti, Prabhu Pay, IME Pay, connectIPS bata. NID chahindaina. 2083 ma natirne ko khata Saun 16 dekhi rokka. Sathi lai pathaunuhos 🙏 Educational only, not investment advice.
#Meroshare #Demat #CDSC #ShareMarketNepal #FinShark
Cover: **DEMAT PANI RENEW GARNU PARCHHA**
