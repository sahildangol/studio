// money-kit — money and time objects taken from the finished reels and redrawn: DigitSlots (a number keyed in as it is
// spoken), HopTrail (money moving account to account), WalletPack (cards slide in, the flap closes, tick), WaitClock (what
// you need leaves a gap and the clock runs), GrowLine (a value line that grows, gold or brand), DonutSplit (a sum cut into
// shares). No brands, no real cards; labels and values are props. All take real time `t` (s).
import React from "react";
import { Landmark } from "lucide-react";
import { clamp01, colors, mixHex, rgba } from "../theme";
import { ClockFace } from "./ClockDial";
import { IconTile, LiftLayer, StatusMark, Surface, blockStyle, type IconType } from "./LookKit";
import { EDGE, EDGE_TONE, LIFT, METAL, RADIUS, TONE, appear, fitSize, float, leave, settle, type, type Tone } from "./look";
import { glide, ramp } from "./motion";

const uid = (): string => React.useId().replace(/[^a-zA-Z0-9]/g, "");
const abs = (left: number, top: number, width?: number): React.CSSProperties => ({ position: "absolute", left, top, width });

// ------------------------------------------------------------------ digits
/** Empty slots appear on `at`; each digit drops into its slot on its own word. For hotlines, codes, years. */
export const DigitSlots: React.FC<{ t: number; at: number; digits: { d: string; at: number }[]; out?: number; x?: number; y?: number; size?: number; tone?: Tone }> = ({ t, at, digits, out, x = 540, y = 1060, size = 150, tone = "lime" }) => {
  if (t < at) return null;
  return (
    <div style={{ ...abs(x, y), transform: "translateX(-50%)", display: "flex", gap: size * 0.14, opacity: leave(t, out) }}>
      {digits.map(({ d, at: on }, i) => {
        const k = settle(t, on);
        const fill = ramp(t, on, 0.18);
        return (
          <div key={i} style={{ position: "relative", width: size, height: size * 1.22, ...(t < at + i * 0.07 ? { opacity: 0 } : appear(t, at + i * 0.07, undefined, { rise: 40 })) }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.2, background: "linear-gradient(180deg, #E7ECE6, #FBFCFA)", boxShadow: `inset 0 6px 12px ${rgba("#0B1512", 0.16)}, inset 0 0 0 1.5px ${rgba("#0B1512", 0.08)}, ${LIFT[2]}` }} />
            <div style={{ position: "absolute", left: "28%", right: "28%", bottom: size * 0.2, height: size * 0.055, borderRadius: 9, background: rgba("#0B1512", 0.2), opacity: 1 - fill }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.2, overflow: "hidden", opacity: fill, background: TONE[tone].bg, boxShadow: EDGE_TONE, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ ...type("number", size * 0.88, TONE[tone].fg), transform: `translateY(${(1 - k) * -size * 0.5}px)` }}>{d}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ trail
/** Money passed along a chain of accounts. Each stop lands on its word; the notes hop to it. The last stop can turn red
 *  (`endTone`) when the money is gone. 2–4 stops. */
export const HopTrail: React.FC<{ t: number; stops: { label: string; sub?: string; at: number; Icon?: IconType }[]; endTone?: Tone; out?: number; x?: number; y?: number; w?: number; amount?: string }> = ({ t, stops, endTone, out, x = 70, y = 760, w = 940, amount = "Rs" }) => {
  const id = uid();
  const n = stops.length;
  const gap = 34;
  const cw = (w - gap * (n - 1)) / n;
  const ch = Math.max(230, cw * 1.08);
  const cx = (i: number): number => cw / 2 + i * (cw + gap);
  const hop = stops.slice(1).map((s) => glide(t, s.at - 0.3, s.at + 0.2));
  const pos = hop.reduce((a, b) => a + b, 0);
  const leg = Math.min(n - 2, Math.floor(pos));
  const f = pos - leg;
  const mx = cx(leg) + (cx(leg + 1) - cx(leg)) * f;
  const my = -66 - Math.sin(Math.PI * clamp01(f)) * 130;
  const label = Math.min(...stops.map((s) => fitSize(s.label, cw - 30, 40, 0.58)));
  const money = settle(t, stops[0].at + 0.25);
  return (
    <div style={{ ...abs(x, y, w), height: ch, opacity: leave(t, out) }}>
      <svg width={w} height={ch} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs><clipPath id={id}><rect x={-20} y={-420} width={mx + 20} height={420} /></clipPath></defs>
        <g clipPath={`url(#${id})`}>
          {hop.map((h, i) => (h > 0 ? <path key={i} d={`M${cx(i)} -40Q${(cx(i) + cx(i + 1)) / 2} -300 ${cx(i + 1)} -40`} fill="none" stroke={colors.captionGreenOnPaper} strokeWidth={8} strokeLinecap="round" strokeDasharray="0.1 20" opacity={0.6} /> : null))}
        </g>
      </svg>
      {stops.map((_, i) => (
        <div key={i} style={{ ...abs(cx(i) - cw / 2, 0), width: cw, height: ch, borderRadius: 34, background: rgba(colors.ink, 0.045), boxShadow: `inset 0 3px 8px ${rgba("#0B1512", 0.07)}`, opacity: ramp(t, stops[0].at - 0.35 + i * 0.06, 0.4) }} />
      ))}
      {stops.map((s, i) => {
        const last = i === n - 1 && endTone ? glide(t, s.at + 0.2, s.at + 0.55) : 0;
        const here = clamp01(1 - Math.abs(pos - i) * 1.6);
        const Icon = s.Icon ?? Landmark;
        return (
          <div key={i} style={{ ...abs(cx(i) - cw / 2, 0), width: cw, height: ch, ...(t < s.at - 0.35 ? { opacity: 0 } : appear(t, s.at - 0.35, undefined, { rise: 50 })) }}>
            <Surface w={cw} h={ch} r={34} lift={1} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, transform: `translateY(${-8 * here}px)` }}>
              <LiftLayer p={here} r={34} />
              <div style={{ position: "relative" }}>
                <IconTile Icon={Icon} size={Math.min(124, cw * 0.56)} tone="tint" color={colors.deep} lift={0} />
                {last > 0 ? <div style={{ position: "absolute", inset: 0, opacity: last }}><IconTile Icon={Icon} size={Math.min(124, cw * 0.56)} tone={endTone} lift={1} color={TONE[endTone ?? "red"].fg} /></div> : null}
              </div>
              <div style={{ ...type("title", label), whiteSpace: "nowrap" }}>{s.label}</div>
              {s.sub ? <div style={{ ...type("label", 30), marginTop: -10, whiteSpace: "nowrap" }}>{s.sub}</div> : null}
            </Surface>
          </div>
        );
      })}
      <div style={{ ...abs(mx - 62, my - 40), width: 124, height: 80, ...blockStyle(colors.positive, 80), borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", ...type("title", 40, TONE.lime.fg), opacity: clamp01(money * 2), transform: `scale(${0.7 + 0.3 * money}) rotate(${Math.sin(Math.PI * clamp01(f)) * 9}deg)`, filter: "drop-shadow(0 14px 14px rgba(11,21,18,0.26))" }}>{amount}</div>
    </div>
  );
};

// ------------------------------------------------------------------ wallet
export type PackCard = { label: string; sub?: string; at: number; tone?: Tone; Icon?: IconType };

/** Plain labelled card, the thing that goes into the wallet (also useful alone). */
export const PlainCard: React.FC<{ label: string; sub?: string; tone?: Tone; Icon?: IconType; w?: number; style?: React.CSSProperties }> = ({ label, sub, tone = "lime", Icon, w = 600, style }) => {
  const c = TONE[tone];
  return (
    <div style={{ position: "relative", width: w, height: w * 0.6, borderRadius: w * 0.062, background: c.bg, boxShadow: `${tone === "paper" ? EDGE : EDGE_TONE}, ${LIFT[2]}`, overflow: "hidden", ...style }}>
      <div style={{ position: "absolute", right: -w * 0.16, top: -w * 0.24, width: w * 0.62, height: w * 0.62, borderRadius: "50%", background: "rgba(255,255,255,0.13)" }} />
      <div style={{ position: "absolute", right: -w * 0.02, top: -w * 0.34, width: w * 0.5, height: w * 0.5, borderRadius: "50%", background: "rgba(255,255,255,0.1)" }} />
      <div style={{ position: "absolute", left: w * 0.07, right: w * 0.07, top: w * 0.06, display: "flex", alignItems: "center", gap: w * 0.035 }}>
        {Icon ? <Icon size={w * 0.1} strokeWidth={2.1} color={c.fg} /> : null}
        <div style={{ ...type("title", fitSize(label, w * (Icon ? 0.68 : 0.82), w * 0.085, 0.58), c.fg), whiteSpace: "nowrap" }}>{label}</div>
      </div>
      {sub ? <div style={{ position: "absolute", left: w * 0.07, bottom: w * 0.055, ...type("label", Math.max(30, w * 0.054), tone === "paper" ? colors.muted : rgba(c.fg, 0.78)) }}>{sub}</div> : null}
    </div>
  );
};

/** Leather-look wallet: 1–3 cards drop in on their words, the flap folds over on `closeAt`, a tick lands on `doneAt`. */
export const WalletPack: React.FC<{ t: number; at: number; cards: PackCard[]; closeAt: number; doneAt?: number; out?: number; x?: number; y?: number; w?: number }> = ({ t, at, cards, closeAt, doneAt = 1e9, out, x = 540, y = 780, w = 780 }) => {
  const id = uid();
  if (t < at) return null;
  const h = w * 0.62;
  const shut = glide(t, closeAt, closeAt + 0.75);
  const cw = w * 0.86;
  const drift = float(t, 5);
  const hide = mixHex(colors.deep, "#000000", 0.28);
  const front = h * 0.46; // where the front pocket starts
  return (
    <div style={{ ...abs(x - w / 2, y - h / 2, w), height: h, ...appear(t, at, out, { rise: 70 }) }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${drift.y}px) rotate(${-1.6 * (1 - shut)}deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.075, background: `linear-gradient(180deg, ${mixHex(hide, "#000", 0.35)}, ${hide})`, boxShadow: LIFT[3] }} />
        <div style={{ position: "absolute", inset: 0, clipPath: "inset(-900px -200px 24px -200px)" }}>{cards.map((c, i) => {
          const p = glide(t, c.at - 0.1, c.at + 0.5);
          const peek = h * 0.2 - (cards.length - 1 - i) * cw * 0.165; // each card shows its name above the one in front
          const yy = (peek - h * 0.42 * (1 - p)) * (1 - shut) + h * 0.12 * shut;
          return (
            <div key={c.label} style={{ ...abs((w - cw) / 2, yy), opacity: clamp01(p * 3) * (1 - clamp01(shut * 3 - 2)), transform: `rotate(${(1 - p) * (i % 2 ? 7 : -7)}deg)` }}>
              <PlainCard label={c.label} sub={c.sub} tone={c.tone ?? (["lime", "paper", "gold"] as const)[i % 3]} Icon={c.Icon} w={cw} />
            </div>
          );
        })}</div>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 -8px 14px rgba(5,12,9,0.28))" }}>
          <defs>
            <linearGradient id={`p${id}`} x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stopColor={mixHex(colors.deep, "#FFFFFF", 0.2)} /><stop offset="0.5" stopColor={colors.deep} /><stop offset="1" stopColor={mixHex(colors.deep, "#000000", 0.34)} /></linearGradient>
          </defs>
          {((): React.ReactNode => {
            const r = w * 0.075;
            const top = front * (1 - shut);
            const dip = 34 * (1 - shut);
            const d = `M0 ${top + r}Q0 ${top} ${r} ${top}H${w * 0.36}Q${w * 0.42} ${top} ${w * 0.44} ${top + dip}Q${w * 0.5} ${top + dip * 2} ${w * 0.56} ${top + dip}Q${w * 0.58} ${top} ${w * 0.64} ${top}H${w - r}Q${w} ${top} ${w} ${top + r}V${h - r}Q${w} ${h} ${w - r} ${h}H${r}Q0 ${h} 0 ${h - r}Z`;
            return (
              <>
                <path d={d} fill={`url(#p${id})`} />
                <path d={d} fill="none" stroke="#FFFFFF" strokeOpacity={0.2} strokeWidth={2.5} />
                <rect x={20} y={top + 20 + dip * 1.4} width={w - 40} height={h - top - 40 - dip * 1.4} rx={r * 0.72} fill="none" stroke={mixHex(colors.positive, "#FFFFFF", 0.4)} strokeOpacity={0.5} strokeWidth={3.5} strokeDasharray="14 11" strokeLinecap="round" />
              </>
            );
          })()}
        </svg>
        <div style={{ ...abs(w - 178, h * 0.62 - h * 0.12 * shut), width: 210, height: 116, borderRadius: 58, background: TONE.lime.bg, boxShadow: `${EDGE_TONE}, ${LIFT[2]}`, transform: `translateX(${(1 - shut) * -10}px)` }}>
          <div style={{ ...abs(30, 30), width: 56, height: 56, borderRadius: 99, background: `radial-gradient(circle at 35% 30%, ${METAL.steel[0]}, ${METAL.steel[2]} 60%, ${METAL.steel[3]})`, boxShadow: "0 3px 6px rgba(5,12,9,0.4)" }} />
        </div>
        <div style={{ ...abs(w / 2 - 88, h / 2 - 88) }}><StatusMark kind="check" size={176} p={ramp(t, doneAt, 0.55)} /></div>
      </div>
    </div>
  );
};

/** What you were counting on slides away and leaves an empty slot; a clock runs in it. For waiting, delays, missing papers. */
export const WaitClock: React.FC<{ t: number; at: number; goneAt: number; card: React.ReactNode; hours?: number; stopAt?: number; label?: string; out?: number; x?: number; y?: number; w?: number; h?: number }> = ({ t, at, goneAt, card, hours = 5, stopAt = goneAt + 3, label, out, x = 540, y = 760, w = 680, h = 420 }) => {
  if (t < at) return null;
  const gone = glide(t, goneAt, goneAt + 0.7);
  const run = glide(t, goneAt + 0.25, stopAt) * hours * 60;
  const face = settle(t, goneAt + 0.3);
  return (
    <div style={{ ...abs(x - w / 2, y - h / 2, w), height: h, ...appear(t, at, out, { rise: 50 }) }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: gone }}>
        <rect x={4} y={4} width={w - 8} height={h - 8} rx={44} fill={rgba(colors.deep, 0.05)} stroke={rgba(colors.deep, 0.34)} strokeWidth={5} strokeDasharray="22 16" strokeLinecap="round" />
      </svg>
      <div style={{ ...abs(w / 2 - 160, h / 2 - 160), opacity: clamp01(face * 2), transform: `scale(${0.86 + 0.14 * face})` }}>
        {gone > 0 ? <ClockFace hour={9 + Math.floor(run / 60)} minute={run % 60} size={320} /> : null}
      </div>
      {label ? <div style={{ ...abs(w / 2 - 480, h + 34, 960), textAlign: "center", whiteSpace: "nowrap", ...type("title", fitSize(label, 940, 56, 0.56)), opacity: ramp(t, goneAt + 0.5, 0.4) }}>{label}</div> : null}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `translate(${-1000 * gone}px, ${-30 * gone}px) rotate(${-9 * gone}deg)`, opacity: 1 - clamp01(gone * 3 - 2) }}>{card}</div>
    </div>
  );
};

