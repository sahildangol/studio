// share-app-kit — FinShark's own illustrated share-app visuals for IPO / FPO / right-share / result / CRN / BOID reels.
// Original design in the studio look (engine look.ts + LookKit): the engine's generic "Share account" app
// (AppFlowKit ShareAccountHeader, our own glyph), our own card shapes. It is not a copy of any real app: no real logos,
// colours or layouts, only the plain functional labels a viewer needs to find (My ASBA, Application Report, Status,
// Remark, CRN, BOID). Dummy, masked data only. For the real screen, use the engine media-kit ScreenRecording with
// Sahil's own recordings (assets/meroshare/; capture list research/2026-12-meroshare-capture-list.md).
// Every export is cue-timed in seconds: pass `t` (scene clock, e.g. useClock(start)) and the cue times.
// Screens are drawn 400 px wide and shown at 2× by PhoneShell: 15 px here = 30 px on the reel, the smallest allowed.
import React from "react";
import { Check, ChevronRight, Landmark, Lock, LockOpen, Ticket, X } from "lucide-react";
import { clamp01, colors, font, mixHex, rgba } from "../../../../engine/src/theme";
import { ShareAccountHeader } from "../../../../engine/src/reusable/AppFlowKit";
import { Building, Bust, CalendarLeaf, DeviceFrame, IconTile, LiftLayer, NoteStack, Padlock, StatusMark, Surface, Swap, Tag } from "../../../../engine/src/reusable/LookKit";
import { EDGE, EDGE_TONE, LIFT, RADIUS, TONE, appear, fitSize, leave, lit, settle, type, type Tone } from "../../../../engine/src/reusable/look";
import { glide, ramp } from "../../../../engine/src/reusable/motion";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const INK = colors.ink;
const LIME = colors.positive;
const RED = colors.negative;
const GREEN = colors.captionGreenOnPaper;
const HAIR = `1px solid ${rgba(INK, 0.09)}`;

/** Characters of `text` typed from `at` over `dur` seconds. */
export const typed = (text: string, t: number, at: number | undefined, dur = 0.7): string => {
  if (at === undefined) return text;
  const n = Math.floor(text.length * clamp01((t - at) / Math.max(0.05, dur)));
  return text.slice(0, n);
};

/** Field being typed in: `focus` fades its edge on and off (it ends when the next field starts), the caret blinks once typing stops. */
const typing = (t: number, at: number | undefined, dur = 0.7, next: (number | undefined)[] = []): { focus: number; caret: boolean } => {
  if (at === undefined) return { focus: 0, caret: false };
  const until = Math.min(at + dur + 0.5, ...next.filter((n): n is number => n !== undefined && n > at));
  return { focus: ramp(t, at, 0.18) * (1 - glide(t, until, until + 0.18)), caret: t >= at && t < until && (t < at + dur || Math.floor((t - at - dur) * 4) % 2 === 1) };
};

/** 0–1–0 button press over 0.3 s. */
const pressed = (t: number, at?: number): number => (at !== undefined && t >= at ? Math.sin(Math.PI * clamp01((t - at) / 0.3)) : 0);

/** Absolutely placed box centred on (x, y) in the 1080×1920 frame, entering at `at`. */
const Place: React.FC<{ x: number; y: number; t: number; at?: number; out?: number; children: React.ReactNode }> = ({ x, y, t, at, out, children }) => {
  if ((at !== undefined && t < at) || leave(t, out) <= 0) return null;
  return <div style={{ position: "absolute", left: x, top: y, ...appear(t, at ?? -10, out, { base: "translate(-50%, -50%)" }) }}>{children}</div>;
};

/** Screen body: generic app header + scrollable column (fills its parent, e.g. a PhoneAppFlow step). */
const AppBody: React.FC<{ title?: string; children: React.ReactNode; scrollY?: number }> = ({ title, children, scrollY = 0 }) => (
  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: `linear-gradient(180deg, ${colors.paper}, ${mixHex(colors.paper, colors.deep, 0.05)})`, fontFamily: font, color: INK, overflow: "hidden" }}>
    <ShareAccountHeader title={title} style={{ paddingTop: 18 }} />
    <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
      <div style={{ padding: "20px 18px 24px", display: "flex", flexDirection: "column", gap: 15, transform: `translateY(${-scrollY}px)` }}>{children}</div>
    </div>
  </div>
);

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ ...type("label", 15, colors.label), fontWeight: 700 }}>{children}</div>;

/** Card inside a phone screen; `on` 0–1 lights its edge. */
const cardStyle = (on: number, edge = GREEN): React.CSSProperties => ({
  background: TONE.paper.bg,
  borderRadius: 20,
  boxShadow: `inset 0 0 0 ${1 + 1.5 * on}px ${on > 0 ? edge : rgba(INK, 0.07)}, 0 1px 2px ${rgba(INK, 0.06)}, 0 ${8 + 8 * on}px ${18 + 12 * on}px -8px ${rgba(INK, 0.16 + 0.1 * on)}`,
  padding: "17px 18px",
  transform: `scale(${1 + 0.02 * on})`,
});

const AppButton: React.FC<{ children: React.ReactNode; press?: number; on?: number; small?: boolean }> = ({ children, press = 0, on = 1, small }) => (
  <div style={{ position: "relative", flexShrink: 0, padding: small ? "10px 16px" : "15px 0", borderRadius: small ? 13 : 16, textAlign: "center", background: TONE.mute.bg, transform: `scale(${1 - 0.06 * press})` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", background: TONE.deep.bg, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3), 0 8px 14px -6px rgba(11,21,18,0.4)", opacity: on }} />
    <span style={{ position: "relative", ...type("body", small ? 15 : 17, on > 0.5 ? "#FFFFFF" : colors.muted), fontWeight: 700 }}>{children}</span>
  </div>
);

