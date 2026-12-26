// look-kit — the base parts every kit is built from, in the studio look (look.ts): Surface, Tag, IconTile, StatusMark,
// CrossOut, DeviceFrame (graphite phone), BrowserFrame, Coin, NoteStack, GoldIngot, Padlock, Building (bank / gov / hospital),
// Bust (neutral person), CalendarLeaf, GlassJar, Blocks. Layout-neutral: they fill their own box, callers place them.
// Drawn in-house, no brands, no faces. Progress props are 0–1 so callers drive them from word onsets.
import React from "react";
import { clamp01, colors, font, fontHeading, mixHex, rgba } from "../theme";
import { EDGE, EDGE_TONE, LIFT, METAL, RADIUS, TONE, lit, type, type Lift, type Tone } from "./look";

export type IconType = React.ComponentType<{ size?: number | string; color?: string; strokeWidth?: number | string; style?: React.CSSProperties }>;
const useId = (): string => React.useId().replace(/[^a-zA-Z0-9]/g, "");
const stops = (c: readonly string[], at = [0, 0.28, 0.62, 0.88, 1]): React.ReactNode => c.map((x, i) => <stop key={i} offset={at[i]} stopColor={x} />);
const center: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center" };

/** Card / panel. White paper by default; any tone. */
export const Surface: React.FC<{ tone?: Tone; lift?: Lift; r?: number; pad?: number | string; w?: number | string; h?: number | string; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  tone = "paper", lift = 2, r = RADIUS.l, pad = 0, w, h, style, children,
}) => (
  <div style={{ position: "relative", width: w, height: h, padding: pad, boxSizing: "border-box", borderRadius: r, background: TONE[tone].bg, color: TONE[tone].fg, boxShadow: `${tone === "paper" ? EDGE : EDGE_TONE}, ${LIFT[lift]}`, fontFamily: font, ...style }}>
    {children}
  </div>
);

/** Extra shadow that fades in with `p` (0–1) as a card becomes the active one. Put it first inside the card: switching
 *  `lift` from 1 to 3 instead makes the shadow jump in a single frame. */
export const LiftLayer: React.FC<{ p: number; r?: number; to?: Lift }> = ({ p, r = RADIUS.l, to = 3 }) =>
  p <= 0 ? null : <div style={{ position: "absolute", inset: 0, borderRadius: r, boxShadow: LIFT[to], opacity: clamp01(p), pointerEvents: "none" }} />;

/** Two looks of the same part (idle → active, locked → released) stacked and crossfaded by `p` (0–1), so a change of
 *  tone never happens in a single frame. The new look fades in over the old one, which only then fades away. */
export const Swap: React.FC<{ p: number; from: React.ReactNode; to: React.ReactNode; style?: React.CSSProperties }> = ({ p, from, to, style }) => {
  const k = clamp01(p);
  const cell: React.CSSProperties = { gridArea: "1 / 1", display: "flex", justifyContent: "center", alignItems: "center" };
  return (
    <div style={{ display: "inline-grid", ...style }}>
      <div style={{ ...cell, opacity: 1 - clamp01(k * 2 - 1) }}>{from}</div>
      <div style={{ ...cell, opacity: clamp01(k * 1.6) }}>{to}</div>
    </div>
  );
};

/** Pill label. No outline: tone + soft shadow. */
export const Tag: React.FC<{ tone?: Tone; size?: number; Icon?: IconType; lift?: Lift; style?: React.CSSProperties; children?: React.ReactNode }> = ({ tone = "paper", size = 40, Icon, lift = 1, style, children }) => (
  <div style={{ ...center, display: "inline-flex", gap: size * 0.32, padding: `${size * 0.34}px ${size * 0.72}px`, borderRadius: RADIUS.pill, background: TONE[tone].bg, color: TONE[tone].fg, boxShadow: `${tone === "paper" ? EDGE : EDGE_TONE}, ${LIFT[lift]}`,
    ...type("body", size, TONE[tone].fg), fontWeight: 700, lineHeight: 1.1, whiteSpace: "nowrap", ...style }}>
    {Icon ? <Icon size={size * 1.05} strokeWidth={2.5} color={TONE[tone].fg} /> : null}
    {children}
  </div>
);

/** Icon on a toned tile or disc. */
export const IconTile: React.FC<{ Icon: IconType; size?: number; tone?: Tone; shape?: "tile" | "disc"; lift?: Lift; fill?: string; color?: string; scale?: number; style?: React.CSSProperties }> = ({
  Icon, size = 120, tone = "paper", shape = "tile", lift = 1, fill, color, scale = 0.52, style,
}) => (
  <div style={{ ...center, flex: "0 0 auto", width: size, height: size, borderRadius: shape === "disc" ? RADIUS.pill : size * 0.3, background: fill ?? TONE[tone].bg, boxShadow: `${tone === "paper" && !fill ? EDGE : EDGE_TONE}, ${LIFT[lift]}`, ...style }}>
    <Icon size={size * scale} color={color ?? TONE[tone].fg} strokeWidth={2.2} />
  </div>
);

