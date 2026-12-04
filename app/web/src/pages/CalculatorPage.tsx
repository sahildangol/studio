import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, errorMessage } from '../api';
import { AppShell } from '../components/AppShell';
import { buildWhatsappQuoteText, capitalizeWord, formatRs } from '../format';
import type {
  PlanTrack,
  PricingConfig,
  PricingPackage,
  QuoteExtraLine,
  QuoteOption,
  QuoteResponse,
} from '../types';

type CalcTab = 'packages' | 'custom';

function findBandRate(
  pricing: PricingConfig | null,
  reels: number,
  track: PlanTrack,
): number | null {
  if (!pricing?.custom?.bands) return null;
  const band = pricing.custom.bands.find(
    (b) => reels >= b.from && (b.to == null || reels <= b.to),
  );
  if (band) return band[track];
  const last = pricing.custom.bands[pricing.custom.bands.length - 1];
  return last ? last[track] : null;
}

function renderPackageExtras(extras?: PricingPackage['extras']) {
  const editExtras = extras?.edit ?? [];
  const fullExtras = extras?.full ?? [];
  if (editExtras.length === 0 && fullExtras.length === 0) {
    return <span className="muted">—</span>;
  }
  return (
    <div className="stack-xs small">
      {editExtras.length > 0 && (
        <div>
          <span className="muted">Edit: </span>
          {editExtras.join(', ')}
        </div>
      )}
      {fullExtras.length > 0 && (
        <div>
          <span className="muted">Full: </span>
          {fullExtras.join(', ')}
        </div>
      )}
    </div>
  );
}

function ReelInputs({
  prefix,
  track,
  onTrackChange,
  shortReels,
  onShortReelsChange,
  longReels,
  onLongReelsChange,
  priorityReels,
  onPriorityReelsChange,
  extraRevisions,
  onExtraRevisionsChange,
  longUnits,
}: {
  prefix: string;
  track: PlanTrack;
  onTrackChange: (track: PlanTrack) => void;
  shortReels: number;
  onShortReelsChange: (val: number) => void;
  longReels: number;
  onLongReelsChange: (val: number) => void;
  priorityReels: number;
  onPriorityReelsChange: (val: number) => void;
  extraRevisions: number;
  onExtraRevisionsChange: (val: number) => void;
  longUnits: number;
}) {
  const totalCounted = shortReels + longReels * longUnits;
  return (
    <>
      <div>
        <label className="label" htmlFor={`${prefix}-track`}>
          Track
        </label>
        <select
          id={`${prefix}-track`}
          className="select"
          value={track}
          onChange={(e) => onTrackChange(e.target.value as PlanTrack)}
        >
          <option value="edit">Edit only (client records)</option>
          <option value="full">Full service (research, script, edit)</option>
        </select>
      </div>

      <div className="form-grid-2 align-end">
        <div>
          <label className="label" htmlFor={`${prefix}-short`}>
            Reels up to 90 sec
          </label>
          <input
            id={`${prefix}-short`}
            type="number"
            min={0}
            step={1}
            className="input tabular"
            value={shortReels}
            onChange={(e) =>
              onShortReelsChange(
                Math.max(0, Math.floor(Number(e.target.value) || 0)),
              )
            }
          />
        </div>

        <div>
          <label className="label" htmlFor={`${prefix}-long`}>
            Reels up to 3 min (count as 2)
          </label>
          <input
            id={`${prefix}-long`}
            type="number"
            min={0}
            step={1}
            className="input tabular"
            value={longReels}
            onChange={(e) =>
              onLongReelsChange(
                Math.max(0, Math.floor(Number(e.target.value) || 0)),
              )
            }
          />
        </div>
      </div>

      <div className="small muted tabular">
        Total counted: <strong>{totalCounted}</strong>{' '}
        {totalCounted === 1 ? 'reel' : 'reels'}
      </div>

      <div className="form-grid-2">
        <div>
          <label className="label" htmlFor={`${prefix}-priority`}>
            Priority reels
          </label>
          <input
            id={`${prefix}-priority`}
            type="number"
            min={0}
            step={1}
            className="input tabular"
            value={priorityReels}
            onChange={(e) =>
              onPriorityReelsChange(
                Math.max(0, Math.floor(Number(e.target.value) || 0)),
              )
            }
          />
        </div>

        <div>
          <label className="label" htmlFor={`${prefix}-revisions`}>
            Extra revisions
          </label>
          <input
            id={`${prefix}-revisions`}
            type="number"
            min={0}
            step={1}
            className="input tabular"
            value={extraRevisions}
            onChange={(e) =>
              onExtraRevisionsChange(
                Math.max(0, Math.floor(Number(e.target.value) || 0)),
              )
            }
          />
        </div>
      </div>
    </>
  );
}

