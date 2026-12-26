// ticker-table — rows of figures that slide in one by one from the bottom of a fixed window (prices per day, forecasts vs
// actuals). Status pill per row; one row can be lit and pulsed.
import React from "react";
import { colors, rgba } from "../theme";
import { type } from "./look";
import { glide } from "./motion";

export interface TickerColumn {
  key: string;
  label: string;
  width?: number | string;
  align?: "left" | "right" | "center";
}

export interface TickerRowStatus {
  label: string;
  color: string;
  tint: string;
  isHighlight?: boolean;
}

export interface TickerRowData {
  id: string;
  values: Record<string, string | number>;
  status?: TickerRowStatus;
}

export interface TickerTableProps {
  columns: TickerColumn[];
  rows: TickerRowData[];
  currentTime: number;
  startTime: number;
  rowStep?: number;
  rowHeight?: number;
  visibleCount?: number;
  pulseProgress?: number;
  highlightRowId?: string;
  style?: React.CSSProperties;
}

const HAIR = `1.5px solid ${rgba(colors.ink, 0.09)}`;
const cell = (c: TickerColumn): React.CSSProperties => ({
  width: c.width ?? "auto",
  flex: c.width ? undefined : 1,
  minWidth: 0,
  display: "flex",
  justifyContent: c.align === "right" ? "flex-end" : c.align === "center" ? "center" : "flex-start",
  whiteSpace: "nowrap",
});

export const TickerTable: React.FC<TickerTableProps> = ({ columns, rows, currentTime, startTime, rowStep = 0.28, rowHeight = 96, visibleCount = 6, pulseProgress = 0, highlightRowId, style }) => {
  const count = Math.max(0, Math.min(rows.length, Math.floor((currentTime - startTime) / rowStep) + 1));
  const size = Math.max(24, Math.min(42, rowHeight * 0.42));
  // the window scrolls smoothly as each row lands (older rows glide up, never jump)
  const landed = rows.reduce((s, _, i) => s + glide(currentTime, startTime + i * rowStep, startTime + i * rowStep + 0.3), 0);
  return (
    <div style={{ position: "relative", width: "100%", ...style }}>
      <div style={{ display: "flex", alignItems: "center", height: 66, padding: "0 24px", borderBottom: HAIR }}>
        {columns.map((c) => <div key={c.key} style={{ ...cell(c), ...type("label", Math.max(24, Math.min(30, size))) }}>{c.label}</div>)}
      </div>
      <div style={{ position: "relative", height: visibleCount * rowHeight, overflow: "hidden" }}>
        {Array.from({ length: Math.max(0, visibleCount - count) }, (_, k) => (
          <div key={`ghost-${k}`} style={{ position: "absolute", left: 0, right: 0, top: k * rowHeight, height: rowHeight, display: "flex", alignItems: "center", padding: "0 24px", boxSizing: "border-box", borderBottom: HAIR }}>
            {columns.map((c, i) => <div key={c.key} style={cell(c)}><div style={{ width: i === 0 ? 90 : 120, maxWidth: "70%", height: size * 0.42, borderRadius: 99, background: rgba(colors.ink, 0.06) }} /></div>)}
          </div>
        ))}
        {rows.map((r, i) => {
          const at = startTime + i * rowStep;
          const p = glide(currentTime, at, at + 0.3);
          if (p <= 0) return null;
          const hot = r.id === highlightRowId || r.status?.isHighlight;
          const pulse = hot ? pulseProgress : 0;
          return (
            <div key={r.id} style={{ position: "absolute", left: 0, right: 0, top: (visibleCount - landed + i) * rowHeight, height: rowHeight, display: "flex", alignItems: "center", padding: "0 24px", boxSizing: "border-box", opacity: p, borderBottom: HAIR }}>
              {pulse > 0 ? <div style={{ position: "absolute", inset: "6px 0", borderRadius: 20, background: r.status?.tint ?? rgba(colors.negative, 0.12), opacity: Math.min(1, pulse * 1.4) }} /> : null}
              {columns.map((c) =>
                (c.key === "status" || c.key === "error") && r.status ? (
                  <div key={c.key} style={{ ...cell(c), position: "relative" }}>
                    <span style={{ padding: `${size * 0.2}px ${size * 0.52}px`, borderRadius: 999, background: r.status.tint, ...type("body", size * 0.86, r.status.color), fontWeight: 700, lineHeight: 1.2, transform: `scale(${1 + pulse * 0.07})` }}>{r.status.label}</span>
                  </div>
                ) : (
                  <div key={c.key} style={{ ...cell(c), position: "relative", ...type("body", size), fontWeight: c.align === "right" ? 600 : 700 }}>{r.values[c.key]}</div>
                ),
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