// ---------------------------------------------------------------------------
// 0. PhoneShell — puts any screen below in a phone at reel size (readable on a phone)
// ---------------------------------------------------------------------------

/**
 * Graphite phone that renders its screen at a logical width (default 400 css px, the size the screens are drawn for)
 * and scales it to `width` on the 1080×1920 frame. Centred on (x, y).
 * `zoom` = [scale, focusX, focusY] in logical px for a push-in on one row (e.g. Remark); it never shows past the
 * screen's edges. Up to 1.1 keeps row labels and values both in view; beyond that the far side is cropped.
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
  const W = width * 1.055; // DeviceFrame's bezel is 2.6 % of its width each side
  const inner = W * (1 - 2 * 0.026);
  const s = inner / logicalWidth;
  const lh = logicalWidth * aspect;
  const [zs, fx, fy] = zoom ?? [1, logicalWidth / 2, lh / 2];
  const pan = (len: number, f: number): number => Math.min(0, Math.max(len - zs * len, len / 2 - zs * f));
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <DeviceFrame w={W} h={lh * s + 2 * W * 0.026} island={false} screen={colors.paper}>
        <div style={{ width: logicalWidth, height: lh, transformOrigin: "0 0", transform: `scale(${s}) translate(${pan(logicalWidth, fx)}px, ${pan(lh, fy)}px) scale(${zs})` }}>{children}</div>
      </DeviceFrame>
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
  IPO: { bg: TONE.lime.bg, fg: INK },
  FPO: { bg: "#DDF7C8", fg: colors.greenDeep },
  Right: { bg: "#FFEBB0", fg: "#6B4B05" },
  "Mutual fund": { bg: "#E2E9F8", fg: "#26355E" },
  Debenture: { bg: "#EEE5F7", fg: "#4B2A63" },
};

export const TypeChip: React.FC<{ type: IssueType; size?: number }> = ({ type: kind, size = 15 }) => (
  <span style={{ display: "inline-flex", padding: `${size * 0.28}px ${size * 0.8}px`, borderRadius: 999, background: TYPE_TONE[kind].bg, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)", ...type("body", size, TYPE_TONE[kind].fg), fontWeight: 700, lineHeight: 1.25, whiteSpace: "nowrap" }}>{kind}</span>
);

const DEFAULT_ISSUES: IssueRow[] = [
  { name: "Sample Hydro Ltd.", type: "IPO", meta: "Ordinary shares · 3 days left" },
  { name: "Model Bank Ltd.", type: "Right", meta: "2:1 · 9 days left" },
  { name: "Valley Fund Scheme", type: "Mutual fund", meta: "Units · 5 days left" },
  { name: "Lake Finance Ltd.", type: "Debenture", meta: "10% · 12 days left" },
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
      const on = highlight === i && highlightAt !== undefined ? ramp(t, highlightAt, 0.3) : 0;
      return (
        <div key={r.name + i} style={{ ...cardStyle(on), display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ minWidth: 0 }}>
            <TypeChip type={r.type} />
            <div style={{ ...type("title", 20), marginTop: 9, whiteSpace: "nowrap" }}>{r.name}</div>
            {r.meta ? <div style={{ ...type("label", 15), marginTop: 4, whiteSpace: "nowrap", letterSpacing: -0.2 }}>{r.meta}</div> : null}
          </div>
          <AppButton small on={on} press={highlight === i ? pressed(t, applyAt) : 0}>Apply</AppButton>
        </div>
      );
    })}
  </AppBody>
);

// ---------------------------------------------------------------------------
// 2. ApplyFormScreen — bank, account, CRN, kitta typed in; amount computed live
// ---------------------------------------------------------------------------

const Field: React.FC<{ label: string; value: string; focus?: number; caret?: boolean; on?: number; right?: React.ReactNode }> = ({ label, value, focus = 0, caret, on = 0, right }) => {
  const hot = Math.max(focus, on);
  return (
    <div>
      <div style={{ ...type("label", 15), marginBottom: 6 }}>{label}</div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 48,
          padding: "0 15px",
          borderRadius: 14,
          background: mixHex("#FFFFFF", LIME, 0.2 * on),
          boxShadow: `inset 0 0 0 2px ${rgba(GREEN, hot)}, 0 0 0 ${4 * on}px ${rgba(LIME, 0.28)}, inset 0 0 0 1.2px ${rgba(INK, 0.13)}, inset 0 2px 3px rgba(11,21,18,0.04)`,
          ...type("body", 18),
        }}
      >
        <span style={{ whiteSpace: "nowrap" }}>
          {value}
          {caret ? <span style={{ display: "inline-block", width: 2, height: 20, marginLeft: 2, verticalAlign: -3, background: GREEN }} /> : null}
        </span>
        {right}
      </div>
    </div>
  );
};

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
  type: kind = "IPO",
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
  const order = [cues.bank, cues.account, cues.crn, cues.kitta, cues.tick, cues.pin];
  const on = (f: keyof ApplyFormCues): number => (light === f && lightAt !== undefined ? ramp(t, lightAt, 0.3) : 0);
  const tick = cues.tick !== undefined ? ramp(t, cues.tick, 0.3) : 0;
  const pins = cues.pin !== undefined ? Math.floor(4 * clamp01((t - cues.pin) / 0.6)) : 0;
  return (
    <AppBody title={title}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={type("title", 22)}>{issue}</div>
        <TypeChip type={kind} />
      </div>
      <Field label="Bank" value={typed(bank, t, cues.bank)} {...typing(t, cues.bank, 0.7, order)} on={on("bank")} />
      <Field label="Account number" value={typed(account, t, cues.account)} {...typing(t, cues.account, 0.7, order)} on={on("account")} />
      <Field label="CRN" value={typed(crn, t, cues.crn)} {...typing(t, cues.crn, 0.7, order)} on={on("crn")} />
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 1 }}>
          <Field label="Applied kitta" value={k} {...typing(t, cues.kitta, 0.4, order)} on={on("kitta")} />
        </div>
        <div style={{ flex: 1 }}>
          <Field label="Amount (Rs)" value={amount ? amount.toLocaleString("en-IN") : ""} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "3px 0" }}>
        <div style={{ position: "relative", width: 27, height: 27, borderRadius: 8, background: "#FFFFFF", boxShadow: `inset 0 0 0 1.6px ${rgba(INK, 0.28)}` }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 8, background: TONE.lime.bg, opacity: tick, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Check size={18} strokeWidth={3.2} color={INK} />
          </div>
        </div>
        <span style={type("label", 16)}>I agree to the terms</span>
      </div>
      {cues.pin !== undefined ? (
        <div style={{ display: "flex", gap: 14, justifyContent: "center", padding: "4px 0" }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ width: 44, height: 48, borderRadius: 13, background: "#FFFFFF", boxShadow: `inset 0 0 0 ${i < pins ? 1.8 : 1.2}px ${i < pins ? GREEN : rgba(INK, 0.16)}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 14, height: 14, borderRadius: 99, background: INK, opacity: i < pins ? 1 : 0 }} />
            </div>
          ))}
        </div>
      ) : null}
      <AppButton on={cues.pin === undefined ? tick : ramp(t, cues.pin + 0.6, 0.25)}>Apply</AppButton>
    </AppBody>
  );
};

// ---------------------------------------------------------------------------
// 3. ApplicationReportScreen — Status + Remark, highlight slides between them
// ---------------------------------------------------------------------------

export type ReportStatusLabel = "Allotted" | "Not Allotted" | "Unverified" | "Verified" | "Rejected";
export type ReportRemark = "Amount Blocked" | "Amount Released" | "Amount Debited";

const PILL = {
  good: { bg: mixHex("#FFFFFF", LIME, 0.3), fg: colors.greenDeep, edge: GREEN },
  bad: { bg: mixHex("#FFFFFF", RED, 0.13), fg: mixHex(RED, "#000000", 0.32), edge: RED },
  wait: { bg: "#FFEFBF", fg: "#6B4B05", edge: "#D9A62B" },
  plain: { bg: TONE.mute.bg, fg: "#46534D", edge: "#8C978F" },
} as const;

const STATUS_TONE: Record<ReportStatusLabel, { bg: string; fg: string; edge: string }> = {
  Allotted: PILL.good,
  Verified: PILL.good,
  "Not Allotted": PILL.plain,
  Unverified: PILL.wait,
  Rejected: PILL.bad,
};

const REMARK_TONE: Record<ReportRemark, { bg: string; fg: string; edge: string; locked: boolean }> = {
  "Amount Blocked": { ...PILL.bad, locked: true },
  "Amount Released": { ...PILL.good, locked: false },
  "Amount Debited": { ...PILL.wait, locked: false },
};

const Pill: React.FC<{ tone: { bg: string; fg: string }; children: React.ReactNode; style?: React.CSSProperties }> = ({ tone, children, style }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "8px 14px", borderRadius: 999, background: tone.bg, ...type("body", 16, tone.fg), fontWeight: 700, lineHeight: 1.2, whiteSpace: "nowrap", ...style }}>{children}</span>
);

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
  type: kind = "IPO",
  kitta = 10,
  amount = 1000,
  status = "Not Allotted",
  remark = "Amount Released",
  statusAt,
  slideAt,
  remarkAt,
  title,
}) => {
  const ROW = 64;
  const st = STATUS_TONE[status];
  const rm = REMARK_TONE[remark];
  const showRemark = remarkAt === undefined || t >= remarkAt;
  const ring = statusAt !== undefined ? ramp(t, statusAt, 0.3) : 0;
  const slide = slideAt !== undefined ? glide(t, slideAt, slideAt + 0.55) : 0;
  const edge = slide > 0.5 ? (showRemark ? rm.edge : GREEN) : st.edge;
  const rows: [string, React.ReactNode][] = [
    ["Applied kitta", <span key="k" style={type("body", 19)}>{kitta.toLocaleString("en-IN")}</span>],
    ["Amount", <span key="a" style={type("body", 19)}>Rs {amount.toLocaleString("en-IN")}</span>],
    ["Status", <Pill key="s" tone={st}>{status}</Pill>],
    [
      "Remark",
      showRemark ? (
        <Pill key="r" tone={rm} style={remarkAt === undefined ? undefined : appear(t, remarkAt, undefined, { rise: 10, from: 0.9 })}>
          {rm.locked ? <Lock size={16} strokeWidth={2.6} /> : <LockOpen size={16} strokeWidth={2.6} />}
          {remark}
        </Pill>
      ) : (
        <span key="r" style={type("body", 20, colors.muted)}>…</span>
      ),
    ],
  ];
  return (
    <AppBody title={title}>
      <SectionLabel>My ASBA · Application Report</SectionLabel>
      <div style={{ ...cardStyle(0), padding: "18px 18px 10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={type("title", 21)}>{company}</div>
          <TypeChip type={kind} />
        </div>
        <div style={{ position: "relative" }}>
          {rows.map(([label, value]) => (
            <div key={label} style={{ height: ROW, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: HAIR, padding: "0 6px" }}>
              <span style={type("label", 16.5)}>{label}</span>
              {value}
            </div>
          ))}
          {ring > 0 ? (
            <div style={{ position: "absolute", left: -9, right: -9, top: (2 + slide) * ROW + 5, height: ROW - 9, borderRadius: 17, boxShadow: `inset 0 0 0 3px ${edge}, 0 0 0 5px ${rgba(edge, 0.16)}, 0 10px 18px -6px ${rgba(edge, 0.3)}`, opacity: ring, pointerEvents: "none" }} />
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
export const BoidBoxes: React.FC<{ t: number; at?: number; dur?: number; box?: number; reveal?: string; litAt?: number }> = ({ t, at, dur = 1.2, box = 46, reveal, litAt }) => {
  const on = litAt !== undefined ? ramp(t, litAt, 0.35) : 0;
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(8, ${box}px)`, gap: box * 0.16 }}>
      {Array.from({ length: 16 }, (_, i) => {
        const p = at === undefined ? 1 : ramp(t, at + (i / 16) * dur, 0.18);
        const glow = clamp01(on * 1.8 - i * 0.05);
        const digit = reveal?.[i];
        return (
          <div key={i} style={{ position: "relative", width: box, height: box * 1.2, borderRadius: box * 0.24, background: rgba(INK, 0.045), boxShadow: `inset 0 ${box * 0.03}px ${box * 0.07}px rgba(11,21,18,0.10)` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", background: TONE.paper.bg, boxShadow: `${EDGE}, 0 ${box * 0.06}px ${box * 0.14}px rgba(11,21,18,0.16)`, opacity: p }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: "inherit", background: TONE.lime.bg, boxShadow: "inset 0 1.5px 0 rgba(255,255,255,0.5)", opacity: p * glow }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", ...type("number", box * 0.58), opacity: p, transform: `translateY(${(1 - p) * box * 0.2}px)` }}>
              {digit ?? <div style={{ width: box * 0.24, height: box * 0.24, borderRadius: 99, background: INK }} />}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** "My Details" screen (illustrated): name masked, BOID boxes fill from `boidAt`, ring on the BOID row at `litAt`. */
