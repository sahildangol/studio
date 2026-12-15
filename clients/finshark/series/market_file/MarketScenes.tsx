// market-file-scenes — the recurring scenes of the daily Market File reel, data + word-onset cues
// as props (first built in video_017). Each takes `t` = authored clock (useClock(start)) and draws a
// full PaperScene. Layout respects layout.ts: content 370–1290, right rail clear, captions below.
//   CandleHook   date tile → live NEPSE candle (open → high → close), ticker pill, pins, pressure arrows
//   SectorStrip  all sub-indices as diverging bars, top gainer + top loser callouts
//   WeekBoard    5-day close line + level line + chips → daily turnover bars vs a limit → takeaway
//   RateStep     central-bank rate step (two zero-based bars + change chip)
//   ImpactSplit  global driver (coin) → Nepal → two effect cards
//   RecapOutro   recap rows → Follow tap → brand end card
import React from "react";
import { colors, font } from "../../../../engine/src/theme";
import { PaperScene } from "../../../../engine/src/reusable/SceneShell";
import { KineticHeadline, type KineticWord } from "../../../../engine/src/reusable/KineticHeadline";
import { keyframes, ramp, springIn } from "../../../../engine/src/reusable/motion";
import { PriceLevelChart } from "../../../../engine/src/reusable/PriceLevelChart";
import { StepBars } from "../../../../engine/src/reusable/StepBars";
import { Candle, Pin, fmt2, liveOHLC, yOf, type Geom } from "../../../../engine/src/reusable/LiveCandleStage";
import { Cam, Chip, Eyebrow, GREEN, Pop, RED } from "../../../../engine/src/reusable/PaperKit";
import { IconCoin, IconPillars } from "../../../../engine/src/reusable/FinanceIcons";
import { FollowButton } from "../../../../engine/src/reusable/FaceOverlays";
import { southAsiaPaths } from "../../../../engine/src/reusable/southAsiaGeometry";
import { DateTile, GoldWord, Label, MF, RecapRow, Rise, Soft } from "./MarketFileKit";

const INK = colors.ink;
const MUTED = colors.muted;
const tickStep = (range: number): number => (range < 60 ? 10 : range < 120 ? 20 : 50);

