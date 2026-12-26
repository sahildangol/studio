// story-kit — FinShark story objects the Dec 2026 scripts need that the engine doesn't have.
// Before using, check the engine first: notice / rate-table crops → MediaKit ScreenshotZoom; receipts → AppFlowKit
// WalletTxnCard; hotlines → PhoneDial; crowds → PeopleGrid; formulas → EquationBar; money flow → BilateralConduit.
// Drawn in the studio look (engine look.ts + LookKit): depth, no outlines. No real bank, wallet, remittance or company
// logos or names; dummy data only.
// Every export is cue-timed in seconds: pass `t` (scene clock, useClock(start)) and cue times.
// Default numbers are DUMMY preview values: always pass the job's checked figures (content rule 9).
import React from "react";
import { Gem, MessageSquare, Phone, PhoneOff, ShieldCheck } from "lucide-react";
import { clamp01, colors, font, mixHex, rgba } from "../../../../engine/src/theme";
import { npr } from "../../../../engine/src/reusable/BudgetKit";
import { Building, CoinFace, CrossOut, DeviceFrame, IconTile, LiftLayer, NoteStack, StatusMark, Surface, Swap, Tag } from "../../../../engine/src/reusable/LookKit";
import { EDGE, EDGE_TONE, LIFT, RADIUS, TONE, appear, fitSize, leave, lit, settle, type } from "../../../../engine/src/reusable/look";
import { glide, ramp } from "../../../../engine/src/reusable/motion";

export { npr };

const INK = colors.ink;
const RED = colors.negative;
const GREEN = colors.captionGreenOnPaper;
const LINE = `1.5px solid ${rgba(INK, 0.09)}`;

/** Clamp helper for scene code that maps cue progress. */
export const progress = (t: number, from: number, dur: number): number => clamp01((t - from) / dur);

