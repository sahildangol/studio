// media-kit — real-visual scenes for the faceless toolbox (content/RULES.md "Visual grammar").
// ScreenshotZoom (real notice/web page in a phone or browser frame: keyframed push, marker
// highlights, privacy blurs) · ScreenRecording (phone screen recording, same zoom + tap rings) ·
// PhotoScene (licensed photo, slow push/pan) · TextBehind (photo → big word → cutout on top) ·
// Parallax25D (layered photo cutouts drifting at different depths).
// All take scene-local time `t` (useClock). Files live in the episode public dir (staticFile).
// Photos: scripts/media.py fetch (licence logged); cutouts: scripts/media.py cutout.
import React from "react";
import { Img, OffthreadVideo, Sequence, staticFile } from "remotion";
import { colors, font } from "../theme";
import { PLATFORM_SAFE } from "./layout";
import { keyframes, ramp, springIn } from "./motion";

type Box = { x: number; y: number; w: number; h: number };
/** [time, scale, focusX, focusY]: focus in 0–1 of the media; scale ≥ 1 (1 = whole media fits the width). */
export type Zoom = [number, number, number, number];
/** Normalised (0–1) rectangle on the media. */
export type Rect = { x: number; y: number; w: number; h: number };

// starts below the FormatChip (topUi + 40, ≈ 60 px tall) and ends above the captions
const BAND: Box = {
  x: PLATFORM_SAFE.content.left,
  y: PLATFORM_SAFE.content.top + 120,
  w: PLATFORM_SAFE.content.right - PLATFORM_SAFE.content.left,
  h: PLATFORM_SAFE.content.bottom - PLATFORM_SAFE.content.top - 160,
};
const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

