// finance-icons — animated 100×100 two-tone icons for finance explainers on paper: earnings bars, debt weight, cash-flow
// loop, statement doc, valuation dial, building, news, sentiment gauge, policy stamp, globe, factory, dam, cement bag,
// person, eye-off, lens, volume, candles, shield, hourglass, pillars, box, coin.
// Lit fills, no black outlines. Props: s = px size, c = main colour, a = animation progress/phase (0→1 or seconds).
import React from "react";
import { clamp01 as clamp, colors, mixHex, rgba } from "../theme";
import { CoinFace } from "./LookKit";
import { METAL, type } from "./look";

const lerp = (a: number, b: number, p: number): number => a + (b - a) * p;
const P = {
  green: colors.captionGreenOnPaper,
  red: colors.negative,
  ink: colors.ink,
  deep: colors.deep,
  gold: "#EDBE44",
  line: rgba(colors.ink, 0.22),
  faint: rgba(colors.ink, 0.1),
};

type IconProps = { s?: number; c?: string; a?: number };
type G = (fill: string) => string;

const isHex = (c: string): boolean => /^#[0-9a-f]{6}$/i.test(c);
const light = (c: string, k = 0.3): string => (isHex(c) ? mixHex(c, "#FFFFFF", k) : c);
const dark = (c: string, k = 0.18): string => (isHex(c) ? mixHex(c, "#000000", k) : c);

/** Svg frame: `fills` become top-left-lit gradients, read back as g(colour); "paper" is the card white. */
const Svg: React.FC<{ s: number; fills?: string[]; children: (g: G) => React.ReactNode }> = ({ s, fills = [], children }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const all = ["paper", ...fills];
  const g: G = (f) => (all.includes(f) ? `url(#${id}${all.indexOf(f)})` : f);
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ overflow: "visible", filter: `drop-shadow(0 ${(s * 0.02).toFixed(1)}px ${(s * 0.025).toFixed(1)}px rgba(11,21,18,0.20))` }}>
      <defs>
        {all.map((f, i) => (
          <linearGradient key={f} id={`${id}${i}`} x1="0.1" y1="0" x2="0.7" y2="1">
            <stop offset="0" stopColor={f === "paper" ? "#FFFFFF" : light(f)} />
            <stop offset="0.55" stopColor={f === "paper" ? "#F6F9F5" : f} />
            <stop offset="1" stopColor={f === "paper" ? "#DEE6DF" : dark(f)} />
          </linearGradient>
        ))}
      </defs>
      {children(g)}
    </svg>
  );
};

/** Earnings: bars grow with `a`. */
export const IconBars: React.FC<IconProps> = ({ s = 120, c = P.green, a = 1 }) => (
  <Svg s={s} fills={[c]}>
    {(g) => (
      <>
        <rect x="8" y="88" width="84" height="5" rx="2.5" fill={P.line} />
        {[28, 44, 60, 78].map((h, i) => {
          const k = clamp(a * 4 - i);
          return <rect key={i} x={12 + i * 20} y={86 - h * k} width="16" height={h * k} rx="4.5" fill={g(c)} opacity={0.55 + i * 0.15} />;
        })}
      </>
    )}
  </Svg>
);

/** Debt: a weight hanging from a chain. `a` swings it in. */
export const IconDebt: React.FC<IconProps> = ({ s = 120, c = P.red, a = 1 }) => (
  <Svg s={s} fills={[c, P.deep]}>
    {(g) => (
      <>
        <line x1="50" y1="4" x2="50" y2={lerp(6, 28, a)} stroke={P.deep} strokeWidth="5" />
        <g transform={`translate(0 ${lerp(-26, 0, a)})`} opacity={clamp(a * 2)}>
          <circle cx="50" cy="35" r="9" stroke={P.deep} strokeWidth="6" />
          <path d="M33 43H67Q71 43 72 47L82 84Q84 92 76 92H24Q16 92 18 84L28 47Q29 43 33 43Z" fill={g(c)} />
          <path d="M34 47H50L46 88H26Q21 88 22 83L31 50Q32 47 34 47Z" fill="#FFFFFF" opacity="0.16" />
        </g>
      </>
    )}
  </Svg>
);

