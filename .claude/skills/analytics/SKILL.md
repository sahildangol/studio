---
name: analytics
model: sonnet
description: Log post performance for the current client (views, average watch %, 2-second hold, For You share, follows, saves) and run the weekly or monthly review against their goals — which pillars and hooks work, what to drop, what to make next. Use for "log stats", "how did the last posts do", "weekly review", "monthly review".
---

# Analytics

Numbers go in with the command. The review is a short file. Don't keep screenshots or raw exports.

## Log (every Monday, the posts from the last week)
1. Get the numbers. Either the user pastes them, or you read them in Chrome: TikTok Studio → Analytics → the post,
   or Instagram/Facebook insights. Use the client's browser profile (see the `post` skill §1). Never guess a number.
2. One line per post per platform, 48 h or more after posting:
   `./studio stat $STUDIO_CLIENT <job> tiktok --views N --watch <avg watch %> --hold <2-s hold %> --fyp <For You %> --follows N --saves N`
   Leave out what the platform doesn't show.

## Weekly check (from the log, `clients/$STUDIO_CLIENT/stats.jsonl`)
These signals show trouble before followers do:

| Signal | Target |
|---|---|
| Average watch | ≥ 50% of the length |
| 2-second hold | ≥ 60% |
| From For You | ≥ 70% of views |
| Saves and follows per 1K views | rising |

When a post misses on hold, look at its hook. When it misses on watch %, look at the length and the re-hook at
30–40 s. Say this in 3–5 lines and give one concrete change for the next script.

## Monthly review → `research/<YYYY-MM>-review.md`
- A table: post | pillar | views 48 h | watch % | hold % | For You % | follows | saves. Pillars come from the
  month's plan (`research/<YYYY-MM>-plan.md`).
- The best pillar and hook type: do more of it next month.
- Any format that stays below the median for 3 posts in a row gets dropped.
- Progress against the goal checkpoints in the plan (followers, median views, breakout post).
- 3–5 topic ideas from viewer comments and questions.
`plan-month` reads this file when it plans the next month.
