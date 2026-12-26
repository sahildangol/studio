// clock-dial — one or more real-looking clock faces with a time label under each and an optional shared caption: market
// sessions, auction times, deadlines, two time zones side by side. Hands sweep into place as each dial arrives.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../theme";
import { LIFT, METAL, appear, inkOf, type } from "./look";
import { glide, ramp } from "./motion";

export type ClockSpec = {
  /** 0-23; the dial normalises to a 12-hour face. */
  hour: number;
  minute: number;
  /** Pre-formatted label under the dial, e.g. "10:30 AM". */
  label: string;
};

/** The bare face; `hour` / `minute` may be fractional so callers can run the hands. */
export const ClockFace: React.FC<{ hour: number; minute: number; size?: number; accent?: string; ink?: string; style?: React.CSSProperties }> = ({ hour, minute, size = 320, accent = colors.negative, ink = colors.ink, style }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const hand = (deg: number, len: number, back: number, w: number, c: string): React.ReactNode => (
    <g transform={`rotate(${deg} 100 100)`}>
      <line x1={101.5} y1={102.5 + back} x2={101.5} y2={102.5 - len} stroke="#0B1512" strokeOpacity={0.14} strokeWidth={w} strokeLinecap="round" />
      <line x1={100} y1={100 + back} x2={100} y2={100 - len} stroke={c} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: "block", borderRadius: "50%", boxShadow: LIFT[2], ...style }}>
      <defs>
        <linearGradient id={`r${id}`} x1="0.1" y1="0" x2="0.9" y2="1">{METAL.graphite.map((c, i) => <stop key={i} offset={i / 4} stopColor={c} />)}</linearGradient>
        <radialGradient id={`f${id}`} cx="0.38" cy="0.28" r="0.9"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F6F9F5" /><stop offset="1" stopColor="#DDE5DE" /></radialGradient>
      </defs>
      <circle cx={100} cy={100} r={100} fill={`url(#r${id})`} />
      <circle cx={100} cy={100} r={97.5} fill="none" stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={1.4} />
      <circle cx={100} cy={100} r={88} fill={`url(#f${id})`} />
      <circle cx={100} cy={100} r={87} fill="none" stroke="#0B1512" strokeOpacity={0.12} strokeWidth={3} />
      {Array.from({ length: 60 }, (_, i) => {
        const big = i % 15 === 0;
        const five = i % 5 === 0;
        return <line key={i} x1={100} y1={18} x2={100} y2={big ? 33 : five ? 28 : 22} stroke={ink} strokeOpacity={five ? 0.9 : 0.28} strokeWidth={big ? 5.5 : five ? 3.4 : 1.4} strokeLinecap="round" transform={`rotate(${i * 6} 100 100)`} />;
      })}
      {hand(((hour % 12) + minute / 60) * 30, 42, 8, 9, ink)}
      {hand(minute * 6, 62, 10, 6, ink)}
      <circle cx={100} cy={100} r={8.5} fill={accent} />
      <circle cx={100} cy={100} r={3.2} fill="#FFFFFF" />
    </svg>
  );
};

export const ClockDial: React.FC<{
  clocks: ClockSpec[];
  /** Scene-local seconds when the first dial appears. */
  at?: number;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  /** Shared caption under the dials, e.g. "London time". */
  caption?: string;
  size?: number;
  gap?: number;
  accent?: string;
  ink?: string;
  /** Extra delay between dials, in seconds. */
  stagger?: number;
  style?: React.CSSProperties;
}> = ({ clocks, at = 0, time, caption, size = 340, gap = 80, accent = colors.negative, ink = colors.ink, stagger = 0.12, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = time ?? frame / fps;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...style }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", gap }}>
        {clocks.map((c, i) => {
          const a = at + i * stagger;
          const back = (1 - glide(t, a, a + 0.9)) * 95; // minutes still to sweep
          const m = c.hour * 60 + c.minute - back;
          return (
            <div key={`${c.label}-${i}`} style={{ textAlign: "center", ...(t < a ? { opacity: 0 } : appear(t, a, undefined, { rise: 30 })) }}>
              <ClockFace hour={Math.floor(m / 60)} minute={((m % 60) + 60) % 60} size={size} accent={accent} ink={ink} />
              <div style={{ ...type("number", Math.max(30, Math.round(size * 0.17)), inkOf(ink)), marginTop: size * 0.09, whiteSpace: "nowrap" }}>{c.label}</div>
            </div>
          );
        })}
      </div>
      {caption ? <div style={{ ...type("label", 36), marginTop: 26, opacity: ramp(t, at + stagger * clocks.length, 0.5) }}>{caption}</div> : null}
    </div>
  );
};
