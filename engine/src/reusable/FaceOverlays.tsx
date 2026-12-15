// face-overlays — chest-zone overlays for talking-head footage (y 860–1260, never chin/neck): a white card that
// glides in/out, a comment prompt bubble with typing dots (or a custom icon), and a FOLLOW button that is tapped on a cue.
import React from "react";
import { colors, font } from "../theme";
import { ramp } from "./motion";
import { GOLD_KEY, RED } from "./PaperKit";

/** White chest-zone card that glides up in on `inAt` and down out on `outAt`. */
export const ChestCard: React.FC<{ t: number; inAt: number; outAt: number; top?: number; h?: number; x?: number; w?: number; children: React.ReactNode }> = ({ t, inAt, outAt, top = 905, h = 340, x = 60, w = 960, children }) => {
  if (t < inAt - 0.05 || t > outAt + 0.6) return null;
  const i = ramp(t, inAt, 0.6);
  const o = ramp(t, outAt, 0.5);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - i) * 110 + o * 110}px)`, opacity: i * (1 - o) }}>
      <div style={{ position: "absolute", left: x, top, width: w, height: h, borderRadius: 30, background: "rgba(255,255,255,0.96)", border: "2px solid rgba(23,33,28,0.10)", boxShadow: colors.shadowSoft }} />
      {children}
    </div>
  );
};

export const CommentPrompt: React.FC<{ t: number; at: number; eyebrow: string; text: string; top?: number; icon?: React.ReactNode }> = ({ t, at, eyebrow, text, top = 960, icon }) => {
  const p = ramp(t, at, 0.55);
  const tick = Math.sin((t - at) * 5) * 0.5 + 0.5;
  return (
    <div style={{ position: "absolute", left: 190, top, width: 700, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ position: "relative", background: colors.white, borderRadius: 36, border: "3px solid #17211C", padding: "34px 40px", boxShadow: colors.shadowSoft, display: "flex", alignItems: "center", gap: 26 }}>
        {icon ?? (
          <svg width={86} height={86} viewBox="0 0 40 40">
          <path d="M6 8 h28 a4 4 0 0 1 4 4 v14 a4 4 0 0 1 -4 4 h-16 l-8 7 v-7 h-4 a4 4 0 0 1 -4 -4 v-14 a4 4 0 0 1 4 -4 z" fill={GOLD_KEY} stroke="#17211C" strokeWidth={2.4} strokeLinejoin="round" />
          {[14, 20, 26].map((cx, i) => (
            <circle key={cx} cx={cx} cy={19} r={2.4} fill="#17211C" opacity={0.35 + 0.65 * (i === Math.floor(((t - at) * 3) % 3) ? 1 : 0)} />
          ))}
        </svg>
        )}
        <div style={{ fontFamily: font }}>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 3, color: colors.muted }}>{eyebrow}</div>
          <div style={{ fontSize: 62, fontWeight: 900, color: colors.ink, letterSpacing: -1 }}>{text}</div>
        </div>
        <div style={{ position: "absolute", right: 34, bottom: -64, fontSize: 64, fontWeight: 900, color: colors.ink, transform: `translateY(${tick * 10}px)` }}>↓</div>
      </div>
    </div>
  );
};

export const FollowButton: React.FC<{ t: number; at: number; tap: number; y?: number }> = ({ t, at, tap, y = 1080 }) => {
  const p = ramp(t, at, 0.55);
  const press = t >= tap ? 1 - 0.08 * Math.max(0, 1 - Math.abs(t - tap - 0.12) / 0.12) : 1;
  const done = t >= tap + 0.25;
  const ring = Math.max(0, Math.min(1, (t - tap) / 0.7));
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%, -50%) scale(${(0.8 + 0.2 * p) * press})`, opacity: p }}>
      {ring > 0 && ring < 1 ? <div style={{ position: "absolute", inset: -24 * ring, borderRadius: 999, border: `4px solid ${GOLD_KEY}`, opacity: 1 - ring }} /> : null}
      <div style={{ padding: "26px 64px", borderRadius: 999, background: done ? colors.white : RED, border: "3px solid #17211C", fontFamily: font, fontWeight: 900, fontSize: 58, letterSpacing: 2, color: done ? colors.ink : colors.white, boxShadow: colors.shadowSoft, whiteSpace: "nowrap" }}>
        {done ? "✓ FOLLOWING" : "+ FOLLOW"}
      </div>
    </div>
  );
};

