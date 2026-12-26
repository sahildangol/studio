// live-candle-stage — one large candle built live from a price path, with locked price
// pins, crosshair needle, braces, edge tags, a giant ticker and a buyers/sellers meter.
// Every value and label is a prop; cues are word timestamps (seconds).
import React from "react";
import { colors, font, mixHex, rgba } from "../theme";
import { EDGE, EDGE_TONE, LIFT, TONE, appear, inkOf, lit, onColor, type } from "./look";
import { linearKeys, ramp, springIn as pop } from "./motion";
import { clamp01 } from "./timing";

const PALETTE = {
  paper: colors.paper,
  card: colors.cardBg,
  ink: colors.ink,
  muted: colors.muted,
  green: colors.captionGreenOnPaper,
  neon: colors.positive,
  red: colors.negative,
  gold: colors.keyword,
  metallic: colors.goldMetallic,
} as const;

/** 1,234.56 formatting for index levels. */
export const fmt2 = (value: number): string => {
  const [whole, dec] = (Math.round(value * 100) / 100).toFixed(2).split(".");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${dec}`;
};

export type Geom = {
  top: number;
  bottom: number;
  min: number;
  max: number;
  cx: number; // candle centre x
  bodyW: number;
  left: number; // grid left
  right: number; // grid right
};

export const yOf = (g: Geom, price: number): number => g.bottom - ((price - g.min) / (g.max - g.min)) * (g.bottom - g.top);

/** Price grid with large tabular labels; `hot` ticks render bigger and ink. */
export const Grid: React.FC<{ g: Geom; ticks: number[]; hot?: number[]; prefix?: string; opacity?: number; decimals?: boolean }> = ({
  g,
  ticks,
  hot = [],
  prefix = "",
  opacity = 1,
  decimals = false,
}) => (
  <div style={{ position: "absolute", inset: 0, opacity }}>
    {ticks.map((tick) => {
      const y = yOf(g, tick);
      const on = hot.some((h) => Math.abs(h - tick) < 1e-6);
      return (
        <React.Fragment key={tick}>
          <div style={{ position: "absolute", left: g.left, right: 1080 - g.right, top: y, height: on ? 3 : 2, background: rgba(colors.ink, on ? 0.16 : 0.07) }} />
          <div
            style={{
              position: "absolute",
              left: 72,
              top: y - 20,
              fontFamily: font,
              fontSize: on ? 36 : 30,
              fontWeight: on ? 700 : 600,
              color: on ? PALETTE.ink : PALETTE.muted,
              fontVariantNumeric: "tabular-nums",
              letterSpacing: -0.5,
            }}
          >
            {prefix}
            {decimals ? fmt2(tick) : tick.toLocaleString("en-US")}
          </div>
        </React.Fragment>
      );
    })}
  </div>
);

/** A single candle. Values may be live (animated every frame). */
export const Candle: React.FC<{
  g: Geom;
  open: number;
  high: number;
  low: number;
  close: number;
  cx?: number;
  bodyW?: number;
  tone?: "auto" | "green" | "red";
  opacity?: number;
  ghost?: boolean;
  glow?: number;
  highlight?: "body" | "upper" | "lower" | "both" | null;
  dim?: number;
  /** Optional body fill (e.g. a gradient); wicks keep the tone colour. */
  fill?: string;
}> = ({ g, open, high, low, close, cx, bodyW, tone = "auto", opacity = 1, ghost = false, glow = 0, highlight = null, dim = 0, fill }) => {
  const w = bodyW ?? g.bodyW;
  const x = cx ?? g.cx;
  const isGreen = tone === "green" || (tone === "auto" && close >= open);
  const color = isGreen ? PALETTE.green : PALETTE.red;
  const yHigh = yOf(g, high);
  const yLow = yOf(g, low);
  const yTop = yOf(g, Math.max(open, close));
  const yBot = yOf(g, Math.min(open, close));
  const bodyH = Math.max(8, yBot - yTop);
  const wickW = Math.max(8, w * 0.045);
  const hiGlow = (part: "body" | "upper" | "lower"): boolean => highlight === part || (highlight === "both" && part !== "body");
  const partOpacity = (part: "body" | "upper" | "lower"): number => (highlight && !hiGlow(part) ? 1 - 0.65 * dim : 1);
  const dark = mixHex(color, "#000000", 0.14);
  const glowShadow = (on: boolean): string => (on ? `0 0 0 7px rgba(248,213,100,0.75), 0 0 44px rgba(248,213,100,0.8)` : "none");
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      {/* upper wick */}
      <div
        style={{
          position: "absolute",
          left: x - wickW / 2,
          top: yHigh,
          width: wickW,
          height: Math.max(0, yTop - yHigh + 2),
          background: `linear-gradient(90deg, ${mixHex(color, "#FFFFFF", 0.3)}, ${dark})`,
          borderRadius: wickW,
          opacity: partOpacity("upper"),
          boxShadow: glowShadow(hiGlow("upper")),
        }}
      />
      {/* lower wick */}
      <div
        style={{
          position: "absolute",
          left: x - wickW / 2,
          top: yTop + bodyH - 2,
          width: wickW,
          height: Math.max(0, yLow - (yTop + bodyH) + 2),
          background: `linear-gradient(90deg, ${mixHex(color, "#FFFFFF", 0.3)}, ${dark})`,
          borderRadius: wickW,
          opacity: partOpacity("lower"),
          boxShadow: glowShadow(hiGlow("lower")),
        }}
      />
      {/* body */}
      <div
        style={{
          position: "absolute",
          left: x - w / 2,
          top: yTop,
          width: w,
          height: bodyH,
          borderRadius: Math.min(w * 0.13, bodyH / 2),
          boxSizing: "border-box",
          background: ghost ? rgba(color, 0.1) : (fill ?? `linear-gradient(105deg, ${mixHex(color, "#FFFFFF", 0.32)} 0%, ${color} 46%, ${dark} 100%)`),
          border: ghost ? `5px dashed ${color}` : "none",
          opacity: partOpacity("body"),
          boxShadow: hiGlow("body")
            ? glowShadow(true)
            : glow > 0
              ? `0 0 ${50 * glow}px ${isGreen ? "rgba(63,191,0,0.45)" : "rgba(245,46,39,0.40)"}, ${LIFT[3]}`
              : ghost
                ? "none"
                : `${EDGE_TONE}, ${LIFT[3]}`,
        }}
      />
    </div>
  );
};

/** Live price needle: a crosshair line at the current price with a counting pill. */
export const Needle: React.FC<{ g: Geom; price: number; opacity: number; decimals?: boolean; prefix?: string; color?: string; pill?: boolean }> = ({
  g,
  price,
  opacity,
  decimals = false,
  prefix = "Rs ",
  color = PALETTE.ink,
  pill = false,
}) => {
  if (opacity <= 0) return null;
  const y = yOf(g, price);
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <div style={{ position: "absolute", left: g.left, right: 1080 - g.right, top: y - 1.5, height: 4, borderRadius: 2, background: color, opacity: 0.85 }} />
      <div
        style={{
          position: "absolute",
          left: g.cx - 16,
          top: y - 16,
          width: 32,
          height: 32,
          borderRadius: 16,
          background: "#FFFFFF",
          boxShadow: `inset 0 0 0 7px ${color}, 0 0 0 9px ${rgba(color, 0.16)}, 0 8px 16px rgba(11,21,18,0.3)`,
        }}
      />
      {pill ? <div
        style={{
          position: "absolute",
          right: 1080 - g.right,
          top: y - 40,
          padding: "12px 24px",
          borderRadius: 22,
          background: color === PALETTE.ink ? TONE.ink.bg : lit(color),
          ...type("number", 50, "#FFFFFF"),
          boxShadow: `${EDGE_TONE}, ${LIFT[2]}`,
          whiteSpace: "nowrap",
        }}
      >
        {prefix}
        {decimals ? fmt2(price) : Math.round(price).toString()}
      </div> : null}
    </div>
  );
};

/** Locked level: dashed line from candle to badge + big value badge, pops on its cue. */
export const Pin: React.FC<{
  g: Geom;
  t: number;
  at: number;
  price: number;
  tag: string;
  color: string;
  value?: string;
  dy?: number; // badge vertical offset to avoid collisions
  side?: "right" | "left";
  out?: number;
  size?: number;
}> = ({ g, t, at, price, tag, color, value, dy = 0, side = "right", out, size = 50 }) => {
  if (t < at) return null;
  const o = out !== undefined ? 1 - ramp(t, out, 0.25) : 1;
  const draw = ramp(t, at, 0.3);
  const y = yOf(g, price);
  const lineFrom = side === "right" ? g.cx : g.left;
  const lineTo = side === "right" ? g.right - 30 : g.cx;
  const ring = clamp01((t - at) / 0.6);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div
        style={{
          position: "absolute",
          left: lineFrom,
          top: y - 1.5,
          width: (lineTo - lineFrom) * draw,
          height: 5,
          borderRadius: 3,
          backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 18px, transparent 18px 30px)`,
        }}
      />
      {ring < 1 ? (
        <div
          style={{
            position: "absolute",
            left: g.cx - 60,
            top: y - 60,
            width: 120,
            height: 120,
            borderRadius: 60,
            border: `5px solid ${color}`,
            opacity: 0.6 * (1 - ring),
            transform: `scale(${0.4 + 1.2 * ring})`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          [side === "right" ? "right" : "left"]: side === "right" ? 1080 - g.right : 72,
          top: y - size * 0.82 + dy,
          ...appear(t, at, undefined, { rise: 0, x: side === "right" ? 36 : -36, origin: side === "right" ? "100% 50%" : "0% 50%" }),
          display: "flex",
          alignItems: "center",
          gap: size * 0.3,
          padding: `${size * 0.2}px ${size * 0.4}px`,
          borderRadius: size * 0.44,
          background: TONE.paper.bg,
          boxShadow: `inset 0 0 0 4px ${color}, ${LIFT[2]}`,
          whiteSpace: "nowrap",
        } as React.CSSProperties}
      >
        <span style={{ ...type("body", Math.max(30, size * 0.6), inkOf(color)), fontWeight: 700 }}>{tag}</span>
        {value ? (
          <span style={type("number", size, PALETTE.ink)}>{value}</span>
        ) : null}
      </div>
    </div>
  );
};

