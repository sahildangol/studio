---
name: onboard
model: sonnet
description: Set up or update the current client's brand profile — turn meeting notes, a filled questionnaire or pasted answers into intake.json, and draft the 'find' fields (colours, fonts, tone, series, CTA, best posts, disclaimer) from their public pages. Use for a new client, pasted notes or answers, or a profile with empty fields before the first script or edit.
---

# Onboard a client

`intake.json` is the single source for the client's brand: `brand/tokens.json`, `brand.md`, `voice.md`, `system.md`
and `summary.md` are generated from it. Never edit those generated files.

Field ids, types, options and `source` live in `schema/intake.json`:
- `ask` fields come from the client (meeting notes, questionnaire, chat).
- `find` fields we find ourselves. We don't make clients fill forms for what we can see.
- `studio` fields have defaults.

## A. Answers from the client (notes, questionnaire)
1. Read `schema/intake.json` and `clients/$STUDIO_CLIENT/intake.json`.
2. Map what you were given onto field ids. Use the exact option strings for select and multiselect fields. Lists are
   arrays of strings and colours are `#RRGGBB`. Leave unknown fields out; don't invent answers.
3. Show a short table (field → value), then list the recommended fields still missing. Wait for a yes.
4. Write `clients/$STUDIO_CLIENT/.answers.json` as `{"answers": {...}}`, run `./studio intake $STUDIO_CLIENT clients/$STUDIO_CLIENT/.answers.json`
   (it removes the file). That merges the answers, copies the core facts to `client.json` and regenerates everything.
5. Files the client sent (logo, fonts, intro) go in `brand/` or `assets/`. Set the field to the relative path.

## B. Draft the `find` fields ourselves
1. List the empty fields with `source: "find"`.
2. Sources, in order: `social_links`, `website`, files in `brand/` and `assets/`, then a search for the brand's pages
   if links are missing. Use WebFetch/WebSearch. For videos read titles, captions, descriptions and view counts; don't
   download media unless asked.
3. Draft only what the sources show: hex colours from the site CSS or logo, fonts named in CSS or a brand guide,
   phrases from captions, greeting and sign-off lines, series, disclaimer wording, CTA link or app, hashtags,
   platforms, best posts with views and links, likely audience region, personality, what viewers already know.
4. Never invent logos, licence numbers, figures, disclaimers or rules. Every value gets its source link.
5. Save `clients/$STUDIO_CLIENT/research/<YYYY-MM-DD>-brand-extract.md` (field id | value | source). Show the table and
   write the confirmed values with step A4.

## Also
- Plan and stage are set with the command, not in intake: `./studio plan $STUDIO_CLIENT <tier> …` and
  `./studio stage $STUDIO_CLIENT <stage>`. For a custom deal, add `--price N --reels N --posts N --proposal <link or path>`.
- Client-specific rules that don't fit intake fields (a recurring series format, a sponsor rule, a fixed outro) go in
  `clients/$STUDIO_CLIENT/skills/<name>.md`. Its first line after the title says when to use it. Sessions list these files automatically.
