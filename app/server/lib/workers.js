// Delegated agy/oc jobs, read from Baton's logs (~/.claude/baton/logs/<UTC>-<worker>-<pid>.log).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { HttpError } from "./store.js";

const LOGS = path.join(os.homedir(), ".claude/baton/logs");
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };

export function listWorkers() {
  if (!fs.existsSync(LOGS)) return [];
  return fs.readdirSync(LOGS).filter((f) => f.endsWith(".log")).map((name) => {
    const st = fs.statSync(path.join(LOGS, name));
    const m = name.match(/^(\d{8}T\d{6}Z)-([a-z]+)-(\d+)\.log$/);
    const startedAt = m ? `${m[1].slice(0, 4)}-${m[1].slice(4, 6)}-${m[1].slice(6, 8)}T${m[1].slice(9, 11)}:${m[1].slice(11, 13)}:${m[1].slice(13, 15)}Z` : st.birthtime.toISOString();
    return { name, worker: m?.[2] || "?", startedAt, sizeBytes: st.size, running: m ? alive(Number(m[3])) : false };
  }).sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 30);
}

export function readWorker(name) {
  if (!/^[\w.-]+\.log$/.test(name)) throw new HttpError(400, "bad name");
  const f = path.join(LOGS, name);
  if (!fs.existsSync(f)) throw new HttpError(404, "no such log");
  const text = fs.readFileSync(f, "utf8").replace(/\x1b\[[0-9;]*m/g, "").split("\n").slice(-400).join("\n");
  return { name, text };
}
