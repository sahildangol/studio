import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api, clientFileUrl, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { fileBasename, parseFrontMatter } from '../format';

export function ClientBrandPage() {
  const { clientId, detail } = useClientWorkspace();

  const [brandDoc, setBrandDoc] = useState<string | null>(null);
  const [voiceDoc, setVoiceDoc] = useState<string | null>(null);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docsError, setDocsError] = useState<string | null>(null);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    setDocsLoading(true);
    setDocsError(null);

    Promise.allSettled([
      api.getClientDoc(clientId, 'brand.md'),
      api.getClientDoc(clientId, 'voice.md'),
    ])
      .then(([brandRes, voiceRes]) => {
        if (cancelled) return;
        setBrandDoc(
          brandRes.status === 'fulfilled' ? brandRes.value.text : null,
        );
        setVoiceDoc(
          voiceRes.status === 'fulfilled' ? voiceRes.value.text : null,
        );
        if (
          brandRes.status === 'rejected' &&
          voiceRes.status === 'rejected'
        ) {
          setDocsError(errorMessage(brandRes.reason));
        }
      })
      .finally(() => {
        if (!cancelled) setDocsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clientId]);

  if (!detail) return null;

  const { tokens, files } = detail;
  const idEnc = encodeURIComponent(clientId);

  const brandGuideFiles = (files?.brand ?? []).filter(
    (p) => p !== tokens?.logo?.light && p !== tokens?.logo?.dark,
  );

  const parsedBrand = brandDoc ? parseFrontMatter(brandDoc) : null;
  const parsedVoice = voiceDoc ? parseFrontMatter(voiceDoc) : null;

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <h2 className="section-heading">Brand system</h2>
          <p className="small muted">
            Generated from intake answers. Edit intake answers to regenerate.
          </p>
        </div>
        <Link to={`/clients/${idEnc}/intake`} className="btn btn-primary">
          Edit intake answers
        </Link>
      </div>

      {/* Logos + Palette */}
      <section className="panel stack-md">
        <div className="section-bar">
          <h3 className="subsection-heading">Logos and palette</h3>
          {tokens?.theme && (
            <span className="tag">Theme: {tokens.theme}</span>
          )}
        </div>

        <div className="logo-pair">
          <div className="logo-surface light">
            {tokens?.logo?.light ? (
              <img
                src={clientFileUrl(clientId, tokens.logo.light)}
                alt="Light background logo"
              />
            ) : (
              <span className="small muted">No light background logo</span>
            )}
            <span className="small muted">On light</span>
          </div>

          <div className="logo-surface dark">
            {tokens?.logo?.dark ? (
              <img
                src={clientFileUrl(clientId, tokens.logo.dark)}
                alt="Dark background logo"
              />
            ) : (
              <span className="small">No dark background logo</span>
            )}
            <span className="small">On dark</span>
          </div>
        </div>

        {tokens?.colors && Object.keys(tokens.colors).length > 0 ? (
          <div className="swatch-row-grid">
            {Object.entries(tokens.colors).map(([name, hex]) => (
              <div key={name} className="brand-swatch">
                <div
                  className="brand-swatch-chip"
                  style={{ backgroundColor: hex || 'transparent' }}
                />
                <div className="brand-swatch-info">
                  <div className="brand-swatch-name">{name}</div>
                  <div className="small muted tabular">{hex || '—'}</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">No palette colors defined yet.</p>
        )}
      </section>

      {/* Typography, Captions, Motion, Placement */}
      <section className="panel stack-md">
        <h3 className="subsection-heading">Typography and motion rules</h3>
        <dl className="kv-table">
          <div className="kv-table-row">
            <dt>Heading font</dt>
            <dd>{tokens?.fonts?.heading || '—'}</dd>
          </div>
          <div className="kv-table-row">
            <dt>Body font</dt>
            <dd>{tokens?.fonts?.body || '—'}</dd>
          </div>
          <div className="kv-table-row">
            <dt>Caption style</dt>
            <dd>
              {tokens?.captions?.style
                ? `${tokens.captions.style}${tokens.captions.case ? `, ${tokens.captions.case} case` : ''}`
                : '—'}
              {tokens?.captions?.activeColor && (
                <span className="caption-color-inline">
                  <span
                    className="inline-swatch"
                    style={{ backgroundColor: tokens.captions.activeColor }}
                  />
                  <span className="tabular">{tokens.captions.activeColor}</span>
                </span>
              )}
            </dd>
          </div>
          <div className="kv-table-row">
            <dt>Motion energy</dt>
            <dd>{tokens?.motion || '—'}</dd>
          </div>
          <div className="kv-table-row">
            <dt>Logo placement</dt>
            <dd>{tokens?.logo?.placement || '—'}</dd>
          </div>
          {brandGuideFiles.length > 0 && (
            <div className="kv-table-row">
              <dt>Brand files</dt>
              <dd>
                <div className="row">
                  {brandGuideFiles.map((filePath) => (
                    <a
                      key={filePath}
                      href={clientFileUrl(clientId, filePath)}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-sm"
                    >
                      {fileBasename(filePath)}
                    </a>
                  ))}
                </div>
              </dd>
            </div>
          )}
        </dl>
      </section>

      {/* Rendered brand.md and voice.md */}
      {docsError && <div className="error-banner">{docsError}</div>}

      <div className="brand-docs-grid">
        <section className="panel stack-md">
          <div className="section-bar">
            <h3 className="subsection-heading">brand.md</h3>
          </div>
          {docsLoading ? (
            <div className="muted">Loading brand guide…</div>
          ) : parsedBrand ? (
            <div className="markdown-body measure">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {parsedBrand.body}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="muted">
              No brand.md generated yet. Save intake answers to generate it.
            </p>
          )}
        </section>

        <section className="panel stack-md">
          <div className="section-bar">
            <h3 className="subsection-heading">voice.md</h3>
          </div>
          {docsLoading ? (
            <div className="muted">Loading voice guide…</div>
          ) : parsedVoice ? (
            <div className="markdown-body measure">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {parsedVoice.body}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="muted">
              No voice.md generated yet. Save intake answers to generate it.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
