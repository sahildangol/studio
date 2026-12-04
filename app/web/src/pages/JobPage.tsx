import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api, errorMessage, jobFileUrl } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { TimelineStrip, isWaitingStage } from '../components/TimelineStrip';
import {
  capitalizeWord,
  formatBytes,
  formatChatKind,
  formatDateTime,
  formatJobStage,
  formatShortDate,
  isVideoPath,
  reelsForMinutes,
} from '../format';
import { paths } from '../paths';
import {
  type Chat,
  type ChatKind,
  type ClientDocMeta,
  type EngineRun,
  type EngineRunDetail,
  type EngineStep,
  type Job,
  type JobMediaResponse,
  type JobStatus,
} from '../types';
import './JobPage.css';

type JobTab = 'pipeline' | 'footage' | 'preview' | 'docs';

const JOB_TABS: Array<{ id: JobTab; label: string }> = [
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'footage', label: 'Footage' },
  { id: 'preview', label: 'Preview' },
  { id: 'docs', label: 'Docs' },
];

interface PipelineAction {
  key: string;
  label: string;
  optional?: boolean;
  kind: 'engine' | 'claude-edit';
  step?: EngineStep;
  draft?: boolean;
}

const PIPELINE_ACTIONS: PipelineAction[] = [
  { key: 'new', label: 'Set up job', kind: 'engine', step: 'new' },
  { key: 'prep', label: 'Prepare footage', kind: 'engine', step: 'prep' },
  {
    key: 'tighten',
    label: 'Trim pauses',
    optional: true,
    kind: 'engine',
    step: 'tighten',
  },
  { key: 'edit-claude', label: 'Edit with Claude', kind: 'claude-edit' },
  { key: 'mix', label: 'Mix audio', kind: 'engine', step: 'mix' },
  {
    key: 'render-draft',
    label: 'Render draft',
    kind: 'engine',
    step: 'render',
    draft: true,
  },
  {
    key: 'render-final',
    label: 'Render final',
    kind: 'engine',
    step: 'render',
    draft: false,
  },
  { key: 'clean', label: 'Clean up', kind: 'engine', step: 'clean' },
];

function findLatestRunForAction(
  runs: EngineRun[],
  action: PipelineAction,
): EngineRun | null {
  if (action.kind !== 'engine' || !action.step) return null;
  for (let i = runs.length - 1; i >= 0; i -= 1) {
    const r = runs[i];
    if (r.step !== action.step) continue;
    if (action.step === 'render' && r.draft !== undefined) {
      if (Boolean(r.draft) === Boolean(action.draft)) return r;
      continue;
    }
    return r;
  }
  return null;
}

