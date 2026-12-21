import React from "react";
import { HeartPulse, UserRound, BadgeCheck, Copy, Smartphone, IdCard, Check } from "lucide-react";
import { colors as c } from "../../../../engine/src/theme";
import { glide } from "../../../../engine/src/reusable/motion";

const ink = c.ink,
  lime = c.positive,
  paper = c.paper,
  white = "#ffffff",
  pine = "#103d32",
  green = "#16613e",
  red = "#c43932";
const mid = 494;
const shadow = "0 35px 60px -24px rgba(7,42,28,.36),0 9px 18px -6px rgba(7,42,28,.14)";
const centered = (x: number, y: number, scale = 1, deg = 0): React.CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  transform: "translate(-50%,-50%) rotate(" + deg + "deg) scale(" + scale + ")",
  transformOrigin: "50% 50%",
});
const row: React.CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center" };
const ease = (t: number, at: number, d = 0.48) => glide(t, at, at + d);
const between = (t: number, a: number, b: number, d = 0.45) => ease(t, a, d) * (1 - ease(t, b - d, d));

const curve = (t: number, a: number, b: number) => Math.sin(Math.PI * glide(t, a, b));
const text = (size: number, weight = 700, color = ink): React.CSSProperties => ({
  fontSize: size,
  lineHeight: 1.15,
  letterSpacing: -0.029 * size,
  fontWeight: weight,
  color,
  whiteSpace: "nowrap",
  textAlign: "center",
});
const Center: React.FC<{
  x?: number;
  y: number;
  z?: number;
  r?: number;
  o?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ x = mid, y, z = 1, r = 0, o = 1, style, children }) =>
  o <= 0 ? null : <div style={{ ...centered(x, y, z, r), opacity: o, ...style }}>{children}</div>;

const Waves = ({ tone = white }: { tone?: string }) => (
  <svg viewBox="0 0 700 410" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
    {Array.from({ length: 19 }, (_, i) => (
      <path
        key={i}
        d={`M -50 ${215 + i * 15} C 180 ${50 + i * 20} 365 ${630 - i * 16} 755 ${48 + i * 15}`}
        stroke={tone}
        strokeWidth="2.3"
        opacity=".17"
        fill="none"
      />
    ))}
  </svg>
);

const Emblem = ({ size = 96, dark = false }: { size?: number; dark?: boolean }) => (
  <div
    style={{
      ...row,
      width: size,
      height: size,
      borderRadius: size * 0.33,
      background: dark ? pine : lime,
      color: dark ? lime : ink,
    }}
  >
    <HeartPulse size={size * 0.68} strokeWidth={2.35} />
  </div>
);

