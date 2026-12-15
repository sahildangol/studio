// outro-kit — animated overlay for the shared face outro (assets/outro/signoff_share_follow.mp4, tight face
// crop). Timed to the clip's own words (outro.json signoff.cues), so it attaches to any reel unchanged:
//   "sathi haru lai" → friends pop on a share card · "pariwar lai" → family (home) joins · "share" → paper
//   planes fly to all six, each gets a tick · "FinShark lai" → profile card (real face avatar) · "follow" →
//   finger glides in, taps + FOLLOW → ✓ FOLLOWING with a ring · "dhanyabaad" → a few hearts float up.
// SFX come automatically from outro.json signoff.sfx (scripts/mix.py). Needs work/public/outro → assets/outro.
import React from "react";
import { Img, staticFile } from "remotion";
import { Hand, Heart, House, Send, User } from "lucide-react";
import { colors, font } from "../../../../engine/src/theme";
import { ramp, springIn } from "../../../../engine/src/reusable/motion";
import outro from "../../assets/outro/outro.json";

const C = outro.signoff.cues;
const IN = outro.signoff.in;
const INK = colors.ink;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => k * k * (3 - 2 * k);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const CARD = { x: 90, y: 1062, w: 830, h: 200 };
const SHARE = { x: 175, y: 1145 };
const FRIENDS = [370, 445, 520];
const FAMILY = [690, 765, 840];
const AY = 1135;
const AV_COL = [colors.positive, colors.gold, "#7CC6FF", colors.goldAmber, colors.positive, colors.gold];

