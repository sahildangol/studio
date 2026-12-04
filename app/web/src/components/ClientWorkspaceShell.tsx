import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import {
  contrastOnColor,
  currentMonth,
  formatClientStage,
  formatPlanLabel,
  formatRs,
  resolveClientColor,
} from '../format';
import { useStudio } from '../studioContext';
import type { BillingRecord, ClientDetail } from '../types';
import { AppShell } from './AppShell';
import { ClientSlate } from './ClientSlate';
import { PageErrorBoundary } from './PageErrorBoundary';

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
});

export function useClientWorkspace(): ClientWorkspaceContextValue {
  return useContext(ClientWorkspaceContext);
}

export function ClientWorkspaceShell({
  clientId,
  activeTab,
  children,
}: {
  clientId: string;
  activeTab?:
    | 'overview'
    | 'brand'
    | 'jobs'
    | 'docs'
    | 'chats'
    | 'memory'
    | 'intake';
  children: ReactNode;
}) {
  const { setClientColor, refreshClients } = useStudio();
  const [detail, setDetailState] = useState<ClientDetail | null>(null);
  const [billing, setBilling] = useState<BillingRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const setDetail = useCallback(
    (next: ClientDetail) => {
      setDetailState(next);
      setClientColor(next.client.id, next.tokens?.colors?.primary);
    },
    [setClientColor],
  );

  const refreshBilling = useCallback(
    async (month?: string) => {
      if (!clientId) return;
      const targetMonth = month || detail?.status?.month || currentMonth();
      try {
        const b = await api.getBilling(clientId, targetMonth);
        setBilling(b);
      } catch {
        // leave billing untouched on transient failure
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
      ]);
      if (b) setBilling(b);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [clientId, refreshClients, setDetail]);

  useEffect(() => {
    if (!clientId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);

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

  const primaryColor = resolveClientColor(detail?.tokens?.colors?.primary);
  const clientStyle = {
    '--client': primaryColor,
    '--client-fg': contrastOnColor(primaryColor),
  } as CSSProperties;

  const idEnc = encodeURIComponent(clientId);

  return (
    <ClientWorkspaceContext.Provider
      value={{
        clientId,
        detail,
        billing,
        loading,
        error,
        refreshClient,
        refreshBilling,
        setDetail,
        setBilling,
      }}
    >
      <AppShell activeClientId={clientId}>
        <div className="client-bay" style={clientStyle}>
          <header className="client-header">
            <div className="client-header-top">
              <div className="client-title-group">
                <span
                  className="client-header-swatch"
                  style={{ backgroundColor: primaryColor }}
                  aria-hidden="true"
                />
                <div className="client-title-text">
                  <h1 className="client-title">
                    {detail?.client.name || clientId || 'Client'}
                  </h1>
                  {detail && (
                    <div className="client-header-meta">
                      <span>{formatPlanLabel(detail.client.plan)}</span>
                      {detail.client.plan?.reels != null && (
                        <span className="tabular">
                          {detail.client.plan.reels} reels/mo
                        </span>
                      )}
                      {detail.client.plan?.price != null && (
                        <span className="tabular">
                          {formatRs(detail.client.plan.price)}
                        </span>
                      )}
                      <span
                        className={`stage-tag stage-${detail.client.stage}`}
                      >
                        {formatClientStage(detail.client.stage)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {clientId && (
                <div className="client-header-actions">
                  <Link
                    to={`/clients/${idEnc}/intake`}
                    className={`btn btn-sm${activeTab === 'intake' ? ' btn-primary' : ''}`}
                  >
                    Intake
                  </Link>
                </div>
              )}
            </div>

            {clientId && (
              <nav className="client-tabs" aria-label="Client sections">
                <NavLink
                  to={`/clients/${idEnc}`}
                  end
                  className={({ isActive }) =>
                    `client-tab${
                      activeTab
                        ? activeTab === 'overview'
                          ? ' active'
                          : ''
                        : isActive
                          ? ' active'
                          : ''
                    }`
                  }
                >
                  Overview
                </NavLink>
                <NavLink
                  to={`/clients/${idEnc}/brand`}
                  className={({ isActive }) =>
                    `client-tab${
                      activeTab === 'brand' || (!activeTab && isActive)
                        ? ' active'
                        : ''
                    }`
                  }
                >
                  Brand
                </NavLink>
                <NavLink
                  to={`/clients/${idEnc}/jobs`}
                  className={({ isActive }) =>
                    `client-tab${
                      activeTab === 'jobs' || (!activeTab && isActive)
                        ? ' active'
                        : ''
                    }`
                  }
                >
                  Jobs
                </NavLink>
                <NavLink
                  to={`/clients/${idEnc}/docs`}
                  className={({ isActive }) =>
                    `client-tab${
                      activeTab === 'docs' || (!activeTab && isActive)
                        ? ' active'
                        : ''
                    }`
                  }
                >
                  Documents
                </NavLink>
                <NavLink
                  to={`/clients/${idEnc}/chats`}
                  className={({ isActive }) =>
                    `client-tab${
                      activeTab === 'chats' || (!activeTab && isActive)
                        ? ' active'
                        : ''
                    }`
                  }
                >
                  Chats
                </NavLink>
                <NavLink
                  to={`/clients/${idEnc}/memory`}
                  className={({ isActive }) =>
                    `client-tab${
                      activeTab === 'memory' || (!activeTab && isActive)
                        ? ' active'
                        : ''
                    }`
                  }
                >
                  Memory
                </NavLink>
              </nav>
            )}
          </header>

          {detail && (
            <PageErrorBoundary compact resetKey={clientId}>
              <ClientSlate detail={detail} billing={billing} />
            </PageErrorBoundary>
          )}

          <main className="client-workspace-body">
            {loading && !detail ? (
              <div className="panel muted">Loading client workspace…</div>
            ) : error && !detail ? (
              <div className="stack-md">
                <div className="error-banner">{error}</div>
                <div>
                  <Link to="/" className="btn">
                    Back to Today
                  </Link>
                </div>
              </div>
            ) : (
              children
            )}
          </main>
        </div>
      </AppShell>
    </ClientWorkspaceContext.Provider>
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
