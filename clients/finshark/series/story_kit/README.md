# story-kit (FinShark)

Story objects the Dec 2026 scripts need that the engine didn't have. `StoryKit.tsx`, with registry row `story-kit`.
All drawings are original and generic: no real brands, logos or names. **Default numbers are dummy preview values**,
so always pass the job's checked figures.

**Use the engine first:**
- notice and rate-table crops: `ScreenshotZoom` (MediaKit)
- receipts: `WalletTxnCard` (AppFlowKit)
- hotlines (1247, 1161): `PhoneDial`
- crowds: `PeopleGrid`
- formulas: `EquationBar`
- Gulf → Nepal money flow: `BilateralConduit`

Preview: `preview/Root.tsx`, with stills in `preview/stills/`. Type-check from `engine/`:
`npx tsc --noEmit -p ../clients/finshark/series/story_kit/tsconfig.json`.

| Export | Key props | Jobs |
|---|---|---|
| `RollingNumber` | `t, x, y, from=0, to, at, dur=0.9, prefix, suffix, sign, size=180, color, out` | 009, 011, 012 hooks |
| `IncomingCallCard` | `t, x, y, caller="Bank", sub, at, out, words=[{text, at, xAt}], bigXAt, width` | 008 |
| `PegChain` | `t, nodes=[{code, label}], linkAt=[…], tightenIndex=1, tightenAt, shrinkAt, out, top` | 009 |
| `QuoteCards` | `t, cards=[{title, rate, fee, payout, at}], highlight, highlightAt, gap, gapAt, out, top` | 009 |
| `JewelleryBill` | `t, lines=[{label, amount, at, lightAt}], totalAt, title, out, top` | 012 |
| `FamilyUnderRoof` | `t, label, at, familyAt, out, top` | 004 |
| `IdCardSlot` | `t, at, waysAt=[a, b, c], labels, out, top` | 004 |
| `HospitalDoor` | `t, at, firstAt, secondAt, first, second, out, top` | 004 |
| `AnumanScoreboard` | `t, rows=[{date, estimate, actual, at, actualAt}], title, unit="1 tola", out, top` (logged numbers only) | 012, 005 |
| `OwnershipPie` | `t, from, to, at, shrinkAt, labelFrom, labelTo, x, y, size=520, out` | 007 |
| `ChecklistCard` | `t, rows=[{text, at, mark:"check"\|"x"}], title, at, top=560, width=900, size=48, out` (≤ 5 words per row) | 014, 015, 016, 017, 018, 019 |
| `GuaranteeCap` | `t, bars=[{label, amount, at}], cap=500000, capLabel, capAt, shieldAt, max, top, height=820, out` (pass the source's cap) | 014 |
| `ScamSmsCard` | `t, sender="Unknown", text, link="kyc-update.example/login" (reserved domain), at, linkAt, tapAt, xAt, x, y, width, out` | 016 |
