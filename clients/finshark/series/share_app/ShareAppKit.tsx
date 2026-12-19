// share-app-kit — FinShark's own illustrated share-app visuals for IPO / FPO / right-share / result / CRN / BOID reels.
// Original design: the engine's generic "Share account" app (AppFlowKit ShareAccountHeader, our own glyph), FinShark
// paper palette, our own card shapes. It is not a copy of any real app: no real logos, colours or layouts, only the
// plain functional labels a viewer needs to find (My ASBA, Application Report, Status, Remark, CRN, BOID). Dummy,
// masked data only. For the real screen, use the engine media-kit ScreenRecording with Sahil's own recordings
// (assets/meroshare/; capture list research/2026-12-meroshare-capture-list.md).
// Every export is cue-timed in seconds: pass `t` (scene clock, e.g. useClock(start)) and the cue times.
import React from "react";
import { Building2, Check, Lock, LockOpen, Ticket, X } from "lucide-react";
import { clamp01, colors, font, fontHeading } from "../../../../engine/src/theme";
import { ShareAccountHeader } from "../../../../engine/src/reusable/AppFlowKit";
import { glide, ramp, springIn } from "../../../../engine/src/reusable/motion";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const INK = colors.ink;
const LIME = colors.positive;
const RED = colors.negative;
const GREEN = colors.captionGreenOnPaper;

/** Characters of `text` typed from `at` over `dur` seconds. */
export const typed = (text: string, t: number, at: number | undefined, dur = 0.7): string => {
  if (at === undefined) return text;
  const n = Math.floor(text.length * clamp01((t - at) / Math.max(0.05, dur)));
  return text.slice(0, n);
};

const caretOn = (t: number, at: number | undefined, dur = 0.7): boolean =>
  at !== undefined && t >= at && t < at + dur + 0.5 && Math.floor(t * 3) % 2 === 0;

