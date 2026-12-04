import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage, startBrandExtractChat } from '../api';
import { useClientWorkspace } from '../components/ClientWorkspaceShell';
import {
  capitalizeWord,
  currentMonth,
  formatAnswerSummary,
  formatClientStage,
  formatPaymentOption,
  formatRs,
  todayIsoDate,
} from '../format';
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

  const { client, intake, intakeResolved, completeness } = detail;
  const answers = intakeResolved ?? intake?.answers ?? {};
  const idEnc = encodeURIComponent(client.id);
  const pct = Math.min(100, Math.max(0, Math.round(completeness?.pct ?? 0)));

  const visibleMissing = (completeness?.missing ?? []).filter(
    (m) => m.source !== 'studio',
  );
  const askMissing = visibleMissing.filter(
    (m) => !m.source || m.source === 'ask',
  );
  const findMissing = visibleMissing.filter((m) => m.source === 'find');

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
      const minReels = pricing.custom?.minReels ?? 12;
      if (!planReels || Number(planReels) < minReels) {
        setPlanReels(String(minReels));
      }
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
      navigate(`/chats/${encodeURIComponent(chat.id)}`);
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
      label: 'CTA',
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
      {error && <div className="error-banner">{error}</div>}
      {notice && <div className="success-banner">{notice}</div>}

      {/* Who they are + Completeness */}
      <div className="overview-grid">
        <section className="panel stack-md">
          <div className="section-bar">
            <h2 className="section-heading">Who they are</h2>
            <Link to={`/clients/${idEnc}/intake`} className="btn btn-sm">
              Edit intake answers
            </Link>
          </div>

          <dl className="kv-table">
            {profileRows.map((row) => (
              <div key={row.label} className="kv-table-row">
                <dt>{row.label}</dt>
                <dd className={row.value ? '' : 'muted'}>
                  {row.value || 'Not answered yet'}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="panel stack-md">
          <div className="section-bar">
            <h2 className="section-heading">Profile completeness</h2>
            <span className="tabular">
              <strong>{pct}%</strong>
            </span>
          </div>

          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>

          {visibleMissing.length === 0 ? (
            <p className="muted">All required intake fields are complete.</p>
          ) : (
            <div className="stack-md">
              <div className="small muted tabular">
                {visibleMissing.length} required fields missing
              </div>

              {askMissing.length > 0 && (
                <div className="missing-group stack-sm">
                  <div className="missing-group-head">
                    <h3 className="subsection-heading">Ask the client</h3>
                    <span className="small muted tabular">
                      {askMissing.length}
                    </span>
                  </div>
                  <div className="ruled-list">
                    {askMissing.map((m) => (
                      <Link
                        key={m.id}
                        to={`/clients/${idEnc}/intake?section=${encodeURIComponent(m.section)}&field=${encodeURIComponent(m.id)}`}
                        className="missing-link-row"
                      >
                        <span>{m.label}</span>
                        <span className="small muted">
                          {capitalizeWord(m.section)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {findMissing.length > 0 && (
                <div className="missing-group stack-sm">
                  <div className="missing-group-head">
                    <div className="row">
                      <h3 className="subsection-heading">Claude finds these</h3>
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
                  <div className="ruled-list">
                    {findMissing.map((m) => (
                      <Link
                        key={m.id}
                        to={`/clients/${idEnc}/intake?section=${encodeURIComponent(m.section)}&field=${encodeURIComponent(m.id)}`}
                        className="missing-link-row"
                      >
                        <span>{m.label}</span>
                        <span className="small muted">
                          {capitalizeWord(m.section)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Stage, Plan, Notes */}
      <div className="overview-grid">
        <section className="panel stack-md">
          <h2 className="section-heading">Stage and plan</h2>

          <div>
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
              <div>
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
                      {t === 'edit' ? 'Edit only' : 'Full service'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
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

            <div>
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
              <div>
                <label className="label" htmlFor="overview-reels">
                  Reels / month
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

              <div>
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

        <section className="panel stack-md">
          <h2 className="section-heading">Notes</h2>
          <form onSubmit={handleSaveNotes} className="stack-md">
            <textarea
              className="textarea"
              rows={8}
              placeholder="Client context, contract notes, scheduling reminders…"
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
            />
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

      {/* Billing schedule */}
      <section className="panel stack-md">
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
            <input
              type="month"
              aria-label="Billing month"
              className="input input-sm tabular"
              style={{ width: '150px' }}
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
          <div className="muted">Loading billing schedule…</div>
        ) : (
          <div className="stack-md">
            <div className="table-scroll">
              <table className="data-table">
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
                        <button
                          type="button"
                          className={`status-toggle ${p.status}`}
                          disabled={savingBilling}
                          onClick={() => togglePaymentStatus(idx)}
                        >
                          {p.status === 'paid' ? 'Paid' : 'Due'}
                        </button>
                      </td>
                      <td>
                        <input
                          type="date"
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

            <div>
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
    </div>
  );
}
