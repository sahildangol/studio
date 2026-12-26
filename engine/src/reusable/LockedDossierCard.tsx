// locked-dossier-card — a locked framework or formula: padlock, title, status and blurred-in factor tiles. For the pause
// before a reveal. `open` 0–1 opens the padlock and lights the tiles.
import React from "react";
import { colors, mixHex, rgba } from "../theme";
import { Padlock, Surface, Swap, Tag } from "./LookKit";
import { TONE, fitSize, type } from "./look";

export type DossierFactor = { label: string; sub?: string };

export type LockedDossierCardProps = {
  title: string;
  subtitle?: string;
  statusTag?: string;
  factors: DossierFactor[];
  /** 0–1 breathing of the padlock's halo. */
  pulse?: number;
  open?: number;
  width?: number;
  /** Kept for older scenes; the padlock is always gold. */
  goldColor?: string;
  style?: React.CSSProperties;
};

export const LockedDossierCard: React.FC<LockedDossierCardProps> = ({ title, subtitle, statusTag = "Locked", factors, pulse = 0.5, open = 0, width = 900, style }) => {
  const cols = factors.length > 3 ? 2 : Math.max(1, factors.length);
  const tileW = (width - 88 - (cols - 1) * 18) / cols;
  return (
    <Surface w={width} r={52} lift={3} pad="40px 44px 44px" style={style}>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ borderRadius: 40, padding: 10, boxShadow: `0 0 0 ${10 + pulse * 10}px rgba(246,207,87,${(0.24 - pulse * 0.1).toFixed(3)})`, background: TONE.gold.soft }}><Padlock size={104} open={open} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={type("title", fitSize(title, width - 470, 56))}>{title}</div>
          {subtitle ? <div style={{ ...type("label", 32), marginTop: 8 }}>{subtitle}</div> : null}
        </div>
        {statusTag ? <Swap p={open} from={<Tag tone="gold" size={32} lift={0}>{statusTag}</Tag>} to={<Tag tone="lime" size={32} lift={0}>{statusTag}</Tag>} /> : null}
      </div>
      <div style={{ marginTop: 34, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 18 }}>
        {factors.map((f, i) => (
          <div key={i} style={{ padding: "24px 16px", borderRadius: 28, background: mixHex(TONE.mute.bg, TONE.tint.bg, Math.max(0, Math.min(1, open))), boxShadow: `inset 0 0 0 1.5px ${rgba(colors.ink, 0.06)}`, textAlign: "center", filter: open < 1 ? `blur(${(1 - open) * 7}px)` : undefined }}>
            <div style={type("title", fitSize(f.label, tileW - 40, 42))}>{f.label}</div>
            {f.sub ? <div style={{ ...type("label", 30), marginTop: 6 }}>{f.sub}</div> : null}
          </div>
        ))}
      </div>
    </Surface>
  );
};
