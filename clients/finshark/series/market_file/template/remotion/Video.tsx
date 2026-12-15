// Market File episode composition (series template — usually untouched). Data + cues live in
// episode.tsx, the news scene in Story.tsx. Voice-only, lead-trimmed by `reel.py vo`: times are real
// word onsets on an identity timeline. All paper graphics; captions sit in the safe band.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { colors } from "../../../../../../engine/src/theme";
import { FontGate } from "../../../../../../engine/src/reusable/FontGate";
import { ChunkCaptions } from "../../../../../../engine/src/reusable/ChunkCaptions";
import { Dip, Whip } from "../../../../../../engine/src/reusable/motion";
import { GoldDust, useClock } from "../../../../../../engine/src/reusable/PaperKit";
import { PLATFORM_SAFE } from "../../../../../../engine/src/reusable/layout";
import { CandleHook, ImpactSplit, MarketRail, RateStep, RecapOutro, SectorStrip, WeekBoard } from "../../../../series/market_file";
import { CAPTIONS } from "../captions";
import manifest from "../manifest.json";
import { EP } from "./episode";
import { Story } from "./Story";

const FPS = 30;
const f = (s: number): number => Math.round(s * FPS);
type C = React.FC<{ start: number }>;

const Candle: C = ({ start }) => <CandleHook t={useClock(start)} {...EP.candle} />;
const Sectors: C = ({ start }) => <SectorStrip t={useClock(start)} at={start} {...EP.sectors} />;
const Week: C = ({ start }) => {
  const t = useClock(start);
  return <WeekBoard t={t} at={start} {...EP.week(t)} />;
};
const Rate: C = ({ start }) => <RateStep t={useClock(start)} at={start} {...EP.rate} />;
const Impact: C = ({ start }) => <ImpactSplit t={useClock(start)} at={start} {...EP.impact} />;
const Outro: C = ({ start }) => <RecapOutro t={useClock(start)} {...EP.outro} />;

const S = EP.starts;
const LIST = (
  [
    { start: S.candle, C: Candle },
    { start: S.sectors, C: Sectors, whip: true },
    { start: S.week, C: Week },
    { start: S.story, C: Story, whip: true },
    { start: S.rate, C: Rate, whip: true },
    { start: S.impact, C: Impact },
    { start: S.outro, C: Outro, whip: true },
  ] as { start: number | null; C: C; whip?: boolean }[]
).filter((s): s is { start: number; C: C; whip?: boolean } => s.start !== null);
const SCENES = LIST.map((s, i) => ({ ...s, end: LIST[i + 1]?.start ?? manifest.duration }));

const Overlay: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <>
      <GoldDust t={t} opacity={0.32} />
      <MarketRail t={t} {...EP.rail} />
      {SCENES.slice(1).map((s) => (s.whip ? <Whip key={s.start} t={t} at={s.start} /> : <Dip key={s.start} t={t} at={s.start} />))}
      <ChunkCaptions captions={CAPTIONS} onFootage={false} keywords={EP.keywords} maxWidth={PLATFORM_SAFE.captionMaxWidth} fontSize={58} />
    </>
  );
};

export const Video: React.FC = () => (
  <FontGate>
    <AbsoluteFill style={{ backgroundColor: colors.paper }}>
      {SCENES.map(({ start, end, C }) => (
        <Sequence key={start} from={f(start)} durationInFrames={Math.max(1, f(end) - f(start))} layout="none">
          <C start={start} />
        </Sequence>
      ))}
      <Overlay />
    </AbsoluteFill>
  </FontGate>
);
