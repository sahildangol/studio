// Money self-check: node app/server/test.mjs (silent = pass)
import assert from "node:assert/strict";
import { quote, splits, withTds, customRate } from "./lib/pricing.js";
import { normalizePlan } from "./lib/store.js";

const pick = (q, kind) => q.options.find((o) => o.kind === kind);
assert.equal(pick(quote({ shortReels: 8 }), "package").price, 22000);
assert.equal(withTds(22000), 25882); // matches the v3 PDF
assert.equal(pick(quote({ shortReels: 2, longReels: 1 }), "package").tier, "basic"); // a 3-min video = 2 reels
assert.equal(pick(quote({ shortReels: 16 }), "custom").price, 39500); // 16×2200 + 8×500 = 39,200 → rounded to 39,500
assert.equal(customRate(25), 2100);
for (const p of [22000, 13501]) assert.equal(splits(p).half.parts.reduce((t, x) => t + x.amount, 0), p);
assert.deepEqual(normalizePlan({ tier: "premium", track: "full" }).price, 30500);
assert.equal(normalizePlan({ tier: "custom", price: "40000", proposal: "x.pdf" }).price, 40000);
assert.throws(() => normalizePlan({ tier: "gold" }));
assert.deepEqual([normalizePlan({ tier: "own", price: 9000 }).price, normalizePlan({ tier: "own" }).term, normalizePlan({ tier: "own" }).reels], [0, "ongoing", 8]);
