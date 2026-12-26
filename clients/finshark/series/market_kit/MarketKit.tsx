// market-kit — neutral market primitives on FinShark paper (no series names, no rail, no outro):
// FILL fills, Label/Soft/GoldWord/Rise text helpers, DateTile (Nepali date calendar; optionally flies away at `flyAt`),
// MoverCard (sector / stock winner-loser card with bar + value) and RecapRow (summary line).
// All text and cues are props; times are word onsets in seconds. Used for Price day and NEPSE reels.
import React from "react";
import { colors, font, rgba } from "../../../../engine/src/theme";
import { ramp } from "../../../../engine/src/reusable/motion";
import { EDGE, LIFT, RADIUS, TONE, appear, fitSize, lit, type } from "../../../../engine/src/reusable/look";
import { Card, GREEN, Pop, RED } from "../../../../engine/src/reusable/PaperKit";

const INK = colors.ink;
const MUTED = colors.muted;

/** Fills: lit brand-token gradients for bars, pills and dots. */
export const FILL = {
  green: lit(colors.captionGreenOnPaper),
  red: TONE.red.bg,
  gold: TONE.gold.bg,
  amber: TONE.gold.bg,
  amberSoft: "linear-gradient(160deg, #FFF6D6 0%, #F7E3A4 55%, #EBCF7C 100%)",
} as const;

/** Poppins text block on paper. */
export const Label: React.FC<{ children: React.ReactNode; size?: number; color?: string; weight?: number; style?: React.CSSProperties }> = ({ children, size = 40, color = INK, weight = 800, style }) => (
  <div style={{ fontFamily: font, fontSize: size, fontWeight: weight, color, lineHeight: 1.08, letterSpacing: -size * 0.02, ...style }}>{children}</div>
);
/** Connecting words: light italic muted ink. */
export const Soft: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 36, style }) => (
  <Label size={size} color={MUTED} weight={500} style={{ fontStyle: "italic", ...style }}>
    {children}
  </Label>
);
/** Keyword on a gold marker swash (static label). */
export const GoldWord: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <Label size={size} weight={900} style={{ display: "inline-block", padding: `0 ${size * 0.12}px`, background: "linear-gradient(180deg, transparent 54%, #F8D564 54%, #F1C443 94%, transparent 94%)", ...style }}>
    {children}
  </Label>
);
/** Calm rise-in wrapper (0.6 s ease, 24 px lift), optional fade-out at `out`. Absolute: place it with `style`. */
export const Rise: React.FC<{ t: number; at: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, out, style, children }) => {
  const p = ramp(t, at, 0.6) * (out !== undefined ? 1 - ramp(t, out, 0.4) : 1);
  if (p <= 0) return null;
  return <div style={{ position: "absolute", opacity: p, transform: `translateY(${(1 - ramp(t, at, 0.6)) * 24}px)`, ...style }}>{children}</div>;
};

