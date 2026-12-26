// Neutral stand-in presenter for the library gallery (no real person, no face features). Rendered once by
// scripts/generators/make_placeholder.mjs into assets/media/placeholder/{face.mp4, face_cut.webm}.
import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";

const Person: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="skin" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stopColor="#E9EEEA" /><stop offset="0.55" stopColor="#BCC8C1" /><stop offset="1" stopColor="#8D9C94" /></linearGradient>
      <linearGradient id="neck" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7F8E86" /><stop offset="1" stopColor="#A7B5AD" /></linearGradient>
      <linearGradient id="top" x1="0.1" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#33564A" /><stop offset="0.5" stopColor="#1B372E" /><stop offset="1" stopColor="#0C1D18" /></linearGradient>
    </defs>
    <path d="M40 1920C40 1420 190 1270 400 1215H620C830 1270 980 1420 980 1920Z" fill="url(#top)" />
    <path d="M405 960H615V1210C615 1290 405 1290 405 1210Z" fill="url(#neck)" />
    <g transform={`rotate(${Math.sin(t * Math.PI * 0.5) * 1.6} 510 1100)`}>
      <ellipse cx={510} cy={740} rx={232} ry={310} fill="url(#skin)" />
      <path d="M270 720C250 500 350 392 520 392C690 392 775 505 750 720C740 610 690 560 600 548C480 532 330 560 270 720Z" fill="#26342E" />
    </g>
  </svg>
);
const Clip: React.FC<{ cut: boolean }> = ({ cut }) => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={cut ? undefined : { background: "radial-gradient(1100px 1200px at 26% 18%, #A9BDB3 0%, #6F857B 45%, #35463F 100%)" }}>
      <Person t={t} />
    </AbsoluteFill>
  );
};
registerRoot(() => (
  <>
    <Composition id="face" component={Clip} defaultProps={{ cut: false }} width={1080} height={1920} fps={30} durationInFrames={120} />
    <Composition id="cut" component={Clip} defaultProps={{ cut: true }} width={1080} height={1920} fps={30} durationInFrames={120} />
  </>
));
