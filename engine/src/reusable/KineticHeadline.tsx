// kinetic-headline — words rise out of a mask on their own cue.
// kind: key = ink on a marker swipe that draws behind the word (lime text on footage); ink = heavy ink; soft = italic
// connecting word; green / red = signal colours; white = on footage.
import React from "react";
import { brand, colors, fontHeading } from "../theme";
import { glide, ramp, springIn } from "./motion";

export type KineticWord = { text: string; at: number; kind?: "key" | "ink" | "soft" | "green" | "red" | "white" };

export const KineticHeadline: React.FC<{
  t: number;
  words: KineticWord[];
  top: number;
  size?: number;
  /** Exit cue (fade + lift). */
  out?: number;
  align?: "center" | "left";
  left?: number;
  right?: number;
  lineHeight?: number;
  /** Over talking-head footage: soft words render white italic with shadow. */
  video?: boolean;
  /** Calm motion: 0.6 s eased rise + fade, no overshoot or tilt. */
  calm?: boolean;
}> = ({ t, words, top, size = 96, out, align = "center", left = 72, right = 72, lineHeight = 1.06, video = false, calm = brand.motion.calm }) => {
  const exit = out !== undefined ? ramp(t, out, calm ? 0.45 : 0.28) : 0;
  const shadow = "0 2px 4px rgba(0,0,0,0.35), 0 8px 26px rgba(0,0,0,0.5)";
  return (
    <div style={{ position: "absolute", left, right, top, display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", alignItems: "baseline", columnGap: size * 0.26, rowGap: size * 0.06, fontFamily: fontHeading, lineHeight, opacity: 1 - exit, transform: `translateY(${-30 * exit}px)` }}>
      {words.map((w, i) => {
        const p = calm ? ramp(t, w.at, 0.6) : springIn(t, w.at, 190, 18);
        const shown = t >= w.at;
        const kind = w.kind ?? "ink";
        const base: React.CSSProperties =
          kind === "key" ? (video ? { color: colors.positive, fontWeight: 900, textShadow: shadow } : { color: colors.ink, fontWeight: 900 })
          : kind === "soft" ? { color: video ? "rgba(255,255,255,0.95)" : colors.muted, fontWeight: 500, fontStyle: "italic", fontSize: size * 0.62, textShadow: video ? shadow : undefined }
          : kind === "green" ? { color: video ? colors.positive : colors.captionGreenOnPaper, fontWeight: 900, textShadow: video ? shadow : undefined }
          : kind === "red" ? { color: colors.negative, fontWeight: 900, textShadow: video ? shadow : undefined }
          : kind === "white" ? { color: "#FFFFFF", fontWeight: 900, textShadow: shadow }
          : { color: colors.ink, fontWeight: 900 };
        const swipe = kind === "key" && !video ? glide(t, w.at + 0.18, w.at + 0.55) : 0;
        const pad = size * 0.12;
        return (
          <span key={i} style={{ position: "relative", display: "inline-block" }}>
            {swipe > 0 ? <span style={{ position: "absolute", left: 0, width: `${swipe * 100}%`, top: "50%", bottom: "6%", borderRadius: size * 0.08, background: colors.positive, opacity: 0.85, transform: "rotate(-0.8deg)", transformOrigin: "0 50%" }} /> : null}
            <span style={{ position: "relative", display: "inline-block", overflow: "hidden", padding: `${size * 0.1}px ${kind === "key" ? pad : 0}px ${size * 0.14}px`, margin: `${-size * 0.1}px 0 ${-size * 0.14}px` }}>
              <span style={{ display: "inline-block", fontSize: size, letterSpacing: kind === "soft" ? 0 : -size * 0.025, transform: calm ? `translateY(${(1 - p) * size * 0.45}px)` : `translateY(${shown ? (1 - p) * size * 1.05 : size * 1.3}px)`, opacity: shown ? (calm ? p : 1) : 0, ...base }}>{w.text}</span>
            </span>
          </span>
        );
      })}
    </div>
  );
};
