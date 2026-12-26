// app-flow-kit — original, simplified phone-app and browser flows for faceless finance reels: a phone that plays cue-timed
// steps (typing, taps, scroll, zoom, screen changes), five ready screens (login, menu, details, apply, report), a result
// website and a payment receipt. No real brand's logo, colours or layout. Every screen carries a "Simplified" chip.
// Screens are designed 400 units wide and scaled to the phone, so 16 units = 30 px at the default 800 px phone.
import React from "react";
import { AlertCircle, Building2, Check, ChevronDown, ChevronRight, Clock, EyeOff, FileText, Hash, Layers, Lock, ReceiptText, ShieldCheck, Sparkles, User, Wallet } from "lucide-react";
import { clamp01, colors, font, mixHex, rgba } from "../theme";
import { BrowserFrame, DeviceFrame, IconTile, StatusMark, Surface, Swap, Tag, type IconType } from "./LookKit";
import { EDGE, EDGE_TONE, LIFT, TONE, appear, fitSize, settle, type, type Tone } from "./look";
import { useClock } from "./PaperKit";
import { glide, ramp } from "./motion";

// ------------------------------------------------------------------ types & context

export type AppFlowScreenPreset = "login" | "menu" | "details" | "apply" | "report";

export interface AppFlowTap {
  /** Normalized 0-1 X inside phone screen (or px if > 1). */
  x: number;
  /** Normalized 0-1 Y inside phone screen (or px if > 1). */
  y: number;
  /** Optional tap time override in seconds (defaults to step.at). */
  at?: number;
}

export interface AppFlowType {
  /** Target field key (e.g. "dp", "username", "password", "kitta", "bank", "crn", "pin"). */
  field: string;
  /** Full text to type into the field during this step. */
  text: string;
  /** Optional typing start time in seconds (defaults to step.at + 0.06). */
  at?: number;
  /** Optional typing duration in seconds. */
  dur?: number;
}

export interface AppFlowZoom {
  /** Normalized 0-1 focus X inside screen (or px if > 1). */
  x: number;
  /** Normalized 0-1 focus Y inside screen (or px if > 1). */
  y: number;
  /** Zoom scale (>= 1). */
  scale: number;
}

export interface AppFlowFieldState {
  text: string;
  active: boolean;
  caretOpacity: number;
  /** 0–1 focus light, so the field edge fades on and off. */
  focus?: number;
}

export interface AppFlowContextValue {
  t: number;
  typedFields: Record<string, AppFlowFieldState>;
  stepIndex: number;
  stepAt: number;
  scrollY: number;
}

export interface AppFlowStep {
  at: number;
  screen: string | React.ReactNode | ((ctx: AppFlowContextValue) => React.ReactNode);
  tap?: AppFlowTap;
  type?: AppFlowType;
  scroll?: number;
  zoom?: AppFlowZoom;
}

const AppFlowContext = React.createContext<AppFlowContextValue | null>(null);

/** Access live step/typing/scroll context when rendered inside PhoneAppFlow. */
export const useAppFlow = (): AppFlowContextValue | null => React.useContext(AppFlowContext);

const useFlowTime = (t?: number): number => {
  const sceneT = useClock(0);
  return t ?? sceneT;
};

const resolveField = (
  ctx: AppFlowContextValue | null,
  field: string,
  fallback: string,
  explicitActive?: boolean,
): AppFlowFieldState => {
  const typed = ctx?.typedFields[field];
  if (typed) {
    return typed;
  }
  return {
    text: fallback,
    active: Boolean(explicitActive),
    caretOpacity: explicitActive ? 1 : 0,
  };
};

// ------------------------------------------------------------------ shared parts

const HAIR = rgba(colors.ink, 0.09);
const FIELD = "#F3F6F2";
const row: React.CSSProperties = { display: "flex", alignItems: "center" };

/** Small "Simplified" badge shown on every illustrated screen. */
export const SimplifiedChip: React.FC<{ label?: string; size?: number; style?: React.CSSProperties }> = ({ label = "Simplified", size = 15, style }) => (
  <div style={{ ...row, display: "inline-flex", gap: size * 0.4, padding: `${size * 0.28}px ${size * 0.66}px`, borderRadius: 999, background: TONE.mute.bg, ...type("label", size), lineHeight: 1.2, whiteSpace: "nowrap", flexShrink: 0, ...style }}>
    <span style={{ width: size * 0.46, height: size * 0.46, borderRadius: 99, background: TONE.lime.line }} />
    {label}
  </div>
);

/** Our own geometric emblem for the generic share-account app. */
const ShareAccountGlyph: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <div style={{ ...row, justifyContent: "center", width: size, height: size, borderRadius: size * 0.3, background: TONE.deep.bg, boxShadow: `${EDGE_TONE.replace("0.45", "0.25")}, ${LIFT[1]}`, flexShrink: 0 }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
      <rect x="2.5" y="13" width="5" height="9" rx="1.8" fill="#FFFFFF" opacity="0.6" />
      <rect x="9.5" y="8" width="5" height="14" rx="1.8" fill="#FFFFFF" opacity="0.85" />
      <rect x="16.5" y="2" width="5" height="20" rx="1.8" fill={colors.positive} />
    </svg>
  </div>
);

/** App top bar: our emblem, the title and the "Simplified" chip. */
export const ShareAccountHeader: React.FC<{ title?: string; simplifiedLabel?: string | false; style?: React.CSSProperties }> = ({ title = "Share account", simplifiedLabel = "Simplified", style }) => (
  <div style={{ ...row, justifyContent: "space-between", gap: 10, padding: "12px 18px", background: "#FFFFFF", borderBottom: `1px solid ${HAIR}`, flexShrink: 0, ...style }}>
    <div style={{ ...row, gap: 11, minWidth: 0 }}>
      <ShareAccountGlyph size={36} />
      <div style={{ ...type("title", 21), whiteSpace: "nowrap" }}>{title}</div>
    </div>
    {simplifiedLabel !== false ? <SimplifiedChip label={simplifiedLabel} /> : null}
  </div>
);

