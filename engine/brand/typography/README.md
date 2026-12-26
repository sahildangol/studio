# Typography

All Google Fonts, SIL OFL 1.1 (licence texts in `licences/`). Linked into each project's `public/fonts` by `reel.py` and
loaded by `src/reusable/FontGate.tsx`, so a reel can use any of them without setup. Use them through `type(kind)` in
`src/reusable/look.ts`, never by typing a family name.

| Family | Files | `type()` kind | Use when |
|---|---|---|---|
| Poppins | 400–900, italics 500–900 | display, number, title, body, label | default for every client without its own font; FinShark uses only this |
| Mukta | 500, 600, 700, 800 | deva | Devanagari sentences and labels |
| Tiro Devanagari Hindi | 400 | official | quoting a Devanagari notice, law or circular |
| IBM Plex Mono | 500, 600 | mono | account, transaction, CRN and BOID numbers (0/O and 1/l/I stay distinct) |
| Instrument Serif | 400, 400 italic | quote | pull quotes and editorial looks for other clients; not FinShark |

A client's own font goes in `clients/<id>/` and its brand tokens, not here. Add a new shared family with a licence row in
`assets/licenses/README.md`, a face in `FontGate.tsx` and a kind in `look.ts`.
