// budget-kit — personal-finance story objects on clean paper (first used in video_018, Paisa Files):
// MoneyJar (glass jar of stacked notes: fill, lid, padlock, amount, leak), PhoneBalance (phone with a
// live balance, blur + red-at-zero), TearCalendar (tear-off day tile), Coin + CoinFlight (gold coin on an
// arc between two points), Gear (rotating cog), IconBadge (Lucide icon in a springing round badge),
// StrikeX (hand-drawn red cross). All positions are canvas px, all cues word onsets in seconds.
// Icons: lucide-react (ISC), see assets/licenses/README.md.
import React from "react";
import { colors, font } from "../theme";
import { ramp, springIn } from "./motion";

const INK = colors.ink;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Fill palettes for jars (brand tokens only). */
export const JAR = {
  green: [colors.positive, colors.captionGreenOnPaper],
  deep: ["#2E7D32", colors.greenDeep],
  gold: [colors.goldLight, colors.goldAmber],
  red: ["#FF7A73", colors.negative],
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
  const id = React.useId().replace(/:/g, "");
  const neck = h * 0.12;
  const bodyTop = neck;
  const innerH = h - bodyTop - 14;
  const f = Math.max(0, Math.min(1, fill));
  const level = h - 10 - innerH * f;
  const body = `M ${w * 0.16} ${bodyTop} Q ${w * 0.02} ${bodyTop + 6} ${w * 0.02} ${bodyTop + 46} L ${w * 0.02} ${h - 30} Q ${w * 0.02} ${h} ${w * 0.2} ${h} L ${w * 0.8} ${h} Q ${w * 0.98} ${h} ${w * 0.98} ${h - 30} L ${w * 0.98} ${bodyTop + 46} Q ${w * 0.98} ${bodyTop + 6} ${w * 0.84} ${bodyTop} Z`;
  const lockS = lock;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, opacity }}>
      {glow > 0 ? (
        <div style={{ position: "absolute", inset: -26, borderRadius: 40, boxShadow: `0 0 ${60 * glow}px ${tone[0]}`, opacity: glow }} />
      ) : null}
      <svg width={w} height={h} style={{ overflow: "visible", position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id={`b${id}`}>
            <path d={body} />
          </clipPath>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={tone[0]} />
            <stop offset="1" stopColor={tone[1]} />
          </linearGradient>
          <pattern id={`n${id}`} width={w} height="18" patternUnits="userSpaceOnUse" y={level}>
            <rect width={w} height="18" fill={`url(#g${id})`} />
            <line x1="0" y1="17" x2={w} y2="17" stroke="rgba(0,0,0,0.16)" strokeWidth="2" />
            <circle cx={w * 0.5} cy="9" r="4" fill="rgba(255,255,255,0.28)" />
          </pattern>
        </defs>
        <path d={body} fill="rgba(255,255,255,0.72)" />
        <g clipPath={`url(#b${id})`}>
          <rect x={0} y={level} width={w} height={h - level} fill={`url(#n${id})`} />
          {f > 0.02 ? <rect x={0} y={level} width={w} height={6} fill="rgba(255,255,255,0.55)" /> : null}
        </g>
        <path d={body} fill="none" stroke={INK} strokeWidth={4} />
        <path d={`M ${w * 0.14} ${bodyTop + 50} L ${w * 0.14} ${h - 50}`} stroke="rgba(255,255,255,0.85)" strokeWidth={10} strokeLinecap="round" />
        <rect x={w * 0.1} y={0} width={w * 0.8} height={neck + 4} rx={10} fill={colors.goldMetallic} stroke={INK} strokeWidth={4} />
        <rect x={w * 0.14} y={6} width={w * 0.72} height={6} rx={3} fill="rgba(255,255,255,0.5)" />
      </svg>
      {leak > 0
        ? [0, 1, 2].map((i) => {
            const ph = ((t * 1.3 + i / 3) % 1 + 1) % 1;
            return (
              <div key={i} style={{ position: "absolute", left: w * (0.35 + 0.15 * i) - 9, top: h + ph * 70, width: 18, height: 18, borderRadius: 99, background: colors.goldMetallic, border: `2px solid ${INK}`, opacity: leak * (1 - ph) }} />
            );
          })
        : null}
      {lockS > 0 ? (
        <svg width={w * 0.42} height={w * 0.5} viewBox="0 0 84 100" style={{ position: "absolute", left: w * 0.29, top: -w * 0.42 - (1 - lock) * 120, opacity: Math.min(1, lock * 2) }}>
          <path d="M22 44 V30 a20 20 0 0 1 40 0 V44" fill="none" stroke={INK} strokeWidth="9" />
          <rect x="8" y="42" width="68" height="54" rx="12" fill={colors.gold} stroke={INK} strokeWidth="5" />
          <circle cx="42" cy="66" r="7" fill={INK} />
        </svg>
      ) : null}
      {amount && amountP > 0 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -h * 0.34,
            transform: `translateX(-50%) scale(${0.7 + 0.3 * Math.min(1, amountP)})`,
            opacity: Math.min(1, amountP * 1.6),
            fontFamily: font,
            fontWeight: 900,
            fontSize: w * 0.24,
            color: amountColor,
            fontVariantNumeric: "tabular-nums",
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
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: w * 0.13, background: INK, padding: w * 0.04, boxShadow: colors.shadowMedium }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.1, overflow: "hidden", background: colors.white }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(245,46,39,${0.2 * alarm}) 100%)` }} />
        <div style={{ position: "absolute", left: "50%", top: w * 0.04, width: w * 0.28, height: w * 0.06, borderRadius: 99, background: INK, transform: "translateX(-50%)" }} />
        <div style={{ position: "absolute", left: w * 0.08, right: w * 0.08, top: h * 0.14, height: h * 0.2, borderRadius: w * 0.06, background: colors.greenDeep, display: "flex", alignItems: "center", justifyContent: "center", gap: w * 0.03 }}>
          <span style={{ fontFamily: font, fontWeight: 600, fontSize: w * 0.08, color: "rgba(255,255,255,0.7)" }}>Rs</span>
          <span style={{ fontFamily: font, fontWeight: 900, fontSize: w * 0.16, color: alarm > 0.5 ? "#FF8A84" : colors.white, fontVariantNumeric: "tabular-nums", filter: `blur(${blur * 18}px)` }}>{npr(value)}</span>
        </div>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: "absolute", left: w * 0.08, right: w * 0.08, top: h * (0.42 + i * 0.12), height: h * 0.08, borderRadius: w * 0.04, background: "rgba(23,33,28,0.06)" }} />
        ))}
        {children}
      </div>
    </div>
  );
};

/** Tear-off calendar tile. (x, y) = top-left. day changes flip the page. */
export const TearCalendar: React.FC<{ x: number; y: number; size?: number; day: number; flip?: number; ring?: number }> = ({ x, y, size = 260, day, flip = 0, ring = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: size, height: size * 1.05 }}>
    {ring > 0 ? <div style={{ position: "absolute", inset: -18 * ring, borderRadius: size * 0.16, border: `5px solid ${colors.gold}`, opacity: 1 - ring }} /> : null}
    <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.12, background: colors.white, border: `4px solid ${INK}`, boxShadow: colors.shadowSoft, overflow: "hidden" }}>
      <div style={{ height: size * 0.26, background: colors.negative, borderBottom: `4px solid ${INK}` }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: size * 0.26,
          bottom: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: font,
          fontWeight: 900,
          fontSize: size * 0.5,
          color: INK,
          fontVariantNumeric: "tabular-nums",
          transform: `perspective(600px) rotateX(${flip * 70}deg)`,
          transformOrigin: "50% 0%",
        }}
      >
        {day}
      </div>
    </div>
    {[0.3, 0.7].map((k) => (
      <div key={k} style={{ position: "absolute", left: size * k - 9, top: -14, width: 18, height: 34, borderRadius: 9, background: INK }} />
    ))}
  </div>
);

/** Gold coin. (x, y) = centre. */
export const Coin: React.FC<{ x: number; y: number; r?: number; opacity?: number; spin?: number }> = ({ x, y, r = 22, opacity = 1, spin = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: 999,
      background: `radial-gradient(circle at 35% 30%, ${colors.goldLight}, ${colors.goldMetallic} 60%, ${colors.goldDark})`,
      border: `3px solid ${INK}`,
      opacity,
      transform: `scaleX(${Math.cos(spin)})`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: font,
      fontWeight: 900,
      fontSize: r * 0.9,
      color: colors.goldDeep,
    }}
  >
    रू
  </div>
);

/** A coin travelling on an arc from (x0,y0) to (x1,y1) between at and at+dur. Hidden outside. */
export const CoinFlight: React.FC<{ t: number; at: number; dur?: number; x0: number; y0: number; x1: number; y1: number; arc?: number; r?: number }> = ({ t, at, dur = 0.6, x0, y0, x1, y1, arc = 160, r = 20 }) => {
  const p = (t - at) / dur;
  if (p <= 0 || p >= 1) return null;
  const e = 1 - Math.pow(1 - p, 2);
  return <Coin x={lerp(x0, x1, e)} y={lerp(y0, y1, e) - Math.sin(Math.PI * e) * arc} r={r} spin={p * 9} opacity={Math.min(1, (1 - p) * 6)} />;
};

/** Rotating cog. (x, y) = centre. */
export const Gear: React.FC<{ x: number; y: number; r: number; angle: number; fill?: string; teeth?: number }> = ({ x, y, r, angle, fill = colors.gold, teeth = 10 }) => {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = (i / (teeth * 2)) * Math.PI * 2;
    const a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.8;
    pts.push(`${Math.cos(a0) * rr},${Math.sin(a0) * rr}`, `${Math.cos(a1) * rr},${Math.sin(a1) * rr}`);
  }
  return (
    <svg width={r * 2 + 10} height={r * 2 + 10} viewBox={`${-r - 5} ${-r - 5} ${r * 2 + 10} ${r * 2 + 10}`} style={{ position: "absolute", left: x - r - 5, top: y - r - 5, overflow: "visible" }}>
      <g transform={`rotate(${angle})`}>
        <polygon points={pts.join(" ")} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle r={r * 0.36} fill={colors.white} stroke={INK} strokeWidth={5} />
      </g>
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
  const p = springIn(t, at, 200, 14);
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
        background: fill,
        border: `4px solid ${INK}`,
        boxShadow: colors.shadowSoft,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${(0.5 + 0.5 * p) * (0.85 + 0.15 * o)})`,
        opacity: Math.min(1, p * 1.8) * o * (1 - 0.55 * dim),
        filter: dim > 0 ? `grayscale(${dim})` : undefined,
      }}
    >
      <Icon size={size * 0.52} color={color} strokeWidth={2.4} />
    </div>
  );
};

/** Hand-drawn red cross drawn stroke by stroke from `at`. (x, y) = centre. */
export const StrikeX: React.FC<{ t: number; at: number; x: number; y: number; size?: number }> = ({ t, at, x, y, size = 260 }) => {
  const a = ramp(t, at, 0.22);
  const b = ramp(t, at + 0.16, 0.22);
  if (a <= 0) return null;
  const L = size * 1.42;
  return (
    <svg width={size} height={size} style={{ position: "absolute", left: x - size / 2, top: y - size / 2, overflow: "visible" }}>
      <line x1={0} y1={0} x2={size} y2={size} stroke={colors.negative} strokeWidth={size * 0.09} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - a)} />
      <line x1={size} y1={0} x2={0} y2={size} stroke={colors.negative} strokeWidth={size * 0.09} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - b)} />
    </svg>
  );
};