function QuoteOptionCard({
  opt,
  badge,
  copied,
  onCopy,
}: {
  opt: QuoteOption;
  badge?: string;
  copied: boolean;
  onCopy: () => void;
}) {
  const paymentPlans = [opt.payment?.full, opt.payment?.half].filter(Boolean);

  return (
    <div className="quote-option-row">
      <div className="row-between">
        <div className="row">
          <strong className="quote-option-title">{opt.label}</strong>
          {badge && <span className="tag tag-green">{badge}</span>}
        </div>
        <div className="row">
          <span className="quote-option-price tabular">
            {formatRs(opt.price)}
          </span>
          <button type="button" className="btn btn-sm" onClick={onCopy}>
            {copied ? 'Copied' : 'Copy quote'}
          </button>
        </div>
      </div>

      <div className="quote-meta-grid tabular">
        <div>
          <span className="muted">Reels: </span>
          <strong>{opt.reels}</strong>
        </div>
        <div>
          <span className="muted">Per reel: </span>
          <strong>{formatRs(opt.perReel)}</strong>
        </div>
        <div>
          <span className="muted">Total: </span>
          <strong>{formatRs(opt.price)}</strong>
        </div>
      </div>

      {opt.lines && opt.lines.length > 0 && (
        <div className="quote-lines ruled-list tabular">
          {opt.lines.map((line, idx) => (
            <div key={idx} className="quote-line-row">
              <span>{line.label}</span>
              <span>{formatRs(line.amount)}</span>
            </div>
          ))}
          {opt.discount > 0 && (
            <>
              <div className="quote-line-row muted">
                <span>Subtotal</span>
                <span>{formatRs(opt.subtotal)}</span>
              </div>
              <div className="quote-line-row">
                <span>Discount</span>
                <span>-{formatRs(opt.discount)}</span>
              </div>
            </>
          )}
        </div>
      )}

      {opt.includes && opt.includes.length > 0 && (
        <div className="quote-includes">
          <span className="small muted">Includes:</span>
          {opt.includes.map((inc, idx) => (
            <span key={idx} className="tag">
              {inc}
            </span>
          ))}
        </div>
      )}

      {paymentPlans.length > 0 && (
        <div className="quote-payment-grid tabular">
          {paymentPlans.map((plan, pIdx) => (
            <div key={pIdx} className="quote-payment-card">
              <div className="quote-payment-title">{plan.label}</div>
              <div className="stack-xs">
                {plan.parts.map((part, partIdx) => (
                  <div key={partIdx} className="quote-payment-part">
                    <span className="muted">{part.label}</span>
                    <strong>{formatRs(part.amount)}</strong>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {opt.notes && opt.notes.length > 0 && (
        <ul className="quote-notes">
          {opt.notes.map((n, nIdx) => (
            <li key={nIdx}>{n}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CalculatorPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: CalcTab =
    searchParams.get('tab') === 'custom' ? 'custom' : 'packages';
  const setTab = (next: CalcTab) => {
    setSearchParams(next === 'custom' ? { tab: 'custom' } : {}, {
      replace: true,
    });
  };
  const [pricing, setPricing] = useState<PricingConfig | null>(null);
  const [pricingError, setPricingError] = useState<string | null>(null);

  // Packages finder state
  const [pkgTrack, setPkgTrack] = useState<PlanTrack>('full');
  const [pkgShortReels, setPkgShortReels] = useState<number>(8);
  const [pkgLongReels, setPkgLongReels] = useState<number>(0);
  const [pkgPriority, setPkgPriority] = useState<number>(0);
  const [pkgExtraRevisions, setPkgExtraRevisions] = useState<number>(0);
  const [pkgQuote, setPkgQuote] = useState<QuoteResponse | null>(null);
  const [pkgLoading, setPkgLoading] = useState(false);
  const [pkgError, setPkgError] = useState<string | null>(null);

  // Custom (12+) state
  const [custTrack, setCustTrack] = useState<PlanTrack>('full');
  const [custShortReels, setCustShortReels] = useState<number>(12);
  const [custLongReels, setCustLongReels] = useState<number>(0);
  const [custRate, setCustRate] = useState<number>(0);
  const [custRateEdited, setCustRateEdited] = useState(false);
  const [custPriority, setCustPriority] = useState<number>(0);
  const [custExtraRevisions, setCustExtraRevisions] = useState<number>(0);
  const [custDiscountPct, setCustDiscountPct] = useState<number>(0);
  const [custExtras, setCustExtras] = useState<QuoteExtraLine[]>([]);
  const [custQuote, setCustQuote] = useState<QuoteResponse | null>(null);
  const [custLoading, setCustLoading] = useState(false);
  const [custError, setCustError] = useState<string | null>(null);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getPricing()
      .then((cfg) => {
        if (cancelled) return;
        setPricing(cfg);
        setPricingError(null);
      })
      .catch((err) => {
        if (!cancelled) setPricingError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const longUnits = pricing?.reel?.longUnits ?? 2;
  const customMinReels = pricing?.custom?.minReels ?? 12;
  const custTotalReels = custShortReels + custLongReels * longUnits;

  const bandRate = useMemo(
    () =>
      findBandRate(
        pricing,
        Math.max(customMinReels, custTotalReels),
        custTrack,
      ),
    [pricing, customMinReels, custTotalReels, custTrack],
  );

  useEffect(() => {
    if (!custRateEdited && bandRate != null) {
      setCustRate(bandRate);
    }
  }, [bandRate, custRateEdited]);

  // Packages quote fetch
  useEffect(() => {
    if (tab !== 'packages') return;
    if (pkgShortReels === 0 && pkgLongReels === 0) {
      setPkgQuote(null);
      setPkgError(null);
      setPkgLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setPkgLoading(true);
      try {
        const res = await api.getQuote(
          {
            track: pkgTrack,
            shortReels: pkgShortReels,
            longReels: pkgLongReels,
            priorityReels: pkgPriority,
            extraRevisions: pkgExtraRevisions,
          },
          controller.signal,
        );
        setPkgQuote(res);
        setPkgError(null);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setPkgError(errorMessage(err));
      } finally {
        if (!controller.signal.aborted) setPkgLoading(false);
      }
    }, 150);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [
    tab,
    pkgTrack,
    pkgShortReels,
    pkgLongReels,
    pkgPriority,
    pkgExtraRevisions,
  ]);

  // Custom quote fetch
  useEffect(() => {
    if (tab !== 'custom') return;
    if (custTotalReels < customMinReels) {
      setCustQuote(null);
      setCustError(null);
      setCustLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const safeDiscount = Math.min(
        50,
        Math.max(0, Number.isFinite(custDiscountPct) ? custDiscountPct : 0),
      );
      const cleanExtras = custExtras
        .map((ex) => ({
          label: ex.label.trim(),
          amount: Number(ex.amount) || 0,
        }))
        .filter((ex) => ex.label && ex.amount !== 0);

      setCustLoading(true);
      try {
        const res = await api.getQuote(
          {
            track: custTrack,
            shortReels: custShortReels,
            longReels: custLongReels,
            priorityReels: custPriority,
            extraRevisions: custExtraRevisions,
            ...(custRate > 0 ? { customRate: custRate } : {}),
            ...(safeDiscount > 0 ? { discountPct: safeDiscount } : {}),
            ...(cleanExtras.length > 0 ? { extras: cleanExtras } : {}),
          },
          controller.signal,
        );
        setCustQuote(res);
        setCustError(null);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setCustError(errorMessage(err));
      } finally {
        if (!controller.signal.aborted) setCustLoading(false);
      }
    }, 150);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [
    tab,
    custTrack,
    custShortReels,
    custLongReels,
    custTotalReels,
    customMinReels,
    custRate,
    custPriority,
    custExtraRevisions,
    custDiscountPct,
    custExtras,
  ]);

  async function handleCopyQuote(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  const pkgSorted = [...(pkgQuote?.options ?? [])].sort(
    (a, b) => a.price - b.price,
  );

  const customOption: QuoteOption | null = useMemo(() => {
    const opts = custQuote?.options ?? [];
    if (opts.length === 0) return null;
    return (
      opts.find((o) => o.kind === 'custom') ??
      [...opts].sort((a, b) => a.price - b.price)[0]
    );
  }, [custQuote]);

  const packageEntries = pricing
    ? Object.entries(pricing.packages ?? {})
    : [];

  return (
    <AppShell>
      <main className="workspace-page">
        <header className="page-header">
          <div>
            <h1 className="page-title">Calculator</h1>
            <p className="page-subtitle">
              Package reference, finder, and custom 12+ quotes in Rs.
            </p>
          </div>
          <div
            className="segmented-control"
            role="tablist"
            aria-label="Calculator mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'packages'}
              className={`seg-btn${tab === 'packages' ? ' active' : ''}`}
              onClick={() => setTab('packages')}
            >
              Packages
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'custom'}
              className={`seg-btn${tab === 'custom' ? ' active' : ''}`}
              onClick={() => setTab('custom')}
            >
              Custom (12+)
            </button>
          </div>
        </header>

        {pricingError && <div className="error-banner">{pricingError}</div>}

        {tab === 'packages' ? (
          <div className="stack-lg">
            {/* Reference table from pricing.json */}
            <section className="panel stack-sm">
              <div className="section-bar">
                <h2 className="section-heading">Monthly packages</h2>
                {pricing && (
                  <span className="small muted tabular">
                    {pricing.revisionsIncluded} revision rounds included, extra
                    revision {formatRs(pricing.extraRevision)}, priority +
                    {pricing.priorityPct}%
                  </span>
                )}
              </div>

              {!pricing ? (
                <div className="muted">Loading pricing table…</div>
              ) : (
                <>
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Tier</th>
                          <th className="num">Reels / month</th>
                          <th className="num">Edit Only</th>
                          <th className="num">Full Service</th>
                          <th>Included extras</th>
                        </tr>
                      </thead>
                      <tbody>
                        {packageEntries.map(([tierName, pkg]) => (
                          <tr key={tierName}>
                            <td>{capitalizeWord(tierName)}</td>
                            <td className="num tabular">{pkg.reels}</td>
                            <td className="num tabular">
                              {formatRs(pkg.edit)}
                            </td>
                            <td className="num tabular">
                              {formatRs(pkg.full)}
                            </td>
                            <td>{renderPackageExtras(pkg.extras)}</td>
                          </tr>
                        ))}
                        {pricing.single && (
                          <tr>
                            <td>One-off reel</td>
                            <td className="num tabular">1</td>
                            <td className="num tabular">
                              {formatRs(pricing.single.edit)}
                            </td>
                            <td className="num tabular">
                              {formatRs(pricing.single.full)}
                            </td>
                            <td>
                              <span className="muted">—</span>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="small muted">
                    {pricing.reel?.note}. Payment:{' '}
                    {pricing.payment?.full?.label} or{' '}
                    {pricing.payment?.half?.label}.
                  </div>
                </>
              )}
            </section>

            {/* Finder */}
            <section className="calc-split">
              <div className="panel stack-md">
                <h2 className="section-heading">Package finder</h2>

                <ReelInputs
                  prefix="pkg"
                  track={pkgTrack}
                  onTrackChange={setPkgTrack}
                  shortReels={pkgShortReels}
                  onShortReelsChange={setPkgShortReels}
                  longReels={pkgLongReels}
                  onLongReelsChange={setPkgLongReels}
                  priorityReels={pkgPriority}
                  onPriorityReelsChange={setPkgPriority}
                  extraRevisions={pkgExtraRevisions}
                  onExtraRevisionsChange={setPkgExtraRevisions}
                  longUnits={longUnits}
                />

                {pkgLoading && (
                  <div className="small muted">Calculating options…</div>
                )}
              </div>

              <div className="stack-md">
                {pkgError && <div className="error-banner">{pkgError}</div>}

                {pkgQuote?.warnings && pkgQuote.warnings.length > 0 && (
                  <div className="warning-banner stack-sm">
                    {pkgQuote.warnings.map((w, i) => (
                      <div key={i}>{w}</div>
                    ))}
                  </div>
                )}

                {pkgShortReels === 0 && pkgLongReels === 0 ? (
                  <div className="panel muted">
                    Add at least one reel to see options.
                  </div>
                ) : pkgSorted.length === 0 ? (
                  <div className="panel muted">
                    {pkgLoading
                      ? 'Loading quote options…'
                      : 'No options returned for these inputs.'}
                  </div>
                ) : (
                  <div className="panel">
                    <div className="section-bar">
                      <h2 className="section-heading">Options cheapest first</h2>
                    </div>
                    <div className="ruled-list">
                      {pkgSorted.map((opt, idx) => {
                        const copyId = `pkg-${idx}`;
                        const copyText = buildWhatsappQuoteText({
                          option: opt,
                          track: pkgTrack,
                          shortReels: pkgShortReels,
                          longReels: pkgLongReels,
                          priorityReels: pkgPriority,
                          extraRevisions: pkgExtraRevisions,
                        });
                        return (
                          <QuoteOptionCard
                            key={`${opt.label}-${idx}`}
                            opt={opt}
                            badge={idx === 0 ? 'Cheapest' : undefined}
                            copied={copiedKey === copyId}
                            onCopy={() => void handleCopyQuote(copyId, copyText)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>
        ) : (
          /* Custom (12+) tab */
          <section className="calc-split">
            <div className="panel stack-md">
              <h2 className="section-heading">Custom builder (12+)</h2>

              <ReelInputs
                prefix="cust"
                track={custTrack}
                onTrackChange={(nextTrack) => {
                  setCustTrack(nextTrack);
                  setCustRateEdited(false);
                }}
                shortReels={custShortReels}
                onShortReelsChange={setCustShortReels}
                longReels={custLongReels}
                onLongReelsChange={setCustLongReels}
                priorityReels={custPriority}
                onPriorityReelsChange={setCustPriority}
                extraRevisions={custExtraRevisions}
                onExtraRevisionsChange={setCustExtraRevisions}
                longUnits={longUnits}
              />

              <div className="form-grid-2">
                <div>
                  <div className="row-between">
                    <label className="label" htmlFor="cust-rate">
                      Rate per reel (Rs)
                    </label>
                    {custRateEdited && bandRate != null && (
                      <button
                        type="button"
                        className="text-btn small"
                        onClick={() => {
                          setCustRate(bandRate);
                          setCustRateEdited(false);
                        }}
                      >
                        Reset ({formatRs(bandRate)})
                      </button>
                    )}
                  </div>
                  <input
                    id="cust-rate"
                    type="number"
                    min={0}
                    step={50}
                    className="input tabular"
                    value={custRate}
                    onChange={(e) => {
                      setCustRateEdited(true);
                      setCustRate(Math.max(0, Number(e.target.value) || 0));
                    }}
                  />
                </div>

                <div>
                  <label className="label" htmlFor="cust-discount">
                    Discount (%)
                  </label>
                  <input
                    id="cust-discount"
                    type="number"
                    min={0}
                    max={50}
                    step={1}
                    className="input tabular"
                    value={custDiscountPct}
                    onChange={(e) =>
                      setCustDiscountPct(
                        Math.min(50, Math.max(0, Number(e.target.value) || 0)),
                      )
                    }
                  />
                </div>
              </div>

              <div className="stack-sm">
                <div className="row-between">
                  <span className="label" style={{ marginBottom: 0 }}>
                    Extra lines
                  </span>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() =>
                      setCustExtras((prev) => [
                        ...prev,
                        { label: '', amount: 0 },
                      ])
                    }
                  >
                    Add extra
                  </button>
                </div>

                {custExtras.length > 0 && (
                  <div className="stack-sm">
                    {custExtras.map((ex, idx) => (
                      <div key={idx} className="extra-line-row">
                        <input
                          type="text"
                          className="input input-sm"
                          placeholder="Description (e.g. Subtitles)"
                          value={ex.label}
                          onChange={(e) =>
                            setCustExtras((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? { ...row, label: e.target.value }
                                  : row,
                              ),
                            )
                          }
                        />
                        <input
                          type="number"
                          className="input input-sm tabular"
                          style={{ width: '120px' }}
                          placeholder="Amount"
                          value={ex.amount}
                          onChange={(e) =>
                            setCustExtras((prev) =>
                              prev.map((row, i) =>
                                i === idx
                                  ? {
                                      ...row,
                                      amount: Number(e.target.value) || 0,
                                    }
                                  : row,
                              ),
                            )
                          }
                        />
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            setCustExtras((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {pricing?.custom?.bands && pricing.custom.bands.length > 0 && (
                <div className="band-hints small muted tabular">
                  Bands:{' '}
                  {pricing.custom.bands.map((b, i) => (
                    <span key={i} className="band-hint-item">
                      {b.from}
                      {b.to ? `-${b.to}` : '+'} reels ={' '}
                      {formatRs(b[custTrack])}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="stack-md">
              {custError && <div className="error-banner">{custError}</div>}

              {custQuote?.warnings && custQuote.warnings.length > 0 && (
                <div className="warning-banner stack-sm">
                  {custQuote.warnings.map((w, i) => (
                    <div key={i}>{w}</div>
                  ))}
                </div>
              )}

              {custTotalReels < customMinReels ? (
                <div className="panel muted">
                  Custom quotes start at {customMinReels} reels (currently{' '}
                  {custTotalReels}). Add more reels to build a custom quote.
                </div>
              ) : !customOption ? (
                <div className="panel muted">
                  {custLoading
                    ? 'Calculating custom quote…'
                    : 'Adjust inputs to build a quote.'}
                </div>
              ) : (
                <div className="panel">
                  <QuoteOptionCard
                    opt={customOption}
                    copied={copiedKey === 'custom'}
                    onCopy={() =>
                      void handleCopyQuote(
                        'custom',
                        buildWhatsappQuoteText({
                          option: customOption,
                          track: custTrack,
                          shortReels: custShortReels,
                          longReels: custLongReels,
                          priorityReels: custPriority,
                          extraRevisions: custExtraRevisions,
                          discountPct: custDiscountPct,
                        }),
                      )
                    }
                  />
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </AppShell>
  );
}
