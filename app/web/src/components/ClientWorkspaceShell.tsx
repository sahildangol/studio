import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Link, Outlet, useLocation, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import {
  computeNextStep,
  contrastOnColor,
  currentMonth,
  formatChatKind,
  formatClientStage,
  formatPlanLabel,
  formatRs,
  resolveClientColor,
} from '../format';
import { useStudio } from '../studioContext';
import type { BillingRecord, Chat, ClientDetail, Job } from '../types';
import { AppShell } from './AppShell';
import type { Crumb } from './Breadcrumbs';

interface ClientWorkspaceContextValue {
  clientId: string;
  detail: ClientDetail | null;
  billing: BillingRecord | null;
  loading: boolean;
  error: string | null;
  refreshClient: () => Promise<void>;
  refreshBilling: (month?: string) => Promise<void>;
  setDetail: (detail: ClientDetail) => void;
  setBilling: (billing: BillingRecord | null) => void;
  /** Jobs and chats for the sidebar, breadcrumbs and palette. */
  jobs: Job[];
  chats: Chat[];
  /** Call after creating/renaming/moving a job or chat. */
  refreshNav: () => Promise<void>;
}

const ClientWorkspaceContext = createContext<ClientWorkspaceContextValue>({
  clientId: '',
  detail: null,
  billing: null,
  loading: true,
  error: null,
  refreshClient: async () => {},
  refreshBilling: async () => {},
  setDetail: () => {},
  setBilling: () => {},
  jobs: [],
  chats: [],
  refreshNav: async () => {},
});

export function useClientWorkspace(): ClientWorkspaceContextValue {
  return useContext(ClientWorkspaceContext);
}

const SECTION_LABELS: Record<string, string> = {
  brand: 'Brand',
  jobs: 'Jobs',
  notes: 'Notes',
  docs: 'Documents',
  chats: 'Chats',
  memory: 'Memory',
  intake: 'Intake',
};

function useClientCrumbs(
  clientId: string,
  name: string,
  jobs: Job[],
  chats: Chat[],
): Crumb[] {
  const { pathname } = useLocation();
  const idEnc = encodeURIComponent(clientId);
  const base = `/clients/${idEnc}`;
  const rest = pathname.startsWith(base)
    ? pathname.slice(base.length).split('/').filter(Boolean)
    : [];
  const crumbs: Crumb[] = [{ label: 'Clients', to: '/' }];
  if (rest.length === 0) {
    crumbs.push({ label: name });
    return crumbs;
  }
  crumbs.push({ label: name, to: base });
  const [section, itemId] = rest;
  const sectionLabel = SECTION_LABELS[section] ?? section;
  if (!itemId) {
    crumbs.push({ label: sectionLabel });
    return crumbs;
  }
  crumbs.push({ label: sectionLabel, to: `${base}/${section}` });
  const decoded = decodeURIComponent(itemId);
  if (section === 'jobs') {
    crumbs.push({ label: jobs.find((j) => j.id === decoded)?.title ?? 'Job' });
  } else if (section === 'chats') {
    const chat = chats.find((c) => c.id === decoded);
    crumbs.push({
      label: chat ? chat.title || `${formatChatKind(chat.kind)} chat` : 'Chat',
    });
  } else {
    crumbs.push({ label: decoded });
  }
  return crumbs;
}

