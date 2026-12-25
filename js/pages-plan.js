/* 稳态智擎 · 稳态进化优化与调度方案 */

const OPT_CONVERGENCE = (() => {
  const rng = mulberry32(20261224);
  const gens = Array.from({ length: 181 }, (_, i) => i);
  const lines = scenarios.slice(0, 4).map((s, idx) => {
    const start = 58 + idx * 2.1;
    const target = s.cost - 0.7;
    const tau = 28 + idx * 7;
    return {
      name: `${s.id} ${s.name}`,
      color: s.color,
      values: gens.map((g) => r1(target + (start - target) * Math.exp(-g / tau) + (rng() - 0.5) * 0.25 * Math.exp(-g / 80))),
    };
  });
  const best = gens.map((g) => r1(Math.min(...lines.map((l) => l.values[g])) - 0.6 - 0.4 * Math.exp(-g / 50) + (rng() - 0.5) * 0.12));
  return {
    gens,
    series: [{ name: '全局参考解', color: 'var(--text)', values: best, width: 3.2, area: false }, ...lines],
  };
})();

const PARETO_POINTS = (() => {
  const rng = mulberry32(20261226);
  const pts = [];
  for (let i = 0; i < 68; i++) {
    const x = 36.4 + rng() * 3.3;
    pts.push({ x: r1(x), y: r1(268 + (x - 36.4) * 5.5 + (rng() - 0.5) * 17), color: 'var(--c-1)', group: '本方法', label: '本方法' });
  }
  for (let i = 0; i < 56; i++) {
    const x = 41.0 + rng() * 7.0;
    pts.push({ x: r1(x), y: r1(300 + rng() * 37 + (x - 41) * 1.2), color: 'var(--c-3)', group: '多场景鲁棒优化', label: '鲁棒优化' });
  }
  return pts;
})();

const SIMILARITY_MATRIX = scenarios.map((_, i) =>
  scenarios.map((_, j) => (i === j ? 1 : r2(0.92 - Math.abs(i - j) * 0.028 + ((i + j) % 3) * 0.008)))
);

function simColor(v) {
  const strength = Math.round(clamp((v - 0.62) * 170, 10, 80));
  return `color-mix(in srgb, var(--accent) ${strength}%, transparent)`;
}

function optChartHtml(gen) {
  const labels = OPT_CONVERGENCE.gens.slice(0, gen + 1);
  const series = OPT_CONVERGENCE.series.map((s) => ({ ...s, values: s.values.slice(0, gen + 1) }));
  return chartLine({
    labels,
    series,
    min: 34,
    max: 65,
    width: 820,
    height: 300,
    yTicks: 5,
    showPoints: false,
    xTickEvery: Math.max(1, Math.ceil((gen + 1) / 8)),
    unit: '万元/日',
  });
}

function paintOptimization(view) {
  const opt = appState.optimization;
  const mount = view.querySelector('#convergenceMount');
  if (mount) mount.innerHTML = optChartHtml(opt.gen);
  const genEl = view.querySelector('#optGenValue');
  if (genEl) genEl.textContent = opt.gen;
  const hv = 0.62 + 0.227 * (1 - Math.exp(-opt.gen / 30));
  const hvEl = view.querySelector('#optHvValue');
  if (hvEl) hvEl.textContent = hv.toFixed(3);
  const bar = view.querySelector('#optProgressBar');
  if (bar) bar.style.width = `${(opt.gen / opt.maxGen) * 100}%`;
  const progressText = view.querySelector('#optProgressText');
  if (progressText) progressText.textContent = `${opt.gen} / ${opt.maxGen} 代`;
  const status = view.querySelector('#optStatusChip');
  if (status) status.innerHTML = opt.running ? pill('稳态进化中', 'good') : opt.complete ? pill('已收敛', 'good') : pill('已暂停', 'warn');
  const btn = view.querySelector('#optRunBtn');
  if (btn) {
    btn.innerHTML = opt.running ? `${iconSvg('pause')}暂停演化` : opt.complete || opt.gen >= opt.maxGen ? `${iconSvg('refresh')}重新演化` : `${iconSvg('play')}继续演化`;
  }
}

