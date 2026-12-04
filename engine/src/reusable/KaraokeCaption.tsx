import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { brand, colors, font, formatCaptionCase } from "../theme";
import { CAPTION } from "./layout";
import { clamp01 } from "./timing";

export type CaptionWord = { text: string; start: number; end: number };
export type Caption = { start: number; end: number; text: string; words: CaptionWord[] };

/**
 * Caption band renderer. No background plate. Active word is green.
 * `onFootage` may be a boolean or a function of global time.
 */
export const KaraokeCaption: React.FC<{
  captions: Caption[];
  onFootage: boolean | ((time: number) => boolean);
  bottom?: number;
}> = ({ captions, onFootage, bottom = CAPTION.bottom }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const active = captions.find((caption) => time >= caption.start && time < caption.end);
  if (!active) return null;

  const footage = typeof onFootage === "boolean" ? onFootage : onFootage(time);
  const local = time - active.start;
  const remaining = active.end - time;
  const opacity = Math.min(clamp01(local / 0.05), clamp01(remaining / 0.05));

  return (
    <div
      style={{
        position: "absolute",
        left: 54,
        right: 54,
        bottom,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
        transform: `translateY(${(1 - clamp01(local / 0.1)) * 8}px)`,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: CAPTION.maxWidth,
          fontFamily: font,
          fontSize: CAPTION.fontSize,
          fontWeight: 700,
          lineHeight: CAPTION.lineHeight,
          textAlign: "center",
          letterSpacing: -0.4,
        }}
      >
        {active.words.map((word, index) => {
          const isCurrent = time >= word.start && time < word.end;
          const isPast = time >= word.end;
          const color = footage
            ? isCurrent
              ? brand.captions.activeColorOnFootage
              : isPast
                ? colors.white
                : "rgba(255,255,255,0.72)"
            : isCurrent
              ? brand.captions.activeColorOnLight
              : colors.ink;
          return (
            <React.Fragment key={index}>
              <span
                style={{
                  display: "inline-block",
                  color,
                  opacity: !footage && !isCurrent && !isPast ? 0.42 : 1,
                  margin: "0 5px",
                  transform: isCurrent ? "scale(1.03)" : "scale(1)",
                  textShadow: footage
                    ? isCurrent
                      ? "0 0 22px rgba(125,245,39,0.85), 0 3px 10px rgba(0,0,0,0.85)"
                      : "0 3px 10px rgba(0,0,0,0.80)"
                    : isCurrent
                      ? "0 0 16px rgba(63,191,0,0.35)"
                      : "none",
                  WebkitTextStroke: isCurrent && !footage ? `0.8px ${colors.stroke}` : "0px transparent",
                  paintOrder: "stroke fill",
                }}
              >
                {formatCaptionCase(word.text)}
              </span>{" "}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
