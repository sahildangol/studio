// share-story-kit — FinShark share objects taken from reels 2026-12-003 (IPO premium) and 2026-12-002 (book close),
// redrawn in the studio look: ShareCertificate (the printed price, the premium that grows on top, a lock) and BookCloseGate
// (book-close date, who is in and who bought too late). For numbered Meroshare steps use the engine's NumberedSteps.
// Cue-timed: `t` = scene clock, cue times in seconds. No real company names, logos or certificate designs.
import React from "react";
import { clamp01, colors, mixHex, rgba } from "../../../../engine/src/theme";
import { Bust, CalendarLeaf, Padlock, StatusMark, Surface, Tag } from "../../../../engine/src/reusable/LookKit";
import { EDGE_TONE, LIFT, TONE, appear, fitSize, leave, settle, type } from "../../../../engine/src/reusable/look";
import { glide, ramp } from "../../../../engine/src/reusable/motion";

/** A share as a printed certificate with its face value. On `premiumAt` a lime block rises behind it with the extra the
 *  company asks for; `total` then replaces the caption under it. `lockAt` drops a padlock (promoter lock-in). */
export const ShareCertificate: React.FC<{
  t: number;
  at: number;
  price?: string;
  title?: string;
  caption?: string;
  premiumAt?: number;
  premium?: string;
  total?: string;
  totalAt?: number;
  lockAt?: number;
  out?: number;
  x?: number;
  y?: number;
  w?: number;
}> = ({ t, at, price = "Rs 100", title = "Share · 1 kitta", caption = "Face value", premiumAt, premium = "+ Premium", total, totalAt = 1e9, lockAt, out, x = 540, y = 820, w = 720 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t < at) return null;
  const h = w * 0.64;
  const g = premiumAt === undefined ? 0 : glide(t, premiumAt, premiumAt + 0.75);
  const line = mixHex(colors.deep, "#FFFFFF", 0.45);
  const lock = lockAt === undefined ? 0 : settle(t, lockAt);
  const swap = glide(t, totalAt, totalAt + 0.3);
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, ...appear(t, at, out, { rise: 60 }) }}>
      {g > 0 ? (
        <div style={{ position: "absolute", left: 44, right: 44, top: -200 * g, height: 320, borderRadius: 40, background: TONE.lime.bg, boxShadow: `${EDGE_TONE}, ${LIFT[2]}` }}>
          <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", ...type("number", fitSize(premium, w - 180, 88, 0.6), TONE.lime.fg), whiteSpace: "nowrap", opacity: clamp01(g * 2.4 - 1.2) }}>{premium}</div>
        </div>
      ) : null}
      <Surface w={w} h={h} r={36} lift={3} style={{ background: `linear-gradient(170deg, #FFFFFF 0%, ${mixHex("#FFFFFF", colors.deep, 0.045)} 100%)` }}>
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <pattern id={`w${id}`} width={44} height={22} patternUnits="userSpaceOnUse"><path d="M0 11Q11 0 22 11T44 11" fill="none" stroke={line} strokeOpacity={0.2} strokeWidth={1.6} /></pattern>
            <clipPath id={`c${id}`}><path d={`M30 30H${w - 30}V${h - 30}H30ZM60 60V${h - 60}H${w - 60}V60Z`} clipRule="evenodd" /></clipPath>
          </defs>
          {/* engraved guilloche border: two phase-shifted waves per side */}
          <rect x={30} y={30} width={w - 60} height={h - 60} rx={18} fill="none" stroke={line} strokeOpacity={0.55} strokeWidth={2.5} />
          <rect x={60} y={60} width={w - 120} height={h - 120} rx={10} fill="none" stroke={line} strokeOpacity={0.55} strokeWidth={2.5} />
          <g clipPath={`url(#c${id})`} fill="none" stroke={line} strokeOpacity={0.7} strokeWidth={2}>
            {[45, h - 45].map((yy) => [0, 1].map((k) => <path key={`${yy}${k}`} d={`M22 ${yy}${Array.from({ length: Math.ceil(w / 30) }, (_, i) => `q7.5 ${(i + k) % 2 ? 18 : -18} 15 0t15 0`).join("")}`} />))}
            {[45, w - 45].map((xx) => [0, 1].map((k) => <path key={`${xx}${k}`} d={`M${xx} 22${Array.from({ length: Math.ceil(h / 30) }, (_, i) => `q${(i + k) % 2 ? 18 : -18} 7.5 0 15t0 15`).join("")}`} />))}
          </g>
          <rect x={64} y={64} width={w - 128} height={h - 128} rx={8} fill={`url(#w${id})`} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={type("label", 36)}>{title}</div>
          <div style={{ ...type("display", fitSize(price, w - 190, 156, 0.6)), marginTop: 14, whiteSpace: "nowrap" }}>{price}</div>
          <div style={{ position: "relative", height: 62, marginTop: 22, width: w - 160 }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", opacity: 1 - swap }}><Tag tone="tint" size={36} lift={0}>{caption}</Tag></div>
            {total ? <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", opacity: swap }}><Tag tone="deep" size={38}>{total}</Tag></div> : null}
          </div>
        </div>
      </Surface>
      {lock > 0 ? <div style={{ position: "absolute", right: -46, top: -70, opacity: clamp01(lock * 2), transform: `translateY(${(1 - lock) * -60}px)` }}><Padlock size={170} open={1 - glide(t, (lockAt ?? 0) + 0.25, (lockAt ?? 0) + 0.45)} /></div> : null}
    </div>
  );
};

