// Episode scenes. Pattern: each scene = Cam (gentle push ≤ 1.08, everything stays whole in frame)
// + objects that enter on real word onsets. No face hook → scene 1 is the lime HookCard (label + one number on frame 0).
// Face hook (work/voice.json "head"; auto crop = approved framing): the approved FinShark hook (2026-12-002, Sahil 15 Dec):
//   frame 0  real logo orbs (ORBS) bounce in at chest height beside the face, floating; HOOK.word rises behind the head
//   name     each orb glows when its name is spoken
//   approval ✓ badges pop on the orbs (HOOK.checkRe)
//   stake    number chips above the orbs + lime blocks drift up the edges (HOOK.stakeRe)
//   wipe     paper wipes up (FaceHandOff); orb 0 flies into the first scene (ORB_DOCK) or both float away
//   camera   two slow push-ins on HOOK.emphasis words (1.05 / 1.06, hold 1.3–1.6 s) — never shaky
// Something new every ~1.5–2 s across the hook, each with one soft SFX (see the edit-video skill's hook SFX recipe).
import React from "react";
import { Cam, useClock } from "../../../../../../engine/src/reusable/PaperKit";
import { FaceReveal } from "../../../../../../engine/src/reusable/FaceCard";
import { IconBadge } from "../../../../../../engine/src/reusable/BudgetKit";
import { HookCard } from "../../../../../../engine/src/reusable/HookCard";
import { FaceHandOff, FaceTextBehind, HOOK_OUT } from "../../../../../../engine/src/reusable/FaceTextBehind";
import { LogoOrb, RisingBlocks } from "../../../../../../engine/src/reusable/LogoOrb";
export { HOOK_OUT };
import { OutroShareFollow } from "../../../../series/outro/OutroKit";
import { Lightbulb } from "lucide-react";
import { ramp, springIn } from "../../../../../../engine/src/reusable/motion";
import { onsetOf, type Word } from "../../../../../../engine/src/reusable/timing";
import manifest from "../manifest.json";
import words from "../words.json";

/** End of the on-camera hook clip = where the black voice-over plate starts (0 = no face hook). */
export const HEAD_END: number = (() => {
  const b = (manifest as { black?: number[][] }).black?.[0];
  return b && b[0] > 0.5 ? b[0] : 0;
})();

/** Word onset lookup: use it for every scene start and cue (`on("^book")`, `on("^Poush", on("^Ram"))`), never typed seconds. */
export const on = (re: string, after = 0): number => onsetOf(words as Word[], re, after);
const has = (re: string): boolean => (words as Word[]).some((w) => new RegExp(re, "i").test(w.text) && (!HEAD_END || w.start < HEAD_END));

// TODO per episode (script card): label / value / format; word = the subject (1 word, white, behind the head);
// emphasis = 2 stake words for the slow push-ins; checkRe = the approval/confirmation word; stakeRe = the stake word.
export const HOOK = {
  label: "LABEL", value: "Rs 0", format: "How-to", out: HEAD_END || 2.6,
  word: "WORD", wordRe: "^WORD", emphasis: ["^WORD1", "^WORD2"], checkRe: "^pass", stakeRe: "^thap",
};
// TODO per episode: the named companies' REAL logos (official site → work/public/, upscaled with lanczos), name regex,
// stake chip. 0–2 orbs; [] = no orbs. pad = inner padding share (logos with text ≈ 0.07, marks ≈ 0.1).
export const ORBS: { src: string; nameRe: string; chip?: string; pad?: number }[] = [];
/** Where orb 0 lands in the first paper scene at the wipe (e.g. a card corner), or null = both float away. */
export const ORB_DOCK = null as { x: number; y: number; d: number } | null;

const PUNCHES = HEAD_END
  ? HOOK.emphasis.filter(has).slice(0, 2).map((re, i) => ({ at: on(re) - 0.3, scale: i ? 1.06 : 1.05, mode: "pulse" as const, hold: i ? 1.6 : 1.3 }))
  : [];

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const ease = (t: number, from: number, dur: number): number => { const u = Math.min(1, Math.max(0, (t - from) / dur)); return u * u * (3 - 2 * u); };