/** Vertical bracket with a big label beside the candle. */
export const Brace: React.FC<{
  g: Geom;
  from: number;
  to: number;
  x: number;
  label: string;
  color: string;
  progress: number;
  side?: "right" | "left";
  size?: number;
}> = ({ g, from, to, x, label, color, progress, side = "right", size = 56 }) => {
  const p = clamp01(progress);
  if (p <= 0) return null;
  const y1 = yOf(g, Math.max(from, to));
  const y2 = yOf(g, Math.min(from, to));
  const mid = (y1 + y2) / 2;
  const half = ((y2 - y1) / 2) * p;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: x - 4, top: mid - half, width: 8, height: half * 2, background: color, borderRadius: 3 }} />
      <div style={{ position: "absolute", left: side === "right" ? x - 3 : x - 23, top: mid - half - 3, width: 28, height: 8, background: color, borderRadius: 4 }} />
      <div style={{ position: "absolute", left: side === "right" ? x - 3 : x - 23, top: mid + half - 3, width: 28, height: 8, background: color, borderRadius: 4 }} />
      <div
        style={{
          position: "absolute",
          top: mid - size * 0.66,
          [side === "right" ? "left" : "right"]: side === "right" ? x + 34 : 1080 - x + 34,
          ...type("title", size, inkOf(color)),
          opacity: clamp01(p * 2 - 0.5),
          transform: `translateX(${(side === "right" ? -1 : 1) * 30 * (1 - p)}px)`,
          whiteSpace: "nowrap",
        } as React.CSSProperties}
      >
        {label}
      </div>
    </div>
  );
};

