---
name: plan-month
model: opus
description: Plan the current client's content for a month or a batch — goals and checkpoints, content pillars, competitor scan, topic list with hooks, the calendar with due and publish dates — and create the jobs. Use for "plan next month", "content calendar", "what should we post", "next batch of topics".
---

# Plan a month (or a batch)

Output: one plan file plus one job per post, so the plan shows up on the dashboard calendar.

## Before you plan
- Read `voice.md` and `system.md` (off-limits topics, compliance) and any client skill listed in the session prompt.
- Read the last month's plan in `research/` and its review (the `analytics` skill writes one) if they exist.
  Do more of what worked and drop what didn't.
- Plan size comes from the plan in `status.md` (reels + posts per month). Don't plan past it without saying so.

## Steps
1. **Goal and checkpoints.** The goal in numbers (followers, median views, one breakout post), with dated
   checkpoints. Base them on the account's own history, not hope. List the weekly signals that show trouble before
   followers do: average watch ≥ 50%, 2-second hold ≥ 60%, For You share ≥ 70%, saves and follows per 1K views rising.
2. **Audience and promise.** Who it's for, in one line, and the channel promise in the client's language.
3. **Competitor scan (batch planning).** 4–6 accounts in the niche: size, best posts with views, the format, and paid
   or likely-paid examples. Open the pages and use real numbers with links. Then say how this client makes a
   topic *theirs* (their own examples, math on screen, sources on screen), never a 1:1 copy.
4. **Pillars.** 3–4 pillars with posts per month and why. Mix timely (news), evergreen (skills, saves), the client's
   proven format, and one big shareable story a month. Set a weekly rhythm (which pillar on which day).
5. **Calendar.** A table per shoot: post date | pillar | hook (cover + first line, ideally a question with a number) |
   the key fact | payoff. Add one backup topic per shoot. Flag every figure "check on shoot day".
6. **Sources.** Every fact in the calendar has a link and an "as of" date.
7. **Create the jobs.** One per post:
   `./studio job $STUDIO_CLIENT "<title>" --publish YYYY-MM-DD --due YYYY-MM-DD`. Set `due` 2 days before `publish`, or what the
   client's delivery terms say.

Save to `clients/$STUDIO_CLIENT/research/<YYYY-MM>-plan.md`. Reply with the calendar table and the job ids, nothing more.

## Rules
- Educational only: no buy/sell calls, price targets or guaranteed returns for finance clients.
- Don't put a changing figure (today's price, a result) in a hook that's recorded ahead of time.
- Never invent view counts, follower numbers or sponsor deals. When you can't see them, write "unknown".