/** ✓ / ✕ / ! / ? disc with a white rim; the mark draws on with `p`. */
export const StatusMark: React.FC<{ kind: "check" | "x" | "alert" | "ask"; size?: number; p?: number; rim?: boolean; style?: React.CSSProperties }> = ({ kind, size = 72, p = 1, rim = true, style }) => {
  const k = clamp01(p);
  const tone = kind === "check" ? TONE.lime : kind === "x" ? TONE.red : kind === "alert" ? TONE.red : TONE.ink;
  const draw = clamp01((k - 0.25) / 0.75);
  const line = { fill: "none", stroke: tone.fg, strokeWidth: 3.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, strokeDasharray: 1 };
  if (k <= 0) return null;
  return (
    <div style={{ ...center, flex: "0 0 auto", width: size, height: size, borderRadius: RADIUS.pill, background: tone.bg, boxShadow: `${rim ? `0 0 0 ${Math.max(3, size * 0.07)}px #FFFFFF, ` : ""}${EDGE_TONE}, ${LIFT[1]}`, transform: `scale(${0.6 + 0.4 * k})`, opacity: clamp01(k * 2.2), ...style }}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24">
        {kind === "check" ? <path d="M4.5 12.6l4.9 4.9L19.5 7" {...line} strokeDashoffset={1 - draw} /> : null}
        {kind === "x" ? (
          <>
            <path d="M6.2 6.2l11.6 11.6" {...line} strokeDashoffset={1 - clamp01(draw * 2)} />
            <path d="M17.8 6.2L6.2 17.8" {...line} strokeDashoffset={1 - clamp01(draw * 2 - 1)} />
          </>
        ) : null}
        {kind === "alert" ? <path d="M12 5v8.6M12 18.4v.1" {...line} strokeWidth={3.8} pathLength={undefined} strokeDasharray={undefined} opacity={draw} /> : null}
        {kind === "ask" ? <path d="M8.4 9a3.7 3.7 0 1 1 5.6 3.2c-1.3.8-2 1.4-2 2.9M12 19v.1" {...line} strokeWidth={3} pathLength={undefined} strokeDasharray={undefined} opacity={draw} /> : null}
      </svg>
    </div>
  );
};

/** Two brush-like red strokes over the parent box (cancel, scam, not allowed). */
export const CrossOut: React.FC<{ p: number; inset?: number | string; weight?: number; color?: string }> = ({ p, inset = 24, weight = 20, color = colors.negative }) =>
  p <= 0 ? null : (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset, width: `calc(100% - 2 * ${typeof inset === "number" ? `${inset}px` : inset})`, height: `calc(100% - 2 * ${typeof inset === "number" ? `${inset}px` : inset})`, overflow: "visible", filter: `drop-shadow(0 6px 10px ${rgba(color, 0.35)})` }}>
      {[0, 1].map((i) => {
        const k = clamp01(p * 2 - i);
        // the end point moves (a dash would break up under the stretched viewBox)
        return k <= 0 ? null : <line key={i} x1={i ? 96 : 4} y1={6} x2={i ? 96 - 92 * k : 4 + 92 * k} y2={6 + 88 * k} stroke={color} strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeWidth={weight} />;
      })}
    </svg>
  );

/** Graphite phone. `w` outer width; the screen is children, clipped. `aspect` = height / width. */
export const DeviceFrame: React.FC<{ w: number; aspect?: number; h?: number; lift?: Lift; island?: boolean; screen?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  w, aspect = 2.05, h = w * aspect, lift = 3, island = true, screen = "#FFFFFF", style, children,
}) => {
  const b = Math.max(6, w * 0.026);
  const btn = (side: "left" | "right", top: number, len: number): React.ReactNode => (
    <div style={{ position: "absolute", [side]: -w * 0.008, top: h * top, width: w * 0.014, height: h * len, borderRadius: 4, background: "linear-gradient(90deg, #56635C, #1A221E)" }} />
  );
  return (
    <div style={{ position: "relative", width: w, height: h, ...style }}>
      {btn("left", 0.17, 0.045)}
      {btn("left", 0.24, 0.075)}
      {btn("right", 0.22, 0.1)}
      <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.145, padding: b, boxSizing: "border-box", background: "linear-gradient(145deg, #717F78 0%, #2B3631 14%, #161D1A 50%, #232D28 86%, #55625B 100%)", boxShadow: `inset 0 0 0 1.5px rgba(255,255,255,0.18), inset 0 0 0 ${b * 0.55}px #0D1210, ${LIFT[lift]}` }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.12, overflow: "hidden", background: screen, isolation: "isolate" }}>
          {children}
          {island ? <div style={{ position: "absolute", left: "50%", top: w * 0.028, width: w * 0.25, height: w * 0.062, marginLeft: -w * 0.125, borderRadius: 99, background: "#0B0F0D", zIndex: 40 }} /> : null}
        </div>
      </div>
    </div>
  );
};

