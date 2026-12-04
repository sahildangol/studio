# Studio v3 design: the grading suite

Supersedes the v2 "Edit bay" look. `docs/UI-BRIEF.md` still defines the features; this file defines the look and structure.

## Idea
Colourists judge colour against a neutral grey surround so it reads true. In this app the loudest colours are the clients' brand colours, so the chrome is neutral grey and the client's colour is the only accent inside a client. Status uses broadcast tally lights.

## Tokens (`src/styles/base.css`)
| Token | Hex | Use |
|---|---|---|
| `--surround` | `#E3E4E6` | app background, sidebar |
| `--sheet` | `#F8F8F9` | work surfaces (`.sheet`, tables, inputs) |
| `--ink` | `#1B1C1F` | text |
| `--muted` | `#5E626A` | secondary text |
| `--rule` | `#CDD0D4` | borders, dividers |
| `--accent` | `#3B4CCA` | studio accent; inside a client it becomes `--client` |
| `--tally-red` | `#D6342C` | working now, overdue, errors |
| `--tally-amber` | `#D99A1E` | waiting on the client: approval, revision, payment due |
| `--tally-green` | `#22894F` | done, paid, delivered |

Type: IBM Plex Sans + IBM Plex Sans Devanagari (one family for English and Nepali). Plex Mono only in log viewers. Scale 13 / 15 (body) / 18 / 24 / 32. `.tabular` on money, counts, minutes, dates.
Radius: 6px controls, 10px sheets. No shadows (except the palette overlay), no gradients.
Copy: sentence case, plain verbs, no ALL-CAPS, no `A · B · C`, no arrows on buttons.

## Structure
```
┌ sidebar 256 ─────────────┬ main ─────────────────────────────────────┐
│ Today / Clients /        │ Clients / Name / Jobs / Title        ⌘K   │
│ Calculator / Helpers     │ status line: plan, payments, next step    │
│ ──                       │───────────────────────────────────────────│
│ ■ Client switcher    ▾   │ page content (one subject at a time)      │
│   Overview, Jobs (nested │                                           │
│   open jobs), Chats      │                                           │
│   (nested), Brand, Docs, │                                           │
│   Memory, Intake %       │                                           │
│ ──  plan usage           │                                           │
└──────────────────────────┴───────────────────────────────────────────┘
```
- One sidebar shows where you are. Inside a client its sections, open jobs and recent chats are nested in it. No tab bar, no right-hand panel.
- Client header = breadcrumbs + one status line. Full plan and payments live on Overview.
- Job page sub-tabs are in the URL: `?tab=pipeline|footage|preview|docs`.
- Chats: `/clients/:id/chats/:chatId` (old `/chats/:id` redirects).
- ⌘K / Ctrl+K palette jumps anywhere.
- Below 1024px the sidebar becomes a drawer (Menu button in the header).

## The one bold element: the timeline strip
`components/TimelineStrip.tsx`. A job drawn as an NLE track: 8 stage segments (idea → delivered), past stages filled with the client colour, a playhead at the current stage. Used on Today (multi-track: one track per open job), Jobs board rows and the Job page header. Keep everything around it quiet.

## Shared classes (base.css)
Layout: `page` (non-client page wrapper), `page-header`, `page-title`, `page-subtitle`, `stack-xs|sm|md|lg`, `row`, `row-between`, `grid-2`, `measure`.
Surfaces: `sheet` (alias `panel`), `sheet-flush`, `section-heading`, `subsection-heading`, `section-bar`.
Controls: `btn`, `btn-primary`, `btn-quiet`, `btn-danger`, `btn-sm`, `text-btn`, `input`, `select`, `textarea`, `input-sm`, `select-sm`, `label`, `field`, `segmented`.
Lists/data: `ruled-list` (+ `ruled-row`), `table`, `kv` (key/value grid), `tag`, `tag-green|amber|red`, `tally` (+ `tally-red|amber|green|idle`), `meter` (+ `meter-fill`).
Feedback: `error-banner`, `warning-banner`, `success-banner`, `empty`.
Text: `muted`, `small`, `tabular`, `num` (right-aligned tabular), `sr-only`, `markdown-body`, `log-viewer`.
Sub-tabs inside a page: `subtabs` (+ `subtab`, `aria-current="page"` for active).
Page-specific styles go in `src/pages/<Page>.css`, imported by that page, with classes prefixed by the page (e.g. `job-…`, `chat-…`).
