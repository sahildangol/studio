import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { brand } from "../theme";

const POPPINS_WEIGHTS: [string, number][] = [
  ["Poppins-Regular.ttf", 400],
  ["Poppins-Medium.ttf", 500],
  ["Poppins-SemiBold.ttf", 600],
  ["Poppins-Bold.ttf", 700],
  ["Poppins-ExtraBold.ttf", 800],
  ["Poppins-Black.ttf", 900],
];

/** Poppins italics (real ones: without them the browser slants the upright letters). */
const POPPINS_ITALICS: [string, number][] = [
  ["Poppins-MediumItalic.ttf", 500],
  ["Poppins-SemiBoldItalic.ttf", 600],
  ["Poppins-BoldItalic.ttf", 700],
  ["Poppins-ExtraBoldItalic.ttf", 800],
  ["Poppins-BlackItalic.ttf", 900],
];

/** Extra families every reel can use through `type()` in look.ts: Devanagari text, official notices, numbers, quotes. */
const EXTRA_FACES: [string, string, number, "normal" | "italic"][] = [
  ["Mukta", "Mukta-Medium.ttf", 500, "normal"],
  ["Mukta", "Mukta-SemiBold.ttf", 600, "normal"],
  ["Mukta", "Mukta-Bold.ttf", 700, "normal"],
  ["Mukta", "Mukta-ExtraBold.ttf", 800, "normal"],
  ["Tiro Devanagari Hindi", "TiroDevanagariHindi-Regular.ttf", 400, "normal"],
  ["IBM Plex Mono", "IBMPlexMono-Medium.ttf", 500, "normal"],
  ["IBM Plex Mono", "IBMPlexMono-SemiBold.ttf", 600, "normal"],
  ["Instrument Serif", "InstrumentSerif-Regular.ttf", 400, "normal"],
  ["Instrument Serif", "InstrumentSerif-Italic.ttf", 400, "italic"],
];

const buildFontCss = (): { css: string; loads: Promise<FontFace[]>[] } => {
  const rules: string[] = [];
  const loadSpecs: string[] = [];
  const familiesLoaded = new Set<string>();

  for (const face of brand.fonts.faces) {
    const url = /^(https?:|data:|blob:|\/)/.test(face.src) ? face.src : staticFile(face.src);
    rules.push(`@font-face {
  font-family: '${face.family.replace(/'/g, "\\'")}';
  src: url('${url}') format('${face.format}');
  font-weight: ${face.weight};
  font-style: normal;
  font-display: block;
}`);
    const w = face.weight.includes(" ") ? "400" : face.weight;
    loadSpecs.push(`${w} 40px "${face.family}"`);
    familiesLoaded.add(face.family);
  }

  const needsPoppins =
    brand.fonts.heading === "Poppins" ||
    brand.fonts.body === "Poppins" ||
    !familiesLoaded.has(brand.fonts.heading) ||
    !familiesLoaded.has(brand.fonts.body);

  if (needsPoppins && brand.fonts.hasDefaultPoppins) {
    for (const [file, weight] of POPPINS_WEIGHTS) {
      rules.push(`@font-face {
  font-family: 'Poppins';
  src: url('${staticFile(`fonts/${file}`)}') format('truetype');
  font-weight: ${weight};
  font-style: normal;
  font-display: block;
}`);
      loadSpecs.push(`${weight} 40px Poppins`);
    }
  }

  if (brand.fonts.hasDefaultPoppins) {
    const extra: [string, string, number, "normal" | "italic"][] = [...(needsPoppins ? POPPINS_ITALICS.map(([file, w]): [string, string, number, "italic"] => ["Poppins", file, w, "italic"]) : []), ...EXTRA_FACES];
    for (const [family, file, weight, style] of extra) {
      if (family !== "Poppins" && familiesLoaded.has(family)) continue; // the client brings its own files for this family
      rules.push(`@font-face {
  font-family: '${family}';
  src: url('${staticFile(`fonts/${file}`)}') format('truetype');
  font-weight: ${weight};
  font-style: ${style};
  font-display: block;
}`);
      loadSpecs.push(`${style} ${weight} 40px "${family}"`);
    }
  }

  // Ensure any named font (e.g. system/web fonts without explicit files) is checked safely.
  if (!familiesLoaded.has(brand.fonts.heading) && brand.fonts.heading !== "Poppins") {
    loadSpecs.push(`700 40px "${brand.fonts.heading}"`);
  }
  if (!familiesLoaded.has(brand.fonts.body) && brand.fonts.body !== "Poppins") {
    loadSpecs.push(`400 40px "${brand.fonts.body}"`);
  }

  const uniqueSpecs = Array.from(new Set(loadSpecs));
  const loads = uniqueSpecs.map((spec) => document.fonts.load(spec).catch(() => [] as FontFace[]));
  return { css: rules.join("\n"), loads };
};

/**
 * Blocks rendering until Poppins, the extra families and any configured client fonts are loaded.
 */
export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading brand fonts"));

  useEffect(() => {
    const { css, loads } = buildFontCss();
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    Promise.all([...loads, document.fonts.ready])
      .then(() => {
        setReady(true);
        continueRender(handle);
      })
      .catch(() => {
        setReady(true);
        continueRender(handle);
      });
    return () => style.remove();
  }, [handle]);

  return ready ? <>{children}</> : null;
};