/* ───────────── CandleHook ───────────── */
export type DateProps = { month: string; day: string; weekday: string; sub: string; cues: [number, number, number]; at?: number; flyAt: number };
export const CandleHook: React.FC<{
  t: number;
  date: DateProps;
  /** Yesterday's close (dashed line, change base). */
  prev: number;
  /** [word onset, index value] keyframes: open … high … close. Candle o/h/l/c build live from it. */
  path: [number, number][];
  high: { at: number; value: number };
  close: { at: number; value: number };
  /** Optional pressure moment: arrows from the wick + chip, camera leans in. */
  pressure?: { at: number; until: number; label: string; side: "sell" | "buy" };
  eyebrow?: string;
  notes?: [string, string, string];
}> = ({ t, date, prev, path, high, close, pressure, eyebrow = "NEPSE index · aaja", notes = ["hijo bhanda", "din bhari ma", "din sakida"] }) => {
  const prices = path.map((k) => k[1]);
  const lo = Math.min(...prices, prev);
  const hi = Math.max(...prices, prev);
  const G: Geom = { top: 700, bottom: 1220, min: Math.floor(lo - 5), max: Math.ceil(hi + 3.5), cx: 500, bodyW: 190, left: 250, right: 910 };
  const step = tickStep(G.max - G.min);
  const ticks: number[] = [];
  for (let v = Math.ceil(G.min / step) * step; v <= G.max; v += step) ticks.push(v);
  const t0 = path[0][0];
  const lockAt = path[path.length - 1][0];
  const peakAt = path[prices.indexOf(Math.max(...prices))][0];
  const live = liveOHLC(path, t);
  const chartIn = ramp(t, t0, 0.7);
  const chg = live.c - prev;
  const locked = t >= lockAt;
  const seg = path.findIndex((k, i) => i > 0 && t < k[0]);
  const falling = !locked && seg > 0 && path[seg][1] < path[seg - 1][1];
  const pulse = locked ? 1 + 0.05 * Math.max(0, 1 - Math.abs(t - lockAt - 0.18) / 0.35) : 1;
  const press = pressure ? ramp(t, pressure.at, 0.5) * (1 - ramp(t, pressure.until, 0.5)) : 0;
  const sell = pressure?.side !== "buy";
  const yHi = yOf(G, high.value);
  const yLo = yOf(G, Math.min(...prices));
  const focusY = sell ? yHi + 130 : yLo - 130;
  const moves: [number, number, number, number][] = pressure
    ? [[0, 1, 540, 960], [pressure.at - 1.35, 1, 540, 960], [pressure.at - 0.45, 1.16, 530, focusY], [pressure.until - 0.7, 1.16, 530, focusY + 10], [pressure.until + 0.2, 1, 540, 960], [pressure.until + 3.4, 1.03, 540, 960]]
    : [[0, 1, 540, 960], [close.at + 3, 1.03, 540, 960]];
  return (
    <PaperScene>
      <DateTile t={t} {...date} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 370, opacity: chartIn, transform: `translateY(${(1 - chartIn) * 30}px)` }}>
        <Eyebrow size={28} color={colors.goldDeep}>{eyebrow}</Eyebrow>
        <div style={{ fontFamily: font, fontWeight: 900, fontSize: 128, letterSpacing: -4, color: INK, fontVariantNumeric: "tabular-nums", lineHeight: 1.05, marginTop: 4 }}>{fmt2(live.c)}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 14 }}>
          <div
            style={{
              padding: "8px 28px",
              borderRadius: 999,
              background: locked ? MF.gold : falling ? MF.red : MF.green,
              color: locked ? INK : colors.white,
              fontFamily: font,
              fontWeight: 900,
              fontSize: 54,
              fontVariantNumeric: "tabular-nums",
              transform: `scale(${pulse})`,
              transformOrigin: "left center",
              boxShadow: locked ? colors.shadowGold : colors.shadowSoft,
            }}
          >
            {chg >= 0 ? "▲ +" : "▼ "}
            {Math.abs(chg).toFixed(2)}
          </div>
          <Soft size={34}>{locked ? notes[2] : t >= peakAt ? notes[1] : notes[0]}</Soft>
        </div>
      </div>
      <Cam t={t} centerY={960} clipTop={650} clipBottom={1290} moves={moves}>
        <div style={{ position: "absolute", inset: 0, opacity: chartIn }}>
          {ticks.map((v) => (
            <React.Fragment key={v}>
              <div style={{ position: "absolute", left: G.left, width: G.right - G.left, top: yOf(G, v), height: 1.5, background: "rgba(23,33,28,0.07)" }} />
              <div style={{ position: "absolute", left: 110, top: yOf(G, v) - 18, fontFamily: font, fontSize: 28, fontWeight: 700, color: "rgba(104,115,108,0.8)", fontVariantNumeric: "tabular-nums" }}>{v.toLocaleString("en-US")}</div>
            </React.Fragment>
          ))}
          <div style={{ position: "absolute", left: G.left, width: (G.right - G.left) * ramp(t, t0 + 0.23, 0.8), top: yOf(G, prev) - 2, height: 4, backgroundImage: `repeating-linear-gradient(90deg, ${MUTED} 0 14px, transparent 14px 26px)`, opacity: 0.7 }} />
          <div style={{ position: "absolute", left: 660, top: yOf(G, prev) + 12, opacity: ramp(t, t0 + 0.5, 0.5) * (1 - ramp(t, close.at - 0.4, 0.4)) }}>
            <Label size={26} color={MUTED} weight={700}>HIJO {fmt2(prev)}</Label>
          </div>
          {live.on ? <Candle g={G} open={live.o} high={live.h} low={live.l} close={live.c} fill={live.c >= live.o ? MF.green : MF.red} glow={locked ? 0.7 : 0.3} highlight={press > 0.02 ? (sell ? "upper" : "lower") : null} dim={press} /> : null}
          {pressure
            ? [0, 1, 2].map((i) => {
                const p = ramp(t, pressure.at + i * 0.18, 0.45) * (1 - ramp(t, pressure.until, 0.45));
                if (p <= 0) return null;
                const y = sell ? yHi + 40 + i * 74 - (1 - p) * 26 : yLo - 94 - i * 74 + (1 - p) * 26;
                return (
                  <div key={i} style={{ position: "absolute", left: G.cx + 44, top: y, opacity: p, transform: sell ? "none" : "rotate(180deg)" }}>
                    <svg width="54" height="54" viewBox="0 0 60 60">
                      <path d="M30 6 V46 M12 30 L30 50 L48 30" stroke={sell ? RED : GREEN} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                  </div>
                );
              })
            : null}
          {pressure ? (
            <div style={{ position: "absolute", left: G.cx + 120, top: sell ? yHi + 100 : yLo - 160, opacity: press }}>
              <Chip t={t} at={pressure.at} color={colors.white} fill={sell ? RED : GREEN} size={32}>
                {pressure.label}
              </Chip>
            </div>
          ) : null}
          <Pin g={G} t={t} at={high.at} price={high.value} tag="HIGH" value={fmt2(high.value)} color={RED} size={44} dy={-8} />
          <Pin g={G} t={t} at={close.at} price={close.value} tag="CLOSE" value={fmt2(close.value)} color={GREEN} size={44} dy={-4} />
        </div>
      </Cam>
    </PaperScene>
  );
};

