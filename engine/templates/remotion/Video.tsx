// Episode composition (voice-only default). Scene starts are REAL word onsets (`reel.py words NNN`).
// Frame 0 = HookCard in the brand's positive colour (Scenes.tsx HOOK); after it, captions are the only words on screen besides the
// small format chip; scenes are objects/icons, real notices or blurred screen recordings (edit-video skill).
// Shared parts: grep src/reusable/registry.json (BudgetKit, PaperKit Cam, motion, FaceCard …).
// Face hook (voice.json "head" + tight "crop"): Scenes.tsx HEAD_END → Hook = FaceTextBehind (word behind the head,
// number pill) drawn on top; the first paper scene starts at HEAD_END - HOOK_OUT under its soft hand-off.
// B&W mood beat: wrap one scene's content in motion MoodGrade (≤ 1 per reel, loss/warning line only).
// Face-footage episode instead: render FacePlate scenes with footage: true (see registry "face-plate").
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { colors } from "../../../../../../engine/src/theme";
import { FontGate } from "../../../../../../engine/src/reusable/FontGate";
import { ChunkCaptions } from "../../../../../../engine/src/reusable/ChunkCaptions";
import { Dip, Whip } from "../../../../../../engine/src/reusable/motion";
import { GoldDust } from "../../../../../../engine/src/reusable/PaperKit";
import { PaperScene } from "../../../../../../engine/src/reusable/SceneShell";
import { PLATFORM_SAFE } from "../../../../../../engine/src/reusable/layout";
import { CAPTIONS } from "../captions";
import manifest from "../manifest.json";
import { FormatChip } from "../../../../../../engine/src/reusable/HookCard";
import { on, HEAD_END, HOOK, HOOK_OUT, Hook, SignOff } from "./Scenes";

const FPS = 30;
const f = (s: number): number => Math.round(s * FPS);
// The shared face sign-off (voice.json tail) starts where the black voice-over plate ends.
const FACE: number = (manifest as { black?: number[][] }).black?.at(-1)?.[1] ?? manifest.duration;
const KEYWORDS: string[] = []; // episode keywords → brand keyword colour in captions

type Scene = { start: number; C: React.FC<{ start: number }>; cut?: "dip" | "whip" };
const LIST: Scene[] = [
  ...(HEAD_END > 0 ? [] : [{ start: 0, C: Hook }]),
  // { start: HEAD_END - HOOK_OUT, C: First },   // face hook: the first paper scene starts under the hand-off
  // { start: on("^Next"), C: Next, cut: "dip" },   // starts = word onsets via on(); dip/whip only between unrelated sections
];
const SCENES = LIST.map((s, i) => ({ ...s, end: LIST[i + 1]?.start ?? FACE }));

const Overlay: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <>
      {t < FACE ? <GoldDust t={t} opacity={0.28} /> : null}
      {SCENES.filter((s) => s.cut).map((s) => (s.cut === "whip" ? <Whip key={s.start} t={t} at={s.start} /> : <Dip key={s.start} t={t} at={s.start} />))}
      <FormatChip t={t} from={HOOK.out + 0.4} to={FACE - 0.3} format={HOOK.format} />
      {/* palette: the brand's keyword colour (default); "ink" while the bright hook card is up. A client look may set its own. */}
      <ChunkCaptions captions={CAPTIONS} onFootage={t < HEAD_END - HOOK_OUT * 0.5 || t >= FACE + 0.3} keywords={KEYWORDS} maxWidth={PLATFORM_SAFE.captionMaxWidth} fontSize={64}
        palette={HEAD_END === 0 && t < HOOK.out + 0.2 ? "ink" : undefined} />
    </>
  );
};

export const Video: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      <PaperScene>
        {SCENES.map(({ start, end, C }) => (
          <Sequence key={start} from={f(start)} durationInFrames={Math.max(1, f(end) - f(start))} layout="none">
            <C start={start} />
          </Sequence>
        ))}
      </PaperScene>
      {HEAD_END > 0 ? (
        <Sequence from={0} durationInFrames={f(HEAD_END)} layout="none">
          <Hook start={0} />
        </Sequence>
      ) : null}
      {FACE < manifest.duration ? (
        <Sequence from={f(FACE)} layout="none">
          <SignOff start={FACE} />
        </Sequence>
      ) : null}
      <Overlay />
    </AbsoluteFill>
  </FontGate>
);