export const MyDetailsScreen: React.FC<{ t: number; boidAt?: number; litAt?: number; title?: string }> = ({ t, boidAt, litAt, title }) => {
  const on = litAt !== undefined ? ramp(t, litAt, 0.3) : 0;
  return (
    <AppBody title={title}>
      <SectionLabel>My Details</SectionLabel>
      <div style={{ ...cardStyle(0), display: "flex", alignItems: "center", gap: 16 }}>
        <Bust size={74} tone="deep" />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
          {[
            ["Name", "•••••• ••••••"],
            ["DP", "••••••••"],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={type("label", 16)}>{k}</span>
              <span style={type("body", 17)}>{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ ...cardStyle(on), display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ ...type("body", 17), fontWeight: 700 }}>BOID (Demat no.)</span>
          <span style={{ ...type("label", 16, colors.label), fontWeight: 700 }}>16 ank</span>
        </div>
        <BoidBoxes t={t} at={boidAt} box={34.5} litAt={litAt} />
      </div>
    </AppBody>
  );
};

// ---------------------------------------------------------------------------
// 5. RupeeLock — money stack with a padlock (blocked / released story)
// ---------------------------------------------------------------------------

export type LockState = "open" | "locked" | "released";

/** Banknote stack with a padlock. `states` = [time, state] keys: open (wrong belief), locked (snaps shut), released (truly opens). */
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
  let prev: LockState = "locked";
  let since = -1e9;
  for (const [ts, s] of states)
    if (t >= ts) {
      prev = state;
      state = s;
      since = ts;
    }
  const was = prev === "locked" ? 0 : 1;
  const now = state === "locked" ? 0 : 1;
  const k = state === "locked" ? ramp(t, since, 0.16) : settle(t, since);
  const open = was + (now - was) * k;
  const snap = state === "locked" && was ? Math.sin(Math.PI * clamp01((t - since - 0.1) / 0.24)) : 0;
  const toneOf = (s: LockState): "lime" | "ink" | "red" => (s === "released" ? "lime" : s === "open" ? "ink" : "red");
  const q = questionAt !== undefined ? ramp(t, questionAt, 0.35) * (questionOut !== undefined ? 1 - ramp(t, questionOut, 0.25) : 1) : 0;
  const ring = state === "released" ? clamp01((t - since) / 0.8) : 0;
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <div style={{ position: "relative", width: size, height: size }}>
        <NoteStack n={4} size={size * 0.86} style={{ position: "absolute", left: 0, bottom: -size * 0.04 }} />
        {ring > 0 && ring < 1 ? <div style={{ position: "absolute", left: size * 0.75, top: size * 0.62, width: size * (0.28 + 0.4 * ring), height: size * (0.28 + 0.4 * ring), transform: "translate(-50%, -50%)", background: rgba(LIME, 0.45 * (1 - ring)), borderRadius: "50%" }} /> : null}
        <Swap p={ramp(t, since, 0.3)} from={<Padlock size={size * 0.4} open={open} tone={toneOf(prev)} />} to={<Padlock size={size * 0.4} open={open} tone={toneOf(state)} />} style={{ position: "absolute", left: size * 0.55, top: size * (0.38 + 0.014 * snap), transform: `scale(${1 + 0.05 * snap}, ${1 - 0.04 * snap})`, transformOrigin: "50% 100%" }} />
        <StatusMark kind="ask" size={size * 0.2} p={q} style={{ position: "absolute", right: -size * 0.03, top: size * 0.12, opacity: q }} />
      </div>
    </Place>
  );
};

