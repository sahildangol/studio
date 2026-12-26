// Gallery: the most used shared kits (paper, budget, share, hook, face, media).
import React from "react";
import { BadgeCheck, FileText, Landmark, Shield, TrendingUp, Wallet } from "lucide-react";
import type { Case } from "./Root";
import { CoinFlight, Gear, IconBadge, JAR, MoneyJar, PhoneBalance, StrikeX, TearCalendar } from "../reusable/BudgetKit";
import { ChestCard, CommentPrompt, FollowButton } from "../reusable/FaceOverlays";
import { FormatChip, HookCard } from "../reusable/HookCard";
import { LogoCollage } from "../reusable/LogoCollage";
import { LogoOrb, RisingBlocks } from "../reusable/LogoOrb";
import { ScreenshotZoom } from "../reusable/MediaKit";
import { Arrow, ramp, Stamp } from "../reusable/motion";
import { Card, Chip, Eyebrow, GoldDust, HArrow, Meter, Pop } from "../reusable/PaperKit";
import { PhoneDial } from "../reusable/PhoneDial";
import { SceneHead, TopRail } from "../reusable/SceneShell";
import { Hopper, Person, ShareGrid } from "../reusable/ShareKit";
import { type } from "../reusable/look";
import { colors } from "../theme";

const Dark: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg, #5B6A66 0%, #2C3733 55%, #18201D 100%)" }}>{children}</div>
);

