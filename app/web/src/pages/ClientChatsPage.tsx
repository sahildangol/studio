import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { capitalizeWord, formatChatKind, formatDateTime } from '../format';
import { paths } from '../paths';
import { useStudio } from '../studioContext';
import {
  CHAT_KINDS,
  CHAT_MODELS,
  type Chat,
  type ChatKind,
  type ChatModel,
  type Job,
} from '../types';
import './ClientChatsPage.css';

export function ClientChatsPage() {
  const { clientId, refreshNav } = useClientWorkspace();
  const { usage } = useStudio();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [chats, setChats] = useState<Chat[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [busyByChatId, setBusyByChatId] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [kind, setKind] = useState<ChatKind>('general');
  const [model, setModel] = useState<ChatModel>('sonnet');
  const [jobId, setJobId] = useState('');
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const kindSelectRef = useRef<HTMLSelectElement | null>(null);
  const focusNew = searchParams.get('new') === '1';

  useEffect(() => {
    if (focusNew) {
      kindSelectRef.current?.focus();
    }
  }, [focusNew]);

  const loadChats = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const [chatList, jobList] = await Promise.all([
        api.listChats(clientId),
        api.listJobs(clientId),
      ]);
      setChats(chatList);
      setJobs(jobList);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    void loadChats();
  }, [loadChats]);

  useEffect(() => {
    if (!usage || usage.busyChats === 0) {
      setBusyByChatId({});
      return;
    }
    const candidates = chats.filter((c) => c.busy === undefined).slice(0, 8);
    if (candidates.length === 0) return;
    let cancelled = false;
    void Promise.allSettled(candidates.map((c) => api.getChat(c.id))).then(
      (results) => {
        if (cancelled) return;
        const map: Record<string, boolean> = {};
        for (const res of results) {
          if (res.status === 'fulfilled') {
            map[res.value.chat.id] = res.value.live.busy;
          }
        }
        setBusyByChatId(map);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [usage, chats]);

  async function handleCreateChat(e: FormEvent) {
    e.preventDefault();
    if (!clientId) return;
    setCreating(true);
    setError(null);
    try {
      const created = await api.createChat(clientId, {
        kind,
        model,
        ...(jobId ? { jobId } : {}),
        ...(title.trim() ? { title: title.trim() } : {}),
      });
      await refreshNav();
      navigate(paths.chat(created.clientId || clientId, created.id));
    } catch (err) {
      setError(errorMessage(err));
      setCreating(false);
    }
  }

  const jobTitles = new Map(jobs.map((j) => [j.id, j.title]));

  return (
    <div className="stack-lg">
      <header className="page-header">
        <h1 className="page-title">Chats</h1>
      </header>

      <section className="sheet stack-md">
        <h2 className="section-heading">New chat</h2>
        <form onSubmit={handleCreateChat} className="chats-create-form">
          <div className="field">
            <label htmlFor="chats-kind" className="label">
              Kind
            </label>
            <select
              ref={kindSelectRef}
              id="chats-kind"
              className="select select-sm"
              value={kind}
              onChange={(e) => setKind(e.target.value as ChatKind)}
            >
              {CHAT_KINDS.map((k) => (
                <option key={k} value={k}>
                  {formatChatKind(k)}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="chats-job" className="label">
              Job
            </label>
            <select
              id="chats-job"
              className="select select-sm"
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
            >
              <option value="">No job linked</option>
              {jobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="chats-model" className="label">
              Model
            </label>
            <select
              id="chats-model"
              className="select select-sm"
              value={model}
              onChange={(e) => setModel(e.target.value as ChatModel)}
            >
              {CHAT_MODELS.map((m) => (
                <option key={m} value={m}>
                  {capitalizeWord(m)}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="chats-title" className="label">
              Title
            </label>
            <input
              id="chats-title"
              type="text"
              className="input input-sm"
              placeholder="Optional title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-sm chats-start-btn"
            disabled={creating}
          >
            {creating ? 'Starting…' : 'Start chat'}
          </button>
        </form>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <section className="sheet-flush">
        <div className="section-bar chats-list-head">
          <h2 className="section-heading">Sessions</h2>
          <span className="small muted tabular">{chats.length}</span>
        </div>

        {loading ? (
          <p className="muted chats-state" role="status">
            Loading chats…
          </p>
        ) : chats.length === 0 ? (
          <div className="empty chats-state">
            <p>
              No chats for this client yet. Start your first chat to research a
              topic, draft a script, or review an edit.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => kindSelectRef.current?.focus()}
            >
              Start your first chat
            </button>
          </div>
        ) : (
          <div className="ruled-list">
            {chats.map((c) => {
              const isBusy = c.busy ?? busyByChatId[c.id] ?? false;
              const linkedJob = c.jobId ? jobTitles.get(c.jobId) || c.jobId : '';
              return (
                <Link
                  key={c.id}
                  to={paths.chat(c.clientId || clientId, c.id)}
                  className="ruled-row chats-row"
                >
                  <div className="chats-row-main">
                    <div className="chats-row-top">
                      {isBusy ? (
                        <span
                          className="tally tally-red tally-live"
                          title="Working now"
                          aria-label="Working now"
                        />
                      ) : (
                        <span className="tally" aria-hidden="true" />
                      )}
                      <span className="chats-row-title truncate">
                        {c.title || `${formatChatKind(c.kind)} session`}
                      </span>
                      <span className="tag">{formatChatKind(c.kind)}</span>
                    </div>
                    {linkedJob && (
                      <div className="small muted chats-row-job truncate">
                        {linkedJob}
                      </div>
                    )}
                  </div>

                  <span className="small muted tabular chats-row-updated">
                    {formatDateTime(c.updatedAt)}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
