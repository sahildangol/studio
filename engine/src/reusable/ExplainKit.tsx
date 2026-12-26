// explain-kit — the layouts almost every explainer needs, one look: NumberedSteps (how-to), OptionCards (one opens while the
// others shrink), StatTile / StatRow (counting figures), CompareTable (A vs B, row by row), Timeline (dates that fill),
// MythFact (a card turns from wrong to right), LowerThird (name over footage), SourceTag (where a figure comes from),
// PointTo (dot + line + label pointing at a detail). Steps and options come from the finished reels; content is props only.
// All take real time `t` (s) and cue times from word onsets.
import React from "react";
import { FileText } from "lucide-react";
import { clamp01, colors, mixHex, rgba } from "../theme";
import { CrossOut, IconTile, LiftLayer, StatusMark, Surface, Tag, type IconType } from "./LookKit";
import { EDGE_TONE, LIFT, RADIUS, TONE, appear, fitSize, leave, settle, type, type Tone } from "./look";
import { glide, ramp } from "./motion";

const abs = (left: number, top: number, width?: number): React.CSSProperties => ({ position: "absolute", left, top, width });

// ------------------------------------------------------------------ steps
/** How-to steps that roll in on their words. The step being spoken is lit; finished ones get a tick (`doneAt` ticks the
 *  last). Up to 5 rows. */
export const NumberedSteps: React.FC<{ t: number; steps: { label: string; sub?: string; Icon?: IconType; at: number }[]; doneAt?: number; out?: number; x?: number; y?: number; w?: number; rowH?: number; gap?: number }> = ({
  t, steps, doneAt = 1e9, out, x = 90, y = 380, w = 900, rowH = 176, gap = 26,
}) => {
  const room = w - 44 - 104 - 30 - 40 - (steps.some((s) => s.Icon) ? 124 : 0);
  const size = Math.min(...steps.map((s) => fitSize(s.label, room, 54, 0.58)));
  return (
    <div style={{ ...abs(x, y, w), opacity: leave(t, out) }}>
      {steps.map((s, i) => {
        if (t < s.at) return null;
        const next = steps[i + 1]?.at ?? doneAt;
        const done = glide(t, next, next + 0.4);
        const on = glide(t, s.at, s.at + 0.3) * (1 - done);
        return (
          <div key={s.label} style={{ ...abs(0, i * (rowH + gap), w), height: rowH, ...appear(t, s.at, undefined, { rise: 0, x: 90 }) }}>
            {i ? <div style={{ position: "absolute", left: 92, top: -gap - 8, width: 8, height: gap + 16, background: colors.captionGreenOnPaper, opacity: 0.55 }} /> : null}
            <Surface w={w} h={rowH} r={RADIUS.l} lift={1}>
              <LiftLayer p={on} />
              <div style={{ position: "absolute", inset: 0, borderRadius: RADIUS.l, background: TONE.lime.bg, boxShadow: EDGE_TONE, opacity: on }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: "0 40px 0 44px", gap: 30 }}>
                <div style={{ position: "relative", flex: "0 0 auto", width: 104, height: 104 }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: TONE.deep.bg, boxShadow: `${EDGE_TONE.replace("0.45", "0.2")}, ${LIFT[1]}`, display: "flex", alignItems: "center", justifyContent: "center", ...type("number", 52, "#FFFFFF"), opacity: 1 - done }}>{i + 1}</div>
                  {done > 0 ? <StatusMark kind="check" size={104} p={done} /> : null}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...type("title", size, on > 0.5 ? TONE.lime.fg : colors.ink), whiteSpace: "nowrap" }}>{s.label}</div>
                  {s.sub ? <div style={{ ...type("label", 32, on > 0.5 ? rgba(TONE.lime.fg, 0.74) : colors.muted), marginTop: 8 }}>{s.sub}</div> : null}
                </div>
                {s.Icon ? (
                  <div style={{ position: "relative" }}>
                    <IconTile Icon={s.Icon} size={94} tone="tint" color={colors.deep} lift={0} />
                    <div style={{ position: "absolute", inset: 0, opacity: on }}><IconTile Icon={s.Icon} size={94} color={colors.deep} /></div>
                  </div>
                ) : null}
              </div>
            </Surface>
          </div>
        );
      })}
    </div>
  );
};

