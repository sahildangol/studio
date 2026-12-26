# Fetched photos

`placeholder/` holds our own neutral stand-in presenter (`face.mp4`, `face_cut.webm`, made by `scripts/generators/make_placeholder.mjs`): for the library gallery only, never for a reel.

`scripts/media.py fetch "<query>"` keeps only CC0 / public domain / CC BY / CC BY-SA photos ≥1080px wide, saved as RGB JPEG (quality 92) in `<slug>/` with a `credits.json`; `scripts/media.py cutout <jpg>` adds `<name>_cut.png` (RGBA, rembg u2net) beside each input.
Every download appends one provenance row to `assets/licenses/README.md`. Grep that README (the photo index) before fetching again; never add an unlicensed or unattributed image.
Cutouts have alpha, so composite them over the footage backplate rather than flattening on white.
