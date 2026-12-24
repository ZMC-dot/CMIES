/* 稳态智擎 · 轻量 SVG 图表与系统拓扑（无第三方依赖） */

let __uid = 0;
const nextUid = (prefix = 'c') => `${prefix}${++__uid}`;

function esc(value) {
  return String(value).replace(/[&<>"']/g, (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
}

function axisFmt(value) {
  const abs = Math.abs(value);
  if (abs >= 10000) return `${(value / 1000).toFixed(0)}k`;
  if (abs >= 1000) return `${(value / 1000).toFixed(1)}k`;
  if (abs >= 100) return value.toFixed(0);
  if (abs >= 10) return Number(value.toFixed(0)).toString();
  if (abs >= 1) return Number(value.toFixed(1)).toString();
  return Number(value.toFixed(2)).toString();
}

function chartScale(min, max, tickCount = 5) {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const ticks = [];
  for (let i = 0; i <= tickCount; i++) ticks.push(min + ((max - min) * i) / tickCount);
  return { min, max, ticks };
}

function smoothLine(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M${points[0].x},${points[0].y}`;
  if (points.length === 2) return `M${points[0].x},${points[0].y} L${points[1].x},${points[1].y}`;
  let d = `M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
}

function chartLine({
  labels,
  series,
  min,
  max,
  width = 820,
  height = 300,
  yTicks = 5,
  area = true,
  xTickEvery = 0,
  showPoints = true,
  unit = '',
  highlight = null,
}) {
  const pad = { l: 48, r: 18, t: 18, b: 32 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;
  const all = series.flatMap((s) => s.values).filter((v) => Number.isFinite(v));
  const rawMin = Math.min(...all);
  const rawMax = Math.max(...all);
  let lo = min;
  let hi = max;
  if (lo === undefined) lo = rawMin >= 0 ? Math.max(0, Math.floor(rawMin * 0.9)) : Math.floor(rawMin * 1.08);
  if (hi === undefined) hi = Math.ceil(rawMax * 1.08);
  if (hi <= lo) hi = lo + 1;
  const y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * plotH;
  const n = labels.length;
  const x = (i) => pad.l + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
  const scale = chartScale(lo, hi, yTicks);
  const defs = [];
  const seriesMarkup = [];

  series.forEach((s, si) => {
    const pts = s.values.map((v, i) => ({ x: x(i), y: y(v), v, i }));
    const path = smoothLine(pts);
    const grad = nextUid('grad');
    const useArea = s.area === undefined ? area : s.area;
    if (useArea) {
      defs.push(`<linearGradient id="${grad}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity="0.26"/><stop offset="0.72" stop-color="${s.color}" stop-opacity="0.035"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`);
    }
    if (useArea) {
      const last = pts[pts.length - 1];
      const first = pts[0];
      const areaPath = `${path} L${last.x.toFixed(2)},${y(lo).toFixed(2)} L${first.x.toFixed(2)},${y(lo).toFixed(2)} Z`;
      seriesMarkup.push(`<path d="${areaPath}" fill="url(#${grad})" class="chart-area" />`);
    }
    seriesMarkup.push(`<path d="${path}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.2}" stroke-linecap="round" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="6 6"' : ''} class="chart-line" />`);
    pts.forEach((p) => {
      const tip = `${s.name} · ${labels[p.i]} · ${p.v}${unit ? ' ' + unit : ''}`;
      if (showPoints) {
        seriesMarkup.push(`<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="${si === 0 ? 2.6 : 2.2}" fill="${s.color}" stroke="var(--surface)" stroke-width="1.2" class="chart-point" />`);
      }
      seriesMarkup.push(`<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="9" fill="transparent" class="chart-hit" data-tip="${esc(tip)}" />`);
    });
  });

  const grid = scale.ticks
    .map((t) => {
      const yy = y(t);
      return `<line x1="${pad.l}" y1="${yy.toFixed(2)}" x2="${width - pad.r}" y2="${yy.toFixed(2)}" class="chart-gridline"/><text x="${pad.l - 10}" y="${(yy + 4).toFixed(2)}" text-anchor="end" class="chart-axis-text">${axisFmt(t)}</text>`;
    })
    .join('');

  const every = xTickEvery || (n <= 8 ? 1 : Math.ceil(n / 8));
  const xLabels = labels
    .map((label, i) => {
      if (i % every !== 0 && i !== n - 1) return '';
      return `<text x="${x(i).toFixed(2)}" y="${height - 9}" text-anchor="middle" class="chart-axis-text">${esc(label)}</text>`;
    })
    .join('');

  const highlightMarkup = highlight !== null && highlight !== undefined
    ? `<rect x="${(pad.l + (n <= 1 ? 0 : (highlight / (n - 1)) * plotW) - plotW / n / 2).toFixed(2)}" y="${pad.t}" width="${(plotW / n).toFixed(2)}" height="${plotH}" class="chart-highlight" />`
    : '';

  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="折线图" preserveAspectRatio="xMidYMid meet">
    <defs>${defs.join('')}</defs>
    <g>${highlightMarkup}${grid}</g>
    <g>${seriesMarkup.join('')}</g>
    <g>${xLabels}</g>
    <line x1="${pad.l}" y1="${height - pad.b}" x2="${width - pad.r}" y2="${height - pad.b}" class="chart-axis-line"/>
  </svg>`;
}

function chartStack({
  labels,
  series,
  demand,
  width = 820,
  height = 310,
  unit = '',
  highlight = null,
  xTickEvery = 0,
  demandLabel = '多能需求',
}) {
  const pad = { l: 48, r: 18, t: 20, b: 34 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;
  const n = labels.length;
  const band = plotW / n;
  const barW = band * 0.62;
  const totals = labels.map((_, i) => sum(series.map((s) => s.values[i])));
  const maxVal = Math.max(...totals, ...(demand || []));
  const minVal = Math.min(0, ...series.flatMap((s) => s.values), ...(demand || []));
  const lo = minVal < 0 ? Math.floor(minVal - 1) : 0;
  const hi = Math.ceil(maxVal * 1.12);
  const y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * plotH;
  const scale = chartScale(lo, hi, 5);
  let bars = '';

  for (let i = 0; i < n; i++) {
    let pos = 0;
    let neg = 0;
    series.forEach((s) => {
      const v = s.values[i];
      if (!v) return;
      const from = v >= 0 ? pos : neg;
      const to = from + v;
      if (v >= 0) pos = to; else neg = to;
      const top = y(Math.max(from, to));
      const h = Math.abs(y(from) - y(to));
      const tip = `${s.name} · ${labels[i]} · ${v > 0 ? '+' : ''}${v}${unit ? ' ' + unit : ''}`;
      bars += `<rect x="${(pad.l + i * band + (band - barW) / 2).toFixed(2)}" y="${top.toFixed(2)}" width="${barW.toFixed(2)}" height="${Math.max(h, 0.4).toFixed(2)}" rx="2" fill="${s.color}" class="stack-seg" data-tip="${esc(tip)}"/>`;
    });
  }

  const grid = scale.ticks
    .map((t) => {
      const yy = y(t);
      return `<line x1="${pad.l}" y1="${yy.toFixed(2)}" x2="${width - pad.r}" y2="${yy.toFixed(2)}" class="chart-gridline"/><text x="${pad.l - 10}" y="${(yy + 4).toFixed(2)}" text-anchor="end" class="chart-axis-text">${axisFmt(t)}</text>`;
    })
    .join('');

  const demandPts = demand ? demand.map((v, i) => ({ x: pad.l + i * band + band / 2, y: y(v), v, i })) : [];
  const demandPath = smoothLine(demandPts);
  const demandMarkup = demand
    ? `<path d="${demandPath}" fill="none" stroke="var(--text)" stroke-width="2" stroke-linecap="round" class="chart-demand-line"/>` +
      demandPts
        .map((p) => `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="3.4" fill="var(--surface)" stroke="var(--text)" stroke-width="1.8" class="chart-demand-point"/><circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="10" fill="transparent" class="chart-hit" data-tip="${esc(demandLabel + ' · ' + labels[p.i] + ' · ' + p.v + (unit ? ' ' + unit : ''))}"/>`)
        .join('')
    : '';

  const every = xTickEvery || (n <= 8 ? 1 : Math.ceil(n / 8));
  const xLabels = labels
    .map((label, i) => (i % every === 0 || i === n - 1 ? `<text x="${(pad.l + i * band + band / 2).toFixed(2)}" y="${height - 10}" text-anchor="middle" class="chart-axis-text">${esc(label)}</text>` : ''))
    .join('');

  const zero = lo < 0 ? `<line x1="${pad.l}" y1="${y(0).toFixed(2)}" x2="${width - pad.r}" y2="${y(0).toFixed(2)}" class="chart-zero-line"/>` : '';
  const highlightMarkup = highlight !== null && highlight !== undefined
    ? `<rect x="${(pad.l + highlight * band).toFixed(2)}" y="${pad.t}" width="${band.toFixed(2)}" height="${plotH}" class="chart-highlight"/>`
    : '';

  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg" role="img" aria-label="堆叠柱状与需求曲线图" preserveAspectRatio="xMidYMid meet">
    <g>${highlightMarkup}${grid}${zero}</g>
    <g>${bars}</g>
    <g>${demandMarkup}</g>
    <g>${xLabels}</g>
    <line x1="${pad.l}" y1="${height - pad.b}" x2="${width - pad.r}" y2="${height - pad.b}" class="chart-axis-line"/>
  </svg>`;
}

function chartSpark(values, color, width = 112, height = 38) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => ({
    x: (i / (values.length - 1 || 1)) * (width - 4) + 2,
    y: height - 4 - ((v - min) / span) * (height - 10),
  }));
  const path = smoothLine(pts);
  const area = `${path} L${width - 2},${height - 2} L2,${height - 2} Z`;
  return `<svg viewBox="0 0 ${width} ${height}" class="spark-svg" aria-hidden="true"><path d="${area}" fill="${color}" opacity="0.12"/><path d="${path}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function chartDonut(items, { size = 190, thickness = 17, centerValue = '', centerLabel = '' } = {}) {
  const total = sum(items.map((i) => i.value)) || 1;
  const r = 61;
  const c = 2 * Math.PI * r;
  const gap = 3.2;
  let offset = 0;
  const segs = items
    .map((item) => {
      const frac = item.value / total;
      const len = Math.max(0, frac * c - gap);
      const seg = `<circle cx="95" cy="95" r="${r}" fill="none" stroke="${item.color}" stroke-width="${thickness}" stroke-linecap="butt" stroke-dasharray="${len.toFixed(2)} ${(c - len).toFixed(2)}" stroke-dashoffset="${(-offset * c).toFixed(2)}" transform="rotate(-90 95 95)" class="donut-seg" data-tip="${esc(item.label + ' · ' + (frac * 100).toFixed(1) + '%')}"/>`;
      offset += frac;
      return seg;
    })
    .join('');
  return `<svg viewBox="0 0 ${size} ${size}" class="chart-svg donut-svg" role="img" aria-label="场景概率分布">
    <circle cx="95" cy="95" r="${r}" fill="none" stroke="var(--track)" stroke-width="${thickness}"/>
    <g>${segs}</g>
    ${centerValue ? `<text x="95" y="93" text-anchor="middle" class="donut-value">${esc(centerValue)}</text>` : ''}
    ${centerLabel ? `<text x="95" y="112" text-anchor="middle" class="donut-label">${esc(centerLabel)}</text>` : ''}
  </svg>`;
}

function chartRing(value, { size = 180, color = 'var(--c-1)', label = '稳态指数', unit = '', digits = 1 } = {}) {
  const r = 68;
  const c = 2 * Math.PI * r;
  const len = (value / 100) * c;
  const angle = (-90 + (value / 100) * 360) * (Math.PI / 180);
  const cx = 90;
  const cy = 90;
  const dotX = cx + Math.cos(angle) * r;
  const dotY = cy + Math.sin(angle) * r;
  return `<svg viewBox="0 0 ${size} ${size}" class="chart-svg ring-svg" role="img" aria-label="${esc(label)} ${value}">
    <circle cx="90" cy="90" r="${r}" fill="none" stroke="var(--track)" stroke-width="10"/>
    <circle cx="90" cy="90" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${len.toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 90 90)" class="ring-progress"/>
    <circle cx="${dotX.toFixed(2)}" cy="${dotY.toFixed(2)}" r="5.6" fill="${color}" stroke="var(--surface)" stroke-width="3"/>
    <text x="90" y="92" text-anchor="middle" class="ring-value">${Number(value).toFixed(digits)}</text>
    <text x="90" y="112" text-anchor="middle" class="ring-label">${esc(label)}</text>
  </svg>`;
}

function chartRadar({ axes, series, max = 100, width = 430, height = 330 }) {
  const cx = width / 2;
  const cy = height / 2 - 4;
  const radius = 95;
  const n = axes.length;
  const point = (i, rr) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr };
  };
  const levels = [0.25, 0.5, 0.75, 1];
  const grid = levels
    .map((lv) => {
      const pts = axes.map((_, i) => point(i, radius * lv)).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      return `<polygon points="${pts}" class="radar-grid"/>`;
    })
    .join('');
  const axesMarkup = axes
    .map((axis, i) => {
      const p = point(i, radius);
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const lp = point(i, radius + 24);
      const anchor = Math.cos(a) > 0.2 ? 'start' : Math.cos(a) < -0.2 ? 'end' : 'middle';
      const dy = Math.sin(a) < -0.75 ? -2 : Math.sin(a) > 0.75 ? 12 : 4;
      return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" class="radar-axis"/><text x="${lp.x.toFixed(1)}" y="${(lp.y + dy).toFixed(1)}" text-anchor="${anchor}" class="radar-label">${esc(axis)}</text>`;
    })
    .join('');
  const seriesMarkup = series
    .map((s) => {
      const pts = s.values.map((v, i) => point(i, (clamp(v, 0, max) / max) * radius));
      const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const dots = pts
        .map((p, i) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="${s.color}" stroke="var(--surface)" stroke-width="1.2"/><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="8" fill="transparent" class="chart-hit" data-tip="${esc(s.name + ' · ' + axes[i] + ' · ' + s.values[i])}"/>`)
        .join('');
      return `<polygon points="${poly}" fill="${s.color}" fill-opacity="0.11" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" class="radar-series"/>${dots}`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg radar-svg" role="img" aria-label="多维能力对比雷达图">${grid}${axesMarkup}${seriesMarkup}</svg>`;
}

function chartScatter({ points, xLabel = '运行成本', yLabel = '碳排放', width = 760, height = 340, xTicks = [35, 39, 43, 47, 51], yTicks = [260, 290, 320, 350] }) {
  const pad = { l: 56, r: 20, t: 32, b: 44 };
  const plotW = width - pad.l - pad.r;
  const plotH = height - pad.t - pad.b;
  const xMin = Math.min(...xTicks);
  const xMax = Math.max(...xTicks);
  const yMin = Math.min(...yTicks);
  const yMax = Math.max(...yTicks);
  const sx = (v) => pad.l + ((v - xMin) / (xMax - xMin)) * plotW;
  const sy = (v) => pad.t + (1 - (v - yMin) / (yMax - yMin)) * plotH;
  const grid = [
    ...xTicks.map((t) => `<line x1="${sx(t).toFixed(1)}" y1="${pad.t}" x2="${sx(t).toFixed(1)}" y2="${height - pad.b}" class="chart-gridline"/><text x="${sx(t).toFixed(1)}" y="${height - 22}" text-anchor="middle" class="chart-axis-text">${t}</text>`),
    ...yTicks.map((t) => `<line x1="${pad.l}" y1="${sy(t).toFixed(1)}" x2="${width - pad.r}" y2="${sy(t).toFixed(1)}" class="chart-gridline"/><text x="${pad.l - 10}" y="${(sy(t) + 4).toFixed(1)}" text-anchor="end" class="chart-axis-text">${t}</text>`),
  ].join('');
  const sorted = [...points].sort((a, b) => a.x - b.x);
  const front = [];
  let bestY = Infinity;
  sorted.forEach((p) => {
    if (p.y < bestY) {
      front.push(p);
      bestY = p.y;
    }
  });
  const frontPath = front.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const dots = points
    .map((p) => {
      const r = p.r || (p.group === '本方法' ? 5.4 : 4.1);
      return `<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="${r}" fill="${p.color}" fill-opacity="${p.group === '本方法' ? 0.9 : 0.66}" stroke="var(--surface)" stroke-width="1" class="scatter-dot"/><circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="9" fill="transparent" class="chart-hit" data-tip="${esc((p.label || p.group) + ' · 成本 ' + p.x.toFixed(1) + ' 万元 · 碳排 ' + p.y.toFixed(1) + ' t')}"/>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg scatter-svg" role="img" aria-label="Pareto 前沿分布">
    <g>${grid}</g>
    <path d="${frontPath}" fill="none" stroke="var(--accent)" stroke-width="1.7" stroke-dasharray="4 5" opacity="0.75"/>
    <g>${dots}</g>
    <line x1="${pad.l}" y1="${height - pad.b}" x2="${width - pad.r}" y2="${height - pad.b}" class="chart-axis-line"/>
    <line x1="${pad.l}" y1="${pad.t}" x2="${pad.l}" y2="${height - pad.b}" class="chart-axis-line"/>
    <text x="${pad.l}" y="14" class="chart-axis-title">${esc(yLabel)} ↑</text>
    <text x="${width / 2}" y="${height - 6}" text-anchor="middle" class="chart-axis-title">${esc(xLabel)} →</text>
  </svg>`;
}

/* ----------------------------- 系统拓扑 ----------------------------- */

function renderTopology() {
  const inputs = [
    { id: 'grid', name: '公共电网', value: '18.4 MW', color: 'var(--c-electric)', y: 96 },
    { id: 'pv', name: '光伏阵列', value: '4.2 MW', color: 'var(--c-solar)', y: 186 },
    { id: 'gas', name: '瓦斯发电', value: '2.1 MW', color: 'var(--c-gas)', y: 276 },
    { id: 'minewater', name: '矿井水余热', value: '21.6°C', color: 'var(--c-water)', y: 366 },
    { id: 'vam', name: '乏风', value: '0.42% CH₄', color: 'var(--c-amber)', y: 456 },
  ];
  const loads = [
    { id: 'production', name: '生产用电', value: '16.8 MW', color: 'var(--c-electric)', y: 100 },
    { id: 'shaft', name: '井筒保温', value: '4.2 MWth', color: 'var(--c-amber)', y: 210 },
    { id: 'bath', name: '洗浴热水', value: '3.4 MWth', color: 'var(--c-water)', y: 320 },
    { id: 'building', name: '建筑采暖', value: '2.6 MWth', color: 'var(--c-mint)', y: 430 },
  ];
  const hubPorts = [168, 208, 248, 288, 328];
  const loadPorts = [196, 252, 308, 364];
  let flows = '';
  let dots = '';

  inputs.forEach((n, i) => {
    const d = `M 180 ${n.y} C 274 ${n.y}, 318 ${hubPorts[i]}, 386 ${hubPorts[i]}`;
    flows += `<path d="${d}" fill="none" stroke="${n.color}" stroke-width="2" class="topo-flow"/>`;
    dots += `<circle r="3" fill="${n.color}" class="topo-flow-dot"><animateMotion dur="${(3.8 + i * 0.45).toFixed(1)}s" begin="${(i * 0.36).toFixed(1)}s" repeatCount="indefinite" path="${d}"/></circle>`;
  });
  loads.forEach((n, i) => {
    const d = `M 638 ${loadPorts[i]} C 690 ${loadPorts[i]}, 708 ${n.y}, 762 ${n.y}`;
    flows += `<path d="${d}" fill="none" stroke="${n.color}" stroke-width="2" class="topo-flow"/>`;
    dots += `<circle r="3" fill="${n.color}" class="topo-flow-dot"><animateMotion dur="${(3.4 + i * 0.5).toFixed(1)}s" begin="${(0.7 + i * 0.42).toFixed(1)}s" repeatCount="indefinite" path="${d}"/></circle>`;
  });

  const inputMarkup = inputs
    .map(
      (n) => `<g class="topo-node" data-asset="${n.id}" tabindex="0" role="button" aria-label="查看${n.name}设备档案" transform="translate(20 ${n.y - 27})">
        <rect width="160" height="54" rx="14" class="topo-card"/>
        <rect x="0" y="10" width="4" height="34" rx="2" fill="${n.color}"/>
        <circle cx="25" cy="27" r="4.2" fill="${n.color}"/>
        <text x="38" y="23" class="topo-name">${n.name}</text>
        <text x="38" y="40" class="topo-value">${n.value}</text>
      </g>`
    )
    .join('');

  const loadMarkup = loads
    .map(
      (n) => `<g class="topo-node" data-asset="${n.id}" tabindex="0" role="button" aria-label="查看${n.name}设备档案" transform="translate(762 ${n.y - 27})">
        <rect width="168" height="54" rx="14" class="topo-card"/>
        <rect x="0" y="10" width="4" height="34" rx="2" fill="${n.color}"/>
        <circle cx="24" cy="27" r="4.2" fill="${n.color}"/>
        <text x="36" y="23" class="topo-name">${n.name}</text>
        <text x="36" y="40" class="topo-value">${n.value}</text>
      </g>`
    )
    .join('');

  return `<svg viewBox="0 0 1000 520" class="topo-svg" role="img" aria-label="矿山综合能源系统多能耦合拓扑">
    <defs>
      <linearGradient id="hubGradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="var(--hub-g1)"/>
        <stop offset="1" stop-color="var(--hub-g2)"/>
      </linearGradient>
      <filter id="hubGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="14" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>
    </defs>
    <rect x="8" y="54" width="184" height="448" rx="22" class="topo-lane"/>
    <rect x="350" y="54" width="300" height="448" rx="26" class="topo-lane"/>
    <rect x="744" y="54" width="246" height="448" rx="22" class="topo-lane"/>
    <text x="100" y="39" text-anchor="middle" class="topo-layer">能源输入</text>
    <text x="500" y="39" text-anchor="middle" class="topo-layer">综合能源站</text>
    <text x="867" y="39" text-anchor="middle" class="topo-layer">用能终端</text>
    <g>${flows}</g>
    <g>${dots}</g>
    ${inputMarkup}
    ${loadMarkup}
    <g class="topo-node" data-asset="hub" tabindex="0" role="button" aria-label="查看矿山综合能源站档案">
      <rect x="386" y="118" width="252" height="316" rx="24" fill="url(#hubGradient)" class="topo-hub"/>
      <text x="406" y="150" class="topo-hub-title">矿山综合能源站</text>
      <text x="406" y="169" class="topo-hub-sub">多能转换 · 存储 · 梯级利用</text>
      <g class="topo-chip">
        <rect x="404" y="186" width="102" height="38" rx="10" class="topo-chip-bg"/>
        <text x="412" y="202" class="topo-chip-name">水源热泵</text><text x="412" y="216" class="topo-chip-value">2.8 MWth</text>
        <rect x="516" y="186" width="102" height="38" rx="10" class="topo-chip-bg"/>
        <text x="524" y="202" class="topo-chip-name">地源热泵</text><text x="524" y="216" class="topo-chip-value">1.6 MWth</text>
        <rect x="404" y="232" width="102" height="38" rx="10" class="topo-chip-bg"/>
        <text x="412" y="248" class="topo-chip-name">乏风氧化</text><text x="412" y="262" class="topo-chip-value">3.2 MWth</text>
        <rect x="516" y="232" width="102" height="38" rx="10" class="topo-chip-bg"/>
        <text x="524" y="248" class="topo-chip-name">燃气锅炉</text><text x="524" y="262" class="topo-chip-value">1.2 MWth</text>
        <rect x="404" y="280" width="214" height="40" rx="10" class="topo-chip-bg"/>
        <text x="412" y="297" class="topo-chip-name">储电 / 储热</text><text x="610" y="297" text-anchor="end" class="topo-chip-value">9.6 MWh 可用</text>
      </g>
      <line x1="406" y1="338" x2="618" y2="338" class="topo-divider"/>
      <circle cx="414" cy="362" r="4.5" fill="var(--accent)" class="pulse-dot"/>
      <text x="428" y="366" class="topo-hub-status">稳态运行中</text>
      <text x="606" y="366" text-anchor="end" class="topo-hub-status">稳态指数 92.6</text>
      <text x="414" y="398" class="topo-hub-foot">图谱推演</text>
      <path d="M 466 393 h 26 m -8 -4 8 4 -8 4" fill="none" class="topo-route"/>
      <text x="502" y="398" class="topo-hub-foot">方案簇生成</text>
      <text x="414" y="421" class="topo-hub-note">日前鲁棒计划 · 日内滚动调整 · 实时平滑执行</text>
    </g>
  </svg>`;
}

/* ----------------------------- 演化图谱 ----------------------------- */

function renderFlowGraph({ nodes, edges, selected = null, prefix = 'fg', width = 900, height = 560, edgeLabels = true }) {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const connected = new Set([selected]);
  edges.forEach((e) => {
    if (e.source === selected) connected.add(e.target);
    if (e.target === selected) connected.add(e.source);
  });
  const marker = nextUid('arrow');
  const edgeMarkup = edges
    .map((e, i) => {
      const s = nodeMap.get(e.source);
      const t = nodeMap.get(e.target);
      if (!s || !t) return '';
      const dx = t.x - s.x;
      const dy = t.y - s.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const bend = 18 + (i % 3) * 7;
      const mx = (s.x + t.x) / 2 + nx * bend;
      const my = (s.y + t.y) / 2 + ny * bend;
      const d = `M${s.x},${s.y} Q${mx.toFixed(1)},${my.toFixed(1)} ${t.x},${t.y}`;
      const dim = selected && e.source !== selected && e.target !== selected;
      const tip = `${s.name} → ${t.name} · 转移概率 ${(e.prob * 100).toFixed(1)}%`;
      const labelPos = { x: (s.x + 2 * mx + t.x) / 4, y: (s.y + 2 * my + t.y) / 4 - 7 };
      return `<g class="flow-edge-group ${dim ? 'is-dim' : ''}">
        <path d="${d}" fill="none" stroke="${s.color || 'var(--accent)'}" stroke-width="${(1.1 + e.prob * 7).toFixed(1)}" stroke-opacity="${dim ? 0.15 : 0.42}" stroke-linecap="round" marker-end="url(#${marker})" class="flow-edge"/>
        <circle r="2.1" fill="${s.color || 'var(--accent)'}" opacity="${dim ? 0.2 : 0.8}" class="flow-dot"><animateMotion dur="${(5.5 + (i % 4)).toFixed(1)}s" begin="${(i * 0.25).toFixed(2)}s" repeatCount="indefinite" path="${d}"/></circle>
        <path d="${d}" fill="none" stroke="transparent" stroke-width="18" class="chart-hit" data-tip="${esc(tip)}"/>
        ${edgeLabels ? `<text x="${labelPos.x.toFixed(1)}" y="${labelPos.y.toFixed(1)}" text-anchor="middle" class="flow-edge-label ${dim ? 'is-dim' : ''}">${(e.prob * 100).toFixed(0)}%</text>` : ''}
      </g>`;
    })
    .join('');
  const nodeMarkup = nodes
    .map((n) => {
      const r = 22 + n.prob * 42;
      const dim = selected && !connected.has(n.id);
      const tip = `${n.id} ${n.name} · 场景概率 ${(n.prob * 100).toFixed(1)}%`;
      return `<g class="flow-node ${selected === n.id ? 'is-selected' : ''} ${dim ? 'is-dim' : ''}" data-gnode="${n.id}" style="--node-color:${n.color}" transform="translate(${n.x} ${n.y})">
        ${selected === n.id ? `<circle r="${(r + 10).toFixed(1)}" class="flow-node-ring"/>` : ''}
        <circle r="${(r + 4).toFixed(1)}" fill="${n.color}" opacity="0.1"/>
        <circle r="${r.toFixed(1)}" fill="${n.color}" class="flow-node-core"/>
        <text y="4" text-anchor="middle" class="flow-node-code">${n.id}</text>
        <text y="${(r + 21).toFixed(1)}" text-anchor="middle" class="flow-node-name">${n.name}</text>
        <text y="${(r + 35).toFixed(1)}" text-anchor="middle" class="flow-node-prob">${(n.prob * 100).toFixed(1)}%</text>
        <circle r="${r + 4}" fill="transparent" class="chart-hit" data-tip="${esc(tip)}"/>
      </g>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${width} ${height}" class="chart-svg flow-svg" role="img" aria-label="场景演化图谱">
    <defs><marker id="${marker}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--muted)"/></marker></defs>
    <g class="flow-edges">${edgeMarkup}</g>
    <g class="flow-nodes">${nodeMarkup}</g>
  </svg>`;
}

/* ----------------------------- 双层知识图谱 ----------------------------- */

function renderKnowledgeGraph(selected = null) {
  const cx = 480;
  const cy = 270;
  const outerR = 182;
  const innerR = 82;
  const positions = {};
  const featureCount = knowledgeFeatures.length;
  knowledgeFeatures.forEach((n, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / featureCount;
    positions[n.id] = { x: cx + Math.cos(a) * outerR, y: cy + Math.sin(a) * outerR, angle: a, layer: 'feature' };
  });
  knowledgePatterns.forEach((n, i) => {
    const a = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / knowledgePatterns.length;
    positions[n.id] = { x: cx + Math.cos(a) * innerR, y: cy + Math.sin(a) * innerR, angle: a, layer: 'pattern' };
  });
  const connected = new Set([selected]);
  knowledgeEdges.forEach((e) => {
    if (e.source === selected) connected.add(e.target);
    if (e.target === selected) connected.add(e.source);
  });
  const edges = knowledgeEdges
    .map((e) => {
      const s = positions[e.source];
      const t = positions[e.target];
      if (!s || !t) return '';
      const mx = (s.x + t.x) / 2 + (t.y - s.y) * 0.06;
      const my = (s.y + t.y) / 2 - (t.x - s.x) * 0.06;
      const dim = selected && e.source !== selected && e.target !== selected;
      return `<path d="M${s.x.toFixed(1)},${s.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${t.x.toFixed(1)},${t.y.toFixed(1)}" fill="none" stroke="${dim ? 'var(--muted)' : 'var(--c-3)'}" stroke-opacity="${dim ? 0.12 : 0.28 + e.weight * 0.5}" stroke-width="${(0.9 + e.weight * 2.2).toFixed(1)}" class="kg-edge ${dim ? 'is-dim' : ''}" data-tip="${esc(knowledgeById(e.source).name + ' → ' + knowledgeById(e.target).name + ' · 推荐概率 ' + Math.round(e.weight * 100) + '%')}"/>`;
    })
    .join('');
  const featuresMarkup = knowledgeFeatures
    .map((n) => {
      const p = positions[n.id];
      const dim = selected && !connected.has(n.id);
      const anchor = Math.cos(p.angle) > 0.25 ? 'start' : Math.cos(p.angle) < -0.25 ? 'end' : 'middle';
      const labelX = p.x + Math.cos(p.angle) * 33;
      const labelY = p.y + Math.sin(p.angle) * 33 + 4;
      return `<g class="kg-node kg-feature ${selected === n.id ? 'is-selected' : ''} ${dim ? 'is-dim' : ''}" data-knode="${n.id}">
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="25" class="kg-feature-bg"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="middle" class="kg-code">${n.id}</text>
        <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}" class="kg-label">${n.name}</text>
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="31" fill="transparent" class="chart-hit" data-tip="${esc('问题特征 · ' + n.name + ' · 置信度 ' + n.confidence)}"/>
      </g>`;
    })
    .join('');
  const patternsMarkup = knowledgePatterns
    .map((n) => {
      const p = positions[n.id];
      const dim = selected && !connected.has(n.id);
      return `<g class="kg-node kg-pattern ${selected === n.id ? 'is-selected' : ''} ${dim ? 'is-dim' : ''}" data-knode="${n.id}">
        <rect x="${(p.x - 46).toFixed(1)}" y="${(p.y - 18).toFixed(1)}" width="92" height="36" rx="18" class="kg-pattern-bg"/>
        <text x="${p.x.toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="middle" class="kg-pattern-label">${n.name}</text>
        <rect x="${(p.x - 50).toFixed(1)}" y="${(p.y - 22).toFixed(1)}" width="100" height="44" rx="22" fill="transparent" class="chart-hit" data-tip="${esc('进化模式 · ' + n.name + ' · 置信度 ' + n.confidence)}"/>
      </g>`;
    })
    .join('');
  const rings = `<circle cx="${cx}" cy="${cy}" r="${outerR}" class="kg-ring"/><circle cx="${cx}" cy="${cy}" r="${innerR}" class="kg-ring is-inner"/>`;
  return `<svg viewBox="0 0 960 540" class="chart-svg kg-svg" role="img" aria-label="双层优化知识图谱">
    <g>${rings}</g>
    <g>${edges}</g>
    <g>${featuresMarkup}</g>
    <g>${patternsMarkup}</g>
  </svg>`;
}