/** Choices explained one at a time: every name stays on screen, the one being spoken opens to `openH` and shows its body. */
export const OptionCards: React.FC<{ t: number; items: { name: string; sub?: string; at: number; body?: React.ReactNode; tone?: Tone }[]; closeAt?: number; out?: number; x?: number; y?: number; w?: number; closedH?: number; openH?: number; gap?: number }> = ({
  t, items, closeAt = 1e9, out, x = 80, y = 320, w = 920, closedH = 168, openH = 560, gap = 28,
}) => {
  let top = 0;
  return (
    <div style={{ ...abs(x, y, w), opacity: leave(t, out) }}>
      {items.map((it, i) => {
        const next = items[i + 1]?.at ?? closeAt;
        const open = it.body ? glide(t, it.at, it.at + 0.55) * (1 - glide(t, next, next + 0.55)) : 0;
        const lit = glide(t, it.at, it.at + 0.3);
        const h = closedH + (openH - closedH) * open;
        const my = top;
        top += h + gap;
        return (
          <div key={it.name} style={{ ...abs(0, my, w), height: h }}>
          <LiftLayer p={open} />
          <Surface w={w} h={h} r={RADIUS.l} lift={1} style={{ overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 40, right: 40, top: 0, height: closedH, display: "flex", alignItems: "center", gap: 30, opacity: 0.5 + 0.5 * lit }}>
              <div style={{ position: "relative", flex: "0 0 auto", width: 96, height: 96 }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: TONE.mute.bg, display: "flex", alignItems: "center", justifyContent: "center", ...type("number", 46, colors.muted) }}>{i + 1}</div>
                <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: TONE[it.tone ?? "lime"].bg, boxShadow: `${EDGE_TONE}, ${LIFT[1]}`, display: "flex", alignItems: "center", justifyContent: "center", ...type("number", 46, TONE[it.tone ?? "lime"].fg), opacity: lit }}>{i + 1}</div>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ ...type("title", fitSize(it.name, w - 240, 56, 0.58)), whiteSpace: "nowrap" }}>{it.name}</div>
                {it.sub ? <div style={{ ...type("label", 32), marginTop: 6 }}>{it.sub}</div> : null}
              </div>
            </div>
            {open > 0 ? <div style={{ position: "absolute", left: 40, right: 40, top: closedH, height: openH - closedH - 36, opacity: clamp01(open * 1.8 - 0.8), transform: `translateY(${(1 - open) * 24}px)` }}>{it.body}</div> : null}
          </Surface>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ figures
export type Stat = { value: number; fmt?: (v: number) => string; label: string; at: number; tone?: Tone; delta?: number; deltaFmt?: (v: number) => string; Icon?: IconType };
const plain = (v: number): string => Math.round(v).toLocaleString("en-IN");

/** One figure that counts up on its word. `delta` adds a small up / down chip (same unit as you write in `deltaFmt`). */
export const StatTile: React.FC<Stat & { t: number; w?: number; h?: number; dur?: number; style?: React.CSSProperties }> = ({
  t, value, fmt = plain, label, at, tone = "paper", delta, Icon, w = 440, h = 330, dur = 1.1, deltaFmt = (v) => `${Math.abs(v)}%`, style,
}) => {
  const k = 1 - Math.pow(1 - clamp01((t - at) / dur), 4);
  const onTone = tone !== "paper" && tone !== "tint" && tone !== "mute";
  const chip = ramp(t, at + dur * 0.8, 0.35);
  const size = fitSize(fmt(value), w - 72, h * 0.3, 0.6);
  return (
    <Surface tone={tone} w={w} h={h} lift={2} style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "34px 36px", ...(t < at ? { opacity: 0 } : appear(t, at)), ...style }}>
      <div style={{ position: "absolute", left: 36, right: 30, top: 30, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {Icon ? <IconTile Icon={Icon} size={84} tone={onTone ? "paper" : "tint"} color={colors.deep} lift={onTone ? 1 : 0} /> : <span />}
        {delta !== undefined ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 20px 9px 16px", borderRadius: 99, background: delta >= 0 ? TONE.lime.soft : TONE.red.soft, ...type("body", 32, delta >= 0 ? TONE.lime.line : TONE.red.line), fontWeight: 700, opacity: chip, transform: `translateY(${(1 - chip) * (delta >= 0 ? 14 : -14)}px)` }}>
            <svg width={22} height={22} viewBox="0 0 22 22" style={{ transform: delta >= 0 ? undefined : "rotate(180deg)" }}><path d="M11 3.5L19 16.5H3Z" fill="currentColor" stroke="currentColor" strokeWidth={3} strokeLinejoin="round" /></svg>
            {deltaFmt(delta)}
          </div>
        ) : null}
      </div>
      <div style={{ ...type("number", size, TONE[tone].fg), whiteSpace: "nowrap" }}>{fmt(value * k)}</div>
      <div style={{ ...type("label", 34, onTone ? rgba(TONE[tone].fg, 0.76) : colors.muted), marginTop: 12 }}>{label}</div>
    </Surface>
  );
};

