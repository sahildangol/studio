// Preview compositions for market-kit (1080×1920, 4 s). Example values: NEPSE 10 Dec 2026 (Mangsir 24, 2083).
// Bundle + still from engine/:
//   npx remotion bundle ../clients/finshark/series/market_kit/preview/index.ts --out-dir=<dir> --public-dir=<dir with fonts/>
//   npx remotion still <dir> MarketKit-<id> <out.png> --frame=105
import React from "react";
import { Composition, useCurrentFrame } from "remotion";
import { FontGate } from "../../../../../engine/src/reusable/FontGate";
import { GOLD_KEY } from "../../../../../engine/src/reusable/PaperKit";
import { IconBox, IconCoin, IconHourglass } from "../../../../../engine/src/reusable/FinanceIcons";
import { CandleHook, ImpactSplit, RateStep, SectorStrip, WeekBoard } from "..";

/** Scene clock = preview time + base, so frame 105 lands after the scene's reveals. */
const useT = (base: number): number => useCurrentFrame() / 30 + base;

const P: Record<string, React.FC> = {
  CandleHook: () => (
    <FontGate>
      <CandleHook
        t={useT(13)}
        date={{ month: "MANGSIR", day: "24", weekday: "BIHIBAR", sub: "2083 · 10 DEC 2026", cues: [0.48, 0.7, 1.32], at: 0, flyAt: 2.15 }}
        prev={2600.93}
        path={[[2.51, 2591.51], [2.72, 2591.22], [3.76, 2620.23], [5.96, 2620.23], [7.22, 2601.35]]}
        high={{ at: 10.36, value: 2620.23 }}
        close={{ at: 15.49, value: 2601.35 }}
        pressure={{ at: 13.15, until: 15.3, label: "BECHNE DABAB", side: "sell" }}
      />
    </FontGate>
  ),
  SectorStrip: () => (
    <FontGate>
      <SectorStrip
        t={useT(18.5)}
        at={18.68}
        eyebrow="Aaja ko sector · 13 sub-index"
        values={[0.15, 0.13, 0.13, 0.07, 0.06, 0.01, -0.05, -0.1, -0.12, -0.13, -0.18, -0.2, -0.36]}
        top={{ at: 18.81, name: "BANK", value: "+0.16%", note: "sabai bhanda badhi badhyo" }}
        bottom={{ at: 21.64, name: "NON-LIFE INSURANCE", value: "−0.37%", note: "sabai bhanda badhi ghatyo" }}
      />
    </FontGate>
  ),
  WeekBoard: () => {
    const t = useT(27.6);
    return (
      <FontGate>
        <WeekBoard
          t={t}
          at={24.67}
          days={[
            { label: "Sukra", close: 2608.78, at: 24.7 },
            { label: "Som", close: 2596.16, at: 25.0 },
            { label: "Mangal", close: 2598.08, at: 28.0 },
            { label: "Budha", close: 2600.93, at: 28.6 },
            { label: "Bihi", close: 2601.35, at: 29.2 },
          ]}
          reveal={[[24.67, 0], [25.6, 1], [27.82, 1], [29.7, 4]]}
          level={{ v: 2600, at: 25.09, label: "2,600", glowAt: 25.77 }}
          marks={[{ i: 1, up: false }, { i: 4, up: true }]}
          chips={[
            { i: 1, text: "▼ 2,596.16", at: 26.24, up: false },
            { i: 4, text: "+5.19 · 3 din", at: 28.33, up: true, dx: -258, dy: -96 },
          ]}
          turnover={{ at: 31.17, title: "KINBECH", unit: "Rs arba / din", values: [3.71, 3.19, 3.65], labels: ["Mangal", "Budha", "Bihi"], limit: { v: 4, label: "4 arba", at: 31.78 } }}
          takeaway={{
            at: 34.31,
            icon: <IconHourglass s={300} a={t} />,
            words: [
              { text: "lagani karta", at: 34.31, kind: "soft" },
              { text: "PARKHERA", at: 35.48, kind: "key" },
              { text: "baseka jasta", at: 36.12, kind: "soft" },
            ],
          }}
        />
      </FontGate>
    );
  },
  RateStep: () => (
    <FontGate>
      <RateStep
        t={useT(64)}
        at={64.34}
        eyebrow="America ko central bank"
        title={{ text: "FED", at: 65.87 }}
        label="Byaj dar"
        before={{ level: 3.875, value: "3.75–4%", label: "Pahile", at: 65.0 }}
        after={{ level: 4.125, value: "4–4.25%", label: "Aaba", at: 66.88 }}
        change={{ text: "▲ 0.25%", up: true }}
      />
    </FontGate>
  ),
  ImpactSplit: () => (
    <FontGate>
      <ImpactSplit
        t={useT(71)}
        at={69.64}
        driver={{ glyph: "$", title: "DOLLAR", at: 69.82, chip: "▲ BALIYO", chipAt: 69.94, chipUp: true, note: "huna sakchha", noteAt: 70.69 }}
        hub={{ label: "NEPAL MA", at: 72.25 }}
        left={{ at: 72.8, up: false, title: "IMPORT", value: "▲ MAHANGO", icon: <IconBox s={120} /> }}
        right={{ at: 73.92, up: true, title: "REMITTANCE", value: "▲ Rs BADHI", icon: <IconCoin s={120} c={GOLD_KEY} a={0} glyph="Rs" /> }}
      />
    </FontGate>
  ),
};

export const RemotionRoot: React.FC = () => (
  <>
    {Object.entries(P).map(([id, C]) => (
      <Composition key={id} id={`MarketKit-${id}`} component={C} defaultProps={{ stills: [1.2, 3.8] }} durationInFrames={120} fps={30} width={1080} height={1920} />
    ))}
  </>
);
