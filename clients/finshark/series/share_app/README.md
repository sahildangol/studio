# share-app-kit (FinShark)

Reusable visuals for share-buying reels: IPO, FPO, right share, mutual fund, debenture, results, CRN, BOID.
`ShareAppKit.tsx`, with registry rows `share-app-kit` and `share-app-objects` in `../registry.json`.

**Two sources, one rule.** The real screen is shown once, from Sahil's **own** recordings, through the engine's `ScreenRecording` (`engine/src/reusable/MediaKit.tsx`: bezel, `blurs`, `taps`, `zooms`) (capture
list: `../../research/2026-12-meroshare-capture-list.md`, clips go in `../../assets/meroshare/`). Every other app shot
uses the illustrated screens. These are our own design (the engine's generic "Share account" app, FinShark palette,
dummy masked data) and carry only the plain labels a viewer needs to find. We never copy a real app's look and never
use other people's screenshots.

Every export is cue-timed: pass `t` (the scene clock, `useClock(start)`) and cue times in seconds.
Preview: `preview/Root.tsx`, with stills in `preview/stills/`. Type-check from `engine/`:
`npx tsc --noEmit -p ../clients/finshark/series/share_app/tsconfig.json`.

## Screens (wrap in `PhoneShell`)

| Export | Key props |
|---|---|
| `PhoneShell` | `t, x=540, y=960, width=800, logicalWidth=400, aspect=2, at, out, zoom=[scale, fx, fy]` (logical px) |
| `IssueListScreen` | `t, rows=[{name, type, meta}], highlight, highlightAt, applyAt` |
| `ApplyFormScreen` | `t, issue, type, bank, account, crn, kitta, price, cues={bank, account, crn, kitta, tick, pin}, light, lightAt` |
| `ApplicationReportScreen` | `t, company, type, kitta, amount, status, remark, statusAt, slideAt, remarkAt` |
| `MyDetailsScreen` | `t, boidAt, litAt` |
| `FormScreen` | `t, title, section, fields=[{label, value, at, dur}], submitLabel, submitAt, result, resultAt, header` (generic portal / C-ASBA / eNID form) |
| `TypeChip` | `type: "IPO" \| "FPO" \| "Right" \| "Mutual fund" \| "Debenture"` |

## Objects (placed on the 1080×1920 frame)

| Export | Key props |
|---|---|
| `BoidBoxes` | `t, at, dur=1.2, box=46, reveal, litAt` |
| `RupeeLock` | `t, x, y, size=360, at, out, states=[[time, "open" \| "locked" \| "released"]], questionAt, questionOut` |
| `BankCounter` | `t, x, y, size=320, at, out, label="Bank", glowAt` |
| `StatusChip` | `t, x, y, label, tone, at, out, pulseAt, greyAt, mark, markAt, size=54` |
| `NumberCards` | `t, x, y, cards=[{label, hint, masked, at}], neqAt, out, width=760` |
| `CrnLink` | `t, fieldAt, lineAt, lightAt, lockAt, filledAt, out` |
| `KittaTicket` | `t, at, growAt, ticketAt, out, small, big` |
| `RatioTiles` | `t, have=100, per=2, at, newAt, countAt, out, unit` |
| `IssueAlertCard` | `t, company, type, facts=[{label, value, at, lightAt}], x, y, width=860, at, out` (checked figures only) |
| `PathChips` | `t, steps=[{label, at}], lastLightAt, x, y, maxWidth=960, size=40, out` |
| `MatchChips` | `t, left, right, rightMatched, at, mismatchAt, matchAt, x, y, size=48, out` |
| `DateChip` | `t, x, y, month, day, sub, at, out, nudgeAt, size=260` |

## Share stories (`ShareStoryKit.tsx`)

| Export | Key props |
|---|---|
| `ShareCertificate` | `t, at, price, title, caption, premiumAt, premium, total, totalAt, lockAt, out, x, y, w=720` |
| `BookCloseGate` | `t, at, month, day, inAt, closeAt, lateAt, title, inLabel, lateLabel, out, top=270` |

For numbered Meroshare steps use the engine's `NumberedSteps` (`engine/src/reusable/ExplainKit.tsx`).

## Which job uses what
- 006: ApplicationReportScreen (Status → Remark, zoom), RupeeLock, BankCounter, ScreenRecording (own clip).
- 013: StatusChip "Unverified", BankCounter, ApplicationReportScreen (status "Unverified").
- 001: BoidBoxes, MyDetailsScreen, NumberCards.
- 010: CrnLink, MatchChips (bank vs CRN), ApplyFormScreen (light "crn").
- 011: IssueAlertCard, KittaTicket, IssueListScreen, DateChip.
- 007: RatioTiles, DateChip, IssueListScreen (Right row), ApplyFormScreen.
- 006, 013: PathChips for the My ASBA path. 004: FormScreen (Citizen Portal eNID).
