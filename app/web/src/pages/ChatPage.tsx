import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { api, chatEventsUrl, errorMessage } from '../api';
import { AppShell } from '../components/AppShell';
import { ClientWorkspaceShell } from '../components/ClientWorkspaceShell';
import { formatChatKind, formatDateTime, formatTime } from '../format';
import { useStudio } from '../studioContext';
import type {
  Chat,
  ChatEvent,
  ChatKind,
  ChatLiveState,
  ChatModel,
  Job,
} from '../types';

function eventsEqual(a: ChatEvent, b: ChatEvent): boolean {
  if (a.t !== b.t) return false;
  return JSON.stringify(a) === JSON.stringify(b);
}

type StepEvent =
  | { t: 'tool'; name: string; summary: string; at: string }
  | { t: 'denied'; name: string; summary: string; at: string };

interface TurnDisplayItem {
  id: string;
  user?: { text: string; at: string };
  steps: StepEvent[];
  assistants: Array<{ text: string; at: string }>;
  systems: Array<{ text: string; at: string }>;
  errors: Array<{ text: string; at: string }>;
}

function formatFriendlyToolStep(ev: StepEvent): {
  label: string;
  blocked: boolean;
} {
  if (ev.t === 'denied') {
    const reason = ev.summary?.trim() || ev.name || 'Action blocked';
    return { label: `Blocked: ${reason}`, blocked: true };
  }

  const name = ev.name.trim();
  const summary = (ev.summary || '').trim();
  const lower = name.toLowerCase();

  if (lower === 'read') {
    return { label: `Read ${summary || 'file'}`, blocked: false };
  }
  if (lower === 'write' || lower === 'edit' || lower === 'multiedit') {
    return { label: `Saved ${summary || 'file'}`, blocked: false };
  }
  if (lower === 'websearch' || lower === 'web_search') {
    return {
      label: summary ? `Searched the web: ${summary}` : 'Searched the web',
      blocked: false,
    };
  }
  if (lower === 'webfetch' || lower === 'web_fetch') {
    return {
      label: summary ? `Opened link: ${summary}` : 'Opened link',
      blocked: false,
    };
  }
  if (lower === 'skill') {
    return {
      label: summary ? `Used skill ${summary}` : 'Used skill',
      blocked: false,
    };
  }
  if (lower === 'bash' || lower === 'run_command') {
    return {
      label: summary ? `Ran a command: ${summary}` : 'Ran a command',
      blocked: false,
    };
  }
  if (lower === 'glob') {
    return {
      label: summary ? `Listed files: ${summary}` : 'Listed files',
      blocked: false,
    };
  }
  if (lower === 'grep') {
    return {
      label: summary ? `Searched files: ${summary}` : 'Searched files',
      blocked: false,
    };
  }
  if (lower === 'agent' || lower === 'task') {
    return {
      label: summary ? `Delegated: ${summary}` : 'Delegated task',
      blocked: false,
    };
  }

  return {
    label: summary ? `${name}: ${summary}` : name,
    blocked: false,
  };
}

function groupEventsIntoTurns(events: ChatEvent[]): TurnDisplayItem[] {
  const turns: TurnDisplayItem[] = [];
  let current: TurnDisplayItem | null = null;
  let seq = 0;

  function ensureTurn() {
    if (!current) {
      current = {
        id: `turn-${seq++}`,
        steps: [],
        assistants: [],
        systems: [],
        errors: [],
      };
      turns.push(current);
    }
    return current;
  }

  for (const ev of events) {
    if (ev.t === 'state' || ev.t === 'result') {
      continue;
    }
    if (ev.t === 'user') {
      current = {
        id: `turn-${seq++}`,
        user: { text: ev.text, at: ev.at },
        steps: [],
        assistants: [],
        systems: [],
        errors: [],
      };
      turns.push(current);
      continue;
    }
    const turn = ensureTurn();
    if (ev.t === 'tool' || ev.t === 'denied') {
      turn.steps.push(ev);
    } else if (ev.t === 'assistant') {
      turn.assistants.push({ text: ev.text, at: ev.at });
    } else if (ev.t === 'system') {
      turn.systems.push({ text: ev.text, at: ev.at });
    } else if (ev.t === 'error') {
      turn.errors.push({ text: ev.text, at: ev.at });
    }
  }

  return turns;
}