/** Cash flow: arrows circulating round a coin; `a` drives the phase. */
export const IconFlow: React.FC<IconProps> = ({ s = 120, c = P.green, a = 0 }) => (
  <div style={{ position: "relative", width: s, height: s }}>
    <Svg s={s} fills={[c, P.deep]}>
      {() => (
        <g transform={`rotate(${a * 360} 50 50)`}>
          {[c, P.deep].map((f, i) => (
            <g key={i} transform={`rotate(${i * 180} 50 50)`}>
              <path d="M18 30A38 38 0 0 1 82 30" stroke={f} strokeWidth="9" />
              <path d="M91 21L87 42L68 32Z" fill={f} stroke={f} strokeWidth="4" />
            </g>
          ))}
        </g>
      )}
    </Svg>
    <CoinFace d={s * 0.46} shadow={false} style={{ position: "absolute", left: s * 0.27, top: s * 0.27 }} />
  </div>
);

/** Financial statement: a document whose rows write in with `a`. */
export const IconDoc: React.FC<IconProps> = ({ s = 120, c = P.green, a = 1 }) => (
  <Svg s={s}>
    {(g) => (
      <>
        <path d="M26 6H62L82 26V86Q82 94 74 94H26Q18 94 18 86V14Q18 6 26 6Z" fill={g("paper")} stroke={P.faint} strokeWidth="1.2" />
        <path d="M62 6V20Q62 26 68 26H82Z" fill="#CBD6CD" />
        {[38, 50, 62, 78].map((y, i) => {
          const k = clamp(a * 4 - i);
          return k > 0 ? <line key={y} x1="30" y1={y} x2={30 + (i === 3 ? 26 : 40) * k} y2={y} stroke={i === 3 ? c : P.line} strokeWidth={i === 3 ? 8 : 5.5} /> : null;
        })}
      </>
    )}
  </Svg>
);

/** Valuation: a dial whose needle settles with `a`. */
export const IconDial: React.FC<IconProps & { needle?: number }> = ({ s = 120, c = P.green, a = 1, needle = 0.62 }) => {
  const ang = Math.PI * (1 - needle * a);
  const end = Math.PI * (1 - needle * a);
  return (
    <Svg s={s} fills={[P.deep]}>
      {(g) => (
        <>
          <path d="M11 72A39 39 0 0 1 89 72" stroke={P.faint} strokeWidth="13" />
          {a > 0.01 ? <path d={`M11 72A39 39 0 0 1 ${50 + Math.cos(end) * 39} ${72 - Math.sin(end) * 39}`} stroke={c} strokeWidth="13" /> : null}
          <path d={`M${50 + Math.cos(ang + 1.57) * 5} ${72 - Math.sin(ang + 1.57) * 5}L${50 + Math.cos(ang) * 31} ${72 - Math.sin(ang) * 31}L${50 + Math.cos(ang - 1.57) * 5} ${72 - Math.sin(ang - 1.57) * 5}Z`} fill={P.deep} stroke={P.deep} strokeWidth="3" />
          <circle cx="50" cy="72" r="9" fill={g(P.deep)} />
          <circle cx="50" cy="72" r="3.5" fill="#FFFFFF" />
        </>
      )}
    </Svg>
  );
};

export const IconBuilding: React.FC<IconProps> = ({ s = 120, c = P.deep }) => (
  <Svg s={s} fills={[c]}>
    {(g) => (
      <>
        <rect x="6" y="89" width="88" height="5" rx="2.5" fill={P.line} />
        <path d="M58 38H80Q84 38 84 42V89H58Z" fill={g(c)} opacity="0.62" />
        <path d="M22 12H56Q62 12 62 18V89H16V18Q16 12 22 12Z" fill={g(c)} />
        {[24, 40, 56].map((y) => [25, 43].map((x) => <rect key={`${x}${y}`} x={x} y={y} width="11" height="9" rx="2" fill="#FFFFFF" opacity={y === 40 && x === 43 ? 0.95 : 0.55} />))}
        {[48, 62].map((y) => <rect key={y} x="68" y={y} width="9" height="7" rx="1.8" fill="#FFFFFF" opacity="0.55" />)}
        <path d="M32 89V77Q32 73 36 73H42Q46 73 46 77V89Z" fill="#FFFFFF" opacity="0.9" />
      </>
    )}
  </Svg>
);

