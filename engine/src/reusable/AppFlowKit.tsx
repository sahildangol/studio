// app-flow-kit — original, simplified illustrated phone app & browser UI flows on clean paper
// for faceless finance reels (1080x1920). Zero real brand logos, colours or layouts: uses only
// theme.ts paper/ink/positive/negative/gold tokens and Poppins. Every screen shows a "Simplified" chip.
import React from "react";
import {
  AlertCircle,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  EyeOff,
  FileText,
  Hash,
  Layers,
  Lock,
  Receipt,
  ShieldCheck,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";
import { clamp01, colors, font, fontHeading } from "../theme";
import { useClock } from "./PaperKit";
import { glide, ramp, springIn } from "./motion";

// ---------------------------------------------------------------------------
// Shared Types & Context
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Shared Visual Primitives
// ---------------------------------------------------------------------------

/** Small corner "Simplified" badge shown on every illustrated UI screen. */
export const SimplifiedChip: React.FC<{ label?: string; style?: React.CSSProperties }> = ({
  label = "Simplified",
  style,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "4px 10px",
      borderRadius: 999,
      background: colors.paper,
      border: "1.5px solid rgba(23,33,28,0.16)",
      color: colors.muted,
      fontFamily: font,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 0.7,
      textTransform: "uppercase",
      whiteSpace: "nowrap",
      flexShrink: 0,
      ...style,
    }}
  >
    <span
      style={{
        width: 6,
        height: 6,
        borderRadius: 99,
        background: colors.captionGreenOnPaper,
        flexShrink: 0,
      }}
    />
    {label}
  </div>
);

/** Original geometric brand-neutral emblem for the generic Share account app. */
const ShareAccountGlyph: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: Math.round(size * 0.28),
      background: colors.ink,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      boxShadow: "0 4px 10px rgba(23,33,28,0.12)",
    }}
  >
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
      <rect x="3" y="13" width="4.5" height="8" rx="1.6" fill="#FFFFFF" opacity="0.65" />
      <rect x="9.75" y="8.5" width="4.5" height="12.5" rx="1.6" fill="#FFFFFF" />
      <rect x="16.5" y="3.5" width="4.5" height="17.5" rx="1.6" fill={colors.positive} />
    </svg>
  </div>
);

/** Generic app top bar with "Share account", our geometric icon, and the "Simplified" chip. */
export const ShareAccountHeader: React.FC<{
  title?: string;
  simplifiedLabel?: string | false;
  style?: React.CSSProperties;
}> = ({ title = "Share account", simplifiedLabel = "Simplified", style }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      padding: "12px 18px",
      background: colors.cardBg,
      borderBottom: `1.5px solid ${colors.hairline}`,
      fontFamily: font,
      flexShrink: 0,
      ...style,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
      <ShareAccountGlyph size={32} />
      <div
        style={{
          fontFamily: fontHeading,
          fontSize: 19,
          fontWeight: 800,
          letterSpacing: -0.4,
          color: colors.ink,
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </div>
    </div>
    {simplifiedLabel !== false ? <SimplifiedChip label={simplifiedLabel} /> : null}
  </div>
);

const ScreenShell: React.FC<{
  headerTitle?: string;
  simplifiedLabel?: string | false;
  scrollY?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ headerTitle, simplifiedLabel, scrollY = 0, style, children }) => (
  <div
    style={{
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      background: colors.paper,
      fontFamily: font,
      color: colors.ink,
      overflow: "hidden",
      boxSizing: "border-box",
      ...style,
    }}
  >
    <ShareAccountHeader title={headerTitle} simplifiedLabel={simplifiedLabel} />
    <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
      <div
        style={{
          padding: "20px 18px 24px",
          transform: `translateY(${-scrollY}px)`,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          boxSizing: "border-box",
        }}
      >
        {children}
      </div>
    </div>
  </div>
);

const FieldBox: React.FC<{
  label: string;
  value: string;
  active?: boolean;
  caretOpacity?: number;
  masked?: boolean;
  rightSlot?: React.ReactNode;
  leftSlot?: React.ReactNode;
  compact?: boolean;
}> = ({ label, value, active = false, caretOpacity = 0, masked = false, rightSlot, leftSlot, compact = false }) => {
  const shown = masked ? "•".repeat(value.length) : value;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div
        style={{
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: 0.7,
          textTransform: "uppercase",
          color: active ? colors.greenDeep : colors.muted,
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          height: compact ? 46 : 50,
          padding: "0 14px",
          borderRadius: 14,
          background: colors.cardBg,
          border: active ? `2px solid ${colors.captionGreenOnPaper}` : "1.5px solid rgba(23,33,28,0.16)",
          boxShadow: active ? `0 0 0 4px ${colors.greenTint}` : "0 2px 6px rgba(23,33,28,0.03)",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0, flex: 1 }}>
          {leftSlot}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              fontSize: masked ? 20 : 16,
              fontWeight: 700,
              letterSpacing: masked ? 2.5 : -0.2,
              fontVariantNumeric: "tabular-nums",
              color: colors.ink,
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            <span>{shown}</span>
            {active && caretOpacity > 0.05 ? (
              <span
                style={{
                  display: "inline-block",
                  width: 2.5,
                  height: 20,
                  marginLeft: 2,
                  borderRadius: 2,
                  background: colors.captionGreenOnPaper,
                  opacity: caretOpacity,
                  flexShrink: 0,
                }}
              />
            ) : null}
          </div>
        </div>
        {rightSlot}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Screen Presets
// ---------------------------------------------------------------------------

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

/** Simplified login screen: DP select, username, password dots, and sign-in action. */
export const LoginScreen: React.FC<LoginScreenProps> = ({
  t,
  headerTitle,
  simplifiedLabel,
  dpName = "Alpha Capital (10400)",
  username = "investor.0142",
  password = "••••••••",
  submitLabel = "Sign in",
  activeField = null,
  dpAt,
  submitAt,
  style,
}) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();

  const dpState = resolveField(ctx, "dp", dpName, activeField === "dp" || (dpAt !== undefined && now >= dpAt && now < dpAt + 0.65));
  const userState = resolveField(ctx, "username", username, activeField === "username");
  const passState = resolveField(ctx, "password", password, activeField === "password");

  const pressP = submitAt !== undefined && now >= submitAt ? clamp01((now - submitAt) / 0.24) : 0;
  const pressScale = pressP > 0 ? 1 - 0.045 * Math.sin(Math.PI * pressP) : 1;
  const signedIn = submitAt !== undefined && now >= submitAt + 0.12;

  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      <div
        style={{
          background: colors.cardBg,
          borderRadius: 24,
          border: `1.5px solid ${colors.hairline}`,
          boxShadow: colors.shadowSoft,
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: colors.goldDeep }}>
            Account Access
          </div>
          <div style={{ fontFamily: fontHeading, fontSize: 25, fontWeight: 800, letterSpacing: -0.6, color: colors.ink, marginTop: 2 }}>
            Sign in to continue
          </div>
        </div>

        <FieldBox
          label="Depository Participant"
          value={dpState.text}
          active={dpState.active}
          caretOpacity={dpState.caretOpacity}
          leftSlot={<Building2 size={18} color={colors.muted} strokeWidth={2.2} />}
          rightSlot={<ChevronDown size={18} color={colors.muted} strokeWidth={2.4} />}
        />

        <FieldBox
          label="Username"
          value={userState.text}
          active={userState.active}
          caretOpacity={userState.caretOpacity}
          leftSlot={<User size={18} color={colors.muted} strokeWidth={2.2} />}
        />

        <FieldBox
          label="Password"
          value={passState.text}
          active={passState.active}
          caretOpacity={passState.caretOpacity}
          masked
          leftSlot={<Lock size={18} color={colors.muted} strokeWidth={2.2} />}
          rightSlot={<EyeOff size={17} color={colors.muted} strokeWidth={2.1} />}
        />

        <div
          style={{
            marginTop: 6,
            height: 54,
            borderRadius: 16,
            background: signedIn ? colors.positive : colors.ink,
            border: `2px solid ${colors.ink}`,
            color: signedIn ? colors.ink : "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            fontFamily: fontHeading,
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: -0.2,
            transform: `scale(${pressScale})`,
            boxShadow: signedIn ? colors.shadowGreen : "0 10px 24px rgba(23,33,28,0.16)",
          }}
        >
          {signedIn ? <Check size={19} strokeWidth={3} color={colors.ink} /> : null}
          <span>{signedIn ? "Signed in" : submitLabel}</span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          padding: "10px 14px",
          borderRadius: 14,
          background: "rgba(23,33,28,0.04)",
          fontSize: 13,
          fontWeight: 600,
          color: colors.muted,
        }}
      >
        <ShieldCheck size={16} color={colors.captionGreenOnPaper} strokeWidth={2.4} />
        <span>Demo credentials shown for illustration</span>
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
  { id: "details", label: "My Details", subtitle: "Account & beneficiary ID", icon: "user" },
  { id: "asba", label: "My ASBA", subtitle: "Bank & CRN mandate", icon: "layers" },
  { id: "report", label: "Application Report", subtitle: "Allotment & status", icon: "report" },
  { id: "apply", label: "Apply for Issue", subtitle: "Open IPO & FPO issues", badge: "Open", icon: "apply" },
];

