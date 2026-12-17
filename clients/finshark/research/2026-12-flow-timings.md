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
