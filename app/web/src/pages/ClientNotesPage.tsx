import { useCallback, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import './ClientNotesPage.css';

const NOTES_PATH = 'notes.md';

/** Insert a dated bullet at the top of the "## Notes" section (newest first). */
function addEntry(text: string, entry: string): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const line = `- **${stamp}** — ${entry.trim().replace(/\s*\n\s*/g, ' ')}`;
  const lines = text.replace(/\s+$/, '').split('\n');
  const h = lines.findIndex((l) => /^##\s+Notes\s*$/i.test(l));
  if (h === -1) return `${lines.join('\n')}\n\n## Notes\n\n${line}\n`;
  let i = h + 1;
  while (i < lines.length && (lines[i].trim() === '' || lines[i].trim().startsWith('<!--'))) i++;
  const before = lines.slice(0, i);
  if (before[before.length - 1].trim() !== '') before.push('');
  return [...before, line, ...lines.slice(i)].join('\n') + '\n';
}

export function ClientNotesPage() {
  const { clientId } = useClientWorkspace();
  const [text, setText] = useState('');
  const [draft, setDraft] = useState('');
  const [entry, setEntry] = useState('');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const res = await api.getClientDoc(clientId, NOTES_PATH);
      setText(res.text);
      setDraft(res.text);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(next: string, message: string) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await api.putClientDoc(clientId, NOTES_PATH, next);
      setText(next);
      setDraft(next);
      setNotice(message);
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleAdd() {
    if (!entry.trim()) return;
    if (await save(addEntry(text, entry), 'Note added.')) setEntry('');
  }

  return (
    <div className="stack-lg">
      <header className="page-header">
        <div>
          <h1 className="page-title">Notes</h1>
          <p className="page-subtitle">
            Anything extra about this client: what was said, decided, or still to do. Saved in notes.md.
          </p>
        </div>
        {!loading && (
          <div className="row">
            {editing ? (
              <>
                <button type="button" className="btn btn-sm" disabled={saving} onClick={() => { setDraft(text); setEditing(false); }}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={saving}
                  onClick={() => void save(draft, 'Notes saved.').then((ok) => ok && setEditing(false))}
                >
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-sm" onClick={() => setEditing(true)}>
                Edit all
              </button>
            )}
          </div>
        )}
      </header>

      {error && <div className="error-banner">{error}</div>}
      {notice && <div className="success-banner">{notice}</div>}

      {loading ? (
        <p className="muted" role="status">Loading notes…</p>
      ) : editing ? (
        <section className="sheet">
          <label htmlFor="notes-editor" className="sr-only">Notes markdown</label>
          <textarea
            id="notes-editor"
            className="textarea notes-editor"
            rows={26}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
        </section>
      ) : (
        <>
          <section className="sheet stack-sm">
            <label htmlFor="notes-new" className="subsection-heading">Add a note</label>
            <textarea
              id="notes-new"
              className="textarea"
              rows={3}
              placeholder="e.g. Milan wants 12 videos/month from January; presenter is Ramesh."
              value={entry}
              onChange={(e) => setEntry(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void handleAdd();
              }}
            />
            <div className="row notes-add-row">
              <span className="small muted">Dated automatically, newest first. ⌘↵ to add.</span>
              <button type="button" className="btn btn-primary btn-sm" disabled={saving || !entry.trim()} onClick={() => void handleAdd()}>
                {saving ? 'Saving…' : 'Add note'}
              </button>
            </div>
          </section>

          <section className="sheet markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {text.replace(/<!--[\s\S]*?-->/g, '')}
            </ReactMarkdown>
          </section>
        </>
      )}
    </div>
  );
}
