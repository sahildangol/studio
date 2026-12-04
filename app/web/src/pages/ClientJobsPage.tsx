import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { TimelineStrip, isWaitingStage } from '../components/TimelineStrip';
import { formatJobStage, formatShortDate, reelsForMinutes } from '../format';
import { paths } from '../paths';
import { JOB_STATUSES, type Job, type JobStatus } from '../types';
import './ClientJobsPage.css';

export function ClientJobsPage() {
  const { clientId, detail, refreshClient, refreshNav } = useClientWorkspace();
  const [searchParams] = useSearchParams();
  const titleInputRef = useRef<HTMLInputElement | null>(null);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState(false);
  const [creating, setCreating] = useState(false);
  const [dragOverStage, setDragOverStage] = useState<JobStatus | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const list = await api.listJobs(clientId);
      setJobs(list);
      setError(null);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [clientId]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      titleInputRef.current?.focus();
    }
  }, [searchParams]);

  async function handleCreateJob(e: FormEvent) {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!clientId || !trimmed) return;
    setCreating(true);
    setError(null);
    try {
      const created = await api.createJob(clientId, {
        title: trimmed,
        priority: newPriority,
      });
      setJobs((prev) => [created, ...prev]);
      setNewTitle('');
      setNewPriority(false);
      await Promise.all([refreshClient(), refreshNav()]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  async function handleMoveJob(jobId: string, status: JobStatus) {
    if (!clientId) return;
    setUpdatingId(jobId);
    setError(null);
    try {
      const updated = await api.patchJob(clientId, jobId, { status });
      setJobs((prev) => prev.map((j) => (j.id === jobId ? updated : j)));
      await Promise.all([refreshClient(), refreshNav()]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

  const clientPrimary = detail?.tokens?.colors?.primary;

  function renderJobList(colJobs: Job[]) {
    return (
      <ul className="ruled-list sheet-flush">
        {colJobs.map((job) => {
          const minutes = job.minutes || 0;
          const reels = reelsForMinutes(job.minutes);
          const stageSelectId = `jobs-stage-${job.id}`;
          return (
            <li
              key={job.id}
              className="ruled-row jobs-row"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', job.id);
              }}
            >
              <Link to={paths.job(clientId, job.id)} className="jobs-row-main">
                <span className="jobs-row-info">
                  <span className="jobs-row-title-wrap">
                    <span className="jobs-row-title truncate">{job.title}</span>
                    {job.priority && (
                      <span className="tag tag-amber">Priority</span>
                    )}
                    {job.deliveredAt && (
                      <span className="tag tag-green tabular">
                        {formatShortDate(job.deliveredAt)}
                      </span>
                    )}
                  </span>
                  <span className="jobs-row-meta small muted tabular">
                    <span>
                      {minutes} min ({reels} {reels === 1 ? 'reel' : 'reels'})
                    </span>
                    <span>{job.revisions || 0} of 2 rev</span>
                  </span>
                </span>
                <span className="jobs-row-track">
                  <TimelineStrip
                    size="track"
                    status={job.status}
                    color={clientPrimary}
                    waiting={isWaitingStage(job.status)}
                  />
                </span>
              </Link>

              <div>
                <label htmlFor={stageSelectId} className="sr-only">
                  Stage for {job.title}
                </label>
                <select
                  id={stageSelectId}
                  className="select select-sm jobs-stage-select"
                  aria-label={`Stage for ${job.title}`}
                  value={job.status}
                  disabled={updatingId === job.id}
                  onChange={(e) =>
                    void handleMoveJob(job.id, e.target.value as JobStatus)
                  }
                >
                  {JOB_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {formatJobStage(st)}
                    </option>
                  ))}
                </select>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <div className="stack-lg">
      <header className="page-header">
        <h1 className="page-title">Jobs</h1>

        <form onSubmit={handleCreateJob} className="jobs-create-form">
          <label htmlFor="jobs-new-title" className="sr-only">
            New job title
          </label>
          <input
            id="jobs-new-title"
            ref={titleInputRef}
            type="text"
            className="input input-sm jobs-title-input"
            placeholder="New job title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            disabled={creating}
          />
          <label className="jobs-priority-check small" htmlFor="jobs-new-priority">
            <input
              id="jobs-new-priority"
              type="checkbox"
              checked={newPriority}
              onChange={(e) => setNewPriority(e.target.checked)}
              disabled={creating}
            />
            <span>Priority</span>
          </label>
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={creating || !newTitle.trim()}
          >
            {creating ? 'Creating…' : 'Create job'}
          </button>
        </form>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="muted" role="status">
          Loading jobs…
        </p>
      ) : jobs.length === 0 ? (
        <div className="empty">
          <p>No jobs yet. Add the first one above.</p>
        </div>
      ) : (
        <div className="stack-md">
          {JOB_STATUSES.map((colStatus) => {
            const colJobs = jobs.filter((j) => j.status === colStatus);
            if (colJobs.length === 0) return null;

            const isOver = dragOverStage === colStatus;
            const dragProps = {
              onDragOver: (e: React.DragEvent) => {
                e.preventDefault();
                setDragOverStage(colStatus);
              },
              onDragLeave: (e: React.DragEvent) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setDragOverStage(null);
                }
              },
              onDrop: (e: React.DragEvent) => {
                e.preventDefault();
                setDragOverStage(null);
                const jobId = e.dataTransfer.getData('text/plain');
                if (jobId) {
                  void handleMoveJob(jobId, colStatus);
                }
              },
            };

            if (colStatus === 'delivered') {
              return (
                <details
                  key={colStatus}
                  className={`stack-sm jobs-group jobs-group-delivered${
                    isOver ? ' jobs-drag-over' : ''
                  }`}
                  {...dragProps}
                >
                  <summary className="jobs-group-head jobs-group-summary">
                    <span className="jobs-caret" aria-hidden="true" />
                    <span className="subsection-heading">
                      {formatJobStage(colStatus)}
                    </span>
                    <span className="small muted tabular">
                      {colJobs.length}
                    </span>
                  </summary>
                  {renderJobList(colJobs)}
                </details>
              );
            }

            return (
              <section
                key={colStatus}
                className={`stack-sm jobs-group${isOver ? ' jobs-drag-over' : ''}`}
                {...dragProps}
              >
                <div className="jobs-group-head">
                  <h2 className="subsection-heading">
                    {formatJobStage(colStatus)}
                  </h2>
                  <span className="small muted tabular">{colJobs.length}</span>
                </div>
                {renderJobList(colJobs)}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
