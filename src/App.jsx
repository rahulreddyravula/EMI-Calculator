import { useState } from 'react';
import Header from './components/Header';
import LoanForm from './components/LoanForm';
import EMIResults from './components/EMIResults';
import {
  calculateEMI,
  LOAN_PRESETS,
  validateExtraPrepayment,
  validateInterestRate,
  validateLoanAmount,
  validateLoanInputs,
  validateTenure,
} from './utils/emiCalculator';
import './App.css';

const DEFAULT_PRESET = LOAN_PRESETS[0];

const EMPTY_VALUES = {
  loanAmount: '',
  interestRate: '',
  tenure: '',
  tenureUnit: 'years',
  extraPrepayment: '',
};

const EMPTY_ERRORS = {
  loanAmount: '',
  interestRate: '',
  tenure: '',
  extraPrepayment: '',
};

const ALL_UNTOUCHED = {
  loanAmount: false,
  interestRate: false,
  tenure: false,
  extraPrepayment: false,
};

function getFieldError(field, value, tenureUnit) {
  if (field === 'loanAmount') {
    return validateLoanAmount(value);
  }
  if (field === 'interestRate') {
    return validateInterestRate(value);
  }
  if (field === 'tenure') {
    return validateTenure(value, tenureUnit);
  }
  if (field === 'extraPrepayment') {
    return validateExtraPrepayment(value);
  }
  return '';
}

function hasImmediateCharacterError(value) {
  const trimmed = value.trim();
  if (trimmed === '') {
    return false;
  }
  return !/^\d+(\.\d*)?$|^\.\d*$/.test(trimmed);
}

function buildResultFromValues(values) {
  const extraRaw = values.extraPrepayment.trim();
  return calculateEMI({
    principal: Number(values.loanAmount.trim()),
    annualRate: Number(values.interestRate.trim()),
    tenureValue: Number(values.tenure.trim()),
    tenureUnit: values.tenureUnit,
    extraPrepayment: extraRaw === '' ? 0 : Number(extraRaw),
  });
}

