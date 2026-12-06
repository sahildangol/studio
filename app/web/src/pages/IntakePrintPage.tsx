import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { formatAnswerSummary } from '../format';
import { paths } from '../paths';
import type { ClientDetail, IntakeSchema } from '../types';
import {
  BEFORE_CALL,
  CLOSING,
  IF_BLANK,
  OPENING,
  SECTION_TALK,
  TRICKY,
  type GuideMoment,
} from '../conversationGuide';
import './IntakePrintPage.css';

export function IntakePrintPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const clientId = id || searchParams.get('clientId') || undefined;

  const [schema, setSchema] = useState<IntakeSchema | null>(null);
  const [detail, setDetail] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [full, setFull] = useState(true);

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
    .filter((sec) => sec.askFields.length > 0 || (full && SECTION_TALK[sec.id]));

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
        <div className="row">
          <div className="segmented" role="group" aria-label="Guide detail">
            <button type="button" aria-pressed={full} onClick={() => setFull(true)}>
              Full guide
            </button>
            <button type="button" aria-pressed={!full} onClick={() => setFull(false)}>
              Questions only
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.print()}
          >
            Print
          </button>
        </div>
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

          {full && (
            <div className="guide-prelude">
              <section className="guide-section guide-muted">
                <h2 className="section-heading">Before the call</h2>
                <ul className="guide-notes">
                  {BEFORE_CALL.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </section>
              <Moment moment={OPENING} say tone="tone-blue" />
            </div>
          )}

          <div className="guide-sections">
            {askSections.map((sec, idx) => {
              const talk = full ? SECTION_TALK[sec.id] : undefined;
              return (
              <section key={sec.id} className={`guide-section ${TONES[idx % TONES.length]}`}>
                <h2 className="section-heading guide-heading">
                  <span className="guide-num tabular">{idx + 1}</span>
                  {sec.title}
                </h2>
                <p className="guide-section-why small">{sec.why}</p>
                {talk && <p className="guide-bridge">“{talk.bridge}”</p>}

                {sec.askFields.length > 0 && (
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
                )}

                {talk && (
                  <div className="guide-deeper">
                    <h3 className="guide-label">Dig deeper</h3>
                    <ul className="guide-notes">
                      {talk.digDeeper.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                    {talk.listenFor && (
                      <p className="guide-listen small">
                        <strong>Listen for:</strong> {talk.listenFor}
                      </p>
                    )}
                  </div>
                )}
              </section>
              );
            })}
          </div>

          {full && (
            <div className="guide-coda">
              <Moment moment={CLOSING} say tone="tone-green" />
              <Moment moment={IF_BLANK} tone="tone-violet" boxed />
              <section className="guide-section tone-amber">
                <h2 className="section-heading guide-tag-heading">Tricky moments</h2>
                <div className="guide-tricky">
                  {TRICKY.map((m) => (
                    <div key={m.title} className="guide-tricky-item">
                      <h3 className="subsection-heading">{m.title}</h3>
                      <ul className="guide-notes">
                        {m.lines.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </article>
      ) : (
        <p className="muted">No intake schema found.</p>
      )}
    </div>
  );
}

const TONES = ['tone-blue', 'tone-teal', 'tone-violet', 'tone-amber', 'tone-rose', 'tone-green'];

function Moment({
  moment,
  say = false,
  tone,
  boxed = false,
}: {
  moment: GuideMoment;
  say?: boolean;
  tone?: string;
  boxed?: boolean;
}) {
  return (
    <section className={`guide-section ${tone ?? ''} ${boxed ? 'guide-boxed' : ''}`}>
      <h2 className="section-heading guide-tag-heading">{moment.title}</h2>
      <ul className={say ? 'guide-notes guide-say' : 'guide-notes'}>
        {moment.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}
