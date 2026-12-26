// convergence-diagram — many inputs, one result: icon nodes arrive on their cues, each connector runs into a dark hub that
// locks when they are all in. Positions, labels, icons and cues are props.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors, rgba } from "../theme";
import { EDGE, EDGE_TONE, LIFT, TONE, appear, settle, type } from "./look";
import { glide, ramp } from "./motion";

export type ConvergenceNode = {
  id: string;
  /** Short label under the node. */
  label: string;
  /** Scene-local seconds when this input joins the hub. */
  at: number;
  /** Node centre in diagram coordinates. */
  x: number;
  y: number;
  icon?: React.ReactNode;
};

export type ConvergenceHub = {
  /** Hub centre in diagram coordinates. */
  x: number;
  y: number;
  icon?: React.ReactNode;
  /** Short caption inside the hub. */
  caption?: string;
  /** Scene-local seconds when the hub locks. */
  at?: number;
};

export const ConvergenceDiagram: React.FC<{
  nodes: ConvergenceNode[];
  hub: ConvergenceHub;
  width?: number;
  height?: number;
  nodeSize?: number;
  labelSize?: number;
  hubSize?: number;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  style?: React.CSSProperties;
}> = ({ nodes, hub, width = 1080, height = 1290, nodeSize = 150, labelSize = 34, hubSize = 290, time, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = time ?? frame / fps;
  const lock = settle(t, hub.at ?? 0);
  const on = glide(t, hub.at ?? 0, (hub.at ?? 0) + 0.4);
  const ring = Math.min(1, Math.max(0, (t - (hub.at ?? 0)) / 0.9));
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", ...style }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {nodes.map((n) => {
          const p = glide(t, n.at + 0.1, n.at + 0.65);
          if (p <= 0) return null;
          const qx = (n.x + hub.x) / 2 + (hub.y - n.y) * 0.1;
          const qy = (n.y + hub.y) / 2 - (hub.x - n.x) * 0.1;
          const at = (u: number): [number, number] => [(1 - u) ** 2 * n.x + 2 * (1 - u) * u * qx + u * u * hub.x, (1 - u) ** 2 * n.y + 2 * (1 - u) * u * qy + u * u * hub.y];
          const pts = Array.from({ length: 25 }, (_, i) => at((i / 24) * p));
          const u = (t * 0.55 + n.x * 0.001) % 1;
          const [dx, dy] = at(u);
          return (
            <g key={n.id}>
              <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")} fill="none" stroke={TONE.lime.line} strokeOpacity={0.75} strokeWidth={7} strokeLinecap="round" />
              {p >= 1 ? <circle cx={dx} cy={dy} r={9} fill={colors.positive} stroke="#FFFFFF" strokeWidth={3.5} /> : null}
            </g>
          );
        })}
      </svg>
      {nodes.map((n) => (
        <div key={n.id} style={{ position: "absolute", left: n.x - nodeSize, top: n.y - nodeSize / 2, width: nodeSize * 2, ...(t < n.at ? { opacity: 0 } : appear(t, n.at, undefined, { rise: 24 })) }}>
          <div style={{ width: nodeSize, height: nodeSize, margin: "0 auto", borderRadius: nodeSize * 0.3, background: TONE.paper.bg, boxShadow: `${EDGE}, ${LIFT[2]}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{n.icon}</div>
          <div style={{ ...type("body", labelSize), marginTop: 14, textAlign: "center" }}>{n.label}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: hub.x - hubSize / 2, top: hub.y - hubSize / 2, width: hubSize, height: hubSize, transform: `scale(${0.95 + 0.05 * lock})` }}>
        {ring > 0 && ring < 1 ? <div style={{ position: "absolute", inset: -70 * ring, borderRadius: "50%", boxShadow: `inset 0 0 0 6px ${TONE.lime.line}`, opacity: 1 - ring }} /> : null}
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: TONE.deep.bg, boxShadow: `${EDGE_TONE.replace("0.45", "0.2")}, inset 0 0 0 ${9 * on}px ${colors.positive}, 0 0 0 ${14 * on}px ${rgba(colors.positive, 0.2)}, ${LIFT[3]}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
          {hub.icon}
          {hub.caption ? <div style={{ ...type("title", 34, "#FFFFFF"), opacity: 0.4 + 0.6 * ramp(t, hub.at ?? 0, 0.4), textAlign: "center" }}>{hub.caption}</div> : null}
        </div>
      </div>
    </div>
  );
};
