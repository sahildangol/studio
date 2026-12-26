// Gallery: charts and data parts.
import React from "react";
import type { Case } from "./Root";
import { CandlestickBoard } from "../reusable/CandlestickBoard";
import { CandleVolumeChart, type CandleBar } from "../reusable/CandleVolumeChart";
import { CostLayerStack } from "../reusable/CostLayerStack";
import { EquationBar } from "../reusable/EquationBar";
import * as Icons from "../reusable/FinanceIcons";
import { Brace, Candle, EdgeTag, fmt2, type Geom, Grid, liveOHLC, Needle, Pin, Ticker, TugMeter, yOf } from "../reusable/LiveCandleStage";
import { glide, ramp } from "../reusable/motion";
import { PriceLevelChart } from "../reusable/PriceLevelChart";
import { QuoteBoard } from "../reusable/QuoteBoard";
import { SensitivityCone } from "../reusable/SensitivityCone";
import { StepBars } from "../reusable/StepBars";
import { TickerTable } from "../reusable/TickerTable";
import { type } from "../reusable/look";
import { colors, rgba } from "../theme";

const UP = colors.captionGreenOnPaper;
const DN = colors.negative;
const G: Geom = { top: 720, bottom: 1240, min: 520, max: 600, cx: 460, bodyW: 190, left: 230, right: 900 };
const PATH: [number, number][] = [[0.2, 548], [0.8, 532], [1.6, 592], [2.4, 578]];

const DAYS: CandleBar[] = [
  { o: 520, h: 534, l: 514, c: 530, v: 32 }, { o: 530, h: 538, l: 522, c: 525, v: 28 }, { o: 525, h: 531, l: 508, c: 512, v: 41 },
  { o: 512, h: 526, l: 509, c: 524, v: 36 }, { o: 524, h: 543, l: 521, c: 540, v: 52 }, { o: 540, h: 548, l: 533, c: 536, v: 30 },
  { o: 536, h: 552, l: 532, c: 549, v: 47 }, { o: 549, h: 578, l: 547, c: 574, v: 96 },
];

const ICONS: [string, React.FC<{ s?: number; a?: number }>][] = [
  ["Bars", Icons.IconBars], ["Debt", Icons.IconDebt], ["Flow", Icons.IconFlow], ["Doc", Icons.IconDoc], ["Dial", Icons.IconDial],
  ["Building", Icons.IconBuilding], ["News", Icons.IconNews], ["Mood", Icons.IconMood], ["Policy", Icons.IconPolicy], ["Globe", Icons.IconGlobe],
  ["Factory", Icons.IconFactory], ["Dam", Icons.IconDam], ["Cement", Icons.IconCement], ["Person", Icons.IconPerson], ["EyeOff", Icons.IconEyeOff],
  ["Lens", Icons.IconLens], ["Volume", Icons.IconVolume], ["Candles", Icons.IconCandles], ["Shield", Icons.IconShield], ["Hourglass", Icons.IconHourglass],
  ["Pillars", Icons.IconPillars], ["Box", Icons.IconBox], ["Coin", Icons.IconCoin],
];

