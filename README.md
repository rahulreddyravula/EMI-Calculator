<<<<<<< HEAD
# Smart Loan & EMI Planner — Credit Samadhaan Assignment

A production-ready, responsive Loan & EMI Planner web application built with **React.js** and **Vite**. Designed for accurate reducing-balance EMI calculations, extra monthly prepayment modeling, full amortization schedules with CSV export, side-by-side scenario comparison, strict input validation, and Indian Rupee (`₹`) formatting.

## Features

- **Loan Type Presets**: Quick-switch tabs for **Home Loan**, **Car Loan**, **Personal Loan**, and **Education Loan** with realistic defaults.
- **Accurate EMI Calculation**: Implements the standard reducing-balance EMI formula for interest-bearing loans and safely handles `0%` interest loans (`EMI = P / N`) without division-by-zero errors.
- **Extra Monthly Prepayment Modeling**: Computes exact interest saved, months saved (early debt-free timeline), and total monthly outflow when optional monthly prepayments are applied directly to principal.
- **Amortization Schedule & CSV Export**: Interactive schedule table with **Yearly**, **First 12 Mos**, and **All Months** views, totals summary row, print-friendly styling, and one-click **CSV** download.
- **Side-by-Side Scenario Comparison**: Pin multiple loan configurations via **Pin Comparison**, automatically highlighting the scenario with the **Lowest Interest**.
- **Flexible Loan Tenure & Synced Sliders**: Supports **Years** and **Months** with automatic conversion, Indian scale chips (`Lakhs`, `Crores`), and synced range sliders alongside numeric inputs.
- **Comprehensive Input Validation & Error Boundary**: Rejects empty required fields, non-numeric characters, negative numbers, zero loan amount/tenure, values below minimum (`₹1,000.00`), and fractional months, wrapped in a graceful React `ErrorBoundary`.
- **Reset & Quick Recovery**: Clears all inputs, validation errors, active preset selection, and displayed results cleanly, with a **Load Sample Home Loan** option in the empty state.

## Technologies Used

- **React 19** (`useState` Hook, Error Boundary)
- **JavaScript (ES6+)**
- **HTML5 & CSS3** (CSS Custom Properties, Grid, Flexbox, `@media print`)
- **Vite** (Development server and production bundler)
- **Node Built-in Test Runner** (`node:test`) for calculation & validation unit tests

## EMI Calculation Formula

### Standard Reducing-Balance Formula ($R > 0$)

$$
\text{EMI} = \frac{P \times R \times (1 + R)^N}{(1 + R)^N - 1}
$$

Where:
- **P** = Principal loan amount (`₹`)
- **R** = Monthly interest rate (`Annual Interest Rate / 12 / 100`)
- **N** = Total number of monthly installments (`Years × 12` when entered in years)

### Zero-Interest Case ($R = 0$)

$$
\text{EMI} = \frac{P}{N}
$$

### Totals & Prepayments

- **Total Payment Amount** = $\text{EMI} \times N$ (or sum of monthly amortization payments when prepayments are active)
- **Total Interest Payable** = $\text{Total Payment Amount} - P$

## Input Validation Rules

| Field | Validation Rules |
| --- | --- |
| **Loan Amount (`₹`)** | Required, numeric, positive, minimum `₹1,000.00`, maximum `₹1,00,00,00,000.00` |
| **Interest Rate (`%`)** | Required, numeric (decimals supported), `0%` to `100%` per annum |
| **Loan Tenure** | Required, numeric, positive, must equal whole monthly installments (`1` to `600` months / `50` years) |
| **Extra Prepayment (`₹`)** | Optional, numeric, non-negative (`0` or blank means no extra prepayment) |

## Example Calculation

- **Loan Amount (`P`)**: `₹25,00,000` (`25 Lakhs`)
- **Annual Interest Rate**: `8.4%` (`R = 8.4 / 12 / 100 = 0.007`)
- **Loan Tenure**: `15 Years` (`180 months`)
- **Extra Monthly Prepayment**: `₹5,000/mo`

Results:
- **Monthly EMI (Base)**: `₹24,472.17` (`₹29,472.17` total monthly outflow)
- **Interest Saved**: `₹5,98,810` (`Debt-free 4 yrs 2 mos early` — `130 actual months`)
- **Interest Payable**: `₹13,06,180`
- **Total Payment Amount**: `₹38,06,180`

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation & Running Locally

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the local URL shown in the terminal (typically `http://localhost:5173`) in your browser.

### Testing, Linting & Production Build

```bash
# Run automated unit tests
npm test

# Run linter
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Folder Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── EMIResults.jsx
│   │   ├── ErrorBoundary.jsx
│   │   ├── Header.jsx
│   │   └── LoanForm.jsx
│   ├── utils/
│   │   └── emiCalculator.js
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   └── emiCalculator.test.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Disclaimer

Estimates are illustrative and subject to lender terms, interest rates, and applicable charges.
=======
# EMI-Calculator
EMI Calculator
>>>>>>> 6c586f8f0931cd7b16e2dadf8a5ee589ad90610a
