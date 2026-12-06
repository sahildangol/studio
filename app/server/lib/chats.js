// Chat manager: each chat is one persistent Claude Code session bound to one client.
// A live chat keeps one `claude -p --input-format stream-json` process open, so every message lands in the
// same conversation with a warm cache. Closed chats come back with --resume <sessionId>.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import { STUDIO, clientDir, readJSON, writeJSON, now, status, appendIndex, updateIndex, HttpError } from "./store.js";

const MAX_OPEN = Number(process.env.STUDIO_MAX_CHATS || 4);
const IDLE_MS = 15 * 60 * 1000;          // close a session after this long without messages
const RECAP_IDLE_MS = 10 * 60 * 1000;    // ...but first save a recap while the prompt cache is still warm
const CONTEXT_LIMIT = 100_000;           // a turn this large means the session is heavy: recap and start fresh
const RECAP_PROMPT = "[studio recap] Write a handoff recap of this whole chat so far, so a fresh session can continue from it without the transcript. " +
  "Under 150 words, plain bullets: goal, decisions made, files saved (paths), open questions, next step. Don't use any tools; reply with the recap only.";
const MODELS = { sonnet: "sonnet", opus: "opus" };
const KINDS = ["research", "script", "edit", "general"];
const CLAUDE = process.env.CLAUDE_BIN || "claude";

const live = new Map();   // chatId -> { child, busy, lastUsed, subs:Set, procCost, stderr:[], lastStatus }
const usageFile = path.join(STUDIO, "app/server/.usage.json");
export const usage = readJSON(usageFile, { fiveHour: null, sevenDay: null, updatedAt: null });

const chatFiles = (clientId, chatId) => {
  const d = path.join(clientDir(clientId), "chats");
  return { json: path.join(d, `${chatId}.json`), log: path.join(d, `${chatId}.jsonl`) };
};
const chatIndexFile = path.join(STUDIO, "app/server/.chat-index.json"); // chatId -> clientId (rebuilt on start)
let chatIndex = {};
export function contextLimit() { return CONTEXT_LIMIT; }
export function rebuildChatIndex() {
  chatIndex = {};
  const root = path.join(STUDIO, "clients");
  for (const c of fs.existsSync(root) ? fs.readdirSync(root) : []) {
    const d = path.join(root, c, "chats");
    if (c === "_template" || !fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.endsWith(".json")) chatIndex[f.slice(0, -5)] = c;
  }
  writeJSON(chatIndexFile, chatIndex);
}
function load(chatId) {
  const clientId = chatIndex[chatId];
  if (!clientId) throw new HttpError(404, "no such chat");
  const f = chatFiles(clientId, chatId);
  return { chat: readJSON(f.json), files: f };
}
const save = (chat) => writeJSON(chatFiles(chat.clientId, chat.id).json, { ...chat, updatedAt: now() });

function emit(chat, ev, store = true) {
  const e = { ...ev, at: ev.at || now() };
  if (store) fs.appendFileSync(chatFiles(chat.clientId, chat.id).log, JSON.stringify(e) + "\n");
  const l = live.get(chat.id);
  if (l) for (const res of l.subs) res.write(`data: ${JSON.stringify(e)}\n\n`);
}
const state = (chat) => {
  const l = live.get(chat.id);
  emit(chat, { t: "state", busy: !!l?.busy, running: !!l?.child }, false);
};

