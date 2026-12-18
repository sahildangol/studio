# FinShark as a client: flow timings (Dec 2026 batch)

FinShark runs through the same flow as a paying client, so we learn the real hours per reel before quoting
real clients (`buisness/plan/packages.md` assumes ~2.5 h a reel: script ~1 h, edit ~1.5 h).
Add a row at the end of every stage, and mirror the minutes with `./studio set finshark <job> <stage> --minutes N`.

Stages: research+script → client-approval (Sahil as the client) → footage (shoot) → editing → revision → delivered → posted.

| Date | Job(s) | Stage | Who | Minutes | Notes |
|---|---|---|---|---|---|
| 17 Dec | 001, 004–009 (7 reels) | research + script + brief + fact check + recording sheet | Claude (Opus) | ≈ 40 total (est., ≈ 6 a reel) | v1 at 257–291 words (110–120 s) was over the 70–90 s target. Trimming to 206–213 words was its own pass. Lesson: draft to 200 words from the start |
| | 001, 004–009 | client-approval | Sahil | | Read the line tables, mark any line to change, approve |
| 19 Dec | all FACE lines | footage (face) | Sahil | | Recording sheet `2026-12-19-recording-sheet.md` |
| 20 Dec | all VOICE blocks | footage (voice) | Sahil | | |
| | per job | editing | | | Uses AppFlowKit (built 17–20 Dec) + engine `faces` |

## What to read off this at the end of the batch
- Script minutes per reel (AI draft + Sahil's review) vs the 1 h assumption.
- Shoot minutes per reel when 7 reels are batched (face day + voice day ÷ 7).
- Edit minutes per reel, first cut and revisions, vs the 1.5 h assumption.
- Then update `packages.md` unit economics with the measured numbers.

| Date | Job(s) | Stage | Who | Minutes | Notes |
|---|---|---|---|---|---|
| 17 Dec | all 7 | client-approval round 1 (Sahil's feedback) | Sahil + Claude | ≈ 25 (est.) | Two changes: (1) gold 005 repeated his formula video, so it became a scoreboard that references it; (2) scripts must be ≤ 185 words because his delivery adds ≈ 10–15 s. Lesson for real clients: check the client's back catalogue before scripting, and time against their real pace (FinShark: 2.45 words/s from jobs 002–003) |
| 17 Dec | all 7 | revision round 2 (004 standard rolled out + full fact check) | Claude | ≈ 120 (est.) | 004 refined line by line with Sahil, then 001/005–009 rewritten to it: premise after the hook, real problem instead of invented people, bridges, "-nuhos" voice. Every fact closed on primary sources the same night (Sahil: don't leave checks to the client). Real-issue research changed two stories: 008 is now the WhatsApp KYC screen-share scam; 007 uses NEPSE's real 325 → 250 adjustment instead of a Rs 400 example. Lesson: budget ≈ 15–20 min of primary-source checking per reel |
