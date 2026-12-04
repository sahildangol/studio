import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api, clientFileUrl, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { buildUploadPath, fileBasename, parseFrontMatter } from '../format';
import { paths } from '../paths';
import './ClientBrandPage.css';

export function ClientBrandPage() {
  const { clientId, detail, refreshClient } = useClientWorkspace();
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  /** Saves into clients/<id>/brand/ and records the path in the intake answers. */
  async function uploadLogo(fieldId: 'logo_light' | 'logo_dark', file: File | undefined) {
    if (!file || !clientId) return;
    setUploading(fieldId);
    setUploadError(null);
    try {
      const res = await api.uploadFile(clientId, buildUploadPath(fieldId, ['tokens'], file.name), file);
      await api.putIntake(clientId, { [fieldId]: res.path });
      await refreshClient();
    } catch (err) {
      setUploadError(errorMessage(err));
    } finally {
      setUploading(null);
    }
  }

  function logoButton(fieldId: 'logo_light' | 'logo_dark', has: boolean) {
    return (
      <label className="btn btn-sm brand-logo-upload">
        {uploading === fieldId ? 'Uploading…' : has ? 'Replace logo' : 'Upload logo'}
        <input
          type="file"
          accept="image/png,image/svg+xml,image/jpeg,image/webp"
          className="sr-only"
          disabled={uploading !== null}
          onChange={(e) => {
            void uploadLogo(fieldId, e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>
    );
  }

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

  const brandGuideFiles = (files?.brand ?? []).filter(
    (p) => p !== tokens?.logo?.light && p !== tokens?.logo?.dark,
  );

  const parsedBrand = brandDoc ? parseFrontMatter(brandDoc) : null;
  const parsedVoice = voiceDoc ? parseFrontMatter(voiceDoc) : null;

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">Brand</h1>
          <p className="page-subtitle">
            Generated from intake answers. Edit intake answers to regenerate.
          </p>
        </div>
        <Link to={paths.intake(clientId)} className="btn btn-primary">
          Edit intake answers
        </Link>
      </header>

      <section className="sheet stack-md">
        <div className="section-bar">
          <h2 className="section-heading">Logos and palette</h2>
          {tokens?.theme && (
            <span className="tag">Theme: {tokens.theme}</span>
          )}
        </div>

        {uploadError && <div className="error-banner">Upload failed: {uploadError}</div>}
        <div className="brand-logos">
          <div className="brand-logo-surface brand-logo-light">
            {tokens?.logo?.light ? (
              <img
                src={clientFileUrl(clientId, tokens.logo.light)}
                alt="Light background logo"
                width={180}
                height={60}
                className="brand-logo-img"
              />
            ) : (
              <span className="small muted">No light background logo</span>
            )}
            <span className="small muted">On light</span>
            {logoButton('logo_light', Boolean(tokens?.logo?.light))}
          </div>

          <div className="brand-logo-surface brand-logo-dark">
            {tokens?.logo?.dark ? (
              <img
                src={clientFileUrl(clientId, tokens.logo.dark)}
                alt="Dark background logo"
                width={180}
                height={60}
                className="brand-logo-img"
              />
            ) : (
              <span className="small">No dark background logo</span>
            )}
            <span className="small">On dark</span>
            {logoButton('logo_dark', Boolean(tokens?.logo?.dark))}
          </div>
        </div>

        {tokens?.colors && Object.keys(tokens.colors).length > 0 ? (
          <div className="brand-swatches">
            {Object.entries(tokens.colors).map(([name, hex]) => (
              <div key={name} className="brand-swatch-card">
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

      <section className="sheet stack-md">
        <h2 className="section-heading">Typography and motion</h2>
        <dl className="kv">
          <Fragment>
            <dt>Heading font</dt>
            <dd>{tokens?.fonts?.heading || '—'}</dd>
          </Fragment>
          <Fragment>
            <dt>Body font</dt>
            <dd>{tokens?.fonts?.body || '—'}</dd>
          </Fragment>
          <Fragment>
            <dt>Caption style</dt>
            <dd>
              {tokens?.captions?.style
                ? `${tokens.captions.style}${tokens.captions.case ? `, ${tokens.captions.case} case` : ''}`
                : '—'}
              {tokens?.captions?.activeColor && (
                <span className="brand-caption-color">
                  <span
                    className="swatch"
                    style={{ backgroundColor: tokens.captions.activeColor }}
                    aria-hidden="true"
                  />
                  <span className="tabular">{tokens.captions.activeColor}</span>
                </span>
              )}
            </dd>
          </Fragment>
          <Fragment>
            <dt>Motion energy</dt>
            <dd>{tokens?.motion || '—'}</dd>
          </Fragment>
          <Fragment>
            <dt>Logo placement</dt>
            <dd>{tokens?.logo?.placement || '—'}</dd>
          </Fragment>
          {brandGuideFiles.length > 0 && (
            <Fragment>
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
            </Fragment>
          )}
        </dl>
      </section>

      {docsError && <div className="error-banner">{docsError}</div>}

      <div className="grid-2 brand-docs">
        <section className="sheet stack-md">
          <h2 className="section-heading">brand.md</h2>
          {docsLoading ? (
            <p className="muted" role="status">
              Loading brand guide…
            </p>
          ) : parsedBrand ? (
            <div className="markdown-body">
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

        <section className="sheet stack-md">
          <h2 className="section-heading">voice.md</h2>
          {docsLoading ? (
            <p className="muted" role="status">
              Loading voice guide…
            </p>
          ) : parsedVoice ? (
            <div className="markdown-body">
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
