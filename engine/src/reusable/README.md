# Shared reusable library

1. Search [`registry.json`](./registry.json) (each row says when to use it), open only the matching module.
2. See everything drawn with a client's own colours and fonts: `.venv/bin/python scripts/library.py --client <id>` from
   `engine/`, then open `out/library/<id>/index.html` (`--only REGEX` for a few parts).
3. Nothing fits: build it from `LookKit.tsx` with the values in `look.ts` (tone, shadow, radius, `type()`, `appear()`), then
   add a gallery case in `../gallery/` (`face.cases.tsx` for anything on footage: `face.mp4` there is a stand-in clip) and a registry row in the same task. `python3 scripts/check_registry.py` must pass.

Look rules: depth, never black outlines; true gold only for gold and money; red only for loss or warning; text ≥ 30 px at
reel size; ≤ 4 % overshoot, no jitter. A colour, tone or shadow never
switches in one frame (`on > 0.5 ? a : b`): blend it with `mixHex`, `Swap` or `LiftLayer`. Keep modules series-neutral: no episode copy, fixed claims, or series labels.
