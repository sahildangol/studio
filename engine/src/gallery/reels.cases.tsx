// Gallery: parts taken from finished reels — stage and transitions, explainer layouts, money objects, voice card.
import React from "react";
import { Banknote, BriefcaseBusiness, Coins, CreditCard, FileText, Hash, IdCard, KeyRound, Landmark, ListChecks, PiggyBank, Smartphone, Wallet } from "lucide-react";
import type { Case } from "./Root";
import { CompareTable, LowerThird, MythFact, NumberedSteps, OptionCards, PointTo, SourceTag, StatGrid, Timeline } from "../reusable/ExplainKit";
import { Building, Bust, CoinFace, NoteStack } from "../reusable/LookKit";
import { DigitSlots, DonutSplit, GrowLine, HopTrail, PlainCard, WaitClock, WalletPack } from "../reusable/MoneyKit";
import { WaveCaptions } from "../reusable/ShowreelKit";
import { IrisOpen, PageWipe, PaperRise, PushScene, Stage } from "../reusable/StageKit";
import { glide } from "../reusable/motion";
import { type } from "../reusable/look";
import { colors } from "../theme";

const Footage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(165deg, #6E7D78 0%, #35423D 50%, #18201D 100%)" }}>
    <div style={{ position: "absolute", left: 290, top: 560 }}><Bust size={500} tone="mute" /></div>
    {children}
  </div>
);
const Fill: React.FC<{ children?: React.ReactNode; bg?: string }> = ({ children, bg = colors.paper }) => <div style={{ position: "absolute", inset: 0, background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>;
const V: [string, number][] = [["Tapaiko", 0.5], ["paisa", 0.95], ["surakshit", 1.3], ["chha", 2], ["ki", 2.25], ["chhaina?", 2.5]];

export const REEL_CASES: Case[] = [
  { id: "Stage-Shade", stills: [0.4, 2.6], bare: true, render: (t) => <Stage t={t} shade={glide(t, 1, 2)}><div style={{ position: "absolute", left: 300, top: 560 }}><CoinFace d={480} spin={Math.sin(t) * 0.2} /></div></Stage> },
  { id: "PageWipe", stills: [0.8, 1.0, 2, 3.75], bare: true, render: (t) => <Footage><PageWipe t={t} from={0.6} to={4}><div style={{ position: "absolute", left: 240, top: 640 }}><Building kind="bank" w={600} /></div></PageWipe></Footage> },
  { id: "PaperRise", stills: [0.7, 2, 3.7], bare: true, render: (t) => <Footage><PaperRise t={t} at={0.4} out={3.3} rest={1000}><div style={{ position: "absolute", left: 390, top: 1220 }}><NoteStack n={5} size={300} /></div></PaperRise></Footage> },
  { id: "PushScene", stills: [1.32], bare: true, render: (t) => <Fill><PushScene t={t} out={1}><Fill><Building kind="bank" w={620} /></Fill></PushScene><PushScene t={t} at={1}><Fill><Building kind="gov" w={620} /></Fill></PushScene></Fill> },
  { id: "IrisOpen", stills: [0.8, 1.35, 2.4], bare: true, render: (t) => <Fill><IrisOpen t={t} at={1} box={{ x: 120, y: 420, w: 840, h: 700 }}><Fill bg="linear-gradient(170deg, #FFFFFF, #E9F2E4)"><Building kind="hospital" w={760} /></Fill></IrisOpen></Fill> },
  { id: "NumberedSteps", stills: [0.7, 2.2, 4], render: (t) => <NumberedSteps t={t} doneAt={3.3} steps={[{ label: "Meroshare → My ASBA", Icon: Smartphone, at: 0.1 }, { label: "Apply for Issue", Icon: ListChecks, at: 0.9 }, { label: "Kitta ra CRN", sub: "Kitta 10, CRN 8 anka", Icon: Hash, at: 1.7 }, { label: "Transaction PIN", Icon: KeyRound, at: 2.5 }]} /> },
  { id: "OptionCards", stills: [0.7, 1.75, 4.2], render: (t) => <OptionCards t={t} closeAt={3.6} items={[{ name: "Bachat khata", sub: "Jaba pani nikalna milchha", at: 0.1, body: <Row><PiggyBank size={190} strokeWidth={1.5} color={colors.deep} /></Row> }, { name: "Muddati khata", sub: "Samaya samma lock", at: 1.4, tone: "deep", body: <Row><NoteStack n={5} size={260} /></Row> }, { name: "Share lagani", sub: "Jokhim badhi", at: 2.6, tone: "gold", body: <Row><CoinFace d={240} /></Row> }]} /> },
  { id: "StatGrid", stills: [0.5, 3], render: (t) => <StatGrid t={t} stats={[{ value: 125000, fmt: (v) => `Rs ${Math.round(v).toLocaleString("en-IN")}`, label: "Udaharan bachat", at: 0.1, Icon: Wallet }, { value: 12.4, fmt: (v) => `${v.toFixed(1)}%`, label: "Barsik badhi", at: 0.5, delta: 2.1, tone: "deep", Icon: Landmark }, { value: 48, label: "Mahina", at: 0.9, delta: -6, deltaFmt: (v) => `${Math.abs(v)} mahina` }, { value: 3, fmt: (v) => `${Math.round(v)} jana`, label: "Pariwar", at: 1.2, tone: "lime" }]} /> },
  { id: "CompareTable", stills: [0.5, 3.6], render: (t) => <CompareTable t={t} at={0.05} heads={[{ label: "FD", Icon: Landmark }, { label: "Share", Icon: Coins }]} rows={[{ label: "Jokhim", a: "Kam", b: "Badhi", win: "a", at: 0.6 }, { label: "Paisa nikalna", a: "Samaya pachhi", b: "3 din", win: "b", at: 1.4 }, { label: "Pratifal", a: "Tokiyeko", b: "Ghatbadh", at: 2.2 }]} /> },
  { id: "Timeline", stills: [0.7, 1.7, 3.6], render: (t) => <Timeline t={t} items={[{ when: "Poush 7", what: "Book close", at: 0.2 }, { when: "Poush 15", what: "Issue khulchha", sub: "Bihana 10 baje dekhi", at: 1.2, tone: "lime" }, { when: "Magh 5", what: "Antim din", sub: "Tyaspachhi milenna", at: 2.4, tone: "red" }]} /> },
  { id: "MythFact", stills: [0.7, 1.7, 2.2, 3.6], render: (t) => <MythFact t={t} at={0.05} crossAt={1.1} flipAt={2} myth="Badhi kitta hale IPO parne chance badhi" fact="1 jana lai 1 matra ticket" /> },
  { id: "LowerThird", stills: [0.45, 2, 4.2], bare: true, render: (t) => <Footage><LowerThird t={t} at={0.2} out={4} name="Naam Thar" role="Lagani bisesagya" /><LowerThird t={t} at={0.4} out={4} y={1360} name="Naam Thar" role="Lagani bisesagya" dark /><SourceTag t={t} at={0.6} text="nrb.org.np" y={360} onFootage /></Footage> },
  { id: "PointTo", stills: [0.45, 2.4], render: (t) => <><div style={{ position: "absolute", left: 190, top: 560 }}><Building kind="bank" w={700} /></div><PointTo t={t} at={0.2} x={540} y={680} lx={270} ly={440} label="Bank ko naam" /><PointTo t={t} at={0.9} x={700} y={900} lx={790} ly={1190} label="Yahi herne" tone="lime" /><SourceTag t={t} at={1.2} text="nrb.org.np" /></> },
  { id: "DigitSlots", stills: [0.5, 1.5, 3], bare: true, render: (t) => <Footage><DigitSlots t={t} at={0.1} digits={[{ d: "1", at: 0.9 }, { d: "2", at: 1.2 }, { d: "4", at: 1.5 }, { d: "7", at: 1.8 }]} y={1160} /></Footage> },
  { id: "HopTrail", stills: [0.6, 1.3, 4], render: (t) => <HopTrail t={t} endTone="red" stops={[{ label: "Tapaiko", at: 0.3 }, { label: "Khata 2", at: 1.3 }, { label: "Khata 3", at: 2.2 }, { label: "Nikalyo", at: 3.1, Icon: Banknote }]} /> },
  { id: "WalletPack", stills: [0.5, 2.1, 3, 4.5], render: (t) => <WalletPack t={t} at={0.05} closeAt={2.6} doneAt={3.5} cards={[{ label: "Bima card", sub: "Udaharan", at: 0.6, Icon: CreditCard }, { label: "Nagarikta", at: 1.1, tone: "paper", Icon: IdCard }, { label: "Kagajat copy", at: 1.6, tone: "gold", Icon: FileText }]} /> },
  { id: "WaitClock", stills: [0.6, 1.4, 3.4], render: (t) => <WaitClock t={t} at={0.05} goneAt={1.1} stopAt={4} label="Card banna samaya lagchha" card={<PlainCard label="Rastriya parichaya" sub="Udaharan" Icon={IdCard} w={660} />} /> },
  { id: "GrowLine-Gold", stills: [1.2, 3.6], render: (t) => <GrowLine t={t} from={0.2} to={3} data={[92, 95, 94, 101, 108, 104, 112, 121, 118, 131]} fmt={(v) => `Rs ${Math.round(v)}`} labels={["Baisakh", "Magh"]} /> },
  { id: "GrowLine-Red", stills: [3.6], render: (t) => <GrowLine t={t} from={0.2} to={3} tone="red" data={[131, 126, 128, 117, 112, 115, 104, 98, 100, 91]} fmt={(v) => `Rs ${Math.round(v)}`} labels={["Baisakh", "Magh"]} /> },
  { id: "DonutSplit", stills: [0.7, 3], render: (t) => <DonutSplit t={t} center="Rs 50,000" centerSub="Udaharan talab" slices={[{ value: 50, label: "Kharcha", at: 0.3, tone: "deep" }, { value: 30, label: "Ichchha", at: 1.1, tone: "gold" }, { value: 20, label: "Bachat", at: 1.9, tone: "lime" }]} /> },
  { id: "WaveCaptions", stills: [1.1, 2.3], render: (t) => <WaveCaptions t={t} at={0.05} words={V} end={3.1} title="Voice note" /> },
  { id: "Type-Extra", stills: [1], render: () => (
    <div style={{ position: "absolute", left: 90, top: 260, width: 900, display: "flex", flexDirection: "column", gap: 34 }}>
      <div style={{ ...type("title", 64), fontStyle: "italic", fontWeight: 500 }}>Poppins italic, 500</div>
      <div style={{ ...type("title", 64), fontStyle: "italic" }}>Poppins italic, 800</div>
      <div style={type("deva", 62)}>तपाईंको पैसा कहाँ सुरक्षित छ?</div>
      <div style={{ ...type("deva", 46), fontWeight: 500 }}>बचत खाता, मुद्दती खाता, सेयर लगानी · १२३४५६७८९०</div>
      <div style={type("official", 50)}>नेपाल राष्ट्र बैंकको सूचना अनुसार तत्काल सम्पर्क गर्नुहोला।</div>
      <div style={type("mono", 54)}>1301 0800 0004 8291</div>
      <div style={{ ...type("mono", 46), fontWeight: 500 }}>TXN-0O1lI5S8B</div>
      <div style={type("quote", 100)}>Money grows quietly.</div>
      <div style={{ ...type("quote", 100), fontStyle: "italic" }}>Money grows quietly.</div>
    </div>) },
  { id: "PlainCards", stills: [1], render: () => <div style={{ position: "absolute", left: 210, top: 260, display: "flex", flexDirection: "column", gap: 34 }}>{(["lime", "paper", "deep"] as const).map((x) => <PlainCard key={x} label="Swasthya bima" sub="Udaharan" tone={x} Icon={BriefcaseBusiness} w={620} />)}<div style={type("label", 30)}>PlainCard</div></div> },
];

function Row({ children }: { children: React.ReactNode }): React.ReactElement {
  return <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>;
}
