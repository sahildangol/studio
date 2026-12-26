import { Easing, getInputProps } from "remotion";

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const sec = (s: number): number => Math.round(s * FPS);

export type LogoPlacement =
  | "top-right"
  | "top-left"
  | "top-center"
  | "bottom-right"
  | "bottom-left"
  | "bottom-center"
  | "none";

export type CaptionCase = "sentence" | "upper" | "lower" | "title";
export type MotionPreset = "calm" | "balanced" | "snappy";

export interface ClientTokens {
  name?: string;
  theme?: "light" | "dark" | string;
  colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
    background?: string;
    text?: string;
    positive?: string;
    negative?: string;
  };
  fonts?: {
    heading?: string;
    body?: string;
    files?: {
      heading?: string | string[] | Record<string, string>;
      body?: string | string[] | Record<string, string>;
    };
  };
  logo?: {
    light?: string;
    dark?: string;
    placement?: string;
  };
  captions?: {
    style?: string;
    activeColor?: string;
    case?: string;
  };
  motion?: string;
  _resolved?: {
    fontFaces?: ResolvedFontFace[];
    logoLight?: string;
    logoDark?: string;
    hasDefaultFonts?: boolean;
  };
}

export interface ResolvedFontFace {
  family: string;
  src: string;
  weight: string;
  format: "truetype" | "opentype" | "woff2" | "woff";
}

export interface ResolvedBrand {
  name: string;
  theme: "light" | "dark";
  isDark: boolean;
  colors: typeof DEFAULT_COLORS & {
    primary: string;
    secondary: string;
    accent: string;
    keyword: string;
    /** Small labels / eyebrows on paper: the brand colour darkened until it reads (≥ 4.5:1). */
    label: string;
    /** Deep brand surface (dark cards, wallets, headers): pine by default. */
    deep: string;
    stroke: string;
    hairline: string;
    gridLine: string;
    trackBg: string;
    frameBorder: string;
  };
  gradients: typeof DEFAULT_GRADIENTS;
  fonts: {
    heading: string;
    body: string;
    headingCss: string;
    bodyCss: string;
    faces: ResolvedFontFace[];
    hasDefaultPoppins: boolean;
  };
  logo: {
    light: string;
    dark: string;
    placement: LogoPlacement;
  };
  captions: {
    style: string;
    activeColor: string | null;
    activeColorOnLight: string;
    activeColorOnFootage: string;
    textOnLight: string;
    textOnFootage: string;
    case: CaptionCase;
  };
  motion: {
    preset: MotionPreset;
    calm: boolean;
    entranceDur: number;
    springStiffness: number;
    springDamping: number;
    entranceSeconds: readonly [number, number];
    minHoldSeconds: number;
    microPushIn: readonly [number, number];
  };
}

const DEFAULT_COLORS = {
  // Rich Gold Palette (Gold Files defaults)
  gold: "#FFD700",
  goldMetallic: "#D4AF37",
  goldLight: "#FFF275",
  goldAmber: "#F59E0B",
  goldDark: "#AA7C11",
  goldDeep: "#7A5805",
  goldGlow: "rgba(255, 215, 0, 0.45)",
  goldTint: "rgba(255, 215, 0, 0.12)",
  goldSurface: "rgba(212, 175, 55, 0.08)",
  goldBorder: "rgba(212, 175, 55, 0.50)",
  goldBorderBright: "rgba(255, 215, 0, 0.85)",

  // Canonical Brand Tokens
  positive: "#7df527",
  captionGreenOnPaper: "#3FBF00",
  negative: "#f52e27",
  attention: "#FFD700",
  ink: "#17211C",
  paper: "#F7F8F4",
  muted: "#68736C",
  white: "#FFFFFF",

  // Extended tints & UI shades
  greenTint: "rgba(125, 245, 39, 0.15)",
  greenGlow: "rgba(125, 245, 39, 0.35)",
  greenDeep: "#133E1A",

  yellowTint: "rgba(255, 215, 0, 0.16)",
  yellowGlow: "rgba(255, 215, 0, 0.40)",
  yellowDeep: "#7A5805",

  redTint: "rgba(245, 46, 39, 0.14)",
  redGlow: "rgba(245, 46, 39, 0.35)",
  redDeep: "#8A1713",

  cardBg: "#FFFFFF",
  cardBorder: "rgba(212, 175, 55, 0.20)",
  cardBorderActive: "rgba(255, 215, 0, 0.70)",

  shadowSoft: "0 18px 45px rgba(23, 33, 28, 0.08)",
  shadowMedium: "0 24px 60px rgba(23, 33, 28, 0.13)",
  shadowGold: "0 16px 40px rgba(212, 175, 55, 0.35), 0 0 30px rgba(255, 215, 0, 0.25)",
  shadowGreen: "0 0 35px rgba(125, 245, 39, 0.40)",
};