const ScreenShell: React.FC<{ headerTitle?: string; simplifiedLabel?: string | false; scrollY?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ headerTitle, simplifiedLabel, scrollY = 0, style, children }) => (
  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: `linear-gradient(180deg, ${colors.paper}, ${mixHex(colors.paper, colors.deep, 0.05)})`, fontFamily: font, color: colors.ink, overflow: "hidden", boxSizing: "border-box", ...style }}>
    <ShareAccountHeader title={headerTitle} simplifiedLabel={simplifiedLabel} />
    <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
      <div style={{ padding: "18px 16px 24px", transform: `translateY(${-scrollY}px)`, display: "flex", flexDirection: "column", gap: 13, boxSizing: "border-box" }}>{children}</div>
    </div>
  </div>
);

const ScreenTitle: React.FC<{ children: React.ReactNode; right?: React.ReactNode }> = ({ children, right }) => (
  <div style={{ ...row, justifyContent: "space-between", padding: "0 4px" }}>
    <div style={type("title", 22)}>{children}</div>
    {right ? <div style={type("label", 16)}>{right}</div> : null}
  </div>
);

const Caret: React.FC<{ h: number; o: number }> = ({ h, o }) => (o > 0.05 ? <span style={{ display: "inline-block", width: h * 0.11, height: h, marginLeft: h * 0.1, borderRadius: 2, background: TONE.lime.line, opacity: o, flexShrink: 0 }} /> : null);

const FieldBox: React.FC<{ label: string; value: string; active?: boolean; focus?: number; caretOpacity?: number; masked?: boolean; rightSlot?: React.ReactNode; leftSlot?: React.ReactNode; compact?: boolean }> = ({ label, value, active = false, focus = active ? 1 : 0, caretOpacity = 0, masked = false, rightSlot, leftSlot, compact = false }) => (
  <div style={{ minWidth: 0 }}>
    <div style={{ ...type("label", 16, mixHex(colors.muted, TONE.lime.line, focus)), marginBottom: 5 }}>{label}</div>
    <div style={{ ...row, justifyContent: "space-between", gap: 8, height: compact ? 44 : 50, padding: "0 13px", borderRadius: 14, background: mixHex(FIELD, "#FFFFFF", focus), boxShadow: `inset 0 0 0 2px ${rgba(TONE.lime.line, focus)}, 0 0 0 4px ${rgba(colors.positive, 0.2 * focus)}, inset 0 0 0 1px ${HAIR}`, boxSizing: "border-box" }}>
      <div style={{ ...row, gap: 9, minWidth: 0, flex: 1 }}>
        {leftSlot}
        <div style={{ ...row, ...type("body", 18), letterSpacing: masked ? 2 : -0.1, whiteSpace: "nowrap", overflow: "hidden" }}>
          <span>{masked ? "•".repeat(value.length) : value}</span>
          {active ? <Caret h={22} o={caretOpacity} /> : null}
        </div>
      </div>
      {rightSlot}
    </div>
  </div>
);

/** App button that presses at `at` and turns lime with a tick. */
const PressButton: React.FC<{ now: number; at?: number; label: string; done: string; h?: number; style?: React.CSSProperties }> = ({ now, at, label, done, h = 54, style }) => {
  const press = at !== undefined && now >= at ? Math.sin(Math.PI * clamp01((now - at) / 0.26)) : 0;
  const ok = at !== undefined ? glide(now, at + 0.1, at + 0.32) : 0;
  return (
    <div style={{ position: "relative", height: h, borderRadius: 17, background: TONE.deep.bg, boxShadow: `${EDGE_TONE.replace("0.45", "0.2")}, ${LIFT[1]}`, transform: `scale(${1 - 0.045 * press})`, overflow: "hidden", ...style }}>
      <div style={{ position: "absolute", inset: 0, background: TONE.lime.bg, boxShadow: EDGE_TONE, borderRadius: 17, opacity: ok }} />
      {[label, done].map((s, i) => (
        <div key={i} style={{ ...row, position: "absolute", inset: 0, justifyContent: "center", gap: 8, ...type("title", 21, i ? TONE.lime.fg : "#FFFFFF"), opacity: i ? clamp01(ok * 2 - 1) : clamp01(1 - ok * 2) }}>
          {i ? <Check size={22} strokeWidth={3.2} color={TONE.lime.fg} /> : null}
          {s}
        </div>
      ))}
    </div>
  );
};

const grey = colors.muted;

// ------------------------------------------------------------------ screens

export interface LoginScreenProps {
  t?: number;
  headerTitle?: string;
  simplifiedLabel?: string | false;
  dpName?: string;
  username?: string;
  password?: string;
  submitLabel?: string;
  activeField?: "dp" | "username" | "password" | null;
  dpAt?: number;
  submitAt?: number;
  style?: React.CSSProperties;
}

/** Login: DP select, username, password dots, sign-in button. */
export const LoginScreen: React.FC<LoginScreenProps> = ({ t, headerTitle, simplifiedLabel, dpName = "Alpha Capital (10400)", username = "investor.0142", password = "••••••••", submitLabel = "Sign in", activeField = null, dpAt, submitAt, style }) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();
  const dp = resolveField(ctx, "dp", dpName, activeField === "dp" || (dpAt !== undefined && now >= dpAt && now < dpAt + 0.65));
  const user = resolveField(ctx, "username", username, activeField === "username");
  const pass = resolveField(ctx, "password", password, activeField === "password");
  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      <Surface r={26} lift={1} pad={18} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={type("title", 25)}>Sign in to continue</div>
        <FieldBox label="Depository participant" value={dp.text} active={dp.active} focus={dp.focus} caretOpacity={dp.caretOpacity} leftSlot={<Building2 size={20} color={grey} strokeWidth={2.2} />} rightSlot={<ChevronDown size={20} color={grey} strokeWidth={2.4} />} />
        <FieldBox label="Username" value={user.text} active={user.active} focus={user.focus} caretOpacity={user.caretOpacity} leftSlot={<User size={20} color={grey} strokeWidth={2.2} />} />
        <FieldBox label="Password" value={pass.text} active={pass.active} focus={pass.focus} caretOpacity={pass.caretOpacity} masked leftSlot={<Lock size={20} color={grey} strokeWidth={2.2} />} rightSlot={<EyeOff size={20} color={grey} strokeWidth={2.1} />} />
        <PressButton now={now} at={submitAt} label={submitLabel} done="Signed in" style={{ marginTop: 4 }} />
      </Surface>
      <div style={{ ...row, justifyContent: "center", gap: 8, ...type("label", 16) }}>
        <ShieldCheck size={19} color={TONE.lime.line} strokeWidth={2.4} />
        Example details only
      </div>
    </ScreenShell>
  );
};

