// Preview for the price-day parts (1080×1920). From engine/: bundle this index.ts, then still PriceDay-Parts.
import React from "react";
import { Composition, useCurrentFrame } from "remotion";
import { colors, font } from "../../../../../../engine/src/theme";
import { FontGate } from "../../../../../../engine/src/reusable/FontGate";
import { PaperScene } from "../../../../../../engine/src/reusable/SceneShell";
import { BankNode, CashStack, FlowArrow, GoldBar, GoldStack, VaultRing } from "..";

const Parts: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return (
    <FontGate>
      <PaperScene>
        <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: 30, color: colors.muted, letterSpacing: 2 }}>PRICE-DAY PARTS</div>
        <div style={{ position: "absolute", left: 540 - 260, top: 330 }}>
          <VaultRing size={520} spin={t * 12} opacity={0.5} />
        </div>
        <div style={{ position: "absolute", left: 540 - 150, top: 530 }}>
          <GoldBar w={300} h={110} label="1 TOLA" shine={(t % 2) / 2} />
        </div>
        <div style={{ position: "absolute", left: 140, top: 980 }}>
          <GoldStack rows={3} scale={0.8} />
        </div>
        <div style={{ position: "absolute", left: 760, top: 980 }}>
          <CashStack h={170} />
        </div>
        <div style={{ position: "absolute", left: 90, top: 1330, display: "flex", alignItems: "center", gap: 20 }}>
          <BankNode label="NRB" sub="Rastra Bank" w={280} />
          <FlowArrow w={220} p={Math.min(1, t / 1.5)} label="dar" />
          <BankNode label="Bank" sub="tapai ko" w={280} />
        </div>
      </PaperScene>
    </FontGate>
  );
};

export const RemotionRoot: React.FC = () => <Composition id="PriceDay-Parts" component={Parts} defaultProps={{ stills: [3] }} durationInFrames={120} fps={30} width={1080} height={1920} />;
