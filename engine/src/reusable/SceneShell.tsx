import React from "react";
import { AbsoluteFill } from "remotion";
import { brand, colors, font, fontHeading } from "../theme";

/** Paper canvas with the 60px editorial grid (no frame line: user, 13 Dec). Clean paper by default
 *  (brand rule); `wash` adds the legacy green/gold radial tint. */
export const PaperScene: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  wash?: boolean;
}> = ({ children, style, wash = false }) => (
  <AbsoluteFill style={{ backgroundColor: colors.paper, color: colors.ink, fontFamily: font, overflow: "hidden", ...style }}>
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: wash ? "block" : "none",
        background: `radial-gradient(circle at 84% 14%, ${colors.greenTint}, transparent 48%), radial-gradient(circle at 16% 86%, ${colors.goldTint}, transparent 46%), radial-gradient(circle at 50% 50%, rgba(255,255,255,0.7), transparent 60%)`,
      }}
    />
    {/* light pool from the top left, so paper has depth instead of one flat tone */}
    <div style={{ position: "absolute", inset: 0, display: brand.isDark ? "none" : "block", background: "radial-gradient(ellipse 90% 55% at 34% 24%, rgba(255,255,255,0.95), rgba(255,255,255,0) 72%), radial-gradient(ellipse 120% 60% at 62% 112%, rgba(16,61,50,0.055), rgba(16,61,50,0) 70%)" }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `linear-gradient(${colors.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${colors.gridLine} 1px, transparent 1px)`,
        backgroundSize: "60px 60px",
        maskImage: "radial-gradient(circle at 50% 45%, black 50%, transparent 92%)",
      }}
    />
    {children}
  </AbsoluteFill>
);

export const TopRail: React.FC<{ section: string; label?: string }> = ({ section, label = brand.name }) => (
  <div
    style={{
      position: "absolute",
      top: 190,
      left: 72,
      right: 72,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      fontFamily: font,
      fontSize: 30,
      fontWeight: 700,
      letterSpacing: 1.8,
      textTransform: "uppercase",
      color: colors.muted,
      zIndex: 50,
    }}
  >
    <span style={{ display: "flex", alignItems: "center", gap: 12, color: colors.ink }}>
      <span style={{ width: 14, height: 14, borderRadius: 99, backgroundColor: colors.positive, boxShadow: `0 0 16px ${colors.positive}` }} />
      {label}
    </span>
    <span style={{ color: colors.label }}>{section}</span>
  </div>
);

export const SceneHead: React.FC<{
  eyebrow: string;
  title: string;
  size?: number;
  top?: number;
  p?: number;
}> = ({ eyebrow, title, size = 66, top = 286, p = 1 }) => (
  <div style={{ position: "absolute", left: 72, right: 72, top, opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
    <div style={{ fontFamily: font, fontSize: 30, fontWeight: 700, letterSpacing: 2.2, textTransform: "uppercase", color: colors.label }}>
      {eyebrow}
    </div>
    <div style={{ fontFamily: fontHeading, fontSize: size, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2.2, whiteSpace: "pre-line", color: colors.ink, marginTop: 14 }}>
      {title}
    </div>
  </div>
);
