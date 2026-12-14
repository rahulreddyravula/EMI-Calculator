export const MIN_LOAN_AMOUNT = 1000;
export const MAX_LOAN_AMOUNT = 1000000000; // ₹100 Crore upper sanity bound
export const MAX_INTEREST_RATE = 100; // 100% p.a.
export const MAX_TENURE_MONTHS = 600; // 50 years

export const LOAN_PRESETS = [
  {
    id: 'home',
    label: 'Home Loan',
    loanAmount: '2500000',
    interestRate: '8.4',
    tenure: '15',
    tenureUnit: 'years',
    extraPrepayment: '5000',
  },
  {
    id: 'car',
    label: 'Car Loan',
    loanAmount: '800000',
    interestRate: '9.2',
    tenure: '5',
    tenureUnit: 'years',
    extraPrepayment: '0',
  },
  {
    id: 'personal',
    label: 'Personal Loan',
    loanAmount: '300000',
    interestRate: '11.5',
    tenure: '3',
    tenureUnit: 'years',
    extraPrepayment: '0',
  },
  {
    id: 'education',
    label: 'Education Loan',
    loanAmount: '1000000',
    interestRate: '8.8',
    tenure: '7',
    tenureUnit: 'years',
    extraPrepayment: '0',
  },
];

const NUMERIC_PATTERN = /^-?(\d+(\.\d+)?|\.\d+)$/;

/**
 * Formats a numeric value in Indian Rupee (INR) currency format.
 * @param {number} amount
 * @param {number} [decimals=2]
 * @returns {string}
 */
export function formatINR(amount, decimals = 2) {
  if (!Number.isFinite(amount)) {
    return decimals === 0 ? '₹0' : '₹0.00';
  }
  const normalized = Math.abs(amount) < 1e-9 ? 0 : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(normalized);
}

/**
 * Formats an amount into concise Indian scale words (Thousand, Lakh, Crore).
 * @param {number} amount
 * @returns {string}
 */
export function formatIndianScale(amount) {
  if (!Number.isFinite(amount) || amount < 1000) {
    return '';
  }

  const trimDecimals = (val) => Number(val.toFixed(2)).toString();

  if (amount >= 10000000) {
    const crores = amount / 10000000;
    const formatted = trimDecimals(crores);
    return `${formatted} ${Number(formatted) === 1 ? 'Crore' : 'Crores'}`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    const formatted = trimDecimals(lakhs);
    return `${formatted} ${Number(formatted) === 1 ? 'Lakh' : 'Lakhs'}`;
  }
  const thousands = amount / 1000;
  return `${trimDecimals(thousands)} Thousand`;
}

/**
 * Formats months saved into a readable years/months duration string.
 * @param {number} months
 * @returns {string}
 */
export function formatDuration(months) {
  if (!Number.isFinite(months) || months <= 0) {
    return '0 mos';
  }
  const yrs = Math.floor(months / 12);
  const mos = months % 12;
  const parts = [];
  if (yrs > 0) {
    parts.push(`${yrs} ${yrs === 1 ? 'yr' : 'yrs'}`);
  }
  if (mos > 0) {
    parts.push(`${mos} ${mos === 1 ? 'mo' : 'mos'}`);
  }
  return parts.join(' ');
}

/**
 * Parses a raw text input into a finite number, rejecting non-numeric strings.
 * @param {string} rawValue
 * @returns {{ isEmpty: boolean, isValidNumber: boolean, value: number | null }}
 */
function parseNumericInput(rawValue) {
  const trimmed = String(rawValue ?? '').trim();
  if (trimmed === '') {
    return { isEmpty: true, isValidNumber: false, value: null };
  }
  if (!NUMERIC_PATTERN.test(trimmed)) {
    return { isEmpty: false, isValidNumber: false, value: null };
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { isEmpty: false, isValidNumber: false, value: null };
  }
  return { isEmpty: false, isValidNumber: true, value: parsed };
}

/**
 * Validates the loan amount input.
 * @param {string} rawAmount
 * @returns {string} Error message, or empty string if valid.
 */
export function validateLoanAmount(rawAmount) {
  const { isEmpty, isValidNumber, value } = parseNumericInput(rawAmount);

  if (isEmpty) {
    return 'Loan amount is required.';
  }
  if (!isValidNumber) {
    return 'Please enter a valid numeric loan amount.';
  }
  if (value < 0) {
    return 'Loan amount cannot be negative.';
  }
  if (value === 0) {
    return 'Loan amount must be greater than zero.';
  }
  if (value < MIN_LOAN_AMOUNT) {
    return `Minimum loan amount is ${formatINR(MIN_LOAN_AMOUNT)}.`;
  }
  if (value > MAX_LOAN_AMOUNT) {
    return `Loan amount cannot exceed ${formatINR(MAX_LOAN_AMOUNT)}.`;
  }
  return '';
}

