---
name: client-onboard
description: Turn intake answers, meeting notes or a filled questionnaire into the studio client's intake.json (the source for tokens, brand, voice and system files). Use when Sahil pastes meeting notes or answers for the current client.
---

# Client onboard

1. Read `schema/intake.json` (field ids, types, options, `source`) and the current `clients/$STUDIO_CLIENT/intake.json`.
   `ask` fields come from the conversation with the client, `find` fields from `brand-extract`, `studio` fields have defaults.
2. Map what Sahil gave you onto field ids. Use the exact option strings for select/multiselect fields; lists are
   arrays of strings; colours are `#RRGGBB`. Don't invent answers: leave unknown fields out.
3. Show Sahil a short table: field → value, then list required fields still missing.
4. After he confirms, write the merged answers via the app API so the generated files refresh:
   `curl -s -X PUT localhost:4317/api/clients/$STUDIO_CLIENT/intake -H 'content-type: application/json' -d @clients/$STUDIO_CLIENT/.answers.json`
   with `{"answers": {...}}` (write that file first, delete it after). If the app isn't running, write `intake.json` directly and say
   the generated files will refresh next time the app saves.
5. Files the client sent (logo, fonts, intro): copy them into `clients/$STUDIO_CLIENT/brand/` or `assets/` and set the
   field to the relative path.
