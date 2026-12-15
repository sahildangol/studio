# Market File — daily NEPSE market summary (FinShark)

> **2026-12-12 analytics:** the 1:24 TikTok recap got 169 views and 6.2 s average watch (pale,
> near-empty first frame); the Instagram number card of the same day got 1,193. If kept, a recap
> is **30–45 s about ONE named mover** (stock or index level), the big number on frame 1 (lime
> hook card, `content/RULES.md`), voice at frame 1, no "Market File" title on screen or in
> hashtags, ending = share line + comment question + `signoff` tail. The full 7-scene order below
> is retired for TikTok; reuse its components (`CandleHook`, `WeekBoard`, `RateStep`) as parts.

Voice-only, ~1:25 vertical reel on clean paper: date → live NEPSE candle → sectors → the week →
the day's big story → global rate → Nepal impact → recap + Follow. First episode: video_017
(Mangsir 24, 2083). Code: `MarketFileKit.tsx` (primitives), `MarketScenes.tsx` (scenes), `index.ts`.

## Daily run (same day, ~1 h of machine time)

1. **Script** — `research-script` skill → `content/daily/YYYY-MM-DD_market_summary{,_script}.md`
   (facts table + sources; Romanized Nepali, < 1:30, story order below).
2. **Record** — phone voice memo, natural pace. Drop it as `projects/video_NNN/input/voice.m4a`,
   script as `input/script.md`.
3. `reel.py new NNN --series market_file` → episode scaffold (Video, episode, Story, audio.json, sfx.json).
4. `reel.py vo NNN` — trims only the dead lead-in (to 0.45 s), DeepFilterNet + clear-voice EQ + de-ess +
   compression, black plate. Never tighten: pace and tone stay as recorded.
5. `reel.py prep NNN` → write heard wording to `work/spoken.txt` → `reel.py align NNN`.
   Check every flagged number with `verify_clip.py`; a disputed spoken number = tell the user.
6. Edit **`work/remotion/episode.tsx`** only: figures from the research file, `at` values from
   `reel.py words NNN "<regex>"`. Write **`Story.tsx`** (the one fresh scene).
7. `work/sfx.json` (cue map below) → `reel.py mix NNN` → check the speech/pause gap ≥ 11 dB.
8. `reel.py render NNN` → review `work/sheet.jpg` → post copy in `outputs/video_NNN/caption.md`.

## Story order (scene → kit component → what the voice says)

| # | Scene | Component | Spoken beat |
|---|---|---|---|
| 1 | Date + candle (hook) | `CandleHook` | "Mangsir 24, Bihibar. Aaja NEPSE … mathi pugyo, tara … jamma X point" |
| 2 | Sectors | `SectorStrip` | top gainer, top loser |
| 3 | Week + turnover | `WeekBoard` | level held/broken, N-day move, daily turnover vs a limit, takeaway line |
| 4 | Big story | episode `Story.tsx` | the day's news as ONE continuous object story (no cuts) |
| 5 | Global rate | `RateStep` | Fed / RBI / NRB rate step (zero-based bars, honest heights) |
| 6 | Nepal impact | `ImpactSplit` | driver (dollar, oil, gold) → Nepal → two effect cards |
| 7 | Recap + CTA | `RecapOutro` | 3 recap rows, Follow tap, FinShark end card |

Drop 5–6 on days without a global story (`starts.rate/impact = null`).

## Defaults (proven on video_017)

- **Look:** paper, no ink outlines on bars/pills (`MF` gradients: green up, red down, amber/gold
  for neutral volume/rates), white-ringed dots with coloured glow, thin outlines only on cards.
- **Layout:** content 370–1290, rail at y 262, captions 58 px in the safe band, right rail clear.
- **Motion:** 0.6 s eased rises, slow `Cam` push on every scene, one signature build (live candle),
  Whip only between unrelated sections, Dip otherwise.
- **Audio:** `audio.json` = wallpaper.mp3, boost 0.17, voice_chain clean, gate −8, vacuums on the
  close lock + the story reveal. Credit: "Music: Kevin MacLeod (incompetech.com), CC BY 4.0".
- **SFX cue map:** pop (date tile), counter (candle climb), chime (close lock), whoosh (each Whip),
  tick (each sector callout), pop (week chips), hit (story reveal), thud/stamp (story verdicts),
  sub (headline word), tap (Follow tap), end_chime (end card). Every cue on its visible cause.
- **Post copy:** caption = 3-line Romanized Nepali summary + "Market File · <date>" + CTA +
  "Educational purpose only, not investment advice." + music credit + ~15 hashtags
  (#NEPSE #NepalStockMarket #ShareMarketNepal #NepaliShareMarket #MarketUpdate … #FinShark).
