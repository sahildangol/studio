import type {
  BillingRecord,
  Chat,
  ChatDetail,
  ChatKind,
  ChatModel,
  ClientDetail,
  ClientDocDetail,
  ClientDocsResponse,
  ClientPlan,
  ClientStage,
  ClientSummary,
  EngineRun,
  EngineRunDetail,
  EngineStep,
  IndexEntry,
  IntakeSchema,
  IntakeValue,
  Job,
  JobMediaResponse,
  JobStatus,
  OverviewData,
  PricingConfig,
  QuoteRequest,
  QuoteResponse,
  UsageInfo,
  WorkerLog,
  WorkerSummary,
} from './types';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return 'Unexpected error';
}

async function parseErrorResponse(res: Response): Promise<string> {
  const text = await res.text().catch(() => '');
  if (text) {
    try {
      const parsed = JSON.parse(text) as { error?: unknown; message?: unknown };
      if (typeof parsed.error === 'string' && parsed.error.trim()) {
        return parsed.error;
      }
      if (typeof parsed.message === 'string' && parsed.message.trim()) {
        return parsed.message;
      }
    } catch {
      // plain text error response
    }
    if (text.length < 300) return text;
  }
  return `Request failed (${res.status}${res.statusText ? ` ${res.statusText}` : ''})`;
}

async function requestJson<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      ...options,
      headers: {
        ...(options?.body && !(options.body instanceof Blob)
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...options?.headers,
      },
    });
  } catch (err) {
    throw new ApiError(
      err instanceof Error ? err.message : 'Network error reaching Studio server',
      0,
    );
  }

  if (!res.ok) {
    const msg = await parseErrorResponse(res);
    throw new ApiError(msg, res.status);
  }

  const text = await res.text();
  if (!text) return {} as T;
  return JSON.parse(text) as T;
}