export const CORE_CASES: Case[] = [
  {
    id: "PaperKit", stills: [0.35, 2.5], render: (t) => (
      <>
        <GoldDust t={t} />
        <Card t={t} at={0.1} x={90} y={280} w={900} style={{ padding: 48 }}><Eyebrow>Karobar rakam</Eyebrow><div style={type("number", 110)}>Rs 2,51,415</div></Card>
        <Card t={t} at={0.3} x={90} y={600} w={430} h={220} accent={colors.positive} style={{ padding: 40 }}><Eyebrow color={colors.ink}>Accent card</Eyebrow></Card>
        <div style={{ position: "absolute", left: 560, top: 640 }}><Pop t={t} at={0.4} size={130} color={colors.captionGreenOnPaper}>+12%</Pop></div>
        <div style={{ position: "absolute", left: 90, top: 880, display: "flex", gap: 24 }}><Chip t={t} at={0.5}>Paper chip</Chip><Chip t={t} at={0.6} fill={colors.positive}>Lime chip</Chip><Chip t={t} at={0.7} fill={colors.negative} color="#fff">Red</Chip></div>
        <HArrow x={90} y={1030} w={420} p={ramp(t, 0.8, 0.5)} />
        <div style={{ position: "absolute", left: 560, top: 1010 }}><Meter value={0.72} p={ramp(t, 0.8, 0.7)} color={colors.positive} label="Bharera" tag="72%" /></div>
        <Stamp t={t} at={0.9} text="REJECTED" color={colors.negative} x={300} y={1230} size={76} />
        <Stamp t={t} at={1} text="PAID" color={colors.captionGreenOnPaper} x={780} y={1230} size={76} fill rotate={5} />
        <Arrow x={540} y1={1420} y2={1160} color={colors.captionGreenOnPaper} progress={ramp(t, 1, 0.5)} />
      </>
    ),
  },
  {
    id: "SceneShell", stills: [2], render: () => (<><TopRail section="Sun ko bhau" /><SceneHead eyebrow="Aaja" title="Sun ko bhau kina badhyo?" p={1} /></>),
  },
  {
    id: "BudgetKit-Jars", stills: [0.4, 2.5], render: (t) => (
      <>
        <MoneyJar x={230} y={760} fill={ramp(t, 0.2, 1) * 0.8} amount="15,000" amountP={ramp(t, 0.4, 0.3)} t={t} />
        <MoneyJar x={540} y={760} fill={0.5} tone={JAR.gold} lock={ramp(t, 0.3, 0.8)} amount="9,000" amountP={1} t={t} />
        <MoneyJar x={850} y={760} fill={0.3} tone={JAR.red} leak={1} glow={0.6} t={t} />
        <MoneyJar x={230} y={1250} w={180} h={240} fill={1} tone={JAR.deep} t={t} />
        <TearCalendar x={400} y={980} day={25} month="MANGSIR" /><TearCalendar x={740} y={980} size={200} day={7} flip={0.5} ring={0.4} />
        <CoinFlight t={t} at={2.2} dur={0.8} x0={230} y0={1400} x1={850} y1={1400} />
        <Gear x={780} y={1330} r={90} angle={t * 40} /><Gear x={905} y={1250} r={56} angle={-t * 64} fill="#8C978F" />
      </>
    ),
  },
  {
    id: "BudgetKit-Phone", stills: [0.3, 2.5], render: (t) => (
      <>
        <PhoneBalance x={300} y={720} value={125400} />
        <PhoneBalance x={780} y={720} value={0} alarm={1} blur={0} />
        <IconBadge t={t} at={0.2} x={200} y={1290} Icon={Wallet} /><IconBadge t={t} at={0.3} x={400} y={1290} Icon={Shield} fill={colors.positive} /><IconBadge t={t} at={0.4} x={600} y={1290} Icon={Landmark} fill={colors.ink} color="#fff" />
        <StrikeX t={t} at={0.6} x={850} y={1290} size={200} />
      </>
    ),
  },
  {
    id: "ShareKit", stills: [0.4, 2.6], render: (t) => (
      <>
        <ShareGrid t={t} cx={300} top={300} at={0.1} n={100} bonus={10} bonusAt={1} s={34} cols={10} />
        <ShareGrid t={t} cx={780} top={300} at={0.1} n={30} ghost={10} ghostAt={1} s={52} cols={6} />
        <Person t={t} at={0.2} x={200} y={950} fill={colors.positive} /><Person t={t} at={0.3} x={450} y={950} fill="#FFFFFF" /><Person t={t} at={0.4} x={700} y={950} fill={colors.negative} /><Person t={t} at={0.4} x={910} y={950} fill={colors.positive} dim={1} />
        <Hopper t={t} at={2} pts={[[200, 1250], [500, 1250], [850, 1250]]} s={64} />
      </>
    ),
  },
  { id: "HookCard", stills: [0, 1], bare: true, render: (t) => <HookCard t={t} label={"SUN KO\nBHAU"} value="Rs 2,51,415 / tola" sub="Poush 9" format="Price day" /> },
  {
    id: "LogoOrb", stills: [0.3, 2.6], bare: true, render: (t) => (
      <Dark>
        <RisingBlocks t={t} at={0} dur={4} />
        <LogoOrb t={t} x={300} y={520} d={300} Icon={Landmark} iconColor={colors.captionGreenOnPaper} checkAt={0.8} cue={2.4} />
        <LogoOrb t={t} x={780} y={620} d={240} Icon={TrendingUp} iconColor={colors.ink} fill={colors.positive} phase={1} chip="+10 kitta" chipAt={0.8} />
        <LogoCollage t={t} at={0.1} shape="circle" logos={[{ Icon: Wallet, x: 220, y: 1050, w: 210 }, { Icon: Shield, x: 540, y: 1000, w: 210 }, { Icon: BadgeCheck, x: 860, y: 1050, w: 210 }]} />
        <LogoCollage t={t} at={0.1} logos={[{ Icon: FileText, x: 300, y: 1400, w: 280, h: 190, rot: -5 }, { Icon: Landmark, x: 760, y: 1400, w: 280, h: 190, rot: 4 }]} />
      </Dark>
    ),
  },
  {
    id: "FaceOverlays", stills: [0.4, 2.6], bare: true, render: (t) => (
      <Dark>
        <FormatChip t={t} from={0} to={5} format="How-to" />
        <ChestCard t={t} inAt={0.1} outAt={9} top={380} h={260}><div style={{ position: "absolute", left: 104, top: 424, ...type("title") }}>Chest card content</div></ChestCard>
        <CommentPrompt t={t} at={0.2} eyebrow="COMMENT GARNUS" text="Tapai ko plan k ho?" top={800} />
        <FollowButton t={t} at={0.2} tap={2} y={1200} />
        <FollowButton t={t} at={0.2} tap={9} y={1400} />
      </Dark>
    ),
  },
  { id: "PhoneDial", stills: [0.7, 2.8], render: (t) => <div style={{ position: "absolute", left: 230, top: 420 }}><PhoneDial t={t} at={0.1} digits={[{ d: "1", at: 0.6 }, { d: "0", at: 1 }, { d: "2", at: 1.4 }]} callAt={1.9} alt={{ text: "Police 100", at: 2.2 }} /></div> },
  {
    id: "MediaKit", stills: [2.5], render: (t) => (
      <ScreenshotZoom t={t} src="media/gold_bar/1_bullion_gold_bar.jpg" aspect={0.667} url="nrb.org.np/notice" highlights={[{ x: 0.1, y: 0.2, w: 0.6, h: 0.06, at: 0.5 }]} />
    ),
  },
];