// ---------------------------------------------------------------------------
// 6. BankCounter — generic bank, no logo
// ---------------------------------------------------------------------------

/** Generic bank building (no logo, no name unless `label`). Glows at `glowAt`. */
export const BankCounter: React.FC<{ t: number; x: number; y: number; size?: number; at?: number; out?: number; label?: string; glowAt?: number }> = ({ t, x, y, size = 320, at, out, label = "Bank", glowAt }) => {
  const g = glowAt !== undefined ? Math.sin(Math.PI * clamp01((t - glowAt) / 0.7)) : 0;
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: size * 0.05 }}>
        {g > 0 ? <div style={{ position: "absolute", left: -size * 0.2, right: -size * 0.2, top: -size * 0.2, height: size * 1.1, background: `radial-gradient(closest-side, ${rgba(LIME, 0.7)}, ${rgba(LIME, 0)})`, opacity: g }} /> : null}
        <Building w={size} kind="bank" style={{ position: "relative", transform: `scale(${1 + 0.03 * g})` }} />
        {label ? <div style={{ position: "relative", ...type("title", size * 0.13) }}>{label}</div> : null}
      </div>
    </Place>
  );
};

// ---------------------------------------------------------------------------
// 7. StatusChip — big standalone status chip
// ---------------------------------------------------------------------------

