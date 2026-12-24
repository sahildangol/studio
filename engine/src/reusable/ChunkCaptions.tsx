// chunk-captions — short word-chunk captions (AGENTS rule 7).
// ≤maxWords / ≤maxChars per chunk, split at punctuation and pauses; 2-frame fades,
// ≤0.30 s gap bridging, 1.06x spring on the active word; default palette = brand tokens (gold); inkGreen / ink optional.
// Feed it forced-aligned word times (real onsets), not interpolated ASR times.
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { brand, colors, font, formatCaptionCase } from "../theme";
import type { Caption, CaptionWord } from "./KaraokeCaption";
import { SAFE } from "./layout";

const KEYWORD_GOLD = colors.keyword;
type Chunk = { start: number; end: number; words: CaptionWord[] };

export const chunkCaptions = (captions: Caption[], maxWords = 4, maxChars = 26, pauseSplit = 0.45): Chunk[] => {
  const words = captions.flatMap((c) => c.words);
  const out: Chunk[] = [];
  let cur: CaptionWord[] = [];
  const flush = () => {
    if (cur.length) out.push({ start: cur[0].start, end: cur[cur.length - 1].end, words: cur });
    cur = [];
  };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const chars = cur.reduce((n, x) => n + x.text.length + 1, 0) + w.text.length;
    if (cur.length && (cur.length >= maxWords || chars > maxChars || (prev && w.start - prev.end > pauseSplit))) flush();
    cur.push(w);
    if (/[,.?:!]$/.test(w.text)) flush();
  });
  flush();
  return out;
};

