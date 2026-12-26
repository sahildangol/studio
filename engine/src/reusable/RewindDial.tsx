// rewind-dial — "turn back time" around a point: a glass dial whose ticks spin anticlockwise while a thick arrow arc sweeps
// back from `from` to `to` (s). `p` 0..1 = visibility. For "years earlier", "rewind", "before that".
import React from "react";
import { clamp01, colors, mixHex } from "../theme";

export const RewindDial: React.FC<{ t: number; from: number; to: number; cx: number; cy: number; r?: number; p: number; color?: string }> = ({ t, from, to, cx, cy, r: R = 215, p, color = colors.negative }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (p <= 0.01) return null;
  const k = clamp01((t - from) / (to - from));
  const e = k * k * (3 - 2 * k);
  const spin = -e * (to - from) * 260;
  const sweep = 300 * e;
  const pt = (deg: number, r = R): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const a1 = -90 - sweep;
  const [x0, y0] = pt(-90);
  const [x1, y1] = pt(a1);
  const [tx, ty] = pt(a1 - 13);
  const [h1x, h1y] = pt(a1 + 2, R - 27);
  const [h2x, h2y] = pt(a1 + 2, R + 27);
  const hex = /^#[0-9a-f]{6}$/i.test(color);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: p }} width={1080} height={1920}>
      <defs>
        <radialGradient id={`g${id}`}><stop offset="0.62" stopColor="#FFFFFF" stopOpacity={0.35} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0.88} /></radialGradient>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={hex ? mixHex(color, "#FFFFFF", 0.28) : color} /><stop offset="1" stopColor={hex ? mixHex(color, "#000000", 0.12) : color} /></linearGradient>
      </defs>
      <circle cx={cx} cy={cy + 14} r={R + 52} fill="#0B1512" opacity={0.08} />
      <circle cx={cx} cy={cy} r={R + 52} fill={`url(#g${id})`} stroke="#0B1512" strokeOpacity={0.1} strokeWidth={2} />
      <g transform={`rotate(${spin} ${cx} ${cy})`}>
        {Array.from({ length: 60 }, (_, i) => {
          const [ax, ay] = pt(i * 6, R + 42);
          const [bx, by] = pt(i * 6, R + (i % 5 === 0 ? 24 : 33));
          return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={colors.ink} strokeWidth={i % 5 === 0 ? 5 : 2.5} strokeOpacity={i % 5 === 0 ? 0.75 : 0.3} strokeLinecap="round" />;
        })}
      </g>
      {sweep > 1 ? (
        <g>
          <path d={`M${x0} ${y0}A${R} ${R} 0 ${sweep > 180 ? 1 : 0} 0 ${x1} ${y1}`} fill="none" stroke={`url(#c${id})`} strokeWidth={22} strokeLinecap="round" />
          <polygon points={`${tx},${ty} ${h1x},${h1y} ${h2x},${h2y}`} fill={color} stroke={color} strokeWidth={8} strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
};
