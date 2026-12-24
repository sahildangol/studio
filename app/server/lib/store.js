// File-backed data store. Every record is a JSON/markdown file shaped like a future DB row (schema/README.md).
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const STUDIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
export const CLIENTS = path.join(STUDIO, "clients");
const SCHEMA = () => readJSON(path.join(STUDIO, "schema/intake.json"));
const fieldsOf = (schema) => schema.sections.flatMap((s) => s.fields.map((f) => ({ ...f, section: s.title })));
// Studio fields fall back to their default until Sahil changes them.
export function withDefaults(answers, schema = SCHEMA()) {
  const out = {};
  for (const f of fieldsOf(schema)) if (f.source === "studio" && f.default !== undefined && f.default !== "") out[f.id] = f.default;
  return { ...out, ...answers };
}
const unitsOf = (minutes, p) => ((Number(minutes) || 0) * 60 > p.reel.unitSeconds ? p.reel.longUnits : 1);
export const PRICING = () => readJSON(path.join(STUDIO, "pricing.json"));

export const now = () => new Date().toISOString();
export const month = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function readJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (e) { if (fallback !== undefined) return fallback; throw e; }
}
/** For read-modify-write: falls back only when the file is missing. A broken file stops the save instead of being overwritten. */
export function readForUpdate(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (e) {
    if (e.code === "ENOENT") return fallback;
    throw new HttpError(500, `${path.relative(STUDIO, file)} is not valid JSON; fix it by hand (nothing was overwritten)`);
  }
}
export function writeJSON(file, data) { writeText(file, JSON.stringify(data, null, 2) + "\n"); }
export function writeText(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, text);
  fs.renameSync(tmp, file);
}

const ID_RE = /^[a-z0-9][a-z0-9-]{0,60}$/;
export function clientDir(id) {
  if (!ID_RE.test(id || "") || id === "_template") throw new HttpError(404, "no such client");
  const dir = path.join(CLIENTS, id);
  if (!fs.existsSync(path.join(dir, "client.json"))) throw new HttpError(404, "no such client");
  return dir;
}
export const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "client";

// ---------- plans ----------
// tier: edit-basic|edit-standard|edit-premium (You record, we edit), basic|standard|premium (Done for you), prices from pricing.json, or custom (price/reels/posts typed in, `proposal` = link or
// path to the custom proposal PDF), or own (the studio's own brand: permanent, no price, no billing; reels typed in).
// term: 1m trial | 3m growth plan | ongoing (own only). Old v2 fields (track) are dropped.
export const TIERS = ["edit-basic", "edit-standard", "edit-premium", "basic", "standard", "premium", "custom", "own"];
const EMPTY_PLAN = { tier: null, term: "1m", reels: 0, posts: 0, price: 0, payment: "half", startedAt: null, proposal: null };
export function normalizePlan(plan) {
  const { track: _t, videos: _v, minutes: _m, ...p } = { ...EMPTY_PLAN, ...plan };
  if (p.tier && !TIERS.includes(p.tier)) throw new HttpError(400, `tier must be one of ${TIERS.join(", ")}`);
  const pk = PRICING().packages[p.tier];
  if (pk) Object.assign(p, { reels: pk.reels, posts: pk.posts, price: pk.price });
  for (const k of ["reels", "posts", "price"]) p[k] = Math.max(0, Math.round(Number(p[k]) || 0));
  if (!["full", "half"].includes(p.payment)) p.payment = "half";
  if (p.tier === "own") Object.assign(p, { price: 0, term: "ongoing", payment: "full", proposal: null, reels: p.reels || 8 });
  else if (!["1m", "3m"].includes(p.term)) p.term = "1m";
  return p;
}
export const planLabel = (plan = {}) => !plan.tier ? "no plan" : plan.tier === "own" ? "Own brand · permanent"
  : `${PRICING().packages[plan.tier] ? `${PRICING().packages[plan.tier].service}, ${plan.reels} videos` : "Custom"}${plan.term === "3m" ? " · 3-month" : ""}`;

