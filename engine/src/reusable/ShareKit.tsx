// share-kit — shareholder story objects on paper (first used in video_019, Soaltee dividend):
// ShareGrid (units as blocks in rows of 10; green bonus blocks drop in, dashed "missed" ghost row; scaleY
// shrinks each block = lower price per unit), Person (coloured disc + head/shoulders; names stay in
// captions), Hopper (a block hopping along arcs: trades between people, settlement days, a bounce = too late).
// All take absolute time `t` (useClock) and word-onset cues.
import React from "react";
import { colors } from "../theme";
import { Bust, blockStyle } from "./LookKit";
import { settle } from "./look";
import { ramp, springIn } from "./motion";

const INK = colors.ink;
const GREEN = colors.positive;

/** Share units as blocks in rows of `cols`; block i appears at at + i·step; `bonus` extra blocks (green) from bonusAt. */
export const ShareGrid: React.FC<{
  t: number; cx: number; top: number; at: number; n?: number; bonus?: number; bonusAt?: number; ghost?: number; ghostAt?: number;
  s?: number; cols?: number; fill?: string; scaleY?: number; step?: number;
}> = ({ t, cx, top, at, n = 100, bonus = 0, bonusAt = 0, ghost = 0, ghostAt = 0, s = 30, cols = 10, fill = INK, scaleY = 1, step = 0.006 }) => {
  const g = Math.round(s * 0.22);
  const w = cols * s + (cols - 1) * g;
  const cell = (i: number, c: string, k: number, dashed = false) => {
    if (k <= 0) return null;
    const r = Math.floor(i / cols);
    const col = i % cols;
    return (
      <div key={`${c}${i}`} style={{
        position: "absolute", left: col * (s + g), top: r * (s * scaleY + g) - (1 - k) * 60, width: s, height: s * scaleY,
        ...(dashed ? { borderRadius: s * 0.24, border: `3px dashed ${colors.captionGreenOnPaper}`, background: "rgba(63,191,0,0.06)" } : blockStyle(c, s)),
        opacity: Math.min(1, k * 1.6), boxSizing: "border-box",
      }} />
    );
  };
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top, width: w }}>
      {Array.from({ length: n }, (_, i) => cell(i, fill, springIn(t, at + i * step, 220, 18)))}
      {Array.from({ length: bonus }, (_, i) => cell(n + i, GREEN, springIn(t, bonusAt + i * 0.025, 200, 14)))}
      {Array.from({ length: ghost }, (_, i) => cell(n + i, GREEN, ramp(t, ghostAt + i * 0.01, 0.3), true))}
    </div>
  );
};

/** Person as a coloured disc with a lucide-style head + shoulders (no names on screen: captions carry them). */
export const Person: React.FC<{ t: number; at: number; x: number; y: number; size?: number; fill: string; out?: number; dim?: number }> = ({ t, at, x, y, size = 190, fill, out, dim = 0 }) => {
  const p = settle(t, at);
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `translateY(${(1 - p) * size * 0.18}px) scale(${0.84 + 0.16 * p})`, opacity: ramp(t, at, 0.2) * o * (1 - 0.45 * dim) }}>
      <Bust size={size} fill={fill} dim={dim} />
    </div>
  );
};

/** Block hopping along arcs through `pts` from `at`, `hop` s per leg; optional bounce back at the end. */
export const Hopper: React.FC<{ t: number; at: number; pts: [number, number][]; hop?: number; s?: number; fill?: string; bounce?: boolean; out?: number }> = ({ t, at, pts, hop = 0.6, s = 46, fill = GREEN, bounce = false, out }) => {
  if (t < at) return null;
  const legs = pts.length - 1;
  const u = (t - at) / hop;
  const leg = Math.min(legs - 1, Math.floor(u));
  const e = Math.min(1, u - leg);
  const [x0, y0] = pts[leg];
  const [x1, y1] = pts[leg + 1];
  const k = e * e * (3 - 2 * e);
  let x = x0 + (x1 - x0) * k;
  let y = y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * 120;
  if (bounce && u >= legs) {
    const b = Math.min(1, (u - legs) * hop / 0.5);
    x = x1 - Math.sin(Math.PI * b) * 50;
    y = y1 - Math.sin(Math.PI * b) * 70 + b * 30;
  }
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  return <div style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, ...blockStyle(fill, s), filter: "drop-shadow(0 10px 10px rgba(11,21,18,0.22))", opacity: o }} />;
};
