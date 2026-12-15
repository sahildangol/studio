// face-plate — talking-head plate (work/public/face.mp4 from `reel.py prep`) with a soft lower scrim so
// chest-zone overlays (y 860–1260) and captions read over the shirt.
// Camera: `zoom` keyframes (cue time) drift the frame; `track` follows the face from
// work/public/face_track.json (scripts/face_track.py) and keeps it at `target`, averaged over ±1 s so the frame
// never follows every head bob (user, 13 Dec: per-frame tracking read as a shaky camera). `punches` = subtle zooms
// about the face: "pulse" (default from planPunches) eases in 0.55 s on an impactful word, holds, eases back out;
// legacy "cut" jumps, "ease" pushes 0.25 s and stays.
// Untracked, the camera zooms about the old fixed point (47% 35%). The frame never shows a black edge.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CANVAS } from "./layout";
import { keyframes } from "./motion";

export type FaceTrack = { fps: number; w: number; h: number; duration: number; points: [number, number, number, number][] };
/** Zoom at a recording time `at` (s, words.json onsets): "pulse" in → hold → out (smooth), "cut" jumps, "ease" pushes in 0.25 s. */
export type Punch = { at: number; scale: number; mode?: "cut" | "ease" | "pulse"; hold?: number };

const MAX_SCALE = 1.25; // phone 1080p softens past this
const EASE = 0.25;

/** Load face_track.json from work/public (render waits for it); null src → no load. */
export const useFaceTrack = (src: string | null = "face_track.json"): FaceTrack | null => {
  const [data, setData] = useState<FaceTrack | null>(null);
  const [handle] = useState(() => (src ? delayRender(`face track ${src}`) : null));
  useEffect(() => {
    if (!src || handle === null) return;
    fetch(staticFile(src))
      .then((r) => r.json())
      .then((d: FaceTrack) => setData(d.points?.length ? d : null))
      .catch(() => setData(null))
      .finally(() => continueRender(handle));
  }, [src, handle]);
  return data;
};

/** Face centre averaged over ±win s (triangle weights): a calm camera, not a shaky one. */
export const faceSmooth = (track: FaceTrack, T: number, win = 1.0): { x: number; y: number; size: number } => {
  const n = Math.max(1, Math.round(win * track.fps));
  let w = 0, x = 0, y = 0, s = 0;
  for (let j = -n; j <= n; j++) {
    const f = faceAt(track, T + j / track.fps);
    const k = n + 1 - Math.abs(j);
    w += k; x += f.x * k; y += f.y * k; s += f.size * k;
  }
  return { x: x / w, y: y / w, size: s / w };
};

/** Face centre (px in the 1080x1920 plate) at recording time T, linearly interpolated. */
export const faceAt = (track: FaceTrack, T: number): { x: number; y: number; size: number } => {
  const p = track.points;
  T = Math.max(0, T);
  const i = Math.max(0, Math.min(p.length - 1, Math.floor(T * track.fps)));
  const a = p[i];
  const b = p[Math.min(p.length - 1, i + 1)];
  const k = Math.max(0, Math.min(1, T * track.fps - i));
  const sx = CANVAS.width / track.w;
  const sy = CANVAS.height / track.h;
  return { x: (a[1] + (b[1] - a[1]) * k) * sx, y: (a[2] + (b[2] - a[2]) * k) * sy, size: (a[3] + (b[3] - a[3]) * k) * sy };
};

/** Punch zoom factor at recording time T (1 before the first punch). */
const PULSE_IN = 0.55;
const PULSE_OUT = 0.9;
const sine = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, k)));
export const punchScale = (punches: Punch[], T: number): number => {
  const ps = [...punches].sort((x, y) => x.at - y.at);
  if (ps.length && ps.every((p) => p.mode === "pulse")) {
    // One continuous curve: rest → in → hold → (straight on to the next word if it is close) → out.
    // Never dips out and back in between two near words (that read as a wobble; user, 13 Dec).
    const kf: [number, number][] = [[-1e9, 1]];
    ps.forEach((p, i) => {
      const last = kf[kf.length - 1];
      kf.push([Math.max(p.at, last[0] + 0.05), last[1]], [Math.max(p.at, last[0] + 0.05) + PULSE_IN, p.scale]);
      const holdEnd = p.at + PULSE_IN + (p.hold ?? 1.1);
      const next = ps[i + 1];
      if (!next || next.at > holdEnd + PULSE_OUT + 0.4) kf.push([holdEnd, p.scale], [holdEnd + PULSE_OUT, 1]);
    });
    let j = kf.length - 1;
    while (j > 0 && kf[j][0] > T) j--;
    if (j === kf.length - 1) return kf[j][1];
    const [t0, v0] = kf[j];
    const [t1, v1] = kf[j + 1];
    return v0 + (v1 - v0) * sine((T - t0) / Math.max(1e-3, t1 - t0));
  }
  let s = 1;
  for (const p of ps) {
    if (T < p.at) break;
    const d = p.mode === "ease" ? EASE : 0;
    const k = d === 0 ? 1 : 1 - Math.pow(1 - Math.min(1, (T - p.at) / d), 3);
    s = s + (p.scale - s) * k;
  }
  return s;
};

export const FacePlate: React.FC<{
  /** Cue-timeline time (s) for `zoom`. */
  t: number;
  /** Real start of this Sequence in the recording (s) — keeps lip sync; track/punch time = from + local time. */
  from: number;
  zoom?: [number, number][];
  /** Follow the face: true loads work/public/face_track.json; or pass the data. */
  track?: boolean | FaceTrack;
  /** Where the face centre sits on screen (px). Default: centre, below the hook band, above captions. */
  target?: { x: number; y: number };
  punches?: Punch[];
  /** Px at the top hidden by an overlay (HookCard BAND_H): the frame may slide down that far. */
  coverTop?: number;
  src?: string;
  scrim?: boolean;
  /** Alpha video (e.g. face_cut.webm from scripts/person_matte.py): no backdrop, keeps transparency. */
  transparent?: boolean;
  children?: React.ReactNode;
}> = ({ t, from, zoom, track, target = { x: 540, y: 980 }, punches = [], coverTop = 0, src = "face.mp4", scrim = true, transparent = false, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const loaded = useFaceTrack(track === true ? "face_track.json" : null);
  const data = typeof track === "object" ? track : loaded;
  const T = from + frame / fps; // recording time
  const W = CANVAS.width;
  const H = CANVAS.height;
  // Tracking needs a little headroom to move the frame, so a tracked plate drifts from 1.04.
  const drift = keyframes(t, zoom ?? [[0, 1.04]]);
  const s = Math.min(MAX_SCALE, drift * punchScale(punches, T));
  const centre = data ? faceSmooth(data, T) : { x: 0.47 * W, y: 0.35 * H };
  const aim = data ? target : centre; // untracked: zoom about the fixed point, as before
  const tx = Math.min(0, Math.max(W - s * W, aim.x - s * centre.x));
  const ty = Math.min(coverTop, Math.max(H - s * H, aim.y - s * centre.y));
  return (
    <AbsoluteFill style={{ backgroundColor: transparent ? "transparent" : "#0B0F0D", overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile(src)}
        trimBefore={Math.round(from * fps)}
        muted
        transparent={transparent}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: "0 0" }}
      />
      {scrim ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 820,
            bottom: 0,
            background: "linear-gradient(to bottom, rgba(6,10,8,0) 0%, rgba(6,10,8,0.38) 40%, rgba(6,10,8,0.55) 100%)",
          }}
        />
      ) : null}
      {children}
    </AbsoluteFill>
  );
};
