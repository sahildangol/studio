// Render the still frames of every composition in a Remotion bundle, one browser for all (used by library.py).
// node scripts/library_render.mjs <bundleDir> <outDir> [idRegex]     env: REMOTION_BRAND_TOKENS
import fs from "node:fs";
import path from "node:path";
import { getCompositions, openBrowser, renderStill } from "@remotion/renderer";

const [bundle, out, filter = ""] = process.argv.slice(2);
const envVariables = { REMOTION_BRAND_TOKENS: process.env.REMOTION_BRAND_TOKENS ?? "{}" };
const browser = await openBrowser("chrome");
const comps = (await getCompositions(bundle, { envVariables, puppeteerInstance: browser })).filter((c) => new RegExp(filter, "i").test(c.id));
fs.mkdirSync(out, { recursive: true });
const jobs = comps.flatMap((c) => (c.props?.stills ?? [c.durationInFrames / 30 - 0.1]).map((s) => ({ c, s })));
let next = 0;
let failed = 0;
const worker = async () => {
  while (next < jobs.length) {
    const { c, s } = jobs[next++];
    const frame = Math.max(0, Math.min(c.durationInFrames - 1, Math.round(s * 30)));
    try {
      await renderStill({ composition: c, serveUrl: bundle, output: path.join(out, `${c.id}@${s}.png`), frame, envVariables, puppeteerInstance: browser, inputProps: {}, overwrite: true, scale: 0.5, logLevel: "error" });
    } catch (e) {
      failed++;
      console.error(`FAIL ${c.id}@${s}: ${String(e.message ?? e).split("\n")[0]}`);
    }
  }
};
await Promise.all(Array.from({ length: 6 }, worker));
await browser.close({ silent: true });
console.log(`${jobs.length - failed}/${jobs.length} stills`);
process.exit(failed ? 1 : 0);