export interface MenuScreenItem {
  id?: string;
  label: string;
  subtitle?: string;
  badge?: string;
  icon?: "user" | "layers" | "report" | "apply" | "wallet" | "shield";
}

export interface MenuScreenProps {
  t?: number;
  headerTitle?: string;
  simplifiedLabel?: string | false;
  sectionTitle?: string;
  items?: (string | MenuScreenItem)[];
  at?: number;
  activeIndex?: number;
  activeAt?: number;
  style?: React.CSSProperties;
}

const DEFAULT_MENU_ITEMS: MenuScreenItem[] = [
  { id: "details", label: "My Details", subtitle: "Account and BOID", icon: "user" },
  { id: "asba", label: "My ASBA", subtitle: "Bank and CRN", icon: "layers" },
  { id: "report", label: "Application Report", subtitle: "Result and status", icon: "report" },
  { id: "apply", label: "Apply for Issue", subtitle: "Open IPO and FPO", badge: "Open", icon: "apply" },
];
const MENU_ICON: Record<NonNullable<MenuScreenItem["icon"]>, IconType> = { user: User, layers: Layers, report: FileText, wallet: Wallet, shield: ShieldCheck, apply: Sparkles };

/** Menu: list items (default My Details / My ASBA / Application Report / Apply for Issue); one lights up on cue. */
export const MenuScreen: React.FC<MenuScreenProps> = ({ t, headerTitle, simplifiedLabel, sectionTitle = "Account menu", items = DEFAULT_MENU_ITEMS, at = -1, activeIndex, activeAt = 0, style }) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();
  const list: MenuScreenItem[] = items.map((item, i) => (typeof item === "string" ? { id: `item-${i}`, label: item, icon: DEFAULT_MENU_ITEMS[i % DEFAULT_MENU_ITEMS.length].icon } : item));
  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      <ScreenTitle>{sectionTitle}</ScreenTitle>
      {list.map((item, i) => {
        const on = activeIndex === i ? glide(now, activeAt, activeAt + 0.3) : 0;
        return (
          <div key={item.id ?? `${item.label}-${i}`} style={at < 0 ? undefined : appear(now, at + i * 0.08, undefined, { rise: 18 })}>
            <Surface r={22} lift={1} pad="14px 14px" style={{ ...row, justifyContent: "space-between", gap: 12, background: `linear-gradient(${rgba(colors.positive, 0.2 * on)}, ${rgba(colors.positive, 0.2 * on)}), ${TONE.paper.bg}`, boxShadow: `inset 0 0 0 2.5px ${rgba(TONE.lime.line, on)}, ${EDGE}, ${LIFT[1]}`, transform: `scale(${1 + 0.02 * on})` }}>
              <div style={{ ...row, gap: 13, minWidth: 0 }}>
                <Swap p={on} from={<IconTile Icon={MENU_ICON[item.icon ?? "apply"]} size={50} tone="deep" lift={0} />} to={<IconTile Icon={MENU_ICON[item.icon ?? "apply"]} size={50} tone="lime" lift={0} />} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ ...type("title", 19), whiteSpace: "nowrap" }}>{item.label}</div>
                  {item.subtitle ? <div style={{ ...type("label", 16), marginTop: 2, whiteSpace: "nowrap" }}>{item.subtitle}</div> : null}
                </div>
              </div>
              <div style={{ ...row, gap: 6, flexShrink: 0 }}>
                {item.badge ? <Tag tone="lime" size={16} lift={0}>{item.badge}</Tag> : null}
                <ChevronRight size={22} color={mixHex(grey, colors.ink, on)} strokeWidth={2.5} />
              </div>
            </Surface>
          </div>
        );
      })}
    </ScreenShell>
  );
};

export interface DetailsHighlightCue {
  group: "prefix" | "dp" | "client";
  at: number;
  out?: number;
}

export interface DetailsScreenProps {
  t?: number;
  headerTitle?: string;
  simplifiedLabel?: string | false;
  nameLabel?: string;
  blurName?: boolean;
  maskedHint?: string;
  prefix?: string;
  dpCode?: string;
  clientId?: string;
  prefixAt?: number;
  dpAt?: number;
  clientAt?: number;
  highlightCues?: DetailsHighlightCue[];
  accountType?: string;
  statusLabel?: string;
  style?: React.CSSProperties;
}

/** My Details: hidden account name + the 16-digit ID split into its three parts ("130" | 5-digit DP | 8-digit client ID). */
export const DetailsScreen: React.FC<DetailsScreenProps> = ({ t, headerTitle, simplifiedLabel, nameLabel = "Account holder", blurName = true, maskedHint = "Sample Holder Name", prefix = "130", dpCode = "10400", clientId = "00123456", prefixAt, dpAt, clientAt, highlightCues, accountType = "Individual", statusLabel = "Active", style }) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();
  const cues: DetailsHighlightCue[] = [...(highlightCues ?? [])];
  if (prefixAt !== undefined) cues.push({ group: "prefix", at: prefixAt });
  if (dpAt !== undefined) cues.push({ group: "dp", at: dpAt });
  if (clientAt !== undefined) cues.push({ group: "client", at: clientAt });
  cues.sort((a, b) => a.at - b.at);
  const light = cues.map((c, i) => {
    const end = Math.min(c.out ?? Infinity, cues[i + 1]?.at ?? Infinity);
    return glide(now, c.at, c.at + 0.28) * (end === Infinity ? 1 : 1 - glide(now, end, end + 0.28));
  });
  const anyLit = Math.min(1, light.reduce((a, b) => a + b, 0));
  const groups: { key: DetailsHighlightCue["group"]; code: string; label: string; tone: Tone }[] = [
    { key: "prefix", code: prefix, label: "Prefix", tone: "gold" },
    { key: "dp", code: dpCode, label: "DP code", tone: "lime" },
    { key: "client", code: clientId, label: "Client ID", tone: "deep" },
  ];
  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      <Surface r={24} lift={1} pad="15px 17px">
        <div style={{ ...row, justifyContent: "space-between" }}>
          <span style={type("label", 16)}>{nameLabel}</span>
          {blurName ? <span style={{ ...row, gap: 6, ...type("label", 16) }}><EyeOff size={17} strokeWidth={2.4} />Hidden</span> : null}
        </div>
        <div style={{ marginTop: 7, height: 34, ...row, ...type("title", 23), filter: blurName ? "blur(8px)" : undefined, opacity: blurName ? 0.6 : 1 }}>{maskedHint}</div>
      </Surface>
      <Surface r={26} lift={2} pad="17px 14px 16px">
        <div style={{ ...row, justifyContent: "space-between", padding: "0 3px", marginBottom: 14 }}>
          <div style={type("title", 20)}>16-digit BOID</div>
          <div style={type("label", 16)}>3 + 5 + 8</div>
        </div>
        <div style={{ ...row, gap: 7 }}>
          {groups.map((g) => {
            const on = Math.max(0, ...light.map((v, i) => (cues[i].group === g.key ? v : 0)));
            const T = TONE[g.tone];
            return (
              <div key={g.key} style={{ flex: `${g.code.length + 1.6} 1 0`, minWidth: 0, textAlign: "center", opacity: 1 - 0.58 * Math.max(0, anyLit - on), transform: `translateY(${-5 * on}px) scale(${1 + 0.05 * on})` }}>
                <div style={{ position: "relative", height: 54, borderRadius: 15, background: T.soft, boxShadow: `inset 0 0 0 1.5px ${rgba(T.line, 0.35)}`, overflow: "hidden" }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 15, background: T.bg, boxShadow: EDGE_TONE, opacity: on }} />
                  <div style={{ position: "absolute", inset: 0, ...row, justifyContent: "center", ...type("number", 22, mixHex(T.line, T.fg, on)), letterSpacing: 0.2 }}>{g.code}</div>
                </div>
                <div style={{ ...type("label", 16, mixHex(grey, colors.ink, on)), marginTop: 7, whiteSpace: "nowrap" }}>{g.label}</div>
              </div>
            );
          })}
        </div>
      </Surface>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[["Status", statusLabel], ["Category", accountType]].map(([k, v], i) => (
          <Surface key={k} r={20} lift={1} pad="13px 16px">
            <div style={type("label", 16)}>{k}</div>
            <div style={{ ...row, gap: 8, marginTop: 4, ...type("body", 19, i ? colors.ink : TONE.lime.line), fontWeight: 700 }}>
              {i ? null : <span style={{ width: 10, height: 10, borderRadius: 99, background: TONE.lime.line }} />}
              {v}
            </div>
          </Surface>
        ))}
      </div>
    </ScreenShell>
  );
};