export const IconNews: React.FC<IconProps> = ({ s = 120, c = P.deep, a = 1 }) => (
  <Svg s={s} fills={[c]}>
    {(g) => (
      <>
        <path d="M78 32H88Q94 32 94 38V78Q94 86 86 86H78Z" fill="#CBD6CD" />
        <path d="M14 14H74Q80 14 80 20V86H16Q6 86 6 76V22Q6 14 14 14Z" fill={g("paper")} stroke={P.faint} strokeWidth="1.2" />
        <rect x="16" y="24" width={Math.max(0.1, 54 * clamp(a * 2))} height="13" rx="4" fill={g(c)} />
        <rect x="16" y="45" width="23" height="29" rx="4" fill={P.faint} />
        {[48, 59, 70].map((y, i) => (a * 4 - 1 - i > 0 ? <line key={y} x1="47" y1={y} x2={47 + 22 * clamp(a * 4 - 1 - i)} y2={y} stroke={P.line} strokeWidth="5.5" /> : null))}
      </>
    )}
  </Svg>
);

/** Sentiment: gauge that sweeps between fear (red) and greed (green). */
export const IconMood: React.FC<IconProps> = ({ s = 120, a = 0 }) => {
  const ang = Math.PI * (0.5 + 0.38 * Math.sin(a * Math.PI * 2));
  const arc = (d0: number, d1: number, c: string) => {
    const at = (d: number) => `${50 + Math.cos((d * Math.PI) / 180) * 39} ${72 - Math.sin((d * Math.PI) / 180) * 39}`;
    return <path d={`M${at(d0)}A39 39 0 0 1 ${at(d1)}`} stroke={c} strokeWidth="13" strokeLinecap="butt" />;
  };
  return (
    <Svg s={s} fills={[P.deep]}>
      {(g) => (
        <>
          {arc(180, 128, P.red)}
          {arc(122, 58, P.gold)}
          {arc(52, 0, P.green)}
          <line x1="50" y1="72" x2={50 + Math.cos(ang) * 29} y2={72 - Math.sin(ang) * 29} stroke={P.deep} strokeWidth="7" />
          <circle cx="50" cy="72" r="9" fill={g(P.deep)} />
          <circle cx="50" cy="72" r="3.5" fill="#FFFFFF" />
        </>
      )}
    </Svg>
  );
};

/** Government policy: document with a seal that lands with `a`. */
export const IconPolicy: React.FC<IconProps> = ({ s = 120, c = P.deep, a = 1 }) => (
  <Svg s={s} fills={[P.green, c]}>
    {(g) => (
      <>
        <path d="M22 6H62L80 24V84Q80 92 72 92H22Q14 92 14 84V14Q14 6 22 6Z" fill={g("paper")} stroke={P.faint} strokeWidth="1.2" />
        <path d="M62 6V18Q62 24 68 24H80Z" fill="#CBD6CD" />
        <rect x="26" y="24" width="26" height="8" rx="4" fill={g(c)} />
        {[44, 55].map((y) => <line key={y} x1="28" y1={y} x2="66" y2={y} stroke={P.line} strokeWidth="5" />)}
        <g transform={`translate(68 74) scale(${lerp(1.4, 1, clamp(a))})`} opacity={clamp(a * 2)}>
          <path d="M-9 10L-13 28L0 21L13 28L9 10Z" fill={dark(P.green, 0.25)} />
          <circle r="18" fill={g(P.green)} />
          <path d="M-8 0L-2 6L9 -6" stroke="#FFFFFF" strokeWidth="5.5" />
        </g>
      </>
    )}
  </Svg>
);

