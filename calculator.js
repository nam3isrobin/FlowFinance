export const MODES = {
  sip: {
    title: 'Build your SIP', kicker: 'Investment planner', result: 'Projected wealth',
    amountLabel: 'Monthly investment', amountHint: 'per month', rateLabel: 'Expected annual return', rateHint: 'estimated',
    defaults: [25000, 12, 15], limits: [[500, 500000, 500], [1, 30, .1], [1, 40, 1]],
    presets: { starter: [5000, 10, 10], steady: [25000, 12, 15], ambitious: [75000, 14, 20] }
  },
  emi: {
    title: 'Estimate your EMI', kicker: 'Monthly payment planner', result: 'Monthly EMI',
    amountLabel: 'Loan amount', amountHint: 'principal', rateLabel: 'Annual interest rate', rateHint: 'lending rate',
    defaults: [2500000, 8.5, 20], limits: [[100000, 20000000, 50000], [1, 24, .1], [1, 30, 1]],
    presets: { starter: [500000, 9, 5], steady: [2500000, 8.5, 20], ambitious: [7500000, 8, 25] }
  },
  loan: {
    title: 'Understand your loan', kicker: 'Total cost planner', result: 'Total repayment',
    amountLabel: 'Borrowed amount', amountHint: 'principal', rateLabel: 'Annual interest rate', rateHint: 'lending rate',
    defaults: [1000000, 10, 7], limits: [[50000, 20000000, 50000], [1, 24, .1], [1, 30, 1]],
    presets: { starter: [300000, 11, 3], steady: [1000000, 10, 7], ambitious: [5000000, 8.5, 15] }
  }
};

export function inr(value, precise = false) {
  if (!Number.isFinite(value)) return '₹0';
  if (!precise && value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (!precise && value >= 100000) return `₹${(value / 100000).toFixed(2)}L`;
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function calculate(mode, amount, annualRate, years) {
  const months = years * 12;
  const monthlyRate = annualRate / 1200;
  const series = [];
  let primary, principal, secondary, monthly;

  if (mode === 'sip') {
    primary = monthlyRate === 0 ? amount * months : amount * (((1 + monthlyRate) ** months - 1) / monthlyRate) * (1 + monthlyRate);
    principal = amount * months;
    secondary = primary - principal;
    for (let y = 0; y <= years; y++) {
      const n = y * 12;
      const total = n === 0 ? 0 : amount * (((1 + monthlyRate) ** n - 1) / monthlyRate) * (1 + monthlyRate);
      series.push({ year: y, principal: amount * n, total });
    }
  } else {
    monthly = monthlyRate === 0 ? amount / months : amount * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1);
    const totalPaid = monthly * months;
    primary = mode === 'emi' ? monthly : totalPaid;
    principal = amount;
    secondary = totalPaid - amount;
    let balance = amount;
    for (let y = 0; y <= years; y++) {
      const paidMonths = y * 12;
      let paidPrincipal = 0;
      if (paidMonths > 0) {
        const remaining = monthlyRate === 0 ? amount - monthly * paidMonths : amount * (1 + monthlyRate) ** paidMonths - monthly * (((1 + monthlyRate) ** paidMonths - 1) / monthlyRate);
        paidPrincipal = amount - Math.max(0, remaining);
        balance = Math.max(0, remaining);
      }
      series.push({ year: y, principal: paidPrincipal, total: monthly * paidMonths, balance });
    }
  }
  return { amount, annualRate, years, primary, principal, secondary, monthly, series };
}