export function JobPage() {
  const { jobId = '' } = useParams<{ jobId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clientId, detail, refreshClient, refreshNav } = useClientWorkspace();

  const [job, setJob] = useState<Job | null>(null);
  const [media, setMedia] = useState<JobMediaResponse | null>(null);
  const [linkedDocs, setLinkedDocs] = useState<ClientDocMeta[]>([]);
  const [jobChats, setJobChats] = useState<Chat[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Editable details
  const [titleDraft, setTitleDraft] = useState('');
  const [minutesDraft, setMinutesDraft] = useState('0');
  const [revisionsDraft, setRevisionsDraft] = useState('0');
  const [priorityDraft, setPriorityDraft] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingDetails, setSavingDetails] = useState(false);

  // Upload state
  const [uploadingName, setUploadingName] = useState<string | null>(null);
  const generalFileRef = useRef<HTMLInputElement | null>(null);
  const talkingHeadRef = useRef<HTMLInputElement | null>(null);
  const scriptFileRef = useRef<HTMLInputElement | null>(null);
  const briefFileRef = useRef<HTMLInputElement | null>(null);

  // Engine run + log viewer
  const [startingStep, setStartingStep] = useState<string | null>(null);
  const [openLogRunId, setOpenLogRunId] = useState<string | null>(null);
  const [runLog, setRunLog] = useState<EngineRunDetail | null>(null);
  const [selectedVideoName, setSelectedVideoName] = useState<string>('');
  const [startingChat, setStartingChat] = useState<ChatKind | null>(null);

  const syncDetailsDrafts = useCallback((j: Job) => {
    setTitleDraft(j.title);
    setMinutesDraft(String(j.minutes ?? 0));
    setRevisionsDraft(String(j.revisions ?? 0));
    setPriorityDraft(Boolean(j.priority));
    setNotesDraft(j.notes ?? '');
  }, []);

  const refreshMedia = useCallback(async () => {
    if (!clientId || !jobId) return;
    const m = await api.getJobMedia(clientId, jobId);
    setMedia(m);
    if (m.running && !openLogRunId) {
      setOpenLogRunId(m.running.id);
    }
    return m;
  }, [clientId, jobId, openLogRunId]);

  const loadAll = useCallback(async () => {
    if (!clientId || !jobId) return;
    setLoading(true);
    try {
      const [jobsList, mediaRes, docsRes, chatsRes] = await Promise.all([
        api.listJobs(clientId),
        api.getJobMedia(clientId, jobId).catch(() => null),
        api.getClientDocs(clientId).catch(() => null),
        api.listChats(clientId).catch(() => [] as Chat[]),
      ]);
      const found = jobsList.find((j) => j.id === jobId) ?? null;
      setJob(found);
      if (found) syncDetailsDrafts(found);
      setMedia(mediaRes);
      if (mediaRes?.running) {
        setOpenLogRunId(mediaRes.running.id);
      }

      if (docsRes) {
        const all = [...docsRes.research, ...docsRes.scripts];
        const linked = all.filter((d) => d.jobId === jobId);
        // Include any paths listed directly on job.research / job.scripts if not already in docs
        const seen = new Set(linked.map((d) => d.path));
        for (const path of [
          ...(found?.research ?? []),
          ...(found?.scripts ?? []),
        ]) {
          if (!seen.has(path)) {
            linked.push({ path, title: path, jobId });
          }
        }
        setLinkedDocs(linked);
      }
      setJobChats(chatsRes.filter((c) => c.jobId === jobId));
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [clientId, jobId, syncDetailsDrafts]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const activeRunId = media?.running?.id ?? null;

  // Poll running engine run every 2 s (and load selected log when opened)
  useEffect(() => {
    if (!clientId || !jobId) return;
    const targetRunId = activeRunId || openLogRunId;
    if (!targetRunId) return;

    let cancelled = false;
    async function fetchRun() {
      try {
        const detailRun = await api.getJobRun(clientId, jobId, targetRunId!);
        if (cancelled) return;
        setRunLog(detailRun);
        if (activeRunId && detailRun.endedAt) {
          const freshMedia = await api.getJobMedia(clientId, jobId);
          if (!cancelled) setMedia(freshMedia);
        }
      } catch {
        // ignore transient poll error
      }
    }

    void fetchRun();
    if (!activeRunId) return;

    const timer = window.setInterval(() => {
      void fetchRun();
    }, 2000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [clientId, jobId, activeRunId, openLogRunId]);

  const outputVideos = useMemo(() => {
    const files = (media?.output ?? []).filter((f) => isVideoPath(f.name));
    return [...files].sort((a, b) => {
      if (a.name === 'final.mp4') return -1;
      if (b.name === 'final.mp4') return 1;
      return a.name.localeCompare(b.name);
    });
  }, [media?.output]);

  useEffect(() => {
    if (outputVideos.length === 0) {
      setSelectedVideoName('');
      return;
    }
    if (
      !selectedVideoName ||
      !outputVideos.some((v) => v.name === selectedVideoName)
    ) {
      setSelectedVideoName(outputVideos[0].name);
    }
  }, [outputVideos, selectedVideoName]);

  async function patchStatus(status: JobStatus) {
    if (!clientId || !job) return;
    setError(null);
    setNotice(null);
    try {
      const updated = await api.patchJob(clientId, job.id, { status });
      setJob(updated);
      syncDetailsDrafts(updated);
      await Promise.all([refreshClient(), refreshNav()]);
      setNotice(`Stage updated to ${formatJobStage(status)}.`);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function handleSaveDetails(e: FormEvent) {
    e.preventDefault();
    if (!clientId || !job) return;
    setSavingDetails(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.patchJob(clientId, job.id, {
        title: titleDraft.trim() || job.title,
        minutes: Math.max(0, Number(minutesDraft) || 0),
        revisions: Math.max(0, Math.round(Number(revisionsDraft) || 0)),
        priority: priorityDraft,
        notes: notesDraft,
      });
      setJob(updated);
      syncDetailsDrafts(updated);
      await Promise.all([refreshClient(), refreshNav()]);
      setNotice('Job details saved.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingDetails(false);
    }
  }

  async function handleUploadInputFile(file: File, targetName?: string) {
    if (!clientId || !jobId) return;
    const name = targetName || file.name;
    setUploadingName(name);
    setError(null);
    setNotice(null);
    try {
      const res = await api.uploadJobInput(clientId, jobId, name, file);
      await refreshMedia();
      setNotice(`Uploaded ${res.name} to input/.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploadingName(null);
    }
  }

  async function handleStartChat(kind: ChatKind) {
    if (!clientId || !job) return;
    setStartingChat(kind);
    setError(null);
    try {
      const created = await api.createChat(clientId, {
        kind,
        jobId: job.id,
        title: job.title,
      });
      await refreshNav();
      navigate(paths.chat(clientId, created.id));
    } catch (err) {
      setError(errorMessage(err));
      setStartingChat(null);
    }
  }

  async function handleRunStep(action: PipelineAction) {
    if (!clientId || !job) return;
    if (action.kind === 'claude-edit') {
      const existing = jobChats.find((c) => c.kind === 'edit');
      if (existing) {
        navigate(paths.chat(clientId, existing.id));
        return;
      }
      await handleStartChat('edit');
      return;
    }

    if (!action.step) return;
    setStartingStep(action.key);
    setError(null);
    setNotice(null);
    try {
      const run = await api.runJobEngine(clientId, job.id, {
        step: action.step,
        ...(action.draft !== undefined ? { draft: action.draft } : {}),
      });
      setOpenLogRunId(run.id);
      await refreshMedia();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setStartingStep(null);
    }
  }

  if (loading && !job) {
    return (
      <p className="muted" role="status">
        Loading job…
      </p>
    );
  }

  if (!job) {
    return (
      <div className="stack-md">
        {error && <div className="error-banner">{error}</div>}
        <div className="empty">
          <p>Job not found.</p>
          <Link to={paths.jobs(clientId)} className="btn">
            Back to jobs
          </Link>
        </div>
      </div>
    );
  }

  const rawTab = searchParams.get('tab');
  const activeTab: JobTab =
    rawTab === 'footage' || rawTab === 'preview' || rawTab === 'docs'
      ? rawTab
      : 'pipeline';

  const revCount = Number(revisionsDraft) || 0;
  const minCount = Number(minutesDraft) || 0;
  const reelCount = reelsForMinutes(minCount);
  const savedMinutes = job.minutes ?? 0;
  const savedReels = reelsForMinutes(savedMinutes);
  const savedRevisions = job.revisions ?? 0;
  const clientPrimary = detail?.tokens?.colors?.primary;

  return (
    <div className="stack-lg">
      <header className="stack-md">
        <div className="job-header-top">
          <div className="stack-xs">
            <h1 className="page-title">{job.title}</h1>
            <div className="job-meta small tabular">
              {job.priority && <span className="tag tag-amber">Priority</span>}
              {job.deliveredAt && (
                <span className="tag tag-green">
                  Delivered {formatShortDate(job.deliveredAt)}
                </span>
              )}
              <span className="muted">
                {savedMinutes} min ({savedReels}{' '}
                {savedReels === 1 ? 'reel' : 'reels'})
              </span>
              <span className="muted">
                Revisions: {savedRevisions} of 2 included
              </span>
            </div>
          </div>
        </div>

        <div className="sheet job-strip">
          <TimelineStrip
            size="full"
            status={job.status}
            color={clientPrimary}
            onStageSelect={(stage) => void patchStatus(stage)}
            waiting={isWaitingStage(job.status)}
          />
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="success-banner" role="status">
          {notice}
        </div>
      )}

      <nav className="subtabs" aria-label="Job sections">
        {JOB_TABS.map((t) => (
          <Link
            key={t.id}
            to={paths.job(clientId, job.id, t.id)}
            className="subtab"
            aria-current={activeTab === t.id ? 'page' : undefined}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {activeTab === 'pipeline' && (
        <div className="job-pipeline">
          <section className="sheet stack-md">
            <h2 className="section-heading">Details</h2>
            <form onSubmit={handleSaveDetails} className="stack-md">
              <div className="field">
                <label className="label" htmlFor="job-title-input">
                  Title
                </label>
                <input
                  id="job-title-input"
                  type="text"
                  className="input"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div className="field">
                  <div className="row-between">
                    <label className="label" htmlFor="job-minutes-input">
                      Length (minutes)
                    </label>
                    <span className="small muted tabular">
                      {reelCount} {reelCount === 1 ? 'reel' : 'reels'}
                    </span>
                  </div>
                  <input
                    id="job-minutes-input"
                    type="number"
                    min={0}
                    step={0.1}
                    className="input tabular"
                    value={minutesDraft}
                    onChange={(e) => setMinutesDraft(e.target.value)}
                  />
                  <p className="small muted job-hint">
                    Up to 90 s = 1 reel, up to 3 min = 2 reels
                  </p>
                </div>

                <div className="field">
                  <div className="row-between">
                    <label className="label" htmlFor="job-rev-input">
                      Revisions
                    </label>
                    <span className="small muted tabular">
                      {revCount} of 2 included
                    </span>
                  </div>
                  <div className="job-rev-row">
                    <input
                      id="job-rev-input"
                      type="number"
                      min={0}
                      step={1}
                      className="input tabular"
                      value={revisionsDraft}
                      onChange={(e) => setRevisionsDraft(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn"
                      aria-label="Add one revision"
                      onClick={() =>
                        setRevisionsDraft(String(Math.max(0, revCount + 1)))
                      }
                    >
                      +1
                    </button>
                  </div>
                </div>
              </div>

              <label className="job-checkbox small" htmlFor="job-priority-input">
                <input
                  id="job-priority-input"
                  type="checkbox"
                  checked={priorityDraft}
                  onChange={(e) => setPriorityDraft(e.target.checked)}
                />
                <span>Priority turnaround</span>
              </label>

              <div className="field">
                <label className="label" htmlFor="job-notes-input">
                  Notes
                </label>
                <textarea
                  id="job-notes-input"
                  rows={3}
                  className="textarea"
                  placeholder="Shot notes, client feedback, delivery reminders…"
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                />
              </div>

              <div className="row-between">
                <span className="small muted tabular">
                  {job.deliveredAt
                    ? `Delivered ${formatDateTime(job.deliveredAt)}`
                    : `Created ${formatShortDate(job.createdAt)}`}
                </span>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingDetails}
                >
                  {savingDetails ? 'Saving…' : 'Save details'}
                </button>
              </div>
            </form>
          </section>

          <section className="stack-md">
            <div className="section-bar">
              <div className="stack-xs">
                <h2 className="section-heading">Engine steps</h2>
                <p className="small muted">
                  Run steps in order, or open Edit with Claude for composition
                  and sound effects.
                </p>
              </div>
              {media?.running && (
                <div className="row small">
                  <span className="job-step-running">
                    <span
                      className="tally tally-red tally-live"
                      aria-hidden="true"
                    />
                    <span>Running {media.running.step}…</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      setOpenLogRunId((cur) =>
                        cur === media.running!.id ? null : media.running!.id,
                      )
                    }
                  >
                    {openLogRunId === media.running.id ? 'Hide log' : 'Show log'}
                  </button>
                </div>
              )}
            </div>

            <ol className="ruled-list sheet-flush">
              {PIPELINE_ACTIONS.map((action, idx) => {
                const runs = media?.runs ?? [];
                const lastRun = findLatestRunForAction(runs, action);
                const activeRunning = media?.running;
                const isThisRunning =
                  action.kind === 'engine' &&
                  activeRunning != null &&
                  activeRunning.step === action.step &&
                  (action.step !== 'render' ||
                    activeRunning.draft === undefined ||
                    Boolean(activeRunning.draft) === Boolean(action.draft));

                const logRunId =
                  isThisRunning && activeRunning
                    ? activeRunning.id
                    : (lastRun?.id ?? null);

                const existingEditChat =
                  action.kind === 'claude-edit'
                    ? jobChats.find((c) => c.kind === 'edit')
                    : null;

                return (
                  <li key={action.key} className="ruled-row job-step-row">
                    <div className="job-step-left">
                      <span className="job-step-num muted tabular">
                        {idx + 1}
                      </span>
                      <span className="job-step-name">{action.label}</span>
                      {action.optional && (
                        <span className="small muted">Optional</span>
                      )}
                      {existingEditChat && (
                        <span className="small muted">Existing session</span>
                      )}
                    </div>

                    <div className="job-step-right tabular">
                      {action.kind === 'engine' && (
                        <>
                          {isThisRunning ? (
                            <span className="job-step-running">
                              <span
                                className="tally tally-red tally-live"
                                aria-hidden="true"
                              />
                              <span>Running…</span>
                            </span>
                          ) : lastRun ? (
                            <span
                              className={`tag ${
                                lastRun.ok ? 'tag-green' : 'tag-red'
                              }`}
                            >
                              {lastRun.ok ? 'Done' : 'Failed'}
                            </span>
                          ) : (
                            <span className="small muted">Never</span>
                          )}

                          {lastRun && !isThisRunning && (
                            <span className="small muted">
                              {formatDateTime(
                                lastRun.endedAt || lastRun.startedAt,
                              )}
                            </span>
                          )}
                        </>
                      )}

                      <button
                        type="button"
                        className={`btn btn-sm${
                          action.kind === 'claude-edit' ? ' btn-primary' : ''
                        }`}
                        disabled={
                          action.kind === 'engine'
                            ? Boolean(media?.running) || startingStep !== null
                            : startingChat !== null
                        }
                        aria-label={
                          action.kind === 'engine'
                            ? `Run ${action.label}`
                            : existingEditChat
                              ? 'Open chat: Edit with Claude'
                              : 'Start chat: Edit with Claude'
                        }
                        onClick={() => void handleRunStep(action)}
                      >
                        {action.kind === 'claude-edit'
                          ? startingChat === 'edit'
                            ? 'Opening…'
                            : existingEditChat
                              ? 'Open chat'
                              : 'Start chat'
                          : startingStep === action.key
                            ? 'Starting…'
                            : 'Run'}
                      </button>

                      {action.kind === 'engine' && logRunId && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          aria-expanded={openLogRunId === logRunId}
                          onClick={() =>
                            setOpenLogRunId((cur) =>
                              cur === logRunId ? null : logRunId,
                            )
                          }
                        >
                          {openLogRunId === logRunId ? 'Hide log' : 'Show log'}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            {openLogRunId && (
              <div className="sheet job-log-box stack-sm">
                <div className="row-between small">
                  <strong>
                    Run log (
                    {runLog?.step || media?.running?.step || openLogRunId})
                  </strong>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setOpenLogRunId(null)}
                  >
                    Close log
                  </button>
                </div>
                <pre className="log-viewer">
                  {runLog?.id === openLogRunId
                    ? runLog.text || '(waiting for output…)'
                    : 'Loading log…'}
                </pre>
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'footage' && (
        <section className="stack-md">
          <div className="section-bar">
            <h2 className="section-heading">Footage</h2>
            <span className="small muted tabular">
              {media?.input?.length ?? 0} in input/
            </span>
          </div>

          <div className="sheet stack-md">
            <div className="job-upload-slots">
              <label htmlFor="job-upload-talking-head" className="sr-only">
                Upload talking_head.mp4
              </label>
              <input
                id="job-upload-talking-head"
                ref={talkingHeadRef}
                type="file"
                accept="video/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadInputFile(file, 'talking_head.mp4');
                  e.target.value = '';
                }}
              />
              <label htmlFor="job-upload-script" className="sr-only">
                Upload script.md
              </label>
              <input
                id="job-upload-script"
                ref={scriptFileRef}
                type="file"
                accept=".md,.txt,text/markdown,text/plain"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadInputFile(file, 'script.md');
                  e.target.value = '';
                }}
              />
              <label htmlFor="job-upload-brief" className="sr-only">
                Upload brief.md
              </label>
              <input
                id="job-upload-brief"
                ref={briefFileRef}
                type="file"
                accept=".md,.txt,text/markdown,text/plain"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadInputFile(file, 'brief.md');
                  e.target.value = '';
                }}
              />
              <label htmlFor="job-upload-general" className="sr-only">
                Upload footage file
              </label>
              <input
                id="job-upload-general"
                ref={generalFileRef}
                type="file"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUploadInputFile(file);
                  e.target.value = '';
                }}
              />

              <button
                type="button"
                className="btn btn-sm"
                disabled={uploadingName !== null}
                onClick={() => talkingHeadRef.current?.click()}
              >
                Upload talking_head.mp4
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={uploadingName !== null}
                onClick={() => scriptFileRef.current?.click()}
              >
                Upload script.md
              </button>
              <button
                type="button"
                className="btn btn-sm"
                disabled={uploadingName !== null}
                onClick={() => briefFileRef.current?.click()}
              >
                Upload brief.md
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={uploadingName !== null}
                onClick={() => generalFileRef.current?.click()}
              >
                {uploadingName ? `Uploading ${uploadingName}…` : 'Upload footage'}
              </button>
            </div>
          </div>

          {!media ? (
            <p className="muted" role="status">
              Loading input files…
            </p>
          ) : media.input.length === 0 ? (
            <div className="empty">
              <p>
                No files uploaded to input/ yet. Upload talking head video,
                script.md, or brief.md.
              </p>
            </div>
          ) : (
            <ul className="ruled-list sheet-flush">
              {media.input.map((file) => (
                <li key={file.name}>
                  <a
                    href={jobFileUrl(clientId, job.id, `input/${file.name}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="ruled-row job-file-row"
                  >
                    <span className="job-file-name">{file.name}</span>
                    <span className="small muted tabular">
                      {formatBytes(file.size)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {activeTab === 'preview' && (
        <section className="stack-md">
          <div className="section-bar">
            <h2 className="section-heading">Preview</h2>
            {outputVideos.length > 1 && (
              <div className="segmented" role="group" aria-label="Output video">
                {outputVideos.map((v) => (
                  <button
                    key={v.name}
                    type="button"
                    aria-pressed={selectedVideoName === v.name}
                    onClick={() => setSelectedVideoName(v.name)}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {outputVideos.length === 0 && !media?.sheet ? (
            <div className="empty">
              <p>
                No rendered output or contact sheet yet. Render a draft or final
                video in the Pipeline tab.
              </p>
            </div>
          ) : (
            <div className="grid-2">
              <div className="sheet stack-sm">
                <h3 className="subsection-heading">Video</h3>
                {selectedVideoName ? (
                  <>
                    <video
                      key={selectedVideoName}
                      className="job-video-player"
                      width={1080}
                      height={1920}
                      controls
                      preload="metadata"
                      src={jobFileUrl(
                        clientId,
                        job.id,
                        `output/${selectedVideoName}`,
                      )}
                    />
                    <div className="row-between small muted">
                      <span>output/{selectedVideoName}</span>
                      <a
                        href={jobFileUrl(
                          clientId,
                          job.id,
                          `output/${selectedVideoName}`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open video file
                      </a>
                    </div>
                  </>
                ) : (
                  <p className="muted">No rendered video yet.</p>
                )}
              </div>

              <div className="sheet stack-sm">
                <h3 className="subsection-heading">Contact sheet</h3>
                {media?.sheet ? (
                  <>
                    <a
                      href={jobFileUrl(clientId, job.id, 'work/sheet.jpg')}
                      target="_blank"
                      rel="noreferrer"
                      className="job-sheet-link"
                    >
                      <img
                        src={jobFileUrl(clientId, job.id, 'work/sheet.jpg')}
                        alt={`Contact sheet for ${job.title}`}
                        width={1280}
                        height={720}
                        className="job-sheet-img"
                      />
                    </a>
                    <div className="small muted">work/sheet.jpg</div>
                  </>
                ) : (
                  <p className="muted">
                    No contact sheet yet (created during Prepare footage).
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {activeTab === 'docs' && (
        <div className="grid-2">
          <section className="sheet stack-md">
            <div className="section-bar">
              <h2 className="section-heading">Research and scripts</h2>
              <Link to={paths.docs(clientId)} className="small">
                All documents
              </Link>
            </div>

            {linkedDocs.length === 0 ? (
              <p className="muted">No documents linked to this job yet.</p>
            ) : (
              <ul className="ruled-list">
                {linkedDocs.map((doc) => (
                  <li key={doc.path}>
                    <Link
                      to={`${paths.docs(clientId)}?path=${encodeURIComponent(doc.path)}`}
                      className="ruled-row job-doc-row"
                    >
                      <span className="job-doc-main">
                        <span className="job-doc-title">{doc.title}</span>
                        <span className="small muted truncate">{doc.path}</span>
                      </span>
                      {doc.status && <span className="tag">{doc.status}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="sheet stack-md">
            <div className="section-bar">
              <h2 className="section-heading">Chats for this job</h2>
              <div className="row">
                {(['research', 'script', 'edit'] as ChatKind[]).map((kind) => (
                  <button
                    key={kind}
                    type="button"
                    className="btn btn-sm"
                    disabled={startingChat !== null}
                    onClick={() => void handleStartChat(kind)}
                  >
                    {startingChat === kind
                      ? 'Opening…'
                      : `Start ${formatChatKind(kind).toLowerCase()}`}
                  </button>
                ))}
              </div>
            </div>

            {jobChats.length === 0 ? (
              <p className="muted">
                Start a Research, Script, or Edit chat for this video.
              </p>
            ) : (
              <ul className="ruled-list">
                {jobChats.map((c) => (
                  <li key={c.id}>
                    <Link
                      to={paths.chat(clientId, c.id)}
                      className="ruled-row job-chat-row"
                    >
                      <span className="row job-chat-main">
                        {c.busy && (
                          <span
                            className="tally tally-red tally-live"
                            title="Working now"
                            aria-label="Working now"
                          />
                        )}
                        <span className="tag">{formatChatKind(c.kind)}</span>
                        <span className="job-chat-title truncate">
                          {c.title || `${formatChatKind(c.kind)} chat`}
                        </span>
                        <span className="small muted">
                          {capitalizeWord(c.model)}
                        </span>
                      </span>
                      <span className="small muted tabular">
                        {formatDateTime(c.updatedAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
