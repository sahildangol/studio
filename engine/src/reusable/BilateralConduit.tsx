// bilateral-conduit — two parties joined by a channel; an asset travels between them as the deal is done (OTC desks, bank
// to bank, buyer and seller, imports). Icons, labels, badge and travel progress are props. scale 1 = 940 × 560 px.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { clamp01, colors, rgba } from "../theme";
import { GoldIngot } from "./LookKit";
import { EDGE, EDGE_TONE, LIFT, TONE, appear, inkOf, lit, type } from "./look";
import { ramp } from "./motion";

export type ConduitNode = {
  /** Short label under the node. */
  label: string;
  icon?: React.ReactNode;
  /** Ring colour. */
  accent?: string;
};

const W = 940;
const H = 560;
const Y = 230;
const R = 135;
const LX = 150;
const RX = W - 150;

export const BilateralConduit: React.FC<{
  left: ConduitNode;
  right: ConduitNode;
  /** 0 = resting at the left node, 1 = resting at the right node. */
  progress: number;
  /** Scene-local seconds when each node appears. */
  leftAt?: number;
  rightAt?: number;
  /** Badge over the channel, e.g. "OTC". Omit to hide. */
  channelLabel?: string;
  /** Supporting caption under the diagram. Omit to hide. */
  caption?: string;
  /** Travelling asset; defaults to a gold bar. */
  token?: React.ReactNode;
  /** Travel from right to left instead. */
  reverse?: boolean;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ left, right, progress, leftAt = 0, rightAt = 0.25, channelLabel, caption, token, reverse = false, time, scale = 1, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = time ?? frame / fps;
  const chan = Math.min(ramp(t, leftAt + 0.2, 0.5), ramp(t, rightAt + 0.2, 0.5));
  const k = clamp01(progress);
  const a = LX + R + 14;
  const b = RX - R - 14;
  const x = reverse ? b - (b - a) * k : a + (b - a) * k;
  const node = (n: ConduitNode, cx: number, at: number, hit: number): React.ReactNode => {
    const c = n.accent ?? colors.captionGreenOnPaper;
    return (
      <div style={{ position: "absolute", left: cx - R - 20, top: Y - R, width: R * 2 + 40, ...(t < at ? { opacity: 0 } : appear(t, at, undefined, { rise: 28 })) }}>
        <div style={{ width: R * 2, height: R * 2, margin: "0 auto", borderRadius: "50%", background: TONE.paper.bg, boxShadow: `${EDGE}, inset 0 0 0 ${8 * hit}px ${inkOf(c)}, 0 0 0 ${12 * hit}px ${rgba(colors.positive, 0.18)}, ${LIFT[2]}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{n.icon}</div>
        <div style={{ ...type("title", 40), textAlign: "center", marginTop: 24 }}>{n.label}</div>
      </div>
    );
  };
  const arrive = clamp01((k - 0.85) / 0.15);
  const depart = Math.min(clamp01(k / 0.05), 1 - clamp01((k - 0.05) / 0.2)); // the ring swells, then fades as the asset leaves
  return (
    <div style={{ width: W * scale, height: H * scale, ...style }}>
      <div style={{ position: "relative", width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        <div style={{ position: "absolute", left: LX + R - 20, width: RX - LX - 2 * R + 40, top: Y - 17, height: 34, background: rgba(colors.ink, 0.07), boxShadow: "inset 0 3px 6px rgba(11,21,18,0.12)", opacity: chan }} />
        <div style={{ position: "absolute", left: reverse ? x : LX + R - 20, width: Math.max(0, reverse ? RX - R + 20 - x : x - LX - R + 20), top: Y - 7, height: 14, borderRadius: 9, background: lit(colors.captionGreenOnPaper), opacity: k > 0 ? chan : 0 }} />
        {node(left, LX, leftAt, reverse ? arrive : k > 0 ? depart : 0)}
        {node(right, RX, rightAt, reverse ? (k > 0 ? depart : 0) : arrive)}
        {channelLabel ? <div style={{ position: "absolute", left: 0, right: 0, top: Y - R - 6, display: "flex", justifyContent: "center", opacity: chan }}><div style={{ padding: "12px 28px", borderRadius: 999, background: TONE.ink.bg, boxShadow: `${EDGE_TONE.replace("0.45", "0.18")}, ${LIFT[2]}`, ...type("body", 34, "#FFFFFF"), fontWeight: 700, lineHeight: 1.15 }}>{channelLabel}</div></div> : null}
        <div style={{ position: "absolute", left: x - 90, top: Y - 62 - Math.sin(k * Math.PI) * 26, width: 180, height: 110, display: "flex", alignItems: "center", justifyContent: "center", opacity: chan * clamp01(k * 6) }}>{token ?? <GoldIngot w={150} />}</div>
        {caption ? <div style={{ position: "absolute", left: 0, right: 0, top: 492, textAlign: "center", ...type("label", 34), opacity: chan }}>{caption}</div> : null}
      </div>
    </div>
  );
};