// ---------- clients ----------
export function listClients() {
  if (!fs.existsSync(CLIENTS)) return [];
  return fs.readdirSync(CLIENTS)
    .filter((d) => d !== "_template" && fs.existsSync(path.join(CLIENTS, d, "client.json")))
    .map((id) => {
      const c = readJSON(path.join(CLIENTS, id, "client.json"));
      return { id, name: c.name, stage: c.stage, plan: c.plan, completeness: completeness(id), status: status(id) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function createClient(name) {
  if (!name || !String(name).trim()) throw new HttpError(400, "name required");
  let id = slugify(name), n = 2;
  while (fs.existsSync(path.join(CLIENTS, id))) id = `${slugify(name)}-${n++}`;
  const dir = path.join(CLIENTS, id);
  for (const sub of ["brand", "assets", "jobs", "research", "scripts", "billing"])
    fs.mkdirSync(path.join(dir, sub), { recursive: true });
  const t = now();
  writeJSON(path.join(dir, "client.json"), {
    id, name: String(name).trim(), createdAt: t, updatedAt: t, stage: "lead",
    plan: { ...EMPTY_PLAN },
    industry: null, language: null, platforms: [], presenter: null, approver: null, approverContact: null,
    driveFolder: null, notes: "",
  });
  writeJSON(path.join(dir, "intake.json"), { updatedAt: t, answers: { name: String(name).trim() } });
  regenerate(id);
  appendLog(id, { title: "Client created", path: "client.json" });
  return clientDetail(id);
}

export function clientDetail(id) {
  const dir = clientDir(id);
  const files = {};
  for (const sub of ["brand", "assets"]) {
    const d = path.join(dir, sub);
    files[sub] = fs.existsSync(d) ? walk(d).map((f) => path.relative(dir, f)) : [];
  }
  return {
    client: readJSON(path.join(dir, "client.json")),
    intake: readJSON(path.join(dir, "intake.json"), { answers: {} }),
    intakeResolved: withDefaults(readJSON(path.join(dir, "intake.json"), { answers: {} }).answers),
    tokens: readJSON(path.join(dir, "brand/tokens.json"), {}),
    completeness: completeness(id),
    status: status(id),
    files,
  };
}
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.name.startsWith(".") ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

export function patchClient(id, patch) {
  const file = path.join(clientDir(id), "client.json");
  const c = readJSON(file);
  const { id: _i, createdAt: _c, ...rest } = patch || {};
  if (rest.plan) rest.plan = normalizePlan({ ...c.plan, ...rest.plan });
  Object.assign(c, rest, { updatedAt: now() });
  writeJSON(file, c);
  regenerate(id);
  return clientDetail(id);
}

// ---------- intake + generated files ----------
const empty = (v) => v == null || v === "" || (Array.isArray(v) && v.length === 0);
const show = (v) => (Array.isArray(v) ? v.join(", ") : String(v));

export function saveIntake(id, answers) {
  const dir = clientDir(id);
  const file = path.join(dir, "intake.json");
  const cur = readForUpdate(file, { answers: {} });
  const fields = new Map(SCHEMA().sections.flatMap((s) => s.fields.map((f) => [f.id, f])));
  for (const [k, v] of Object.entries(answers || {})) {
    if (!fields.has(k)) throw new HttpError(400, `unknown field: ${k}`);
    if (empty(v)) delete cur.answers[k]; else cur.answers[k] = v;
  }
  cur.updatedAt = now();
  writeJSON(file, cur);
  // Copy core facts to client.json so lists and the status line stay simple.
  const a = cur.answers, cfile = path.join(dir, "client.json"), c = readJSON(cfile);
  Object.assign(c, {
    name: a.name || c.name, industry: a.industry ?? c.industry, language: a.language ?? c.language,
    platforms: a.platforms ?? c.platforms, approver: a.approver ?? c.approver,
    approverContact: a.approver_contact ?? c.approverContact, driveFolder: a.drive_folder ?? c.driveFolder, updatedAt: now(),
  });
  writeJSON(cfile, c);
  regenerate(id);
  return clientDetail(id);
}

export function completeness(id) {
  const a = readJSON(path.join(CLIENTS, id, "intake.json"), { answers: {} }).answers;
  const req = fieldsOf(SCHEMA()).filter((f) => f.recommended && f.source !== "studio").map((f) => ({ id: f.id, label: f.label, section: f.section, source: f.source || "ask" }));
  const missing = req.filter((f) => empty(a[f.id]));
  return { pct: req.length ? Math.round(((req.length - missing.length) / req.length) * 100) : 100, missing };
}

function section(schema, answers, tag) {
  return schema.sections.map((s) => {
    const rows = s.fields.filter((f) => (f.to || []).includes(tag) && !empty(answers[f.id]))
      .map((f) => Array.isArray(answers[f.id]) && f.type === "list"
        ? `- **${f.label}:**\n${answers[f.id].map((x) => `  - ${x}`).join("\n")}`
        : `- **${f.label}:** ${show(answers[f.id])}`);
    return rows.length ? `## ${s.title}\n${rows.join("\n")}\n` : "";
  }).filter(Boolean).join("\n");
}

export function regenerate(id) {
  const dir = clientDir(id);
  const schema = SCHEMA();
  const a = withDefaults(readJSON(path.join(dir, "intake.json"), { answers: {} }).answers, schema);
  const c = readJSON(path.join(dir, "client.json"));
  const name = a.name || c.name;
  const head = (t) => `<!-- generated from intake.json by the studio app; edit the answers, not this file -->\n# ${name}: ${t}\n\n`;

  const fontFiles = Array.isArray(a.font_files) ? a.font_files : a.font_files ? [a.font_files] : [];
  const prune = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => !empty(v) && !(typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 0)));
  const tokens = prune({
    name, theme: a.theme,
    colors: prune({ primary: a.color_primary, accent: a.color_accent }), // the engine derives the rest from these + theme
    fonts: prune({ heading: a.font_heading, body: a.font_body, files: prune({ heading: fontFiles[0], body: fontFiles[1] || fontFiles[0] }) }),
    logo: prune({ light: a.logo_light, dark: a.logo_dark, placement: a.logo_placement }),
    captions: prune({ style: a.caption_style, activeColor: a.color_accent || a.color_primary, case: a.caption_case, language: a.caption_language }),
    motion: a.motion,
  });
  writeJSON(path.join(dir, "brand/tokens.json"), tokens);
  writeText(path.join(dir, "brand.md"), head("brand rules") + (section(schema, a, "brand") + "\n" + section(schema, a, "tokens")).trim() + "\n");
  writeText(path.join(dir, "voice.md"), head("voice") + section(schema, a, "voice").trim() + "\n");
  writeText(path.join(dir, "system.md"), head("standing instructions") +
    `You produce short-form video content for **${name}**, speaking as their brand (never as the studio or another client).\n` +
    `Follow voice.md for language and tone and brand.md for visuals. Never invent figures, sources, logos or licence details.\n` +
    `Respect every compliance rule and off-limits topic below; list claims that need the client's sign-off.\n\n` +
    section(schema, a, "system").trim() + "\n");

  const comp = completeness(id);
  const line = (label, v) => (empty(v) ? "" : `- ${label}: ${show(v)}\n`);
  const cut = (s, n) => (s && s.length > n ? s.slice(0, n) + "…" : s);
  writeText(path.join(dir, "summary.md"), `# ${name}: summary\n\n` +
    (comp.pct < 100 ? `**Profile ${comp.pct}% complete.** Missing: ${comp.missing.map((m) => m.label).slice(0, 8).join("; ")}${comp.missing.length > 8 ? "; …" : ""}\n\n` : "") +
    line("Industry", a.industry) + line("What they do", cut(a.what_they_do, 300)) + line("Products", a.products) +
    line("Audience", cut(a.audience_who, 200)) + line("Audience level", a.audience_level) +
    line("Language", a.language) + line("Captions", a.caption_language) + line("Address", a.address_form) +
    line("Personality", a.personality_words) + line("Tone", a.tone) +
    line("Never say/show", [...(a.topics_off || []), ...(a.words_avoid || [])]) +
    line("Brand", [a.theme, a.color_primary, a.color_accent, a.motion].filter(Boolean)) +
    line("CTA", [a.cta, a.cta_details].filter(Boolean).join(" · ")) +
    line("Compliance", a.compliance) + line("Disclaimer", cut(a.disclaimer_text, 200)) + line("Series", a.series) +
    `\nFull details: voice.md, brand.md, system.md, brand/tokens.json.\n`);
  status(id);
}

// ---------- jobs ----------
export const JOB_STATUSES = ["idea", "research", "script", "client-approval", "footage", "editing", "revision", "delivered", "posted"];
const DONE = new Set(["delivered", "posted"]); // both count against the plan; posted = live on the platforms
export function listJobs(id) {
  const d = path.join(clientDir(id), "jobs");
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).map((j) => readJSON(path.join(d, j, "job.json"), null)).filter(Boolean)
    .sort((x, y) => y.createdAt.localeCompare(x.createdAt));
}
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export function createJob(id, { title, priority, due = null, publish = null } = {}) {
  if (!title) throw new HttpError(400, "title required");
  for (const d of [due, publish]) if (d && !DATE_RE.test(d)) throw new HttpError(400, "dates must be YYYY-MM-DD");
  const d = path.join(clientDir(id), "jobs");
  const m = month(), taken = fs.existsSync(d) ? fs.readdirSync(d).filter((j) => j.startsWith(m)).length : 0;
  let n = taken + 1, jobId;
  do jobId = `${m}-${String(n++).padStart(3, "0")}`; while (fs.existsSync(path.join(d, jobId)));
  const t = now();
  const job = { id: jobId, clientId: id, title, createdAt: t, updatedAt: t, status: "idea", revisions: 0, minutes: 0,
    priority: !!priority, due, publish, deliveredAt: null, output: null, notes: "" };
  for (const sub of ["input", "work", "output"]) fs.mkdirSync(path.join(d, jobId, sub), { recursive: true });
  writeJSON(path.join(d, jobId, "job.json"), job);
  appendLog(id, { job: jobId, title, status: "idea", path: `jobs/${jobId}/job.json` });
  status(id);
  return job;
}
export function patchJob(id, jobId, patch) {
  const file = path.join(clientDir(id), "jobs", path.basename(jobId), "job.json");
  const job = readJSON(file, null);
  if (!job) throw new HttpError(404, "no such job");
  const { id: _i, clientId: _c, createdAt: _t, ...rest } = patch || {};
  if (rest.status && !JOB_STATUSES.includes(rest.status)) throw new HttpError(400, `status must be one of ${JOB_STATUSES.join(", ")}`);
  for (const k of ["due", "publish"]) if (rest[k] && !DATE_RE.test(rest[k])) throw new HttpError(400, "dates must be YYYY-MM-DD");
  if (DONE.has(rest.status) && !job.deliveredAt) rest.deliveredAt = now();
  if (rest.status && !DONE.has(rest.status)) rest.deliveredAt = null;
  const changed = rest.status && rest.status !== job.status;
  Object.assign(job, rest, { updatedAt: now() });
  writeJSON(file, job);
  if (changed) appendLog(id, { job: job.id, title: job.title, status: job.status, path: `jobs/${job.id}/job.json` });
  status(id);
  return job;
}

// ---------- client feedback ----------
const FEEDBACK_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function feedbackDir(client) {
  if (process.env.STUDIO_CLIENT && process.env.STUDIO_CLIENT !== client)
    throw new HttpError(403, "feedback belongs to the active client");
  return path.join(clientDir(client), "feedback");
}

export function listFeedback(client) {
  const dir = feedbackDir(client);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith(".json") && FEEDBACK_ID.test(file.slice(0, -5)))
    .map((file) => readForUpdate(path.join(dir, file)))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}

