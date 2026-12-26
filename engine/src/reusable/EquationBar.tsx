// equation-bar — a formula as a dock of factor tiles (A × B × C) on one paper card; the spoken factor lights up.
import React from "react";
import { colors, mixHex } from "../theme";
import { SAFE } from "./layout";
import { EDGE, LIFT, RADIUS, TONE, fitSize, inkOf, type } from "./look";

export interface EquationFactor {
  label: string;
  short?: string;
  unit?: string;
  color?: string;
  tint?: string;
}

export interface EquationBarProps {
  factors: EquationFactor[];
  active?: number[];
  /** 0–1 light per factor, for a smooth change (e.g. `glide(t, 1, 1.25)`); overrides `active`. */
  levels?: number[];
  operator?: string;
  title?: string;
  resultLabel?: string;
  /** Kept for older scenes: a very small drift (px) of the tiles. */
  jitter?: number;
  t?: number;
  style?: React.CSSProperties;
}

export const EquationBar: React.FC<EquationBarProps> = ({ factors, active = [], levels, operator = "×", title = "Hisab", resultLabel = "Jamma", jitter = 0, t = 0, style }) => {
  const tileW = (1080 - 2 * SAFE.marginX - 72 - (factors.length - 1) * 56) / Math.max(1, factors.length);
  return (
    <div style={{ position: "absolute", left: SAFE.marginX, right: SAFE.marginX, top: 312, borderRadius: RADIUS.l, background: TONE.paper.bg, boxShadow: `${EDGE}, ${LIFT[2]}`, padding: "30px 36px 36px", ...style }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 24 }}>
        <span style={{ ...type("label", 32, colors.label), fontWeight: 700 }}>{title}</span>
        <span style={type("label", 32)}>{resultLabel}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center" }}>
        {factors.map((f, i) => {
          const on = levels ? (levels[i] ?? 0) : active.includes(i) ? 1 : 0;
          const c = f.color || colors.positive;
          const name = f.short || f.label;
          const drift = jitter ? Math.sin(t * 2.4 + i * 1.7) * Math.min(3, jitter) : 0;
          return (
            <React.Fragment key={f.label + i}>
              <div style={{ flex: "1 1 0", minWidth: 0, height: 132, borderRadius: RADIUS.m, position: "relative", background: TONE.mute.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, transform: `translateY(${drift - 4 * on}px)` }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS.m, background: f.tint ?? (/^#/.test(c) ? mixHex("#FFFFFF", c, 0.22) : TONE.tint.bg), boxShadow: `inset 0 0 0 4px ${inkOf(c)}, ${LIFT[1]}`, opacity: on }} />
                <span style={{ position: "relative", ...type("title", fitSize(name, tileW - 20, 42), mixHex(colors.muted, colors.ink, on)), whiteSpace: "nowrap" }}>{name}</span>
                {f.unit ? <span style={{ position: "relative", ...type("label", 30, mixHex(colors.muted, colors.ink, 0.6 * on)), whiteSpace: "nowrap" }}>{f.unit}</span> : null}
              </div>
              {i < factors.length - 1 ? <span style={{ width: 56, textAlign: "center", ...type("title", 46, colors.muted) }}>{operator}</span> : null}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
