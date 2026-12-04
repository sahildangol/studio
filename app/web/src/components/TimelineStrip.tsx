import type { CSSProperties } from 'react';
import { formatJobStage, resolveClientColor } from '../format';
import { JOB_STATUSES, type JobStatus } from '../types';

/**
 * A job drawn as an NLE track: one segment per pipeline stage, past stages
 * filled with the client colour, a playhead on the current stage.
 *
 * size="full": labelled segments (job header); pass onStageSelect to make
 *   each segment a button (stage stepper).
 * size="track": thin unlabelled track for lists (Today, Jobs board).
 */
export function TimelineStrip({
  status,
  color,
  size = 'track',
  onStageSelect,
  disabled = false,
  waiting = false,
}: {
  status: JobStatus | string;
  color?: string | null;
  size?: 'full' | 'track';
  onStageSelect?: (stage: JobStatus) => void;
  disabled?: boolean;
  /** Current stage is waiting on the client (amber playhead). */
  waiting?: boolean;
}) {
  const idx = Math.max(0, JOB_STATUSES.indexOf(status as JobStatus));
  const delivered = status === 'delivered';
  const style = { '--strip': resolveClientColor(color) } as CSSProperties;
  const label = `Stage ${idx + 1} of ${JOB_STATUSES.length}: ${formatJobStage(status)}`;

  if (size === 'track') {
    return (
      <div className="strip strip-track" style={style} role="img" aria-label={label}>
        {JOB_STATUSES.map((s, i) => (
          <span
            key={s}
            className={`strip-seg${i < idx || delivered ? ' done' : ''}${
              i === idx && !delivered ? ' current' : ''
            }${i === idx && waiting ? ' waiting' : ''}`}
          />
        ))}
      </div>
    );
  }

  return (
    <ol className="strip strip-full" style={style} aria-label="Job stages">
      {JOB_STATUSES.map((s, i) => {
        const cls = `strip-seg${i < idx || delivered ? ' done' : ''}${
          i === idx && !delivered ? ' current' : ''
        }${i === idx && waiting ? ' waiting' : ''}`;
        const content = (
          <>
            <span className="strip-bar" aria-hidden="true" />
            <span className="strip-label">{formatJobStage(s)}</span>
          </>
        );
        return (
          <li key={s} className={cls} aria-current={i === idx ? 'step' : undefined}>
            {onStageSelect ? (
              <button
                type="button"
                className="strip-btn"
                disabled={disabled || i === idx}
                onClick={() => onStageSelect(s)}
                aria-label={`Move to ${formatJobStage(s)}`}
              >
                {content}
              </button>
            ) : (
              <span className="strip-btn">{content}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Stages where the job is waiting on the client. */
export function isWaitingStage(status: JobStatus | string): boolean {
  return status === 'client-approval';
}
