// Episode scenes. Pattern: each scene = Cam (gentle push ≤ 1.08, everything stays whole in frame)
// + objects that enter on real word onsets. Scene 1 is ALWAYS the lime HookCard (content/RULES.md):
// the script card's first-frame label + the one number, on frame 0, while the voice says subject +
// stake; it wipes to paper at HOOK_OUT (≈ end of the first sentence, a real word onset).
// Face hook (work/voice.json "head" with a tight "crop"): FaceTextBehind = tracked, punching face plate, HOOK.word behind
// the head (work/public/face_cut.webm from `reel.py prep`), HOOK.pill in front, until HEAD_END; then a hard cut to paper.
import React from "react";
import { Cam, useClock } from "../../../../../../engine/src/reusable/PaperKit";
import { FaceReveal } from "../../../../../../engine/src/reusable/FaceCard";
import { IconBadge } from "../../../../../../engine/src/reusable/BudgetKit";
import { HookCard } from "../../../../../../engine/src/reusable/HookCard";
import { FaceHandOff, FaceTextBehind, HOOK_OUT } from "../../../../../../engine/src/reusable/FaceTextBehind";
export { HOOK_OUT };
import { OutroShareFollow } from "../../../../series/outro/OutroKit";
import { Lightbulb } from "lucide-react";
import { springIn } from "../../../../../../engine/src/reusable/motion";
import { onsetOf, planPunches, type Word } from "../../../../../../engine/src/reusable/timing";
import manifest from "../manifest.json";
import words from "../words.json";

/** End of the on-camera hook clip = where the black voice-over plate starts (0 = no face hook). */
export const HEAD_END: number = (() => {
  const b = (manifest as { black?: number[][] }).black?.[0];
  return b && b[0] > 0.5 ? b[0] : 0;
})();

// TODO per episode: label / value / format from the script card; out from `reel.py words` (face hook: HEAD_END);
// emphasis = the stake words the face pushes in on (numbers always count).
// Face hook (user, 13 Dec): tight face, `word` (the subject, 1 word) rises from BEHIND the head at `wordAt` (its spoken
// onset, `reel.py words`). No pill or other text on the face: the captions already carry the number.
export const HOOK = { label: "LABEL", value: "Rs 0", format: "How-to", out: HEAD_END || 2.6, emphasis: [] as string[], word: "WORD", wordAt: 0 };
// subtle zoom-in/out pulses on the impactful words only (calm camera, never shaky)
/** Word onset lookup: use it for every scene start and cue (`on("^book")`, `on("^Poush", on("^Ram"))`), never typed seconds. */
export const on = (re: string, after = 0): number => onsetOf(words as Word[], re, after);

const PUNCHES = HEAD_END ? planPunches(words as Word[], { from: 0, to: HEAD_END - HOOK_OUT, emphasis: HOOK.emphasis }) : [];

/** Scene 1: lime card on frame 0, wipes up at HOOK.out to reveal the first paper scene underneath. */
export const Hook: React.FC<{ start: number }> = ({ start }) => {
  const t = useClock(start);
  const k = springIn(t, HOOK.out - 0.1, 120, 16); // first paper object is already arriving under the wipe
  return (
    <>
      <Cam t={t} moves={[[0, 1.0, 540, 860], [HOOK.out + 3, 1.04, 540, 860]]} centerY={800} clipTop={300} clipBottom={1300}>
        <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 160}px)` }}>
          <IconBadge t={t} at={HOOK.out} x={540} y={860} Icon={Lightbulb} size={360} />
        </div>
      </Cam>
      {HEAD_END > 0 ? (
        // rendered by Video.tsx on top of the first paper scene; tune wordY so the head overlaps only the word's lower part
        <FaceHandOff t={t} end={HEAD_END}>
          <FaceTextBehind t={t} from={start} word={HOOK.word} at={HOOK.wordAt} punches={PUNCHES} wordY={285} target={{ x: 540, y: 818 }} />
        </FaceHandOff>
      ) : (
        <HookCard t={t} label={HOOK.label} value={HOOK.value} format={HOOK.format} out={HOOK.out} />
      )}
    </>
  );
};

/** Shared outro: the face clip grows out of the last paper scene, then the animated share/follow overlay (OutroKit). */
export const SignOff: React.FC<{ start: number }> = ({ start }) => {
  const t = useClock(start);
  return (
    <>
      <FaceReveal t={t} from={start} at={start} dur={0.5} box={{ left: 330, top: 520, width: 420, height: 747 }} />
      <OutroShareFollow t={t} at={start} />
    </>
  );
};
