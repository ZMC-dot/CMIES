/* 稳态智擎 · 通用界面组件 */

const TONE_COLORS = {
  mint: 'var(--c-1)',
  amber: 'var(--c-2)',
  blue: 'var(--c-3)',
  rose: 'var(--c-4)',
  violet: 'var(--c-5)',
  gold: 'var(--c-6)',
};

function toneColor(tone) {
  return TONE_COLORS[tone] || TONE_COLORS.mint;
}

function pill(text, tone = 'info') {
  return `<span class="pill pill-${tone}"><i></i>${text}</span>`;
}

function legendHtml(series) {
  return `<div class="legend">${series
    .map((s) => `<span class="legend-item"><i style="background:${s.color}"></i>${s.name}</span>`)
    .join('')}</div>`;
}

function kpiCard({ label, value, unit = '', icon = 'activity', tone = 'mint', delta = '', trend = 'up', good = true, hint = '', spark = null, valueId = '' }) {
  return `<article class="kpi-card kpi-${tone}">
    <div class="kpi-top">
      <span class="kpi-label">${label}</span>
      <span class="kpi-icon">${iconSvg(icon)}</span>
    </div>
    <div class="kpi-value"><span class="num" ${valueId ? `id="${valueId}"` : ''}>${value}</span>${unit ? `<span class="kpi-unit">${unit}</span>` : ''}</div>
    <div class="kpi-bottom">
      ${delta ? `<span class="kpi-delta ${good ? 'is-good' : 'is-warn'}">${iconSvg(trend === 'down' ? 'trend-down' : 'trend-up')}${delta}</span>` : ''}
      <span class="kpi-hint">${hint}</span>
    </div>
    ${spark ? `<div class="kpi-spark">${chartSpark(spark, toneColor(tone))}</div>` : ''}
  </article>`;
}

function leadBar({ icon = 'sparkles', title, text, aside = '' }) {
  return `<div class="lead-bar">
    <span class="lead-icon">${iconSvg(icon)}</span>
    <div class="lead-copy"><strong>${title}</strong><p>${text}</p></div>
    ${aside ? `<div class="lead-aside">${aside}</div>` : ''}
  </div>`;
}

function riskTone(risk) {
  if (risk === '低') return 'good';
  if (risk === '中') return 'warn';
  return 'danger';
}

function assetIcon(asset) {
  if (asset.id === 'pv') return 'sun';
  if (asset.id === 'vam') return 'wind';
  if (asset.id === 'minewater') return 'droplet';
  if (asset.id === 'grid') return 'zap';
  if (asset.id === 'ess') return 'battery';
  if (asset.id === 'hub') return 'cpu';
  if (asset.id === 'boiler') return 'flame';
  if (asset.id === 'production') return 'factory';
  if (asset.id === 'shaft' || asset.id === 'bath' || asset.id === 'building') return 'thermometer';
  if (asset.group === '能源输入') return 'cloud';
  return 'thermometer';
}

function assetInlineHtml(asset) {
  const isGood = asset.health >= 90;
  const isWarn = asset.health < 86;
  const healthTone = isWarn ? 'warn' : isGood ? 'good' : 'info';
  const labels = ['8 周前', '7 周前', '6 周前', '5 周前', '4 周前', '3 周前', '2 周前', '本周'];
  const minTrend = Math.max(0, Math.floor((Math.min(...asset.trend) - 6) / 5) * 5);
  const chart = chartLine({
    labels,
    series: [{ name: asset.metricLabel || '健康度', color: toneColor(isWarn ? 'amber' : 'mint'), values: asset.trend, area: true }],
    min: minTrend,
    max: 100,
    width: 520,
    height: 172,
    yTicks: 3,
    showPoints: false,
    xTickEvery: 2,
  });
  return `<div class="asset-inline">
    <div class="asset-head">
      <span class="asset-emblem tone-${healthTone}">${iconSvg(assetIcon(asset))}</span>
      <div class="asset-title">
        <span class="asset-group">${asset.group} · ${asset.id.toUpperCase()}</span>
        <h3>${asset.name}</h3>
      </div>
      ${pill(asset.status, asset.tone)}
    </div>
    <p class="asset-note">${asset.note}</p>
    <div class="asset-metrics">
      <div class="asset-metric">
        <span>${asset.metricLabel || '健康度'}</span>
        <strong>${asset.health}<small>%</small></strong>
        <div class="progress"><i style="width:${asset.health}%" class="bg-${healthTone}"></i></div>
      </div>
      <div class="asset-metric">
        <span>运行效率</span>
        <strong class="small">${asset.efficiency}</strong>
      </div>
      <div class="asset-metric">
        <span>累计运行</span>
        <strong class="small">${asset.runHours}</strong>
      </div>
    </div>
    <div class="signal-grid">
      ${asset.signals.map((s) => `<div class="signal-chip"><span>${s.label}</span><strong>${s.value}</strong></div>`).join('')}
    </div>
    <div class="mini-chart-head"><span>${asset.metricLabel || '健康度'}趋势</span><span>近 8 周 · 在线增量更新</span></div>
    <div class="asset-trend">${chart}</div>
    <button class="btn btn-soft btn-sm" data-open-asset="${asset.id}">${iconSvg('scan')}查看完整健康档案</button>
  </div>`;
}
