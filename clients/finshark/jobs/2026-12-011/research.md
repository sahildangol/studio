# Kantipur Pharma IPO: 72,900 jana lai matra pugchha (Alert) · research

> **Current script:** see `input/script.md` (19 Dec refactor). Its fact check is the `## Fact check · 19 Dec refactor` table at the end of this file; the production notes below still apply where they don't conflict with it.


## Production fact check · 19 Dec 2026

[SEBON prospectus, cover](https://sebon.gov.np/uploads/2026/11/26/rC8J05njtZDDb1fgwhvpXI0SLnmzMYsEja7gRSD6.pdf#page=1) identifies the issuer rating, its moderate default risk definition, and price. [18 Dec offer report](https://www.sharesansar.com/newsdetail/ipo-for-general-public-kantipur-pharmaceuticals-lab-limited-to-issue-729000-units-ipo-shares-from-poush-17-2026-12-18) confirms 729,000 units for the general public and Poush 17 opening. Use B.S. notice dates and verify the earliest close again.

The Jan 1 morning cut says the offer is scheduled. Replace the date line if Muktinath Capital revises the notice. Use the open-now take only after the offer appears live.

## Prior research archive

The production check above and current script supersede any conflicting angles or dates below.

# Kantipur Pharma IPO ma Rs 100 le ke bhanchha? · research

## Relaunch fact check · 19 December 2026

| Claim | Finding | Source |
|---|---|---|
| 729,000 general-public units at Rs 100 | The SEBON prospectus cover gives the net public units and Rs 100 issue price. SEBON's approval table covers the larger allocation, not the net general-public tranche. | [SEBON prospectus](https://sebon.gov.np/uploads/2026/11/26/rC8J05njtZDDb1fgwhvpXI0SLnmzMYsEja7gRSD6.pdf), [SEBON approval list](https://www.sebon.gov.np/uploads/2026/11/05/PiMLpjvYmjFhl7btkdVEwr91ufAC8sLoOlhSTUk7.pdf) |
| CARE-NP BB+ and meaning | The prospectus defines its issuer rating as moderate risk of default on timely servicing. It explicitly distinguishes issue price from post-listing price. | [Prospectus cover](https://sebon.gov.np/uploads/2026/11/26/rC8J05njtZDDb1fgwhvpXI0SLnmzMYsEja7gRSD6.pdf#page=1) |
| Poush 17 to earliest Poush 22 | Announcement archive supports those B.S. dates. Reports differ on latest close and Gregorian conversion, so the live listing controls the final cut. | [Issuer announcement archive](https://www.eng.merolagani.com/AnnouncementDetail.aspx?id=69023), [Offer window reporting](https://nepsetrading.com/news/kantipur-pharmaceuticals-to-open-ipo-from-poush-17) |


## Fact check · 19 Dec refactor (script v-latest)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 1, 3 | 7,29,000 general-public units ÷ 10 = 72,900 people at most | ✓ python; upper bound (each winner gets the 10-unit minimum) | SEBON prospectus cover; ShareSansar 18 Dec |
| 4 | Him Parbat: 22 lakh+ valid applicants this month | ✓ 2,244,467 | [ShareSansar 18 Dec](https://www.sharesansar.com/newsdetail/him-parbat-hydropower-limited-ipo-allotment-concludes-lucky-346450-applicants-allotted-10-units-each-via-lottery-system-2026-12-18) |
| 5 | Oversubscribed → lottery per applicant; more kitta ≠ more chance | ✓ SEBON allotment guideline as explained by Onlinekhabar share-shikshya | Onlinekhabar |
| 2 | 'Kavre ko' company | ✓ local-quota notice: project-affected locals of Kavrepalanchowk | ShareSansar 26 Nov announcement |
| 6 | CARE-NP BB+ = moderate risk of default on timely servicing; not a price forecast | ✓ | SEBON prospectus cover |

## Sources for the edit (19 Dec)
- `input/sources/kantipur-prospectus-crop.png` (name, Rs 100, 7,29,000 public kitta) and `kantipur-prospectus-cover-page.png`: rendered from the prospectus PDF (qlmanage) 19 Dec.
- `input/sources/kantipur-prospectus.pdf`: SEBON-hosted prospectus, https://sebon.gov.np/uploads/2026/11/26/rC8J05njtZDDb1fgwhvpXI0SLnmzMYsEja7gRSD6.pdf (downloaded 19 Dec). Screenshot the cover (name and price) and the rating line in Preview, then use `ScreenshotZoom`.

## Fact check · v4 funnel (19 Dec)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 1–3 | Opens Poush 17; 7,29,000 public units at Rs 100; 10 kitta each → 72,900 people | ✓ unchanged; python 729000 / 10 = 72,900 | SEBON prospectus; ShareSansar 18 Dec |
| 4 | Him Parbat: 22 lakh+ applied this month | ✓ 2,244,467 valid applications | ShareSansar 18 Dec |
| 5 | Many apply for up to 1,000 kitta hoping for a better chance | framing, no figure | – |
| 6 | Oversubscribed → lottery per applicant; more kitta ≠ more chance, only more money blocked | ✓ unchanged (v3 line 5) | Onlinekhabar share-shikshya (SEBON allotment guideline) |
| 7 | Check the company name and closing date in My ASBA | ✓ unchanged; closing date from the live listing on the day | issuer announcement archive |
| cut | CARE-NP BB+ rating and its meaning | true; its own reel | prospectus cover |

## Fact check · re-sequence (19 Dec)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 1, 6 | General-public window Poush 17 – Poush 22 (earliest close), 2083 = Fri 1 – Wed 6 Jan 2027; open until Magh 4 only if undersubscribed | ✓ confirmed 19 Dec; not live yet (opens 1 Jan, the posting morning) | [Merolagani announcement 18 Dec](https://www.eng.merolagani.com/AnnouncementDetail.aspx?id=69023) (date 2027/01/01 = 2083/09/17); [NEPSE Trading 18 Dec](https://nepsetrading.com/news/kantipur-pharmaceuticals-to-open-ipo-from-poush-17) citing the prospectus; crops in input/sources/ |
| 2 | 7,29,000 general-public kitta; 10 each → 72,900 people at most | ✓ unchanged; python | Prospectus cover (input/sources/kantipur-prospectus-crop.png) |
| 3 | Him Parbat: 22 lakh+ applied (2,244,467), 3,46,450 allotted | ✓ | ShareSansar 18 Dec (input sources of job 006) |
| 5 | Lottery per applicant; more kitta ≠ more chance; only more money blocked | ✓ unchanged | Onlinekhabar share-shikshya (SEBON allotment guideline) |
| 6 | Minimum 10, maximum 10,000 kitta; apply in My ASBA with bank + CRN | ✓ min/max from NEPSE Trading (prospectus); the script names no maximum | NEPSE Trading 18 Dec; Meroshare manual |

## Fact check · 26 Dec, before the 27 Dec shoot

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 1, 6 | General public window Poush 17 – 22 (earliest close; Magh 4 if undersubscribed), 7,29,000 units, Rs 100, 10–10,000 kitta | ✓ unchanged | [ShareSansar 18 Dec](https://www.sharesansar.com/newsdetail/ipo-for-general-public-kantipur-pharmaceuticals-lab-limited-to-issue-729000-units-ipo-shares-from-poush-17-2026-12-18); [ICT Frame](https://ictframe.com/kantipur-pharmaceuticals-ipo-opens-poush/) |
| 3 | was "Yehi mahina Him Parbat": applications ran Mangsir 18–23, so it is wrong on Poush 17 | fixed: "Bhakharai Him Parbat ko IPO ma" | ShareSansar 18 Dec: 2,244,467 valid applications, 346,450 allotted |
| 5 | A larger application does not raise the odds in an oversubscribed issue | ✓ | [NEPSE Trading IPO page](https://nepsetrading.com/market/ipo) |
