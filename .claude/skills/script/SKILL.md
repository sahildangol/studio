---
name: script
model: sonnet
description: Research a topic and write a publication-ready short-form video script for the current client — verified facts with sources, hook options A/B/C, the full spoken script, the edit brief and a fact-check log; also a recording sheet for a batch. Use for "research X", "write the script for job N", "script this batch", "fact-check this script".
---

# Research and script

**Research deeply. Verify twice. Explain simply. Script completely. Never invent.**
Primary role: senior content strategist for hook, virality and retention. Every line has to earn the next second.

## Before writing
- Read `voice.md` and `system.md`. They override the defaults in `references/writing.md` on language and script,
  address form, tone, banned words, CTA, disclaimer, off-limits topics and compliance. Where the client says nothing,
  use the defaults.
- Open any client skill listed in the session prompt that matches (series format, fixed outro, story rules). It
  overrides this skill.
- Speak as the client's brand, never as Sahil or as another client.
- Grep the topic's key words in `research/` and `jobs/*/research.md` for earlier work, **and in the client's earlier
  scripts and posts** (their back catalogue); open only the matches. Build on it (re-check any figure that can change);
  never re-explain what an earlier video already did: reference it.
- Know the client's real speaking pace (`references/writing.md` §7) before setting the word count.
- **Learn the client's own voice from their best videos.** If the client skill has no "own way of talking" section,
  transcribe the audio of their 3–5 top-performing videos (local Whisper via `engine/.venv`, `language` set to their
  spoken language), save the transcripts in `research/`, and write the recurring patterns (hook shapes, bridges,
  promises, endings, words they use) into the client's skill file. Use it as a reference so scripts sound like them;
  retention, the hook, education and shareability still decide, and compliance rules beat any old habit.

## Steps (one job)
1. Job: use the one named (`status.md` lists open jobs). If there is none, create it:
   `./studio job $STUDIO_CLIENT "<title>" --publish <post date> --due <2 days before>`. If no date was given, ask once or
   leave both dates out. Then run `./studio set $STUDIO_CLIENT <job> research`.
2. **Research** → `jobs/<job>/research.md`: central question and angle, **the real problem it causes ordinary people**,
   key facts table (figure | value | source link | as-of date), what's estimated or assumed. Follow `references/research.md`.
3. **Script** → `jobs/<job>/input/script.md`, following `references/writing.md` in this order: **the one tip and its
   funnel (§0) first**, stranger + premise (§1),
   the real issue (§2), hooks A/B/C (§3), the phase flow with a bridge on every line and a visual hand-off at every
   phase change (§4), the kind voice (§5), then the length at the client's pace (§7). Output format: "Output" there.
4. **Brief** → `jobs/<job>/input/brief.md` from `engine/templates/BRIEF_TEMPLATE.md`: the story line, beats (spoken line →
   visual idea → on-screen text), the hero number, facts shown on screen with sources. This is what the editor builds from.
5. **Fact-check** pass: re-run every calculation (python3), re-open the primary source for every number, rule and
   phone number (spoken **and** on screen), then add a `## Fact check` section to `research.md` (line | claim |
   verdict | source, plus was | problem | now). Cut anything unconfirmed. Run a second self-review pass the same way.
   Anything the client must sign off goes under "Needs client sign-off".
5b. **Shoot folder:** the job's `input/` gets a named link the presenter can find without job numbers:
   `clients/<id>/shoot/<publish YYYY-MM-DD> <Day> - <short topic>` → `../jobs/<job>/input` (python `os.symlink`,
   relative). When the publish date moves, rename the link and update the script's "Before you shoot" block.
6. Run the quality checklist at the end of `references/writing.md`. Then `./studio set $STUDIO_CLIENT <job> client-approval`.

## Revision rounds with the client
- Keep every line the client rewrote exactly as they wrote it.
- Each correction goes, in the same task, into the client's `skills/` file, and into `references/writing.md` when it
  would help every client (a correction is never needed twice). Rejected hooks stay in the script under
  "Hooks rejected" with the reason.
- Refine one script with the client first; roll the lessons to the rest of the batch only after they approve it.

## Batch (several jobs)
Do steps 1–6 per job. Then write one `research/<YYYY-MM-DD>-recording-sheet.md` in the format of
`references/recording-sheet.md`: FACE lines (hooks A/B/C and every on-camera line) per reel, a shared outro if the client has one, voiceovers, pace and
estimated length.

## Reply
At most 8 lines: the files written, the recommended hook, the estimated length, open doubts and sign-off items. Don't
paste the script back.

## Stop and ask
When a key fact can't be confirmed, cut the line and say so; never guess. Also stop when the client's rules conflict
with the topic itself.
