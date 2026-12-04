# Studio UI v2: design brief

> **v3 (Dec 2026):** the screens and features below still apply, but the look and navigation are now defined by `app/web/DESIGN.md` (grading suite: one sidebar, breadcrumbs, no Slate, ⌘K palette, timeline strip). Where they differ, DESIGN.md wins.

Read and follow /Users/sahil/.claude/skills/frontend-design/SKILL.md (design guidance). This brief is the client's word and wins where it is specific.

## Subject
Control room for a one-person studio that makes finance explainer reels for Nepali brands. One user (Sahil). Its job: see every client's state at a glance, run each video job from footage to delivery, and talk to Claude per client without ever mixing clients up. The current UI was rejected as thin, log-heavy and templated.

## Concept: the edit bay
```
┌ rail (240) ──┬──────────── workspace ─────────────────────┬ slate (300) ─┐
│ Studio       │ header: client name, plan, stage            │ ▞▞▞▞▞ (client │
│ Today        │ tabs: Overview Brand Jobs Documents Chats   │  colour bars) │
│ Clients      │       Memory                                │ Plan          │
│  ■ Online S. │                                             │ Used 3 of 8   │
│  ■ ...       │  content                                    │ Payments      │
│ Calculator   │                                             │ Open jobs     │
│ Helpers      │                                             │ Next step     │
│ plan usage   │                                             │               │
└──────────────┴─────────────────────────────────────────────┴───────────────┘
```
- Left rail = client bins (like an editor's media bins): each client with a square swatch of its brand primary colour and a small completeness figure.
- Right **Slate** = the one bold element: an ink panel whose top edge carries clapperboard diagonal bars in the current client's primary colour. It is the checkpoint, visible on every client screen including chats: plan (track + tier, price), videos and minutes used vs cap with bars, payments (each milestone paid/due), open jobs with stage, next suggested step, profile completeness. Hidden on non-client screens (Today shows its own summary).
- Per-client accent: set CSS var `--client` from the client's `tokens.colors.primary` (fallback #2357D9). Inside a client, the active tab, primary buttons, focus ring and slate bars use it, so you always know whose workspace you are in.

## Tokens
- Paper #F4F5F7 (app background, cool neutral; not cream) · Panel #FFFFFF · Ink #18202B (text + slate background) · Graphite #5B6573 (secondary text) · Rule #DDE1E6 (borders) · Studio blue #2357D9 (default accent) · Record red #D93A3A (only "working now" and overdue) · Go green #1F8A5B (paid, delivered).
- Type: Schibsted Grotesk for everything (npm @fontsource/schibsted-grotesk, weights 400/500/600/700), tabular numerals for money and counts; Noto Sans Devanagari (npm @fontsource/noto-sans-devanagari) as fallback for Nepali text. Scale: 13 / 15 (body) / 18 / 24 / 32. Monospace only inside the full engine/helper log viewer.
- Radius: 6 on inputs/buttons, 10 on panels; hierarchy through spacing and rules, not identical cards. Dense info goes in ruled lists and tables.
- Don'ts: ALL-CAPS labels or eyebrows, role labels like "YOU"/"ASSISTANT", middle-dot meta strings ("A · B · C"; render the server's status `line` as structured slate rows instead, never raw), arrows appended to buttons, gradient washes, fade-in on every section, model ids / version strings / costs in the conversation.
- Quality floor: keyboard focus visible, works from 1024 px wide up (slate collapses under the header below 1280), prefers-reduced-motion respected, sentence case, plain verbs ("Save plan", "Upload footage", "Render draft").