export interface IssueOption {
  id: string;
  name: string;
  tag: string;
  price: string;
  status?: string;
}

export interface ApplyIssueScreenProps {
  t?: number;
  headerTitle?: string;
  simplifiedLabel?: string | false;
  issues?: IssueOption[];
  selectedIndex?: number;
  kitta?: string;
  bank?: string;
  crn?: string;
  pin?: string;
  activeField?: "kitta" | "bank" | "crn" | "pin" | null;
  applyLabel?: string;
  appliedLabel?: string;
  applyAt?: number;
  style?: React.CSSProperties;
}

const DEFAULT_ISSUES: IssueOption[] = [
  { id: "hydro", name: "Sample Hydro Co.", tag: "IPO · Ordinary", price: "Rs 100", status: "Open" },
  { id: "energy", name: "Model Energy Ltd.", tag: "FPO · Ordinary", price: "Rs 100", status: "Open" },
];

/** Apply for Issue: issue list with the chosen one lit, bank / kitta / CRN / PIN fields, Apply button that presses on cue. */
export const ApplyIssueScreen: React.FC<ApplyIssueScreenProps> = ({ t, headerTitle, simplifiedLabel, issues = DEFAULT_ISSUES, selectedIndex = 0, kitta = "10", bank = "Sample Commercial Bank", crn = "CRN-0048291", pin = "••••", activeField = null, applyLabel = "Apply", appliedLabel = "Applied", applyAt, style }) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();
  const sel = Math.max(0, Math.min(issues.length - 1, selectedIndex));
  const f = (key: "kitta" | "bank" | "crn" | "pin", v: string) => {
    const s = resolveField(ctx, key, v, activeField === key);
    return { value: s.text, active: s.active, focus: s.focus, caretOpacity: s.caretOpacity };
  };
  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      <ScreenTitle right={issues[sel]?.status ?? "Open"}>Open issues</ScreenTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {issues.map((iss, i) => {
          const on = i === sel;
          return (
            <Surface key={iss.id} r={18} lift={on ? 1 : 0} pad="10px 14px" style={{ ...row, justifyContent: "space-between", gap: 10, background: on ? mixHex("#FFFFFF", colors.positive, 0.16) : "#FFFFFF", boxShadow: on ? `inset 0 0 0 2px ${TONE.lime.line}, ${LIFT[1]}` : EDGE, opacity: on ? 1 : 0.7 }}>
              <div style={{ ...row, gap: 11 }}>
                <span style={{ width: 22, height: 22, borderRadius: 99, boxSizing: "border-box", border: on ? `7px solid ${TONE.lime.line}` : `2px solid ${rgba(colors.ink, 0.3)}`, background: "#FFFFFF" }} />
                <div>
                  <div style={type("body", 18)}>{iss.name}</div>
                  <div style={type("label", 15.5)}>{iss.tag}</div>
                </div>
              </div>
              <span style={{ ...type("number", 19), whiteSpace: "nowrap" }}>{iss.price}</span>
            </Surface>
          );
        })}
      </div>
      <Surface r={24} lift={1} pad="14px 15px 16px" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <FieldBox label="Bank" {...f("bank", bank)} compact rightSlot={<ChevronDown size={18} color={grey} />} />
        <div style={{ display: "grid", gridTemplateColumns: "0.72fr 1.28fr", gap: 10 }}>
          <FieldBox label="Kitta" {...f("kitta", kitta)} compact />
          <FieldBox label="CRN" {...f("crn", crn)} compact />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 10, alignItems: "end" }}>
          <FieldBox label="PIN" {...f("pin", pin)} masked compact leftSlot={<Lock size={17} color={grey} />} />
          <PressButton now={now} at={applyAt} label={applyLabel} done={appliedLabel} h={48} />
        </div>
      </Surface>
    </ScreenShell>
  );
};

export type ReportStatus = "allotted" | "not_allotted" | "rejected";

export interface ReportRowItem {
  id?: string;
  company: string;
  meta: string;
  status: ReportStatus;
  statusLabel?: string;
  pulseAt?: number;
}

export interface ReportScreenProps {
  t?: number;
  headerTitle?: string;
  simplifiedLabel?: string | false;
  sectionTitle?: string;
  rows?: ReportRowItem[];
  pulseIndex?: number;
  pulseAt?: number;
  style?: React.CSSProperties;
}