export function addFeedback(client, job, note) {
  const dir = feedbackDir(client);
  if (!/^\d{4}-\d{2}-\d{3,}$/.test(job) || !fs.existsSync(path.join(dir, "..", "jobs", job, "job.json")))
    throw new HttpError(404, "no such job for this client");
  if (typeof note !== "string" || !note.trim()) throw new HttpError(400, "feedback text required");
  const entry = { id: randomUUID(), job, note: note.trim(), createdAt: now() };
  writeJSON(path.join(dir, `${entry.id}.json`), entry);
  appendLog(client, { job, title: "Feedback recorded", path: `feedback/${entry.id}.json` });
  return entry;
}

export function resolveFeedback(client, id, resolution, rule) {
  const dir = feedbackDir(client);
  if (!FEEDBACK_ID.test(id)) throw new HttpError(404, "no such feedback for this client");
  if (typeof resolution !== "string" || !resolution.trim()) throw new HttpError(400, "describe the change and how you checked it");
  if (rule !== undefined && typeof rule !== "string") throw new HttpError(400, "standing preference must be text");
  const file = path.join(dir, `${id}.json`);
  const entry = readForUpdate(file, null);
  if (!entry) throw new HttpError(404, "no such feedback for this client");
  entry.resolution = resolution.trim();
  entry.resolvedAt = now();
  if (rule !== undefined) entry.rule = rule.trim() || null;
  writeJSON(file, entry);
  appendLog(client, { job: entry.job, title: "Feedback resolved", path: `feedback/${id}.json` });
  return entry;
}

