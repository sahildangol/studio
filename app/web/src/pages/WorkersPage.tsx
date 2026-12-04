import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import { AppShell } from '../components/AppShell';
import {
  extractWorkerClosingSummary,
  formatBytes,
  formatDateTime,
  formatDurationMs,
  formatHelperName,
} from '../format';
import type { WorkerLog, WorkerSummary } from '../types';
import './WorkersPage.css';

export function WorkersPage() {
  const [workers, setWorkers] = useState<WorkerSummary[]>([]);
  const [logsByName, setLogsByName] = useState<Record<string, WorkerLog>>({});
  const [expandedName, setExpandedName] = useState<string | null>(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingLogName, setLoadingLogName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const fetchWorkers = useCallback(async () => {
    try {
      const list = await api.listWorkers();
      setWorkers(list);
      setError(null);

      // Lazily fetch closing summaries for completed helpers that do not include summary inline
      const needSummary = list
        .filter((w) => !w.running && !w.summary)
        .slice(0, 12);
      if (needSummary.length > 0) {
        const fetched = await Promise.allSettled(
          needSummary.map((w) => api.getWorkerLog(w.name)),
        );
        const nextLogs: Record<string, WorkerLog> = {};
        for (const res of fetched) {
          if (res.status === 'fulfilled') {
            nextLogs[res.value.name] = res.value;
          }
        }
        if (Object.keys(nextLogs).length > 0) {
          setLogsByName((prev) => ({ ...prev, ...nextLogs }));
        }
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingList(false);
    }
  }, []);

  const fetchLog = useCallback(async (name: string, silent = false) => {
    if (!silent) setLoadingLogName(name);
    try {
      const data = await api.getWorkerLog(name);
      setLogsByName((prev) => ({ ...prev, [name]: data }));
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      if (!silent) setLoadingLogName(null);
    }
  }, []);

  useEffect(() => {
    void fetchWorkers();
  }, [fetchWorkers]);

  const anyRunning = workers.some((w) => w.running);

  useEffect(() => {
    if (!anyRunning) return;
    const poll = window.setInterval(() => {
      setNowMs(Date.now());
      void fetchWorkers();
      if (expandedName) {
        void fetchLog(expandedName, true);
      }
    }, 5000);
    return () => window.clearInterval(poll);
  }, [anyRunning, expandedName, fetchWorkers, fetchLog]);

  function computeDuration(w: WorkerSummary): string {
    if (w.durationMs != null) return formatDurationMs(w.durationMs);
    const startMs = Date.parse(w.startedAt);
    if (Number.isNaN(startMs)) return '—';
    if (w.endedAt) {
      const endMs = Date.parse(w.endedAt);
      if (!Number.isNaN(endMs)) return formatDurationMs(endMs - startMs);
    }
    if (w.running) return formatDurationMs(Math.max(0, nowMs - startMs));
    return formatBytes(w.sizeBytes);
  }

  function toggleLog(name: string) {
    if (expandedName === name) {
      setExpandedName(null);
      return;
    }
    setExpandedName(name);
    void fetchLog(name);
  }

  return (
    <AppShell>
      <div className="page">
        <header className="page-header">
          <div>
            <h1 className="page-title">Helpers</h1>
            <p className="page-subtitle">
              Delegated jobs run by Gemini and DeepSeek.
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => {
              void fetchWorkers();
              if (expandedName) void fetchLog(expandedName);
            }}
          >
            Refresh
          </button>
        </header>

        {error && <div className="error-banner">{error}</div>}

        <section className="sheet">
          {loadingList ? (
            <p className="muted" role="status">
              Loading delegated jobs…
            </p>
          ) : workers.length === 0 ? (
            <p className="muted">No delegated helper runs yet.</p>
          ) : (
            <ul className="ruled-list">
              {workers.map((w) => {
                const log = logsByName[w.name];
                const closingSummary =
                  w.summary ||
                  (log ? extractWorkerClosingSummary(log.text) : '');
                const isOpen = expandedName === w.name;

                return (
                  <li key={w.name} className="helpers-row">
                    <div className="helpers-row-main">
                      <div className="helpers-row-left">
                        {w.running ? (
                          <span
                            className="tally tally-red tally-live"
                            title="Working now"
                            aria-label="Working now"
                          />
                        ) : (
                          <span className="tally" aria-hidden="true" />
                        )}
                        <span className="tag">
                          {formatHelperName(w.worker)}
                        </span>
                        <span className="helpers-job-name truncate">
                          {w.name}
                        </span>
                      </div>

                      <div className="helpers-row-meta tabular">
                        <span className="muted">
                          {formatDateTime(w.startedAt)}
                        </span>
                        <span className="helpers-duration">
                          {computeDuration(w)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          aria-expanded={isOpen}
                          onClick={() => toggleLog(w.name)}
                        >
                          {isOpen ? 'Hide log' : 'Show full log'}
                        </button>
                      </div>
                    </div>

                    {closingSummary && !w.running && (
                      <p className="helpers-summary small muted">
                        {closingSummary}
                      </p>
                    )}

                    {isOpen && (
                      <div className="helpers-log-drawer">
                        {loadingLogName === w.name && !log ? (
                          <p className="small muted" role="status">
                            Loading full log…
                          </p>
                        ) : (
                          <pre className="log-viewer">
                            {log?.text || '(empty log)'}
                          </pre>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