/** Light browser window: traffic lights, address pill, page as children. */
export const BrowserFrame: React.FC<{ url?: string; bar?: number; lift?: Lift; r?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ url, bar = 72, lift = 2, r = 30, style, children }) => (
  <div style={{ position: "relative", borderRadius: r, overflow: "hidden", background: "#FFFFFF", boxShadow: LIFT[lift], ...style }}>
    <div style={{ height: bar, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 11, padding: `0 ${bar * 0.34}px`, background: "linear-gradient(180deg, #F6F8F5, #E9EDE8)", borderBottom: "1.5px solid rgba(23,33,28,0.08)" }}>
      {["#F4645C", "#F5BF4F", "#5CC45A"].map((c) => <div key={c} style={{ width: bar * 0.24, height: bar * 0.24, borderRadius: 99, background: c, boxShadow: "inset 0 -1px 1px rgba(0,0,0,0.16)" }} />)}
      <div style={{ flex: 1, marginLeft: 12, height: bar * 0.62, borderRadius: 99, background: "#FFFFFF", boxShadow: "inset 0 0 0 1.5px rgba(23,33,28,0.08)", display: "flex", alignItems: "center", gap: 10, padding: "0 20px", overflow: "hidden", ...type("label", Math.max(26, bar * 0.4), "#4A564F"), whiteSpace: "nowrap" }}>
        <svg width={bar * 0.3} height={bar * 0.34} viewBox="0 0 14 16" style={{ flex: "0 0 auto" }}><path d="M3.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="#6A776F" strokeWidth={1.8} /><rect x={1.5} y={7} width={11} height={8} rx={2.2} fill="#6A776F" /></svg>
        {url}
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: bar, bottom: 0, overflow: "hidden" }}>{children}</div>
    <div style={{ position: "absolute", inset: 0, borderRadius: r, boxShadow: "inset 0 0 0 1.5px rgba(23,33,28,0.10)", pointerEvents: "none" }} />
  </div>
);

/** Struck coin with a milled rim. `spin` (rad) turns it around its vertical axis. */
export const CoinFace: React.FC<{ d?: number; glyph?: string; metal?: "gold" | "steel"; spin?: number; shadow?: boolean; style?: React.CSSProperties }> = ({ d = 120, glyph = "रू", metal = "gold", spin = 0, shadow = true, style }) => {
  const id = useId();
  const m = METAL[metal];
  const sx = Math.cos(spin);
  const fs = glyph.length > 1 && !/[ऀ-ॿ]/.test(glyph) ? 34 : 42;
  return (
    <svg width={d} height={d} viewBox="0 0 100 100" style={{ overflow: "visible", display: "block", transform: `scaleX(${Math.abs(sx) < 0.06 ? 0.06 : sx})`, filter: shadow ? `drop-shadow(0 ${d * 0.05}px ${d * 0.06}px rgba(60,40,0,0.28))` : undefined, ...style }}>
      <defs>
        <linearGradient id={`r${id}`} x1="0.1" y1="0" x2="0.9" y2="1">{stops(m)}</linearGradient>
        <linearGradient id={`f${id}`} x1="0.9" y1="1" x2="0.1" y2="0">{stops([m[1], m[1], m[0], m[1], m[2]], [0, 0.3, 0.55, 0.75, 1])}</linearGradient>
      </defs>
      <circle cx={50} cy={50} r={49} fill={`url(#r${id})`} />
      <circle cx={50} cy={50} r={46.6} fill="none" stroke={m[4]} strokeOpacity={0.42} strokeWidth={3.4} strokeDasharray="1.25 1.68" />
      <circle cx={50} cy={50} r={41.5} fill={m[3]} />
      <circle cx={50} cy={51} r={40.4} fill={`url(#f${id})`} />
      <circle cx={50} cy={50.6} r={34.5} fill="none" stroke={m[3]} strokeOpacity={0.55} strokeWidth={1.2} />
      <text x={50} y={50 + fs * 0.36 + 1.3} textAnchor="middle" fontFamily={fontHeading} fontWeight={800} fontSize={fs} fill={m[0]} opacity={0.9}>{glyph}</text>
      <text x={50} y={50 + fs * 0.36} textAnchor="middle" fontFamily={fontHeading} fontWeight={800} fontSize={fs} fill={m[4]}>{glyph}</text>
      <path d="M17 40A35 35 0 0 1 45 15.5" fill="none" stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={3.4} strokeLinecap="round" />
    </svg>
  );
};

const ISO = (x: number, y: number, z: number): [number, number] => [(x - y) * 0.866, (x + y) * 0.5 - z];
const poly = (...pts: [number, number, number][]): string => pts.map((p) => ISO(...p).map((v) => v.toFixed(2)).join(",")).join(" ");
const ISO_TOP = (z: number): string => `matrix(0.866 0.5 -0.866 0.5 0 ${-z})`;

