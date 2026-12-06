// File-backed data store. Every record is a JSON/markdown file shaped like a future DB row (schema/README.md).
import fs from "node:fs";
import path from "node:path";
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

// Safe path inside a client folder, limited to the given top folders.
export function clientPath(id, rel, tops = ["brand/", "assets/"]) {
  const dir = clientDir(id);
  const norm = path.posix.normalize(String(rel || "").replace(/\\/g, "/"));
  if (norm.startsWith("/") || norm.includes("..") || !tops.some((t) => norm.startsWith(t)))
    throw new HttpError(400, `path must start with ${tops.join(" or ")}`);
  return { abs: path.join(dir, norm), rel: norm };
}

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
  for (const sub of ["brand", "assets", "jobs", "research", "scripts", "chats", "billing"])
    fs.mkdirSync(path.join(dir, sub), { recursive: true });
  const t = now();
  writeJSON(path.join(dir, "client.json"), {
    id, name: String(name).trim(), createdAt: t, updatedAt: t, stage: "lead",
    plan: { track: null, tier: null, reels: 0, price: 0, payment: "half", startedAt: null },
    industry: null, language: null, platforms: [], presenter: null, approver: null, approverContact: null,
    driveFolder: null, notes: "",
  });
  writeJSON(path.join(dir, "intake.json"), { updatedAt: t, answers: { name: String(name).trim() } });
  writeJSON(path.join(dir, "index.json"), { entries: [] });
  regenerate(id);
  return clientDetail(id);
}

// Soft delete: the whole client folder moves to .trash/clients/<id>-<stamp> (client data isn't in git, so keep a way back).
export const TRASH = path.join(STUDIO, ".trash", "clients");
export function deleteClient(id, confirmName, beforeMove = () => {}) {
  const dir = clientDir(id);
  const c = readJSON(path.join(dir, "client.json"));
  if (String(confirmName || "").trim() !== String(c.name).trim()) throw new HttpError(400, "type the client's name exactly to delete");
  beforeMove();
  fs.mkdirSync(TRASH, { recursive: true });
  const to = path.join(TRASH, `${id}-${now().replace(/[:.]/g, "-")}`);
  fs.renameSync(dir, to);
  return { ok: true, id, trashedTo: path.relative(STUDIO, to) };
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
  if (rest.plan) {
    const plan = { ...c.plan, ...rest.plan };
    const pk = PRICING().packages[plan.tier];
    if (pk && (plan.track === "edit" || plan.track === "full")) { plan.reels = pk.reels; plan.price = pk[plan.track]; }
    if (!["full", "half"].includes(plan.payment)) plan.payment = "half";
    delete plan.videos; delete plan.minutes;
    rest.plan = plan;
  }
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
    `You produce short-form video content for **${name}**, speaking as their brand (never as Sahil or The Gold Files).\n` +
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
export const JOB_STATUSES = ["idea", "research", "script", "client-approval", "footage", "editing", "revision", "delivered"];
export function listJobs(id) {
  const d = path.join(clientDir(id), "jobs");
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).map((j) => readJSON(path.join(d, j, "job.json"), null)).filter(Boolean)
    .sort((x, y) => y.createdAt.localeCompare(x.createdAt));
}
export function createJob(id, { title, priority } = {}) {
  if (!title) throw new HttpError(400, "title required");
  const d = path.join(clientDir(id), "jobs");
  const m = month(), taken = fs.existsSync(d) ? fs.readdirSync(d).filter((j) => j.startsWith(m)).length : 0;
  let n = taken + 1, jobId;
  do jobId = `${m}-${String(n++).padStart(3, "0")}`; while (fs.existsSync(path.join(d, jobId)));
  const t = now();
  const job = { id: jobId, clientId: id, title, createdAt: t, updatedAt: t, status: "idea", revisions: 0, minutes: 0,
    priority: !!priority, deliveredAt: null, research: [], scripts: [], output: `jobs/${jobId}/output/final.mp4`, notes: "" };
  for (const sub of ["input", "work", "output"]) fs.mkdirSync(path.join(d, jobId, sub), { recursive: true });
  writeJSON(path.join(d, jobId, "job.json"), job);
  status(id);
  return job;
}
export function patchJob(id, jobId, patch) {
  const file = path.join(clientDir(id), "jobs", path.basename(jobId), "job.json");
  const job = readJSON(file, null);
  if (!job) throw new HttpError(404, "no such job");
  const { id: _i, clientId: _c, createdAt: _t, ...rest } = patch || {};
  if (rest.status && !JOB_STATUSES.includes(rest.status)) throw new HttpError(400, "bad status");
  if (rest.status === "delivered" && job.status !== "delivered") {
    rest.deliveredAt = now();
    appendIndex(id, { type: "delivery", id: job.id, jobId: job.id, title: job.title, path: job.output });
  }
  if (rest.status && rest.status !== "delivered") rest.deliveredAt = null;
  Object.assign(job, rest, { updatedAt: now() });
  writeJSON(file, job);
  status(id);
  return job;
}

