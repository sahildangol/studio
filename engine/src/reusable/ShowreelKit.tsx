// showreel-kit — portfolio / pitch primitives: PhoneClip (looping muted clip in a phone bezel),
// StepRail (pipeline progress pills), WipeCompare (before/after video wipe with handle),
// ProfileCard (avatar + handle + counting stats), ContactPill (DM / number pill), ReelPhone (a reel played once in the
// phone, ends held), WaveCaptions (voice waveform with words lighting up).
// All take real time `t` (s); cue times are real word onsets.
import React from "react";
import { Freeze, Loop, OffthreadVideo, Img, Sequence, staticFile } from "remotion";
import { clamp01, colors, font, mixHex, rgba } from "../theme";
import { DeviceFrame, StatusMark, Surface } from "./LookKit";
import { EDGE, EDGE_TONE, LIFT, TONE, appear, leave, settle, type } from "./look";
import { glide, keyframes, ramp } from "./motion";

const FPS = 30;

/** Looping muted clip inside the graphite phone; rises in on `at`, optional exit on `out`. */
export const PhoneClip: React.FC<{
  t: number;
  /** Real start (s) of the enclosing Sequence — the clip starts playing on `at`. */
  sceneStart: number;
  at: number;
  out?: number;
  src: string;
  x: number;
  y: number;
  w: number;
  rot?: number;
  loopFrames?: number;
  label?: React.ReactNode;
  glow?: string;
  style?: React.CSSProperties;
}> = ({ t, sceneStart, at, out, src, x, y, w, rot = 0, loopFrames = 100, label, glow, style }) => {
  if (t < at - 0.02) return null;
  const h = (w * 16) / 9;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...appear(t, at, out, { rise: 80, base: `rotate(${rot * settle(t, at)}deg)` }), ...style }}>
      {glow ? <div style={{ position: "absolute", inset: -w * 0.03, borderRadius: w * 0.17, background: glow, opacity: 0.5, filter: `blur(${w * 0.07}px)` }} /> : null}
      <DeviceFrame w={w} h={h} screen={colors.ink}>
        <Sequence from={Math.round((at - sceneStart) * FPS)} layout="none">
          <Loop durationInFrames={loopFrames} layout="none">
            <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Loop>
        </Sequence>
      </DeviceFrame>
      {label ? <div style={{ position: "absolute", left: -40, right: -40, top: h + 22, display: "flex", justifyContent: "center" }}>{label}</div> : null}
    </div>
  );
};

/** Pipeline rail: numbered stops on one line that fills as steps finish; the active stop opens into a labelled pill,
 *  done stops become ticks. `cues` = activation times. */
