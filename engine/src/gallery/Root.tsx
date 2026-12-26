// Library gallery: one composition per shared component, rendered with a client's real tokens by scripts/library.py.
// Id = "<Kit>-<Part>"; add a case here for every new shared part. `stills` = the seconds worth looking at.
import React from "react";
import { Composition, useCurrentFrame } from "remotion";
import { FontGate } from "../reusable/FontGate";
import { PaperScene } from "../reusable/SceneShell";
import { brand } from "../theme";
import { CHART_CASES } from "./charts.cases";
import { CORE_CASES } from "./core.cases";
import { FACE_CASES } from "./face.cases";
import { FLOW_CASES } from "./flows.cases";
import { LOOK_CASES } from "./look.cases";
import { REEL_CASES } from "./reels.cases";

export type Case = { id: string; stills: number[]; dur?: number; render: (t: number) => React.ReactNode; bare?: boolean };

const CASES: Case[] = [...LOOK_CASES, ...CORE_CASES, ...CHART_CASES, ...FLOW_CASES, ...REEL_CASES, ...FACE_CASES];

const make = (c: Case): React.FC => {
  const View: React.FC = () => {
    const t = useCurrentFrame() / 30;
    return <FontGate>{c.bare ? c.render(t) : <PaperScene>{c.render(t)}</PaperScene>}</FontGate>;
  };
  return View;
};

const VIEWS = CASES.map((c) => ({ c, View: make(c) }));

export const Gallery: React.FC = () => (
  <>
    {VIEWS.map(({ c, View }) => (
      <Composition key={c.id} id={c.id} component={View} durationInFrames={Math.round((c.dur ?? 5) * 30)} fps={30} width={1080} height={1920} defaultProps={{ stills: c.stills, client: brand.name }} />
    ))}
  </>
);
