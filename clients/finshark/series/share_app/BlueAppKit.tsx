// blue-app-kit: FinShark's share-app screens in the familiar Meroshare-style blue (Sahil 20 Dec on 2026-12-006:
// "make the visual very close to Meroshare, use their bluish colourings"). Navy header, white cards and blue buttons,
// with the plain functional labels a viewer has to find (My ASBA, Application Report, Status, Remark). No logo, dummy data,
// and a small "Simplified" tag. Screens are drawn for a 400 px logical width: put them in ShareAppKit's PhoneShell.
// Everything is cue-timed in seconds (t = scene clock).
import React from "react";
import { ChevronRight, FileText, LayoutGrid, Lock, LockOpen, Menu, User, Wallet } from "lucide-react";
import { font, fontHeading } from "../../../../engine/src/theme";
import { glide, ramp, springIn } from "../../../../engine/src/reusable/motion";

export const BLUE = {
  navy: "#123C7C",
  blue: "#1F6FD1",
  sky: "#E8F0FB",
  bg: "#F3F6FB",
  line: "#D5E0EF",
  text: "#16243B",
  muted: "#5C6B82",
  green: "#13824B",
  greenBg: "#E3F5EA",
  red: "#C62F2F",
  redBg: "#FCE8E8",
  grey: "#6B7486",
  greyBg: "#ECEFF4",
};

/** Navy app bar with a menu glyph, the screen title and a small "Simplified" tag. */
export const BlueHeader: React.FC<{ title: string }> = ({ title }) => (
  <div style={{ height: 66, background: BLUE.navy, display: "flex", alignItems: "center", gap: 12, padding: "18px 16px 0", color: "#fff", flexShrink: 0 }}>
    <Menu size={22} strokeWidth={2.6} />
    <div style={{ fontFamily: fontHeading, fontWeight: 800, fontSize: 18, flex: 1 }}>{title}</div>
    <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: 0.8, padding: "3px 7px", borderRadius: 999, background: "rgba(255,255,255,0.16)" }}>SIMPLIFIED</div>
  </div>
);

const Body: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: BLUE.bg, fontFamily: font, color: BLUE.text, overflow: "hidden" }}>
    <BlueHeader title={title} />
    <div style={{ padding: "16px 14px", display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
  </div>
);

/** Tap ring (logical px inside the screen). */
export const BlueTap: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const u = (t - at) / 0.6;
  if (u < 0 || u > 1) return null;
  return (
    <div style={{ position: "absolute", left: x - 8 - 22 * u, top: y - 8 - 22 * u, width: 16 + 44 * u, height: 16 + 44 * u, borderRadius: "50%",
      border: `3px solid ${BLUE.blue}`, background: `${BLUE.blue}22`, opacity: 1 - u, pointerEvents: "none" }} />
  );
};

/** Side menu: Dashboard · My Details · My ASBA · Portfolio; `activeIndex` lights up from `activeAt`. */
export const BlueMenuScreen: React.FC<{ t: number; activeIndex?: number; activeAt?: number }> = ({ t, activeIndex = 2, activeAt }) => {
  const items: [string, React.FC<{ size?: number; strokeWidth?: number }>][] = [["Dashboard", LayoutGrid], ["My Details", User], ["My ASBA", FileText], ["Portfolio", Wallet]];
  const lit = activeAt === undefined ? 0 : ramp(t, activeAt, 0.25);
  return (
    <Body title="Menu">
      {items.map(([label, Icon], i) => {
        const on = i === activeIndex ? lit : 0;
        return (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "15px 14px", borderRadius: 14,
            background: on ? `rgba(31,111,209,${0.12 + 0.88 * on})` : "#fff", color: on > 0.5 ? "#fff" : BLUE.text,
            border: `1.5px solid ${on ? BLUE.blue : BLUE.line}`, fontWeight: 800, fontSize: 16 }}>
            <Icon size={20} strokeWidth={2.4} />
            <span style={{ flex: 1 }}>{label}</span>
            <ChevronRight size={18} strokeWidth={2.6} />
          </div>
        );
      })}
    </Body>
  );
};

