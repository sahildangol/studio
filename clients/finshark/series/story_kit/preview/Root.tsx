// Preview compositions for story-kit (1080×1920, 4 s). Bundle + still from engine/:
//   npx remotion bundle ../clients/finshark/series/story_kit/preview/index.ts --out-dir=<dir>
//   npx remotion still <dir> StoryKit-<id> <out.png> --frame=<n>
import React from "react";
import { Composition, useCurrentFrame } from "remotion";
import { colors, font } from "../../../../../engine/src/theme";
import { FontGate } from "../../../../../engine/src/reusable/FontGate";
import { PaperScene } from "../../../../../engine/src/reusable/SceneShell";
import { AnumanScoreboard, ChecklistCard, GuaranteeCap, OwnershipPie, ScamSmsCard, FamilyUnderRoof, HospitalDoor, IdCardSlot, IncomingCallCard, JewelleryBill, PegChain, QuoteCards, RollingNumber } from "../StoryKit";

const useT = (): number => useCurrentFrame() / 30;

const Frame: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <FontGate>
    <PaperScene>
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 30, color: colors.muted, letterSpacing: 2 }}>
        {label}
      </div>
      {children}
    </PaperScene>
  </FontGate>
);

const P: Record<string, React.FC> = {
  RollingNumber: () => {
    const t = useT();
    return (
      <Frame label="ROLLING NUMBER">
        <RollingNumber t={t} to={4040} at={0.2} sign="−" prefix="Rs " color={colors.negative} />
      </Frame>
    );
  },
  IncomingCallCard: () => {
    const t = useT();
    return (
      <Frame label="INCOMING CALL">
        <IncomingCallCard
          t={t}
          y={900}
          words={[
            { text: "OTP", at: 0.6, xAt: 1.8 },
            { text: "KYC", at: 0.9, xAt: 2.0 },
            { text: "Screen share", at: 1.2, xAt: 2.2 },
          ]}
        />
      </Frame>
    );
  },
  PegChain: () => {
    const t = useT();
    return (
      <Frame label="PEG CHAIN">
        <PegChain t={t} tightenAt={2.4} shrinkAt={2.6} />
      </Frame>
    );
  },
  QuoteCards: () => {
    const t = useT();
    return (
      <Frame label="QUOTE CARDS (dummy values)">
        <QuoteCards t={t} highlightAt={1.2} gap="Rs 600 farak" gapAt={1.8} />
      </Frame>
    );
  },
  JewelleryBill: () => {
    const t = useT();
    return (
      <Frame label="JEWELLERY BILL (dummy values)">
        <JewelleryBill t={t} totalAt={2.4} />
      </Frame>
    );
  },
  FamilyUnderRoof: () => {
    const t = useT();
    return (
      <Frame label="FAMILY UNDER ROOF">
        <FamilyUnderRoof t={t} familyAt={0.8} />
      </Frame>
    );
  },
  IdCardSlot: () => {
    const t = useT();
    return (
      <Frame label="ID CARD SLOT">
        <IdCardSlot t={t} waysAt={[0.8, 1.1, 1.4]} />
      </Frame>
    );
  },
  HospitalDoor: () => {
    const t = useT();
    return (
      <Frame label="HOSPITAL DOOR">
        <HospitalDoor t={t} firstAt={0.8} secondAt={1.4} />
      </Frame>
    );
  },
  AnumanScoreboard: () => {
    const t = useT();
    return (
      <Frame label="ANUMAN SCOREBOARD (dummy values)">
        <AnumanScoreboard t={t} rows={[{ date: "Dec 13", estimate: 251415, actual: 252700, at: 0.2, actualAt: 0.8 }, { date: "Dec 24", estimate: 250000, actual: 251200, at: 0.5, actualAt: 1.4 }]} />
      </Frame>
    );
  },
  OwnershipPie: () => {
    const t = useT();
    return (
      <Frame label="OWNERSHIP PIE">
        <OwnershipPie t={t} from={0.3} to={0.2} shrinkAt={1.0} labelFrom="Bhare: 100%" labelTo="Nabhare: ⅔" />
      </Frame>
    );
  },
  ChecklistCard: () => {
    const t = useT();
    return (
      <Frame label="CHECKLIST CARD">
        <ChecklistCard t={t} rows={[{ text: "Commercial bank", at: 0.3 }, { text: "Bikas bank", at: 0.6 }, { text: "Finance company", at: 0.9 }, { text: "Laghubitta", at: 1.2 }, { text: "Sahakari", at: 1.6, mark: "x" }]} />
      </Frame>
    );
  },
  GuaranteeCap: () => {
    const t = useT();
    return (
      <Frame label="GUARANTEE CAP (5 lakh per institution)">
        <GuaranteeCap t={t} bars={[{ label: "Bank A", amount: 2000000, at: 0.2 }, { label: "Bank B", amount: 400000, at: 0.4 }]} capAt={0.8} shieldAt={1.4} />
      </Frame>
    );
  },
  ScamSmsCard: () => {
    const t = useT();
    return (
      <Frame label="SCAM SMS CARD">
        <ScamSmsCard t={t} y={900} linkAt={0.6} tapAt={1.2} xAt={2.2} />
      </Frame>
    );
  },
};

export const RemotionRoot: React.FC = () => (
  <>
    {Object.entries(P).map(([id, C]) => (
      <Composition key={id} id={`StoryKit-${id}`} component={C} defaultProps={{ stills: [0.7, 3.4] }} durationInFrames={120} fps={30} width={1080} height={1920} />
    ))}
  </>
);