/** Book close as a turnstile. The calendar shows the date; whoever holds the share before it passes (tick), whoever buys
 *  after it stays outside (cross). `closeAt` slides the bar out of the post. */
export const BookCloseGate: React.FC<{
  t: number;
  at: number;
  month: string;
  day: string | number;
  closeAt: number;
  inAt: number;
  lateAt: number;
  title?: string;
  inLabel?: string;
  lateLabel?: string;
  out?: number;
  top?: number;
}> = ({ t, at, month, day, closeAt, inAt, lateAt, title = "Book close", inLabel = "Demat ma share", lateLabel = "Pachhi kinne", out, top = 270 }) => {
  if (t < at) return null;
  const shut = glide(t, closeAt, closeAt + 0.5);
  const o = leave(t, out);
  const person = (cx: number, when: number, label: string, ok: boolean): React.ReactNode =>
    t < when ? null : (
      <div style={{ position: "absolute", left: cx - 220, top: top + 610, width: 440, display: "flex", flexDirection: "column", alignItems: "center", ...appear(t, when, undefined, { rise: 0, x: ok ? 90 : 60 }) }}>
        <div style={{ position: "relative" }}>
          <Bust size={230} tone={ok ? "lime" : "mute"} dim={ok ? 0 : 0.6 * ramp(t, when + 0.4, 0.4)} />
          <div style={{ position: "absolute", right: -26, top: -14 }}><StatusMark kind={ok ? "check" : "x"} size={96} p={ramp(t, when + 0.35, 0.45)} /></div>
        </div>
        <div style={{ marginTop: 34 }}><Tag tone={ok ? "paper" : "mute"} size={40} lift={ok ? 1 : 0}>{label}</Tag></div>
      </div>
    );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", alignItems: "center", gap: 48, ...appear(t, at) }}>
        <CalendarLeaf size={300} month={month} day={day} tone="deep" />
        <div style={type("title", 78)}>{title.split(" ").map((s) => <div key={s}>{s}</div>)}</div>
      </div>
      {/* floor, post and bar */}
      <svg width={1080} height={620} viewBox="0 0 1080 620" style={{ position: "absolute", left: 0, top: top + 450, overflow: "visible", opacity: ramp(t, at + 0.2, 0.4) }}>
        <defs>
          <linearGradient id="bcg-post" x1="0" x2="1"><stop offset="0" stopColor="#8A9791" /><stop offset="0.35" stopColor="#4A5751" /><stop offset="1" stopColor="#141B18" /></linearGradient>
        </defs>
        <ellipse cx={540} cy={566} rx={90} ry={15} fill="#0B1512" opacity={0.16} />
        <defs><clipPath id="bcg-bar"><rect x={540} y={80} width={440 * shut} height={36} rx={18} /></clipPath></defs>
        <rect x={540} y={92} width={440 * shut} height={36} rx={18} fill="#0B1512" opacity={0.1} />
        <g clipPath="url(#bcg-bar)">
          <g transform={`translate(${-440 * (1 - shut)} 0)`}>
            <rect x={540} y={80} width={440} height={36} fill={TONE.red.flat} />
            {[0, 1, 2, 3].map((k) => <path key={k} d={`M${618 + k * 92} 80h40l-18 36h-40Z`} fill="#FFFFFF" opacity={0.94} />)}
            <rect x={540} y={82} width={440} height={9} fill="#FFFFFF" opacity={0.3} />
          </g>
        </g>
        <rect x={510} y={60} width={60} height={506} rx={22} fill="url(#bcg-post)" />
        <circle cx={540} cy={98} r={23} fill={mixHex(TONE.gold.flat, "#FFFFFF", 0.1)} stroke={rgba("#0B1512", 0.25)} strokeWidth={3} />
      </svg>
      {person(262, inAt, inLabel, true)}
      {person(818, lateAt, lateLabel, false)}
    </div>
  );
};