const DEFAULT_REPORT_ROWS: ReportRowItem[] = [
  { id: "rep-1", company: "Sample Hydro Co.", meta: "10 kitta · Rs 1,000", status: "allotted" },
  { id: "rep-2", company: "Model Finance Ltd.", meta: "10 kitta · Rs 1,000", status: "not_allotted" },
  { id: "rep-3", company: "Alpine Cement Ltd.", meta: "20 kitta · Rs 2,000", status: "rejected" },
];
const STATUS: Record<ReportStatus, { label: string; tone: Tone; Icon?: IconType }> = {
  allotted: { label: "Allotted", tone: "lime", Icon: Check },
  not_allotted: { label: "Not allotted", tone: "mute" },
  rejected: { label: "Rejected", tone: "red", Icon: AlertCircle },
};

/** Application Report: one card per application with an Allotted / Not allotted / Rejected chip that fills and rings on cue. */
export const ReportScreen: React.FC<ReportScreenProps> = ({ t, headerTitle, simplifiedLabel, sectionTitle = "Application report", rows = DEFAULT_REPORT_ROWS, pulseIndex, pulseAt, style }) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();
  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      <ScreenTitle>{sectionTitle}</ScreenTitle>
      {rows.map((r, i) => {
        const st = STATUS[r.status];
        const T = TONE[st.tone];
        const cue = r.pulseAt ?? (pulseIndex === i ? pulseAt : undefined);
        const on = cue === undefined ? 0 : glide(now, cue, cue + 0.3);
        const ring = cue === undefined ? 1 : clamp01((now - cue) / 0.8);
        const fg = mixHex(st.tone === "mute" ? grey : T.line, T.fg, on);
        return (
          <Surface key={r.id ?? `${r.company}-${i}`} r={22} lift={1} pad="15px 16px" style={{ boxShadow: `inset 0 0 0 2.5px ${rgba(T.line, on)}, ${EDGE}, ${LIFT[1]}, 0 22px 36px -16px rgba(11,21,18,${0.24 * on})` }}>
            <div style={type("title", 20)}>{r.company}</div>
            <div style={{ ...row, justifyContent: "space-between", marginTop: 10 }}>
              <div style={type("label", 16)}>{r.meta}</div>
              <div style={{ position: "relative" }}>
                {ring > 0 && ring < 1 ? <div style={{ position: "absolute", inset: -(2 + 16 * ring), borderRadius: 999, boxShadow: `inset 0 0 0 3px ${T.line}`, opacity: 1 - ring }} /> : null}
                <div style={{ ...row, position: "relative", gap: 6, padding: "7px 14px", borderRadius: 999, background: T.soft, ...type("body", 17, fg), fontWeight: 700, lineHeight: 1.15, whiteSpace: "nowrap", transform: `scale(${1 + 0.07 * on})`, transformOrigin: "100% 50%" }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: T.bg, boxShadow: EDGE_TONE, opacity: on }} />
                  {st.Icon ? <st.Icon size={18} strokeWidth={3} color={fg} style={{ position: "relative" }} /> : null}
                  <span style={{ position: "relative" }}>{r.statusLabel ?? st.label}</span>
                </div>
              </div>
            </div>
          </Surface>
        );
      })}
    </ScreenShell>
  );
};

// ------------------------------------------------------------------ 1. PhoneAppFlow

export interface PhoneAppFlowProps {
  t?: number;
  at?: number;
  screens?: Record<string, React.ReactNode | ((ctx: AppFlowContextValue) => React.ReactNode)>;
  steps: AppFlowStep[];
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  zoomDur?: number;
  slideDur?: number;
  style?: React.CSSProperties;
}

const renderDefaultPreset = (name: string, now: number): React.ReactNode => {
  if (name === "login") return <LoginScreen t={now} />;
  if (name === "details") return <DetailsScreen t={now} />;
  if (name === "apply") return <ApplyIssueScreen t={now} />;
  if (name === "report") return <ReportScreen t={now} />;
  return <MenuScreen t={now} />;
};

const stepScreenId = (step: AppFlowStep, idx: number): string => {
  if (typeof step.screen === "string") return `str:${step.screen}`;
  if (React.isValidElement(step.screen) && step.screen.key != null) return `key:${String(step.screen.key)}`;
  return `idx:${idx}`;
};

/** Phone that plays cue-timed steps: screen changes slide like a real app, taps press, text types, screens scroll and zoom.
 *  Tap / zoom px (values > 1) are in screen units: 400 wide. */