function buildStarterPrompts(kind: ChatKind, topic: string): string[] {
  switch (kind) {
    case 'research':
      return [
        `Find the key Nepali facts, current numbers, and official rules for "${topic}".`,
        `Give me 3 strong hooks and common viewer myths around "${topic}".`,
        `Draft the research note for "${topic}" and save it under research/.`,
      ];
    case 'script':
      return [
        `Write a tight 60-second script for "${topic}" using our voice and compliance rules.`,
        `Give me 3 opening hook options for the first 3 seconds of "${topic}".`,
        `Tighten the middle section and sharpen the call to action for "${topic}".`,
      ];
    case 'edit':
      return [
        `Review the input footage and contact sheet for "${topic}" and plan the visual beats.`,
        `Build the episode composition for "${topic}" with brand graphics and subtle SFX.`,
        `Check the captions and pacing for "${topic}" before rendering the draft.`,
      ];
    case 'general':
    default:
      return [
        `Review "${topic}" and tell me what needs attention next.`,
        `Draft a short WhatsApp update for ${topic} on current progress.`,
        `Suggest 3 reel ideas based on our brand and voice files.`,
      ];
  }
}

function formatSystemNote(text: string): string {
  const trimmed = text.trim();
  if (/^recap$/i.test(trimmed)) {
    return 'Saved a recap; the next session starts light.';
  }
  return trimmed;
}

