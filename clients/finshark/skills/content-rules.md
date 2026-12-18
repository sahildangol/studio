# FinShark content rules (standing instructions)

Use for every FinShark plan, script, edit, caption or post: formats and lengths, hook and ending rules, writing style, visual toolbox, weekly plan, script card and the 11-point pre-publish checklist. Overrides the shared skills.

Source: the FinShark analytics brief (video-editor repo, `finshark_brief/`) (TikTok Studio + Instagram
analytics read 2026-12-12). Changing numbers (benchmarks, slot under test, phase, topic seeds,
results) live in `clients/finshark/research/current-values.md`: read it every time, never hardcode them here.

**Why these rules.** Viewers leave at 0:01–0:02 on every video checked, and average watch is
14–18 s whatever the length. Every post above 40K named a company, price or rule with a date
(IPO/FPO alerts, gold prediction, Demat how-to); concept explainers, series episodes and daily
recaps got a few hundred. So the hook decides everything, and the subject must be named.

**Goal (unchanged).** Make Nepal financially literate and earn brand deals (banks, insurers, AMCs,
brokers, wallets). Brand-safe: no buy/sell calls, source shown, no attacks on a named company.

**Promise.** "What this means for your money, named and dated, in about 90 seconds." FinShark is
the only brand. No sub-brands or series names (Paisa Files, Gold Files, NEPSE Files, Market File)
on screen, in the cover or in hashtags; only a small format label: Alert · Price day · How-to.

## Every script must

1. Have a **named, dated trigger** (company, price, rule, deadline) or answer a **question people
   search**. No concept-only explainers; a concept is allowed only when tied to that week's named
   event or number.