const renderMenuIcon = (kind: MenuScreenItem["icon"], active: boolean) => {
  const col = active ? colors.ink : colors.ink;
  const props = { size: 22, color: col, strokeWidth: 2.2 };
  if (kind === "user") return <User {...props} />;
  if (kind === "layers") return <Layers {...props} />;
  if (kind === "report") return <FileText {...props} />;
  if (kind === "wallet") return <Wallet {...props} />;
  if (kind === "shield") return <ShieldCheck {...props} />;
  return <Sparkles {...props} />;
};

/** Simplified menu screen: configurable list items defaulting to My Details / My ASBA / Application Report / Apply for Issue. */
export const MenuScreen: React.FC<MenuScreenProps> = ({
  t,
  headerTitle,
  simplifiedLabel,
  sectionTitle = "Account Menu",
  items = DEFAULT_MENU_ITEMS,
  at = -1,
  activeIndex,
  activeAt = 0,
  style,
}) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();

  const normalized: MenuScreenItem[] = items.map((item, idx) =>
    typeof item === "string"
      ? {
          id: `item-${idx}`,
          label: item,
          icon: DEFAULT_MENU_ITEMS[idx % DEFAULT_MENU_ITEMS.length].icon,
        }
      : item,
  );

  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 4px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: colors.goldDeep }}>
          {sectionTitle}
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: colors.muted }}>{normalized.length} options</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {normalized.map((item, i) => {
          const enterP = at < 0 ? 1 : springIn(now, at + i * 0.08, 210, 16);
          const isActive = activeIndex === i && now >= activeAt;
          const activeP = isActive ? springIn(now, activeAt, 240, 15) : 0;
          return (
            <div
              key={item.id ?? `${item.label}-${i}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 14,
                padding: "18px 16px",
                borderRadius: 20,
                background: isActive ? colors.greenTint : colors.cardBg,
                border: isActive ? `2px solid ${colors.ink}` : `1.5px solid ${colors.hairline}`,
                boxShadow: isActive ? "0 12px 26px rgba(23,33,28,0.10)" : colors.shadowSoft,
                opacity: Math.min(1, enterP * 1.5),
                transform: `translateY(${(1 - enterP) * 20}px) scale(${1 + 0.025 * activeP})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 15,
                    background: isActive ? colors.positive : colors.paper,
                    border: `1.5px solid ${isActive ? colors.ink : "rgba(23,33,28,0.12)"}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {renderMenuIcon(item.icon, isActive)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: fontHeading, fontSize: 18, fontWeight: 800, letterSpacing: -0.3, color: colors.ink }}>
                    {item.label}
                  </div>
                  {item.subtitle ? (
                    <div style={{ fontSize: 13, fontWeight: 500, color: colors.muted, marginTop: 2 }}>{item.subtitle}</div>
                  ) : null}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                {item.badge ? (
                  <div
                    style={{
                      padding: "4px 10px",
                      borderRadius: 999,
                      background: colors.positive,
                      border: `1.5px solid ${colors.ink}`,
                      fontSize: 11,
                      fontWeight: 800,
                      color: colors.ink,
                    }}
                  >
                    {item.badge}
                  </div>
                ) : null}
                <ChevronRight size={20} color={isActive ? colors.ink : colors.muted} strokeWidth={2.5} />
              </div>
            </div>
          );
        })}
      </div>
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

/** Simplified My Details screen: blurred account name bar + 16-digit ID split into 3 colour groups ("130" | 5-digit DP | 8-digit client ID). */
export const DetailsScreen: React.FC<DetailsScreenProps> = ({
  t,
  headerTitle,
  simplifiedLabel,
  nameLabel = "Account holder",
  blurName = true,
  maskedHint = "Sample Holder Name",
  prefix = "130",
  dpCode = "10400",
  clientId = "00123456",
  prefixAt,
  dpAt,
  clientAt,
  highlightCues,
  accountType = "Individual",
  statusLabel = "Active",
  style,
}) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();

  // Merge convenience cue props and array cue props; latest active cue leads.
  const cues: DetailsHighlightCue[] = React.useMemo(() => {
    const out: DetailsHighlightCue[] = [...(highlightCues ?? [])];
    if (prefixAt !== undefined) out.push({ group: "prefix", at: prefixAt });
    if (dpAt !== undefined) out.push({ group: "dp", at: dpAt });
    if (clientAt !== undefined) out.push({ group: "client", at: clientAt });
    return out.sort((a, b) => a.at - b.at);
  }, [highlightCues, prefixAt, dpAt, clientAt]);

  let activeGroup: "prefix" | "dp" | "client" | null = null;
  let activeAt = 0;
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    if (now >= c.at && (c.out === undefined || now < c.out)) {
      activeGroup = c.group;
      activeAt = c.at;
    }
  }

  const groups: {
    key: "prefix" | "dp" | "client";
    code: string;
    label: string;
    fill: string;
    activeFill: string;
    border: string;
    text: string;
  }[] = [
    {
      key: "prefix",
      code: prefix,
      label: "Prefix · 3",
      fill: colors.goldTint,
      activeFill: colors.goldLight,
      border: colors.goldMetallic,
      text: colors.goldDeep,
    },
    {
      key: "dp",
      code: dpCode,
      label: "DP Code · 5",
      fill: colors.greenTint,
      activeFill: colors.positive,
      border: colors.captionGreenOnPaper,
      text: colors.greenDeep,
    },
    {
      key: "client",
      code: clientId,
      label: "Client ID · 8",
      fill: "rgba(23,33,28,0.06)",
      activeFill: colors.ink,
      border: colors.ink,
      text: colors.ink,
    },
  ];

  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      {/* Blurred name privacy bar */}
      <div
        style={{
          background: colors.cardBg,
          borderRadius: 22,
          border: `1.5px solid ${colors.hairline}`,
          boxShadow: colors.shadowSoft,
          padding: "16px 18px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.1, textTransform: "uppercase", color: colors.muted }}>
            {nameLabel}
          </span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "3px 9px",
              borderRadius: 999,
              background: colors.paper,
              border: `1px solid ${colors.hairline}`,
              fontSize: 11,
              fontWeight: 700,
              color: colors.muted,
            }}
          >
            <EyeOff size={12} strokeWidth={2.4} />
            Hidden
          </span>
        </div>

        <div
          style={{
            position: "relative",
            height: 44,
            borderRadius: 14,
            background: colors.paper,
            border: "1.5px dashed rgba(23,33,28,0.14)",
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: colors.ink,
              filter: blurName ? "blur(9px)" : undefined,
              opacity: blurName ? 0.55 : 1,
              userSelect: "none",
            }}
          >
            {maskedHint}
          </div>
          {blurName ? (
            <div
              style={{
                position: "absolute",
                inset: 6,
                borderRadius: 10,
                background: "linear-gradient(90deg, rgba(23,33,28,0.12) 0%, rgba(23,33,28,0.06) 65%, rgba(23,33,28,0.02) 100%)",
                backdropFilter: "blur(8px)",
              }}
            />
          ) : null}
        </div>
      </div>

      {/* 16-digit Beneficiary ID in 3 coloured groups */}
      <div
        style={{
          background: colors.cardBg,
          borderRadius: 24,
          border: `2px solid ${colors.ink}`,
          boxShadow: colors.shadowSoft,
          padding: "18px 16px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.2, textTransform: "uppercase", color: colors.goldDeep }}>
            16-Digit Account ID
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: colors.muted, fontVariantNumeric: "tabular-nums" }}>
            3 + 5 + 8 digits
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          {groups.map((g) => {
            const isHi = activeGroup === g.key;
            const hasAny = activeGroup !== null;
            const pop = isHi ? springIn(now, activeAt, 230, 14) : 0;
            const isClientActive = isHi && g.key === "client";
            return (
              <div
                key={g.key}
                style={{
                  flex: g.code.length + 1.5,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                  opacity: hasAny && !isHi ? 0.48 : 1,
                  transform: `scale(${isHi ? 1 + 0.07 * pop : 1})`,
                }}
              >
                <div
                  style={{
                    width: "100%",
                    padding: "12px 10px",
                    borderRadius: 15,
                    background: isHi ? g.activeFill : g.fill,
                    border: `2.5px solid ${isHi ? colors.ink : g.border}`,
                    boxShadow: isHi ? `0 10px 22px rgba(23,33,28,0.14), 0 0 0 4px ${g.fill}` : "none",
                    textAlign: "center",
                    fontFamily: fontHeading,
                    fontSize: 21,
                    fontWeight: 900,
                    letterSpacing: 0.4,
                    fontVariantNumeric: "tabular-nums",
                    color: isClientActive ? "#FFFFFF" : isHi ? colors.ink : g.text,
                    boxSizing: "border-box",
                    whiteSpace: "nowrap",
                  }}
                >
                  {g.code}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: isHi ? 800 : 700,
                    color: isHi ? colors.ink : colors.muted,
                    whiteSpace: "nowrap",
                  }}
                >
                  {g.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Supporting account summary */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div
          style={{
            background: colors.cardBg,
            borderRadius: 18,
            border: `1.5px solid ${colors.hairline}`,
            padding: "14px 16px",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", color: colors.muted }}>
            Status
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 6, fontSize: 16, fontWeight: 800, color: colors.greenDeep }}>
            <span style={{ width: 9, height: 9, borderRadius: 99, background: colors.captionGreenOnPaper }} />
            {statusLabel}
          </div>
        </div>
        <div
          style={{
            background: colors.cardBg,
            borderRadius: 18,
            border: `1.5px solid ${colors.hairline}`,
            padding: "14px 16px",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase", color: colors.muted }}>
            Category
          </div>
          <div style={{ marginTop: 6, fontSize: 16, fontWeight: 800, color: colors.ink }}>{accountType}</div>
        </div>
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

/** Simplified Apply for Issue screen: issue row list, selected issue card, kitta/bank/CRN/PIN fields, and Apply button that presses on cue. */
export const ApplyIssueScreen: React.FC<ApplyIssueScreenProps> = ({
  t,
  headerTitle,
  simplifiedLabel,
  issues = DEFAULT_ISSUES,
  selectedIndex = 0,
  kitta = "10",
  bank = "Sample Commercial Bank",
  crn = "CRN-0048291",
  pin = "••••",
  activeField = null,
  applyLabel = "Apply",
  appliedLabel = "Applied",
  applyAt,
  style,
}) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();

  const safeIdx = Math.max(0, Math.min(issues.length - 1, selectedIndex));
  const selected = issues[safeIdx] ?? DEFAULT_ISSUES[0];

  const kittaState = resolveField(ctx, "kitta", kitta, activeField === "kitta");
  const bankState = resolveField(ctx, "bank", bank, activeField === "bank");
  const crnState = resolveField(ctx, "crn", crn, activeField === "crn");
  const pinState = resolveField(ctx, "pin", pin, activeField === "pin");

  const pressP = applyAt !== undefined && now >= applyAt ? clamp01((now - applyAt) / 0.24) : 0;
  const pressScale = pressP > 0 ? 1 - 0.05 * Math.sin(Math.PI * pressP) : 1;
  const applied = applyAt !== undefined && now >= applyAt + 0.12;
  const confirmPop = applied && applyAt !== undefined ? springIn(now, applyAt + 0.12, 240, 15) : 0;

  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      {/* Issue row list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: colors.goldDeep }}>
          Open Issues
        </div>
        {issues.map((iss, idx) => {
          const isSel = idx === safeIdx;
          return (
            <div
              key={iss.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 14px",
                borderRadius: 14,
                background: isSel ? colors.cardBg : "rgba(255,255,255,0.65)",
                border: isSel ? `2px solid ${colors.ink}` : `1.5px solid ${colors.hairline}`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 99,
                    background: isSel ? colors.captionGreenOnPaper : colors.muted,
                  }}
                />
                <span style={{ fontSize: 15, fontWeight: isSel ? 800 : 600, color: colors.ink }}>{iss.name}</span>
              </div>
              <span
                style={{
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: isSel ? colors.greenTint : colors.trackBg,
                  color: isSel ? colors.greenDeep : colors.muted,
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                {iss.status ?? "Open"}
              </span>
            </div>
          );
        })}
      </div>

      {/* Selected issue summary card */}
      <div
        style={{
          background: colors.ink,
          color: "#FFFFFF",
          borderRadius: 20,
          padding: "14px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          boxShadow: colors.shadowSoft,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: colors.positive }}>
            Selected Issue
          </div>
          <div style={{ fontFamily: fontHeading, fontSize: 18, fontWeight: 800, marginTop: 2 }}>{selected.name}</div>
          <div style={{ fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.72)", marginTop: 2 }}>{selected.tag}</div>
        </div>
        <div
          style={{
            padding: "8px 12px",
            borderRadius: 12,
            background: "rgba(255,255,255,0.10)",
            fontSize: 15,
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
            color: colors.positive,
            whiteSpace: "nowrap",
          }}
        >
          {selected.price}
        </div>
      </div>

      {/* Application fields */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <FieldBox
          label="Bank"
          value={bankState.text}
          active={bankState.active}
          caretOpacity={bankState.caretOpacity}
          compact
          rightSlot={<ChevronDown size={16} color={colors.muted} />}
        />

        <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr", gap: 10 }}>
          <FieldBox label="Kitta" value={kittaState.text} active={kittaState.active} caretOpacity={kittaState.caretOpacity} compact />
          <FieldBox label="CRN" value={crnState.text} active={crnState.active} caretOpacity={crnState.caretOpacity} compact />
        </div>

        <FieldBox
          label="PIN"
          value={pinState.text}
          active={pinState.active}
          caretOpacity={pinState.caretOpacity}
          masked
          compact
          leftSlot={<Lock size={15} color={colors.muted} />}
        />
      </div>

      {/* Apply CTA button */}
      <div
        style={{
          position: "relative",
          marginTop: 2,
          height: 54,
          borderRadius: 16,
          background: applied ? colors.positive : colors.ink,
          border: `2px solid ${colors.ink}`,
          color: applied ? colors.ink : "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          fontFamily: fontHeading,
          fontSize: 18,
          fontWeight: 900,
          transform: `scale(${pressScale * (applied ? 1 + 0.03 * confirmPop : 1)})`,
          boxShadow: applied ? colors.shadowGreen : "0 10px 24px rgba(23,33,28,0.16)",
        }}
      >
        {applied ? <Check size={20} strokeWidth={3} color={colors.ink} /> : null}
        <span>{applied ? appliedLabel : applyLabel}</span>
      </div>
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
  { id: "rep-1", company: "Sample Hydro Co.", meta: "10 units · Rs 1,000", status: "allotted" },
  { id: "rep-2", company: "Model Finance Ltd.", meta: "10 units · Rs 1,000", status: "not_allotted" },
  { id: "rep-3", company: "Alpine Cement Ltd.", meta: "20 units · Rs 2,000", status: "rejected" },
];

const STATUS_STYLE: Record<
  ReportStatus,
  { label: string; bg: string; border: string; text: string; halo: string }
> = {
  allotted: {
    label: "Allotted",
    bg: colors.greenTint,
    border: colors.captionGreenOnPaper,
    text: colors.greenDeep,
    halo: colors.positive,
  },
  not_allotted: {
    label: "Not Allotted",
    bg: colors.trackBg,
    border: "rgba(23,33,28,0.22)",
    text: colors.muted,
    halo: colors.muted,
  },
  rejected: {
    label: "Rejected",
    bg: colors.redTint,
    border: colors.negative,
    text: colors.redDeep,
    halo: colors.negative,
  },
};

/** Simplified Application Report screen: rows with Allotted (green), Not Allotted (grey), Rejected (red) chips; chips pulse on cue. */
export const ReportScreen: React.FC<ReportScreenProps> = ({
  t,
  headerTitle,
  simplifiedLabel,
  sectionTitle = "Application Report",
  rows = DEFAULT_REPORT_ROWS,
  pulseIndex,
  pulseAt,
  style,
}) => {
  const now = useFlowTime(t);
  const ctx = useAppFlow();

  return (
    <ScreenShell headerTitle={headerTitle} simplifiedLabel={simplifiedLabel} scrollY={ctx?.scrollY ?? 0} style={style}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 4px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.3, textTransform: "uppercase", color: colors.goldDeep }}>
          {sectionTitle}
        </div>
        <div style={{ fontSize: 12, fontWeight: 600, color: colors.muted }}>{rows.length} applications</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((row, idx) => {
          const st = STATUS_STYLE[row.status];
          const chipCue = row.pulseAt ?? (pulseIndex === idx ? pulseAt : undefined);
          const isPulsing = chipCue !== undefined && now >= chipCue;
          const phase = isPulsing ? clamp01((now - chipCue) / 0.75) : 0;
          const pop = isPulsing ? springIn(now, chipCue, 240, 12) : 0;
          const scale = isPulsing ? 1 + 0.1 * Math.sin(Math.PI * Math.min(1, phase * 1.15)) + 0.03 * pop : 1;

          return (
            <div
              key={row.id ?? `${row.company}-${idx}`}
              style={{
                background: colors.cardBg,
                borderRadius: 20,
                border: isPulsing ? `2px solid ${st.border}` : `1.5px solid ${colors.hairline}`,
                boxShadow: isPulsing ? "0 14px 30px rgba(23,33,28,0.10)" : colors.shadowSoft,
                padding: "18px 18px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ fontFamily: fontHeading, fontSize: 19, fontWeight: 800, letterSpacing: -0.3, color: colors.ink }}>
                    {row.company}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: colors.muted, marginTop: 3, fontVariantNumeric: "tabular-nums" }}>
                    {row.meta}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: colors.muted }}>Result status</span>
                <div style={{ position: "relative", display: "inline-flex" }}>
                  {isPulsing && phase < 1 ? (
                    <div
                      style={{
                        position: "absolute",
                        inset: -(4 + 18 * phase),
                        borderRadius: 999,
                        border: `3.5px solid ${st.border}`,
                        opacity: (1 - phase) * 0.95,
                      }}
                    />
                  ) : null}
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 999,
                      background: row.status === "allotted" && isPulsing ? colors.positive : st.bg,
                      border: `2px solid ${st.border}`,
                      color: row.status === "allotted" && isPulsing ? colors.ink : st.text,
                      fontSize: 13,
                      fontWeight: 800,
                      letterSpacing: 0.2,
                      transform: `scale(${scale})`,
                      boxShadow: isPulsing ? `0 6px 18px ${st.halo}55` : "none",
                    }}
                  >
                    {row.status === "allotted" ? (
                      <Check size={14} strokeWidth={3} />
                    ) : row.status === "rejected" ? (
                      <AlertCircle size={14} strokeWidth={2.8} />
                    ) : null}
                    <span>{row.statusLabel ?? st.label}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ScreenShell>
  );
};

// ---------------------------------------------------------------------------
// 1. PhoneAppFlow
// ---------------------------------------------------------------------------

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
  if (name === "menu") return <MenuScreen t={now} />;
  if (name === "details") return <DetailsScreen t={now} />;
  if (name === "apply") return <ApplyIssueScreen t={now} />;
  if (name === "report") return <ReportScreen t={now} />;
  return <MenuScreen t={now} />;
};

const stepScreenId = (step: AppFlowStep, idx: number): string => {
  if (typeof step.screen === "string") return `str:${step.screen}`;
  if (React.isValidElement(step.screen) && step.screen.key != null) {
    return `key:${String(step.screen.key)}`;
  }
  return `idx:${idx}`;
};

/** Generic illustrated phone frame that plays cue-timed steps with cross-slides, tap rings, typed text with caret, scroll and eased zoom. */
export const PhoneAppFlow: React.FC<PhoneAppFlowProps> = ({
  t,
  at = -1,
  screens,
  steps,
  width = 500,
  height,
  x,
  y,
  zoomDur = 0.48,
  slideDur = 0.42,
  style,
}) => {
  const now = useFlowTime(t);
  const outerH = height ?? Math.round(width * 1.74);
  const bez = Math.max(12, Math.round(width * 0.028));
  const statusH = 38;
  const homeH = 22;
  const innerW = width - bez * 2;
  const innerH = outerH - bez * 2;
  const viewportH = innerH - statusH - homeH;

  const sorted = React.useMemo(
    () =>
      steps
        .map((step, i) => ({ step, i }))
        .sort((a, b) => a.step.at - b.step.at || a.i - b.i)
        .map((pair) => pair.step),
    [steps],
  );

  if (sorted.length === 0) return null;

  const enterP = at < 0 ? 1 : springIn(now, at, 170, 16);
  if (enterP <= 0) return null;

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
  let lastTypeStep = -1;
  for (let i = 0; i <= curIdx; i++) {
    if (sorted[i].type) lastTypeStep = i;
  }
  for (let i = 0; i <= curIdx; i++) {
    const tp = sorted[i].type;
    if (!tp) continue;
    const start = tp.at ?? sorted[i].at + 0.06;
    const dur = tp.dur ?? Math.min(0.95, Math.max(0.32, tp.text.length * 0.055));
    const p = clamp01((now - start) / dur);
    if (now < start && i > 0) continue;
    const chars = now < start ? 0 : Math.max(1, Math.round(p * tp.text.length));
    const active = i === lastTypeStep && now >= start && now <= start + dur + 0.55;
    const caretOpacity = active ? (p < 1 ? 1 : Math.sin((now - start) * 10) > -0.25 ? 1 : 0.2) : 0;
    typedFields[tp.field] = {
      text: tp.text.slice(0, chars),
      active,
      caretOpacity,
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

  const outerRadius = Math.round(width * 0.105);
  const innerRadius = outerRadius - bez + 2;

  return (
    <div
      style={{
        position: x !== undefined || y !== undefined ? "absolute" : "relative",
        left: x,
        top: y,
        width,
        height: outerH,
        opacity: Math.min(1, enterP * 1.5),
        transform: `translateY(${(1 - enterP) * 50}px) scale(${0.92 + 0.08 * enterP})`,
        fontFamily: font,
        ...style,
      }}
    >
      {/* Side hardware buttons */}
      <div style={{ position: "absolute", left: -4, top: Math.round(outerH * 0.2), width: 4, height: 54, borderRadius: "4px 0 0 4px", background: "#26332C" }} />
      <div style={{ position: "absolute", left: -4, top: Math.round(outerH * 0.28), width: 4, height: 54, borderRadius: "4px 0 0 4px", background: "#26332C" }} />
      <div style={{ position: "absolute", right: -4, top: Math.round(outerH * 0.24), width: 4, height: 74, borderRadius: "0 4px 4px 0", background: "#26332C" }} />

      {/* Phone bezel */}
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: outerRadius,
          background: colors.ink,
          padding: bez,
          boxSizing: "border-box",
          border: "1.5px solid rgba(255,255,255,0.14)",
          boxShadow: "0 32px 76px rgba(23,33,28,0.22), 0 8px 22px rgba(23,33,28,0.12)",
        }}
      >
        {/* Inner screen */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: innerRadius,
            background: colors.paper,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Minimalist status bar + pill camera */}
          <div
            style={{
              position: "relative",
              height: statusH,
              padding: "0 22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: colors.cardBg,
              fontSize: 13,
              fontWeight: 800,
              color: colors.ink,
              fontVariantNumeric: "tabular-nums",
              flexShrink: 0,
              zIndex: 20,
            }}
          >
            <span>9:41</span>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 10,
                width: 72,
                height: 16,
                marginLeft: -36,
                borderRadius: 99,
                background: colors.ink,
              }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 2 }}>
                {[5, 8, 11].map((h) => (
                  <span key={h} style={{ width: 3, height: h, borderRadius: 2, background: colors.ink }} />
                ))}
              </div>
              <div
                style={{
                  width: 22,
                  height: 11,
                  borderRadius: 4,
                  border: `1.5px solid ${colors.ink}`,
                  padding: 1.5,
                  boxSizing: "border-box",
                  display: "flex",
                }}
              >
                <div style={{ width: "80%", height: "100%", borderRadius: 2, background: colors.captionGreenOnPaper }} />
              </div>
            </div>
          </div>

          {/* Zoomable screen viewport */}
          <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: innerW,
                height: viewportH,
                transformOrigin: "0 0",
                transform: `translate(${tx}px, ${ty}px) scale(${zScale})`,
              }}
            >
              <AppFlowContext.Provider value={ctxValue}>
                {isSliding && slideP < 1 && prevStep ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      transform: `translateX(${-slideP * 100}%)`,
                      opacity: 1 - slideP * 0.25,
                    }}
                  >
                    {renderScreenNode(prevStep.screen)}
                  </div>
                ) : null}

                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    transform: isSliding && slideP < 1 ? `translateX(${(1 - slideP) * 100}%)` : "none",
                  }}
                >
                  {renderScreenNode(curStep.screen)}
                </div>
              </AppFlowContext.Provider>

              {/* Tap rings in screen coordinates */}
              {sorted.map((s, idx) => {
                if (!s.tap) return null;
                const tapAt = s.tap.at ?? s.at;
                const k = (now - tapAt) / 0.65;
                if (k < 0 || k > 1) return null;
                const px = s.tap.x > 1 ? s.tap.x : s.tap.x * innerW;
                const py = s.tap.y > 1 ? s.tap.y : s.tap.y * viewportH;
                const k2 = clamp01((now - (tapAt + 0.08)) / 0.58);
                return (
                  <div
                    key={`tap-${idx}`}
                    style={{
                      position: "absolute",
                      left: px,
                      top: py,
                      pointerEvents: "none",
                      zIndex: 40,
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: -14,
                        top: -14,
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: colors.positive,
                        border: `2.5px solid ${colors.ink}`,
                        transform: `scale(${1 - 0.35 * clamp01(k * 3)})`,
                        opacity: clamp01(1 - k * 1.15),
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: -38,
                        top: -38,
                        width: 76,
                        height: 76,
                        borderRadius: "50%",
                        border: `4px solid ${colors.captionGreenOnPaper}`,
                        transform: `scale(${0.3 + k * 1.1})`,
                        opacity: 1 - k,
                      }}
                    />
                    {k2 > 0 ? (
                      <div
                        style={{
                          position: "absolute",
                          left: -46,
                          top: -46,
                          width: 92,
                          height: 92,
                          borderRadius: "50%",
                          border: `3px solid ${colors.positive}`,
                          transform: `scale(${0.35 + k2 * 1.35})`,
                          opacity: (1 - k2) * 0.65,
                        }}
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom home bar */}
          <div
            style={{
              height: homeH,
              background: colors.paper,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              zIndex: 20,
            }}
          >
            <div style={{ width: Math.round(width * 0.25), height: 5, borderRadius: 99, background: "rgba(23,33,28,0.22)" }} />
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 3. BrowserResultCheck
// ---------------------------------------------------------------------------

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

/** Generic paper-styled browser flow: address bar prop -> company dropdown -> 16-digit field typing -> result banner. */
export const BrowserResultCheck: React.FC<BrowserResultCheckProps> = ({
  t,
  at = -1,
  url = "results.example.portal/ipo",
  simplifiedLabel = "Simplified",
  title = "Check Share Allotment",
  company = "Sample Hydro Co. Ltd.",
  companyOptions = ["Sample Hydro Co. Ltd.", "Model Energy Ltd.", "Alpine Cement Ltd."],
  selectAt = 0.2,
  accountNumber = "1301040000123456",
  typeAt = 0.45,
  typeDur = 0.65,
  resultText = "Allotted",
  resultSub,
  resultBadge,
  resultTone,
  resultAt = 1.15,
  width = 860,
  x,
  y,
  style,
}) => {
  const now = useFlowTime(t);
  const enterP = at < 0 ? 1 : springIn(now, at, 175, 16);
  if (enterP <= 0) return null;

  const selectedP = ramp(now, selectAt, 0.28);
  const showDropdownMenu = now >= selectAt - 0.15 && now < selectAt + 0.22;

  const typeP = clamp01((now - typeAt) / Math.max(0.1, typeDur));
  const typedCount = now < typeAt ? 0 : Math.max(1, Math.round(typeP * accountNumber.length));
  const typedDigits = accountNumber.slice(0, typedCount);
  const typingActive = now >= typeAt && now < resultAt;
  const caretOpacity = typingActive ? (typeP < 1 ? 1 : Math.sin((now - typeAt) * 10) > -0.25 ? 1 : 0.2) : 0;

  const showResult = now >= resultAt;
  const resultPop = showResult ? springIn(now, resultAt, 200, 14) : 0;

  const lower = resultText.toLowerCase();
  const inferredTone: "positive" | "negative" | "neutral" =
    resultTone ?? (lower.indexOf("not") !== -1 ? "neutral" : lower.indexOf("reject") !== -1 ? "negative" : "positive");

  const bannerTheme =
    inferredTone === "positive"
      ? { bg: colors.positive, border: colors.ink, text: colors.ink, sub: colors.greenDeep, iconBg: colors.ink, iconCol: colors.positive }
      : inferredTone === "negative"
        ? { bg: colors.redTint, border: colors.negative, text: colors.redDeep, sub: colors.redDeep, iconBg: colors.negative, iconCol: "#FFFFFF" }
        : { bg: colors.trackBg, border: "rgba(23,33,28,0.28)", text: colors.ink, sub: colors.muted, iconBg: colors.muted, iconCol: "#FFFFFF" };

  return (
    <div
      style={{
        position: x !== undefined || y !== undefined ? "absolute" : "relative",
        left: x,
        top: y,
        width,
        borderRadius: 28,
        background: colors.ink,
        boxShadow: colors.shadowMedium,
        overflow: "hidden",
        opacity: Math.min(1, enterP * 1.5),
        transform: `translateY(${(1 - enterP) * 44}px) scale(${0.94 + 0.06 * enterP})`,
        fontFamily: font,
        ...style,
      }}
    >
      {/* Generic browser address chrome */}
      <div
        style={{
          height: 68,
          padding: "0 22px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: colors.ink,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9, flexShrink: 0 }}>
          {[colors.negative, colors.gold, colors.positive].map((c) => (
            <div key={c} style={{ width: 14, height: 14, borderRadius: 99, background: c }} />
          ))}
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 18px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.12)",
            color: colors.paper,
            fontSize: 20,
            fontWeight: 600,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          <Lock size={16} color={colors.positive} strokeWidth={2.4} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{url}</span>
        </div>
      </div>

      {/* Browser page body */}
      <div
        style={{
          position: "relative",
          background: colors.paper,
          padding: "28px 32px 32px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        {/* Page header + Simplified chip in corner */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <ShareAccountGlyph size={40} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: colors.goldDeep }}>
                Public Allotment Portal
              </div>
              <div style={{ fontFamily: fontHeading, fontSize: 28, fontWeight: 800, letterSpacing: -0.6, color: colors.ink }}>
                {title}
              </div>
            </div>
          </div>
          {simplifiedLabel !== false ? <SimplifiedChip label={simplifiedLabel} /> : null}
        </div>

        {/* Step 1 + Step 2 form card */}
        <div
          style={{
            background: colors.cardBg,
            borderRadius: 24,
            border: `1.5px solid ${colors.hairline}`,
            boxShadow: colors.shadowSoft,
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {/* Company dropdown */}
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 0.9, textTransform: "uppercase", color: colors.muted }}>
              1 · Select Company
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                height: 60,
                padding: "0 18px",
                borderRadius: 16,
                background: selectedP > 0 ? colors.paper : colors.cardBg,
                border: selectedP > 0 && now < typeAt ? `2.5px solid ${colors.captionGreenOnPaper}` : "1.5px solid rgba(23,33,28,0.18)",
                fontSize: 22,
                fontWeight: 700,
                color: colors.ink,
              }}
            >
              <span>{selectedP > 0 ? company : "Choose an issue..."}</span>
              <ChevronDown size={22} color={colors.muted} strokeWidth={2.4} />
            </div>

            {showDropdownMenu ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: 90,
                  borderRadius: 16,
                  background: colors.cardBg,
                  border: `2px solid ${colors.ink}`,
                  boxShadow: colors.shadowMedium,
                  padding: 8,
                  zIndex: 20,
                }}
              >
                {companyOptions.map((opt) => (
                  <div
                    key={opt}
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      background: opt === company ? colors.greenTint : "transparent",
                      fontSize: 18,
                      fontWeight: opt === company ? 800 : 600,
                      color: colors.ink,
                    }}
                  >
                    {opt}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* 16-digit field typing */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: 0.9, textTransform: "uppercase", color: colors.muted }}>
                2 · Enter 16-Digit ID
              </span>
              <span style={{ fontSize: 13, fontWeight: 700, color: colors.muted, fontVariantNumeric: "tabular-nums" }}>
                {typedDigits.length} / {accountNumber.length}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                height: 62,
                padding: "0 18px",
                borderRadius: 16,
                background: colors.cardBg,
                border: typingActive ? `2.5px solid ${colors.captionGreenOnPaper}` : "1.5px solid rgba(23,33,28,0.18)",
                boxShadow: typingActive ? `0 0 0 4px ${colors.greenTint}` : "none",
              }}
            >
              <Hash size={20} color={colors.muted} strokeWidth={2.3} />
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  fontFamily: fontHeading,
                  fontSize: 25,
                  fontWeight: 800,
                  letterSpacing: 1.4,
                  fontVariantNumeric: "tabular-nums",
                  color: colors.ink,
                }}
              >
                <span>{typedDigits || "130 ••••• ••••••••"}</span>
                {typingActive && caretOpacity > 0.05 ? (
                  <span
                    style={{
                      display: "inline-block",
                      width: 3,
                      height: 28,
                      marginLeft: 3,
                      borderRadius: 2,
                      background: colors.captionGreenOnPaper,
                      opacity: caretOpacity,
                    }}
                  />
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Step 3: Result banner */}
        <div
          style={{
            minHeight: 96,
            borderRadius: 22,
            background: showResult ? bannerTheme.bg : "rgba(23,33,28,0.04)",
            border: showResult ? `2.5px solid ${bannerTheme.border}` : `1.5px dashed ${colors.hairline}`,
            padding: "18px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            transform: showResult ? `scale(${0.92 + 0.08 * resultPop})` : "none",
            opacity: showResult ? Math.min(1, resultPop * 1.6) : 0.7,
            boxShadow: showResult && inferredTone === "positive" ? colors.shadowGreen : "none",
          }}
        >
          {showResult ? (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    background: bannerTheme.iconBg,
                    color: bannerTheme.iconCol,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {inferredTone === "positive" ? (
                    <Check size={28} strokeWidth={3} />
                  ) : (
                    <AlertCircle size={26} strokeWidth={2.5} />
                  )}
                </div>
                <div>
                  <div style={{ fontFamily: fontHeading, fontSize: 32, fontWeight: 900, letterSpacing: -0.7, color: bannerTheme.text }}>
                    {resultText}
                  </div>
                  {resultSub ? (
                    <div style={{ fontSize: 16, fontWeight: 700, color: bannerTheme.sub, marginTop: 2 }}>{resultSub}</div>
                  ) : null}
                </div>
              </div>
              {resultBadge ? (
                <div
                  style={{
                    padding: "6px 14px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.72)",
                    fontSize: 13,
                    fontWeight: 800,
                    color: colors.ink,
                    whiteSpace: "nowrap",
                  }}
                >
                  {resultBadge}
                </div>
              ) : null}
            </>
          ) : (
            <div style={{ fontSize: 18, fontWeight: 700, color: colors.muted }}>Result banner appears here</div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 4. WalletTxnCard
// ---------------------------------------------------------------------------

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

const MarkerSpan: React.FC<{
  t: number;
  cueAt?: number;
  color: string;
  flush?: boolean;
  children: React.ReactNode;
}> = ({ t, cueAt, color, flush = false, children }) => {
  const active = cueAt !== undefined && t >= cueAt;
  const p = active ? ramp(t, cueAt, 0.34) : 0;
  const pop = active ? springIn(t, cueAt, 230, 15) : 0;
  return (
    <span
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        padding: flush ? "4px 12px" : "3px 10px",
        margin: flush ? "0" : "-3px -10px",
        borderRadius: 10,
        transform: `scale(${1 + 0.03 * pop})`,
      }}
    >
      {p > 0 ? (
        <span
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${p * 100}%`,
            borderRadius: 10,
            background: color,
            boxShadow: `inset 0 -3px 0 ${colors.captionGreenOnPaper}`,
          }}
        />
      ) : null}
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** Generic paper-styled payment receipt card with transaction ID, time and amount, each supporting a cue-timed marker highlight. */
export const WalletTxnCard: React.FC<WalletTxnCardProps> = ({
  t,
  at = -1,
  title = "Payment Receipt",
  statusLabel = "Completed",
  simplifiedLabel = "Simplified",
  txnId = "TXN-84920174",
  time = "10:42 AM · 17 Dec",
  amount = "Rs 1,000.00",
  reference = "Share Issue Payment",
  txnIdAt,
  timeAt,
  amountAt,
  highlights,
  highlightColor = "rgba(125,245,39,0.42)",
  width = 780,
  x,
  y,
  style,
}) => {
  const now = useFlowTime(t);
  const enterP = at < 0 ? 1 : springIn(now, at, 175, 16);
  if (enterP <= 0) return null;

  const amtCue = amountAt ?? highlights?.amount;
  const idCue = txnIdAt ?? highlights?.txnId;
  const timeCue = timeAt ?? highlights?.time;

  const rows: { key: string; label: string; value: string; icon: React.ReactNode; cue?: number }[] = [
    {
      key: "txnId",
      label: "Transaction ID",
      value: txnId,
      icon: <Hash size={20} color={colors.muted} strokeWidth={2.3} />,
      cue: idCue,
    },
    {
      key: "time",
      label: "Time",
      value: time,
      icon: <Clock size={20} color={colors.muted} strokeWidth={2.3} />,
      cue: timeCue,
    },
  ];

  return (
    <div
      style={{
        position: x !== undefined || y !== undefined ? "absolute" : "relative",
        left: x,
        top: y,
        width,
        borderRadius: 32,
        background: colors.cardBg,
        border: `2.5px solid ${colors.ink}`,
        boxShadow: colors.shadowMedium,
        overflow: "hidden",
        opacity: Math.min(1, enterP * 1.5),
        transform: `translateY(${(1 - enterP) * 44}px) scale(${0.94 + 0.06 * enterP})`,
        fontFamily: font,
        color: colors.ink,
        ...style,
      }}
    >
      {/* Top header strip */}
      <div
        style={{
          padding: "24px 30px",
          background: colors.paper,
          borderBottom: `1.5px solid ${colors.hairline}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              background: colors.ink,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Receipt size={26} color={colors.positive} strokeWidth={2.3} />
          </div>
          <div>
            <div style={{ fontFamily: fontHeading, fontSize: 26, fontWeight: 800, letterSpacing: -0.5, color: colors.ink }}>
              {title}
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, color: colors.muted }}>{reference}</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 14px",
              borderRadius: 999,
              background: colors.greenTint,
              border: `1.5px solid ${colors.captionGreenOnPaper}`,
              color: colors.greenDeep,
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            <Check size={15} strokeWidth={3} />
            {statusLabel}
          </div>
          {simplifiedLabel !== false ? <SimplifiedChip label={simplifiedLabel} /> : null}
        </div>
      </div>

      {/* Hero amount */}
      <div style={{ padding: "30px 30px 26px", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 1.4, textTransform: "uppercase", color: colors.goldDeep }}>
          Amount Paid
        </div>
        <div
          style={{
            fontFamily: fontHeading,
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: -2,
            fontVariantNumeric: "tabular-nums",
            color: colors.ink,
          }}
        >
          <MarkerSpan t={now} cueAt={amtCue} color={highlightColor} flush>
            {amount}
          </MarkerSpan>
        </div>
      </div>

      {/* Perforated receipt tear divider */}
      <div style={{ position: "relative", height: 24, display: "flex", alignItems: "center" }}>
        <div
          style={{
            position: "absolute",
            left: -14,
            width: 28,
            height: 28,
            borderRadius: 99,
            background: colors.paper,
            border: `2.5px solid ${colors.ink}`,
            boxSizing: "border-box",
          }}
        />
        <div style={{ flex: 1, margin: "0 26px", borderTop: `2.5px dashed ${colors.hairline}` }} />
        <div
          style={{
            position: "absolute",
            right: -14,
            width: 28,
            height: 28,
            borderRadius: 99,
            background: colors.paper,
            border: `2.5px solid ${colors.ink}`,
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* Transaction ID & Time metadata */}
      <div style={{ padding: "18px 30px 32px", display: "flex", flexDirection: "column", gap: 18 }}>
        {rows.map((r) => (
          <div
            key={r.key}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              padding: "14px 18px",
              borderRadius: 18,
              background: colors.paper,
              border: `1.5px solid ${colors.hairline}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {r.icon}
              <span style={{ fontSize: 17, fontWeight: 700, color: colors.muted }}>{r.label}</span>
            </div>
            <div
              style={{
                fontFamily: fontHeading,
                fontSize: 23,
                fontWeight: 800,
                letterSpacing: -0.2,
                fontVariantNumeric: "tabular-nums",
                color: colors.ink,
              }}
            >
              <MarkerSpan t={now} cueAt={r.cue} color={highlightColor}>
                {r.value}
              </MarkerSpan>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
