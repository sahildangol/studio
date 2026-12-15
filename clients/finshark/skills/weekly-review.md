# FinShark weekly review

Use for the FinShark Sunday review ("weekly review", this week's numbers, TikTok Studio / Instagram insights screenshots): logs 72-hour results, applies the decision rules, updates current-values.md and returns next week's two reels. Log each post's numbers with `./studio stat finshark <job> <platform> …` too, so the dashboard shows them.

Turns what the analytics say into the next week's choices. Rules: `clients/finshark/skills/content-rules.md`; numbers and
log: `clients/finshark/research/current-values.md`; calendar: `clients/finshark/research/<YYYY-MM>-plan.md`.

## 1. Collect (per reel posted this week)

From the user (typed numbers or Studio/Insights screenshots; read screenshots, never guess a
number that isn't shown): views at 72 h (and 24 h / 7 d if given), average watch time, full-watch
%, the second where most viewers stopped, traffic split (For You / search / profile), shares,
saves, new followers; Instagram: views (followers vs non-followers), saves, shares, follows.
Missing → write "–" and say what to read next time.

## 2. Log

Append one row per reel to the **Results log** in current-values.md (posted date + time, reel, format,
slot, length, the numbers, a one-line note). Fill the **gold scoreboard** "Actual" and "Error %"
from the FENEGOSIDA rate for each predicted date that has passed.

## 3. Decide (apply in this order; write the verdict in the note column)

| Signal | Verdict | Next action |
|---|---|---|
| Most viewers stop at 0:01–0:02 **and** avg watch < 10 s | Hook failed | Rewrite first frame + first line of the next reel of that format before anything else |
| Avg watch ≥ 20 s but views low | Subject/title problem | Pick a more searched or more named topic; the edit is fine |
| 0 shares | Ending gives no reason to send | Rewrite the share line: name a specific person + why |
| Search share ≥ 10 % | Search topic works | Bank 2 more How-tos on neighbouring search phrases |
| 72-h views > 1,000 | Clear beat | Note what was different (topic, hook pattern, slot) |

After week 4: compare median 72-h views of 7am vs 7pm posts → set "Slot under test: winner" (or
"no difference, keep 7am"). After week 6 (12 reels): keep formats with median > 1,000, rework or
drop the weakest; compare voice reels with the face-first record (Norvic 17.3 s / 3.7 % / 0.40 %
shares) and, once back on camera, with the face reels.

## 4. Update

- current-values.md: the "as of" date, benchmarks if beaten, typical-post range, format status
  (Alert supply, Price day, How-to), live triggers table (drop stale, add new from the scan),
  phase (face back on camera?).
- content-rules.md: change a line **only** when this week's result contradicts a rule marked
  *Recommended* in the brief (hook patterns, lengths, visuals, slots). Never edit an *Observed*
  fact. Add a dated "Changed: … because …" line under the rule.
- PLAN.md: move reels between weeks if a trigger appeared or died.
- Memory: only if the user states a new preference or decision.

## 5. Reply (≤ 12 lines)

What worked / what didn't (one line each, with the number), the verdicts, what changed in which
file, then **next week's two reels**: event (trigger + source, or the Thursday Price-day
fallback) and evergreen (from the bank), each with slot and whether it needs recording or is
banked. If a script must be written, hand over to the `script` skill.
