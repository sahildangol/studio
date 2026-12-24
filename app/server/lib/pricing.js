// Price calculator. Rules from pricing.json (the pitch PDF): two services, prices include 15% TDS;
// limits count reels (up to 3 min = 1, longer = 2); payment is 100% upfront or 50% upfront + 50% midway.
import { PRICING, HttpError } from "./store.js";

const roundUp = (x, step) => Math.ceil(x / step) * step;
const int = (v) => Math.max(0, Math.floor(Number(v) || 0));

/** What reaches me after the client pays TDS to IRD out of `price` (price is the client's total). */
export const afterTds = (price, p = PRICING()) => Math.round(price * (1 - p.tdsPct / 100));

export function splits(price, p = PRICING()) {
  return Object.fromEntries(Object.entries(p.payment).map(([k, o]) => [k, {
    label: o.label,
    parts: o.split.map((s, i, a) => ({
      label: `${s.label} ${s.pct}%`,
      // last part takes the remainder so parts always add up to the price
      amount: i === a.length - 1 ? price - a.slice(0, -1).reduce((t, x) => t + Math.round((price * x.pct) / 100), 0) : Math.round((price * s.pct) / 100),
    })),
  }]));
}

/** Units used by a video of `minutes` length (0 or missing counts as 1). */
export function reelUnits(minutes, p = PRICING()) {
  const sec = (Number(minutes) || 0) * 60;
  return sec > p.reel.unitSeconds ? p.reel.longUnits : 1;
}

/** Custom per-reel rate for a reel count (highest `from` that applies). */
export const customRate = (units, p = PRICING()) => p.custom.rates.filter((r) => units >= r.from).at(-1)?.perReel ?? null;

export function quote({ shortReels = 0, longReels = 0, priorityReels = 0, extraRevisions = 0 } = {}) {
  const p = PRICING();
  const s = int(shortReels), l = int(longReels), pr = int(priorityReels), rev = int(extraRevisions);
  const units = s + l * p.reel.longUnits, videos = s + l;
  if (videos < 1) throw new HttpError(400, "add at least one reel");
  const warnings = [], options = [];
  if (pr > videos) warnings.push("More priority reels than reels.");
  const rs = (n) => `Rs ${Math.round(n).toLocaleString("en-US")}`;

  const addOns = (perUnit, lines) => {
    if (pr) lines.push({ label: `Priority 24 h: ${pr} reel${pr > 1 ? "s" : ""} × ${p.priorityPct}% of ${rs(perUnit)}`, amount: Math.round(pr * perUnit * p.priorityPct / 100) });
    if (rev) lines.push({ label: `Extra revisions: ${rev} × ${rs(p.extraRevision)}`, amount: rev * p.extraRevision });
    return lines;
  };
  const finish = (o) => {
    const price = o.lines.reduce((t, x) => t + x.amount, 0);
    options.push({ ...o, price, received: afterTds(price, p), perReel: Math.round(price / units), payment: splits(price, p) });
  };
  const revisions = `${p.revisionsIncluded} revision rounds on script and video`;

  if (units <= 3 && p.single)
    finish({ label: "One-off", kind: "single", reels: units,
      lines: addOns(p.single, [{ label: `${units} reel${units > 1 ? "s" : ""} × ${rs(p.single)}`, amount: units * p.single }]),
      includes: [revisions], notes: [] });

  // Monthly packages: smallest tier of each service that fits the reel count.
  for (const service of new Set(Object.values(p.packages).map((t) => t.service))) {
    const fit = Object.entries(p.packages).find(([, t]) => t.service === service && units <= t.reels);
    if (!fit) continue;
    const [name, t] = fit;
    finish({ label: `${service}, ${t.reels} videos`, kind: "package", tier: name, reels: t.reels, posts: t.posts,
      lines: addOns(t.price / t.reels, [{ label: `${t.reels} reels${t.posts ? ` + ${t.posts} posts` : ""} a month`, amount: t.price }]),
      includes: [revisions, ...t.extras], notes: units < t.reels ? [`Uses ${units} of the ${t.reels} reels.`] : [] });
  }

  // Custom: more reels than the biggest package.
  const maxReels = Math.max(...Object.values(p.packages).map((t) => t.reels));
  const rate = customRate(units, p);
  if (units > maxReels && !rate) warnings.push(`More than ${maxReels} reels has no set price: agree one, then ./studio plan <client> custom --price N.`);
  else if (units > maxReels) {
    const posts = Math.floor(units / p.custom.reelsPerPost);
    const lines = [{ label: `${units} reels × ${rs(rate)}`, amount: units * rate },
      { label: `${posts} graphic posts × ${rs(p.custom.perPost)}`, amount: posts * p.custom.perPost }];
    const raw = lines[0].amount + lines[1].amount, rounded = roundUp(raw, p.roundTo);
    if (rounded !== raw) lines.push({ label: `Rounded up to the next ${rs(p.roundTo)}`, amount: rounded - raw });
    finish({ label: `Custom ${units} reels`, kind: "custom", reels: units, posts, rate, lines: addOns(rate, lines), includes: [revisions], notes: [] });
  }

  options.sort((a, b) => a.price - b.price);
  return { options, warnings, input: { shortReels: s, longReels: l, reels: units, videos, priorityReels: pr, extraRevisions: rev } };
}