const CHIP_TONE: Record<"positive" | "negative" | "neutral" | "warning", Tone> = { positive: "lime", negative: "red", neutral: "paper", warning: "gold" };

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
  const k = CHIP_TONE[tone];
  const grey = greyAt !== undefined ? ramp(t, greyAt, 0.4) : 0;
  const ph = pulseAt !== undefined && t >= pulseAt ? ((t - pulseAt) % 1.4) / 1.4 : -1;
  const m = markAt !== undefined ? ramp(t, markAt, 0.36) : 0;
  const Mark = mark === "check" ? Check : X;
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <div style={{ position: "relative", display: "inline-flex" }}>
        {ph >= 0 ? <div style={{ position: "absolute", inset: -30 * ph, borderRadius: 999, boxShadow: `0 0 0 5px ${tone === "neutral" ? rgba(INK, 0.4) : TONE[k].flat}`, opacity: 1 - ph }} /> : null}
        <div style={{ display: "inline-flex", alignItems: "center", padding: `${size * 0.36}px ${size * 0.66}px`, borderRadius: 999, background: TONE[k].bg, boxShadow: `${k === "paper" ? EDGE : EDGE_TONE}, ${LIFT[2]}`, ...type("title", size, TONE[k].fg), whiteSpace: "nowrap", filter: grey > 0 ? `grayscale(${grey})` : undefined, opacity: 1 - 0.45 * grey }}>
          {label}
          {mark && m > 0 ? (
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: size * 0.95 * m, height: size * 0.95, marginLeft: size * 0.3 * m, borderRadius: 99, background: k === "paper" ? (mark === "check" ? TONE.lime.bg : TONE.red.bg) : "rgba(255,255,255,0.94)", opacity: m, overflow: "hidden" }}>
              <Mark size={size * 0.62} strokeWidth={3.4} color={k === "paper" ? (mark === "check" ? INK : "#FFFFFF") : mark === "check" ? colors.greenDeep : RED} style={{ flexShrink: 0 }} />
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
  { label: "CRN", hint: "Bank le dine", masked: "CRN •••••", at: 0.5 },
  { label: "Khata no.", hint: "Bank khata", masked: "•••••••••", at: 1 },
];

