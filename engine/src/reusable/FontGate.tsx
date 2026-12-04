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
 * Blocks rendering until default Poppins and any configured client fonts are loaded.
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