/** Logo orbs: drawn by Video.tsx in a layer above the hook AND the first paper scene, so they carry through the wipe. */
export const HookOrbs: React.FC<{ t: number; until: number }> = ({ t, until }) => {
  if (!HEAD_END || !ORBS.length) return null;
  const k = ease(t, HEAD_END - 0.55, 0.95);
  const check = has(HOOK.checkRe) ? on(HOOK.checkRe) : undefined;
  const stake = has(HOOK.stakeRe) ? on(HOOK.stakeRe) : undefined;
  const fade = 1 - ramp(t, until - 0.35, 0.35);
  const extras = 1 - ramp(t, HEAD_END - 0.6, 0.3);
  const xs = ORBS.length === 1 ? [165] : [165, 830];
  return (
    <>
      {ORBS.map((o, i) => {
        const inn = springIn(t, i * 0.14, 260, 9); // bounce-in, settled before the 0.5 s cover frame
        const drop = (1 - Math.min(1, inn)) * -140;
        const dock = i === 0 && ORB_DOCK;
        const nameAt = has(o.nameRe) ? on(o.nameRe) : undefined;
        return (
          <LogoOrb key={o.src} t={t} src={o.src} pad={o.pad ?? 0.1} phase={i * 1.4} amp={12 * (1 - k) + (dock ? 4 * k : 0)}
            x={dock ? lerp(xs[i], dock.x, k) : lerp(xs[i], i ? 1010 : 70, k)} y={dock ? lerp(1125 + drop, dock.y, k) : lerp(1125 + drop, 250, k)}
            d={dock ? lerp(215, dock.d, k) : 215} scale={Math.max(0, inn) * (dock ? 1 : 1 - k)}
            cue={nameAt !== undefined && nameAt > 0.6 ? nameAt : undefined}
            checkAt={check !== undefined ? check + i * 0.15 : undefined}
            chip={extras > 0 ? o.chip : undefined} chipAt={stake !== undefined ? stake + i * 0.12 : undefined}
            opacity={dock ? fade : 1 - k} />
        );
      })}
    </>
  );
};

/** Scene 1: lime card on frame 0 (no face hook), or the face hook drawn on top of the first paper scene. */
export const Hook: React.FC<{ start: number }> = ({ start }) => {
  const t = useClock(start);
  const k = springIn(t, HOOK.out - 0.1, 120, 16); // first paper object is already arriving under the wipe
  return (
    <>
      {HEAD_END > 0 ? (
        // tune wordY on a still so the head overlaps only the word's lower part
        <FaceHandOff t={t} end={HEAD_END}>
          <FaceTextBehind t={t} from={start} word={HOOK.word} at={has(HOOK.wordRe) ? on(HOOK.wordRe) : 0.6} punches={PUNCHES} wordY={230} stroke="#17211C" target={{ x: 540, y: 810 }} />
          {has(HOOK.stakeRe) ? <RisingBlocks t={t} at={on(HOOK.stakeRe)} /> : null}
        </FaceHandOff>
      ) : (
        <>
          <Cam t={t} moves={[[0, 1.0, 540, 860], [HOOK.out + 3, 1.04, 540, 860]]} centerY={800} clipTop={0} clipBottom={1920}>
            <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 160}px)` }}>
              <IconBadge t={t} at={HOOK.out} x={540} y={860} Icon={Lightbulb} size={360} />
            </div>
          </Cam>
          <HookCard t={t} label={HOOK.label} value={HOOK.value} format={HOOK.format} out={HOOK.out} />
        </>
      )}
    </>
  );
};

/** Shared outro: the face clip grows out of the last paper scene, then the animated share/follow overlay (OutroKit). */
export const SignOff: React.FC<{ start: number }> = ({ start }) => {
  const t = useClock(start);
  return (
    <>
      <FaceReveal t={t} from={start} at={start} dur={1.0} settle={0} box={{ left: 330, top: 520, width: 420, height: 747 }} />
      <OutroShareFollow t={t} at={start} />
    </>
  );
};
