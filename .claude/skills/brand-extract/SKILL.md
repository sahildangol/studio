---
name: brand-extract
description: Draft the 'find' fields of the current studio client's brand profile from their public pages, website, past reels and files (primary and accent colour, fonts, tone, series, CTA, best posts, disclaimer). Use when a profile has empty 'find' fields or before the first edit.
---

# Brand extract

We don't make clients fill forms: anything we can see ourselves is a `find` field in `schema/intake.json`.
Goal: a draft for Sahil to confirm, never final.

1. Read `schema/intake.json` and `clients/$STUDIO_CLIENT/intake.json`; list the empty fields with `source: "find"`.
2. Sources, in order: `social_links`, `website`, files in `brand/` and `assets/` (logo, brand guide), then search for
   the brand's pages if links are missing. Use WebFetch/WebSearch; for videos read titles, captions, descriptions and
   view counts (don't download media unless asked).
3. Draft only what the sources show: hex colours from the website CSS or logo, fonts named in CSS or the brand guide,
   words and phrases from captions, greeting/sign-off lines, series, disclaimer wording, CTA link or app, hashtags,
   platforms, best posts with views and links, likely audience region, brand personality, what viewers already know.
4. Never invent logos, licence numbers, figures, disclaimers or rules. Mark each value with its source link.
5. Save the draft to `clients/$STUDIO_CLIENT/research/<date>-brand-extract.md` (field id | value | source), append it to
   `index.json`, show Sahil the table, and after he confirms write the values with `client-onboard`.
