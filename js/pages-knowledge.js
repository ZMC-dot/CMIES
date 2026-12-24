/* 稳态智擎 · 优化知识图谱与综合评估 */

const KNOWLEDGE_FILTERS = [
  { id: 'all', label: '全部' },
  { id: 'high', label: '高效' },
  { id: 'observe', label: '观察' },
  { id: 'sleep', label: '休眠' },
];

function knowledgeLayerLabel(node) {
  return node.layer === 'feature' ? '问题特征层' : '进化模式层';
}

function knowledgeFocusHtml(node) {
  const isPattern = node.layer === 'pattern';
  const linked = knowledgeEdges
    .filter((e) => e.source === node.id || e.target === node.id)
    .map((e) => knowledgeById(e.source === node.id ? e.target : e.source));
  const unique = [...new Map(linked.map((n) => [n.id, n])).values()].slice(0, 4);
  const ringColor = isPattern ? 'var(--c-1)' : 'var(--c-3)';
  const labels = ['8 次前', '7 次前', '6 次前', '5 次前', '4 次前', '3 次前', '2 次前', '最近'];
  const trendChart = chartLine({
    labels,
    series: [{ name: '置信度', color: ringColor, values: node.trend, area: true }],
    min: 0.5,
    max: 1,
    width: 460,
    height: 152,
    yTicks: 3,
    showPoints: false,
    xTickEvery: 2,
  });
  return `<div class="kg-focus">
    <div class="kg-focus-head">
      <span class="kg-focus-code" style="--layer-color:${ringColor}">${node.id}</span>
      <div class="kg-focus-title"><span>${knowledgeLayerLabel(node)}</span><h3>${node.name}</h3></div>
      ${pill(isPattern ? node.status : '任务特征', isPattern ? (node.status === '核心' ? 'good' : node.status === '观察' ? 'warn' : 'muted') : 'info')}
    </div>
    <p class="kg-focus-desc">${node.description}</p>
    <div class="kg-focus-mid">
      <div class="kg-focus-ring">${chartRing(node.confidence * 100, { color: ringColor, label: '置信度', digits: 0 })}</div>
      <div class="kg-focus-stats">
        <div><span>累计调用</span><strong>${node.uses}<small>次</small></strong></div>
        <div><span>关联节点</span><strong>${linked.length}<small>个</small></strong></div>
        <div><span>知识类型</span><strong class="small">${isPattern ? '搜索模式' : '问题特征'}</strong></div>
      </div>
    </div>
    <div class="kg-linked">
      <div class="kg-linked-head"><span>${isPattern ? '高相关问题特征' : '高推荐进化模式'}</span><span>${unique.length} 个</span></div>
      ${unique
        .map((n) => `<div class="kg-linked-row"><i style="background:${n.layer === 'pattern' ? 'var(--c-1)' : 'var(--c-3)'}"></i><span>${n.id} ${n.name}</span><b>${n.confidence.toFixed(2)}</b></div>`)
        .join('')}
    </div>
    <div class="mini-chart-head"><span>置信度演化</span><span>在线反馈 · 贝叶斯更新</span></div>
    <div class="kg-trend">${trendChart}</div>
    <button type="button" class="btn btn-primary btn-block" data-action="transfer">${iconSvg('share')}执行知识迁移</button>
    <div class="kg-transfer-status" id="knowledgeTransferStatus">${appState.knowledgeTransferDone ? '<i class="live-dot"></i>已向当前场景注入 3 条搜索模式' : '等待触发 · 将注入初始种群与算子选择'}</div>
  </div>`;
}

function knowledgeFilteredRows() {
  if (appState.knowledgeFilter === 'all') return knowledgeEntries;
  const map = { high: '高效', observe: '观察', sleep: '休眠' };
  return knowledgeEntries.filter((e) => e.status === map[appState.knowledgeFilter]);
}

