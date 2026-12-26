// balance-scale — a proper two-pan beam scale (brass pivot and pans, graphite column) with any item, label and footer on
// each side. Positive tilt drops the RIGHT pan. Drive `tilt` with keyframes on word onsets; items ride on their pans.
// `ScaleRig` is the bare drawing, for other boards (order-balance-board uses it).
import React from "react";
import { METAL, type } from "./look";

type Pan = { item: React.ReactNode; label: string; foot?: React.ReactNode };
export type RigGeo = { cx: number; beamY: number; arm: number; post: number; hang: number; panW: number };

/** Beam ends for a tilt in degrees. */
export const beamEnds = (g: RigGeo, tilt: number): { lx: number; ly: number; rx: number; ry: number } => {
  const a = (tilt * Math.PI) / 180;
  return { lx: g.cx - g.arm * Math.cos(a), ly: g.beamY - g.arm * Math.sin(a), rx: g.cx + g.arm * Math.cos(a), ry: g.beamY + g.arm * Math.sin(a) };
};

/** The scale itself, drawn in the parent's coordinates. */
export const ScaleRig: React.FC<RigGeo & { tilt: number; width: number; height: number }> = ({ tilt, width, height, ...g }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const { cx, beamY, arm, post, hang, panW } = g;
  const { lx, ly, rx, ry } = beamEnds(g, tilt);
  const foot = beamY + post;
  const k = arm / 330;
  const pan = (x: number, y: number): React.ReactNode => {
    const py = y + hang;
    const w = panW / 2;
    return (
      <g key={x}>
        <path d={`M${x} ${y + 8}L${x - w + 14} ${py}M${x} ${y + 8}L${x + w - 14} ${py}`} stroke="#7C8A83" strokeWidth={4 * k} strokeLinecap="round" />
        <circle cx={x} cy={y + 4} r={11 * k} fill="none" stroke={`url(#b${id})`} strokeWidth={6 * k} />
        <ellipse cx={x} cy={py + 40 * k} rx={w * 0.7} ry={10 * k} fill="#0B1512" opacity={0.1} />
        <path d={`M${x - w} ${py}H${x + w}Q${x + w * 0.72} ${py + 36 * k} ${x} ${py + 38 * k}Q${x - w * 0.72} ${py + 36 * k} ${x - w} ${py}Z`} fill={`url(#b${id})`} />
        <rect x={x - w - 6} y={py - 6 * k} width={panW + 12} height={12 * k} rx={6 * k} fill={`url(#b${id})`} />
        <rect x={x - w + 8} y={py - 4 * k} width={panW * 0.5} height={3.4 * k} rx={2} fill="#FFFFFF" opacity={0.65} />
      </g>
    );
  };
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={width} height={height}>
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="0.4">{METAL.gold.slice(0, 4).concat(METAL.gold[2] as never).map((c, i) => <stop key={i} offset={[0, 0.25, 0.6, 0.9, 1][i]} stopColor={c} />)}</linearGradient>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="0">{METAL.graphite.map((c, i) => <stop key={i} offset={i / 4} stopColor={c} />)}</linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2="0" y2="1">{METAL.graphite.map((c, i) => <stop key={i} offset={i / 4} stopColor={c} />)}</linearGradient>
      </defs>
      <ellipse cx={cx} cy={foot + 30 * k} rx={190 * k} ry={16 * k} fill="#0B1512" opacity={0.16} />
      <path d={`M${cx - 11 * k} ${beamY}H${cx + 11 * k}L${cx + 17 * k} ${foot - 22 * k}H${cx - 17 * k}Z`} fill={`url(#g${id})`} />
      <path d={`M${cx - 60 * k} ${foot - 4 * k}Q${cx - 22 * k} ${foot - 12 * k} ${cx - 17 * k} ${foot - 46 * k}H${cx + 17 * k}Q${cx + 22 * k} ${foot - 12 * k} ${cx + 60 * k} ${foot - 4 * k}Z`} fill={`url(#g${id})`} />
      <rect x={cx - 165 * k} y={foot - 6 * k} width={330 * k} height={34 * k} rx={14 * k} fill={`url(#h${id})`} />
      <rect x={cx - 150 * k} y={foot - 2 * k} width={300 * k} height={4 * k} rx={2} fill="#FFFFFF" opacity={0.28} />
      <g transform={`rotate(${tilt} ${cx} ${beamY})`}>
        <path d={`M${cx - arm} ${beamY - 5 * k}Q${cx - arm * 0.5} ${beamY - 12 * k} ${cx} ${beamY - 20 * k}Q${cx + arm * 0.5} ${beamY - 12 * k} ${cx + arm} ${beamY - 5 * k}V${beamY + 5 * k}Q${cx + arm * 0.5} ${beamY + 8 * k} ${cx} ${beamY + 14 * k}Q${cx - arm * 0.5} ${beamY + 8 * k} ${cx - arm} ${beamY + 5 * k}Z`} fill={`url(#h${id})`} />
        <rect x={cx - 3.5 * k} y={beamY - 80 * k} width={7 * k} height={70 * k} rx={3 * k} fill={METAL.graphite[1]} />
        <path d={`M${cx} ${beamY - 92 * k}l${11 * k} ${24 * k}h${-22 * k}Z`} fill={METAL.gold[2]} />
      </g>
      {pan(lx, ly)}
      {pan(rx, ry)}
      <circle cx={cx} cy={beamY} r={27 * k} fill={`url(#b${id})`} />
      <circle cx={cx} cy={beamY} r={18 * k} fill="none" stroke={METAL.gold[3]} strokeOpacity={0.6} strokeWidth={2.5} />
      <circle cx={cx - 7 * k} cy={beamY - 8 * k} r={5 * k} fill="#FFFFFF" opacity={0.8} />
    </svg>
  );
};

export const BalanceScale: React.FC<{
  /** Beam angle in degrees; + tips right pan down. */
  tilt: number;
  left: Pan;
  right: Pan;
  cx?: number;
  beamY?: number;
  arm?: number;
  /** Post height below the pivot. */
  post?: number;
  /** Chain length from beam to pan. */
  hang?: number;
  panW?: number;
  opacity?: number;
}> = ({ tilt, left, right, cx = 540, beamY = 640, arm = 300, post = 620, hang = 270, panW = 300, opacity = 1 }) => {
  const g: RigGeo = { cx, beamY, arm, post, hang, panW };
  const e = beamEnds(g, tilt);
  const side = (x: number, y: number, p: Pan): React.ReactNode => (
    <div style={{ position: "absolute", left: x - panW / 2 - 40, top: y + hang, width: panW + 80 }}>
      <div style={{ position: "absolute", bottom: "100%", left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-end" }}>{p.item}</div>
      <div style={{ marginTop: 56, textAlign: "center", ...type("title", 46) }}>{p.label}</div>
      {p.foot ? <div style={{ marginTop: 12, display: "flex", justifyContent: "center" }}>{p.foot}</div> : null}
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <ScaleRig {...g} tilt={tilt} width={1080} height={1920} />
      {side(e.lx, e.ly, left)}
      {side(e.rx, e.ry, right)}
    </div>
  );
};