/** Global economy: turning globe. */
export const IconGlobe: React.FC<IconProps> = ({ s = 120, c = P.deep, a = 0 }) => (
  <Svg s={s} fills={[c]}>
    {(g) => (
      <>
        <circle cx="50" cy="50" r="42" fill={g(c)} />
        {[0, 1, 2].map((i) => {
          const u = ((a + i / 3) % 1) * Math.PI;
          const rx = 42 * Math.cos(u);
          return <path key={i} d={`M50 8A${Math.abs(rx).toFixed(2)} 42 0 0 ${rx > 0 ? 1 : 0} 50 92`} stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="3" />;
        })}
        <path d="M8 50H92M14.500 28H85.500M14.500 72H85.500" stroke="#FFFFFF" strokeOpacity="0.4" strokeWidth="3" />
        <ellipse cx="36" cy="28" rx="18" ry="11" fill="#FFFFFF" opacity="0.18" transform="rotate(-32 36 28)" />
      </>
    )}
  </Svg>
);

export const IconFactory: React.FC<IconProps> = ({ s = 120, c = P.deep, a = 0 }) => (
  <Svg s={s} fills={[c]}>
    {(g) => (
      <>
        {[0, 0.5].map((k) => {
          const u = (a + k) % 1;
          return <circle key={k} cx={79 + 5 * u} cy={16 - 14 * u} r={4 + 6 * u} fill="#AEBBB4" opacity={0.75 * (1 - u)} />;
        })}
        <path d="M71 22Q71 18 75 18H83Q87 18 87 22V60H71Z" fill={g(c)} opacity="0.7" />
        <path d="M8 52Q8 46 13 49L34 61V52Q34 46 39 49L60 61V52Q60 46 65 49L92 63V86Q92 92 86 92H14Q8 92 8 86Z" fill={g(c)} />
        {[20, 43, 66].map((x) => <rect key={x} x={x} y="70" width="14" height="11" rx="2.5" fill="#FFFFFF" opacity="0.85" />)}
      </>
    )}
  </Svg>
);

export const IconDam: React.FC<IconProps> = ({ s = 120, c = P.deep }) => (
  <Svg s={s} fills={[c, "#4AA3DF"]}>
    {(g) => (
      <>
        <path d="M22 18Q23 12 29 12H71Q77 12 78 18L92 86Q93 92 87 92H13Q7 92 8 86Z" fill={g(c)} />
        {[34, 50, 66].map((x, i) => <path key={x} d={`M${x - 5} 32Q${x - 5} 27 ${x} 27Q${x + 5} 27 ${x + 5} 32L${x + 5 + (i - 1) * 4} 92H${x - 5 + (i - 1) * 4}Z`} fill={g("#4AA3DF")} />)}
        <rect x="18" y="8" width="64" height="8" rx="4" fill={light(c, 0.35)} />
      </>
    )}
  </Svg>
);

export const IconCement: React.FC<IconProps> = ({ s = 120, c = P.deep }) => (
  <Svg s={s} fills={["#D9CDB4", c]}>
    {(g) => (
      <>
        <path d="M20 16Q50 6 80 16Q75 50 84 84Q50 97 16 84Q25 50 20 16Z" fill={g("#D9CDB4")} />
        <path d="M20 16Q50 6 80 16L79 26Q50 17 21 26Z" fill="#B9AA8A" />
        <path d="M22 42Q50 35 78 42L79 64Q50 58 21 64Z" fill={g(c)} />
        <path d="M36 51Q50 47.500 64 51" stroke="#FFFFFF" strokeWidth="5.5" />
      </>
    )}
  </Svg>
);

export const IconPerson: React.FC<IconProps> = ({ s = 120, c = P.deep }) => (
  <Svg s={s} fills={[c]}>
    {(g) => (
      <>
        <path d="M12 94Q10 57 50 57Q90 57 88 94Z" fill={g(c)} />
        <circle cx="50" cy="29" r="20" fill={g(c)} />
      </>
    )}
  </Svg>
);

export const IconEyeOff: React.FC<IconProps> = ({ s = 120, c = P.red, a = 1 }) => (
  <Svg s={s} fills={[P.deep]}>
    {(g) => (
      <>
        <path d="M5 50Q26 18 50 18Q74 18 95 50Q74 82 50 82Q26 82 5 50Z" fill={g("paper")} stroke={P.faint} strokeWidth="1.2" />
        <circle cx="50" cy="50" r="19" fill={g(P.deep)} />
        <circle cx="50" cy="50" r="8" fill="#0B1512" />
        <circle cx="43" cy="43" r="4.5" fill="#FFFFFF" />
        {a > 0 ? (
          <>
            <line x1="16" y1="86" x2={16 + 68 * clamp(a)} y2={86 - 72 * clamp(a)} stroke="#FFFFFF" strokeWidth="16" />
            <line x1="16" y1="86" x2={16 + 68 * clamp(a)} y2={86 - 72 * clamp(a)} stroke={c} strokeWidth="9" />
          </>
        ) : null}
      </>
    )}
  </Svg>
);

