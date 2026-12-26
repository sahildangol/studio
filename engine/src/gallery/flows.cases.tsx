// Gallery: app flows, diagrams, boards, dials and on-footage hook parts.
import React from "react";
import { Banknote, Building2, Factory, Landmark, ShoppingCart, Users } from "lucide-react";
import type { Case } from "./Root";
import { ApplyIssueScreen, BrowserResultCheck, DetailsScreen, LoginScreen, MenuScreen, PhoneAppFlow, ReportScreen, WalletTxnCard } from "../reusable/AppFlowKit";
import { BalanceScale } from "../reusable/BalanceScale";
import { BilateralConduit } from "../reusable/BilateralConduit";
import { ClockDial } from "../reusable/ClockDial";
import { ConvergenceDiagram } from "../reusable/ConvergenceDiagram";
import { HookDivergenceSplit, HookHeadroomLockup, HookMetricCard, HookQuestionPulseBadge } from "../reusable/HookDualityCard";
import { KineticHeadline } from "../reusable/KineticHeadline";
import { LockedDossierCard } from "../reusable/LockedDossierCard";
import { Building, CoinFace, GoldIngot, NoteStack, Tag } from "../reusable/LookKit";
import { OrderBalanceBoard } from "../reusable/OrderBalanceBoard";
import { PeopleGrid } from "../reusable/PeopleGrid";
import { PulseRings } from "../reusable/PulseRings";
import { RewindDial } from "../reusable/RewindDial";
import { ContactPill, StepRail, WipeCompare } from "../reusable/ShowreelKit";
import { glide, keyframes, ramp } from "../reusable/motion";
import { colors } from "../theme";

const Dark: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg, #5B6A66 0%, #2C3733 55%, #18201D 100%)" }}>{children}</div>
);
const phone = (t: number, screen: string, node: React.ReactNode, steps: React.ComponentProps<typeof PhoneAppFlow>["steps"]): React.ReactNode => <PhoneAppFlow t={t} at={0.05} x={140} y={240} screens={{ [screen]: node }} steps={steps} />;