export function ChatPage() {
  const { chatId = '' } = useParams<{ chatId: string }>();
  const navigate = useNavigate();
  const { refreshUsage } = useStudio();

  const [chat, setChat] = useState<Chat | null>(null);
  const [clientChats, setClientChats] = useState<Chat[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [events, setEvents] = useState<ChatEvent[]>([]);
  const [live, setLive] = useState<ChatLiveState>({
    running: false,
    busy: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [streamWarning, setStreamWarning] = useState<string | null>(null);

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [expandedTurns, setExpandedTurns] = useState<Record<string, boolean>>(
    {},
  );
  const [showRecapText, setShowRecapText] = useState(false);

  const streamRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const nearBottomRef = useRef(true);
  const prevBusyRef = useRef<boolean>(false);

  const loadClientContext = useCallback(async (clientId: string) => {
    const [chatList, jobList] = await Promise.all([
      api.listChats(clientId).catch(() => [] as Chat[]),
      api.listJobs(clientId).catch(() => [] as Job[]),
    ]);
    setClientChats(chatList);
    setJobs(jobList);
  }, []);

  useEffect(() => {
    if (!chatId) return;
    let cancelled = false;
    let es: EventSource | null = null;

    setLoading(true);
    setError(null);
    setStreamWarning(null);
    setExpandedTurns({});
    setShowRecapText(false);
    nearBottomRef.current = true;

    async function init() {
      try {
        const detail = await api.getChat(chatId);
        if (cancelled) return;

        setChat(detail.chat);
        setLive(detail.live);
        prevBusyRef.current = detail.live.busy;

        let baseEvents = detail.events.filter((e) => e.t !== 'state');
        setEvents(baseEvents);
        setLoading(false);

        void loadClientContext(detail.chat.clientId);

        let cursor = 0;
        let matching = true;

        es = new EventSource(chatEventsUrl(chatId));
        es.onopen = () => {
          cursor = 0;
          matching = true;
          setStreamWarning(null);
        };

        es.onmessage = (msg) => {
          if (cancelled || !msg.data) return;
          let ev: ChatEvent;
          try {
            ev = JSON.parse(msg.data) as ChatEvent;
          } catch {
            return;
          }

          if (ev.t === 'state') {
            const wasBusy = prevBusyRef.current;
            prevBusyRef.current = ev.busy;
            setLive({ busy: ev.busy, running: ev.running });

            if (wasBusy && !ev.busy) {
              void api.getChat(chatId).then((fresh) => {
                if (!cancelled) setChat(fresh.chat);
              });
              void loadClientContext(detail.chat.clientId);
              void refreshUsage();
            }
            return;
          }

          if (
            matching &&
            cursor < baseEvents.length &&
            eventsEqual(baseEvents[cursor], ev)
          ) {
            cursor += 1;
            return;
          }

          matching = false;
          baseEvents = [...baseEvents, ev];
          setEvents(baseEvents);
        };

        es.onerror = () => {
          if (cancelled) return;
          if (es?.readyState === EventSource.CLOSED) {
            setStreamWarning('Connection closed. Reload if updates pause.');
          } else {
            setStreamWarning('Reconnecting to session stream…');
          }
        };
      } catch (err) {
        if (!cancelled) {
          setError(errorMessage(err));
          setLoading(false);
        }
      }
    }

    void init();

    return () => {
      cancelled = true;
      if (es) es.close();
    };
  }, [chatId, loadClientContext, refreshUsage]);

  useEffect(() => {
    const el = streamRef.current;
    if (!el || !nearBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [events]);

  const turns = useMemo(() => groupEventsIntoTurns(events), [events]);

  const linkedJob = useMemo(() => {
    if (!chat?.jobId) return null;
    return jobs.find((j) => j.id === chat.jobId) ?? null;
  }, [chat?.jobId, jobs]);

  const starterTopic =
    linkedJob?.title || chat?.title || chat?.clientId || 'this client';
  const starterPrompts = useMemo(
    () => buildStarterPrompts(chat?.kind ?? 'general', starterTopic),
    [chat?.kind, starterTopic],
  );

  async function handleSend() {
    const text = draft.trim();
    if (!chatId || !text || live.busy || sending) return;
    setSending(true);
    setError(null);
    try {
      await api.sendMessage(chatId, text);
      setDraft('');
      setLive((prev) => ({ ...prev, busy: true }));
      prevBusyRef.current = true;
      nearBottomRef.current = true;
      void refreshUsage();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void handleSend();
    }
  }

  async function handleModelChange(model: ChatModel) {
    if (!chatId || !chat || chat.model === model) return;
    setActionBusy(true);
    setError(null);
    try {
      const updated = await api.patchChat(chatId, { model });
      setChat(updated);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setActionBusy(false);
    }
  }

  async function handleTogglePlan() {
    if (!chatId || !chat) return;
    setActionBusy(true);
    setError(null);
    try {
      const updated = await api.setChatPlan(chatId, !chat.plan);
      setChat(updated);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setActionBusy(false);
    }
  }

  async function handleApprovePlan() {
    if (!chatId || !chat) return;
    setActionBusy(true);
    setError(null);
    try {
      await api.approvePlan(chatId);
      const fresh = await api.getChat(chatId);
      setChat(fresh.chat);
      setLive(fresh.live);
      prevBusyRef.current = fresh.live.busy;
      void refreshUsage();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setActionBusy(false);
    }
  }

  async function handleStop() {
    if (!chatId) return;
    setActionBusy(true);
    setError(null);
    try {
      await api.stopChat(chatId);
      void refreshUsage();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setActionBusy(false);
    }
  }

  async function handleWrapUp() {
    if (!chatId || !chat) return;
    setActionBusy(true);
    setError(null);
    try {
      await api.wrapChat(chatId);
      const fresh = await api.getChat(chatId);
      setChat(fresh.chat);
      setLive(fresh.live);
      setEvents(fresh.events.filter((e) => e.t !== 'state'));
      void refreshUsage();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setActionBusy(false);
    }
  }

  async function handleContinueFresh() {
    if (!chat) return;
    setActionBusy(true);
    setError(null);
    try {
      const created = await api.createChatFromCheckpoint(
        chat.clientId,
        chat.id,
      );
      navigate(`/chats/${encodeURIComponent(created.id)}`);
    } catch (err) {
      setError(errorMessage(err));
      setActionBusy(false);
    }
  }

  if (loading && !chat) {
    return (
      <AppShell>
        <main className="workspace-page">
          <div className="panel muted">Loading chat…</div>
        </main>
      </AppShell>
    );
  }

  if (!chat) {
    return (
      <AppShell>
        <main className="workspace-page stack-md">
          {error && <div className="error-banner">{error}</div>}
          <div className="panel stack-md">
            <p className="muted">Chat session not found.</p>
            <div>
              <Link to="/" className="btn">
                Back to Today
              </Link>
            </div>
          </div>
        </main>
      </AppShell>
    );
  }

  const idEnc = encodeURIComponent(chat.clientId);
  const hasVisibleMessages = turns.length > 0;

  return (
    <ClientWorkspaceShell clientId={chat.clientId} activeTab="chats">
      <div className="chat-workspace panel">
        {/* Chat session bar */}
        <header className="chat-session-bar">
          <div className="chat-session-title-group">
            <div className="row">
              {live.busy && (
                <span
                  className="live-pulse"
                  title="Working now"
                  aria-label="Working now"
                />
              )}
              <h2 className="section-heading">
                {chat.title || `${formatChatKind(chat.kind)} session`}
              </h2>
              <span className="tag">{formatChatKind(chat.kind)}</span>
              {linkedJob && (
                <Link
                  to={`/clients/${idEnc}/jobs/${encodeURIComponent(linkedJob.id)}`}
                  className="tag"
                >
                  {linkedJob.title}
                </Link>
              )}
            </div>

            <div className="row small muted">
              <Link to={`/clients/${idEnc}/chats`}>All chats</Link>
              {clientChats.length > 1 && (
                <select
                  aria-label="Switch chat session"
                  className="select select-sm chat-switcher"
                  value={chat.id}
                  onChange={(e) =>
                    navigate(`/chats/${encodeURIComponent(e.target.value)}`)
                  }
                >
                  {clientChats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title || `${formatChatKind(c.kind)} session`}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="chat-session-actions">
            <button
              type="button"
              className="btn btn-sm"
              disabled={
                actionBusy ||
                live.busy ||
                (chat.turns === 0 && !hasVisibleMessages)
              }
              onClick={() => void handleWrapUp()}
              title="Save a recap and close this session now"
            >
              Wrap up
            </button>

            <button
              type="button"
              className="btn btn-sm"
              disabled={actionBusy}
              onClick={() => void handleContinueFresh()}
            >
              Continue in a fresh chat
            </button>
          </div>
        </header>

        {chat.recap && (
          <div className="chat-recap-bar">
            <div className="row-between">
              <span className="small muted tabular">
                Recap saved{' '}
                {chat.recapAt ? formatDateTime(chat.recapAt) : 'for next session'}
              </span>
              <button
                type="button"
                className="text-btn small"
                onClick={() => setShowRecapText((v) => !v)}
              >
                {showRecapText ? 'Hide recap' : 'View recap'}
              </button>
            </div>
            {showRecapText && (
              <p className="chat-recap-text measure">{chat.recap}</p>
            )}
          </div>
        )}

        {/* Message stream */}
        <div
          ref={streamRef}
          className="chat-stream"
          onScroll={(e) => {
            const el = e.currentTarget;
            nearBottomRef.current =
              el.scrollHeight - el.scrollTop - el.clientHeight < 120;
          }}
        >
          {error && <div className="error-banner">{error}</div>}
          {streamWarning && (
            <div className="warning-banner">{streamWarning}</div>
          )}

          {!hasVisibleMessages ? (
            <div className="chat-empty-state">
              <p className="muted">
                Start this {formatChatKind(chat.kind).toLowerCase()} session
                with a prompt below, or pick a starter:
              </p>
              <div className="starter-prompts">
                {starterPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="starter-prompt-btn"
                    onClick={() => {
                      setDraft(prompt);
                      textareaRef.current?.focus();
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            turns.map((turn, turnIdx) => {
              const isLastTurn = turnIdx === turns.length - 1;
              const isExpanded = Boolean(expandedTurns[turn.id]);
              const blockedCount = turn.steps.filter(
                (s) => s.t === 'denied',
              ).length;
              const stepCount = turn.steps.length;

              return (
                <div key={turn.id} className="chat-turn">
                  {turn.user && (
                    <div className="chat-user-row">
                      <div className="chat-msg chat-user-bubble" tabIndex={0}>
                        <div className="chat-markdown">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {turn.user.text}
                          </ReactMarkdown>
                        </div>
                        <span className="msg-hover-time tabular">
                          {formatTime(turn.user.at)}
                        </span>
                      </div>
                    </div>
                  )}

                  {stepCount > 0 && (
                    <div className="chat-activity-block">
                      <button
                        type="button"
                        className="chat-activity-toggle"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedTurns((prev) => ({
                            ...prev,
                            [turn.id]: !prev[turn.id],
                          }))
                        }
                      >
                        <span>
                          {isLastTurn && live.busy && turn.assistants.length === 0
                            ? `Working through ${stepCount} ${
                                stepCount === 1 ? 'step' : 'steps'
                              }`
                            : `Worked through ${stepCount} ${
                                stepCount === 1 ? 'step' : 'steps'
                              }`}
                          {blockedCount > 0
                            ? ` (${blockedCount} blocked)`
                            : ''}
                        </span>
                        <span className="small muted">
                          {isExpanded ? 'Hide' : 'Details'}
                        </span>
                      </button>

                      {isExpanded && (
                        <ul className="chat-activity-list">
                          {turn.steps.map((step, sIdx) => {
                            const formatted = formatFriendlyToolStep(step);
                            return (
                              <li
                                key={sIdx}
                                className={`chat-activity-item${
                                  formatted.blocked ? ' blocked' : ''
                                }`}
                              >
                                <span>{formatted.label}</span>
                                <span className="chat-step-time tabular">
                                  {formatTime(step.at)}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}

                  {turn.assistants.map((a, aIdx) => (
                    <div
                      key={aIdx}
                      className="chat-msg chat-assistant-msg"
                      tabIndex={0}
                    >
                      <div className="chat-markdown measure">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {a.text}
                        </ReactMarkdown>
                      </div>
                      <span className="msg-hover-time tabular">
                        {formatTime(a.at)}
                      </span>
                    </div>
                  ))}

                  {turn.systems.map((sys, sysIdx) => (
                    <div key={sysIdx} className="chat-system-note">
                      {formatSystemNote(sys.text)}
                    </div>
                  ))}

                  {turn.errors.map((errEv, errIdx) => (
                    <div key={errIdx} className="chat-turn-error">
                      <strong>Turn stopped:</strong> {errEv.text}. Send your
                      message again, or choose Continue in a fresh chat.
                    </div>
                  ))}
                </div>
              );
            })
          )}
        </div>

        {/* Composer */}
        <footer className="chat-composer">
          <div className="chat-composer-controls">
            <div
              className="segmented-control"
              role="group"
              aria-label="Model"
            >
              {(['sonnet', 'opus'] as ChatModel[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`seg-btn${chat.model === m ? ' active' : ''}`}
                  disabled={actionBusy}
                  onClick={() => void handleModelChange(m)}
                >
                  {m === 'sonnet' ? 'Sonnet' : 'Opus'}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`btn btn-sm${chat.plan ? ' btn-primary' : ''}`}
              disabled={actionBusy}
              onClick={() => void handleTogglePlan()}
            >
              {chat.plan ? 'Plan on' : 'Plan'}
            </button>

            {chat.plan && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={actionBusy || live.busy}
                onClick={() => void handleApprovePlan()}
              >
                Approve plan
              </button>
            )}

            {live.busy && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={actionBusy}
                onClick={() => void handleStop()}
              >
                Stop
              </button>
            )}
          </div>

          <div className="chat-composer-row">
            <textarea
              ref={textareaRef}
              className="textarea chat-textarea"
              rows={2}
              placeholder={
                live.busy
                  ? 'Claude is working…'
                  : 'Message Claude (Enter to send, Shift+Enter for newline)'
              }
              value={draft}
              disabled={live.busy || sending}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={live.busy || sending || !draft.trim()}
              onClick={() => void handleSend()}
            >
              {sending ? 'Sending…' : 'Send'}
            </button>
          </div>
        </footer>
      </div>
    </ClientWorkspaceShell>
  );
}
