import React from "react";
import { Composition } from "remotion";
import { EnginePreview } from "./Preview";
import { APP_FLOW_PREVIEWS } from "./reusable/AppFlowKit.preview";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="GoldLibrary"
      component={EnginePreview}
      durationInFrames={180}
      fps={30}
      width={1080}
      height={1920}
    />
    {APP_FLOW_PREVIEWS.map((preset) => (
      <Composition
        key={preset.id}
        id={preset.id}
        component={preset.component}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
      />
    ))}
  </>
);
