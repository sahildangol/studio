# IPO parena, tara paisa block chha? · research

## Relaunch fact check · 19 December 2026

| Claim | Finding | Source |
|---|---|---|
| Him Parbat result | General-public allotment already took place 18 Dec. Both reports agree on 2,244,467 valid applications and 346,450 winners; totals for all applicants diverge, so counts are off-air. | [ShareSansar allotment report](https://www.sharesansar.com/newsdetail/him-parbat-hydropower-limited-ipo-allotment-concludes-lucky-346450-applicants-allotted-10-units-each-via-lottery-system-2026-12-18), [Onlinekhabar](https://english.onlinekhabar.com/him-parbat-hydropower-ipo.html) |
| Block, debit/release and status labels | Official instructions explicitly allow Not Allotted with either Amount Blocked or Amount Released. No release-day promise. | [CDSC investor C-ASBA instructions](https://cdsc.com.np/news_notice_files/2018_09_11_07_28_07_notice_20741213_casba_work_procedure_for_investors.pdf) |
| 6.78× units / 1,000 vs 10 | Old partial demand metric measured units rather than people. The minimum-lot odds explanation was conditional on the allocation method. Both claims were cut in favor of answering one cash question. | [Citizens Capital prospectus](https://citizenscapital.com.np/site_uploads/him-prabat-1948233797.pdf) |

## Earlier draft research and decisions

# Research: IPO result kasari herne? Him Parbat (2026-12-006)

**Question:** "Why didn't I get IPO shares, where do I check, and when does my money come back?"
**Angle:** it's maths, not luck; Not Allotted ≠ Rejected.

## Key facts

| Figure | Value | Source | As of |
|---|---|---|---|
| Him Parbat Hydropower IPO (general public) | 34,64,500 units at Rs 100, 4–9 Dec 2026, issue manager Citizens Capital | [ShareSansar existing issues](https://www.sharesansar.com/existing-issues); [ShareSansar IPO news](https://www.sharesansar.com/category/ipo-fpo-news) | 17 Dec 2026 |
| Oversubscription | 6.78× "so far" on the last day | ShareSansar, 9 Dec 2026 | 9 Dec 2026 |
| Foreign-employee quota allotted | 42,250 applicants × 10 units | [ShareSansar 2 Dec](https://www.sharesansar.com/newsdetail/him-parbat-hydropower-limited-concludes-ipo-allotment-for-nepalese-citizens-working-abroad-42250-lucky-applicants-receive-10-units-each-2026-12-02) | 2 Dec 2026 |
| Minimum allotment | 10 units per successful applicant, by lottery | ShareSansar allotment reports (e.g. Him Parbat foreign quota, Himalayan Power "minimum 10 units as per new guideline") | 2026 |
| General-public result date | not announced | [ShareHub](https://sharehubnepal.com/investment/upcoming-public-offerings/3840-ipo-general-public-him-parbat-hydropower-limited) | 17 Dec 2026 |
| [LOTS] | 34,64,500 ÷ 10 = 3,46,450 lots **if** the whole public portion goes in 10-unit lots | python; **confirm against the allotment notice** | – |
| [APPLICANTS], [N] | from the allotment notice ("X lucky applicants out of Y") | **fill on result day** | – |
| Where to check | CDSC IPO result site (company + BOID); Meroshare → My ASBA → Application Report | CDSC; ShareSansar result pages | confirm on result day |
| Blocked amount released when not allotted | ASBA: the amount is blocked, then released after allotment | ASBA procedure (C-ASBA guidelines) | general |

## Estimated or assumed
- The odds line "[N] ma 1" uses applicants ÷ allotted applicants from the notice, not the 6.78× unit figure (people can apply for more than 10 units, so units ≠ people).
- The rejection example "khata ma paisa nabhayeko" is the most common reason given in ShareSansar/Meroshare guides. **Open one guide Saturday morning and link it here**; if none confirms it, change the example to "CRN milena".

## Fact check

| Was | Problem | Now |
|---|---|---|
| "6.78 guna → 1 in 7 get it" | Units ≠ applicants | Odds come only from the allotment notice ([N]) |
| Second pass | 34,64,500 ÷ 10 = 3,46,450 ✓ | Placeholder until the notice |

## Needs client sign-off
- Posting on result day at whatever time the notice lands (may break the 7pm slot).

## v2 fact check (17 Dec 2026; nothing left to fill on result day)

**The real problem (replaces the invented "Bikash"):** people apply to every IPO and rarely get it, think more units help, and sometimes apply from two demat accounts. The script is evergreen; on result day only the first-frame sticker "HIM PARBAT RESULT AAYO" is added.

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 2 | IPO = first sale of shares to the public; apply on Meroshare; minimum 10 units | ✓ min 10, max 10,000 units (Him Parbat) | [ShareSansar 9 Dec 2026](https://www.sharesansar.com/newsdetail/last-day-to-apply-for-ipo-of-him-parbat-hydropower-issue-oversubscribed-by-678-times-so-far-2026-12-09); Onlinekhabar share-shikshya ch. "IPO bhaneko ke ho" |
| 3 | Him Parbat public issue 34,64,500 units; applied units more than 6× | ✓ 2,34,81,750 units = 6.78× at 9:15 am on the last day (CDSC data), so the final figure is ≥ 6.78× | ShareSansar 9 Dec 2026 |
| 4 | At most 3,46,450 people get 10 units | ✓ python 34,64,500 ÷ 10 = 3,46,450 (upper bound: every winner gets the minimum 10) | – |
| 5 | Lottery: list of eligible applicants → a number is drawn (0–9 ball) → every "skip number"-th applicant gets shares; skip = eligible applicants ÷ applicants the issue can serve at 10 units | ✓ | [Onlinekhabar share-shikshya: IPO allotment](https://www.onlinekhabar.com/share-shikshya-chapter/what-is-ipo-allotment-and-how-to-check-result-in-meroshare); [ASBA chapter](https://www.onlinekhabar.com/share-shikshya-chapter/what-is-asba-in-stock-market-how-does-it-work) (allotment per SEBON Securities Issue and Allotment Guideline 2074) |
| 1, 6 | More units don't raise the chance | ✓ follows directly from the method above: the list is of applicants, one place each, and each winner gets the 10-unit minimum. Applying for more only blocks more money | same |
| 7 | Same person, two demat accounts → all applications cancelled | ✓ "एक जना आवेदकको नै एकभन्दा बढी आवेदन परेको पाएको खण्डमा … सबै आवेदन रद्द" | Onlinekhabar ASBA chapter |
| 8 | iporesult.cdsc.com.np: company + demat (BOID) + captcha | ✓ | Onlinekhabar allotment chapter |
| 9 | Meroshare → My ASBA → Application Report → Status Alloted / Not Alloted; "Unverified" → ask your bank to verify | ✓ | same + ASBA chapter |
| 10 | Not allotted: blocked money released; allotted: debited and shares go to demat | ✓ "शेयर पाएको छैन भने खाताबाट रकम फुकुवा हुन्छ" | Onlinekhabar ASBA chapter |
| cut | "Rejected = no balance" example, [N]/[LOTS] placeholders, release timing in days | not needed; no general rule on days found | – |
