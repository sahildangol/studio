// gold primitives — bars, stacks, cash and small flow nodes for price-day scenes, drawn with the engine's look-kit
// materials (cast gold, banded notes). `shine` 0–1 moves the glint across the bar.
import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, rgba } from "../../../../../engine/src/theme";
import { GoldIngot, NoteStack, Surface } from "../../../../../engine/src/reusable/LookKit";
import { METAL, TONE, inkOf, type } from "../../../../../engine/src/reusable/look";

/** Stamped gold plate (front view) filling w × h; for a bar in perspective use look-kit GoldIngot. */
export const GoldBar: React.FC<{ w?: number; h?: number; label?: string; shine?: number; style?: React.CSSProperties }> = ({ w = 220, h = 82, label = "", shine = 0, style }) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: h * 0.17,
      background: `linear-gradient(172deg, ${METAL.gold[0]} 0%, ${METAL.gold[1]} 26%, #EDBE44 54%, ${METAL.gold[2]} 78%, #B8841C 100%)`,
      boxShadow: `inset 0 2px 1px rgba(255,255,255,0.8), inset 0 -${h * 0.05}px ${h * 0.05}px rgba(110,74,6,0.35), 0 ${h * 0.05}px ${h * 0.08}px rgba(60,40,0,0.18), 0 ${h * 0.24}px ${h * 0.36}px -${h * 0.1}px rgba(60,40,0,0.38)`,
      position: "relative",
      overflow: "hidden",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      ...type("title", h * 0.34, METAL.gold[4]),
      textShadow: "0 1.5px 0 rgba(255,246,207,0.8)",
      ...style,
    }}
  >
    <div style={{ position: "absolute", inset: h * 0.11, borderRadius: h * 0.1, boxShadow: "inset 0 1.5px 2px rgba(110,74,6,0.4), 0 1.5px 0 rgba(255,246,207,0.7)" }} />
    <div style={{ position: "absolute", top: -h, bottom: -h, left: `${shine * 170 - 45}%`, width: w * 0.2, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)", transform: "rotate(20deg)" }} />
    <span style={{ position: "relative" }}>{label}</span>
  </div>
);

/** Pyramid of cast bars: `rows` high, one bar fewer per row up. */
export const GoldStack: React.FC<{ rows?: number; scale?: number; style?: React.CSSProperties }> = ({ rows = 3, scale = 1, style }) => {
  const f = useCurrentFrame();
  const w = 250;
  const rowH = w * 0.36;
  const H = rowH * (rows - 1) + w * 0.5;
  return (
    <div style={{ position: "relative", width: rows * (w - 26) + 26, height: H, transform: `scale(${scale})`, ...style }}>
      <div style={{ position: "absolute", left: 10, right: 10, bottom: -6, height: 34, borderRadius: "50%", background: "rgba(60,40,0,0.32)", filter: "blur(12px)" }} />
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: rows - r }, (__, i) => (
          <GoldIngot key={`${r}${i}`} w={w} shadow={false} shine={(((f + r * 24 + i * 14) % 120) / 120) * 1.4 - 0.2} style={{ position: "absolute", left: ((w - 26) / 2) * r + i * (w - 26), bottom: r * rowH }} />
        )),
      )}
    </div>
  );
};

/** Banded notes, sized by height. */
export const CashStack: React.FC<{ h?: number; opacity?: number; glyph?: string }> = ({ h = 150, opacity = 1, glyph = "Rs" }) => (
  <div style={{ height: h, opacity, display: "flex", alignItems: "flex-end" }}>
    <NoteStack n={4} size={h * 1.01} glyph={glyph} />
  </div>
);

/** Small labelled node (an institution or person) for a flow. */
export const BankNode: React.FC<{ label: string; sub?: string; w?: number; accent?: string }> = ({ label, sub, w = 220, accent = colors.ink }) => (
  <Surface w={w} r={30} pad="28px 18px" style={{ textAlign: "center" }}>
    <div style={type("title", 40, inkOf(accent))}>{label}</div>
    {sub ? <div style={{ ...type("label", 30), marginTop: 6 }}>{sub}</div> : null}
  </Surface>
);

/** Arrow between two nodes; draws on with `p`. */
export const FlowArrow: React.FC<{ w?: number; color?: string; p?: number; label?: string; reverse?: boolean; dashed?: boolean }> = ({ w = 160, color = TONE.lime.line, p = 1, label, reverse = false, dashed = false }) => {
  const c = inkOf(color);
  const x = 8 + (w - 30) * p;
  return (
    <div style={{ width: w, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(1, p * 3) }}>
      {label ? <div style={{ ...type("body", 32, c), marginBottom: 4, whiteSpace: "nowrap", opacity: p }}>{label}</div> : null}
      <svg width={w} height={44} viewBox={`0 0 ${w} 44`} style={{ overflow: "visible", transform: reverse ? "scaleX(-1)" : undefined }}>
        <line x1={8} y1={22} x2={x - 6} y2={22} stroke={dashed ? rgba(colors.ink, 0.3) : c} strokeWidth={9} strokeLinecap="round" strokeDasharray={dashed ? "14 16" : undefined} />
        <path d={`M${x + 14} 22L${x - 8} 8V36Z`} fill={c} stroke={c} strokeWidth={6} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
