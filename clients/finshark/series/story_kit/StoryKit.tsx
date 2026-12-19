// story-kit — FinShark story objects the Dec 2026 scripts need that the engine doesn't have yet.
// Before using, check the engine first: notice / rate-table crops → MediaKit ScreenshotZoom; receipts → AppFlowKit
// WalletTxnCard; hotlines → PhoneDial; crowds → PeopleGrid; formulas → EquationBar; money flow → BilateralConduit.
// Original, generic drawings: no real bank, wallet, remittance or company logos or names; dummy data only.
// Every export is cue-timed in seconds: pass `t` (scene clock, useClock(start)) and cue times.
// Default numbers are DUMMY preview values: always pass the job's checked figures (content rule 9).
import React from "react";
import { Check, MessageSquare, Phone, PhoneOff, ShieldCheck, X } from "lucide-react";
import { clamp01, colors, font, fontHeading } from "../../../../engine/src/theme";
import { glide, ramp, springIn } from "../../../../engine/src/reusable/motion";

const INK = colors.ink;
const LIME = colors.positive;
const RED = colors.negative;
const GREEN = colors.captionGreenOnPaper;

const fade = (t: number, out?: number): number => (out === undefined ? 1 : 1 - ramp(t, out, 0.3));

/** Nepali digit grouping: 251415 → "2,51,415". */
export const npr = (n: number): string => Math.round(n).toLocaleString("en-IN");

// ---------------------------------------------------------------------------
// 1. RollingNumber — counter that rolls to a value on its cue (hooks)
// ---------------------------------------------------------------------------