export const api = {
  // Overview
  getOverview(): Promise<OverviewData> {
    return requestJson<OverviewData>('/api/overview');
  },

  // Clients
  listClients(): Promise<ClientSummary[]> {
    return requestJson<ClientSummary[]>('/api/clients');
  },

  createClient(name: string): Promise<ClientDetail> {
    return requestJson<ClientDetail>('/api/clients', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  deleteClient(id: string, confirmName: string): Promise<{ ok: boolean; trashedTo: string }> {
    return requestJson<{ ok: boolean; trashedTo: string }>(`/api/clients/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      body: JSON.stringify({ confirmName }),
    });
  },

  getClient(id: string): Promise<ClientDetail> {
    return requestJson<ClientDetail>(`/api/clients/${encodeURIComponent(id)}`);
  },

  patchClient(
    id: string,
    patch: { stage?: ClientStage; plan?: ClientPlan; notes?: string },
  ): Promise<ClientDetail> {
    return requestJson<ClientDetail>(`/api/clients/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  putIntake(
    id: string,
    answers: Record<string, IntakeValue>,
  ): Promise<ClientDetail> {
    return requestJson<ClientDetail>(
      `/api/clients/${encodeURIComponent(id)}/intake`,
      {
        method: 'PUT',
        body: JSON.stringify({ answers }),
      },
    );
  },

  uploadFile(
    clientId: string,
    targetPath: string,
    file: File,
  ): Promise<{ path: string }> {
    return requestJson<{ path: string }>(
      `/api/clients/${encodeURIComponent(clientId)}/files?path=${encodeURIComponent(targetPath)}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
        },
        body: file,
      },
    );
  },

  getIntakeSchema(): Promise<IntakeSchema> {
    return requestJson<IntakeSchema>('/api/schema/intake');
  },

  // Documents & Memory
  getClientDocs(clientId: string): Promise<ClientDocsResponse> {
    return requestJson<ClientDocsResponse>(
      `/api/clients/${encodeURIComponent(clientId)}/docs`,
    );
  },

  getClientDoc(clientId: string, docPath: string): Promise<ClientDocDetail> {
    return requestJson<ClientDocDetail>(
      `/api/clients/${encodeURIComponent(clientId)}/doc?path=${encodeURIComponent(docPath)}`,
    );
  },

  putClientDoc(
    clientId: string,
    docPath: string,
    text: string,
  ): Promise<{ path: string }> {
    return requestJson<{ path: string }>(
      `/api/clients/${encodeURIComponent(clientId)}/doc?path=${encodeURIComponent(docPath)}`,
      {
        method: 'PUT',
        body: JSON.stringify({ text }),
      },
    );
  },

  getClientMemory(clientId: string): Promise<IndexEntry[]> {
    return requestJson<IndexEntry[]>(
      `/api/clients/${encodeURIComponent(clientId)}/memory`,
    );
  },

  // Jobs & Engine
  listJobs(clientId: string): Promise<Job[]> {
    return requestJson<Job[]>(
      `/api/clients/${encodeURIComponent(clientId)}/jobs`,
    );
  },

  createJob(
    clientId: string,
    payload: { title: string; priority?: boolean },
  ): Promise<Job> {
    return requestJson<Job>(
      `/api/clients/${encodeURIComponent(clientId)}/jobs`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  patchJob(
    clientId: string,
    jobId: string,
    patch: {
      status?: JobStatus;
      minutes?: number;
      revisions?: number;
      notes?: string;
      title?: string;
      priority?: boolean;
    },
  ): Promise<Job> {
    return requestJson<Job>(
      `/api/clients/${encodeURIComponent(clientId)}/jobs/${encodeURIComponent(jobId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      },
    );
  },

  getJobMedia(clientId: string, jobId: string): Promise<JobMediaResponse> {
    return requestJson<JobMediaResponse>(
      `/api/clients/${encodeURIComponent(clientId)}/jobs/${encodeURIComponent(jobId)}/media`,
    );
  },

  uploadJobInput(
    clientId: string,
    jobId: string,
    name: string,
    file: File,
  ): Promise<{ name: string }> {
    return requestJson<{ name: string }>(
      `/api/clients/${encodeURIComponent(clientId)}/jobs/${encodeURIComponent(jobId)}/input?name=${encodeURIComponent(name)}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
        },
        body: file,
      },
    );
  },

  runJobEngine(
    clientId: string,
    jobId: string,
    payload: { step: EngineStep; draft?: boolean },
  ): Promise<EngineRun> {
    return requestJson<EngineRun>(
      `/api/clients/${encodeURIComponent(clientId)}/jobs/${encodeURIComponent(jobId)}/engine`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  getJobRun(
    clientId: string,
    jobId: string,
    runId: string,
  ): Promise<EngineRunDetail> {
    return requestJson<EngineRunDetail>(
      `/api/clients/${encodeURIComponent(clientId)}/jobs/${encodeURIComponent(jobId)}/runs/${encodeURIComponent(runId)}`,
    );
  },

  // Billing
  getBilling(clientId: string, month: string): Promise<BillingRecord> {
    return requestJson<BillingRecord>(
      `/api/clients/${encodeURIComponent(clientId)}/billing/${encodeURIComponent(month)}`,
    );
  },

  putBilling(
    clientId: string,
    month: string,
    billing: BillingRecord,
  ): Promise<BillingRecord> {
    return requestJson<BillingRecord>(
      `/api/clients/${encodeURIComponent(clientId)}/billing/${encodeURIComponent(month)}`,
      {
        method: 'PUT',
        body: JSON.stringify(billing),
      },
    );
  },

  // Chats
  listChats(clientId: string): Promise<Chat[]> {
    return requestJson<Chat[]>(
      `/api/clients/${encodeURIComponent(clientId)}/chats`,
    );
  },

  createChat(
    clientId: string,
    payload: {
      kind: ChatKind;
      jobId?: string;
      model?: ChatModel;
      title?: string;
    },
  ): Promise<Chat> {
    return requestJson<Chat>(
      `/api/clients/${encodeURIComponent(clientId)}/chats`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  getChat(chatId: string): Promise<ChatDetail> {
    return requestJson<ChatDetail>(`/api/chats/${encodeURIComponent(chatId)}`);
  },

  sendMessage(chatId: string, text: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/chats/${encodeURIComponent(chatId)}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({ text }),
      },
    );
  },

  stopChat(chatId: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/chats/${encodeURIComponent(chatId)}/stop`,
      { method: 'POST' },
    );
  },

  patchChat(
    chatId: string,
    patch: { model?: ChatModel; title?: string },
  ): Promise<Chat> {
    return requestJson<Chat>(`/api/chats/${encodeURIComponent(chatId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  setChatPlan(chatId: string, on: boolean): Promise<Chat> {
    return requestJson<Chat>(`/api/chats/${encodeURIComponent(chatId)}/plan`, {
      method: 'POST',
      body: JSON.stringify({ on }),
    });
  },

  approvePlan(chatId: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/chats/${encodeURIComponent(chatId)}/approve`,
      { method: 'POST' },
    );
  },

  wrapChat(chatId: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/chats/${encodeURIComponent(chatId)}/wrap`,
      { method: 'POST' },
    );
  },

  createChatFromCheckpoint(
    clientId: string,
    fromChatId: string,
  ): Promise<Chat> {
    return requestJson<Chat>(
      `/api/clients/${encodeURIComponent(clientId)}/chats/from-checkpoint`,
      {
        method: 'POST',
        body: JSON.stringify({ fromChatId }),
      },
    );
  },

  // Usage, workers, pricing
  getUsage(): Promise<UsageInfo> {
    return requestJson<UsageInfo>('/api/usage');
  },

  listWorkers(): Promise<WorkerSummary[]> {
    return requestJson<WorkerSummary[]>('/api/workers');
  },

  getWorkerLog(name: string): Promise<WorkerLog> {
    return requestJson<WorkerLog>(`/api/workers/${encodeURIComponent(name)}`);
  },

  getPricing(): Promise<PricingConfig> {
    return requestJson<PricingConfig>('/api/pricing');
  },

  getQuote(payload: QuoteRequest, signal?: AbortSignal): Promise<QuoteResponse> {
    return requestJson<QuoteResponse>('/api/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
      signal,
    });
  },
};

export const BRAND_EXTRACT_PROMPT =
  "Use the brand-extract skill to draft the empty 'find' fields from their links, then show me the table to confirm.";

export async function startBrandExtractChat(clientId: string): Promise<Chat> {
  const chat = await api.createChat(clientId, {
    kind: 'general',
    title: 'Brand extract',
  });
  await api.sendMessage(chat.id, BRAND_EXTRACT_PROMPT);
  return chat;
}

export function clientFileUrl(clientId: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `/api/clients/${encodeURIComponent(clientId)}/files?path=${encodeURIComponent(path)}`;
}

export function jobFileUrl(
  clientId: string,
  jobId: string,
  path: string,
): string {
  return `/api/clients/${encodeURIComponent(clientId)}/jobs/${encodeURIComponent(jobId)}/file?path=${encodeURIComponent(path)}`;
}

export function chatEventsUrl(chatId: string): string {
  return `/api/chats/${encodeURIComponent(chatId)}/events`;
}