const DEFAULT_GRADIENTS = {
  gold: "linear-gradient(135deg, #FFF59D 0%, #FFD700 40%, #D4AF37 75%, #8C6A03 100%)",
  goldPlate: "linear-gradient(145deg, #FFF3B0 0%, #FFD700 32%, #E8BE3F 64%, #B8860B 100%)",
  goldBarShine: "linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.7) 50%, rgba(255,255,255,0) 100%)",
  goldText: "linear-gradient(180deg, #FFFFFF 0%, #FFF275 35%, #FFD700 70%, #D4AF37 100%)",
  darkVignette: "radial-gradient(circle at 50% 50%, rgba(255,215,0,0.08) 0%, rgba(0,0,0,0.85) 100%)",
};

const cleanStr = (v: unknown): string | undefined => {
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return s.length > 0 ? s : undefined;
};

const parseHex = (v: string): [number, number, number] | null => {
  const s = v.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(s)) {
    return [parseInt(s[0] + s[0], 16), parseInt(s[1] + s[1], 16), parseInt(s[2] + s[2], 16)];
  }
  if (/^[0-9a-fA-F]{6}$/.test(s) || /^[0-9a-fA-F]{8}$/.test(s)) {
    return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
  }
  return null;
};

const toHex = (r: number, g: number, b: number): string =>
  "#" +
  [r, g, b]
    .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0"))
    .join("");

export const mixHex = (a: string, b: string, t: number): string => {
  const pa = parseHex(a);
  const pb = parseHex(b);
  if (!pa || !pb) return a;
  return toHex(pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t, pa[2] + (pb[2] - pa[2]) * t);
};

export const rgba = (color: string, alpha: number): string => {
  const p = parseHex(color);
  return p ? `rgba(${p[0]}, ${p[1]}, ${p[2]}, ${alpha})` : color;
};

