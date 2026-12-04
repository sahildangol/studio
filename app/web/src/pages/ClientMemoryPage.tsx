import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { formatDateTime } from '../format';
import { paths } from '../paths';
import type { IndexEntry } from '../types';
import './ClientMemoryPage.css';

export function ClientMemoryPage() {
  const { clientId } = useClientWorkspace();
  const [entries, setEntries] = useState<IndexEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    setLoading(true);
    api
      .getClientMemory(clientId)
      .then((list) => {
        if (!cancelled) {
          setEntries(list);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [clientId]);

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">Memory</h1>
          <p className="page-subtitle">
            Chronological log of research, scripts, chats, and deliveries.
          </p>
        </div>
        <span className="small muted tabular">{entries.length} entries</span>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="sheet">
        {loading ? (
          <p className="muted" role="status">
            Loading memory…
          </p>
        ) : entries.length === 0 ? (
          <p className="muted">No memory entries recorded yet.</p>
        ) : (
          <ul className="ruled-list">
            {entries.map((entry, idx) => {
              const docLink = entry.path
                ? `${paths.docs(clientId)}?path=${encodeURIComponent(entry.path)}`
                : null;
              const chatLink =
                entry.type === 'chat' && entry.id
                  ? paths.chat(clientId, entry.id)
                  : null;
              const jobLink = entry.jobId
                ? paths.job(clientId, entry.jobId)
                : null;
              const primaryLink = chatLink || docLink || jobLink;

              return (
                <li
                  key={`${entry.id}-${idx}`}
                  className="ruled-row memory-row"
                >
                  <span className="memory-date small muted tabular">
                    {formatDateTime(entry.at)}
                  </span>
                  <span className="tag">{entry.type}</span>
                  <div className="memory-main">
                    {primaryLink ? (
                      <Link to={primaryLink} className="memory-title">
                        {entry.title}
                      </Link>
                    ) : (
                      <span className="memory-title">{entry.title}</span>
                    )}
                    {(jobLink || docLink || chatLink) && (
                      <div className="memory-links small muted">
                        {entry.jobId && jobLink && (
                          <Link to={jobLink}>Job {entry.jobId}</Link>
                        )}
                        {entry.path && docLink && (
                          <Link to={docLink}>{entry.path}</Link>
                        )}
                        {chatLink && <Link to={chatLink}>Open chat</Link>}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
