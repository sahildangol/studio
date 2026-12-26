import React from "react";
import { Bell, FileText, Landmark, Wallet } from "lucide-react";
import type { Case } from "./Root";
import { type } from "../reusable/look";
import { Building, Bust, CalendarLeaf, CoinFace, CrossOut, DeviceFrame, BrowserFrame, GoldIngot, IconTile, NoteStack, Padlock, StatusMark, Surface, Tag, GlassJar } from "../reusable/LookKit";
import { ramp } from "../reusable/motion";
import { colors } from "../theme";
import { JAR } from "../reusable/BudgetKit";

const At: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => <div style={{ position: "absolute", left: x, top: y }}>{children}</div>;

export const LOOK_CASES: Case[] = [
  {
    id: "LookKit-Basics", stills: [2], render: (t) => (
      <>
        <At x={90} y={260}><Surface w={900} pad={48}><div style={type("title")}>Surface, title 56</div><div style={{ ...type("body"), marginTop: 16 }}>Body 42: Rs 2,51,415 per tola</div><div style={{ ...type("label"), marginTop: 12 }}>Label 30: aaja ko bhau</div></Surface></At>
        <At x={90} y={590}><div style={{ display: "flex", gap: 22, flexWrap: "wrap", width: 900 }}><Tag>Paper</Tag><Tag tone="lime">Released</Tag><Tag tone="deep">Deep</Tag><Tag tone="ink">Ink</Tag><Tag tone="red">Blocked</Tag><Tag tone="gold">Gold</Tag><Tag tone="mute">Mute</Tag><Tag tone="tint" Icon={Bell}>Tint</Tag></div></At>
        <At x={90} y={850}><div style={{ display: "flex", gap: 34 }}><IconTile Icon={Wallet} tone="lime" size={150} /><IconTile Icon={Landmark} tone="deep" size={150} /><IconTile Icon={FileText} size={150} /><IconTile Icon={Bell} tone="gold" size={150} shape="disc" /></div></At>
        <At x={90} y={1070}><div style={{ display: "flex", gap: 50 }}><StatusMark kind="check" size={120} /><StatusMark kind="x" size={120} /><StatusMark kind="alert" size={120} /><StatusMark kind="ask" size={120} /></div></At>
        <At x={90} y={1260}><Surface w={420} h={200}><CrossOut p={ramp(t, 0.5, 0.6)} /></Surface></At>
        <At x={560} y={1260}><Surface w={420} h={200} tone="deep" pad={40}><div style={type("title", 56, "#fff")}>Deep card</div></Surface></At>
      </>
    ),
  },
  {
    id: "LookKit-Money", stills: [1.2], render: (t) => (
      <>
        <At x={90} y={270}><CoinFace d={300} /></At><At x={430} y={270}><CoinFace d={200} glyph="Rs" /></At><At x={680} y={270}><CoinFace d={200} glyph="$" metal="steel" /></At><At x={900} y={290}><CoinFace d={100} /></At>
        <At x={90} y={640}><NoteStack n={4} size={420} /></At><At x={580} y={640}><NoteStack n={2} size={300} tone="deep" glyph="Rs" /></At>
        <At x={90} y={1080}><GoldIngot w={480} label="1 TOLA" shine={(t * 0.5) % 1} /></At>
        <At x={650} y={1040}><Padlock size={170} /></At><At x={850} y={1040}><Padlock size={170} open={1} tone="lime" /></At>
        <At x={650} y={1280}><Padlock size={130} tone="red" /></At><At x={850} y={1280}><Padlock size={130} tone="ink" open={0.5} /></At>
      </>
    ),
  },
  {
    id: "LookKit-Places", stills: [1], render: () => (
      <>
        <At x={80} y={250}><Building w={440} /></At><At x={560} y={250}><Building w={440} kind="gov" tone="lime" /></At>
        <At x={80} y={620}><Building w={620} kind="hospital" /></At><At x={730} y={660}><Bust size={150} /></At><At x={890} y={660}><Bust size={130} tone="paper" /></At><At x={730} y={830}><Bust size={150} tone="deep" /></At><At x={890} y={830}><Bust size={130} tone="red" /></At>
        <At x={90} y={1040}><CalendarLeaf month="MAGH" day={7} size={280} /></At>
        <At x={470} y={1030}><div style={{ position: "relative", width: 240, height: 330 }}><GlassJar w={240} h={330} fill={0.65} tone={JAR.green} /></div></At>
        <At x={780} y={1030}><div style={{ position: "relative", width: 200, height: 280 }}><GlassJar w={200} h={280} fill={0.3} tone={JAR.gold} /></div></At>
      </>
    ),
  },
  {
    id: "LookKit-Frames", stills: [1], render: () => (
      <>
        <At x={90} y={250}><DeviceFrame w={440}><div style={{ padding: "90px 34px", ...type("body", 34) }}>Screen goes here</div></DeviceFrame></At>
        <At x={570} y={330}><BrowserFrame url="nrb.org.np/suchana" style={{ width: 440, height: 560 }}><div style={{ padding: 34, ...type("body", 34) }}>Page goes here</div></BrowserFrame></At>
        <At x={570} y={960}><Surface tone="tint" w={440} h={200} pad={36}><div style={type("title", 48, colors.label)}>Label colour</div></Surface></At>
      </>
    ),
  },
];