// ---------- public API ----------
export function listChats(clientId) {
  const d = path.join(clientDir(clientId), "chats");
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => readJSON(path.join(d, f)))
    .map((c) => ({ ...c, live: { running: !!live.get(c.id)?.child, busy: !!live.get(c.id)?.busy } }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function createChat(clientId, { kind = "general", jobId = null, model = "sonnet", title, seed } = {}) {
  clientDir(clientId);
  if (!KINDS.includes(kind)) throw new HttpError(400, `kind must be one of ${KINDS.join(", ")}`);
  if (!MODELS[model]) throw new HttpError(400, "model must be sonnet or opus");
  let job = null;
  if (jobId) {
    job = readJSON(path.join(clientDir(clientId), "jobs", path.basename(jobId), "job.json"), null);
    if (!job) throw new HttpError(404, "no such job");
  }
  const id = `${new Date().toISOString().slice(0, 10)}-${crypto.randomBytes(3).toString("hex")}`;
  const t = now();
  const chat = { id, clientId, jobId: job?.id || null, kind, title: title || `${kind}${job ? ` · ${job.title}` : ""}`,
    titleAuto: !title, model, plan: false, sessionId: null, createdAt: t, updatedAt: t, costUsd: 0, turns: 0, seed: seed || null };
  save(chat);
  fs.writeFileSync(chatFiles(clientId, id).log, "");
  chatIndex[id] = clientId; writeJSON(chatIndexFile, chatIndex);
  appendIndex(clientId, { type: "chat", id, jobId: chat.jobId, title: chat.title, path: `chats/${id}.json` });
  return chat;
}

export function getChat(chatId) {
  const { chat, files } = load(chatId);
  const events = fs.readFileSync(files.log, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const l = live.get(chatId);
  return { chat, events, live: { running: !!l?.child, busy: !!l?.busy } };
}

export function subscribe(chatId, res) {
  const { events } = getChat(chatId);
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
  for (const e of events) res.write(`data: ${JSON.stringify(e)}\n\n`);
  const l = ensureLive(chatId);
  l.subs.add(res);
  res.write(`data: ${JSON.stringify({ t: "state", busy: !!l.busy, running: !!l.child })}\n\n`);
  const ping = setInterval(() => res.write(": ping\n\n"), 25000);
  res.on("close", () => { clearInterval(ping); l.subs.delete(res); });
}

export function patchChat(chatId, { model, title } = {}) {
  const { chat } = load(chatId);
  if (model) {
    if (!MODELS[model]) throw new HttpError(400, "model must be sonnet or opus");
    if (model !== chat.model) { chat.model = model; restartLater(chatId); }
  }
  if (title) { chat.title = title; chat.titleAuto = false; updateIndex(chat.clientId, chat.id, { title }); }
  save(chat);
  return chat;
}

export function setPlan(chatId, on) {
  const { chat } = load(chatId);
  chat.plan = !!on;
  if (on) chat.model = "opus";
  save(chat); restartLater(chatId);
  emit(chat, { t: "system", text: on ? "Plan mode on (Opus, read-only) from the next message." : "Plan mode off." });
  return chat;
}

export function approve(chatId) {
  const { chat } = load(chatId);
  chat.plan = false; chat.model = "sonnet";
  save(chat); restartLater(chatId);
  emit(chat, { t: "system", text: "Plan approved: switching to Sonnet with edits on." });
  return send(chatId, "Plan approved. Implement it now, following the plan step by step.");
}

export function send(chatId, text) {
  if (!text || !String(text).trim()) throw new HttpError(400, "text required");
  const { chat } = load(chatId);
  const l = ensureLive(chatId);
  if (l.busy) throw new HttpError(409, l.summarizing ? "saving a recap of this chat, one moment" : "this chat is still working; wait or press Stop");
  if (l.restart && l.child) { l.restart = false; kill(chatId, "restart"); }
  if (!l.child) {
    const open = [...live.values()].filter((x) => x.child);
    if (open.length >= MAX_OPEN) {
      const idle = [...live.entries()].filter(([, x]) => x.child && !x.busy).sort((a, b) => a[1].lastUsed - b[1].lastUsed)[0];
      if (!idle) throw new HttpError(429, `all ${MAX_OPEN} chats are busy; wait for one to finish`);
      kill(idle[0], "make room");
    }
    start(chat, l);
  }
  // Status checkpoint: prepend the status block whenever it changed since this chat last saw it.
  const st = status(chat.clientId).line;
  const content = st !== l.lastStatus ? `<studio-status>${st}</studio-status>\n\n${text}` : text;
  l.lastStatus = st;
  emit(chat, { t: "user", text: String(text) });
  if (chat.titleAuto && chat.turns === 0) {
    chat.title = `${chat.kind}: ${String(text).replace(/\s+/g, " ").slice(0, 60)}`;
    updateIndex(chat.clientId, chat.id, { title: chat.title });
  }
  chat.turns += 1; chat.turnsSinceRecap = (chat.turnsSinceRecap || 0) + 1; save(chat);
  l.busy = true; l.lastUsed = Date.now(); state(chat);
  l.child.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content } }) + "\n");
  return { ok: true };
}

