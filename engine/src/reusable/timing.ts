import { useCurrentFrame, useVideoConfig } from "remotion";

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));

const easeOut = (value: number): number => 1 - Math.pow(1 - clamp01(value), 3);

/**
 * Progress of a cue. `cue` and `duration` are in seconds, relative to the
 * current Remotion Sequence. Use word timestamps: local = global - sequenceStart.
 */
export const at = (t: number, cue: number, duration = 0.55): number =>
  easeOut((t - cue) / duration);

/** Scene-local seconds. */
export const useT = (): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

/**
 * Cue-time warp: map cue times authored against one word timeline (e.g. a draft or
 * interpolated ASR) onto real, forced-aligned word onsets. `from`/`to` are matching,
 * strictly increasing anchor lists (seconds). Pin an anchor at every word a cue uses.
 * Scene code can keep its cue constants and run on `unwarp(realTime)`.
 */
export const createCueWarp = (from: number[], to: number[]): { warp: (t: number) => number; unwarp: (t: number) => number } => {
  const interp = (x: number, xs: number[], ys: number[]): number => {
    if (x <= xs[0]) return ys[0] + (x - xs[0]);
    if (x >= xs[xs.length - 1]) return ys[ys.length - 1] + (x - xs[xs.length - 1]);
    let lo = 0;
    let hi = xs.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xs[mid] <= x) lo = mid;
      else hi = mid;
    }
    return ys[lo] + ((x - xs[lo]) / (xs[hi] - xs[lo])) * (ys[hi] - ys[lo]);
  };
  return { warp: (t) => interp(t, from, to), unwarp: (t) => interp(t, to, from) };
};

/** A words.json entry (scripts/align.py): real onsets in recording seconds. */
export type Word = { text: string; start: number; end: number };

/**
 * Face punch-ins from real word onsets (FacePlate `punches`): a jump cut that alternates wide 1.00 ↔
 * tight `tight` on each sentence start, and a 0.25 s ease to `push` on a number or an `emphasis` word
 * (the stake). At least `minGap` s apart (default 2.5), none in the first `lead` s (frame 1 stays wide
 * under the hook band). Times are recording seconds, like the words.
 */
/** Onset of the first word matching `re` (case-insensitive) at or after `after` s; throws if none.
 *  Use it for every scene start and cue (`const on = (re, after = 0) => onsetOf(W, re, after)`), so a re-cut
 *  voice never needs hand re-timing. */
export const onsetOf = (words: Word[], re: string, after = 0): number => {
  const r = new RegExp(re, "i");
  const w = words.find((x) => x.start >= after - 0.01 && r.test(x.text));
  if (!w) throw new Error(`cue not found: ${re} after ${after}`);
  return w.start;
};

export const planPunches = (
  words: Word[],
  opts: { from: number; to: number; emphasis?: string[]; tight?: number; push?: number; minGap?: number; lead?: number },
): { at: number; scale: number; mode: "pulse" }[] => {
  // User (13 Dec): subtle zoom in/out on impactful words only, natural, never a jumpy/shaky camera.
  const { from, to, emphasis = [], push = 1.07, minGap = 2.0, lead = 0.6 } = opts;
  const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const emph = new Set(emphasis.map(norm));
  const ws = words.filter((w) => w.start >= from && w.start < to);
  const cands: { at: number; kind: "sentence" | "stake" }[] = [];
  ws.forEach((w, i) => {
    const prev = ws[i - 1];
    if (i > 0 && (/[.?!।]$/.test(prev.text) || w.start - prev.end > 0.35)) cands.push({ at: w.start, kind: "sentence" });
    if (/\d/.test(w.text) || emph.has(norm(w.text))) cands.push({ at: w.start, kind: "stake" });
  });
  const kept: number[] = [];
  for (const c of cands.filter((x) => x.kind === "stake").sort((a, b) => a.at - b.at)) {
    if (c.at < from + lead || c.at > to - 0.6) continue;
    const last = kept[kept.length - 1];
    if (last === undefined || c.at - last >= minGap) kept.push(c.at);
  }
  // ease in just before the word lands; alternate depth so two pulses never feel the same
  return kept.map((at, i) => ({ at: Math.max(from, at - 0.2), scale: i % 2 ? push + 0.012 : push - 0.02, mode: "pulse" as const })); // 1.05 → 1.08: the second word goes deeper, never out
};