// ---------- billing ----------
/** The month's billing from the plan (not saved). */
function planBilling(c, m) {
  const p = PRICING(), price = c.plan?.price || 0;
  const opt = p.payment[c.plan?.payment] || p.payment.half;
  const payments = price ? opt.split.map((s, i, a) => ({ label: `${s.label} ${s.pct}%`,
    amount: i === a.length - 1 ? price - a.slice(0, -1).reduce((t, x) => t + Math.round((price * x.pct) / 100), 0) : Math.round((price * s.pct) / 100),
    status: "pending", paidAt: null, method: "" })) : [];
  return { month: m, package: planLabel(c.plan), price, paymentOption: opt.label, payments, notes: "" };
}
/** Saved billing for the month; active clients without a file get the plan's billing (shown, not saved). */
function monthBilling(dir, c, m) {
  return readJSON(path.join(dir, "billing", `${m}.json`), null) || (c.stage === "active" && c.plan?.price ? planBilling(c, m) : null);
}
/** Read-only billing for the month (never creates a file). */
export function billingFor(id, m) { return monthBilling(clientDir(id), readJSON(path.join(clientDir(id), "client.json")), m); }
export function getBilling(id, m) {
  if (!/^\d{4}-\d{2}$/.test(m)) throw new HttpError(400, "month must be YYYY-MM");
  const file = path.join(clientDir(id), "billing", `${m}.json`);
  const b = readJSON(file, null);
  if (b) return b;
  const created = planBilling(readJSON(path.join(clientDir(id), "client.json")), m);
  if (created.price) { writeJSON(file, created); status(id); }
  return created;
}
export function putBilling(id, m, body) {
  if (!/^\d{4}-\d{2}$/.test(m)) throw new HttpError(400, "month must be YYYY-MM");
  if (!body || !Array.isArray(body.payments)) throw new HttpError(400, "payments array required");
  const b = { ...body, month: m };
  writeJSON(path.join(clientDir(id), "billing", `${m}.json`), b);
  status(id);
  return b;
}
/** Mark the first pending payment of a month paid (or the one whose label starts with `label`). */
export function markPaid(id, m, { label, method = "", amount } = {}) {
  const b = getBilling(id, m);
  if (!b.payments.length) throw new HttpError(400, `no payments for ${m}: set the client's plan price first`);
  const x = b.payments.find((p) => p.status !== "paid" && (!label || p.label.toLowerCase().startsWith(label.toLowerCase())));
  if (!x) throw new HttpError(400, `nothing pending${label ? ` matching "${label}"` : ""} in ${m}`);
  if (amount !== undefined) x.amount = Math.round(Number(amount));
  Object.assign(x, { status: "paid", paidAt: now(), method });
  putBilling(id, m, b);
  appendLog(id, { title: `Paid: ${x.label} Rs ${x.amount}${method ? ` (${method})` : ""}`, path: `billing/${m}.json` });
  return b;
}

