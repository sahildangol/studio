// Market File — EPISODE DATA. The only file you edit every day (plus Story.tsx and ../sfx.json).
// Every number must come from the day's research file (content/daily/YYYY-MM-DD_market_summary.md);
// every `at` is a REAL word onset from `reel.py words NNN "<regex>"` (voice is already lead-trimmed
// by `reel.py vo`, so onsets are final — no warp). Example values below are video_017 (Mangsir 24, 2083).
import { colors } from "../../../../../../engine/src/theme";
import { GOLD_KEY, GREEN, RED } from "../../../../../../engine/src/reusable/PaperKit";
import { IconBox, IconCoin, IconHourglass } from "../../../../../../engine/src/reusable/FinanceIcons";

export const EP = {
  rail: { at: 2.45, series: "FinShark · Market File", date: "Mangsir 24 · 2083" },
  /** Caption words rendered gold. */
  keywords: ["nepse", "index", "close", "bank", "insurance", "kinbech", "arba", "parkhera", "fed", "byaj", "dollar", "import", "remittance", "follow", "share"],
  /** Scene starts (word onsets). Remove a scene by setting it to null. whip = unrelated section change. */
  starts: { candle: 0, sectors: 18.68, week: 24.67, story: 38.17, rate: 64.34 as number | null, impact: 69.64 as number | null, outro: 76.94 },

  candle: {
    date: { month: "MANGSIR", day: "24", weekday: "BIHIBAR", sub: "2083 · 10 DEC 2026", cues: [0.48, 0.7, 1.32] as [number, number, number], at: 0, flyAt: 2.15 },
    prev: 2600.93,
    /** [onset, index]: open → intraday high → close (the close keyframe locks the ticker gold). */
    path: [[2.51, 2591.51], [2.72, 2591.22], [3.76, 2620.23], [5.96, 2620.23], [7.22, 2601.35]] as [number, number][],
    high: { at: 10.36, value: 2620.23 },
    close: { at: 15.49, value: 2601.35 },
    pressure: { at: 13.15, until: 15.3, label: "BECHNE DABAB", side: "sell" as const },
  },

  sectors: {
    eyebrow: "Aaja ko sector · 13 sub-index",
    /** Sub-index % change, sorted high → low. */
    values: [0.15, 0.13, 0.13, 0.07, 0.06, 0.01, -0.05, -0.1, -0.12, -0.13, -0.18, -0.2, -0.36],
    top: { at: 18.81, name: "BANK", value: "+0.16%", note: "sabai bhanda badhi badhyo" },
    bottom: { at: 21.64, name: "NON-LIFE INSURANCE", value: "−0.37%", note: "sabai bhanda badhi ghatyo" },
  },

  week: (t: number) => ({
    days: [
      { label: "Sukra", close: 2608.78, at: 24.7 },
      { label: "Som", close: 2596.16, at: 25.0 },
      { label: "Mangal", close: 2598.08, at: 28.0 },
      { label: "Budha", close: 2600.93, at: 28.6 },
      { label: "Bihi", close: 2601.35, at: 29.2 },
    ],
    reveal: [[24.67, 0], [25.6, 1], [27.82, 1], [29.7, 4]] as [number, number][],
    level: { v: 2600, at: 25.09, label: "2,600", glowAt: 25.77 },
    marks: [{ i: 1, up: false }, { i: 4, up: true }],
    chips: [
      { i: 1, text: "▼ 2,596.16", at: 26.24, up: false },
      { i: 4, text: "+5.19 · 3 din", at: 28.33, up: true, dx: -258, dy: -96 },
    ],
    turnover: { at: 31.17, title: "KINBECH", unit: "Rs arba / din", values: [3.71, 3.19, 3.65], labels: ["Mangal", "Budha", "Bihi"], limit: { v: 4, label: "4 arba", at: 31.78 } },
    takeaway: {
      at: 34.31,
      icon: <IconHourglass s={300} a={t} />,
      words: [
        { text: "lagani karta", at: 34.31, kind: "soft" as const },
        { text: "PARKHERA", at: 35.48, kind: "key" as const },
        { text: "baseka jasta", at: 36.12, kind: "soft" as const },
      ],
    },
  }),

  rate: {
    eyebrow: "America ko central bank",
    title: { text: "FED", at: 65.87 },
    label: "Byaj dar",
    before: { level: 3.875, value: "3.75–4%", label: "Pahile", at: 65.0 },
    after: { level: 4.125, value: "4–4.25%", label: "Aaba", at: 66.88 },
    change: { text: "▲ 0.25%", up: true },
  },

  impact: {
    driver: { glyph: "$", title: "DOLLAR", at: 69.82, chip: "▲ BALIYO", chipAt: 69.94, chipUp: true, note: "huna sakchha", noteAt: 70.69 },
    hub: { label: "NEPAL MA", at: 72.25 },
    left: { at: 72.8, up: false, title: "IMPORT", value: "▲ MAHANGO", icon: <IconBox s={120} /> },
    right: { at: 73.92, up: true, title: "REMITTANCE", value: "▲ Rs BADHI", icon: <IconCoin s={120} c={GOLD_KEY} a={0} glyph="Rs" /> },
  },

  outro: {
    eyebrow: { text: "Aaja ko market update", at: 77.19 },
    rows: [
      { at: 77.19, left: "NEPSE", right: "2,601.35 ▲0.42", color: GREEN },
      { at: 77.49, left: "Insurance IPO", right: "premium ✓", color: colors.goldDeep },
      { at: 77.91, left: "Fed byaj dar", right: "▲ 0.25%", color: RED },
    ],
    follow: { at: 79.4, tap: 79.95 },
    end: { at: 82.4, brand: ["Fin", "Shark"] as [string, string], sub: "Market File · Mangsir 24", sign: { text: "Dhanyabaad!", at: 82.62 } },
  },
};
