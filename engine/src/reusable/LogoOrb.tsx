// logo-orb — a real logo (or a generic lucide mark via `Icon`) in a floating circular mask (white disc, ink ring, soft shadow, gentle bob + tilt).
// Optional glow pulse on a cue (its name is spoken), a check badge (approved) and a chip (a number) above it.
// Position/size can be animated by the caller (e.g. fly from the hook into a card). Brand values only via theme.
import React from "react";
import { Img, staticFile } from "remotion";
import { colors, font } from "../theme";
import { ramp, springIn } from "./motion";

export const LogoOrb: React.FC<{
  t: number;
  /** Centre and diameter (px). */
  x: number;
  y: number;
  d: number;
  /** File in the job's work/public/ (a real logo), or leave it out and pass `Icon` for a generic vector mark. */
  src?: string;
  /** Generic vector mark (lucide icon) instead of a logo image; `iconColor` / `fill` colour it. */
  Icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  iconColor?: string;
  fill?: string;
  /** Inner padding as a share of d (logos with text want more). */
  pad?: number;
  /** Bob phase (s) so two orbs never float in sync; amp 0 = still. */
  phase?: number;
  amp?: number;
  /** Glow pulse when the name is spoken. */
  cue?: number;
  /** Check badge pops at this time. */
  checkAt?: number;
  /** Chip text above the orb, from chipAt. */
  chip?: string;
  chipAt?: number;
  opacity?: number;
  scale?: number;
}> = ({ t, x, y, d, src, Icon, iconColor = colors.ink, fill = colors.white, pad = 0.16, phase = 0, amp = 12, cue, checkAt, chip, chipAt, opacity = 1, scale = 1 }) => {
  if (opacity <= 0 || scale <= 0) return null;
  const bob = Math.sin(((t + phase) / 2.8) * Math.PI * 2) * amp;
  const tilt = Math.sin(((t + phase) / 3.6) * Math.PI * 2) * 3;
  const g = cue !== undefined && t >= cue ? Math.max(0, 1 - (t - cue) / 0.9) : 0;
  const pulse = cue !== undefined && t >= cue ? 1 + 0.1 * Math.sin(Math.PI * Math.min(1, (t - cue) / 0.45)) : 1;
  const ck = checkAt !== undefined ? springIn(t, checkAt, 240, 13) : 0;
  const cp = chipAt !== undefined ? springIn(t, chipAt, 220, 15) : 0;
  const s = scale * pulse;
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2 + bob, width: d, height: d, opacity, transform: `scale(${s}) rotate(${tilt}deg)` }}>
      {g > 0 ? <div style={{ position: "absolute", inset: -14 - 26 * (1 - g), borderRadius: "50%", border: `6px solid ${colors.positive}`, opacity: g }} /> : null}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: fill, border: `5px solid ${colors.ink}`, boxShadow: "0 22px 44px rgba(0,0,0,0.38), inset 0 0 0 6px #FFFFFF",
        overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
        {Icon ? <Icon size={d * (1 - pad * 2) * 0.66} color={iconColor} strokeWidth={2.4} />
          : src ? <Img src={staticFile(src)} style={{ width: `${100 - pad * 200}%`, height: `${100 - pad * 200}%`, objectFit: "contain" }} /> : null}
      </div>
      {ck > 0 ? (
        <div style={{ position: "absolute", right: -d * 0.04, top: -d * 0.04, width: d * 0.32, height: d * 0.32, borderRadius: "50%", background: colors.positive,
          border: `4px solid ${colors.ink}`, transform: `scale(${ck})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={d * 0.18} height={d * 0.18} viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={colors.ink} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      ) : null}
      {cp > 0 && chip ? (
        <div style={{ position: "absolute", left: "50%", top: -d * 0.36, transform: `translate(-50%, ${(1 - cp) * 24}px) scale(${0.6 + 0.4 * cp}) rotate(${-tilt}deg)`, opacity: ramp(t, chipAt ?? 0, 0.2),
          background: colors.positive, border: `4px solid ${colors.ink}`, borderRadius: 999, padding: "6px 22px", fontFamily: font, fontWeight: 900, fontSize: d * 0.2,
          color: colors.ink, whiteSpace: "nowrap", boxShadow: "0 10px 24px rgba(0,0,0,0.3)" }}>{chip}</div>
      ) : null}
    </div>
  );
};

/** Lime share blocks drifting up the frame edges from `at` (away from the centre face column). */
export const RisingBlocks: React.FC<{ t: number; at: number; dur?: number; xs?: number[]; color?: string }> = ({ t, at, dur = 2.6, xs = [70, 150, 245, 830, 900, 990, 115, 960, 200, 870], color = colors.positive }) => {
  if (t < at) return null;
  return (
    <>
      {xs.map((x, i) => {
        const st = at + i * 0.14;
        const u = (t - st) / dur;
        if (u <= 0 || u >= 1) return null;
        const s = 26 + ((i * 7) % 18);
        const o = Math.min(1, u * 5) * Math.min(1, (1 - u) * 3);
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.sin(u * 6 + i) * 18 - s / 2, top: 1500 - u * 1150, width: s, height: s, borderRadius: s * 0.2,
            background: color, border: `3px solid ${colors.ink}`, opacity: o, transform: `rotate(${(i % 2 ? 1 : -1) * u * 40}deg)` }} />
        );
      })}
    </>
  );
};