/** 0–1 draw progress of a StatusMark that lands at `at`. */
const mark = (t: number, at?: number): number => (at === undefined ? 0 : ramp(t, at, 0.38));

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
  if (t < at || leave(t, out) <= 0) return null;
  const v = from + (to - from) * glide(t, at, at + dur);
  return (
    <div style={{ position: "absolute", left: x, top: y, ...type("display", size, color), whiteSpace: "nowrap", ...appear(t, at, out, { base: "translate(-50%, -50%)", rise: size * 0.2 }) }}>
      {sign}
      {prefix}
      {npr(v)}
      {suffix ? <span style={{ fontSize: size * 0.4, letterSpacing: -size * 0.008 }}>{suffix}</span> : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. IncomingCallCard — generic "Bank" call, trigger words get ✕
// ---------------------------------------------------------------------------

const CallButton: React.FC<{ kind: "end" | "take" }> = ({ kind }) => (
  <div style={{ width: 124, height: 124, borderRadius: 99, background: kind === "end" ? TONE.red.bg : `linear-gradient(160deg, #6BE03A, ${GREEN} 52%, #2E9A00)`, boxShadow: `${EDGE_TONE}, 0 18px 30px -8px rgba(0,0,0,0.45)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
    {kind === "end" ? <PhoneOff size={56} strokeWidth={2.2} color="#FFFFFF" /> : <Phone size={56} strokeWidth={2.2} color="#FFFFFF" />}
  </div>
);

/**
 * Generic incoming call ("Bank", no branding). `words` = the scam's trigger words as chips that appear at their
 * cue and get a red ✕ at `xAt`. `bigXAt` draws a big ✕ over the whole card.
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
  if (t < at || leave(t, out) <= 0) return null;
  const wave = (k: number): number => (((t - at) * 0.7 + k * 0.5) % 1);
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y, width, ...appear(t, at, out, { base: "translateY(-50%)", rise: 60 }) }}>
      <Surface tone="ink" lift={3} r={RADIUS.xl} pad="54px 50px 50px">
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <div style={{ position: "relative", width: 132, height: 132, flex: "0 0 auto" }}>
            {[0, 1].map((k) => (
              <div key={k} style={{ position: "absolute", inset: -34 * wave(k), borderRadius: 999, background: "rgba(255,255,255,0.13)", opacity: 1 - wave(k) }} />
            ))}
            <IconTile Icon={Phone} shape="disc" size={132} fill="linear-gradient(160deg, #5F7168, #3A4841)" color="#FFFFFF" scale={0.46} style={{ position: "absolute", transform: `rotate(${Math.sin(t * 15) * 5 * Math.max(0, 1 - (t - at) / 1.4)}deg)` }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={type("title", 70, "#FFFFFF")}>{caller}</div>
            <div style={{ ...type("label", 34, "rgba(255,255,255,0.66)"), marginTop: 6 }}>{sub}</div>
          </div>
        </div>
        {words.length ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "24px 26px", marginTop: 46 }}>
            {words.map((w) => {
              const x01 = mark(t, w.xAt);
              return (
                <div key={w.text} style={{ position: "relative", ...appear(t, w.at, undefined, { rise: 22 }) }}>
                  <Swap p={x01} from={<Tag size={42}>{w.text}</Tag>} to={<Tag size={42} style={{ background: "linear-gradient(180deg, #E8ECE8, #D9DFDA)", color: "#56635C" }}>{w.text}</Tag>} />
                  <StatusMark kind="x" size={52} p={x01} style={{ position: "absolute", right: -20, top: -22 }} />
                </div>
              );
            })}
          </div>
        ) : null}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 52, padding: "0 56px" }}>
          <CallButton kind="end" />
          <CallButton kind="take" />
        </div>
        {bigXAt !== undefined ? <CrossOut p={ramp(t, bigXAt, 0.42)} inset={70} weight={30} /> : null}
      </Surface>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. PegChain — AED → USD → INR → NPR
// ---------------------------------------------------------------------------

const GLYPH: Record<string, string> = { AED: "Dh", USD: "$", INR: "₹", NPR: "रू", EUR: "€", GBP: "£" };

/** Three interlocked steel links hanging in a 100 px gap; `p` reveals them top to bottom. */
const Links: React.FC<{ p: number; tight: number; t: number }> = ({ p, tight, t }) => {
  const c = tight > 0 ? mixHex("#74827C", RED, tight) : "#74827C";
  const hi = tight > 0 ? mixHex("#EEF2F0", "#FFB4AF", tight) : "#EEF2F0";
  const strain = tight * (1 + 0.5 * Math.sin(t * 9)) * 2;
  return (
    <svg width={90} height={132} viewBox="-45 -16 90 132" style={{ position: "absolute", left: -45, top: -16, overflow: "visible", clipPath: `inset(0 -20px ${(1 - p) * 100}% -20px)`, filter: `drop-shadow(0 6px 6px ${rgba(mixHex("#0B1512", RED, tight), 0.24)})` }}>
      {[0, 2, 1].map((i) => {
        const y = 3 + i * 32;
        const front = i === 1;
        const w = (front ? 9 : 25) - strain * 0.4;
        return (
          <g key={i}>
            <rect x={-w / 2} y={y - strain} width={w} height={30 + strain * 2 + (front ? 14 : 8)} rx={w / 2} fill={front ? c : "none"} stroke={c} strokeWidth={11} />
            <rect x={-w / 2 - 1.5} y={y - strain - 1} width={w} height={30 + strain * 2 + (front ? 14 : 8)} rx={w / 2} fill="none" stroke={hi} strokeOpacity={0.75} strokeWidth={3} />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Vertical chain of currency nodes. Each link appears at `linkAt[i]`; `tightenAt` + `tightenIndex` strains one link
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
  const o = leave(t, out);
  if (o <= 0) return null;
  const GAP = 250;
  const tight = tightenAt !== undefined ? ramp(t, tightenAt, 0.4) : 0;
  const shrink = shrinkAt !== undefined ? glide(t, shrinkAt, shrinkAt + 1) : 0;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {nodes.map((n, i) => {
        const at = linkAt[i] ?? i * 0.6;
        const yy = top + i * GAP;
        const last = i === nodes.length - 1;
        return (
          <React.Fragment key={n.code}>
            {i > 0 ? (
              <div style={{ position: "absolute", left: 540, top: yy - GAP + 150 }}>
                <Links p={ramp(t, at - 0.15, 0.3)} tight={i - 1 === tightenIndex ? tight : 0} t={t} />
              </div>
            ) : null}
            <Surface tone={last ? "lime" : "paper"} r={44} style={{ position: "absolute", left: 280, top: yy, width: 520, height: 150, display: "flex", alignItems: "center", gap: 28, padding: "0 40px 0 26px", ...appear(t, at) }}>
              <CoinFace d={98} glyph={GLYPH[n.code] ?? n.code.slice(0, 2)} metal={last ? "gold" : "steel"} />
              <span style={{ ...type("number", 68), flex: 1 }}>{n.code}</span>
              <span style={type("label", 34, last ? rgba(INK, 0.72) : colors.muted)}>{n.label}</span>
            </Surface>
            {last && shrinkAt !== undefined ? (
              <div style={{ position: "absolute", left: 822, top: yy + 176, transform: "translateY(-100%)", ...{ opacity: ramp(t, at, 0.3) } }}>
                <NoteStack n={5 - 3 * shrink} size={210} />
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
  const o = leave(t, out);
  if (o <= 0) return null;
  const inner = (960 - 36 * (cards.length - 1)) / cards.length - 72 - 48;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", gap: 36 }}>
        {cards.map((c, i) => {
          const on = highlight === i && highlightAt !== undefined ? ramp(t, highlightAt, 0.35) : 0;
          return (
            <Surface key={c.title} lift={2} pad={36} style={{ flex: 1, ...appear(t, c.at, undefined, { rise: 50 }) }}>
              <LiftLayer p={on} />
              <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS.l, boxShadow: `inset 0 0 0 5px ${GREEN}`, opacity: on }} />
              <div style={{ ...type("title", 48), marginBottom: 14 }}>{c.title}</div>
              {(
                [
                  ["Rate", c.rate],
                  ["Fee", c.fee],
                ] as const
              ).map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "15px 0", borderBottom: LINE }}>
                  <span style={type("label", 34)}>{k}</span>
                  <span style={{ ...type("body", 34), fontWeight: 700 }}>{v}</span>
                </div>
              ))}
              <div style={{ position: "relative", marginTop: 24, padding: "20px 24px 22px", borderRadius: RADIUS.m, background: TONE.mute.bg }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS.m, background: TONE.lime.bg, boxShadow: EDGE_TONE, opacity: on }} />
                <div style={{ position: "relative", ...type("label", 32, on > 0.5 ? rgba(INK, 0.78) : colors.muted) }}>Payout</div>
                <div style={{ position: "relative", ...type("number", fitSize(c.payout, inner, 62)), whiteSpace: "nowrap", marginTop: 4 }}>{c.payout}</div>
              </div>
            </Surface>
          );
        })}
      </div>
      {gap && gapAt !== undefined ? (
        <div style={{ position: "absolute", left: 540, top: top + 560, ...appear(t, gapAt, undefined, { base: "translateX(-50%)" }) }}>
          <Tag tone="ink" size={56} lift={2} style={{ color: colors.positive, fontWeight: 800 }}>{gap}</Tag>
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5. JewelleryBill — gold rate + making + tax = total
// ---------------------------------------------------------------------------

/** Torn-edge paper bill. Lines appear on their cue and highlight at `lightAt`; total rolls in at `totalAt`. */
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
  const o = leave(t, out);
  if (o <= 0) return null;
  const total = lines.reduce((s, l) => s + l.amount, 0);
  const tp = totalAt !== undefined ? glide(t, totalAt, totalAt + 0.8) : 1;
  const tooth = 20;
  const mask = `linear-gradient(#000 0 0) top / 100% calc(100% - ${tooth}px) no-repeat, radial-gradient(circle at 50% 0, #000 ${tooth * 0.72}px, transparent ${tooth * 0.76}px) bottom / ${tooth * 2}px ${tooth}px repeat-x`;
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top, opacity: o, filter: "drop-shadow(0 3px 4px rgba(11,21,18,0.07)) drop-shadow(0 30px 34px rgba(11,21,18,0.18))" }}>
      <div style={{ background: "linear-gradient(180deg, #FFFFFF 70%, #F4F6F2 100%)", borderRadius: "34px 34px 0 0", padding: "46px 52px 64px", WebkitMask: mask, mask, fontFamily: font }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26, paddingBottom: 30, borderBottom: `4px dashed ${rgba(INK, 0.16)}`, marginBottom: 16 }}>
          <IconTile Icon={Gem} tone="gold" size={92} />
          <div style={type("title", 62)}>{title}</div>
        </div>
        {lines.map((l) => {
          const p = ramp(t, l.at, 0.3);
          const on = l.lightAt !== undefined ? ramp(t, l.lightAt, 0.35) : 0;
          return (
            <div key={l.label} style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "20px 18px", margin: "0 -18px", opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
              <div style={{ position: "absolute", left: 0, top: 6, bottom: 6, width: `${on * 100}%`, borderRadius: 16, background: rgba(colors.positive, 0.42) }} />
              <span style={{ position: "relative", ...type("body", 42) }}>{l.label}</span>
              <span style={{ position: "relative", ...type("body", 44), fontWeight: 700 }}>Rs {npr(l.amount)}</span>
            </div>
          );
        })}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: `4px solid ${INK}`, marginTop: 20, paddingTop: 28 }}>
          <span style={type("title", 54)}>Jamma</span>
          <span style={{ ...type("number", 66), opacity: 0.22 + 0.78 * Math.min(1, tp * 4) }}>Rs {npr(total * tp)}</span>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 6. FamilyUnderRoof — government building (text label) + five family figures
// ---------------------------------------------------------------------------

const Figure: React.FC<{ h: number; fill: string }> = ({ h, fill }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg width={h * 0.5} height={h} viewBox="0 0 50 100" style={{ overflow: "visible", display: "block" }}>
      <defs>
        <linearGradient id={id} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={mixHex(fill, "#FFFFFF", 0.42)} />
          <stop offset="0.5" stopColor={fill} />
          <stop offset="1" stopColor={mixHex(fill, "#0B1512", 0.22)} />
        </linearGradient>
      </defs>
      <ellipse cx={27} cy={98.5} rx={23} ry={3} fill="rgba(11,21,18,0.24)" style={{ filter: "blur(2px)" }} />
      <circle cx={25} cy={17} r={13} fill={`url(#${id})`} />
      <path d="M25 34C36 34 43 41 43 52V90Q43 98 35 98H15Q7 98 7 90V52C7 41 14 34 25 34Z" fill={`url(#${id})`} />
      <path d="M13 54C13 45 17 40 24 39" fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={2.4} strokeLinecap="round" />
    </svg>
  );
};