/** Buyers vs sellers tug meter: `balance` in [-1 sellers … +1 buyers]. */
export const TugMeter: React.FC<{ balance: number; opacity: number; top: number }> = ({ balance, opacity, top }) => {
  if (opacity <= 0) return null;
  const b = Math.max(-1, Math.min(1, balance));
  const split = 50 + b * 38;
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top, opacity, fontFamily: font }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
        <span style={type("title", 40, PALETTE.green)}>Buyers</span>
        <span style={type("title", 40, PALETTE.red)}>Sellers</span>
      </div>
      <div style={{ position: "relative", height: 44, borderRadius: 22, overflow: "hidden", background: TONE.red.bg, boxShadow: LIFT[2] }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${split}%`, background: lit(PALETTE.green) }} />
        <div style={{ position: "absolute", inset: 0, borderRadius: 22, boxShadow: "inset 0 3px 0 rgba(255,255,255,0.35), inset 0 -3px 0 rgba(0,0,0,0.10)" }} />
      </div>
      <div style={{ position: "absolute", left: `calc(${split}% - 37px)`, bottom: -15, width: 74, height: 74, borderRadius: 37, background: TONE.paper.bg, boxShadow: `${EDGE}, ${LIFT[2]}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 5, height: 26, borderRadius: 3, background: rgba(colors.ink, 0.28) }} />)}
      </div>
    </div>
  );
};

