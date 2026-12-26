// Render the gallery's neutral stand-in presenter: node scripts/generators/make_placeholder.mjs   (from engine/)
// → assets/media/placeholder/face.mp4 and face_cut.webm (alpha), used by scripts/library.py as face.mp4 / face_cut.webm.
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";

const out = "assets/media/placeholder";
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: "src/gallery/placeholder.tsx" });
const comps = await getCompositions(serveUrl);
const get = (id) => comps.find((c) => c.id === id);
await renderMedia({ composition: get("face"), serveUrl, codec: "h264", crf: 20, muted: true, outputLocation: `${out}/face.mp4`, logLevel: "error" });
await renderMedia({ composition: get("cut"), serveUrl, codec: "vp9", crf: 32, muted: true, imageFormat: "png", pixelFormat: "yuva420p", outputLocation: `${out}/face_cut.webm`, logLevel: "error" });
fs.rmSync(serveUrl, { recursive: true, force: true });
console.log("placeholder clips written to", out);
