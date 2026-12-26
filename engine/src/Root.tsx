import React from "react";
import { Composition } from "remotion";
import { EnginePreview } from "./Preview";

// Component previews live in src/gallery (scripts/library.py renders them with a client's tokens).
export const RemotionRoot: React.FC = () => (
  <Composition id="GoldLibrary" component={EnginePreview} durationInFrames={180} fps={30} width={1080} height={1920} />
);