/** Zoomed, clipped media with highlights, blurs and taps that move with the media. */
const ZoomStage: React.FC<{
  t: number;
  w: number;
  h: number;
  aspect: number; // media height / width
  zooms: Zoom[];
  highlights?: (Rect & { at: number; style?: "marker" | "ring" })[];
  blurs?: Rect[];
  taps?: { at: number; x: number; y: number }[];
  children: React.ReactNode;
}> = ({ t, w, h, aspect, zooms, highlights = [], blurs = [], taps = [], children }) => {
  const s = keyframes(t, zooms.map(([at, sc]) => [at, sc]));
  const fx = keyframes(t, zooms.map(([at, , x]) => [at, x]));
  const fy = keyframes(t, zooms.map(([at, , , y]) => [at, y]));
  const mw = w * s;
  const mh = w * aspect * s;
  // keep the focus centred but never show empty space past the media's edges
  const tx = mw <= w ? (w - mw) / 2 : clamp(w / 2 - fx * mw, w - mw, 0);
  const ty = mh <= h ? (h - mh) / 2 : clamp(h / 2 - fy * mh, h - mh, 0);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: tx, top: ty, width: mw, height: mh }}>
        {children}
        {blurs.map((b, i) => (
          <div
            key={`b${i}`}
            style={{
              position: "absolute", left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%`,
              background: "rgba(247,248,244,0.9)", backdropFilter: "blur(16px)", borderRadius: 10,
            }}
          />
        ))}
        {highlights.map((hl, i) => {
          const k = ramp(t, hl.at, 0.35);
          if (k <= 0) return null;
          const ring = hl.style === "ring";
          return (
            <div
              key={`h${i}`}
              style={{
                position: "absolute", left: `${hl.x * 100}%`, top: `${hl.y * 100}%`, height: `${hl.h * 100}%`,
                width: `${hl.w * 100 * (ring ? 1 : k)}%`, borderRadius: ring ? 18 : 6,
                background: ring ? "transparent" : "rgba(125,245,39,0.42)",
                border: ring ? `6px solid ${colors.positive}` : undefined,
                boxShadow: ring ? colors.shadowGreen : undefined,
                opacity: ring ? k : 1, mixBlendMode: ring ? undefined : "multiply",
              }}
            />
          );
        })}
        {taps.map((tp, i) => {
          const k = (t - tp.at) / 0.6;
          if (k < 0 || k > 1) return null;
          return (
            <div
              key={`t${i}`}
              style={{
                position: "absolute", left: `${tp.x * 100}%`, top: `${tp.y * 100}%`, width: 90, height: 90, marginLeft: -45, marginTop: -45,
                borderRadius: "50%", border: `6px solid ${colors.positive}`, transform: `scale(${0.4 + k})`, opacity: 1 - k,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const Chrome: React.FC<{ kind: "phone" | "browser" | "none"; url?: string; box: Box; enter: number; children: React.ReactNode }> = ({ kind, url, box, enter, children }) => {
  const bar = kind === "browser" ? 64 : 0;
  const bez = kind === "phone" ? 16 : 0;
  return (
    <div
      style={{
        position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h,
        transform: `translateY(${(1 - enter) * 80}px) scale(${0.94 + 0.06 * enter})`, opacity: Math.min(1, enter * 1.5),
        borderRadius: kind === "phone" ? 64 : 28, background: kind === "none" ? "transparent" : colors.ink,
        padding: bez, boxShadow: kind === "none" ? undefined : colors.shadowMedium, boxSizing: "border-box",
      }}
    >
      {bar ? (
        <div style={{ height: bar, display: "flex", alignItems: "center", gap: 12, padding: "0 22px", fontFamily: font, color: colors.paper, fontSize: 26 }}>
          {["#f52e27", "#FFD700", "#7df527"].map((c) => <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />)}
          <div style={{ marginLeft: 14, padding: "6px 18px", borderRadius: 20, background: "rgba(255,255,255,0.12)", whiteSpace: "nowrap", overflow: "hidden" }}>{url}</div>
        </div>
      ) : null}
      <div style={{ position: "relative", width: "100%", height: `calc(100% - ${bar}px)`, borderRadius: kind === "phone" ? 50 : 0, overflow: "hidden", background: colors.white }}>
        {children}
      </div>
    </div>
  );
};

/** A real screenshot (notice, price table, article) with push-in, marker highlights and privacy blurs. */
export const ScreenshotZoom: React.FC<{
  t: number;
  src: string;
  /** Image height / width. */
  aspect: number;
  frame?: "phone" | "browser" | "none";
  url?: string;
  box?: Box;
  at?: number;
  zooms?: Zoom[];
  highlights?: (Rect & { at: number; style?: "marker" | "ring" })[];
  blurs?: Rect[];
}> = ({ t, src, aspect, frame = "browser", url, box = BAND, at = 0, zooms = [[0, 1, 0.5, 0]], highlights, blurs }) => {
  if (t < at - 0.02) return null;
  const enter = springIn(t, at, 170, 16);
  const inner = { w: box.w - (frame === "phone" ? 32 : 0), h: box.h - (frame === "browser" ? 64 : 0) - (frame === "phone" ? 32 : 0) };
  return (
    <Chrome kind={frame} url={url} box={box} enter={enter}>
      <ZoomStage t={t} w={inner.w} h={inner.h} aspect={aspect} zooms={zooms} highlights={highlights} blurs={blurs}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", display: "block" }} />
      </ZoomStage>
    </Chrome>
  );
};

/** The user's phone screen recording in a bezel, with zooms to regions, tap rings and blurs. */
export const ScreenRecording: React.FC<{
  t: number;
  src: string;
  /** Recording height / width (phone portrait ≈ 2.17). */
  aspect?: number;
  /** Seconds into the recording to start from. */
  startFrom?: number;
  at?: number;
  box?: Box;
  zooms?: Zoom[];
  taps?: { at: number; x: number; y: number }[];
  highlights?: (Rect & { at: number; style?: "marker" | "ring" })[];
  blurs?: Rect[];
}> = ({ t, src, aspect = 2.17, startFrom = 0, at = 0, box, zooms = [[0, 1, 0.5, 0.5]], taps, highlights, blurs }) => {
  if (t < at - 0.02) return null;
  const enter = springIn(t, at, 170, 16);
  const h = BAND.h;
  const w = Math.min(BAND.w, (h - 32) / aspect + 32);
  const b = box ?? { x: 540 - w / 2, y: BAND.y, w, h };
  return (
    <Chrome kind="phone" box={b} enter={enter}>
      <ZoomStage t={t} w={b.w - 32} h={b.h - 32} aspect={aspect} zooms={zooms} taps={taps} highlights={highlights} blurs={blurs}>
        <Sequence from={Math.round(at * 30)} layout="none">
          <OffthreadVideo src={staticFile(src)} trimBefore={Math.round(startFrom * 30)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
      </ZoomStage>
    </Chrome>
  );
};

/** Licensed photo with a slow push/pan. Default = rounded card in the content band (captions stay on
 *  paper); fullBleed = whole frame (then render captions with onFootage). */
export const PhotoScene: React.FC<{
  t: number;
  src: string;
  aspect: number;
  dur: number;
  from?: [number, number, number];
  to?: [number, number, number];
  fullBleed?: boolean;
  at?: number;
  children?: React.ReactNode;
}> = ({ t, src, aspect, dur, from = [1.0, 0.5, 0.5], to = [1.08, 0.5, 0.45], fullBleed = false, at = 0, children }) => {
  if (t < at - 0.02) return null;
  const box: Box = fullBleed ? { x: 0, y: 0, w: 1080, h: 1920 } : BAND;
  const enter = fullBleed ? 1 : springIn(t, at, 170, 16);
  const coverScale = Math.max(1, box.h / (box.w * aspect)); // fill the box height too
  const zooms: Zoom[] = [[at, from[0] * coverScale, from[1], from[2]], [at + dur, to[0] * coverScale, to[1], to[2]]];
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: fullBleed ? 0 : 36, overflow: "hidden",
      boxShadow: fullBleed ? undefined : colors.shadowMedium, opacity: Math.min(1, enter * 1.5), transform: `scale(${0.96 + 0.04 * enter})` }}>
      <ZoomStage t={t} w={box.w} h={box.h} aspect={aspect} zooms={zooms}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", display: "block" }} />
        {children}
      </ZoomStage>
    </div>
  );
};

/** Photo → one big word → the photo's cutout on top, so the word sits behind the subject. */
export const TextBehind: React.FC<{
  t: number;
  bg: string;
  cut: string;
  aspect: number;
  text: string;
  dur: number;
  /** Word's vertical / horizontal centre in 0–1 of the media (put it where the cutout overlaps only its edge). */
  textY?: number;
  textX?: number;
  /** Font size in media px (default: fits the media width). */
  size?: number;
  /** Ken Burns: zoom multiplier and focus [fx, fy] in 0–1 of the media (e.g. 1.5 + the empty sky beside the subject). */
  zoom?: number;
  focus?: [number, number];
  color?: string;
  at?: number;
  textAt?: number;
  fullBleed?: boolean;
}> = ({ t, bg, cut, aspect, text, dur, textY = 0.35, textX = 0.5, size, zoom = 1, focus = [0.5, 0.5], color = colors.white, at = 0, textAt = 0.3, fullBleed = false }) => {
  const k = springIn(t, at + textAt, 120, 15);
  const fs = size ?? Math.min(320, Math.floor(1800 / Math.max(3, text.length)));
  return (
    <PhotoScene t={t} src={bg} aspect={aspect} dur={dur} at={at} fullBleed={fullBleed} from={[zoom, focus[0], focus[1]]} to={[zoom * 1.06, focus[0], focus[1] - 0.02]}>
      <div style={{ position: "absolute", left: `${textX * 100}%`, top: `${textY * 100}%`, transform: `translate(-50%, ${-50 + (1 - k) * 40}%)`,
        whiteSpace: "nowrap", fontFamily: font, fontWeight: 900, fontSize: fs, lineHeight: 0.9, letterSpacing: -6, color,
        opacity: Math.min(1, k * 1.3), textShadow: color === colors.white ? "0 8px 40px rgba(23,33,28,0.35)" : undefined }}>
        {text}
      </div>
      <Img src={staticFile(cut)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
    </PhotoScene>
  );
};

/** Layered cutouts (far → near) drifting at different rates for a 2.5D move. */
export const Parallax25D: React.FC<{
  t: number;
  layers: { src: string; depth: number }[];
  aspect: number;
  dur: number;
  drift?: number;
  at?: number;
  fullBleed?: boolean;
}> = ({ t, layers, aspect, dur, drift = 60, at = 0, fullBleed = false }) => {
  if (t < at - 0.02) return null;
  const box: Box = fullBleed ? { x: 0, y: 0, w: 1080, h: 1920 } : BAND;
  const p = clamp((t - at) / dur, 0, 1);
  const enter = fullBleed ? 1 : springIn(t, at, 170, 16);
  const mh = box.w * aspect;
  const cover = Math.max(1, box.h / mh);
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden", borderRadius: fullBleed ? 0 : 36,
      boxShadow: fullBleed ? undefined : colors.shadowMedium, opacity: Math.min(1, enter * 1.5) }}>
      {layers.map((l) => {
        const sc = cover * (1.04 + 0.08 * l.depth * p);
        return (
          <Img key={l.src} src={staticFile(l.src)} style={{ position: "absolute", left: (box.w - box.w * sc) / 2 - drift * l.depth * p,
            top: (box.h - mh * sc) / 2, width: box.w * sc, height: mh * sc }} />
        );
      })}
    </div>
  );
};
