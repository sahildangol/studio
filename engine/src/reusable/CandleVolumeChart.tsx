// candle-volume-chart — OHLC candlestick chart stacked over an aligned volume histogram on paper.
// Supports partial-candle open-to-close reveal, horizontal price levels, average-volume baseline,
// per-bar colour overrides and gold volume highlights. Story-independent; all motion via props.
import React from "react";
import { clamp01, colors, font, mixHex, rgba } from "../theme";
import { EDGE, EDGE_TONE, LIFT, inkOf, lit, type } from "./look";
import { GOLD_KEY, GREEN, RED } from "./PaperKit";
import { HALO } from "./PriceLevelChart";

export type CandleBar = {
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
};

export type ChartLevel = {
  v: number;
  color: string;
  p: number;
  label?: string;
  tag?: string;
  dashed?: boolean;
  glow?: number;
  labelBelow?: boolean;
  labelSize?: number;
};

export type AvgVolSpec = {
  v: number;
  p: number;
  label?: string;
  color?: string;
};

export type VolumeHighlight = {
  i: number;
  color?: string;
  glow?: number;
};

export type CandleVolumeChartProps = {
  candles: CandleBar[];
  x: number;
  y: number;
  w: number;
  h: number;
  volH: number;
  volGap?: number;
  min: number;
  max: number;
  vmax: number;
  /** Float candle count (e.g. 6.5 draws 6 full candles and the 7th halfway from open to close). */
  reveal: number;
  /** Optional independent float reveal count for volume bars; defaults to `reveal`. */
  volReveal?: number;
  levels?: ChartLevel[];
  avgVol?: AvgVolSpec;
  barColor?: (string | undefined)[] | Record<number, string> | ((index: number, candle: CandleBar) => string | undefined);
  highlight?: VolumeHighlight[];
  grid?: number;
  gridFormat?: (v: number) => string;
  volLabel?: string;
  opacity?: number;
};

const resolveBarColor = (
  barColor: CandleVolumeChartProps["barColor"],
  index: number,
  candle: CandleBar,
): string | undefined => {
  if (!barColor) return undefined;
  if (typeof barColor === "function") return barColor(index, candle);
  return barColor[index];
};

