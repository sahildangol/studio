// Hook card: frame 1 of a reel — the brand's `positive` colour, the subject label + one number (FinShark rule, analytics 2026-12-12; works for any brand).
// Full brand-positive background, the subject as a 1–3 word ink label, the one number (or a
// logo/notice as children), visible on frame 0; at `out` it wipes up to reveal the paper body.
// FormatChip keeps the small format label ("Price day") on screen after the hand-off.
// `band`: face hook (voice.json "head") — the lime card shrinks to a top band (y 0–BAND_H) over the
// tracked FacePlate, so frame 1 still names the subject; at `out` the band wipes up.
import React from "react";
import { colors, font } from "../theme";
import { PLATFORM_SAFE } from "./layout";
import { EDGE, EDGE_TONE, LIFT, TONE, type } from "./look";
import { glide, springIn } from "./motion";

/** Height of the face-hook band; FacePlate default target (y 980; pass coverTop={BAND_H}) keeps the face clear of it. */
export const BAND_H = 640;

const fitLabel = (label: string, max = 170): number => {
  const longest = Math.max(...label.split("\n").map((l) => l.length), 1);
  return Math.min(max, Math.floor(940 / (0.6 * longest)));
};

export const HookCard: React.FC<{
  /** Local scene time (useClock). */
  t: number;
  /** 1–3 words (max 6); "\n" forces a line break. */
  label: string;
  /** The one number, e.g. "Rs 2,48,400 / tola". */
  value?: string;
  /** Small line under the value, e.g. "Mangsir 25". Keep it short. */
  sub?: string;
  /** Format chip on the card: "Alert" | "Price day" | "How-to". */
  format?: string;
  /** Local time the card starts its 0.4 s wipe to paper; omit to hold for the whole scene. */
  out?: number;
  /** Optional real logo / notice / icon, placed below the value (keep inside y ≤ 1250). */
  children?: React.ReactNode;
  /** Face hook: lime top band over the face instead of the full card (children and sub are dropped). */
  band?: boolean;
}> = ({ t, label, value, sub, format, out, children, band = false }) => {
  const settle = springIn(t, -0.12, 140, 16); // already on screen at frame 0, settles in
  const wipe = out === undefined ? 0 : glide(t, out, out + 0.4);
  const size = band ? Math.min(118, fitLabel(label)) : fitLabel(label);
  const pop = springIn(t, 0.15, 160, 14);
  return (
    <div
      style={{
        position: "absolute",
        ...(band ? { left: 0, right: 0, top: 0, height: BAND_H, boxShadow: "0 24px 50px rgba(6,14,11,0.28)" } : { inset: 0 }),
        background: colors.positive,
        clipPath: `inset(0 0 ${wipe * 100}% 0)`,
        fontFamily: font,
        color: colors.ink,
      }}
    >
      {/* light from the top left; the middle stays the exact brand colour (qc.py checks it on frame 0) */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 46% at 18% 4%, rgba(255,255,255,0.42), rgba(255,255,255,0) 70%), radial-gradient(ellipse 90% 40% at 86% 100%, rgba(10,60,30,0.20), rgba(10,60,30,0) 72%)" }} />
      {format ? (
        <div
          style={{
            position: "absolute",
            top: PLATFORM_SAFE.topUi + 40,
            left: 72,
            padding: "10px 26px 12px",
            borderRadius: 40,
            background: TONE.ink.bg,
            boxShadow: `${EDGE_TONE}, ${LIFT[1]}`,
            color: colors.positive,
            fontSize: 40,
            fontWeight: 800,
            letterSpacing: 0.5,
          }}
        >
          {format}
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          ...(band ? { top: PLATFORM_SAFE.topUi + 110, bottom: 24 } : { top: 420, bottom: 640 }),
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: band ? 18 : 34,
          textAlign: "center",
          transform: `scale(${1.04 - 0.04 * settle}) translateY(${-wipe * 120}px)`,
        }}
      >
        <div style={{ fontSize: size, fontWeight: 900, lineHeight: 0.96, letterSpacing: -size * 0.03, whiteSpace: "pre-line" }}>{label}</div>
        {value ? (
          <div
            style={{
              ...type("number", band ? 64 : Math.min(88, 1330 / Math.max(10, value.length)), "#17211C"),
              whiteSpace: "nowrap",
              background: TONE.paper.bg,
              borderRadius: 36,
              padding: "22px 40px 26px",
              boxShadow: `${EDGE}, ${LIFT[3]}`,
              transform: `scale(${0.96 + 0.04 * pop})`, // readable on frame 0, settles with a soft pop
            }}
          >
            {value}
          </div>
        ) : null}
        {sub && !band ? <div style={{ fontSize: 44, fontWeight: 700, opacity: 0.85 }}>{sub}</div> : null}
        {band ? null : children}
      </div>
    </div>
  );
};

/** Small format label that stays after the hook card hands over (top-left, clear of platform UI). */
export const FormatChip: React.FC<{ t: number; from: number; to: number; format: string }> = ({ t, from, to, format }) => {
  if (t < from || t > to) return null;
  const k = Math.min(1, (t - from) / 0.3, (to - t) / 0.25);
  return (
    <div
      style={{
        position: "absolute",
        top: PLATFORM_SAFE.topUi + 40,
        left: 72,
        padding: "8px 22px 10px",
        borderRadius: 34,
        background: TONE.ink.bg,
        boxShadow: `${EDGE_TONE}, ${LIFT[1]}`,
        color: colors.positive,
        fontFamily: font,
        fontSize: 32,
        fontWeight: 800,
        opacity: 0.92 * k,
      }}
    >
      {format}
    </div>
  );
};
