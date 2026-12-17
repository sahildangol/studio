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
