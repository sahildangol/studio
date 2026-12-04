import { Fragment, useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { formatShortDate, parseFrontMatter } from '../format';
import { paths } from '../paths';
import type { ClientDocDetail, ClientDocsResponse } from '../types';
import './ClientDocumentsPage.css';

export function ClientDocumentsPage() {
  const { clientId } = useClientWorkspace();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedPath = searchParams.get('path') || '';

  const [docs, setDocs] = useState<ClientDocsResponse | null>(null);
  const [docDetail, setDocDetail] = useState<ClientDocDetail | null>(null);
  const [editing, setEditing] = useState(false);
  const [draftText, setDraftText] = useState('');

  const [loadingList, setLoadingList] = useState(true);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadList = useCallback(async () => {
    if (!clientId) return;
    setLoadingList(true);
    try {
      const data = await api.getClientDocs(clientId);
      setDocs(data);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingList(false);
    }
  }, [clientId]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    if (!clientId || !selectedPath) {
      setDocDetail(null);
      setEditing(false);
      return;
    }
    let cancelled = false;
    setLoadingDoc(true);
    setEditing(false);
    setNotice(null);

    api
      .getClientDoc(clientId, selectedPath)
      .then((res) => {
        if (cancelled) return;
        setDocDetail(res);
        setDraftText(res.text);
        setError(null);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoadingDoc(false);
      });

    return () => {
      cancelled = true;
    };
  }, [clientId, selectedPath]);

  function openDoc(path: string) {
    setSearchParams({ path });
  }

  async function handleSave() {
    if (!clientId || !docDetail) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.putClientDoc(clientId, docDetail.path, draftText);
      setDocDetail({ ...docDetail, text: draftText });
      setEditing(false);
      setNotice(`Saved ${docDetail.path}.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const parsed = docDetail ? parseFrontMatter(docDetail.text) : null;

  return (
    <div className="stack-lg">
      <h1 className="page-title">Documents</h1>

      <div className="docs-layout">
        <aside className="sheet stack-md">
          {loadingList ? (
            <p className="muted" role="status">
              Loading documents…
            </p>
          ) : !docs ? (
            <p className="muted">No documents found.</p>
          ) : (
            <>
              <div className="stack-sm">
                <h2 className="subsection-heading">Notes</h2>
                <ul className="ruled-list">
                  {(docs.notes ?? []).map((doc) => (
                    <li key={doc.path}>
                      <button
                        type="button"
                        className="docs-item-btn"
                        aria-current={
                          selectedPath === doc.path ? 'true' : undefined
                        }
                        onClick={() => openDoc(doc.path)}
                      >
                        <span className="docs-item-title">{doc.title}</span>
                        <span className="small muted">{doc.path}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="stack-sm">
                <h2 className="subsection-heading">Research</h2>
                {docs.research.length === 0 ? (
                  <p className="small muted">No research docs yet.</p>
                ) : (
                  <ul className="ruled-list">
                    {docs.research.map((doc) => (
                      <li key={doc.path}>
                        <button
                          type="button"
                          className="docs-item-btn"
                          aria-current={
                            selectedPath === doc.path ? 'true' : undefined
                          }
                          onClick={() => openDoc(doc.path)}
                        >
                          <span className="docs-item-title">{doc.title}</span>
                          <span className="docs-item-meta tabular">
                            {doc.status && (
                              <span className="tag">{doc.status}</span>
                            )}
                            {doc.jobId && (
                              <span className="small muted">{doc.jobId}</span>
                            )}
                            {doc.createdAt && (
                              <span className="small muted">
                                {formatShortDate(doc.createdAt)}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="stack-sm">
                <h2 className="subsection-heading">Scripts</h2>
                {docs.scripts.length === 0 ? (
                  <p className="small muted">No scripts yet.</p>
                ) : (
                  <ul className="ruled-list">
                    {docs.scripts.map((doc) => (
                      <li key={doc.path}>
                        <button
                          type="button"
                          className="docs-item-btn"
                          aria-current={
                            selectedPath === doc.path ? 'true' : undefined
                          }
                          onClick={() => openDoc(doc.path)}
                        >
                          <span className="docs-item-title">{doc.title}</span>
                          <span className="docs-item-meta tabular">
                            {doc.status && (
                              <span className="tag">{doc.status}</span>
                            )}
                            {doc.jobId && (
                              <span className="small muted">{doc.jobId}</span>
                            )}
                            {doc.createdAt && (
                              <span className="small muted">
                                {formatShortDate(doc.createdAt)}
                              </span>
                            )}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="stack-sm">
                <h2 className="subsection-heading">Generated files</h2>
                {docs.generated.length === 0 ? (
                  <p className="small muted">None generated yet.</p>
                ) : (
                  <ul className="ruled-list">
                    {docs.generated.map((doc) => (
                      <li key={doc.path}>
                        <button
                          type="button"
                          className="docs-item-btn"
                          aria-current={
                            selectedPath === doc.path ? 'true' : undefined
                          }
                          onClick={() => openDoc(doc.path)}
                        >
                          <span className="docs-item-title">{doc.title}</span>
                          <span className="small muted">{doc.path}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </aside>

        <section className="sheet stack-md">
          {error && <div className="error-banner">{error}</div>}
          {notice && <div className="success-banner">{notice}</div>}

          {!selectedPath ? (
            <p className="muted">
              Select your notes, a research file, script, or generated guide to view it.
            </p>
          ) : loadingDoc ? (
            <p className="muted" role="status">
              Loading {selectedPath}…
            </p>
          ) : docDetail && parsed ? (
            <>
              <div className="section-bar">
                <h2 className="section-heading">{docDetail.path}</h2>
                {docDetail.editable && (
                  <div className="row">
                    {editing ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm"
                          disabled={saving}
                          onClick={() => {
                            setDraftText(docDetail.text);
                            setEditing(false);
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={saving}
                          onClick={() => void handleSave()}
                        >
                          {saving ? 'Saving…' : 'Save'}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => setEditing(true)}
                      >
                        Edit
                      </button>
                    )}
                  </div>
                )}
              </div>

              {editing ? (
                <div className="field">
                  <label htmlFor="docs-editor" className="sr-only">
                    Document markdown
                  </label>
                  <textarea
                    id="docs-editor"
                    className="textarea docs-editor"
                    rows={22}
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                  />
                </div>
              ) : (
                <div className="stack-md">
                  {parsed.meta.length > 0 && (
                    <dl className="kv docs-frontmatter small">
                      {parsed.meta.map(([key, val]) => (
                        <Fragment key={key}>
                          <dt>{key}</dt>
                          <dd>
                            {key === 'jobId' && val ? (
                              <Link to={paths.job(clientId, val)}>{val}</Link>
                            ) : (
                              val
                            )}
                          </dd>
                        </Fragment>
                      ))}
                    </dl>
                  )}

                  <div className="markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {parsed.body}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