// ---------- activity log ----------
// clients/<id>/log.jsonl: one line per substantial change {at, who, title, path, job?, status?}. Written by the
// studio command and by the log hook (.claude/hooks/log.mjs), never by the model, so it costs no tokens.
export const who = () => process.env.STUDIO_USER || gitUser() || os.userInfo().username;
let _gitUser;
function gitUser() {
  if (_gitUser === undefined) {
    try { _gitUser = execFileSync("git", ["config", "user.name"], { cwd: STUDIO, encoding: "utf8" }).trim() || null; }
    catch { _gitUser = null; }
  }
  return _gitUser;
}
export function readLog(id, n = Infinity) {
  const file = path.join(CLIENTS, id, "log.jsonl");
  if (!fs.existsSync(file)) return [];
  const lines = fs.readFileSync(file, "utf8").split("\n").filter(Boolean);
  return lines.slice(-Math.min(n, lines.length)).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
}
/** Append unless the same path+status was already logged today (repeat edits of one file are one event). */
export function appendLog(id, entry) {
  const e = { at: now(), who: who(), ...entry };
  const day = e.at.slice(0, 10);
  if (readLog(id, 50).some((x) => x.at.slice(0, 10) === day && x.path === e.path && (x.status || null) === (e.status || null) && x.title === e.title)) return false;
  fs.appendFileSync(path.join(CLIENTS, id, "log.jsonl"), JSON.stringify(e) + "\n");
  return true;
}

