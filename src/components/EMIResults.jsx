import { useState } from 'react';
import { buildScheduleCsv, formatDuration, formatINR } from '../utils/emiCalculator';

const DONUT_RADIUS = 42;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function EMIResults({
  result,
  hasErrors,
  hasCalculated,
  pinnedScenarios,
  onLoadSample,
  onRemovePinned,
  onClearPinned,
}) {
  const [scheduleView, setScheduleView] = useState('yearly');

  const principalRatio =
    result && result.totalPayment > 0 ? result.principal / result.totalPayment : 0;
  const principalPercent = result ? Math.round(principalRatio * 1000) / 10 : 0;
  const interestPercent = result
    ? Math.max(0, Math.round((100 - principalPercent) * 10) / 10)
    : 0;
  const principalDashOffset = DONUT_CIRCUMFERENCE * (1 - principalRatio);

  const scheduleRows = result
    ? scheduleView === 'yearly'
      ? result.yearlySchedule
      : scheduleView === 'first12'
        ? result.monthlySchedule.slice(0, 12)
        : result.monthlySchedule
    : [];

  const showFooterTotals =
    result && (scheduleView === 'yearly' || scheduleView === 'allMonths');

  const lowestInterestId =
    pinnedScenarios.length >= 2
      ? pinnedScenarios.reduce((best, item) =>
          item.totalInterest < best.totalInterest ? item : best,
        ).id
      : null;

  const handleDownloadCsv = () => {
    if (!result || scheduleRows.length === 0) {
      return;
    }
    const csv = buildScheduleCsv(scheduleRows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `emi-schedule-${scheduleView}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="results-column">
      {!result ? (
        <section
          className="card empty-card"
          aria-live="polite"
          aria-label="EMI Calculation Status"
        >
          <div className={`empty-state ${hasErrors && hasCalculated ? 'empty-state-error' : ''}`}>
            <div className="empty-icon" aria-hidden="true">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {hasErrors && hasCalculated ? (
                  <>
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </>
                ) : (
                  <>
                    <rect x="4" y="2" width="16" height="20" rx="2" />
                    <line x1="8" y1="6" x2="16" y2="6" />
                    <line x1="8" y1="10" x2="16" y2="10" />
                    <line x1="8" y1="14" x2="12" y2="14" />
                  </>
                )}
              </svg>
            </div>
            <h2 className="empty-title">
              {hasErrors && hasCalculated ? 'Invalid Loan Inputs' : 'Ready to Calculate'}
            </h2>
            <p className="empty-text">
              {hasErrors && hasCalculated
                ? 'Please fix the highlighted validation errors in the form to view your EMI and amortization schedule.'
                : 'Select a loan preset above or enter your loan amount, interest rate, and tenure, then click Calculate EMI.'}
            </p>
            {!(hasErrors && hasCalculated) && (
              <button type="button" className="btn btn-outline sample-btn" onClick={onLoadSample}>
                Load Sample Home Loan
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* Hero EMI Banner Card */}
          <section className="hero-emi-card" aria-live="polite" aria-label="Monthly EMI summary">
            <div className="hero-top-row">
              <span className="hero-eyebrow">MONTHLY EMI (BASE)</span>
              {result.monthsSaved > 0 ? (
                <span className="hero-pill">
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  Debt-free {formatDuration(result.monthsSaved)} early
                </span>
              ) : (
                <span className="hero-pill">
                  {result.annualRate === 0
                    ? '0% Interest-Free'
                    : `${result.totalMonths} ${result.totalMonths === 1 ? 'month' : 'months'}`}
                </span>
              )}
            </div>

            <div className="hero-main-row">
              <div>
                <strong className="hero-emi-value" data-testid="monthly-emi">
                  {formatINR(result.monthlyEmi)}
                </strong>
                <p className="hero-subline">
                  {result.extraPrepayment > 0
                    ? `With ${formatINR(result.extraPrepayment, 0)}/mo extra: ${formatINR(result.totalMonthlyOutflow)} total monthly outflow`
                    : `Total payment ${formatINR(result.totalPayment, 0)} over ${result.totalMonths} months`}
                </p>
              </div>

              {result.interestSaved > 0 && (
                <div className="interest-saved-box">
                  <span className="saved-label">Interest Saved</span>
                  <strong className="saved-value">{formatINR(result.interestSaved, 0)}</strong>
                </div>
              )}
            </div>
          </section>

          {/* 3 Metric Cards */}
          <section className="metrics-grid" aria-label="Repayment totals">
            <div className="metric-card">
              <span className="metric-label">PRINCIPAL</span>
              <strong className="metric-value" data-testid="principal-amount">
                {formatINR(result.principal, 0)}
              </strong>
              <span className="metric-meta">{principalPercent}% of total</span>
            </div>

            <div className="metric-card">
              <span className="metric-label">INTEREST PAYABLE</span>
              <strong className="metric-value" data-testid="total-interest">
                {formatINR(result.totalInterest, 0)}
              </strong>
              <span className="metric-meta">{interestPercent}% of total</span>
            </div>

            <div className="metric-card">
              <span className="metric-label">TOTAL PAYMENT</span>
              <strong className="metric-value" data-testid="total-payment">
                {formatINR(result.totalPayment, 0)}
              </strong>
              <span className="metric-meta">
                {result.extraPrepayment > 0
                  ? `${result.actualMonths} actual months`
                  : `${result.totalMonths} ${result.totalMonths === 1 ? 'month' : 'months'}`}
              </span>
            </div>
          </section>

          {/* Donut Breakdown Card */}
          <section className="card breakdown-card" aria-label="Principal and interest breakdown">
            <div className="breakdown-visual">
              <div className="donut-wrapper" aria-hidden="true">
                <svg width="104" height="104" viewBox="0 0 104 104" className="donut-svg">
                  <circle
                    cx="52"
                    cy="52"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="#99d5c0"
                    strokeWidth="12"
                  />
                  <circle
                    cx="52"
                    cy="52"
                    r={DONUT_RADIUS}
                    fill="none"
                    stroke="#064e3b"
                    strokeWidth="12"
                    strokeDasharray={DONUT_CIRCUMFERENCE}
                    strokeDashoffset={principalDashOffset}
                    strokeLinecap="butt"
                    transform="rotate(-90 52 52)"
                  />
                </svg>
                <div className="donut-center">
                  <span className="donut-percent">{principalPercent}%</span>
                  <span className="donut-caption">PRINCIPAL</span>
                </div>
              </div>

              <div className="breakdown-details">
                <div className="breakdown-row">
                  <span className="breakdown-key">
                    <span className="legend-dot principal-dot" aria-hidden="true" />
                    Principal Amount
                  </span>
                  <span className="breakdown-val">{formatINR(result.principal, 0)}</span>
                </div>
                <div className="breakdown-row">
                  <span className="breakdown-key">
                    <span className="legend-dot interest-dot" aria-hidden="true" />
                    Net Interest ({interestPercent}%)
                  </span>
                  <span className="breakdown-val">{formatINR(result.totalInterest, 0)}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Amortization Schedule Card */}
          <section className="card schedule-card" aria-labelledby="schedule-heading">
            <div className="schedule-header">
              <div>
                <h2 id="schedule-heading" className="schedule-title">
                  Amortization Schedule
                </h2>
                <p className="schedule-subtitle">Principal vs. interest payoff over time</p>
              </div>
              <div className="schedule-controls">
                <div className="unit-toggle" role="group" aria-label="Schedule period view">
                  <button
                    type="button"
                    className={`unit-btn ${scheduleView === 'yearly' ? 'active' : ''}`}
                    aria-pressed={scheduleView === 'yearly'}
                    onClick={() => setScheduleView('yearly')}
                  >
                    Yearly
                  </button>
                  <button
                    type="button"
                    className={`unit-btn ${scheduleView === 'first12' ? 'active' : ''}`}
                    aria-pressed={scheduleView === 'first12'}
                    onClick={() => setScheduleView('first12')}
                  >
                    First 12 Mos
                  </button>
                  <button
                    type="button"
                    className={`unit-btn ${scheduleView === 'allMonths' ? 'active' : ''}`}
                    aria-pressed={scheduleView === 'allMonths'}
                    onClick={() => setScheduleView('allMonths')}
                  >
                    All Months
                  </button>
                </div>
                <button
                  type="button"
                  className="export-csv-btn"
                  onClick={handleDownloadCsv}
                  title="Download amortization schedule as CSV"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div className="table-scroll">
              <table className="schedule-table">
                <thead>
                  <tr>
                    <th scope="col">PERIOD</th>
                    <th scope="col" className="num-col">PRINCIPAL</th>
                    <th scope="col" className="num-col">INTEREST</th>
                    <th scope="col" className="num-col">TOTAL PAID</th>
                    <th scope="col" className="num-col">BALANCE</th>
                  </tr>
                </thead>
                <tbody>
                  {scheduleRows.map((row) => (
                    <tr key={row.period}>
                      <td className="period-col">{row.period}</td>
                      <td className="num-col">{formatINR(row.principalPaid, 0)}</td>
                      <td className="num-col">{formatINR(row.interestPaid, 0)}</td>
                      <td className="num-col">{formatINR(row.totalPaid, 0)}</td>
                      <td className="num-col balance-col">{formatINR(row.balance, 0)}</td>
                    </tr>
                  ))}
                </tbody>
                {showFooterTotals && (
                  <tfoot>
                    <tr className="table-totals-row">
                      <td className="period-col">Total</td>
                      <td className="num-col">{formatINR(result.principal, 0)}</td>
                      <td className="num-col">{formatINR(result.totalInterest, 0)}</td>
                      <td className="num-col">{formatINR(result.totalPayment, 0)}</td>
                      <td className="num-col balance-col">₹0</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </section>
        </>
      )}

      {/* Pinned Scenarios Comparison */}
      {pinnedScenarios.length > 0 && (
        <section className="card comparison-card" aria-labelledby="comparison-heading">
          <div className="schedule-header">
            <div>
              <h2 id="comparison-heading" className="schedule-title">
                Pinned Comparisons ({pinnedScenarios.length})
              </h2>
              <p className="schedule-subtitle">
                Side-by-side comparison of your saved loan scenarios
              </p>
            </div>
            <button type="button" className="remove-pin-btn" onClick={onClearPinned}>
              Clear All
            </button>
          </div>
          <div className="table-scroll">
            <table className="schedule-table">
              <thead>
                <tr>
                  <th scope="col">SCENARIO</th>
                  <th scope="col" className="num-col">PRINCIPAL</th>
                  <th scope="col" className="num-col">RATE</th>
                  <th scope="col" className="num-col">EXTRA/MO</th>
                  <th scope="col" className="num-col">TENURE</th>
                  <th scope="col" className="num-col">BASE EMI</th>
                  <th scope="col" className="num-col">INTEREST</th>
                  <th scope="col" className="num-col">TOTAL</th>
                  <th scope="col" className="num-col">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {pinnedScenarios.map((item) => (
                  <tr
                    key={item.id}
                    className={item.id === lowestInterestId ? 'best-scenario-row' : ''}
                  >
                    <td className="period-col">
                      <span>{item.label}</span>
                      {item.id === lowestInterestId && (
                        <span className="best-badge">Lowest Interest</span>
                      )}
                    </td>
                    <td className="num-col">{formatINR(item.principal, 0)}</td>
                    <td className="num-col">{item.annualRate}%</td>
                    <td className="num-col">{formatINR(item.extraPrepayment, 0)}</td>
                    <td className="num-col">{item.actualMonths} mos</td>
                    <td className="num-col balance-col">{formatINR(item.monthlyEmi)}</td>
                    <td className="num-col">{formatINR(item.totalInterest, 0)}</td>
                    <td className="num-col">{formatINR(item.totalPayment, 0)}</td>
                    <td className="num-col">
                      <button
                        type="button"
                        className="remove-pin-btn"
                        onClick={() => onRemovePinned(item.id)}
                        aria-label={`Remove ${item.label} from comparison`}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default EMIResults;
