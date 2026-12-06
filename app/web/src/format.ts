import type {
  ClientDetail,
  ClientPlan,
  ClientStage,
  IntakeValue,
  JobStatus,
  PaymentOption,
  PlanTrack,
  PricingConfig,
  QuoteOption,
} from './types';

/** Custom plan price (mirrors server quote()): tiered per-reel rate + graphic posts for Full Service, rounded up. */
export function customPlanPrice(pricing: PricingConfig, track: PlanTrack, reels: number): number {
  const tier = pricing.custom.tiers.find((t) => t.upTo == null || reels <= t.upTo) ?? pricing.custom.tiers[pricing.custom.tiers.length - 1];
  const posts = track === 'full' ? Math.ceil(reels * pricing.custom.graphicsPerReel) : 0;
  const raw = reels * tier[track] + posts * pricing.custom.graphicPost;
  return Math.ceil(raw / pricing.roundTo) * pricing.roundTo;
}

/** Reels in the biggest monthly package; custom starts above it. */
export function topPackageReels(pricing: PricingConfig): number {
  return Math.max(...Object.values(pricing.packages).map((p) => p.reels));
}

export function formatRs(amount?: number | null): string {
  if (amount == null || Number.isNaN(amount)) return '—';
  const rounded = Math.round(amount);
  const formatted = Math.abs(rounded).toLocaleString('en-US');
  return rounded < 0 ? `-Rs ${formatted}` : `Rs ${formatted}`;
}

export function formatPaymentOption(
  payment?: PaymentOption | string | null,
): string {
  if (payment === 'full') return '100% upfront';
  if (payment === 'half') return '50% at start + 50% mid-month';
  return payment ? String(payment) : '';
}

export function reelsForMinutes(minutes?: number | null): number {
  if (!minutes || minutes <= 0) return 1;
  return minutes * 60 > 90 ? 2 : 1;
}

export function formatPlanLabel(plan?: ClientPlan | null): string {
  if (!plan || (!plan.track && !plan.tier)) return 'No plan';
  const trackLabel =
    plan.track === 'edit'
      ? 'Edit'
      : plan.track === 'full'
        ? 'Full'
        : plan.track || '';
  const tierLabel = plan.tier ? capitalizeWord(plan.tier) : '';
  return [trackLabel, tierLabel].filter(Boolean).join(' ') || 'No plan';
}

