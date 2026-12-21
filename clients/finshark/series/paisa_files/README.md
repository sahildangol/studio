> **RETIRED 19 Dec 2026:** the `paisa_files` scaffold is gone (its `{"tail": "signoff"}` sign-off and series name
> no longer fit: reels end on the comment question). Start how-to reels from the client template; story objects live in
> `../story_kit` and `../share_app`. Kept for reference only. The engine `BudgetKit` parts below are still usable.

# How-to / personal-finance reels (formerly "Paisa Files"; rules for this kit only)

**Since 2026-12-12 the "Paisa Files" name is never shown** (no series names on screen, cover or
hashtags; `content/RULES.md`). This folder keeps the scaffold (`--series paisa_files`) and story
kit for How-to and personal-finance Alerts: lime hook card on frame 1, paper body, real proof,
≤ 90 s, script ends with its own share line + comment question.

Voice-only Romanized Nepali reels from `content/batch-2026-12/scripts/`. First episode: video_018
(four accounts, 64 views: the lesson behind the new rules). Scaffold: `reel.py new NNN --series
paisa_files` (copies `voice.json` `{"tail": "signoff"}` + `audio.json`). Shared kit: `src/reusable/BudgetKit.tsx`
(MoneyJar, PhoneBalance, TearCalendar, CoinFlight, IconBadge, StrikeX, Gear).

- **Ending:** the script ends with verdict → named share line → comment question; the `signoff`
  tail appends only the 2.2 s face clip. The generic CTA (`outro` tail) is retired.
- **Hook:** lime card with the label + number on frame 1 (skill "Hook"), then an everyday money moment the viewer has lived. video_018: phone + salary SMS alone →
  "Mahina ko 20" calendar → "gate aaudai" spending flies out → "zero" sad face + moth.
- **Story object:** one money object carries the whole reel (jars, wallet, phone balance) and
  changes with the voice; illustrative amounts are examples, never advice.
- **Sound:** warm, playful bed (`dreamer.mp3`, boost ≈ 0.12); one continuous bed, no vacuums, no lifts (Sahil 20 Dec:
  "restarting in the middle" breaks attention); money SFX (coin, coins, cash, latch, nope, page_flip).
- **Post captions:** Instagram = hook question, the takeaway as 3–4 emoji lines, "example only"
  line, comment question, share line, "Educational only, not investment advice", music credit,
  hashtags `#FinShark` + 3–4 topic tags from the search phrase + `#Nepal #NepaliReels`. TikTok =
  search phrase first, one short paragraph + the same disclaimer + credit + `#FinShark` + topic
  tags + `#fyp`. Never `#PaisaFiles`. Caption text per reel is in its script file.
