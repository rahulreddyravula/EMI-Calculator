import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildScheduleCsv,
  calculateEMI,
  convertTenureToMonths,
  formatDuration,
  formatIndianScale,
  formatINR,
  validateLoanInputs,
} from '../src/utils/emiCalculator.js';

test('calculates standard reducing-balance EMI accurately', () => {
  const result = calculateEMI({
    principal: 500000,
    annualRate: 10,
    tenureValue: 5,
    tenureUnit: 'years',
  });

  assert.equal(result.totalMonths, 60);
  assert.equal(result.actualMonths, 60);
  assert.equal(Number(result.monthlyEmi.toFixed(2)), 10623.52);
  assert.equal(Number(result.totalInterest.toFixed(2)), 137411.34);
  assert.equal(Number(result.totalPayment.toFixed(2)), 637411.34);
  assert.equal(result.yearlySchedule.length, 5);
  assert.equal(Number(result.yearlySchedule[4].balance.toFixed(2)), 0);
});

test('handles 0% interest rate without division by zero', () => {
  const result = calculateEMI({
    principal: 120000,
    annualRate: 0,
    tenureValue: 12,
    tenureUnit: 'months',
  });

  assert.equal(result.totalMonths, 12);
  assert.equal(result.monthlyEmi, 10000);
  assert.equal(result.totalInterest, 0);
  assert.equal(result.totalPayment, 120000);
});

test('models extra monthly prepayment savings and early payoff accurately', () => {
  const result = calculateEMI({
    principal: 2500000,
    annualRate: 8.4,
    tenureValue: 15,
    tenureUnit: 'years',
    extraPrepayment: 5000,
  });

  assert.equal(result.totalMonths, 180);
  assert.equal(result.actualMonths, 130);
  assert.equal(result.monthsSaved, 50);
  assert.equal(formatDuration(result.monthsSaved), '4 yrs 2 mos');
  assert.equal(Number(result.monthlyEmi.toFixed(2)), 24472.17);
  assert.equal(Math.round(result.interestSaved), 598810);
  assert.equal(Math.round(result.totalInterest), 1306180);
  assert.equal(Math.round(result.totalPayment), 3806180);
  assert.equal(Number(result.monthlySchedule[result.monthlySchedule.length - 1].balance.toFixed(2)), 0);
});

test('converts years and fractional years to whole months', () => {
  assert.equal(convertTenureToMonths(5, 'years'), 60);
  assert.equal(convertTenureToMonths(1.5, 'years'), 18);
  assert.equal(convertTenureToMonths(24, 'months'), 24);
});

test('validates mandatory, negative, zero, minimum, and non-numeric inputs', () => {
  const emptyCheck = validateLoanInputs({
    loanAmount: '',
    interestRate: '',
    tenure: '',
    tenureUnit: 'years',
    extraPrepayment: '',
  });
  assert.equal(emptyCheck.isValid, false);
  assert.ok(emptyCheck.errors.loanAmount);
  assert.ok(emptyCheck.errors.interestRate);
  assert.ok(emptyCheck.errors.tenure);
  assert.equal(emptyCheck.errors.extraPrepayment, '');

  const invalidCheck = validateLoanInputs({
    loanAmount: '-500',
    interestRate: 'abc',
    tenure: '12.5',
    tenureUnit: 'months',
    extraPrepayment: '-10',
  });
  assert.equal(invalidCheck.isValid, false);
  assert.match(invalidCheck.errors.loanAmount, /negative/i);
  assert.match(invalidCheck.errors.interestRate, /numeric/i);
  assert.match(invalidCheck.errors.tenure, /whole number/i);
  assert.match(invalidCheck.errors.extraPrepayment, /negative/i);

  const belowMinCheck = validateLoanInputs({
    loanAmount: '500',
    interestRate: '0',
    tenure: '1.5',
    tenureUnit: 'years',
    extraPrepayment: '0',
  });
  assert.equal(belowMinCheck.isValid, false);
  assert.match(belowMinCheck.errors.loanAmount, /Minimum loan amount/i);
  assert.equal(belowMinCheck.errors.interestRate, '');
  assert.equal(belowMinCheck.errors.tenure, '');
});

test('formats INR currency, Indian scale units, and CSV output', () => {
  assert.equal(formatINR(500000), '₹5,00,000.00');
  assert.equal(formatINR(24472.17), '₹24,472.17');
  assert.equal(formatINR(598810, 0), '₹5,98,810');
  assert.equal(formatIndianScale(2500000), '25 Lakhs');
  assert.equal(formatIndianScale(15000000), '1.5 Crores');

  const csv = buildScheduleCsv([
    { period: 'Year 1', principalPaid: 1000, interestPaid: 100, totalPaid: 1100, balance: 9000 },
  ]);
  assert.match(csv, /^Period,Principal \(INR\),Interest \(INR\),Total Paid \(INR\),Remaining Balance \(INR\)/);
  assert.match(csv, /Year 1,1000\.00,100\.00,1100\.00,9000\.00/);
});
