import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import { AppShell } from '../components/AppShell';
import { buildWhatsappQuoteText, capitalizeWord, formatRs, topPackageReels } from '../format';
import type { PlanTrack, PricingConfig, QuoteOption, QuoteResponse } from '../types';
import './CalculatorPage.css';

/** Every figure on this page comes from pricing.json (via /api/pricing and /api/quote). */

function NumberField({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="field">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={0}
        step={1}
        className="input tabular"
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.floor(Number(e.target.value) || 0)))}
      />
      {hint && <span className="small muted">{hint}</span>}
    </div>
  );
}

function PriceTable({ pricing }: { pricing: PricingConfig }) {
  const tiers = Object.entries(pricing.packages);
  const top = topPackageReels(pricing);
  const [t1, t2] = pricing.custom.tiers;
  const perReel = (price: number, reels: number) => formatRs(price / reels);

  return (
    <section className="sheet stack-sm">
      <h2 className="section-heading">Price list</h2>
      <div className="table-scroll">
        <table className="table calc-price-table">
          <thead>
            <tr>
              <th>Plan</th>
              <th className="num">Reels a month</th>
              <th className="num">Pro Edit</th>
              <th className="num calc-per-reel">per reel</th>
              <th className="num">Full service</th>
              <th className="num calc-per-reel">per reel</th>
              <th>Also includes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>One-off reel</td>
              <td className="num tabular">1 to 3</td>
              <td className="num tabular">{formatRs(pricing.single.edit)}</td>
              <td className="num tabular muted">{formatRs(pricing.single.edit)}</td>
              <td className="num tabular">{formatRs(pricing.single.full)}</td>
              <td className="num tabular muted">{formatRs(pricing.single.full)}</td>
              <td className="muted">None</td>
            </tr>
            {tiers.map(([name, t]) => (
              <tr key={name}>
                <td>{capitalizeWord(name)}</td>
                <td className="num tabular">{t.reels}</td>
                <td className="num tabular">{formatRs(t.edit)}</td>
                <td className="num tabular muted">{perReel(t.edit, t.reels)}</td>
                <td className="num tabular">{formatRs(t.full)}</td>
                <td className="num tabular muted">{perReel(t.full, t.reels)}</td>
                <td className="small">
                  {[
                    t.extras?.edit?.length ? `Edit: ${t.extras.edit.join(', ')}` : '',
                    t.extras?.full?.length ? `Full: ${t.extras.full.join(', ')}` : '',
                  ]
                    .filter(Boolean)
                    .map((s) => (
                      <div key={s}>{s}</div>
                    ))}
                  {!t.extras?.edit?.length && !t.extras?.full?.length && (
                    <span className="muted">None</span>
                  )}
                </td>
              </tr>
            ))}
            <tr>
              <td>Custom</td>
              <td className="num tabular">More than {top}</td>
              <td className="num tabular muted">reels × rate</td>
              <td className="num tabular">{formatRs(t1.edit)} / {formatRs(t2.edit)}</td>
              <td className="num tabular muted">reels × rate</td>
              <td className="num tabular">{formatRs(t1.full)} / {formatRs(t2.full)}</td>
              <td className="small">{t1.upTo! + 1}+ reels cheaper; Full adds {formatRs(pricing.custom.graphicPost)} per graphic post</td>
            </tr>
          </tbody>
        </table>
      </div>

      <dl className="kv calc-rules small">
        <dt>Reel length</dt>
        <dd>{pricing.reel.note}</dd>
        <dt>Revisions</dt>
        <dd>
          {pricing.revisionsIncluded} rounds per reel included, then {formatRs(pricing.extraRevision)} each
        </dd>
        <dt>Priority 24 h</dt>
        <dd>+{pricing.priorityPct}% of the per-reel price, per priority reel</dd>
        <dt>Custom</dt>
        <dd>
          {formatRs(t1.edit)} (Pro) / {formatRs(t1.full)} (Full) per reel up to {t1.upTo}, then {formatRs(t2.edit)} /{' '}
          {formatRs(t2.full)}; Full Service adds 1 graphic post per 2 reels at {formatRs(pricing.custom.graphicPost)}; total
          rounded up to the next {formatRs(pricing.roundTo)}
        </dd>
        <dt>Payment</dt>
        <dd>
          {pricing.payment.full.label} or {pricing.payment.half.label}
        </dd>
      </dl>
    </section>
  );
}

