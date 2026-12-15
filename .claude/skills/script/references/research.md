# Research and verification

Research is evidence-based. Keep facts, estimates and assumptions clearly apart, and never claim something is
verified when it isn't.

## Source priority
1. Official sources: for Nepal, NRB, SEBON, NEPSE, NSO, IRD, the Finance Act, government publications; globally,
   IMF, World Bank, ADB. Other industries: the regulator and official bodies for that field.
2. Company disclosures, annual reports, original research.
3. Reputable publications and news organisations.
4. Expert commentary, for context only.

## Mandatory checks
- Verify important statistics, dates and claims against the original source. Cross-check them with at least one
  independent credible source.
- Open and read the sources; never rely on search snippets. When WebFetch saves a PDF (NRB, SEBON and IRD reports
  usually are), open the saved path with the **Read tool** and its `pages` parameter (e.g. `pages: "1-5"`). Don't use
  shell tools like pdftotext. Always look for the newest report (NRB publishes monthly) before you settle for an older figure.
- Check data periods, units, currencies and publication dates. For changing topics, use the latest data and write
  the as-of date.
- Re-run every calculation yourself (python3). Round for speech, exact on screen.
- Never fabricate figures, quotes, sources or findings. When evidence isn't available, say so.
- Give a direct link with every finding.

## Fact policy
- Illustrative maths says so on screen (e.g. "7% maanera" = assuming 7%).
- A number that changes daily (a price, a result) is checked again on the shoot day and kept out of pre-recorded hooks.
- When a fact can't be confirmed before recording, cut the line. Don't soften it into a guess.
- Words like "most" or "always" need a source. Otherwise rephrase them.
- Log every correction in the job's `## Fact check` section (was | problem | now). That way the next writer sees why.

## Common traps (from past fact-checks)
- A total mistaken for a part (all online-scam complaints presented as one call type).
- A ratio described as a share ("equals 33% of GDP" is not "a third of the economy").
- Comparisons where the inputs differ (two SIPs compared without saying one paid in more).
- Policy changes left out that make the headline number misleading. Always search for "changes in <year>".
- Dates that outlets report differently. Use the official notice date, or write the month only.
