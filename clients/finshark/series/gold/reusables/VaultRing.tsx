// vault-ring — machined vault-door ring for price-day backgrounds (gold, savings, safety): bolt circle, graduated scale
// and brushed tracks. Slow `spin` (deg), low `opacity`; keep it behind the content.
import React from "react";
import { METAL } from "../../../../../engine/src/reusable/look";

export interface VaultRingProps {
  size?: number;
  spin?: number;
  opacity?: number;
  color?: string;
  style?: React.CSSProperties;
}

export const VaultRing: React.FC<VaultRingProps> = ({ size = 520, spin = 0, opacity = 0.45, color = METAL.gold[3], style }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const at = (deg: number, r: number): [number, number] => [300 + Math.cos((deg * Math.PI) / 180) * r, 300 + Math.sin((deg * Math.PI) / 180) * r];
  return (
    <svg width={size} height={size} viewBox="0 0 600 600" style={{ position: "absolute", opacity, pointerEvents: "none", overflow: "visible", ...style }}>
      <defs>
        <linearGradient id={id} x1="0.1" y1="0" x2="0.9" y2="1">
          {[METAL.gold[0], METAL.gold[2], METAL.gold[1], METAL.gold[3], METAL.gold[2]].map((c, i) => <stop key={i} offset={i / 4} stopColor={c} />)}
        </linearGradient>
      </defs>
      <circle cx={300} cy={300} r={274} fill="none" stroke={`url(#${id})`} strokeWidth={44} />
      <circle cx={300} cy={300} r={296} fill="none" stroke={color} strokeWidth={2.5} />
      <circle cx={300} cy={300} r={251} fill="none" stroke={color} strokeWidth={2.5} />
      <circle cx={300} cy={300} r={188} fill="none" stroke={`url(#${id})`} strokeWidth={12} />
      <g transform={`rotate(${spin} 300 300)`}>
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = at(i * 30 + 15, 274);
          return (
            <g key={i}>
              <circle cx={x} cy={y + 2} r={12} fill={METAL.gold[4]} opacity={0.5} />
              <circle cx={x} cy={y} r={11} fill={METAL.gold[1]} stroke={METAL.gold[3]} strokeWidth={2} />
              <circle cx={x - 3} cy={y - 3} r={3.5} fill="#FFFFFF" opacity={0.8} />
            </g>
          );
        })}
        {Array.from({ length: 72 }, (_, i) => {
          const long = i % 6 === 0;
          const [x1, y1] = at(i * 5, long ? 212 : 226);
          const [x2, y2] = at(i * 5, 240);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={long ? 5 : 2.5} strokeLinecap="round" opacity={long ? 1 : 0.6} />;
        })}
      </g>
    </svg>
  );
};
