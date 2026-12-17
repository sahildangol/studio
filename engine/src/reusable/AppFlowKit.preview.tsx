import React from "react";
import { colors, font, fontHeading } from "../theme";
import { FontGate } from "./FontGate";
import { useClock } from "./PaperKit";
import { PaperScene, TopRail } from "./SceneShell";
import {
  ApplyIssueScreen,
  BrowserResultCheck,
  DetailsScreen,
  LoginScreen,
  MenuScreen,
  PhoneAppFlow,
  ReportScreen,
  WalletTxnCard,
} from "./AppFlowKit";

const PreviewFrame: React.FC<{ section: string; captionHint: string; children: React.ReactNode }> = ({
  section,
  captionHint,
  children,
}) => (
  <FontGate>
    <PaperScene>
      <TopRail section={section} label="APP FLOW KIT" />
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 255,
          bottom: 630,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          bottom: 480,
          textAlign: "center",
          fontFamily: fontHeading,
          fontSize: 38,
          fontWeight: 800,
          letterSpacing: -0.8,
          color: colors.ink,
        }}
      >
        <span style={{ fontFamily: font, color: colors.muted, fontSize: 22, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", display: "block", marginBottom: 6 }}>
          SIMPLIFIED ILLUSTRATED FLOW
        </span>
        {captionHint}
      </div>
    </PaperScene>
  </FontGate>
);

export const AppFlowLoginPreview: React.FC = () => {
  const t = useClock(0);
  return (
    <PreviewFrame section="01 · LOGIN" captionHint="DP select, username & masked PIN">
      <PhoneAppFlow
        t={t}
        width={500}
        height={870}
        screens={{
          login: <LoginScreen t={t} dpName="Alpha Capital (10400)" username="" password="" />,
        }}
        steps={[
          { at: 0, screen: "login", type: { field: "username", text: "investor.0142", at: 0.08, dur: 0.62 } },
          { at: 0.78, screen: "login", type: { field: "password", text: "••••••••", at: 0.85, dur: 0.75 } },
        ]}
      />
    </PreviewFrame>
  );
};

export const AppFlowMenuPreview: React.FC = () => {
  const t = useClock(0);
  return (
    <PreviewFrame section="02 · MENU" captionHint="Menu choices with tap highlight">
      <PhoneAppFlow
        t={t}
        width={500}
        height={870}
        screens={{
          menu: <MenuScreen t={t} activeIndex={3} activeAt={0.95} />,
        }}
        steps={[
          { at: 0, screen: "menu" },
          { at: 1.0, screen: "menu", tap: { x: 0.5, y: 0.59, at: 1.25 } },
        ]}
      />
    </PreviewFrame>
  );
};

export const AppFlowDetailsPreview: React.FC = () => {
  const t = useClock(0);
  return (
    <PreviewFrame section="03 · DETAILS" captionHint="Blurred holder name + 16-digit groups">
      <PhoneAppFlow
        t={t}
        width={500}
        height={870}
        screens={{
          details: (
            <DetailsScreen
              t={t}
              prefix="130"
              dpCode="10400"
              clientId="00123456"
              prefixAt={0.25}
              dpAt={0.75}
              clientAt={1.25}
            />
          ),
        }}
        steps={[{ at: 0, screen: "details" }]}
      />
    </PreviewFrame>
  );
};

export const AppFlowApplyPreview: React.FC = () => {
  const t = useClock(0);
  return (
    <PreviewFrame section="04 · APPLY" captionHint="Issue selection, CRN, kitta & Apply">
      <PhoneAppFlow
        t={t}
        width={500}
        height={870}
        screens={{
          apply: (
            <ApplyIssueScreen
              t={t}
              kitta=""
              bank="Sample Commercial Bank"
              crn=""
              pin="••••"
              applyAt={1.32}
            />
          ),
        }}
        steps={[
          { at: 0, screen: "apply", type: { field: "kitta", text: "10", at: 0.08, dur: 0.35 } },
          { at: 0.52, screen: "apply", type: { field: "crn", text: "CRN-0048291", at: 0.56, dur: 0.55 } },
          { at: 1.25, screen: "apply", tap: { x: 0.5, y: 0.7, at: 1.32 } },
        ]}
      />
    </PreviewFrame>
  );
};

export const AppFlowReportPreview: React.FC = () => {
  const t = useClock(0);
  return (
    <PreviewFrame section="05 · REPORT" captionHint="Allotted, Not Allotted & Rejected chips">
      <PhoneAppFlow
        t={t}
        width={500}
        height={870}
        screens={{
          report: <ReportScreen t={t} pulseIndex={0} pulseAt={1.25} />,
        }}
        steps={[{ at: 0, screen: "report" }]}
      />
    </PreviewFrame>
  );
};

export const AppFlowBrowserPreview: React.FC = () => {
  const t = useClock(0);
  return (
    <PreviewFrame section="06 · BROWSER" captionHint="Company pick, 16-digit entry & result">
      <BrowserResultCheck
        t={t}
        url="results.example.portal/ipo"
        company="Sample Hydro Co. Ltd."
        accountNumber="1301040000123456"
        selectAt={0.2}
        typeAt={0.45}
        typeDur={0.55}
        resultAt={1.08}
        resultText="Allotted"
        resultSub="10 units credited to your account"
        resultBadge="10 units"
        width={860}
      />
    </PreviewFrame>
  );
};

export const AppFlowWalletPreview: React.FC = () => {
  const t = useClock(0);
  return (
    <PreviewFrame section="07 · RECEIPT" captionHint="Transaction ID, time & amount highlights">
      <WalletTxnCard
        t={t}
        title="Payment Receipt"
        reference="Share Issue Application"
        txnId="TXN-84920174"
        time="10:42 AM · 17 Dec"
        amount="Rs 1,000.00"
        amountAt={0.35}
        txnIdAt={0.8}
        timeAt={1.2}
        width={780}
      />
    </PreviewFrame>
  );
};

export const APP_FLOW_PREVIEWS: { id: string; component: React.FC }[] = [
  { id: "AppFlow-Login", component: AppFlowLoginPreview },
  { id: "AppFlow-Menu", component: AppFlowMenuPreview },
  { id: "AppFlow-Details", component: AppFlowDetailsPreview },
  { id: "AppFlow-Apply", component: AppFlowApplyPreview },
  { id: "AppFlow-Report", component: AppFlowReportPreview },
  { id: "AppFlow-Browser", component: AppFlowBrowserPreview },
  { id: "AppFlow-Wallet", component: AppFlowWalletPreview },
];
