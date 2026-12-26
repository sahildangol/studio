// budget-kit — personal-finance story objects on clean paper (first used in video_018, Paisa Files):
// MoneyJar (glass jar of stacked notes: fill, lid, padlock, amount, leak), PhoneBalance (phone with a
// live balance, blur + red-at-zero), TearCalendar (tear-off day tile), Coin + CoinFlight (gold coin on an
// arc between two points), Gear (rotating cog), IconBadge (Lucide icon in a springing round badge),
// StrikeX (hand-drawn red cross). All positions are canvas px, all cues word onsets in seconds.
// Drawn with look-kit materials (glass, struck gold, steel), no outlines.
// Icons: lucide-react (ISC), see assets/licenses/README.md.
import React from "react";
import { colors, mixHex } from "../theme";
import { CalendarLeaf, CoinFace, CrossOut, DeviceFrame, GlassJar, Padlock } from "./LookKit";
import { EDGE, EDGE_TONE, LIFT, METAL, TONE, lit, settle, type } from "./look";
import { ramp } from "./motion";

const INK = colors.ink;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Fill palettes for jars (brand tokens only). */
export const JAR = {
  green: [mixHex(colors.positive, "#FFFFFF", 0.1), mixHex(colors.positive, colors.deep, 0.32)],
  deep: [mixHex(colors.deep, "#FFFFFF", 0.34), colors.deep],
  gold: ["#F8D564", "#C98F1E"],
  red: ["#FF6B63", mixHex(colors.negative, "#000000", 0.14)],
} as const;

/** Glass jar of stacked notes. (x, y) = bottom centre. fill 0–1. */
export const MoneyJar: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  fill: number;
  tone?: readonly [string, string];
  /** 0–1 padlock drop on the lid. */
  lock?: number;
  /** Highlight ring (0–1). */
  glow?: number;
  /** Numeral over the lid (the number is the visual, e.g. "15,000"); pops by amountP. */
  amount?: string;
  amountP?: number;
  amountColor?: string;
  /** Leak drops from the base (0–1 strength) at clock t. */
  leak?: number;
  t?: number;
  opacity?: number;
  children?: React.ReactNode;
}> = ({ x, y, w = 220, h = 300, fill, tone = JAR.green, lock = 0, glow = 0, amount, amountP = 0, amountColor = INK, leak = 0, t = 0, opacity = 1, children }) => {
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, opacity }}>
      {glow > 0 ? <div style={{ position: "absolute", inset: -w * 0.2, background: `radial-gradient(ellipse at 50% 55%, ${tone[0]} 0%, transparent 68%)`, opacity: glow * 0.75 }} /> : null}
      <GlassJar w={w} h={h} fill={fill} tone={tone} wobble={Math.sin(t * 2)} />
      {leak > 0
        ? [0, 1, 2].map((i) => {
            const ph = ((t * 1.3 + i / 3) % 1 + 1) % 1;
            return (
              <CoinFace key={i} d={w * 0.13} glyph="" style={{ position: "absolute", left: w * (0.32 + 0.15 * i), top: h + ph * 80, opacity: leak * (1 - ph) }} />
            );
          })
        : null}
      {lock > 0 ? (
        <Padlock size={w * 0.44} open={1 - Math.min(1, Math.max(0, (lock - 0.6) / 0.4))} style={{ position: "absolute", left: w * 0.28, top: h * 0.42 - (1 - lock) * 120, opacity: Math.min(1, lock * 2.4) }} />
      ) : null}
      {amount && amountP > 0 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: h + w * 0.09,
            transform: `translateX(-50%) translateY(${(1 - Math.min(1, amountP)) * 18}px)`,
            opacity: Math.min(1, amountP * 1.6),
            ...type("number", Math.max(34, w * 0.25), amountColor),
            whiteSpace: "nowrap",
          }}
        >
          {amount}
        </div>
      ) : null}
      {children}
    </div>
  );
};