/** Absolutely placed box centred on (x, y) in the 1080×1920 frame, with spring pop-in from `at`. */
const Place: React.FC<{ x: number; y: number; t: number; at?: number; out?: number; children: React.ReactNode }> = ({
  x,
  y,
  t,
  at,
  out,
  children,
}) => {
  const p = at === undefined ? 1 : springIn(t, at, 190, 14);
  const o = out === undefined ? 1 : 1 - ramp(t, out, 0.3);
  if (p <= 0 || o <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * p})`,
        opacity: Math.min(1, p * 1.6) * o,
      }}
    >
      {children}
    </div>
  );
};

/** Screen body: generic app header + scrollable column (fills its parent, e.g. a PhoneAppFlow step). */
const AppBody: React.FC<{ title?: string; children: React.ReactNode; scrollY?: number }> = ({ title, children, scrollY = 0 }) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      background: colors.paper,
      fontFamily: font,
      color: INK,
      overflow: "hidden",
    }}
  >
    <ShareAccountHeader title={title} />
    <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
      <div style={{ padding: "18px 18px 24px", display: "flex", flexDirection: "column", gap: 14, transform: `translateY(${-scrollY}px)` }}>
        {children}
      </div>
    </div>
  </div>
);

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.3, textTransform: "uppercase", color: colors.goldDeep }}>{children}</div>
);

const cardStyle = (lit: number, edge = GREEN): React.CSSProperties => ({
  background: colors.cardBg,
  borderRadius: 20,
  border: lit > 0 ? `2px solid ${edge}` : `1.5px solid ${colors.hairline}`,
  boxShadow: lit > 0 ? "0 14px 30px rgba(23,33,28,0.10)" : colors.shadowSoft,
  padding: "16px 18px",
  transform: `scale(${1 + 0.03 * lit})`,
});

// ---------------------------------------------------------------------------
// 0. PhoneShell — puts any screen below in a phone at reel size (readable on a phone)
// ---------------------------------------------------------------------------

/**
 * Phone bezel that renders its screen at a logical width (default 400 css px, the size the screens are drawn for)
 * and scales it to `width` on the 1080×1920 frame, so 14 px UI text reads as ~28 px. Centred on (x, y).
 * `zoom` = [scale, focusX, focusY] in logical px for a push-in on one row (e.g. Remark).
 */
export const PhoneShell: React.FC<{
  t: number;
  x?: number;
  y?: number;
  width?: number;
  logicalWidth?: number;
  aspect?: number;
  at?: number;
  out?: number;
  zoom?: [number, number, number];
  children: React.ReactNode;
}> = ({ t, x = 540, y = 960, width = 800, logicalWidth = 400, aspect = 2.0, at, out, zoom, children }) => {
  const s = width / logicalWidth;
  const lh = logicalWidth * aspect;
  const bez = Math.round(width * 0.03);
  const [zs, fx, fy] = zoom ?? [1, logicalWidth / 2, lh / 2];
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <div style={{ padding: bez, borderRadius: width * 0.12, background: INK, boxShadow: "0 30px 70px rgba(23,33,28,0.25)" }}>
        <div style={{ width, height: lh * s, borderRadius: width * 0.09, overflow: "hidden", position: "relative", background: colors.paper }}>
          <div
            style={{
              width: logicalWidth,
              height: lh,
              transformOrigin: "0 0",
              // p' = s·(T + zs·p), with T chosen so the focus point lands in the centre (T = 0 when unzoomed).
              transform: `scale(${s}) translate(${zs === 1 ? 0 : logicalWidth / 2 - zs * fx}px, ${zs === 1 ? 0 : lh / 2 - zs * fy}px) scale(${zs})`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </Place>
  );
};

// ---------------------------------------------------------------------------
// 1. IssueListScreen — open issues with type chips
// ---------------------------------------------------------------------------

export type IssueType = "IPO" | "FPO" | "Right" | "Mutual fund" | "Debenture";

export interface IssueRow {
  name: string;
  type: IssueType;
  meta?: string;
}

const TYPE_TONE: Record<IssueType, { bg: string; fg: string }> = {
  IPO: { bg: LIME, fg: INK },
  FPO: { bg: "#DDF7C8", fg: colors.greenDeep },
  Right: { bg: "#FFE7A3", fg: colors.goldDeep },
  "Mutual fund": { bg: "#E4E9F7", fg: "#26355E" },
  Debenture: { bg: "#EFE6F7", fg: "#4B2A63" },
};

export const TypeChip: React.FC<{ type: IssueType; size?: number }> = ({ type, size = 12 }) => (
  <span
    style={{
      display: "inline-flex",
      padding: `${size * 0.35}px ${size * 0.9}px`,
      borderRadius: 999,
      background: TYPE_TONE[type].bg,
      color: TYPE_TONE[type].fg,
      fontSize: size,
      fontWeight: 800,
      letterSpacing: 0.4,
      whiteSpace: "nowrap",
      border: `1.5px solid ${INK}22`,
    }}
  >
    {type}
  </span>
);

const DEFAULT_ISSUES: IssueRow[] = [
  { name: "Sample Hydro Ltd.", type: "IPO", meta: "Ordinary shares · closes in 3 days" },
  { name: "Model Bank Ltd.", type: "Right", meta: "2:1 · closes in 9 days" },
  { name: "Valley Fund Scheme", type: "Mutual fund", meta: "Units · closes in 5 days" },
  { name: "Lake Finance Ltd.", type: "Debenture", meta: "10% · closes in 12 days" },
];

/** "My ASBA → Apply for Issue" list (illustrated). Row `highlight` lights up at `highlightAt`; its Apply button presses at `applyAt`. */
export const IssueListScreen: React.FC<{
  t: number;
  rows?: IssueRow[];
  highlight?: number;
  highlightAt?: number;
  applyAt?: number;
  title?: string;
}> = ({ t, rows = DEFAULT_ISSUES, highlight, highlightAt, applyAt, title }) => (
  <AppBody title={title}>
    <SectionLabel>My ASBA · Apply for Issue</SectionLabel>
    {rows.map((r, i) => {
      const lit = highlight === i && highlightAt !== undefined ? ramp(t, highlightAt, 0.3) : 0;
      const press = highlight === i && applyAt !== undefined && t >= applyAt ? Math.sin(Math.PI * clamp01((t - applyAt) / 0.3)) : 0;
      return (
        <div key={r.name + i} style={{ ...cardStyle(lit), display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <TypeChip type={r.type} />
            </div>
            <div style={{ fontFamily: fontHeading, fontSize: 18, fontWeight: 800, marginTop: 6 }}>{r.name}</div>
            {r.meta ? <div style={{ fontSize: 12, fontWeight: 600, color: colors.muted, marginTop: 2 }}>{r.meta}</div> : null}
          </div>
          <div
            style={{
              padding: "8px 14px",
              borderRadius: 12,
              background: lit > 0 ? INK : colors.trackBg,
              color: lit > 0 ? "#FFFFFF" : colors.muted,
              fontSize: 13,
              fontWeight: 800,
              transform: `scale(${1 - 0.08 * press})`,
              flexShrink: 0,
            }}
          >
            Apply
          </div>
        </div>
      );
    })}
  </AppBody>
);

// ---------------------------------------------------------------------------
// 2. ApplyFormScreen — bank, account, CRN, kitta typed in; amount computed live
// ---------------------------------------------------------------------------

const Field: React.FC<{ label: string; value: string; active?: boolean; caret?: boolean; lit?: number; right?: React.ReactNode }> = ({
  label,
  value,
  active,
  caret,
  lit = 0,
  right,
}) => (
  <div>
    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 0.9, textTransform: "uppercase", color: colors.muted, marginBottom: 5 }}>{label}</div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 44,
        padding: "0 14px",
        borderRadius: 12,
        background: lit > 0 ? colors.greenTint : colors.cardBg,
        border: `2px solid ${active || lit > 0 ? GREEN : colors.hairline}`,
        fontSize: 16,
        fontWeight: 700,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <span>
        {value}
        {caret ? <span style={{ color: GREEN }}>|</span> : null}
      </span>
      {right}
    </div>
  </div>
);

export interface ApplyFormCues {
  bank?: number;
  account?: number;
  crn?: number;
  kitta?: number;
  /** Declaration tick. */
  tick?: number;
  /** PIN dots fill (never real digits). */
  pin?: number;
}

/** Illustrated apply form. Fields type in on their cues; amount = kitta × price as the kitta types. `light` lights one field. */
export const ApplyFormScreen: React.FC<{
  t: number;
  issue?: string;
  type?: IssueType;
  bank?: string;
  account?: string;
  crn?: string;
  kitta?: number;
  price?: number;
  cues?: ApplyFormCues;
  light?: keyof ApplyFormCues;
  lightAt?: number;
  title?: string;
}> = ({
  t,
  issue = "Sample Hydro Ltd.",
  type = "IPO",
  bank = "Sample Bank Ltd.",
  account = "•••• •••• 4821",
  crn = "CRN••••••7",
  kitta = 10,
  price = 100,
  cues = {},
  light,
  lightAt,
  title,
}) => {
  const k = typed(String(kitta), t, cues.kitta, 0.4);
  const amount = (Number(k) || 0) * price;
  const lit = (f: keyof ApplyFormCues): number => (light === f && lightAt !== undefined ? ramp(t, lightAt, 0.3) : 0);
  const tick = cues.tick !== undefined ? springIn(t, cues.tick, 240, 13) : 0;
  const pins = cues.pin !== undefined ? Math.floor(4 * clamp01((t - cues.pin) / 0.6)) : 0;
  return (
    <AppBody title={title}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontFamily: fontHeading, fontSize: 18, fontWeight: 800 }}>{issue}</div>
        <TypeChip type={type} />
      </div>
      <Field label="Bank" value={typed(bank, t, cues.bank)} caret={caretOn(t, cues.bank)} lit={lit("bank")} />
      <Field label="Account number" value={typed(account, t, cues.account)} caret={caretOn(t, cues.account)} lit={lit("account")} />
      <Field label="CRN" value={typed(crn, t, cues.crn)} caret={caretOn(t, cues.crn)} lit={lit("crn")} />
      <div style={{ display: "flex", gap: 10 }}>
        <div style={{ flex: 1 }}>
          <Field label="Applied kitta" value={k} caret={caretOn(t, cues.kitta, 0.4)} lit={lit("kitta")} />
        </div>
        <div style={{ flex: 1 }}>
          <Field label="Amount (Rs)" value={amount ? amount.toLocaleString("en-IN") : ""} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 600, color: colors.muted }}>
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: 7,
            border: `2px solid ${tick > 0 ? GREEN : colors.hairline}`,
            background: tick > 0 ? LIME : colors.cardBg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${0.8 + 0.2 * Math.max(tick, 0.0001)})`,
          }}
        >
          {tick > 0 ? <Check size={16} strokeWidth={3.4} color={INK} /> : null}
        </div>
        I agree to the terms
      </div>
      {cues.pin !== undefined ? (
        <div style={{ display: "flex", gap: 12, justifyContent: "center", paddingTop: 4 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ width: 18, height: 18, borderRadius: 99, border: `2px solid ${INK}`, background: i < pins ? INK : "transparent" }} />
          ))}
        </div>
      ) : null}
    </AppBody>
  );
};