export const PhoneAppFlow: React.FC<PhoneAppFlowProps> = ({ t, at = -1, screens, steps, width = 800, height, x, y, zoomDur = 0.48, slideDur = 0.42, style }) => {
  const now = useFlowTime(t);
  const outerH = height ?? Math.round(width * 1.5);
  const bezel = Math.max(6, width * 0.026);
  const innerW = 400;
  const S = (width - bezel * 2) / innerW;
  const statusH = 46;
  const homeH = 20;
  const viewportH = (outerH - bezel * 2) / S - statusH - homeH;

  const sorted = React.useMemo(
    () =>
      steps
        .map((step, i) => ({ step, i }))
        .sort((a, b) => a.step.at - b.step.at || a.i - b.i)
        .map((pair) => pair.step),
    [steps],
  );

  if (sorted.length === 0) return null;

  if (at >= 0 && now < at) return null;

  let curIdx = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i].at <= now) curIdx = i;
  }
  const curStep = sorted[curIdx];
  const prevStep = curIdx > 0 ? sorted[curIdx - 1] : null;
  const curKey = stepScreenId(curStep, curIdx);
  const prevKey = prevStep ? stepScreenId(prevStep, curIdx - 1) : curKey;
  const sameScreen = Boolean(prevStep && curKey === prevKey && (typeof curStep.screen === "string" || curStep.screen === prevStep.screen));

  // Cross-slide progress when switching screens
  const isSliding = Boolean(prevStep && !sameScreen && now >= curStep.at);
  const slideP = isSliding ? ramp(now, curStep.at, slideDur) : 1;

  // Compute accumulated scroll per step on the current screen
  const scrollBefore = (() => {
    let val = 0;
    for (let i = 0; i < curIdx; i++) {
      const s = sorted[i];
      const k = stepScreenId(s, i);
      if (k !== curKey) {
        val = 0;
      } else if (s.scroll !== undefined) {
        val = s.scroll;
      }
    }
    return val;
  })();
  const targetScroll = curStep.scroll !== undefined ? curStep.scroll : sameScreen ? scrollBefore : 0;
  const scrollY =
    sameScreen && curStep.scroll !== undefined
      ? scrollBefore + (targetScroll - scrollBefore) * glide(now, curStep.at, curStep.at + 0.42)
      : targetScroll;

  // Compute eased zoom across steps (resets cleanly to 1x when step omits zoom)
  const prevZoom = prevStep?.zoom ?? { x: 0.5, y: 0.5, scale: 1 };
  const targetZoom = curStep.zoom ?? { x: 0.5, y: 0.5, scale: 1 };
  const zoomE = curIdx === 0 && now < curStep.at ? 1 : glide(now, curStep.at, curStep.at + zoomDur);
  const zScale = prevZoom.scale + (targetZoom.scale - prevZoom.scale) * zoomE;
  const normCoord = (val: number, max: number) => (val > 1 ? val / max : val);
  const zFx = normCoord(prevZoom.x, innerW) + (normCoord(targetZoom.x, innerW) - normCoord(prevZoom.x, innerW)) * zoomE;
  const zFy = normCoord(prevZoom.y, viewportH) + (normCoord(targetZoom.y, viewportH) - normCoord(prevZoom.y, viewportH)) * zoomE;

  const mw = innerW * zScale;
  const mh = viewportH * zScale;
  const tx = mw <= innerW ? (innerW - mw) / 2 : Math.max(innerW - mw, Math.min(0, innerW / 2 - zFx * mw));
  const ty = mh <= viewportH ? (viewportH - mh) / 2 : Math.max(viewportH - mh, Math.min(0, viewportH / 2 - zFy * mh));

  // Accumulate typed fields up to current step
  const typedFields: Record<string, AppFlowFieldState> = {};
  for (let i = 0; i <= curIdx; i++) {
    const tp = sorted[i].type;
    if (!tp) continue;
    const start = tp.at ?? sorted[i].at + 0.06;
    const dur = tp.dur ?? Math.min(0.95, Math.max(0.32, tp.text.length * 0.055));
    const p = clamp01((now - start) / dur);
    if (now < start && i > 0) continue;
    const chars = now < start ? 0 : Math.max(1, Math.round(p * tp.text.length));
    const next = sorted.slice(i + 1).find((x) => x.type);
    const until = Math.min(start + dur + 0.55, next?.type ? next.type.at ?? next.at + 0.06 : Infinity);
    const active = now >= start && now < until;
    const caretOpacity = active ? (p < 1 ? 1 : Math.sin((now - start) * 10) > -0.25 ? 1 : 0.2) : 0;
    typedFields[tp.field] = {
      text: tp.text.slice(0, chars),
      active,
      caretOpacity,
      focus: ramp(now, start, 0.18) * (1 - glide(now, until, until + 0.18)),
    };
  }

  const ctxValue: AppFlowContextValue = {
    t: now,
    typedFields,
    stepIndex: curIdx,
    stepAt: curStep.at,
    scrollY,
  };

  const renderScreenNode = (spec: AppFlowStep["screen"]): React.ReactNode => {
    if (typeof spec === "function") return spec(ctxValue);
    if (typeof spec === "string") {
      const mapped = screens?.[spec];
      if (typeof mapped === "function") return mapped(ctxValue);
      if (mapped !== undefined) return mapped;
      return renderDefaultPreset(spec, now);
    }
    return spec;
  };

  const taps = sorted.flatMap((s) => (s.tap ? [{ ...s.tap, at: s.tap.at ?? s.at }] : []));
  return (
    <div style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width, height: outerH, ...(at >= 0 ? appear(now, at, undefined, { rise: 70 }) : null), ...style }}>
      <DeviceFrame w={width} h={outerH}>
        <div style={{ position: "absolute", left: 0, top: 0, width: innerW, height: viewportH + statusH + homeH, transform: `scale(${S})`, transformOrigin: "0 0", display: "flex", flexDirection: "column", background: colors.paper }}>
          <div style={{ ...row, height: statusH, padding: "0 28px", justifyContent: "space-between", background: "#FFFFFF", ...type("body", 16), fontWeight: 700, flexShrink: 0, zIndex: 20 }}>
            <span>9:41</span>
            <svg width={46} height={15} viewBox="0 0 46 15">
              {[5, 8, 11].map((h, i) => <rect key={h} x={i * 5} y={13 - h} width={3.4} height={h} rx={1.2} fill={colors.ink} />)}
              <rect x={20} y={2} width={22} height={11} rx={3.6} fill="none" stroke={colors.ink} strokeOpacity={0.4} strokeWidth={1.4} />
              <rect x={22} y={4} width={15} height={7} rx={2} fill={colors.ink} />
            </svg>
          </div>
          <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: innerW, height: viewportH, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${zScale})` }}>
              <AppFlowContext.Provider value={ctxValue}>
                {isSliding && slideP < 1 && prevStep ? <div style={{ position: "absolute", inset: 0, transform: `translateX(${-slideP * 28}%)`, filter: `brightness(${1 - 0.14 * slideP})` }}>{renderScreenNode(prevStep.screen)}</div> : null}
                <div style={{ position: "absolute", inset: 0, transform: isSliding && slideP < 1 ? `translateX(${(1 - slideP) * 100}%)` : "none", boxShadow: isSliding && slideP < 1 ? "-14px 0 34px rgba(11,21,18,0.16)" : undefined }}>{renderScreenNode(curStep.screen)}</div>
              </AppFlowContext.Provider>
              {taps.map((tap, i) => {
                const k = (now - tap.at + 0.18) / 0.8;
                if (k < 0 || k > 1) return null;
                const down = Math.sin(Math.PI * clamp01(k / 0.45));
                const ring = clamp01((k - 0.22) / 0.78);
                return (
                  <div key={i} style={{ position: "absolute", left: tap.x > 1 ? tap.x : tap.x * innerW, top: tap.y > 1 ? tap.y : tap.y * viewportH, zIndex: 40, pointerEvents: "none" }}>
                    <div style={{ position: "absolute", left: -44, top: -44, width: 88, height: 88, borderRadius: 99, boxShadow: `inset 0 0 0 4px ${TONE.lime.line}`, transform: `scale(${0.35 + ring * 0.75})`, opacity: ring > 0 ? 1 - ring : 0 }} />
                    <div style={{ position: "absolute", left: -19, top: -19, width: 38, height: 38, borderRadius: 99, background: rgba(colors.ink, 0.28), boxShadow: `inset 0 0 0 2.5px rgba(255,255,255,0.9), 0 4px 10px rgba(11,21,18,0.3)`, transform: `scale(${1.15 - 0.25 * down})`, opacity: clamp01(k * 6) * clamp01((1 - k) * 3) }} />
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ ...row, height: homeH, justifyContent: "center", background: colors.paper, flexShrink: 0, zIndex: 20 }}>
            <div style={{ width: 118, height: 5, borderRadius: 99, background: rgba(colors.ink, 0.3) }} />
          </div>
        </div>
      </DeviceFrame>
    </div>
  );
};

// ------------------------------------------------------------------ 2. BrowserResultCheck

export interface BrowserResultCheckProps {
  t?: number;
  at?: number;
  url?: string;
  simplifiedLabel?: string | false;
  title?: string;
  company?: string;
  companyOptions?: string[];
  selectAt?: number;
  accountNumber?: string;
  typeAt?: number;
  typeDur?: number;
  resultText?: string;
  resultSub?: string;
  resultBadge?: string;
  resultTone?: "positive" | "negative" | "neutral";
  resultAt?: number;
  width?: number;
  x?: number;
  y?: number;
  style?: React.CSSProperties;
}

/** Result website: pick the company → type the 16-digit ID → the result banner lands. */
export const BrowserResultCheck: React.FC<BrowserResultCheckProps> = ({ t, at = -1, url = "results.example.portal/ipo", simplifiedLabel = "Simplified", title = "Check share allotment", company = "Sample Hydro Co. Ltd.", companyOptions = ["Sample Hydro Co. Ltd.", "Model Energy Ltd.", "Alpine Cement Ltd."], selectAt = 0.2, accountNumber = "1301040000123456", typeAt = 0.45, typeDur = 0.65, resultText = "Allotted", resultSub, resultBadge, resultTone, resultAt = 1.15, width = 900, x, y, style }) => {
  const now = useFlowTime(t);
  if (at >= 0 && now < at) return null;
  const picked = now >= selectAt;
  const menu = Math.min(ramp(now, selectAt - 0.3, 0.18), 1 - ramp(now, selectAt + 0.12, 0.18));
  const typeP = clamp01((now - typeAt) / Math.max(0.1, typeDur));
  const digits = accountNumber.slice(0, now < typeAt ? 0 : Math.max(1, Math.round(typeP * accountNumber.length)));
  const typing = now >= typeAt && now < resultAt;
  const caret = typing ? (typeP < 1 || Math.sin((now - typeAt) * 10) > -0.25 ? 1 : 0.2) : 0;
  const lower = resultText.toLowerCase();
  const tone = resultTone ?? (lower.includes("not") ? "neutral" : lower.includes("reject") ? "negative" : "positive");
  const T = TONE[tone === "positive" ? "lime" : tone === "negative" ? "red" : "ink"];
  const shown = now >= resultAt;
  const focus = ramp(now, typeAt, 0.18) * (1 - glide(now, resultAt, resultAt + 0.2));
  const box = (on: number): React.CSSProperties => ({ ...row, height: 78, padding: "0 24px", borderRadius: 22, boxSizing: "border-box", background: mixHex(FIELD, "#FFFFFF", on), boxShadow: `inset 0 0 0 3px ${rgba(TONE.lime.line, on)}, 0 0 0 7px ${rgba(colors.positive, 0.18 * on)}, inset 0 0 0 1.5px ${HAIR}` });
  const H = 754;
  return (
    <div style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width, height: H, ...(at >= 0 ? appear(now, at, undefined, { rise: 60 }) : null), ...style }}>
      <BrowserFrame url={url} bar={80} lift={3} r={36} style={{ width: "100%", height: "100%" }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${colors.paper}, ${mixHex(colors.paper, colors.deep, 0.06)})`, padding: "32px 34px", display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ ...row, justifyContent: "space-between", gap: 16 }}>
            <div style={{ ...row, gap: 18 }}>
              <ShareAccountGlyph size={62} />
              <div style={{ ...type("title", fitSize(title, width - 380, 40)), whiteSpace: "nowrap" }}>{title}</div>
            </div>
            {simplifiedLabel !== false ? <SimplifiedChip label={simplifiedLabel} size={28} /> : null}
          </div>
          <Surface r={34} lift={1} pad="24px 26px 28px">
            <div style={{ ...type("label", 30), marginBottom: 10 }}>1. Company</div>
            <div style={{ position: "relative", zIndex: 5 }}>
              <div style={{ ...box(clamp01(menu)), justifyContent: "space-between", ...type("body", 34, picked ? colors.ink : grey) }}>
                <span>{picked ? company : "Choose a company"}</span>
                <ChevronDown size={32} color={grey} strokeWidth={2.4} style={{ transform: `rotate(${180 * menu}deg)` }} />
              </div>
              {menu > 0 ? (
                <Surface r={24} lift={3} pad={10} style={{ position: "absolute", left: 0, right: 0, top: 88, opacity: menu, transform: `translateY(${(1 - menu) * -14}px)` }}>
                  {companyOptions.map((o) => (
                    <div key={o} style={{ ...row, justifyContent: "space-between", padding: "14px 18px", borderRadius: 16, background: o === company ? TONE.lime.soft : "transparent", ...type("body", 32) }}>
                      {o}
                      {o === company ? <Check size={30} strokeWidth={3} color={TONE.lime.line} /> : null}
                    </div>
                  ))}
                </Surface>
              ) : null}
            </div>
            <div style={{ ...row, justifyContent: "space-between", margin: "22px 0 10px" }}>
              <span style={type("label", 30)}>2. 16-digit BOID</span>
              <span style={type("label", 30, digits.length === accountNumber.length ? TONE.lime.line : grey)}>{digits.length} / {accountNumber.length}</span>
            </div>
            <div style={{ ...box(focus), gap: 14 }}>
              <Hash size={30} color={grey} strokeWidth={2.3} />
              <div style={{ ...row, ...type("body", 38, digits ? colors.ink : rgba(colors.ink, 0.3)), letterSpacing: 1.5 }}>
                {digits || "130•••••••••••••"}
                <Caret h={42} o={caret} />
              </div>
            </div>
          </Surface>
          <div style={{ position: "relative", flex: 1 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: rgba(colors.ink, 0.045), ...row, justifyContent: "center", ...type("label", 32), opacity: 1 - ramp(now, resultAt, 0.2) }}>Result</div>
            {shown ? (
              <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: T.bg, boxShadow: `${EDGE_TONE}, ${LIFT[2]}`, padding: "0 28px", ...row, justifyContent: "space-between", gap: 16, ...appear(now, resultAt, undefined, { rise: 26, from: 0.96 }) }}>
                <div style={{ ...row, gap: 22 }}>
                  <StatusMark kind={tone === "positive" ? "check" : tone === "negative" ? "x" : "alert"} size={72} p={settle(now, resultAt + 0.1)} />
                  <div>
                    <div style={{ ...type("title", 50, T.fg), whiteSpace: "nowrap" }}>{resultText}</div>
                    {resultSub ? <div style={{ ...type("body", 30, T.fg), opacity: 0.8 }}>{resultSub}</div> : null}
                  </div>
                </div>
                {resultBadge ? <Tag size={30} lift={0}>{resultBadge}</Tag> : null}
              </div>
            ) : null}
          </div>
        </div>
      </BrowserFrame>
    </div>
  );
};