function renderOptimization() {
  const opt = appState.optimization;
  const paretoLegend = [
    { name: '本方法', color: 'var(--c-1)' },
    { name: '多场景鲁棒优化', color: 'var(--c-3)' },
  ];
  return `<div class="page optimization-page">
    ${leadBar({
      icon: 'cpu',
      title: '多条概率路径的并行进化',
      text: '6 个子种群沿场景图并行搜索；依据节点转移概率迁移精英个体，并以全局参考解档案约束解结构相似性，生成可平滑衔接的方案簇。',
      aside: `${pill('稳态进化 v1.0', 'info')}${pill('并行节点 6', 'good')}`,
    })}
    <div class="kpi-grid cols-4">
      ${kpiCard({ label: '当前演化代数', value: String(opt.gen), unit: '/ 180', icon: 'cpu', tone: 'blue', delta: '已收敛', trend: 'up', good: true, hint: '6 条路径并行', spark: [12, 36, 62, 90, 116, 140, 162, 180], valueId: 'optGenValue' })}
      ${kpiCard({ label: '归一化超体积', value: '0.847', unit: '', icon: 'target', tone: 'mint', delta: '0.227', trend: 'up', good: true, hint: '较初始种群', spark: [0.62, 0.66, 0.7, 0.74, 0.78, 0.81, 0.835, 0.847], valueId: 'optHvValue' })}
      ${kpiCard({ label: '方案簇稳态指数', value: '92.6', unit: '', icon: 'gauge', tone: 'gold', delta: '2.4', trend: 'up', good: true, hint: '目标 ≥ 90', spark: [88.2, 89, 89.7, 90.4, 91, 91.6, 92.1, 92.6] })}
      ${kpiCard({ label: '跨种群精英迁移', value: '148', unit: '次', icon: 'share', tone: 'violet', delta: '32', trend: 'up', good: true, hint: '本演化周期', spark: [62, 78, 92, 108, 118, 130, 140, 148] })}
    </div>

    <div class="grid-12">
      <section class="card span-8">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">STEADY-STATE EVOLUTION</span>
            <h3>多场景协同收敛</h3>
            <p>各子种群沿场景图并行搜索，全局参考解保持骨干结构稳定</p>
          </div>
          <div class="card-tools">
            <span id="optStatusChip">${opt.running ? pill('稳态进化中', 'good') : opt.complete ? pill('已收敛', 'good') : pill('已暂停', 'warn')}</span>
            <button type="button" class="btn btn-primary btn-sm" id="optRunBtn">${opt.running ? `${iconSvg('pause')}暂停演化` : opt.complete ? `${iconSvg('refresh')}重新演化` : `${iconSvg('play')}继续演化`}</button>
          </div>
        </div>
        ${legendHtml(OPT_CONVERGENCE.series)}
        <div class="chart-wrap" id="convergenceMount">${optChartHtml(opt.gen)}</div>
        <div class="opt-progress">
          <div class="progress"><i id="optProgressBar" style="width:${(opt.gen / opt.maxGen) * 100}%"></i></div>
          <span id="optProgressText">${opt.gen} / ${opt.maxGen} 代</span>
        </div>
        <div class="chart-foot"><span>${iconSvg('info')}进化代数 ${opt.gen} / ${opt.maxGen}</span><span>种群规模 6 × 80</span><span>并行评估 480 个体</span></div>
      </section>

      <section class="card span-4">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">PARETO FRONT</span>
            <h3>成本—碳排前沿</h3>
            <p>方案簇在双目标空间中的分布与前沿</p>
          </div>
        </div>
        ${legendHtml(paretoLegend)}
        <div class="chart-wrap">${chartScatter({ points: PARETO_POINTS, xLabel: '成本 / 万元·日⁻¹', yLabel: '碳排 / tCO₂e·日⁻¹', width: 430, height: 300 })}</div>
        <div class="pareto-insights">
          <div><span>成本前沿</span><strong>36.4–39.7<small>万元</small></strong></div>
          <div><span>碳排前沿</span><strong>268–296<small>t</small></strong></div>
          <div><span>前沿支配率</span><strong>78.4<small>%</small></strong></div>
        </div>
        <div class="chart-foot"><span>前沿解 42 个</span><span>超体积 0.847</span></div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-7">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">PLAN CLUSTER</span>
            <h3>运行方案簇</h3>
            <p>同一主体结构下的场景自适应调节，确保切换平滑</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('layers')}6 条并行路径</span></div>
        </div>
        <div class="table-wrap">
          <table class="data-table plan-table">
            <thead><tr><th>场景</th><th>成本</th><th>碳排</th><th>衍生能源</th><th>平滑度</th><th>稳态</th></tr></thead>
            <tbody>
              ${scenarios
                .map(
                  (s) => `<tr class="clickable-row ${appState.planScenario === s.id ? 'is-selected' : ''}" data-opt-row="${s.id}">
                    <td><span class="scenario-id"><i style="background:${s.color}"></i><b>${s.id}</b>${s.name}</span></td>
                    <td>${s.cost.toFixed(1)}</td>
                    <td>${s.carbon.toFixed(0)}</td>
                    <td>${s.renewable.toFixed(1)}%</td>
                    <td>${s.smoothness.toFixed(2)}</td>
                    <td>${pill('平稳', 'good')}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot"><span><i class="live-dot"></i>方案簇已生成</span><span>最大指令调整幅度 6.8% · 切换时间 1.2 s</span></div>
      </section>

      <section class="card span-5">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">STRUCTURAL SIMILARITY</span>
            <h3>解结构相似性矩阵</h3>
            <p>各场景方案之间的主体结构一致性</p>
          </div>
          <div class="card-tools"><span class="chip">均值 0.88</span></div>
        </div>
        <div class="sim-grid">
          <div class="sim-corner"></div>
          ${scenarios.map((s) => `<div class="sim-col">${s.id}</div>`).join('')}
          ${scenarios
            .map(
              (s, i) => `<div class="sim-row">${s.id}</div>${scenarios
                .map(
                  (_, j) => `<div class="sim-cell" style="background:${simColor(SIMILARITY_MATRIX[i][j])}" data-tip="${esc(s.id + ' ↔ S' + (j + 1) + ' · 结构相似度 ' + SIMILARITY_MATRIX[i][j].toFixed(2))}">${SIMILARITY_MATRIX[i][j].toFixed(2)}</div>`
                )
                .join('')}`
            )
            .join('')}
        </div>
        <div class="sim-legend"><span>0.6</span><i></i><span>1.0</span></div>
        <div class="sim-note">${iconSvg('info')}相似性越高，场景切换时的指令调整越平滑；0.80 以上为可接受过渡区间。</div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-7">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">CO-EVOLUTION</span>
            <h3>跨种群协同与精英迁移</h3>
            <p>路径并行、精英互通、档案牵引</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('share')}迁移 148 次</span></div>
        </div>
        <div class="co-wrap">${renderCoevolution()}</div>
        <div class="transfer-chips">
          <span><i style="background:${scenarioById('S1').color}"></i>S1 → S3 <b>12</b></span>
          <span><i style="background:${scenarioById('S3').color}"></i>S3 → S4 <b>16</b></span>
          <span><i style="background:${scenarioById('S4').color}"></i>S4 → S6 <b>11</b></span>
          <span><i style="background:${scenarioById('S2').color}"></i>S2 → S5 <b>9</b></span>
        </div>
      </section>

      <section class="card span-5">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">DECISION EVIDENCE</span>
            <h3>关键决策依据</h3>
            <p>可解释的方案生成线索</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('sparkles')}可解释</span></div>
        </div>
        <div class="evidence-list">
          <div class="evidence-item">
            <span class="evidence-icon tone-amber">${iconSvg('flame')}</span>
            <div><strong>寒潮预热</strong><p>T−2 时启动储热预充，S3 供热裕度由 8% 提升至 14%。</p><span>置信度 92%</span></div>
          </div>
          <div class="evidence-item">
            <span class="evidence-icon tone-mint">${iconSvg('battery')}</span>
            <div><strong>低谷充电</strong><p>利用 0.24 元/kWh 谷价窗口充电 1.1 MWh，降低日成本 0.6 万元。</p><span>置信度 88%</span></div>
          </div>
          <div class="evidence-item">
            <span class="evidence-icon tone-blue">${iconSvg('activity')}</span>
            <div><strong>精简切换</strong><p>保持骨干结构一致，仅调整 3 台设备出力，平滑度维持 0.94。</p><span>置信度 90%</span></div>
          </div>
        </div>
        <div class="knowledge-injected">
          <span>${iconSvg('sparkles')}已注入知识模式</span>
          <div class="feature-chips"><span>精英迁移 0.87</span><span>相似交叉 0.83</span><span>约束修复 0.89</span></div>
        </div>
      </section>
    </div>
  </div>`;
}

function renderCoevolution() {
  const W = 760;
  const H = 360;
  const cx = W / 2;
  const cy = 180;
  const R = 130;
  const nodes = scenarios.map((s, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / scenarios.length;
    return { ...s, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R };
  });
  const links = nodes
    .map(
      (n, i) => `<path d="M${n.x.toFixed(1)},${n.y.toFixed(1)} L${cx},${cy}" stroke="${n.color}" stroke-width="${(0.7 + (i % 3) * 0.25).toFixed(1)}" stroke-opacity="0.36" fill="none" class="co-link"/><circle r="2" fill="${n.color}" class="co-dot"><animateMotion dur="${(4.8 + i * 0.3).toFixed(1)}s" begin="${(i * 0.2).toFixed(1)}s" repeatCount="indefinite" path="M${n.x.toFixed(1)},${n.y.toFixed(1)} L${cx},${cy}"/></circle>`
    )
    .join('');
  const nodeMarkup = nodes
    .map(
      (n) => `<g class="co-node" transform="translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})">
        <rect x="-54" y="-20" width="108" height="40" rx="12" class="co-node-bg"/>
        <circle cx="-35" cy="0" r="10" fill="${n.color}"/>
        <text x="-35" y="3.5" text-anchor="middle" class="co-code">${n.id}</text>
        <text x="-17" y="4" class="co-name">${n.short}</text>
        <rect x="-54" y="-20" width="108" height="40" rx="12" fill="transparent" class="chart-hit" data-tip="${esc(n.id + ' ' + n.name + ' · 子种群 80 个体 · 平滑度 ' + n.smoothness)}"/>
      </g>`
    )
    .join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart-svg co-svg" role="img" aria-label="跨种群协同与精英迁移">
    <g>${links}</g>
    <circle cx="${cx}" cy="${cy}" r="56" class="co-center"/>
    <circle cx="${cx}" cy="${cy}" r="48" class="co-center-inner"/>
    <text x="${cx}" y="${cy - 12}" text-anchor="middle" class="co-center-title">全局参考解</text>
    <text x="${cx}" y="${cy + 8}" text-anchor="middle" class="co-center-title">档案</text>
    <text x="${cx}" y="${cy + 26}" text-anchor="middle" class="co-center-sub">相似度 0.89</text>
    <g>${nodeMarkup}</g>
  </svg>`;
}

