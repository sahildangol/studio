// look — the one studio look (Dec 2026): depth instead of outlines, real materials, one type scale, calm motion.
// Every kit takes its shadows, radii, tones, type and entrances from here; never write a black border or a raw shadow.
// Light comes from the top left. Brand values only via theme tokens, so each client gets its own colours.
import type React from "react";
import { brand, clamp01, colors, contrast, font, fontHeading, mixHex, readable, rgba } from "../theme";
import { glide, ramp, springIn } from "./motion";

/** Shadow colour: deep brand green/blue-black, never pure black (pure black looks dirty on paper). */
const S = brand.isDark ? "#000000" : mixHex(colors.deep, "#0B1512", 0.55);

/** Elevation. 1 = chips and tiles, 2 = cards, 3 = hero objects (phones, wallets), press = held down. */
export const LIFT = {
  0: "none",
  1: `0 1px 2px ${rgba(S, 0.08)}, 0 10px 20px -8px ${rgba(S, 0.2)}`,
  2: `0 2px 4px ${rgba(S, 0.05)}, 0 12px 24px -10px ${rgba(S, 0.14)}, 0 34px 60px -26px ${rgba(S, 0.28)}`,
  3: `0 4px 10px ${rgba(S, 0.08)}, 0 26px 44px -16px ${rgba(S, 0.24)}, 0 64px 100px -36px ${rgba(S, 0.42)}`,
} as const;
export type Lift = keyof typeof LIFT;

/** Hairline + top light: the edge every white surface gets instead of a border. */
export const EDGE = `inset 0 0 0 1.5px ${rgba(colors.ink, brand.isDark ? 0.16 : 0.09)}, inset 0 2px 0 rgba(255,255,255,${brand.isDark ? 0.08 : 0.9})`;
/** Edge for coloured surfaces: light from the top, a darker lip at the bottom. */
export const EDGE_TONE = "inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -3px 0 rgba(0,0,0,0.10)";

export const RADIUS = { s: 18, m: 28, l: 40, xl: 60, pill: 999 } as const;

// ------------------------------------------------------------------ tones
export type Tone = "paper" | "tint" | "lime" | "deep" | "ink" | "red" | "gold" | "mute";

/** Text colour that reads on `bg`. */
export const onColor = (bg: string): string => (contrast(bg, "#FFFFFF") >= 3.2 ? "#FFFFFF" : colors.ink === "#F7F8F4" ? "#17211C" : colors.ink);