/** Giant live price ticker in the headline zone; tag = last locked level. */
export const Ticker: React.FC<{
  t: number;
  from: number;
  until: number;
  price: number;
  pins: { at: number; tag: string; color: string }[];
  decimals?: boolean;
  prefix?: string;
}> = ({ t, from, until, price, pins, decimals = false, prefix = "Rs " }) => {
  if (t < from - 0.05 || t >= until + 0.3) return null;
  const o = Math.min(ramp(t, from - 0.05, 0.2), 1 - ramp(t, until, 0.25));
  const lock = [...pins].reverse().find((p) => t >= p.at);
  const kick = lock ? pop(t, lock.at, 260, 16) : 1;
  const color = lock ? (lock.color === PALETTE.metallic ? PALETTE.gold : lock.color) : PALETTE.muted;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 226, textAlign: "center", opacity: o, fontFamily: font }}>
      <div
        style={{
          display: "inline-block",
          padding: "10px 28px",
          borderRadius: 999,
          background: lock ? lit(color) : TONE.mute.bg,
          boxShadow: lock ? `${EDGE_TONE}, ${LIFT[1]}` : undefined,
          ...type("body", 38, lock ? onColor(color) : PALETTE.muted),
          fontWeight: 700,
          lineHeight: 1.15,
          transform: `scale(${1.08 - 0.08 * kick})`,
        }}
      >
        {lock ? lock.tag : "Live"}
      </div>
      <div
        style={{
          ...type("display", decimals ? 118 : 136, PALETTE.ink),
          marginTop: 12,
          transform: `scale(${1.04 - 0.04 * kick})`,
        }}
      >
        <span style={{ fontSize: decimals ? 0 : 70, fontWeight: 800, color: PALETTE.muted }}>{decimals ? "" : prefix}</span>
        {decimals ? fmt2(price) : Math.round(price)}
      </div>
    </div>
  );
};


/** Small edge label pinned to a candle body edge (OPEN / CLOSE). */
export const EdgeTag: React.FC<{ x: number; y: number; text: string; color: string; side: "left" | "right"; p: number }> = ({ x, y, text, color, side, p }) => {
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y - 26,
        [side === "left" ? "right" : "left"]: side === "left" ? 1080 - x : x,
        padding: "9px 20px",
        borderRadius: 999,
        background: TONE.paper.bg,
        boxShadow: `inset 0 0 0 3.5px ${color}, ${LIFT[1]}`,
        ...type("body", 32, inkOf(color)),
        fontWeight: 700,
        lineHeight: 1.15,
        whiteSpace: "nowrap",
        opacity: clamp01(p * 1.5),
        transform: `translateX(${(side === "left" ? 1 : -1) * 24 * (1 - p)}px)`,
      } as React.CSSProperties}
    >
      {text}
    </div>
  );
};


/** Live OHLC from a price path; linear keys hit each spoken level exactly on its word. */
export const liveOHLC = (path: [number, number][], t: number): { o: number; h: number; l: number; c: number; on: boolean } => {
  const c = linearKeys(t, path);
  const passed = path.filter((p) => p[0] <= t).map((p) => p[1]);
  const o = path[0][1];
  return { o, c, h: Math.max(o, c, ...passed), l: Math.min(o, c, ...passed), on: t >= path[0][0] };
};