/**
 * Validates the annual interest rate input (0% allowed for zero-interest loans).
 * @param {string} rawRate
 * @returns {string} Error message, or empty string if valid.
 */
export function validateInterestRate(rawRate) {
  const { isEmpty, isValidNumber, value } = parseNumericInput(rawRate);

  if (isEmpty) {
    return 'Interest rate is required.';
  }
  if (!isValidNumber) {
    return 'Please enter a valid numeric interest rate.';
  }
  if (value < 0) {
    return 'Interest rate cannot be negative.';
  }
  if (value > MAX_INTEREST_RATE) {
    return `Interest rate cannot exceed ${MAX_INTEREST_RATE}% per annum.`;
  }
  return '';
}

/**
 * Validates the loan tenure input for the selected unit ('months' or 'years').
 * @param {string} rawTenure
 * @param {'months' | 'years'} tenureUnit
 * @returns {string} Error message, or empty string if valid.
 */
export function validateTenure(rawTenure, tenureUnit) {
  const { isEmpty, isValidNumber, value } = parseNumericInput(rawTenure);

  if (isEmpty) {
    return 'Loan tenure is required.';
  }
  if (!isValidNumber) {
    return 'Please enter a valid numeric loan tenure.';
  }
  if (value < 0) {
    return 'Loan tenure cannot be negative.';
  }
  if (value === 0) {
    return 'Loan tenure must be greater than zero.';
  }

  const totalMonths = tenureUnit === 'years' ? value * 12 : value;
  const roundedMonths = Math.round(totalMonths);
  if (Math.abs(totalMonths - roundedMonths) > 1e-9 || roundedMonths < 1) {
    return tenureUnit === 'years'
      ? 'Tenure in years must equal a whole number of months (e.g. 1, 1.5, 2).'
      : 'Tenure in months must be a whole number of at least 1.';
  }
  if (roundedMonths > MAX_TENURE_MONTHS) {
    return `Maximum loan tenure is ${MAX_TENURE_MONTHS / 12} years (${MAX_TENURE_MONTHS} months).`;
  }
  return '';
}

/**
 * Validates optional extra monthly prepayment input (empty or 0 means no prepayment).
 * @param {string} rawExtra
 * @returns {string} Error message, or empty string if valid.
 */
export function validateExtraPrepayment(rawExtra) {
  const { isEmpty, isValidNumber, value } = parseNumericInput(rawExtra);

  if (isEmpty) {
    return '';
  }
  if (!isValidNumber) {
    return 'Please enter a valid numeric prepayment amount.';
  }
  if (value < 0) {
    return 'Prepayment amount cannot be negative.';
  }
  if (value > MAX_LOAN_AMOUNT) {
    return `Prepayment cannot exceed ${formatINR(MAX_LOAN_AMOUNT)}.`;
  }
  return '';
}

/**
 * Validates all loan form inputs together.
 * @param {{ loanAmount: string, interestRate: string, tenure: string, tenureUnit: 'months' | 'years', extraPrepayment?: string }} inputs
 */
export function validateLoanInputs({
  loanAmount,
  interestRate,
  tenure,
  tenureUnit,
  extraPrepayment = '',
}) {
  const errors = {
    loanAmount: validateLoanAmount(loanAmount),
    interestRate: validateInterestRate(interestRate),
    tenure: validateTenure(tenure, tenureUnit),
    extraPrepayment: validateExtraPrepayment(extraPrepayment),
  };

  const isValid =
    !errors.loanAmount &&
    !errors.interestRate &&
    !errors.tenure &&
    !errors.extraPrepayment;
  return { isValid, errors };
}

/**
 * Converts tenure into total monthly installments.
 * @param {number} tenureValue
 * @param {'months' | 'years'} tenureUnit
 * @returns {number}
 */
export function convertTenureToMonths(tenureValue, tenureUnit) {
  const rawMonths = tenureUnit === 'years' ? tenureValue * 12 : tenureValue;
  return Math.round(rawMonths);
}

/**
 * Calculates reducing-balance EMI, prepayment impact, and yearly/monthly amortization schedules.
 * Handles 0% interest loans via EMI = P / N without division by zero.
 * @param {{ principal: number, annualRate: number, tenureValue: number, tenureUnit: 'months' | 'years', extraPrepayment?: number }} params
 */