// ---------------------------------------------------------------------------
// 3. ApplicationReportScreen — Status + Remark, highlight slides between them
// ---------------------------------------------------------------------------

export type ReportStatusLabel = "Allotted" | "Not Allotted" | "Unverified" | "Verified" | "Rejected";
export type ReportRemark = "Amount Blocked" | "Amount Released" | "Amount Debited";

const STATUS_TONE: Record<ReportStatusLabel, { bg: string; fg: string; edge: string }> = {
  Allotted: { bg: colors.greenTint, fg: colors.greenDeep, edge: GREEN },
  Verified: { bg: colors.greenTint, fg: colors.greenDeep, edge: GREEN },
  "Not Allotted": { bg: colors.trackBg, fg: colors.muted, edge: "rgba(23,33,28,0.25)" },
  Unverified: { bg: "#FFF2CC", fg: colors.goldDeep, edge: "#D9A400" },
  Rejected: { bg: colors.redTint, fg: colors.redDeep, edge: RED },
};

const REMARK_TONE: Record<ReportRemark, { bg: string; fg: string; edge: string; locked: boolean }> = {
  "Amount Blocked": { bg: colors.redTint, fg: colors.redDeep, edge: RED, locked: true },
  "Amount Released": { bg: colors.greenTint, fg: colors.greenDeep, edge: GREEN, locked: false },
  "Amount Debited": { bg: "#FFF2CC", fg: colors.goldDeep, edge: "#D9A400", locked: false },
};

/**
 * Application Report detail (illustrated). Highlight ring sits on Status from `statusAt`, then glides to Remark
 * at `slideAt`. `remarkAt` reveals the remark value (before it, the row shows "…"), so the payoff can land on the word.
 */
