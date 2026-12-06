export type ClientStage =
  | 'lead'
  | 'free-edit'
  | 'proposal'
  | 'active'
  | 'paused'
  | 'ended';

export const CLIENT_STAGES: ClientStage[] = [
  'lead',
  'free-edit',
  'proposal',
  'active',
  'paused',
  'ended',
];

export type PlanTrack = 'edit' | 'full';
export type PlanTier = 'basic' | 'standard' | 'premium' | 'single' | 'custom';
export type PaymentOption = 'full' | 'half';

export const PLAN_TRACKS: PlanTrack[] = ['edit', 'full'];
export const PLAN_TIERS: PlanTier[] = [
  'basic',
  'standard',
  'premium',
  'single',
  'custom',
];
export const PAYMENT_OPTIONS: PaymentOption[] = ['full', 'half'];

export interface ClientPlan {
  track?: PlanTrack;
  tier?: PlanTier;
  reels?: number;
  price?: number;
  payment?: PaymentOption;
  startedAt?: string | null;
}

export interface MissingField {
  id: string;
  label: string;
  section: string;
  source?: IntakeFieldSource;
}

export interface Completeness {
  pct: number;
  missing: MissingField[];
}

export type JobStatus =
  | 'idea'
  | 'research'
  | 'script'
  | 'client-approval'
  | 'footage'
  | 'editing'
  | 'revision'
  | 'delivered';

export const JOB_STATUSES: JobStatus[] = [
  'idea',
  'research',
  'script',
  'client-approval',
  'footage',
  'editing',
  'revision',
  'delivered',
];

export interface IndexEntry {
  at: string;
  type: 'research' | 'script' | 'chat' | 'delivery' | 'note' | string;
  id: string;
  jobId?: string;
  title: string;
  path?: string;
}

export interface StatusPaymentItem {
  label: string;
  amount: number;
  status: 'pending' | 'paid';
  paidAt: string | null;
}

export interface ClientStatus {
  line: string;
  month: string;
  reelsUsed: number;
  reelsCap: number;
  reelsLeft: number;
  videosUsed: number;
  paymentOption: string;
  payments: {
    paid: number;
    pending: number;
    total: number;
    items?: StatusPaymentItem[];
  };
  openJobs: Array<{ id: string; title: string; status: JobStatus }>;
  last: IndexEntry[];
  completeness?: number;
}

export interface ClientSummary {
  id: string;
  name: string;
  stage: ClientStage;
  plan: ClientPlan;
  completeness: Completeness;
  status: ClientStatus;
  color?: string | null;
}

export interface ClientRecord {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  stage: ClientStage;
  plan: ClientPlan;
  industry?: string;
  language?: string;
  platforms?: string[];
  presenter?: string;
  approver?: string;
  approverContact?: string;
  driveFolder?: string;
  notes?: string;
}

export type IntakeValue = string | string[];

export interface IntakeAnswersFile {
  updatedAt?: string;
  answers: Record<string, IntakeValue>;
}

export interface BrandTokens {
  name?: string;
  theme?: string;
  colors?: Record<string, string>;
  fonts?: {
    heading?: string;
    body?: string;
    files?: Record<string, string>;
  };
  logo?: {
    light?: string;
    dark?: string;
    placement?: string;
  };
  captions?: {
    style?: string;
    activeColor?: string;
    case?: string;
  };
  motion?: string;
}

export interface ClientDetail {
  client: ClientRecord;
  intake: IntakeAnswersFile;
  intakeResolved?: Record<string, IntakeValue>;
  tokens: BrandTokens | null;
  completeness: Completeness;
  status: ClientStatus;
  files: {
    brand: string[];
    assets: string[];
  };
}

export type IntakeFieldType =
  | 'text'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'list'
  | 'url'
  | 'color'
  | 'file';

export type IntakeFieldSource = 'ask' | 'find' | 'studio';

export interface IntakeField {
  id: string;
  label: string;
  type: IntakeFieldType;
  options?: string[];
  /** Counts towards profile completeness; nothing is mandatory. */
  recommended?: boolean;
  accept?: string;
  multiple?: boolean;
  to?: string[];
  source?: IntakeFieldSource;
  ask?: string;
  /** false: another question in the guide already covers this field. */
  guide?: boolean;
  default?: IntakeValue;
}

export interface IntakeSection {
  id: string;
  title: string;
  why: string;
  fields: IntakeField[];
}

export interface IntakeSchema {
  version: number;
  note?: string;
  sections: IntakeSection[];
}

export interface Job {
  id: string;
  clientId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  status: JobStatus;
  revisions: number;
  minutes: number;
  priority: boolean;
  deliveredAt: string | null;
  research: string[];
  scripts: string[];
  output: string;
  notes: string;
}

export type EngineStep =
  | 'new'
  | 'prep'
  | 'tighten'
  | 'mix'
  | 'render'
  | 'status'
  | 'clean';

export interface EngineRun {
  id: string;
  step: EngineStep | string;
  draft?: boolean;
  startedAt: string;
  endedAt: string | null;
  exitCode: number | null;
  ok: boolean | null;
}

export interface EngineRunDetail extends EngineRun {
  text: string;
}

export interface MediaFileItem {
  name: string;
  size: number;
}

export interface JobMediaResponse {
  input: MediaFileItem[];
  output: MediaFileItem[];
  sheet: boolean;
  scaffolded: boolean;
  running: EngineRun | null;
  runs: EngineRun[];
}

export interface BillingPayment {
  label: string;
  amount: number;
  status: 'pending' | 'paid';
  paidAt: string | null;
  method: string;
}

export interface BillingRecord {
  month: string;
  package: string;
  price: number;
  paymentOption?: string;
  payments: BillingPayment[];
  notes: string;
}

