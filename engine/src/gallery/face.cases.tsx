// Gallery: parts that sit on footage — presenter plates, captions, clips in phones, photos, moods and cuts. The presenter is
// the neutral stand-in from placeholder.tsx, so these can be checked without a recording.
import React from "react";
import type { Case } from "./Root";
import type { Caption } from "../reusable/KaraokeCaption";
import { KaraokeCaption } from "../reusable/KaraokeCaption";
import { ChunkCaptions } from "../reusable/ChunkCaptions";
import { FaceCard, FaceReveal } from "../reusable/FaceCard";
import { FacePlate } from "../reusable/FacePlate";
import { FaceHandOff, FaceTextBehind } from "../reusable/FaceTextBehind";
import { Building } from "../reusable/LookKit";
import { Parallax25D, PhotoScene, ScreenRecording, TextBehind } from "../reusable/MediaKit";
import { SafeZoneGuide } from "../reusable/SafeZoneGuide";
import { PhoneClip, ProfileCard, ReelPhone } from "../reusable/ShowreelKit";
import { WorldMap } from "../reusable/WorldMap";
import { Dip, Flash, glide, MoodGrade, ramp, Whip } from "../reusable/motion";
import { type } from "../reusable/look";
import { ukrainePath } from "../reusable/worldGeometry";
import { colors } from "../theme";

const line = (s: string, at: number): Caption => {
  const words = s.split(" ").map((text, i) => ({ text, start: at + i * 0.32, end: at + (i + 1) * 0.32 }));
  return { start: at, end: words[words.length - 1].end, text: s, words };
};
const CAPS = [line("Tapaiko 10 kitta share", 0.1), line("kahile demat ma aauchha?", 1.6)];
const Bank: React.FC = () => <div style={{ position: "absolute", left: 230, top: 520 }}><Building kind="bank" w={620} /></div>;
const Page: React.FC<{ children?: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", inset: 0, background: colors.paper }}>{children}</div>;
const GOLD = "media/gold_bar/1_bullion_gold_bar";
const HOTEL = "media/soaltee_hotel/1_6af74624_d1fe_4b";

export const FACE_CASES: Case[] = [
  { id: "Captions-Face", stills: [0.6, 2.2], dur: 3.2, bare: true, render: (t) => <><FacePlate t={t} from={0} /><ChunkCaptions captions={CAPS} onFootage palette="inkGreen" fontSize={64} keywords={["demat"]} /></> },
  { id: "Captions-Paper", stills: [0.6, 2.2], dur: 3.2, render: () => <><Bank /><ChunkCaptions captions={CAPS} onFootage={false} palette="inkGreen" fontSize={64} keywords={["demat"]} /></> },
  { id: "Captions-Brand", stills: [0.6], dur: 3.2, bare: true, render: (t) => <><FacePlate t={t} from={0} /><ChunkCaptions captions={CAPS} onFootage strongOnFootage keywords={["demat"]} /></> },
  { id: "Captions-Karaoke", stills: [0.6], dur: 3.2, bare: true, render: (t) => <><FacePlate t={t} from={0} /><KaraokeCaption captions={CAPS} onFootage /></> },
  { id: "FaceTextBehind", stills: [0.5, 1.4], dur: 3, bare: true, render: (t) => <FaceTextBehind t={t} from={0} word="BONUS" at={0.3} track={false} wordY={330} pill="10% bonus" pillY={1330} /> },
  { id: "FaceHandOff", stills: [1.3, 1.45], dur: 2.5, bare: true, render: (t) => <Page><Bank />{t < 1.6 ? <FaceHandOff t={t} end={1.6}><FacePlate t={t} from={0} /></FaceHandOff> : null}</Page> },
  { id: "FaceCard", stills: [0.4, 2.4], dur: 3.5, render: (t) => <FaceCard t={t} from={0} at={0.1} nameAt={1} name="Naam Thar" /> },
  { id: "FaceReveal", stills: [0.5, 0.75, 1.6], dur: 2.5, render: (t) => <><Bank />{t >= 0.2 ? <FaceReveal t={t} from={0} at={0.2} settle={0} /> : null}</> },
  { id: "Clips-Phones", stills: [0.4, 2], dur: 3.5, render: (t) => <><PhoneClip t={t} sceneStart={0} at={0.1} src="face.mp4" x={90} y={360} w={400} label={<div style={type("title", 40)}>PhoneClip</div>} /><ReelPhone t={t} at={0.3} clipDur={4} src="face.mp4" x={590} y={360} w={400} /></> },
  { id: "ScreenRecording", stills: [2], dur: 3.5, render: (t) => <ScreenRecording t={t} src="face.mp4" aspect={1.78} at={0.1} taps={[{ at: 1.9, x: 0.5, y: 0.75 }]} highlights={[{ at: 1, x: 0.2, y: 0.2, w: 0.6, h: 0.35, style: "ring" }]} /> },
  { id: "ProfileCard", stills: [2.4], dur: 3.5, render: (t) => <ProfileCard t={t} at={0.1} avatar={`${GOLD}.jpg`} handle="sample.page" bio="Udaharan profile" y={620} stats={[{ value: 128, fmt: (v) => `${Math.round(v)}`, label: "posts" }, { value: 24.5, fmt: (v) => `${v.toFixed(1)}K`, label: "followers" }, { value: 1.2, fmt: (v) => `${v.toFixed(1)}M`, label: "views" }]} /> },
  { id: "PhotoScene", stills: [2.5], dur: 4, render: (t) => <PhotoScene t={t} src={`${GOLD}.jpg`} aspect={0.6667} dur={4} /> },
  { id: "TextBehind", stills: [2.5], dur: 4, render: (t) => <TextBehind t={t} bg={`${HOTEL}.jpg`} cut={`${HOTEL}_cut.png`} aspect={0.75} dur={4} text="HOTEL" textY={0.15} /> },
  { id: "Parallax25D", stills: [2.5], dur: 4, render: (t) => <Parallax25D t={t} aspect={0.75} dur={4} layers={[{ src: `${HOTEL}.jpg`, depth: 0.3 }, { src: `${HOTEL}_cut.png`, depth: 1 }]} /> },
  { id: "Cuts-WhipDipFlash", stills: [0.9, 1.9, 3.05], dur: 4, bare: true, render: (t) => <Page>{t < 1 || (t >= 2 && t < 3) ? <Bank /> : <FacePlate t={t} from={0} />}<Whip t={t} at={1} /><Dip t={t} at={2} /><Flash t={t} at={3} /></Page> },
  { id: "MoodGrade", stills: [1.5], dur: 3, bare: true, render: (t) => <MoodGrade t={t} from={0.8} to={2.4}><FacePlate t={t} from={0} /></MoodGrade> },
  { id: "SafeZones", stills: [0.5], dur: 1, bare: true, render: (t) => <><FacePlate t={t} from={0} /><SafeZoneGuide /></> },
  { id: "WorldMap", stills: [0.7, 3], dur: 4, render: (t) => (
    <>
      <WorldMap style={{ position: "absolute", left: 80, top: 330 }} nodeP={glide(t, 0.2, 1.2)} highlights={[{ path: ukrainePath, fill: colors.negative, opacity: ramp(t, 0.4) }]} arrows={[{ from: [716, 236], to: [883, 189], kind: "flow" }, { from: [228, 178], to: [528, 130] }]} arrowP={glide(t, 1, 2.2)} labels={[{ text: "Japan", left: "78%", top: "38%" }]} />
    </>) },
];