export const CHART_CASES: Case[] = [
  {
    id: "FinanceIcons", stills: [0.5, 2.2], render: (t) => (
      <>
        {ICONS.map(([name, I], i) => (
          <div key={name} style={{ position: "absolute", left: 80 + (i % 4) * 240, top: 190 + Math.floor(i / 4) * 262, width: 200, textAlign: "center" }}>
            <div style={{ display: "flex", justifyContent: "center" }}><I s={164} a={["Flow", "Mood", "Globe", "Factory", "Hourglass", "Coin"].includes(name) ? t * 0.4 : Math.min(1, t)} /></div>
            <div style={{ ...type("label", 30), marginTop: 12 }}>{name}</div>
          </div>
        ))}
      </>
    ),
  },
  {
    id: "StepBars", stills: [0.5, 2.5], render: (t) => (
      <>
        <StepBars base={860} width={230} bars={[
          { x: 130, h: 260, p: glide(t, 0.1, 0.8), value: "7.5%", label: "2081", color: UP },
          { x: 425, h: 340, p: glide(t, 0.4, 1.1), value: "8.6%", label: "2082", color: "#EDBE44" },
          { x: 720, h: 440, p: glide(t, 0.8, 1.6), value: "11%", label: "Aaba?", color: DN, dashed: true },
        ]} />
        <div style={{ position: "absolute", left: 180, width: 720, top: 1040 }}>
          <CostLayerStack time={t} total="Rs 3,39,300" layers={[{ id: "a", label: "Tax", at: 1.6 }, { id: "b", label: "Making charge", at: 1, color: UP }, { id: "c", label: "Premium", at: 0.4, color: "#EDBE44" }]} />
        </div>
      </>
    ),
  },
  {
    id: "PriceLevelChart", stills: [0.8, 3], render: (t) => (
      <PriceLevelChart x={200} y={520} w={680} h={700} min={2480} max={2660} grid={40} p={glide(t, 0.2, 2)}
        path={[[0, 2540], [0.12, 2590], [0.24, 2522], [0.4, 2600], [0.55, 2524], [0.72, 2612], [0.86, 2584], [1, 2640]]}
        levels={[{ v: 2520, color: UP, p: ramp(t, 0.6, 0.6), label: "Support", tag: "2,520", labelBelow: true, zone: 6 }, { v: 2610, color: DN, p: ramp(t, 1, 0.6), label: "Resistance", tag: "2,610", dashed: true, glow: ramp(t, 2, 0.3) }]}
        xLabels={[{ x: 0, text: "Asoj" }, { x: 0.5, text: "Kartik" }, { x: 1, text: "Mangsir" }]} />
    ),
  },
  {
    id: "CandleVolumeChart", stills: [1, 3], render: (t) => (
      <CandleVolumeChart candles={DAYS} x={200} y={440} w={700} h={560} volH={190} min={500} max={590} vmax={100} reveal={0.4 + t * 3.4} grid={20}
        levels={[{ v: 552, color: DN, p: ramp(t, 1.6, 0.6), label: "Resistance", tag: "552", dashed: true }]} avgVol={{ v: 42, p: ramp(t, 2, 0.5), label: "Average" }}
        highlight={[{ i: 7, glow: 1, color: UP }]} />
    ),
  },
  {
    id: "LiveCandleStage", stills: [0.9, 2.4, 4], render: (t) => {
      const v = liveOHLC(PATH, t);
      return (
        <>
          <Ticker t={t} from={0.1} until={9} price={v.c} pins={[{ at: 1.6, tag: "High", color: UP }, { at: 2.4, tag: "Close", color: colors.ink }]} />
          <Grid g={G} ticks={[520, 540, 560, 580, 600]} hot={[560]} />
          {v.on ? <Candle g={G} open={v.o} high={v.h} low={v.l} close={v.c} glow={0.4} highlight={t > 3 ? "upper" : null} /> : null}
          <Needle g={G} price={v.c} opacity={1 - ramp(t, 2.5, 0.3)} pill />
          <Pin g={G} t={t} at={2.7} price={592} tag="High" value={fmt2(592)} color={UP} size={42} />
          <Pin g={G} t={t} at={2.9} price={532} tag="Low" value={fmt2(532)} color={DN} size={42} />
          <Brace g={G} from={548} to={578} x={330} label="+30" color={UP} progress={ramp(t, 3, 0.5)} side="left" />
          <TugMeter balance={0.55 * ramp(t, 0.4, 1)} opacity={1} top={1330} />
          <EdgeTag x={700} y={yOf(G, 555)} text="Open" color={colors.ink} side="right" p={ramp(t, 3.2, 0.3)} />
        </>
      );
    },
  },
  {
    id: "QuoteBoard", stills: [0.7, 2.5], render: (t) => (
      <div style={{ position: "absolute", left: 80, right: 80, top: 330, display: "flex", flexDirection: "column", gap: 44 }}>
        <QuoteBoard label="NEPSE index" timestamp="3:00 PM" value="2,620.23" reveal={ramp(t, 0.3, 0.5)} spark={{ progress: glide(t, 0.5, 1.6) }} footer="Hijo bhanda +19.30" />
        <QuoteBoard label="Gold, 1 oz" timestamp="Aaja" value="$4,218.60" reveal={ramp(t, 0.6, 0.5)} spark={{ progress: glide(t, 0.8, 1.8), positive: false }} valueSize={92} />
        <EquationBar style={{ position: "relative", left: 0, right: 0, top: 0 }} t={t} title="Hisab" resultLabel="Jamma" levels={[0, glide(t, 1, 1.25)]} factors={[{ label: "Kitta", unit: "10" }, { label: "Bhau", unit: "Rs 100", color: UP }, { label: "Bonus", unit: "10%" }]} />
      </div>
    ),
  },
  {
    id: "TickerTable", stills: [0.9, 3], render: (t) => (
      <div style={{ position: "absolute", left: 80, right: 80, top: 360, borderRadius: 40, background: "#FFFFFF", padding: "20px 16px", boxShadow: `inset 0 0 0 1.5px ${rgba(colors.ink, 0.09)}` }}>
        <TickerTable currentTime={t} startTime={0.2} visibleCount={6} highlightRowId="r4" pulseProgress={ramp(t, 2, 0.4)}
          columns={[{ key: "d", label: "Din" }, { key: "p", label: "Bhau", align: "right" }, { key: "status", label: "Farak", align: "right", width: 260 }]}
          rows={["Aitabar", "Sombar", "Mangalbar", "Budhabar", "Bihibar", "Sukrabar"].map((d, i) => ({ id: `r${i}`, values: { d, p: (2590 + i * 7).toLocaleString("en-US") }, status: { label: i % 2 ? "−0.4%" : "+0.7%", color: i % 2 ? DN : UP, tint: rgba(i % 2 ? DN : colors.positive, i % 2 ? 0.12 : 0.24) } }))} />
      </div>
    ),
  },
  {
    id: "CandlestickBoard", stills: [0.6, 2.5], render: (t) => (
      <div style={{ position: "absolute", left: 70, right: 70, top: 300 }}>
        <CandlestickBoard badge="Pattern" title="Morning star" subtitle="Ghatepachhi badhne sanket" reveal={ramp(t, 0.2, 1.8)} trendAngle={-6}
          candles={[{ up: false, bodyH: 110, wickTop: 14, wickBot: 12, label: "1", volume: 40 }, { up: false, bodyH: 84, wickTop: 10, wickBot: 18, label: "2", volume: 32 }, { up: true, bodyH: 18, wickTop: 16, wickBot: 22, label: "3", volume: 24 }, { up: true, bodyH: 92, wickTop: 12, wickBot: 8, label: "4", volume: 58 }, { up: true, bodyH: 120, wickTop: 10, wickBot: 10, label: "5", volume: 72 }]} />
      </div>
    ),
  },
  {
    id: "SensitivityCone", stills: [0.4, 2.8], render: (t) => <div style={{ position: "absolute", left: 90, top: 620 }}><SensitivityCone time={t} driftProgress={glide(t, 0.3, 2)} /></div>,
  },
];