export const ApplicationReportScreen: React.FC<{
  t: number;
  company?: string;
  type?: IssueType;
  kitta?: number;
  amount?: number;
  status?: ReportStatusLabel;
  remark?: ReportRemark;
  statusAt?: number;
  slideAt?: number;
  remarkAt?: number;
  title?: string;
}> = ({
  t,
  company = "Sample Hydro Ltd.",
  type = "IPO",
  kitta = 10,
  amount = 1000,
  status = "Not Allotted",
  remark = "Amount Released",
  statusAt,
  slideAt,
  remarkAt,
  title,
}) => {
  const ROW = 56;
  const rows: [string, React.ReactNode][] = [
    ["Applied kitta", kitta.toLocaleString("en-IN")],
    ["Amount", `Rs ${amount.toLocaleString("en-IN")}`],
  ];
  const st = STATUS_TONE[status];
  const rm = REMARK_TONE[remark];
  const showRemark = remarkAt === undefined || t >= remarkAt;
  const rp = remarkAt !== undefined ? springIn(t, remarkAt, 220, 12) : 1;
  const ring = statusAt !== undefined ? ramp(t, statusAt, 0.3) : 0;
  const slide = slideAt !== undefined ? glide(t, slideAt, slideAt + 0.55) : 0;
  const ringTop = 2 * ROW + slide * ROW;
  const ringEdge = slide > 0.5 ? (showRemark ? rm.edge : GREEN) : st.edge;
  return (
    <AppBody title={title}>
      <SectionLabel>My ASBA · Application Report</SectionLabel>
      <div style={{ ...cardStyle(0), padding: "16px 18px 10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
          <div style={{ fontFamily: fontHeading, fontSize: 18, fontWeight: 800 }}>{company}</div>
          <TypeChip type={type} />
        </div>
        <div style={{ position: "relative" }}>
          {[...rows, ["Status", null] as [string, React.ReactNode], ["Remark", null] as [string, React.ReactNode]].map(([label, value], i) => (
            <div
              key={label}
              style={{
                height: ROW,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderTop: i === 0 ? "none" : `1.5px solid ${colors.hairline}`,
                padding: "0 6px",
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 700, color: colors.muted }}>{label}</span>
              {label === "Status" ? (
                <span style={{ padding: "6px 12px", borderRadius: 999, background: st.bg, color: st.fg, border: `2px solid ${st.edge}`, fontSize: 13, fontWeight: 800 }}>
                  {status}
                </span>
              ) : label === "Remark" ? (
                showRemark ? (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 12px",
                      borderRadius: 999,
                      background: rm.bg,
                      color: rm.fg,
                      border: `2px solid ${rm.edge}`,
                      fontSize: 13,
                      fontWeight: 800,
                      transform: `scale(${0.7 + 0.3 * rp})`,
                    }}
                  >
                    {rm.locked ? <Lock size={13} strokeWidth={3} /> : <LockOpen size={13} strokeWidth={3} />}
                    {remark}
                  </span>
                ) : (
                  <span style={{ fontSize: 16, fontWeight: 800, color: colors.muted }}>…</span>
                )
              ) : (
                <span style={{ fontSize: 15, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{value}</span>
              )}
            </div>
          ))}
          {ring > 0 ? (
            <div
              style={{
                position: "absolute",
                left: -8,
                right: -8,
                top: ringTop + 4,
                height: ROW - 8,
                borderRadius: 14,
                border: `3.5px solid ${ringEdge}`,
                boxShadow: `0 0 0 6px ${ringEdge}22`,
                opacity: ring,
                pointerEvents: "none",
              }}
            />
          ) : null}
        </div>
      </div>
    </AppBody>
  );
};

// ---------------------------------------------------------------------------
// 4. MyDetailsScreen — 16 masked BOID boxes fill in
// ---------------------------------------------------------------------------

/** 16 BOID digit boxes (masked) filling one by one from `at` over `dur`. Standalone (no app shell) for hooks. */
export const BoidBoxes: React.FC<{ t: number; at?: number; dur?: number; box?: number; reveal?: string; litAt?: number }> = ({
  t,
  at,
  dur = 1.2,
  box = 46,
  reveal,
  litAt,
}) => {
  const n = at === undefined ? 16 : Math.floor(16 * clamp01((t - at) / dur));
  const lit = litAt !== undefined ? ramp(t, litAt, 0.3) : 0;
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(8, ${box}px)`, gap: box * 0.16 }}>
      {Array.from({ length: 16 }, (_, i) => {
        const on = i < n;
        return (
          <div
            key={i}
            style={{
              width: box,
              height: box * 1.2,
              borderRadius: box * 0.2,
              border: `2.5px solid ${on ? INK : colors.hairline}`,
              background: on ? (lit > 0 ? LIME : colors.cardBg) : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: fontHeading,
              fontSize: box * 0.55,
              fontWeight: 900,
              color: INK,
            }}
          >
            {on ? reveal?.[i] ?? "•" : ""}
          </div>
        );
      })}
    </div>
  );
};

/** "My Details" screen (illustrated): name masked, BOID boxes fill from `boidAt`, ring on the BOID row at `litAt`. */
export const MyDetailsScreen: React.FC<{ t: number; boidAt?: number; litAt?: number; title?: string }> = ({ t, boidAt, litAt, title }) => {
  const lit = litAt !== undefined ? ramp(t, litAt, 0.3) : 0;
  return (
    <AppBody title={title}>
      <SectionLabel>My Details</SectionLabel>
      <div style={{ ...cardStyle(0), display: "flex", flexDirection: "column", gap: 12 }}>
        {[
          ["Name", "•••••• ••••••"],
          ["DP", "••••••••"],
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 700 }}>
            <span style={{ color: colors.muted }}>{k}</span>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <div style={{ ...cardStyle(lit), display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 800 }}>
          <span style={{ color: colors.muted }}>BOID (Demat number)</span>
          <span style={{ color: colors.goldDeep }}>16 ank</span>
        </div>
        <BoidBoxes t={t} at={boidAt} box={33} litAt={litAt} />
      </div>
    </AppBody>
  );
};

// ---------------------------------------------------------------------------
// 5. RupeeLock — money stack with a padlock (blocked / released story)
// ---------------------------------------------------------------------------

export type LockState = "open" | "locked" | "released";

/** Rupee stack with a padlock. `states` = [time, state] keys: open (wrong belief), locked (snaps shut), released (truly opens). */
export const RupeeLock: React.FC<{
  t: number;
  x: number;
  y: number;
  size?: number;
  at?: number;
  out?: number;
  states?: [number, LockState][];
  questionAt?: number;
  questionOut?: number;
}> = ({ t, x, y, size = 360, at, out, states = [], questionAt, questionOut }) => {
  let state: LockState = "locked";
  let since = -1e9;
  for (const [ts, s] of states) if (t >= ts) {
    state = s;
    since = ts;
  }
  const k = ramp(t, since, 0.28);
  const lift = state === "locked" ? 0 : 26 * k;
  const snap = state === "locked" && since > -1e8 ? Math.sin(Math.PI * clamp01((t - since) / 0.25)) : 0;
  const tone = state === "released" ? GREEN : state === "open" ? colors.muted : RED;
  const q = questionAt !== undefined ? springIn(t, questionAt, 220, 12) * (questionOut !== undefined ? 1 - ramp(t, questionOut, 0.25) : 1) : 0;
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${i % 2 ? 4 : 0}, ${150 - i * 18})`}>
            <rect x={20} y={0} width={120} height={22} rx={5} fill={i === 3 ? LIME : "#DDF7C8"} stroke={INK} strokeWidth={3} />
            <text x={80} y={16} textAnchor="middle" fontFamily={fontHeading} fontWeight={900} fontSize={13} fill={INK}>
              Rs
            </text>
          </g>
        ))}
        <g transform={`translate(146, ${88 + snap * 4})`}>
          <path
            d="M -16 0 V -16 A 16 16 0 0 1 16 -16 V 0"
            fill="none"
            stroke={INK}
            strokeWidth={7}
            strokeLinecap="round"
            transform={`translate(${state === "locked" ? 0 : 6 * k}, ${-lift}) rotate(${state === "locked" ? 0 : -18 * k}, 16, 0)`}
          />
          <rect x={-24} y={-2} width={48} height={40} rx={9} fill={tone} stroke={INK} strokeWidth={3.5} />
          <circle cx={0} cy={15} r={5} fill={INK} />
          <rect x={-2} y={15} width={4} height={11} rx={2} fill={INK} />
        </g>
        {q > 0 ? (
          <g transform={`translate(176, 30) scale(${q})`}>
            <circle r={22} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
            <text y={10} textAnchor="middle" fontFamily={fontHeading} fontWeight={900} fontSize={30} fill={INK}>
              ?
            </text>
          </g>
        ) : null}
      </svg>
    </Place>
  );
};

// ---------------------------------------------------------------------------
// 6. BankCounter — generic bank, no logo
// ---------------------------------------------------------------------------

/** Generic bank building with a counter window (no logo, no name unless `label`). Glows at `glowAt`. */
export const BankCounter: React.FC<{ t: number; x: number; y: number; size?: number; at?: number; out?: number; label?: string; glowAt?: number }> = ({
  t,
  x,
  y,
  size = 320,
  at,
  out,
  label = "Bank",
  glowAt,
}) => {
  const g = glowAt !== undefined ? Math.sin(Math.PI * clamp01((t - glowAt) / 0.6)) : 0;
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, filter: g > 0 ? `drop-shadow(0 0 ${18 * g}px ${LIME})` : "none" }}>
        <svg width={size} height={size * 0.8} viewBox="0 0 200 160">
          <path d="M 10 50 L 100 10 L 190 50 Z" fill={LIME} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={18} y={50} width={164} height={10} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
          {[36, 72, 128, 164].map((cx) => (
            <rect key={cx} x={cx - 7} y={62} width={14} height={60} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
          ))}
          <rect x={84} y={70} width={32} height={30} rx={4} fill={colors.paper} stroke={INK} strokeWidth={3.5} />
          <rect x={80} y={100} width={40} height={8} fill={INK} />
          <rect x={10} y={122} width={180} height={14} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
        </svg>
        {label ? <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: size * 0.13, color: INK }}>{label}</div> : null}
      </div>
    </Place>
  );
};