/** Three labelled masked cards stacked vertically with "≠" between them (from `neqAt`). Centred on (x, y). */
export const NumberCards: React.FC<{ t: number; x?: number; y?: number; cards?: NumberCard[]; neqAt?: number; out?: number; width?: number }> = ({ t, x = 540, y = 900, cards = DEFAULT_CARDS, neqAt, out, width = 760 }) => {
  const o = leave(t, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y, transform: "translateY(-50%)", width, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      {cards.map((c, i) => (
        <React.Fragment key={c.label}>
          {i > 0 ? (
            <div style={{ height: 52, position: "relative", zIndex: 2, width: 0 }}>
              {neqAt !== undefined ? (
                <div style={{ position: "absolute", left: -46, top: -20, width: 92, height: 92, borderRadius: 99, background: TONE.red.bg, boxShadow: `0 0 0 8px ${colors.paper}, ${EDGE_TONE}, ${LIFT[1]}`, display: "flex", alignItems: "center", justifyContent: "center", ...appear(t, neqAt + (i - 1) * 0.12, undefined, { rise: 0, from: 0.7 }) }}>
                  <svg width={50} height={50} viewBox="0 0 24 24"><path d="M4.5 9h15M4.5 15.4h15M16 4L8 20.4" fill="none" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" /></svg>
                </div>
              ) : null}
            </div>
          ) : null}
          <Surface style={{ width, padding: "34px 42px", display: "flex", alignItems: "center", justifyContent: "space-between", ...appear(t, c.at) }}>
            <div>
              <div style={type("title", 58)}>{c.label}</div>
              <div style={{ ...type("label", 32), marginTop: 6 }}>{c.hint}</div>
            </div>
            <div style={{ padding: "14px 22px", borderRadius: 18, background: TONE.mute.bg, ...type("body", 32), whiteSpace: "nowrap" }}>{c.masked}</div>
          </Surface>
        </React.Fragment>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 9. CrnLink — empty CRN field → line → bank account card (+ lock)
// ---------------------------------------------------------------------------

/** CRN story: empty field waits (fieldAt), a line draws to the bank account card (lineAt), lights (lightAt), lock appears (lockAt). */
export const CrnLink: React.FC<{ t: number; fieldAt?: number; lineAt?: number; lightAt?: number; lockAt?: number; filledAt?: number; out?: number }> = ({ t, fieldAt = 0, lineAt, lightAt, lockAt, filledAt, out }) => {
  const o = leave(t, out);
  if (o <= 0) return null;
  const fill = filledAt !== undefined ? ramp(t, filledAt, 0.35) : 0;
  const wait = 0.5 + 0.5 * Math.sin(t * 5);
  const draw = lineAt !== undefined ? glide(t, lineAt, lineAt + 0.7) : 0;
  const on = lightAt !== undefined ? ramp(t, lightAt, 0.35) : 0;
  const PATH = "M310 640C310 860 790 820 790 1050";
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 10px 10px rgba(11,21,18,0.14))" }}>
        {[[mixHex(colors.paper, INK, 0.22), 1], [GREEN, on]].map(([c, op]) => (
          <path key={String(c)} d={PATH} fill="none" stroke={String(c)} strokeOpacity={Number(op)} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1.1" strokeDashoffset={1 - draw} opacity={draw > 0 ? 1 : 0} />
        ))}
        {on > 0 ? [0, 0.5].map((d) => {
          const u = ((t - (lightAt ?? 0)) * 0.7 + d) % 1;
          const b = (a: number, c1: number, c2: number, e: number): number => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * c1 + 3 * (1 - u) * u * u * c2 + u ** 3 * e;
          return <circle key={d} cx={b(310, 310, 790, 790)} cy={b(640, 860, 820, 1050)} r={11} fill="#FFFFFF" stroke={GREEN} strokeWidth={5} opacity={on * Math.sin(Math.PI * u)} />;
        }) : null}
      </svg>
      <div style={{ position: "absolute", left: 90, top: 456, width: 440, ...appear(t, fieldAt) }}>
        <div style={{ ...type("body", 36, colors.muted), marginBottom: 14 }}>CRN</div>
        <div style={{ position: "relative", height: 122, borderRadius: 30, background: "#FFFFFF", boxShadow: `${EDGE}, ${LIFT[2]}`, display: "flex", alignItems: "center", padding: "0 34px", ...type("title", 46) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: mixHex("#FFFFFF", LIME, 0.2), opacity: fill }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, boxShadow: `inset 0 0 0 5px ${RED}`, opacity: (0.25 + 0.55 * wait) * (1 - fill) }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 30, boxShadow: `inset 0 0 0 5px ${GREEN}`, opacity: fill }} />
          <span style={{ position: "relative", opacity: fill }}>CRN •••••</span>
          {fill < 1 ? <div style={{ position: "absolute", left: 36, width: 5, height: 54, borderRadius: 3, background: INK, opacity: (1 - fill) * (wait > 0.5 ? 1 : 0.1) }} /> : null}
        </div>
      </div>
      {lineAt !== undefined ? (
        <Surface lift={2} style={{ position: "absolute", left: 540, top: 1040, width: 480, padding: "34px 36px", ...appear(t, lineAt + 0.4) }}>
          <LiftLayer p={on} />
          <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS.l, background: mixHex("#FFFFFF", LIME, 0.2), boxShadow: `inset 0 0 0 5px ${GREEN}`, opacity: on }} />
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 24 }}>
            <IconTile Icon={Landmark} tone="deep" size={92} />
            <div>
              <div style={{ ...type("title", 44), whiteSpace: "nowrap" }}>Bank khata</div>
              <div style={{ ...type("label", 32), marginTop: 6, whiteSpace: "nowrap" }}>•••• •••• 4821</div>
            </div>
          </div>
          {lockAt !== undefined ? <div style={{ position: "absolute", right: -34, top: -88, ...appear(t, lockAt, undefined, { rise: -30 }) }}><Padlock size={100} tone="red" open={1 - ramp(t, lockAt + 0.18, 0.16)} /></div> : null}
        </Surface>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 10. KittaTicket — 10 vs 1,000 kitta, same single lottery ticket
// ---------------------------------------------------------------------------

/** Gold paper ticket with punched sides. */
const TicketStub: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const mask = "radial-gradient(circle at 0 50%, transparent 17px, #000 18px) left / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 17px, #000 18px) right / 51% 100% no-repeat";
  return (
    <div style={{ filter: "drop-shadow(0 3px 4px rgba(60,40,0,0.18)) drop-shadow(0 16px 18px rgba(60,40,0,0.20))" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 44px", borderRadius: 20, background: TONE.gold.bg, WebkitMask: mask, mask, ...type("title", 44, TONE.gold.fg), whiteSpace: "nowrap" }}>
        <Ticket size={48} strokeWidth={2.2} /> {children}
      </div>
    </div>
  );
};

/** Two applicants (10 vs 1,000 kitta) each holding ONE ticket; the 1,000 side's money stack grows from `growAt`. */
export const KittaTicket: React.FC<{ t: number; at?: number; growAt?: number; ticketAt?: number; out?: number; small?: string; big?: string }> = ({ t, at = 0, growAt, ticketAt, out, small = "10 kitta", big = "1,000 kitta" }) => {
  const o = leave(t, out);
  if (o <= 0) return null;
  const g = growAt !== undefined ? glide(t, growAt, growAt + 0.9) : 0;
  const side = (label: string, n: number, cx: number, delay: number, tone: Tone) => (
    <div style={{ position: "absolute", left: cx - 230, top: 540, width: 460, display: "flex", flexDirection: "column", alignItems: "center", ...appear(t, at + delay, undefined, { rise: 46 }) }}>
      <div style={{ height: 400, display: "flex", alignItems: "flex-end" }}><NoteStack n={n} size={250} /></div>
      <div style={{ marginTop: 6 }}><Bust size={190} tone={tone} /></div>
      <div style={{ ...type("title", 60), marginTop: 26, whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ marginTop: 28, ...(ticketAt !== undefined ? appear(t, ticketAt + delay * 0.6, undefined, { rise: 26, base: "rotate(-3deg)" }) : { transform: "rotate(-3deg)" }) }}><TicketStub>1 ticket</TicketStub></div>
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      {side(small, 1, 290, 0, "lime")}
      {side(big, 1 + 9 * g, 790, 0.25, "deep")}
      <div style={{ position: "absolute", left: 490, top: 992, ...appear(t, ticketAt ?? at + 0.4, undefined, { rise: 0, from: 0.8 }) }}>
        <Surface r={99} w={100} h={100} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={50} height={50} viewBox="0 0 24 24"><path d="M4 8.6h16M4 15.4h16" stroke={INK} strokeWidth={3.6} strokeLinecap="round" /></svg>
        </Surface>
      </div>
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
export const RatioTiles: React.FC<{ t: number; have?: number; per?: number; at?: number; newAt?: number; countAt?: number; out?: number; unit?: string }> = ({ t, have = 100, per = 2, at = 0, newAt, countAt, out, unit = "kitta" }) => {
  const o = leave(t, out);
  if (o <= 0) return null;
  const add = Math.round(have / per);
  const shown = Math.round(have + add * (countAt !== undefined ? glide(t, countAt, countAt + 0.9) : 0));
  const showNew = newAt !== undefined && t >= newAt;
  const PLUS = 96;
  const GAP = 30;
  const s = Math.min(250, (980 - PLUS - (per + 1) * GAP) / (per + 1));
  const spread = newAt !== undefined ? glide(t, newAt - 0.15, newAt + 0.3) : 0; // held tiles slide over to make room
  const tile = (key: string, label: string, tone: Tone, cue: number) => (
    <Surface key={key} tone={tone} r={s * 0.18} w={s} h={s} style={{ flex: "0 0 auto", display: "flex", alignItems: "center", justifyContent: "center", ...type("number", fitSize(label, s * 0.8, s * 0.32), TONE[tone].fg), ...appear(t, cue) }}>
      {label}
    </Surface>
  );
  const heldW = per * s + (per - 1) * GAP;
  const fullW = heldW + 2 * GAP + PLUS + s;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: o }}>
      <div style={{ position: "absolute", left: 540 - (heldW + (fullW - heldW) * spread) / 2, top: 560 + (250 - s) / 2, display: "flex", alignItems: "center", gap: GAP }}>
        {Array.from({ length: per }, (_, i) => tile(`h${i}`, String(Math.round(have / per)), "paper", at + i * 0.15))}
        {showNew ? (
          <>
            <div style={{ width: PLUS, display: "flex", justifyContent: "center", ...appear(t, newAt, undefined, { rise: 0 }) }}>
              <svg width={76} height={76} viewBox="0 0 24 24"><path d="M12 4.5v15M4.5 12h15" stroke={INK} strokeWidth={3.8} strokeLinecap="round" /></svg>
            </div>
            {tile("n", `+${add}`, "lime", newAt)}
          </>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 890, textAlign: "center", ...type("display", 170) }}>
        {shown.toLocaleString("en-IN")}
        <span style={{ ...type("title", 64, colors.muted) }}> {unit}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center" }}>
        <Tag tone="tint" size={42} lift={0}>{per}:1 · har {per} kitta ma 1 thap</Tag>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 12. DateChip — a date with an optional countdown line
// ---------------------------------------------------------------------------

/** Calendar leaf ("Magh 7") with an optional sub line (e.g. "last din"); shakes gently at `nudgeAt`. */
export const DateChip: React.FC<{ t: number; x: number; y: number; month: string; day: string | number; sub?: string; at?: number; out?: number; nudgeAt?: number; size?: number }> = ({ t, x, y, month, day, sub, at, out, nudgeAt, size = 260 }) => {
  const nudge = nudgeAt !== undefined && t >= nudgeAt ? Math.sin((t - nudgeAt) * 20) * Math.max(0, 1 - (t - nudgeAt) / 0.6) * 3.5 : 0;
  return (
    <Place x={x} y={y} t={t} at={at} out={out}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: size * 0.11, transform: `rotate(${nudge}deg)`, transformOrigin: "50% 0%" }}>
        <CalendarLeaf size={size} month={month} day={day} />
        {sub ? <Tag tone="lime" size={Math.max(30, size * 0.15)} style={{ fontWeight: 800 }}>{sub}</Tag> : null}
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
 * Big paper card for an IPO / FPO / right / mutual-fund issue: company name as plain text (no logo) on a pine header,
 * type chip, then fact rows (dates, kitta, price, public units…) that land and light on cue. Centred on (x, y), width 860.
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
}> = ({ t, company, type: kind = "IPO", facts, x = 540, y = 900, width = 860, at = 0, out }) => (
  <Place x={x} y={y} t={t} at={at} out={out}>
    <Surface lift={3} r={RADIUS.xl} w={width} style={{ overflow: "hidden" }}>
      <div style={{ background: TONE.deep.bg, padding: "44px 48px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 28 }}>
        <div style={type("title", company.length > 34 ? 48 : 60, "#FFFFFF")}>{company}</div>
        <div style={{ flexShrink: 0 }}><TypeChip type={kind} size={36} /></div>
      </div>
      <div style={{ padding: "14px 48px 24px" }}>
        {facts.map((f, i) => {
          const p = f.at === undefined ? 1 : ramp(t, f.at, 0.32);
          const on = f.lightAt !== undefined ? ramp(t, f.lightAt, 0.35) : 0;
          return (
            <div key={f.label} style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 24, padding: "27px 0", borderTop: i ? `1.5px solid ${rgba(INK, 0.09)}` : undefined, opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
              <div style={{ position: "absolute", left: -24, top: 7, bottom: 7, width: `calc((100% + 48px) * ${on})`, borderRadius: 20, background: rgba(LIME, 0.42) }} />
              <span style={{ position: "relative", ...type("label", 38, on > 0.5 ? rgba(INK, 0.75) : colors.muted) }}>{f.label}</span>
              <span style={{ position: "relative", ...type("number", 48), textAlign: "right" }}>{f.value}</span>
            </div>
          );
        })}
      </div>
    </Surface>
  </Place>
);

// ---------------------------------------------------------------------------
// 14. PathChips — "My ASBA → Application Report → Remark" breadcrumb (every how-to)
// ---------------------------------------------------------------------------

/** Breadcrumb chips that appear one by one (`at` per step) with chevrons; the last lights lime at `lastLightAt`. Wraps on narrow widths. */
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
  const o = leave(t, out);
  if (o <= 0) return null;
  const on = lastLightAt !== undefined ? ramp(t, lastLightAt, 0.3) : 0;
  return (
    <div style={{ position: "absolute", left: x - maxWidth / 2, top: y, width: maxWidth, transform: "translateY(-50%)", display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: `${size * 0.6}px ${size * 0.3}px`, opacity: o }}>
      {steps.map((st, i) => (
        <span key={st.label} style={{ display: "inline-flex", alignItems: "center", gap: size * 0.3, whiteSpace: "nowrap", ...appear(t, st.at, undefined, { rise: 0, x: -26 }) }}>
          {i > 0 ? <ChevronRight size={size * 1.15} strokeWidth={3} color={colors.muted} /> : null}
          <Swap p={i === steps.length - 1 ? on : 0} from={<Tag size={size}>{st.label}</Tag>} to={<Tag size={size} tone="lime">{st.label}</Tag>} />
        </span>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 15. MatchChips — two chips that bounce apart (mismatch) or snap together (match)
// ---------------------------------------------------------------------------

/** Two labelled chips (e.g. "Bank A" / "CRN: Bank B"). `mismatchAt` pushes them apart with a red ✕; `matchAt` snaps them together with a ✓. */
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
  if (t < at || leave(t, out) <= 0) return null;
  const matched = matchAt !== undefined && t >= matchAt;
  const mis = !matched && mismatchAt !== undefined && t >= mismatchAt;
  const pMatch = matchAt === undefined ? 0 : ramp(t, matchAt, 0.24);
  const pMis = mismatchAt === undefined ? 0 : ramp(t, mismatchAt, 0.24);
  const since = matched ? (matchAt as number) : mis ? (mismatchAt as number) : 0;
  const bounce = mis ? Math.sin(Math.min(1, (t - since) / 0.5) * Math.PI * 3) * Math.max(0, 1 - (t - since) / 0.8) * 24 : 0;
  const gap = matched ? 14 + 120 * (1 - glide(t, since, since + 0.35)) : 134 + bounce;
  return (
    <div style={{ position: "absolute", left: x, top: y, ...appear(t, at, out, { base: "translate(-50%, -50%)" }), display: "flex", flexDirection: "column", alignItems: "center", gap: 44 }}>
      <div style={{ display: "flex", alignItems: "center", gap }}>
        <Swap p={pMatch} from={<Tag size={size} lift={2} style={{ fontWeight: 800 }}>{left}</Tag>} to={<Tag size={size} lift={2} tone="lime" style={{ fontWeight: 800 }}>{left}</Tag>} />
        <Swap
          p={pMatch}
          from={<Swap p={pMis} from={<Tag size={size} lift={2} style={{ fontWeight: 800 }}>{right}</Tag>} to={<Tag size={size} lift={2} style={{ fontWeight: 800, background: lit(mixHex("#FFFFFF", RED, 0.18)), color: mixHex(RED, "#000000", 0.35) }}>{right}</Tag>} />}
          to={<Tag size={size} lift={2} tone="lime" style={{ fontWeight: 800 }}>{rightMatched ?? right}</Tag>}
        />
      </div>
      <div style={{ position: "relative", height: size * 2, width: size * 2 }}>
        {pMis > 0 && pMatch < 1 ? <div style={{ position: "absolute", inset: 0, opacity: 1 - pMatch }}><StatusMark kind="x" size={size * 2} p={ramp(t, mismatchAt ?? 0, 0.38)} /></div> : null}
        {matched ? <div style={{ position: "absolute", inset: 0 }}><StatusMark kind="check" size={size * 2} p={ramp(t, since + 0.25, 0.38)} /></div> : null}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 16. FormScreen — any generic form (portals, bank C-ASBA, eNID…) inside PhoneShell
// ---------------------------------------------------------------------------

/**
 * Generic illustrated form screen (our own look, no portal branding): title, fields that type in on their cues,
 * a submit button pressed at `submitAt`, and an optional result card sliding up at `resultAt` (e.g. "eNID copy tayar").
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
}> = ({ t, title, section, fields, submitLabel = "Submit", submitAt, result, resultAt, header = "Online form" }) => (
  <AppBody title={header}>
    {section ? <SectionLabel>{section}</SectionLabel> : null}
    <div style={{ ...type("title", 24), marginTop: -4 }}>{title}</div>
    {fields.map((f) => (
      <Field key={f.label} label={f.label} value={typed(f.value, t, f.at, f.dur)} {...typing(t, f.at, f.dur, fields.map((x) => x.at))} />
    ))}
    <div style={{ marginTop: 4 }}><AppButton press={pressed(t, submitAt)}>{submitLabel}</AppButton></div>
    {result && resultAt !== undefined && t >= resultAt ? (
      <div style={appear(t, resultAt, undefined, { rise: 30 })}>
        <div style={{ ...cardStyle(1), display: "flex", alignItems: "center", gap: 14 }}>
          <StatusMark kind="check" size={38} p={ramp(t, resultAt + 0.1, 0.36)} rim={false} />
          <div style={type("title", 19)}>{result.replace(/\s*✓$/, "")}</div>
        </div>
      </div>
    ) : null}
  </AppBody>
);
