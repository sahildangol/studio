// step-bars — rate/level staircase on paper: lit bars rise from a baseline on their own
// progress, value label on top, period label below; `dashed` marks a projected step.
import React from "react";
import { colors, rgba } from "../theme";
import { EDGE_TONE, LIFT, inkOf, lit, type } from "./look";

export type StepBar = {
  x: number;
  /** Full bar height in px. */
  h: number;
  /** 0–1 entrance progress (drive with ramp on the word onset). */
  p: number;
  value: string;
  label: string;
  color: string;
  dashed?: boolean;
  /** Colour for dashed outline + labels of a projected bar. */
  accent?: string;
  /** Optional soft coloured shadow (e.g. colors.goldGlow) for the highlighted bar. */
  glow?: string;
};

/** `outline` is kept for older scenes; bars no longer draw an ink outline either way. */
export const StepBars: React.FC<{ bars: StepBar[]; base: number; width?: number; axis?: [number, number]; outline?: boolean }> = ({ bars, base, width = 220, axis = [100, 980] }) => (
  <>
    <div style={{ position: "absolute", left: axis[0], width: axis[1] - axis[0], top: base, height: 5, borderRadius: 3, background: rgba(colors.ink, 0.16) }} />
    {bars.map((b) => {
      if (b.p <= 0) return null;
      const accent = b.dashed ? inkOf(b.accent ?? colors.negative) : colors.ink;
      const h = b.h * b.p;
      return (
        <div key={b.label} style={{ position: "absolute", left: b.x, width, top: base - h, height: h, opacity: Math.min(1, b.p * 2) }}>
          {b.dashed ? (
            <svg width={width} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <path d={`M3 ${h}V${Math.min(30, h)}Q3 3 30 3H${width - 30}Q${width - 3} 3 ${width - 3} ${Math.min(30, h)}V${h}`} fill={rgba(b.accent ?? colors.negative, 0.1)} stroke={b.accent ?? colors.negative} strokeWidth={6} strokeDasharray="18 14" strokeLinecap="round" />
            </svg>
          ) : (
            <div style={{ position: "absolute", inset: 0, borderRadius: "30px 30px 0 0", background: lit(b.color), boxShadow: `${EDGE_TONE}, ${b.glow ? `${LIFT[2]}, 0 30px 44px -18px ${b.glow}` : LIFT[2]}` }} />
          )}
          <div style={{ position: "absolute", top: -70, left: -40, right: -40, textAlign: "center", ...type("number", 48, accent), whiteSpace: "nowrap" }}>{b.value}</div>
          <div style={{ position: "absolute", bottom: -66, left: -20, right: -20, textAlign: "center", ...type("body", 36, b.dashed ? accent : colors.muted), whiteSpace: "nowrap" }}>{b.label}</div>
        </div>
      );
    })}
  </>
);
