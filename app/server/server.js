// Studio dashboard: read-only, local only. GET / = the page, GET /api/overview = the data, GET /api/client/<id> = one client,
// GET /file/<id>/(assets|brand)/<image> = a client image (computed from files on each request).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import * as S from "./lib/store.js";

const PORT = Number(process.env.PORT || 4317);
const PAGE = path.join(S.STUDIO, "app/dashboard.html");

const IMG = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml" };
const isClient = (id) => fs.existsSync(path.join(S.CLIENTS, id, "client.json"));

/** Everything the client page shows, read-only. */
function clientPage(id) {
  const dir = path.join(S.CLIENTS, id), m = new Date().toISOString().slice(0, 7);
  const skillsDir = path.join(dir, "skills");
  const skills = fs.existsSync(skillsDir) ? fs.readdirSync(skillsDir).filter((f) => f.endsWith(".md")).map((f) => {
    const lines = fs.readFileSync(path.join(skillsDir, f), "utf8").split("\n");
    return { file: f, title: (lines.find((l) => l.startsWith("# ")) || f).replace(/^# /, ""), about: lines.find((l) => l.trim() && !l.startsWith("#")) || "" };
  }) : [];
  const d = S.clientDetail(id);
  return { month: m, today: new Date().toISOString().slice(0, 10), planLabel: S.planLabel(d.client.plan), ...d, jobs: S.listJobs(id), billing: S.billingFor(id, m), stats: S.readStats(id),
    medianViews: S.medianViews(id), log: S.readLog(id, 30).reverse(), skills };
}

http.createServer((req, res) => {
  try {
    if (req.method !== "GET") { res.writeHead(405); return res.end(); }
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/overview") {
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
      return res.end(JSON.stringify(S.overview()));
    }
    let m = url.pathname.match(/^\/api\/client\/([a-z0-9-]+)$/);
    if (m) {
      if (!isClient(m[1])) { res.writeHead(404, { "content-type": "application/json" }); return res.end(JSON.stringify({ error: "no such client" })); }
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
      return res.end(JSON.stringify(clientPage(m[1])));
    }
    m = url.pathname.match(/^\/file\/([a-z0-9-]+)\/((?:assets|brand)\/[^]+)$/);
    if (m && isClient(m[1])) {
      const dir = path.join(S.CLIENTS, m[1]), file = path.resolve(dir, decodeURIComponent(m[2])), type = IMG[path.extname(file).toLowerCase()];
      if (type && file.startsWith(dir + path.sep) && fs.existsSync(file)) { res.writeHead(200, { "content-type": type }); return res.end(fs.readFileSync(file)); }
    }
    if (url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(PAGE));
    }
    res.writeHead(404); res.end();
  } catch (e) {
    console.error(e);
    if (!res.headersSent) res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: e.message }));
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`studio dashboard on http://localhost:${PORT}  (git pull to see the team's latest work)`);
  if (!process.env.NO_OPEN) spawn("open", [`http://localhost:${PORT}`], { stdio: "ignore", detached: true }).unref();
});
