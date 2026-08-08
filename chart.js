import { inr } from './calculator.js';

let chartPoints = [];

export function drawChart(chart, lastSeries) {
  const chartCtx = chart.getContext('2d');
  const rect = chart.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  chart.width = Math.max(1, rect.width * dpr); 
  chart.height = Math.max(1, rect.height * dpr);
  chartCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width, h = rect.height, pad = { l: 8, r: 8, t: 14, b: 22 };
  const max = Math.max(...lastSeries.map((p) => p.total), 1);
  const x = (i) => pad.l + (i / Math.max(lastSeries.length - 1, 1)) * (w - pad.l - pad.r);
  const y = (value) => h - pad.b - (value / max) * (h - pad.t - pad.b);
  chartCtx.clearRect(0, 0, w, h);
  chartCtx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border');
  chartCtx.lineWidth = 1;
  for (let i = 0; i < 4; i++) { 
    const gy = pad.t + i * (h - pad.t - pad.b) / 3; 
    chartCtx.beginPath(); 
    chartCtx.moveTo(pad.l, gy); 
    chartCtx.lineTo(w - pad.r, gy); 
    chartCtx.stroke(); 
  }
  const gradient = chartCtx.createLinearGradient(0, pad.t, 0, h - pad.b);
  gradient.addColorStop(0, 'rgba(255, 59, 92, .34)'); 
  gradient.addColorStop(1, 'rgba(255, 59, 92, 0)');
  
  chartCtx.beginPath(); 
  lastSeries.forEach((p, i) => i ? chartCtx.lineTo(x(i), y(p.total)) : chartCtx.moveTo(x(i), y(p.total)));
  chartCtx.lineTo(x(lastSeries.length - 1), h - pad.b); 
  chartCtx.lineTo(pad.l, h - pad.b); 
  chartCtx.closePath(); 
  chartCtx.fillStyle = gradient; 
  chartCtx.fill();
  
  chartCtx.beginPath(); 
  lastSeries.forEach((p, i) => i ? chartCtx.lineTo(x(i), y(p.total)) : chartCtx.moveTo(x(i), y(p.total)));
  chartCtx.strokeStyle = '#ff3b5c'; 
  chartCtx.lineWidth = 2.5; 
  chartCtx.lineJoin = 'round'; 
  chartCtx.stroke();
  
  chartCtx.beginPath(); 
  lastSeries.forEach((p, i) => i ? chartCtx.lineTo(x(i), y(p.principal)) : chartCtx.moveTo(x(i), y(p.principal)));
  chartCtx.strokeStyle = '#fb7185'; 
  chartCtx.lineWidth = 1.5; 
  chartCtx.setLineDash([5, 5]); 
  chartCtx.stroke(); 
  chartCtx.setLineDash([]);
  
  chartCtx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--muted'); 
  chartCtx.font = '10px Inter';
  chartCtx.fillText('Now', pad.l, h - 5); 
  chartCtx.textAlign = 'right'; 
  chartCtx.fillText(`${lastSeries.length - 1}y`, w - pad.r, h - 5); 
  chartCtx.textAlign = 'left';
  
  chartPoints = lastSeries.map((p, i) => ({ x: x(i), y: y(p.total), point: p }));
  return chartPoints;
}

export function setupChartInteractions(chart, tooltipElement) {
  chart.addEventListener('pointermove', (event) => {
    if (!chartPoints.length) return;
    const rect = chart.getBoundingClientRect(); 
    const mx = event.clientX - rect.left;
    const nearest = chartPoints.reduce((a, b) => Math.abs(b.x - mx) < Math.abs(a.x - mx) ? b : a);
    tooltipElement.hidden = false; 
    tooltipElement.style.left = `${nearest.x}px`; 
    tooltipElement.style.top = `${nearest.y}px`;
    tooltipElement.textContent = `Year ${nearest.point.year}: ${inr(nearest.point.total)}`;
  });
  chart.addEventListener('pointerleave', () => { 
    tooltipElement.hidden = true; 
  });
}
