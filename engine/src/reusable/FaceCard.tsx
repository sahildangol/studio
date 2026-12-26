// face-card — presenter sign-off on paper: the talking-head plate (work/public/face.mp4) in a rounded card
// with a name strip under it, an ECG blip running into the name. Same crop as FacePlate (no grade, no
// scrim). Place inside a <Sequence from={f(from)}> so the video stays in lip sync.
import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { colors, font } from "../theme";
import { LIFT, RADIUS } from "./look";
import { keyframes, ramp } from "./motion";

export const FaceCard: React.FC<{
  /** Cue-timeline time (s). */
  t: number;
  /** Real start of the Sequence in the recording (s): video startFrom. */
  from: number;
  /** Card entrance time (s) and name strip time. */
  at: number;
  nameAt: number;
  name: string;
  src?: string;
  /** Card box; default fits the content band above captions and left of the right rail. */
  box?: { left: number; top: number; width: number; height: number };
  zoom?: [number, number][];
}> = ({ t, from, at, nameAt, name, src = "face.mp4", box = { left: 190, top: 270, width: 700, height: 900 }, zoom = [[0, 1.0]] }) => {
  const e = ramp(t, at, 0.55);
  const n = ramp(t, nameAt, 0.45);
  const line = Math.min(1, Math.max(0, (t - nameAt + 0.25) / 0.6));
  return (
    <>
      <div
        style={{
          position: "absolute",
          ...box,
          borderRadius: RADIUS.xl,
          overflow: "hidden",
          background: "#0B0F0D",
          boxShadow: `0 0 0 10px #FFFFFF, ${LIFT[3]}`,
          opacity: e,
          transform: `translateY(${(1 - e) * 50}px) scale(${0.94 + 0.06 * e})`,
        }}
      >
        <OffthreadVideo
          src={staticFile(src)}
          trimBefore={Math.round(from * 30)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", transform: `scale(${keyframes(t, zoom)})`, transformOrigin: "50% 35%" }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: box.left,
          width: box.width,
          top: box.top + box.height + 26,
          display: "flex",
          alignItems: "center",
          gap: 18,
          fontFamily: font,
          opacity: n,
          transform: `translateY(${(1 - n) * 16}px)`,
        }}
      >
        <svg width={170} height={60} viewBox="0 0 170 60" style={{ flex: "none" }}>
          <path
            d="M0 32 H62 L74 32 L82 8 L94 54 L104 22 L112 32 H170"
            fill="none"
            stroke={colors.negative}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - line}
          />
        </svg>
        <div style={{ fontSize: 52, fontWeight: 900, letterSpacing: -1.5, color: colors.ink, lineHeight: 1 }}>{name}</div>
      </div>
    </>
  );
};

/** Sign-off that grows out of the last paper scene: the face plate opens as a rounded card at `box`
 *  and expands to full frame over `dur` (no zoom punch, no hard cut). `from` = real start of the clip
 *  in face.mp4 (lip sync); render inside a Sequence that starts at `from`. */
export const FaceReveal: React.FC<{
  t: number;
  from: number;
  at: number;
  dur?: number;
  box?: { left: number; top: number; width: number; height: number };
  src?: string;
  /** Start-scale overshoot that settles to 1 (default 0.06); 0 keeps the picture pixel-sharp the whole way. */
  settle?: number;
}> = ({ t, from, at, dur = 0.9, box = { left: 300, top: 560, width: 480, height: 853 }, src = "face.mp4", settle = 0.06 }) => {
  // Full-frame video revealed through an easing rounded window (clip-path): the picture never re-crops while it
  // grows, and it settles from 1.06 → 1, so the hand-off reads as one smooth move (user, 13 Dec).
  const r = ramp(t, at, dur);
  const p = r < 0.5 ? 4 * r * r * r : 1 - Math.pow(-2 * r + 2, 3) / 2;
  const lp = (a: number, b: number) => a + (b - a) * p;
  const top = lp(box.top, 0);
  const left = lp(box.left, 0);
  const right = lp(1080 - box.left - box.width, 0);
  const bottom = lp(1920 - box.top - box.height, 0);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, (t - at + 0.05) / 0.2), filter: p < 1 ? `drop-shadow(0 30px 60px rgba(23,33,28,${0.22 * (1 - p)}))` : undefined }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0B0F0D", clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round ${lp(44, 0)}px)` }}>
        <OffthreadVideo src={staticFile(src)} trimBefore={Math.round(from * 30)} muted
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: settle ? `scale(${1 + settle - settle * p})` : undefined, transformOrigin: "50% 40%" }} />
      </div>
    </div>
  );
};
