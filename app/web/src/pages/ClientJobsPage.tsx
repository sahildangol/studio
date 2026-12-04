import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { formatJobStage, formatShortDate, reelsForMinutes } from '../format';
import { JOB_STATUSES, type Job, type JobStatus } from '../types';

export function ClientJobsPage() {
  const { clientId, refreshClient } = useClientWorkspace();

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
      await refreshClient();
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
      await refreshClient();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  }

  const idEnc = encodeURIComponent(clientId);

  return (
    <div className="stack-lg">
      <div className="panel row-between">
        <div>
          <h2 className="section-heading">Jobs board</h2>
          <p className="small muted">
            Drag a job across stages or pick a stage. Open any job for footage,
            engine steps, and preview.
          </p>
        </div>

        <form onSubmit={handleCreateJob} className="row">
          <input
            type="text"
            className="input input-sm"
            style={{ width: '240px' }}
            placeholder="New video title"
            aria-label="New video job title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            disabled={creating}
          />
          <label className="row small" style={{ gap: '6px' }}>
            <input
              type="checkbox"
              checked={newPriority}
              onChange={(e) => setNewPriority(e.target.checked)}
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
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div className="panel muted">Loading jobs…</div>
      ) : (
        <div className="jobs-board">
          {JOB_STATUSES.map((colStatus) => {
            const colJobs = jobs.filter((j) => j.status === colStatus);
            return (
              <div
                key={colStatus}
                className={`job-column${
                  dragOverStage === colStatus ? ' drag-over' : ''
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverStage(colStatus);
                }}
                onDragLeave={() => setDragOverStage(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStage(null);
                  const jobId = e.dataTransfer.getData('text/plain');
                  if (jobId) {
                    void handleMoveJob(jobId, colStatus);
                  }
                }}
              >
                <div className="job-column-head">
                  <span>{formatJobStage(colStatus)}</span>
                  <span className="tabular muted">{colJobs.length}</span>
                </div>

                {colJobs.length === 0 ? (
                  <div className="job-column-empty">None</div>
                ) : (
                  <div className="job-column-items">
                    {colJobs.map((job) => (
                      <article
                        key={job.id}
                        className="job-item"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', job.id);
                        }}
                      >
                        <div className="job-item-top">
                          <Link
                            to={`/clients/${idEnc}/jobs/${encodeURIComponent(job.id)}`}
                            className="job-item-title"
                          >
                            {job.title}
                          </Link>
                          {job.priority && (
                            <span className="tag tag-priority">Priority</span>
                          )}
                        </div>

                        <div className="job-item-meta tabular">
                          <span>
                            {job.minutes || 0} min ({reelsForMinutes(job.minutes)}{' '}
                            {reelsForMinutes(job.minutes) === 1
                              ? 'reel'
                              : 'reels'}
                            )
                          </span>
                          <span>{job.revisions || 0} of 2 rev</span>
                          {job.deliveredAt && (
                            <span className="tag tag-green">
                              {formatShortDate(job.deliveredAt)}
                            </span>
                          )}
                        </div>

                        <select
                          className="select select-sm"
                          aria-label={`Stage for ${job.title}`}
                          value={job.status}
                          disabled={updatingId === job.id}
                          onChange={(e) =>
                            void handleMoveJob(
                              job.id,
                              e.target.value as JobStatus,
                            )
                          }
                        >
                          {JOB_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {formatJobStage(st)}
                            </option>
                          ))}
                        </select>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