/** Bundles of banknotes in soft perspective. `n` bundles; fractional n grows the top one in. Generic notes, no real design. */
export const NoteStack: React.FC<{ n?: number; size?: number; glyph?: string; tone?: "lime" | "deep" | "mute"; style?: React.CSSProperties }> = ({ n = 4, size = 320, glyph = "रू", tone = "lime", style }) => {
  const base = tone === "deep" ? colors.deep : tone === "mute" ? "#8C978F" : mixHex(colors.positive, colors.deep, 0.3);
  const top = mixHex(base, "#FFFFFF", 0.62);
  const [W, D, H] = [150, 78, 20];
  const full = Math.max(0, n);
  const count = Math.ceil(full);
  const height = 120 + count * (H + 2);
  return (
    <svg width={size} height={(size * height) / 210} viewBox={`-105 ${-count * (H + 2) - 4} 210 ${height}`} style={{ overflow: "visible", display: "block", ...style }}>
      <ellipse cx={10} cy={16} rx={104} ry={52} fill={rgba("#0B1512", 0.3)} style={{ filter: "blur(9px)" }} />
      {Array.from({ length: count }, (_, i) => {
        const k = clamp01(full - i);
        const z0 = i * (H + 2) + (1 - k) * 46;
        const j = i % 2 ? 3 : -2;
        const box = (z: number): [number, number, number][] => [[-W / 2 + j, -D / 2 - j, z], [W / 2 + j, -D / 2 - j, z], [W / 2 + j, D / 2 - j, z], [-W / 2 + j, D / 2 - j, z]];
        const [, b, c, d] = box(z0);
        const [a1, b1, c1, d1] = box(z0 + H);
        return (
          <g key={i} opacity={clamp01(k * 1.8)}>
            <polygon points={poly(d, c, c1, d1)} fill={mixHex(base, "#FFFFFF", 0.3)} />
            <polygon points={poly(b, c, c1, b1)} fill={mixHex(base, "#000000", 0.08)} />
            {[0.2, 0.4, 0.6, 0.8].map((f) => {
              const z = z0 + H * f;
              const e = box(z);
              return <polyline key={f} points={poly(e[3], e[2], e[1])} fill="none" stroke={mixHex(base, "#000000", 0.35)} strokeOpacity={0.35} strokeWidth={0.8} />;
            })}
            <polygon points={poly(a1, b1, c1, d1)} fill={top} />
            <g transform={ISO_TOP(z0 + H)}>
              <rect x={-W / 2 + j + 6} y={-D / 2 - j + 6} width={W - 12} height={D - 12} rx={4} fill="none" stroke={base} strokeOpacity={0.75} strokeWidth={1.6} />
              <rect x={-13 + j} y={-D / 2 - j} width={26} height={D} fill="#FFFFFF" opacity={0.85} />
              <circle cx={-46 + j} cy={-j} r={15} fill={base} opacity={0.28} />
              <circle cx={46 + j} cy={-j} r={15} fill={base} opacity={0.28} />
              <text x={j} y={-j + 6} textAnchor="middle" fontFamily={fontHeading} fontWeight={800} fontSize={16} fill={mixHex(base, "#000000", 0.45)}>{glyph}</text>
            </g>
            <polygon points={poly([-13 + j, D / 2 - j, z0], [13 + j, D / 2 - j, z0], [13 + j, D / 2 - j, z0 + H], [-13 + j, D / 2 - j, z0 + H])} fill="#F2F6EE" />
          </g>
        );
      })}
    </svg>
  );
};

