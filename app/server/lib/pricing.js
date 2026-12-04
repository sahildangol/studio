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

export function quote({ track, shortReels = 0, longReels = 0, priorityReels = 0, extraRevisions = 0, customRate, discountPct = 0, extras = [] } = {}) {
  const p = PRICING();
  if (track !== "edit" && track !== "full") throw new HttpError(400, "track must be edit or full");
  const s = int(shortReels), l = int(longReels), pr = int(priorityReels), rev = int(extraRevisions);
  const units = s + l * p.reel.longUnits, videos = s + l;
  if (videos < 1) throw new HttpError(400, "add at least one reel");
  const disc = Math.min(50, Math.max(0, Number(discountPct) || 0));
  const extraLines = (Array.isArray(extras) ? extras : []).filter((e) => e && e.label && Number(e.amount)).map((e) => ({ label: String(e.label), amount: Math.round(Number(e.amount)) }));
  const warnings = [], options = [];
  if (pr > videos) warnings.push("More priority reels than reels.");
  const trackName = track === "full" ? "Full Service" : "Edit Only";

  // Shared add-ons: priority (+30% of the per-reel price, per priority reel), extra revisions, extra lines.
  const addOns = (perUnit, lines) => {
    if (pr) lines.push({ label: `Priority 24 h on ${pr} reel${pr > 1 ? "s" : ""} (+${p.priorityPct}%)`, amount: Math.round(pr * perUnit * p.priorityPct / 100) });
    if (rev) lines.push({ label: `${rev} extra revision${rev > 1 ? "s" : ""}`, amount: rev * p.extraRevision });
    for (const e of extraLines) lines.push(e);
    return lines;
  };
  const finish = (o) => {
    const subtotal = o.lines.reduce((t, x) => t + x.amount, 0);
    const discount = disc ? Math.round(subtotal * disc / 100) : 0;
    const price = subtotal - discount;
    options.push({ ...o, subtotal, discount, price, perReel: Math.round(price / units), payment: splits(price, p) });
  };

  // One-off reels (each long reel counts as 2).
  if (units <= 3) {
    const unit = p.single[track];
    finish({ label: `${videos} one-off reel${videos > 1 ? "s" : ""} (${trackName})`, kind: "single", reels: units,
      lines: addOns(unit, [{ label: `${units} reel${units > 1 ? "s" : ""} × Rs ${unit}`, amount: units * unit }]),
      includes: [`${p.revisionsIncluded} rounds of revisions`], notes: l ? ["A reel up to 3 min counts as 2."] : [] });
  }

  // Monthly packages: smallest tier that fits the reel count.
  const tiers = Object.entries(p.packages);
  const fit = tiers.find(([, t]) => units <= t.reels);
  if (fit) {
    const [name, t] = fit;
    finish({ label: `${cap(name)} (${trackName})`, kind: "package", tier: name, reels: t.reels,
      lines: addOns(t[track] / t.reels, [{ label: `${cap(name)} plan, ${t.reels} reels / month`, amount: t[track] }]),
      includes: [`${p.revisionsIncluded} rounds of revisions`, ...t.extras[track]],
      notes: units < t.reels ? [`Uses ${units} of ${t.reels} reels.`] : [] });
  }

  // Custom (12+ reels): internal per-reel rate, editable.
  if (units >= p.custom.minReels) {
    const band = p.custom.bands.find((b) => units >= b.from && (b.to == null || units <= b.to));
    const rate = Number(customRate) > 0 ? Math.round(Number(customRate)) : band[track];
    const raw = units * rate, rounded = roundUp(raw, p.roundTo);
    const lines = [{ label: `${units} reels × Rs ${rate}`, amount: raw }];
    if (rounded !== raw) lines.push({ label: `Rounded up to a Rs ${p.roundTo} step`, amount: rounded - raw });
    finish({ label: `Custom ${units} reels (${trackName})`, kind: "custom", reels: units, rate, bandRate: band[track],
      lines: addOns(rate, lines), includes: [`${p.revisionsIncluded} rounds of revisions`, ...p.packages.premium.extras[track]],
      notes: [`Band rate Rs ${band[track]}/reel for ${band.from}${band.to ? `–${band.to}` : "+"} reels${Number(customRate) > 0 ? `; using your rate Rs ${rate}` : ""}.`,
        ...(units >= 25 ? ["Take at most one 25+ client before hiring."] : [])] });
  }

  options.sort((a, b) => a.price - b.price);
  return { options, warnings, input: { track, shortReels: s, longReels: l, reels: units, videos, priorityReels: pr, extraRevisions: rev, discountPct: disc } };
}