function bindOptimization(view) {
  const opt = appState.optimization;
  if (opt.running) {
    clearInterval(opt.timer);
    opt.running = false;
  }
  const paint = () => paintOptimization(view);

  const runBtn = view.querySelector('#optRunBtn');
  if (runBtn) {
    runBtn.addEventListener('click', () => {
      if (opt.running) {
        clearInterval(opt.timer);
        opt.running = false;
        paint();
        toast('演化已暂停', `当前 ${opt.gen} 代，可随时继续演化。`, 'info');
        return;
      }
      if (opt.complete || opt.gen >= opt.maxGen) {
        opt.gen = 0;
        opt.complete = false;
      }
      opt.running = true;
      paint();
      opt.timer = setInterval(() => {
        opt.gen = Math.min(opt.maxGen, opt.gen + 4);
        if (opt.gen >= opt.maxGen) {
          clearInterval(opt.timer);
          opt.running = false;
          opt.complete = true;
          opt.hv = 0.847;
          paint();
          toast('稳态进化收敛', '已生成 6 个场景的协同运行方案簇，稳态指数 92.6，平滑度 0.94。', 'good');
          return;
        }
        paint();
      }, 140);
      addPageTimer(opt.timer);
    });
  }

  view.querySelectorAll('[data-opt-row]').forEach((row) => {
    row.addEventListener('click', () => {
      appState.planScenario = row.dataset.optRow;
      view.querySelectorAll('[data-opt-row]').forEach((r) => r.classList.toggle('is-selected', r === row));
    });
  });
}