export const IconLens: React.FC<IconProps> = ({ s = 120, c = P.deep }) => (
  <Svg s={s} fills={[c]}>
    {(g) => (
      <>
        <line x1="66" y1="66" x2="88" y2="88" stroke={dark(c)} strokeWidth="14" />
        <circle cx="42" cy="42" r="31" fill="rgba(225,240,236,0.85)" stroke={g(c)} strokeWidth="9" />
        <path d="M24 40Q26 26 40 23" stroke="#FFFFFF" strokeWidth="6" />
      </>
    )}
  </Svg>
);

export const IconVolume: React.FC<IconProps> = ({ s = 120, c = "#A9B8B0", a = 1 }) => (
  <Svg s={s} fills={[c, P.green]}>
    {(g) => (
      <>
        <rect x="6" y="89" width="88" height="5" rx="2.5" fill={P.line} />
        {[34, 22, 46, 30, 78].map((h, i) => {
          const k = clamp(a * 2 - i * 0.2);
          return <rect key={i} x={9 + i * 17} y={87 - h * k} width="14" height={h * k} rx="4" fill={g(i === 4 ? P.green : c)} />;
        })}
      </>
    )}
  </Svg>
);

export const IconCandles: React.FC<IconProps> = ({ s = 120 }) => (
  <Svg s={s} fills={[P.red, P.green]}>
    {(g) => (
      <>
        <line x1="29" y1="10" x2="29" y2="74" stroke={dark(P.red)} strokeWidth="5" />
        <rect x="16" y="22" width="26" height="38" rx="6" fill={g(P.red)} />
        <line x1="70" y1="20" x2="70" y2="92" stroke={dark(P.green)} strokeWidth="5" />
        <rect x="57" y="32" width="26" height="46" rx="6" fill={g(P.green)} />
      </>
    )}
  </Svg>
);

/** Insurance shield; `a` draws the check mark (0→1). */
export const IconShield: React.FC<IconProps> = ({ s = 120, c = P.green, a = 1 }) => {
  const k = clamp(a);
  const m = clamp(k / 0.38);
  const n = clamp((k - 0.38) / 0.62);
  return (
    <Svg s={s} fills={[c]}>
      {(g) => (
        <>
          <path d="M50 5L86 18Q88 19 88 21V48C88 72 71 88 50 96C29 88 12 72 12 48V21Q12 19 14 18Z" fill={g(c)} />
          <path d="M50 5L14 18Q12 19 12 21V48C12 72 29 88 50 96Z" fill="#FFFFFF" opacity="0.14" />
          {k > 0 ? <path d={`M31 51L${31 + 13 * m} ${51 + 14 * m}${n > 0 ? `L${44 + 26 * n} ${65 - 29 * n}` : ""}`} stroke="#FFFFFF" strokeWidth="10" /> : null}
        </>
      )}
    </Svg>
  );
};

