// cost-layer-stack — a gold base value with add-on layers landing on top, each on its own cue: why the final price is
// larger than the reference price. Fills its parent's width.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, rgba } from "../theme";
import { EDGE_TONE, LIFT, TONE, lit, onColor, type } from "./look";
import { glide } from "./motion";

export type CostLayer = {
  id: string;
  /** Short glyph or label shown inside the bar. */
  label: string;
  /** Scene-local seconds when the layer lands. */
  at: number;
  color?: string;
};

export const CostLayerStack: React.FC<{
  /** Ordered top-to-bottom; the first entry animates last visually. */
  layers: CostLayer[];
  /** Pre-formatted base value, e.g. "Rs 3,39,300". */
  total: string;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  gap?: number;
  layerHeight?: number;
  totalHeight?: number;
  /** Resting opacity of a layer that has not landed yet. */
  ghostOpacity?: number;
  style?: React.CSSProperties;
}> = ({ layers, total, time, gap = 12, layerHeight = 84, totalHeight = 150, ghostOpacity = 0.18, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = time ?? frame / fps;
  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap, ...style }}>
      {layers.map((layer) => {
        const p = glide(t, layer.at, layer.at + 0.5);
        const fill = layer.color ?? colors.negative;
        return (
          <div key={layer.id} style={{ position: "relative", height: layerHeight, transform: `translateY(${(1 - p) * -26}px)` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: layerHeight * 0.28, background: rgba(colors.ink, 0.06), opacity: 1 - p }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: layerHeight * 0.28, background: lit(fill), boxShadow: `${EDGE_TONE}, ${LIFT[1]}`, opacity: ghostOpacity * (1 - p) + p }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...type("body", Math.max(24, layerHeight * 0.45), onColor(fill)), fontWeight: 700, opacity: 0.35 + 0.65 * p }}>{layer.label}</div>
          </div>
        );
      })}
      <div style={{ height: totalHeight, borderRadius: totalHeight * 0.24, background: TONE.gold.bg, boxShadow: `${EDGE_TONE}, ${LIFT[2]}`, display: "flex", alignItems: "center", justifyContent: "center", ...type("number", totalHeight * 0.46, TONE.gold.fg), whiteSpace: "nowrap" }}>{total}</div>
    </div>
  );
};