/* ───────────── SectorStrip ───────────── */
export type Callout = { at: number; name: string; value: string; note: string };
export const SectorStrip: React.FC<{
  t: number;
  at: number;
  /** Sub-index % changes, sorted high → low (bar heights). */
  values: number[];
  top: Callout;
  bottom: Callout;
  eyebrow?: string;
  end?: number;
}> = ({ t, at, values, top, bottom, eyebrow = "Aaja ko sector", end = at + 6 }) => {
  const ZERO = 830;
  const n = values.length;
  const pitch = 790 / n;
  const barW = pitch * 0.69;
  const col = (i: number) => 128 + i * pitch;
  const maxUp = Math.max(0.001, ...values.filter((v) => v > 0));
  const maxDn = Math.max(0.001, ...values.filter((v) => v < 0).map((v) => -v));
  const px = Math.min(300 / maxDn, 220 / maxUp);
  const a = ramp(t, top.at, 0.6);
  const b = ramp(t, bottom.at, 0.6);
  const hTop = values[0] * px;
  const hBot = -values[n - 1] * px;
  return (
    <PaperScene>
      <Cam t={t} centerY={860} moves={[[at, 1, 540, 860], [end, 1.04, 540, 870]]}>
        <Rise t={t} at={at + 0.02} style={{ left: 110, top: 372 }}>
          <Eyebrow size={28}>{eyebrow}</Eyebrow>
        </Rise>
        <div style={{ position: "absolute", left: 110, width: 820, top: ZERO - 1, height: 3, background: INK, opacity: 0.18 * ramp(t, at, 0.4) }} />
        {values.map((v, i) => {
          const p = ramp(t, at + 0.04 + i * 0.06, 0.7);
          const h = Math.abs(v) * px * p;
          const up = v >= 0;
          const hot = (i === 0 && a > 0) || (i === n - 1 && b > 0);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: col(i),
                width: barW,
                top: up ? ZERO - h : ZERO,
                height: Math.max(4, h),
                borderRadius: up ? "14px 14px 4px 4px" : "4px 4px 14px 14px",
                background: up ? MF.green : MF.red,
                opacity: (hot ? 1 : 1 - 0.55 * a) * Math.min(1, p * 1.5),
                boxShadow: hot ? `0 10px 34px ${up ? colors.greenGlow : colors.redGlow}` : "none",
                transform: hot ? "scaleX(1.18)" : "none",
              }}
            />
          );
        })}
        <div style={{ position: "absolute", left: col(0) + barW / 2 - 2, top: 660, width: 4, height: Math.max(0, ZERO - hTop - 660) * a, background: GREEN }} />
        <div style={{ position: "absolute", left: 110, top: 440, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24, padding: "22px 34px", borderRadius: 28, background: colors.white, border: `4px solid ${GREEN}`, boxShadow: colors.shadowSoft }}>
            <Label size={64} weight={900}>{top.name}</Label>
            <Label size={64} weight={900} color={GREEN}>{top.value}</Label>
          </div>
          <Soft size={32} style={{ marginTop: 12, marginLeft: 8 }}>{top.note}</Soft>
        </div>
        <div style={{ position: "absolute", left: col(n - 1) + barW / 2 - 2, top: ZERO + hBot - 8, width: 4, height: Math.max(0, 1168 - ZERO - hBot + 8) * b, background: RED }} />
        <div style={{ position: "absolute", right: 150, top: 1168, opacity: b, transform: `translateY(${(1 - b) * 24}px)` }}>
          <div style={{ display: "inline-flex", alignItems: "baseline", gap: 22, padding: "16px 30px", borderRadius: 26, background: colors.white, border: `4px solid ${RED}`, boxShadow: colors.shadowSoft }}>
            <Label size={44} weight={900}>{bottom.name}</Label>
            <Label size={52} weight={900} color={RED}>{bottom.value}</Label>
          </div>
        </div>
        <Rise t={t} at={bottom.at + 0.36} style={{ left: 110, top: 1060 }}>
          <Soft size={32}>{bottom.note}</Soft>
        </Rise>
      </Cam>
    </PaperScene>
  );
};

