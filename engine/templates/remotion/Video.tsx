// Episode composition. Scene times are REAL word onsets from `reel.py words --client <id> --job <job> <regex>`.
// Shared building blocks (import by path, never copy):
//   FacePlate, PaperScene/TopRail (SceneShell), KineticHeadline, ChunkCaptions, BrandLogo,
//   motion (ramp/glide/springIn/keyframes/linearKeys/FocalCamera/Whip/Dip/Stamp/Arrow),
//   LiveCandleStage, EquationBar, TickerTable, WorldMap … → search src/reusable/registry.json.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { colors } from "../../../../../../engine/src/theme";
import { BrandLogo } from "../../../../../../engine/src/reusable/BrandLogo";
import { FontGate } from "../../../../../../engine/src/reusable/FontGate";
import { ChunkCaptions } from "../../../../../../engine/src/reusable/ChunkCaptions";
import { FacePlate } from "../../../../../../engine/src/reusable/FacePlate";
import { Dip } from "../../../../../../engine/src/reusable/motion";
import { CAPTIONS } from "../captions";

const FPS = 30;
const f = (s: number): number => Math.round(s * FPS);
const KEYWORDS = ["market", "price"]; // episode keywords → brand accent captions

/** Scene clock: real seconds. */
const useT = (start: number): number => start + useCurrentFrame() / FPS;

const Face: React.FC<{ start: number }> = ({ start }) => {
  const t = useT(start);
  return <FacePlate t={t} from={start} zoom={[[start, 1.06], [start + 2, 1.04]]} />;
};

type Scene = { start: number; end: number; footage: boolean; C: React.FC<{ start: number }> };
const SCENES: Scene[] = [
  { start: 0, end: 5, footage: true, C: Face },
];
const CUTS = SCENES.slice(1).map((s) => s.start);

const Overlay: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const footage = SCENES.find((s) => t >= s.start && t < s.end)?.footage ?? true;
  return (
    <>
      {CUTS.map((at) => (
        <Dip key={at} t={t} at={at} />
      ))}
      <BrandLogo onFootage={footage} />
      <ChunkCaptions captions={CAPTIONS} onFootage={footage} keywords={KEYWORDS} />
    </>
  );
};

export const Video: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      {SCENES.map(({ start, end, C }) => (
        <Sequence key={start} from={f(start)} durationInFrames={f(end) - f(start)} layout="none">
          <C start={start} />
        </Sequence>
      ))}
      <Overlay />
    </AbsoluteFill>
  </FontGate>
);
