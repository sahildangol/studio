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
      <main className="workspace-page">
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

        <section className="panel">
          {loadingList ? (
            <div className="muted">Loading delegated jobs…</div>
          ) : workers.length === 0 ? (
            <div className="muted">No delegated helper runs yet.</div>
          ) : (
            <div className="ruled-list">
              {workers.map((w) => {
                const log = logsByName[w.name];
                const closingSummary =
                  w.summary ||
                  (log ? extractWorkerClosingSummary(log.text) : '');
                const isOpen = expandedName === w.name;

                return (
                  <div key={w.name} className="helper-row">
                    <div className="helper-row-main">
                      <div className="helper-row-left">
                        <div className="row">
                          {w.running ? (
                            <span
                              className="live-pulse"
                              title="Working now"
                              aria-label="Working now"
                            />
                          ) : (
                            <span className="idle-dot" aria-hidden="true" />
                          )}
                          <span className="helper-name-badge">
                            {formatHelperName(w.worker)}
                          </span>
                          <strong className="helper-job-name">{w.name}</strong>
                        </div>

                        {closingSummary && !w.running && (
                          <p className="helper-summary">{closingSummary}</p>
                        )}
                      </div>

                      <div className="helper-row-meta tabular">
                        <span className="muted">
                          {formatDateTime(w.startedAt)}
                        </span>
                        <span className="helper-duration">
                          {computeDuration(w)}
                        </span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => toggleLog(w.name)}
                        >
                          {isOpen ? 'Hide log' : 'Show full log'}
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="helper-log-drawer">
                        {loadingLogName === w.name && !log ? (
                          <div className="small muted">Loading full log…</div>
                        ) : (
                          <pre className="log-viewer">
                            {log?.text || '(empty log)'}
                          </pre>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </AppShell>
  );
}
