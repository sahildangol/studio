// Studio dashboard, local only (127.0.0.1). View everything; edit scripts, job status/dates and the client profile.
// GET  /                                  the page
// GET  /api/overview · /api/client/<id> · /api/job/<id>/<job> · /api/schema
// GET  /file/<id>/(assets|brand)/<image>  a client image
// PUT  /api/job/<id>/<job>/file/<script|brief|research>  {text}
// PATCH /api/job/<id>/<job>               {title?, status?, due?, publish?}
// PATCH /api/client/<id>/intake           {answers}
// Writes go through lib/store.js (logging, status.md, generated files). Every write needs JSON + `X-Studio: 1`, and a
// same-origin (or absent) Origin, so other websites can't post to this server.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import * as S from "./lib/store.js";

const PORT = Number(process.env.PORT || 4317);
const PAGE = path.join(S.STUDIO, "app/dashboard.html");
const HOSTS = new Set([`localhost:${PORT}`, `127.0.0.1:${PORT}`]);
const ORIGINS = new Set([...HOSTS].map((h) => `http://${h}`));
const IMG = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml" };
const FILES = { script: "input/script.md", brief: "input/brief.md", research: "research.md" }; // fixed map: no paths from the browser
const ID = "([a-z0-9-]+)";

const isClient = (id) => fs.existsSync(path.join(S.CLIENTS, id, "client.json"));
const jobDir = (id, job) => path.join(S.CLIENTS, id, "jobs", job);
const need = (ok, status, msg) => { if (!ok) throw new S.HttpError(status, msg); };
const json = (res, code, body) => { res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" }); res.end(JSON.stringify(body)); };
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8") : "");
const mtime = (f) => (fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0);

function clientPage(id) {
  const d = S.clientDetail(id);
  return { today: new Date().toISOString().slice(0, 10), planLabel: S.planLabel(d.client.plan), ...d,
    jobs: S.listJobs(id), log: S.readLog(id, 40).reverse() };
}
function jobPage(id, job) {
  const j = S.listJobs(id).find((x) => x.id === job);
  need(j, 404, "no such job");
  const files = Object.fromEntries(Object.entries(FILES).map(([k, rel]) => [k, read(path.join(jobDir(id, job), rel))]));
  const mtimes = Object.fromEntries(Object.entries(FILES).map(([k, rel]) => [k, mtime(path.join(jobDir(id, job), rel))]));
  return { clientId: id, clientName: S.clientDetail(id).client.name, statuses: S.JOB_STATUSES, job: j, files, mtimes };
}
function body(req) {
  return new Promise((resolve, reject) => {
    let n = 0; const chunks = [];
    req.on("data", (c) => { n += c.length; if (n > 1e6) { reject(new S.HttpError(413, "too large")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}")); } catch { reject(new S.HttpError(400, "bad JSON")); } });
    req.on("error", reject);
  });
}

async function handle(req, res) {
  need(HOSTS.has(req.headers.host || ""), 403, "bad host");
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname;
  let m;

  if (req.method === "GET") {
    if (p === "/") { res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }); return res.end(fs.readFileSync(PAGE)); }
    if (p === "/api/overview") return json(res, 200, S.overview());
    if (p === "/api/schema") return json(res, 200, JSON.parse(read(path.join(S.STUDIO, "schema/intake.json"))));
    if ((m = p.match(new RegExp(`^/api/client/${ID}$`)))) { need(isClient(m[1]), 404, "no such client"); return json(res, 200, clientPage(m[1])); }
    if ((m = p.match(new RegExp(`^/api/job/${ID}/${ID}$`)))) { need(isClient(m[1]), 404, "no such client"); return json(res, 200, jobPage(m[1], m[2])); }
    if ((m = p.match(new RegExp(`^/file/${ID}/((?:assets|brand)/.+)$`))) && isClient(m[1])) {
      const dir = path.join(S.CLIENTS, m[1]), file = path.resolve(dir, decodeURIComponent(m[2])), type = IMG[path.extname(file).toLowerCase()];
      if (type && file.startsWith(dir + path.sep) && fs.existsSync(file)) { res.writeHead(200, { "content-type": type }); return res.end(fs.readFileSync(file)); }
    }
    return json(res, 404, { error: "not found" });
  }

  // ---------- writes ----------
  need(req.method === "PUT" || req.method === "PATCH", 405, "method not allowed");
  need(req.headers["x-studio"] === "1", 403, "missing X-Studio header");
  need(!req.headers.origin || ORIGINS.has(req.headers.origin), 403, "bad origin");
  need((req.headers["content-type"] || "").startsWith("application/json"), 415, "JSON only");
  const b = await body(req);

  if (req.method === "PUT" && (m = p.match(new RegExp(`^/api/job/${ID}/${ID}/file/(script|brief|research)$`)))) {
    const [, id, job, name] = m;
    need(isClient(id), 404, "no such client");
    const j = S.listJobs(id).find((x) => x.id === job);
    need(j, 404, "no such job");
    need(typeof b.text === "string", 400, "text required");
    const file = path.join(jobDir(id, job), FILES[name]);
    // Someone (Claude, a teammate, another tab) saved since this page loaded: refuse instead of overwriting their work.
    need(b.force || b.mtime === undefined || b.mtime === mtime(file), 409, "This file changed since you opened it. Copy your edits, reload, and apply them again.");
    S.writeText(file, b.text.endsWith("\n") ? b.text : b.text + "\n");
    S.appendLog(id, { job, title: `Edited ${name}: ${j.title}`, path: `jobs/${job}/${FILES[name]}` });
    S.status(id);
    return json(res, 200, { ok: true, mtime: mtime(file) });
  }
  if (req.method === "PATCH" && (m = p.match(new RegExp(`^/api/job/${ID}/${ID}$`)))) {
    need(isClient(m[1]), 404, "no such client");
    const patch = {};
    for (const k of ["title", "status", "due", "publish"]) if (k in b) patch[k] = b[k] === "" ? null : b[k];
    need(!("title" in patch) || (typeof patch.title === "string" && patch.title.trim()), 400, "title required");
    return json(res, 200, S.patchJob(m[1], m[2], patch));
  }
  if (req.method === "PATCH" && (m = p.match(new RegExp(`^/api/client/${ID}/intake$`)))) {
    need(isClient(m[1]), 404, "no such client");
    need(b.answers && typeof b.answers === "object" && !Array.isArray(b.answers), 400, "answers required");
    S.saveIntake(m[1], b.answers);
    S.appendLog(m[1], { title: `Profile edited: ${Object.keys(b.answers).join(", ")}`, path: "intake.json" });
    return json(res, 200, clientPage(m[1]));
  }
  return json(res, 404, { error: "not found" });
}

http.createServer((req, res) => {
  handle(req, res).catch((e) => {
    if (!(e instanceof S.HttpError)) console.error(e);
    if (!res.headersSent) json(res, e.status || 500, { error: e.message });
    else res.end();
  });
}).listen(PORT, "127.0.0.1", () => {
  console.log(`studio dashboard on http://localhost:${PORT}  (git pull to see the team's latest work)`);
  if (!process.env.NO_OPEN) spawn("open", [`http://localhost:${PORT}`], { stdio: "ignore", detached: true }).unref();
});
