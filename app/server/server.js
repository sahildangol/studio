// Studio server: http://localhost:4317 — JSON API (docs/API.md) + the built web app (app/web/dist).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import * as S from "./lib/store.js";
import * as C from "./lib/chats.js";
import { quote } from "./lib/pricing.js";
import { listWorkers, readWorker } from "./lib/workers.js";
import * as E from "./lib/engine.js";

const PORT = Number(process.env.PORT || 4317);
const HOST = "127.0.0.1"; // local only
const DIST = path.join(S.STUDIO, "app/web/dist");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".pdf": "application/pdf",
  ".mp4": "video/mp4", ".mov": "video/quicktime", ".ttf": "font/ttf", ".otf": "font/otf", ".woff2": "font/woff2", ".ico": "image/x-icon" };

const routes = [];
const on = (method, pattern, fn) => routes.push({ method, re: new RegExp(`^${pattern.replace(/:(\w+)/g, "(?<$1>[^/]+)")}$`), fn });

async function body(req, raw = false) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const buf = Buffer.concat(chunks);
  if (raw) return buf;
  if (!buf.length) return {};
  try { return JSON.parse(buf.toString("utf8")); } catch { throw new S.HttpError(400, "invalid JSON"); }
}
const send = (res, code, data) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(data)); };
function sendFile(res, file, req) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new S.HttpError(404, "not found");
  const size = fs.statSync(file).size, type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
  const m = req?.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
  if (m && size) { // video seeking
    let start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    let end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    if (start > end || start >= size) { res.writeHead(416, { "content-range": `bytes */${size}` }); return res.end(); }
    res.writeHead(206, { "content-type": type, "content-range": `bytes ${start}-${end}/${size}`, "accept-ranges": "bytes", "content-length": end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { "content-type": type, "content-length": size, "accept-ranges": "bytes" });
  fs.createReadStream(file).pipe(res);
}
async function saveUpload(req, abs) {
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const tmp = `${abs}.part`;
  await new Promise((ok, fail) => { const w = fs.createWriteStream(tmp); req.pipe(w); w.on("finish", ok); w.on("error", fail); req.on("error", fail); });
  if (!fs.statSync(tmp).size) { fs.unlinkSync(tmp); throw new S.HttpError(400, "empty file"); }
  fs.renameSync(tmp, abs);
}

// ----- clients -----
on("GET", "/api/clients", () => S.listClients());
on("POST", "/api/clients", async ({ req }) => S.createClient((await body(req)).name));
on("GET", "/api/clients/:id", ({ p }) => S.clientDetail(p.id));
on("PATCH", "/api/clients/:id", async ({ req, p }) => S.patchClient(p.id, await body(req)));
on("DELETE", "/api/clients/:id", async ({ req, p }) => {
  S.clientDir(p.id);
  const busy = E.busyJobs(p.id);
  if (busy.length) throw new S.HttpError(409, `the engine is still running for ${busy.join(", ")}; wait for it to finish`);
  const { confirmName } = await body(req);
  return S.deleteClient(p.id, confirmName, () => C.closeClient(p.id));
});
on("PUT", "/api/clients/:id/intake", async ({ req, p }) => S.saveIntake(p.id, (await body(req)).answers));
on("PUT", "/api/clients/:id/files", async ({ req, p, q }) => {
  const { abs, rel } = S.clientPath(p.id, q.get("path"));
  await saveUpload(req, abs);
  return { path: rel };
});
on("GET", "/api/clients/:id/files", ({ req, res, p, q }) => { sendFile(res, S.clientPath(p.id, q.get("path"), ["brand/", "assets/"]).abs, req); });

// ----- documents + memory -----
on("GET", "/api/clients/:id/docs", ({ p }) => S.listDocs(p.id));
on("GET", "/api/clients/:id/doc", ({ p, q }) => S.readDoc(p.id, q.get("path")));
on("PUT", "/api/clients/:id/doc", async ({ req, p, q }) => S.writeDoc(p.id, q.get("path"), (await body(req)).text));
on("GET", "/api/clients/:id/memory", ({ p }) => S.memory(p.id));
on("GET", "/api/overview", () => S.overview());

// ----- engine (per job) -----
on("GET", "/api/clients/:id/jobs/:jobId/media", ({ p }) => E.media(p.id, p.jobId));
on("PUT", "/api/clients/:id/jobs/:jobId/input", async ({ req, p, q }) => { const f = E.inputPath(p.id, p.jobId, q.get("name")); await saveUpload(req, f.abs); return { name: f.name }; });
on("GET", "/api/clients/:id/jobs/:jobId/file", ({ req, res, p, q }) => { sendFile(res, E.jobFile(p.id, p.jobId, q.get("path")), req); });
on("POST", "/api/clients/:id/jobs/:jobId/engine", async ({ req, p }) => E.run(p.id, p.jobId, await body(req)));
on("GET", "/api/clients/:id/jobs/:jobId/runs/:runId", ({ p }) => E.readRun(p.id, p.jobId, p.runId));
on("GET", "/api/schema/intake", () => S.readJSON(path.join(S.STUDIO, "schema/intake.json")));

// ----- jobs + billing -----
on("GET", "/api/clients/:id/jobs", ({ p }) => S.listJobs(p.id));
on("POST", "/api/clients/:id/jobs", async ({ req, p }) => S.createJob(p.id, await body(req)));
on("PATCH", "/api/clients/:id/jobs/:jobId", async ({ req, p }) => S.patchJob(p.id, p.jobId, await body(req)));
on("GET", "/api/clients/:id/billing/:month", ({ p }) => S.getBilling(p.id, p.month));
on("PUT", "/api/clients/:id/billing/:month", async ({ req, p }) => S.putBilling(p.id, p.month, await body(req)));

// ----- chats -----
on("GET", "/api/clients/:id/chats", ({ p }) => C.listChats(p.id));
on("POST", "/api/clients/:id/chats", async ({ req, p }) => C.createChat(p.id, await body(req)));
on("POST", "/api/clients/:id/chats/from-checkpoint", async ({ req, p }) => {
  const { fromChatId } = await body(req);
  const from = C.getChat(fromChatId);
  if (from.chat.clientId !== p.id) throw new S.HttpError(400, "that chat belongs to another client");
  const lastAssistant = [...from.events].reverse().find((e) => e.t === "assistant")?.text || "";
  const seed = `Earlier chat "${from.chat.title}" (${from.chat.id}, session ${from.chat.sessionId || "n/a"}), ${from.chat.turns} turns. ` +
    `Its last answer (trimmed):\n${lastAssistant.slice(0, 1500)}`;
  return C.createChat(p.id, { kind: from.chat.kind, jobId: from.chat.jobId, model: from.chat.model, title: `${from.chat.title} (cont.)`, seed });
});
on("GET", "/api/chats/:chatId", ({ p }) => C.getChat(p.chatId));
on("GET", "/api/chats/:chatId/events", ({ res, p }) => { C.subscribe(p.chatId, res); });
on("POST", "/api/chats/:chatId/messages", async ({ req, res, p }) => { C.send(p.chatId, (await body(req)).text); send(res, 202, { ok: true }); });
on("POST", "/api/chats/:chatId/stop", ({ p }) => C.stop(p.chatId));
on("PATCH", "/api/chats/:chatId", async ({ req, p }) => C.patchChat(p.chatId, await body(req)));
on("POST", "/api/chats/:chatId/plan", async ({ req, p }) => C.setPlan(p.chatId, (await body(req)).on));
on("POST", "/api/chats/:chatId/approve", ({ p }) => C.approve(p.chatId));
on("POST", "/api/chats/:chatId/wrap", ({ p }) => C.wrap(p.chatId, "manual"));

// ----- usage, workers, pricing -----
on("GET", "/api/usage", () => {
  const perClient = {};
  for (const c of S.listClients()) perClient[c.id] = Math.round(C.listChats(c.id).reduce((s, x) => s + (x.costUsd || 0), 0) * 100) / 100;
  return { ...C.usage, ...C.openCounts(), perClient };
});
on("GET", "/api/workers", () => listWorkers());
on("GET", "/api/workers/:name", ({ p }) => readWorker(p.name));
on("GET", "/api/pricing", () => S.PRICING());
on("POST", "/api/quote", async ({ req }) => quote(await body(req)));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname.startsWith("/api/")) {
      for (const r of routes) {
        if (r.method !== req.method) continue;
        const m = url.pathname.match(r.re);
        if (!m) continue;
        const p = Object.fromEntries(Object.entries(m.groups || {}).map(([k, v]) => [k, decodeURIComponent(v)]));
        const out = await r.fn({ req, res, p, q: url.searchParams });
        if (!res.headersSent && out !== undefined) send(res, 200, out);
        return;
      }
      throw new S.HttpError(404, "no such endpoint");
    }
    // Built web app with SPA fallback.
    if (!fs.existsSync(DIST)) { res.writeHead(200, { "content-type": "text/plain" }); return res.end("Web app not built: cd app/web && npm run build (or use the Vite dev server on :5173)."); }
    const f = path.normalize(path.join(DIST, url.pathname));
    if (f.startsWith(DIST) && fs.existsSync(f) && fs.statSync(f).isFile()) return sendFile(res, f, req);
    return sendFile(res, path.join(DIST, "index.html"));
  } catch (e) {
    const code = e.status || (e.code === "ENOENT" ? 404 : 500);
    if (code === 500) console.error(e);
    if (!res.headersSent) send(res, code, { error: e.message });
    else res.end();
  }
});

C.rebuildChatIndex();
server.listen(PORT, HOST, () => {
  console.log(`studio server on http://localhost:${PORT}`);
  // Claude Code ignores .claude/settings.json permissions in a folder it hasn't been told to trust, so unattended chats get blocked.
  const trusted = S.readJSON(path.join(os.homedir(), ".claude.json"), {}).projects?.[S.STUDIO]?.hasTrustDialogAccepted;
  if (!trusted) console.warn(`warning: Claude Code doesn't trust ${S.STUDIO} yet, so chats will be denied tools. Run \`claude\` there once and accept the trust prompt.`);
});
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => { C.shutdown(); process.exit(0); });
