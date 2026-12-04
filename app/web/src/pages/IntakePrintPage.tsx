import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { formatAnswerSummary } from '../format';
import type { ClientDetail, IntakeSchema } from '../types';

export function IntakePrintPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const clientId = id || searchParams.get('clientId') || undefined;

  const [schema, setSchema] = useState<IntakeSchema | null>(null);
  const [detail, setDetail] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [schemaRes, clientRes] = await Promise.all([
          api.getIntakeSchema(),
          clientId ? api.getClient(clientId) : Promise.resolve(null),
        ]);
        if (cancelled) return;
        setSchema(schemaRes);
        setDetail(clientRes);
        setError(null);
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
  }, [clientId]);

  const askSections = (schema?.sections ?? [])
    .map((sec) => ({
      ...sec,
      askFields: sec.fields.filter((f) => !f.source || f.source === 'ask'),
    }))
    .filter((sec) => sec.askFields.length > 0);

  return (
    <div className="guide-page">
      <div className="guide-toolbar no-print">
        <div className="row">
          <Link
            to={
              clientId
                ? `/clients/${encodeURIComponent(clientId)}/intake`
                : '/'
            }
            className="btn"
          >
            Back
          </Link>
          {clientId && (
            <Link
              to={`/clients/${encodeURIComponent(clientId)}`}
              className="btn"
            >
              Client overview
            </Link>
          )}
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => window.print()}
        >
          Print conversation guide
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="muted">Loading conversation guide…</div>
      ) : schema ? (
        <article className="guide-sheet">
          <header className="guide-header">
            <h1 className="guide-title">
              {detail
                ? `${detail.client.name}: onboarding conversation`
                : 'Client onboarding conversation guide'}
            </h1>
            <p className="guide-subtitle">
              Notes for our kickoff call. Brand details from public links and
              studio production defaults are handled separately.
            </p>
          </header>

          <div className="guide-sections">
            {askSections.map((sec, idx) => (
              <section key={sec.id} className="guide-section">
                <h2 className="guide-section-title tabular">
                  {idx + 1}. {sec.title}
                </h2>
                <p className="guide-section-why">{sec.why}</p>

                <ul className="guide-question-list">
                  {sec.askFields.map((field) => {
                    const existing = formatAnswerSummary(
                      detail?.intake?.answers?.[field.id],
                    );
                    return (
                      <li key={field.id} className="guide-question-item">
                        <div className="guide-question-text">
                          {field.ask || field.label}
                        </div>
                        {existing && (
                          <div className="guide-known-note">
                            Known: {existing}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </article>
      ) : (
        <div className="muted">No intake schema found.</div>
      )}
    </div>
  );
}
