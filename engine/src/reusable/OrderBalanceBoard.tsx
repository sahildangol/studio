// order-balance-board — buy and sell orders on a beam scale: slips land on each pan on their cues, the beam levels when
// the flow balances, then the result shows. For auctions, matching engines, supply and demand. scale 1 = 940 × 860 px.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../theme";
import { ScaleRig, beamEnds, type RigGeo } from "./BalanceScale";
import { EDGE_TONE, LIFT, appear, lit, onColor, type } from "./look";
import { glide, ramp } from "./motion";

export type OrderSide = {
  /** Slip text, e.g. "BUY" or "SELL". */
  label: string;
  /** How many slips to stack; defaults to 2. */
  count?: number;
  /** Scene-local seconds when this side's slips start landing. */
  at: number;
  /** Slip and text colours. */
  color?: string;
  textColor?: string;
};

const W = 940;
const H = 860;
const RIG: RigGeo = { cx: W / 2, beamY: 130, arm: 290, post: 540, hang: 300, panW: 260 };

export const OrderBalanceBoard: React.FC<{
  buy: OrderSide;
  sell: OrderSide;
  /** Scene-local seconds when the beam levels out. */
  balancedAt: number;
  /** Scene-local seconds when the result label appears; defaults to balancedAt. */
  resultAt?: number;
  resultLabel?: string;
  caption?: string;
  /** Scene-local time override; defaults to the current sequence time. */
  time?: number;
  /** Scale the whole diagram. */
  scale?: number;
  /** Kept for older scenes; the scale is always brass and graphite. */
  accent?: string;
  ink?: string;
  style?: React.CSSProperties;
}> = ({ buy, sell, balancedAt, resultAt, resultLabel, caption, time, scale = 1, ink = colors.ink, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = time ?? frame / fps;
  const settleP = glide(t, balancedAt, balancedAt + 0.9);
  const swing = t > balancedAt ? Math.sin((t - balancedAt) * 5) * Math.exp(-(t - balancedAt) * 1.8) * 1.6 : 0;
  const tilt = (1 - settleP) * 8 + swing;
  const e = beamEnds(RIG, tilt);
  const res = resultAt ?? balancedAt;
  const slips = (s: OrderSide, x: number, y: number, base: string): React.ReactNode =>
    Array.from({ length: s.count ?? 2 }, (_, i) => {
      const fill = s.color ?? base;
      const w = 190 - i * 8;
      return (
        <div key={i} style={{ position: "absolute", left: x - w / 2, top: y + RIG.hang - 66 - i * 62, width: w, ...appear(t, s.at + i * 0.12, undefined, { rise: -60, from: 1 }) }}>
          <div style={{ height: 58, borderRadius: 15, background: lit(fill), boxShadow: `${EDGE_TONE}, ${LIFT[1]}`, display: "flex", alignItems: "center", justifyContent: "center", ...type("title", 32, s.textColor ?? onColor(fill)) }}>{s.label}</div>
        </div>
      );
    });
  return (
    <div style={{ width: W * scale, height: H * scale, ...style }}>
      <div style={{ position: "relative", width: W, height: H, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        <ScaleRig {...RIG} tilt={tilt} width={W} height={H} />
        {slips(buy, e.lx, e.ly, colors.positive)}
        {slips(sell, e.rx, e.ry, colors.negative)}
        {resultLabel ? <div style={{ position: "absolute", left: 0, right: 0, top: 738, textAlign: "center", ...type("title", 54, ink), opacity: ramp(t, res, 0.5) }}>{resultLabel}</div> : null}
        {caption ? <div style={{ position: "absolute", left: 0, right: 0, top: 808, textAlign: "center", ...type("label", 34), opacity: ramp(t, res + 0.15, 0.5) }}>{caption}</div> : null}
      </div>
    </div>
  );
};
