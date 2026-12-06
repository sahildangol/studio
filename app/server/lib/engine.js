// Engine runs per job: the mechanical pipeline steps of engine/scripts/reel.py, one at a time per job.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { STUDIO, clientDir, readJSON, writeJSON, now, HttpError } from "./store.js";

const STEPS = ["new", "prep", "tighten", "mix", "render", "status", "clean"];
const active = new Map(); // `${client}/${job}` -> run

function jobDir(clientId, jobId) {
  const d = path.join(clientDir(clientId), "jobs", path.basename(jobId));
  if (!fs.existsSync(path.join(d, "job.json"))) throw new HttpError(404, "no such job");
  return d;
}
const runsDir = (d) => path.join(d, "work", "runs");
const list = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => !f.startsWith(".")).map((name) => ({ name, size: fs.statSync(path.join(d, name)).size })) : []);

export function busyJobs(clientId) {
  return [...active.keys()].filter((k) => k.startsWith(`${clientId}/`)).map((k) => k.slice(clientId.length + 1));
}

export function media(clientId, jobId) {
  const d = jobDir(clientId, jobId);
  const rd = runsDir(d);
  const runs = fs.existsSync(rd) ? fs.readdirSync(rd).filter((f) => f.endsWith(".json")).map((f) => readJSON(path.join(rd, f))).sort((a, b) => b.startedAt.localeCompare(a.startedAt)) : [];
  return {
    input: list(path.join(d, "input")),
    output: list(path.join(d, "output")),
    sheet: fs.existsSync(path.join(d, "work", "sheet.jpg")),
    scaffolded: fs.existsSync(path.join(d, "work", "remotion")),
    running: active.get(`${clientId}/${jobId}`) || null,
    runs: runs.slice(0, 30),
  };
}

export function inputPath(clientId, jobId, name) {
  const base = path.basename(String(name || ""));
  if (!base || base.startsWith(".")) throw new HttpError(400, "file name required");
  const f = path.join(jobDir(clientId, jobId), "input", base);
  if (fs.existsSync(f)) throw new HttpError(409, `${base} is already in input/ (input files are never overwritten); rename it`);
  return { abs: f, name: base };
}

export function jobFile(clientId, jobId, rel) {
  const norm = path.posix.normalize(String(rel || ""));
  if (norm.includes("..") || !(norm.startsWith("input/") || norm.startsWith("output/") || norm === "work/sheet.jpg"))
    throw new HttpError(400, "path must be in input/, output/ or work/sheet.jpg");
  return path.join(jobDir(clientId, jobId), norm);
}

export function run(clientId, jobId, { step, draft } = {}) {
  if (!STEPS.includes(step)) throw new HttpError(400, `step must be one of ${STEPS.join(", ")}`);
  const d = jobDir(clientId, jobId);
  const key = `${clientId}/${jobId}`;
  if (active.get(key)) throw new HttpError(409, `"${active.get(key).step}" is still running for this job`);
  fs.mkdirSync(runsDir(d), { recursive: true });
  const id = `${new Date().toISOString().replace(/[:.]/g, "-")}-${step}-${crypto.randomBytes(2).toString("hex")}`;
  const r = { id, step, draft: !!draft, startedAt: now(), endedAt: null, exitCode: null, ok: null };
  const meta = path.join(runsDir(d), `${id}.json`), log = path.join(runsDir(d), `${id}.log`);
  writeJSON(meta, r);
  const args = ["scripts/reel.py", step, "--client", clientId, "--job", path.basename(jobId)];
  if (step === "render" && draft) args.push("--draft");
  const out = fs.openSync(log, "a");
  const child = spawn("python3", args, { cwd: path.join(STUDIO, "engine"), stdio: ["ignore", out, out], env: { ...process.env, STUDIO_CLIENT: clientId } });
  active.set(key, r);
  child.on("exit", (code) => {
    fs.closeSync(out);
    Object.assign(r, { endedAt: now(), exitCode: code, ok: code === 0 });
    writeJSON(meta, r);
    active.delete(key);
  });
  return r;
}

export function readRun(clientId, jobId, runId) {
  if (!/^[\w-]+$/.test(runId)) throw new HttpError(400, "bad run id");
  const d = runsDir(jobDir(clientId, jobId));
  const r = readJSON(path.join(d, `${runId}.json`), null);
  if (!r) throw new HttpError(404, "no such run");
  let text = "";
  try { text = fs.readFileSync(path.join(d, `${runId}.log`), "utf8").replace(/\x1b\[[0-9;]*m/g, "").split("\n").slice(-300).join("\n"); } catch {}
  return { ...r, text };
}
