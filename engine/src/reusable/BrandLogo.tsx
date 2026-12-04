// brand-logo — renders the client's logo from tokens.json at its configured safe-area placement.
import React from "react";
import { Img, staticFile } from "remotion";
import { brand, type LogoPlacement } from "../theme";
import { SAFE } from "./layout";

const PLACEMENT_STYLES: Record<Exclude<LogoPlacement, "none">, React.CSSProperties> = {
  "top-right": { top: SAFE.top, right: SAFE.marginX, justifyContent: "flex-end" },
  "top-left": { top: SAFE.top, left: SAFE.marginX, justifyContent: "flex-start" },
  "top-center": { top: SAFE.top, left: SAFE.marginX, right: SAFE.marginX, justifyContent: "center" },
  "bottom-right": { bottom: SAFE.captionBottom + 24, right: SAFE.marginX, justifyContent: "flex-end" },
  "bottom-left": { bottom: SAFE.captionBottom + 24, left: SAFE.marginX, justifyContent: "flex-start" },
  "bottom-center": { bottom: SAFE.captionBottom + 24, left: SAFE.marginX, right: SAFE.marginX, justifyContent: "center" },
};

export const BrandLogo: React.FC<{
  /** True over dark talking-head footage; picks dark-background logo variant when available. */
  onFootage?: boolean;
  placement?: LogoPlacement;
  maxWidth?: number;
  maxHeight?: number;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({
  onFootage = false,
  placement = brand.logo.placement,
  maxWidth = 170,
  maxHeight = 58,
  opacity = 0.92,
  style,
}) => {
  if (placement === "none") return null;
  const darkSurface = onFootage || brand.isDark;
  const chosen = darkSurface
    ? brand.logo.dark || brand.logo.light
    : brand.logo.light || brand.logo.dark;
  if (!chosen) return null;

  const src = /^(https?:|data:|blob:|\/)/.test(chosen) ? chosen : staticFile(chosen);
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 180,
        opacity,
        ...PLACEMENT_STYLES[placement],
        ...style,
      }}
    >
      <Img
        src={src}
        style={{
          maxWidth,
          maxHeight,
          width: "auto",
          height: "auto",
          objectFit: "contain",
        }}
      />
    </div>
  );
};