// ---------- post stats ----------
// clients/<id>/stats.jsonl: one line per check of one post {at, job, platform, views, watchPct, hold2sPct, fypPct, follows, saves}.
export const STAT_FIELDS = ["views", "watchPct", "hold2sPct", "fypPct", "follows", "saves"];
export function addStat(id, job, platform, values) {
  const dir = clientDir(id);
  if (!fs.existsSync(path.join(dir, "jobs", path.basename(job), "job.json"))) throw new HttpError(404, `no job ${job}`);
  if (!/^[a-z]+$/.test(platform || "")) throw new HttpError(400, "platform: tiktok, instagram, facebook, youtube");
  const row = { at: now(), job, platform };
  for (const k of STAT_FIELDS) if (values[k] !== undefined) {
    const n = Number(values[k]);
    if (!Number.isFinite(n) || n < 0) throw new HttpError(400, `${k} must be a number`);
    row[k] = n;
  }
  fs.appendFileSync(path.join(dir, "stats.jsonl"), JSON.stringify(row) + "\n");
  return row;
}
export function readStats(id) {
  const file = path.join(CLIENTS, id, "stats.jsonl");
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } }) : [];
}
/** Median of the latest view count of the client's last 5 measured posts (any platform, summed per job). */
export function medianViews(id) {
  const latest = new Map();
  for (const s of readStats(id)) if (s.views !== undefined) latest.set(`${s.job}|${s.platform}`, s);
  const perJob = new Map();
  for (const s of latest.values()) perJob.set(s.job, (perJob.get(s.job) || 0) + s.views);
  const v = [...perJob.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 5).map(([, n]) => n).sort((a, b) => a - b);
  return v.length ? (v.length % 2 ? v[(v.length - 1) / 2] : Math.round((v[v.length / 2 - 1] + v[v.length / 2]) / 2)) : null;
}

