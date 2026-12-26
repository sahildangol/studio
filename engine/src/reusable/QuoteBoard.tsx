// quote-board — dark data surface (DarkBoard) and a live quote on it: label, timestamp, one big tabular value, trend line.
import React from "react";
import { colors } from "../theme";
import { EDGE_TONE, LIFT, RADIUS, TONE, type } from "./look";

/** Dark surface used for live data: quotes, rates, counters. */
export const DarkBoard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "relative", borderRadius: RADIUS.l, background: TONE.ink.bg, color: "#FFFFFF", boxShadow: `${EDGE_TONE.replace("0.45", "0.16")}, ${LIFT[3]}`, ...style }}>{children}</div>
);

export type QuoteBoardSpark = {
  /** 0..1 draw-on progress. */
  progress: number;
  positive?: boolean;
  width?: number;
  height?: number;
};

/**
 * Quote board: a labelled dark panel with one large tabular value, an optional
 * timestamp, footer and trend line. All copy is passed in; the value stays a
 * single line so it can never reflow mid-count.
 */
export const QuoteBoard: React.FC<{
  label: string;
  timestamp?: string;
  /** Pre-formatted value, e.g. "$5,591.61" or "Rs 3,39,300". */
  value?: React.ReactNode;
  /** Shown until `reveal` crosses zero. */
  placeholder?: React.ReactNode;
  footer?: string;
  /** 0..1 — gates the value and the timestamp. */
  reveal?: number;
  spark?: QuoteBoardSpark | null;
  valueSize?: number;
  padding?: string;
  style?: React.CSSProperties;
}> = ({ label, timestamp, value, placeholder, footer, reveal = 1, spark = null, valueSize = 104, padding = "40px 48px 42px", style }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const line = spark?.positive === false ? "#FF6B63" : colors.positive;
  const curve = "M4 50C28 48 44 42 66 36C90 28 110 24 130 15C146 8 158 9 168 6";
  return (
    <DarkBoard style={{ padding, ...style }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 20 }}>
        <div style={type("body", 36, "rgba(255,255,255,0.86)")}>{label}</div>
        {timestamp ? <div style={{ ...type("label", 30, "rgba(255,255,255,0.6)"), opacity: reveal, whiteSpace: "nowrap" }}>{timestamp}</div> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, marginTop: 20, minHeight: valueSize * 1.08 }}>
        {reveal > 0.001 && value ? (
          <div style={{ ...type("number", valueSize, "#FFFFFF"), whiteSpace: "nowrap", opacity: Math.min(1, reveal * 2), transform: `translateY(${(1 - reveal) * 14}px)` }}>{value}</div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", minHeight: valueSize }}>{placeholder}</div>
        )}
        {spark ? (
          <svg width={spark.width ?? 230} height={spark.height ?? 92} viewBox="0 0 176 60" style={{ flexShrink: 0, overflow: "visible" }}>
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={line} stopOpacity={0.4} /><stop offset="1" stopColor={line} stopOpacity={0} /></linearGradient>
              <clipPath id={`c${id}`}><rect x={-6} y={-20} width={6 + 174 * spark.progress} height={100} /></clipPath>
            </defs>
            <g transform={spark.positive === false ? "matrix(1 0 0 -1 0 58)" : undefined}>
              <g clipPath={`url(#c${id})`}>
                <path d={`${curve}V${spark.positive === false ? 0 : 60}H4Z`} fill={`url(#${id})`} opacity={spark.positive === false ? 0 : 1} />
                <path d={curve} fill="none" stroke={line} strokeWidth={5} strokeLinecap="round" />
              </g>
              <circle cx={168} cy={6} r={12} fill={line} opacity={spark.progress > 0.94 ? 0.25 : 0} />
              <circle cx={168} cy={6} r={6} fill="#FFFFFF" stroke={line} strokeWidth={3.5} opacity={spark.progress > 0.94 ? 1 : 0} />
            </g>
          </svg>
        ) : null}
      </div>
      {footer ? <div style={{ ...type("label", 32, "rgba(255,255,255,0.62)"), marginTop: 22 }}>{footer}</div> : null}
    </DarkBoard>
  );
};
