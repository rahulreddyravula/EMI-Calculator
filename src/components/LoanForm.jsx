import {
  convertTenureToMonths,
  formatIndianScale,
  formatINR,
  MIN_LOAN_AMOUNT,
} from '../utils/emiCalculator';

const SLIDER_AMOUNT_MIN = 50000;
const SLIDER_AMOUNT_MAX = 20000000; // ₹2 Crore slider max (up to ₹100 Cr allowed via input)
const SLIDER_RATE_MAX = 24;
const SLIDER_EXTRA_MAX = 50000;

function getSliderPercent(value, min, max) {
  if (!Number.isFinite(value) || value <= min) {
    return 0;
  }
  if (value >= max) {
    return 100;
  }
  return ((value - min) / (max - min)) * 100;
}

function ErrorMessage({ id, message }) {
  return (
    <p id={id} className="field-error" role="alert">
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span>{message}</span>
    </p>
  );
}

export function LoanForm({
  values,
  errors,
  touched,
  canPin,
  onFieldChange,
  onSliderChange,
  onFieldBlur,
  onTenureUnitChange,
  onCalculate,
  onPinComparison,
  onReset,
}) {
  const showAmountError = Boolean(touched.loanAmount && errors.loanAmount);
  const showRateError = Boolean(touched.interestRate && errors.interestRate);
  const showTenureError = Boolean(touched.tenure && errors.tenure);
  const showExtraError = Boolean(touched.extraPrepayment && errors.extraPrepayment);

  const parsedAmount = Number(values.loanAmount);
  const hasValidAmountPreview =
    !errors.loanAmount &&
    values.loanAmount.trim() !== '' &&
    Number.isFinite(parsedAmount) &&
    parsedAmount > 0;
  const amountScale = hasValidAmountPreview ? formatIndianScale(parsedAmount) : '';

  const parsedRate = Number(values.interestRate);
  const hasValidRate =
    !errors.interestRate &&
    values.interestRate.trim() !== '' &&
    Number.isFinite(parsedRate) &&
    parsedRate >= 0;

  const parsedTenure = Number(values.tenure);
  const hasValidTenurePreview =
    !errors.tenure &&
    values.tenure.trim() !== '' &&
    Number.isFinite(parsedTenure) &&
    parsedTenure > 0;

  const convertedMonths = hasValidTenurePreview
    ? convertTenureToMonths(parsedTenure, values.tenureUnit)
    : null;

  const parsedExtra =
    values.extraPrepayment.trim() === '' ? 0 : Number(values.extraPrepayment);
  const hasValidExtra =
    !errors.extraPrepayment && Number.isFinite(parsedExtra) && parsedExtra >= 0;

  const amountSliderValue = hasValidAmountPreview
    ? Math.min(Math.max(parsedAmount, SLIDER_AMOUNT_MIN), SLIDER_AMOUNT_MAX)
    : SLIDER_AMOUNT_MIN;
  const amountProgress = hasValidAmountPreview
    ? getSliderPercent(amountSliderValue, SLIDER_AMOUNT_MIN, SLIDER_AMOUNT_MAX)
    : 0;

  const rateSliderValue = hasValidRate
    ? Math.min(Math.max(parsedRate, 0), SLIDER_RATE_MAX)
    : 0;
  const rateProgress = hasValidRate
    ? getSliderPercent(rateSliderValue, 0, SLIDER_RATE_MAX)
    : 0;

  const tenureSliderMax = values.tenureUnit === 'years' ? 30 : 360;
  const tenureSliderValue = hasValidTenurePreview
    ? Math.min(Math.max(parsedTenure, 1), tenureSliderMax)
    : 1;
  const tenureProgress = hasValidTenurePreview
    ? getSliderPercent(tenureSliderValue, 1, tenureSliderMax)
    : 0;

  const extraSliderValue = hasValidExtra
    ? Math.min(Math.max(parsedExtra, 0), SLIDER_EXTRA_MAX)
    : 0;
  const extraProgress = hasValidExtra
    ? getSliderPercent(extraSliderValue, 0, SLIDER_EXTRA_MAX)
    : 0;

  return (
    <section className="card form-card" aria-label="Loan parameters">
      <form className="loan-form" onSubmit={onCalculate} noValidate>
        {/* Loan Amount */}
        <div className="form-group">
          <div className="label-row">
            <label htmlFor="loanAmount" className="form-label">
              Loan Amount <span className="required-mark" aria-hidden="true">*</span>
            </label>
            {amountScale && <span className="scale-chip">{amountScale}</span>}
          </div>

          <div className={`input-wrapper ${showAmountError ? 'has-error' : ''}`}>
            <span className="input-affix input-prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id="loanAmount"
              name="loanAmount"
              type="text"
              inputMode="decimal"
              className="form-input"
              placeholder="e.g. 2500000"
              value={values.loanAmount}
              onChange={(e) => onFieldChange('loanAmount', e.target.value)}
              onBlur={() => onFieldBlur('loanAmount')}
              aria-required="true"
              aria-invalid={showAmountError}
              aria-describedby={showAmountError ? 'loanAmount-error' : 'loanAmount-hint'}
              autoComplete="off"
            />
          </div>

          <div className="slider-block">
            <input
              type="range"
              className="range-slider"
              aria-label="Loan amount slider"
              min={SLIDER_AMOUNT_MIN}
              max={SLIDER_AMOUNT_MAX}
              step={50000}
              value={amountSliderValue}
              style={{ '--slider-progress': `${amountProgress}%` }}
              onChange={(e) => onSliderChange('loanAmount', e.target.value)}
            />
            <div className="slider-ticks" aria-hidden="true">
              <span>₹50K</span>
              <span>₹50L</span>
              <span>₹1Cr</span>
              <span>₹2Cr</span>
            </div>
          </div>

          {showAmountError ? (
            <ErrorMessage id="loanAmount-error" message={errors.loanAmount} />
          ) : (
            <p id="loanAmount-hint" className="sr-only">
              Minimum loan amount is {formatINR(MIN_LOAN_AMOUNT)}
            </p>
          )}
        </div>

        {/* Interest Rate */}
        <div className="form-group">
          <div className="label-row">
            <label htmlFor="interestRate" className="form-label">
              Interest Rate <span className="required-mark" aria-hidden="true">*</span>
            </label>
            {hasValidRate && (
              <span className="scale-chip">
                {parsedRate === 0 ? '0% (No Interest)' : `${parsedRate}% p.a.`}
              </span>
            )}
          </div>

          <div className={`input-wrapper ${showRateError ? 'has-error' : ''}`}>
            <input
              id="interestRate"
              name="interestRate"
              type="text"
              inputMode="decimal"
              className="form-input"
              placeholder="e.g. 8.4"
              value={values.interestRate}
              onChange={(e) => onFieldChange('interestRate', e.target.value)}
              onBlur={() => onFieldBlur('interestRate')}
              aria-required="true"
              aria-invalid={showRateError}
              aria-describedby={showRateError ? 'interestRate-error' : 'interestRate-hint'}
              autoComplete="off"
            />
            <span className="input-affix input-suffix" aria-hidden="true">
              % p.a.
            </span>
          </div>

          <div className="slider-block">
            <input
              type="range"
              className="range-slider"
              aria-label="Interest rate slider"
              min={0}
              max={SLIDER_RATE_MAX}
              step={0.1}
              value={rateSliderValue}
              style={{ '--slider-progress': `${rateProgress}%` }}
              onChange={(e) => onSliderChange('interestRate', e.target.value)}
            />
            <div className="slider-ticks" aria-hidden="true">
              <span>0%</span>
              <span>8%</span>
              <span>16%</span>
              <span>24%</span>
            </div>
          </div>

          {showRateError ? (
            <ErrorMessage id="interestRate-error" message={errors.interestRate} />
          ) : (
            <p id="interestRate-hint" className="sr-only">
              Enter annual interest rate from 0 to 100 percent
            </p>
          )}
        </div>

        {/* Loan Tenure */}
        <div className="form-group">
          <div className="label-row">
            <label htmlFor="tenure" className="form-label">
              Loan Tenure <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <div className="unit-toggle" role="group" aria-label="Tenure unit">
              <button
                type="button"
                className={`unit-btn ${values.tenureUnit === 'years' ? 'active' : ''}`}
                aria-pressed={values.tenureUnit === 'years'}
                onClick={() => onTenureUnitChange('years')}
              >
                Years
              </button>
              <button
                type="button"
                className={`unit-btn ${values.tenureUnit === 'months' ? 'active' : ''}`}
                aria-pressed={values.tenureUnit === 'months'}
                onClick={() => onTenureUnitChange('months')}
              >
                Months
              </button>
            </div>
          </div>

          <div className={`input-wrapper ${showTenureError ? 'has-error' : ''}`}>
            <input
              id="tenure"
              name="tenure"
              type="text"
              inputMode="decimal"
              className="form-input"
              placeholder={values.tenureUnit === 'years' ? 'e.g. 15' : 'e.g. 180'}
              value={values.tenure}
              onChange={(e) => onFieldChange('tenure', e.target.value)}
              onBlur={() => onFieldBlur('tenure')}
              aria-required="true"
              aria-invalid={showTenureError}
              aria-describedby={showTenureError ? 'tenure-error' : 'tenure-hint'}
              autoComplete="off"
            />
            <span className="input-affix input-suffix" aria-hidden="true">
              {values.tenureUnit === 'years' ? 'Yrs' : 'Mos'}
            </span>
          </div>

          <div className="slider-block">
            <input
              type="range"
              className="range-slider"
              aria-label="Loan tenure slider"
              min={1}
              max={tenureSliderMax}
              step={1}
              value={tenureSliderValue}
              style={{ '--slider-progress': `${tenureProgress}%` }}
              onChange={(e) => onSliderChange('tenure', e.target.value)}
            />
            <div className="slider-ticks" aria-hidden="true">
              {values.tenureUnit === 'years' ? (
                <>
                  <span>1 Yr</span>
                  <span>10 Yrs</span>
                  <span>20 Yrs</span>
                  <span>30 Yrs</span>
                </>
              ) : (
                <>
                  <span>1 Mo</span>
                  <span>120 Mos</span>
                  <span>240 Mos</span>
                  <span>360 Mos</span>
                </>
              )}
            </div>
          </div>

          {showTenureError ? (
            <ErrorMessage id="tenure-error" message={errors.tenure} />
          ) : (
            <p id="tenure-hint" className="sr-only">
              {convertedMonths !== null
                ? `${convertedMonths} total months`
                : 'Enter loan tenure'}
            </p>
          )}
        </div>

        {/* Extra Monthly Prepayment */}
        <div className="prepayment-box">
          <div className="label-row">
            <label htmlFor="extraPrepayment" className="form-label prepayment-label">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              <span>Extra Monthly Prepayment</span>
            </label>
            <span className="scale-chip">
              {hasValidExtra ? `${formatINR(parsedExtra, 0)}/mo` : '₹0/mo'}
            </span>
          </div>

          <div className={`input-wrapper ${showExtraError ? 'has-error' : ''}`}>
            <span className="input-affix input-prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id="extraPrepayment"
              name="extraPrepayment"
              type="text"
              inputMode="decimal"
              className="form-input"
              placeholder="0"
              value={values.extraPrepayment}
              onChange={(e) => onFieldChange('extraPrepayment', e.target.value)}
              onBlur={() => onFieldBlur('extraPrepayment')}
              aria-invalid={showExtraError}
              aria-describedby={
                showExtraError ? 'extraPrepayment-error' : 'extraPrepayment-hint'
              }
              autoComplete="off"
            />
          </div>

          <input
            type="range"
            className="range-slider"
            aria-label="Extra monthly prepayment slider"
            min={0}
            max={SLIDER_EXTRA_MAX}
            step={500}
            value={extraSliderValue}
            style={{ '--slider-progress': `${extraProgress}%` }}
            onChange={(e) => onSliderChange('extraPrepayment', e.target.value)}
          />

          {showExtraError ? (
            <ErrorMessage id="extraPrepayment-error" message={errors.extraPrepayment} />
          ) : (
            <p id="extraPrepayment-hint" className="prepayment-note">
              Optional part-payment applied directly to principal each month
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Calculate EMI
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={onPinComparison}
            disabled={!canPin}
            title="Pin this scenario to compare below"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>Pin Comparison</span>
          </button>
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            Reset
          </button>
        </div>
      </form>
    </section>
  );
}

export default LoanForm;