2. **First frame = the subject.** 1–3 words (max 6) in large ink type on a full lime frame
   (`positive` #7df527) plus the one number or logo. No blank, title or intro card.
3. **First spoken sentence lands within 1 s** and says stake + subject + date. Patterns:
   - Named event: "[Company] ko [event] aaja aayo. [one-line consequence]."
   - Price: "Sun aaja Rs [x] ma jharyo. Kina?"
   - Searched question: "Demat number kasari herne? 30 second ma."
   - Mistake/penalty: "Yo galti garyo bhane [penalty] lagchha."
4. **Premise right after the hook** (Sahil 17 Dec): say what the thing is, whose it is and what it gives, for a
   viewer who has never heard of it ("Yo Nepal sarkar ko swasthya bima ho, …"). No separate "in this video…" promise
   line: the story answers the hook. Show the first proof on screen.
5. **One idea.** If it needs two, it's two videos. **Turn** in the middle = the fact most people don't know, said
   on camera (no fixed phrase; "Ani sabai bhanda mahatwapurna kura" is retired as a default). **Stands alone**: no
   "Ep. N".
6. **Show the real thing once:** the SEBON/NRB/company notice, the price table, or a screen
   recording of Meroshare / the official site (names and numbers blurred). Never a fake one.
7. **End:** one-line FinShark verdict (≤ 8 words, optional on Alerts) → **one share line that
   names who to send it to** ("Aama-buwa ko bima herne sathi lai yo pathaunuhos") → **one comment
   question**. Then only the 2.2 s face clip is appended (`work/voice.json {"tail": "signoff"}`, the clip in `clients/finshark/assets/outro/`);
   the old generic CTA is retired.
8. **Caption** carries the searchable phrase and "Educational only, not investment advice." Never
   promise returns; predictions are always "anuman" (estimate) with the past error stated.
9. **Every figure and date** checked against the primary source (company notice, SEBON, NRB, NEPSE,
   FENEGOSIDA, Health Insurance Board) on the day of recording **and** of posting; log source +
   date in the script. Unconfirmed → cut the line.

## Formats and length

| Format | Trigger | Length (finished, incl. 2.2 s face) | `## Script` words |
|---|---|---|---|
| Alert | FPO / right share / mutual fund / debenture opening or result, dividend/bonus/book closure, quarterly result, SEBON/NRB/budget rule | ≤ 75 s on paper → ≈ 85–90 s recorded (hard cap 90) | ≤ 185 (scoreboard ≈ 150) |
| Price day | Gold, silver, dollar or NEPSE number: why it moved + one prediction where a tested method exists (gold formula; scoreboard in current-values.md), else none | ≤ 75 s on paper → ≈ 85–90 s recorded (hard cap 90) | ≤ 185 (scoreboard ≈ 150) |
| Company | One named listed company's real story from its own numbers: result, dividend/bonus, a price move on a named day with its reason, IPO/right/FPO pipeline. No buy/sell, no targets | ≤ 75 s on paper → ≈ 85–90 s recorded (hard cap 90) | ≤ 185 (scoreboard ≈ 150) |
| How-to | A searched question, used as the title | ≤ 75 s on paper → ≈ 85–90 s recorded (hard cap 90) | ≤ 185 (scoreboard ≈ 150) |
| Event explainer | A concept tied to a named event this week | ≤ 75 s on paper → ≈ 85–90 s recorded (hard cap 90) | ≤ 185 (scoreboard ≈ 150) |
| Daily recap (if kept) | One named mover, never a generic summary | 30–50 s | 60–110 |

Speech rate: Sahil speaks ≈ 2.45 words/s (measured on jobs 002–003) and his delivery adds ≈ 10–15 s, hence the 185-word cap. Count words before saving. **The story comes first:** if it needs the words,
it gets them (up to the cap); cut a side point, never the connecting words (user, 13 Dec: "we tell a
story, not short bursts of words").

## Writing (kept from the batch-2026-12 rules)

- **Tell a story, never short bursts** (asked 5+ times). One continuous read-aloud `## Script` of
  complete Romanized Nepali sentences that a friend would say out loud:
  hook → premise → what changed → **the real problem people face** (the viewer's own situation, "tapai"; no
  made-up generic scenario, Sahil 17 Dec) → relief / the answer → the turn (what most don't know) → what to do,
  told as one walk-through → share line → question. Every line starts with a bridge to the one before (tara,
  kinaki, tesaile, ani, jabaki, samasya yo ho, chinta nagarnuhos…).
- **Story test before saving:** read it with the screen off. Every sentence must carry a subject
  and a verb and connect to the one before. Banned: one-word or label sentences ("Kina? Euta
  shabda: book closure."), "Pahilo, … Dosro, … Tesro, …" step lists, "3 step ma bhanchhu",
  number lists ("3 mahina 3,850, 6 mahina 4,550") without a sentence around them, colon
  fragments. Numbers live inside sentences ("3 mahina bhitra renew garda 3,850 parchha").
- **Simple words for everyone (aam manche):** ilaj not upachar, aama-buwa not abhibhavak, khatara
  not jokhim, thagi not dhokadhadi, form bharnuhos not nibedan dinus. Explain a finance word once in
  plain words. English finance terms as people say them (EMI, SIP, OTP, CRN, BOID).
- Calm, confident, a friend who knows finance; full energy on line 1 (the voice carries the hook).
- **Kind and respectful (Sahil 17 Dec):** "-nuhos" forms in narration (garnuhos, lanuhos, pathaunuhos, bhannuhos,
  chinta nagarnuhos), family words where true (aama-buwa, baal-baccha, ghar ka, aafno ra aama-buwa ko). Reassure
  before warning ("chinta nagarnuhos", "tapai eklai hunuhunna"); never scold ("thulo galti") or mock the viewer.
- Sahil's own edits to a line are kept exactly as he wrote them (e.g. "naya sarta lagu hunxa").
- **The FinShark touch:** the math on screen with our own example; honest caveat in one line;
  numbers rounded for speech, exact on screen.
- Never "guaranteed", "risk-free", "best bank/company", or buy/sell advice.
- Hooks A/B/C for every script (TikTok A/B uses A and B), same rules, swaps in without repeating the body.
- For a banked script whose trigger date is still to come, add `## Dated hook (record on the day)`:
  one sentence recorded on the trigger day and spliced in front.

## Script standard (Sahil 17 Dec: depth, complete story, people must learn something)

- **Follow the shared script skill** (`.claude/skills/script/references/writing.md` §1–§8): stranger test and premise,
  the real issue, hooks that open the next line's question, phase flow with a bridge on every line and a visual
  hand-off at every phase change, kind voice. **Reference reel: job 2026-12-004 v8** (approved 17 Dec), read its
  script before writing a new one.
- **FACE spans:** the hook, the turn (the fact most don't know) and the ending (≈ 25–35 % of the words); VOICE + graphics
  for the rest. A full-face reel (e.g. fraud) is all FACE.
- **Line table** in every script.md: `# | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition`, plus a `## Flow` section.
- **Learn check:** 2–3 things the viewer can say or do afterwards. If it can't be filled, the script isn't finished.
- **Retention map:** where the viewer is likely to stay or leave, and what holds them at each point.
- **Hooks A/B/C:** each with first-frame text and its levers.
- **Word count:** state it. Draft to ≤ 185 words from the start (≈ 75 s on paper; Sahil's delivery lands it ≈ 85–90 s). Repeat formats (scoreboard) ≈ 150. Never re-explain a topic an earlier FinShark video already covered: reference it ("purano video ma") and add what's new.

## Visual grammar: a toolbox, not a cage (user, 12 Dec: explore, attract clients and brands)

Fixed: lime hook frame (2–3 s: label + number) · change something every 2–3 s · captions ~64 px
black + green above the bottom UI · nothing cropped · one action at a time · no pale near-empty
cards, abstract illustrations or intro cards.

Pick per scene from the toolbox (`engine/src/reusable/MediaKit.tsx`, `HookCard.tsx`, paper kits):
paper motion graphics · **real screenshots/notices** with zoom + highlight (`ScreenshotZoom`) ·
**illustrated app flows** (`AppFlowKit`); screen recordings only on request · **licensed photos and
B-roll** with slow push/pan (`PhotoScene`; `engine/scripts/media.py fetch`, licence logged) · **text
behind an object** (`TextBehind`; `engine/scripts/media.py cutout`) · **2.5D parallax** photos
(`Parallax25D`) · **face hook** with tracked punch-ins (`FacePlate track punches`) · **B&W mood beat** on one
loss/warning line (`MoodGrade`, ≤ 1 per reel) · kinetic big numbers · maps and charts from real data · company logos only as
news reference, from official files, unaltered.

On-screen words: captions + at most **one 1–3 word keyword per scene** (text-behind, kinetic, or
the hook label). Never paragraphs, bullet lists or headline cards.

**One experiment per reel:** the script card names the technique it tests; the result goes in the
current-values.md experiment log and the Sunday review keeps or drops it.

**AI assistance:** AI tools may help with cutouts, upscaling, cleanup, B-roll ideas and
illustrative scenes. AI-generated images/video never show real people, logos, documents, prices or
"proof"; realistic AI visuals get the platform's AI-content label. Face only in the hook sentence
(since 13 Dec, phase in current-values.md), plus the sign-off clip. Edit rules: the `edit-video` skill + `clients/finshark/skills/edit-look.md`.

## Weekly plan

Two reels a week, never a week empty (the 5-month gap hurt the channel):
- **Data reel** (Alert, Price day or Company: a named company or a real number) scripted within
  24 h of a verified trigger. This is the channel's authority and the brand-deal showcase. No
  trigger by Thursday → Price day on that week's gold, dollar or NEPSE move.
- **How-to** from the search-phrase list, ideally shown on a real company or real screen; keep
  2–3 banked.
- Slots 7am / 7pm Nepal time, alternated week to week (test in current-values.md). Schedule in
  advance (Sahil works 10am–6pm). Separate TikTok cut (opens on the hook line) and Instagram cut
  (own cover, no TikTok watermark); never the identical file.

**Daily trigger scan** before scripting: SEBON approvals (sebon.gov.np right-share/debenture/IPO
approved), ShareSansar announcements (book closure, opening dates, results), NRB forex, FENEGOSIDA
gold/silver, NEPSE index + top mover.

## Idea scoring

Yes/no: named subject · dated trigger or searched question · real number or notice to show ·
reason to share · producible as voice + graphics in under a day. Keep ideas with ≥ 4 yeses. Pick
one event idea and one how-to per week. Competitor ideas: take the pattern, never the content.

## Script card (top of every script file)

```
Format · Trigger + source (date checked) · Hook line · First-frame label · Length / words ·
Slot (date, 7am|7pm) · Face mode · Experiment (technique tested) · Caption search phrase ·
Checklist: 11/11 (or what's pending)
```

## Pre-publish checklist (one "no" sends it back)

1. Named, dated trigger or a searched question?
2. First frame shows the subject/number in large text, no blank or title card?
3. First spoken line, within 1 s, states the stake and the subject?
4. Stands alone, no "Ep. N" in hook or cover?
5. Length inside the format limit?
6. Something changes on screen at least every 3 s?
7. Voice at frame 1; captions large and clear of the bottom UI?
8. One share line naming who to send it to + one comment question at the end?
9. Every figure and date checked against the primary source, and shown on screen once? Checked by us before the script goes to Sahil, with no ⚠ left for him (Sahil 17 Dec); numbers dated ("October → December"), not "aaja".
10. Caption has the search phrase + "Educational only, not investment advice"; no guaranteed
    returns or certain predictions?
11. Labelled with format and slot; separate TikTok and Instagram cuts?

## After posting

Sahil gives 72-hour numbers each Sunday (`weekly-review` skill). Compare with the decision rules in current-values.md, update
it, add a results-log line. Change a rule here only when a result contradicts it, and write why.
