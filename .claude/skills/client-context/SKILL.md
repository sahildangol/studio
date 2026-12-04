---
name: client-context
description: Load the current studio client's profile, brand, voice, status and history at the start of every studio session (and when switching tasks). Use before any research, script, edit or planning work in the studio.
---

# Client context

The client is `$STUDIO_CLIENT` (run `echo $STUDIO_CLIENT` if it isn't in the session prompt). Work only in
`clients/$STUDIO_CLIENT/`. Never look at other clients.

Load, in this order, and stop as soon as you have enough for the task:
1. `summary.md` — who they are, audience, voice, brand in short. Skip it when the session prompt already contains it (studio app chats do).
2. `status.md` — plan, usage left this month, payments, open jobs. Mention the usage left if the task uses it up.
3. `index.json` — last 15 entries: earlier research, scripts, chats, deliveries. Open a listed file only when the
   task builds on it.
4. Only when needed: `voice.md` (any writing), `brand.md` + `brand/tokens.json` (any visual or edit work),
   `system.md` (standing rules: compliance, CTA, off-limits topics), `jobs/<id>/job.json` (the job in hand).

Rules
- If `summary.md` is missing or says the profile is incomplete, say which recommended answers are missing (from
  `intake.json` vs `schema/intake.json`) and don't guess them. Ask Sahil, or use `brand-extract` to draft them.
- Respect the plan: if `status.md` shows the monthly video or minute cap is used up, say so before starting a new video.
- When a job's stage changes, update `jobs/<id>/job.json` (`status`, `updatedAt`); the app refreshes the status block.
- End of a finished piece of work: save it in the client folder and append one line to `index.json`
  (`{at, type, id, jobId, title, path}`).
- Keep answers short; don't paste whole files back into the chat.