const Avatar: React.FC<{ t: number; at: number; x: number; fill: string; tick: number }> = ({ t, at, x, fill, tick }) => {
  const p = springIn(t, at, 220, 13);
  if (p <= 0) return null;
  const k = clamp01((t - tick) / 0.25);
  return (
    <div style={{ position: "absolute", left: x - 42, top: AY - 42, width: 84, height: 84, borderRadius: 99, background: fill, border: `4px solid ${INK}`,
      display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.4 + 0.6 * p + 0.12 * Math.sin(Math.PI * k)})` }}>
      <User size={50} color={INK} strokeWidth={2.6} />
      {t >= tick ? (
        <div style={{ position: "absolute", right: -8, top: -8, width: 34, height: 34, borderRadius: 99, background: colors.positive, border: `3px solid ${INK}`,
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: font, fontWeight: 900, fontSize: 20, color: INK, transform: `scale(${springIn(t, tick, 260, 12)})` }}>✓</div>
      ) : null}
    </div>
  );
};

const Label: React.FC<{ t: number; at: number; x: number; children: React.ReactNode }> = ({ t, at, x, children }) => {
  const p = ramp(t, at, 0.3);
  return p > 0 ? (
    <div style={{ position: "absolute", left: x, top: 1192, transform: "translateX(-50%)", opacity: p, fontFamily: font, fontWeight: 800, fontSize: 34, color: INK, whiteSpace: "nowrap",
      display: "flex", alignItems: "center", gap: 8 }}>{children}</div>
  ) : null;
};

/** Paper plane from the share button to an avatar. */
const Plane: React.FC<{ t: number; at: number; x1: number }> = ({ t, at, x1 }) => {
  const k = (t - at) / 0.42;
  if (k <= 0 || k >= 1) return null;
  const pos = (q: number) => {
    const e = ease(Math.min(1, q));
    return [lerp(SHARE.x + 40, x1, e), lerp(SHARE.y - 20, AY - 30, e) - Math.sin(Math.PI * e) * 110];
  };
  const [x, y] = pos(k);
  const [x2, y2] = pos(k + 0.02);
  const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
  return (
    <div style={{ position: "absolute", left: x - 22, top: y - 22, transform: `rotate(${ang + 45}deg)`, opacity: Math.min(1, (1 - k) * 5) }}>
      <Send size={44} color={colors.captionGreenOnPaper} strokeWidth={2.8} fill={colors.white} />
    </div>
  );
};

/** Overlay for the shared outro. `t` = absolute time, `at` = when the outro clip starts in this reel. */
export const OutroShareFollow: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const c = (k: keyof typeof C) => at + (Number(C[k]) - IN);
  const fr = c("friends");
  const fa = c("family");
  const sh = c("share");
  const fs = c("finshark");
  const fo = c("follow");
  const tap = c("tap");
  const th = c("thanks");
  const cardIn = springIn(t, fr - 0.3, 110, 19); // soft, no bounce (user, 13 Dec: smoother outro)
  const cardOut = ease(ramp(t, fs - 0.35, 0.4));
  const targets = [...FRIENDS, ...FAMILY];
  const folIn = springIn(t, fs - 0.12, 110, 19);
  const folOut = ease(ramp(t, th + 0.6, 0.5));
  const done = t >= tap + 0.08;
  const press = 1 - 0.07 * Math.max(0, 1 - Math.abs(t - tap) / 0.12);
  const ring = clamp01((t - tap) / 0.6);
  const hand = clamp01((t - (fo - 0.1)) / (tap - fo + 0.1));
  const handOut = ramp(t, tap + 0.35, 0.3);
  return (
    <>
      {/* share card: sathi · pariwar · planes */}
      {cardIn > 0 && cardOut < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, cardIn * 1.6) * (1 - cardOut), transform: `translateY(${(1 - cardIn) * 50 - cardOut * 30}px) scale(${1 - 0.04 * cardOut})`, transformOrigin: "505px 1162px" }}>
          <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 44, background: colors.white, border: `4px solid ${INK}`, boxShadow: colors.shadowMedium }} />
          <div style={{ position: "absolute", left: SHARE.x - 56, top: SHARE.y - 56, width: 112, height: 112, borderRadius: 99, background: colors.positive, border: `4px solid ${INK}`,
            display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.12 * Math.sin(Math.PI * clamp01((t - sh) / 0.3))})` }}>
            <Send size={58} color={INK} strokeWidth={2.6} />
          </div>
          <div style={{ position: "absolute", left: 268, top: CARD.y + 34, width: 4, height: CARD.h - 68, borderRadius: 2, background: "rgba(23,33,28,0.15)" }} />
          {FRIENDS.map((x, i) => <Avatar key={`f${i}`} t={t} at={fr + i * 0.1} x={x} fill={AV_COL[i]} tick={sh + 0.42 + i * 0.07} />)}
          <Label t={t} at={fr + 0.2} x={FRIENDS[1]}>Sathi</Label>
          {FAMILY.map((x, i) => <Avatar key={`p${i}`} t={t} at={fa + i * 0.1} x={x} fill={AV_COL[i + 3]} tick={sh + 0.63 + i * 0.07} />)}
          <Label t={t} at={fa + 0.2} x={FAMILY[1]}><House size={32} color={INK} strokeWidth={2.6} />Pariwar</Label>
          {targets.map((x, i) => <Plane key={i} t={t} at={sh + i * 0.07} x1={x} />)}
        </div>
      ) : null}
      {/* follow card: real avatar + FinShark + the button gets tapped */}
      {folIn > 0 && folOut < 1 ? (
        <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, folIn * 1.6) * (1 - folOut), transform: `translateY(${(1 - folIn) * 50}px) scale(${0.96 + 0.04 * folIn})`, transformOrigin: "505px 1162px" }}>
          <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 44, background: colors.white, border: `4px solid ${INK}`, boxShadow: colors.shadowMedium }} />
          {/* the channel's real profile photo (assets/outro/avatar.png, 400 px) in a lime ring */}
          <div style={{ position: "absolute", left: CARD.x + 22, top: CARD.y + 18, width: 164, height: 164, borderRadius: 99, padding: 6, background: colors.positive, border: `4px solid ${INK}`, boxSizing: "border-box" }}>
            <Img src={staticFile("outro/avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 99, display: "block" }} />
          </div>
          <div style={{ position: "absolute", left: CARD.x + 206, top: CARD.y + CARD.h / 2, transform: "translateY(-50%)", fontFamily: font, fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1 }}>FinShark</div>
          <div style={{ position: "absolute", left: 790, top: CARD.y + CARD.h / 2, transform: `translate(-50%, -50%) scale(${press})` }}>
            {ring > 0 && ring < 1 ? <div style={{ position: "absolute", inset: -26 * ring, borderRadius: 999, border: `5px solid ${colors.positive}`, opacity: 1 - ring }} /> : null}
            <div style={{ padding: "18px 30px", borderRadius: 999, background: done ? colors.white : colors.negative, border: `4px solid ${INK}`, fontFamily: font, fontWeight: 900,
              fontSize: 40, color: done ? INK : colors.white, whiteSpace: "nowrap", boxShadow: colors.shadowSoft }}>
              {done ? "✓ Following" : "+ Follow"}
            </div>
          </div>
          {hand > 0 && handOut < 1 ? (
            <div style={{ position: "absolute", left: lerp(980, 800, ease(hand)) - 30, top: lerp(1330, CARD.y + CARD.h / 2 + 10, ease(hand)), opacity: 1 - handOut,
              transform: `rotate(-20deg) scale(${t >= tap && t < tap + 0.15 ? 0.9 : 1})` }}>
              <Hand size={84} color={INK} fill={colors.white} strokeWidth={2.2} />
            </div>
          ) : null}
        </div>
      ) : null}
      {/* dhanyabaad: hearts */}
      {[0, 1, 2].map((i) => {
        const k = (t - th - i * 0.18) / 1.3;
        if (k <= 0 || k >= 1) return null;
        return (
          <div key={i} style={{ position: "absolute", left: 760 + i * 52 - 30, top: 1220 - k * 380 - i * 20, opacity: Math.min(1, k * 6) * (1 - k), transform: `scale(${0.7 + 0.5 * Math.sin(Math.PI * Math.min(1, k * 2))}) rotate(${(i - 1) * 12}deg)` }}>
            <Heart size={64} color={INK} fill={colors.negative} strokeWidth={2.2} />
          </div>
        );
      })}
    </>
  );
};