/** Government building (label is plain text, no emblem); five family figures step under it from `familyAt`. */
export const FamilyUnderRoof: React.FC<{ t: number; label?: string; at?: number; familyAt?: number; out?: number; top?: number }> = ({
  t,
  label = "Swasthya Bima Board",
  at = 0,
  familyAt,
  out,
  top = 430,
}) => {
  const o = leave(t, out);
  if (o <= 0 || t < at) return null;
  const fam: [number, string][] = [
    [300, colors.deep],
    [280, colors.positive],
    [190, "#EFC24A"],
    [160, mixHex(colors.positive, colors.deep, 0.45)],
    [260, "#8FA39A"],
  ];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: top - 20, display: "flex", flexDirection: "column", alignItems: "center", ...appear(t, at, undefined, { rise: 46 }) }}>
        <Building kind="gov" w={640} />
        <div style={{ ...type("title", fitSize(label, 900, 58)), marginTop: 26, whiteSpace: "nowrap" }}>{label}</div>
      </div>
      {familyAt !== undefined ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: top + 580, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 30 }}>
          {fam.map(([h, fill], i) => (
            <div key={i} style={appear(t, familyAt + i * 0.12, undefined, { rise: 60, origin: "50% 100%" })}>
              <Figure h={h} fill={fill} />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 7. IdCardSlot — empty card outline fills three ways
// ---------------------------------------------------------------------------

/** Generic ID card: photo, name lines, chip strip. `grey` = photocopy. */
const IdCard: React.FC<{ w: number; grey?: boolean }> = ({ w, grey }) => {
  const h = w * 0.64;
  const line = grey ? "rgba(23,33,28,0.22)" : rgba(INK, 0.62);
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: w * 0.075, overflow: "hidden", background: grey ? "linear-gradient(160deg, #F0F2EF, #DDE2DD)" : TONE.lime.bg, boxShadow: grey ? "inset 0 0 0 2px rgba(23,33,28,0.14)" : `${EDGE_TONE}, ${LIFT[1]}` }}>
      <div style={{ position: "absolute", left: w * 0.08, top: h * 0.2, width: w * 0.27, height: h * 0.6, borderRadius: w * 0.045, background: grey ? "#C9D0CB" : "#FFFFFF", overflow: "hidden" }}>
        <svg viewBox="0 0 50 70" width="100%" height="100%" preserveAspectRatio="xMidYMax slice">
          <circle cx={25} cy={28} r={11} fill={grey ? "#8E9992" : colors.deep} />
          <path d="M5 72C5 50 14 44 25 44S45 50 45 72Z" fill={grey ? "#8E9992" : colors.deep} />
        </svg>
      </div>
      {[0.42, 0.5, 0.34].map((k, i) => (
        <div key={i} style={{ position: "absolute", left: w * 0.42, top: h * (0.24 + i * 0.2), width: w * k, height: h * (i ? 0.065 : 0.09), borderRadius: 9, background: line, opacity: i ? 0.6 : 1 }} />
      ))}
    </div>
  );
};