// Illustrated members of a household. The same five people travel with the insurance card.
const Person = ({ i }: { i: number }) => {
  const hair = ["#344841", "#1c312b", "#2d3227", "#454840", "#1a3128"][i];
  const skin = ["#e9ab75", "#c98051", "#e8aa73", "#dd9663", "#f0b584"][i];
  const shirt = [pine, "#ef8053", "#98ec64", "#e3ae45", "#367f6d"][i];
  return (
    <svg viewBox="0 0 120 140" width="100%" height="100%">
      {i === 1 || i === 4 ? <path fill={hair} d="M18 109Q17 15 61 16Q102 16 102 110Z" /> : null}
      <path fill={shirt} d="M1 140Q5 91 60 91Q115 91 119 140Z" />
      <path d="M45 88L61 116L77 88" fill="#ffeed6" />
      <rect x="49" y="72" width="22" height="30" rx="9" fill={skin} />
      <circle cx="29" cy="61" r="7" fill={skin} />
      <circle cx="91" cy="61" r="7" fill={skin} />
      <rect x="29" y="23" width="62" height="68" rx="29" fill={skin} />
      <path
        fill={hair}
        d={
          i === 2
            ? "M28 51Q15 0 65 11Q111 8 93 59L81 35Q65 47 56 38L49 48L45 37Z"
            : "M27 55Q16 8 61 14Q100 11 93 56L79 34Q61 46 42 37Z"
        }
      />
      {i === 0 ? (
        <>
          <path d="M26 40L25 10L76 2L94 13L93 39Q62 30 26 40" fill={ink} />
          <path d="M29 29L76 13L92 26" stroke="#577065" strokeWidth="5" fill="none" />
        </>
      ) : null}
      {i === 1 ? (
        <>
          <circle cx="59" cy="47" r="3" fill={red} />
          <path d="M23 138L83 97L102 107L65 140Z" fill="#ffe1a7" />
        </>
      ) : null}
      {i === 4 ? (
        <>
          <circle cx="26" cy="29" r="16" fill={hair} />
          <circle cx="95" cy="29" r="16" fill={hair} />
        </>
      ) : null}
      {[47, 73].map((x) => (
        <circle key={x} cx={x} cy="58" r="3.2" fill={ink} />
      ))}
      {i === 0 || i === 3 ? (
        <g stroke={ink} strokeWidth="2.5" fill="none">
          <circle cx="46" cy="59" r="11" />
          <circle cx="74" cy="59" r="11" />
          <path d="M57 58H63" />
        </g>
      ) : null}
      <path d="M51 73Q59 81 69 73" fill="none" stroke="#873d30" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};
function Card({ kind = "nid", members = 0, done = false }: { kind?: "nid" | "bima" | "copy"; members?: number; done?: boolean }) {
  const cover = kind === "bima",
    copy = kind === "copy";
  const fg = cover ? white : ink;
  return (
    <div
      style={{
        position: "relative",
        width: 680,
        height: 402,
        borderRadius: 46,
        overflow: "hidden",
        background: cover
          ? "linear-gradient(130deg,#204d3e,#0e241d 82%)"
          : copy
            ? white
            : "linear-gradient(115deg,#d7ffab,#7df527 85%)",
        boxShadow: shadow,
        border: "3px solid " + (cover ? "#315e4f" : "#acd6ac"),
        boxSizing: "border-box",
      }}
    >
      <Waves tone={cover ? lime : "#316e40"} />
      <div style={{ position: "absolute", left: 42, top: 42, display: "flex", alignItems: "center", gap: 24 }}>
        {cover ? <Emblem size={79} /> : copy ? <Copy color={green} size={74} /> : <IdCard color={pine} size={84} />}
        <div style={text(cover ? 57 : 62, 800, fg)}>{cover ? "Swasthya Bima" : copy ? "Photocopy" : "NID"}</div>
      </div>
      {cover ? (
        <div style={{ position: "absolute", bottom: 0, left: 33, display: "flex", alignItems: "end", gap: 2 }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const v = Math.max(0, Math.min(1, members - i));
            return (
              <div
                key={i}
                style={{ width: 120, height: i < 2 ? 198 : 147, opacity: v, transform: "translateY(" + (1 - v) * 109 + "px)" }}
              >
                <Person i={i} />
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div
            style={{
              position: "absolute",
              left: 45,
              top: 173,
              width: 160,
              height: 169,
              borderRadius: 32,
              background: copy ? paper : "rgba(255,255,255,.6)",
              ...row,
            }}
          >
            <UserRound size={112} color={pine} />
          </div>
          <div style={{ position: "absolute", left: 245, top: 203 }}>
            {[326, 196, 264].map((x, i) => (
              <div
                key={i}
                style={{
                  width: x,
                  height: 19,
                  marginBottom: 25,
                  background: pine,
                  opacity: i === 0 ? 0.75 : 0.37,
                  borderRadius: 16,
                }}
              />
            ))}
          </div>
        </>
      )}
      {done ? <BadgeCheck size={86} color={ink} fill={lime} style={{ position: "absolute", right: 34, top: 42 }} /> : null}
    </div>
  );
}
function PhoneCard({ children, widen = 0 }: { children?: React.ReactNode; widen?: number }) {
  return (
    <div
      style={{
        position: "relative",
        width: 456 + 396 * widen,
        height: 798,
        boxSizing: "border-box",
        background: white,
        borderRadius: 66,
        border: "16px solid " + ink,
        boxShadow: shadow,
        overflow: "hidden",
      }}
    >
      <div style={{ ...centered(212 + 198 * widen, 28), width: 104, height: 19, borderRadius: 20, background: ink }} />
      {children ?? (
        <>
          <Center x={212} y={191}>
            <Smartphone size={96} color={green} />
          </Center>
          <Center x={212} y={409} z={0.54}>
            <Card done />
          </Center>
          <Center x={212} y={600} style={text(44, 700)}>
            Digital copy
          </Center>
        </>
      )}
      <div style={{ ...centered(212 + 198 * widen, 740), width: 138, height: 8, borderRadius: 20, background: ink }} />
    </div>
  );
}
function Tick({ size = 88, good = true }: { size?: number; good?: boolean }) {
  return (
    <div
      style={{
        ...row,
        width: size,
        height: size,
        borderRadius: "50%",
        background: good ? lime : red,
        border: "7px solid white",
        boxShadow: shadow,
      }}
    >
      {good ? <Check color={ink} strokeWidth={3.5} size={size * 0.7} /> : <span style={text(size * 0.7, 800, white)}>!</span>}
    </div>
  );
}

export const BimaKit = {
  ink,
  mid,
  shadow,
  centered,
  row,
  ease,
  between,
  curve,
  text,
  Center,
  Waves,
  Emblem,
  Person,
  Card,
  PhoneCard,
  Tick,
  lime,
  paper,
  white,
  pine,
  green,
  red,
};