## Screens (all data via docs/API.md, including the "v2 additions" section)
1. **Today** (`/`): money this month (billed / paid / pending as one segmented bar with figures), payments due list, pipeline across all clients grouped by job stage (rows with client swatch + title, click → job), recent activity, clients by stage. Empty state invites "Add your first client".
2. **Client › Overview**: who they are (from intake answers: what they do, audience, language, tone, CTA, compliance, off-limits), profile completeness with the missing required questions as links into the intake step, plan editor (track, tier, custom videos/minutes/price), stage selector, notes.
3. **Client › Brand**: logos on light and dark, palette swatches with hex, fonts, caption style, motion, logo placement; rendered `brand.md` and `voice.md`; button "Edit intake answers".
4. **Intake** (`/clients/:id/intake`): schema-driven, but fields now carry `source`: `ask` (asked in conversation; show the friendly `ask` wording big and the internal `label` small), `find` (Claude drafts from their links: grouped under "Claude finds these", with one button "Let Claude find these" that creates a general chat and sends "Use the brand-extract skill to draft the empty 'find' fields from their links, then show me the table to confirm." and opens it), `studio` (decided by us: collapsed group "Studio defaults" showing the `default` value, editable). All field types incl. uploads. Sections are a natural conversation order (numbering fine). "Print conversation guide" view (/intake/print) shows only `ask` fields with their `ask` wording and `why`, as a calm one-page guide for a meeting, not a form.
5. **Client › Jobs**: board by stage (idea → research → script → client approval → footage → editing → revision → delivered), create job, drag or select to move. Click → **Job page** (`/clients/:id/jobs/:jobId`):
   - stage stepper (a real sequence), details (minutes, revisions "1 of 2 included", priority, notes, delivered date),
   - **Footage**: upload files into input/ (talking head, script.md, brief.md), list them,
   - **Engine**: the pipeline in order with one button each: Set up job (`new`) → Prepare footage (`prep`) → Trim pauses (`tighten`, optional) → Edit with Claude (opens/creates an Edit chat for this job) → Mix audio (`mix`) → Render draft (`render` + draft) → Render final (`render`) → Clean up (`clean`); each shows its last result (done / failed / never) and while running a live status with "Show log" (monospace, polls the run every 2 s),
   - **Preview**: video player for output/final.mp4 and the contact sheet image,
   - **Research and scripts** linked to the job (open in document viewer),
   - **Chats** for this job: start Research, Script or Edit chat.
6. **Client › Documents**: research and scripts lists (title, status, job, date) and generated files; viewer renders markdown (front matter shown as a small details table); research/scripts editable with Save.
7. **Client › Chats** list + **Chat page** (`/chats/:chatId`, slate on the right): clean conversation. User messages right-aligned in a tinted bubble; assistant messages full-width markdown, no labels; timestamps on hover only. Fold each turn's tool/denied/result events into one quiet line ("Worked through 5 steps", expandable to friendly rows: Read voice.md, Saved scripts/x.md, Searched the web: …, Opened link, Used skill …, Ran a command, Blocked: reason). System events (plan on/off, approved) as a small centered note. Errors that end a turn shown plainly with what to do. Recaps: when the server folds a session into a recap it emits a system event; show it as a small centered note ("Saved a recap; the next session starts light"). Add a "Wrap up" button (POST /api/chats/:id/wrap) that saves the recap and closes the session now. Composer: textarea (Enter sends, Shift+Enter newline), Sonnet/Opus segmented control, Plan toggle with "Approve plan" when on, Stop while working, "Continue in a fresh chat" (from-checkpoint). Empty chat shows 3 starter prompts for its kind (research / script / edit / general) using the job title.
8. **Client › Memory**: timeline of index entries (research, scripts, chats, deliveries) with links.
9. **Calculator**: two tabs. *Packages*: reference table of all tiers for both tracks (caps, price, per-video) + finder (track, videos, average length, priority reels → POST /api/quote, options cheapest first). *Custom (12+)*: builder with videos (min 12), average length, track, rate per video (prefilled from the band in /api/pricing, editable), priority reels, discount %, extra lines (label + amount) → POST /api/quote with customRate/discountPct/extras; shows subtotal, rounding, total, minute cap, effective per video, 20/60/20 split, and "Copy quote" (plain text for WhatsApp).
10. **Helpers** (`/workers`): delegated jobs as rows: helper name (agy = Gemini, oc = DeepSeek), started, duration, running pulse in record red, the worker's closing summary; full log behind "Show full log".
Rail bottom: Claude plan usage (5-hour and 7-day bars with reset time) and chats working now, from /api/usage every 20 s.

## Build
- React + Vite + TypeScript in /Users/sahil/studio/app/web (replace the current UI; reuse api.ts/types where sensible, update types to the v2 contract). Allowed deps: react, react-dom, react-router-dom, react-markdown, remark-gfm, @fontsource/schibsted-grotesk, @fontsource/noto-sans-devanagari, vite, typescript, @vitejs/plugin-react, @types/*. Plain CSS (one file plus CSS modules if wanted).
- Two passes as the skill says: write your token/layout plan into app/web/DESIGN.md first (short), check it against this brief, then build.
