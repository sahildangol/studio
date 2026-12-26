// phone-dial — emergency-number call card on paper: digits key in one by one on their spoken onsets,
// then the green call button rings. Optional `alt` chip below (e.g. "or the nearest hospital").
// Story-independent: pass the digits and their times.
import React from "react";
import { clamp01, colors, font } from "../theme";
import { EDGE, EDGE_TONE, LIFT, RADIUS, TONE, appear, type } from "./look";
import { ramp } from "./motion";

export const PhoneDial: React.FC<{
  t: number;
  /** Card entrance time (s). */
  at: number;
  /** Each digit and the real onset it keys in on. */
  digits: { d: string; at: number }[];
  /** Call button starts ringing (s). */
  callAt: number;
  /** Small caps label above the number. */
  eyebrow?: string;
  /** Optional alternative shown under the card on its own cue. */
  alt?: { text: string; at: number };
  width?: number;
}> = ({ t, at, digits, callAt, eyebrow = "AMBULANCE", alt, width = 620 }) => {
  const ring = clamp01((t - callAt) / 0.3);
  const pulse = t >= callAt ? (((t - callAt) * 1.6) % 1) : 0;
  return (
    <div style={{ width, fontFamily: font, ...appear(t, at) }}>
      <div
        style={{
          borderRadius: RADIUS.xl,
          background: TONE.paper.bg,
          boxShadow: `${EDGE}, ${LIFT[3]}`,
          padding: "44px 40px 48px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ ...type("label", 32), fontWeight: 700, letterSpacing: 3 }}>{eyebrow}</div>
        <div style={{ display: "flex", gap: 14, marginTop: 14, height: 236, alignItems: "center" }}>
          {digits.map(({ d, at: dAt }, i) => {
            const p = clamp01((t - dAt) / 0.18);
            const press = t >= dAt ? Math.max(0, 1 - (t - dAt) / 0.22) : 0;
            return (
              <div
                key={i}
                style={{
                  ...type("display", Math.min(220, (width - 90) / Math.max(1, digits.length) * 1.62), colors.negative),
                  lineHeight: 1,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 26}px) scale(${1 + 0.05 * press})`,
                }}
              >
                {d}
              </div>
            );
          })}
        </div>
        <div style={{ position: "relative", marginTop: 26, width: 150, height: 150 }}>
          {ring > 0 ? (
            <div
              style={{
                position: "absolute",
                inset: -40 * pulse,
                borderRadius: "50%",
                boxShadow: `0 0 0 7px ${colors.captionGreenOnPaper}`,
                opacity: (1 - pulse) * 0.7 * ring,
              }}
            />
          ) : null}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: TONE.mute.bg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${1 + 0.06 * ring * Math.sin(Math.PI * clamp01((t - callAt) / 0.35))})`,
            }}
          >
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(160deg, #62DB2A, ${colors.captionGreenOnPaper} 50%, #2C9400)`, boxShadow: `${EDGE_TONE}, ${LIFT[2]}`, opacity: ring }} />
            <svg width={74} height={74} viewBox="0 0 24 24" style={{ position: "relative" }}>
              <path
                fill="#FFFFFF"
                d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"
              />
            </svg>
          </div>
        </div>
      </div>
      {alt ? (
        <div
          style={{
            marginTop: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 18,
            opacity: ramp(t, alt.at, 0.4),
            transform: `translateY(${(1 - ramp(t, alt.at, 0.4)) * 20}px)`,
          }}
        >
          <div style={{ width: 64, height: 64, borderRadius: 20, background: TONE.red.bg, boxShadow: `${EDGE_TONE}, ${LIFT[1]}`, position: "relative" }}>
            <div style={{ position: "absolute", left: 26, top: 12, width: 12, height: 40, background: "#FFFFFF", borderRadius: 2 }} />
            <div style={{ position: "absolute", left: 12, top: 26, width: 40, height: 12, background: "#FFFFFF", borderRadius: 2 }} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 700, color: colors.ink }}>{alt.text}</div>
        </div>
      ) : null}
    </div>
  );
};