export function App() {
  const initialValues = {
    loanAmount: DEFAULT_PRESET.loanAmount,
    interestRate: DEFAULT_PRESET.interestRate,
    tenure: DEFAULT_PRESET.tenure,
    tenureUnit: DEFAULT_PRESET.tenureUnit,
    extraPrepayment: DEFAULT_PRESET.extraPrepayment,
  };

  const [activePresetId, setActivePresetId] = useState(DEFAULT_PRESET.id);
  const [formValues, setFormValues] = useState(initialValues);
  const [errors, setErrors] = useState(EMPTY_ERRORS);
  const [touched, setTouched] = useState(ALL_UNTOUCHED);
  const [hasCalculated, setHasCalculated] = useState(true);
  const [results, setResults] = useState(() => buildResultFromValues(initialValues));
  const [pinnedScenarios, setPinnedScenarios] = useState([]);

  const computeFromValues = (nextValues) => {
    const validation = validateLoanInputs(nextValues);
    setErrors(validation.errors);

    if (!validation.isValid) {
      setResults(null);
      return validation;
    }

    setResults(buildResultFromValues(nextValues));
    return validation;
  };

  const handleSelectPreset = (preset) => {
    const nextValues = {
      loanAmount: preset.loanAmount,
      interestRate: preset.interestRate,
      tenure: preset.tenure,
      tenureUnit: preset.tenureUnit,
      extraPrepayment: preset.extraPrepayment,
    };
    setActivePresetId(preset.id);
    setFormValues(nextValues);
    setErrors(EMPTY_ERRORS);
    setTouched(ALL_UNTOUCHED);
    setHasCalculated(true);
    setResults(buildResultFromValues(nextValues));
  };

  const handleFieldChange = (field, value) => {
    setActivePresetId(null);
    const nextValues = { ...formValues, [field]: value };
    setFormValues(nextValues);

    if (hasCalculated) {
      setTouched((prev) => ({ ...prev, [field]: true }));
      computeFromValues(nextValues);
      return;
    }

    const shouldValidateField = touched[field] || hasImmediateCharacterError(value);
    if (shouldValidateField) {
      if (!touched[field]) {
        setTouched((prev) => ({ ...prev, [field]: true }));
      }
      setErrors((prev) => ({
        ...prev,
        [field]: getFieldError(field, value, nextValues.tenureUnit),
      }));
    }
  };

  const handleSliderChange = (field, value) => {
    setActivePresetId(null);
    const nextValues = { ...formValues, [field]: value };
    setFormValues(nextValues);
    setTouched((prev) => ({ ...prev, [field]: true }));

    if (hasCalculated) {
      computeFromValues(nextValues);
      return;
    }

    setErrors((prev) => ({
      ...prev,
      [field]: getFieldError(field, value, nextValues.tenureUnit),
    }));
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({
      ...prev,
      [field]: getFieldError(field, formValues[field], formValues.tenureUnit),
    }));
  };

  const handleTenureUnitChange = (unit) => {
    if (unit === formValues.tenureUnit) {
      return;
    }

    setActivePresetId(null);
    const nextValues = { ...formValues, tenureUnit: unit };
    setFormValues(nextValues);

    if (hasCalculated) {
      computeFromValues(nextValues);
      return;
    }

    if (touched.tenure || formValues.tenure.trim() !== '') {
      setTouched((prev) => ({ ...prev, tenure: true }));
      setErrors((prev) => ({
        ...prev,
        tenure: validateTenure(nextValues.tenure, unit),
      }));
    }
  };

  const handleCalculate = (event) => {
    event.preventDefault();
    setTouched({
      loanAmount: true,
      interestRate: true,
      tenure: true,
      extraPrepayment: true,
    });
    setHasCalculated(true);

    const validation = computeFromValues(formValues);
    if (!validation.isValid) {
      const firstInvalidField = [
        'loanAmount',
        'interestRate',
        'tenure',
        'extraPrepayment',
      ].find((key) => validation.errors[key]);
      if (firstInvalidField) {
        document.getElementById(firstInvalidField)?.focus();
      }
    }
  };

  const handlePinComparison = () => {
    if (!results) {
      return;
    }
    const presetLabel =
      LOAN_PRESETS.find((p) => p.id === activePresetId)?.label ||
      `Scenario ${pinnedScenarios.length + 1}`;
    const newEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: presetLabel,
      principal: results.principal,
      annualRate: results.annualRate,
      extraPrepayment: results.extraPrepayment,
      actualMonths: results.actualMonths,
      monthlyEmi: results.monthlyEmi,
      totalInterest: results.totalInterest,
      totalPayment: results.totalPayment,
    };
    setPinnedScenarios((prev) => [...prev, newEntry]);
  };

  const handleClearPinned = () => {
    setPinnedScenarios([]);
  };

  const handleLoadSample = () => {
    handleSelectPreset(DEFAULT_PRESET);
  };

  const handleRemovePinned = (id) => {
    setPinnedScenarios((prev) => prev.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    setActivePresetId(null);
    setFormValues(EMPTY_VALUES);
    setErrors(EMPTY_ERRORS);
    setTouched(ALL_UNTOUCHED);
    setHasCalculated(false);
    setResults(null);
  };

  const hasAnyError = Boolean(
    errors.loanAmount ||
      errors.interestRate ||
      errors.tenure ||
      errors.extraPrepayment,
  );

  return (
    <div className="app-shell">
      <div className="planner-frame">
        <Header
          presets={LOAN_PRESETS}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
        />

        <main className="main-content">
          <div className="calculator-layout">
            <LoanForm
              values={formValues}
              errors={errors}
              touched={touched}
              canPin={Boolean(results)}
              onFieldChange={handleFieldChange}
              onSliderChange={handleSliderChange}
              onFieldBlur={handleFieldBlur}
              onTenureUnitChange={handleTenureUnitChange}
              onCalculate={handleCalculate}
              onPinComparison={handlePinComparison}
              onReset={handleReset}
            />
            <EMIResults
              result={results}
              hasErrors={hasAnyError}
              hasCalculated={hasCalculated}
              pinnedScenarios={pinnedScenarios}
              onLoadSample={handleLoadSample}
              onRemovePinned={handleRemovePinned}
              onClearPinned={handleClearPinned}
            />
          </div>
        </main>

        <footer className="app-footer">
          <p>
            Credit Samadhaan &bull; Smart Loan &amp; EMI Planner &bull; Estimates are
            illustrative and subject to lender terms
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
