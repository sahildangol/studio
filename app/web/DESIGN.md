# Studio v2 Design Plan

## Aesthetic Direction: The Edit Bay
A calm, utilitarian control room built around the mental model of a video editor's bay: media bins on the left, active timeline/canvas in the center, and a physical production slate on the right. Every visual decision favors legibility, dense ruled lists over identical cards, and strict client isolation via a per-client brand accent (`--client`).

## Color Tokens
- **Paper** `#F4F5F7` — cool neutral app background (never warm cream)
- **Panel** `#FFFFFF` — primary workspace surfaces and tables
- **Ink** `#18202B` — primary text and the right-hand Slate background
- **Graphite** `#5B6573` — secondary labels, table headers, quiet notes
- **Rule** `#DDE1E6` — 1px structural borders and list dividers
- **Studio blue** `#2357D9` — default `--client` accent when no client color is set
- **Record red** `#D93A3A` — strictly reserved for "working now" live pulses and overdue items
- **Go green** `#1F8A5B` — strictly reserved for paid milestones and delivered jobs

Per-client theming: `--client` is bound to `tokens.colors.primary` (fallback `#2357D9`) inside any client route or chat route. Active tabs, primary actions, keyboard focus rings, user message tint, and the Slate clapperboard bars inherit `--client`.

## Typography
- **Single UI family**: `Schibsted Grotesk` (`400`, `500`, `600`, `700`) with `Noto Sans Devanagari` fallback for Nepali script.
- **Monospace**: `ui-monospace, SFMono-Regular, Menlo, monospace` used **only** inside the full engine run log viewer and helper full log viewer.
- **Scale**: `13px` (dense metadata, rail, table headers), `15px` (body default, 1.5 line-height, max 72ch measure in prose/chat), `18px` (section headings), `24px` (page/client titles), `32px` (key financial figures).
- **Numerals**: `font-variant-numeric: tabular-nums` on all NPR amounts, video/minute counts, dates, percentages, and usage meters.
- **Copy style**: Sentence case everywhere, plain verbs (`Save plan`, `Upload footage`, `Render draft`, `Wrap up`, `Copy quote`), zero uppercase eyebrows, zero middle-dot meta strings, zero appended button arrows.

## Radii & Surfaces
- Inputs, buttons, swatches, and stage tags: `6px`
- Panels, viewers, and the Slate: `10px`
- Hierarchy is built with spacing, alignment, typography weight, and `1px solid #DDE1E6` rules — not drop shadows or gradient washes.

## Layout & Alignment
All prose, headings, labels, and lists are left-aligned; numeric table columns and milestone figures are right-aligned with `tabular-nums`.

```
Desktop (>= 1280px, client & chat routes)
+----------------+-------------------------------------------+------------------+
| Rail (240px)   | Workspace (minmax(0, 1fr))                | Slate (300px)    |
|                |                                           | //////////////   |
| Studio         | Client Name  [plan]  [stage]  [Intake]    | (--client bars)  |
| Today          | Overview Brand Jobs Documents Chats Memory|                  |
|                | ----------------------------------------- | Plan             |
| Clients        |                                           | Used 3 of 8      |
|  [ ] Online S. |   Active screen content                   | Payments         |
|  [ ] ...       |   (ruled tables, pipeline, editor, chat)  | Open jobs        |
|                |                                           | Next step        |
| Calculator     |                                           | Completeness     |
| Helpers        |                                           |                  |
| 5h / 7d usage  |                                           |                  |
+----------------+-------------------------------------------+------------------+

Compact (1024px - 1279px)
- Rail stays at 220px-240px; Slate collapses cleanly beneath the client header as a horizontal multi-column Ink strip before the workspace body.

Non-client routes (Today, Calculator, Helpers)
- Two columns: Rail (240px) + Workspace (minmax(0, 1fr)), max-width 1120px. Slate is hidden.
```

## Brief Check & Anti-Template Review
Checked against `UI-BRIEF.md` and `frontend-design`:
1. **Rejected generic traits removed**: Replaced the earlier warm `#F6F6F3` cream tint with cool `#F4F5F7` Paper; removed all `text-transform: uppercase` labels, middle-dot `"A · B · C"` strings, `"YOU"`/`"ASSISTANT"` chat headers, arrow glyphs on buttons, and per-turn token/USD cost clutter in chat.
2. **One bold element**: The Ink `#18202B` right-hand Slate with `--client` diagonal clapperboard bars at its top edge carries the studio character while every editing pane stays crisp white and quiet.
3. **Structured status**: Server `status.line` is never dumped raw with middle dots; the Slate renders structured Plan, Usage bars, Payments, Open jobs, Next step, and Completeness rows.
4. **Domain specificity**: Left rail behaves like an editor's media bin (color chip + completeness %), job pages mirror an actual reel post-production pipeline (`new -> prep -> tighten -> Edit with Claude -> mix -> render draft -> render final -> clean`), and intake separates client conversation prompts (`ask`), Claude-extracted fields (`find`), and collapsed `studio` defaults.