/** Cast gold bar in perspective with an optional moving glint (`shine` 0–1) and a stamped label. */
export const GoldIngot: React.FC<{ w?: number; label?: string; shine?: number; shadow?: boolean; style?: React.CSSProperties }> = ({ w = 300, label, shine, shadow = true, style }) => {
  const id = useId();
  const g = METAL.gold;
  return (
    <svg width={w} height={w * 0.5} viewBox="0 0 300 150" style={{ overflow: "visible", display: "block", ...style }}>
      <defs>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="1" y2="0.6">{stops([g[0], g[1], g[0], g[1], g[2]], [0, 0.3, 0.5, 0.72, 1])}</linearGradient>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0.2" y2="1">{stops([g[1], g[2], g[2], g[3], g[3]], [0, 0.25, 0.6, 0.9, 1])}</linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF" stopOpacity={0} /><stop offset="0.5" stopColor="#FFF" stopOpacity={0.85} /><stop offset="1" stopColor="#FFF" stopOpacity={0} /></linearGradient>
        <clipPath id={`c${id}`}><path d="M62 22Q65 16 73 16H227Q235 16 238 22L284 118Q288 134 274 134H26Q12 134 16 118Z" /></clipPath>
      </defs>
      {shadow ? <ellipse cx={156} cy={136} rx={146} ry={13} fill="rgba(60,40,0,0.32)" style={{ filter: "blur(8px)" }} /> : null}
      <path d="M62 22Q65 16 73 16H227Q235 16 238 22L284 118Q288 134 274 134H26Q12 134 16 118Z" fill={`url(#f${id})`} />
      <path d="M62 22Q65 16 73 16H227Q235 16 238 22L250 58Q252 66 243 66H57Q48 66 50 58Z" fill={`url(#t${id})`} />
      <path d="M50 60Q50 66 57 66H243Q250 66 250 60" fill="none" stroke="#FFF9DC" strokeOpacity={0.9} strokeWidth={2} />
      <path d="M50 64L18 122M250 64L282 122" stroke={g[0]} strokeOpacity={0.45} strokeWidth={2} />
      <rect x={84} y={27} width={132} height={28} rx={6} fill="none" stroke={g[3]} strokeOpacity={0.5} strokeWidth={1.6} />
      {label ? (
        <>
          <text x={150} y={109.5} textAnchor="middle" fontFamily={fontHeading} fontWeight={800} fontSize={27} letterSpacing={2} fill={g[0]} opacity={0.8}>{label}</text>
          <text x={150} y={108} textAnchor="middle" fontFamily={fontHeading} fontWeight={800} fontSize={27} letterSpacing={2} fill={g[4]}>{label}</text>
        </>
      ) : null}
      {shine !== undefined ? <g clipPath={`url(#c${id})`}><rect x={-90 + shine * 420} y={-10} width={54} height={170} fill={`url(#s${id})`} transform={`rotate(18 ${-60 + shine * 420} 75)`} /></g> : null}
    </svg>
  );
};

/** Padlock with a steel shackle. `open` 0–1 lifts and swings the shackle on its right leg; it never leaves the body. */
export const Padlock: React.FC<{ size?: number; open?: number; tone?: "gold" | "red" | "lime" | "ink"; style?: React.CSSProperties }> = ({ size = 160, open = 0, tone = "gold", style }) => {
  const id = useId();
  const o = clamp01(open);
  const body = tone === "gold" ? METAL.gold : tone === "ink" ? METAL.graphite : (() => { const c = TONE[tone].flat; return [mixHex(c, "#FFF", 0.6), mixHex(c, "#FFF", 0.18), c, mixHex(c, "#000", 0.25), mixHex(c, "#000", 0.45)]; })();
  const shackle = "M31 62V37a19 19 0 0 1 38 0V68";
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 100 112" style={{ overflow: "visible", display: "block", filter: "drop-shadow(0 8px 10px rgba(11,21,18,0.26))", ...style }}>
      <defs>
        <linearGradient id={`b${id}`} x1="0.1" y1="0" x2="0.9" y2="1">{stops(body, [0, 0.22, 0.6, 0.9, 1])}</linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">{stops(METAL.steel, [0, 0.25, 0.55, 0.85, 1])}</linearGradient>
      </defs>
      <g transform={`translate(0 ${-13 * o}) rotate(${24 * o} 69 58)`}>
        <path d={shackle} fill="none" stroke="#3B4741" strokeWidth={13} />
        <path d={shackle} fill="none" stroke={`url(#s${id})`} strokeWidth={10.5} />
      </g>
      <rect x={12} y={48} width={76} height={58} rx={15} fill={`url(#b${id})`} />
      <rect x={13} y={49} width={74} height={56} rx={14} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1.8} />
      <path d="M50 68a7.4 7.4 0 0 1 4.2 13.5L56.4 92H43.6l2.2-10.5A7.4 7.4 0 0 1 50 68Z" fill={mixHex(body[4], "#000000", 0.35)} />
      <path d="M22 60Q24 55 32 55H52" fill="none" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
};

