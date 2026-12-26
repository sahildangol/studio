// people-grid — "1 in N" pictogram: a grid of neutral people that arrive row by row; every `every`-th one lights up in
// the highlight colour on its own cue while the rest step back.
import React from "react";
import { colors } from "../theme";
import { Bust } from "./LookKit";
import { settle, type } from "./look";
import { glide, ramp } from "./motion";

export const PeopleGrid: React.FC<{
  t: number;
  /** Icons per row and number of rows. */
  cols?: number;
  rows?: number;
  /** Icon width in px. */
  size?: number;
  gap?: number;
  /** Time the grid starts arriving (s); icons stagger by `stagger`. */
  at: number;
  stagger?: number;
  /** Highlight every N-th icon… */
  every?: number;
  /** …starting when (s); highlighted icons fill one after another. */
  markAt: number;
  color?: string;
  /** Optional big caption under the grid (e.g. "1 in 4"). */
  label?: string;
  sub?: string;
}> = ({ t, cols = 5, rows = 4, size = 120, gap = 28, at, stagger = 0.03, every = 4, markAt, color = colors.negative, label, sub }) => {
  const back = glide(t, markAt, markAt + 0.5);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const p = settle(t, at + i * stagger);
          const m = (i + 1) % every === 0 ? glide(t, markAt + Math.floor(i / every) * 0.12, markAt + Math.floor(i / every) * 0.12 + 0.3) : 0;
          return (
            <div key={i} style={{ position: "relative", opacity: ramp(t, at + i * stagger, 0.25), transform: `translateY(${(1 - p) * 20}px) scale(${1 + 0.08 * m})` }}>
              <div style={{ opacity: 1 - m }}><Bust size={size} tone="mute" fill="#B4C0B9" dim={0.35 * back} /></div>
              {m > 0 ? <div style={{ position: "absolute", inset: 0, opacity: m }}><Bust size={size} fill={color} /></div> : null}
            </div>
          );
        })}
      </div>
      {label ? <div style={{ ...type("display", 118), marginTop: 44, opacity: ramp(t, markAt, 0.4) }}>{label}</div> : null}
      {sub ? <div style={{ ...type("label", 38), marginTop: 14, opacity: ramp(t, markAt + 0.2, 0.4) }}>{sub}</div> : null}
    </div>
  );
};
