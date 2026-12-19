---
id: 2026-12-003-research
clientId: finshark
jobId: 2026-12-003
title: Insurance IPO premium research
status: final
version: 2
createdAt: 2026-12-15
sources: [sharesansar.com 10 Dec 2026, beemapost July 2026, nepsetrading]
---
# Research: Insurance IPO aba Rs 100 bhanda mahango?

**Central question:** can insurance companies now sell IPO shares above Rs 100, and what does that change for an
ordinary applicant? **Angle:** the "10 units = Rs 1,000" habit may fall short. Earlier work:
`~/reels/content/batch-2026-12/scripts/15_insurance_ipo_premium.md` (v1, checked 12–13 Dec).

## Key facts
| Figure | Value | Source | As of |
|---|---|---|---|
| Ordinance amends Insurance Act 2079, Sec. 45(5) | insurers may collect face value **or** the full SEBON-approved issue price | [ShareSansar 10 Dec 2026](https://www.sharesansar.com/newsdetail/government-amends-insurance-act-allows-insurance-companies-to-issue-shares-at-premium-2026-12-10) | re-read 15 Dec |
| Old rule | Sec. 45(5) required public issues at face value | same | re-read 15 Dec |
| Supreme Court | July 2026: Himalayan Re's premium IPO wasn't issued in line with the law; IPO not cancelled; no future premium issues contrary to the Act | [Beema Post](https://en.beemapost.com/2026/07/14144/); [Nepsetrading](https://nepsetrading.com/news/supreme-court-upholds-himalayan-re-ipo-bars-future-premium-issues-contrary-to-insurance-act) | 15 Dec |
| Ordinance date | published 10 Dec 2026 = Mangsir 24, 2083 → spoken "Mangsir ma" | ShareSansar | 15 Dec |
| Example | 10 units × Rs 150 = Rs 1,500 (labelled "udaharan"; no real IPO price) | python3 | 15 Dec |

Not said: the 15 % shareholding cap (cut for length), the section number (sources differ: 45(5) vs 45(1)), and any
named upcoming insurance IPO.

## Fact check
| Was (v1) | Problem | Now |
|---|---|---|
| "maanau premium 50 rupaiya bhayo bhane, … 1,500" | The maths was correct, but listeners had to add 100 + 50, and "50" can be heard as the price | "maanau SEBON le kitta ko 150 rupaiya pass garyo bhane, … 1,500" |
| "yo barsa Supreme Court le pani tyahi faisala garyo" | One report dates the bench decision April, another July; both are 2026 | Kept "yo barsa" |
| Second pass | 10 × 150 = 1,500 ✓; the ordinance article re-opened 15 Dec ✓ | OK |

Needs client sign-off: none. **⚠ On posting day:** check whether SEBON has issued a premium-pricing procedure, or
an insurer has filed a premium IPO (if so, add a dated hook naming it).

## Relaunch review · 19 December 2026

Delivered in the studio. The official Gazette index lists the finance ordinance in extraordinary issue 63, dated Mangsir 23 (9 December). The news report is dated December 10. Section 45(5) changes the permissible collection to face value or the per-share price approved under applicable law. December 15 reporting describes the SEBON pricing policy as a draft. Treat the Rs 150 × 10 = Rs 1,500 example as hypothetical and drop the link between premium and intrinsic value in a future script. Revisit on a named prospectus or operative pricing rule, with the then-current regulatory text checked. [Nepal Gazette index](https://dop.gov.np/category/530/) · [Ordinance summary](https://www.urpca.com.np/our-thinking/finance-ordinance-2083-insurance/) · [Draft policy reporting](https://eng.merolagani.com/NewsDetail.aspx?newsID=133582)