/** Neutral institution. `kind`: bank (columns), gov (wide columns + steps), hospital (cross + sliding doors, `shut` 0–1). */
export const Building: React.FC<{ kind?: "bank" | "gov" | "hospital"; w?: number; shut?: number; tone?: "deep" | "lime"; style?: React.CSSProperties }> = ({ kind = "bank", w = 420, shut = 0, tone = "deep", style }) => {
  const id = useId();
  const d = colors.deep;
  const roof = tone === "lime" ? colors.positive : d;
  const wall = "#FFFFFF";
  const shade = mixHex("#FFFFFF", d, 0.13);
  if (kind === "hospital") {
    const s = clamp01(shut);
    return (
      <svg width={w} height={w * 0.56} viewBox="0 0 788 441" style={{ overflow: "visible", display: "block", ...style }}>
        <defs>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(d, "#FFF", 0.76)} /><stop offset="1" stopColor={mixHex(d, "#FFF", 0.6)} /></linearGradient>
          <linearGradient id={`w${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF" /><stop offset="1" stopColor={shade} /></linearGradient>
          <linearGradient id={`d${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={mixHex(d, "#DFF6FF", 0.82)} /><stop offset="1" stopColor={mixHex(d, "#BFE3EA", 0.55)} /></linearGradient>
          <clipPath id={`c${id}`}><rect x={286} y={236} width={216} height={164} rx={8} /></clipPath>
        </defs>
        <ellipse cx={400} cy={414} rx={360} ry={20} fill="rgba(11,21,18,0.22)" style={{ filter: "blur(12px)" }} />
        <rect x={64} y={138} width={660} height={264} rx={22} fill={`url(#g${id})`} />
        {[0, 1, 5, 6].map((c) => [0, 1, 2].map((r) => <rect key={`${c}${r}`} x={96 + c * 90} y={170 + r * 74} width={56} height={48} rx={9} fill={(c + r) % 3 === 0 ? "#FFFFFF" : mixHex(d, "#FFF", 0.2)} opacity={0.92} />))}
        <rect x={236} y={36} width={316} height={366} rx={20} fill={`url(#w${id})`} style={{ filter: "drop-shadow(0 14px 18px rgba(11,21,18,0.20))" }} />
        <rect x={218} y={24} width={352} height={32} rx={14} fill={d} />
        <rect x={344} y={84} width={100} height={100} rx={26} fill={colors.negative} />
        <path d="M394 106V162M366 134H422" stroke="#FFF" strokeWidth={17} strokeLinecap="round" />
        <rect x={286} y={236} width={216} height={164} rx={8} fill={mixHex(d, "#000", 0.55)} />
        <g clipPath={`url(#c${id})`}>
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(${286 + i * 108 + (i ? 1 : -1) * (1 - s) * 78} 236)`}>
              <rect width={108} height={166} fill={`url(#d${id})`} stroke={d} strokeWidth={7} />
              <path d="M20 96L84 30M20 126L84 62" stroke="#FFF" strokeOpacity={0.55} strokeWidth={8} strokeLinecap="round" />
            </g>
          ))}
        </g>
        <rect x={262} y={212} width={264} height={28} rx={12} fill={d} />
        <rect x={40} y={398} width={708} height={16} rx={8} fill={mixHex(d, "#000", 0.2)} />
      </svg>
    );
  }
  const cols = kind === "gov" ? [96, 178, 260, 420, 502, 584] : [118, 214, 466, 562];
  return (
    <svg width={w} height={w * 0.68} viewBox="0 0 680 462" style={{ overflow: "visible", display: "block", ...style }}>
      <defs>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="0.7" y2="1"><stop offset="0" stopColor={mixHex(roof, "#FFF", tone === "lime" ? 0.42 : 0.24)} /><stop offset="0.55" stopColor={roof} /><stop offset="1" stopColor={mixHex(roof, "#000", 0.22)} /></linearGradient>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF" /><stop offset="0.45" stopColor="#F4F7F3" /><stop offset="1" stopColor={mixHex("#FFF", d, 0.3)} /></linearGradient>
        <linearGradient id={`k${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(d, "#FFF", 0.62)} /><stop offset="1" stopColor={mixHex(d, "#FFF", 0.78)} /></linearGradient>
      </defs>
      <ellipse cx={350} cy={446} rx={318} ry={18} fill="rgba(11,21,18,0.24)" style={{ filter: "blur(11px)" }} />
      <rect x={84} y={178} width={512} height={206} fill={`url(#k${id})`} />
      <path d="M292 384V268a48 48 0 0 1 96 0V384Z" fill={mixHex(d, "#000", 0.12)} />
      <path d="M340 222V384" stroke={mixHex(d, "#FFF", 0.32)} strokeWidth={4} />
      <circle cx={352} cy={312} r={5} fill={METAL.gold[1]} />
      {cols.map((x) => (
        <g key={x}>
          <rect x={x - 21} y={190} width={42} height={190} fill={`url(#c${id})`} />
          <path d={`M${x - 7} 198V372M${x + 6} 198V372`} stroke={d} strokeOpacity={0.13} strokeWidth={3} />
          <rect x={x - 29} y={178} width={58} height={17} rx={5} fill={wall} />
          <rect x={x - 29} y={371} width={58} height={17} rx={5} fill={wall} />
        </g>
      ))}
      <path d="M326 18Q340 10 354 18L648 138Q660 144 660 154V160H20V154Q20 144 32 138Z" fill={`url(#r${id})`} style={{ filter: "drop-shadow(0 10px 10px rgba(11,21,18,0.20))" }} />
      <path d="M338 36L96 136H584Z" fill="#000" opacity={0.1} />
      <circle cx={340} cy={98} r={25} fill={wall} opacity={0.94} />
      {kind === "bank" ? <text x={340} y={110} textAnchor="middle" fontFamily={fontHeading} fontWeight={800} fontSize={32} fill={d}>रू</text> : <path d="M330 86h20v14q0 9-10 14q-10-5-10-14Z" fill={d} />}
      <rect x={44} y={156} width={592} height={26} rx={7} fill={wall} />
      <rect x={44} y={174} width={592} height={8} fill={d} opacity={0.14} />
      <rect x={62} y={386} width={556} height={22} rx={5} fill={wall} />
      <rect x={40} y={406} width={600} height={22} rx={5} fill={shade} />
      <rect x={18} y={426} width={644} height={22} rx={6} fill={mixHex("#FFF", d, 0.26)} />
    </svg>
  );
};

/** Neutral person: a lit bust on a toned disc (no face, so it never reads as a cartoon). */
export const Bust: React.FC<{ size?: number; tone?: Tone; fill?: string; dim?: number; style?: React.CSSProperties }> = ({ size = 190, tone = "lime", fill, dim = 0, style }) => {
  const id = useId();
  const f = fill ?? TONE[tone].flat;
  const pale = /^#/.test(f) && f.toUpperCase() !== "#FFFFFF" ? f : mixHex("#FFFFFF", colors.deep, 0.14);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: "visible", display: "block", filter: `drop-shadow(0 ${size * 0.05}px ${size * 0.07}px rgba(11,21,18,0.24)) grayscale(${dim})`, ...style }}>
      <defs>
        <linearGradient id={`d${id}`} x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stopColor={mixHex(pale, "#FFF", 0.42)} /><stop offset="0.55" stopColor={pale} /><stop offset="1" stopColor={mixHex(pale, colors.deep, 0.2)} /></linearGradient>
        <linearGradient id={`p${id}`} x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#FFF" /><stop offset="1" stopColor={mixHex("#FFFFFF", colors.deep, 0.16)} /></linearGradient>
        <clipPath id={`c${id}`}><circle cx={50} cy={50} r={45} /></clipPath>
      </defs>
      <circle cx={50} cy={50} r={50} fill="#FFF" />
      <circle cx={50} cy={50} r={45.5} fill={`url(#d${id})`} />
      <g clipPath={`url(#c${id})`} style={{ filter: "drop-shadow(0 2px 2px rgba(11,21,18,0.22))" }}>
        <path d="M14 104C14 76 29 65 50 65S86 76 86 104Z" fill={`url(#p${id})`} />
        <circle cx={50} cy={41} r={17.5} fill={`url(#p${id})`} />
      </g>
    </svg>
  );
};