export function capitalizeWord(word: string): string {
  if (!word) return '';
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function formatClientStage(stage: ClientStage | string): string {
  switch (stage) {
    case 'lead':
      return 'Lead';
    case 'free-edit':
      return 'Free edit';
    case 'proposal':
      return 'Proposal';
    case 'active':
      return 'Active';
    case 'paused':
      return 'Paused';
    case 'ended':
      return 'Ended';
    default:
      return capitalizeWord(stage.replace(/-/g, ' '));
  }
}

export function formatJobStage(status: JobStatus | string): string {
  switch (status) {
    case 'idea':
      return 'Idea';
    case 'research':
      return 'Research';
    case 'script':
      return 'Script';
    case 'client-approval':
      return 'Client approval';
    case 'footage':
      return 'Footage';
    case 'editing':
      return 'Editing';
    case 'revision':
      return 'Revision';
    case 'delivered':
      return 'Delivered';
    default:
      return capitalizeWord(status.replace(/-/g, ' '));
  }
}

export function formatChatKind(kind: string): string {
  switch (kind) {
    case 'research':
      return 'Research';
    case 'script':
      return 'Script';
    case 'edit':
      return 'Edit';
    case 'general':
      return 'General';
    default:
      return capitalizeWord(kind);
  }
}

export function formatHelperName(worker: string): string {
  const lower = worker.toLowerCase();
  if (lower === 'agy') return 'Gemini';
  if (lower === 'oc') return 'DeepSeek';
  return capitalizeWord(worker);
}

export function currentMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatResetTime(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = date.getTime() - Date.now();
  if (diffMs <= 0) return 'now';
  const totalMin = Math.round(diffMs / 60_000);
  if (totalMin < 60) return `in ${totalMin}m`;
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hrs < 24) return mins > 0 ? `in ${hrs}h ${mins}m` : `in ${hrs}h`;
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDurationMs(ms?: number | null): string {
  if (ms == null || Number.isNaN(ms) || ms < 0) return '—';
  const totalSec = Math.round(ms / 1000);
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
}

export function formatBytes(bytes?: number | null): string {
  if (bytes == null || Number.isNaN(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isImagePath(path: string): boolean {
  return /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(path.split('?')[0]);
}

export function isVideoPath(path: string): boolean {
  return /\.(mp4|mov|webm|m4v)$/i.test(path.split('?')[0]);
}

export function fileBasename(path: string): string {
  const parts = path.split('/');
  return parts[parts.length - 1] || path;
}

export function buildUploadPath(
  fieldId: string,
  to: string[] | undefined,
  fileName: string,
): string {
  const dotIdx = fileName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? fileName.slice(dotIdx).toLowerCase() : '';
  const safeBase =
    (dotIdx >= 0 ? fileName.slice(0, dotIdx) : fileName)
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'file';
  const safeName = `${safeBase}${ext}`;

  if (fieldId === 'logo_light') return `brand/logo-light${ext || '.png'}`;
  if (fieldId === 'logo_dark') return `brand/logo-dark${ext || '.png'}`;
  if (fieldId === 'brand_guide_file') return `brand/brand-guide${ext || '.pdf'}`;

  const prefix =
    to?.includes('tokens') || to?.includes('brand') ? 'brand' : 'assets';
  return `${prefix}/${safeName}`;
}

export function isValidHexColor(hex?: string | null): hex is string {
  if (!hex) return false;
  return /^#[0-9a-fA-F]{6}$/.test(hex.trim());
}

export function resolveClientColor(hex?: string | null): string {
  if (isValidHexColor(hex)) return hex.trim();
  return '#2357D9';
}

export function contrastOnColor(hex: string): string {
  if (!isValidHexColor(hex)) return '#FFFFFF';
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.62 ? '#18202B' : '#FFFFFF';
}

export function parseFrontMatter(text: string): {
  meta: Array<[string, string]>;
  body: string;
} {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { meta: [], body: text };
  }
  const rawMeta = match[1];
  const body = match[2];
  const meta: Array<[string, string]> = [];
  for (const line of rawMeta.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const colon = trimmed.indexOf(':');
    if (colon <= 0) continue;
    const key = trimmed.slice(0, colon).trim();
    const val = trimmed.slice(colon + 1).trim();
    meta.push([key, val]);
  }
  return { meta, body };
}

export function formatAnswerSummary(val: IntakeValue | undefined): string {
  if (Array.isArray(val)) return val.join(', ');
  if (typeof val === 'string') return val.trim();
  return '';
}

export function computeNextStep(detail: ClientDetail): {
  label: string;
  to: string;
} {
  const { client, completeness, status } = detail;
  const idEnc = encodeURIComponent(client.id);

  const recommendedMissing = (completeness?.missing ?? []).filter(
    (m) => m.source !== 'studio',
  );
  if ((completeness?.pct ?? 100) < 100 && recommendedMissing.length > 0) {
    const first = recommendedMissing[0];
    return {
      label: `Finish intake (${recommendedMissing.length} recommended left)`,
      to: `/clients/${idEnc}/intake?section=${encodeURIComponent(first.section)}&field=${encodeURIComponent(first.id)}`,
    };
  }

  if (!client.plan?.tier || !client.plan?.track) {
    return {
      label: 'Set monthly plan and pricing',
      to: `/clients/${idEnc}`,
    };
  }

  const openJobs = status.openJobs ?? [];
  if (openJobs.length > 0) {
    const priorityOrder: JobStatus[] = [
      'revision',
      'editing',
      'footage',
      'client-approval',
      'script',
      'research',
      'idea',
    ];
    const nextJob =
      priorityOrder
        .map((st) => openJobs.find((j) => j.status === st))
        .find(Boolean) ?? openJobs[0];

    const actionByStatus: Record<string, string> = {
      idea: 'Start research for',
      research: 'Draft script for',
      script: 'Send for approval:',
      'client-approval': 'Follow up approval on',
      footage: 'Upload or prep footage for',
      editing: 'Finish edit on',
      revision: 'Complete revision on',
    };
    const prefix = actionByStatus[nextJob.status] ?? 'Work on';
    return {
      label: `${prefix} "${nextJob.title}"`,
      to: `/clients/${idEnc}/jobs/${encodeURIComponent(nextJob.id)}`,
    };
  }

  if (
    (status.payments?.pending ?? 0) > 0 &&
    (status.reelsUsed ?? 0) === 0 &&
    (status.videosUsed ?? 0) === 0
  ) {
    return {
      label: 'Collect advance payment or add first job',
      to: `/clients/${idEnc}/jobs`,
    };
  }

  return {
    label: 'Create next video job',
    to: `/clients/${idEnc}/jobs`,
  };
}

export function extractWorkerClosingSummary(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return '';
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i];
    if (/^[-=*#`]+$/.test(line)) continue;
    return line.length > 180 ? `${line.slice(0, 177)}...` : line;
  }
  return '';
}

export function buildWhatsappQuoteText(params: {
  option: QuoteOption;
  track: 'edit' | 'full';
  shortReels: number;
  longReels: number;
  priorityReels?: number;
  extraRevisions?: number;
}): string {
  const {
    option,
    track,
    shortReels,
    longReels,
    priorityReels,
    extraRevisions,
  } = params;
  const lines: string[] = [];
  lines.push(`*${option.label}*`);

  const reelMix: string[] = [];
  if (shortReels > 0) reelMix.push(`${shortReels} up to 90 sec`);
  if (longReels > 0) reelMix.push(`${longReels} up to 3 min (2 reels each)`);
  const mixSuffix = reelMix.length > 0 ? `, ${reelMix.join(' + ')}` : '';
  lines.push(
    `Scope: ${option.reels} reels (${track === 'edit' ? 'Pro Edit' : 'Full Service'}${mixSuffix})`,
  );

  if (priorityReels && priorityReels > 0) {
    lines.push(`Priority 24h reels: ${priorityReels}`);
  }
  if (extraRevisions && extraRevisions > 0) {
    lines.push(`Extra revisions: ${extraRevisions}`);
  }

  if (option.lines && option.lines.length > 0) {
    lines.push('Breakdown:');
    for (const item of option.lines) {
      lines.push(`- ${item.label}: ${formatRs(item.amount)}`);
    }
  }


  lines.push(
    `Total: ${formatRs(option.price)} (${formatRs(option.perReel)} per reel)`,
  );

  if (option.includes && option.includes.length > 0) {
    lines.push(`Includes: ${option.includes.join(', ')}`);
  }

  if (option.payment) {
    lines.push('Payment options:');
    for (const opt of [option.payment.full, option.payment.half]) {
      if (!opt) continue;
      const partsText = opt.parts
        .map((p) => `${p.label}: ${formatRs(p.amount)}`)
        .join(' + ');
      lines.push(`- ${opt.label}: ${partsText}`);
    }
  }

  if (option.notes && option.notes.length > 0) {
    lines.push('Notes:');
    for (const n of option.notes) {
      lines.push(`- ${n}`);
    }
  }
  return lines.join('\n');
}
