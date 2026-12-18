# Writing the script

Defaults. The client's `voice.md`, `system.md` and `skills/` override any of this.
Rules marked **(Sahil 17 Dec)** came from a line-by-line review of an approved reel. They apply to every client.

## 1. Write for a stranger who scrolled in (Sahil 17 Dec)
Assume the viewer knows nothing: not the scheme, not the term, not why it matters today.
- **Name the thing in plain words** the first time ("sarkari swasthya bima", not "bima"; "Rastra Bank ko dollar
  rate", not "rate").
- **Set the premise right after the hook:** what this is, whose it is, what it gives. Many viewers don't know
  the basic thing exists (that the government runs health insurance, that an IPO can be applied for from a phone).
  Only then the rule, the change or the problem. Once the premise is set, the story can build on it.
- **Cold-read test:** read only the spoken lines aloud as a stranger. After every line ask "ani?" The next line must
  answer it. If any line needs a fact the viewer wasn't given, add the premise or cut the line.

## 2. The real issue, not a made-up one (Sahil 17 Dec)
- Research who the news actually affects and **what goes wrong for them in real life** (e.g. the rule needs an ID
  card, and most people's card hasn't arrived). Build the script on that problem and its real fix.
- **No invented, generic scenarios** ("Maanau X ko chhora ko number thiyena"). People don't relate to them. Use the
  viewer's own situation ("tapai") or a real, typical case with real numbers. A named character is allowed only when
  the situation is the common real one and a person makes it clearer (e.g. one remittance sender's monthly amount).
- The **turn** in the middle is the fact most people don't know (a deadline, a second-visit rule, a hidden cost),
  not a stock phrase.

## 3. Hook (first 3–5 s)
About 15 words (up to ~20 if the client picks it), 1–2 sentences, at least two levers:

| Lever | Example |
|---|---|
| A surprising value most people don't know | "3,500 tirda pura pariwar ko 1 lakh samma ko ilaj, sarkar le dinchha." |
| A specific number | "Byaj matrai 99 lakh." |
| A loss or threat to the viewer, with a date | "Poush 1 dekhi naya sart lagu hunchha." |
| A curiosity gap, answered later | "Card chahidaina, yo euta kura chahinchha." |
| The viewer's own situation | "Mahina ko 20 gate, account ma 0." |
| A pattern break or contradiction | "EMI ghatyo, tara bank khusi bhayo." |

- **It must make sense with zero context** (see 1) and start from something true for most viewers.
- **Its last words open the question the next line answers.** "…tara naya sart lagyo." → "Naya sart chai, …".
- **Banned endings that promise nothing:** "Yo thaha paunus", "hernus", "Kasari, hernus", "yo video ma sabai",
  "aaja bhanchhu". **No separate "in this video I'll tell you…" line**: the story itself answers the hook.
- Write **A (recommended), B and C with different levers**. When the client rejects a hook, keep it under
  "Hooks rejected" with the reason, so the lesson isn't lost.
- The hook's number appears on screen on the word where it's spoken. No clickbait the video doesn't pay off.

## 4. Flow: one story, no jumps (Sahil 17 Dec)
**Phases** (adapt the names to the topic, keep the order logic):
Hook → **Premise** (what it is) → **What changed / the rule** → **The real problem** → **Relief / the answer** →
**Turn** (what most don't know) → **What to do** → **Ending** (share line + comment question).
For a price or market topic: Hook → Premise → What moved → Why (mechanism, one worked example) → What it means for
the viewer → What to do → Ending.

- **Every line picks up the line before it.** Start it with a bridge: *tara, kinaki, tesaile, ani, jabaki,
  yasari, tyo …, yasma …, naya sart chai …, samasya yo ho, chinta nagarnuhos, … chai*. Bold the bridge in the table.
- **Each phase ends on a question or tension; the next phase answers it.** The hook's open question
  ("naya sart?") is answered by the rule line ("Naya sart chai…").
- **Never the same phrase twice** in one script ("dherai lai thaha chhaina" once only). No canned re-hook phrase
  used in every reel.
- **Steps are the story's ending, not a list.** Never "Pahilo… Dosro… Tesro…". Numbers live inside sentences.
- **Visual hand-off at every phase change**, written in the Visual column: a match cut on an object from the line
  before (the card orb from the hook becomes the card in the family's hands), or a hard cut on the bridge word
  ("Tara" → face).

## 5. Voice: kind, respectful, family (Sahil 17 Dec)
- Talk like a kind elder sibling who knows the subject. **Reassure before you warn** ("Chinta nagarnuhos, …"; "Tapai
  eklai hunuhunna"). **Never scold or mock the viewer** (no "yahi thulo galti ho", no "pachhi garaula ni" jokes).
- For Romanized Nepali clients: **respectful "-nuhos" forms** in narration (garnuhos, lanuhos, pathaunuhos,
  bhannuhos, chinta nagarnuhos), not the flat "-nus". **Family words where they're true**: aama-buwa, baal-baccha,
  ghar ka, aafno ra aama-buwa ko. The share line names the real person ("Aama-buwa ko bima herne sathi lai
  pathaunuhos"). These small words make a big difference to how warm the reel feels.
- Natural, conversational language; English terms where people actually use them (EMI, OTP, IPO). Short sentences,
  one idea each. Explain a term in 3–4 plain words the first time. Calm, never hype or fear.
- **When the client edits a line, keep their wording exactly** (spelling included). They know their voice.

## 6. Completeness inside the cap
Cover the whole chain the viewer needs (what it is → what changed → why it matters to them → what to do), and the
narration must make sense without the visuals. To fit the length, **move details to on-screen text first** (sources,
exemptions, secondary numbers), then cut side points. Never cut a bridge or a link in the chain. A second topic
(e.g. the renewal steps) becomes its own reel.

## 7. Length and timing
- **Time against the client's real pace**, not a guess: from a past job, words in `work/words.json` ÷ speech
  seconds, and compare the finished `output/final.mp4` length with the word count to see how much the client's
  delivery adds. Set the word cap so the *recorded* reel lands inside the client's limit. With no recordings yet,
  assume 2.4 words/s and add ~10% for delivery.
- Count words with python3 (bridge words count). State the count and the on-paper seconds in the script card.

## 8. Don't repeat the back catalogue (Sahil 17 Dec)
Before writing, grep the client's earlier scripts and posts for the topic. If a past video already explained it
(a formula, a mechanism), **reference it** ("purano video ma…") and spend the words on what's new.

## 9. Packaging
- Cover: the question or number in big text, at most 6 words, a different colour from the last post.
- Post caption: hook line, 2 lines of value, the comment question, 3–5 hashtags, spell-checked. If the music or a
  photo is CC BY, the last line is the credit (`Music: Kevin MacLeod "<Track>" (incompetech.com), CC BY 4.0`); the
  `post` skill adds it once the track is known.
- Ending: the share line naming who to send it to + one comment question the viewer can answer from their own life,
  unless the client has a fixed outro.

## 10. Compliance and fact check (finance and health default)
- Educational only. No buy/sell calls, price targets, "guaranteed", "risk-free" or "best bank". Facts, estimates and
  speculation kept apart. "Education, not advice" on screen or in the caption. No attacks on a named company.
- **Every number, rule and phone number is checked on the primary source** (the regulator's or board's own site or
  notice) before recording; hotlines especially, since numbers get mixed up between agencies. Anything not confirmed
  comes out, **on-screen text included**. Log each check in `research.md` (line | claim | verdict | source).
- **Finish the checks yourself; never hand them to the client (Sahil 17 Dec).** No "confirm Saturday", no "test it
  before shooting", no ⚠ left in a script sent for approval. Open the notice itself (scanned PDFs can be read as
  images), read the live form or page (e.g. the field labels in a portal's page source), pull the rate from the
  official API. If something truly can't be confirmed, cut it or say it as advice, not as a fact.
- **Date the numbers instead of "aaja"** ("October bhanda December ma", "12 Oct → 17 Dec") so the script stays true on
  the posting day and nothing has to be re-pulled. Per-episode data in a recurring format is filled by the writer the
  evening before, never left to the client.
- **Check the story is still the current one:** search the last month's news for how the problem actually happens now
  (e.g. the scam moved from "tell me the OTP" to a WhatsApp KYC video call with screen share).

## Output (script.md)
1. Front matter, then a one-line script card: format, trigger, hook mode, first-frame text, length (words, seconds
   on paper, expected recorded), slot, search phrase, open ⚠ items.
2. A short **Voice** note if the client has voice rules.
3. `## Hooks`: table `| | Spoken (FACE) | First-frame text | Levers |` with A (recommended), B, C, then
   "Hooks rejected" (if any) with reasons.
4. `## Script`: table `| # | Phase | Mode | Spoken line | On-screen text | Visual / transition |`. Mode = FACE (on
   camera) or VOICE (audio only), ⚠ where a fact must be re-checked. The bridge word in each spoken line is bold.
5. `## Flow`: one line per phase change: what the phase ends on → how the next one answers it.
6. `## Learn check`: 2–3 things the viewer can say or do afterwards. If it can't be filled, the script isn't finished.
7. `## Retention map`: the open loop at 0–3 s, where it's answered, the turn, where the face returns.
8. `## Caption` with hashtags and the cover text.

## Final checklist
- [ ] Cold-read test passed: a stranger understands every line; the premise comes right after the hook
- [ ] The script is built on the real problem people face, with no invented generic scenario
- [ ] The hook works with zero context, has two levers, and its last words open the question line 2 answers; no
      filler ending; A/B/C written
- [ ] Every line starts with a bridge to the line before; each phase ends on a question the next one answers; no
      phrase repeated; steps are told, not listed
- [ ] Every phase change has a visual hand-off in the Visual column
- [ ] Kind, respectful voice ("-nuhos", family words for Nepali clients); reassures before warning; never scolds
- [ ] Nothing re-explains an earlier video of the client's; it's referenced instead
- [ ] Word count at the client's measured pace lands inside their length limit
- [ ] Every number, rule and phone number confirmed on the primary source and logged; unconfirmed items cut,
      including from on-screen text; calculations re-run
- [ ] Learn check filled; every line tagged FACE or VOICE
- [ ] Compliance and the client's off-limits rules respected
