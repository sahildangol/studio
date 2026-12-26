// logo-collage — floating collage of company marks: generic vector icons (default choice when no real brand should be
// implied) or real logos as strict news reference (official files, whole on a white card or circle, never recoloured or
// cropped; only for companies the story names, never implying an endorsement). Pops in one after another, floats
// (slow bob + sway), and can scatter out on `exitAt` (e.g. the face-hook hand-off) so it transitions instead of
// vanishing. Use behind a face hook (FaceTextBehind `behind`) or on paper.
import React from "react";
import { Img, staticFile } from "remotion";
import { colors } from "../theme";
import { EDGE, LIFT, lit, settle } from "./look";
import { ramp } from "./motion";

/** `src` = a real logo file (news reference, unaltered) or `Icon` = a generic vector mark (no real brand implied). */
export type LogoCard = { src?: string; Icon?: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>; color?: string; fill?: string;
  x: number; y: number; w?: number; h?: number; rot?: number };

export const LogoCollage: React.FC<{
  t: number;
  /** First card's entrance (s); later cards follow by `stagger`. */
  at: number;
  logos: LogoCard[];
  stagger?: number;
  /** "circle": round floating bubbles (w = diameter) with a brand ring; "card": tilted rounded cards. */
  shape?: "card" | "circle";
  ring?: string;
  /** Float amplitude (px); 0 = still. */
  float?: number;
  /** Scatter-out start (s): each logo flies away from `center` and shrinks over 0.5 s. */
  exitAt?: number;
  center?: { x: number; y: number };
  /** Plain fade-out start (s), optional. */
  out?: number;
}> = ({ t, at, logos, stagger = 0.18, shape = "card", ring = colors.positive, float = 12, exitAt, center = { x: 540, y: 820 }, out }) => {
  const o = out !== undefined ? 1 - ramp(t, out, 0.3) : 1;
  if (o <= 0) return null;
  return (
    <>
      {logos.map((l, i) => {
        const k = settle(t, at + i * stagger);
        if (k <= 0) return null;
        const circle = shape === "circle";
        const w = l.w ?? (circle ? 220 : 300);
        const h = circle ? w : l.h ?? 180;
        const ph = i * 1.7;
        const bob = Math.sin((t - at) * 1.6 + ph) * float;
        const sway = Math.cos((t - at) * 1.1 + ph) * float * 0.6;
        const e = exitAt !== undefined ? ramp(t, exitAt + i * 0.05, 0.5) : 0;
        const dx = l.x - center.x, dy = l.y - center.y, d = Math.hypot(dx, dy) || 1;
        const fly = e * 520;
        const x = l.x + sway + (dx / d) * fly;
        const y = l.y + bob + (dy / d) * fly;
        const scale = (0.8 + 0.2 * k) * (1 - 0.5 * e);
        return (
          <div key={l.src ?? i} style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: Math.min(1, k * 1.6) * o * (1 - e),
            transform: `rotate(${(l.rot ?? 0) + sway * 0.3}deg) scale(${scale})`, background: lit(l.fill ?? "#FFFFFF"), borderRadius: circle ? "50%" : 30,
            boxShadow: circle ? `inset 0 0 0 ${w * 0.03}px #FFFFFF, 0 0 0 ${w * 0.022}px ${ring}, 0 ${w * 0.1}px ${w * 0.2}px rgba(6,14,11,0.36)` : `${EDGE}, ${LIFT[3]}`, display: "flex", alignItems: "center", justifyContent: "center",
            padding: circle ? w * 0.17 : 18, boxSizing: "border-box", overflow: "hidden" }}>
            {l.src ? <Img src={staticFile(l.src)} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
              : l.Icon ? <l.Icon size={w * 0.56} color={l.color ?? colors.ink} strokeWidth={2.2} /> : null}
          </div>
        );
      })}
    </>
  );
};
