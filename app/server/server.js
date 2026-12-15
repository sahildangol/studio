// Studio dashboard: read-only, local only. GET / = the page, GET /api/overview = the data (computed from files on each request).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import * as S from "./lib/store.js";

const PORT = Number(process.env.PORT || 4317);
const PAGE = path.join(S.STUDIO, "app/dashboard.html");

http.createServer((req, res) => {
  try {
    if (req.method !== "GET") { res.writeHead(405); return res.end(); }
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/overview") {
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
      return res.end(JSON.stringify(S.overview()));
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