/* ───────────── WeekBoard ───────────── */
export const WeekBoard: React.FC<{
  t: number;
  at: number;
  days: { label: string; close: number; at: number }[];
  /** [word onset, point index] keyframes for the line draw. */
  reveal: [number, number][];
  level?: { v: number; at: number; label: string; glowAt?: number };
  chips?: { i: number; text: string; at: number; up: boolean; dx?: number; dy?: number }[];
  /** Dots drawn large + coloured (e.g. the low and today). */
  marks?: { i: number; up: boolean }[];
  turnover?: { at: number; title: string; unit: string; values: number[]; labels: string[]; limit: { v: number; label: string; at: number }; highlight?: number };
  takeaway?: { at: number; icon?: React.ReactNode; words: KineticWord[] };
  eyebrow?: string;
}> = ({ t, at, days, reveal, level, chips = [], marks = [], turnover, takeaway, eyebrow = "NEPSE · yo hapta" }) => {
  const idx = keyframes(t, reveal);
  const k = turnover ? ramp(t, turnover.at - 0.97, 0.9) : 0;
  const away = takeaway ? ramp(t, takeaway.at - 0.39, 0.6) : 0;
  const closes = days.map((d) => d.close);
  const min = Math.floor(Math.min(...closes) - 4);
  const max = Math.ceil(Math.max(...closes) + 3.5);
  const X0 = 140;
  const W = 760;
  const Y0 = turnover ? 560 + (450 - 560) * k : 560;
  const H = turnover ? 420 + (220 - 420) * k : 420;
  const n = days.length;
  const xs = days.map((_, i) => (n === 1 ? 0 : i / (n - 1)));
  const CX = (x: number) => X0 + x * W;
  const CY = (v: number) => Y0 + H - ((v - min) / (max - min)) * H;
  const lim = turnover ? Math.max(turnover.limit.v, ...turnover.values) : 1;
  const tw = turnover ? 160 : 0;
  const tGap = turnover ? Math.min(210, 620 / turnover.values.length) : 0;
  const tX0 = turnover ? 570 - ((turnover.values.length - 1) * tGap + tw) / 2 : 0;
  return (
    <PaperScene>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - away, transform: `translateY(${-30 * away}px)` }}>
        <Cam t={t} centerY={860} moves={[[at, 1, 540, 860], [(takeaway?.at ?? at + 9) - 0.4, 1.03, 540, 850]]}>
          <Rise t={t} at={at + 0.03} style={{ left: 110, top: 372 }}>
            <Eyebrow size={28}>{eyebrow}</Eyebrow>
          </Rise>
          <PriceLevelChart
            x={X0}
            y={Y0}
            w={W}
            h={H}
            min={min}
            max={max}
            path={days.map((d, i) => [xs[i], d.close] as [number, number])}
            p={idx}
            byIndex
            thick={10}
            opacity={ramp(t, at + 0.03, 0.5)}
            levels={level ? [{ v: level.v, color: colors.goldMetallic, p: ramp(t, level.at, 0.7), dashed: true, label: level.label, labelSize: 32, glow: level.glowAt ? ramp(t, level.glowAt, 0.3) * (1 - ramp(t, level.glowAt + 1.1, 0.6)) : 0 }] : []}
            xLabels={days.map((d, i) => ({ x: xs[i], text: d.label, p: ramp(t, d.at, 0.4) }))}
          />
          {days.map((d, i) => {
            if (idx < i - 0.05) return null;
            const m = marks.find((q) => q.i === i);
            const r = m ? 17 : 13;
            return <div key={i} style={{ position: "absolute", left: CX(xs[i]) - r, top: CY(d.close) - r, width: r * 2, height: r * 2, borderRadius: r, background: m ? (m.up ? MF.green : MF.red) : INK, border: `5px solid ${colors.white}`, boxShadow: m ? `0 6px 20px ${m.up ? colors.greenGlow : colors.redGlow}` : colors.shadowSoft }} />;
          })}
          {chips.map((c) => (
            <div key={c.text} style={{ position: "absolute", left: CX(xs[c.i]) + (c.dx ?? 26), top: CY(days[c.i].close) + (c.dy ?? (c.up ? -96 : 8)), opacity: c.up ? 1 : 1 - k }}>
              <Chip t={t} at={c.at} color={colors.white} fill={c.up ? GREEN : RED} size={c.up ? 32 : 28}>
                {c.text}
              </Chip>
            </div>
          ))}
          {turnover ? (
            <>
              <Rise t={t} at={turnover.at - 0.47} style={{ left: 110, top: 790 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                  <Label size={44} weight={900}>{turnover.title}</Label>
                  <Soft size={30}>{turnover.unit}</Soft>
                </div>
              </Rise>
              <div style={{ position: "absolute", left: 250, width: 660 * ramp(t, turnover.limit.at, 0.7), top: 1195 - (turnover.limit.v / lim) * 300 - 2, height: 5, backgroundImage: `repeating-linear-gradient(90deg, ${RED} 0 18px, transparent 18px 30px)` }} />
              <Rise t={t} at={turnover.limit.at} style={{ left: 110, top: 1195 - (turnover.limit.v / lim) * 300 - 21 }}>
                <Label size={30} weight={900} color={RED}>{turnover.limit.label}</Label>
              </Rise>
              {turnover.values.map((v, i) => {
                const p = ramp(t, turnover.at + i * 0.16, 0.7);
                const h = (v / lim) * 300 * p;
                const hot = i === (turnover.highlight ?? turnover.values.length - 1);
                return (
                  <React.Fragment key={i}>
                    <div style={{ position: "absolute", left: tX0 + i * tGap, width: tw, top: 1195 - h, height: h, borderRadius: "22px 22px 6px 6px", background: hot ? MF.amber : MF.amberSoft, opacity: Math.min(1, p * 1.4), boxShadow: hot ? `0 18px 44px ${colors.goldGlow}` : "none" }}>
                      <div style={{ position: "absolute", top: 18, left: 0, right: 0, textAlign: "center", fontFamily: font, fontWeight: 900, fontSize: 46, color: INK, opacity: ramp(t, turnover.at + 0.33 + i * 0.16, 0.4) }}>{v.toFixed(2)}</div>
                    </div>
                    <div style={{ position: "absolute", left: tX0 + i * tGap, width: tw, top: 1208, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 28, color: MUTED, opacity: p }}>{turnover.labels[i]}</div>
                  </React.Fragment>
                );
              })}
            </>
          ) : null}
        </Cam>
      </div>
      {takeaway && away > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: ramp(t, takeaway.at - 0.21, 0.6) }}>
          {takeaway.icon ? <div style={{ position: "absolute", left: 540, top: 680, transform: `translate(-50%, -50%) rotate(${Math.sin(t * 1.1) * 3}deg)` }}>{takeaway.icon}</div> : null}
          <KineticHeadline t={t} top={takeaway.icon ? 890 : 700} size={116} calm words={takeaway.words} />
        </div>
      ) : null}
    </PaperScene>
  );
};