/** Save a short recap from the live session (cheap: cache is warm), then close it. Next message starts fresh from the recap. */
export function wrap(chatId, why = "wrap") {
  const { chat } = load(chatId);
  const l = live.get(chatId);
  if (!l?.child) return { ok: true, note: "no open session" };
  if (l.busy) throw new HttpError(409, "this chat is still working; wait or press Stop");
  if (!chat.turnsSinceRecap) { kill(chatId, "quiet"); return { ok: true, note: "nothing new to recap" }; }
  l.summarizing = true; l.recapText = ""; l.busy = true; l.lastUsed = Date.now(); l.recapWhy = why;
  state(chat);
  l.child.stdin.write(JSON.stringify({ type: "user", message: { role: "user", content: RECAP_PROMPT } }) + "\n");
  return { ok: true };
}

export function stop(chatId) {
  const { chat } = load(chatId);
  const l = live.get(chatId);
  if (!l?.child || !l.busy) return { ok: true };
  try {
    l.child.stdin.write(JSON.stringify({ type: "control_request", request_id: crypto.randomUUID(), request: { subtype: "interrupt" } }) + "\n");
  } catch { /* fall through to kill */ }
  setTimeout(() => { if (live.get(chatId)?.busy) kill(chatId, "stopped"); }, 4000);
  emit(chat, { t: "system", text: "Stopping…" });
  return { ok: true };
}

export function openCounts() {
  const v = [...live.values()];
  return { openChats: v.filter((x) => x.child).length, busyChats: v.filter((x) => x.busy).length, maxChats: MAX_OPEN };
}
/** Stop every live chat of a client and forget its chats (before the client folder is moved away). */
export function closeClient(clientId) {
  for (const [chatId, c] of Object.entries(chatIndex)) {
    if (c !== clientId) continue;
    const l = live.get(chatId);
    if (l) { kill(chatId, "client deleted"); for (const res of l.subs) { try { res.end(); } catch {} } live.delete(chatId); }
    delete chatIndex[chatId];
  }
  writeJSON(chatIndexFile, chatIndex);
}
export function shutdown() { for (const id of live.keys()) kill(id, "server stopped"); }

// ---------- process handling ----------
function ensureLive(chatId) {
  let l = live.get(chatId);
  if (!l) { l = { child: null, busy: false, lastUsed: Date.now(), subs: new Set(), procCost: 0, stderr: [], lastStatus: null, restart: false, summarizing: false, recapText: "" }; live.set(chatId, l); }
  return l;
}
function restartLater(chatId) { const l = live.get(chatId); if (l?.child) l.restart = true; }

function kill(chatId, why) {
  const l = live.get(chatId);
  if (!l?.child) return;
  const child = l.child;
  l.child = null; l.busy = false; l.procCost = 0; l.summarizing = false;
  child.removeAllListeners("exit");
  try { child.stdin.end(); } catch {}
  child.kill("SIGTERM");
  setTimeout(() => { try { child.kill("SIGKILL"); } catch {} }, 3000);
  try { const { chat } = load(chatId); state(chat); } catch {}
}

function systemPrompt(chat) {
  const dir = clientDir(chat.clientId);
  const c = readJSON(path.join(dir, "client.json"));
  const job = chat.jobId ? readJSON(path.join(dir, "jobs", chat.jobId, "job.json"), null) : null;
  let summary = "";
  try { summary = fs.readFileSync(path.join(dir, "summary.md"), "utf8"); } catch {}
  return [
    "# STUDIO SESSION",
    `Client: ${c.name} (id: ${chat.clientId}). This chat is bound to this one client: work only in clients/${chat.clientId}/ plus engine/, schema/, pricing.json and .claude/skills/. Never open, list or mention other clients.`,
    `Chat type: ${chat.kind}.${job ? ` Job: ${job.id} "${job.title}" [${job.status}] in clients/${chat.clientId}/jobs/${job.id}/.` : " No job attached."}`,
    `Status: ${status(chat.clientId).line}`,
    "Use the client-context skill before substantive work. Save finished research/scripts in the client folder and append a line to its index.json. Update the job's status in job.json when its stage changes.",
    "Messages may start with <studio-status>…</studio-status>: the latest status block (usage left, payments, open jobs) from the studio app.",
    chat.seed ? `\n## Continued from an earlier chat\n${chat.seed}` : "",
    chat.recap && !chat.sessionId ? `\n## This chat so far (recap from earlier sessions; continue from here)\n${chat.recap}` : "",
    `\n## Client summary (summary.md)\n${summary}`,
  ].join("\n");
}