/* ----------------------------- 调度方案 ----------------------------- */

const DISPATCH = {
  electric: {
    title: '电力平衡',
    unit: 'MW',
    chart: electricSupply,
    summary: '电网购电 18.2 MW · 光伏 4.2 MW · 瓦斯 2.1 MW · 乏风 1.0 MW · 储能净放电 1.6 MW',
  },
  heat: {
    title: '热力平衡',
    unit: 'MWth',
    chart: heatSupply,
    summary: '水源热泵 2.8 MWth · 地源热泵 1.6 MWth · 乏风余热 2.6 MWth · 燃气锅炉 3.0 MWth',
  },
  cool: {
    title: '冷力平衡',
    unit: 'MW',
    chart: coolingSupply,
    summary: '地源热泵制冷 2.8 MW · 电制冷 2.0 MW · 蓄冷净出力 0.4 MW',
  },
};

function dispatchChartHtml(type) {
  const cfg = DISPATCH[type];
  return `${legendHtml(cfg.chart.series).replace('</div>', `<span class="legend-demand"><i></i>${cfg.chart === electricSupply ? '用电需求' : cfg.chart === heatSupply ? '热力需求' : '冷力需求'}</span></div>`)}<div class="chart-wrap">${chartStack({
    labels: cfg.chart.labels,
    series: cfg.chart.series,
    demand: cfg.chart.demand,
    unit: cfg.unit,
    highlight: appState.planHour,
    xTickEvery: 3,
    demandLabel: cfg.title,
  })}</div>`;
}