/** Big number rolling from `from` to `to` between `at` and `at + dur`. `prefix`/`suffix` e.g. "Rs " / " kam". */
export const RollingNumber: React.FC<{
  t: number;
  x?: number;
  y?: number;
  from?: number;
  to: number;
  at: number;
  dur?: number;
  prefix?: string;
  suffix?: string;
  size?: number;
  color?: string;
  sign?: "" | "+" | "−";
  out?: number;
}> = ({ t, x = 540, y = 900, from = 0, to, at, dur = 0.9, prefix = "", suffix = "", size = 180, color = INK, sign = "", out }) => {
  const o = fade(t, out);
  const p = springIn(t, at, 200, 14);
  if (o <= 0 || p <= 0) return null;
  const v = from + (to - from) * glide(t, at, at + dur);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * p})`,
        opacity: Math.min(1, p * 1.6) * o,
        fontFamily: fontHeading,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: -size * 0.03,
        color,
        whiteSpace: "nowrap",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {sign}
      {prefix}
      {npr(v)}
      {suffix ? <span style={{ fontSize: size * 0.4, letterSpacing: 0 }}>{suffix}</span> : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. IncomingCallCard — generic "Bank" call, trigger words get ✕
// ---------------------------------------------------------------------------

/**
 * Generic incoming call ("Bank", no branding). `words` = the scam's trigger words as chips that appear at their
 * cue and get a red ✕ at `xAt`. `bigXAt` stamps a big ✕ over the whole card.
 */
export const IncomingCallCard: React.FC<{
  t: number;
  x?: number;
  y?: number;
  caller?: string;
  sub?: string;
  at?: number;
  out?: number;
  words?: { text: string; at: number; xAt?: number }[];
  bigXAt?: number;
  width?: number;
}> = ({ t, x = 540, y = 820, caller = "Bank", sub = "Incoming call…", at = 0, out, words = [], bigXAt, width = 760 }) => {
  const o = fade(t, out);
  const p = springIn(t, at, 190, 14);
  if (o <= 0 || p <= 0) return null;
  const ring = Math.sin(t * 18) * Math.max(0, 1 - (t - at) / 1.2) * 3;
  const bx = bigXAt !== undefined ? springIn(t, bigXAt, 230, 11) : 0;
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y, width, transform: `translateY(-50%) scale(${0.8 + 0.2 * p})`, opacity: Math.min(1, p * 1.6) * o }}>
      <div style={{ position: "relative", borderRadius: 48, background: INK, color: "#FFFFFF", padding: "56px 48px 48px", boxShadow: "0 30px 70px rgba(23,33,28,0.28)", fontFamily: font }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ width: 130, height: 130, borderRadius: 99, background: "#2B3A32", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${ring}deg)` }}>
            <Phone size={64} strokeWidth={2.4} color="#FFFFFF" />
          </div>
          <div>
            <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 68 }}>{caller}</div>
            <div style={{ fontWeight: 600, fontSize: 32, opacity: 0.7 }}>{sub}</div>
          </div>
        </div>
        {words.length ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 40 }}>
            {words.map((w) => {
              const wp = springIn(t, w.at, 220, 13);
              const xp = w.xAt !== undefined ? springIn(t, w.xAt, 240, 12) : 0;
              if (wp <= 0) return null;
              return (
                <div
                  key={w.text}
                  style={{
                    position: "relative",
                    padding: "14px 26px",
                    borderRadius: 999,
                    background: "#FFFFFF",
                    color: INK,
                    fontFamily: fontHeading,
                    fontWeight: 900,
                    fontSize: 40,
                    transform: `scale(${wp})`,
                    opacity: 1 - 0.35 * xp,
                  }}
                >
                  {w.text}
                  {xp > 0 ? (
                    <div style={{ position: "absolute", right: -16, top: -18, width: 54, height: 54, borderRadius: 99, background: RED, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${xp})`, border: `3px solid ${INK}` }}>
                      <X size={34} strokeWidth={4} color="#FFFFFF" />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : null}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 48, padding: "0 40px" }}>
          <div style={{ width: 120, height: 120, borderRadius: 99, background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <PhoneOff size={56} strokeWidth={2.6} color="#FFFFFF" />
          </div>
          <div style={{ width: 120, height: 120, borderRadius: 99, background: "#3A4A41", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.6 }}>
            <Phone size={56} strokeWidth={2.6} color="#FFFFFF" />
          </div>
        </div>
        {bx > 0 ? (
          <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 40, width: "calc(100% - 80px)", height: "calc(100% - 80px)", transform: `scale(${bx})`, opacity: 0.92 }}>
            <path d="M 12 12 L 88 88 M 88 12 L 12 88" stroke={RED} strokeWidth={11} strokeLinecap="round" />
          </svg>
        ) : null}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. PegChain — AED → USD → INR → NPR
// ---------------------------------------------------------------------------

/**
 * Vertical chain of currency nodes. Each link appears at `links[i].at`; `tightenAt` + `tightenIndex` pulses one link
 * red (e.g. USD–INR); the NPR money stack shrinks from `shrinkAt`.
 */
export const PegChain: React.FC<{
  t: number;
  nodes?: { code: string; label?: string }[];
  linkAt?: number[];
  tightenIndex?: number;
  tightenAt?: number;
  shrinkAt?: number;
  out?: number;
  top?: number;
}> = ({
  t,
  nodes = [
    { code: "AED", label: "Dirham" },
    { code: "USD", label: "Dollar" },
    { code: "INR", label: "IC" },
    { code: "NPR", label: "Rupaiya" },
  ],
  linkAt = [0, 0.6, 1.2, 1.8],
  tightenIndex = 1,
  tightenAt,
  shrinkAt,
  out,
  top = 430,
}) => {
  const o = fade(t, out);
  if (o <= 0) return null;
  const GAP = 250;
  const tight = tightenAt !== undefined ? ramp(t, tightenAt, 0.4) : 0;
  const shrink = shrinkAt !== undefined ? glide(t, shrinkAt, shrinkAt + 1) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {nodes.map((n, i) => {
        const p = springIn(t, linkAt[i] ?? i * 0.6, 200, 14);
        const yy = top + i * GAP;
        const last = i === nodes.length - 1;
        const linkP = i > 0 ? ramp(t, (linkAt[i] ?? i * 0.6) - 0.15, 0.3) : 0;
        const isTight = i - 1 === tightenIndex && tight > 0;
        return (
          <React.Fragment key={n.code}>
            {i > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: 540 - 9,
                  top: yy - GAP + 150,
                  width: 18,
                  height: (GAP - 150) * linkP,
                  borderRadius: 9,
                  background: isTight ? RED : INK,
                  transform: isTight ? `scaleX(${1 + 0.6 * Math.abs(Math.sin(t * 10))})` : "none",
                }}
              />
            ) : null}
            <div
              style={{
                position: "absolute",
                left: 540 - 260,
                top: yy,
                width: 520,
                height: 150,
                borderRadius: 36,
                background: last ? LIME : "#FFFFFF",
                border: `5px solid ${INK}`,
                boxShadow: "0 16px 36px rgba(23,33,28,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 40px",
                transform: `scale(${0.6 + 0.4 * p})`,
                opacity: Math.min(1, p * 1.6),
                boxSizing: "border-box",
              }}
            >
              <span style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 72, color: INK }}>{n.code}</span>
              <span style={{ fontFamily: font, fontWeight: 700, fontSize: 34, color: colors.muted }}>{n.label}</span>
            </div>
            {last && shrinkAt !== undefined ? (
              <div style={{ position: "absolute", left: 540 + 300, top: yy + 150, display: "flex", flexDirection: "column-reverse", gap: 6 }}>
                {Array.from({ length: Math.max(1, Math.round(6 * (1 - 0.6 * shrink))) }, (_, k) => (
                  <div key={k} style={{ width: 120, height: 22, borderRadius: 5, background: k === 0 ? LIME : "#DDF7C8", border: `3px solid ${INK}` }} />
                ))}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. QuoteCards — rate vs payout
// ---------------------------------------------------------------------------

/** Two generic quote cards side by side (no brands). The payout row of `highlight` lights at `highlightAt`; gap chip at `gapAt`. */
export const QuoteCards: React.FC<{
  t: number;
  cards?: { title: string; rate: string; fee: string; payout: string; at: number }[];
  highlight?: number;
  highlightAt?: number;
  gap?: string;
  gapAt?: number;
  out?: number;
  top?: number;
}> = ({
  t,
  cards = [
    { title: "Quote A", rate: "Rs 36.40", fee: "Rs 0", payout: "Rs 72,800", at: 0 },
    { title: "Quote B", rate: "Rs 36.90", fee: "Rs 400", payout: "Rs 73,400", at: 0.4 },
  ],
  highlight = 1,
  highlightAt,
  gap,
  gapAt,
  out,
  top = 600,
}) => {
  const o = fade(t, out);
  if (o <= 0) return null;
  const g = gapAt !== undefined ? springIn(t, gapAt, 220, 12) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", gap: 36 }}>
        {cards.map((c, i) => {
          const p = springIn(t, c.at, 200, 14);
          const lit = highlight === i && highlightAt !== undefined ? ramp(t, highlightAt, 0.3) : 0;
          return (
            <div
              key={c.title}
              style={{
                flex: 1,
                borderRadius: 36,
                background: "#FFFFFF",
                border: `5px solid ${lit > 0 ? GREEN : INK}`,
                boxShadow: "0 18px 40px rgba(23,33,28,0.12)",
                padding: "36px 32px",
                fontFamily: font,
                transform: `translateY(${(1 - p) * 50}px)`,
                opacity: Math.min(1, p * 1.6),
              }}
            >
              <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 46, color: INK, marginBottom: 22 }}>{c.title}</div>
              {(
                [
                  ["Rate", c.rate],
                  ["Fee", c.fee],
                ] as const
              ).map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 700, padding: "10px 0", borderBottom: `2px solid ${colors.hairline}` }}>
                  <span style={{ color: colors.muted }}>{k}</span>
                  <span>{v}</span>
                </div>
              ))}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 18,
                  padding: "14px 16px",
                  borderRadius: 18,
                  background: lit > 0 ? LIME : colors.trackBg,
                  fontSize: 34,
                  fontWeight: 900,
                }}
              >
                <span>Payout</span>
                <span style={{ fontFamily: fontHeading }}>{c.payout}</span>
              </div>
            </div>
          );
        })}
      </div>
      {gap && g > 0 ? (
        <div
          style={{
            position: "absolute",
            left: 540,
            top: top + 560,
            transform: `translateX(-50%) scale(${g})`,
            padding: "18px 40px",
            borderRadius: 999,
            background: INK,
            color: LIME,
            fontFamily: fontHeading,
            fontWeight: 900,
            fontSize: 56,
            whiteSpace: "nowrap",
          }}
        >
          {gap}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5. JewelleryBill — gold rate + making + tax = total
// ---------------------------------------------------------------------------

/** Simple jewellery bill. Lines appear on their cue and highlight at `lightAt`; total rolls in at `totalAt`. */
export const JewelleryBill: React.FC<{
  t: number;
  lines?: { label: string; amount: number; at: number; lightAt?: number }[];
  totalAt?: number;
  title?: string;
  out?: number;
  top?: number;
}> = ({
  t,
  lines = [
    { label: "Sun (1 tola)", amount: 251415, at: 0, lightAt: 1.2 },
    { label: "Jyala (making)", amount: 12000, at: 0.4, lightAt: 1.6 },
    { label: "Kar (tax)", amount: 2640, at: 0.8, lightAt: 2.0 },
  ],
  totalAt,
  title = "Bill",
  out,
  top = 460,
}) => {
  const o = fade(t, out);
  if (o <= 0) return null;
  const total = lines.reduce((s, l) => s + l.amount, 0);
  const tp = totalAt !== undefined ? glide(t, totalAt, totalAt + 0.8) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 140,
        right: 140,
        top,
        padding: "50px 48px 40px",
        background: "#FFFFFF",
        border: `5px solid ${INK}`,
        borderRadius: 24,
        boxShadow: "0 24px 50px rgba(23,33,28,0.14)",
        fontFamily: font,
        opacity: o,
      }}
    >
      <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 56, color: INK, borderBottom: `4px dashed ${INK}33`, paddingBottom: 18, marginBottom: 18 }}>{title}</div>
      {lines.map((l) => {
        const p = ramp(t, l.at, 0.3);
        const lit = l.lightAt !== undefined ? ramp(t, l.lightAt, 0.3) : 0;
        return (
          <div
            key={l.label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 40,
              fontWeight: 800,
              padding: "16px 14px",
              margin: "0 -14px",
              borderRadius: 14,
              background: lit > 0 ? `rgba(125,245,39,${0.45 * lit})` : "transparent",
              opacity: p,
              transform: `translateX(${(1 - p) * -30}px)`,
            }}
          >
            <span>{l.label}</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>Rs {npr(l.amount)}</span>
          </div>
        );
      })}
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: fontHeading, fontWeight: 900, fontSize: 52, borderTop: `4px solid ${INK}`, marginTop: 18, paddingTop: 22 }}>
        <span>Jamma</span>
        <span style={{ fontVariantNumeric: "tabular-nums", opacity: totalAt === undefined || t >= totalAt ? 1 : 0.25 }}>Rs {npr(totalAt === undefined ? total : total * tp)}</span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 6. FamilyUnderRoof — government building (text label) + five family figures
// ---------------------------------------------------------------------------

const Figure: React.FC<{ h: number; fill: string }> = ({ h, fill }) => (
  <svg width={h * 0.5} height={h} viewBox="0 0 50 100">
    <circle cx={25} cy={18} r={14} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
    <path d="M 6 98 V 52 Q 6 36 25 36 Q 44 36 44 52 V 98 Z" fill={fill} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
  </svg>
);

/** Illustrated government building (label is plain text, no emblem); five family figures step under it from `familyAt`. */
export const FamilyUnderRoof: React.FC<{ t: number; label?: string; at?: number; familyAt?: number; out?: number; top?: number }> = ({
  t,
  label = "Swasthya Bima Board",
  at = 0,
  familyAt,
  out,
  top = 430,
}) => {
  const o = fade(t, out);
  const p = springIn(t, at, 190, 14);
  if (o <= 0 || p <= 0) return null;
  const fam: [number, string][] = [
    [300, "#DDF7C8"],
    [280, LIME],
    [190, "#FFE7A3"],
    [160, "#E4E9F7"],
    [260, "#FFFFFF"],
  ];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 90, top, width: 900, transform: `scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.6) }}>
        <svg width={900} height={420} viewBox="0 0 900 420">
          <path d="M 30 150 L 450 20 L 870 150 Z" fill={LIME} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <rect x={60} y={150} width={780} height={34} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
          {[130, 270, 410, 490, 630, 770].map((cx) => (
            <rect key={cx} x={cx - 22} y={186} width={44} height={190} fill="#FFFFFF" stroke={INK} strokeWidth={7} />
          ))}
          <rect x={30} y={376} width={840} height={36} fill="#FFFFFF" stroke={INK} strokeWidth={8} />
        </svg>
        <div style={{ textAlign: "center", fontFamily: fontHeading, fontWeight: 900, fontSize: 54, color: INK, marginTop: 10 }}>{label}</div>
      </div>
      {familyAt !== undefined ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: top + 560, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 26 }}>
          {fam.map(([h, fill], i) => {
            const fp = springIn(t, familyAt + i * 0.12, 200, 13);
            return (
              <div key={i} style={{ transform: `translateY(${(1 - fp) * 80}px)`, opacity: Math.min(1, fp * 1.6) }}>
                <Figure h={h} fill={fill} />
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 7. IdCardSlot — empty card outline fills three ways
// ---------------------------------------------------------------------------

/** Dashed empty ID-card outline (from `at`); then three ways to fill it appear: card, paper copy, phone screen (`waysAt`). */
export const IdCardSlot: React.FC<{ t: number; at?: number; waysAt?: [number, number, number]; labels?: [string, string, string]; out?: number; top?: number }> = ({
  t,
  at = 0,
  waysAt,
  labels = ["Card", "Photocopy", "Phone ma"],
  out,
  top = 500,
}) => {
  const o = fade(t, out);
  const p = springIn(t, at, 190, 14);
  if (o <= 0 || p <= 0) return null;
  const Card: React.FC<{ kind: number }> = ({ kind }) =>
    kind === 2 ? (
      <div style={{ width: 170, height: 300, borderRadius: 30, border: `6px solid ${INK}`, background: INK, padding: 10, boxSizing: "border-box" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 20, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 110, height: 70, borderRadius: 10, background: LIME, border: `4px solid ${INK}` }} />
        </div>
      </div>
    ) : (
      <div
        style={{
          width: 250,
          height: 160,
          borderRadius: kind === 0 ? 20 : 4,
          border: `5px solid ${INK}`,
          background: kind === 0 ? LIME : "#FFFFFF",
          position: "relative",
          boxShadow: kind === 1 ? "8px 8px 0 rgba(23,33,28,0.12)" : "none",
        }}
      >
        <div style={{ position: "absolute", left: 20, top: 28, width: 70, height: 90, borderRadius: 10, background: "#FFFFFF", border: `4px solid ${INK}` }} />
        {[34, 64, 94].map((yy) => (
          <div key={yy} style={{ position: "absolute", left: 110, top: yy, width: 110, height: 12, borderRadius: 6, background: kind === 0 ? INK : "#C9CFC8" }} />
        ))}
      </div>
    );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div
        style={{
          position: "absolute",
          left: 540 - 230,
          top,
          width: 460,
          height: 290,
          borderRadius: 34,
          border: `7px dashed ${INK}`,
          transform: `scale(${0.8 + 0.2 * p})`,
          opacity: Math.min(1, p * 1.6),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: fontHeading,
          fontWeight: 900,
          fontSize: 54,
          color: colors.muted,
        }}
      >
        ID card ?
      </div>
      {waysAt ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: top + 400, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 40 }}>
          {[0, 1, 2].map((k) => {
            const wp = springIn(t, waysAt[k], 210, 13);
            return (
              <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, transform: `scale(${wp})`, opacity: Math.min(1, wp * 1.6) }}>
                <Card kind={k} />
                <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 40, color: INK }}>{labels[k]}</div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 8. HospitalDoor — first visit ✓, second visit ✕
// ---------------------------------------------------------------------------

/** Hospital door with two visit badges: "1st ✓" at `firstAt`, "2nd ✕" at `secondAt` (labels editable). */
export const HospitalDoor: React.FC<{ t: number; at?: number; firstAt?: number; secondAt?: number; first?: string; second?: string; out?: number; top?: number }> = ({
  t,
  at = 0,
  firstAt,
  secondAt,
  first = "1st visit",
  second = "2nd visit",
  out,
  top = 420,
}) => {
  const o = fade(t, out);
  const p = springIn(t, at, 190, 14);
  if (o <= 0 || p <= 0) return null;
  const badge = (label: string, ok: boolean, cue: number | undefined) => {
    if (cue === undefined) return null;
    const b = springIn(t, cue, 220, 12);
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "20px 34px",
          borderRadius: 999,
          background: ok ? LIME : RED,
          color: ok ? INK : "#FFFFFF",
          border: `5px solid ${INK}`,
          fontFamily: fontHeading,
          fontWeight: 900,
          fontSize: 50,
          transform: `scale(${b})`,
          opacity: Math.min(1, b * 1.6),
        }}
      >
        {label} {ok ? <Check size={50} strokeWidth={4} /> : <X size={50} strokeWidth={4} />}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 540 - 250, top, transform: `scale(${0.85 + 0.15 * p})`, opacity: Math.min(1, p * 1.6) }}>
        <svg width={500} height={640} viewBox="0 0 250 320">
          <rect x={10} y={10} width={230} height={300} rx={12} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
          <rect x={60} y={110} width={130} height={200} rx={6} fill="#E4E9F7" stroke={INK} strokeWidth={6} />
          <line x1={125} y1={110} x2={125} y2={310} stroke={INK} strokeWidth={5} />
          <rect x={95} y={30} width={60} height={60} rx={10} fill={RED} stroke={INK} strokeWidth={5} />
          <path d="M 125 42 V 78 M 107 60 H 143" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: top + 700, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        {badge(first, true, firstAt)}
        {badge(second, false, secondAt)}
      </div>
    </div>
  );
};

/** Clamp helper re-export for scene code that maps cue progress. */
export const progress = (t: number, from: number, dur: number): number => clamp01((t - from) / dur);

// ---------------------------------------------------------------------------
// 9. AnumanScoreboard — estimate vs actual, with the error (price days)
// ---------------------------------------------------------------------------

/**
 * Honest scoreboard rows: date · FinShark's estimate · the published actual · the miss (Rs and %).
 * Each row's actual reveals at `actualAt`, then the miss chip. Pass only logged numbers (current-values.md).
 */
export const AnumanScoreboard: React.FC<{
  t: number;
  rows: { date: string; estimate: number; actual: number; at: number; actualAt?: number }[];
  title?: string;
  unit?: string;
  out?: number;
  top?: number;
}> = ({ t, rows, title = "Anuman vs bhau", unit = "1 tola", out, top = 520 }) => {
  const o = fade(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, opacity: o, fontFamily: font }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
        <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 56, color: INK }}>{title}</div>
        <div style={{ fontWeight: 700, fontSize: 30, color: colors.muted }}>{unit}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.4fr 1.4fr 1.2fr", padding: "0 24px 12px", fontSize: 26, fontWeight: 800, color: colors.muted, letterSpacing: 1, textTransform: "uppercase" }}>
        <span>Miti</span>
        <span>Anuman</span>
        <span>Bhau</span>
        <span style={{ textAlign: "right" }}>Farak</span>
      </div>
      {rows.map((r) => {
        const p = springIn(t, r.at, 200, 14);
        const a = r.actualAt === undefined ? 1 : ramp(t, r.actualAt, 0.3);
        const m = r.actualAt === undefined ? 1 : springIn(t, r.actualAt + 0.35, 220, 12);
        const diff = r.actual - r.estimate;
        const pct = (Math.abs(diff) / r.actual) * 100;
        return (
          <div
            key={r.date}
            style={{
              display: "grid",
              gridTemplateColumns: "1.1fr 1.4fr 1.4fr 1.2fr",
              alignItems: "center",
              padding: "26px 24px",
              marginBottom: 16,
              borderRadius: 26,
              background: "#FFFFFF",
              border: `4px solid ${INK}`,
              boxShadow: "0 14px 32px rgba(23,33,28,0.10)",
              fontSize: 40,
              fontWeight: 800,
              color: INK,
              fontVariantNumeric: "tabular-nums",
              transform: `translateY(${(1 - p) * 40}px)`,
              opacity: Math.min(1, p * 1.6),
            }}
          >
            <span style={{ fontSize: 32, color: colors.muted }}>{r.date}</span>
            <span>{npr(r.estimate)}</span>
            <span style={{ opacity: a }}>{npr(r.actual)}</span>
            <span style={{ justifySelf: "end", transform: `scale(${m})`, padding: "8px 16px", borderRadius: 999, background: pct <= 1 ? LIME : "#FFD84D", border: `3px solid ${INK}`, fontSize: 30, fontWeight: 900, whiteSpace: "nowrap" }}>
              {pct.toFixed(1)}%
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 10. OwnershipPie — your slice before / after (right share not taken, dilution)
// ---------------------------------------------------------------------------

/** Pie with "your slice" that shrinks from `from` to `to` (fractions of the pie) between `shrinkAt` and +0.8 s; labels show both. */
export const OwnershipPie: React.FC<{
  t: number;
  from?: number;
  to?: number;
  at?: number;
  shrinkAt?: number;
  labelFrom?: string;
  labelTo?: string;
  x?: number;
  y?: number;
  size?: number;
  out?: number;
}> = ({ t, from = 0.3, to = 0.2, at = 0, shrinkAt, labelFrom = "Pahile", labelTo = "Pachhi", x = 540, y = 900, size = 520, out }) => {
  const o = fade(t, out);
  const p = springIn(t, at, 190, 14);
  if (o <= 0 || p <= 0) return null;
  const k = shrinkAt !== undefined ? glide(t, shrinkAt, shrinkAt + 0.8) : 0;
  const frac = from + (to - from) * k;
  const R = 46;
  const a = frac * Math.PI * 2;
  const ex = Math.sin(a) * R;
  const ey = -Math.cos(a) * R;
  const large = frac > 0.5 ? 1 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.6) * o, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <svg width={size} height={size} viewBox="-50 -50 100 100">
        <circle r={R} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />
        <path d={`M 0 0 L 0 ${-R} A ${R} ${R} 0 ${large} 1 ${ex} ${ey} Z`} fill={k > 0 ? (k < 1 ? LIME : "#FFD84D") : LIME} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        {k > 0 ? (
          <path
            d={`M 0 0 L ${ex} ${ey} A ${R} ${R} 0 ${from - frac > 0.5 ? 1 : 0} 1 ${Math.sin(from * Math.PI * 2) * R} ${-Math.cos(from * Math.PI * 2) * R} Z`}
            fill="none"
            stroke={RED}
            strokeWidth={1.6}
            strokeDasharray="3 2.5"
          />
        ) : null}
      </svg>
      <div style={{ display: "flex", gap: 30, fontFamily: fontHeading, fontWeight: 900, fontSize: 44 }}>
        <span style={{ padding: "10px 24px", borderRadius: 999, background: LIME, border: `4px solid ${INK}`, whiteSpace: "nowrap" }}>{labelFrom}</span>
        {shrinkAt !== undefined && t >= shrinkAt ? <span style={{ padding: "10px 24px", borderRadius: 999, background: "#FFD84D", border: `4px solid ${INK}`, whiteSpace: "nowrap" }}>{labelTo}</span> : null}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 11. ChecklistCard — ✓ / ✕ rows that land on their cue (rules, documents, reasons)
// ---------------------------------------------------------------------------

/**
 * White card with rows that drop in at `rows[i].at`, each with a ✓ (lime) or ✕ (red) badge. `title` is optional.
 * Use for "what counts / what doesn't", document lists, rejection reasons. Keep rows to ≤ 5 words each.
 */
export const ChecklistCard: React.FC<{
  t: number;
  rows: { text: string; at: number; mark?: "check" | "x" }[];
  title?: string;
  at?: number;
  top?: number;
  width?: number;
  size?: number;
  out?: number;
}> = ({ t, rows, title, at = 0, top = 560, width = 900, size = 48, out }) => {
  const o = fade(t, out);
  const p = springIn(t, at, 200, 14);
  if (o <= 0 || p <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - width / 2,
        top,
        width,
        padding: "40px 44px 28px",
        borderRadius: 40,
        background: "#FFFFFF",
        border: `5px solid ${INK}`,
        boxShadow: "0 24px 60px rgba(23,33,28,0.14)",
        fontFamily: font,
        transform: `scale(${0.85 + 0.15 * p})`,
        opacity: Math.min(1, p * 1.6) * o,
      }}
    >
      {title ? <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: size * 1.05, color: INK, marginBottom: 22 }}>{title}</div> : null}
      {rows.map((r) => {
        const rp = springIn(t, r.at, 220, 13);
        const ok = (r.mark ?? "check") === "check";
        const bp = springIn(t, r.at + 0.18, 260, 11);
        return (
          <div
            key={r.text}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 26,
              padding: "16px 0",
              borderTop: "3px solid rgba(23,33,28,0.08)",
              opacity: Math.min(1, rp * 1.6),
              transform: `translateX(${(1 - rp) * -60}px)`,
            }}
          >
            <div
              style={{
                flex: "0 0 auto",
                width: size * 1.35,
                height: size * 1.35,
                borderRadius: 99,
                background: ok ? LIME : RED,
                border: `4px solid ${INK}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${bp})`,
              }}
            >
              {ok ? <Check size={size * 0.8} strokeWidth={4} color={INK} /> : <X size={size * 0.8} strokeWidth={4} color="#FFFFFF" />}
            </div>
            <div style={{ fontWeight: 800, fontSize: size, color: INK, lineHeight: 1.15, textDecoration: ok ? "none" : "line-through", textDecorationColor: RED, textDecorationThickness: 5 }}>{r.text}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 12. GuaranteeCap — deposit bars under a guarantee line (5 lakh per person per institution)
// ---------------------------------------------------------------------------

/**
 * One bar per institution (`bars[i].amount`, rupees). A dashed cap line at `cap` appears at `capAt`; from `shieldAt`
 * the part under the cap turns lime with a shield, the part above turns red ("surakshit chhaina").
 * Pass the source's cap (DCGF: 5,00,000) and the script's example amounts.
 */
export const GuaranteeCap: React.FC<{
  t: number;
  bars: { label: string; amount: number; at: number }[];
  cap?: number;
  capLabel?: string;
  capAt?: number;
  shieldAt?: number;
  max?: number;
  top?: number;
  height?: number;
  out?: number;
}> = ({ t, bars, cap = 500000, capLabel = "5 lakh surakshit", capAt = 0.6, shieldAt = 1.2, max, top = 520, height = 820, out }) => {
  const o = fade(t, out);
  if (o <= 0) return null;
  const hi = max ?? Math.max(cap * 1.3, ...bars.map((b) => b.amount)) * 1.05;
  const yOf = (v: number): number => height - (v / hi) * height;
  const cp = ramp(t, capAt, 0.4);
  const sp = springIn(t, shieldAt, 200, 13);
  const bw = Math.min(300, 760 / bars.length - 40);
  const lakh = (n: number): string => (n >= 100000 ? `${npr(n / 100000)} lakh` : npr(n));
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top, height: height + 120, opacity: o, fontFamily: font }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: height, height: 5, background: INK, borderRadius: 3 }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", gap: 80 }}>
        {bars.map((b) => {
          const bp = springIn(t, b.at, 180, 15);
          const h = (b.amount / hi) * height * bp;
          const under = Math.min(b.amount, cap) / hi * height * bp;
          const over = Math.max(0, h - under);
          return (
            <div key={b.label} style={{ position: "relative", width: bw, height: height + 120 }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, height: under, borderRadius: over > 0 ? 0 : "20px 20px 0 0", background: sp > 0 ? LIME : "#DDE5DF", border: `4px solid ${INK}`, borderTopWidth: over > 0 ? 0 : 4 }}>
                {sp > 0 ? (
                  <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${sp})` }}>
                    <ShieldCheck size={Math.min(120, bw * 0.5)} strokeWidth={2.4} color={INK} />
                  </div>
                ) : null}
              </div>
              {over > 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: 120 + under,
                    height: over,
                    borderRadius: "20px 20px 0 0",
                    border: `4px solid ${INK}`,
                    background: sp > 0 ? `repeating-linear-gradient(135deg, ${RED} 0 18px, #F07A6E 18px 36px)` : "#DDE5DF",
                  }}
                />
              ) : null}
              <div style={{ position: "absolute", left: -40, right: -40, bottom: Math.abs(h - (height - yOf(cap))) < 70 ? 120 + Math.max(h, height - yOf(cap)) + 24 : 120 + h + 14, textAlign: "center", fontFamily: fontHeading, fontWeight: 900, fontSize: 46, color: INK, opacity: bp }}>Rs {lakh(b.amount)}</div>
              <div style={{ position: "absolute", left: -40, right: -40, bottom: 40, textAlign: "center", fontWeight: 800, fontSize: 36, color: INK, opacity: bp }}>{b.label}</div>
            </div>
          );
        })}
      </div>
      {cp > 0 ? (
        <>
          <div style={{ position: "absolute", left: 0, width: `${cp * 100}%`, top: yOf(cap) - 3, borderTop: `6px dashed ${GREEN}` }} />
          <div style={{ position: "absolute", right: 0, top: -110, display: "flex", alignItems: "center", gap: 16, padding: "8px 20px", borderRadius: 999, background: "#FFFFFF", border: `4px solid ${GREEN}`, fontFamily: fontHeading, fontWeight: 900, fontSize: 38, color: GREEN, opacity: cp, whiteSpace: "nowrap" }}>
            <span style={{ width: 56, borderTop: `6px dashed ${GREEN}` }} />
            {capLabel}
          </div>
        </>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 13. ScamSmsCard — generic phone message with a suspicious link (phishing reels)
// ---------------------------------------------------------------------------

/**
 * A plain SMS bubble (no bank or telco branding). `link` uses a reserved `.example` domain by default, so no real
 * site is shown. The link pulses from `linkAt`, a tap ripple plays at `tapAt`, and a red ✕ stamps the card at `xAt`.
 */
export const ScamSmsCard: React.FC<{
  t: number;
  sender?: string;
  text?: string;
  link?: string;
  at?: number;
  linkAt?: number;
  tapAt?: number;
  xAt?: number;
  x?: number;
  y?: number;
  width?: number;
  out?: number;
}> = ({
  t,
  sender = "Unknown",
  text = "Tapai ko KYC update bhayeko chhaina. 24 ghanta bhitra update nagare account block hunchha:",
  link = "kyc-update.example/login",
  at = 0,
  linkAt = 0.8,
  tapAt,
  xAt,
  x = 540,
  y = 820,
  width = 860,
  out,
}) => {
  const o = fade(t, out);
  const p = springIn(t, at, 190, 14);
  if (o <= 0 || p <= 0) return null;
  const lp = ramp(t, linkAt, 0.3);
  const pulse = lp > 0 ? 1 + 0.04 * Math.max(0, Math.sin((t - linkAt) * 7)) : 1;
  const tp = tapAt !== undefined ? clamp01((t - tapAt) / 0.6) : 0;
  const xp = xAt !== undefined ? springIn(t, xAt, 240, 11) : 0;
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y, width, transform: `translateY(-50%) translateY(${(1 - p) * 80}px)`, opacity: Math.min(1, p * 1.6) * o, fontFamily: font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 18, color: colors.muted, fontWeight: 800, fontSize: 32 }}>
        <div style={{ width: 70, height: 70, borderRadius: 99, background: "#DDE5DF", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <MessageSquare size={36} strokeWidth={2.6} color={INK} />
        </div>
        {sender}
      </div>
      <div style={{ position: "relative", padding: "40px 44px", borderRadius: "16px 48px 48px 48px", background: "#FFFFFF", border: `5px solid ${INK}`, boxShadow: "0 24px 60px rgba(23,33,28,0.16)" }}>
        <div style={{ fontWeight: 700, fontSize: 44, lineHeight: 1.3, color: INK }}>{text}</div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 18, fontWeight: 800, fontSize: 44, color: "#1F5FD1", textDecoration: lp > 0 ? "underline" : "none", textDecorationThickness: 4, transform: `scale(${pulse})`, transformOrigin: "left center" }}>
          {link}
          {tp > 0 && tp < 1 ? (
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 160, height: 160, marginLeft: -80, marginTop: -80, borderRadius: 99, border: `6px solid ${INK}`, transform: `scale(${0.3 + tp})`, opacity: 1 - tp }} />
          ) : null}
        </div>
        {xp > 0 ? (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 20, width: "calc(100% - 40px)", height: "calc(100% - 40px)", transform: `scale(${xp})`, opacity: 0.92 }}>
            <path d="M 8 8 L 92 92 M 92 8 L 8 92" stroke={RED} strokeWidth={9} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 22 }} />
          </svg>
        ) : null}
      </div>
    </div>
  );
};