// Uses the Claude Code login on this Mac (your subscription), never an API key.
function childEnv(clientId) {
  const env = { ...process.env, STUDIO_CLIENT: clientId, CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1" };
  delete env.ANTHROPIC_API_KEY;
  return env;
}

function start(chat, l) {
  const args = ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
    "--model", MODELS[chat.model], "--permission-mode", chat.plan ? "plan" : "acceptEdits",
    // Only the studio's own settings, skills and hooks: no personal ~/.claude settings, plugins or MCP connectors
    // (Gmail, Drive, ...). Saves ~6k tokens per request and keeps client chats away from personal accounts.
    "--setting-sources", "project,local", "--strict-mcp-config",
    "--append-system-prompt", systemPrompt(chat)];
  // Fresh session from the recap when there is one (light context); full resume only as a fallback.
  if (chat.freshNext && chat.recap) { chat.sessionId = null; chat.freshNext = false; save(chat); }
  args[args.indexOf("--append-system-prompt") + 1] = systemPrompt(chat);
  if (chat.sessionId) args.push("--resume", chat.sessionId);
  const child = spawn(CLAUDE, args, {
    cwd: STUDIO,
    env: childEnv(chat.clientId),
    stdio: ["pipe", "pipe", "pipe"],
  });
  l.child = child; l.stderr = []; l.procCost = 0; l.lastStatus = null; l.restart = false; l.announced = false;
  let buf = "";
  child.stdout.on("data", (d) => {
    buf += d;
    let i;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line) continue;
      try { handle(chat.id, JSON.parse(line)); } catch (e) { /* non-JSON noise */ }
    }
  });
  child.stderr.on("data", (d) => { l.stderr.push(String(d)); if (l.stderr.length > 50) l.stderr.shift(); });
  child.stdin.on("error", () => {});
  child.on("exit", (code) => {
    if (l.child !== child) return;
    const wasBusy = l.busy;
    l.child = null; l.busy = false;
    try {
      const { chat: c } = load(chat.id);
      if (code !== 0 || wasBusy) emit(c, { t: "error", text: `Claude exited (code ${code}). ${l.stderr.join("").slice(-600)}`.trim() });
      state(c);
    } catch {}
  });
}

const trunc = (s, n) => { s = String(s ?? ""); return s.length > n ? s.slice(0, n) + "…" : s; };
function toolSummary(name, input = {}) {
  if (input.command) return trunc(input.command, 200);
  if (input.file_path) return trunc(input.file_path.replace(STUDIO + "/", ""), 200);
  if (input.pattern) return trunc(`${input.pattern}${input.path ? ` in ${input.path}` : ""}`, 200);
  if (input.url) return trunc(input.url, 200);
  if (input.query) return trunc(input.query, 200);
  if (input.skill) return `skill: ${input.skill}`;
  if (input.description) return trunc(input.description, 200);
  return trunc(JSON.stringify(input), 200);
}

