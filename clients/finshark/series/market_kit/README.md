# market-kit (FinShark): NEPSE and rate scenes

Neutral market scenes on FinShark paper for Price day and NEPSE reels: no series name, no rail, no outro and no follow
ask. A reel is 30–45 s about **one** named mover (2026-12-12 analytics: the old 1:24 daily recap held 6 s), lime hook
card on frame 1, ending = share line + comment question. Use one or two scenes as parts, not the old 7-scene order.

Import: `import { CandleHook, … } from "<rel>/series/market_kit"`. Type-check: `npx tsc --noEmit -p
../clients/finshark/series/market_kit/tsconfig.json` from `engine/`. Previews: `preview/Root.tsx` (ids
`MarketKit-<Name>`, example data NEPSE 10 Dec 2026), stills in `preview/stills/`.

| Export | File | Props (times = word onsets, s) | Beat |
|---|---|---|---|
| `CandleHook` | `MarketScenes.tsx` | `t, date{month, day, weekday, sub, cues, at, flyAt}, prev, path[[at, v]], high, close, pressure` | date → live NEPSE candle → close lock |
| `SectorStrip` | `MarketScenes.tsx` | `t, at, eyebrow, values[], top{at, name, value, note}, bottom{…}` | all sub-indices, top gainer / loser |
| `WeekBoard` | `MarketScenes.tsx` | `t, at, days[], reveal, level, marks, chips, turnover, takeaway` | week line + level + turnover vs a limit |
| `RateStep` | `MarketScenes.tsx` | `t, at, eyebrow, title, label, before, after, change` | central-bank rate step (zero-based bars) |
| `ImpactSplit` | `MarketScenes.tsx` | `t, at, driver, hub, left, right` | global driver → Nepal → two effects |
| `DateTile` | `MarketKit.tsx` | `t, month, day, weekday, sub, cues, at, flyAt?` (omit `flyAt` to keep it) | Nepali date calendar |
| `MoverCard` | `MarketKit.tsx` | `t, at, y, up, name, value, note, icon, x, w` | one winner / loser card |
| `RecapRow` | `MarketKit.tsx` | `t, at, y, left, right, color` | one summary line |
| `FILL`, `Label`, `Soft`, `GoldWord`, `Rise` | `MarketKit.tsx` | – | fills and text helpers |

Every figure comes from the job's research (NEPSE / NRB / Fed, dated). Look: bars and pills use `FILL` gradients with no
ink outline; cards keep thin outlines. SFX: counter on the candle climb, chime on the close lock, tick per callout.

Removed 19 Dec 2026 (series parts): `MarketRail` (series name rail), `RecapOutro` (Follow tap + end card), the daily
`template/` (both in git history). Renamed: `MF` → `FILL`, `MarketFileKit.tsx` → `MarketKit.tsx`.