/** Hourglass; `a` = seconds, sand drains on a 3 s loop. */
export const IconHourglass: React.FC<IconProps> = ({ s = 120, c = P.gold, a = 0 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = (a % 3) / 3;
  const top = "M27 14H73C73 34 55 40 55 50H45C45 40 27 34 27 14Z";
  const bot = "M45 50H55C55 60 73 66 73 86H27C27 66 45 60 45 50Z";
  return (
    <Svg s={s} fills={[c, P.deep]}>
      {(g) => (
        <>
          <clipPath id={`t${id}`}><path d={top} /></clipPath>
          <clipPath id={`b${id}`}><path d={bot} /></clipPath>
          <path d={`${top}${bot}`} fill="rgba(214,232,228,0.75)" />
          <rect x="24" y={20 + 28 * k} width="52" height={34 - 28 * k} fill={g(c)} clipPath={`url(#t${id})`} />
          <g clipPath={`url(#b${id})`}>
            <path d={`M20 90V${88 - 12 * k}Q50 ${84 - 38 * k} 80 ${88 - 12 * k}V90Z`} fill={g(c)} />
            <line x1="50" y1="48" x2="50" y2="86" stroke={c} strokeWidth="3" strokeDasharray="5 5" strokeDashoffset={-a * 30} />
          </g>
          <path d="M33 18C34 30 43 37 46 44M33 82C34 72 41 66 45 60" stroke="#FFFFFF" strokeWidth="3" opacity="0.75" />
          <rect x="18" y="4" width="64" height="11" rx="5.5" fill={g(P.deep)} />
          <rect x="18" y="85" width="64" height="11" rx="5.5" fill={g(P.deep)} />
        </>
      )}
    </Svg>
  );
};

/** Court / central-bank pillars (generic, no seal). */
export const IconPillars: React.FC<IconProps> = ({ s = 120, c = P.deep }) => (
  <Svg s={s} fills={[c]}>
    {(g) => (
      <>
        <path d="M47 7Q50 5 53 7L93 28Q96 34 90 34H10Q4 34 7 28Z" fill={g(c)} />
        <circle cx="50" cy="23" r="5.5" fill="#FFFFFF" opacity="0.9" />
        {[15, 34, 54, 73].map((x) => <rect key={x} x={x} y="39" width="12" height="38" rx="2.5" fill={g(c)} opacity="0.85" />)}
        <rect x="9" y="80" width="82" height="7" rx="2.5" fill={g(c)} />
        <rect x="4" y="88" width="92" height="8" rx="3" fill={dark(c, 0.1)} />
      </>
    )}
  </Svg>
);

/** Shipping box (imports). */
export const IconBox: React.FC<IconProps> = ({ s = 120, c = "#D8A766" }) => (
  <Svg s={s} fills={[c]}>
    {() => (
      <>
        <path d="M50 6L92 26L50 46L8 26Z" fill={light(c, 0.38)} stroke={light(c, 0.38)} strokeWidth="3" />
        <path d="M8 28L49 48V94L10 75Q8 74 8 71Z" fill={c} stroke={c} strokeWidth="3" />
        <path d="M92 28L51 48V94L90 75Q92 74 92 71Z" fill={dark(c, 0.2)} stroke={dark(c, 0.2)} strokeWidth="3" />
        <path d="M28 16.500L70 36.500V52L78 48V32.700L36 12.700Z" fill="#F7EBD3" opacity="0.92" />
        <path d="M15 62L27 68M15 70L23 74" stroke={dark(c, 0.35)} strokeWidth="3.5" />
      </>
    )}
  </Svg>
);

/** Coin with a currency glyph ("$", "Rs"); `a` = spin phase in seconds. Gold unless `c` is another colour. */
export const IconCoin: React.FC<IconProps & { glyph?: string }> = ({ s = 120, c, a = 0, glyph = "$" }) => {
  const sx = 0.86 + 0.14 * Math.abs(Math.cos(a * 1.6));
  const golden = !c || c === colors.goldMetallic || c === colors.keyword || c === METAL.gold[1];
  return (
    <div style={{ width: s, height: s, transform: `scaleX(${sx})` }}>
      {golden ? (
        <CoinFace d={s * 0.94} glyph={glyph} style={{ margin: s * 0.03 }} />
      ) : (
        <div style={{ width: s * 0.94, height: s * 0.94, margin: s * 0.03, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: `radial-gradient(circle at 32% 24%, ${light(c, 0.45)} 0%, ${c} 48%, ${dark(c, 0.28)} 100%)`, boxShadow: `inset 0 0 0 ${s * 0.055}px ${light(c, 0.2)}, inset 0 0 0 ${s * 0.07}px ${dark(c, 0.22)}, 0 ${s * 0.05}px ${s * 0.09}px rgba(11,21,18,0.28)`, ...type("title", s * (glyph.length > 1 ? 0.34 : 0.52), isHex(c) ? dark(c, 0.66) : colors.ink) }}>{glyph}</div>
      )}
    </div>
  );
};
