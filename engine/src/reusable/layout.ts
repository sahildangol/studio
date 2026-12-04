// Shared layout contract for 1080x1920 vertical reels.
export const CANVAS = { width: 1080, height: 1920, fps: 30 } as const;

export const SAFE = {
  marginX: 72,
  top: 180,
  contentTop: 430,
  /** No card, chart, label or chip may cross this line. */
  lowerThirdMaxY: 1290,
  /** Caption block bottom offset. */
  captionBottom: 480,
  captionBand: [1327, 1440] as const,
  /** Reserved for TikTok / Reels description and UI. */
  platformUiBottom: 480,
} as const;

export const CAPTION = {
  fontSize: 44,
  lineHeight: 1.28,
  maxWidth: 940,
  maxLines: 2,
  bottom: SAFE.captionBottom,
} as const;
