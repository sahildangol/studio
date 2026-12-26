// pulse-rings — soft rings rippling out from (x, y): two per `period` s from `from`; `strength` 0..1 fades them. The line
// thins as it spreads, so it reads as a pulse and not as a target.
import React from "react";

export const PulseRings: React.FC<{ t: number; x: number; y: number; from: number; period: number; reach: number; color: string; strength: number; width?: number }> = ({ t, x, y, from, period, reach, color, strength, width = 9 }) => {
  if (strength <= 0.01 || t < from) return null;
  const k = (t - from) / period;
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: 1, height: 1, overflow: "visible" }}>
      {[0, 1].map((i) => {
        if (k < i * 0.5) return null;
        const ph = (k - i * 0.5) % 1;
        const e = 1 - (1 - ph) ** 2;
        const o = strength * (1 - ph) ** 1.4;
        return (
          <g key={i}>
            <circle r={40 + reach * e} fill={color} opacity={o * 0.1} />
            <circle r={40 + reach * e} fill="none" stroke={color} strokeWidth={width * (1 - 0.7 * e)} opacity={o * 0.85} />
          </g>
        );
      })}
    </svg>
  );
};