/** Phone with a live balance. (x, y) = centre. value is drawn rounded with Nepali grouping. */
export const npr = (v: number): string => {
  const n = Math.round(v).toString();
  if (n.length <= 3) return n;
  const last = n.slice(-3);
  const rest = n.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last}`;
};

export const PhoneBalance: React.FC<{
  x: number;
  y: number;
  w?: number;
  value: number;
  /** 0–1 privacy blur over the number. */
  blur?: number;
  /** 0–1 red alarm tint (balance gone). */
  alarm?: number;
  children?: React.ReactNode;
}> = ({ x, y, w = 420, value, blur = 0, alarm = 0, children }) => {
  const h = w * 2.0;
  const red = alarm > 0.5;
  return (
    <DeviceFrame w={w} h={h} style={{ position: "absolute", left: x - w / 2, top: y - h / 2 }} screen={`linear-gradient(180deg, #FFFFFF 0%, ${colors.paper} 100%)`}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(245,46,39,${0.22 * alarm}) 100%)` }} />
      <div style={{ position: "absolute", left: "7%", right: "7%", top: "12%", height: "24%", borderRadius: w * 0.075, background: TONE[red ? "red" : "deep"].bg, boxShadow: `${EDGE_TONE}, ${LIFT[2]}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", right: -w * 0.12, top: -w * 0.16, width: w * 0.5, height: w * 0.5, borderRadius: 999, background: "rgba(255,255,255,0.07)" }} />
        <div style={{ position: "absolute", left: "8%", right: "8%", bottom: "14%", display: "flex", alignItems: "baseline", gap: w * 0.022, whiteSpace: "nowrap" }}>
          <span style={{ ...type("label", w * 0.08, "rgba(255,255,255,0.72)") }}>Rs</span>
          <span style={{ ...type("number", Math.min(w * 0.17, (w * 1.02) / Math.max(4, npr(value).length)), "#FFFFFF"), filter: blur > 0.01 ? `blur(${blur * w * 0.043}px)` : undefined }}>{npr(value)}</span>
        </div>
        <div style={{ position: "absolute", left: "8%", top: "16%", width: w * 0.17, height: w * 0.034, borderRadius: 99, background: "rgba(255,255,255,0.34)" }} />
      </div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{ position: "absolute", left: "7%", right: "7%", top: `${41 + i * 12.5}%`, height: "10%", borderRadius: w * 0.05, background: "#FFFFFF", boxShadow: EDGE, display: "flex", alignItems: "center", gap: w * 0.04, padding: `0 ${w * 0.04}px`, boxSizing: "border-box" }}>
          <div style={{ width: w * 0.1, height: w * 0.1, borderRadius: w * 0.03, background: i % 2 ? TONE.tint.bg : TONE.mute.bg }} />
          <div style={{ flex: 1 }}>
            <div style={{ width: `${62 - i * 7}%`, height: w * 0.026, borderRadius: 9, background: "rgba(23,33,28,0.22)" }} />
            <div style={{ width: `${38 - i * 4}%`, height: w * 0.02, borderRadius: 9, background: "rgba(23,33,28,0.10)", marginTop: w * 0.02 }} />
          </div>
          <div style={{ width: w * 0.12, height: w * 0.028, borderRadius: 9, background: "rgba(23,33,28,0.24)" }} />
        </div>
      ))}
      {children}
    </DeviceFrame>
  );
};

/** Tear-off calendar tile. (x, y) = top-left. day changes flip the page. */
export const TearCalendar: React.FC<{ x: number; y: number; size?: number; day: number; flip?: number; ring?: number; month?: string }> = ({ x, y, size = 260, day, flip = 0, ring = 0, month }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size * 1.05 }}>
    {ring > 0 ? <div style={{ position: "absolute", inset: -26 * ring, borderRadius: size * 0.2, boxShadow: `0 0 0 6px ${colors.positive}`, opacity: 1 - ring }} /> : null}
    <CalendarLeaf size={size} day={day} flip={flip} month={month} />
  </div>
);

/** Gold coin. (x, y) = centre. */
export const Coin: React.FC<{ x: number; y: number; r?: number; opacity?: number; spin?: number; glyph?: string }> = ({ x, y, r = 22, opacity = 1, spin = 0, glyph = "रू" }) => (
  <CoinFace d={r * 2} spin={spin} glyph={glyph} style={{ position: "absolute", left: x - r, top: y - r, opacity }} />
);

/** A coin travelling on an arc from (x0,y0) to (x1,y1) between at and at+dur. Hidden outside. */
export const CoinFlight: React.FC<{ t: number; at: number; dur?: number; x0: number; y0: number; x1: number; y1: number; arc?: number; r?: number }> = ({ t, at, dur = 0.6, x0, y0, x1, y1, arc = 160, r = 20 }) => {
  const p = (t - at) / dur;
  if (p <= 0 || p >= 1) return null;
  const e = 1 - Math.pow(1 - p, 2);
  return <Coin x={lerp(x0, x1, e)} y={lerp(y0, y1, e) - Math.sin(Math.PI * e) * arc} r={r} spin={p * 9} opacity={Math.min(1, (1 - p) * 6)} />;
};

/** Rotating cog. (x, y) = centre. */
export const Gear: React.FC<{ x: number; y: number; r: number; angle: number; fill?: string; teeth?: number }> = ({ x, y, r, angle, fill = METAL.gold[2], teeth = 10 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const step = (Math.PI * 2) / teeth;
  const pt = (a: number, q: number): string => `${(Math.cos(a) * q).toFixed(2)} ${(Math.sin(a) * q).toFixed(2)}`;
  const d = Array.from({ length: teeth }, (_, i) => {
    const a = i * step;
    return `${i ? "L" : "M"}${pt(a, r * 0.79)}L${pt(a + step * 0.12, r)}L${pt(a + step * 0.42, r)}L${pt(a + step * 0.54, r * 0.79)}A${r * 0.79} ${r * 0.79} 0 0 1 ${pt(a + step, r * 0.79)}`;
  }).join("");
  const c = /^#/.test(fill) ? fill : METAL.gold[2];
  return (
    <svg width={r * 2 + 10} height={r * 2 + 10} viewBox={`${-r - 5} ${-r - 5} ${r * 2 + 10} ${r * 2 + 10}`} style={{ position: "absolute", left: x - r - 5, top: y - r - 5, overflow: "visible", filter: `drop-shadow(0 ${r * 0.08}px ${r * 0.1}px rgba(11,21,18,0.28))` }}>
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1={-r * 0.7} y1={-r * 0.8} x2={r * 0.7} y2={r * 0.8}><stop offset="0" stopColor={mixHex(c, "#FFFFFF", 0.62)} /><stop offset="0.5" stopColor={c} /><stop offset="1" stopColor={mixHex(c, "#000000", 0.32)} /></linearGradient></defs>
      <path d={`${d}Z`} transform={`rotate(${angle})`} fill={`url(#${id})`} stroke={`url(#${id})`} strokeWidth={r * 0.06} strokeLinejoin="round" />
      <circle r={r * 0.56} fill="none" stroke={mixHex(c, "#000000", 0.4)} strokeOpacity={0.35} strokeWidth={r * 0.03} />
      <circle r={r * 0.32} fill={colors.paper} stroke={mixHex(c, "#000000", 0.35)} strokeOpacity={0.5} strokeWidth={r * 0.045} />
    </svg>
  );
};

/** Lucide icon inside a round badge that springs in on `at`. (x, y) = centre. */
export const IconBadge: React.FC<{
  t: number;
  at: number;
  x: number;
  y: number;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  size?: number;
  fill?: string;
  color?: string;
  out?: number;
  dim?: number;
}> = ({ t, at, x, y, Icon, size = 120, fill = colors.white, color = INK, out, dim = 0 }) => {
  if (t < at) return null;
  const p = settle(t, at);
  const o = out !== undefined ? 1 - ramp(t, out, 0.35) : 1;
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: 999,
        background: lit(fill),
        // a white disc on paper needs its own shade: a lit bowl inside and a closer, darker shadow under it (same recipe as LogoOrb)
        boxShadow: `${/^#f{3,6}$/i.test(fill) ? `inset 0 -${size * 0.05}px ${size * 0.1}px rgba(11,21,18,0.11)` : EDGE_TONE}, 0 0 0 ${Math.max(3, size * 0.035)}px #FFFFFF, 0 ${size * 0.04}px ${size * 0.08}px rgba(6,14,11,0.18), 0 ${size * 0.13}px ${size * 0.24}px rgba(6,14,11,0.3)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateY(${(1 - p) * size * 0.2}px) scale(${(0.8 + 0.2 * p) * (0.92 + 0.08 * o)})`,
        opacity: ramp(t, at, 0.2) * o * (1 - 0.55 * dim),
        filter: dim > 0 ? `grayscale(${dim})` : undefined,
      }}
    >
      <Icon size={size * 0.52} color={color} strokeWidth={2.2} />
    </div>
  );
};

/** Hand-drawn red cross drawn stroke by stroke from `at`. (x, y) = centre. */
export const StrikeX: React.FC<{ t: number; at: number; x: number; y: number; size?: number }> = ({ t, at, x, y, size = 260 }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size }}>
    <CrossOut p={ramp(t, at, 0.4)} inset={0} weight={size * 0.085} />
  </div>
);