// ---------- status block ----------
export function status(id) {
  const dir = path.join(CLIENTS, id);
  const c = readJSON(path.join(dir, "client.json"));
  const m = month();
  const jobs = fs.existsSync(path.join(dir, "jobs")) ? listJobs(id) : [];
  const done = jobs.filter((j) => DONE.has(j.status) && j.deliveredAt && j.deliveredAt.slice(0, 7) === m);
  const P = PRICING();
  const videosUsed = done.length;
  const reelsUsed = done.reduce((s, j) => s + unitsOf(j.minutes, P), 0);
  const b = monthBilling(dir, c, m);
  const pays = b?.payments || [];
  const paid = pays.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const total = b?.price || c.plan?.price || 0;
  const openJobs = jobs.filter((j) => !DONE.has(j.status)).map((j) => ({ id: j.id, title: j.title, status: j.status, due: j.due || null, publish: j.publish || null }));
  const last = readLog(id, 5).reverse();
  const plan = c.plan || {};
  const label = planLabel(plan);
  const payText = !pays.length ? "no billing this month"
    : pays.map((p) => `${p.label.replace(/\s*\d+%$/, "")} ${p.status === "paid" ? "paid" : "due"}`).join(", ");
  const parts = [c.name, c.stage, label,
    plan.reels ? `${reelsUsed} of ${plan.reels} reels delivered` : `${reelsUsed} reels delivered this month`, payText,
    `${openJobs.length} open job${openJobs.length === 1 ? "" : "s"}${openJobs.length ? ` (${openJobs.map((j) => j.status).join(", ")})` : ""}`,
    last[0] ? `last: "${last[0].title}"` : null].filter(Boolean);
  const reelsCap = plan.reels || 0;
  const s = { line: parts.join(" · "), month: m, reelsUsed, reelsCap, reelsLeft: Math.max(0, reelsCap - reelsUsed), videosUsed,
    paymentOption: P.payment[plan.payment]?.label || null,
    payments: { paid, pending: Math.max(0, total - paid), total, items: pays.map((x) => ({ label: x.label, amount: x.amount, status: x.status, paidAt: x.paidAt })) },
    openJobs, last, completeness: completeness(id).pct };
  writeText(path.join(dir, "status.md"), `<!-- generated by the studio command; don't edit -->\n# Status (${m})\n\n${s.line}\n\n` +
    `- Plan: ${label}${plan.price ? `, Rs ${plan.price}/month incl. TDS, ${s.paymentOption}` : ""}${plan.proposal ? ` (proposal: ${plan.proposal})` : ""}\n` +
    `- Delivered this month: ${reelsUsed}${reelsCap ? ` of ${reelsCap}` : ""} reels${plan.posts ? `, ${plan.posts} posts in plan` : ""} (${P.reel.note})\n` +
    `- Payments: Rs ${paid} paid of Rs ${total}${pays.length ? ` (${payText})` : ""}\n` +
    `- Open jobs:\n${openJobs.map((j) => `  - ${j.id} ${j.title} [${j.status}]${j.due ? ` due ${j.due}` : ""}`).join("\n") || "  - none"}\n`);
  return s;
}

// ---------- overview (dashboard) ----------
export function overview() {
  const m = month(), today = now().slice(0, 10), clients = listClients();
  const byStage = {}, pipeline = [], due = [], recent = [], calendar = [];
  let billed = 0, paid = 0, reelsUsed = 0, reelsCap = 0, delivered = 0;
  for (const c of clients) {
    byStage[c.stage] = (byStage[c.stage] || 0) + 1;
    const tag = { clientId: c.id, clientName: c.name, color: readJSON(path.join(CLIENTS, c.id, "brand/tokens.json"), {}).colors?.primary || null };
    const b = monthBilling(path.join(CLIENTS, c.id), readJSON(path.join(CLIENTS, c.id, "client.json")), m);
    if (b) {
      billed += b.price || 0;
      for (const x of b.payments || []) { if (x.status === "paid") paid += x.amount; else due.push({ ...tag, label: x.label, amount: x.amount }); }
    }
    reelsUsed += c.status.reelsUsed; reelsCap += c.status.reelsCap;
    for (const j of listJobs(c.id)) {
      if (DONE.has(j.status)) { if (j.deliveredAt?.slice(0, 7) === m) delivered++; }
      else pipeline.push({ ...tag, jobId: j.id, title: j.title, status: j.status, due: j.due || null, overdue: !!j.due && j.due < today, updatedAt: j.updatedAt });
      const date = j.publish || j.due;
      if (date) calendar.push({ ...tag, jobId: j.id, title: j.title, status: j.status, date, kind: j.publish ? "publish" : "due" });
    }
    for (const e of readLog(c.id, 20)) recent.push({ ...tag, ...e });
  }
  recent.sort((a, b) => b.at.localeCompare(a.at));
  pipeline.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
  calendar.sort((a, b) => a.date.localeCompare(b.date));
  return { month: m, today, pricing: PRICING(), clients: { total: clients.length, byStage }, money: { billed, paid, pending: Math.max(0, billed - paid) },
    reels: { used: reelsUsed, cap: reelsCap, delivered }, pipeline, due, calendar, recent: recent.slice(0, 30),
    list: clients.map((c) => ({ id: c.id, name: c.name, stage: c.stage, plan: planLabel(c.plan), price: c.plan?.price || 0,
      proposal: c.plan?.proposal || null, completeness: c.completeness.pct, reelsUsed: c.status.reelsUsed, reelsCap: c.status.reelsCap,
      openJobs: c.status.openJobs.length, paid: c.status.payments.paid, total: c.status.payments.total, medianViews: medianViews(c.id) })) };
}
