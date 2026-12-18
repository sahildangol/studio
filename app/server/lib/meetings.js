import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { HttpError, STUDIO, month, readForUpdate, writeJSON } from "./store.js";

const dir = path.join(STUDIO, ".studio", "meetings");
const ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const text = (s) => typeof s === "string" ? s.trim() : "";
function day(value) {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    throw new HttpError(400, "use a valid date in YYYY-MM-DD format");
  const date = new Date(value);
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== value)
    throw new HttpError(400, "use a valid date in YYYY-MM-DD format");
  return value;
}

function readMeeting(id, version) {
  if (!ID.test(id || "")) throw new HttpError(404, "meeting not found");
  const file = path.join(dir, `${id}.json`);
  const meeting = readForUpdate(file, null);
  if (!meeting) throw new HttpError(404, "meeting not found");
  if (version !== meeting.version) throw new HttpError(409, "This meeting changed. Close the form and reopen it before saving.");
  return meeting;
}

export function listMeetings() {
  const date = new Date();
  const today = `${month(date)}-${String(date.getDate()).padStart(2, "0")}`;
  const meetings = !fs.existsSync(dir) ? [] : fs.readdirSync(dir)
    .filter((file) => file.endsWith(".json") && ID.test(file.slice(0, -5)))
    .map((file) => readForUpdate(path.join(dir, file), null)).filter(Boolean)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return { today, meetings };
}

export function saveMeeting(input, id = null) {
  const existing = id ? readMeeting(id, input.version) : null;
  if (!Array.isArray(input.actions ?? [])) throw new HttpError(400, "follow-ups must be a list");
  const actions = (input.actions ?? []).map((action) => {
    if (!text(action?.text)) throw new HttpError(400, "give each follow-up a next action");
    return { text: text(action.text), due: day(action.due), done: action.done === true };
  });
  const entry = { id: id ?? randomUUID(), version: randomUUID(), updatedAt: new Date().toISOString(), actions };
  if (existing?.status === "reference") {
    const reference = text(input.reference);
    if (!reference && !actions.length) throw new HttpError(400, "keep a reference or a follow-up, or remove this entry");
    Object.assign(entry, { status: "reference", reference });
  } else {
    const title = text(input.title);
    if (!title) throw new HttpError(400, "meeting title required");
    const status = input.status ?? "open";
    if (!["open", "closed"].includes(status)) throw new HttpError(400, "invalid meeting status");
    Object.assign(entry, { status, title, date: day(input.date), notes: text(input.notes) });
  }
  writeJSON(path.join(dir, `${entry.id}.json`), entry);
  return entry;
}

export function rejectMeeting(id, input) {
  const meeting = readMeeting(id, input.version);
  const keep = input.keep ?? [];
  if (!Array.isArray(keep) || keep.some((i) => !Number.isInteger(i) || !meeting.actions[i] || meeting.actions[i].done))
    throw new HttpError(400, "choose existing open follow-ups to keep");
  const actions = [...new Set(keep)].map((i) => meeting.actions[i]);
  const reference = text(input.reference);
  const file = path.join(dir, `${id}.json`);
  if (!reference && !actions.length) {
    fs.unlinkSync(file);
    return null;
  }
  const entry = { id, version: randomUUID(), updatedAt: new Date().toISOString(), status: "reference", reference, actions };
  writeJSON(file, entry);
  return entry;
}