// ------------------------------------------------------------------ line
const smooth = (p: [number, number][]): string => {
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
};

/** A value line that draws itself and carries its number at the tip. The whole curve is drawn once and uncovered, so its
 *  shape never wobbles. `data` must be real figures, or say "Udaharan" next to it. */
export const GrowLine: React.FC<{ t: number; from: number; to: number; data: number[]; x?: number; y?: number; w?: number; h?: number; tone?: "gold" | "brand" | "red"; fmt?: (v: number) => string; labels?: [string, string]; out?: number }> = ({ t, from, to, data, x = 90, y = 420, w = 900, h = 560, tone = "gold", fmt, labels, out }) => {
  const id = uid();
  const [lo, hi] = [Math.min(...data), Math.max(...data)];
  const n = data.length - 1;
  const endX = w - 70;
  const down = data[n] < data[0]; // a falling line carries its number below the tip, a rising one above, so it never sits on the line
  const [yTop, yLow] = down ? [0.06, 0.72] : [0.24, 0.9];
  const pt = (i: number): [number, number] => [(endX * i) / n, h * yLow - ((data[i] - lo) / Math.max(1e-9, hi - lo)) * h * (yLow - yTop)];
  const pts = data.map((_, i) => pt(i));
  const f = glide(t, from, to) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const r = f - i;
  const line = smooth(pts);
  // tip on the same Catmull-Rom curve as the path (Hermite form), so the dot rides exactly on the line
  const at = (k: number, a: 0 | 1): number => pts[Math.max(0, Math.min(n, k))][a];
  const herm = (a: 0 | 1): number => {
    const [m0, m1] = [(at(i + 1, a) - at(i - 1, a)) / 2, (at(i + 2, a) - at(i, a)) / 2];
    const [r2, r3] = [r * r, r * r * r];
    return (2 * r3 - 3 * r2 + 1) * at(i, a) + (r3 - 2 * r2 + r) * m0 + (3 * r2 - 2 * r3) * at(i + 1, a) + (r3 - r2) * m1;
  };
  const [tx, ty] = [herm(0), herm(1)];
  const v = data[i] + (data[i + 1] - data[i]) * r;
  const [light, core, dark] = tone === "gold" ? [METAL.gold[1], METAL.gold[2], METAL.gold[3]] : tone === "red" ? [mixHex(colors.negative, "#FFF", 0.3), colors.negative, mixHex(colors.negative, "#000", 0.2)] : [colors.positive, colors.captionGreenOnPaper, mixHex(colors.captionGreenOnPaper, colors.deep, 0.4)];
  const show = ramp(t, from, 0.35) * leave(t, out);
  const tipX = Math.max(110, Math.min(w - 90, tx));
  return (
    <div style={{ ...abs(x, y, w), height: h, opacity: show }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={core} stopOpacity={0.38} /><stop offset="1" stopColor={core} stopOpacity={0} /></linearGradient>
          <linearGradient id={`l${id}`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={w} y2={0}><stop offset="0" stopColor={light} /><stop offset="0.6" stopColor={core} /><stop offset="1" stopColor={dark} /></linearGradient>
          <clipPath id={`c${id}`}><rect x={-30} y={-60} width={tx + 30} height={h + 120} /></clipPath>
        </defs>
        {[yTop, (yTop + yLow) / 2, yLow].map((g) => <line key={g} x1={0} x2={w} y1={h * g} y2={h * g} stroke={rgba(colors.ink, 0.08)} strokeWidth={2} />)}
        <g clipPath={`url(#c${id})`}>
          <path d={`${line}V${h}H0Z`} fill={`url(#a${id})`} />
          <path d={line} fill="none" stroke={`url(#l${id})`} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 10px 12px ${rgba(dark, 0.32)})` }} />
        </g>
        <circle cx={tx} cy={ty} r={34 + 5 * Math.sin(t * 2.4)} fill={core} opacity={0.18} />
        <circle cx={tx} cy={ty} r={17} fill={dark} stroke="#FFFFFF" strokeWidth={6} />
      </svg>
      {fmt ? (
        <div style={{ ...abs(tipX, down ? ty + 44 : ty - 122), transform: "translateX(-50%)", padding: "12px 28px", borderRadius: RADIUS.pill, background: tone === "gold" ? TONE.gold.bg : tone === "red" ? TONE.red.bg : TONE.lime.bg, boxShadow: `${EDGE_TONE}, ${LIFT[2]}`, ...type("title", 46, tone === "gold" ? TONE.gold.fg : tone === "red" ? "#FFFFFF" : TONE.lime.fg), whiteSpace: "nowrap" }}>{fmt(v)}</div>
      ) : null}
      {labels ? (
        <div style={{ ...abs(0, h + 18, w), display: "flex", justifyContent: "space-between", ...type("label", 34) }}>
          <span>{labels[0]}</span><span style={{ opacity: ramp(t, to - 0.3, 0.4) }}>{labels[1]}</span>
        </div>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------------ split
/** A sum cut into shares: each slice sweeps in on its word with its own row in the legend. Values are weights; `center` is
 *  the figure in the hole. Up to 4 slices. */
export const DonutSplit: React.FC<{ t: number; slices: { value: number; label: string; text?: string; at: number; tone: Tone }[]; center?: string; centerSub?: string; out?: number; x?: number; y?: number; d?: number; legend?: boolean }> = ({ t, slices, center, centerSub, out, x = 540, y = 680, d = 620, legend = true }) => {
  const id = uid();
  const total = slices.reduce((a, s) => a + s.value, 0);
  const R = 82; // ring centre line, viewBox 200
  const W = 30;
  const C = 2 * Math.PI * R;
  const start = slices[0]?.at ?? 0;
  if (t < start - 0.3) return null;
  let acc = 0;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: leave(t, out) }}>
      <div style={{ ...abs(x - d / 2, y - d / 2, d), height: d, ...appear(t, start - 0.3, undefined, { rise: 30 }) }}>
        <svg width={d} height={d} viewBox="0 0 200 200" style={{ overflow: "visible", filter: "drop-shadow(0 14px 16px rgba(11,21,18,0.2))" }}>
          <defs>
            {slices.map((s, i) => (
              <linearGradient key={i} id={`s${id}${i}`} gradientUnits="userSpaceOnUse" x1={40} y1={10} x2={160} y2={190}>
                <stop offset="0" stopColor={mixHex(TONE[s.tone].flat, "#FFFFFF", s.tone === "deep" || s.tone === "ink" ? 0.18 : 0.34)} /><stop offset="0.55" stopColor={TONE[s.tone].flat} /><stop offset="1" stopColor={mixHex(TONE[s.tone].flat, "#000000", 0.14)} />
              </linearGradient>
            ))}
          </defs>
          <circle cx={100} cy={100} r={R} fill="none" stroke={mixHex(colors.paper, colors.ink, 0.09)} strokeWidth={W} />
          {slices.map((s, i) => {
            const a0 = acc / total;
            acc += s.value;
            const p = glide(t, s.at, s.at + 0.6);
            const len = Math.max(0, (s.value / total) * C * p - (p >= 1 ? 1.6 : 0));
            return <circle key={i} cx={100} cy={100} r={R} fill="none" stroke={`url(#s${id}${i})`} strokeWidth={W} strokeDasharray={`${len} ${C}`} transform={`rotate(${a0 * 360 - 90} 100 100)`} opacity={p > 0 ? 1 : 0} />;
          })}
          <circle cx={100} cy={100} r={R - W / 2} fill="none" stroke="#0B1512" strokeOpacity={0.08} strokeWidth={1.6} />
        </svg>
        {center ? (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ ...type("number", fitSize(center, d * 0.54, d * 0.17, 0.6)), whiteSpace: "nowrap" }}>{center}</div>
            {centerSub ? <div style={{ ...type("label", 34), marginTop: 10 }}>{centerSub}</div> : null}
          </div>
        ) : null}
      </div>
      {legend ? (
        <div style={{ ...abs(90, y + d / 2 + 56, 900), display: "flex", flexDirection: "column", gap: 20 }}>
          {slices.map((s) => (
            <div key={s.label} style={{ height: 96, ...(t < s.at ? { opacity: 0 } : appear(t, s.at, undefined, { rise: 0, x: 40 })) }}>
              <Surface w={900} h={96} r={30} lift={1} style={{ display: "flex", alignItems: "center", gap: 26, padding: "0 34px" }}>
                <div style={{ width: 42, height: 42, borderRadius: 14, background: TONE[s.tone].bg, boxShadow: EDGE_TONE }} />
                <div style={{ ...type("body", 44), fontWeight: 700, flex: 1 }}>{s.label}</div>
                <div style={type("title", 46)}>{s.text ?? `${Math.round((s.value / total) * 100)}%`}</div>
              </Surface>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};