function dispatchHourInstructions(hour) {
  const rows = [
    ['水源热泵', '运行', `${Math.max(0.9, Math.min(3.2, 2.0 + Math.sin(hour * 0.6) * 0.6)).toFixed(1)} MWth`],
    ['地源热泵', '运行', `${Math.max(0.8, 1.4 + Math.cos(hour * 0.5) * 0.3).toFixed(1)} MWth`],
    ['燃气锅炉', hour >= 17 && hour <= 21 ? '热备' : '待机', hour >= 17 && hour <= 21 ? '2.4 MWth' : '0.0 MWth'],
    ['储能系统', hour >= 0 && hour <= 6 ? '充电' : hour >= 10 && hour <= 12 ? '放电' : hour >= 17 && hour <= 20 ? '放电' : '待机', hour >= 0 && hour <= 6 ? '−1.1 MW' : hour >= 17 && hour <= 20 ? '+1.6 MW' : '0.0 MW'],
    ['乏风氧化', '运行', `${Math.max(2.6, 3.0 + Math.cos(hour * 0.4) * 0.4).toFixed(1)} MWth`],
  ];
  return rows;
}

function dispatchHourHtml(hour) {
  const rows = dispatchHourInstructions(hour);
  return `<div class="dispatch-hour-head"><div><span>当前时刻</span><strong>${String(hour).padStart(2, '0')}:00</strong></div>${pill('稳态执行', 'good')}</div>
    <div class="instruction-list">
      ${rows
        .map(
          (r) => `<div class="instruction-row"><span class="instruction-name">${r[0]}</span><span class="instruction-state ${r[1] === '运行' ? 'is-on' : ''}">${r[1]}</span><b>${r[2]}</b></div>`
        )
        .join('')}
    </div>
    <div class="dispatch-hour-meta"><span>${iconSvg('shield')}6 项约束已校验</span><span>${iconSvg('activity')}指令平滑度 0.94</span></div>`;
}

