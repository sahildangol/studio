---
id: 2026-12-019-script
clientId: finshark
jobId: 2026-12-019
title: Share namsari: hakwala le kasari paune
status: draft
version: 1
createdAt: 2026-12-19
sources: research.md
---
# Ghar ko manche ko nidhan pachhi, unko share kasari paune (How-to · Evergreen)

## Before you shoot (read first)

- **Posts:** not dated yet (evergreen bank). Shoot any time; any Tue slot. Sensitive: no music stings or SFX on the hook; calm tone.
- **Your clips go in:** `clients/finshark/shoot/Evergreen - Share namsari hakwala/`. It is this job's folder, so this script sits in it too. Drop phone clips in as they are; no renaming needed.
- **Already found and saved** (in `sources/` of that folder):
  - `sources/cdsc-faq-p22-namsari.png`: CDSC FAQ §69–70: legal heir, TRF at the deceased's DP, the five documents (certified copies), DP sends to CDSC with a 35-day notice, transfer to the heir's account if no claim.
  - `sources/cdsc-faq.pdf`: the whole CDSC FAQ booklet.
- **You need to find or capture:**
  - Nothing to capture. No real death certificates or citizenship cards on screen; use `ChecklistCard` only.

How-to · Evergreen (banked, no date) · Trigger: CDSC FAQ §69–70: transmission of demat securities to the legal heir after death (TRF at the deceased's DP, five documents, 35-day notice) · Hook A FACE · First frame **SHARE KASKO?** · 149 words ≈ 61 s on paper → ≈ 69–74 s recorded · Full FACE with B-roll cut-ins · Search phrase **share namsari kasari garne** · Checklist 11/11

**v1 (19 Dec, evergreen bank):** modelled on 008 (1247): one tip, every line FACE, action ladder, a family share line, official source shown once. Every claim checked against the primary source in `sources/`; see the fact-check log in research.md.

## Tip
Ghar ko manche ko nidhan bhayo bhane unko share haraudaina: hakwala le unko DP ma TRF form ra paanch kagajat bujhaunuhos, ani 35 din ko suchana pachhi share hakwala ko demat ma sarchha.

## Funnel
1. Hook: after a death, whose are the shares, and how do you get them? → *are they lost?*
2. Premise: no; CDSC says they move to the legal heir's demat → *where do I apply?*
3. Wrong belief: not your own DP, the deceased's DP, with a TRF → *what do I bring?*
4. Documents: the five certified copies, consent given in person → *then how long?*
5. Why it takes time: DP checks, sends to CDSC with a 35-day notice; no claim → transfer → *so what should a family do now?*
6. Tip: the heir needs their own demat; keep the five papers ready → ending.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | Ghar ko kasai ko nidhan bhayo bhane, unko demat ma bhaeko share kasko hunchha, ani kasari linchha? Yo sochna gahro chha, tara thaha hunu jaruri chha. | **SHARE KASKO?** | A question every family will face + permission to listen |
| B | Buwa ko nam ma share chha? Unko pachhi, tyo share aafai tapai ko demat ma aaudaina. | **AAFAI AAUDAINA** | Specific relation + myth-break |
| C | Share namsari garna, paanch kagajat ra 35 din lagchha. | **5 KAGAJAT · 35 DIN** | Two numbers + a promise of the list |

## Script

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | Ghar ko kasai ko nidhan bhayo bhane, unko demat ma bhaeko share kasko hunchha, ani kasari linchha? Yo sochna gahro chha, tara thaha hunu jaruri chha. | SHARE KASKO? | Face, calm; lime band without SFX; slow push-in |
| 2 | Premise | FACE | Share haraudaina. CDSC anusar, yo share kanuni hakwala ko demat khata ma namsari garna milchha. | SHARE → HAKWALA KO DEMAT | Cut-in: `ScreenshotZoom` on `sources/cdsc-faq-p22-namsari.png` (§69 lit); `Hopper` (ShareKit) block moves to a second account card |
| 3 | Wrong belief | FACE | **Tara** hakwala aafno DP ma haina, jasko nidhan bhayo, unko DP ma janu parchha, Transmission Request Form, arthat TRF bharera. | UNKO DP · TRF | Cut-in: `MatchChips` (share_app) Aafno DP ✕ / Unko DP ✓ |
| 4 | Documents | FACE | **Sangai** paanch kagajat ko pramanit pratilipi: mrityu darta, unko nagarikta, hakwala ko nagarikta, nata pramanit, ani hakwala haru ko manjurinama, jun aafai upasthit bhaera dinu parchha. | 1 MRITYU DARTA · 2 UNKO NAGARIKTA · 3 HAKWALA KO NAGARIKTA · 4 NATA PRAMANIT · 5 MANJURINAMA | Cut-in: `ChecklistCard` (story_kit), five ✓ rows land one per document |
| 5 | Why it takes time | FACE | **Ani** DP le janchera, 35 din ko suchana sahit CDSC ma pathauchha. 35 din samma kasaiko dabi naparae, share hakwala ko khata ma sarchha. | 35 DIN · DABI NAPARE → SARCHHA | Cut-in: `DateChip` (share_app) 35 din; `RollingNumber` counts 1 → 35 |
| 6 | Tip | FACE | **Tesaile** , hakwala ko aafnai demat khata hunu parchha, ani yo paanch kagajat pahilai tayar rakhnuhos. | HAKWALA KO DEMAT ✓ · 5 KAGAJAT ✓ | Cut-in: `ChecklistCard` two ✓ rows |
| 7 | Ending | FACE | Share bhaeko ghar ko manche lai yo video pathaunuhos, **ani** tapai ko parivar ma sabai ko demat khata chha ta, comment ma bhannuhos. | Parivar lai pathaunuhos | Face, hold 0.6 s → end |

## Flow
1. Hook: whose are the shares after a death → premise: not lost, they go to the heir.
2. → "Tara" which DP (the deceased's) and the form.
3. → "Sangai" the five documents → "Ani" why it takes 35 days.
4. → "Tesaile" what a family can do now → ending.

## Learn check
Ghar ko manche ko nidhan bhayo bhane unko share haraudaina: hakwala le unko DP ma TRF form ra paanch kagajat bujhaunuhos, ani 35 din ko suchana pachhi share hakwala ko demat ma sarchha.

## Retention map
- 0–3 s: a question every family will face.
- ≈ 12 s: "unko DP", the turn most people miss.
- ≈ 22 s: the five documents; saves.
- ≈ 35 s: 35 din, then the tip.
- Cut-in every 3–4 s on the full-face reel.

## Caption
Ghar ko manche ko nidhan pachhi share kasari paune? 📄 Hakwala le unko DP ma TRF form + paanch kagajat (pramanit pratilipi): mrityu darta, unko nagarikta, hakwala ko nagarikta, nata pramanit, manjurinama. DP → CDSC, 35 din ko suchana → hakwala ko demat ma. Srot: CDSC FAQ. Parivar lai pathaunuhos 🙏 Educational only.
#ShareNamsari #Demat #CDSC #ShareMarketNepal #FinShark
Cover: **NIDHAN PACHHI SHARE KASARI PAUNE**