export function calculateEMI({
  principal,
  annualRate,
  tenureValue,
  tenureUnit,
  extraPrepayment = 0,
}) {
  const totalMonths = convertTenureToMonths(tenureValue, tenureUnit);

  if (principal <= 0 || totalMonths <= 0 || annualRate < 0 || extraPrepayment < 0) {
    throw new Error('Invalid loan parameters provided for EMI calculation.');
  }

  let monthlyEmi;
  let baseTotalPayment;
  let baseTotalInterest;

  if (annualRate === 0) {
    monthlyEmi = principal / totalMonths;
    baseTotalPayment = principal;
    baseTotalInterest = 0;
  } else {
    const monthlyRate = annualRate / 12 / 100;
    const growthFactor = Math.pow(1 + monthlyRate, totalMonths);
    monthlyEmi = (principal * monthlyRate * growthFactor) / (growthFactor - 1);
    baseTotalPayment = monthlyEmi * totalMonths;
    baseTotalInterest = Math.max(0, baseTotalPayment - principal);
  }

  const monthlyRate = annualRate / 12 / 100;
  const monthlySchedule = [];
  let balance = principal;
  let actualTotalInterest = 0;
  let actualTotalPayment = 0;

  for (let month = 1; month <= totalMonths && balance > 1e-6; month += 1) {
    const interestPaid = annualRate === 0 ? 0 : balance * monthlyRate;
    const plannedPayment = monthlyEmi + extraPrepayment;
    const payoffRequired = balance + interestPaid;

    let principalPaid;
    let totalPaid;

    if (payoffRequired <= plannedPayment + 1e-6 || (month === totalMonths && extraPrepayment === 0)) {
      principalPaid = balance;
      totalPaid = payoffRequired;
      balance = 0;
    } else {
      principalPaid = Math.max(0, plannedPayment - interestPaid);
      if (principalPaid > balance) {
        principalPaid = balance;
        totalPaid = balance + interestPaid;
        balance = 0;
      } else {
        totalPaid = plannedPayment;
        balance = Math.max(0, balance - principalPaid);
      }
    }

    actualTotalInterest += interestPaid;
    actualTotalPayment += totalPaid;

    monthlySchedule.push({
      period: `Month ${month}`,
      month,
      principalPaid,
      interestPaid,
      totalPaid,
      balance,
    });
  }

  const yearlySchedule = [];
  for (let i = 0; i < monthlySchedule.length; i += 12) {
    const chunk = monthlySchedule.slice(i, i + 12);
    const yearNumber = Math.floor(i / 12) + 1;
    const principalPaid = chunk.reduce((sum, row) => sum + row.principalPaid, 0);
    const interestPaid = chunk.reduce((sum, row) => sum + row.interestPaid, 0);
    const totalPaid = chunk.reduce((sum, row) => sum + row.totalPaid, 0);
    const endingBalance = chunk[chunk.length - 1].balance;

    yearlySchedule.push({
      period: `Year ${yearNumber}`,
      year: yearNumber,
      principalPaid,
      interestPaid,
      totalPaid,
      balance: endingBalance,
    });
  }

  const hasPrepayment = extraPrepayment > 0;
  const totalInterest = hasPrepayment ? Math.max(0, actualTotalInterest) : baseTotalInterest;
  const totalPayment = hasPrepayment ? actualTotalPayment : baseTotalPayment;
  const actualMonths = monthlySchedule.length;
  const monthsSaved = hasPrepayment ? Math.max(0, totalMonths - actualMonths) : 0;
  const interestSaved = hasPrepayment ? Math.max(0, baseTotalInterest - totalInterest) : 0;

  return {
    monthlyEmi,
    totalMonthlyOutflow: monthlyEmi + extraPrepayment,
    extraPrepayment,
    totalInterest,
    totalPayment,
    baseTotalInterest,
    baseTotalPayment,
    interestSaved,
    totalMonths,
    actualMonths,
    monthsSaved,
    principal,
    annualRate,
    monthlySchedule,
    yearlySchedule,
  };
}

/**
 * Serializes an amortization schedule array into a clean CSV string.
 * @param {Array<{ period: string, principalPaid: number, interestPaid: number, totalPaid: number, balance: number }>} rows
 * @returns {string}
 */
export function buildScheduleCsv(rows) {
  const header = ['Period', 'Principal (INR)', 'Interest (INR)', 'Total Paid (INR)', 'Remaining Balance (INR)'];
  const escapeCell = (val) => {
    const str = String(val);
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  const lines = [header.join(',')];
  for (const row of rows) {
    lines.push(
      [
        escapeCell(row.period),
        row.principalPaid.toFixed(2),
        row.interestPaid.toFixed(2),
        row.totalPaid.toFixed(2),
        row.balance.toFixed(2),
      ].join(','),
    );
  }
  return lines.join('\n');
}
