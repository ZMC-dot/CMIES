/* 稳态智擎 · 系统总览与多模态感知 */

function renderOverview() {
  const now = new Date();
  const dateLabel = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
  const loadSeries = [
    { name: '电负荷', color: 'var(--c-1)', values: electricityDemand, area: true },
    { name: '热负荷', color: 'var(--c-2)', values: heatDemand, area: false },
    { name: '冷负荷', color: 'var(--c-3)', values: coolingDemand, area: false },
  ];
  const loadChart = chartLine({
    labels: HOURS,
    series: loadSeries,
    min: 0,
    max: 34,
    width: 820,
    height: 300,
    showPoints: false,
    xTickEvery: 3,
  });
  const scenarioDonut = chartDonut(
    scenarios.map((s) => ({ label: `${s.id} ${s.name}`, value: s.prob, color: s.color })),
    { centerValue: '1.00', centerLabel: '概率归一' }
  );
  const knowledgeWeekly = [0.62, 0.65, 0.68, 0.71, 0.74, 0.77, 0.8, 0.83];
  const knowledgeChart = chartLine({
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
    series: [{ name: '平均置信度', color: 'var(--c-1)', values: knowledgeWeekly, area: true }],
    min: 0.58,
    max: 0.9,
    width: 460,
    height: 168,
    yTicks: 4,
    showPoints: false,
    xTickEvery: 2,
  });

  return `<div class="page overview-page">
    <section class="hero">
      <div class="hero-copy">
        <div class="hero-kicker"><span></span>稳态运行态势 · ${dateLabel}</div>
        <h2>矿山综合能源系统<br><span class="hero-em">稳态运行优化</span></h2>
        <p>面向设备、负荷与环境协同演化的运行优化原型，集成动态演化图谱、稳态进化求解、优化知识沉淀与仿真验证，展示从状态感知到方案生成的完整流程。</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#/optimization">${iconSvg('play')}启动稳态进化</a>
          <a class="btn btn-ghost" href="#/dispatch">查看今日方案${iconSvg('arrow-right')}</a>
        </div>
        <div class="hero-meta">
          <span><i class="live-dot"></i>图谱在线</span>
          <span><b>7</b> 场景节点</span>
          <span><b>6 × 80</b> 并行种群</span>
          <span><b>246</b> 知识条目</span>
        </div>
      </div>
      <div class="hero-panel">
        <div class="hero-panel-head"><span>STEADY INDEX</span>${pill('实时计算', 'good')}</div>
        <div class="hero-ring">${chartRing(92.6, { label: '稳态指数', color: 'var(--accent)' })}</div>
        <p class="hero-panel-note">系统处于安全、经济、低碳的稳态运行区间</p>
        <div class="hero-panel-stats">
          <div><span>供能连续</span><strong>99.98<small>%</small></strong></div>
          <div><span>指令平滑</span><strong>0.94</strong></div>
          <div><span>知识置信</span><strong>0.83</strong></div>
        </div>
      </div>
    </section>

    <div class="kpi-grid cols-6">
      ${kpiCard({ label: '日运行成本', value: '38.6', unit: '万元/日', icon: 'trend-down', tone: 'amber', delta: '6.2%', trend: 'down', good: true, hint: '较鲁棒基线', spark: [41.2, 40.8, 40.1, 39.7, 39.2, 38.9, 38.8, 38.6] })}
      ${kpiCard({ label: '碳排放', value: '286.4', unit: 'tCO₂e/日', icon: 'leaf', tone: 'mint', delta: '4.8%', trend: 'down', good: true, hint: '较确定性优化', spark: [301, 299, 296, 293, 291, 288, 287, 286.4] })}
      ${kpiCard({ label: '衍生能源利用率', value: '78.6', unit: '%', icon: 'waves', tone: 'blue', delta: '3.2pp', trend: 'up', good: true, hint: '环比上周', spark: [72.4, 73.1, 74, 75.2, 76.1, 77, 77.8, 78.6] })}
      ${kpiCard({ label: '供能可靠率', value: '99.98', unit: '%', icon: 'shield', tone: 'violet', delta: '0.03pp', trend: 'up', good: true, hint: '刚性需求保障', spark: [99.94, 99.95, 99.96, 99.96, 99.97, 99.97, 99.98, 99.98] })}
      ${kpiCard({ label: '指令平滑度', value: '0.94', unit: '', icon: 'activity', tone: 'rose', delta: '0.11', trend: 'up', good: true, hint: '目标 ≥ 0.85', spark: [0.88, 0.89, 0.9, 0.91, 0.92, 0.93, 0.94, 0.94] })}
      ${kpiCard({ label: '稳态指数', value: '92.6', unit: '', icon: 'gauge', tone: 'gold', delta: '2.4', trend: 'up', good: true, hint: '目标 ≥ 90', spark: [88.2, 89, 89.7, 90.4, 91, 91.6, 92.1, 92.6] })}
    </div>

    <div class="grid-12">
      <section class="card span-8 card-topo">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">ENERGY FLOW</span>
            <h3>多能耦合与能量流</h3>
            <p>矿井水、乏风、瓦斯等伴生能源与电、热多能流协同供给</p>
          </div>
          <div class="card-tools">
            <span class="chip">${iconSvg('clock')}16:00 运行快照</span>
            <a class="link-arrow" href="#/perception">设备感知${iconSvg('arrow-right')}</a>
          </div>
        </div>
        <div class="legend legend-topo">
          <span class="legend-item"><i style="background:var(--c-electric)"></i>电力流</span>
          <span class="legend-item"><i style="background:var(--c-amber)"></i>热力流</span>
          <span class="legend-item"><i style="background:var(--c-gas)"></i>瓦斯</span>
          <span class="legend-item"><i style="background:var(--c-water)"></i>矿井水</span>
          <span class="legend-note">点击节点查看设备档案</span>
        </div>
        <div class="topo-wrap">${renderTopology()}</div>
        <div class="topo-foot">
          <span class="topo-hint">${iconSvg('info')}线宽与流动粒子表示当前能量流方向</span>
          <div class="topo-totals">
            <span>供电 <b>27.8 MW</b></span>
            <span>供热 <b>10.2 MWth</b></span>
            <span>储能 <b>SOC 74%</b></span>
          </div>
        </div>
      </section>

      <section class="card span-4 event-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">EVENT STREAM</span>
            <h3>实时事件</h3>
            <p>感知、优化与知识模块的最新动态</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('radio')}6 条</span></div>
        </div>
        <div class="event-list">
          ${events
            .map(
              (e) => `<div class="event-item">
                <div class="event-time">${e.time}</div>
                <div class="event-rail"><i class="event-dot tone-${e.tone}"></i></div>
                <div class="event-content">
                  <div class="event-head"><span class="event-tag tone-${e.tone}">${e.tag}</span><strong>${e.title}</strong></div>
                  <p>${e.text}</p>
                </div>
              </div>`
            )
            .join('')}
        </div>
        <div class="event-foot"><span><i class="live-dot"></i>事件流已接入</span><span>过去 1 h · 18 条</span></div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-7">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">MULTI-ENERGY LOAD</span>
            <h3>24h 多能负荷曲线</h3>
            <p>电、热、冷三类负荷的日内变化与峰谷特征</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('activity')}预测 MAPE 3.1%</span></div>
        </div>
        ${legendHtml(loadSeries)}
        <div class="chart-wrap">${loadChart}</div>
        <div class="chart-foot"><span>电负荷峰值 30.6 MW @ 17:00</span><span>热负荷峰值 11.4 MWth @ 20:00</span><span>峰谷价差 0.88 元/kWh</span></div>
      </section>

      <section class="card span-5">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">SCENARIO DISTRIBUTION</span>
            <h3>典型场景概率</h3>
            <p>由图谱联合分布降维生成的 7 个场景节点</p>
          </div>
          <div class="card-tools"><a class="link-arrow" href="#/scenarios">场景推演${iconSvg('arrow-right')}</a></div>
        </div>
        <div class="scenario-overview">
          <div class="donut-wrap">${scenarioDonut}</div>
          <div class="scenario-mini-list">
            ${scenarios
              .map(
                (s) => `<a class="scenario-mini" href="#/scenarios" data-scenario-pick="${s.id}">
                  <span class="scenario-mini-name"><i style="background:${s.color}"></i>${s.id} ${s.name}</span>
                  <span class="scenario-mini-bar"><i style="width:${(s.prob / 0.3) * 100}%;background:${s.color}"></i></span>
                  <b>${(s.prob * 100).toFixed(0)}%</b>
                </a>`
              )
              .join('')}
          </div>
        </div>
        <div class="scenario-path">
          <span>${iconSvg('route')}最可能演化路径</span>
          <strong>S1 → S2</strong>
          <b>0.26</b>
        </div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-7">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">PARALLEL PLAN CLUSTER</span>
            <h3>优化方案簇</h3>
            <p>面向多条演化路径的并行运行方案，兼具结构相似性与场景适应性</p>
          </div>
          <div class="card-tools">
            <span class="chip">${iconSvg('git-branch')}结构相似度 0.89</span>
            <a class="link-arrow" href="#/optimization">稳态进化${iconSvg('arrow-right')}</a>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table plan-table">
            <thead><tr><th>场景</th><th>概率</th><th>日成本 / 万元</th><th>碳排 / tCO₂e</th><th>平滑度</th><th>状态</th></tr></thead>
            <tbody>
              ${scenarios
                .map(
                  (s) => `<tr class="clickable-row" data-plan-row="${s.id}">
                    <td><span class="scenario-id"><i style="background:${s.color}"></i><b>${s.id}</b>${s.name}</span></td>
                    <td>${(s.prob * 100).toFixed(0)}%</td>
                    <td>${s.cost.toFixed(1)}</td>
                    <td>${s.carbon.toFixed(1)}</td>
                    <td>${s.smoothness.toFixed(2)}</td>
                    <td>${pill('已生成', 'good')}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot"><span><i class="live-dot"></i>方案簇已通过 6 项运行约束校验</span><span>精英迁移 148 次 · 稳态指数 92.6</span></div>
      </section>

      <section class="card span-5">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">KNOWLEDGE EVOLUTION</span>
            <h3>知识进化态势</h3>
            <p>优化知识随图谱拓扑演化而自主积累、强化与调用</p>
          </div>
          <div class="card-tools"><a class="link-arrow" href="#/knowledge">知识图谱${iconSvg('arrow-right')}</a></div>
        </div>
        <div class="mini-stats">
          <div><span>知识条目</span><strong>246<small>条</small></strong></div>
          <div><span>平均置信度</span><strong>0.83</strong></div>
          <div><span>搜索加速</span><strong>31<small>%</small></strong></div>
        </div>
        <div class="mini-chart-head"><span>知识置信度演化</span><span>近 8 周</span></div>
        <div class="knowledge-chart">${knowledgeChart}</div>
        <div class="knowledge-tags">
          <span>${iconSvg('sparkles')}精英迁移 <b>0.87</b></span>
          <span>${iconSvg('target')}约束修复 <b>0.89</b></span>
          <span>${iconSvg('git-branch')}相似交叉 <b>0.83</b></span>
        </div>
        <div class="knowledge-mini-foot"><span>本周新增 12 条</span><span>休眠 3 条</span><span>迁移成功率 86%</span></div>
      </section>
    </div>
  </div>`;
}

function bindOverview(view) {
  view.querySelectorAll('.topo-node').forEach((node) => {
    const activate = () => openAssetDrawer(node.dataset.asset);
    node.addEventListener('click', activate);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });
  view.querySelectorAll('[data-plan-row]').forEach((row) => {
    row.addEventListener('click', () => {
      appState.planScenario = row.dataset.planRow;
      location.hash = '#/dispatch';
    });
  });
  view.querySelectorAll('[data-scenario-pick]').forEach((el) => {
    el.addEventListener('click', () => {
      appState.scenario = el.dataset.scenarioPick;
    });
  });
}

/* ----------------------------- 多模态感知 ----------------------------- */

function forecastBundle(energy, horizon) {
  const source = energy === '电' ? electricityDemand : energy === '热' ? heatDemand : coolingDemand;
  let labels;
  let actual;
  let forecast;
  let xTickEvery;
  if (horizon === '日前') {
    labels = HOURS.slice();
    actual = source.slice();
    forecast = actual.map((v, i) => r1(v * (1 + 0.018 * Math.sin(i * 0.76 + 1.1) + 0.006 * Math.cos(i * 1.5))));
    xTickEvery = 3;
  } else if (horizon === '日内') {
    const idx = [16, 17, 18, 19, 20, 21, 22, 23];
    labels = idx.map((i) => HOURS[i]);
    actual = idx.map((i) => source[i]);
    forecast = actual.map((v, i) => r1(v * (1 + 0.016 * Math.sin((i + 16) * 0.8) + 0.004 * Math.cos(i))));
    xTickEvery = 1;
  } else {
    labels = Array.from({ length: 13 }, (_, i) => {
      const h = 16 + Math.floor(i / 12);
      const m = (i % 12) * 5;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    });
    const v0 = source[16];
    const v1 = source[17];
    actual = labels.map((_, i) => r1(v0 + (v1 - v0) * (i / 12)));
    forecast = actual.map((v, i) => r1(v * (1 + 0.008 * Math.sin(i * 0.9 + 0.6))));
    xTickEvery = 2;
  }
  const mape = (actual.reduce((acc, v, i) => acc + Math.abs((v - forecast[i]) / v), 0) / actual.length) * 100;
  return { labels, actual, forecast, mape, xTickEvery, unit: energy === '电' ? 'MW' : 'MWth' };
}

function forecastBlockHtml() {
  const bundle = forecastBundle(appState.energy, appState.horizon);
  const series = [
    { name: '实际值', color: 'var(--c-3)', values: bundle.actual, area: true },
    { name: '预测值', color: 'var(--c-2)', values: bundle.forecast, dash: true, area: false },
  ];
  const chart = chartLine({
    labels: bundle.labels,
    series,
    min: 0,
    width: 820,
    height: 300,
    showPoints: false,
    xTickEvery: bundle.xTickEvery,
    unit: bundle.unit,
  });
  return `${legendHtml(series)}<div class="chart-wrap">${chart}</div>`;
}

function paintForecast(root) {
  const bundle = forecastBundle(appState.energy, appState.horizon);
  root.querySelector('#forecastMount').innerHTML = forecastBlockHtml();
  const mapeEl = root.querySelector('#forecastMape');
  if (mapeEl) mapeEl.innerHTML = `${iconSvg('activity')}MAPE ${bundle.mape.toFixed(1)}%`;
  root.querySelectorAll('[data-forecast-horizon]').forEach((el) => el.classList.toggle('is-active', el.dataset.forecastHorizon === appState.horizon));
  root.querySelectorAll('[data-forecast-energy]').forEach((el) => el.classList.toggle('is-active', el.dataset.forecastEnergy === appState.energy));
}

function corrColor(value) {
  const abs = Math.abs(value);
  const strength = Math.round(10 + abs * 62);
  if (value >= 0) return `color-mix(in srgb, var(--c-1) ${strength}%, transparent)`;
  return `color-mix(in srgb, var(--c-2) ${strength}%, transparent)`;
}

function renderPerception() {
  const selectedAsset = assetById(appState.selectedAsset);
  const envCards = [
    { label: '矿井水温度', value: '21.6', unit: '°C', delta: '+0.4°C', tone: 'blue', icon: 'droplet', spark: [21.1, 21.2, 21.3, 21.4, 21.3, 21.5, 21.6, 21.6] },
    { label: '乏风瓦斯浓度', value: '0.42', unit: '%', delta: '+0.03pp', tone: 'amber', icon: 'wind', spark: [0.36, 0.37, 0.4, 0.38, 0.4, 0.41, 0.42, 0.42] },
    { label: '地热井出口', value: '42.3', unit: '°C', delta: '−0.2°C', tone: 'mint', icon: 'thermometer', spark: [42.8, 42.6, 42.7, 42.5, 42.4, 42.3, 42.4, 42.3] },
    { label: '环境温度', value: '−6.4', unit: '°C', delta: '−2.1°C', tone: 'rose', icon: 'cloud', spark: [-4.5, -4.8, -5.0, -5.2, -5.4, -5.9, -6.2, -6.4] },
  ];
  const corrLabels = ['设备', '电负荷', '热负荷', '水温', '乏风', '地热'];
  const corrMatrix = [
    [1.0, 0.18, 0.24, -0.31, 0.09, -0.12],
    [0.18, 1.0, 0.72, 0.26, 0.34, 0.11],
    [0.24, 0.72, 1.0, 0.48, 0.27, 0.22],
    [-0.31, 0.26, 0.48, 1.0, 0.56, 0.38],
    [0.09, 0.34, 0.27, 0.56, 1.0, 0.18],
    [-0.12, 0.11, 0.22, 0.38, 0.18, 1.0],
  ];
  const anomalies = [
    { time: '16:04', modal: '环境', signal: '乏风瓦斯浓度', drift: '0.42% → 0.68%', confidence: '0.94', action: '进入观察', tone: 'warn' },
    { time: '15:58', modal: '设备', signal: '水源热泵 COP', drift: '3.96 → 3.80', confidence: '0.91', action: '持续跟踪', tone: 'warn' },
    { time: '15:41', modal: '负荷', signal: '洗浴热负荷', drift: '+11.2%', confidence: '0.88', action: '已纳入场景', tone: 'info' },
    { time: '15:27', modal: '设备', signal: '光伏逆变器电流', drift: '组串偏差 2.3%', confidence: '0.82', action: '已复核', tone: 'good' },
  ];
  const channels = [
    { icon: 'cpu', name: 'OPC UA', desc: '采煤机 / 主通风机', rate: '3.8 万点/min', latency: '18 ms' },
    { icon: 'factory', name: 'Modbus TCP', desc: '热泵 / 燃气锅炉', rate: '2.6 万点/min', latency: '24 ms' },
    { icon: 'zap', name: 'IEC 104', desc: '电网 / 变电站', rate: '1.2 万点/min', latency: '31 ms' },
    { icon: 'droplet', name: 'MQTT', desc: '环境 / 水文', rate: '4.8 万点/min', latency: '42 ms' },
  ];

  return `<div class="page perception-page">
    ${leadBar({
      icon: 'radio',
      title: '感知闭环已就绪',
      text: '318 个测点完成统一时标对齐；设备、负荷与环境三类模态正在同步进入动态演化图谱。',
      aside: pill('SYNC · 42 ms', 'good'),
    })}
    <div class="kpi-grid cols-4">
      ${kpiCard({ label: '接入测点', value: '318', unit: '个', icon: 'database', tone: 'blue', delta: '12', trend: 'up', good: true, hint: '较上周新增', spark: [296, 300, 304, 306, 310, 313, 316, 318] })}
      ${kpiCard({ label: '测点在线率', value: '98.7', unit: '%', icon: 'activity', tone: 'mint', delta: '0.4pp', trend: 'up', good: true, hint: '314 / 318 在线', spark: [97.8, 98.0, 98.1, 98.3, 98.4, 98.5, 98.6, 98.7] })}
      ${kpiCard({ label: '同步时延', value: '42', unit: 'ms', icon: 'clock', tone: 'amber', delta: '6 ms', trend: 'down', good: true, hint: '端到端最大时延', spark: [49, 48, 47, 46, 45, 44, 43, 42] })}
      ${kpiCard({ label: '数据置信度', value: '0.96', unit: '', icon: 'sparkles', tone: 'violet', delta: '0.02', trend: 'up', good: true, hint: '多源一致性评估', spark: [0.92, 0.93, 0.93, 0.94, 0.95, 0.95, 0.96, 0.96] })}
    </div>

    <div class="grid-12">
      <section class="card span-4 device-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">EQUIPMENT HEALTH</span>
            <h3>关键设备健康</h3>
            <p>点击设备查看多模态状态与退化趋势</p>
          </div>
          <div class="card-tools"><span class="chip">6 台</span></div>
        </div>
        <div class="device-list">
          ${perceptionDeviceIds
            .map((id) => {
              const a = assetById(id);
              const active = appState.selectedAsset === id;
              return `<button type="button" class="device-row ${active ? 'is-active' : ''}" data-asset="${id}">
                <span class="device-symbol tone-${a.tone}">${iconSvg(assetIcon(a))}</span>
                <span class="device-main"><strong>${a.name}</strong><small>${a.status} · ${a.value}</small></span>
                <span class="device-health"><b>${a.health}</b><small>%</small><i class="progress"><em style="width:${a.health}%" class="bg-${a.health >= 90 ? 'good' : a.health < 86 ? 'warn' : 'info'}"></em></i></span>
                <span class="device-chevron">${iconSvg('chevron-right')}</span>
              </button>`;
            })
            .join('')}
        </div>
        <div class="device-note">${iconSvg('shield')}健康度低于 85% 时，自动触发预测性维护与备用设备预置。</div>
      </section>

      <section class="card span-5 asset-detail-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">MULTIMODAL PROFILE</span>
            <h3>设备状态画像</h3>
            <p>振动、电气、热工与环境信号的融合表征</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('scan')}1 min 更新</span></div>
        </div>
        <div id="assetDetail">${assetInlineHtml(selectedAsset)}</div>
      </section>

      <section class="card span-3 env-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">MINE ENVIRONMENT</span>
            <h3>环境与伴生能源</h3>
            <p>矿井水 / 乏风 / 地热</p>
          </div>
        </div>
        <div class="env-grid">
          ${envCards
            .map(
              (c) => `<div class="env-item tone-${c.tone}">
                <div class="env-head"><span class="env-icon">${iconSvg(c.icon)}</span><span>${c.label}</span></div>
                <div class="env-value">${c.value}<small>${c.unit}</small></div>
                <div class="env-foot"><span class="env-delta">${c.delta}</span>${chartSpark(c.spark, toneColor(c.tone), 72, 26)}</div>
              </div>`
            )
            .join('')}
        </div>
        <div class="stream-box">
          <div class="stream-head"><span>实时数据流</span><strong>12.4 万点/min</strong></div>
          <div class="stream-bar"><i style="width:78%"></i></div>
          <div class="stream-meta"><span>${iconSvg('radio')}5 类协议</span><span>丢包率 0.02%</span></div>
        </div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-8 forecast-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">MULTI-SCALE FORECAST</span>
            <h3>多时间尺度负荷预测</h3>
            <p>时空通道协同 TCN-Transformer · 实际值与预测值对比</p>
          </div>
          <div class="card-tools forecast-tools">
            <span class="chip" id="forecastMape">${iconSvg('activity')}MAPE 3.1%</span>
            <div class="segmented">
              ${['日前', '日内', '实时'].map((h) => `<button type="button" data-forecast-horizon="${h}" class="${appState.horizon === h ? 'is-active' : ''}">${h}</button>`).join('')}
            </div>
            <div class="segmented">
              ${['电', '热', '冷'].map((e) => `<button type="button" data-forecast-energy="${e}" class="${appState.energy === e ? 'is-active' : ''}">${e}</button>`).join('')}
            </div>
          </div>
        </div>
        <div id="forecastMount">${forecastBlockHtml()}</div>
        <div class="chart-foot"><span>模型：多尺度融合 CNN-BiLSTM 对比通道</span><span>滚动更新 15 min</span><span>训练窗口 90 d</span></div>
      </section>

      <section class="card span-4 corr-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">MULTIMODAL COUPLING</span>
            <h3>模态耦合矩阵</h3>
            <p>互信息 + Granger 因果检验</p>
          </div>
        </div>
        <div class="corr-grid">
          <div class="corr-corner"></div>
          ${corrLabels.map((l) => `<div class="corr-col">${l}</div>`).join('')}
          ${corrLabels
            .map(
              (l, i) => `<div class="corr-row">${l}</div>${corrMatrix[i]
                .map(
                  (v, j) => `<div class="corr-cell" style="background:${corrColor(v)}" data-tip="${esc(corrLabels[i] + ' ↔ ' + corrLabels[j] + ' · 相关系数 ' + v.toFixed(2))}">${v.toFixed(2)}</div>`
                )
                .join('')}`
            )
            .join('')}
        </div>
        <div class="corr-legend"><span>−1</span><i></i><span>0</span><i></i><span>+1</span></div>
        <div class="corr-insights">
          <div>${iconSvg('sparkles')}<span>热负荷 ↔ 电负荷 <b>0.72</b>，最强正向耦合对。</span></div>
          <div>${iconSvg('activity')}<span>水温 ↔ 乏风 <b>0.56</b>，环境模态间存在显著共变。</span></div>
        </div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-7">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">DRIFT & ANOMALY</span>
            <h3>异常与分布漂移</h3>
            <p>在线检测 · 最近 1 小时</p>
          </div>
          <div class="card-tools">${pill('4 项待关注', 'warn')}</div>
        </div>
        <div class="table-wrap">
          <table class="data-table anomaly-table">
            <thead><tr><th>时间</th><th>模态</th><th>信号</th><th>漂移 / 异常</th><th>置信度</th><th>处置</th></tr></thead>
            <tbody>
              ${anomalies
                .map(
                  (a) => `<tr>
                    <td>${a.time}</td><td><span class="modal-tag">${a.modal}</span></td><td>${a.signal}</td><td class="mono">${a.drift}</td><td>${a.confidence}</td><td>${pill(a.action, a.tone)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot"><span><i class="live-dot"></i>分布漂移监测已开启</span><span>KS 检验 + 增量图学习</span></div>
      </section>

      <section class="card span-5">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">DATA CHANNELS</span>
            <h3>数据接入通道</h3>
            <p>多源异构协议适配与实时质量监控</p>
          </div>
          <div class="card-tools"><button type="button" class="btn btn-soft btn-sm" id="syncBtn">${iconSvg('refresh')}校准时标</button></div>
        </div>
        <div class="channel-list">
          ${channels
            .map(
              (c) => `<div class="channel-row">
                <span class="channel-icon">${iconSvg(c.icon)}</span>
                <div class="channel-main"><strong>${c.name}</strong><small>${c.desc}</small></div>
                <div class="channel-rate"><strong>${c.rate}</strong><small>延迟 ${c.latency}</small></div>
                ${pill('在线', 'good')}
              </div>`
            )
            .join('')}
        </div>
        <div class="channel-foot"><span>测点在线 314 / 318</span><span>丢包率 0.02%</span></div>
      </section>
    </div>
  </div>`;
}

function bindPerception(view) {
  const paintAsset = (id) => {
    appState.selectedAsset = id;
    const asset = assetById(id);
    const detail = view.querySelector('#assetDetail');
    if (detail) {
      detail.innerHTML = assetInlineHtml(asset);
      hydrateIcons(detail);
    }
    view.querySelectorAll('.device-row').forEach((row) => row.classList.toggle('is-active', row.dataset.asset === id));
  };

  view.querySelectorAll('.device-row').forEach((row) => {
    row.addEventListener('click', () => paintAsset(row.dataset.asset));
  });
  const detail = view.querySelector('#assetDetail');
  if (detail) {
    detail.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-asset]');
      if (btn) openAssetDrawer(btn.dataset.openAsset);
    });
  }

  view.querySelectorAll('[data-forecast-horizon]').forEach((el) => {
    el.addEventListener('click', () => {
      appState.horizon = el.dataset.forecastHorizon;
      paintForecast(view);
    });
  });
  view.querySelectorAll('[data-forecast-energy]').forEach((el) => {
    el.addEventListener('click', () => {
      appState.energy = el.dataset.forecastEnergy;
      paintForecast(view);
    });
  });

  const syncBtn = view.querySelector('#syncBtn');
  if (syncBtn) {
    syncBtn.addEventListener('click', () => {
      syncBtn.disabled = true;
      syncBtn.innerHTML = `${iconSvg('refresh')}校准时标中…`;
      setTimeout(() => {
        syncBtn.disabled = false;
        syncBtn.innerHTML = `${iconSvg('refresh')}校准时标`;
        toast('时间对齐完成', '318 个测点已统一到 1 分钟时标，最大同步时延 42 ms。', 'good');
      }, 850);
    });
  }
}
