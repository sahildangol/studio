import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { AppShell } from '../components/AppShell';
import { TimelineStrip, isWaitingStage } from '../components/TimelineStrip';
import {
  formatClientStage,
  formatDateTime,
  formatJobStage,
  formatRs,
  resolveClientColor,
} from '../format';
import { paths } from '../paths';
import { useStudio } from '../studioContext';
import { CLIENT_STAGES, type OverviewData } from '../types';
import './TodayPage.css';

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
      navigate(paths.intake(created.client.id));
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

  const moneyDenom = Math.max(money.billed, money.paid + money.pending, 1);
  const paidWidthPct =
    money.billed > 0 || money.paid > 0
      ? Math.min(100, (money.paid / moneyDenom) * 100)
      : 0;
  const pendingWidthPct =
    money.billed > 0 || money.pending > 0
      ? Math.min(100 - paidWidthPct, (money.pending / moneyDenom) * 100)
      : 0;
  const remainingWidthPct = Math.max(0, 100 - paidWidthPct - pendingWidthPct);
  const remainingAmount = Math.max(0, money.billed - money.paid - money.pending);

  return (
    <AppShell>
      <div className="page">
        <header className="page-header">
          <div>
            <h1 className="page-title">Today</h1>
            {overview && (
              <p className="page-subtitle tabular">{overview.month}</p>
            )}
          </div>
          <Link to="/intake/print" className="btn">
            Conversation guide
          </Link>
        </header>

        {error && <div className="error-banner">{error}</div>}

        {loading && !overview ? (
          <p className="muted" role="status">
            Loading studio overview…
          </p>
        ) : overview && totalClients === 0 ? (
          <section className="sheet stack-md tone-blue">
            <h2 className="section-heading">Add your first client</h2>
            <p className="muted measure">
              Start a client workspace to capture their brand intake, track
              monthly packages and payments, and run reel jobs with Claude.
            </p>
            <form onSubmit={handleCreateClient} className="today-first-form">
              <div className="field today-first-field">
                <label htmlFor="today-first-client" className="label">
                  Client name
                </label>
                <input
                  id="today-first-client"
                  type="text"
                  className="input"
                  placeholder="Client or brand name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  disabled={creating}
                />
              </div>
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
          <>
            <div className="today-top">
              <section className="sheet stack-md tone-green">
                <div className="section-bar">
                  <h2 className="section-heading">Money this month</h2>
                  <span className="small muted tabular">
                    Reels used {reels.used} of {reels.cap}
                  </span>
                </div>

                <div className="today-figures">
                  <div className="today-figure-item">
                    <span className="small muted">Billed</span>
                    <span className="figure tabular">
                      {formatRs(money.billed)}
                    </span>
                  </div>
                  <div className="today-figure-item">
                    <span className="small muted today-legend-label">
                      <span
                        className="today-dot today-dot-paid"
                        aria-hidden="true"
                      />
                      Paid
                    </span>
                    <span className="figure tabular today-paid">
                      {formatRs(money.paid)}
                    </span>
                  </div>
                  <div className="today-figure-item">
                    <span className="small muted today-legend-label">
                      <span
                        className="today-dot today-dot-pending"
                        aria-hidden="true"
                      />
                      Pending
                    </span>
                    <span className="figure tabular today-pending">
                      {formatRs(money.pending)}
                    </span>
                  </div>
                  {remainingAmount > 0 && (
                    <div className="today-figure-item">
                      <span className="small muted today-legend-label">
                        <span
                          className="today-dot today-dot-remaining"
                          aria-hidden="true"
                        />
                        Remaining
                      </span>
                      <span className="figure tabular">
                        {formatRs(remainingAmount)}
                      </span>
                    </div>
                  )}
                </div>

                <div
                  className="today-money-bar"
                  role="img"
                  aria-label={`Paid ${formatRs(money.paid)}, pending ${formatRs(money.pending)}, remaining ${formatRs(remainingAmount)} of ${formatRs(money.billed)}`}
                >
                  <div
                    className="today-seg-paid"
                    style={{ width: `${paidWidthPct}%` }}
                  />
                  <div
                    className="today-seg-pending"
                    style={{ width: `${pendingWidthPct}%` }}
                  />
                  <div
                    className="today-seg-remaining"
                    style={{ width: `${remainingWidthPct}%` }}
                  />
                </div>
              </section>

              <section className="sheet stack-md tone-amber">
                <div className="section-bar">
                  <h2 className="section-heading">Payments due</h2>
                  <span className="small muted tabular">{due.length}</span>
                </div>

                {due.length === 0 ? (
                  <p className="muted">No pending milestones this month.</p>
                ) : (
                  <ul className="ruled-list">
                    {due.map((item, idx) => (
                      <li key={`${item.clientId}-${item.label}-${idx}`}>
                        <Link
                          to={paths.client(item.clientId)}
                          className="ruled-row today-due-row"
                        >
                          <span className="today-due-main">
                            <span
                              className="swatch"
                              style={{
                                backgroundColor: resolveClientColor(item.color),
                              }}
                              aria-hidden="true"
                            />
                            <span className="today-due-text">
                              <span className="today-due-client truncate">
                                {item.clientName}
                              </span>
                              <span className="small muted truncate">
                                {item.label}
                              </span>
                            </span>
                          </span>
                          <span className="today-due-amount tabular">
                            <span>{formatRs(item.amount)}</span>
                            <span
                              className="tally tally-amber"
                              aria-hidden="true"
                            />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <section className="sheet stack-md tone-blue">
              <div className="section-bar">
                <h2 className="section-heading">In production</h2>
                <span className="small muted tabular">
                  {pipeline.length} {pipeline.length === 1 ? 'job' : 'jobs'}
                </span>
              </div>

              {pipeline.length === 0 ? (
                <p className="muted">
                  No open jobs yet. Pick a client from the sidebar to add their
                  first reel job.
                </p>
              ) : (
                <ul className="ruled-list">
                  {pipeline.map((item) => (
                    <li
                      key={`${item.clientId}-${item.jobId}`}
                      className="ruled-row today-track-row"
                    >
                      <span
                        className="swatch"
                        style={{
                          backgroundColor: resolveClientColor(item.color),
                        }}
                        aria-hidden="true"
                      />
                      <span className="small muted truncate">
                        {item.clientName}
                      </span>
                      <Link
                        to={paths.job(item.clientId, item.jobId)}
                        className="today-track-title truncate"
                      >
                        {item.title}
                      </Link>
                      <TimelineStrip
                        size="track"
                        status={item.status}
                        color={item.color}
                        waiting={isWaitingStage(item.status)}
                      />
                      <span
                        className={`today-track-stage small${
                          isWaitingStage(item.status)
                            ? ' today-stage-waiting'
                            : ' muted'
                        }`}
                      >
                        {formatJobStage(item.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="grid-2">
              <section className="sheet stack-md tone-violet">
                <h2 className="section-heading">Recent activity</h2>
                {recent.length === 0 ? (
                  <p className="muted">No recent entries recorded.</p>
                ) : (
                  <ul className="ruled-list">
                    {recent.map((item, idx) => (
                      <li key={`${item.clientId}-${item.at}-${idx}`}>
                        <Link
                          to={`${paths.client(item.clientId)}/memory`}
                          className="ruled-row today-recent-row"
                        >
                          <span className="today-recent-meta small">
                            <span className="tag">{item.type}</span>
                            <span>{item.clientName}</span>
                            <span className="today-recent-time muted tabular">
                              {formatDateTime(item.at)}
                            </span>
                          </span>
                          <span>{item.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="sheet stack-md tone-teal">
                <div className="section-bar">
                  <h2 className="section-heading">Clients by stage</h2>
                  <span className="small muted tabular">
                    {totalClients} total
                  </span>
                </div>
                <div className="today-stage-grid">
                  {CLIENT_STAGES.map((stage) => {
                    const count = overview.clients?.byStage?.[stage] ?? 0;
                    return (
                      <div key={stage} className="today-stage-row small">
                        <span className="muted">{formatClientStage(stage)}</span>
                        <span className="today-stage-count tabular">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  );
}
