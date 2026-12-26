// world-map-visual — generic equirectangular world map in the studio look: lit land with a soft shadow, highlighted countries,
// place dots, name pills, and routes that draw on (money or goods flowing, or a route that is blocked). Nothing here is
// story-specific: paths come from worldGeometry.ts, places are map units (0–1000 × 0–560).
import React from "react";
import { clamp01, colors, mixHex, rgba } from "../theme";
import { Tag } from "./LookKit";
import { TONE } from "./look";
import { WORLD_H, WORLD_W, bankNodes, landPath } from "./worldGeometry";

export type MapDot = { x: number; y: number };
export type MapHighlight = { path: string; fill: string; stroke?: string; opacity?: number };
export type MapLabel = { text: string; left: string; top: string; color?: string; background?: string };
/** `kind`: "blocked" (default) = red route cut by a cross; "flow" = green route with a travelling dot. */
export type MapArrow = { from: [number, number]; to: [number, number]; kind?: "blocked" | "flow" };

export const WorldMap: React.FC<{
  width?: number;
  land?: string;
  stroke?: string;
  highlights?: MapHighlight[];
  labels?: MapLabel[];
  arrows?: MapArrow[];
  /** 0–1: the routes draw on, then the cross lands (blocked) or the dot arrives (flow). */
  arrowP?: number;
  dots?: MapDot[];
  nodeP?: number;
  style?: React.CSSProperties;
}> = ({ width = 920, land, stroke = "rgba(255,255,255,0.75)", highlights = [], labels = [], arrows = [], arrowP = 0, dots = bankNodes, nodeP = 0, style }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const h = (width * WORLD_H) / WORLD_W;
  const u = WORLD_W / width; // 1 screen px in map units
  return (
    <div style={{ width, height: h, position: "relative", ...style }}>
      <svg viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} width={width} height={h} style={{ display: "block", overflow: "visible" }}>
        <defs>
          <linearGradient id={`l${id}`} x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor={mixHex(colors.paper, colors.deep, 0.2)} /><stop offset="1" stopColor={mixHex(colors.paper, colors.deep, 0.36)} /></linearGradient>
        </defs>
        <g style={{ filter: "drop-shadow(0 5px 5px rgba(11,21,18,0.2))" }}>
          <path d={landPath} fill={land ?? `url(#l${id})`} stroke={stroke} strokeWidth={0.7} />
        </g>
        {highlights.map((item, i) => (
          <path key={`h${i}`} d={item.path} fill={item.fill} stroke={item.stroke ?? "#FFFFFF"} strokeWidth={1.2} opacity={item.opacity ?? 1} style={{ filter: "drop-shadow(0 3px 3px rgba(11,21,18,0.28))" }} />
        ))}
        {arrowP > 0 ? arrows.map((a, i) => {
          const blocked = a.kind !== "flow";
          const c = blocked ? colors.negative : colors.captionGreenOnPaper;
          const mx = (a.from[0] + a.to[0]) / 2;
          const cy = Math.min(a.from[1], a.to[1]) - 90;
          const draw = clamp01(arrowP / 0.75);
          const at = (k: number): [number, number] => [(1 - k) ** 2 * a.from[0] + 2 * (1 - k) * k * mx + k * k * a.to[0], (1 - k) ** 2 * a.from[1] + 2 * (1 - k) * k * cy + k * k * a.to[1]];
          const [ex, ey] = blocked ? at(0.5) : at(draw);
          const land01 = blocked ? clamp01((arrowP - 0.6) / 0.4) : 1;
          const d = `M${a.from[0]} ${a.from[1]}Q${mx} ${cy} ${a.to[0]} ${a.to[1]}`;
          return (
            <g key={`a${i}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={d} stroke="#FFFFFF" strokeWidth={11 * u} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - draw} />
              <path d={d} stroke={c} strokeWidth={6 * u} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - draw} />
              <g transform={`translate(${ex} ${ey}) scale(${u * (0.6 + 0.4 * land01)})`} opacity={land01} style={{ filter: "drop-shadow(0 4px 4px rgba(11,21,18,0.3))" }}>
                <circle r={blocked ? 30 : 17} fill="#FFFFFF" />
                <circle r={blocked ? 25 : 12} fill={c} />
                {blocked ? <path d="M-9 -9L9 9M9 -9L-9 9" stroke="#FFFFFF" strokeWidth={6} /> : null}
              </g>
            </g>
          );
        }) : null}
        {dots.map((n, i) => {
          const p = clamp01((nodeP - (i % 10) * 0.045) / 0.4);
          return (
            <g key={`${n.x}-${n.y}`} opacity={p} transform={`translate(${n.x} ${n.y}) scale(${u * (0.6 + 0.4 * p)})`}>
              <circle r={26} fill={rgba(colors.positive, 0.28)} />
              <circle r={15} fill="#FFFFFF" style={{ filter: "drop-shadow(0 3px 3px rgba(11,21,18,0.3))" }} />
              <circle r={10} fill={colors.captionGreenOnPaper} />
            </g>
          );
        })}
      </svg>
      {labels.map((label, i) => (
        <Tag key={`l${i}`} size={30} lift={2} style={{ position: "absolute", left: label.left, top: label.top, background: label.background ?? TONE.paper.bg, color: label.color ?? colors.ink }}>{label.text}</Tag>
      ))}
    </div>
  );
};
