// Isolated integration check: node app/server/workflows.test.mjs
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../..", import.meta.url));
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "studio-workflows-"));
const env = { ...process.env, STUDIO_CLIENT: "", STUDIO_USER: "test" };
let server;

function cli(args, options = {}) {
  const result = spawnSync(process.execPath, ["studio", ...args], { cwd: fixture, env: { ...env, ...options.env }, encoding: "utf8" });
  assert.equal(result.status, options.status ?? 0, result.stderr);
  return result.status ? result.stderr : result.stdout.trim();
}

try {
  for (const name of ["studio", "pricing.json", "schema", "app"]) {
    fs.cpSync(path.join(source, name), path.join(fixture, name), {
      recursive: true, filter: (file) => !/(?:^|\/)(?:node_modules|\.chat-index\.json|\.usage\.json)$/.test(file),
    });
  }
  cli(["new-client", "Brand A"]);
  cli(["new-client", "Brand B"]);
  const job = cli(["job", "brand-a", "Test reel"]).split(" ")[0];
  const brandFile = path.join(fixture, "clients/brand-a/brand.md");
  const originalBrand = fs.readFileSync(brandFile, "utf8");
  assert.deepEqual(JSON.parse(cli(["feedback", "brand-a"])), []);
  const feedbackId = cli(["feedback", "brand-a", job, "Remove the flashing intro"]);
  assert.match(cli(["context", "brand-a"]), /Pending revision requests[\s\S]*Remove the flashing intro/);
  assert.match(cli(["feedback", "brand-b", job, "Invalid job"], { status: 1 }), /no such job/);
  assert.match(cli(["feedback", "brand-a"], { status: 1, env: { STUDIO_CLIENT: "brand-b" } }), /active client/);
  cli(["resolve-feedback", "brand-a", feedbackId, "Replaced and checked the intro", "--rule", "Use a static first frame"]);
  assert.match(cli(["context", "brand-a"]), /Standing preferences for this client\n- "Use a static first frame"/);
  assert.doesNotMatch(cli(["context", "brand-b"]), /Use a static first frame|Remove the flashing intro/);
  cli(["resolve-feedback", "brand-a", feedbackId, "Retired the preference", "--rule="]);
  const oneOff = cli(["feedback", "brand-a", job, "Correct the date for this reel"]);
  cli(["resolve-feedback", "brand-a", oneOff, "Checked the date against the notice"]);
  assert.doesNotMatch(cli(["context", "brand-a"]), /Use a static first frame|Correct the date for this reel/);
  assert.equal(fs.readFileSync(brandFile, "utf8"), originalBrand);

  const meetingId = cli(["meeting", "add", "Vendor discussion", "--date", "2026-12-18", "--notes", "Raw meeting notes",
    "--action", "Check back after the budget review", "--follow-up", "2027-01-05",
    "--action", "Discard this negotiation task", "--follow-up="]);
  assert.match(cli(["meeting", "list"], { status: 1, env: { STUDIO_CLIENT: "brand-a" } }), /studio-wide/);

  server = spawn(process.execPath, ["app/server/server.js"], { cwd: fixture, env: { ...env, PORT: "0", NO_OPEN: "1" }, stdio: ["ignore", "pipe", "inherit"] });
  const [ready] = await Promise.race([
    once(server.stdout, "data"),
    once(server, "exit").then(([code]) => { throw new Error(`Dashboard exited (${code})`); }),
  ]);
  const base = ready.toString().match(/http:\/\/localhost:\d+/)[0].replace("localhost", "127.0.0.1");
  async function api(suffix = "", method = "GET", data, status = 200, headers = {}) {
    const result = await fetch(`${base}/api/meetings${suffix}`, {
      method, headers: { ...headers, ...(data === undefined ? {} : { "Content-Type": "application/json" }) },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
    const response = await result.json();
    assert.equal(result.status, status, JSON.stringify(response));
    return response;
  }
  assert.match(await (await fetch(base)).text(), /Log meeting/);
  assert.equal((await fetch(`${base}/meetings.js`)).status, 200);
  for (const name of ["local", "international"]) {
    const pdf = await fetch(`${base}/pitch/${name}.pdf`);
    assert.equal(pdf.headers.get("content-type"), "application/pdf");
    assert.match(await pdf.text(), /^%PDF/);
  }
  assert.equal((await fetch(`${base}/pitch/other.pdf`)).status, 404);
  const [first] = (await api()).meetings;
  assert.equal(first.id, meetingId);
  assert.equal(first.actions[0].due, "2027-01-05");
  assert.equal(first.actions[1].due, null);
  await api("", "POST", { title: "Invalid", date: "2027-02-29" }, 400);
  await api("", "POST", { title: "Other site" }, 403, { Origin: "https://example.com" });
  const second = await api("", "POST", { title: "Independent prospect", actions: [{ text: "Make intro", due: "2027-01-07" }] }, 201);
  const closed = await api(`/${second.id}`, "PUT", { ...second, status: "closed", actions: [{ ...second.actions[0], done: true }] });
  assert.equal(closed.status, "closed");
  assert.equal(closed.actions[0].done, true);
  await api(`/${second.id}`, "PUT", second, 409);
  const retained = await api(`/${first.id}/reject`, "POST", { version: first.version, reference: "Q1 budget contact", keep: [0] });
  assert.equal(retained.status, "reference");
  assert.equal(retained.reference, "Q1 budget contact");
  assert.deepEqual(retained.actions, [first.actions[0]]);
  assert.ok(!("notes" in retained) && !("title" in retained) && !("date" in retained));
  await api(`/${first.id}`, "PUT", first, 409);
  assert.doesNotMatch(fs.readFileSync(path.join(fixture, ".studio/meetings", `${first.id}.json`), "utf8"), /Raw meeting notes|Vendor discussion|Discard this negotiation task/);
  assert.equal(await api(`/${second.id}/reject`, "POST", { version: closed.version }), null);
  assert.equal((await api()).meetings.length, 1);
  assert.deepEqual(fs.readdirSync(path.join(fixture, "clients")).sort(), ["brand-a", "brand-b"]);
  console.log("Client feedback isolation and meeting lifecycle passed");
} finally {
  if (server && server.exitCode === null && server.signalCode === null) {
    server.kill();
    await once(server, "exit");
  }
  fs.rmSync(fixture, { recursive: true, force: true });
}