function renderDispatch() {
  const s = scenarioById(appState.planScenario);
  const hour = appState.planHour;
  const type = appState.energy === '热' ? 'heat' : appState.energy === '冷' ? 'cool' : 'electric';
  const schema = DISPATCH[type];
  const metrics = [
    { label: '日运行成本', value: s.cost.toFixed(1), unit: '万元', icon: 'trend-down', tone: 'amber', delta: '6.2%', trend: 'down', good: true, hint: '较鲁棒基线' },
    { label: '日碳排放', value: s.carbon.toFixed(0), unit: 'tCO₂e', icon: 'leaf', tone: 'mint', delta: '4.8%', trend: 'down', good: true, hint: '较确定性优化' },
    { label: '衍生能源利用率', value: s.renewable.toFixed(1), unit: '%', icon: 'waves', tone: 'blue', delta: '3.2pp', trend: 'up', good: true, hint: '同比上周' },
    { label: '指令平滑度', value: s.smoothness.toFixed(2), unit: '', icon: 'activity', tone: 'rose', delta: '0.11', trend: 'up', good: true, hint: '目标 ≥ 0.85' },
  ];
  const priceChart = chartLine({
    labels: HOURS,
    series: [{ name: '分时电价', color: 'var(--c-2)', values: priceCurve, area: true }],
    min: 0,
    max: 1.2,
    width: 820,
    height: 190,
    yTicks: 4,
    showPoints: false,
    xTickEvery: 3,
    unit: '元/kWh',
  });
  return `<div class="page dispatch-page">
    ${leadBar({
      icon: 'calendar',
      title: `方案 ${appState.planScenario} · 日前鲁棒计划`,
      text: '基于典型场景图生成的运行方案簇：日前锁定设备组合与出力基准，日内滚动校正，实时通过相似性保持实现平滑切换。',
      aside: `${pill('6 项约束校验通过', 'good')}${pill('方案版本 R3', 'info')}`,
    })}
    <div class="kpi-grid cols-4">
      ${metrics.map((m) => kpiCard(m)).join('')}
    </div>

    <div class="grid-12">
      <section class="card span-8 dispatch-chart-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">MULTI-ENERGY BALANCE</span>
            <h3>24h 多能供需平衡</h3>
            <p id="dispatchChartSub">${schema.title} · 堆叠柱为供给构成，曲线为需求</p>
          </div>
          <div class="card-tools">
            <div class="segmented">
              ${['电', '热', '冷'].map((e) => `<button type="button" data-dispatch-energy="${e}" class="${appState.energy === e ? 'is-active' : ''}">${e}</button>`).join('')}
            </div>
          </div>
        </div>
        <div id="dispatchChartMount">${dispatchChartHtml(type)}</div>
        <div class="dispatch-summary" id="dispatchSummary">${iconSvg('info')}<span>${schema.summary}</span></div>
        <div class="dispatch-subhead"><span>分时电价与储能套利窗口</span><span>谷时充电 · 峰时放电</span></div>
        <div class="dispatch-price-chart">${priceChart}</div>
        <div class="dispatch-insights">
          <div class="dispatch-insight"><span>低谷电价</span><strong>0.24<small>元/kWh</small></strong><em>00:00–06:00</em></div>
          <div class="dispatch-insight"><span>峰时电价</span><strong>1.12<small>元/kWh</small></strong><em>17:00</em></div>
          <div class="dispatch-insight"><span>储能套利</span><strong>0.6<small>万元/日</small></strong><em>净收益测算</em></div>
        </div>
        <div class="chart-foot"><span>${iconSvg('clock')}当前选中时段 ${String(hour).padStart(2, '0')}:00</span><span>需求峰值 ${Math.max(...schema.chart.demand)} ${schema.unit}</span><span>电池 SOC 74%</span></div>
      </section>

      <div class="span-4 stack-2">
        <section class="card">
          <div class="card-head">
            <div><span class="card-eyebrow">PLAN CLUSTER</span><h3>方案簇切换</h3></div>
            <div class="card-tools">${pill('6 条路径', 'info')}</div>
          </div>
          <div class="plan-switch-list">
            ${scenarios
              .map(
                (sc) => `<button type="button" class="plan-switch ${appState.planScenario === sc.id ? 'is-active' : ''}" data-plan-scenario="${sc.id}">
                  <span class="plan-switch-id" style="--s-color:${sc.color}">${sc.id}</span>
                  <span class="plan-switch-name">${sc.name}</span>
                  <span class="plan-switch-meta">${(sc.prob * 100).toFixed(0)}% · 风险 ${sc.risk}</span>
                  <span class="plan-switch-check">${appState.planScenario === sc.id ? iconSvg('check') : iconSvg('chevron-right')}</span>
                </button>`
              )
              .join('')}
          </div>
        </section>
        <section class="card">
          <div class="card-head">
            <div><span class="card-eyebrow">REAL-TIME EXECUTION</span><h3>当前时刻指令</h3></div>
            <div class="card-tools"><span class="chip">${iconSvg('clock')}15 min</span></div>
          </div>
          <div id="dispatchHour">${dispatchHourHtml(hour)}</div>
        </section>
      </div>
    </div>

    <div class="grid-12">
      <section class="card span-8">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">DEVICE SCHEDULE</span>
            <h3>设备出力计划</h3>
            <p>热力图展示 24 小时设备相对出力强度</p>
          </div>
          <div class="card-tools">${pill(`当前 ${String(hour).padStart(2, '0')}:00`, 'info')}</div>
        </div>
        <div class="schedule-wrap">
          <div class="schedule-grid" id="scheduleGrid">${renderScheduleHeatmap(hour)}</div>
        </div>
        <div class="hour-slider">
          <span>00:00</span>
          <input type="range" id="hourSlider" min="0" max="23" step="1" value="${hour}" aria-label="选择时段"/>
          <span>23:00</span>
        </div>
        <div class="chart-foot"><span>${iconSvg('info')}颜色越深表示相对出力越高</span><span>拖动滑块查看不同时刻</span></div>
      </section>

      <section class="card span-4">
        <div class="card-head">
          <div><span class="card-eyebrow">STORAGE</span><h3>储能运行状态</h3><p>储电与储热 SOC 轨迹</p></div>
        </div>
        ${legendHtml([{ name: '储电 SOC', color: 'var(--c-3)' }, { name: '储热 SOC', color: 'var(--c-2)' }])}
        <div class="chart-wrap">${chartLine({
          labels: HOURS,
          series: [
            { name: '储电 SOC', color: 'var(--c-3)', values: socElectric, area: true },
            { name: '储热 SOC', color: 'var(--c-2)', values: socHeat, area: false },
          ],
          min: 30,
          max: 90,
          width: 520,
          height: 260,
          yTicks: 4,
          showPoints: false,
          xTickEvery: 6,
          unit: '%',
        })}</div>
        <div class="chart-foot"><span>储电 4 MWh</span><span>储热 8 MWh</span></div>
      </section>
    </div>

    <section class="card">
      <div class="card-head">
        <div>
          <span class="card-eyebrow">CONSTRAINT CHECK</span>
          <h3>运行约束校验</h3>
          <p>供能刚性需求、设备边界与平滑性约束逐项检查</p>
        </div>
        <div class="card-tools">${pill('全部通过', 'good')}<button type="button" class="btn btn-soft btn-sm" id="exportPlanBtn">${iconSvg('download')}导出方案</button><button type="button" class="btn btn-primary btn-sm" id="dispatchBtn">${iconSvg('arrow-right')}下发指令</button></div>
      </div>
      <div class="constraint-grid">
        ${[
          ['电力供需平衡', '偏差 0.02 MW', 99],
          ['热力供需平衡', '偏差 0.04 MWth', 98],
          ['设备出力边界', '最小裕度 8.2%', 94],
          ['储能 SOC 边界', 'SOC 64% / 74%', 96],
          ['井筒与洗浴刚性需求', '保障率 99.99%', 100],
          ['方案切换平滑性', '最大调整 6.8%', 91],
        ]
          .map(
            ([name, detail, value]) => `<div class="constraint-item">
              <span class="constraint-check">${iconSvg('check')}</span>
              <div><strong>${name}</strong><small>${detail}</small><i class="progress"><em style="width:${value}%" class="bg-good"></em></i></div>
              <b>${value}%</b>
            </div>`
          )
          .join('')}
      </div>
    </section>
  </div>`;
}