export const ChunkCaptions: React.FC<{
  captions: Caption[];
  /** True over talking-head footage (white text), false on paper (ink text). */
  onFootage: boolean;
  /** Lower-case keywords rendered green; any word containing a digit is a keyword too. */
  keywords?: string[];
  maxWords?: number;
  maxChars?: number;
  fontSize?: number;
  /** Real time (s) — defaults to the composition frame. */
  time?: number;
  /** Calm story style: no outlines, no active-word colour flip or pop, soft shadow, gentle keyword tint. */
  calm?: boolean;
  /** Opacity multiplier (fade captions out under a full-screen moment). */
  opacity?: number;
  /** Over footage without a scrim: dark outline + soft shadow on non-keyword words so white text stays legible. */
  strongOnFootage?: boolean;
  /** Caption block width (default 960). Use PLATFORM_SAFE.captionMaxWidth to clear the phone like/comment rail. */
  maxWidth?: number;
  /** "gold" (default): brand keyword colour (tokens) for keywords/numbers + brand active colour. "inkGreen": ink words,
   *  brand-positive keywords/numbers/active word; on footage the chunk sits on a paper pill (FinShark's look).
   *  "ink": all-ink words, for a bright HookCard where coloured words are unreadable. */
  palette?: "inkGreen" | "ink" | "gold";
  /** Calm style only: keyword/number colour (default: brand goldDeep), when the brand colour is too pale on paper. */
  keyColor?: string;
}> = ({ captions, onFootage, keywords = [], maxWords = 4, maxChars = 26, fontSize = 58, time, calm = brand.motion.calm || brand.captions.style === "calm", opacity: mul = 1, strongOnFootage = false, maxWidth = 960, palette = "gold", keyColor = colors.goldDeep }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = time ?? frame / fps;
  const fade = 2 / fps;
  const chunks = useMemo(() => chunkCaptions(captions, maxWords, maxChars), [captions, maxWords, maxChars]);
  const keySet = useMemo(() => new Set(keywords.map((k) => k.toLowerCase())), [keywords]);
  const isKey = (raw: string): boolean => {
    const w = raw.toLowerCase().replace(/[^a-z0-9.,-]/g, "").replace(/[.,]+$/, "");
    return keySet.has(w) || /\d/.test(w);
  };
  const visibleEnd = (i: number): number => {
    const next = chunks[i + 1];
    const gap = next ? next.start - chunks[i].end : Infinity;
    return Math.min(chunks[i].end + (gap <= 0.3 ? gap : 0.12), next?.start ?? Infinity);
  };
  const index = chunks.findIndex((c, i) => now >= c.start && now < visibleEnd(i));
  if (index === -1) return null;
  const chunk = chunks[index];
  const opacity = Math.min(1, (now - chunk.start) / fade, (visibleEnd(index) - now) / fade) * mul;
  const rise = Math.max(0, 1 - (now - chunk.start) / 0.12) * 10;
  return (
    <div
      style={{
        position: "absolute",
        left: 54,
        right: 54,
        bottom: SAFE.captionBottom,
        display: "flex",
        justifyContent: "center",
        opacity,
        transform: `translateY(${rise}px)`,
        zIndex: 200,
      }}
    >
      <div
        style={{
          maxWidth,
          fontFamily: font,
          fontSize,
          fontWeight: 800,
          lineHeight: 1.18,
          letterSpacing: -0.8,
          textAlign: "center",
          ...((calm || palette === "inkGreen" || palette === "ink") && onFootage
            ? { background: colors.paper, borderRadius: 24, padding: "10px 22px 12px", boxShadow: "0 8px 24px rgba(11,15,13,0.22)" } // same paper look as the body captions (user, 13 Dec)
            : {}),
        }}
      >
        {(palette === "inkGreen" || palette === "ink") && !calm
          ? chunk.words.map((w, i) => {
              const active = now >= w.start && now < w.end;
              const green = palette === "inkGreen" && (isKey(w.text) || active);
              const pop = active ? 1 + 0.06 * Math.min(1, (now - w.start) / 0.09) : 1;
              return (
                <span
                  key={`${i}-${w.start}`}
                  style={{
                    display: "inline-block",
                    margin: "0 8px",
                    color: green ? colors.captionGreenOnPaper : colors.ink,
                    fontWeight: 900,
                    transform: `scale(${pop})`,
                  }}
                >
                  {w.text}
                </span>
              );
            })
          : calm
          ? chunk.words.map((w, i) => {
              const upcoming = now < w.start;
              const key = isKey(w.text);
              return (
                <span
                  key={`${i}-${w.start}`}
                  style={{
                    display: "inline-block",
                    margin: "0 7px",
                    fontWeight: key ? 800 : 700,
                    color: key ? keyColor : colors.ink,
                    opacity: upcoming ? 0.4 : 1,
                  }}
                >
                  {formatCaptionCase(w.text)}
                </span>
              );
            })
          : chunk.words.map((w, i) => {
          const active = now >= w.start && now < w.end;
          const upcoming = now < w.start;
          const key = isKey(w.text);
          const pop = active ? 1 + 0.06 * Math.min(1, (now - w.start) / 0.09) : 1;
          const base = onFootage ? "#FFFFFF" : colors.ink;
          const color = key ? KEYWORD_GOLD : active ? (onFootage ? brand.captions.activeColorOnFootage : brand.captions.activeColorOnLight) : base;
          return (
            <span
              key={`${i}-${w.start}`}
              style={{
                display: "inline-block",
                margin: "0 8px",
                color,
                opacity: upcoming ? (onFootage ? 0.6 : 0.4) : 1,
                fontWeight: key || active ? 900 : 800,
                transform: `scale(${pop})`,
                WebkitTextStroke: key ? `2.4px ${colors.stroke}` : onFootage && strongOnFootage ? `2.2px ${colors.stroke}` : onFootage ? "1.5px rgba(0,0,0,0.55)" : undefined,
                paintOrder: "stroke fill",
                textShadow: onFootage ? (strongOnFootage && !key ? "0 3px 14px rgba(0,0,0,0.45)" : "0 4px 14px rgba(0,0,0,0.85)") : "none",
              }}
            >
              {formatCaptionCase(w.text)}
            </span>
          );
        })}
      </div>
    </div>
  );
};
