import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage, jobFileUrl } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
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
import {
  JOB_STATUSES,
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
  const navigate = useNavigate();
  const { clientId, refreshClient } = useClientWorkspace();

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
        const detail = await api.getJobRun(clientId, jobId, targetRunId!);
        if (cancelled) return;
        setRunLog(detail);
        if (activeRunId && detail.endedAt) {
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
      await refreshClient();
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
      await refreshClient();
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

  async function handleRunStep(action: PipelineAction) {
    if (!clientId || !job) return;
    if (action.kind === 'claude-edit') {
      const existing = jobChats.find((c) => c.kind === 'edit');
      if (existing) {
        navigate(`/chats/${encodeURIComponent(existing.id)}`);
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
      navigate(`/chats/${encodeURIComponent(created.id)}`);
    } catch (err) {
      setError(errorMessage(err));
      setStartingChat(null);
    }
  }

  if (loading && !job) {
    return <div className="panel muted">Loading job…</div>;
  }

  if (!job) {
    return (
      <div className="stack-md">
        {error && <div className="error-banner">{error}</div>}
        <div className="panel stack-md">
          <p className="muted">Job not found.</p>
          <div>
            <Link
              to={`/clients/${encodeURIComponent(clientId)}/jobs`}
              className="btn"
            >
              Back to jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const idEnc = encodeURIComponent(clientId);
  const currentStageIdx = JOB_STATUSES.indexOf(job.status);
  const revCount = Number(revisionsDraft) || 0;
  const minCount = Number(minutesDraft) || 0;
  const reelCount = reelsForMinutes(minCount);

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <div className="small muted">
            <Link to={`/clients/${idEnc}/jobs`}>Jobs</Link> / {job.id}
          </div>
          <h2 className="job-page-title">{job.title}</h2>
        </div>

        <div className="row">
          {job.priority && <span className="tag tag-priority">Priority</span>}
          {job.deliveredAt && (
            <span className="tag tag-green tabular">
              Delivered {formatShortDate(job.deliveredAt)}
            </span>
          )}
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {notice && <div className="success-banner">{notice}</div>}

      {/* Stage stepper */}
      <section className="panel stack-sm">
        <div className="row-between">
          <h3 className="subsection-heading">Stage</h3>
          <span className="small muted">
            {formatJobStage(job.status)}
          </span>
        </div>
        <ol className="stage-stepper" aria-label="Job stages">
          {JOB_STATUSES.map((st, idx) => {
            const isCurrent = st === job.status;
            const isPast = currentStageIdx >= 0 && idx < currentStageIdx;
            return (
              <li key={st} className="stage-step-item">
                <button
                  type="button"
                  className={`stage-step-btn${isCurrent ? ' current' : ''}${
                    isPast ? ' done' : ''
                  }${st === 'delivered' && isCurrent ? ' delivered' : ''}`}
                  onClick={() => void patchStatus(st)}
                >
                  <span className="stage-step-num tabular">{idx + 1}</span>
                  <span>{formatJobStage(st)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Details + Footage */}
      <div className="overview-grid">
        <section className="panel stack-md">
          <h3 className="subsection-heading">Details</h3>
          <form onSubmit={handleSaveDetails} className="stack-md">
            <div>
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

            <div className="form-grid-2">
              <div>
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
                <div className="small muted" style={{ marginTop: '4px' }}>
                  Up to 90 s = 1 reel, up to 3 min = 2 reels
                </div>
              </div>

              <div>
                <div className="row-between">
                  <label className="label" htmlFor="job-rev-input">
                    Revisions
                  </label>
                  <span className="small muted tabular">
                    {revCount} of 2 included
                  </span>
                </div>
                <div className="row" style={{ flexWrap: 'nowrap', gap: '6px' }}>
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
                    onClick={() =>
                      setRevisionsDraft(String(Math.max(0, revCount + 1)))
                    }
                  >
                    +1
                  </button>
                </div>
              </div>
            </div>

            <label className="row small" style={{ gap: '8px' }}>
              <input
                type="checkbox"
                checked={priorityDraft}
                onChange={(e) => setPriorityDraft(e.target.checked)}
              />
              <span>Priority turnaround</span>
            </label>

            <div>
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

        {/* Footage */}
        <section className="panel stack-md">
          <div className="section-bar">
            <h3 className="subsection-heading">Footage</h3>
            <span className="small muted tabular">
              {media?.input?.length ?? 0} in input/
            </span>
          </div>

          <div className="upload-slots">
            <input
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
            <input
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
            <input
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
            <input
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

          {!media ? (
            <div className="muted">Loading input files…</div>
          ) : media.input.length === 0 ? (
            <p className="muted">
              No files uploaded to input/ yet. Upload talking head video,
              script.md, or brief.md.
            </p>
          ) : (
            <div className="ruled-list">
              {media.input.map((file) => (
                <div key={file.name} className="file-row">
                  <a
                    href={jobFileUrl(clientId, job.id, `input/${file.name}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="file-row-name"
                  >
                    {file.name}
                  </a>
                  <span className="small muted tabular">
                    {formatBytes(file.size)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Engine pipeline */}
      <section className="panel stack-md">
        <div className="section-bar">
          <div>
            <h3 className="subsection-heading">Engine</h3>
            <p className="small muted">
              Run mechanical steps in order, or open Edit with Claude for
              composition and SFX.
            </p>
          </div>
          {media?.running && (
            <div className="row small">
              <span className="live-pulse" aria-hidden="true" />
              <strong>Running {media.running.step}</strong>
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

        <div className="ruled-list">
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

            let statusLabel = 'never';
            let statusClass = 'tag';
            if (isThisRunning) {
              statusLabel = 'working now';
              statusClass = 'tag tag-live';
            } else if (lastRun) {
              if (lastRun.ok) {
                statusLabel = 'done';
                statusClass = 'tag tag-green';
              } else {
                statusLabel = 'failed';
                statusClass = 'tag tag-red';
              }
            }

            const existingEditChat =
              action.kind === 'claude-edit'
                ? jobChats.find((c) => c.kind === 'edit')
                : null;

            return (
              <div key={action.key} className="engine-step-row">
                <div className="engine-step-left">
                  <span className="engine-step-index tabular">{idx + 1}</span>
                  <button
                    type="button"
                    className={`btn btn-sm${
                      action.kind === 'claude-edit' ? ' btn-primary' : ''
                    }`}
                    disabled={
                      action.kind === 'engine' &&
                      (Boolean(media?.running) || startingStep !== null)
                    }
                    onClick={() => void handleRunStep(action)}
                  >
                    {action.label}
                  </button>
                  {action.optional && (
                    <span className="small muted">optional</span>
                  )}
                  {existingEditChat && (
                    <span className="small muted">existing session</span>
                  )}
                </div>

                <div className="engine-step-right tabular">
                  {action.kind === 'engine' && (
                    <>
                      <span className={statusClass}>
                        {isThisRunning && (
                          <span className="live-pulse" aria-hidden="true" />
                        )}
                        {statusLabel}
                      </span>
                      {lastRun && (
                        <>
                          <span className="small muted">
                            {formatDateTime(lastRun.endedAt || lastRun.startedAt)}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() =>
                              setOpenLogRunId((cur) =>
                                cur === lastRun.id ? null : lastRun.id,
                              )
                            }
                          >
                            {openLogRunId === lastRun.id
                              ? 'Hide log'
                              : 'Show log'}
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {openLogRunId && (
          <div className="engine-log-box stack-sm">
            <div className="row-between small">
              <strong>
                Run log ({runLog?.step || media?.running?.step || openLogRunId})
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

      {/* Preview: Video + Contact sheet */}
      <section className="panel stack-md">
        <div className="section-bar">
          <h3 className="subsection-heading">Preview</h3>
          {outputVideos.length > 1 && (
            <div className="row">
              {outputVideos.map((v) => (
                <button
                  key={v.name}
                  type="button"
                  className={`btn btn-sm${
                    selectedVideoName === v.name ? ' btn-primary' : ''
                  }`}
                  onClick={() => setSelectedVideoName(v.name)}
                >
                  {v.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {outputVideos.length === 0 && !media?.sheet ? (
          <p className="muted">
            No rendered output or contact sheet yet. Render a draft or final
            video in the Engine panel above.
          </p>
        ) : (
          <div className="preview-grid">
            <div className="stack-sm">
              {selectedVideoName ? (
                <>
                  <video
                    key={selectedVideoName}
                    className="job-video-player"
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
                <div className="muted">No output MP4 rendered yet.</div>
              )}
            </div>

            <div className="stack-sm">
              {media?.sheet ? (
                <>
                  <a
                    href={jobFileUrl(clientId, job.id, 'work/sheet.jpg')}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-sheet-link"
                  >
                    <img
                      src={jobFileUrl(clientId, job.id, 'work/sheet.jpg')}
                      alt={`Contact sheet for ${job.title}`}
                      className="contact-sheet-img"
                    />
                  </a>
                  <div className="small muted">work/sheet.jpg</div>
                </>
              ) : (
                <div className="muted">
                  No contact sheet yet (created during Prepare footage).
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Linked Research/Scripts + Job Chats */}
      <div className="overview-grid">
        <section className="panel stack-md">
          <div className="section-bar">
            <h3 className="subsection-heading">Research and scripts</h3>
            <Link to={`/clients/${idEnc}/docs`} className="small">
              All documents
            </Link>
          </div>

          {linkedDocs.length === 0 ? (
            <p className="muted">No documents linked to this job yet.</p>
          ) : (
            <div className="ruled-list">
              {linkedDocs.map((doc) => (
                <Link
                  key={doc.path}
                  to={`/clients/${idEnc}/docs?path=${encodeURIComponent(doc.path)}`}
                  className="file-row"
                >
                  <div>
                    <div style={{ fontWeight: 500 }}>{doc.title}</div>
                    <div className="small muted">{doc.path}</div>
                  </div>
                  {doc.status && <span className="tag">{doc.status}</span>}
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="panel stack-md">
          <div className="section-bar">
            <h3 className="subsection-heading">Chats for this job</h3>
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
            <div className="ruled-list">
              {jobChats.map((c) => (
                <Link
                  key={c.id}
                  to={`/chats/${encodeURIComponent(c.id)}`}
                  className="file-row"
                >
                  <div className="row">
                    {c.busy && <span className="live-pulse" />}
                    <span className="tag">{formatChatKind(c.kind)}</span>
                    <strong>
                      {c.title || `${formatChatKind(c.kind)} chat`}
                    </strong>
                    <span className="small muted">
                      {capitalizeWord(c.model)}
                    </span>
                  </div>
                  <span className="small muted tabular">
                    {formatDateTime(c.updatedAt)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
