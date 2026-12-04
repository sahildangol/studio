// Price calculator. Rules from pricing.json, taken from the client PDF:
// limits count reels (up to 90 s = 1, up to 3 min = 2); payment is 100% upfront or 50% upfront + 50% midway.
import { PRICING, HttpError } from "./store.js";

const roundUp = (x, step) => Math.ceil(x / step) * step;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const int = (v) => Math.max(0, Math.floor(Number(v) || 0));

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

/** Custom per-reel rate: the Premium package price divided by its reels (pricing.json custom.basis). */
export function customRate(track, p = PRICING()) {
  const base = p.packages[p.custom.basis];
  return { base, rate: base[track] / base.reels };
}

export function quote({ track, shortReels = 0, longReels = 0, priorityReels = 0, extraRevisions = 0 } = {}) {
  const p = PRICING();
  if (track !== "edit" && track !== "full") throw new HttpError(400, "track must be edit or full");
  const s = int(shortReels), l = int(longReels), pr = int(priorityReels), rev = int(extraRevisions);
  const units = s + l * p.reel.longUnits, videos = s + l;
  if (videos < 1) throw new HttpError(400, "add at least one reel");
  const warnings = [], options = [];
  if (pr > videos) warnings.push("More priority reels than reels.");
  const trackName = track === "full" ? "Full service" : "Edit only";
  const rs = (n) => `Rs ${Math.round(n).toLocaleString("en-US")}`;

  // Add-ons from pricing.json: priority (+priorityPct of the per-reel price, per priority reel) and extra revisions.
  const addOns = (perUnit, lines) => {
    if (pr) lines.push({ label: `Priority 24 h: ${pr} reel${pr > 1 ? "s" : ""} × ${p.priorityPct}% of ${rs(perUnit)}`, amount: Math.round(pr * perUnit * p.priorityPct / 100) });
    if (rev) lines.push({ label: `Extra revisions: ${rev} × ${rs(p.extraRevision)}`, amount: rev * p.extraRevision });
    return lines;
  };
  const finish = (o) => {
    const price = o.lines.reduce((t, x) => t + x.amount, 0);
    options.push({ ...o, price, perReel: Math.round(price / units), payment: splits(price, p) });
  };
  const revisions = `${p.revisionsIncluded} revision rounds per reel`;

  // One-off reels (each long reel counts as 2).
  if (units <= 3) {
    const unit = p.single[track];
    finish({ label: `One-off, ${trackName.toLowerCase()}`, kind: "single", reels: units,
      lines: addOns(unit, [{ label: `${units} reel${units > 1 ? "s" : ""} × ${rs(unit)}`, amount: units * unit }]),
      includes: [revisions], notes: [] });
  }

  // Monthly packages: smallest tier that fits the reel count.
  const fit = Object.entries(p.packages).find(([, t]) => units <= t.reels);
  if (fit) {
    const [name, t] = fit;
    finish({ label: `${cap(name)}, ${trackName.toLowerCase()}`, kind: "package", tier: name, reels: t.reels,
      lines: addOns(t[track] / t.reels, [{ label: `${cap(name)} plan: ${t.reels} reels a month`, amount: t[track] }]),
      includes: [revisions, ...t.extras[track]],
      notes: units < t.reels ? [`Uses ${units} of the ${t.reels} reels.`] : [] });
  }

  // Custom: more reels than the Premium package holds, every reel at the Premium per-reel rate.
  const { base, rate } = customRate(track, p);
  if (units > base.reels) {
    const raw = Math.round(units * rate), rounded = roundUp(raw, p.roundTo);
    const lines = [{ label: `${units} reels × ${rs(rate)} (${cap(p.custom.basis)} rate: ${rs(base[track])} ÷ ${base.reels})`, amount: raw }];
    if (rounded !== raw) lines.push({ label: `Rounded up to the next ${rs(p.roundTo)}`, amount: rounded - raw });
    finish({ label: `Custom ${units} reels, ${trackName.toLowerCase()}`, kind: "custom", reels: units, rate: Math.round(rate),
      lines: addOns(rate, lines), includes: [revisions, ...base.extras[track]], notes: [] });
  }

  options.sort((a, b) => a.price - b.price);
  return { options, warnings, input: { track, shortReels: s, longReels: l, reels: units, videos, priorityReels: pr, extraRevisions: rev } };
}
