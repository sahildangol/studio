import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { formatDateTime } from '../format';
import type { IndexEntry } from '../types';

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

  const idEnc = encodeURIComponent(clientId);

  return (
    <section className="panel stack-md">
      <div className="section-bar">
        <div>
          <h2 className="section-heading">Client memory</h2>
          <p className="small muted">
            Chronological log of research, scripts, chats, and deliveries.
          </p>
        </div>
        <span className="small muted tabular">{entries.length} entries</span>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="muted">Loading memory…</div>
      ) : entries.length === 0 ? (
        <p className="muted">No memory entries recorded yet.</p>
      ) : (
        <div className="ruled-list">
          {entries.map((entry, idx) => {
            const docLink = entry.path
              ? `/clients/${idEnc}/docs?path=${encodeURIComponent(entry.path)}`
              : null;
            const chatLink =
              entry.type === 'chat' && entry.id
                ? `/chats/${encodeURIComponent(entry.id)}`
                : null;
            const jobLink = entry.jobId
              ? `/clients/${idEnc}/jobs/${encodeURIComponent(entry.jobId)}`
              : null;
            const primaryLink = chatLink || docLink || jobLink;

            return (
              <div key={`${entry.id}-${idx}`} className="memory-row">
                <div className="memory-row-main">
                  <div className="row">
                    <span className="tag">{entry.type}</span>
                    {primaryLink ? (
                      <Link to={primaryLink} className="memory-title-link">
                        {entry.title}
                      </Link>
                    ) : (
                      <strong>{entry.title}</strong>
                    )}
                  </div>
                  <div className="memory-links small muted">
                    {entry.jobId && jobLink && (
                      <Link to={jobLink}>Job {entry.jobId}</Link>
                    )}
                    {entry.path && docLink && (
                      <Link to={docLink}>{entry.path}</Link>
                    )}
                    {chatLink && <Link to={chatLink}>Open chat</Link>}
                  </div>
                </div>

                <span className="small muted tabular">
                  {formatDateTime(entry.at)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