function renderEvaluation() {
  const radars = evalRadar;
  const radarChart = chartRadar({ axes: radars.axes, series: radars.series, max: radars.max });
  const longChart = chartLine({
    labels: longTermDays,
    series: longTermSeries,
    min: 60,
    max: 100,
    width: 820,
    height: 300,
    yTicks: 5,
    showPoints: false,
    xTickEvery: 4,
    unit: '分',
  });
  const methods = [
    ['本方法', 38.6, 286.4, 78.6, 0.94, 91.6],
    ['多场景鲁棒优化', 44.3, 343.2, 72.1, 0.82, 78.4],
    ['传统动态优化', 45.8, 361.7, 69.5, 0.78, 73.2],
    ['确定性优化', 43.1, 330.8, 67.2, 0.68, 71.8],
  ];
  const robustness = [
    { name: '电负荷 +20%', proposed: 2.1, baseline: 6.8 },
    { name: '矿井水温度 −5°C', proposed: 2.8, baseline: 7.4 },
    { name: '乏风浓度 −30%', proposed: 1.9, baseline: 5.9 },
    { name: '设备退化 +15%', proposed: 3.2, baseline: 8.1 },
  ];
  return `<div class="page evaluation-page">
    ${leadBar({
      icon: 'bar',
      title: '长周期验证结果',
      text: '在 30 天动态测试序列与 4 类压力扰动下，对比传统动态优化、多场景鲁棒优化与确定性优化，量化稳态运行的综合收益。',
      aside: `<button type="button" class="btn btn-soft btn-sm" id="exportEvalBtn">${iconSvg('download')}导出评估摘要</button>${pill('仿真测算 · 30 d', 'info')}`,
    })}
    <div class="kpi-grid cols-6">
      ${kpiCard({ label: '运行成本', value: '−12.8', unit: '%', icon: 'trend-down', tone: 'amber', delta: '较鲁棒基线', trend: 'down', good: true, hint: '万元/日', spark: [44.3, 43.7, 42.6, 41.8, 40.9, 40.1, 39.4, 38.6] })}
      ${kpiCard({ label: '碳排放', value: '−18.6', unit: '%', icon: 'leaf', tone: 'mint', delta: '较确定性优化', trend: 'down', good: true, hint: 'tCO₂e/日', spark: [351, 341, 330, 321, 311, 301, 294, 286] })}
      ${kpiCard({ label: '衍生能源利用率', value: '+9.4', unit: 'pp', icon: 'waves', tone: 'blue', delta: '较鲁棒基线', trend: 'up', good: true, hint: '目标 80%', spark: [69.2, 70.4, 71.8, 73.0, 74.2, 75.8, 77.1, 78.6] })}
      ${kpiCard({ label: '指令平滑度', value: '+31', unit: '%', icon: 'activity', tone: 'rose', delta: '较动态优化', trend: 'up', good: true, hint: '0.72 → 0.94', spark: [0.72, 0.75, 0.78, 0.81, 0.84, 0.87, 0.9, 0.94] })}
      ${kpiCard({ label: '求解时间', value: '−36', unit: '%', icon: 'clock', tone: 'violet', delta: '知识迁移加速', trend: 'down', good: true, hint: '小时级滚动', spark: [100, 96, 91, 85, 80, 75, 70, 64] })}
      ${kpiCard({ label: '供能可靠率', value: '99.98', unit: '%', icon: 'shield', tone: 'gold', delta: '+0.03pp', trend: 'up', good: true, hint: '刚性需求保障', spark: [99.94, 99.95, 99.95, 99.96, 99.97, 99.97, 99.98, 99.98] })}
    </div>

    <div class="grid-12">
      <section class="card span-5">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">MULTI-DIMENSION</span>
            <h3>综合能力雷达</h3>
            <p>经济、低碳、可靠、平稳、衍生能源与求解效率</p>
          </div>
        </div>
        ${legendHtml(radars.series)}
        <div class="chart-wrap">${radarChart}</div>
        <div class="radar-insights">
          <div><span>综合得分</span><strong>91.6</strong></div>
          <div><span>领先鲁棒基线</span><strong>+13.2</strong></div>
          <div><span>相对短板</span><strong>88.0<small>衍生能源</small></strong></div>
        </div>
      </section>

      <section class="card span-7">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">METHOD COMPARISON</span>
            <h3>多方法综合对比</h3>
            <p>在相同典型场景序列与约束条件下的长周期均值</p>
          </div>
          <div class="card-tools">${pill('本方法最优', 'good')}</div>
        </div>
        <div class="table-wrap">
          <table class="data-table compare-table">
            <thead><tr><th>方法</th><th>成本 / 万元</th><th>碳排 / t</th><th>衍生能源</th><th>平滑度</th><th>综合评分</th></tr></thead>
            <tbody>
              ${methods
                .map(
                  (m, i) => `<tr class="${i === 0 ? 'is-best' : ''}">
                    <td><span class="method-name">${i === 0 ? iconSvg('sparkles') : ''}${m[0]}</span></td>
                    <td>${m[1].toFixed(1)}</td><td>${m[2].toFixed(1)}</td><td>${m[3].toFixed(1)}%</td><td>${m[4].toFixed(2)}</td>
                    <td><div class="score-cell"><i class="progress"><em style="width:${m[5]}%" class="${i === 0 ? 'bg-good' : 'bg-info'}"></em></i><b>${m[5]}</b></div></td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot"><span><i class="live-dot"></i>相对鲁棒优化：成本 −12.8% · 碳排 −16.5%</span><span>30 天滚动均值</span></div>
        <div class="compare-insights">
          <div><span>成本</span><b>−12.8%</b></div>
          <div><span>碳排</span><b>−13.4%</b></div>
          <div><span>平滑度</span><b>+20.5%</b></div>
        </div>
        <div class="comparison-notes">
          <div><i></i><span>30 天滚动测试中，本方法稳态指数均值 92.7，较鲁棒优化高 11.3。</span></div>
          <div><i></i><span>4 类压力扰动下，性能衰减控制在 3.2% 以内。</span></div>
          <div><i></i><span>消融结果表明，知识迁移与跨种群协同是平稳性提升的主要来源。</span></div>
        </div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-8">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">LONG-TERM STABILITY</span>
            <h3>长周期动态性能</h3>
            <p>30 天连续运行中稳态指数的保持能力</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('activity')}30 d 滚动</span></div>
        </div>
        ${legendHtml(longTermSeries)}
        <div class="chart-wrap">${longChart}</div>
        <div class="chart-foot"><span>本方法稳态指数均值 92.7</span><span>最大回撤 2.1</span><span>基线最大回撤 8.6</span></div>
      </section>

      <section class="card span-4">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">STRESS TEST</span>
            <h3>鲁棒性压力测试</h3>
            <p>扰动场景下的性能衰减度</p>
          </div>
        </div>
        <div class="robust-list">
          ${robustness
            .map(
              (r) => `<div class="robust-item">
                <div class="robust-head"><strong>${r.name}</strong><span>性能衰减</span></div>
                <div class="robust-row"><span>本方法</span><div class="robust-bar"><i style="width:${r.proposed * 10}%" class="bg-good"></i></div><b>${r.proposed.toFixed(1)}%</b></div>
                <div class="robust-row"><span>鲁棒基线</span><div class="robust-bar"><i style="width:${r.baseline * 10}%" class="bg-warn"></i></div><b>${r.baseline.toFixed(1)}%</b></div>
              </div>`
            )
            .join('')}
        </div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-6">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">ABLATION STUDY</span>
            <h3>消融实验</h3>
            <p>关键模块对综合性能的贡献</p>
          </div>
        </div>
        <div class="ablation-list">
          ${ablation
            .map(
              (a) => `<div class="ablation-row">
                <span class="ablation-name">${a.name}</span>
                <div class="progress"><i style="width:${a.value}%" class="bg-${a.tone}"></i></div>
                <b>${a.value.toFixed(1)}</b>
              </div>`
            )
            .join('')}
        </div>
        <div class="ablation-note">${iconSvg('info')}知识迁移、双图谱协同与跨种群协同共同支撑稳态性能提升。</div>
      </section>

      <section class="card span-6">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">ANNUAL BENEFIT</span>
            <h3>年化综合效益</h3>
            <p>典型矿山算例仿真测算</p>
          </div>
          <div class="card-tools">${pill('仿真测算', 'info')}</div>
        </div>
        <div class="benefit-grid">
          ${annualBenefits
            .map(
              (b) => `<div class="benefit-card">
                <span class="benefit-icon">${iconSvg(b.icon)}</span>
                <div class="benefit-value">${b.value}<small>${b.unit}</small></div>
                <div class="benefit-label">${b.label}</div>
                <small>${b.sub}</small>
              </div>`
            )
            .join('')}
        </div>
      </section>
    </div>
  </div>`;
}

function bindEvaluation(view) {
  const exportBtn = view.querySelector('#exportEvalBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const rows = [
        '矿山综合能源系统稳态运行优化 · 评估摘要',
        '说明：本摘要为典型矿山算例仿真测算结果，仅用于原型系统功能演示。',
        '',
        '指标,本方法,多场景鲁棒优化,变化',
        `日运行成本（万元）,38.6,44.3,-12.8%`,
        `日碳排放（tCO2e）,286.4,343.2,-16.5%`,
        `衍生能源利用率（%）,78.6,72.1,+6.5pp`,
        `指令平滑度,0.94,0.82,+14.6%`,
        `供能可靠率（%）,99.98,99.96,+0.02pp`,
        `30天稳态指数均值,92.7,81.4,+11.3`,
      ];
      downloadText('CMIES_综合评估摘要.csv', rows.join('\n'));
      toast('评估摘要已导出', '已生成 30 天仿真评估摘要 CSV 文件。', 'good');
    });
  }
}

function renderKnowledge() {
  const node = knowledgeById(appState.knowledgeNode);
  const rows = knowledgeFilteredRows();
  const graph = renderKnowledgeGraph(appState.knowledgeNode);
  return `<div class="page knowledge-page">
    ${leadBar({
      icon: 'book',
      title: '知识图谱已与演化图谱同构',
      text: '外层编码场景问题特征，内层凝练搜索模式；知识沿场景图的拓扑关系被精准锚定、迁移、强化或休眠。',
      aside: `${pill('外层 7 · 内层 6', 'info')}${pill('拓扑同构', 'good')}`,
    })}
    <div class="kpi-grid cols-4">
      ${kpiCard({ label: '知识条目', value: '246', unit: '条', icon: 'book', tone: 'blue', delta: '12', trend: 'up', good: true, hint: '本周新增', spark: [196, 204, 212, 220, 228, 234, 240, 246] })}
      ${kpiCard({ label: '平均置信度', value: '0.83', unit: '', icon: 'target', tone: 'mint', delta: '0.06', trend: 'up', good: true, hint: '较上周', spark: [0.7, 0.72, 0.74, 0.76, 0.78, 0.8, 0.81, 0.83] })}
      ${kpiCard({ label: '知识复用率', value: '71', unit: '%', icon: 'refresh', tone: 'amber', delta: '5pp', trend: 'up', good: true, hint: '跨场景调用', spark: [58, 60, 62, 64, 66, 68, 69, 71] })}
      ${kpiCard({ label: '迁移成功率', value: '86', unit: '%', icon: 'share', tone: 'violet', delta: '4pp', trend: 'up', good: true, hint: '知识注入有效', spark: [76, 78, 79, 81, 82, 84, 85, 86] })}
    </div>

    <div class="grid-12">
      <section class="card span-8 graph-card knowledge-graph-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">DUAL-LAYER KNOWLEDGE GRAPH</span>
            <h3>双层优化知识图谱</h3>
            <p>问题特征与进化模式沿场景拓扑同构组织</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('sparkles')}注意力关联</span></div>
        </div>
        <div class="kg-legend">
          <span><i class="kg-legend-dot outer"></i>问题特征层（外层）</span>
          <span><i class="kg-legend-dot inner"></i>进化模式层（内层）</span>
          <span><i class="kg-legend-line"></i>连线粗细 = 推荐概率</span>
        </div>
        <div class="graph-wrap kg-wrap" id="knowledgeGraphMount">${graph}</div>
        <div class="graph-foot"><span><i class="live-dot"></i>知识图谱在线演化</span><span>点击节点查看可迁移知识</span></div>
      </section>

      <section class="card span-4 graph-side-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">KNOWLEDGE PROFILE</span>
            <h3>知识条目</h3>
            <p>模式置信度、调用与迁移状态</p>
          </div>
        </div>
        <div id="knowledgeFocus">${knowledgeFocusHtml(node)}</div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-7">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">KNOWLEDGE BASE</span>
            <h3>知识条目清单</h3>
            <p>依据在线反馈持续评估与演化</p>
          </div>
          <div class="card-tools">
            <div class="segmented" id="knowledgeFilter">
              ${KNOWLEDGE_FILTERS.map((f) => `<button type="button" data-kfilter="${f.id}" class="${appState.knowledgeFilter === f.id ? 'is-active' : ''}">${f.label}</button>`).join('')}
            </div>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>编号</th><th>进化模式</th><th>关联问题</th><th>调用次数</th><th>置信度</th><th>状态</th></tr></thead>
            <tbody id="knowledgeTableBody">
              ${rows
                .map(
                  (e) => `<tr>
                    <td><span class="mono">${e.id}</span></td><td><b>${e.pattern}</b></td><td>${e.feature}</td><td>${e.calls}</td>
                    <td><div class="confidence-cell"><i class="progress"><em style="width:${e.confidence * 100}%" class="${e.tone === 'good' ? 'bg-good' : e.tone === 'info' ? 'bg-info' : 'bg-muted'}"></em></i><b>${e.confidence.toFixed(2)}</b></div></td>
                    <td>${pill(e.status, e.tone)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot"><span><i class="live-dot"></i>贝叶斯置信度更新</span><span>低效知识将自动休眠</span></div>
      </section>

      <section class="card span-5">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">TRANSFER LOG</span>
            <h3>知识迁移记录</h3>
            <p>“场景驱动搜索，搜索凝练知识，知识反哺搜索”</p>
          </div>
          <div class="card-tools">${pill('闭环运行', 'good')}</div>
        </div>
        <div class="transfer-log">
          ${knowledgeTransferLog
            .map(
              (l) => `<div class="transfer-log-item"><span class="transfer-log-tag">${l.tag}</span><div><p>${l.text}</p><small>${l.time}</small></div></div>`
            )
            .join('')}
        </div>
        <div class="kg-evolution-note">
          <span class="event-tag tone-good">强化</span><span class="event-tag tone-info">融合</span><span class="event-tag tone-muted">休眠</span><span class="event-tag tone-warn">新建</span>
          <p>置信度大于 0.80 进入高效知识集；连续 7 次调用未见增益则休眠或归档。</p>
        </div>
      </section>
    </div>
  </div>`;
}

function bindKnowledge(view) {
  const refresh = () => {
    view.querySelector('#knowledgeGraphMount').innerHTML = renderKnowledgeGraph(appState.knowledgeNode);
    const node = knowledgeById(appState.knowledgeNode);
    view.querySelector('#knowledgeFocus').innerHTML = knowledgeFocusHtml(node);
    hydrateIcons(view.querySelector('#knowledgeFocus'));
  };
  view.querySelector('#knowledgeGraphMount').addEventListener('click', (e) => {
    const node = e.target.closest('[data-knode]');
    if (!node) return;
    appState.knowledgeNode = node.dataset.knode;
    appState.knowledgeTransferDone = false;
    refresh();
  });
  view.querySelector('#knowledgeFocus').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="transfer"]');
    if (!btn) return;
    btn.disabled = true;
    btn.innerHTML = `${iconSvg('refresh')}迁移计算中…`;
    setTimeout(() => {
      appState.knowledgeTransferDone = true;
      btn.disabled = false;
      btn.innerHTML = `${iconSvg('check')}已注入当前场景`;
      const status = view.querySelector('#knowledgeTransferStatus');
      if (status) status.innerHTML = '<i class="live-dot"></i>已向当前场景注入 3 条搜索模式';
      toast('知识迁移完成', '已注入 3 条搜索模式，初始种群适应度预计提升 18.2%。', 'good');
    }, 950);
  });
  view.querySelectorAll('[data-kfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.knowledgeFilter = btn.dataset.kfilter;
      view.querySelectorAll('[data-kfilter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const rows = knowledgeFilteredRows();
      view.querySelector('#knowledgeTableBody').innerHTML = rows
        .map(
          (e) => `<tr>
            <td><span class="mono">${e.id}</span></td><td><b>${e.pattern}</b></td><td>${e.feature}</td><td>${e.calls}</td>
            <td><div class="confidence-cell"><i class="progress"><em style="width:${e.confidence * 100}%" class="${e.tone === 'good' ? 'bg-good' : e.tone === 'info' ? 'bg-info' : 'bg-muted'}"></em></i><b>${e.confidence.toFixed(2)}</b></div></td>
            <td>${pill(e.status, e.tone)}</td>
          </tr>`
        )
        .join('');
    });
  });
}
