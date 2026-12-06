import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage, startBrandExtractChat } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import { TimelineStrip, isWaitingStage } from '../components/TimelineStrip';
import { DeleteClientSection } from '../components/DeleteClientSection';
import {
  capitalizeWord,
  currentMonth,
  customPlanPrice,
  topPackageReels,
  formatAnswerSummary,
  formatClientStage,
  formatJobStage,
  formatPaymentOption,
  formatPlanLabel,
  formatRs,
  todayIsoDate,
} from '../format';
import { paths } from '../paths';
import {
  CLIENT_STAGES,
  PAYMENT_OPTIONS,
  PLAN_TIERS,
  PLAN_TRACKS,
  type BillingRecord,
  type ClientPlan,
  type ClientStage,
  type PaymentOption,
  type PlanTier,
  type PlanTrack,
  type PricingConfig,
} from '../types';
import './ClientOverviewPage.css';

export function ClientOverviewPage() {
  const navigate = useNavigate();
  const {
    clientId,
    detail,
    billing,
    setDetail,
    setBilling,
    refreshClient,
    refreshBilling,
    refreshNav,
  } = useClientWorkspace();

  const [pricing, setPricing] = useState<PricingConfig | null>(null);
  const [billingMonth, setBillingMonth] = useState<string>(currentMonth());
  const [monthInitialized, setMonthInitialized] = useState(false);

  const [planTrack, setPlanTrack] = useState<PlanTrack | ''>('');
  const [planTier, setPlanTier] = useState<PlanTier | ''>('');
  const [planPayment, setPlanPayment] = useState<PaymentOption>('half');
  const [planReels, setPlanReels] = useState<string>('');
  const [planPrice, setPlanPrice] = useState<string>('');
  const [notesDraft, setNotesDraft] = useState<string>('');

  const [savingStage, setSavingStage] = useState(false);
  const [savingPlan, setSavingPlan] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [savingBilling, setSavingBilling] = useState(false);
  const [launchingExtract, setLaunchingExtract] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    api
      .getPricing()
      .then(setPricing)
      .catch(() => null);
  }, []);

  useEffect(() => {
    if (!detail) return;
    const plan = detail.client.plan;
    setPlanTrack(plan?.track ?? '');
    setPlanTier(plan?.tier ?? '');
    setPlanPayment(plan?.payment === 'full' ? 'full' : 'half');
    setPlanReels(plan?.reels != null ? String(plan.reels) : '');
    setPlanPrice(plan?.price != null ? String(plan.price) : '');
    setNotesDraft(detail.client.notes ?? '');

    if (!monthInitialized && detail.status?.month) {
      setBillingMonth(detail.status.month);
      setMonthInitialized(true);
    }
  }, [detail, monthInitialized]);

  useEffect(() => {
    if (!monthInitialized || !clientId) return;
    let cancelled = false;
    api
      .getBilling(clientId, billingMonth)
      .then((b) => {
        if (!cancelled) setBilling(b);
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, [billingMonth, monthInitialized, clientId, setBilling]);

  if (!detail) return null;

  const { client, intake, intakeResolved, completeness, status } = detail;
  const answers = intakeResolved ?? intake?.answers ?? {};
  const pct = Math.min(100, Math.max(0, Math.round(completeness?.pct ?? 0)));

  const visibleMissing = (completeness?.missing ?? []).filter(
    (m) => m.source !== 'studio',
  );
  const askMissing = visibleMissing.filter(
    (m) => !m.source || m.source === 'ask',
  );
  const findMissing = visibleMissing.filter((m) => m.source === 'find');

  const reelsUsed = status?.reelsUsed ?? 0;
  const reelsCap = status?.reelsCap ?? 0;
  const reelsLeft =
    status?.reelsLeft ?? (reelsCap > 0 ? reelsCap - reelsUsed : 0);
  const reelsPct =
    reelsCap > 0 ? Math.min(100, Math.round((reelsUsed / reelsCap) * 100)) : 0;
  const videosUsed = status?.videosUsed;
  const openJobs = status?.openJobs ?? [];

  function applyPresetPreview(track: PlanTrack | '', tier: PlanTier | '') {
    setPlanTrack(track);
    setPlanTier(tier);
    if (!pricing || !track || !tier) return;
    if (tier === 'single') {
      setPlanReels('1');
      setPlanPrice(String(pricing.single[track]));
    } else if (tier !== 'custom' && pricing.packages?.[tier]) {
      const pkg = pricing.packages[tier];
      setPlanReels(String(pkg.reels));
      setPlanPrice(String(pkg[track]));
    } else if (tier === 'custom') {
      // Custom = more reels than the biggest package, at the tiered custom rate (pricing.json custom).
      const reels = Math.max(Number(planReels) || 0, topPackageReels(pricing) + 1);
      setPlanReels(String(reels));
      setPlanPrice(String(customPlanPrice(pricing, track, reels)));
    }
  }

  async function handleStageChange(stage: ClientStage) {
    setSavingStage(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.patchClient(clientId, { stage });
      setDetail(updated);
      await refreshClient();
      setNotice(`Stage updated to ${formatClientStage(stage)}.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingStage(false);
    }
  }

  async function handleSavePlan(e: FormEvent) {
    e.preventDefault();
    if (!planTrack || !planTier) {
      setError('Select both plan track and tier.');
      return;
    }
    setSavingPlan(true);
    setError(null);
    setNotice(null);
    try {
      const planPatch: ClientPlan = {
        track: planTrack,
        tier: planTier,
        payment: planPayment,
      };
      if (planTier === 'custom') {
        planPatch.reels = Number(planReels) || 0;
        planPatch.price = Number(planPrice) || 0;
      }
      const updated = await api.patchClient(clientId, { plan: planPatch });
      setDetail(updated);
      await refreshClient();
      await refreshBilling(billingMonth);
      setNotice('Plan saved.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingPlan(false);
    }
  }

  async function handleSaveNotes(e: FormEvent) {
    e.preventDefault();
    setSavingNotes(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await api.patchClient(clientId, { notes: notesDraft });
      setDetail(updated);
      setNotice('Notes saved.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleLetClaudeFind() {
    if (!clientId || launchingExtract) return;
    setLaunchingExtract(true);
    setError(null);
    try {
      const chat = await startBrandExtractChat(clientId);
      await refreshNav();
      navigate(paths.chat(clientId, chat.id));
    } catch (err) {
      setError(errorMessage(err));
      setLaunchingExtract(false);
    }
  }

  async function persistBilling(nextBilling: BillingRecord) {
    setSavingBilling(true);
    setError(null);
    setNotice(null);
    try {
      const saved = await api.putBilling(clientId, billingMonth, nextBilling);
      setBilling(saved);
      await refreshClient();
      setNotice(`Saved billing for ${billingMonth}.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingBilling(false);
    }
  }

  function togglePaymentStatus(index: number) {
    if (!billing) return;
    const nextPayments = billing.payments.map((p, i) => {
      if (i !== index) return p;
      const nextStatus: 'paid' | 'pending' =
        p.status === 'paid' ? 'pending' : 'paid';
      return {
        ...p,
        status: nextStatus,
        paidAt: nextStatus === 'paid' ? p.paidAt || todayIsoDate() : null,
      };
    });
    const nextBilling: BillingRecord = { ...billing, payments: nextPayments };
    setBilling(nextBilling);
    void persistBilling(nextBilling);
  }

  function updatePaymentField(
    index: number,
    patch: { paidAt?: string | null; method?: string },
  ) {
    if (!billing) return;
    const nextPayments = billing.payments.map((p, i) =>
      i === index ? { ...p, ...patch } : p,
    );
    setBilling({ ...billing, payments: nextPayments });
  }

  const profileRows: Array<{ label: string; value: string }> = [
    {
      label: 'What they do',
      value:
        formatAnswerSummary(answers.what_they_do) ||
        formatAnswerSummary(answers.industry) ||
        client.industry ||
        '',
    },
    {
      label: 'Audience',
      value: [
        formatAnswerSummary(answers.audience_who),
        formatAnswerSummary(answers.audience_level),
        formatAnswerSummary(answers.audience_region),
      ]
        .filter(Boolean)
        .join(', '),
    },
    {
      label: 'Language',
      value: [
        formatAnswerSummary(answers.language) || client.language,
        formatAnswerSummary(answers.caption_language)
          ? `Captions: ${formatAnswerSummary(answers.caption_language)}`
          : '',
        formatAnswerSummary(answers.address_form)
          ? `Address: ${formatAnswerSummary(answers.address_form)}`
          : '',
      ]
        .filter(Boolean)
        .join(' / '),
    },
    {
      label: 'Tone',
      value: [
        formatAnswerSummary(answers.tone),
        formatAnswerSummary(answers.personality_words),
        formatAnswerSummary(answers.humour)
          ? `Humour: ${formatAnswerSummary(answers.humour)}`
          : '',
      ]
        .filter(Boolean)
        .join(' / '),
    },
    {
      label: 'Call to action',
      value: [
        formatAnswerSummary(answers.cta),
        formatAnswerSummary(answers.cta_details),
      ]
        .filter(Boolean)
        .join(': '),
    },
    {
      label: 'Compliance',
      value: [
        formatAnswerSummary(answers.compliance),
        formatAnswerSummary(answers.disclaimer_text),
        formatAnswerSummary(answers.claims_signoff),
      ]
        .filter(Boolean)
        .join(' / '),
    },
    {
      label: 'Off-limits',
      value: [
        formatAnswerSummary(answers.topics_off),
        formatAnswerSummary(answers.words_avoid)
          ? `Avoid words: ${formatAnswerSummary(answers.words_avoid)}`
          : '',
      ]
        .filter(Boolean)
        .join(' / '),
    },
  ];

  const billingPaymentLabel =
    billing?.paymentOption || formatPaymentOption(client.plan?.payment);

  return (
    <div className="stack-lg">
      <h1 className="page-title">Overview</h1>

      {error && <div className="error-banner">{error}</div>}
      {notice && <div className="success-banner">{notice}</div>}

      <div className="grid-2 overview-columns">
        {/* Left column: Who they are + Notes */}
        <div className="stack-lg">
          <section className="sheet stack-md">
            <div className="section-bar">
              <h2 className="section-heading">Who they are</h2>
              <Link to={paths.intake(client.id)} className="btn btn-sm">
                Edit intake answers
              </Link>
            </div>

            <dl className="kv">
              {profileRows.map((row) => (
                <Fragment key={row.label}>
                  <dt>{row.label}</dt>
                  <dd className={row.value ? '' : 'muted'}>
                    {row.value || 'Not answered yet'}
                  </dd>
                </Fragment>
              ))}
            </dl>
          </section>

          <section className="sheet stack-md tone-amber">
            <h2 className="section-heading">Notes</h2>
            <form onSubmit={handleSaveNotes} className="stack-md">
              <div className="field">
                <label htmlFor="overview-notes" className="sr-only">
                  Client notes
                </label>
                <textarea
                  id="overview-notes"
                  className="textarea"
                  rows={8}
                  placeholder="Client context, contract notes, scheduling reminders…"
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                />
              </div>
              <div className="row-between">
                <span className="small muted">
                  {client.driveFolder ? 'Drive folder linked' : ''}
                </span>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingNotes}
                >
                  {savingNotes ? 'Saving…' : 'Save notes'}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right column: Profile completeness + Plan/usage & Stage */}
        <div className="stack-lg">
          <section className="sheet stack-md tone-teal">
            <div className="section-bar">
              <h2 className="section-heading">Profile completeness</h2>
              <span className="tabular">
                <strong>{pct}%</strong>
              </span>
            </div>

            <div className="meter">
              <div className="meter-fill" style={{ width: `${pct}%` }} />
            </div>

            {visibleMissing.length === 0 ? (
              <p className="muted">All recommended intake fields are filled.</p>
            ) : (
              <div className="stack-md">
                <p className="small muted tabular">
                  {visibleMissing.length} recommended{" "}
                  {visibleMissing.length === 1 ? 'field' : 'fields'} missing
                </p>

                {askMissing.length > 0 && (
                  <div className="overview-missing-group stack-sm">
                    <div className="row-between">
                      <h3 className="subsection-heading">You fill in</h3>
                      <span className="small muted tabular">
                        {askMissing.length}
                      </span>
                    </div>
                    <ul className="ruled-list">
                      {askMissing.map((m) => (
                        <li key={m.id}>
                          <Link
                            to={`${paths.intake(client.id)}?section=${encodeURIComponent(m.section)}&field=${encodeURIComponent(m.id)}`}
                            className="ruled-row overview-missing-row"
                          >
                            <span>{m.label}</span>
                            <span className="small muted">
                              {capitalizeWord(m.section)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {findMissing.length > 0 && (
                  <div className="overview-missing-group stack-sm">
                    <div className="row-between">
                      <div className="row">
                        <h3 className="subsection-heading">
                          Claude finds these
                        </h3>
                        <span className="small muted tabular">
                          {findMissing.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={launchingExtract}
                        onClick={() => void handleLetClaudeFind()}
                      >
                        {launchingExtract
                          ? 'Starting Claude…'
                          : 'Let Claude find these'}
                      </button>
                    </div>
                    <ul className="ruled-list">
                      {findMissing.map((m) => (
                        <li key={m.id}>
                          <Link
                            to={`${paths.intake(client.id)}?section=${encodeURIComponent(m.section)}&field=${encodeURIComponent(m.id)}`}
                            className="ruled-row overview-missing-row"
                          >
                            <span>{m.label}</span>
                            <span className="small muted">
                              {capitalizeWord(m.section)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="sheet stack-md tone-violet">
            <h2 className="section-heading">Stage and plan</h2>

            <div className="overview-usage stack-sm">
              <div className="row-between">
                <strong>{formatPlanLabel(client.plan)}</strong>
                <span className="tabular">
                  {client.plan?.price != null
                    ? formatRs(client.plan.price)
                    : '—'}
                </span>
              </div>
              <div className="row-between small tabular">
                <span>
                  Reels used {reelsUsed} of {reelsCap}
                </span>
                <span className="muted">
                  {reelsCap > 0
                    ? reelsLeft < 0
                      ? `${Math.abs(reelsLeft)} over`
                      : `${reelsLeft} left`
                    : 'No cap set'}
                </span>
              </div>
              <div className="meter">
                <div
                  className={`meter-fill${reelsCap > 0 && reelsUsed > reelsCap ? ' over' : ''}`}
                  style={{ width: `${reelsPct}%` }}
                />
              </div>
              {videosUsed != null && (
                <div className="small muted tabular">
                  {videosUsed} {videosUsed === 1 ? 'video' : 'videos'} this
                  month
                </div>
              )}
            </div>

            <div className="field overview-stage-field">
              <label className="label" htmlFor="overview-stage">
                Client stage
              </label>
              <select
                id="overview-stage"
                className="select"
                value={client.stage}
                disabled={savingStage}
                onChange={(e) =>
                  void handleStageChange(e.target.value as ClientStage)
                }
              >
                {CLIENT_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {formatClientStage(st)}
                  </option>
                ))}
              </select>
            </div>

            <form onSubmit={handleSavePlan} className="stack-md">
              <div className="form-grid-2">
                <div className="field">
                  <label className="label" htmlFor="overview-track">
                    Track
                  </label>
                  <select
                    id="overview-track"
                    className="select"
                    value={planTrack}
                    onChange={(e) =>
                      applyPresetPreview(
                        e.target.value as PlanTrack | '',
                        planTier,
                      )
                    }
                  >
                    <option value="">Select…</option>
                    {PLAN_TRACKS.map((t) => (
                      <option key={t} value={t}>
                        {t === 'edit' ? 'Pro Edit' : 'Full Service'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="label" htmlFor="overview-tier">
                    Tier
                  </label>
                  <select
                    id="overview-tier"
                    className="select"
                    value={planTier}
                    onChange={(e) =>
                      applyPresetPreview(
                        planTrack,
                        e.target.value as PlanTier | '',
                      )
                    }
                  >
                    <option value="">Select…</option>
                    {PLAN_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {capitalizeWord(tier)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field">
                <label className="label" htmlFor="overview-payment">
                  Payment option
                </label>
                <select
                  id="overview-payment"
                  className="select"
                  value={planPayment}
                  onChange={(e) =>
                    setPlanPayment(e.target.value as PaymentOption)
                  }
                >
                  {PAYMENT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {pricing?.payment?.[opt]?.label ||
                        formatPaymentOption(opt)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label className="label" htmlFor="overview-reels">
                    Reels per month
                  </label>
                  <input
                    id="overview-reels"
                    type="number"
                    min={1}
                    step={1}
                    className="input tabular"
                    value={planReels}
                    disabled={planTier !== 'custom'}
                    onChange={(e) => setPlanReels(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label className="label" htmlFor="overview-price">
                    Price (Rs)
                  </label>
                  <input
                    id="overview-price"
                    type="number"
                    min={0}
                    step={100}
                    className="input tabular"
                    value={planPrice}
                    disabled={planTier !== 'custom'}
                    onChange={(e) => setPlanPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="row-between">
                <span className="small muted">
                  {planTier === 'custom'
                    ? 'Custom tier reels and price are saved directly.'
                    : 'Preset tiers pull reels and price from pricing.'}
                </span>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingPlan || !planTrack || !planTier}
                >
                  {savingPlan ? 'Saving…' : 'Save plan'}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* Open jobs (replaces removed Slate) */}
      <section className="sheet stack-md">
        <div className="section-bar">
          <div className="row">
            <h2 className="section-heading">Open jobs</h2>
            <span className="small muted tabular">{openJobs.length}</span>
          </div>
          <Link to={paths.jobs(client.id)} className="btn btn-sm">
            All jobs
          </Link>
        </div>

        {openJobs.length === 0 ? (
          <p className="muted">No open jobs.</p>
        ) : (
          <ul className="ruled-list">
            {openJobs.map((job) => (
              <li key={job.id}>
                <Link
                  to={paths.job(client.id, job.id)}
                  className="ruled-row overview-job-row"
                >
                  <span className="overview-job-title truncate">
                    {job.title}
                  </span>
                  <TimelineStrip
                    size="track"
                    status={job.status}
                    color={detail.tokens?.colors?.primary}
                    waiting={isWaitingStage(job.status)}
                  />
                  <span
                    className={`overview-job-stage small${
                      isWaitingStage(job.status)
                        ? ' overview-job-waiting'
                        : ' muted'
                    }`}
                  >
                    {formatJobStage(job.status)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Full-width Payments */}
      <section className="sheet stack-md tone-green">
        <div className="section-bar">
          <div>
            <h2 className="section-heading">Payments</h2>
            {billing && (
              <div className="small muted tabular">
                {billing.package || 'Monthly plan'} ({formatRs(billing.price)})
                {billingPaymentLabel ? `, ${billingPaymentLabel}` : ''}
              </div>
            )}
          </div>

          <div className="row">
            <label htmlFor="overview-billing-month" className="sr-only">
              Billing month
            </label>
            <input
              id="overview-billing-month"
              type="month"
              className="input input-sm tabular overview-month-input"
              value={billingMonth}
              onChange={(e) => setBillingMonth(e.target.value)}
            />
            {billing && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                disabled={savingBilling}
                onClick={() => void persistBilling(billing)}
              >
                {savingBilling ? 'Saving…' : 'Save payments'}
              </button>
            )}
          </div>
        </div>

        {!billing ? (
          <p className="muted" role="status">
            Loading billing schedule…
          </p>
        ) : (
          <div className="stack-md">
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    <th>Milestone</th>
                    <th className="num">Amount</th>
                    <th>Status</th>
                    <th>Paid date</th>
                    <th>Method</th>
                  </tr>
                </thead>
                <tbody>
                  {(billing.payments ?? []).map((p, idx) => (
                    <tr key={`${p.label}-${idx}`}>
                      <td>{p.label}</td>
                      <td className="num tabular">{formatRs(p.amount)}</td>
                      <td>
                        <div className="overview-payment-status">
                          <span
                            className={`tag ${
                              p.status === 'paid' ? 'tag-green' : 'tag-amber'
                            }`}
                          >
                            {p.status === 'paid' ? 'Paid' : 'Due'}
                          </span>
                          <button
                            type="button"
                            className="btn btn-sm"
                            disabled={savingBilling}
                            onClick={() => togglePaymentStatus(idx)}
                          >
                            {p.status === 'paid' ? 'Mark due' : 'Mark paid'}
                          </button>
                        </div>
                      </td>
                      <td>
                        <input
                          type="date"
                          aria-label={`Paid date for ${p.label}`}
                          className="input input-sm tabular"
                          value={p.paidAt ? p.paidAt.slice(0, 10) : ''}
                          onChange={(e) =>
                            updatePaymentField(idx, {
                              paidAt: e.target.value || null,
                            })
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          aria-label={`Payment method for ${p.label}`}
                          className="input input-sm"
                          placeholder="eSewa, bank transfer…"
                          value={p.method ?? ''}
                          onChange={(e) =>
                            updatePaymentField(idx, { method: e.target.value })
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="field">
              <label className="label" htmlFor="billing-notes">
                Payment notes
              </label>
              <input
                id="billing-notes"
                type="text"
                className="input input-sm"
                placeholder="Invoice reference or payment notes"
                value={billing.notes ?? ''}
                onChange={(e) =>
                  setBilling({ ...billing, notes: e.target.value })
                }
              />
            </div>
          </div>
        )}
      </section>

      <DeleteClientSection clientId={client.id} clientName={client.name} />
    </div>
  );
}
