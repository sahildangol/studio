// Render the 'ask' questions of schema/intake.json as a calm conversation guide: docs/intake-questionnaire.md
import fs from "node:fs";
import path from "node:path";
import { STUDIO, readJSON } from "../lib/store.js";

const s = readJSON(path.join(STUDIO, "schema/intake.json"));
let out = "# Getting to know your brand\n\nA conversation, not a form: about 5 minutes. Your logo, colours, fonts and past posts we pick up from your pages ourselves.\n\n";
let n = 0, later = [];
for (const sec of s.sections) {
  const qs = sec.fields.filter((f) => f.source === "ask" && f.guide !== false);
  if (!qs.length) continue;
  out += `## ${sec.title}\n_${sec.why}_\n\n`;
  for (const f of qs) {
    n++;
    out += `- ${f.ask}${f.recommended ? "" : " _(if there's time)_"}\n`;
  }
  out += "\n";
}
const finds = s.sections.flatMap((x) => x.fields.filter((f) => f.source === "find").map((f) => f.label));
fs.writeFileSync(path.join(STUDIO, "docs/intake-questionnaire.md"), out);
console.log(`wrote docs/intake-questionnaire.md: ${n} questions to ask, ${finds.length} things we find`);