/** Desk-calendar leaf. `flip` 0–1 folds the page up (use 0→1→0 around a change). */
export const CalendarLeaf: React.FC<{ size?: number; month?: string; day: string | number; flip?: number; tone?: "red" | "lime" | "deep"; style?: React.CSSProperties }> = ({ size = 260, month = "", day, flip = 0, tone = "red", style }) => {
  const head = size * 0.29;
  return (
    <div style={{ position: "relative", width: size, height: size * 1.08, ...style }}>
      {[8, 4].map((o) => <div key={o} style={{ position: "absolute", left: o * 1.4, right: o * 1.4, top: size * 0.3, bottom: -o * 1.5, borderRadius: size * 0.13, background: mixHex("#FFFFFF", colors.deep, o === 8 ? 0.16 : 0.08), boxShadow: o === 8 ? LIFT[2] : undefined }} />)}
      <div style={{ position: "absolute", inset: 0, borderRadius: size * 0.13, background: "linear-gradient(180deg, #FFFFFF 40%, #F1F4EF 100%)", boxShadow: EDGE, overflow: "hidden" }}>
        <div style={{ ...center, height: head, background: TONE[tone].bg, paddingTop: size * 0.075, boxSizing: "border-box", ...type("title", Math.max(20, Math.min(size * 0.14, (size * 1.05) / Math.max(4, month.length))), TONE[tone].fg), letterSpacing: size * 0.008 }}>{month}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: head, height: 10, background: "linear-gradient(180deg, rgba(11,21,18,0.14), transparent)" }} />
        <div style={{ ...center, position: "absolute", left: 0, right: 0, top: head, bottom: 0, ...type("number", size * (String(day).length > 2 ? 0.34 : 0.5)), fontWeight: 800, transform: `perspective(${size * 3}px) rotateX(${flip * 78}deg)`, transformOrigin: "50% 0%", opacity: 1 - flip * 0.35 }}>{day}</div>
      </div>
      {[0.28, 0.72].map((k) => (
        <div key={k} style={{ position: "absolute", left: size * k - size * 0.028, top: -size * 0.075, width: size * 0.052, height: size * 0.135, borderRadius: 99, background: "linear-gradient(90deg, #F7F9F8, #A9B5B0 55%, #5E6B65)", boxShadow: "0 3px 5px rgba(11,21,18,0.3)" }} />
      ))}
    </div>
  );
};

