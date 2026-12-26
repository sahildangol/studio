// candlestick-board — teaching card for a candle pattern: title, a short run of candles that grow in one by one,
// optional trendline and volume. For real prices use candle-volume-chart; for one big candle, live-candle-stage.
import React from "react";
import { clamp01, colors, mixHex, rgba } from "../theme";
import { Surface, Tag } from "./LookKit";
import { lit, type } from "./look";

export type CandleData = {
  up: boolean;
  bodyH: number;
  wickTop: number;
  wickBot: number;
  label?: string;
  volume?: number;
};

export type CandlestickBoardProps = {
  badge?: string;
  title?: string;
  subtitle?: string;
  candles: CandleData[];
  showTrendline?: boolean;
  trendAngle?: number;
  trendlineColor?: string;
  showVolume?: boolean;
  reveal?: number;
  style?: React.CSSProperties;
};

const UP = colors.captionGreenOnPaper;

export const CandlestickBoard: React.FC<CandlestickBoardProps> = ({ badge = "", title = "", subtitle = "", candles, showTrendline = true, trendAngle = -4, trendlineColor = colors.ink, showVolume = true, reveal = 1.0, style }) => {
  const labels = candles.some((c) => c.label);
  return (
    <Surface lift={3} r={60} pad="48px 48px 44px" style={{ width: "100%", maxWidth: 940, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, ...style }}>
      {badge ? <Tag tone="tint" size={32} lift={0}>{badge}</Tag> : null}
      {title ? <div style={{ ...type("title", 56), textAlign: "center" }}>{title}</div> : null}
      {subtitle ? <div style={{ ...type("label", 34), textAlign: "center" }}>{subtitle}</div> : null}
      <div style={{ position: "relative", width: "100%", height: 380, marginTop: 20, display: "flex", justifyContent: "space-around", alignItems: "flex-end", paddingBottom: 26, boxSizing: "border-box", borderBottom: `3px solid ${rgba(colors.ink, 0.12)}` }}>
        {[0.25, 0.5, 0.75].map((k) => <div key={k} style={{ position: "absolute", left: 0, right: 0, bottom: `${k * 100}%`, height: 2, background: rgba(colors.ink, 0.06) }} />)}
        {showTrendline ? (
          <div style={{ position: "absolute", left: 20, right: 20, bottom: 96, height: 7, transform: `rotate(${trendAngle}deg)` }}>
            <div style={{ width: `${clamp01(reveal * 1.4 - 0.4) * 100}%`, height: "100%", borderRadius: 9, background: trendlineColor, opacity: 0.8 }} />
          </div>
        ) : null}
        {candles.map((c, i) => {
          const p = clamp01((reveal - (i / candles.length) * 0.6) / 0.4);
          const col = c.up ? UP : colors.negative;
          const wick = (h: number): React.ReactNode => <div style={{ width: 7, height: h * 1.4 * p, background: mixHex(col, "#000000", 0.12), borderRadius: 9 }} />;
          return (
            <div key={i} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", width: 60, opacity: clamp01(p * 3) }}>
              {wick(c.wickTop)}
              <div style={{ width: 50, height: Math.max(6, c.bodyH * 1.4 * p), background: lit(col), borderRadius: 10, boxShadow: "inset 0 2px 0 rgba(255,255,255,0.35), 0 10px 18px -8px rgba(11,21,18,0.4)" }} />
              {wick(c.wickBot)}
            </div>
          );
        })}
      </div>
      {showVolume ? (
        <div style={{ width: "100%", height: 120, display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
          {candles.map((c, i) => (
            <div key={i} style={{ width: 50, height: (c.volume ?? c.bodyH * 0.4 + 14) * 1.5 * clamp01((reveal - (i / candles.length) * 0.6) / 0.4), background: mixHex("#FFFFFF", c.up ? UP : colors.negative, 0.42), borderRadius: "10px 10px 0 0" }} />
          ))}
        </div>
      ) : null}
      {labels ? <div style={{ width: "100%", display: "flex", justifyContent: "space-around" }}>{candles.map((c, i) => <div key={i} style={{ width: 90, textAlign: "center", ...type("label", 30) }}>{c.label}</div>)}</div> : null}
    </Surface>
  );
};