/** Empty ID-card slot (from `at`); then three ways to fill it appear: card, paper copy, phone screen (`waysAt`). */
export const IdCardSlot: React.FC<{ t: number; at?: number; waysAt?: [number, number, number]; labels?: [string, string, string]; out?: number; top?: number }> = ({
  t,
  at = 0,
  waysAt,
  labels = ["Card", "Photocopy", "Phone ma"],
  out,
  top = 500,
}) => {
  const o = leave(t, out);
  if (o <= 0 || t < at) return null;
  const ways = [
    <IdCard key="c" w={270} />,
    <div key="p" style={{ position: "relative", width: 232, height: 296, background: "linear-gradient(180deg, #FFFFFF, #F3F5F1)", borderRadius: 12, boxShadow: `8px 10px 0 -2px #E3E8E2, ${EDGE}, ${LIFT[2]}`, padding: "30px 22px", boxSizing: "border-box" }}>
      <IdCard w={188} grey />
      {[0.9, 0.7, 0.8].map((k, i) => <div key={i} style={{ width: `${k * 100}%`, height: 11, borderRadius: 6, background: "rgba(23,33,28,0.12)", marginTop: i ? 16 : 30 }} />)}
    </div>,
    <DeviceFrame key="d" w={172} h={330} lift={2}>
      <div style={{ position: "absolute", inset: 0, background: TONE.tint.bg, display: "flex", alignItems: "center", justifyContent: "center" }}><IdCard w={134} /></div>
    </DeviceFrame>,
  ];
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 310, top, width: 460, height: 290, ...appear(t, at) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: rgba(INK, 0.035), boxShadow: "inset 0 5px 14px rgba(11,21,18,0.10)" }} />
        <svg width={460} height={290} style={{ position: "absolute", inset: 0 }}><rect x={4} y={4} width={452} height={282} rx={36} fill="none" stroke={rgba(INK, 0.42)} strokeWidth={5} strokeDasharray="20 16" strokeLinecap="round" /></svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...type("title", 56, colors.muted) }}>ID card ?</div>
      </div>
      {waysAt ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: top + 390, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 56 }}>
          {ways.map((w, k) => (
            <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34, ...appear(t, waysAt[k], undefined, { rise: 44 }) }}>
              {w}
              <div style={{ ...type("title", 42), whiteSpace: "nowrap" }}>{labels[k]}</div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 8. HospitalDoor — first visit ✓, second visit ✕
// ---------------------------------------------------------------------------

/** Hospital whose sliding doors open for the first visit (`firstAt`, ✓) and close on the second (`secondAt`, ✕). */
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
  const o = leave(t, out);
  if (o <= 0 || t < at) return null;
  const open = (firstAt === undefined ? 1 : glide(t, firstAt - 0.1, firstAt + 0.5)) * (secondAt === undefined ? 1 : 1 - glide(t, secondAt - 0.1, secondAt + 0.4));
  const badge = (label: string, ok: boolean, cue?: number) =>
    cue === undefined ? null : (
      <Surface lift={2} r={RADIUS.pill} style={{ display: "flex", alignItems: "center", gap: 26, padding: "18px 50px 18px 20px", ...appear(t, cue, undefined, { rise: 30 }) }}>
        <StatusMark kind={ok ? "check" : "x"} size={84} p={mark(t, cue + 0.08)} rim={false} />
        <span style={{ ...type("title", 56), whiteSpace: "nowrap" }}>{label}</span>
      </Surface>
    );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 60, top: top + 60, ...appear(t, at, undefined, { rise: 46 }) }}>
        <Building kind="hospital" w={960} shut={1 - open} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: top + 690, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        {badge(first, true, firstAt)}
        {badge(second, false, secondAt)}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 9. AnumanScoreboard — estimate vs actual, with the error (price days)
