# Utai dirham, rate le Rs 4,040 farak · research

## Relaunch fact check · 19 December 2026

| Claim | Finding | Source |
|---|---|---|
| 42.06 → 40.04 NPR per AED; USD buying 154.48 → 147.05 | 17 Dec verified from government customs export. 12 Oct independently corroborated by a dated reproduction of NRB rates and the earlier studio NRB API check. The dated API did not open in this review. Use the dated reproduction with attribution if the archived NRB row is unavailable at capture. | [Oct rate reproduction](https://redvoicenepal.com/us-dollar-sells-at-rs-155-08-today/), [Dec government data](https://uat.nnsw.gov.np/trade/customs/rates/export?dov=17%2F12%2F2026&dov.operation=VALIDITY&format=pdf) |
| Dated comparison and exchange-rate mechanism | 2,000×42.06 = 84,120; 2,000×40.04 = 80,080; difference 4,040. UAE central bank confirms AED/USD peg. The NRB table says bank rates can differ. These are benchmark calculations without actual provider spreads and fees. Qatar/Saudi and any claim of a specific family's actual payout were cut. | [CBUAE](https://centralbank.ae/en/our-operations/monetary-policy-and-domestic-markets/domestic-market-operations/), [NRB forex](https://www.nrb.org.np/forex/) |

## Earlier draft research and decisions

# Research: Dirham/riyal sasto (2026-12-009)

**Question:** "Why does the same remittance bring fewer rupees home this month?"
**Angle:** the peg chain (Gulf currency → USD; NPR → INR) and the one thing the sender controls.

## Key facts (NRB API, buying rates)

| Figure | 12 Oct 2026 | 17 Dec 2026 | Source |
|---|---|---|---|
| USD | 154.48 / 155.08 | 147.05 / 147.65 | [NRB forex API](https://www.nrb.org.np/forex/) |
| AED | 42.06 | 40.04 | NRB |
| QAR | 42.42 | 40.33 | NRB |
| SAR | 41.12 | 39.19 | NRB |
| INR (per 100) | 160.00 / 160.15 | 160.00 / 160.15 | NRB (the 1.6 peg) |

| Derived | Value | Check |
|---|---|---|
| 2,000 AED | 84,120 → 80,080 = −4,040 (−4.80%) | python |
| 2,000 QAR | 84,840 → 80,660 = −4,180 | python |
| USD fall | −4.81% | python |
| Implied USD/INR | 96.55 → 91.91, so INR stronger by ≈ 5% | 154.48 ÷ 1.6, 147.05 ÷ 1.6 |

## Estimated or assumed
- AED, QAR and SAR are pegged to the US dollar (long-standing pegs). **Screenshot each central bank's page or a reliable reference for the B-roll before editing.**
- Remit companies' rates differ from NRB's reference rate (stated generally, no figure).
- All rates are **re-pulled on 7 Jan 2027** and every number in the script recomputed. Line 1 and lines 4–5 are ⚠.

## Fact check

| Was | Problem | Now |
|---|---|---|
| "Rastra Bank le rate saarchha" | The NPR/USD rate follows INR/USD via the peg | Line 10: "Nepal ko niyam le haina … India ko rupaiya … baliyo bhayo" |
| Second pass | All products and differences re-run ✓ | OK |

## v2 fact check (17 Dec 2026, primary source re-read; nothing to re-pull)

**The real problem (replaces "Ram dai"):** a Gulf worker sends the same amount and the family receives less, and the family may think less was sent. The script uses dated numbers (12 Oct → 17 Dec), so it stays true on the 8 Jan post date.

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 2 | 100 INR = 160 NPR | ✓ 160.00 / 160.15 on both dates | NRB forex API (`/api/forex/v1/rates`), re-read 17 Dec |
| 3 | AED, QAR, SAR are pegged to the dollar | ✓ NRB's own cross rates hold the pegs on both dates: USD/AED 3.6728 → 3.6726 (peg 3.6725), USD/QAR 3.642 → 3.646 (3.64), USD/SAR 3.757 → 3.752 (3.75) | NRB API (python); MEED / Capital.com peg tables |
| 4–5 | INR stronger vs USD → NPR stronger; USD 154.48 → 147.05 = −4.81% | ✓ implied USD/INR 96.55 → 91.91 | NRB API; python |
| 6 | 2,000 AED: 84,120 → 80,080 (−4,040); 2,000 QAR: 84,840 → 80,660 (−4,180) | ✓ python | NRB API buying rates |
| 9 | Remit companies' rate and fee can differ from NRB's reference rate | ✓ advice (NRB rates are indicative) | – |
| changed | "aaja" in the hook | replaced by "October bhanda December ma" (dated, no re-pull needed) | – |
