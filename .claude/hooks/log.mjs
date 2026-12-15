#!/usr/bin/env node
// PostToolUse hook (Write|Edit|MultiEdit): when a session saves a client file that matters, record it in
// clients/<id>/log.jsonl and refresh status.md / generated files. Plain code, so the dashboard stays in sync at 0 tokens.
import fs from "node:fs";
import path from "node:path";
import { CLIENTS, appendLog, readJSON, regenerate, status } from "../../app/server/lib/store.js";

const TRACKED = /^(research\/[^/]+\.md|scripts\/[^/]+\.md|jobs\/[^/]+\/(job\.json|[^/]+\.md|input\/[^/]+\.md)|intake\.json|notes\.md|skills\/[^/]+\.md|client\.json|billing\/[^/]+\.json)$/;

function titleOf(abs, rel, id) {
  const job = rel.match(/^jobs\/([^/]+)\/(?!job\.json)/)?.[1];
  if (job) return `${readJSON(path.join(CLIENTS, id, "jobs", job, "job.json"), {}).title || job}: ${path.basename(rel, ".md")}`;
  if (rel.endsWith(".md")) {
    const t = fs.readFileSync(abs, "utf8");
    return t.match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1] || t.match(/^#\s+(.+)$/m)?.[1] || path.basename(rel, ".md");
  }
  if (rel.endsWith("job.json")) return readJSON(abs, {}).title || rel;
  return { "intake.json": "Brand intake updated", "client.json": "Client details updated" }[rel] || rel;
}

try {
  const input = JSON.parse(fs.readFileSync(0, "utf8"));
  const file = input.tool_input?.file_path;
  if (!file) process.exit(0);
  const abs = path.resolve(input.cwd || process.cwd(), file);
  const [id, ...rest] = path.relative(CLIENTS, abs).split(path.sep);
  const rel = rest.join("/");
  if (!id || id.startsWith("..") || !TRACKED.test(rel) || !fs.existsSync(abs)) process.exit(0);

  const entry = { title: titleOf(abs, rel, id), path: rel };
  const job = rel.match(/^jobs\/([^/]+)\//)?.[1];
  if (job) Object.assign(entry, { job, status: readJSON(path.join(CLIENTS, id, "jobs", job, "job.json"), {}).status || null });
  appendLog(id, entry);
  if (rel === "intake.json") regenerate(id); // brand/voice/summary files follow the answers
  else status(id);
} catch (e) {
  // Never block the session over logging; say why on stderr (shown in verbose mode).
  console.error(`log hook: ${e.message}`);
}
process.exit(0);