// ---------------------------------------------------------------------------

/**
 * Honest scoreboard rows: date · FinShark's estimate · the published actual · the miss (%).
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
  const o = leave(t, out);
  if (o <= 0) return null;
  const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "150px 1fr 1fr 150px", columnGap: 18, alignItems: "center" };
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, opacity: o }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 30 }}>
        <div style={type("title", 62)}>{title}</div>
        <div style={type("label", 34)}>{unit}</div>
      </div>
      <div style={{ ...grid, padding: "0 32px 14px", ...type("label", 32) }}>
        <span>Miti</span>
        <span>Anuman</span>
        <span>Bhau</span>
        <span style={{ textAlign: "right" }}>Farak</span>
      </div>
      {rows.map((r) => {
        const shown = r.actualAt ?? r.at;
        const pct = (Math.abs(r.actual - r.estimate) / r.actual) * 100;
        const a = ramp(t, shown, 0.3);
        return (
          <Surface key={r.date} r={34} style={{ ...grid, padding: "34px 32px", marginBottom: 20, ...appear(t, r.at) }}>
            <span style={{ ...type("label", 32), whiteSpace: "nowrap" }}>{r.date}</span>
            <span style={{ ...type("body", 46, colors.muted) }}>{npr(r.estimate)}</span>
            <span style={{ ...type("number", 50), opacity: a, transform: `translateY(${(1 - a) * 14}px)` }}>{npr(r.actual)}</span>
            <span style={{ justifySelf: "end", ...appear(t, shown + (r.actualAt === undefined ? 0 : 0.35), undefined, { rise: 14 }) }}>
              <Tag tone={pct <= 1 ? "lime" : "gold"} size={34} lift={0}>{pct.toFixed(1)}%</Tag>
            </span>
          </Surface>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 10. OwnershipPie — your slice before / after (right share not taken, dilution)
// ---------------------------------------------------------------------------

const wedge = (a0: number, a1: number, r: number): string => {
  const [s, e] = [a0 * Math.PI * 2, a1 * Math.PI * 2];
  return `M0 0L${(Math.sin(s) * r).toFixed(3)} ${(-Math.cos(s) * r).toFixed(3)}A${r} ${r} 0 ${a1 - a0 > 0.5 ? 1 : 0} 1 ${(Math.sin(e) * r).toFixed(3)} ${(-Math.cos(e) * r).toFixed(3)}Z`;
};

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
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t < at || leave(t, out) <= 0) return null;
  const k = shrinkAt !== undefined ? glide(t, shrinkAt, shrinkAt + 0.8) : 0;
  const frac = (from + (to - from) * k) * glide(t, at, at + 0.7);
  const mid = frac * Math.PI;
  const pull = 3.2;
  const two = shrinkAt === undefined ? 0 : ramp(t, shrinkAt, 0.4);
  const half = (labelTo.length * 46 * 0.58 + 46 * 1.44 + 26) / 2; // first label starts centred, then makes room for the second
  return (
    <div style={{ position: "absolute", left: x, top: y, ...appear(t, at, out, { base: "translate(-50%, -50%)" }), display: "flex", flexDirection: "column", alignItems: "center", gap: 48 }}>
      <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id={`d${id}`} gradientUnits="userSpaceOnUse" x1={-34} y1={-40} x2={34} y2={40}><stop offset="0" stopColor={mixHex(colors.deep, "#FFFFFF", 0.26)} /><stop offset="0.5" stopColor={colors.deep} /><stop offset="1" stopColor={mixHex(colors.deep, "#000000", 0.34)} /></linearGradient>
          <linearGradient id={`l${id}`} gradientUnits="userSpaceOnUse" x1={0} y1={-46} x2={40} y2={20}><stop offset="0" stopColor={mixHex(colors.positive, "#FFFFFF", 0.42)} /><stop offset="0.6" stopColor={colors.positive} /><stop offset="1" stopColor={mixHex(colors.positive, colors.deep, 0.2)} /></linearGradient>
        </defs>
        <ellipse cx={3} cy={48} rx={40} ry={5} fill="rgba(11,21,18,0.28)" style={{ filter: "blur(4px)" }} />
        <circle r={46} fill="#FFFFFF" />
        <path d={wedge(k > 0 ? from : frac, 1, 44)} fill={`url(#d${id})`} />
        {k > 0 ? <path d={wedge(frac, from, 44)} fill={rgba(RED, 0.16)} stroke={RED} strokeWidth={0.9} strokeDasharray="2.4 2" strokeLinejoin="round" /> : null}
        <path d={wedge(0, Math.max(0.001, frac), 45)} fill={`url(#l${id})`} transform={`translate(${Math.sin(mid) * pull} ${-Math.cos(mid) * pull})`} stroke="#FFFFFF" strokeWidth={1.2} strokeLinejoin="round" style={{ filter: "drop-shadow(0 1.6px 1.8px rgba(11,21,18,0.32))" }} />
      </svg>
      <div style={{ display: "flex", gap: 26 }}>
        <Swap p={two} from={<Tag tone="lime" size={46}>{labelFrom}</Tag>} to={<Tag size={46}>{labelFrom}</Tag>} style={shrinkAt === undefined ? undefined : { transform: `translateX(${half * (1 - two)}px)` }} />
        {shrinkAt !== undefined ? <Tag tone="red" size={46} style={{ ...appear(t, shrinkAt + 0.1, undefined, { rise: 20 }), ...(t < shrinkAt + 0.1 ? { opacity: 0 } : {}) }}>{labelTo}</Tag> : null}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 11. ChecklistCard — ✓ / ✕ rows that land on their cue (rules, documents, reasons)
// ---------------------------------------------------------------------------

/**
 * White card with rows that land at `rows[i].at`, each with a drawn ✓ (lime) or ✕ (red). `title` is optional.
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
  if (t < at || leave(t, out) <= 0) return null;
  return (
    <Surface lift={3} r={RADIUS.xl} style={{ position: "absolute", left: 540 - width / 2, top, width, padding: title ? "46px 52px 26px" : "24px 52px", ...appear(t, at, out) }}>
      {title ? <div style={{ ...type("title", size * 1.15), marginBottom: 20 }}>{title}</div> : null}
      {rows.map((r, i) => {
        const p = ramp(t, r.at, 0.34);
        const kind = r.mark ?? "check";
        return (
          <div key={r.text} style={{ display: "flex", alignItems: "center", gap: 30, padding: `${size * 0.46}px 0`, borderTop: i || title ? LINE : undefined, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
            <div style={{ width: size * 1.35, height: size * 1.35, flex: "0 0 auto" }}><StatusMark kind={kind} size={size * 1.35} p={mark(t, r.at + 0.1)} rim={false} /></div>
            <div style={{ ...type("body", size, kind === "x" ? rgba(INK, 0.62) : INK), fontWeight: 700, lineHeight: 1.18, textDecoration: kind === "x" && t > r.at + 0.3 ? "line-through" : "none", textDecorationColor: RED, textDecorationThickness: 5 }}>{r.text}</div>
          </div>
        );
      })}
    </Surface>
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
  const o = leave(t, out);
  if (o <= 0) return null;
  const hi = max ?? Math.max(cap * 1.3, ...bars.map((b) => b.amount)) * 1.05;
  const capH = (cap / hi) * height;
  const cp = glide(t, capAt, capAt + 0.5);
  const sp = ramp(t, shieldAt, 0.4);
  const bw = Math.min(300, 760 / bars.length - 40);
  const lakh = (n: number): string => (n >= 100000 ? `${npr(n / 100000)} lakh` : npr(n));
  const grey = lit("#C4CEC8");
  const layer = (bg: string, op: number, radius: number | string): React.ReactNode => <div style={{ position: "absolute", inset: 0, borderRadius: radius, background: bg, boxShadow: EDGE_TONE, opacity: op }} />;
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top, height: height + 120, opacity: o }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: height, height: 6, background: rgba(INK, 0.16), borderRadius: 3 }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", gap: 80 }}>
        {bars.map((b) => {
          const bp = glide(t, b.at, b.at + 0.75);
          const h = (b.amount / hi) * height * bp;
          const under = Math.min(h, capH);
          const over = Math.max(0, h - capH);
          const top0 = "34px 34px 0 0";
          return (
            <div key={b.label} style={{ position: "relative", width: bw, height: height + 120, opacity: ramp(t, b.at, 0.2) }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, height: h, borderRadius: top0, boxShadow: LIFT[2] }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, height: under }}>
                {layer(grey, 1, over > 0 ? 0 : top0)}
                {layer(TONE.lime.bg, sp, over > 0 ? 0 : top0)}
                {under > 90 ? (
                  <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * settle(t, shieldAt)})`, opacity: sp }}>
                    <ShieldCheck size={Math.min(120, bw * 0.5, under * 0.6)} strokeWidth={2} color={INK} />
                  </div>
                ) : null}
              </div>
              {over > 0 ? (
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 120 + under, height: over }}>
                  {layer(grey, 1, top0)}
                  {layer(TONE.red.bg, sp, top0)}
                  <div style={{ position: "absolute", inset: 0, borderRadius: top0, background: "repeating-linear-gradient(135deg, rgba(255,255,255,0.14) 0 14px, transparent 14px 34px)", opacity: sp }} />
                </div>
              ) : null}
              <div style={{ position: "absolute", left: -60, right: -60, bottom: 120 + (Math.abs(h - capH) < 74 ? Math.max(h, capH) + 24 : h + 18), textAlign: "center", ...type("number", 50) }}>Rs {lakh(b.amount)}</div>
              <div style={{ position: "absolute", left: -40, right: -40, bottom: 46, textAlign: "center", ...type("body", 38) }}>{b.label}</div>
            </div>
          );
        })}
      </div>
      {cp > 0 ? (
        <>
          <svg width={900} height={12} style={{ position: "absolute", left: 0, top: height - capH - 6, overflow: "visible", clipPath: `inset(-10px ${(1 - cp) * 100}% -10px 0)` }}><line x1={4} x2={896} y1={6} y2={6} stroke={colors.deep} strokeWidth={7} strokeDasharray="22 16" strokeLinecap="round" /></svg>
          <Tag size={40} style={{ position: "absolute", right: 0, top: -120, opacity: cp }}>
            <svg width={62} height={8} style={{ overflow: "visible" }}><line x1={3} x2={60} y1={4} y2={4} stroke={colors.deep} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" /></svg>
            {capLabel}
          </Tag>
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
 * site is shown. The link lights from `linkAt`, a tap ripple plays at `tapAt`, and a red ✕ is drawn over it at `xAt`.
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
  if (t < at || leave(t, out) <= 0) return null;
  const lp = ramp(t, linkAt, 0.3);
  const tp = tapAt !== undefined ? clamp01((t - tapAt) / 0.6) : 0;
  const BLUE = "#1F5FD1";
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y, width, ...appear(t, at, out, { base: "translateY(-50%)", rise: 70, origin: "0% 50%" }) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 26 }}>
        <IconTile Icon={MessageSquare} shape="disc" size={84} fill="linear-gradient(160deg, #A9B5B0, #74827C)" color="#FFFFFF" />
        <span style={{ ...type("body", 40), fontWeight: 700 }}>{sender}</span>
      </div>
      <Surface lift={3} style={{ padding: "46px 50px", borderRadius: "14px 56px 56px 56px" }}>
        <div style={{ ...type("body", 46), fontWeight: 500, lineHeight: 1.36 }}>{text}</div>
        <div style={{ position: "relative", display: "inline-block", marginTop: 24, padding: "14px 26px", marginLeft: -26, borderRadius: 22, background: rgba(BLUE, 0.1 * lp), ...type("body", 46, BLUE), fontWeight: 700, textDecoration: "underline", textDecorationThickness: 4, textUnderlineOffset: 8 }}>
          {link}
          {tp > 0 && tp < 1 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 170, height: 170, margin: "-85px 0 0 -85px", borderRadius: 99, background: rgba(BLUE, 0.22), boxShadow: `inset 0 0 0 5px ${rgba(BLUE, 0.7)}`, transform: `scale(${0.3 + tp})`, opacity: 1 - tp }} /> : null}
        </div>
        {xAt !== undefined ? <CrossOut p={ramp(t, xAt, 0.42)} inset={54} weight={28} /> : null}
      </Surface>
    </div>
  );
};