/* ───────────── RateStep ───────────── */
export const RateStep: React.FC<{
  t: number;
  at: number;
  eyebrow: string;
  title: { text: string; at: number };
  label: string;
  /** level = numeric midpoint used for honest zero-based heights. */
  before: { level: number; value: string; label: string; at: number };
  after: { level: number; value: string; label: string; at: number };
  change: { text: string; up: boolean };
  icon?: React.ReactNode;
  end?: number;
}> = ({ t, at, eyebrow, title, label, before, after, change, icon = <IconPillars s={170} />, end = at + 5.3 }) => {
  const top = Math.max(before.level, after.level);
  return (
    <PaperScene>
      <Cam t={t} centerY={860} moves={[[at, 1, 540, 860], [end, 1.04, 540, 900]]}>
        <div style={{ position: "absolute", left: 110, top: 380, display: "flex", alignItems: "center", gap: 34 }}>
          <div style={{ opacity: ramp(t, at + 0.16, 0.6), transform: `translateY(${(1 - ramp(t, at + 0.16, 0.6)) * 20}px)` }}>{icon}</div>
          <div>
            <div style={{ opacity: ramp(t, at + 0.3, 0.5) }}>
              <Eyebrow size={28}>{eyebrow}</Eyebrow>
            </div>
            <Pop t={t} at={title.at} size={150} color={INK}>
              {title.text}
            </Pop>
          </div>
        </div>
        <Rise t={t} at={before.at} style={{ left: 110, top: 650 }}>
          <Label size={42} weight={800}>{label}</Label>
        </Rise>
        <StepBars
          base={1180}
          width={250}
          axis={[110, 930]}
          outline={false}
          bars={[
            { x: 180, h: (383 * before.level) / top, p: ramp(t, before.at, 0.8), value: before.value, label: before.label, color: MF.amberSoft },
            { x: 610, h: (383 * after.level) / top, p: ramp(t, after.at, 0.8), value: after.value, label: after.label, color: MF.amber, glow: colors.goldGlow },
          ]}
        />
        <div style={{ position: "absolute", left: 640, top: 598 }}>
          <Chip t={t} at={after.at} color={colors.white} fill={change.up ? RED : GREEN} size={44}>
            {change.text}
          </Chip>
        </div>
      </Cam>
    </PaperScene>
  );
};

