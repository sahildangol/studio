# Source libraries

- Shared code any client can use: [`reusable/`](./reusable/), indexed in [`reusable/registry.json`](./reusable/registry.json).
  Brand values only via `theme.ts` tokens, never hardcoded.
- A client's own series (Gold Files, NEPSE Files…): `../../clients/<client>/series/`, indexed in that folder's
  `registry.json`. Never imported by the engine or by another client.

Search the registries, then open only matching modules and required imports. Keep episode-specific scenes in
`../../clients/<client>/jobs/<job>/work/remotion/`. `python3 scripts/check_registry.py` checks both.
