// face-text-behind — face-hook frame: tight talking head, one giant word BEHIND the head (person cutout
// from scripts/person_matte.py → work/public/face_cut.webm, made by `reel.py prep` for a voice.json "head"),
// plus an optional pill in front (the number). Frame 0 already shows the word + pill (it is the cover).
// Both plates share one FacePlate transform (track + punches), so the cutout always sits exactly on the face.
import React from "react";
import { colors, font } from "../theme";
import { EDGE_TONE, LIFT, TONE } from "./look";
import { FacePlate, type FaceTrack, type Punch } from "./FacePlate";
import { ramp, springIn } from "./motion";

export const FaceTextBehind: React.FC<{
  t: number;
  /** Recording time of this Sequence's first frame (s). */
  from: number;
  /** The giant word behind the head (1 word, ≤ 8 letters reads best). White by default: ink blended into the wall (user, 13 Dec). */
  word: string;
  /** Word's vertical centre (px). Put it so the head top overlaps only its lower third. */
  wordY?: number;
  size?: number;
  color?: string;
  /** Outline colour (e.g. colors.ink) so a white word stays readable on a light wall (Sahil 20 Dec on 2026-12-008). */
  stroke?: string;
  /** Front pill (the number), e.g. "36.84% dividend". */
  pill?: React.ReactNode;
  pillY?: number;
  /** When the word rises from behind the head: the spoken subject's onset (user, 13 Dec: not there from frame 0). */
  at?: number;
  track?: boolean | FaceTrack;
  punches?: Punch[];
  target?: { x: number; y: number };
  cut?: string;
  /** Extra layer drawn behind the head (after the word, before the cutout), e.g. a news-reference logo collage. */
  behind?: React.ReactNode;
}> = ({ behind, t, from, word, wordY = 360, size, color = colors.white, stroke, pill, pillY = 1150, at = -0.3, track = true, punches = [], target = { x: 540, y: 800 }, cut = "face_cut.webm" }) => {
  const fs = size ?? Math.min(300, Math.floor(1700 / Math.max(4, word.length)));
  const k = springIn(t, at, 110, 17); // rises from behind the head as the subject is spoken
  const pk = springIn(t, -0.2, 170, 15);
  const plate = { t, from, track, punches, target, scrim: false };
  return (
    <>
      <FacePlate {...plate} />
      <div style={{ position: "absolute", left: 0, right: 0, top: wordY, transform: `translateY(${-50 + (1 - k) * 60}%)`, textAlign: "center",
        fontFamily: font, fontWeight: 900, fontSize: fs, lineHeight: 0.9, letterSpacing: -fs * 0.03, color, opacity: Math.min(1, k * 2),
        whiteSpace: "nowrap", textShadow: "0 8px 36px rgba(0,0,0,0.30), 0 2px 6px rgba(0,0,0,0.18)",
        ...(stroke ? { WebkitTextStroke: `${Math.round(fs * 0.035)}px ${stroke}`, paintOrder: "stroke fill" } : {}) }}>
        {word}
      </div>
      {behind}
      <FacePlate {...plate} src={cut} transparent />
      {pill ? (
        <div style={{ position: "absolute", left: 540, top: pillY, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * pk})`, opacity: Math.min(1, pk * 1.5),
          padding: "14px 40px 18px", borderRadius: 999, background: TONE.lime.bg, boxShadow: `${EDGE_TONE}, ${LIFT[3]}`,
          fontFamily: font, fontWeight: 900, fontSize: 76, color: TONE.lime.fg, whiteSpace: "nowrap", letterSpacing: -1 }}>
          {pill}
        </div>
      ) : null}
    </>
  );
};

/** Hook → body hand-off (user, 13 Dec: no hard cut, no shrinking/ghosting card): over the last `dur` s the paper
 *  page wipes up over the face (eased, shadowed edge, face drifts up), revealing the first paper scene, which
 *  starts `dur` early under it. */
export const HOOK_OUT = 0.42; // the wipe plays in the pause after the last hook word (hook "out" = speech end + ~0.4 s)
export const FaceHandOff: React.FC<{ t: number; end: number; dur?: number; children: React.ReactNode }> = ({ t, end, dur = HOOK_OUT, children }) => {
  const r = ramp(t, end - dur, dur);
  const e = r < 0.5 ? 4 * r * r * r : 1 - Math.pow(-2 * r + 2, 3) / 2;
  if (e <= 0) return <>{children}</>;
  // the paper page slides up over the face (bottom → top, soft shadow on its edge); the face drifts up a little
  return (
    <div style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 14px 28px rgba(11,15,13,0.28))" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", clipPath: `inset(0 0 ${e * 100}% 0)` }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-e * 220}px)` }}>{children}</div>
      </div>
    </div>
  );
};
