// stage-kit — backdrops and scene hand-offs taken from the finished reels and redrawn in the studio look:
// Stage (light ↔ dark set with slow light), PageWipe (the approved soft wipe between face and paper), PaperRise (a curved
// sheet comes up in front of the presenter), PushScene (one scene pushes the next, shared rail feel), IrisOpen (a card opens
// into the full frame). All take real time `t` (s); nothing here carries episode content.
import React from "react";
import { AbsoluteFill } from "remotion";
import { brand, colors, mixHex, rgba } from "../theme";
import { LIFT } from "./look";
import { glide } from "./motion";

const uid = (): string => React.useId().replace(/[^a-zA-Z0-9]/g, "");

/** Full-frame set. `shade` 0 = daylight paper, 1 = deep brand night; animate it for a serious beat, then come back.
 *  Slow rings and two drifting pools of light keep a held shot alive without pulling the eye. */
export const Stage: React.FC<{ t: number; shade?: number; rings?: boolean; focusY?: number; children?: React.ReactNode }> = ({ t, shade = 0, rings = true, focusY = 700, children }) => {
  const id = uid();
  const s = Math.max(0, Math.min(1, shade));
  const ph = t * 0.22;
  const fy = (focusY / 1920) * 100;
  const ring = mixHex(colors.deep, colors.positive, s);
  return (
    <AbsoluteFill style={{ background: colors.paper, overflow: "hidden" }}>
      {brand.isDark ? null : <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 62% at ${46 + Math.sin(ph) * 3}% ${fy}%, #FFFFFF 0%, ${mixHex(colors.paper, "#FFFFFF", 0.4)} 38%, ${mixHex(colors.paper, colors.deep, 0.045)} 100%)` }} />}
      <AbsoluteFill style={{ opacity: s, background: `radial-gradient(ellipse 100% 64% at ${47 + Math.sin(ph) * 3}% ${fy}%, ${mixHex(colors.deep, "#FFFFFF", 0.18)} 0%, ${colors.deep} 34%, ${mixHex(colors.deep, "#000000", 0.5)} 72%, ${mixHex(colors.deep, "#000000", 0.66)} 100%)` }} />
      {rings ? (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={ring} stopOpacity={0.5} />
              <stop offset="0.5" stopColor={ring} stopOpacity={0.06} />
              <stop offset="1" stopColor={ring} stopOpacity={0.32} />
            </linearGradient>
          </defs>
          <g transform={`translate(${540 + 14 * Math.cos(ph)} ${focusY + 22 * Math.sin(ph)})`} fill="none" stroke={`url(#g${id})`} opacity={0.3 + 0.2 * s}>
            {[390, 480, 590, 730].map((r, i) => (
              <circle key={r} r={r} strokeWidth={i === 1 ? 2.4 : 1.6} strokeDasharray={i === 2 ? "3 20" : undefined} strokeLinecap="round" transform={`rotate(${ph * (i % 2 ? -14 : 18)})`} />
            ))}
          </g>
        </svg>
      ) : null}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 120% 90% at 50% 45%, transparent 62%, ${rgba(mixHex(colors.deep, "#000000", 0.6), 0.05 + 0.32 * s)} 100%)` }} />
      {children}
    </AbsoluteFill>
  );
};

/** How a paper graphic takes over from the face and gives it back. The wipe is bare paper with a wide soft edge, rising
 *  from the bottom; the graphic fades in only once the face is covered and is gone before the face shows again, so text
 *  never sits on a half-covered face. `from` / `to` = scene start and end in the same clock as `t`. */
export const PageWipe: React.FC<{
  t: number;
  from: number;
  to: number;
  enter?: "page" | "dip" | "cut";
  leave?: "page" | "dip" | "cut";
  dur?: number;
  /** Height of the soft edge, % of the frame. */
  soft?: number;
  color?: string;
  children?: React.ReactNode;
}> = ({ t, from, to, enter = "page", leave = "page", dur = 0.5, soft = 24, color = colors.paper, children }) => {
  if (t < from || t > to) return null;
  const up = enter === "page" ? glide(t, from, from + dur) : 1;
  const down = leave === "page" ? glide(t, to - dur, to) : 0;
  const edge = (up - down) * (100 + soft) - soft; // solid below this height
  const mask = edge < 100 ? `linear-gradient(to top, #000 ${edge}%, transparent ${edge + soft}%)` : undefined;
  const dip = (enter === "dip" ? glide(t, from, from + 0.3) : 1) * (leave === "dip" ? 1 - glide(t, to - 0.3, to) : 1);
  const show = (enter === "page" ? glide(t, from + dur * 0.6, from + dur * 1.15) : 1) * (leave === "page" ? 1 - glide(t, to - dur - 0.24, to - dur + 0.04) : 1);
  return (
    <AbsoluteFill style={{ opacity: dip, maskImage: mask, WebkitMaskImage: mask }}>
      <AbsoluteFill style={{ background: color }} />
      <AbsoluteFill style={{ opacity: show }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** A sheet of paper with a curved, lit top edge rises in front of whatever is behind it (a presenter, a scene) and, with
 *  `out`, drops away again. `rest` = where its edge stops: negative covers the frame, 1100 leaves a face visible above. */
export const PaperRise: React.FC<{ t: number; at: number; out?: number; dur?: number; rest?: number; edge?: string; children?: React.ReactNode }> = ({ t, at, out, dur = 0.8, rest = -140, edge = colors.positive, children }) => {
  if (t < at || (out !== undefined && t > out + dur)) return null;
  const p = glide(t, at, at + dur) * (out === undefined ? 1 : 1 - glide(t, out, out + dur));
  const top = rest + (2060 - rest) * (1 - p);
  const curve = "50% 50% 0 0 / 120px 120px 0 0";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -140, right: -140, top: top - 18, height: 2300, borderRadius: curve, background: `linear-gradient(90deg, ${mixHex(edge, colors.deep, 0.18)}, ${edge} 40%, ${mixHex(edge, "#FFFFFF", 0.35)} 62%, ${edge})`, boxShadow: `0 -30px 70px ${rgba("#0B1512", 0.26)}` }} />
      <div style={{ position: "absolute", left: -140, right: -140, top, height: 2300, borderRadius: curve, overflow: "hidden", background: colors.paper, boxShadow: "inset 0 5px 0 rgba(255,255,255,0.9)" }}>
        <div style={{ position: "absolute", left: 140, top: -top, width: 1080, height: 1920 }}>{children}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Scene that is pushed in and out sideways (or up). Put two in a row with `out` of the first = `at` of the second and they
 *  move as one strip. Slight scale on the way out gives depth; no blur, no bounce. */
export const PushScene: React.FC<{ t: number; at?: number; out?: number; dur?: number; axis?: "x" | "y"; dir?: 1 | -1; children?: React.ReactNode }> = ({ t, at, out, dur = 0.62, axis = "x", dir = 1, children }) => {
  const i = at === undefined ? 1 : glide(t, at, at + dur);
  const o = out === undefined ? 0 : glide(t, out, out + dur);
  if (i <= 0 || o >= 1) return null;
  const span = axis === "x" ? 1100 : 1940;
  const d = dir * span * (1 - i - o);
  return <AbsoluteFill style={{ transform: `translate${axis.toUpperCase()}(${d}px) scale(${1 - 0.05 * (1 - i) - 0.05 * o})` }}>{children}</AbsoluteFill>;
};

/** A card in the layout opens into the full frame (chart tile → full chart). `box` = the card's place, `r` its radius. */
export const IrisOpen: React.FC<{ t: number; at: number; dur?: number; box: { x: number; y: number; w: number; h: number }; r?: number; children?: React.ReactNode }> = ({ t, at, dur = 0.7, box, r = 40, children }) => {
  const p = glide(t, at, at + dur);
  const [x, y, w, h] = [box.x * (1 - p), box.y * (1 - p), box.w + (1080 - box.w) * p, box.h + (1920 - box.h) * p];
  const s = Math.max(w / 1080, h / 1920);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r * (1 - p), overflow: "hidden", background: colors.paper, boxShadow: p < 1 ? LIFT[3] : undefined }}>
      <div style={{ position: "absolute", left: w / 2 - 540, top: h / 2 - 960, width: 1080, height: 1920, transform: `scale(${s})` }}>{children}</div>
    </div>
  );
};