/** Calendar tile: month band, big day, weekday + sub line; flies up-right and out at `flyAt` (omit to keep it). */
export const DateTile: React.FC<{
  t: number;
  month: string;
  day: string;
  weekday: string;
  sub: string;
  /** Word onsets: month, day, weekday. The tile itself springs in at `at`. */
  cues: [number, number, number];
  at?: number;
  flyAt?: number;
}> = ({ t, month, day, weekday, sub, cues, at = 0, flyAt }) => {
  const fly = flyAt === undefined ? 0 : ramp(t, flyAt, 0.55);
  if (fly >= 1 || t < at) return null;
  const monthIn = 0.35 + 0.65 * ramp(t, cues[0] - 0.1, 0.35);
  const week = ramp(t, cues[2] - 0.04, 0.4);
  return (
    <div style={{ position: "absolute", left: 540 + fly * 300, top: 860 - fly * 600, transform: `translate(-50%, -50%) scale(${1 - 0.8 * fly})`, opacity: 1 - fly }}>
      <div style={{ position: "relative", width: 620, ...appear(t, at, undefined, { rise: 60 }) }}>
        {[16, 8].map((o) => <div key={o} style={{ position: "absolute", left: o * 1.3, right: o * 1.3, bottom: -o, height: 200, borderRadius: RADIUS.xl, background: o === 16 ? "#DDE3DD" : "#ECF0EB", boxShadow: o === 16 ? LIFT[3] : undefined }} />)}
        <div style={{ position: "relative", borderRadius: RADIUS.xl, background: TONE.paper.bg, boxShadow: `${EDGE}, 0 2px 6px rgba(11,21,18,0.08)`, overflow: "hidden", textAlign: "center" }}>
          <div style={{ background: TONE.red.bg, padding: "44px 0 26px", ...type("title", 70, "#FFFFFF"), letterSpacing: 1, opacity: monthIn }}>{month}</div>
          <div style={{ height: 320, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Pop t={t} at={cues[1]} size={300} color={INK}>
              {day}
            </Pop>
          </div>
          <div style={{ paddingBottom: 44, opacity: week, transform: `translateY(${(1 - week) * 20}px)` }}>
            <div style={type("title", 68)}>{weekday}</div>
            <div style={{ ...type("label", 34), marginTop: 8 }}>{sub}</div>
          </div>
        </div>
        {[0.27, 0.73].map((k) => <div key={k} style={{ position: "absolute", left: `calc(${k * 100}% - 15px)`, top: -32, width: 30, height: 74, borderRadius: 99, background: "linear-gradient(90deg, #F7F9F8, #A9B5B0 55%, #5E6B65)", boxShadow: "0 5px 8px rgba(11,21,18,0.32)" }} />)}
      </div>
    </div>
  );
};

/** Winner / loser card (sector or stock): icon, name, note, filling bar and value. Width stays left of the phone's right rail. */
export const MoverCard: React.FC<{ t: number; at: number; y: number; up: boolean; name: string; value: string; note: string; icon: React.ReactNode; x?: number; w?: number }> = ({
  t,
  at,
  y,
  up,
  name,
  value,
  note,
  icon,
  x = 90,
  w = 840,
}) => {
  const c = up ? GREEN : RED;
  const bar = ramp(t, at + 0.2, 0.8);
  return (
    <Card t={t} at={at} x={x} y={y} w={w} h={330} pad={0}>
      <div style={{ position: "absolute", left: 44, top: 46 }}>{icon}</div>
      <div style={{ position: "absolute", left: 230, top: 40, right: 40 }}>
        <div style={{ ...type("title", fitSize(name, w - 280, 84)), whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ ...type("label", 36), marginTop: 8 }}>{note}</div>
      </div>
      <div style={{ position: "absolute", left: 230, right: 44, bottom: 42, display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ flex: 1, height: 30, borderRadius: 99, background: rgba(INK, 0.07), boxShadow: "inset 0 2px 4px rgba(11,21,18,0.10)", overflow: "hidden" }}>
          <div style={{ width: `${bar * 100}%`, height: "100%", borderRadius: 99, background: up ? FILL.green : FILL.red, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.35)" }} />
        </div>
        <Pop t={t} at={at + 0.35} size={88} color={c}>
          {value}
        </Pop>
      </div>
    </Card>
  );
};

/** One summary line: label left, coloured value right. */
export const RecapRow: React.FC<{ t: number; at: number; y: number; left: string; right: string; color: string }> = ({ t, at, y, left, right, color }) => (
  <Card t={t} at={at} x={90} y={y} w={900} h={150} pad={0}>
    <div style={{ position: "absolute", left: 26, top: 38, bottom: 38, width: 10, borderRadius: 9, background: lit(color) }} />
    <div style={{ position: "absolute", left: 64, right: 48, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={type("body", 46)}>{left}</span>
      <span style={type("number", 54, color)}>{right}</span>
    </div>
  </Card>
);
