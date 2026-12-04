import { Link } from 'react-router-dom';
import {
  computeNextStep,
  formatJobStage,
  formatPaymentOption,
  formatPlanLabel,
  formatRs,
} from '../format';
import type { BillingRecord, ClientDetail } from '../types';

export function ClientSlate({
  detail,
  billing,
}: {
  detail: ClientDetail;
  billing: BillingRecord | null;
}) {
  const { client, completeness, status } = detail;
  const idEnc = encodeURIComponent(client.id);

  const reelsUsed = status?.reelsUsed ?? 0;
  const reelsCap = status?.reelsCap ?? 0;
  const reelsLeft =
    status?.reelsLeft ?? (reelsCap > 0 ? reelsCap - reelsUsed : 0);
  const videosUsed = status?.videosUsed;

  const reelsPct =
    reelsCap > 0 ? Math.min(100, Math.round((reelsUsed / reelsCap) * 100)) : 0;
  const completenessPct = Math.min(
    100,
    Math.max(0, Math.round(completeness?.pct ?? 0)),
  );
  const requiredMissing = (completeness?.missing ?? []).filter(
    (m) => m.source !== 'studio',
  );
  const nextStep = computeNextStep(detail);
  const openJobs = status?.openJobs ?? [];

  const paymentOptionName =
    billing?.paymentOption ||
    status?.paymentOption ||
    formatPaymentOption(client.plan?.payment);
  const payments =
    billing?.payments && billing.payments.length > 0
      ? billing.payments
      : (status?.payments?.items ?? []);

  return (
    <aside className="client-slate" aria-label="Client checkpoint slate">
      <div className="slate-bars" aria-hidden="true" />

      <div className="slate-body">
        <div className="slate-block">
          <div className="slate-label">Plan</div>
          <div className="slate-row-main">
            <span>{formatPlanLabel(client.plan)}</span>
            <span className="tabular">
              {client.plan?.price != null ? formatRs(client.plan.price) : '—'}
            </span>
          </div>
          {(client.plan?.reels != null || paymentOptionName) && (
            <div className="slate-submeta tabular">
              {client.plan?.reels != null && (
                <span>{client.plan.reels} reels/mo</span>
              )}
              {paymentOptionName && <span>{paymentOptionName}</span>}
            </div>
          )}
        </div>

        <div className="slate-block">
          <div className="slate-label">
            <span>Usage</span>
            <span className="tabular">{status?.month}</span>
          </div>

          <div className="slate-meter">
            <div className="slate-meter-head tabular">
              <span>
                Reels used {reelsUsed} of {reelsCap}
              </span>
              <span>
                {reelsLeft < 0
                  ? `${Math.abs(reelsLeft)} over`
                  : `${reelsLeft} left`}
              </span>
            </div>
            <div className="slate-bar-track">
              <div
                className={`slate-bar-fill${
                  reelsCap > 0 && reelsUsed > reelsCap ? ' over' : ''
                }`}
                style={{ width: `${reelsPct}%` }}
              />
            </div>
            {videosUsed != null && (
              <div className="slate-meter-sub tabular">
                {videosUsed} {videosUsed === 1 ? 'video' : 'videos'} this month
              </div>
            )}
          </div>
        </div>

        <div className="slate-block">
          <div className="slate-label">
            <span>Payments</span>
            <span className="tabular">
              {formatRs(status?.payments?.paid ?? 0)} paid
            </span>
          </div>
          {paymentOptionName && (
            <div className="slate-submeta">{paymentOptionName}</div>
          )}
          {payments.length > 0 ? (
            <div className="slate-list">
              {payments.map((p, idx) => (
                <div key={`${p.label}-${idx}`} className="slate-list-row">
                  <span className="slate-list-title">{p.label}</span>
                  <span className="slate-payment-right tabular">
                    <span>{formatRs(p.amount)}</span>
                    <span
                      className={`slate-pill ${
                        p.status === 'paid' ? 'paid' : 'due'
                      }`}
                    >
                      {p.status === 'paid' ? 'Paid' : 'Due'}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="slate-empty tabular">
              Pending {formatRs(status?.payments?.pending ?? 0)} of{' '}
              {formatRs(status?.payments?.total ?? 0)}
            </div>
          )}
        </div>

        <div className="slate-block">
          <div className="slate-label">
            <span>Open jobs</span>
            <span className="tabular">{openJobs.length}</span>
          </div>
          {openJobs.length > 0 ? (
            <div className="slate-list">
              {openJobs.map((job) => (
                <Link
                  key={job.id}
                  to={`/clients/${idEnc}/jobs/${encodeURIComponent(job.id)}`}
                  className="slate-job-link"
                >
                  <span className="slate-list-title">{job.title}</span>
                  <span className="slate-stage-tag">
                    {formatJobStage(job.status)}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="slate-empty">No open jobs</div>
          )}
        </div>

        <div className="slate-block">
          <div className="slate-label">Next step</div>
          <Link to={nextStep.to} className="slate-next-link">
            {nextStep.label}
          </Link>
        </div>

        <div className="slate-block">
          <div className="slate-label">
            <span>Profile completeness</span>
            <span className="tabular">{completenessPct}%</span>
          </div>
          <div className="slate-bar-track">
            <div
              className="slate-bar-fill"
              style={{ width: `${completenessPct}%` }}
            />
          </div>
          {requiredMissing.length > 0 ? (
            <Link to={`/clients/${idEnc}/intake`} className="slate-muted-link">
              {requiredMissing.length} required missing
            </Link>
          ) : (
            <div className="slate-empty">All required fields answered</div>
          )}
        </div>
      </div>
    </aside>
  );
}