// ---------- billing ----------
export function getBilling(id, m) {
  if (!/^\d{4}-\d{2}$/.test(m)) throw new HttpError(400, "month must be YYYY-MM");
  const file = path.join(clientDir(id), "billing", `${m}.json`);
  const b = readJSON(file, null);
  if (b) return b;
  const c = readJSON(path.join(clientDir(id), "client.json"));
  const p = PRICING(), price = c.plan?.price || 0;
  const opt = p.payment[c.plan?.payment] || p.payment.half;
  const tier = c.plan?.tier ? c.plan.tier[0].toUpperCase() + c.plan.tier.slice(1) : "";
  const label = [c.plan?.track === "full" ? "Full Service" : c.plan?.track === "edit" ? "Pro Edit" : "", tier].join(" ").trim();
  const payments = price ? opt.split.map((s, i, a) => ({ label: `${s.label} ${s.pct}%`,
    amount: i === a.length - 1 ? price - a.slice(0, -1).reduce((t, x) => t + Math.round((price * x.pct) / 100), 0) : Math.round((price * s.pct) / 100),
    status: "pending", paidAt: null, method: "" })) : [];
  const created = { month: m, package: label, price, paymentOption: opt.label, payments, notes: "" };
  if (price) { writeJSON(file, created); status(id); }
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

// ---------- memory index ----------
export function appendIndex(id, entry) {
  const file = path.join(clientDir(id), "index.json");
  const idx = readForUpdate(file, { entries: [] });
  idx.entries.push({ at: now(), ...entry });
  writeJSON(file, idx);
}
export function updateIndex(id, entryId, patch) {
  const file = path.join(clientDir(id), "index.json");
  const idx = readForUpdate(file, { entries: [] });
  const e = idx.entries.find((x) => x.id === entryId);
  if (e) { Object.assign(e, patch); writeJSON(file, idx); }
}

// ---------- status block ----------
export function status(id) {
  const dir = path.join(CLIENTS, id);
  const c = readJSON(path.join(dir, "client.json"));
  const m = month();
  const jobs = fs.existsSync(path.join(dir, "jobs")) ? listJobs(id) : [];
  const done = jobs.filter((j) => j.status === "delivered" && j.deliveredAt && j.deliveredAt.slice(0, 7) === m);
  const P = PRICING();
  const videosUsed = done.length;
  const reelsUsed = done.reduce((s, j) => s + unitsOf(j.minutes, P), 0);
  const bfile = path.join(dir, "billing", `${m}.json`);
  const b = readJSON(bfile, null);
  const pays = b?.payments || [];
  const paid = pays.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const total = b?.price || c.plan?.price || 0;
  const openJobs = jobs.filter((j) => j.status !== "delivered").map((j) => ({ id: j.id, title: j.title, status: j.status }));
  const idx = readJSON(path.join(dir, "index.json"), { entries: [] }).entries;
  const last = idx.slice(-5).reverse();
  const plan = c.plan || {};
  const planLabel = plan.tier ? `${plan.track === "full" ? "Full" : plan.track === "edit" ? "Pro" : ""} ${plan.tier[0].toUpperCase()}${plan.tier.slice(1)}`.trim() : "no plan";
  const payText = !pays.length ? "no billing this month"
    : pays.map((p) => `${p.label.replace(/\s*\d+%$/, "")} ${p.status === "paid" ? "paid" : "due"}`).join(", ");
  const lastTitle = idx.filter((e) => e.type !== "chat").slice(-1)[0]?.title;
  const parts = [c.name, `${c.stage}`, planLabel,
    plan.reels ? `${reelsUsed} of ${plan.reels} reels used` : `${reelsUsed} reels this month`, payText,
    `${openJobs.length} open job${openJobs.length === 1 ? "" : "s"}${openJobs.length ? ` (${openJobs.map((j) => j.status).join(", ")})` : ""}`,
    lastTitle ? `last: "${lastTitle}"` : null].filter(Boolean);
  const reelsCap = plan.reels || 0;
  const s = { line: parts.join(" · "), month: m, reelsUsed, reelsCap, reelsLeft: Math.max(0, reelsCap - reelsUsed), videosUsed,
    paymentOption: P.payment[plan.payment]?.label || null,
    payments: { paid, pending: Math.max(0, total - paid), total, items: pays.map((x) => ({ label: x.label, amount: x.amount, status: x.status, paidAt: x.paidAt })) },
    openJobs, last, completeness: completeness(id).pct };
  writeText(path.join(dir, "status.md"), `# Status (${m}, refreshed ${now()})\n\n${s.line}\n\n` +
    `- Plan: ${planLabel}${plan.price ? `, Rs ${plan.price}/month, ${s.paymentOption}` : ""}\n- Used this month: ${reelsUsed}${reelsCap ? ` of ${reelsCap}` : ""} reels (${videosUsed} videos; up to 90 s = 1 reel, up to 3 min = 2)\n` +
    `- Payments: Rs ${paid} paid of Rs ${total}${pays.length ? ` (${payText})` : ""}\n` +
    `- Open jobs:\n${openJobs.map((j) => `  - ${j.id} ${j.title} [${j.status}]`).join("\n") || "  - none"}\n`);
  return s;
}

// ---------- documents ----------
const GENERATED = ["summary.md", "status.md", "voice.md", "brand.md", "system.md"];
const NOTES = "notes.md"; // hand-written running notes, editable, synced with the client folder
const NOTES_TEMPLATE = "# Notes\n\n<!-- Add anything extra here, newest first: date — what was said / decided / to do. -->\n";
function frontMatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split("\n")) { const i = line.indexOf(":"); if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, ""); }
  return { meta, body: text.slice(m[0].length) };
}
export function listDocs(id) {
  const dir = clientDir(id);
  const docs = (sub) => {
    const d = path.join(dir, sub);
    return fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith(".md")).map((f) => {
      const text = fs.readFileSync(path.join(d, f), "utf8"), { meta, body } = frontMatter(text);
      return { path: `${sub}/${f}`, title: meta.title || body.match(/^#\s+(.+)$/m)?.[1] || f.replace(/\.md$/, ""), status: meta.status || null,
        jobId: meta.jobId || null, version: meta.version || null, createdAt: meta.createdAt || fs.statSync(path.join(d, f)).mtime.toISOString() };
    }).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))) : [];
  };
  const notesTitle = fs.existsSync(path.join(dir, NOTES)) ? fs.readFileSync(path.join(dir, NOTES), "utf8").match(/^#\s+(.+)$/m)?.[1] || "Notes" : "Notes";
  return { notes: [{ path: NOTES, title: notesTitle }],
    generated: GENERATED.filter((f) => fs.existsSync(path.join(dir, f))).map((f) => ({ path: f, title: f.replace(/\.md$/, "") })),
    research: docs("research"), scripts: docs("scripts") };
}
function docPath(id, rel, write = false) {
  const norm = path.posix.normalize(String(rel || ""));
  const ok = /^(research|scripts)\/[^/]+\.md$/.test(norm) || norm === NOTES || (!write && GENERATED.includes(norm)) || (!write && /^chats\/[^/]+\.recap\.md$/.test(norm));
  if (!ok || norm.includes("..")) throw new HttpError(400, write ? "only notes.md, research/*.md and scripts/*.md can be edited" : "not a document path");
  return { abs: path.join(clientDir(id), norm), rel: norm };
}
export function readDoc(id, rel) {
  const { abs, rel: r } = docPath(id, rel);
  if (r === NOTES && !fs.existsSync(abs)) return { path: r, text: NOTES_TEMPLATE, editable: true };
  if (!fs.existsSync(abs)) throw new HttpError(404, "no such document");
  return { path: r, text: fs.readFileSync(abs, "utf8"), editable: r === NOTES || /^(research|scripts)\//.test(r) };
}
export function writeDoc(id, rel, text) {
  if (typeof text !== "string") throw new HttpError(400, "text required");
  const { abs, rel: r } = docPath(id, rel, true);
  writeText(abs, text);
  return { path: r };
}
export function memory(id) {
  return readJSON(path.join(clientDir(id), "index.json"), { entries: [] }).entries.slice().reverse();
}

// ---------- overview (Today) ----------
export function overview() {
  const m = month(), clients = listClients();
  const byStage = {}, pipeline = [], due = [], recent = [];
  let billed = 0, paid = 0, reelsUsed = 0, reelsCap = 0;
  for (const c of clients) {
    byStage[c.stage] = (byStage[c.stage] || 0) + 1;
    const color = readJSON(path.join(CLIENTS, c.id, "brand/tokens.json"), {}).colors?.primary || null;
    const b = readJSON(path.join(CLIENTS, c.id, "billing", `${m}.json`), null);
    if (b) {
      billed += b.price || 0;
      for (const x of b.payments || []) { if (x.status === "paid") paid += x.amount; else due.push({ clientId: c.id, clientName: c.name, color, label: x.label, amount: x.amount }); }
    }
    reelsUsed += c.status.reelsUsed; reelsCap += c.status.reelsCap;
    for (const j of listJobs(c.id)) if (j.status !== "delivered") pipeline.push({ clientId: c.id, clientName: c.name, color, jobId: j.id, title: j.title, status: j.status, updatedAt: j.updatedAt });
    for (const e of readJSON(path.join(CLIENTS, c.id, "index.json"), { entries: [] }).entries.slice(-10)) recent.push({ clientId: c.id, clientName: c.name, color, at: e.at, type: e.type, title: e.title });
  }
  recent.sort((a, b) => b.at.localeCompare(a.at));
  return { month: m, clients: { total: clients.length, byStage }, money: { billed, paid, pending: Math.max(0, billed - paid) },
    reels: { used: reelsUsed, cap: reelsCap }, pipeline, due, recent: recent.slice(0, 15),
    list: clients.map((c) => ({ id: c.id, name: c.name, stage: c.stage, completeness: c.completeness.pct, color: readJSON(path.join(CLIENTS, c.id, "brand/tokens.json"), {}).colors?.primary || null })) };
}
