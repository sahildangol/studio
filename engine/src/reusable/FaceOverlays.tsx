// face-overlays — chest-zone overlays for talking-head footage (y 860–1260, never chin/neck): a white card that
// glides in/out, a comment prompt bubble with typing dots (or a custom icon), and a FOLLOW button that is tapped on a cue.
import React from "react";
import { colors } from "../theme";
import { EDGE, EDGE_TONE, LIFT, RADIUS, TONE, settle, type } from "./look";
import { ramp } from "./motion";

/** White chest-zone card that glides up in on `inAt` and down out on `outAt`. */
export const ChestCard: React.FC<{ t: number; inAt: number; outAt: number; top?: number; h?: number; x?: number; w?: number; children: React.ReactNode }> = ({ t, inAt, outAt, top = 905, h = 340, x = 60, w = 960, children }) => {
  if (t < inAt - 0.05 || t > outAt + 0.6) return null;
  const i = ramp(t, inAt, 0.6);
  const o = ramp(t, outAt, 0.5);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - i) * 110 + o * 110}px)`, opacity: i * (1 - o) }}>
      <div style={{ position: "absolute", left: x, top, width: w, height: h, borderRadius: RADIUS.l, background: TONE.paper.bg, boxShadow: `${EDGE}, ${LIFT[3]}` }} />
      {children}
    </div>
  );
};

export const CommentPrompt: React.FC<{ t: number; at: number; eyebrow: string; text: string; top?: number; icon?: React.ReactNode }> = ({ t, at, eyebrow, text, top = 960, icon }) => {
  const p = settle(t, at);
  const tick = Math.sin((t - at) * 4.2) * 0.5 + 0.5;
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: 190, top, width: 700, opacity: ramp(t, at, 0.26), transform: `translateY(${(1 - p) * 44}px) scale(${0.95 + 0.05 * p})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "relative", background: TONE.paper.bg, borderRadius: RADIUS.l, padding: "30px 36px", boxShadow: `${EDGE}, ${LIFT[3]}`, display: "flex", alignItems: "center", gap: 28 }}>
        {icon ?? (
          <div style={{ flex: "0 0 auto", width: 104, height: 104, borderRadius: 32, background: TONE.lime.bg, boxShadow: EDGE_TONE, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={64} height={64} viewBox="0 0 40 40">
              <path d="M9 7h22a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5H19l-8 7v-7H9a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z" fill={TONE.lime.fg} />
              {[13, 20, 27].map((cx, i) => (
                <circle key={cx} cx={cx} cy={17.5} r={2.5} fill={colors.positive} opacity={0.4 + 0.6 * Math.max(0, Math.sin((t - at) * 6 - i * 0.9))} />
              ))}
            </svg>
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ ...type("label", 30), letterSpacing: 1.6 }}>{eyebrow}</div>
          <div style={{ ...type("title", Math.min(62, (text.length > 14 ? 868 : 62 * 14) / Math.max(14, text.length))), whiteSpace: "nowrap", marginTop: 2 }}>{text}</div>
        </div>
        <svg width={54} height={54} viewBox="0 0 24 24" style={{ position: "absolute", left: "50%", marginLeft: -27, bottom: -74, transform: `translateY(${tick * 9}px)`, filter: "drop-shadow(0 4px 8px rgba(6,14,11,0.45))" }}>
          <path d="M5 8.5l7 7 7-7" fill="none" stroke="#FFFFFF" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export const FollowButton: React.FC<{ t: number; at: number; tap: number; y?: number }> = ({ t, at, tap, y = 1080 }) => {
  const p = settle(t, at);
  const press = t >= tap ? 1 - 0.06 * Math.max(0, 1 - Math.abs(t - tap - 0.12) / 0.12) : 1;
  const done = ramp(t, tap + 0.2, 0.25);
  const ring = Math.max(0, Math.min(1, (t - tap) / 0.7));
  if (t < at) return null;
  return (
    <div style={{ position: "absolute", left: 540, top: y, transform: `translate(-50%, -50%) translateY(${(1 - p) * 36}px) scale(${(0.93 + 0.07 * p) * press})`, opacity: ramp(t, at, 0.24) }}>
      {ring > 0 && ring < 1 ? <div style={{ position: "absolute", inset: -30 * ring, borderRadius: 999, boxShadow: `0 0 0 5px ${colors.positive}`, opacity: 1 - ring }} /> : null}
      <div style={{ position: "relative", width: 480, height: 128, borderRadius: 999, background: TONE.red.bg, boxShadow: `${EDGE_TONE}, ${LIFT[3]}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: TONE.paper.bg, boxShadow: EDGE, borderRadius: 999, opacity: done }} />
        {[{ o: 1 - done, c: "#FFFFFF", d: "M12 5v14M5 12h14", l: "Follow" }, { o: done, c: colors.ink, d: "M5 12.5l4.6 4.6L19 7.5", l: "Following" }].map((s) => (
          <div key={s.l} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, opacity: s.o, ...type("title", 56, s.c) }}>
            <svg width={52} height={52} viewBox="0 0 24 24"><path d={s.d} fill="none" stroke={s.c} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
            {s.l}
          </div>
        ))}
      </div>
    </div>
  );
};
