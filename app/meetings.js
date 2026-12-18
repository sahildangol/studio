const $ = (id) => document.getElementById(id);
const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"})[c]);
const form = $("meeting-form");
const rejectForm = $("meeting-reject-form");
const field = (name) => form.elements.namedItem(name);
const fields = $("meeting-action-fields");
const endpoint = "/api/meetings";
let snapshot = { today: "", meetings: [] };
let editorEntry;
let rejectedEntry;
let refreshCount = 0;

async function request(url, method = "GET", data) {
  const response = await fetch(url, data === undefined ? { method } : {
    method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "The meeting could not be saved.");
  return result;
}

const label = (entry) => entry.title || entry.reference || "Retained follow-up";
const table = (head, rows, empty) => rows.length ?
  `<table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>` :
  `<div class="empty">${empty}</div>`;

function render() {
  const actions = snapshot.meetings.flatMap((entry) => entry.actions.map((action, index) => ({ entry, action, index })))
    .filter(({ action }) => !action.done)
    .sort((a, b) => (a.action.due ?? "9999").localeCompare(b.action.due ?? "9999"));
  $("meeting-followups").innerHTML = table(["When", "Next action", ""], actions.map(({ entry, action, index }) => {
    const late = action.due && action.due < snapshot.today;
    const due = !action.due ? "No date" : `<time datetime="${escape(action.due)}">${action.due === snapshot.today ? "Today" : escape(action.due)}</time>`;
    return `<tr><td class="${late ? "bad" : "mute"}">${late ? "Overdue<br>" : ""}${due}</td><td>${escape(action.text)}<br><small class="mute">${escape(label(entry))}</small></td>
      <td><button type="button" data-action="done" data-id="${escape(entry.id)}" data-index="${index}" aria-label="Mark ${escape(action.text)} done">Done</button></td></tr>`;
  }), "No open follow-ups.");
  $("meeting-entries").innerHTML = table(["Meeting", "Status", ""], snapshot.meetings.map((entry) => {
    const status = entry.status === "reference" ? "Retained" : entry.status === "closed" ? "Closed" : entry.date > snapshot.today ? "Scheduled" : "Open";
    return `<tr><td>${escape(label(entry))}${entry.date ? `<br><small class="mute">${escape(entry.date)}</small>` : ""}</td><td>${status}</td>
      <td><div class="meeting-actions"><button type="button" data-action="edit" data-id="${escape(entry.id)}">Open</button>
        <button type="button" data-action="reject" data-id="${escape(entry.id)}">${entry.status === "reference" ? "Remove" : "Reject"}</button></div></td></tr>`;
  }), "No meetings logged.");
}

async function refresh() {
  const n = ++refreshCount;
  const result = await request(endpoint);
  if (n !== refreshCount) return;
  snapshot = result;
  render();
}

function addAction(action = {}) {
  const row = $("meeting-action-template").content.firstElementChild.cloneNode(true);
  row.querySelector('[name="action"]').value = action.text ?? "";
  row.querySelector('[name="due"]').value = action.due ?? "";
  row.querySelector('[name="done"]').checked = action.done === true;
  row.querySelector(".remove-action").onclick = () => row.remove();
  fields.append(row);
  return row;
}

function edit(entry) {
  editorEntry = entry;
  form.reset();
  const retained = entry?.status === "reference";
  $("meeting-editor-title").textContent = retained ? "Edit retained reference" : entry ? "Edit meeting" : "Log meeting";
  $("meeting-details").hidden = retained;
  field("title").required = !retained;
  $("meeting-reference-field").hidden = !retained;
  for (const name of ["title", "date", "notes", "reference"]) field(name).value = entry?.[name] ?? "";
  field("status").value = entry?.status === "closed" ? "closed" : "open";
  fields.replaceChildren();
  entry?.actions.forEach(addAction);
  form.querySelector('[role="alert"]').textContent = "";
  $("meeting-editor").showModal();
}

function reject(entry) {
  rejectedEntry = entry;
  rejectForm.reset();
  rejectForm.querySelector('[role="alert"]').textContent = "";
  $("meeting-reject-title").textContent = entry.status === "reference" ? "Remove retained entry" : "Reject meeting";
  $("meeting-keep-actions").innerHTML = entry.actions.map((item, index) => item.done ? "" :
    `<label><input type="checkbox" name="keep" value="${index}"> Keep ${escape(item.text)}${item.due ? ` · ${escape(item.due)}` : ""}</label>`).join("");
  $("meeting-rejection").showModal();
}

function bindSave(formNode, handler, success) {
  const dialog = formNode.closest("dialog");
  const submit = formNode.querySelector('[type="submit"]');
  const cancel = formNode.querySelector("[data-close-dialog]");
  dialog.addEventListener("cancel", (event) => { if (submit.disabled) event.preventDefault(); });
  formNode.onsubmit = async (event) => {
    event.preventDefault();
    submit.disabled = cancel.disabled = true;
    try {
      await handler();
    } catch (e) {
      formNode.querySelector('[role="alert"]').textContent = e.message;
      return;
    } finally { submit.disabled = cancel.disabled = false; }
    dialog.close();
    $("meeting-status").textContent = success;
    refresh().catch((e) => { $("meeting-status").textContent = `${success} Could not refresh the list. ${e.message}`; });
  };
}

bindSave(form, () => {
  const actions = [...fields.children].map((row) => ({
    text: row.querySelector('[name="action"]').value,
    due: row.querySelector('[name="due"]').value,
    done: row.querySelector('[name="done"]').checked,
  })).filter((action) => action.text.trim() || action.due);
  const data = Object.fromEntries(["title", "date", "notes", "reference", "status"].map((name) => [name, field(name).value]));
  return request(editorEntry ? `${endpoint}/${editorEntry.id}` : endpoint, editorEntry ? "PUT" : "POST", {
    ...data, actions, version: editorEntry?.version,
  });
}, "Meeting saved.");

bindSave(rejectForm, () => {
  const data = new FormData(rejectForm);
  return request(`${endpoint}/${rejectedEntry.id}/reject`, "POST", {
    version: rejectedEntry.version, reference: data.get("reference"), keep: data.getAll("keep").map(Number),
  });
}, "Meeting details removed.");

$("meeting-add").onclick = () => edit();
$("meeting-add-action").onclick = () => addAction().querySelector("input").focus();
$("meeting-editor").addEventListener("close", (event) => {
  if (event.target.open) return;
  editorEntry = undefined;
  form.reset();
  fields.replaceChildren();
});
$("meeting-rejection").addEventListener("close", (event) => {
  if (event.target.open) return;
  rejectedEntry = undefined;
  rejectForm.reset();
  $("meeting-keep-actions").replaceChildren();
});
document.querySelectorAll("[data-close-dialog]").forEach((button) => { button.onclick = () => button.closest("dialog").close(); });
$("meeting-log").onclick = async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const entry = snapshot.meetings.find(({ id }) => id === button.dataset.id);
  if (!entry) return;
  if (button.dataset.action === "edit") return edit(entry);
  if (button.dataset.action === "reject") return reject(entry);
  button.disabled = true;
  try {
    const actions = entry.actions.map((action, index) => index === Number(button.dataset.index) ? { ...action, done: true } : action);
    await request(`${endpoint}/${entry.id}`, "PUT", { ...entry, actions });
    $("meeting-status").textContent = "Follow-up completed.";
    await refresh();
  } catch (e) { $("meeting-status").textContent = e.message; }
  finally { button.disabled = false; }
};

const refreshView = () => refresh().catch((e) => { $("meeting-status").textContent = e.message; });
refreshView();
setInterval(refreshView, 30000);