// ------------------------------------------------------------------ 3. WalletTxnCard

export interface WalletFieldCue {
  txnId?: number;
  time?: number;
  amount?: number;
}

export interface WalletTxnCardProps {
  t?: number;
  at?: number;
  title?: string;
  statusLabel?: string;
  simplifiedLabel?: string | false;
  txnId?: string;
  time?: string;
  amount?: string;
  reference?: string;
  txnIdAt?: number;
  timeAt?: number;
  amountAt?: number;
  highlights?: WalletFieldCue;
  highlightColor?: string;
  width?: number;
  x?: number;
  y?: number;
  style?: React.CSSProperties;
}

/** Marker swipe behind a value, on cue. */
const Marked: React.FC<{ t: number; cue?: number; color: string; pad?: number; children: React.ReactNode }> = ({ t, cue, color, pad = 12, children }) => {
  const p = cue === undefined ? 0 : glide(t, cue, cue + 0.36);
  return (
    <span style={{ position: "relative", display: "inline-block", margin: `0 ${-pad}px`, padding: `2px ${pad}px` }}>
      {p > 0 ? <span style={{ position: "absolute", left: 0, top: "4%", bottom: "2%", width: `${p * 100}%`, borderRadius: pad, background: color }} /> : null}
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};

/** Payment receipt: transaction ID, time and amount, each with a marker highlight on its own cue; torn at the bottom edge. */
export const WalletTxnCard: React.FC<WalletTxnCardProps> = ({ t, at = -1, title = "Payment receipt", statusLabel = "Completed", simplifiedLabel = "Simplified", txnId = "TXN-84920174", time = "10:42 AM · 17 Dec", amount = "Rs 1,000.00", reference = "Share issue payment", txnIdAt, timeAt, amountAt, highlights, highlightColor = rgba(colors.positive, 0.5), width = 780, x, y, style }) => {
  const now = useFlowTime(t);
  if (at >= 0 && now < at) return null;
  const rows: { label: string; value: string; Icon: IconType; cue?: number }[] = [
    { label: "Transaction ID", value: txnId, Icon: Hash, cue: txnIdAt ?? highlights?.txnId },
    { label: "Time", value: time, Icon: Clock, cue: timeAt ?? highlights?.time },
  ];
  const teeth = Math.round(width / 30);
  const tooth = width / teeth;
  return (
    <div style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width, filter: "drop-shadow(0 3px 5px rgba(11,21,18,0.08)) drop-shadow(0 22px 30px rgba(11,21,18,0.16))", ...(at >= 0 ? appear(now, at, undefined, { rise: 60 }) : null), ...style }}>
      <div style={{ borderRadius: "38px 38px 0 0", background: "#FFFFFF", overflow: "hidden", fontFamily: font }}>
        <div style={{ ...row, justifyContent: "space-between", gap: 14, padding: "26px 34px", background: TONE.deep.bg }}>
          <div style={{ ...row, gap: 18, minWidth: 0 }}>
            <IconTile Icon={ReceiptText} size={66} tone="lime" lift={0} />
            <div style={{ minWidth: 0 }}>
              <div style={{ ...type("title", 36, "#FFFFFF"), whiteSpace: "nowrap" }}>{title}</div>
              <div style={{ ...type("label", 28, "rgba(255,255,255,0.72)"), whiteSpace: "nowrap" }}>{reference}</div>
            </div>
          </div>
          <Tag size={30} Icon={Check} lift={0} style={{ background: "#FFFFFF", padding: "10px 20px" }}>{statusLabel}</Tag>
        </div>
        <div style={{ padding: "28px 34px 8px" }}>
          <div style={{ ...row, justifyContent: "space-between" }}>
            <span style={type("label", 30)}>Amount paid</span>
            {simplifiedLabel !== false ? <SimplifiedChip label={simplifiedLabel} size={24} /> : null}
          </div>
          <div style={{ ...type("number", 82), marginTop: 6, whiteSpace: "nowrap" }}><Marked t={now} cue={amountAt ?? highlights?.amount} color={highlightColor} pad={16}>{amount}</Marked></div>
        </div>
        <div style={{ margin: "18px 34px 6px", borderTop: `3px dashed ${rgba(colors.ink, 0.16)}` }} />
        <div style={{ padding: "0 34px 10px" }}>
          {rows.map((r, i) => (
            <div key={r.label} style={{ ...row, justifyContent: "space-between", gap: 16, height: 74, borderTop: i ? `1.5px solid ${HAIR}` : undefined }}>
              <span style={{ ...row, gap: 12, ...type("label", 30) }}><r.Icon size={28} color={grey} strokeWidth={2.3} />{r.label}</span>
              <span style={{ ...type("body", 32), whiteSpace: "nowrap" }}><Marked t={now} cue={r.cue} color={highlightColor}>{r.value}</Marked></span>
            </div>
          ))}
        </div>
      </div>
      <svg width={width} height={18} viewBox={`0 0 ${width} 18`} style={{ display: "block", marginTop: -1 }}>
        <path d={`M0 0H${width}${Array.from({ length: teeth }, (_, i) => `L${width - (i + 0.5) * tooth} 17L${width - (i + 1) * tooth} 2`).join("")}Z`} fill="#FFFFFF" />
      </svg>
    </div>
  );
};