const isDarkHex = (color: string): boolean => {
  const p = parseHex(color);
  if (!p) return false;
  const [r, g, b] = p.map((c) => {
    const u = c / 255;
    return u <= 0.03928 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.35;
};

const luminance = (color: string): number => {
  const p = parseHex(color);
  if (!p) return 0;
  const [r, g, b] = p.map((c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : Math.pow((c / 255 + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio of two hex colours. */
export const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** `color` moved towards `towards` until it reads on `on` (≥ 4.5:1). */
export const readable = (color: string, on: string, towards: string): string => {
  for (let k = 0; k <= 1; k += 0.05) {
    const c = mixHex(color, towards, k);
    if (contrast(c, on) >= 4.5) return c;
  }
  return towards;
};

const isGreen = (color: string): boolean => {
  const p = parseHex(color);
  return Boolean(p && p[1] > p[0] * 1.15 && p[1] > p[2] * 1.15);
};

const DEFAULT_DEEP = "#103D32";

const fontFormat = (filePath: string): ResolvedFontFace["format"] => {
  const ext = filePath.split("?")[0].split(".").pop()?.toLowerCase();
  if (ext === "otf") return "opentype";
  if (ext === "woff2") return "woff2";
  if (ext === "woff") return "woff";
  return "truetype";
};

const normalizePublicAsset = (pathOrUrl: string | undefined): string => {
  const s = cleanStr(pathOrUrl);
  if (!s) return "";
  if (/^(https?:|data:|blob:|\/)/.test(s) || s.startsWith("client/") || s.startsWith("client-assets/")) {
    return s;
  }
  return `client/${s.replace(/^\.\//, "")}`;
};

const normalizePlacement = (v: unknown): LogoPlacement => {
  const s = cleanStr(v)?.toLowerCase();
  if (
    s === "top-right" ||
    s === "top-left" ||
    s === "top-center" ||
    s === "bottom-right" ||
    s === "bottom-left" ||
    s === "bottom-center" ||
    s === "none"
  ) {
    return s;
  }
  return "top-right";
};

const normalizeCase = (v: unknown): CaptionCase => {
  const s = cleanStr(v)?.toLowerCase();
  if (s === "upper" || s === "uppercase") return "upper";
  if (s === "lower" || s === "lowercase") return "lower";
  if (s === "title" || s === "capitalize") return "title";
  return "sentence";
};

const normalizeMotion = (v: unknown): MotionPreset => {
  const s = cleanStr(v)?.toLowerCase();
  if (s === "calm") return "calm";
  if (s === "snappy" || s === "energetic" || s === "fast") return "snappy";
  return "balanced";
};

/** "Poppins (Black for hook labels)" → "Poppins": intake answers may carry a note after the family name. */
export const cleanFamily = (v: unknown): string | undefined => cleanStr(cleanStr(v)?.replace(/\s*[([].*$/, "").split(",")[0].replace(/["']/g, ""));

const formatFontStack = (family: string): string => {
  const quoted = /\s/.test(family) ? `'${family}'` : family;
  // Poppins, never the system sans: an unknown family must not turn a reel into Arial
  return family === "Poppins" ? "Poppins, sans-serif" : `${quoted}, Poppins, sans-serif`;
};

const collectInputFaces = (
  family: string,
  spec: string | string[] | Record<string, string> | undefined,
): ResolvedFontFace[] => {
  if (!spec) return [];
  if (typeof spec === "string") {
    const src = normalizePublicAsset(spec);
    return src ? [{ family, src, weight: "100 900", format: fontFormat(src) }] : [];
  }
  if (Array.isArray(spec)) {
    return spec
      .map((item) => normalizePublicAsset(item))
      .filter(Boolean)
      .map((src) => ({ family, src, weight: "400", format: fontFormat(src) }));
  }
  const weightMap: Record<string, string> = {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    extrabold: "800",
    black: "900",
  };
  return Object.entries(spec)
    .map(([k, v]) => {
      const src = normalizePublicAsset(v);
      const w = weightMap[k.toLowerCase()] ?? (/^\d{3}$/.test(k) ? k : "400");
      return src ? { family, src, weight: w, format: fontFormat(src) } : null;
    })
    .filter((x): x is ResolvedFontFace => x !== null);
};

export const resolveBrand = (raw: ClientTokens = {}): ResolvedBrand => {
  const name = cleanStr(raw.name) ?? ""; // never show another brand's name when a client's tokens lack one
  const bg = cleanStr(raw.colors?.background);
  const text = cleanStr(raw.colors?.text);
  const explicitTheme = cleanStr(raw.theme)?.toLowerCase();
  const theme: "light" | "dark" =
    explicitTheme === "dark"
      ? "dark"
      : explicitTheme === "light"
        ? "light"
        : bg && isDarkHex(bg)
          ? "dark"
          : "light";
  const isDark = theme === "dark" || Boolean(bg && isDarkHex(bg));

  const paper = bg ?? (isDark ? "#0E1210" : DEFAULT_COLORS.paper);
  const ink = text ?? (isDark ? "#F7F8F4" : DEFAULT_COLORS.ink);
  const muted = isDark
    ? mixHex(ink, paper, 0.38)
    : bg || text
      ? mixHex(ink, paper, 0.38)
      : DEFAULT_COLORS.muted;
  const cardBg = isDark
    ? mixHex(paper, "#FFFFFF", 0.08)
    : bg
      ? mixHex(paper, "#FFFFFF", 0.7)
      : DEFAULT_COLORS.cardBg;

  const positiveOverride = cleanStr(raw.colors?.positive);
  const negativeOverride = cleanStr(raw.colors?.negative);
  const primaryOverride = cleanStr(raw.colors?.primary);
  const secondaryOverride = cleanStr(raw.colors?.secondary);
  const accentOverride = cleanStr(raw.colors?.accent);

  const positive = positiveOverride ?? DEFAULT_COLORS.positive;
  const captionGreenOnPaper = positiveOverride ?? (isDark ? positive : DEFAULT_COLORS.captionGreenOnPaper);
  const negative = negativeOverride ?? DEFAULT_COLORS.negative;

  const hasBrandAccent = Boolean(accentOverride || primaryOverride);
  const brightAccent = accentOverride ?? primaryOverride ?? DEFAULT_COLORS.gold;
  const deepAccent = primaryOverride ?? accentOverride ?? DEFAULT_COLORS.goldDeep;
  const keyword = accentOverride ?? primaryOverride ?? "#FFE033";

  // `gold*` is the MATERIAL (coins, bars, jar lids), the same for every client. A brand accent goes through
  // `accent` / `keyword` / `label`; mapping it onto gold painted FinShark's coins red and its labels lime.
  const label = hasBrandAccent ? readable(deepAccent, paper, ink) : isDark ? DEFAULT_COLORS.goldLight : DEFAULT_COLORS.goldDeep;
  const deep = primaryOverride && !isGreen(primaryOverride) ? mixHex(primaryOverride, "#000000", 0.55) : DEFAULT_DEEP;

  const resolvedColors = {
    ...DEFAULT_COLORS,
    positive,
    captionGreenOnPaper,
    negative,
    attention: brightAccent,
    ink,
    paper,
    muted,
    white: DEFAULT_COLORS.white,
    greenTint: positiveOverride ? rgba(positive, 0.15) : DEFAULT_COLORS.greenTint,
    greenGlow: positiveOverride ? rgba(positive, 0.35) : DEFAULT_COLORS.greenGlow,
    greenDeep: positiveOverride ? mixHex(positive, "#000000", 0.65) : DEFAULT_COLORS.greenDeep,
    redTint: negativeOverride ? rgba(negative, 0.14) : DEFAULT_COLORS.redTint,
    redGlow: negativeOverride ? rgba(negative, 0.35) : DEFAULT_COLORS.redGlow,
    redDeep: negativeOverride ? mixHex(negative, "#000000", 0.55) : DEFAULT_COLORS.redDeep,
    cardBg,
    shadowSoft: isDark ? "0 18px 45px rgba(0, 0, 0, 0.36)" : DEFAULT_COLORS.shadowSoft,
    shadowMedium: isDark ? "0 24px 60px rgba(0, 0, 0, 0.48)" : DEFAULT_COLORS.shadowMedium,
    shadowGreen: positiveOverride ? `0 0 35px ${rgba(positive, 0.4)}` : DEFAULT_COLORS.shadowGreen,
    primary: primaryOverride ?? DEFAULT_COLORS.gold,
    secondary: secondaryOverride ?? DEFAULT_COLORS.ink,
    accent: brightAccent,
    keyword,
    label,
    deep,
    stroke: isDark ? "#0A0E0C" : ink,
    hairline: rgba(ink, isDark ? 0.15 : 0.1),
    gridLine: rgba(ink, isDark ? 0.065 : 0.045),
    trackBg: rgba(ink, isDark ? 0.14 : 0.08),
    frameBorder: rgba(ink, isDark ? 0.18 : 0.12),
  };

  const resolvedGradients = DEFAULT_GRADIENTS; // gold gradients are the material too

  const headingFamily = cleanFamily(raw.fonts?.heading) ?? "Poppins";
  const bodyFamily = cleanFamily(raw.fonts?.body) ?? "Poppins";
  const faces =
    raw._resolved?.fontFaces?.map((f) => ({ ...f, family: cleanFamily(f.family) ?? f.family })) ?? [
      ...collectInputFaces(headingFamily, raw.fonts?.files?.heading),
      ...collectInputFaces(bodyFamily, raw.fonts?.files?.body),
    ];

  const logoLight =
    raw._resolved?.logoLight !== undefined ? raw._resolved.logoLight : normalizePublicAsset(raw.logo?.light);
  const logoDark =
    raw._resolved?.logoDark !== undefined ? raw._resolved.logoDark : normalizePublicAsset(raw.logo?.dark);

  const activeColorOverride = cleanStr(raw.captions?.activeColor);
  const motionPreset = normalizeMotion(raw.motion);
  const motionMap: Record<MotionPreset, Omit<ResolvedBrand["motion"], "preset" | "entranceSeconds" | "microPushIn">> = {
    calm: { calm: true, entranceDur: 0.65, springStiffness: 150, springDamping: 18, minHoldSeconds: 1.4 },
    balanced: { calm: false, entranceDur: 0.55, springStiffness: 210, springDamping: 15, minHoldSeconds: 1.2 },
    snappy: { calm: false, entranceDur: 0.38, springStiffness: 280, springDamping: 12, minHoldSeconds: 1.0 },
  };

  return {
    name,
    theme,
    isDark,
    colors: resolvedColors,
    gradients: resolvedGradients,
    fonts: {
      heading: headingFamily,
      body: bodyFamily,
      headingCss: formatFontStack(headingFamily),
      bodyCss: formatFontStack(bodyFamily),
      faces,
      hasDefaultPoppins: raw._resolved?.hasDefaultFonts ?? true,
    },
    logo: {
      light: logoLight,
      dark: logoDark,
      placement: normalizePlacement(raw.logo?.placement),
    },
    captions: {
      style: cleanStr(raw.captions?.style)?.toLowerCase() ?? "karaoke",
      activeColor: activeColorOverride ?? null,
      activeColorOnLight: activeColorOverride ?? captionGreenOnPaper,
      activeColorOnFootage: activeColorOverride ?? positive,
      textOnLight: ink,
      textOnFootage: DEFAULT_COLORS.white,
      case: normalizeCase(raw.captions?.case),
    },
    motion: {
      preset: motionPreset,
      ...motionMap[motionPreset],
      entranceSeconds: [0.4, 0.8] as const,
      microPushIn: [1.018, 1.0] as const,
    },
  };
};

declare const __REEL_BRAND_TOKENS__: ClientTokens | undefined;

const parseJsonTokens = (raw: string | undefined): ClientTokens => {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as ClientTokens) : {};
  } catch {
    return {};
  }
};

const readRuntimeTokens = (): ClientTokens => {
  let base: ClientTokens = {};
  if (typeof __REEL_BRAND_TOKENS__ !== "undefined" && __REEL_BRAND_TOKENS__) {
    base = __REEL_BRAND_TOKENS__;
  }

  const g = globalThis as {
    process?: { env?: Record<string, string | undefined> };
    window?: {
      remotion_envVariables?: string;
      remotion_inputProps?: unknown;
    };
  };

  let envJson = g.process?.env?.REMOTION_BRAND_TOKENS;
  if (!envJson && typeof g.window !== "undefined" && typeof g.window.remotion_envVariables === "string") {
    try {
      const envObj = JSON.parse(g.window.remotion_envVariables) as Record<string, string | undefined>;
      envJson = envObj?.REMOTION_BRAND_TOKENS;
    } catch {
      // ignore malformed env JSON
    }
  }
  if (envJson) {
    base = { ...base, ...parseJsonTokens(envJson) };
  }

  if (typeof g.window !== "undefined" && typeof g.window.remotion_inputProps !== "undefined") {
    try {
      const props = getInputProps() as { tokens?: ClientTokens; brand?: ClientTokens };
      const propTokens = props?.tokens ?? props?.brand;
      if (propTokens && typeof propTokens === "object") {
        const nextResolved = { ...base._resolved };
        if (propTokens.fonts?.files) delete nextResolved.fontFaces;
        if (propTokens.logo?.light !== undefined) delete nextResolved.logoLight;
        if (propTokens.logo?.dark !== undefined) delete nextResolved.logoDark;
        base = {
          ...base,
          ...propTokens,
          colors: { ...base.colors, ...propTokens.colors },
          fonts: { ...base.fonts, ...propTokens.fonts },
          logo: { ...base.logo, ...propTokens.logo },
          captions: { ...base.captions, ...propTokens.captions },
          _resolved: nextResolved,
        };
      }
    } catch {
      // ignore when outside Remotion render/Studio context (e.g. Player)
    }
  }

  return base;
};

export const brand: ResolvedBrand = resolveBrand(readRuntimeTokens());
export const colors = brand.colors;
export const gradients = brand.gradients;
export const font = brand.fonts.bodyCss;
export const fontHeading = brand.fonts.headingCss;
export const fontBody = brand.fonts.bodyCss;

export const formatCaptionCase = (text: string, c: CaptionCase = brand.captions.case): string => {
  if (c === "upper") return text.toUpperCase();
  if (c === "lower") return text.toLowerCase();
  if (c === "title") return text.replace(/\b([a-z])/g, (m) => m.toUpperCase());
  return text;
};

export const easeOut = Easing.out(Easing.cubic);
export const easeInOut = Easing.inOut(Easing.cubic);
export const easeBackOut = Easing.out(Easing.back(1.5));

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
