---
id: 2026-12-005-script
clientId: finshark
jobId: 2026-12-005
title: Sun ko anuman milyo? Scoreboard
status: draft
version: 3
createdAt: 2026-12-17
sources: research.md
---
# Sun ko anuman milyo? Weekly scoreboard (Price day, recurring)

Format: recurring gold scoreboard (Sahil 17 Dec: not a re-run of the formula video; the formula is only referenced) · Trigger: last time's posted guess vs FENEGOSIDA's actual rate · Hook: FACE · First-frame label: **ANUMAN vs ASLI** · Length: 155 words with placeholders (≈ 165 once the numbers are spoken) ≈ 67 s on paper (≈ 75–80 s recorded, incl. 2.2 s sign-off) · Slot: Tue 12 Jan 2027 7am (first), then every other week · Face mode: FACE hook / turn / ending · Caption search phrase: sun ko bhau aaja · Per-episode numbers ([ ]) are data, not open checks: they're computed with python from FENEGOSIDA, the NRB API and the scoreboard log the evening before posting, and only those lines are recorded that evening.

**v3 (17 Dec, to the 004 standard):** the hook works for a stranger (it says what the series is); premise line added (what the guess is and where it comes from); the stock "Ani sabai bhanda mahatwapurna kura" is gone; the did-you-know line is dated so it stays true; "-nuhos" voice.

Lines 1, 2, 7 and 8 stay word for word every episode, so they're recorded once (Sat 19 Dec) and reused. Lines 3–6 are re-recorded each time with the new numbers.

## Hooks

| | Spoken (FACE) | First-frame text | Levers |
|---|---|---|---|
| **A (recommended)** | Sun ko bhau maile pahilai anuman garchhu, ani galat bhaye pani yahi dekhauchhu. Yo patak kati farak paryo? | **ANUMAN vs ASLI** | Pattern break (honesty) + curiosity → answered at line 3 |
| B | Maile bhaneko Rs [X], FENEGOSIDA ko bhau aayo Rs [Y]. Kati milyo? | **Rs [X] vs Rs [Y]** | Specific numbers + curiosity (per episode) |
| C | Sun ko bhau aunu aghi nai anuman, ani pachhi hisab. Yo FinShark ko scoreboard ho. | **SCOREBOARD** | Series identity + curiosity |

Hooks rejected (v2, 17 Dec): "Pachhillo patak maile sun ko bhau anuman gareko thiye. Milyo ki milena, aaja hisab dinchhu." (a stranger doesn't know there was a guess; "aaja hisab dinchhu" is a promise line).

## Script (FACE = on camera · VOICE = audio only · [ ] = per-episode number, computed the evening before)

| # | Phase | Mode | Spoken line (bridge in bold) | On-screen text | Visual / transition |
|---|---|---|---|---|---|
| 1 | Hook | FACE | Sun ko bhau maile pahilai anuman garchhu, ani galat bhaye pani yahi dekhauchhu. Yo patak kati farak paryo? | ANUMAN vs ASLI | Face; a sealed guess card and a gold-coin orb (generic) bounce in on "anuman" and "dekhauchhu" → |
| 2 | Premise | VOICE | **Har dui hapta**, purano video ko formula le ek tola ko anuman garchhu: bidesh ko bhau, dollar rate ra kharcha. | formula: purano video ma · bidesh + dollar + kharcha | → the sealed card opens to three input chips; a "purano video" sticker (formula not re-explained) |
| 3 | Score | VOICE | **Yo patak** mero anuman thiyo Rs [X], FENEGOSIDA ko asli bhau aayo Rs [Y], arthat [Z] percent farak. | Rs [X] → Rs [Y] · [Z]% | Scoreboard: the guess card flips to the actual, gap marker |
| 4 | Score | VOICE | **Ahile samma** [N] patak ma ausat farak [AVG] percent chha. | [N] patak · ausat [AVG]% | Scoreboard table grows one row |
| 5 | Turn | FACE | **Tara bhau kina [badhyo/ghatyo] bhanda**, bidesh ma sun [A] percent [badhyo/ghatyo], dollar [B] percent [badhyo/ghatyo], tesaile Nepal ma [C] percent. | bidesh [A]% · dollar [B]% → Nepal [C]% | Cut to face on "Tara"; cut-in: two arrows add up to one |
| 6 | Did you know | VOICE | **Ani dherai lai thaha nabhayeko kura**, October dekhi December 17 samma dollar 154 bata 147 jharda, bidesh ko bhau usai rahe pani ek tola 12 hajar bhanda badhi sasto hunthyo. | $ 154 → 147 = tola −Rs 12,000+ | Back to graphics: dollar coin shrinks, the gold price drops (swap this line each episode for the current fact) |
| 7 | Next | VOICE | **Aba arko anuman**: ek tola Rs [ANUMAN]. | ANUMAN: Rs [ANUMAN] | A new guess card sealed with a date stamp |
| 8 | Caveat | VOICE | **Yo anuman matra ho**, chad-parba ma farak 3 percent samma pugeko chha. | anuman matra · max 3% (chad-parba) | Small caveat chip |
| 9 | Ending | FACE | Sun kinne yojana bhayeka aama-buwa ya sathi lai yo pathaunuhos. **Ani** comment ma tapai ko anuman lekhnuhos, arko patak milaunla. | Tapai ko anuman? | Face (the sealed card shrinks into the corner) → 2.2 s sign-off |

## Flow (one story, phase by phase)
1. **Hook**: "anuman garchhu, galat bhaye pani dekhauchhu. Kati farak paryo?" → **Premise** ("har dui hapta"): what the guess is and where it comes from.
2. Premise → **Score** ("yo patak"): guess vs actual → the running average.
3. Score → **Turn** ("tara bhau kina…"): which input moved the price, by how much.
4. Turn → **Did you know** ("ani dherai lai thaha nabhayeko kura"): one dated fact about the inputs → **Next** guess → **Caveat** → **Ending** (the viewer's own guess, checked next time).

## Learn check
1. How close a simple, public formula gets to the real price (this time's miss and the running average).
2. What moved the price this time: world gold or the dollar, and by how much each.
3. One input fact (first episode: the dollar fall from 12 Oct to 17 Dec alone made a tola Rs 12,000+ cheaper at a constant world price).

## Retention map
- 0–3 s: "kati farak paryo?" → answered at line 3 (≈ 12 s); the "why" (line 5) is the second open loop.
- Turn ≈ 25 s with the face; the new guess at ≈ 45 s keeps people to the end.

## Caption
Sun ko anuman milyo? 🪙 Anuman Rs [X], asli Rs [Y] ([Z]%). Yo patak bhau [badhyo/ghatyo] kinaki [driver]. Arko anuman: Rs [ANUMAN]. Tapai ko anuman? 👇 Anuman matra, educational only, not investment advice.
#GoldPriceNepal #SunKoBhau #FinShark #NepalFinance #FENEGOSIDA
Instagram cover: "Anuman vs asli"
