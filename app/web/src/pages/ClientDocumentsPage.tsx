import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { formatShortDate, parseFrontMatter } from '../format';
import type { ClientDocDetail, ClientDocsResponse } from '../types';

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

  const idEnc = encodeURIComponent(clientId);
  const parsed = docDetail ? parseFrontMatter(docDetail.text) : null;

  return (
    <div className="docs-layout">
      <aside className="panel docs-sidebar stack-md">
        {loadingList ? (
          <div className="muted">Loading documents…</div>
        ) : !docs ? (
          <div className="muted">No documents found.</div>
        ) : (
          <>
            <div className="stack-sm">
              <h2 className="subsection-heading">Research</h2>
              {docs.research.length === 0 ? (
                <div className="small muted">No research docs yet</div>
              ) : (
                <div className="ruled-list">
                  {docs.research.map((doc) => (
                    <button
                      key={doc.path}
                      type="button"
                      className={`doc-list-btn${
                        selectedPath === doc.path ? ' active' : ''
                      }`}
                      onClick={() => openDoc(doc.path)}
                    >
                      <div className="doc-list-title">{doc.title}</div>
                      <div className="doc-list-meta tabular">
                        {doc.status && <span className="tag">{doc.status}</span>}
                        {doc.jobId && (
                          <span className="small muted">{doc.jobId}</span>
                        )}
                        {doc.createdAt && (
                          <span className="small muted">
                            {formatShortDate(doc.createdAt)}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="stack-sm">
              <h2 className="subsection-heading">Scripts</h2>
              {docs.scripts.length === 0 ? (
                <div className="small muted">No scripts yet</div>
              ) : (
                <div className="ruled-list">
                  {docs.scripts.map((doc) => (
                    <button
                      key={doc.path}
                      type="button"
                      className={`doc-list-btn${
                        selectedPath === doc.path ? ' active' : ''
                      }`}
                      onClick={() => openDoc(doc.path)}
                    >
                      <div className="doc-list-title">{doc.title}</div>
                      <div className="doc-list-meta tabular">
                        {doc.status && <span className="tag">{doc.status}</span>}
                        {doc.jobId && (
                          <span className="small muted">{doc.jobId}</span>
                        )}
                        {doc.createdAt && (
                          <span className="small muted">
                            {formatShortDate(doc.createdAt)}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="stack-sm">
              <h2 className="subsection-heading">Generated files</h2>
              {docs.generated.length === 0 ? (
                <div className="small muted">None generated yet</div>
              ) : (
                <div className="ruled-list">
                  {docs.generated.map((doc) => (
                    <button
                      key={doc.path}
                      type="button"
                      className={`doc-list-btn${
                        selectedPath === doc.path ? ' active' : ''
                      }`}
                      onClick={() => openDoc(doc.path)}
                    >
                      <div className="doc-list-title">{doc.title}</div>
                      <div className="small muted">{doc.path}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </aside>

      <section className="panel docs-viewer stack-md">
        {error && <div className="error-banner">{error}</div>}
        {notice && <div className="success-banner">{notice}</div>}

        {!selectedPath ? (
          <div className="muted">
            Select a research file, script, or generated guide to view it.
          </div>
        ) : loadingDoc ? (
          <div className="muted">Loading {selectedPath}…</div>
        ) : docDetail && parsed ? (
          <>
            <div className="section-bar">
              <div>
                <h2 className="section-heading">{docDetail.path}</h2>
              </div>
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
              <textarea
                className="textarea doc-editor-area"
                rows={22}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
              />
            ) : (
              <div className="stack-md">
                {parsed.meta.length > 0 && (
                  <dl className="frontmatter-table">
                    {parsed.meta.map(([key, val]) => (
                      <div key={key} className="frontmatter-row">
                        <dt>{key}</dt>
                        <dd>
                          {key === 'jobId' && val ? (
                            <Link
                              to={`/clients/${idEnc}/jobs/${encodeURIComponent(val)}`}
                            >
                              {val}
                            </Link>
                          ) : (
                            val
                          )}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="markdown-body measure">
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
  );
}
