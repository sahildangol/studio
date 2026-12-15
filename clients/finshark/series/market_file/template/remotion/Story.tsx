// Market File — STORY scene: the day's big news, written fresh each episode (the one scene that is
// not a kit scene). Build it as ONE continuous object story (see video_017 Insurance: shield →
// certificate → court → ordinance → MAHANGO), reusing src/reusable + the kit's Label/Soft/Rise/MF.
// This placeholder compiles and shows a headline so the template renders before you write it.
import React from "react";
import { PaperScene } from "../../../../../../engine/src/reusable/SceneShell";
import { KineticHeadline } from "../../../../../../engine/src/reusable/KineticHeadline";
import { useClock } from "../../../../../../engine/src/reusable/PaperKit";
import { Rise, Soft } from "../../../../series/market_file";

export const Story: React.FC<{ start: number }> = ({ start }) => {
  const t = useClock(start);
  return (
    <PaperScene>
      <KineticHeadline
        t={t}
        top={560}
        size={118}
        calm
        words={[
          { text: "aaja ko", at: start + 0.17, kind: "soft" },
          { text: "THULO", at: start + 1.02, kind: "key" },
          { text: "KHABAR", at: start + 1.29, kind: "ink" },
        ]}
      />
      <Rise t={t} at={start + 2} style={{ left: 0, right: 0, top: 900, display: "flex", justifyContent: "center" }}>
        <Soft size={48}>story scene — write Story.tsx</Soft>
      </Rise>
    </PaperScene>
  );
};
