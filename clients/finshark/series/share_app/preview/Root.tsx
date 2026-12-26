// Preview compositions for share-app-kit: one per export, 1080×1920, 4 s. Render stills from engine/:
//   npx remotion still ../clients/finshark/series/share_app/preview/index.ts <id> <out.png> --frame=<n> [--public-dir=<dir>]
import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame } from "remotion";
import { colors, font } from "../../../../../engine/src/theme";
import { FontGate } from "../../../../../engine/src/reusable/FontGate";
import { PaperScene } from "../../../../../engine/src/reusable/SceneShell";
import {
  ApplicationReportScreen,
  ApplyFormScreen,
  BankCounter,
  BoidBoxes,
  CrnLink,
  DateChip,
  IssueListScreen,
  KittaTicket,
  MyDetailsScreen,
  NumberCards,
  IssueAlertCard,
  PathChips,
  MatchChips,
  FormScreen,
  PhoneShell,
  RatioTiles,
  RupeeLock,
  StatusChip,
} from "../ShareAppKit";
import { BookCloseGate, ShareCertificate } from "../ShareStoryKit";
import { BlueAsbaScreen, BlueMenuScreen, BlueReportScreen } from "../BlueAppKit";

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
  Certificate: () => {
    const t = useT();
    return <Frame label=""><ShareCertificate t={t} at={0.05} premiumAt={1.4} premium="+ Rs 200" total="Kinne mulya Rs 300" totalAt={2.1} lockAt={2.8} /></Frame>;
  },
  BookClose: () => {
    const t = useT();
    return <Frame label=""><BookCloseGate t={t} at={0.05} month="Poush" day={7} inAt={0.9} closeAt={1.7} lateAt={2.2} /></Frame>;
  },
  IssueList: () => {
    const t = useT();
    return (
      <Frame label="ISSUE LIST">
        <PhoneShell t={t} y={1010}>
          <IssueListScreen t={t} highlight={1} highlightAt={0.5} applyAt={1.5} />
        </PhoneShell>
      </Frame>
    );
  },
  ApplyForm: () => {
    const t = useT();
    return (
      <Frame label="APPLY FORM">
        <PhoneShell t={t} y={1010}>
          <ApplyFormScreen t={t} cues={{ bank: 0.2, account: 0.8, crn: 1.4, kitta: 2.0, tick: 2.6, pin: 3.0 }} light="crn" lightAt={2.4} />
        </PhoneShell>
      </Frame>
    );
  },
  ApplicationReport: () => {
    const t = useT();
    return (
      <Frame label="APPLICATION REPORT">
        <PhoneShell t={t} y={1010}>
          <ApplicationReportScreen t={t} status="Not Allotted" remark="Amount Released" statusAt={0.4} slideAt={1.6} remarkAt={2.2} />
        </PhoneShell>
      </Frame>
    );
  },
  ReportZoom: () => {
    const t = useT();
    return (
      <Frame label="APPLICATION REPORT · ZOOM ON REMARK">
        <PhoneShell t={t} y={1010} zoom={[1.08, 200, 340]}>
          <ApplicationReportScreen t={t} status="Not Allotted" remark="Amount Blocked" statusAt={0.2} slideAt={0.8} remarkAt={1.2} />
        </PhoneShell>
      </Frame>
    );
  },
  MyDetails: () => {
    const t = useT();
    return (
      <Frame label="MY DETAILS · BOID">
        <PhoneShell t={t} y={1010}>
          <MyDetailsScreen t={t} boidAt={0.4} litAt={2.0} />
        </PhoneShell>
      </Frame>
    );
  },
  BoidBoxes: () => {
    const t = useT();
    return (
      <Frame label="BOID BOXES">
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <BoidBoxes t={t} at={0.3} box={100} litAt={2.0} />
        </AbsoluteFill>
      </Frame>
    );
  },
  RupeeLock: () => {
    const t = useT();
    return (
      <Frame label="RUPEE LOCK">
        <RupeeLock t={t} x={540} y={900} size={620} at={0} states={[[0.5, "open"], [1.6, "locked"], [2.8, "released"]]} questionAt={0.9} questionOut={1.6} />
      </Frame>
    );
  },
  BankCounter: () => {
    const t = useT();
    return (
      <Frame label="BANK COUNTER">
        <BankCounter t={t} x={540} y={900} size={560} at={0.2} glowAt={1.5} />
      </Frame>
    );
  },
  StatusChip: () => {
    const t = useT();
    return (
      <Frame label="STATUS CHIPS">
        <StatusChip t={t} x={540} y={600} label="Not Allotted" tone="neutral" at={0.1} />
        <StatusChip t={t} x={540} y={820} label="Unverified" tone="warning" at={0.4} pulseAt={0.8} />
        <StatusChip t={t} x={540} y={1040} label="Amount Released" tone="positive" at={0.7} mark="check" markAt={1.2} />
        <StatusChip t={t} x={540} y={1260} label="Amount Blocked" tone="negative" at={1.0} mark="cross" markAt={1.5} />
      </Frame>
    );
  },
  NumberCards: () => {
    const t = useT();
    return (
      <Frame label="NUMBER CARDS">
        <NumberCards t={t} y={900} neqAt={1.8} />
      </Frame>
    );
  },
  CrnLink: () => {
    const t = useT();
    return (
      <Frame label="CRN LINK">
        <CrnLink t={t} fieldAt={0.1} lineAt={0.8} lightAt={2.0} lockAt={2.4} />
      </Frame>
    );
  },
  KittaTicket: () => {
    const t = useT();
    return (
      <Frame label="KITTA TICKET">
        <KittaTicket t={t} at={0.1} growAt={1.0} ticketAt={0.6} />
      </Frame>
    );
  },
  RatioTiles: () => {
    const t = useT();
    return (
      <Frame label="RATIO TILES">
        <RatioTiles t={t} have={100} per={2} at={0.1} newAt={0.9} countAt={1.4} />
      </Frame>
    );
  },
  DateChip: () => {
    const t = useT();
    return (
      <Frame label="DATE CHIP">
        <DateChip t={t} x={540} y={900} month="MAGH" day={7} sub="last din" at={0.2} nudgeAt={1.5} size={380} />
      </Frame>
    );
  },
  IssueAlertCard: () => {
    const t = useT();
    return (
      <Frame label="ISSUE ALERT CARD (dummy values)">
        <IssueAlertCard
          t={t}
          company="Sample Pharma Ltd."
          facts={[
            { label: "Khulne", value: "Poush 17", at: 0.4 },
            { label: "Bhau", value: "Rs 100 / kitta", at: 0.6 },
            { label: "Sarbasadharan", value: "7,29,000 kitta", at: 0.8, lightAt: 1.6 },
            { label: "Min", value: "10 kitta", at: 1.0 },
          ]}
        />
      </Frame>
    );
  },
  PathChips: () => {
    const t = useT();
    return (
      <Frame label="PATH CHIPS">
        <PathChips t={t} y={900} steps={[{ label: "My ASBA", at: 0.2 }, { label: "Application Report", at: 0.6 }, { label: "Remark", at: 1.0 }]} lastLightAt={1.5} />
      </Frame>
    );
  },
  MatchChips: () => {
    const t = useT();
    return (
      <Frame label="MATCH CHIPS">
        <MatchChips t={t} left="Bank A" right="CRN: Bank B" rightMatched="CRN: Bank A" mismatchAt={0.6} matchAt={2.2} />
      </Frame>
    );
  },
  FormScreen: () => {
    const t = useT();
    return (
      <Frame label="FORM SCREEN (generic)">
        <PhoneShell t={t} y={1010}>
          <FormScreen
            t={t}
            header="Online form"
            section="eNID download"
            title="Parichayapatra ko copy"
            fields={[
              { label: "Naam", value: "Sample Name", at: 0.2 },
              { label: "Janma miti", value: "2050-01-01", at: 0.9 },
              { label: "Nagarikta jari miti", value: "2068-05-12", at: 1.5 },
            ]}
            submitAt={2.2}
            result="Digital copy tayar ✓"
            resultAt={2.5}
          />
        </PhoneShell>
      </Frame>
    );
  },
};

const BLUE_SCREENS: Record<string, (t: number) => React.ReactNode> = {
  BlueMenu: (t) => <BlueMenuScreen t={t} activeAt={0.6} />,
  BlueAsba: (t) => <BlueAsbaScreen t={t} company="Sample Hydro Ltd." tabAt={0.4} listAt={0.7} tapAt={3.5} />,
  BlueReport: (t) => <BlueReportScreen t={t} company="Sample Hydro Ltd." statusAt={0.4} slideAt={1.4} remarkAt={2} />,
};
for (const [id, screen] of Object.entries(BLUE_SCREENS))
  P[id] = () => {
    const t = useT();
    return (
      <Frame label="BLUE APP">
        <PhoneShell t={t} y={900} aspect={1.2}>{screen(t)}</PhoneShell>
      </Frame>
    );
  };

export const SHARE_APP_PREVIEWS = Object.keys(P);

export const RemotionRoot: React.FC = () => (
  <>
    {Object.entries(P).map(([id, C]) => (
      <Composition key={id} id={`ShareApp-${id}`} component={C} defaultProps={{ stills: [0.8, 3.7] }} durationInFrames={120} fps={30} width={1080} height={1920} />
    ))}
  </>
);
