// Studio dashboard, local only. Client overview is read-only. The private meeting log has its own routes.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import * as S from "./lib/store.js";
import { listMeetings, rejectMeeting, saveMeeting } from "./lib/meetings.js";

const PORT = Number(process.env.PORT || 4317);
const PAGE = path.join(S.STUDIO, "app/dashboard.html");
const MEETINGS_JS = path.join(S.STUDIO, "app/meetings.js");

function json(res, status, data) {
  res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
}

async function body(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") throw new S.HttpError(415, "use application/json");
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= 256 * 1024) chunks.push(chunk);
  }
  if (size > 256 * 1024) throw new S.HttpError(413, "meeting notes are too large");
  let parsed;
  try { parsed = JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { throw new S.HttpError(400, "invalid JSON"); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new S.HttpError(400, "expected a meeting object");
  return parsed;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const meeting = url.pathname.match(/^\/api\/meetings(?:\/([^/]+)(\/reject)?)?$/);
    if (meeting) {
      const host = req.headers.host;
      if (!/^(?:localhost|127\.0\.0\.1)(?::\d+)?$/.test(host || "") ||
          (req.headers.origin && req.headers.origin !== `http://${host}`))
        return json(res, 403, { error: "Use the local Studio dashboard" });
      const [, id, rejection] = meeting;
      if (req.method === "GET" && !id) return json(res, 200, listMeetings());
      if (req.method === "POST" && !id) return json(res, 201, saveMeeting(await body(req)));
      if (req.method === "PUT" && id && !rejection) return json(res, 200, saveMeeting(await body(req), id));
      if (req.method === "POST" && rejection) return json(res, 200, rejectMeeting(id, await body(req)));
      return json(res, 405, { error: "method not allowed" });
    }
    if (req.method !== "GET") { res.writeHead(405); return res.end(); }
    if (url.pathname === "/meetings.js") {
      res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
      return res.end(fs.readFileSync(MEETINGS_JS));
    }
    if (url.pathname === "/api/overview") {
      return json(res, 200, S.overview());
    }
    if (url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(PAGE));
    }
    res.writeHead(404); res.end();
  } catch (e) {
    if (!e.status) console.error(e);
    if (!res.headersSent) return json(res, e.status || 500, { error: e.message });
    res.end();
  }
});
server.listen(PORT, "127.0.0.1", () => {
  const url = `http://localhost:${server.address().port}`;
  console.log(`studio dashboard on ${url}  (git pull to see the team's latest work)`);
  if (!process.env.NO_OPEN) spawn("open", [url], { stdio: "ignore", detached: true }).unref();
});