function handle(chatId, m) {
  const l = live.get(chatId);
  const { chat } = load(chatId);
  switch (m.type) {
    case "system":
      if (m.subtype === "init" && m.session_id) {
        if (l?.announced) break;
        if (l) l.announced = true;
        if (chat.sessionId !== m.session_id) { chat.sessionId = m.session_id; save(chat); }
      }
      break;
    case "assistant":
      if (l?.summarizing) { for (const b of m.message?.content || []) if (b.type === "text") l.recapText += b.text; break; }
      for (const b of m.message?.content || []) {
        if (b.type === "text" && b.text.trim()) emit(chat, { t: "assistant", text: b.text });
        else if (b.type === "tool_use") emit(chat, { t: "tool", name: b.name, summary: toolSummary(b.name, b.input) });
      }
      break;
    case "user":
      if (l?.summarizing) break;
      for (const b of Array.isArray(m.message?.content) ? m.message.content : []) {
        if (b.type === "tool_result" && b.is_error) {
          const text = trunc(Array.isArray(b.content) ? b.content.map((x) => x.text || "").join(" ") : b.content, 400);
          emit(chat, { t: /client-guard|email-guard|permission|denied|not allowed|requires approval/i.test(text) ? "denied" : "error", name: "tool", summary: text, text });
        }
      }
      break;
    case "rate_limit_event": {
      const w = m.rate_limit_info?.unifiedWindows || {};
      if (w.five_hour) usage.fiveHour = { pct: Math.round(w.five_hour.utilization * 1000) / 10, resetsAt: new Date(w.five_hour.resetsAt * 1000).toISOString() };
      if (w.seven_day) usage.sevenDay = { pct: Math.round(w.seven_day.utilization * 1000) / 10, resetsAt: new Date(w.seven_day.resetsAt * 1000).toISOString() };
      usage.updatedAt = now();
      writeJSON(usageFile, usage);
      break;
    }
    case "result": {
      if (l?.summarizing) { finishRecap(chatId, chat, l, m); break; }
      const total = Number(m.total_cost_usd) || 0;
      const delta = total >= (l?.procCost || 0) ? total - (l?.procCost || 0) : total;
      if (l) l.procCost = total;
      chat.costUsd = Math.round(((chat.costUsd || 0) + delta) * 10000) / 10000;
      save(chat);
      for (const d of m.permission_denials || []) emit(chat, { t: "denied", name: d.tool_name, summary: toolSummary(d.tool_name, d.tool_input) });
      if (m.is_error && m.subtype !== "success") emit(chat, { t: "error", text: trunc(m.result || m.subtype, 600) });
      const u = m.usage || {};
      emit(chat, { t: "result", costUsd: Math.round(delta * 10000) / 10000, durationMs: m.duration_ms,
        turnTokens: (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.output_tokens || 0) });
      if (l) {
        l.busy = false; l.lastUsed = Date.now();
        if (l.restart) { l.restart = false; kill(chatId, "restart"); }
      }
      state(chat);
      // Context size = the last API call of the turn (the top-level usage sums every call in the turn).
      const lastCall = Array.isArray(u.iterations) && u.iterations.length ? u.iterations[u.iterations.length - 1] : u;
      const ctx = (lastCall.input_tokens || 0) + (lastCall.cache_read_input_tokens || 0) + (lastCall.cache_creation_input_tokens || 0);
      if (l?.child && !l.restart && ctx > CONTEXT_LIMIT) wrap(chatId, "large");
      break;
    }
  }
}

function finishRecap(chatId, chat, l, m) {
  const total = Number(m.total_cost_usd) || 0;
  const delta = total >= (l.procCost || 0) ? total - (l.procCost || 0) : total;
  l.procCost = total;
  const text = l.recapText.trim();
  l.summarizing = false; l.busy = false; l.recapText = "";
  if (text) {
    chat.recap = text.slice(0, 2000); chat.recapAt = now(); chat.freshNext = true; chat.turnsSinceRecap = 0;
    fs.writeFileSync(path.join(clientDir(chat.clientId), "chats", `${chat.id}.recap.md`), `# Recap: ${chat.title}\n\n${chat.recap}\n`);
    updateIndex(chat.clientId, chat.id, { recap: chat.recap.replace(/\s+/g, " ").slice(0, 240), path: `chats/${chat.id}.recap.md` });
  }
  chat.costUsd = Math.round(((chat.costUsd || 0) + delta) * 10000) / 10000;
  save(chat);
  emit(chat, { t: "system", text: text ? "Saved a recap; the next session starts light." : "Couldn't save a recap; the next message resumes the full session." });
  kill(chatId, "recap");
}

// Idle sessions: recap while the cache is warm, then close. The chat thread stays; the next message starts fresh from the recap.
setInterval(() => {
  for (const [id, l] of live) {
    if (!l.child || l.busy) continue;
    const idle = Date.now() - l.lastUsed;
    try {
      const { chat } = load(id);
      if (idle > RECAP_IDLE_MS && chat.turnsSinceRecap) wrap(id, "idle");
      else if (idle > IDLE_MS) kill(id, "idle");
    } catch { kill(id, "gone"); }
  }
}, 60 * 1000).unref();
