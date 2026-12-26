// hook-duality-card — on-footage hook parts: headroom title line, one gain / loss metric card, a loss-vs-gain pair and a
// question badge. Dark glass so they read over any face or room.
import React from "react";
import { clamp01, colors } from "../theme";
import { LIFT, TONE, lit, type } from "./look";

const GLASS: React.CSSProperties = { background: "linear-gradient(160deg, rgba(38,48,43,0.90), rgba(12,18,15,0.93))", boxShadow: `inset 0 2px 0 rgba(255,255,255,0.14), inset 0 0 0 1.5px rgba(255,255,255,0.10), ${LIFT[3]}`, backdropFilter: "blur(18px)" };
const DOWN = "#FF6B63";

/** Title line in the open headroom (safe zone top: 180). */
export const HookHeadroomLockup: React.FC<{ seriesTitle: string; episodeTag: string; goldColor?: string; style?: React.CSSProperties }> = ({ seriesTitle, episodeTag, goldColor = colors.positive, style }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 180, display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 60, ...style }}>
    <div style={{ ...GLASS, display: "flex", alignItems: "center", gap: 16, padding: "13px 30px", borderRadius: 999 }}>
      <span style={{ width: 14, height: 14, borderRadius: 99, background: goldColor }} />
      <span style={{ ...type("body", 32, "#FFFFFF"), fontWeight: 700, lineHeight: 1.15 }}>{seriesTitle}</span>
      <span style={{ ...type("label", 32, "rgba(255,255,255,0.7)"), lineHeight: 1.15 }}>{episodeTag}</span>
    </div>
  </div>
);

const CandleIcon: React.FC<{ size: number; up: boolean }> = ({ size, up }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = up ? colors.positive : colors.negative;
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} /><stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0} /></linearGradient></defs>
      <path d="M11 2.5V33.5" stroke={c} strokeWidth={3} strokeLinecap="round" />
      {[c, `url(#${id})`].map((f, i) => <rect key={i} x={4} y={8.5} width={14} height={19} rx={3.6} fill={f} />)}
      <path d={up ? "M27 27V11M21.5 16.5L27 11L32.5 16.5" : "M27 10V26M21.5 20.5L27 26L32.5 20.5"} stroke={c} strokeWidth={3.8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
/** Falling red candle. */
export const RedCandleIcon: React.FC<{ size?: number }> = ({ size = 36 }) => <CandleIcon size={size} up={false} />;
/** Rising green candle. */
export const GreenCandleIcon: React.FC<{ size?: number }> = ({ size = 36 }) => <CandleIcon size={size} up />;

/** One metric on dark glass (red loss or green gain). */
export const HookMetricCard: React.FC<{ type: "positive" | "negative"; label: string; metric: string; style?: React.CSSProperties }> = ({ type: kind, label, metric, style }) => (
  <div style={{ ...GLASS, display: "inline-flex", alignItems: "center", gap: 26, padding: "26px 42px 26px 32px", borderRadius: 36, ...style }}>
    {kind === "positive" ? <GreenCandleIcon size={78} /> : <RedCandleIcon size={78} />}
    <div>
      <div style={type("label", 34, "rgba(255,255,255,0.78)")}>{label}</div>
      <div style={{ ...type("number", 76, kind === "positive" ? colors.positive : DOWN), marginTop: 4, whiteSpace: "nowrap" }}>{metric}</div>
    </div>
  </div>
);

/** Two opposite results side by side (−18% against +25%). */
export const HookDivergenceSplit: React.FC<{ leftLabel: string; leftMetric: string; rightLabel: string; rightMetric: string; vsText?: string; style?: React.CSSProperties }> = ({ leftLabel, leftMetric, rightLabel, rightMetric, vsText = "vs", style }) => (
  <div style={{ display: "flex", alignItems: "stretch", ...style }}>
    {[{ l: leftLabel, m: leftMetric, up: false }, { l: rightLabel, m: rightMetric, up: true }].map((s, i) => (
      <React.Fragment key={i}>
        {i ? (
          <div style={{ alignSelf: "center", flex: "0 0 auto", width: 84, height: 84, margin: "0 -24px", zIndex: 2, borderRadius: 99, background: TONE.paper.bg, boxShadow: LIFT[2], display: "flex", alignItems: "center", justifyContent: "center", ...type("title", 34) }}>{vsText}</div>
        ) : null}
        <div style={{ ...GLASS, flex: 1, borderRadius: 36, padding: "28px 34px 30px", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center" }}>{s.up ? <GreenCandleIcon size={70} /> : <RedCandleIcon size={70} />}</div>
          <div style={{ ...type("label", 32, "rgba(255,255,255,0.78)"), marginTop: 12, whiteSpace: "nowrap" }}>{s.l}</div>
          <div style={{ ...type("number", 72, s.up ? colors.positive : DOWN), marginTop: 6, whiteSpace: "nowrap" }}>{s.m}</div>
        </div>
      </React.Fragment>
    ))}
  </div>
);

/** Question badge with a calm ring; `pulse` 0–1. */
export const HookQuestionPulseBadge: React.FC<{ pulse?: number; size?: number; goldColor?: string; style?: React.CSSProperties }> = ({ pulse = 0.5, size = 120, goldColor = colors.positive, style }) => {
  const k = clamp01(pulse);
  return (
    <div style={{ position: "relative", width: size, height: size, ...style }}>
      <div style={{ position: "absolute", inset: -size * 0.26 * k, borderRadius: "50%", background: goldColor, opacity: 0.32 * (1 - k * 0.7) }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: lit(goldColor), boxShadow: `inset 0 0 0 ${size * 0.05}px rgba(255,255,255,0.9), ${LIFT[2]}`, display: "flex", alignItems: "center", justifyContent: "center", ...type("display", size * 0.62), letterSpacing: 0 }}>?</div>
    </div>
  );
};