function QuoteResult({
  opt,
  best,
  copied,
  onCopy,
}: {
  opt: QuoteOption;
  best: boolean;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="calc-quote-card">
      <div className="row-between">
        <div className="row">
          <h3 className="subsection-heading">{opt.label}</h3>
          {best && <span className="tag tag-green">Best price</span>}
        </div>
        <div className="row">
          <span className="calc-quote-price tabular">{formatRs(opt.price)}</span>
          <button type="button" className="btn btn-sm" onClick={onCopy}>
            {copied ? 'Copied' : 'Copy quote'}
          </button>
        </div>
      </div>

      <table className="calc-lines tabular">
        <tbody>
          {opt.lines.map((line, i) => (
            <tr key={i}>
              <td>{line.label}</td>
              <td className="num">{formatRs(line.amount)}</td>
            </tr>
          ))}
          <tr className="calc-lines-total">
            <td>Total ({formatRs(opt.perReel)} per reel)</td>
            <td className="num">{formatRs(opt.price)}</td>
          </tr>
        </tbody>
      </table>

      {opt.includes.length > 0 && <p className="small muted">Includes: {opt.includes.join(', ')}</p>}
      {opt.notes.length > 0 && <p className="small muted">{opt.notes.join(' ')}</p>}

      <div className="calc-payment-grid tabular">
        {[opt.payment.full, opt.payment.half].map((plan) => (
          <div key={plan.label} className="calc-payment-card">
            <div className="calc-payment-title">{plan.label}</div>
            {plan.parts.map((part) => (
              <div key={part.label} className="calc-payment-part">
                <span className="muted">{part.label}</span>
                <strong>{formatRs(part.amount)}</strong>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CalculatorPage() {
  const [pricing, setPricing] = useState<PricingConfig | null>(null);
  const [pricingError, setPricingError] = useState<string | null>(null);

  const [track, setTrack] = useState<PlanTrack>('full');
  const [shortReels, setShortReels] = useState(8);
  const [longReels, setLongReels] = useState(0);
  const [priority, setPriority] = useState(0);
  const [revisions, setRevisions] = useState(0);

  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  useEffect(() => {
    api
      .getPricing()
      .then(setPricing)
      .catch((err) => setPricingError(errorMessage(err)));
  }, []);

  useEffect(() => {
    if (shortReels + longReels === 0) {
      setQuote(null);
      setQuoteError(null);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      api
        .getQuote(
          { track, shortReels, longReels, priorityReels: priority, extraRevisions: revisions },
          controller.signal,
        )
        .then((res) => {
          setQuote(res);
          setQuoteError(null);
        })
        .catch((err) => {
          if ((err as Error).name !== 'AbortError') setQuoteError(errorMessage(err));
        });
    }, 150);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [track, shortReels, longReels, priority, revisions]);

  async function copy(i: number, opt: QuoteOption) {
    try {
      await navigator.clipboard.writeText(
        buildWhatsappQuoteText({
          option: opt,
          track,
          shortReels,
          longReels,
          priorityReels: priority,
          extraRevisions: revisions,
        }),
      );
      setCopied(i);
      window.setTimeout(() => setCopied((c) => (c === i ? null : c)), 2000);
    } catch {
      // clipboard blocked: nothing to do
    }
  }

  const longUnits = pricing?.reel.longUnits ?? 2;
  const counted = shortReels + longReels * longUnits;
  const options = quote?.options ?? [];

  return (
    <AppShell>
      <div className="page">
        <header className="page-header">
          <div>
            <h1 className="page-title">Calculator</h1>
            <p className="page-subtitle">Prices and quotes from pricing.json, in Rs.</p>
          </div>
        </header>

        {pricingError && <div className="error-banner">Couldn’t load pricing: {pricingError}</div>}
        {!pricing && !pricingError && (
          <p className="muted" role="status">
            Loading prices…
          </p>
        )}

        {pricing && (
          <div className="stack-lg">
            <PriceTable pricing={pricing} />

            <section className="calc-split">
              <div className="sheet stack-md">
                <h2 className="section-heading">Quote</h2>
                <div className="field">
                  <span className="label">Service</span>
                  <div className="segmented" role="group" aria-label="Service">
                    <button type="button" aria-pressed={track === 'full'} onClick={() => setTrack('full')}>
                      Full service
                    </button>
                    <button type="button" aria-pressed={track === 'edit'} onClick={() => setTrack('edit')}>
                      Pro Edit
                    </button>
                  </div>
                  <span className="small muted">
                    {track === 'full' ? 'We research, script and edit.' : 'The client records; we edit.'}
                  </span>
                </div>
                <div className="form-grid-2 calc-align-start">
                  <NumberField id="q-short" label="Reels up to 90 sec" value={shortReels} onChange={setShortReels} />
                  <NumberField
                    id="q-long"
                    label="Reels up to 3 min"
                    hint={`Each counts as ${longUnits}`}
                    value={longReels}
                    onChange={setLongReels}
                  />
                </div>
                <p className="small tabular">
                  Counts as <strong>{counted}</strong> {counted === 1 ? 'reel' : 'reels'} a month
                </p>
                <div className="form-grid-2">
                  <NumberField id="q-priority" label="Priority 24 h reels" value={priority} onChange={setPriority} />
                  <NumberField id="q-revisions" label="Extra revisions" value={revisions} onChange={setRevisions} />
                </div>
              </div>

              <div className="stack-md">
                {quoteError && <div className="error-banner">{quoteError}</div>}
                {quote?.warnings.map((w) => (
                  <div key={w} className="warning-banner">
                    {w}
                  </div>
                ))}
                {counted === 0 ? (
                  <div className="sheet muted">Add at least one reel to see a price.</div>
                ) : options.length > 0 ? (
                  <div className="sheet">
                    <div className="ruled-list">
                    {options.map((opt, i) => (
                      <QuoteResult
                        key={opt.label}
                        opt={opt}
                        best={i === 0 && options.length > 1}
                        copied={copied === i}
                        onCopy={() => void copy(i, opt)}
                      />
                    ))}
                    </div>
                  </div>
                ) : (
                  !quoteError && (
                    <p className="muted" role="status">
                      Calculating…
                    </p>
                  )
                )}
              </div>
            </section>
          </div>
        )}
      </div>
    </AppShell>
  );
}
