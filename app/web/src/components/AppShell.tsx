import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { formatResetTime, resolveClientColor } from '../format';
import { useStudio } from '../studioContext';

function usageBarClass(pct: number): string {
  if (pct >= 90) return 'rail-usage-fill high';
  return 'rail-usage-fill';
}

export function AppShell({
  activeClientId,
  children,
}: {
  activeClientId?: string;
  children: ReactNode;
}) {
  const { usage, usageError, clients, clientsLoading, clientColors, refreshClients } =
    useStudio();
  const location = useLocation();
  const navigate = useNavigate();

  const [addingClient, setAddingClient] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const isTodayActive = location.pathname === '/' || location.pathname === '/clients';

  async function handleAddClient(e: FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCreating(true);
    setCreateError(null);
    try {
      const created = await api.createClient(trimmed);
      setNewName('');
      setAddingClient(false);
      await refreshClients();
      navigate(`/clients/${encodeURIComponent(created.client.id)}/intake`);
    } catch (err) {
      setCreateError(errorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="edit-bay">
      <aside className="studio-rail" aria-label="Studio navigation">
        <div className="rail-top">
          <Link to="/" className="rail-brand">
            Studio
          </Link>
        </div>

        <nav className="rail-nav" aria-label="Main views">
          <Link
            to="/"
            className={`rail-nav-link${isTodayActive ? ' active' : ''}`}
          >
            Today
          </Link>
          <NavLink
            to="/calculator"
            className={({ isActive }) =>
              `rail-nav-link${isActive ? ' active' : ''}`
            }
          >
            Calculator
          </NavLink>
          <NavLink
            to="/workers"
            className={({ isActive }) =>
              `rail-nav-link${isActive ? ' active' : ''}`
            }
          >
            Helpers
          </NavLink>
        </nav>

        <div className="rail-bins-section">
          <div className="rail-section-head">
            <span className="rail-section-label">Clients</span>
            <button
              type="button"
              className="rail-add-btn"
              onClick={() => {
                setAddingClient((v) => !v);
                setCreateError(null);
              }}
            >
              {addingClient ? 'Cancel' : 'Add'}
            </button>
          </div>

          {addingClient && (
            <form onSubmit={handleAddClient} className="rail-add-form">
              <input
                type="text"
                className="input input-sm"
                placeholder="Client name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={creating}
                autoFocus
              />
              {createError && (
                <div className="rail-error">{createError}</div>
              )}
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                disabled={creating || !newName.trim()}
              >
                {creating ? 'Creating…' : 'Create client'}
              </button>
            </form>
          )}

          <div className="rail-bins-list">
            {clientsLoading && clients.length === 0 ? (
              <div className="rail-empty">Loading clients…</div>
            ) : clients.length === 0 ? (
              <div className="rail-empty">No clients yet</div>
            ) : (
              clients.map((client) => {
                const color = resolveClientColor(
                  clientColors[client.id] ?? client.color,
                );
                const pct = Math.round(client.completeness?.pct ?? 0);
                const isSelected = activeClientId === client.id;
                return (
                  <Link
                    key={client.id}
                    to={`/clients/${encodeURIComponent(client.id)}`}
                    className={`rail-client-bin${isSelected ? ' active' : ''}`}
                    style={
                      isSelected
                        ? ({ '--bin-color': color } as React.CSSProperties)
                        : undefined
                    }
                  >
                    <span
                      className="client-swatch"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    <span className="rail-client-name">{client.name}</span>
                    <span className="rail-client-pct tabular">{pct}%</span>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        <div className="rail-bottom">
          <div className="rail-usage-title">Claude plan usage</div>
          {usage ? (
            <div className="rail-usage-rows tabular">
              <div className="rail-usage-row">
                <div className="rail-usage-meta">
                  <span>5h window</span>
                  <span>{Math.round(usage.fiveHour?.pct ?? 0)}%</span>
                </div>
                <div className="rail-usage-track">
                  <div
                    className={usageBarClass(usage.fiveHour?.pct ?? 0)}
                    style={{
                      width: `${Math.min(100, Math.max(0, usage.fiveHour?.pct ?? 0))}%`,
                    }}
                  />
                </div>
                {usage.fiveHour?.resetsAt && (
                  <div className="rail-usage-reset">
                    Resets {formatResetTime(usage.fiveHour.resetsAt)}
                  </div>
                )}
              </div>

              <div className="rail-usage-row">
                <div className="rail-usage-meta">
                  <span>7d window</span>
                  <span>{Math.round(usage.sevenDay?.pct ?? 0)}%</span>
                </div>
                <div className="rail-usage-track">
                  <div
                    className={usageBarClass(usage.sevenDay?.pct ?? 0)}
                    style={{
                      width: `${Math.min(100, Math.max(0, usage.sevenDay?.pct ?? 0))}%`,
                    }}
                  />
                </div>
                {usage.sevenDay?.resetsAt && (
                  <div className="rail-usage-reset">
                    Resets {formatResetTime(usage.sevenDay.resetsAt)}
                  </div>
                )}
              </div>

              <div className="rail-chats-live">
                <span
                  className={
                    usage.busyChats > 0 ? 'live-pulse' : 'idle-dot'
                  }
                  aria-hidden="true"
                />
                <span>
                  {usage.busyChats > 0
                    ? `${usage.busyChats} working now`
                    : 'No chats working'}
                </span>
                <span className="rail-chats-cap">
                  {usage.openChats}/{usage.maxChats}
                </span>
              </div>
            </div>
          ) : (
            <div className="rail-empty">
              {usageError ? 'Usage unavailable' : 'Loading usage…'}
            </div>
          )}
        </div>
      </aside>

      <div className="bay-main">{children}</div>
    </div>
  );
}
