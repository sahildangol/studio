import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { formatAnswerSummary } from '../format';
import { paths } from '../paths';
import type { ClientDetail, IntakeSchema } from '../types';
import './IntakePrintPage.css';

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
      askFields: sec.fields.filter((f) => (!f.source || f.source === 'ask') && f.guide !== false),
    }))
    .filter((sec) => sec.askFields.length > 0);

  return (
    <div className="guide-page">
      <div className="guide-toolbar no-print">
        <div className="row">
          <Link to={clientId ? paths.intake(clientId) : '/'} className="btn">
            Back
          </Link>
          {clientId && (
            <Link to={paths.client(clientId)} className="btn">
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
        <p className="muted" role="status">
          Loading conversation guide…
        </p>
      ) : schema ? (
        <article className="sheet guide-sheet">
          <header className="guide-header">
            <h1 className="page-title">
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
                <h2 className="section-heading tabular">
                  {idx + 1}. {sec.title}
                </h2>
                <p className="guide-section-why small">{sec.why}</p>

                <ul className="guide-question-list">
                  {sec.askFields.map((field) => {
                    const existing = formatAnswerSummary(
                      detail?.intake?.answers?.[field.id],
                    );
                    return (
                      <li key={field.id} className="guide-question-item">
                        <div>{field.ask || field.label}</div>
                        {existing && (
                          <div className="guide-known-note small">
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
        <p className="muted">No intake schema found.</p>
      )}
    </div>
  );
}