export type ChatKind = 'research' | 'script' | 'edit' | 'general';
export type ChatModel = 'sonnet' | 'opus';

export const CHAT_KINDS: ChatKind[] = ['research', 'script', 'edit', 'general'];
export const CHAT_MODELS: ChatModel[] = ['sonnet', 'opus'];

export interface Chat {
  id: string;
  clientId: string;
  jobId?: string | null;
  kind: ChatKind;
  title?: string;
  model: ChatModel;
  plan?: boolean;
  sessionId?: string | null;
  createdAt: string;
  updatedAt: string;
  costUsd: number;
  turns: number;
  busy?: boolean;
  recapAt?: string | null;
  recap?: string | null;
}

export type TurnTokens =
  | number
  | {
      input?: number;
      output?: number;
      cacheRead?: number;
      cacheWrite?: number;
      [key: string]: number | undefined;
    };

export type ChatEvent =
  | { t: 'user'; text: string; at: string }
  | { t: 'assistant'; text: string; at: string }
  | { t: 'tool'; name: string; summary: string; at: string }
  | { t: 'denied'; name: string; summary: string; at: string }
  | { t: 'error'; text: string; at: string }
  | {
      t: 'result';
      costUsd?: number;
      durationMs?: number;
      turnTokens?: TurnTokens;
      at: string;
    }
  | { t: 'system'; text: string; at: string }
  | { t: 'state'; busy: boolean; running: boolean };

export interface ChatLiveState {
  running: boolean;
  busy: boolean;
}

export interface ChatDetail {
  chat: Chat;
  events: ChatEvent[];
  live: ChatLiveState;
}

export interface UsageWindow {
  pct: number;
  resetsAt?: string | null;
}

export interface UsageInfo {
  fiveHour: UsageWindow;
  sevenDay: UsageWindow;
  updatedAt?: string;
  openChats: number;
  busyChats: number;
  maxChats: number;
  perClient?: Record<string, number>;
}

export interface WorkerSummary {
  name: string;
  worker: string;
  startedAt: string;
  sizeBytes: number;
  running: boolean;
  endedAt?: string | null;
  durationMs?: number | null;
  summary?: string | null;
}

export interface WorkerLog {
  name: string;
  text: string;
}

export interface PricingPaymentOption {
  label: string;
  split: Array<{ label: string; pct: number }>;
}

export interface PricingPackage {
  reels: number;
  edit: number;
  full: number;
  extras?: {
    edit?: string[];
    full?: string[];
  };
}

export interface PricingConfig {
  source?: string;
  currency: string;
  reel: {
    unitSeconds: number;
    maxSeconds: number;
    longUnits: number;
    note: string;
  };
  revisionsIncluded: number;
  extraRevision: number;
  priorityPct: number;
  roundTo: number;
  payment: {
    full: PricingPaymentOption;
    half: PricingPaymentOption;
  };
  packages: Record<string, PricingPackage>;
  single: { edit: number; full: number };
  /** More than the biggest package: tiered per-reel rates, plus graphic posts for Full Service (internal, packages.md). */
  custom: {
    tiers: { upTo: number | null; edit: number; full: number }[];
    graphicPost: number;
    graphicsPerReel: number;
    note: string;
  };
}

export interface QuoteRequest {
  track: PlanTrack;
  shortReels: number;
  longReels: number;
  priorityReels?: number;
  extraRevisions?: number;
}

export interface QuotePaymentPlan {
  label: string;
  parts: Array<{ label: string; amount: number }>;
}

export interface QuoteOption {
  label: string;
  kind: 'single' | 'package' | 'custom' | string;
  tier?: string;
  reels: number;
  lines: Array<{ label: string; amount: number }>;
  price: number;
  perReel: number;
  includes: string[];
  notes: string[];
  payment: {
    full: QuotePaymentPlan;
    half: QuotePaymentPlan;
  };
  rate?: number;
}

export interface QuoteResponse {
  options: QuoteOption[];
  warnings: string[];
  input?: {
    track: PlanTrack;
    shortReels: number;
    longReels: number;
    reels: number;
    videos: number;
    priorityReels: number;
    extraRevisions: number;
  };
}

export interface OverviewPipelineItem {
  clientId: string;
  clientName: string;
  color?: string | null;
  jobId: string;
  title: string;
  status: JobStatus;
  updatedAt: string;
}

export interface OverviewDueItem {
  clientId: string;
  clientName: string;
  color?: string | null;
  label: string;
  amount: number;
}

export interface OverviewRecentItem {
  clientId: string;
  clientName: string;
  color?: string | null;
  at: string;
  type: string;
  title: string;
}

export interface OverviewListItem {
  id: string;
  name: string;
  stage: ClientStage;
  completeness: number;
  color?: string | null;
}

export interface OverviewData {
  month: string;
  clients: {
    total: number;
    byStage: Record<string, number>;
  };
  money: {
    billed: number;
    paid: number;
    pending: number;
  };
  reels: {
    used: number;
    cap: number;
  };
  pipeline: OverviewPipelineItem[];
  due: OverviewDueItem[];
  recent: OverviewRecentItem[];
  list: OverviewListItem[];
}

export interface ClientDocMeta {
  path: string;
  title: string;
  status?: string;
  jobId?: string;
  version?: number;
  createdAt?: string;
}

export interface ClientGeneratedDocMeta {
  path: string;
  title: string;
}

export interface ClientDocsResponse {
  notes?: ClientGeneratedDocMeta[];
  generated: ClientGeneratedDocMeta[];
  research: ClientDocMeta[];
  scripts: ClientDocMeta[];
}

export interface ClientDocDetail {
  path: string;
  text: string;
  editable: boolean;
}