/** 2–4 figures in a two-wide grid (an odd last one takes the full width). */
export const StatGrid: React.FC<{ t: number; stats: Stat[]; x?: number; y?: number; w?: number; tileH?: number; gap?: number; out?: number }> = ({ t, stats, x = 80, y = 420, w = 920, tileH = 330, gap = 32, out }) => (
  <div style={{ ...abs(x, y, w), display: "flex", flexWrap: "wrap", gap, opacity: leave(t, out) }}>
    {stats.map((s, i) => <StatTile key={s.label} t={t} {...s} h={tileH} w={i === stats.length - 1 && stats.length % 2 ? w : (w - gap) / 2} />)}
  </div>
);

/** A vs B, one row per spoken point. `win` marks the better side of a row; the head can carry an icon. */
export const CompareTable: React.FC<{ t: number; at: number; heads: [{ label: string; Icon?: IconType }, { label: string; Icon?: IconType }]; rows: { label: string; a: string; b: string; win?: "a" | "b"; at: number }[]; out?: number; x?: number; y?: number; w?: number; rowH?: number }> = ({
  t, at, heads, rows, out, x = 70, y = 380, w = 940, rowH = 170,
}) => {
  const col = (w - 28 * 2 - 24) / 2;
  const cell = (text: string, wins: boolean, k: number): React.ReactNode => (
    <div style={{ position: "relative", width: col, height: rowH - 66, borderRadius: 26, background: TONE.mute.soft, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {wins ? <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: TONE.lime.bg, boxShadow: `${EDGE_TONE}, ${LIFT[1]}`, opacity: k }} /> : null}
      <span style={{ position: "relative", ...type("title", fitSize(text, col - 56, 50, 0.58), wins && k > 0.5 ? TONE.lime.fg : colors.ink), whiteSpace: "nowrap" }}>{text}</span>
    </div>
  );
  if (t < at) return null;
  return (
    <div style={{ ...abs(x, y, w), ...appear(t, at, out) }}>
      <Surface w={w} h={150 + rows.length * (rowH + 12) + 24} r={46} lift={3} />
      <div style={{ ...abs(28, 28, w - 56), display: "flex", gap: 24 }}>
        {heads.map((h, i) => (
          <div key={h.label} style={{ width: col, height: 104, borderRadius: 26, background: i ? TONE.deep.bg : TONE.ink.bg, boxShadow: EDGE_TONE.replace("0.45", "0.2"), display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
            {h.Icon ? <h.Icon size={48} strokeWidth={2.2} color={colors.positive} /> : null}
            <span style={{ ...type("title", fitSize(h.label, col - (h.Icon ? 130 : 60), 46, 0.58), "#FFFFFF"), whiteSpace: "nowrap" }}>{h.label}</span>
          </div>
        ))}
      </div>
      {rows.map((r, i) => {
        const p = ramp(t, r.at, 0.4);
        const k = glide(t, r.at + 0.25, r.at + 0.6);
        return (
          <div key={r.label} style={{ ...abs(28, 152 + i * (rowH + 12), w - 56), opacity: p, transform: `translateY(${(1 - p) * 26}px)` }}>
            <div style={{ ...type("label", 32), height: 54, display: "flex", alignItems: "center", justifyContent: "center" }}>{r.label}</div>
            <div style={{ display: "flex", gap: 24 }}>{cell(r.a, r.win === "a", k)}{cell(r.b, r.win === "b", k)}</div>
          </div>
        );
      })}
    </div>
  );
};

/** Vertical dates: the line fills down to the event being spoken. `now` tones an entry (deadline = red). */
export const Timeline: React.FC<{ t: number; items: { when: string; what: string; sub?: string; at: number; tone?: Tone }[]; out?: number; x?: number; y?: number; w?: number; step?: number }> = ({ t, items, out, x = 90, y = 380, w = 900, step = 220 }) => {
  const start = items[0]?.at ?? 0;
  return (
    <div style={{ ...abs(x, y, w), opacity: leave(t, out) }}>
      {items.slice(1).map((it, i) => (
        <div key={it.what} style={{ ...abs(36, 46 + i * step), width: 12, height: step, borderRadius: 9, background: rgba(colors.ink, 0.09), opacity: ramp(t, start, 0.4), overflow: "hidden" }}>
          <div style={{ width: "100%", height: `${glide(t, it.at - 0.35, it.at + 0.05) * 100}%`, background: `linear-gradient(180deg, ${colors.captionGreenOnPaper}, ${mixHex(colors.captionGreenOnPaper, colors.deep, 0.35)})` }} />
        </div>
      ))}
      {items.map((it, i) => {
        const on = glide(t, it.at, it.at + 0.3);
        const p = settle(t, it.at);
        const tone = TONE[it.tone ?? "lime"];
        return (
          <div key={it.what} style={{ ...abs(0, i * step, w), height: step - 30 }}>
            <div style={{ ...abs(7, 11), width: 70, height: 70, borderRadius: 99, background: "#FFFFFF", boxShadow: `inset 0 0 0 8px ${rgba(colors.ink, 0.1)}, ${LIFT[1]}`, opacity: ramp(t, start, 0.4) }} />
            <div style={{ ...abs(7, 11), width: 70, height: 70, borderRadius: 99, background: tone.bg, boxShadow: `${EDGE_TONE}, ${LIFT[1]}, 0 0 0 ${10 * on}px ${rgba(tone.flat, 0.2)}`, transform: `scale(${p})`, opacity: on }} />
            <div style={{ ...abs(116, 0, w - 116), ...(t < it.at ? { opacity: 0 } : appear(t, it.at, undefined, { rise: 0, x: 40 })) }}>
              <Tag tone={it.tone ?? "deep"} size={34} lift={1}>{it.when}</Tag>
              <div style={{ ...type("title", fitSize(it.what, w - 130, 54, 0.56)), marginTop: 16, whiteSpace: "nowrap" }}>{it.what}</div>
              {it.sub ? <div style={{ ...type("label", 32), marginTop: 6 }}>{it.sub}</div> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** Wrong belief → fact. The card shows the claim, gets crossed on `crossAt` and turns over to the fact on `flipAt`. */
export const MythFact: React.FC<{ t: number; at: number; crossAt: number; flipAt: number; myth: string; fact: string; mythLabel?: string; factLabel?: string; out?: number; x?: number; y?: number; w?: number; h?: number }> = ({
  t, at, crossAt, flipAt, myth, fact, mythLabel = "Bhram", factLabel = "Sahi kura", out, x = 100, y = 480, w = 880, h = 560,
}) => {
  if (t < at) return null;
  const turn = glide(t, flipAt, flipAt + 0.6) * 180;
  const back = turn > 90;
  const face = (label: string, text: string, good: boolean): React.ReactNode => {
    const longest = Math.max(...text.split(" ").map((s) => s.length));
    const size = Math.min(92, Math.sqrt(((w - 130) * (h - 230)) / (text.length * 0.78)), (w - 130) / (longest * 0.6));
    return (
      <Surface tone={good ? "lime" : "paper"} w={w} h={h} r={54} lift={3} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "110px 60px 50px", textAlign: "center" }}>
        <div style={{ position: "absolute", top: 44, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Tag tone={good ? "deep" : "red"} size={36}>{label}</Tag>
        </div>
        <div style={{ ...type("title", size, good ? TONE.lime.fg : colors.ink), lineHeight: 1.12 }}>{text}</div>
        {good ? null : <CrossOut p={ramp(t, crossAt, 0.45)} inset={70} weight={18} />}
      </Surface>
    );
  };
  return (
    <div style={{ ...abs(x, y, w), height: h, ...appear(t, at, out) }}>
      <div style={{ transform: `perspective(2200px) rotateY(${back ? turn - 180 : turn}deg) scale(${1 - 0.06 * Math.sin((turn * Math.PI) / 180)})` }}>{back ? face(factLabel, fact, true) : face(mythLabel, myth, false)}</div>
      {back ? <div style={{ position: "absolute", right: -26, top: -30 }}><StatusMark kind="check" size={132} p={ramp(t, flipAt + 0.45, 0.5)} /></div> : null}
    </div>
  );
};

// ------------------------------------------------------------------ on footage
/** Name over footage: a lit bar draws, the plate slides out of it, both go back on `out`. */
export const LowerThird: React.FC<{ t: number; at: number; out?: number; name: string; role?: string; x?: number; y?: number; dark?: boolean }> = ({ t, at, out, name, role, x = 70, y = 1130, dark = false }) => {
  if (t < at) return null;
  const l = out === undefined ? 1 : 1 - glide(t, out, out + 0.4);
  const bar = ramp(t, at, 0.3) * l;
  const p = glide(t, at + 0.12, at + 0.6) * l;
  return (
    <div style={{ ...abs(x, y), display: "flex", alignItems: "stretch", opacity: clamp01(l * 3) }}>
      <div style={{ width: 14, borderRadius: 9, background: TONE.lime.bg, transform: `scaleY(${bar})`, boxShadow: LIFT[1], zIndex: 1 }} />
      <div style={{ overflow: "hidden", padding: "16px 40px 44px 0", marginBottom: -44, marginTop: -16 }}>
        <div style={{ marginLeft: 12, padding: "24px 44px 26px 32px", borderRadius: "10px 30px 30px 10px", background: dark ? "rgba(13,20,17,0.86)" : TONE.paper.bg, boxShadow: LIFT[2], transform: `translateX(${(p - 1) * 104}%)` }}>
          <div style={{ ...type("title", 54, dark ? "#FFFFFF" : colors.ink), whiteSpace: "nowrap" }}>{name}</div>
          {role ? <div style={{ ...type("label", 34, dark ? "rgba(255,255,255,0.78)" : colors.muted), marginTop: 6, whiteSpace: "nowrap" }}>{role}</div> : null}
        </div>
      </div>
    </div>
  );
};

/** Where a figure comes from. Show it while the figure is on screen; `text` must be the real source. */
export const SourceTag: React.FC<{ t: number; at: number; out?: number; text: string; prefix?: string; x?: number; y?: number; onFootage?: boolean }> = ({ t, at, out, text, prefix = "Srot", x = 540, y = 1330, onFootage = false }) =>
  t < at ? null : (
    <div style={{ ...abs(x, y), transform: "translateX(-50%)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 26px 12px 20px", borderRadius: 99, whiteSpace: "nowrap", background: onFootage ? "rgba(13,20,17,0.72)" : mixHex(colors.paper, colors.ink, 0.06), ...appear(t, at, out, { rise: 16 }) }}>
        <FileText size={32} strokeWidth={2.2} color={onFootage ? colors.positive : colors.label} />
        <span style={type("label", 30, onFootage ? "rgba(255,255,255,0.72)" : colors.muted)}>{prefix}</span>
        <span style={{ ...type("label", 30, onFootage ? "#FFFFFF" : colors.ink), fontWeight: 700 }}>{text}</span>
      </div>
    </div>
  );

/** Points at a detail: a ring lands on (x, y), a line draws to the label at (lx, ly). Works on paper, charts and footage. */
export const PointTo: React.FC<{ t: number; at: number; out?: number; x: number; y: number; lx: number; ly: number; label: string; tone?: Tone; size?: number }> = ({ t, at, out, x, y, lx, ly, label, tone = "deep", size = 40 }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (t < at) return null;
  const p = glide(t, at + 0.12, at + 0.55);
  const l = leave(t, out);
  const c = tone === "lime" ? colors.captionGreenOnPaper : TONE[tone].flat;
  const elbow = lx + (x - lx) * 0.32;
  const pulse = ((t - at) * 0.7) % 1;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: l }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs><filter id={`s${id}`} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0B1512" floodOpacity="0.28" /></filter></defs>
        <g filter={`url(#s${id})`}>
          <path d={`M${x} ${y}L${elbow} ${ly}H${lx}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={x} cy={y} r={15 * settle(t, at)} fill={c} stroke="#FFFFFF" strokeWidth={6} />
        </g>
        <circle cx={x} cy={y} r={18 + 34 * pulse} fill="none" stroke={c} strokeWidth={4} opacity={0.5 * (1 - pulse) * ramp(t, at + 0.3, 0.3)} />
      </svg>
      <div style={{ ...abs(lx, ly), transform: "translate(-50%, -50%)" }}>
        <div style={t < at + 0.35 ? { opacity: 0 } : appear(t, at + 0.35, undefined, { rise: 0, from: 0.86, origin: "50% 50%" })}><Tag tone={tone} size={size} lift={2}>{label}</Tag></div>
      </div>
    </div>
  );
};