/* ───────────── ImpactSplit ───────────── */
export type Effect = { at: number; up: boolean; title: string; value: string; icon: React.ReactNode };
const EffectCard: React.FC<Effect & { t: number; x: number }> = ({ t, at, x, up, title, value, icon }) => {
  const p = ramp(t, at, 0.7);
  if (p <= 0) return null;
  const c = up ? GREEN : RED;
  return (
    <div style={{ position: "absolute", left: x, top: 880, width: 380, height: 380, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: colors.white, border: `4px solid ${c}`, boxShadow: colors.shadowSoft }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 34, display: "flex", justifyContent: "center" }}>{icon}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 176, textAlign: "center" }}>
        <Label size={44} weight={900}>{title}</Label>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 254, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "10px 26px", borderRadius: 999, background: up ? MF.green : MF.red, color: colors.white, fontFamily: font, fontWeight: 900, fontSize: 38, boxShadow: `0 8px 22px ${up ? colors.greenGlow : colors.redGlow}` }}>{value}</div>
      </div>
    </div>
  );
};

export const ImpactSplit: React.FC<{
  t: number;
  at: number;
  driver: { glyph: string; title: string; at: number; chip: string; chipAt: number; chipUp: boolean; note?: string; noteAt?: number };
  hub: { label: string; at: number; country?: string };
  left: Effect;
  right: Effect;
  end?: number;
}> = ({ t, at, driver, hub, left, right, end = at + 7.3 }) => {
  const coin = springIn(t, driver.at, 140, 15);
  const hubIn = ramp(t, hub.at, 0.6);
  const shape = southAsiaPaths[hub.country ?? "Nepal"];
  return (
    <PaperScene>
      <Cam t={t} centerY={860} moves={[[at, 1, 540, 860], [end, 1.03, 540, 860]]}>
        <div style={{ position: "absolute", left: 120, top: 380, transform: `scale(${t >= driver.at ? coin : 0})` }}>
          <IconCoin s={220} c={colors.positive} a={t} glyph={driver.glyph} />
        </div>
        <div style={{ position: "absolute", left: 390, top: 400 }}>
          <Pop t={t} at={driver.at} size={96} color={INK}>
            {driver.title}
          </Pop>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 10 }}>
            <Chip t={t} at={driver.chipAt} color={colors.white} fill={driver.chipUp ? GREEN : RED} size={36}>
              {driver.chip}
            </Chip>
            {driver.note ? (
              <Soft size={32} style={{ opacity: ramp(t, driver.noteAt ?? driver.chipAt, 0.4) }}>
                {driver.note}
              </Soft>
            ) : null}
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 676, display: "flex", justifyContent: "center", alignItems: "center", gap: 18, opacity: hubIn }}>
          {shape ? (
            <svg width={150} height={86} viewBox="520 205 230 132">
              <path d={shape} fill={colors.greenTint} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </svg>
          ) : null}
          <Label size={44} weight={900} style={{ letterSpacing: 4 }}>{hub.label}</Label>
        </div>
        <svg style={{ position: "absolute", left: 0, top: 770, overflow: "visible" }} width={1080} height={110}>
          <path d="M540 6 C540 60 310 40 310 100" stroke={left.up ? GREEN : RED} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(t, left.at - 0.2, 0.6)} />
          <path d="M540 6 C540 60 740 40 740 100" stroke={right.up ? GREEN : RED} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ramp(t, right.at - 0.22, 0.6)} />
        </svg>
        <EffectCard t={t} x={120} {...left} />
        <EffectCard t={t} x={550} {...right} />
      </Cam>
    </PaperScene>
  );
};