/** `c` as TEXT or a thin line on paper: darkened only as far as it needs to read (lime → deep green). Hex only. */
export const inkOf = (c: string): string => (/^#[0-9a-f]{6}$/i.test(c) && !brand.isDark ? readable(c, colors.paper, colors.deep) : c);

const pos = colors.positive;
const neg = colors.negative;
/** Each tone: `bg` surface fill, `flat` its solid colour, `fg` text on it, `soft` pale tint, `line` stroke that reads on paper. */
export const TONE: Record<Tone, { bg: string; flat: string; fg: string; soft: string; line: string }> = {
  paper: { bg: `linear-gradient(180deg, ${colors.cardBg} 0%, ${mixHex(colors.cardBg, colors.paper, 0.55)} 100%)`, flat: colors.cardBg, fg: colors.ink, soft: colors.paper, line: colors.ink },
  tint: { bg: mixHex(colors.cardBg, pos, 0.16), flat: mixHex(colors.cardBg, pos, 0.16), fg: colors.ink, soft: mixHex(colors.cardBg, pos, 0.08), line: colors.label },
  lime: { bg: `linear-gradient(165deg, ${mixHex(pos, "#FFFFFF", 0.38)} 0%, ${pos} 48%, ${mixHex(pos, colors.deep, 0.14)} 100%)`, flat: pos, fg: onColor(pos), soft: mixHex(colors.cardBg, pos, 0.24), line: colors.captionGreenOnPaper },
  deep: { bg: `linear-gradient(155deg, ${mixHex(colors.deep, "#FFFFFF", 0.16)} 0%, ${colors.deep} 48%, ${mixHex(colors.deep, "#000000", 0.38)} 100%)`, flat: colors.deep, fg: "#FFFFFF", soft: mixHex(colors.cardBg, colors.deep, 0.12), line: colors.deep },
  ink: { bg: "linear-gradient(155deg, #34423B 0%, #1B2621 46%, #0F1613 100%)", flat: "#17211C", fg: "#FFFFFF", soft: rgba(colors.ink, 0.08), line: colors.ink },
  red: { bg: `linear-gradient(165deg, ${mixHex(neg, "#FFFFFF", 0.24)} 0%, ${neg} 46%, ${mixHex(neg, "#000000", 0.2)} 100%)`, flat: neg, fg: "#FFFFFF", soft: mixHex(colors.cardBg, neg, 0.12), line: mixHex(neg, "#000000", 0.12) },
  gold: { bg: "linear-gradient(160deg, #FFF1B8 0%, #F6CF57 42%, #D9A62B 100%)", flat: "#EFC24A", fg: "#4A3505", soft: "#FFF4D1", line: "#9A6F0B" },
  mute: { bg: mixHex(colors.paper, colors.ink, 0.07), flat: mixHex(colors.paper, colors.ink, 0.07), fg: colors.muted, soft: mixHex(colors.paper, colors.ink, 0.04), line: colors.muted },
};

/** Any solid hex colour as a softly lit fill (gradients and rgba pass through). White stays paper. */
export const lit = (fill: string): string =>
  /^#(fff|ffffff)$/i.test(fill) ? TONE.paper.bg : /^#[0-9a-f]{6}$/i.test(fill) ? `linear-gradient(160deg, ${mixHex(fill, "#FFFFFF", 0.3)} 0%, ${fill} 52%, ${mixHex(fill, "#000000", 0.13)} 100%)` : fill;

/** Real materials as CSS / SVG stops (the same gold, steel and graphite in every component). */
export const METAL = {
  gold: ["#FFF6CF", "#F8D564", "#DDA92F", "#A87410", "#6E4A06"],
  steel: ["#FFFFFF", "#DDE4E1", "#A9B5B0", "#74827C", "#46534D"],
  graphite: ["#6B7872", "#3A4640", "#222C27", "#141B18", "#0B100E"],
} as const;

// ------------------------------------------------------------------ type
/** display … label use the brand fonts. mono = account and transaction numbers, deva = Devanagari text (Mukta),
 *  official = Devanagari notices and law text (Tiro), quote = a serif pull quote (not for FinShark, which stays Poppins). */
export type TypeKind = "display" | "number" | "title" | "body" | "label" | "mono" | "deva" | "official" | "quote";
const FAMILY: Partial<Record<TypeKind, string>> = { mono: "'IBM Plex Mono', monospace", deva: "Mukta, Poppins, sans-serif", official: "'Tiro Devanagari Hindi', Mukta, serif", quote: "'Instrument Serif', Georgia, serif" };
const T: Record<TypeKind, { size: number; weight: number; track: number; lh: number }> = {
  display: { size: 150, weight: 900, track: -0.035, lh: 0.96 },
  number: { size: 110, weight: 800, track: -0.03, lh: 1 },
  title: { size: 56, weight: 800, track: -0.022, lh: 1.08 },
  body: { size: 42, weight: 600, track: -0.012, lh: 1.25 },
  label: { size: 30, weight: 600, track: 0.01, lh: 1.2 },
  mono: { size: 40, weight: 600, track: 0, lh: 1.2 },
  deva: { size: 46, weight: 700, track: 0, lh: 1.35 },
  official: { size: 46, weight: 400, track: 0, lh: 1.5 },
  quote: { size: 84, weight: 400, track: -0.012, lh: 1.08 },
};
/** Smallest text on a 1080-wide reel; anything smaller is unreadable on a phone. */
export const MIN_TEXT = 30;

/** Text style from the scale; pass `size` to override it (the tracking follows). */
export const type = (kind: TypeKind, size?: number, color: string = kind === "label" ? colors.muted : colors.ink): React.CSSProperties => {
  const k = T[kind];
  const s = size ?? k.size;
  return {
    fontFamily: FAMILY[kind] ?? (kind === "body" || kind === "label" ? font : fontHeading),
    fontSize: s,
    fontWeight: k.weight,
    letterSpacing: s * k.track,
    lineHeight: k.lh,
    color,
    fontVariantNumeric: "tabular-nums",
  };
};

/** Largest font size ≤ `max` at which `text` fits `width` (Poppins ExtraBold/Black average advance). */
export const fitSize = (text: string, width: number, max: number, advance = 0.62): number => Math.min(max, Math.floor(width / Math.max(1, text.length * advance)));

// ------------------------------------------------------------------ motion
/** 0→1 with a ≤ 4 % settle: the default entrance spring (no rubber-band bounce). */
export const settle = (t: number, at: number): number => springIn(t, at, 165, 14);

/** Smooth exit 1→0 from `out`. */
export const leave = (t: number, out?: number, dur = 0.32): number => (out === undefined ? 1 : 1 - glide(t, out, out + dur));

/** Entrance (and optional exit) as a style: rises `rise` px, grows from `from`, fades in over the first third. */
export const appear = (t: number, at: number, out?: number, o: { rise?: number; from?: number; x?: number; origin?: string; base?: string } = {}): React.CSSProperties => {
  const { rise = 34, from = 0.94, x = 0, origin = "50% 60%", base = "" } = o;
  const p = settle(t, at);
  const l = leave(t, out);
  return {
    opacity: clamp01(ramp(t, at, 0.26)) * l,
    transform: `${base} translate(${(1 - p) * x}px, ${(1 - p) * rise - (1 - l) * 14}px) scale(${from + (1 - from) * p})`.trim(),
    transformOrigin: origin,
  };
};

/** Slow float for hero objects (px, deg); amplitude small enough to read as "alive", not as movement. */
export const float = (t: number, amp = 6, phase = 0): { y: number; r: number } => ({ y: Math.sin(t * 1.35 + phase) * amp, r: Math.sin(t * 0.95 + phase * 1.7) * amp * 0.09 });