function renderScheduleHeatmap(currentHour) {
  const rows = [
    { name: '光伏阵列', values: pvOutput.map((v) => v / 6) },
    { name: '瓦斯发电', values: gasOutput.map((v) => (v - 1.7) / 0.7) },
    { name: '乏风氧化', values: vamOutput.map((v) => (v - 0.85) / 0.2) },
    { name: '燃气锅炉', values: heatSupply.series[4].values.map((v) => clamp(v / 4.2, 0, 1)) },
    { name: '水源热泵', values: heatSupply.series[0].values.map((v) => v / 3.5) },
    { name: '地源热泵', values: heatSupply.series[1].values.map((v) => v / 2.4) },
    { name: '储能系统', values: storageNetElectric.map((v) => clamp(Math.abs(v) / 1.7, 0, 1)) },
  ];
  return `<div class="schedule-row schedule-head-row"><span class="schedule-label">设备</span>${HOURS.map((h) => `<span class="schedule-hour ${Number(h.slice(0, 2)) === currentHour ? 'is-current' : ''}">${h.slice(0, 2)}</span>`).join('')}</div>
    ${rows
      .map(
        (r) => `<div class="schedule-row"><span class="schedule-label">${r.name}</span>${r.values
          .map((v, i) => `<span class="schedule-cell ${i === currentHour ? 'is-current' : ''}" style="background:color-mix(in srgb, var(--accent) ${Math.round(6 + clamp(v, 0, 1) * 78)}%, transparent)" data-tip="${esc(r.name + ' · ' + HOURS[i] + ' · 相对出力 ' + Math.round(clamp(v, 0, 1) * 100) + '%')}"></span>`)
          .join('')}</div>`
      )
      .join('')}`;
}