/** My ASBA: tabs (Apply for Issue · Current Issue · Application Report) → the report list with a blue "Report" button. */
export const BlueAsbaScreen: React.FC<{ t: number; company: string; tabAt?: number; listAt?: number; tapAt?: number }> = ({ t, company, tabAt, listAt, tapAt }) => {
  const tab = tabAt === undefined ? 0 : ramp(t, tabAt, 0.25);
  const list = listAt === undefined ? 1 : ramp(t, listAt, 0.35);
  const press = tapAt === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (t - tapAt) / 0.3)));
  const tabs = ["Apply for Issue", "Current Issue", "Application Report"];
  return (
    <Body title="My ASBA">
      <div style={{ display: "flex", gap: 6 }}>
        {tabs.map((l, i) => {
          const on = i === 2 ? tab : 0;
          return (
            <div key={l} style={{ flex: i === 2 ? 1.4 : 1, textAlign: "center", padding: "9px 4px", borderRadius: 10, fontSize: 11.5, fontWeight: 800,
              background: on > 0.5 ? BLUE.blue : "#fff", color: on > 0.5 ? "#fff" : BLUE.muted, border: `1.5px solid ${on > 0.5 ? BLUE.blue : BLUE.line}`,
              transform: `scale(${1 + 0.05 * Math.sin(Math.PI * on)})` }}>{l}</div>
          );
        })}
      </div>
      <div style={{ opacity: list, transform: `translateY(${(1 - list) * 16}px)`, display: "flex", flexDirection: "column", gap: 10 }}>
        {[company, "•••••• Bank Ltd.", "•••••• Power Ltd."].map((name, i) => (
          <div key={name} style={{ background: "#fff", borderRadius: 14, border: `1.5px solid ${i === 0 ? BLUE.blue : BLUE.line}`, padding: "12px 14px", opacity: i ? 0.5 : 1,
            display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: fontHeading, fontWeight: 800, fontSize: 15 }}>{name}</div>
              <div style={{ fontSize: 11, fontWeight: 700, color: BLUE.muted, marginTop: 3 }}>IPO · Ordinary Shares</div>
            </div>
            {i === 0 ? (
              <div style={{ position: "relative", padding: "8px 12px", borderRadius: 9, background: BLUE.blue, color: "#fff", fontSize: 12, fontWeight: 800, transform: `scale(${1 - 0.07 * press})` }}>
                Report
                {tapAt !== undefined ? <BlueTap t={t} at={tapAt} x={30} y={15} /> : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </Body>
  );
};

export type BlueRemark = "Amount Blocked" | "Amount Released";

/** Application Report detail. The ring sits on Status from `statusAt`, glides to Remark at `slideAt`; the remark value
 *  appears at `remarkAt` and can change (Released → Blocked) at `swapAt`. */
export const BlueReportScreen: React.FC<{
  t: number;
  company: string;
  kitta?: number;
  amount?: number;
  status?: string;
  remark?: BlueRemark;
  swapTo?: BlueRemark;
  statusAt?: number;
  slideAt?: number;
  remarkAt?: number;
  swapAt?: number;
}> = ({ t, company, kitta = 10, amount = 1000, status = "Not Allotted", remark = "Amount Released", swapTo, statusAt, slideAt, remarkAt, swapAt }) => {
  const ROW = 54;
  const cur: BlueRemark = swapTo && swapAt !== undefined && t >= swapAt ? swapTo : remark;
  const rel = cur === "Amount Released";
  const showRemark = remarkAt === undefined || t >= remarkAt;
  const pAt = swapTo && swapAt !== undefined && t >= swapAt ? swapAt : remarkAt;
  const rp = pAt !== undefined ? springIn(t, pAt, 220, 12) : 1;
  const ring = statusAt !== undefined ? ramp(t, statusAt, 0.3) : 0;
  const slide = slideAt !== undefined ? glide(t, slideAt, slideAt + 0.55) : 0;
  const edge = slide > 0.5 ? (showRemark ? (rel ? BLUE.green : BLUE.red) : BLUE.blue) : BLUE.blue;
  const rows: [string, React.ReactNode][] = [
    ["Applied Kitta", kitta.toLocaleString("en-IN")],
    ["Amount", `Rs ${amount.toLocaleString("en-IN")}`],
    ["Status", <span key="s" style={{ padding: "5px 11px", borderRadius: 999, background: BLUE.greyBg, color: BLUE.grey, fontSize: 12.5, fontWeight: 800 }}>{status}</span>],
    ["Remark", showRemark ? (
      <span key="r" style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 999, fontSize: 12.5, fontWeight: 800,
        background: rel ? BLUE.greenBg : BLUE.redBg, color: rel ? BLUE.green : BLUE.red, transform: `scale(${0.7 + 0.3 * rp})` }}>
        {rel ? <LockOpen size={13} strokeWidth={3} /> : <Lock size={13} strokeWidth={3} />}
        {cur}
      </span>
    ) : <span key="r" style={{ fontSize: 16, fontWeight: 800, color: BLUE.muted }}>…</span>],
  ];
  return (
    <Body title="Application Report">
      <div style={{ background: "#fff", borderRadius: 16, border: `1.5px solid ${BLUE.line}`, overflow: "hidden" }}>
        <div style={{ background: BLUE.sky, padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: fontHeading, fontWeight: 800, fontSize: 16 }}>{company}</div>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#fff", background: BLUE.blue, padding: "3px 8px", borderRadius: 6 }}>IPO</div>
        </div>
        <div style={{ position: "relative", padding: "0 10px 4px" }}>
          {rows.map(([label, value], i) => (
            <div key={label} style={{ height: ROW, display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: i ? `1.5px solid ${BLUE.line}` : "none", padding: "0 6px" }}>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: BLUE.muted }}>{label}</span>
              {typeof value === "string" ? <span style={{ fontSize: 15, fontWeight: 800 }}>{value}</span> : value}
            </div>
          ))}
          {ring > 0 ? (
            <div style={{ position: "absolute", left: 2, right: 2, top: 2 * ROW + slide * ROW + 4, height: ROW - 8, borderRadius: 12,
              border: `3.5px solid ${edge}`, boxShadow: `0 0 0 6px ${edge}22`, opacity: ring, pointerEvents: "none" }} />
          ) : null}
        </div>
      </div>
    </Body>
  );
};