/** Glass jar of notes or coins. `fill` 0–1; `tone` is [top, bottom] of the contents. */
export const GlassJar: React.FC<{ w: number; h: number; fill: number; tone: readonly [string, string]; wobble?: number }> = ({ w, h, fill, tone, wobble = 0 }) => {
  const id = useId();
  const f = clamp01(fill);
  const lid = h * 0.13;
  const y0 = lid + h * 0.05;
  const r = w * 0.2;
  const body = `M${w * 0.17} ${y0 - 6}V${y0}C${w * 0.17} ${y0 + h * 0.05} ${w * 0.03} ${y0 + h * 0.05} ${w * 0.03} ${y0 + h * 0.16}V${h - r}Q${w * 0.03} ${h} ${w * 0.03 + r} ${h}H${w * 0.97 - r}Q${w * 0.97} ${h} ${w * 0.97} ${h - r}V${y0 + h * 0.16}C${w * 0.97} ${y0 + h * 0.05} ${w * 0.83} ${y0 + h * 0.05} ${w * 0.83} ${y0}V${y0 - 6}Z`;
  const level = h - 8 - (h - y0 - h * 0.13) * f;
  const nh = Math.max(15, h * 0.062);
  const rows = Math.ceil((h - level) / nh);
  return (
    <svg width={w} height={h} style={{ overflow: "visible", position: "absolute", inset: 0 }}>
      <defs>
        <clipPath id={`b${id}`}><path d={body} /></clipPath>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={tone[1]} /><stop offset="0.3" stopColor={tone[0]} /><stop offset="0.7" stopColor={tone[0]} /><stop offset="1" stopColor={tone[1]} /></linearGradient>
        <linearGradient id={`v${id}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8FA69C" stopOpacity={0.42} /><stop offset="0.13" stopColor="#FFF" stopOpacity={0.14} /><stop offset="0.8" stopColor="#FFF" stopOpacity={0.04} /><stop offset="1" stopColor="#6F8A7F" stopOpacity={0.42} /></linearGradient>
        <linearGradient id={`l${id}`} x1="0" y1="0" x2="1" y2="0">{stops([METAL.gold[2], METAL.gold[0], METAL.gold[1], METAL.gold[2], METAL.gold[3]], [0, 0.2, 0.5, 0.8, 1])}</linearGradient>
      </defs>
      <ellipse cx={w * 0.54} cy={h - 2} rx={w * 0.5} ry={h * 0.035} fill="rgba(11,21,18,0.28)" style={{ filter: "blur(8px)" }} />
      <path d={body} fill="#F4F9F6" fillOpacity={0.9} />
      <g clipPath={`url(#b${id})`}>
        {f > 0.005 ? Array.from({ length: rows }, (_, i) => {
          const y = h - (i + 1) * nh;
          const top = i === rows - 1;
          return (
            <g key={i} transform={`translate(${Math.sin(i * 2.3) * w * 0.012} ${top ? wobble * 3 : 0})`}>
              <rect x={w * 0.05} y={Math.max(level, y)} width={w * 0.9} height={nh - 1.5} rx={3} fill={`url(#g${id})`} />
              <rect x={w * 0.42} y={Math.max(level, y)} width={w * 0.16} height={nh - 1.5} fill="#FFF" opacity={0.42} />
              <rect x={w * 0.05} y={Math.max(level, y)} width={w * 0.9} height={2} fill="#FFF" opacity={0.4} />
            </g>
          );
        }) : null}
        <rect x={0} y={y0 - 8} width={w} height={h - y0 + 8} fill={`url(#v${id})`} />
      </g>
      <path d={body} fill="none" stroke="#9DB3AA" strokeOpacity={0.75} strokeWidth={2.5} />
      <path d={`M${w * 0.115} ${y0 + h * 0.2}V${h - h * 0.17}`} stroke="#FFF" strokeOpacity={0.92} strokeWidth={w * 0.045} strokeLinecap="round" />
      <path d={`M${w * 0.885} ${y0 + h * 0.24}V${h * 0.62}`} stroke="#FFF" strokeOpacity={0.55} strokeWidth={w * 0.022} strokeLinecap="round" />
      <rect x={w * 0.115} y={0} width={w * 0.77} height={lid} rx={lid * 0.28} fill={`url(#l${id})`} />
      {Array.from({ length: 17 }, (_, i) => <rect key={i} x={w * (0.15 + i * 0.0425)} y={lid * 0.3} width={2} height={lid * 0.58} fill={METAL.gold[4]} opacity={0.22} />)}
      <rect x={w * 0.14} y={lid * 0.1} width={w * 0.72} height={3} rx={2} fill="#FFF" opacity={0.75} />
    </svg>
  );
};

/** One share / unit block: soft-edged tile, lit from the top. */
export const blockStyle = (fill: string, s: number): React.CSSProperties => ({
  borderRadius: Math.max(4, s * 0.24),
  background: lit(fill),
  boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.4), 0 ${Math.max(1, s * 0.05)}px ${Math.max(2, s * 0.12)}px rgba(11,21,18,0.22)`,
});
