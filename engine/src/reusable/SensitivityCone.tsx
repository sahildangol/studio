// sensitivity-cone — a line through today that fans into a widening error band: small misses today, big misses later.
import React from "react";
import { colors, rgba } from "../theme";
import { TONE, type } from "./look";

export interface SensitivityConeProps {
  width?: number;
  height?: number;
  driftProgress?: number;
  time?: number;
  originX?: number;
  originY?: number;
  maxSpread?: number;
  baselineLabel?: string;
  divergenceLabel?: string;
  todayLabel?: string;
  style?: React.CSSProperties;
}

export const SensitivityCone: React.FC<SensitivityConeProps> = ({ width = 900, height = 420, driftProgress = 0, time = 0, originX = 330, originY = 210, maxSpread = 150, baselineLabel = "Aaja samma", divergenceLabel = "Farak badhdai jancha", todayLabel = "Aaja", style }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = driftProgress;
  const half = 10 + k * maxSpread;
  const far = width - originX;
  // one calm path: small waves before today, drifting inside the band after it
  const y = (u: number): number => (u < 0 ? Math.sin(u * 14 + 0.6) * 9 - 5 : Math.sin(u * 5.2 + time * 0.9) * half * 0.62 * u);
  const pts = Array.from({ length: 61 }, (_, i) => -originX / far + (i / 60) * (1 + originX / far));
  const d = pts.map((u, i) => `${i ? "L" : "M"}${(originX + u * far).toFixed(1)} ${(originY + y(u) * Math.min(1, u < 0 ? 1 : 1)).toFixed(1)}`).join("");
  const edge = (s: number): string => `M${originX} ${originY}Q${originX + far * 0.45} ${originY + s * half * 0.32} ${width} ${originY + s * half}`;
  return (
    <div style={{ position: "relative", width, height, ...style }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={colors.negative} stopOpacity={0.05} /><stop offset="1" stopColor={colors.negative} stopOpacity={0.3} /></linearGradient>
        </defs>
        <path d={`${edge(-1)}L${width} ${originY + half}Q${originX + far * 0.45} ${originY + half * 0.32} ${originX} ${originY}Z`} fill={`url(#${id})`} />
        {[-1, 1].map((s) => <path key={s} d={edge(s)} fill="none" stroke={colors.negative} strokeWidth={4} strokeLinecap="round" strokeDasharray="14 12" opacity={0.35 + 0.5 * k} />)}
        <line x1={0} x2={width} y1={originY} y2={originY} stroke={rgba(colors.ink, 0.14)} strokeWidth={3} />
        <line x1={originX} x2={originX} y1={originY - 70} y2={originY + 70} stroke={rgba(colors.ink, 0.3)} strokeWidth={4} strokeLinecap="round" />
        <path d={d} fill="none" stroke={colors.deep} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={originX} cy={originY} r={13} fill="#FFFFFF" stroke={colors.deep} strokeWidth={6} />
        <circle cx={width} cy={originY + y(1)} r={24} fill={colors.negative} opacity={0.18} />
        <circle cx={width} cy={originY + y(1)} r={13} fill="#FFFFFF" stroke={colors.negative} strokeWidth={6} />
      </svg>
      {baselineLabel ? <div style={{ position: "absolute", left: 0, top: originY + 34, ...type("label", 32) }}>{baselineLabel}</div> : null}
      {divergenceLabel ? <div style={{ position: "absolute", right: 0, top: originY + half + 26, opacity: k, ...type("body", 36, TONE.red.line), whiteSpace: "nowrap" }}>{divergenceLabel}</div> : null}
      {todayLabel ? <div style={{ position: "absolute", left: originX, top: originY - 126, transform: "translateX(-50%)", ...type("body", 36), whiteSpace: "nowrap" }}>{todayLabel}</div> : null}
    </div>
  );
};