export const StepRail: React.FC<{ t: number; steps: string[]; cues: number[]; top: number; onFootage?: boolean; enterAt?: number }> = ({ t, steps, cues, top, onFootage = false, enterAt = -1e9 }) => {
  const p = ramp(t, enterAt, 0.5);
  const open = steps.map((_, i) => glide(t, cues[i], cues[i] + 0.35) * (i + 1 < cues.length ? 1 - glide(t, cues[i + 1], cues[i + 1] + 0.35) : 1));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, display: "flex", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * -20}px)`, zIndex: 60 }}>
      {steps.map((s, i) => {
        const o = open[i];
        const done = i + 1 < cues.length ? glide(t, cues[i + 1], cues[i + 1] + 0.35) : 0;
        const full = 74 + s.length * 21 + 30;
        return (
          <React.Fragment key={s}>
            {i ? (
              <div style={{ flex: 1, height: 8, margin: "0 8px", borderRadius: 9, background: onFootage ? "rgba(255,255,255,0.3)" : rgba(colors.ink, 0.1), overflow: "hidden" }}>
                <div style={{ width: `${glide(t, cues[i] - 0.1, cues[i] + 0.3) * 100}%`, height: "100%", borderRadius: 9, background: colors.captionGreenOnPaper }} />
              </div>
            ) : null}
            <div style={{ position: "relative", flex: "0 0 auto", width: 74 + (full - 74) * o, height: 74, borderRadius: 99, overflow: "hidden", background: onFootage ? "rgba(12,18,15,0.62)" : TONE.paper.bg, boxShadow: `${onFootage ? "inset 0 0 0 1.5px rgba(255,255,255,0.2)" : EDGE}, ${LIFT[1]}` }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: TONE.deep.bg, boxShadow: EDGE_TONE.replace("0.45", "0.2"), opacity: clamp01(o * 2.5) }} />
              <div style={{ position: "absolute", left: 0, top: 0, width: 74, height: 74, display: "flex", alignItems: "center", justifyContent: "center", ...type("title", 34, mixHex(onFootage ? "#FFFFFF" : colors.muted, colors.positive, clamp01(o * 2.5))), opacity: 1 - done }}>{i + 1}</div>
              <div style={{ position: "absolute", left: 66, top: 0, height: 74, display: "flex", alignItems: "center", ...type("body", 34, "#FFFFFF"), fontWeight: 700, whiteSpace: "nowrap", opacity: Math.max(0, o * 2 - 1) }}>{s}</div>
              {done > 0 ? <div style={{ position: "absolute", left: 0, top: 0 }}><StatusMark kind="check" size={74} p={done} rim={false} /></div> : null}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Before/after video wipe: `before` is revealed left of the handle. `pos` keyframes = handle x (0–1). */
export const WipeCompare: React.FC<{
  t: number;
  before: React.ReactNode;
  after: React.ReactNode;
  pos: [number, number][];
  show: number;
  hide?: number;
  labels?: [string, string];
  labelTop?: number;
}> = ({ t, before, after, pos, show, hide = 1e9, labels = ["Before", "After"], labelTop = 470 }) => {
  const x = keyframes(t, pos) * 1080;
  const vis = Math.min(ramp(t, show, 0.3), 1 - ramp(t, hide, 0.3));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {after}
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${1080 - x * vis}px 0 0)` }}>{before}</div>
      {vis > 0 ? (
        <>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: x - 4, width: 8, background: "#FFFFFF", opacity: vis, boxShadow: "0 0 24px rgba(0,0,0,0.4)" }} />
          <div style={{ position: "absolute", left: x - 48, top: 750, width: 96, height: 96, borderRadius: 99, background: TONE.paper.bg, opacity: vis, boxShadow: `${EDGE}, ${LIFT[3]}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={56} height={30} viewBox="0 0 56 30"><path d="M16 4L5 15L16 26M40 4L51 15L40 26" fill="none" stroke={colors.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          {[0, 1].map((i) => (
            <div key={i} style={{ position: "absolute", top: labelTop, left: i === 0 ? Math.max(24, x - 240) : undefined, right: i === 1 ? Math.max(24, 1080 - x - 240) : undefined, padding: "14px 30px", borderRadius: 999, opacity: vis, background: i === 0 ? TONE.ink.bg : TONE.lime.bg, boxShadow: `${EDGE_TONE.replace("0.45", i ? "0.45" : "0.18")}, ${LIFT[2]}`, ...type("body", 38, i === 0 ? "#FFFFFF" : TONE.lime.fg), fontWeight: 700, lineHeight: 1.15 }}>
              {labels[i]}
            </div>
          ))}
        </>
      ) : null}
    </div>
  );
};

/** Count-up helper: formats a 0→value roll with a suffix. */
const roll = (t: number, at: number, dur: number, value: number): number => value * glide(t, at, at + dur);

/** Creator profile card: avatar, handle, bio, counting stats (verified numbers only). */
export const ProfileCard: React.FC<{
  t: number;
  at: number;
  avatar: string;
  handle: string;
  bio: string;
  stats: { value: number; fmt: (v: number) => string; label: string }[];
  x?: number;
  y: number;
  w?: number;
}> = ({ t, at, avatar, handle, bio, stats, x = 72, y, w = 936 }) => {
  if (t < at) return null;
  return (
    <Surface w={w} r={48} lift={3} pad="40px 40px 38px" style={{ position: "absolute", left: x, top: y, ...appear(t, at, undefined, { rise: 50 }) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
        <div style={{ flex: "0 0 auto", width: 164, height: 164, borderRadius: 99, padding: 7, boxSizing: "border-box", background: `conic-gradient(from 210deg, ${colors.positive}, ${colors.captionGreenOnPaper}, ${colors.deep}, ${colors.positive})` }}>
          <Img src={staticFile(avatar)} style={{ width: "100%", height: "100%", borderRadius: 99, objectFit: "cover", border: "5px solid #fff", boxSizing: "border-box" }} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ ...type("title", 56), whiteSpace: "nowrap" }}>{handle}</div>
          <div style={{ ...type("label", 32), marginTop: 8 }}>{bio}</div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-around", marginTop: 34, paddingTop: 30, borderTop: `2px solid ${rgba(colors.ink, 0.08)}` }}>
        {stats.map((s, i) => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div style={type("number", 72)}>{s.fmt(roll(t, at + 0.3 + i * 0.15, 1.3, s.value))}</div>
            <div style={{ ...type("label", 32), marginTop: 6 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </Surface>
  );
};

/** DM / contact pill with a chat glyph; `pulse` adds a soft attention ring. */
export const ContactPill: React.FC<{ t: number; at: number; out?: number; label: string; value: string; x?: number; y: number; dark?: boolean }> = ({
  t,
  at,
  out,
  label,
  value,
  x,
  y,
  dark = false,
}) => {
  if (t < at) return null;
  const ring = ((t - at) % 1.8) / 1.8;
  return (
    <div style={{ position: "absolute", left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, display: "flex", justifyContent: "center", ...appear(t, at, undefined, { rise: 30 }), ...(out !== undefined && t > out ? { opacity: leave(t, out) } : null) }}>
      <div style={{ position: "relative" }}>
        <div style={{ position: "absolute", inset: -22 * ring, borderRadius: 999, background: colors.positive, opacity: (1 - ring) * 0.35 }} />
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 26, padding: "20px 46px 20px 20px", borderRadius: 999, background: dark ? TONE.ink.bg : TONE.paper.bg, boxShadow: `${dark ? EDGE_TONE.replace("0.45", "0.18") : EDGE}, ${LIFT[3]}`, fontFamily: font }}>
          <div style={{ width: 98, height: 98, borderRadius: 99, background: TONE.lime.bg, boxShadow: EDGE_TONE, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={54} height={54} viewBox="0 0 24 24"><path d="M6.5 4h11A3.5 3.5 0 0 1 21 7.5v5.5a3.5 3.5 0 0 1-3.5 3.5H11l-4.6 3.7c-.6.5-1.4 0-1.4-.7V16.2A3.5 3.5 0 0 1 3 13V7.5A3.5 3.5 0 0 1 6.5 4Z" fill={colors.ink} /><path d="M8 10.3h.01M12 10.3h.01M16 10.3h.01" stroke={colors.positive} strokeWidth={2.4} strokeLinecap="round" /></svg>
          </div>
          <div>
            <div style={type("label", 32, dark ? "rgba(255,255,255,0.72)" : colors.muted)}>{label}</div>
            <div style={{ ...type("number", 54, dark ? "#FFFFFF" : colors.ink), marginTop: 4, whiteSpace: "nowrap" }}>{value}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** A finished reel or screen clip played once in the slim phone: holds its first frame before `at` and its last frame after
 *  it ends, so it is never blank and never jumps back (use PhoneClip for a loop). `clipDur` = clip length in s. */
export const ReelPhone: React.FC<{ t: number; at: number; playAt?: number; clipDur: number; out?: number; src: string; x: number; y: number; w: number; rate?: number; children?: React.ReactNode }> = ({ t, at, playAt = at + 0.35, clipDur, out, src, x, y, w, rate = 1, children }) => {
  if (t < at - 0.02) return null;
  const h = (w * 16) / 9;
  const last = Math.max(0, Math.floor(clipDur * FPS) - 3);
  const frame = Math.round(Math.max(0, Math.min(last, (t - playAt) * FPS * rate)));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...appear(t, at, out, { rise: 60 }) }}>
      <DeviceFrame w={w} h={h} island={false} screen={colors.ink}>
        <Freeze frame={frame}>
          <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Freeze>
        {children}
      </DeviceFrame>
    </div>
  );
};

/** Voice card: a waveform built from the real word onsets, a playhead, and the words lighting up as they are said. For
 *  "how captions work", quotes from a recording, voice notes. `words` = [text, onset] in the scene clock. */
export const WaveCaptions: React.FC<{ t: number; at: number; words: [string, number][]; end: number; out?: number; perLine?: number; x?: number; y?: number; w?: number; title?: string }> = ({ t, at, words, end, out, perLine = 3, x = 70, y = 640, w = 940, title }) => {
  if (t < at || !words.length) return null;
  const t0 = words[0][1] - 0.15;
  const pad = 54;
  const W = w - pad * 2;
  const play = Math.max(0, Math.min(1, (t - t0) / (end - t0)));
  const n = Math.floor(W / 15);
  const line = Math.max(0, Math.floor(words.filter(([, on]) => t >= on - 0.08).length - 1) / perLine);
  const li = Math.floor(line);
  const turn = li ? glide(t, words[li * perLine][1] - 0.08, words[li * perLine][1] + 0.1) : 1; // old line lifts out, new one rises in
  return (
    <Surface w={w} h={title ? 440 : 380} r={48} lift={3} style={{ position: "absolute", left: x, top: y, ...appear(t, at, out, { rise: 50 }) }}>
      {title ? <div style={{ position: "absolute", left: pad, top: 34, ...type("label", 34) }}>{title}</div> : null}
      {(turn < 1 ? [li - 1, li] : [li]).map((ln) => {
        const row = words.slice(ln * perLine, ln * perLine + perLine);
        const chars = row.reduce((a, [s]) => a + s.length, 0) + row.length;
        const size = Math.min(76, (W - 28 * row.length) / (chars * 0.58));
        const cur = ln === li;
        return (
      <div key={ln} style={{ position: "absolute", left: 0, right: 0, top: title ? 96 : 44, height: 120, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, opacity: cur ? clamp01(turn * 2 - 0.6) : clamp01(1 - turn * 2.2), transform: `translateY(${cur ? (1 - turn) * 26 : -turn * 26}px)` }}>
        {row.map(([s, on], i) => {
          const lit = ramp(t, on - 0.04, 0.14);
          const next = words[ln * perLine + i + 1]?.[1] ?? end;
          const now = lit * (1 - glide(t, next - 0.04, next + 0.12));
          return (
            <div key={i} style={{ position: "relative", padding: "8px 14px" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: 22, background: TONE.lime.bg, boxShadow: EDGE_TONE, opacity: now }} />
              <span style={{ position: "relative", ...type("title", size), opacity: 0.28 + 0.72 * lit, whiteSpace: "nowrap" }}>{s}</span>
            </div>
          );
        })}
      </div>
        );
      })}
      <div style={{ position: "absolute", left: pad, bottom: 40, width: W, height: 140 }}>
        {Array.from({ length: n }, (_, i) => {
          const tb = t0 + ((i + 0.5) / n) * (end - t0);
          const env = Math.min(1, words.reduce((a, [, on]) => a + Math.exp(-Math.pow((tb - on - 0.12) / 0.14, 2)), 0));
          const grain = 0.5 + 0.5 * Math.sin(i * 2.17) * Math.cos(i * 0.73);
          const h = 10 + env * (52 + 62 * grain) + 8 * grain;
          const passed = (i + 0.5) / n <= play;
          return <div key={i} style={{ position: "absolute", left: (i / n) * W + 3, top: 70 - h / 2, width: W / n - 6, height: h, borderRadius: 9, background: passed ? colors.captionGreenOnPaper : rgba(colors.ink, 0.15) }} />;
        })}
        <div style={{ position: "absolute", left: play * W - 3, top: -4, width: 6, height: 148, borderRadius: 9, background: colors.ink }} />
        <div style={{ position: "absolute", left: play * W - 13, top: -16, width: 26, height: 26, borderRadius: 99, background: colors.ink, boxShadow: LIFT[1] }} />
      </div>
    </Surface>
  );
};