// ---------------------------------------------------------------------------
// 7. StatusChip — big standalone status chip
// ---------------------------------------------------------------------------

/** Large chip for a status word. tone positive/negative/neutral/warning; pulses at `pulseAt`, greys at `greyAt`, ✓/✕ at `markAt`. */
export const StatusChip: React.FC<{
  t: number;
  x: number;
  y: number;
  label: string;
  tone?: "positive" | "negative" | "neutral" | "warning";
  at?: number;
  out?: number;
  pulseAt?: number;
  greyAt?: number;
  mark?: "check" | "cross";
  markAt?: number;
  size?: number;
}> = ({ t, x, y, label, tone = "neutral", at, out, pulseAt, greyAt, mark, markAt, size = 54 }) => {
  const TONES = {
    positive: { bg: LIME, fg: INK, edge: INK },
    negative: { bg: RED, fg: "#FFFFFF", edge: INK },
    neutral: { bg: "#FFFFFF", fg: INK, edge: INK },
    warning: { bg: "#FFD84D", fg: INK, edge: INK },
  } as const;
  const c = TONES[tone];
  const grey = greyAt !== undefined ? ramp(t, greyAt, 0.4) : 0;
  const ph = pulseAt !== undefined && t >= pulseAt ? ((t - pulseAt) % 1.2) / 1.2 : -1;
  const m = markAt !== undefined ? springIn(t, markAt, 240, 12) : 0;
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <div style={{ position: "relative", display: "inline-flex" }}>
        {ph >= 0 ? (
          <div style={{ position: "absolute", inset: -(6 + 26 * ph), borderRadius: 999, border: `4px solid ${c.bg === "#FFFFFF" ? INK : c.bg}`, opacity: 1 - ph }} />
        ) : null}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: size * 0.3,
            padding: `${size * 0.32}px ${size * 0.6}px`,
            borderRadius: 999,
            background: c.bg,
            color: c.fg,
            border: `4px solid ${c.edge}`,
            fontFamily: fontHeading,
            fontSize: size,
            fontWeight: 900,
            letterSpacing: -0.5,
            whiteSpace: "nowrap",
            filter: `grayscale(${grey})`,
            opacity: 1 - 0.45 * grey,
            boxShadow: "0 16px 36px rgba(23,33,28,0.14)",
          }}
        >
          {label}
          {mark && m > 0 ? (
            <span style={{ display: "inline-flex", transform: `scale(${m})` }}>
              {mark === "check" ? <Check size={size} strokeWidth={4} /> : <X size={size} strokeWidth={4} />}
            </span>
          ) : null}
        </div>
      </div>
    </Place>
  );
};

// ---------------------------------------------------------------------------
// 8. NumberCards — BOID ≠ CRN ≠ account number
// ---------------------------------------------------------------------------

export interface NumberCard {
  label: string;
  hint: string;
  masked?: string;
  at: number;
}

const DEFAULT_CARDS: NumberCard[] = [
  { label: "BOID", hint: "Demat ko number", masked: "•••• •••• •••• ••••", at: 0 },
  { label: "CRN", hint: "Bank le dine", masked: "CRN•••••", at: 0.5 },
  { label: "KHATA NO.", hint: "Bank khata", masked: "•••••••••", at: 1 },
];

/** Three labelled masked cards stacked vertically with "≠" between them (from `neqAt`). Centred on (x, y). */
export const NumberCards: React.FC<{ t: number; x?: number; y?: number; cards?: NumberCard[]; neqAt?: number; out?: number; width?: number }> = ({
  t,
  x = 540,
  y = 900,
  cards = DEFAULT_CARDS,
  neqAt,
  out,
  width = 760,
}) => {
  const o = out === undefined ? 1 : 1 - ramp(t, out, 0.3);
  if (o <= 0) return null;
  const n = neqAt !== undefined ? springIn(t, neqAt, 220, 12) : 0;
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y, transform: "translateY(-50%)", width, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: o }}>
      {cards.map((c, i) => {
        const p = springIn(t, c.at, 200, 14);
        return (
          <React.Fragment key={c.label}>
            {i > 0 ? (
              <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 64, lineHeight: 1, color: RED, transform: `scale(${n})`, height: 60 }}>≠</div>
            ) : null}
            <div
              style={{
                width,
                padding: "26px 34px",
                borderRadius: 30,
                background: colors.cardBg,
                border: `4px solid ${INK}`,
                boxShadow: "0 18px 40px rgba(23,33,28,0.12)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transform: `translateY(${(1 - p) * 40}px) scale(${0.85 + 0.15 * p})`,
                opacity: Math.min(1, p * 1.6),
              }}
            >
              <div>
                <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 52, color: INK, letterSpacing: -1 }}>{c.label}</div>
                <div style={{ fontFamily: font, fontWeight: 700, fontSize: 28, color: colors.muted }}>{c.hint}</div>
              </div>
              <div style={{ fontFamily: fontHeading, fontWeight: 800, fontSize: 30, color: INK, letterSpacing: 2 }}>{c.masked}</div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 9. CrnLink — empty CRN field → line → bank account card (+ lock)
// ---------------------------------------------------------------------------

