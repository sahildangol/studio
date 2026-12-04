import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { formatChatKind, formatResetTime, resolveClientColor } from '../format';
import { useStudio } from '../studioContext';
import type { Chat, ClientDetail, Job } from '../types';
import { Breadcrumbs, type Crumb } from './Breadcrumbs';
import { openCommandPalette } from './CommandPalette';

export interface ClientNav {
  jobs: Job[];
  chats: Chat[];
  detail: ClientDetail | null;
}

const GLOBAL_CRUMBS: Record<string, string> = {
  '/': 'Today',
  '/calculator': 'Calculator',
  '/workers': 'Helpers',
};

export function AppShell({
  activeClientId,
  crumbs,
  clientNav,
  statusLine,
  style,
  children,
}: {
  activeClientId?: string;
  crumbs?: Crumb[];
  clientNav?: ClientNav;
  statusLine?: ReactNode;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const resolvedCrumbs: Crumb[] = crumbs ?? [
    { label: GLOBAL_CRUMBS[location.pathname] ?? 'Studio' },
  ];
  const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform);

  return (
    <div className={`app${drawerOpen ? ' drawer-open' : ''}`} style={style}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <aside className="sidebar" aria-label="Studio navigation" id="sidebar">
        <Sidebar activeClientId={activeClientId} clientNav={clientNav} />
      </aside>
      {drawerOpen && (
        <button
          type="button"
          className="drawer-scrim"
          aria-label="Close menu"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="btn btn-quiet btn-sm menu-btn"
            aria-controls="sidebar"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((v) => !v)}
          >
            Menu
          </button>
          <Breadcrumbs crumbs={resolvedCrumbs} />
          <button
            type="button"
            className="search-btn"
            onClick={openCommandPalette}
            aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
          >
            <span>Jump to…</span>
            <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
        </header>
        {statusLine && <div className="client-header">{statusLine}</div>}
        <div id="main" tabIndex={-1} className="main-body">
          {children}
        </div>
      </div>
    </div>
  );
}

function Sidebar({
  activeClientId,
  clientNav,
}: {
  activeClientId?: string;
  clientNav?: ClientNav;
}) {
  const { clients, clientsLoading, clientColors } = useStudio();
  const location = useLocation();
  const activeClient = clients.find((c) => c.id === activeClientId);

  return (
    <>
      <div className="sb-brand">
        <Link to="/" className="sb-logo">
          Studio
        </Link>
      </div>

      <nav className="sb-group" aria-label="Main">
        <NavLink to="/" end className="sb-link">
          Today
        </NavLink>
        <NavLink to="/calculator" className="sb-link">
          Calculator
        </NavLink>
        <NavLink to="/workers" className="sb-link">
          Helpers
        </NavLink>
      </nav>

      <div className="sb-scroll">
        {activeClientId ? (
          <ClientSection
            clientId={activeClientId}
            name={clientNav?.detail?.client.name ?? activeClient?.name ?? activeClientId}
            color={resolveClientColor(
              clientNav?.detail?.tokens?.colors?.primary ??
                clientColors[activeClientId] ??
                activeClient?.color,
            )}
            completeness={Math.round(
              clientNav?.detail?.completeness?.pct ?? activeClient?.completeness?.pct ?? 0,
            )}
            jobs={clientNav?.jobs ?? []}
            chats={clientNav?.chats ?? []}
            pathname={location.pathname}
          />
        ) : (
          <ClientList
            loading={clientsLoading}
            clients={clients.map((c) => ({
              id: c.id,
              name: c.name,
              color: resolveClientColor(clientColors[c.id] ?? c.color),
              pct: Math.round(c.completeness?.pct ?? 0),
            }))}
          />
        )}
      </div>

      <UsagePanel />
    </>
  );
}

function ClientList({
  loading,
  clients,
}: {
  loading: boolean;
  clients: Array<{ id: string; name: string; color: string; pct: number }>;
}) {
  return (
    <div className="sb-group">
      <div className="sb-heading">
        <span>Clients</span>
        <AddClient />
      </div>
      {loading && clients.length === 0 ? (
        <p className="sb-note">Loading clients…</p>
      ) : clients.length === 0 ? (
        <p className="sb-note">No clients yet. Add one to start.</p>
      ) : (
        clients.map((c) => (
          <Link key={c.id} to={`/clients/${encodeURIComponent(c.id)}`} className="sb-link">
            <span className="swatch" style={{ backgroundColor: c.color }} aria-hidden="true" />
            <span className="truncate">{c.name}</span>
            <span className="sb-count tabular" title="Profile complete">
              {c.pct}%
            </span>
          </Link>
        ))
      )}
    </div>
  );
}

function AddClient() {
  const { refreshClients } = useStudio();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    try {
      const created = await api.createClient(trimmed);
      setName('');
      setOpen(false);
      await refreshClients();
      navigate(`/clients/${encodeURIComponent(created.client.id)}/intake`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button type="button" className="text-btn small" onClick={() => setOpen(true)}>
        Add
      </button>
    );
  }
  return (
    <form onSubmit={submit} className="sb-add">
      <label htmlFor="sb-new-client" className="sr-only">
        Client name
      </label>
      <input
        id="sb-new-client"
        name="client-name"
        autoComplete="off"
        className="input input-sm"
        placeholder="Client name…"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        disabled={busy}
        autoFocus
      />
      {error && (
        <p className="sb-error" role="alert">
          {error}
        </p>
      )}
      <div className="row">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !name.trim()}>
          {busy ? 'Adding…' : 'Add client'}
        </button>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ClientSection({
  clientId,
  name,
  color,
  completeness,
  jobs,
  chats,
  pathname,
}: {
  clientId: string;
  name: string;
  color: string;
  completeness: number;
  jobs: Job[];
  chats: Chat[];
  pathname: string;
}) {
  const base = `/clients/${encodeURIComponent(clientId)}`;
  const openJobs = jobs.filter((j) => j.status !== 'delivered').slice(0, 6);
  const recentChats = chats.slice(0, 5);

  return (
    <div className="sb-group">
      <ClientSwitcher clientId={clientId} name={name} color={color} />
      <nav className="sb-client-nav" aria-label={`${name} sections`}>
        <NavLink to={base} end className="sb-link">
          Overview
        </NavLink>

        <NavLink to={`${base}/jobs`} end className="sb-link">
          <span>Jobs</span>
          {jobs.length > 0 && <span className="sb-count tabular">{openJobs.length}</span>}
        </NavLink>
        {openJobs.length > 0 && (
          <div className="sb-nested">
            {openJobs.map((j) => (
              <NavLink
                key={j.id}
                to={`${base}/jobs/${encodeURIComponent(j.id)}`}
                className="sb-link sb-sub"
              >
                <span className="truncate">{j.title}</span>
                {j.status === 'client-approval' && (
                  <span className="tally tally-amber" title="Waiting on client approval" />
                )}
              </NavLink>
            ))}
          </div>
        )}

        <NavLink to={`${base}/chats`} end className="sb-link">
          <span>Chats</span>
          {chats.length > 0 && <span className="sb-count tabular">{chats.length}</span>}
        </NavLink>
        {recentChats.length > 0 && (
          <div className="sb-nested">
            {recentChats.map((c) => (
              <NavLink
                key={c.id}
                to={`${base}/chats/${encodeURIComponent(c.id)}`}
                className="sb-link sb-sub"
              >
                <span className="truncate">{c.title || `${formatChatKind(c.kind)} chat`}</span>
                {c.busy && <span className="tally tally-red tally-live" title="Working now" />}
              </NavLink>
            ))}
          </div>
        )}

        <NavLink to={`${base}/brand`} className="sb-link">
          Brand
        </NavLink>
        <NavLink to={`${base}/notes`} className="sb-link">
          Notes
        </NavLink>
        <NavLink to={`${base}/docs`} className="sb-link">
          Documents
        </NavLink>
        <NavLink to={`${base}/memory`} className="sb-link">
          Memory
        </NavLink>
        <NavLink
          to={`${base}/intake`}
          className={() =>
            `sb-link${pathname.startsWith(`${base}/intake`) ? ' active' : ''}`
          }
        >
          <span>Intake</span>
          <span
            className={`sb-count tabular${completeness < 100 ? ' sb-count-warn' : ''}`}
            title="Profile complete"
          >
            {completeness}%
          </span>
        </NavLink>
      </nav>
    </div>
  );
}

function ClientSwitcher({
  clientId,
  name,
  color,
}: {
  clientId: string;
  name: string;
  color: string;
}) {
  const { clients, clientColors } = useStudio();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="sb-switcher" ref={ref}>
      <button
        type="button"
        className="sb-switcher-btn"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="swatch swatch-lg" style={{ backgroundColor: color }} aria-hidden="true" />
        <span className="truncate">{name}</span>
        <span className="sb-caret" aria-hidden="true" />
        <span className="sr-only">Switch client</span>
      </button>
      {open && (
        <div className="sb-menu">
          <Link to="/" className="sb-menu-item">
            All clients
          </Link>
          <hr className="divider" />
          {clients.map((c) => (
            <Link
              key={c.id}
              to={`/clients/${encodeURIComponent(c.id)}`}
              className="sb-menu-item"
              aria-current={c.id === clientId ? 'true' : undefined}
            >
              <span
                className="swatch"
                style={{ backgroundColor: resolveClientColor(clientColors[c.id] ?? c.color) }}
                aria-hidden="true"
              />
              <span className="truncate">{c.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function UsagePanel() {
  const { usage, usageError } = useStudio();
  return (
    <section className="sb-usage" aria-label="Claude plan usage">
      <div className="sb-heading">
        <span>Claude plan</span>
        {usage && (
          <span className="sb-live">
            <span
              className={usage.busyChats > 0 ? 'tally tally-red tally-live' : 'tally'}
              aria-hidden="true"
            />
            <span className="tabular">
              {usage.busyChats > 0 ? `${usage.busyChats} working` : 'Idle'}
            </span>
          </span>
        )}
      </div>
      {usage ? (
        <>
          <UsageRow label="5-hour" pct={usage.fiveHour?.pct ?? 0} resetsAt={usage.fiveHour?.resetsAt} />
          <UsageRow label="7-day" pct={usage.sevenDay?.pct ?? 0} resetsAt={usage.sevenDay?.resetsAt} />
        </>
      ) : (
        <p className="sb-note">{usageError ? 'Usage unavailable' : 'Loading usage…'}</p>
      )}
    </section>
  );
}

function UsageRow({
  label,
  pct,
  resetsAt,
}: {
  label: string;
  pct: number;
  resetsAt?: string | null;
}) {
  const clamped = Math.min(100, Math.max(0, pct));
  return (
    <div className="sb-usage-row" title={resetsAt ? `Resets ${formatResetTime(resetsAt)}` : undefined}>
      <div className="row-between small">
        <span>{label}</span>
        <span className="tabular">{Math.round(pct)}%</span>
      </div>
      <div className="meter">
        <div className={`meter-fill sb-usage-fill${clamped >= 90 ? ' high' : ''}`} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}