export const FLOW_CASES: Case[] = [
  { id: "AppFlow-Login", stills: [0.9, 3], render: (t) => phone(t, "login", <LoginScreen t={t} username="" password="" submitAt={2.4} />, [
    { at: 0, screen: "login", type: { field: "username", text: "investor.0142", at: 0.3, dur: 0.8 } }, { at: 1.4, screen: "login", type: { field: "password", text: "••••••••", at: 1.45, dur: 0.6 } }, { at: 2.3, screen: "login", tap: { x: 0.5, y: 0.72, at: 2.4 } }]) },
  { id: "AppFlow-Menu", stills: [0.5, 1.25, 2.05], render: (t) => <PhoneAppFlow t={t} x={140} y={240} screens={{ menu: <MenuScreen t={t} at={0.1} activeIndex={2} activeAt={1.2} />, report: <ReportScreen t={t} pulseIndex={0} pulseAt={2.8} /> }} steps={[{ at: 0, screen: "menu" }, { at: 1.1, screen: "menu", tap: { x: 0.5, y: 0.62, at: 1.2 } }, { at: 1.9, screen: "report" }]} /> },
  { id: "AppFlow-Details", stills: [1, 2.6], render: (t) => phone(t, "details", <DetailsScreen t={t} prefixAt={0.6} dpAt={1.3} clientAt={2} />, [{ at: 0, screen: "details" }]) },
  { id: "AppFlow-Apply", stills: [1, 3], render: (t) => phone(t, "apply", <ApplyIssueScreen t={t} kitta="" crn="" applyAt={2.2} />, [
    { at: 0, screen: "apply", type: { field: "kitta", text: "10", at: 0.4, dur: 0.3 } }, { at: 0.9, screen: "apply", type: { field: "crn", text: "CRN-0048291", at: 0.95, dur: 0.8 } }, { at: 2.1, screen: "apply", tap: { x: 0.75, y: 0.86, at: 2.2 } }]) },
  { id: "AppFlow-Report", stills: [1.5, 2.8], render: (t) => phone(t, "report", <ReportScreen t={t} pulseIndex={0} pulseAt={1.3} />, [{ at: 0, screen: "report" }, { at: 2, screen: "report", zoom: { x: 0.7, y: 0.25, scale: 1.4 } }]) },
  { id: "AppFlow-Browser", stills: [0.65, 1.6, 3.2], render: (t) => <BrowserResultCheck t={t} at={0} x={90} y={340} selectAt={0.8} typeAt={1.2} typeDur={0.8} resultAt={2.4} resultText="Allotted" resultSub="10 kitta" resultBadge="Aaja" /> },
  { id: "AppFlow-Wallet", stills: [0.3, 2.5], render: (t) => (<><WalletTxnCard t={t} at={0.05} x={90} y={300} width={900} amountAt={0.8} txnIdAt={1.3} timeAt={1.8} /><WalletTxnCard t={t} x={160} y={960} title="Payment Receipt" statusLabel="Debited" txnId="TXN-••••••••" time="•• : •• · •• Dec" amount="Rs ••,•••" reference="Udaharan" width={760} /></>) },
  { id: "BalanceScale", stills: [0.4, 2.6], render: (t) => (
    <BalanceScale tilt={keyframes(t, [[0, 0], [0.5, 0], [1.4, 9], [1.8, 7]])} left={{ item: <NoteStack n={2} size={190} />, label: "Rs 1,00,000", foot: <Tag tone="mute" size={32} lift={0}>Paisa</Tag> }} right={{ item: <GoldIngot w={220} />, label: "1 tola sun", foot: <Tag tone="gold" size={32} lift={0}>Dami</Tag> }} />) },
  { id: "OrderBalance", stills: [1, 3], render: (t) => <div style={{ position: "absolute", left: 70, top: 380 }}><OrderBalanceBoard time={t} buy={{ label: "Buy", count: 3, at: 0.2 }} sell={{ label: "Sell", count: 3, at: 0.6 }} balancedAt={1.5} resultLabel="Rs 524 ma milyo" caption="Kinne = bechne" /></div> },
  { id: "BilateralConduit", stills: [0.4, 1.6, 3], render: (t) => <div style={{ position: "absolute", left: 70, top: 560 }}><BilateralConduit time={t} progress={glide(t, 0.9, 2.3)} left={{ label: "Bank A", icon: <Landmark size={120} strokeWidth={1.8} color={colors.deep} /> }} right={{ label: "Bank B", icon: <Building2 size={120} strokeWidth={1.8} color={colors.deep} /> }} channelLabel="OTC" caption="Seedha karobar" /></div> },
  { id: "Convergence", stills: [0.7, 3], render: (t) => (
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 1300 }}>
      <ConvergenceDiagram time={t} hub={{ x: 540, y: 700, at: 1.8, caption: "Bhau", icon: <CoinFace d={120} /> }} nodes={[
        { id: "a", label: "Demand", at: 0.1, x: 200, y: 330, icon: <ShoppingCart size={76} color={colors.deep} /> }, { id: "b", label: "Supply", at: 0.4, x: 880, y: 330, icon: <Factory size={76} color={colors.deep} /> },
        { id: "c", label: "Byaj dar", at: 0.7, x: 200, y: 1040, icon: <Banknote size={76} color={colors.deep} /> }, { id: "d", label: "Lagani karta", at: 1, x: 880, y: 1040, icon: <Users size={76} color={colors.deep} /> }]} />
    </div>) },
  { id: "ClockDial", stills: [0.4, 2], render: (t) => <div style={{ position: "absolute", left: 0, right: 0, top: 520 }}><ClockDial time={t} at={0.1} clocks={[{ hour: 11, minute: 0, label: "11:00 AM" }, { hour: 15, minute: 0, label: "3:00 PM" }]} caption="NEPSE khulne samaya" /></div> },
  { id: "PeopleGrid", stills: [0.4, 2.6], render: (t) => <div style={{ position: "absolute", left: 0, right: 0, top: 300 }}><PeopleGrid t={t} at={0.05} markAt={1.2} size={136} label="4 ma 1" sub="Udaharan" /></div> },
  { id: "LockedDossier", stills: [0.5, 3], render: (t) => <div style={{ position: "absolute", left: 90, top: 520 }}><LockedDossierCard title="3 step formula" subtitle="Antya ma dekhaunchhu" statusTag={t > 2 ? "Khulyo" : "Locked"} open={glide(t, 1.8, 2.5)} pulse={0.5 + 0.5 * Math.sin(t * 3)} factors={[{ label: "Bachat", sub: "20%" }, { label: "Jokhim", sub: "SIP" }, { label: "Samaya", sub: "5 barsa" }]} /></div> },
  { id: "Rewind-Pulse", stills: [0.8, 2.6], render: (t) => (<><RewindDial t={t} from={0.2} to={2.2} cx={540} cy={640} p={1} /><PulseRings t={t} x={540} y={1320} from={0} period={1.4} reach={190} color={colors.captionGreenOnPaper} strength={1} /><div style={{ position: "absolute", left: 480, top: 1260 }}><CoinFace d={120} /></div></>) },
  { id: "KineticHeadline", stills: [0.7, 2.5], render: (t) => (<><KineticHeadline t={t} top={420} size={130} words={[{ text: "Sun", at: 0.1 }, { text: "kina", at: 0.3, kind: "soft" }, { text: "MAHANGO", at: 0.5, kind: "key" }, { text: "bhayo?", at: 0.9 }]} /><KineticHeadline t={t} top={900} size={110} calm words={[{ text: "+12%", at: 1, kind: "green" }, { text: "ki", at: 1.2, kind: "soft" }, { text: "−8%", at: 1.4, kind: "red" }]} /></>) },
  { id: "HookDuality", stills: [2], bare: true, render: (t) => (<Dark><HookHeadroomLockup seriesTitle="Sun ko bhau" episodeTag="Bhag 2" /><KineticHeadline t={t} top={320} size={110} video words={[{ text: "Yo", at: 0, kind: "soft" }, { text: "GALTI", at: 0.1, kind: "key" }, { text: "nagara", at: 0.3, kind: "white" }]} />
    <div style={{ position: "absolute", left: 90, top: 640 }}><HookMetricCard type="negative" label="1 mahina ma" metric="−18%" /></div><div style={{ position: "absolute", right: 110, top: 670 }}><HookQuestionPulseBadge pulse={0.6} /></div>
    <HookDivergenceSplit leftLabel="Hatar garda" leftMetric="−18%" rightLabel="Parkhida" rightMetric="+25%" style={{ position: "absolute", left: 90, right: 90, top: 960 }} /></Dark>) },
  { id: "Showreel", stills: [0.6, 2.6], render: (t) => (<><StepRail t={t} top={260} steps={["Research", "Script", "Edit", "Post"]} cues={[0.2, 1.2, 2.2, 6]} /><Building kind="bank" w={420} style={{ position: "absolute", left: 330, top: 520 }} /><ContactPill t={t} at={0.4} label="DM garnuhos" value="Free guide" y={980} /><ContactPill t={t} at={0.6} label="Comment ma" value="BIMA lekhnuhos" y={1180} dark /></>) },
  { id: "WipeCompare", stills: [1.5], bare: true, render: (t) => <WipeCompare t={t} show={0.1} pos={[[0, 0.2], [1.5, 0.52], [4, 0.6]]} before={<Dark>{null}</Dark>} after={<div style={{ position: "absolute", inset: 0, background: `linear-gradient(170deg, #FFFFFF, ${colors.paper})`, opacity: ramp(t, 0, 0.1) }} />} /> },
];