function bindDispatch(view) {
  const updateMeta = () => {
    const type = appState.energy === '热' ? 'heat' : appState.energy === '冷' ? 'cool' : 'electric';
    const schema = DISPATCH[type];
    const sub = view.querySelector('#dispatchChartSub');
    const summary = view.querySelector('#dispatchSummary');
    if (sub) sub.textContent = `${schema.title} · 堆叠柱为供给构成，曲线为需求`;
    if (summary) summary.innerHTML = `${iconSvg('info')}<span>${schema.summary}</span>`;
  };
  const repaintChart = () => {
    const type = appState.energy === '热' ? 'heat' : appState.energy === '冷' ? 'cool' : 'electric';
    view.querySelector('#dispatchChartMount').innerHTML = dispatchChartHtml(type);
    updateMeta();
    view.querySelectorAll('[data-dispatch-energy]').forEach((el) => el.classList.toggle('is-active', el.dataset.dispatchEnergy === appState.energy));
  };
  view.querySelectorAll('[data-dispatch-energy]').forEach((el) => {
    el.addEventListener('click', () => {
      appState.energy = el.dataset.dispatchEnergy;
      repaintChart();
    });
  });

  const repaintHour = (hour) => {
    appState.planHour = hour;
    const hourEl = view.querySelector('#dispatchHour');
    if (hourEl) hourEl.innerHTML = dispatchHourHtml(hour);
    const grid = view.querySelector('#scheduleGrid');
    if (grid) grid.innerHTML = renderScheduleHeatmap(hour);
    const chip = view.querySelector('.dispatch-chart-card .card-tools');
    if (chip) chip.innerHTML = `<div class="segmented">${['电', '热', '冷'].map((e) => `<button type="button" data-dispatch-energy="${e}" class="${appState.energy === e ? 'is-active' : ''}">${e}</button>`).join('')}</div>`;
    bindDispatchEnergyButtons();
    const hrChip = view.querySelector('.schedule-wrap').closest('.card').querySelector('.card-tools');
    if (hrChip) hrChip.innerHTML = pill(`当前 ${String(hour).padStart(2, '0')}:00`, 'info');
    const type = appState.energy === '热' ? 'heat' : appState.energy === '冷' ? 'cool' : 'electric';
    view.querySelector('#dispatchChartMount').innerHTML = dispatchChartHtml(type);
    updateMeta();
  };
  const bindDispatchEnergyButtons = () => {
    view.querySelectorAll('[data-dispatch-energy]').forEach((el) => {
      el.addEventListener('click', () => {
        appState.energy = el.dataset.dispatchEnergy;
        repaintChart();
      });
    });
  };

  const slider = view.querySelector('#hourSlider');
  if (slider) {
    slider.addEventListener('input', (e) => repaintHour(Number(e.target.value)));
  }
  view.querySelectorAll('[data-plan-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.planScenario = btn.dataset.planScenario;
      const s = scenarioById(appState.planScenario);
      view.querySelectorAll('[data-plan-scenario]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.querySelector('.plan-switch-check').innerHTML = b === btn ? iconSvg('check') : iconSvg('chevron-right');
      });
      const leadTitle = view.querySelector('.lead-copy strong');
      if (leadTitle) leadTitle.textContent = `方案 ${appState.planScenario} · 日前鲁棒计划`;
      const monthKpis = view.querySelectorAll('.kpi-value .num');
      if (monthKpis[0]) monthKpis[0].textContent = s.cost.toFixed(1);
      if (monthKpis[1]) monthKpis[1].textContent = s.carbon.toFixed(0);
      if (monthKpis[2]) monthKpis[2].textContent = s.renewable.toFixed(1);
      if (monthKpis[3]) monthKpis[3].textContent = s.smoothness.toFixed(2);
      toast('方案簇已切换', `已加载 ${s.id} ${s.name} 的运行方案，约束校验通过。`, 'info');
    });
  });

  const exportBtn = view.querySelector('#exportPlanBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const lines = ['时段,电负荷(MW),热负荷(MWth),冷负荷(MW),电网购电(MW),光伏(MW),瓦斯发电(MW),乏风氧化(MW),储能净出力(MW)'];
      HOURS.forEach((h, i) => {
        lines.push([h, electricityDemand[i], heatDemand[i], coolingDemand[i], gridImport[i], pvOutput[i], gasOutput[i], vamOutput[i], storageNetElectric[i]].join(','));
      });
      downloadText(`CMIES_调度方案_${appState.planScenario}.csv`, lines.join('\n'));
      toast('方案已导出', `已导出 ${appState.planScenario} 场景的 24h 调度方案 CSV。`, 'good');
    });
  }
  const dispatchBtn = view.querySelector('#dispatchBtn');
  if (dispatchBtn) {
    dispatchBtn.addEventListener('click', () => {
      dispatchBtn.disabled = true;
      dispatchBtn.innerHTML = `${iconSvg('refresh')}下发中…`;
      setTimeout(() => {
        dispatchBtn.disabled = false;
        dispatchBtn.innerHTML = `${iconSvg('arrow-right')}下发指令`;
        toast('指令已下发', `已向综合能源站下发 ${appState.planScenario} 方案，等待执行端确认。`, 'good');
      }, 900);
    });
  }
}