export const CandleVolumeChart: React.FC<CandleVolumeChartProps> = ({
  candles,
  x,
  y,
  w,
  h,
  volH,
  volGap = 52,
  min,
  max,
  vmax,
  reveal,
  volReveal,
  levels = [],
  avgVol,
  barColor,
  highlight = [],
  grid,
  gridFormat = (v) => v.toLocaleString("en-US"),
  volLabel = "Volume",
  opacity = 1,
}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const n = Math.max(1, candles.length);
  const slotW = w / n;
  const bodyW = Math.min(48, slotW * 0.62);
  const barW = Math.min(50, slotW * 0.64);
  const wickW = Math.max(4, Math.min(8, bodyW * 0.16));
  const volTop = y + h + volGap;
  const volBottom = volTop + volH;

  const Y = (v: number) => y + h - ((v - min) / (max - min)) * h;
  const VY = (v: number) => volBottom - Math.min(1, Math.max(0, v / vmax)) * volH;
  const CX = (i: number) => x + (i + 0.5) * slotW;

  const gridVals: number[] = [];
  if (grid) for (let v = Math.ceil(min / grid) * grid; v <= max; v += grid) gridVals.push(v);

  const vCount = volReveal ?? reveal;

  return (
    <div style={{ position: "absolute", inset: 0, opacity, pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <defs>
          <filter id={`${id}g`} x="-30%" y="-200%" width="160%" height="500%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter id={`${id}bg`} x="-50%" y="-30%" width="200%" height="160%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          {([["u", GREEN], ["d", RED]] as const).map(([k, c]) => (
            <linearGradient key={k} id={`${id}${k}`} x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stopColor={mixHex(c, "#FFFFFF", 0.3)} /><stop offset="0.5" stopColor={c} /><stop offset="1" stopColor={mixHex(c, "#000000", 0.14)} /></linearGradient>
          ))}
        </defs>

        {/* Price grid */}
        {gridVals.map((v) => (
          <g key={v}>
            <line x1={x} x2={x + w} y1={Y(v)} y2={Y(v)} stroke={rgba(colors.ink, 0.08)} strokeWidth={2} />
            <text x={x - 14} y={Y(v) + 10} textAnchor="end" fontFamily={font} fontWeight={600} fontSize={30} fill={colors.muted}>
              {gridFormat(v)}
            </text>
          </g>
        ))}

        {/* Horizontal levels */}
        {levels.map((L, i) => {
          const p = clamp01(L.p);
          if (p <= 0) return null;
          const ly = Y(L.v);
          const x2 = x + w * p;
          const g = clamp01(L.glow ?? 0);
          return (
            <g key={i}>
              {g > 0 ? <line x1={x} x2={x2} y1={ly} y2={ly} stroke={L.color} strokeWidth={22} opacity={0.35 * g} filter={`url(#${id}g)`} /> : null}
              <line
                x1={x}
                x2={x2}
                y1={ly}
                y2={ly}
                stroke={L.color}
                strokeWidth={5 + 2.5 * g}
                strokeLinecap="round"
                strokeDasharray={L.dashed ? "18 12" : undefined}
              />
            </g>
          );
        })}

        {/* Price baseline */}
        <line x1={x} x2={x + w} y1={y + h} y2={y + h} stroke="rgba(23,33,28,0.22)" strokeWidth={2.5} />

        {/* Candles */}
        {candles.map((c0, i) => {
          const frac = clamp01(reveal - i);
          if (frac <= 0) return null;
          const curC = frac >= 1 ? c0.c : c0.o + (c0.c - c0.o) * frac;
          const fullTop = Math.max(c0.o, c0.c);
          const fullBot = Math.min(c0.o, c0.c);
          const curTop = Math.max(c0.o, curC);
          const curBot = Math.min(c0.o, curC);
          const curH = frac >= 1 ? c0.h : curTop + (c0.h - fullTop) * frac;
          const curL = frac >= 1 ? c0.l : curBot - (fullBot - c0.l) * frac;
          const isUp = curC >= c0.o;
          const fill = isUp ? GREEN : RED;
          const cx = CX(i);
          const yHigh = Y(curH);
          const yLow = Y(curL);
          const yTop = Y(curTop);
          const yBot = Y(curBot);
          const bodyH = Math.max(4, yBot - yTop);
          const bodyY = yBot - yTop < 4 ? (yTop + yBot) / 2 - 2 : yTop;

          return (
            <g key={`c-${i}`} opacity={clamp01(frac * 4)}>
              <line x1={cx} x2={cx} y1={yHigh} y2={yLow} stroke={fill} strokeWidth={wickW} strokeLinecap="round" />
              <rect x={cx - bodyW / 2} y={bodyY + 6} width={bodyW} height={bodyH} rx={Math.min(bodyW * 0.2, bodyH / 2)} fill="#0B1512" opacity={0.1} />
              <rect x={cx - bodyW / 2} y={bodyY} width={bodyW} height={bodyH} rx={Math.min(bodyW * 0.2, bodyH / 2)} fill={`url(#${id}${isUp ? "u" : "d"})`} />
            </g>
          );
        })}

        {/* Volume pane baseline */}
        <line x1={x} x2={x + w} y1={volBottom} y2={volBottom} stroke="rgba(23,33,28,0.22)" strokeWidth={2.5} />

        {/* Volume bars */}
        {candles.map((c0, i) => {
          const frac = clamp01(vCount - i);
          if (frac <= 0) return null;
          const cx = CX(i);
          const fullTop = VY(c0.v);
          const fullH = Math.max(0, volBottom - fullTop);
          const curH = Math.max(2, fullH * frac);
          const curY = volBottom - curH;
          const isUp = c0.c >= c0.o;
          const hi = highlight.find((item) => item.i === i);
          const hiOn = Boolean(hi && (hi.glow ?? 1) > 0);
          const hiGlow = hi ? clamp01(hi.glow ?? 1) : 0;
          const override = resolveBarColor(barColor, i, c0);
          const fill = hiOn ? (hi?.color ?? GOLD_KEY) : (override ?? (isUp ? GREEN : RED));
          const rx = Math.min(barW * 0.2, curH / 2);

          return (
            <g key={`v-${i}`} opacity={clamp01(frac * 3.5)}>
              {hiOn && hiGlow > 0 ? (
                <rect
                  x={cx - barW / 2 - 4}
                  y={curY - 4}
                  width={barW + 8}
                  height={curH + 6}
                  rx={rx + 2}
                  fill={hi?.color ?? GOLD_KEY}
                  opacity={0.45 * hiGlow}
                  filter={`url(#${id}bg)`}
                />
              ) : null}
              <rect
                x={cx - barW / 2}
                y={curY}
                width={barW}
                height={curH}
                rx={rx}
                fill={fill}
                fillOpacity={hiOn ? 1 : 0.5}
              />
            </g>
          );
        })}

        {/* Average volume dashed line */}
        {avgVol && avgVol.p > 0 ? (
          <line
            x1={x}
            x2={x + w * clamp01(avgVol.p)}
            y1={VY(avgVol.v)}
            y2={VY(avgVol.v)}
            stroke={avgVol.color ?? colors.ink}
            strokeOpacity={0.58}
            strokeWidth={3}
            strokeDasharray="12 10"
            strokeLinecap="round"
          />
        ) : null}
      </svg>

      {/* Level labels and right-edge tags */}
      {levels.map((L, i) => {
        const p = clamp01(L.p);
        if (p <= 0) return null;
        const ly = Y(L.v);
        const a = clamp01(p * 1.6 - 0.6);
        const lSize = L.labelSize ?? 36;
        return (
          <React.Fragment key={i}>
            {L.label ? (
              <div
                style={{
                  position: "absolute",
                  left: x + 6,
                  top: ly + (L.labelBelow ? 14 : -16 - lSize * 1.08),
                  ...type("title", lSize, inkOf(L.color)),
                  textShadow: HALO,
                  opacity: a,
                  whiteSpace: "nowrap",
                }}
              >
                {L.label}
              </div>
            ) : null}
            {L.tag ? (
              <div
                style={{
                  position: "absolute",
                  left: x + w + 12,
                  top: ly,
                  transform: "translateY(-50%)",
                  padding: "8px 16px",
                  borderRadius: 16,
                  background: lit(L.color),
                  boxShadow: `${EDGE_TONE}, ${LIFT[1]}`,
                  ...type("body", 30, "#FFFFFF"),
                  fontWeight: 700,
                  lineHeight: 1.15,
                  opacity: a,
                  whiteSpace: "nowrap",
                }}
              >
                {L.tag}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}

      {/* Volume pane eyebrow */}
      {volLabel ? (
        <div
          style={{
            position: "absolute",
            left: x,
            top: volTop - 40,
            ...type("label", 30),
          }}
        >
          {volLabel}
        </div>
      ) : null}

      {/* Average volume pill label */}
      {avgVol && avgVol.label && avgVol.p > 0 ? (
        <div
          style={{
            position: "absolute",
            left: x + 8,
            top: VY(avgVol.v) - 60,
            padding: "7px 16px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.95)",
            boxShadow: `${EDGE}, ${LIFT[1]}`,
            ...type("body", 30, inkOf(avgVol.color ?? colors.ink)),
            lineHeight: 1.15,
            opacity: clamp01(avgVol.p * 1.6 - 0.5),
            whiteSpace: "nowrap",
          }}
        >
          {avgVol.label}
        </div>
      ) : null}
    </div>
  );
};
