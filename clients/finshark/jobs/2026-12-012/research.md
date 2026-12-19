# Bholi sun kati? Formula ko anuman (Price day) · research

> **Current script:** see `input/script.md` (19 Dec refactor). Its fact check is the `## Fact check · 19 Dec refactor` table at the end of this file; the production notes below still apply where they don't conflict with it.


## Production fact check · 19 Dec 2026

The [FinShark test log](../../research/current-values.md) gives Rs 251,415. The [13 Dec rate report](https://www.sharesansar.com/index.php/newsdetail/gold-and-silver-price-rises-check-todays-updated-rate-2026-12-13) attributes Rs 252,700 per tola to FENEGOSIDA. Check the [federation history](https://www.fenegosida.org/) at capture. Gap = 252,700 − 251,415 = 1,285, equivalent to 0.5085% of actual. Double the weight gives Rs 2,570. This tests the arithmetic against one stored estimate. The private inputs have no independent timestamp. Avoid the old 0.77% average and any certainty about tomorrow.

The main take is now the live estimate (script v2): the writer fills and timestamps the inputs on Mon 18 Jan; that post is the first public score for job 005. The 13 Dec private check (Rs 1,285, 0.51%) is said only as the honest caveat, never as a public score.

## Live estimate (main take)

The prior episode in `~/reels/projects/video_006/input/script.md` used USD per troy ounce × 0.375 × NRB USD buy × 1.218. The last multiplier is a fitted assumption. The original script reports a backtest without the full dataset here. The new spoken comparison uses one documented private result. The live estimate is the main take (script v2).

On 24 Dec, confirm the next Nepal publication date. Save a screenshot and timestamp for a fresh USD gold quote, the [NRB USD buy rate](https://www.nrb.org.np/forex/) with its own date, and the [federation’s](https://www.fenegosida.org/) most recent fine-gold rate per tola. Calculate in full precision and round the model result to whole rupees. London has no afternoon auction on 24 Dec and no benchmark on 25 Dec, so use an explicitly timed available quote and avoid presenting a previous fixing as current. If inputs are stale, the method has changed or the Nepal date is uncertain, use the historical script as written. [LBMA calendar](https://www.lbma.org.uk/articles/market-and-lbma-price-auction-closing-times-2026)

Only a publicly timestamped forward estimate can start 005. Save the post URL, time, target date, model result and eventual official result in the [scoreboard](../../research/current-values.md).


## Fact check · 19 Dec refactor (script v-latest)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 4 | 1 tola = 0.375 troy oz | ✓ 11.6638 ÷ 31.1035 = 0.37500 (python) | 17 Dec check |
| 3–4 | Formula USD/oz × 0.375 × NRB USD buy × 1.218; 1.218 said only as 'bhansar sahit ko kharcha' | ✓ FinShark's own method (video_006); never called a tax rate | ~/reels/projects/video_006 |
| 5 | 13 Dec check: estimate 2,51,415 vs FENEGOSIDA 2,52,700 → Rs 1,285 (0.51%) | ✓ 252,700 − 251,415 = 1,285; 1,285 ÷ 252,700 = 0.508% (python) | current-values.md; ShareSansar 13 Dec rate report |
| [ ] | [ANUMAN], [DATE], [USD], [RATE], [TARGET_DATE], [TIMESTAMP] | writer fills Mon 18 Jan 8pm from FENEGOSIDA, NRB forex API, spot gold; log inputs + timestamp here for the 005 scoreboard | — |

## Fact check · v3 funnel (19 Dec)

| Line | Claim | Verdict | Source |
|---|---|---|---|
| 2 | FENEGOSIDA sets the daily rate; it follows the world price | ✓ unchanged from v2 | v2 check (fenegosida.org) |
| 3 | Formula inputs: world USD/oz, NRB dollar rate, cost incl. customs; 1 tola = 0.375 oz (on screen) | ✓ unchanged; numbers filled Mon 18 Jan 8pm as before | v2 check |
| 4 | 13 Dec check missed by Rs 1,285 (≈ 0.5%) | ✓ unchanged | v2 scoreboard row |
| 5 | The shop adds jyala (making charge) on top of the rate | ✓ same claim as v2 line 6 ("jyala ra suddhata chhuttai sodhnuhos"); no figure given | v2 check |
| cut | Spoken [USD_SPOKEN], [RATE_SPOKEN] (on screen only now) | – | – |