/** CRN story: empty field blinks (fieldAt), a line draws to the bank account card (lineAt), lights (lightAt), lock appears (lockAt). */
export const CrnLink: React.FC<{ t: number; fieldAt?: number; lineAt?: number; lightAt?: number; lockAt?: number; filledAt?: number; out?: number }> = ({
  t,
  fieldAt = 0,
  lineAt,
  lightAt,
  lockAt,
  filledAt,
  out,
}) => {
  const o = out === undefined ? 1 : 1 - ramp(t, out, 0.3);
  if (o <= 0) return null;
  const f = springIn(t, fieldAt, 200, 14);
  const blink = filledAt !== undefined && t >= filledAt ? 1 : 0.55 + 0.45 * Math.sin(t * 8);
  const draw = lineAt !== undefined ? glide(t, lineAt, lineAt + 0.7) : 0;
  const light = lightAt !== undefined ? ramp(t, lightAt, 0.3) : 0;
  const lock = lockAt !== undefined ? springIn(t, lockAt, 240, 12) : 0;
  const PATH = "M 300 640 C 300 860, 780 820, 780 1060";
  const LEN = 640;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={PATH} fill="none" stroke={light > 0 ? GREEN : INK} strokeWidth={10} strokeLinecap="round" strokeDasharray={LEN} strokeDashoffset={LEN * (1 - draw)} />
      </svg>
      <div style={{ position: "absolute", left: 100, top: 470, width: 420, transform: `scale(${0.8 + 0.2 * f})`, opacity: Math.min(1, f * 1.6) }}>
        <div style={{ fontFamily: font, fontWeight: 800, fontSize: 30, color: colors.muted, marginBottom: 10 }}>CRN</div>
        <div
          style={{
            height: 110,
            borderRadius: 24,
            border: `5px solid ${filledAt !== undefined && t >= filledAt ? GREEN : INK}`,
            background: filledAt !== undefined && t >= filledAt ? colors.greenTint : "#FFFFFF",
            opacity: blink,
            display: "flex",
            alignItems: "center",
            padding: "0 30px",
            fontFamily: fontHeading,
            fontWeight: 900,
            fontSize: 40,
          }}
        >
          {filledAt !== undefined && t >= filledAt ? "CRN•••••" : ""}
        </div>
      </div>
      {lineAt !== undefined && t >= lineAt + 0.4 ? (
        <div
          style={{
            position: "absolute",
            left: 560,
            top: 1040,
            width: 440,
            padding: "30px 34px",
            borderRadius: 30,
            background: light > 0 ? colors.greenTint : "#FFFFFF",
            border: `5px solid ${light > 0 ? GREEN : INK}`,
            boxShadow: "0 18px 40px rgba(23,33,28,0.12)",
            transform: `scale(${springIn(t, lineAt + 0.4, 200, 14)})`,
            fontFamily: font,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Building2 size={46} strokeWidth={2.6} color={INK} />
            <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 40 }}>Bank khata</div>
          </div>
          <div style={{ fontWeight: 800, fontSize: 30, color: colors.muted, marginTop: 8, letterSpacing: 2 }}>•••• •••• 4821</div>
          {lock > 0 ? (
            <div
              style={{
                position: "absolute",
                right: -26,
                top: -30,
                width: 84,
                height: 84,
                borderRadius: 99,
                background: RED,
                border: `4px solid ${INK}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${lock})`,
              }}
            >
              <Lock size={42} strokeWidth={3} color="#FFFFFF" />
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 10. KittaTicket — 10 vs 1,000 kitta, same single lottery ticket
// ---------------------------------------------------------------------------

const PersonDisc: React.FC<{ fill: string; size: number }> = ({ fill, size }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    <circle r={46} fill={fill} stroke={INK} strokeWidth={3.5} />
    <circle cy={-12} r={15} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
    <path d="M -27 30 Q -26 6 0 6 Q 26 6 27 30" fill="#FFFFFF" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
  </svg>
);

/** Two applicants (10 vs 1,000 kitta) each holding ONE ticket; the 1,000 side's money stack grows from `growAt`. */
export const KittaTicket: React.FC<{ t: number; at?: number; growAt?: number; ticketAt?: number; out?: number; small?: string; big?: string }> = ({
  t,
  at = 0,
  growAt,
  ticketAt,
  out,
  small = "10 kitta",
  big = "1,000 kitta",
}) => {
  const o = out === undefined ? 1 : 1 - ramp(t, out, 0.3);
  if (o <= 0) return null;
  const g = growAt !== undefined ? glide(t, growAt, growAt + 0.8) : 0;
  const tk = ticketAt !== undefined ? springIn(t, ticketAt, 220, 12) : 1;
  const side = (label: string, stack: number, cx: number, delay: number) => {
    const p = springIn(t, at + delay, 200, 14);
    return (
      <div style={{ position: "absolute", left: cx - 200, top: 560, width: 400, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.6), transform: `scale(${0.7 + 0.3 * p})` }}>
        <div style={{ height: 380, display: "flex", flexDirection: "column-reverse", alignItems: "center", gap: 6 }}>
          {Array.from({ length: stack }, (_, i) => (
            <div key={i} style={{ width: 170, height: 26, borderRadius: 6, background: i === stack - 1 ? LIME : "#DDF7C8", border: `3px solid ${INK}` }} />
          ))}
        </div>
        <PersonDisc fill={colors.cardBg} size={190} />
        <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 56, color: INK }}>{label}</div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "16px 26px",
            borderRadius: 20,
            background: "#FFD84D",
            border: `4px solid ${INK}`,
            transform: `scale(${tk}) rotate(-4deg)`,
            fontFamily: fontHeading,
            fontWeight: 900,
            fontSize: 38,
          }}
        >
          <Ticket size={40} strokeWidth={2.8} /> 1 ticket
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {side(small, 1, 290, 0)}
      {side(big, 1 + Math.round(11 * g), 790, 0.25)}
      <div style={{ position: "absolute", left: 490, top: 1080, width: 100, textAlign: "center", fontFamily: fontHeading, fontWeight: 900, fontSize: 90, color: INK }}>=</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 11. RatioTiles — right share ratio (e.g. 2:1)
// ---------------------------------------------------------------------------

/**
 * Right-share ratio: `have` existing tiles, then one new (lime) tile per `per` held at `newAt`; counter rolls from
 * `have` to `have + have/per` at `countAt`. Labels in kitta (e.g. have=100 → shown as "100 kitta", per=2 → +50).
 */
export const RatioTiles: React.FC<{ t: number; have?: number; per?: number; at?: number; newAt?: number; countAt?: number; out?: number; unit?: string }> = ({
  t,
  have = 100,
  per = 2,
  at = 0,
  newAt,
  countAt,
  out,
  unit = "kitta",
}) => {
  const o = out === undefined ? 1 : 1 - ramp(t, out, 0.3);
  if (o <= 0) return null;
  const add = Math.round(have / per);
  const c = countAt !== undefined ? glide(t, countAt, countAt + 0.9) : 0;
  const shown = Math.round(have + add * c);
  const tile = (key: string, label: string, fill: string, cue: number) => {
    const p = springIn(t, cue, 200, 13);
    return (
      <div
        key={key}
        style={{
          width: 250,
          height: 250,
          borderRadius: 34,
          background: fill,
          border: `5px solid ${INK}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: fontHeading,
          fontWeight: 900,
          fontSize: 56,
          color: INK,
          transform: `scale(${p})`,
          boxShadow: "0 16px 36px rgba(23,33,28,0.12)",
        }}
      >
        {label}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", alignItems: "center", gap: 34 }}>
        {Array.from({ length: per }, (_, i) => tile(`h${i}`, String(Math.round(have / per)), "#FFFFFF", at + i * 0.15))}
        {newAt !== undefined && t >= newAt ? (
          <>
            <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 90, color: INK }}>+</div>
            {tile("n", `+${add}`, LIME, newAt)}
          </>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center", fontFamily: fontHeading, fontWeight: 900, fontSize: 150, color: INK, fontVariantNumeric: "tabular-nums", letterSpacing: -4 }}>
        {shown.toLocaleString("en-IN")}
        <span style={{ fontSize: 60, color: colors.muted, letterSpacing: 0 }}> {unit}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 44, color: colors.muted }}>
        {per}:1 · har {per} kitta ma 1 thap
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 12. DateChip — a date with an optional countdown line
// ---------------------------------------------------------------------------

/** Calendar-style date chip ("Magh 7") with an optional sub line (e.g. "last din"); shakes gently at `nudgeAt`. */
export const DateChip: React.FC<{ t: number; x: number; y: number; month: string; day: string | number; sub?: string; at?: number; out?: number; nudgeAt?: number; size?: number }> = ({
  t,
  x,
  y,
  month,
  day,
  sub,
  at,
  out,
  nudgeAt,
  size = 260,
}) => {
  const nudge = nudgeAt !== undefined && t >= nudgeAt ? Math.sin((t - nudgeAt) * 22) * Math.max(0, 1 - (t - nudgeAt) / 0.6) * 6 : 0;
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `rotate(${nudge}deg)` }}>
        <div style={{ width: size, borderRadius: size * 0.14, overflow: "hidden", border: `5px solid ${INK}`, background: "#FFFFFF", boxShadow: "0 18px 40px rgba(23,33,28,0.14)" }}>
          <div style={{ background: RED, color: "#FFFFFF", textAlign: "center", fontFamily: fontHeading, fontWeight: 900, fontSize: size * 0.17, padding: `${size * 0.04}px 0` }}>{month}</div>
          <div style={{ textAlign: "center", fontFamily: fontHeading, fontWeight: 900, fontSize: size * 0.44, color: INK, lineHeight: 1.25 }}>{day}</div>
        </div>
        {sub ? <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: size * 0.15, color: INK, background: LIME, borderRadius: 999, padding: `${size * 0.03}px ${size * 0.09}px`, border: `4px solid ${INK}` }}>{sub}</div> : null}
      </div>
    </Place>
  );
};

// ---------------------------------------------------------------------------
// 13. IssueAlertCard — the facts of an open issue (every Alert reel)
// ---------------------------------------------------------------------------

export interface IssueFact {
  label: string;
  value: string;
  /** Row appears at this cue (seconds); omitted = with the card. */
  at?: number;
  /** Lights lime at this cue. */
  lightAt?: number;
}

/**
 * Big paper card for an IPO / FPO / right / mutual-fund issue: company name as plain text (no logo), type chip, then
 * fact rows (dates, kitta, price, public units…) that drop in and light on cue. Centred on (x, y), width 860.
 * Pass only checked figures from the notice or prospectus.
 */
export const IssueAlertCard: React.FC<{
  t: number;
  company: string;
  type?: IssueType;
  facts: IssueFact[];
  x?: number;
  y?: number;
  width?: number;
  at?: number;
  out?: number;
}> = ({ t, company, type = "IPO", facts, x = 540, y = 900, width = 860, at = 0, out }) => (
  <Place x={x} y={y} t={t} at={at} out={out}>
    <div style={{ width, borderRadius: 40, background: "#FFFFFF", border: `5px solid ${INK}`, boxShadow: "0 24px 54px rgba(23,33,28,0.14)", overflow: "hidden", fontFamily: font }}>
      <div style={{ background: LIME, padding: "34px 42px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, borderBottom: `5px solid ${INK}` }}>
        <div style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: 58, color: INK, letterSpacing: -1, lineHeight: 1.05 }}>{company}</div>
        <TypeChip type={type} size={30} />
      </div>
      <div style={{ padding: "14px 42px 26px" }}>
        {facts.map((f, i) => {
          const p = f.at === undefined ? 1 : ramp(t, f.at, 0.3);
          const lit = f.lightAt !== undefined ? ramp(t, f.lightAt, 0.3) : 0;
          return (
            <div
              key={f.label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "20px 16px",
                margin: "0 -16px",
                borderTop: i === 0 ? "none" : `2px solid ${colors.hairline}`,
                borderRadius: 16,
                background: lit > 0 ? `rgba(125,245,39,${0.5 * lit})` : "transparent",
                opacity: p,
                transform: `translateY(${(1 - p) * 18}px)`,
              }}
            >
              <span style={{ fontSize: 34, fontWeight: 700, color: colors.muted }}>{f.label}</span>
              <span style={{ fontFamily: fontHeading, fontSize: 42, fontWeight: 900, color: INK, fontVariantNumeric: "tabular-nums" }}>{f.value}</span>
            </div>
          );
        })}
      </div>
    </div>
  </Place>
);

// ---------------------------------------------------------------------------
// 14. PathChips — "My ASBA → Application Report → Remark" breadcrumb (every how-to)
// ---------------------------------------------------------------------------

/** Breadcrumb chips that appear one by one (`at` per step) with arrows; the last lights lime at `lastLightAt`. Wraps on narrow widths. */
export const PathChips: React.FC<{
  t: number;
  steps: { label: string; at: number }[];
  lastLightAt?: number;
  x?: number;
  y?: number;
  maxWidth?: number;
  size?: number;
  out?: number;
}> = ({ t, steps, lastLightAt, x = 540, y = 1180, maxWidth = 960, size = 40, out }) => {
  const o = out === undefined ? 1 : 1 - ramp(t, out, 0.3);
  if (o <= 0) return null;
  const lit = lastLightAt !== undefined ? ramp(t, lastLightAt, 0.3) : 0;
  return (
    <div style={{ position: "absolute", left: x - maxWidth / 2, top: y, width: maxWidth, transform: "translateY(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: size * 0.4, opacity: o }}>
      {steps.map((st, i) => {
        const p = springIn(t, st.at, 220, 13);
        if (p <= 0) return null;
        const last = i === steps.length - 1;
        return (
          <span key={st.label} style={{ display: "inline-flex", alignItems: "center", gap: size * 0.4, whiteSpace: "nowrap" }}>
            {i > 0 ? <span style={{ fontFamily: fontHeading, fontWeight: 900, fontSize: size * 1.1, color: INK, opacity: Math.min(1, p * 1.6) }}>→</span> : null}
            <span
              style={{
                padding: `${size * 0.32}px ${size * 0.6}px`,
                borderRadius: 999,
                background: last && lit > 0 ? LIME : "#FFFFFF",
                border: `4px solid ${INK}`,
                fontFamily: fontHeading,
                fontWeight: 900,
                fontSize: size,
                color: INK,
                whiteSpace: "nowrap",
                transform: `scale(${p})`,
                boxShadow: "0 10px 24px rgba(23,33,28,0.10)",
              }}
            >
              {st.label}
            </span>
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 15. MatchChips — two chips that bounce apart (mismatch) or snap together (match)
// ---------------------------------------------------------------------------

/** Two labelled chips (e.g. "Bank A" / "CRN: Bank B"). `mismatchAt` bounces them apart with a red ✕; `matchAt` snaps them together with a ✓. */
export const MatchChips: React.FC<{
  t: number;
  left: string;
  right: string;
  rightMatched?: string;
  at?: number;
  mismatchAt?: number;
  matchAt?: number;
  x?: number;
  y?: number;
  size?: number;
  out?: number;
}> = ({ t, left, right, rightMatched, at = 0, mismatchAt, matchAt, x = 540, y = 960, size = 48, out }) => {
  const o = out === undefined ? 1 : 1 - ramp(t, out, 0.3);
  const p = springIn(t, at, 200, 14);
  if (o <= 0 || p <= 0) return null;
  const matched = matchAt !== undefined && t >= matchAt;
  const mis = !matched && mismatchAt !== undefined && t >= mismatchAt;
  const bounce = mis ? Math.sin(Math.min(1, (t - (mismatchAt as number)) / 0.5) * Math.PI * 3) * Math.max(0, 1 - (t - (mismatchAt as number)) / 0.8) * 30 : 0;
  const gap = matched ? 12 + 140 * (1 - glide(t, matchAt as number, (matchAt as number) + 0.35)) : mis ? 150 + bounce : 150;
  const mark = matched ? springIn(t, (matchAt as number) + 0.3, 240, 12) : mis ? springIn(t, mismatchAt as number, 240, 12) : 0;
  const chip = (label: string, fill: string) => (
    <div style={{ padding: `${size * 0.4}px ${size * 0.7}px`, borderRadius: 999, background: fill, border: `5px solid ${INK}`, fontFamily: fontHeading, fontWeight: 900, fontSize: size, color: INK, whiteSpace: "nowrap" }}>{label}</div>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.6) * o, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ display: "flex", alignItems: "center", gap }}>
        {chip(left, matched ? LIME : "#FFFFFF")}
        {chip(matched && rightMatched ? rightMatched : right, matched ? LIME : mis ? "#FFD9D7" : "#FFFFFF")}
      </div>
      {mark > 0 ? (
        <div style={{ width: size * 1.8, height: size * 1.8, borderRadius: 99, background: matched ? LIME : RED, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${mark})` }}>
          {matched ? <Check size={size * 1.1} strokeWidth={4} color={INK} /> : <X size={size * 1.1} strokeWidth={4} color="#FFFFFF" />}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 16. FormScreen — any generic form (portals, bank C-ASBA, eNID…) inside PhoneShell
// ---------------------------------------------------------------------------

/**
 * Generic illustrated form screen (our own look, no portal branding): title, fields that type in on their cues,
 * a submit button pressed at `submitAt`, and an optional result card sliding up at `resultAt` (e.g. "eNID copy ✓").
 * Dummy data only. Wrap in PhoneShell.
 */
export const FormScreen: React.FC<{
  t: number;
  title: string;
  section?: string;
  fields: { label: string; value: string; at?: number; dur?: number }[];
  submitLabel?: string;
  submitAt?: number;
  result?: string;
  resultAt?: number;
  header?: string;
}> = ({ t, title, section, fields, submitLabel = "Submit", submitAt, result, resultAt, header = "Online form" }) => {
  const press = submitAt !== undefined && t >= submitAt ? Math.sin(Math.PI * clamp01((t - submitAt) / 0.3)) : 0;
  const r = resultAt !== undefined ? springIn(t, resultAt, 200, 14) : 0;
  return (
    <AppBody title={header}>
      {section ? <SectionLabel>{section}</SectionLabel> : null}
      <div style={{ fontFamily: fontHeading, fontSize: 20, fontWeight: 800 }}>{title}</div>
      {fields.map((f) => (
        <Field key={f.label} label={f.label} value={typed(f.value, t, f.at, f.dur)} caret={caretOn(t, f.at, f.dur)} />
      ))}
      <div style={{ marginTop: 4, padding: "13px 0", borderRadius: 14, background: INK, color: "#FFFFFF", textAlign: "center", fontSize: 15, fontWeight: 800, transform: `scale(${1 - 0.06 * press})` }}>{submitLabel}</div>
      {result && r > 0 ? (
        <div style={{ ...cardStyle(1), display: "flex", alignItems: "center", gap: 10, transform: `translateY(${(1 - r) * 40}px)`, opacity: Math.min(1, r * 1.6) }}>
          <div style={{ width: 30, height: 30, borderRadius: 99, background: LIME, border: `2px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Check size={18} strokeWidth={3.4} color={INK} />
          </div>
          <div style={{ fontFamily: fontHeading, fontSize: 16, fontWeight: 800 }}>{result}</div>
        </div>
      ) : null}
    </AppBody>
  );
};
