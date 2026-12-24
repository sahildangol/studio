// Money self-check: node app/server/test.mjs (silent = pass)
import assert from "node:assert/strict";
import { quote, splits, afterTds } from "./lib/pricing.js";
import { normalizePlan } from "./lib/store.js";

const pick = (q, kind) => q.options.find((o) => o.kind === kind);
// prices in the pitch PDF, both services
for (const [n, edit, done] of [[4, 14500, 21500], [8, 24000, 38000], [12, 33000, 53000]])
  assert.deepEqual(quote({ shortReels: n }).options.map((o) => o.price), [edit, done]);
assert.equal(afterTds(38000), 32300);
assert.equal(pick(quote({ shortReels: 2, longReels: 1 }), "package").tier, "edit-basic"); // over 3 min = 2 reels
assert.deepEqual([quote({ shortReels: 16 }).options.length, quote({ shortReels: 16 }).warnings.length], [0, 1]); // no set price above 12
for (const p of [22000, 13501]) assert.equal(splits(p).half.parts.reduce((t, x) => t + x.amount, 0), p);
assert.deepEqual(normalizePlan({ tier: "premium", track: "full" }).price, 53000);
assert.equal(normalizePlan({ tier: "custom", price: "40000", proposal: "x.pdf" }).price, 40000);
assert.throws(() => normalizePlan({ tier: "gold" }));
assert.deepEqual([normalizePlan({ tier: "own", price: 9000 }).price, normalizePlan({ tier: "own" }).term, normalizePlan({ tier: "own" }).reels], [0, "ongoing", 8]);