/* ───────────── RecapOutro ───────────── */
export const RecapOutro: React.FC<{
  t: number;
  eyebrow: { text: string; at: number };
  rows: { at: number; left: string; right: string; color: string }[];
  follow: { at: number; tap: number };
  end: { at: number; brand: [string, string]; sub: string; sign: { text: string; at: number } };
}> = ({ t, eyebrow, rows, follow, end }) => {
  const e = ramp(t, end.at, 0.6);
  return (
    <PaperScene>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - e }}>
        <Rise t={t} at={eyebrow.at} style={{ left: 110, top: 380 }}>
          <Eyebrow size={28}>{eyebrow.text}</Eyebrow>
        </Rise>
        {rows.map((r, i) => (
          <RecapRow key={r.left} t={t} at={r.at} y={440 + i * 180} left={r.left} right={r.right} color={r.color} />
        ))}
        <FollowButton t={t} at={follow.at} tap={follow.tap} y={1100} />
      </div>
      {e > 0 ? (
        <div style={{ position: "absolute", inset: 0, opacity: e }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 580, display: "flex", justifyContent: "center", transform: `scale(${0.94 + 0.06 * e})` }}>
            <Label size={150} weight={900} style={{ letterSpacing: -6 }}>
              {end.brand[0]}
              <GoldWord size={150} style={{ display: "inline", letterSpacing: -6 }}>
                {end.brand[1]}
              </GoldWord>
            </Label>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 780, display: "flex", justifyContent: "center" }}>
            <Eyebrow size={30} color={MUTED}>{end.sub}</Eyebrow>
          </div>
          <KineticHeadline t={t} top={900} size={108} calm words={[{ text: end.sign.text, at: end.sign.at, kind: "key" }]} />
        </div>
      ) : null}
    </PaperScene>
  );
};
