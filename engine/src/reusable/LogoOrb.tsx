// logo-orb — a real logo (or a generic lucide mark via `Icon`) in a floating circular mask (white disc, soft rim light and shadow, gentle bob + tilt).
// Optional glow pulse on a cue (its name is spoken), a check badge (approved) and a chip (a number) above it.
// Position/size can be animated by the caller (e.g. fly from the hook into a card). Brand values only via theme.
import React from "react";
import { Img, staticFile } from "remotion";
import { colors } from "../theme";
import { StatusMark, Tag, blockStyle } from "./LookKit";
import { EDGE_TONE, lit, settle } from "./look";
import { ramp } from "./motion";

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
  const ck = checkAt !== undefined ? settle(t, checkAt) : 0;
  const cp = chipAt !== undefined ? settle(t, chipAt) : 0;
  const s = scale * pulse;
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2 + bob, width: d, height: d, opacity, transform: `scale(${s}) rotate(${tilt}deg)` }}>
      {g > 0 ? <div style={{ position: "absolute", inset: -14 - 26 * (1 - g), borderRadius: "50%", boxShadow: `0 0 0 7px ${colors.positive}, 0 0 40px 6px ${colors.positive}`, opacity: g }} /> : null}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: lit(fill), boxShadow: `0 0 0 ${d * 0.035}px #FFFFFF, inset 0 -${d * 0.05}px ${d * 0.09}px rgba(11,21,18,0.10), 0 6px 12px rgba(6,14,11,0.22), 0 ${d * 0.14}px ${d * 0.24}px rgba(6,14,11,0.40)`,
        overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
        {Icon ? <Icon size={d * (1 - pad * 2) * 0.66} color={iconColor} strokeWidth={2.1} />
          : src ? <Img src={staticFile(src)} style={{ width: `${100 - pad * 200}%`, height: `${100 - pad * 200}%`, objectFit: "contain" }} /> : null}
      </div>
      {ck > 0 ? <StatusMark kind="check" size={d * 0.31} p={ck} style={{ position: "absolute", right: -d * 0.05, top: -d * 0.05 }} /> : null}
      {cp > 0 && chip ? (
        <div style={{ position: "absolute", left: "50%", top: -d * 0.4, transform: `translate(-50%, ${(1 - cp) * 26}px) scale(${0.88 + 0.12 * cp}) rotate(${-tilt}deg)`, opacity: ramp(t, chipAt ?? 0, 0.2) }}>
          <Tag tone="lime" size={Math.max(30, d * 0.2)} style={{ fontWeight: 800, boxShadow: `${EDGE_TONE}, 0 12px 26px rgba(6,14,11,0.34)` }}>{chip}</Tag>
        </div>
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
          <div key={i} style={{ position: "absolute", left: x + Math.sin(u * 6 + i) * 18 - s / 2, top: 1500 - u * 1150, width: s, height: s, ...blockStyle(color, s),
            opacity: o, transform: `rotate(${(i % 2 ? 1 : -1) * u * 40}deg)` }} />
        );
      })}
    </>
  );
};
