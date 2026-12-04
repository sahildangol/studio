import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { capitalizeWord, formatChatKind, formatDateTime } from '../format';
import { useStudio } from '../studioContext';
import {
  CHAT_KINDS,
  CHAT_MODELS,
  type Chat,
  type ChatKind,
  type ChatModel,
  type Job,
} from '../types';

export function ClientChatsPage() {
  const { clientId } = useClientWorkspace();
  const { usage } = useStudio();
  const navigate = useNavigate();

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
      navigate(`/chats/${encodeURIComponent(created.id)}`);
    } catch (err) {
      setError(errorMessage(err));
      setCreating(false);
    }
  }

  const jobTitles = new Map(jobs.map((j) => [j.id, j.title]));

  return (
    <div className="stack-lg">
      <section className="panel stack-md">
        <h2 className="section-heading">Start a chat</h2>
        <form onSubmit={handleCreateChat} className="chat-create-bar">
          <select
            className="select select-sm"
            aria-label="Chat kind"
            value={kind}
            onChange={(e) => setKind(e.target.value as ChatKind)}
          >
            {CHAT_KINDS.map((k) => (
              <option key={k} value={k}>
                {formatChatKind(k)}
              </option>
            ))}
          </select>

          <select
            className="select select-sm"
            aria-label="Model"
            value={model}
            onChange={(e) => setModel(e.target.value as ChatModel)}
          >
            {CHAT_MODELS.map((m) => (
              <option key={m} value={m}>
                {capitalizeWord(m)}
              </option>
            ))}
          </select>

          <select
            className="select select-sm"
            aria-label="Job link"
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

          <input
            type="text"
            className="input input-sm"
            placeholder="Optional title"
            aria-label="Optional title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={creating}
          >
            {creating ? 'Opening…' : 'New chat'}
          </button>
        </form>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <section className="panel stack-md">
        <div className="section-bar">
          <h2 className="section-heading">Sessions</h2>
          <span className="small muted tabular">{chats.length}</span>
        </div>

        {loading ? (
          <div className="muted">Loading chats…</div>
        ) : chats.length === 0 ? (
          <p className="muted">No chat sessions for this client yet.</p>
        ) : (
          <div className="ruled-list">
            {chats.map((c) => {
              const isBusy = c.busy ?? busyByChatId[c.id] ?? false;
              const linkedJob = c.jobId ? jobTitles.get(c.jobId) || c.jobId : '';
              return (
                <Link
                  key={c.id}
                  to={`/chats/${encodeURIComponent(c.id)}`}
                  className="chat-list-row"
                >
                  <div className="chat-list-main">
                    <div className="row">
                      {isBusy ? (
                        <span
                          className="live-pulse"
                          title="Working now"
                          aria-label="Working now"
                        />
                      ) : (
                        <span className="idle-dot" aria-hidden="true" />
                      )}
                      <strong className="chat-list-title">
                        {c.title || `${formatChatKind(c.kind)} session`}
                      </strong>
                      <span className="tag">{formatChatKind(c.kind)}</span>
                      <span className="tag">{capitalizeWord(c.model)}</span>
                      {c.plan && <span className="tag">Plan</span>}
                      {c.recapAt && <span className="tag">Recapped</span>}
                    </div>
                    {linkedJob && (
                      <div className="small muted">Job: {linkedJob}</div>
                    )}
                  </div>

                  <div className="chat-list-right tabular">
                    <span>{c.turns} turns</span>
                    <span className="muted">{formatDateTime(c.updatedAt)}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
