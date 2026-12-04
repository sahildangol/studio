import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { AppShell } from '../components/AppShell';
import {
  formatClientStage,
  formatDateTime,
  formatJobStage,
  formatRs,
  resolveClientColor,
} from '../format';
import { useStudio } from '../studioContext';
import {
  CLIENT_STAGES,
  JOB_STATUSES,
  type OverviewData,
  type OverviewPipelineItem,
} from '../types';

export function TodayPage() {
  const navigate = useNavigate();
  const { setClientColor, refreshClients } = useStudio();

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getOverview();
      setOverview(data);
      setError(null);
      for (const item of data.pipeline ?? []) {
        if (item.clientId && item.color) {
          setClientColor(item.clientId, item.color);
        }
      }
      for (const client of data.list ?? []) {
        if (client.id && client.color) {
          setClientColor(client.id, client.color);
        }
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [setClientColor]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  async function handleCreateClient(e: FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setError('Enter a client name first.');
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const created = await api.createClient(trimmed);
      setNewName('');
      await refreshClients();
      navigate(`/clients/${encodeURIComponent(created.client.id)}/intake`);
    } catch (err) {
      setError(errorMessage(err));
      setCreating(false);
    }
  }

  const totalClients = overview?.clients?.total ?? 0;
  const money = overview?.money ?? { billed: 0, paid: 0, pending: 0 };
  const reels = overview?.reels ?? { used: 0, cap: 0 };
  const pipeline = overview?.pipeline ?? [];
  const due = overview?.due ?? [];
  const recent = overview?.recent ?? [];
  const clientList = overview?.list ?? [];

  const moneyDenom = Math.max(money.billed, money.paid + money.pending, 1);
  const paidWidthPct =
    money.billed > 0 || money.paid > 0
      ? Math.min(100, (money.paid / moneyDenom) * 100)
      : 0;
  const pendingWidthPct =
    money.billed > 0 || money.pending > 0
      ? Math.min(100 - paidWidthPct, (money.pending / moneyDenom) * 100)
      : 0;

  const pipelineByStage = new Map<string, OverviewPipelineItem[]>();
  for (const stage of JOB_STATUSES) {
    pipelineByStage.set(stage, []);
  }
  for (const item of pipeline) {
    const existing = pipelineByStage.get(item.status) ?? [];
    existing.push(item);
    pipelineByStage.set(item.status, existing);
  }

  const activeStageEntries = Array.from(pipelineByStage.entries()).filter(
    ([, items]) => items.length > 0,
  );

  return (
    <AppShell>
      <main className="workspace-page">
        <header className="page-header">
          <div>
            <h1 className="page-title">Today</h1>
            {overview && (
              <p className="page-subtitle tabular">
                Month {overview.month}
              </p>
            )}
          </div>

          <div className="row">
            <Link to="/intake/print" className="btn">
              Conversation guide
            </Link>
            <form onSubmit={handleCreateClient} className="inline-create-form">
              <input
                type="text"
                className="input"
                placeholder="New client name"
                aria-label="New client name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={creating}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={creating || !newName.trim()}
              >
                {creating ? 'Adding…' : 'Add client'}
              </button>
            </form>
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        {loading && !overview ? (
          <div className="panel muted">Loading studio overview…</div>
        ) : overview && totalClients === 0 ? (
          <section className="panel empty-hero">
            <h2 className="section-heading">Add your first client</h2>
            <p className="muted measure">
              Start a client workspace to capture their brand intake, track
              monthly packages and payments, and run reel jobs with Claude.
            </p>
            <form onSubmit={handleCreateClient} className="inline-create-form">
              <input
                type="text"
                className="input"
                placeholder="Client or brand name"
                aria-label="First client name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={creating}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={creating || !newName.trim()}
              >
                {creating ? 'Adding…' : 'Add your first client'}
              </button>
            </form>
          </section>
        ) : overview ? (
          <div className="today-stack">
            {/* Top summary: Money this month + Reels + Clients by stage */}
            <section className="panel today-summary">
              <div className="today-money-block">
                <div className="row-between">
                  <h2 className="section-heading">Money this month</h2>
                  <div className="today-videos-figure tabular">
                    <span className="muted">Reels used</span>
                    <strong>
                      {reels.used} of {reels.cap}
                    </strong>
                  </div>
                </div>

                <div className="money-figures tabular">
                  <div className="money-figure-primary">
                    <span className="money-figure-label">Billed</span>
                    <span className="money-figure-big">
                      {formatRs(money.billed)}
                    </span>
                  </div>
                  <div className="money-figure">
                    <span className="money-dot paid" aria-hidden="true" />
                    <span className="money-figure-label">Paid</span>
                    <strong>{formatRs(money.paid)}</strong>
                  </div>
                  <div className="money-figure">
                    <span className="money-dot pending" aria-hidden="true" />
                    <span className="money-figure-label">Pending</span>
                    <strong>{formatRs(money.pending)}</strong>
                  </div>
                </div>

                <div
                  className="segmented-bar"
                  role="img"
                  aria-label={`Paid ${formatRs(money.paid)}, pending ${formatRs(money.pending)} of ${formatRs(money.billed)}`}
                >
                  <div
                    className="segmented-fill paid"
                    style={{ width: `${paidWidthPct}%` }}
                  />
                  <div
                    className="segmented-fill pending"
                    style={{ width: `${pendingWidthPct}%` }}
                  />
                </div>
              </div>

              <div className="today-stages-block">
                <div className="row-between">
                  <h2 className="section-heading">Clients by stage</h2>
                  <span className="muted small tabular">
                    {totalClients} total
                  </span>
                </div>
                <div className="stage-count-list">
                  {CLIENT_STAGES.map((stage) => {
                    const count = overview.clients?.byStage?.[stage] ?? 0;
                    return (
                      <div key={stage} className="stage-count-row">
                        <span className="stage-count-name">
                          {formatClientStage(stage)}
                        </span>
                        <span className="stage-count-val tabular">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Two-column middle: Pipeline & Clients + Due & Recent */}
            <div className="today-columns">
              <div className="today-main-stack">
                <section className="panel today-pipeline">
                  <div className="section-bar">
                    <h2 className="section-heading">Pipeline</h2>
                    <span className="muted small tabular">
                      {pipeline.length} jobs
                    </span>
                  </div>

                  {activeStageEntries.length === 0 ? (
                    <p className="muted">
                      No active jobs yet. Open a client from the left rail to
                      add their first reel job.
                    </p>
                  ) : (
                    <div className="pipeline-groups">
                      {activeStageEntries.map(([stage, items]) => (
                        <div key={stage} className="pipeline-group">
                          <div className="pipeline-group-head">
                            <span>{formatJobStage(stage)}</span>
                            <span className="tabular muted">
                              {items.length}
                            </span>
                          </div>
                          <div className="ruled-list">
                            {items.map((item) => (
                              <Link
                                key={`${item.clientId}-${item.jobId}`}
                                to={`/clients/${encodeURIComponent(item.clientId)}/jobs/${encodeURIComponent(item.jobId)}`}
                                className="pipeline-row"
                              >
                                <span
                                  className="client-swatch"
                                  style={{
                                    backgroundColor: resolveClientColor(
                                      item.color,
                                    ),
                                  }}
                                  aria-hidden="true"
                                />
                                <span className="pipeline-client">
                                  {item.clientName}
                                </span>
                                <span className="pipeline-title">
                                  {item.title}
                                </span>
                                <span className="pipeline-date tabular">
                                  {formatDateTime(item.updatedAt)}
                                </span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="panel">
                  <div className="section-bar">
                    <h2 className="section-heading">Clients</h2>
                    <span className="muted small tabular">
                      {clientList.length}
                    </span>
                  </div>
                  {clientList.length === 0 ? (
                    <p className="muted">No clients yet.</p>
                  ) : (
                    <div className="ruled-list">
                      {clientList.map((c) => (
                        <Link
                          key={c.id}
                          to={`/clients/${encodeURIComponent(c.id)}`}
                          className="today-client-row"
                        >
                          <span
                            className="client-swatch"
                            style={{
                              backgroundColor: resolveClientColor(c.color),
                            }}
                            aria-hidden="true"
                          />
                          <span className="today-client-name">{c.name}</span>
                          <span className={`stage-tag stage-${c.stage}`}>
                            {formatClientStage(c.stage)}
                          </span>
                          <span className="today-client-pct small muted tabular">
                            {Math.round(c.completeness ?? 0)}% complete
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <div className="today-side-stack">
                <section className="panel">
                  <div className="section-bar">
                    <h2 className="section-heading">Payments due</h2>
                    <span className="muted small tabular">{due.length}</span>
                  </div>
                  {due.length === 0 ? (
                    <p className="muted">No pending milestones this month.</p>
                  ) : (
                    <div className="ruled-list">
                      {due.map((item, idx) => (
                        <Link
                          key={`${item.clientId}-${item.label}-${idx}`}
                          to={`/clients/${encodeURIComponent(item.clientId)}`}
                          className="due-row"
                        >
                          <div className="due-row-main">
                            <span className="due-client">
                              {item.clientName}
                            </span>
                            <span className="due-label">{item.label}</span>
                          </div>
                          <span className="due-amount tabular">
                            {formatRs(item.amount)}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>

                <section className="panel">
                  <div className="section-bar">
                    <h2 className="section-heading">Recent activity</h2>
                  </div>
                  {recent.length === 0 ? (
                    <p className="muted">No recent entries recorded.</p>
                  ) : (
                    <div className="ruled-list">
                      {recent.map((item, idx) => (
                        <Link
                          key={`${item.clientId}-${item.at}-${idx}`}
                          to={`/clients/${encodeURIComponent(item.clientId)}/memory`}
                          className="recent-row"
                        >
                          <div className="recent-row-top">
                            <span className="tag">{item.type}</span>
                            <span className="recent-client">
                              {item.clientName}
                            </span>
                            <span className="recent-time tabular">
                              {formatDateTime(item.at)}
                            </span>
                          </div>
                          <div className="recent-title">{item.title}</div>
                        </Link>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>
        ) : null}
      </main>
    </AppShell>
  );
}
