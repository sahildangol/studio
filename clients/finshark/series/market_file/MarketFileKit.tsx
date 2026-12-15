// market-file-kit — daily market-summary series primitives on clean paper (first used in video_017):
// MF fills, Label/Soft/GoldWord/Rise text helpers, DateTile (Nepali date calendar that flies into the rail), MarketRail (series + date header below
// the phone's top UI), MoverCard (sector / stock winner-loser card with bar + value) and RecapRow
// (outro summary line). All text and cues are props; times are word onsets in seconds.
import React from "react";
import { colors, font, gradients } from "../../../../engine/src/theme";
import { ramp, springIn } from "../../../../engine/src/reusable/motion";
import { Card, GOLD_KEY, GREEN, Pop, RED } from "../../../../engine/src/reusable/PaperKit";

const INK = colors.ink;
const MUTED = colors.muted;

/** Series fills: vibrant brand-token gradients, used WITHOUT ink outlines (bars, pills, dots). */
export const MF = {
  green: `linear-gradient(180deg, ${colors.positive} 0%, ${colors.captionGreenOnPaper} 100%)`,
  red: `linear-gradient(180deg, ${colors.negative} 0%, ${colors.redDeep} 135%)`,
  gold: gradients.goldPlate,
  amber: `linear-gradient(180deg, ${colors.goldLight} 0%, ${colors.goldAmber} 100%)`,
  amberSoft: "linear-gradient(180deg, rgba(255,242,117,0.55) 0%, rgba(245,158,11,0.45) 100%)",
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
/** Gold keyword with ink stroke (brand kinetic keyword) as a static label. */
export const GoldWord: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <Label size={size} weight={900} style={{ color: GOLD_KEY, WebkitTextStroke: `${size > 130 ? 3 : 2.8}px ${INK}`, paintOrder: "stroke fill", ...style } as React.CSSProperties}>
    {children}
  </Label>
);
/** Calm rise-in wrapper (0.6 s ease, 24 px lift), optional fade-out at `out`. Absolute: place it with `style`. */
export const Rise: React.FC<{ t: number; at: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, out, style, children }) => {
  const p = ramp(t, at, 0.6) * (out !== undefined ? 1 - ramp(t, out, 0.4) : 1);
  if (p <= 0) return null;
  return <div style={{ position: "absolute", opacity: p, transform: `translateY(${(1 - ramp(t, at, 0.6)) * 24}px)`, ...style }}>{children}</div>;
};

/** Calendar tile: month band, big day, weekday + sub line; flies up-right into the rail at `flyAt`. */
export const DateTile: React.FC<{
  t: number;
  month: string;
  day: string;
  weekday: string;
  sub: string;
  /** Word onsets: month, day, weekday. The tile itself springs in at `at`. */
  cues: [number, number, number];
  at?: number;
  flyAt: number;
}> = ({ t, month, day, weekday, sub, cues, at = 0, flyAt }) => {
  const p = springIn(t, at, 150, 16);
  const fly = ramp(t, flyAt, 0.55);
  if (fly >= 1 || t < at) return null;
  const s = (0.86 + 0.14 * p) * (1 - 0.8 * fly);
  return (
    <div style={{ position: "absolute", left: 540 + fly * 300, top: 860 - fly * 600, transform: `translate(-50%, -50%) scale(${s})`, opacity: Math.min(1, p * 1.4) * (1 - fly) }}>
      <div style={{ width: 600, borderRadius: 44, background: colors.white, border: `3px solid ${INK}`, boxShadow: colors.shadowMedium, overflow: "hidden", fontFamily: font, textAlign: "center" }}>
        <div style={{ background: GOLD_KEY, borderBottom: `3px solid ${INK}`, padding: "26px 0 20px", fontSize: 64, fontWeight: 900, letterSpacing: 8, color: INK, opacity: 0.35 + 0.65 * ramp(t, cues[0] - 0.1, 0.35) }}>{month}</div>
        <div style={{ height: 300, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Pop t={t} at={cues[1]} size={290} color={INK}>
            {day}
          </Pop>
        </div>
        <div style={{ paddingBottom: 34, opacity: ramp(t, cues[2] - 0.04, 0.4), transform: `translateY(${(1 - ramp(t, cues[2] - 0.04, 0.4)) * 20}px)` }}>
          <div style={{ fontSize: 66, fontWeight: 900, color: INK, letterSpacing: 2 }}>{weekday}</div>
          <div style={{ fontSize: 30, fontWeight: 600, color: MUTED, letterSpacing: 4, marginTop: 4 }}>{sub}</div>
        </div>
      </div>
    </div>
  );
};

/** Series rail at y 262 (below the Reels/TikTok top UI): green dot + series name, date on the right. */
export const MarketRail: React.FC<{ t: number; at: number; series: string; date: string }> = ({ t, at, series, date }) => {
  const p = ramp(t, at, 0.45);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 262, left: 90, right: 90, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: font, fontSize: 26, fontWeight: 800, letterSpacing: 3, textTransform: "uppercase", opacity: p, zIndex: 60 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 12, color: INK }}>
        <span style={{ width: 16, height: 16, borderRadius: 99, background: colors.positive, boxShadow: `0 0 14px ${colors.positive}` }} />
        {series}
      </span>
      <span style={{ color: colors.goldDeep, transform: `scale(${1 + 0.15 * (1 - p)})` }}>{date}</span>
    </div>
  );
};

/** Winner / loser card (sector or stock): accent stripe, icon, name, italic note, filling bar and value. Width stays left of the phone's right rail. */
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
    <Card t={t} at={at} x={x} y={y} w={w} h={330} accent={c} pad={0} style={{ borderWidth: 4, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: c }} />
      <div style={{ position: "absolute", left: 50, top: 46 }}>{icon}</div>
      <div style={{ position: "absolute", left: 230, top: 40, right: 30, fontFamily: font }}>
        <div style={{ fontSize: name.length > 10 ? 50 : 84, fontWeight: 900, color: INK, lineHeight: 1.08, whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ fontSize: 34, fontWeight: 500, fontStyle: "italic", color: MUTED, marginTop: 6 }}>{note}</div>
      </div>
      <div style={{ position: "absolute", left: 230, right: 40, bottom: 44, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ flex: 1, height: 26, borderRadius: 99, background: "rgba(23,33,28,0.07)", overflow: "hidden" }}>
          <div style={{ width: `${bar * 100}%`, height: "100%", borderRadius: 99, background: c }} />
        </div>
        <Pop t={t} at={at + 0.35} size={92} color={c}>
          {value}
        </Pop>
      </div>
    </Card>
  );
};

/** One outro recap line: label left, coloured value right. */
export const RecapRow: React.FC<{ t: number; at: number; y: number; left: string; right: string; color: string }> = ({ t, at, y, left, right, color }) => (
  <Card t={t} at={at} x={90} y={y} w={900} h={150} pad={0} accent={color} style={{ borderWidth: 4 }}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: font }}>
      <span style={{ fontSize: 46, fontWeight: 800, color: INK }}>{left}</span>
      <span style={{ fontSize: 50, fontWeight: 900, color }}>{right}</span>
    </div>
  </Card>
);