export function ClientWorkspaceShell({
  clientId,
  children,
}: {
  clientId: string;
  /** @deprecated ignored; the sidebar derives the active item from the URL */
  activeTab?: string;
  children: ReactNode;
}) {
  const { setClientColor, refreshClients } = useStudio();
  const location = useLocation();
  const [detail, setDetailState] = useState<ClientDetail | null>(null);
  const [billing, setBilling] = useState<BillingRecord | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const setDetail = useCallback(
    (next: ClientDetail) => {
      setDetailState(next);
      setClientColor(next.client.id, next.tokens?.colors?.primary);
    },
    [setClientColor],
  );

  const refreshNav = useCallback(async () => {
    if (!clientId) return;
    const [j, c] = await Promise.all([
      api.listJobs(clientId).catch(() => null),
      api.listChats(clientId).catch(() => null),
    ]);
    if (j) setJobs(j);
    if (c) setChats(c);
  }, [clientId]);

  const refreshBilling = useCallback(
    async (month?: string) => {
      if (!clientId) return;
      const targetMonth = month || detail?.status?.month || currentMonth();
      try {
        setBilling(await api.getBilling(clientId, targetMonth));
      } catch {
        // keep the last billing on a transient failure
      }
    },
    [clientId, detail?.status?.month],
  );

  const refreshClient = useCallback(async () => {
    if (!clientId) return;
    try {
      const nextDetail = await api.getClient(clientId);
      setDetail(nextDetail);
      setError(null);
      const month = nextDetail.status?.month || currentMonth();
      const [b] = await Promise.all([
        api.getBilling(clientId, month).catch(() => null),
        refreshClients(),
        refreshNav(),
      ]);
      if (b) setBilling(b);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [clientId, refreshClients, refreshNav, setDetail]);

  useEffect(() => {
    if (!clientId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setJobs([]);
    setChats([]);

    async function load() {
      try {
        const nextDetail = await api.getClient(clientId);
        if (cancelled) return;
        setDetail(nextDetail);
        const month = nextDetail.status?.month || currentMonth();
        const b = await api.getBilling(clientId, month).catch(() => null);
        if (!cancelled) {
          setBilling(b);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [clientId, setDetail]);

  // Keep sidebar jobs/chats fresh as the user moves around the client.
  useEffect(() => {
    void refreshNav();
  }, [refreshNav, location.pathname]);

  const primaryColor = resolveClientColor(detail?.tokens?.colors?.primary);
  const clientStyle = {
    '--client': primaryColor,
    '--client-fg': contrastOnColor(primaryColor),
  } as CSSProperties;

  const name = detail?.client.name || clientId || 'Client';
  const crumbs = useClientCrumbs(clientId, name, jobs, chats);
  const isChat = /\/chats\/[^/]+$/.test(location.pathname);

  const ctx: ClientWorkspaceContextValue = {
    clientId,
    detail,
    billing,
    loading,
    error,
    refreshClient,
    refreshBilling,
    setDetail,
    setBilling,
    jobs,
    chats,
    refreshNav,
  };

  return (
    <ClientWorkspaceContext.Provider value={ctx}>
      <AppShell
        activeClientId={clientId}
        crumbs={crumbs}
        clientNav={{ jobs, chats, detail }}
        style={clientStyle}
        statusLine={detail ? <ClientStatusLine detail={detail} /> : null}
      >
        <div className={isChat ? 'client-body client-body-chat' : 'client-body'}>
          {loading && !detail ? (
            <p className="muted" role="status">
              Loading client…
            </p>
          ) : error && !detail ? (
            <div className="stack-md">
              <div className="error-banner">
                Couldn’t load this client: {error}. Check that the studio server is
                running, then reload.
              </div>
              <div>
                <Link to="/" className="btn">
                  Back to Today
                </Link>
              </div>
            </div>
          ) : (
            children
          )}
        </div>
      </AppShell>
    </ClientWorkspaceContext.Provider>
  );
}

function ClientStatusLine({ detail }: { detail: ClientDetail }) {
  const { client, status } = detail;
  const next = computeNextStep(detail);
  const used = status?.reelsUsed ?? 0;
  const cap = status?.reelsCap ?? 0;
  const paid = status?.payments?.paid ?? 0;
  const total = status?.payments?.total ?? 0;
  const pending = status?.payments?.pending ?? 0;
  return (
    <dl className="status-line">
      <div>
        <dt className="sr-only">Stage</dt>
        <dd>
          <span className={`tag stage-${client.stage}`}>
            {formatClientStage(client.stage)}
          </span>
        </dd>
      </div>
      <div>
        <dt>Plan</dt>
        <dd>{formatPlanLabel(client.plan)}</dd>
      </div>
      {cap > 0 && (
        <div>
          <dt>Reels</dt>
          <dd className="tabular">
            {used} of {cap}
            <span className="meter status-meter" aria-hidden="true">
              <span
                className={`meter-fill${used > cap ? ' over' : ''}`}
                style={{ width: `${Math.min(100, (used / cap) * 100)}%` }}
              />
            </span>
          </dd>
        </div>
      )}
      {total > 0 && (
        <div>
          <dt>Paid</dt>
          <dd className="tabular">
            {formatRs(paid)} of {formatRs(total)}
            {pending > 0 && <span className="tally tally-amber" title="Payment due" />}
          </dd>
        </div>
      )}
      <div className="status-next">
        <dt>Next</dt>
        <dd>
          <Link to={next.to}>{next.label}</Link>
        </dd>
      </div>
    </dl>
  );
}

export function ClientWorkspaceRoute() {
  const { id = '' } = useParams<{ id: string }>();
  return (
    <ClientWorkspaceShell clientId={id}>
      <Outlet />
    </ClientWorkspaceShell>
  );
}
