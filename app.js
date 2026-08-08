import { MODES, calculate, inr } from './calculator.js';
import { drawChart, setupChartInteractions } from './chart.js';
import { initScene } from './scene.js';

let mode = 'sip';
let lastSeries = [];
const $ = (id) => document.getElementById(id);
const amountInput = $('amount-input');
const rateInput = $('rate-input');
const yearsInput = $('years-input');
const inputs = [amountInput, rateInput, yearsInput];
const ranges = [$('amount-range'), $('rate-range'), $('years-range')];
const chart = $('projection-chart');

function values() { 
  return inputs.map((el) => Math.max(Number(el.min), Math.min(Number(el.max), Number(el.value) || 0))); 
}

function updateRange(range) {
  const pct = ((Number(range.value) - Number(range.min)) / (Number(range.max) - Number(range.min))) * 100;
  range.style.setProperty('--value', `${pct}%`);
}

function render() {
  const [amount, annualRate, years] = values();
  const result = calculate(mode, amount, annualRate, years);
  lastSeries = result.series;
  
  $('primary-result').textContent = inr(result.primary);
  $('result-caption').textContent = mode === 'emi' ? `for ${result.years} years` : mode === 'loan' ? `${inr(result.monthly)} per month` : `after ${result.years} years`;
  $('principal-label').textContent = mode === 'sip' ? 'Invested' : 'Principal';
  $('returns-label').textContent = mode === 'sip' ? 'Estimated returns' : 'Total interest';
  $('principal-value').textContent = inr(result.principal);
  $('returns-value').textContent = inr(result.secondary);
  const growth = result.principal ? (result.secondary / result.principal) * 100 : 0;
  $('growth-badge').innerHTML = `<i data-lucide="${mode === 'sip' ? 'arrow-up-right' : 'percent'}"></i><span>${mode === 'sip' ? '+' : ''}${growth.toFixed(0)}%</span>`;

  if (mode === 'sip') {
    $('insight-title').textContent = 'Time is your strongest multiplier.';
    $('insight-copy').textContent = `Your estimated gains are ${inr(result.secondary)}—${growth.toFixed(0)}% of everything you put in.`;
  } else {
    $('insight-title').textContent = mode === 'emi' ? 'Balance comfort with tenure.' : 'See the full cost, not just the rate.';
    $('insight-copy').textContent = `Over ${result.years} years, interest adds ${inr(result.secondary)} to the amount borrowed.`;
  }

  const currentValues = values();
  const presets = MODES[mode].presets;
  let activePreset = null;
  for (const [key, presetValues] of Object.entries(presets)) {
    if (presetValues.every((val, idx) => val === currentValues[idx])) {
      activePreset = key;
      break;
    }
  }
  document.querySelectorAll('#quick-presets button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.preset === activePreset);
  });

  ranges.forEach(updateRange);
  lucide.createIcons();
  
  drawChart(chart, lastSeries);
}

function configureMode(nextMode) {
  mode = nextMode;
  const config = MODES[mode];
  document.querySelectorAll('.tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.mode === mode));
  $('mode-title').textContent = config.title;
  $('mode-kicker').textContent = config.kicker;
  $('result-kicker').textContent = config.result;
  $('amount-label').textContent = config.amountLabel;
  $('amount-hint').textContent = config.amountHint;
  document.querySelector('label[for="rate-input"]').textContent = config.rateLabel;
  $('rate-hint').textContent = config.rateHint;
  
  inputs.forEach((input, index) => {
    const [min, max, step] = config.limits[index];
    Object.assign(input, { min, max, step, value: config.defaults[index] });
    Object.assign(ranges[index], { min, max, step, value: config.defaults[index] });
  });
  
  const amountMax = config.limits[0][1];
  document.querySelector('[data-field="amount"] .range-limits').innerHTML = `<span>${inr(config.limits[0][0])}</span><span>${inr(amountMax)}</span>`;
  document.querySelector('.field:nth-child(2) .range-limits').innerHTML = `<span>${config.limits[1][0]}%</span><span>${config.limits[1][1]}%</span>`;
  document.querySelector('.field:nth-child(3) .range-limits').innerHTML = `<span>1 year</span><span>${config.limits[2][1]} years</span>`;
  
  render();
}

inputs.forEach((input, index) => input.addEventListener('input', () => {
  ranges[index].value = input.value;
  render();
}));

ranges.forEach((range, index) => range.addEventListener('input', () => {
  inputs[index].value = range.value;
  render();
}));

document.querySelectorAll('.tab').forEach((tab) => tab.addEventListener('click', () => configureMode(tab.dataset.mode)));
$('reset-button').addEventListener('click', () => configureMode(mode));

$('quick-presets').addEventListener('click', (event) => {
  const preset = event.target.dataset.preset;
  if (!preset) return;
  MODES[mode].presets[preset].forEach((value, index) => { 
    inputs[index].value = value; 
    ranges[index].value = value; 
  });
  render();
});

function summaryText() {
  const [amount, annualRate, years] = values();
  const r = calculate(mode, amount, annualRate, years);
  return `${mode.toUpperCase()} calculation: ${MODES[mode].result} ${inr(r.primary, true)}; principal ${inr(r.principal, true)}; ${mode === 'sip' ? 'estimated returns' : 'total interest'} ${inr(r.secondary, true)} over ${r.years} years at ${r.annualRate}% p.a.`;
}

$('copy-button').addEventListener('click', async () => {
  await navigator.clipboard.writeText(summaryText());
  const label = $('copy-button').querySelector('span');
  label.textContent = 'Copied';
  setTimeout(() => { label.textContent = 'Copy summary'; }, 1400);
});

$('download-button').addEventListener('click', () => {
  const rows = [['Year', mode === 'sip' ? 'Contributed' : 'Principal paid', mode === 'sip' ? 'Projected value' : 'Total paid']];
  lastSeries.forEach((point) => rows.push([point.year, Math.round(point.principal), Math.round(point.total)]));
  const blob = new Blob([rows.map((row) => row.join(',')).join('\n')], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob); 
  link.download = `${mode}-projection.csv`; 
  link.click();
  URL.revokeObjectURL(link.href);
});

setupChartInteractions(chart, $('chart-tooltip'));
window.addEventListener('resize', () => drawChart(chart, lastSeries));

window.addEventListener('scroll', () => {
  const header = document.querySelector('.topbar');
  if (header) {
    header.classList.toggle('scrolled', window.scrollY > 15);
  }
});

lucide.createIcons();
configureMode('sip');
initScene('liquid-scene');
