/* 稳态智擎 · 动态演化图谱与场景推演 */

function renderEvolutionSide(graph, nodeId) {
  const node = graph.nodes.find((n) => n.id === nodeId) || graph.nodes[0];
  const outgoing = graph.edges.filter((e) => e.source === node.id).sort((a, b) => b.prob - a.prob);
  const attrs = [
    { label: '设备健康', value: node.attrs.health * 100, text: node.attrs.health.toFixed(2), color: 'var(--c-1)' },
    { label: '电负荷系数', value: (node.attrs.elec / 1.4) * 100, text: `${node.attrs.elec.toFixed(2)}×`, color: 'var(--c-3)' },
    { label: '热负荷系数', value: (node.attrs.heat / 1.45) * 100, text: `${node.attrs.heat.toFixed(2)}×`, color: 'var(--c-2)' },
    { label: '矿井水温度', value: ((node.attrs.water - 12) / 14) * 100, text: `${node.attrs.water.toFixed(1)}°C`, color: 'var(--c-water)' },
    { label: '乏风浓度', value: (node.attrs.vam / 0.85) * 100, text: `${node.attrs.vam.toFixed(2)}%`, color: 'var(--c-5)' },
  ];
  return `<div class="node-profile">
    <div class="node-profile-head">
      <span class="node-badge" style="--node-color:${node.color}">${node.id}</span>
      <div class="node-profile-title"><span>当前选中节点</span><h3>${node.name}</h3></div>
      ${pill(`风险 ${node.risk}`, riskTone(node.risk))}
    </div>
    <div class="node-probability">
      <div class="node-ring">${chartRing(node.prob * 100, { color: node.color, label: '节点概率', digits: 1 })}</div>
      <div class="node-attrs">
        ${attrs
          .map(
            (a) => `<div class="node-attr">
              <div class="node-attr-head"><span>${a.label}</span><b>${a.text}</b></div>
              <div class="progress"><i style="width:${Math.min(100, Math.max(4, a.value)).toFixed(1)}%;background:${a.color}"></i></div>
            </div>`
          )
          .join('')}
      </div>
    </div>
    <div class="outgoing-head"><span>高概率转移</span><span>${outgoing.length} 条</span></div>
    <div class="outgoing-list">
      ${
        outgoing.length
          ? outgoing
              .map((e) => {
                const target = scenarioById(e.target);
                return `<div class="outgoing-row">
                  <span class="outgoing-target"><i style="background:${target.color}"></i>${e.target} ${target.name}</span>
                  <span class="outgoing-bar"><i style="width:${Math.min(100, e.prob * 260)}%;background:${target.color}"></i></span>
                  <b>${(e.prob * 100).toFixed(0)}%</b>
                </div>`;
              })
              .join('')
          : '<div class="outgoing-empty">该节点当前无向外转移边。</div>'
      }
    </div>
    <div class="node-action">
      <button type="button" class="btn btn-primary btn-block" data-action="to-scenarios">${iconSvg('layers')}送入场景推演</button>
      <p>节点属性由图谱编码器从多模态特征实时生成</p>
    </div>
  </div>`;
}

function renderEvolution() {
  const graph = getEvolutionGraph(appState.graphScale, appState.graphStep);
  const trendLabels = ['T−3', 'T−2', 'T−1', 'T0', 'T+1', 'T+2', 'T+3', 'T+4'];
  const trendSeries = ['S1', 'S2', 'S3'].map((id) => {
    const s = scenarioById(id);
    return {
      name: `${id} ${s.name}`,
      color: s.color,
      values: trendLabels.map((_, i) => getEvolutionGraph('日前', i - 3).nodes.find((n) => n.id === id).prob),
    };
  });
  const trendChart = chartLine({
    labels: trendLabels,
    series: trendSeries,
    min: 0.05,
    max: 0.4,
    width: 820,
    height: 280,
    yTicks: 4,
    showPoints: false,
    xTickEvery: 1,
    highlight: 3,
  });
  const logs = [
    { time: '刚刚', tag: '边权', text: 'S3 → S4 转移概率 0.30，维持高概率路径。', tone: 'info' },
    { time: '12 s', tag: '节点', text: 'S3 场景概率由 0.15 上调至 0.16。', tone: 'warn' },
    { time: '28 s', tag: '振幅', text: 'S5 乏风浓度编码 +0.06，风险标识转为“中”。', tone: 'warn' },
    { time: '42 s', tag: '合并', text: '冗余节点 1 个已归档，拓扑结构保持 7 节点。', tone: 'good' },
  ];

  return `<div class="page evolution-page">
    ${leadBar({
      icon: 'share',
      title: '图谱正在跟随系统演化',
      text: '图谱以概率转移边刻画“设备—负荷—环境”的协同演化；当前处于多时间尺度推演窗口，节点属性与边权持续增量更新。',
      aside: `${pill(`图谱版本 v${appState.scenarioVersion.toFixed(2)}`, 'good')}${pill('增量更新 12 s', 'info')}`,
    })}
    <div class="kpi-grid cols-4">
      ${kpiCard({ label: '图谱节点', value: '7', unit: '个', icon: 'share', tone: 'blue', delta: '0', trend: 'up', good: true, hint: '临时节点 0', spark: [7, 7, 7, 7, 7, 7, 7, 7] })}
      ${kpiCard({ label: '有向转移边', value: '12', unit: '条', icon: 'route', tone: 'mint', delta: '2', trend: 'up', good: true, hint: '较上一版本', spark: [9, 9, 10, 10, 11, 11, 12, 12] })}
      ${kpiCard({ label: '拓扑置信度', value: '0.91', unit: '', icon: 'target', tone: 'violet', delta: '0.03', trend: 'up', good: true, hint: '边权自洽性', spark: [0.84, 0.85, 0.86, 0.87, 0.88, 0.89, 0.9, 0.91] })}
      ${kpiCard({ label: '最新增量', value: '12', unit: 's', icon: 'refresh', tone: 'amber', delta: '3 s', trend: 'down', good: true, hint: '节点与边权更新', spark: [21, 19, 18, 17, 15, 14, 13, 12] })}
    </div>

    <div class="grid-12">
      <section class="card span-8 graph-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">DYNAMIC EVOLUTION GRAPH</span>
            <h3>动态演化图谱</h3>
            <p>节点表征多模态状态，边表征概率转移关系</p>
          </div>
          <div class="card-tools graph-tools">
            <span class="chip" id="graphStepLabel">${iconSvg('clock')}T+${appState.graphStep}</span>
            <div class="segmented">
              ${['日前', '日内', '实时'].map((s) => `<button type="button" data-evolution-scale="${s}" class="${appState.graphScale === s ? 'is-active' : ''}">${s}</button>`).join('')}
            </div>
            <button type="button" class="btn btn-soft btn-sm" id="stepGraphBtn">${iconSvg('play')}推演下一时刻</button>
          </div>
        </div>
        <div class="graph-legend">
          <span>${iconSvg('info')}节点大小 ∝ 场景概率</span>
          <span>${iconSvg('route')}边宽 ∝ 转移概率</span>
          <span>${iconSvg('scan')}点击节点聚焦路径</span>
        </div>
        <div class="graph-wrap" id="evolutionGraphMount">${renderFlowGraph({ nodes: graph.nodes, edges: graph.edges, selected: appState.selectedGraphNode, prefix: 'evo' })}</div>
        <div class="graph-foot"><span><i class="live-dot"></i>在线图学习已开启</span><span>节点特征：设备健康 / 负荷 / 水温 / 乏风浓度</span></div>
      </section>

      <section class="card span-4 graph-side-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">NODE PROFILE</span>
            <h3>节点属性</h3>
            <p>选中节点的状态编码与演进出口</p>
          </div>
        </div>
        <div id="evolutionSide">${renderEvolutionSide(graph, appState.selectedGraphNode)}</div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-7">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">PROBABILITY EVOLUTION</span>
            <h3>概率演化趋势</h3>
            <p>关键场景节点在未来窗口内的概率轨迹</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('activity')}滚动预测</span></div>
        </div>
        ${legendHtml(trendSeries)}
        <div class="chart-wrap">${trendChart}</div>
        <div class="chart-foot"><span>当前窗口 T0</span><span>预测时域 4 h</span><span>更新频率 12 s</span></div>
      </section>

      <section class="card span-5">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">ONLINE UPDATE LOG</span>
            <h3>增量更新日志</h3>
            <p>图结构、节点属性与边权的自主维护</p>
          </div>
          <div class="card-tools">${pill('拓扑稳定', 'good')}</div>
        </div>
        <div class="compact-log">
          ${logs
            .map(
              (l) => `<div class="compact-log-item">
                <span class="compact-log-time">${l.time}</span>
                <span class="event-tag tone-${l.tone}">${l.tag}</span>
                <p>${l.text}</p>
              </div>`
            )
            .join('')}
        </div>
        <div class="graph-health">
          <div><span>节点新增 / 归档</span><strong>0 / 1</strong></div>
          <div><span>边权调整</span><strong>3 条</strong></div>
          <div><span>全量重训练</span><strong>未触发</strong></div>
        </div>
      </section>
    </div>
  </div>`;
}

function bindEvolution(view) {
  const refresh = () => {
    const graph = getEvolutionGraph(appState.graphScale, appState.graphStep);
    view.querySelector('#evolutionGraphMount').innerHTML = renderFlowGraph({
      nodes: graph.nodes,
      edges: graph.edges,
      selected: appState.selectedGraphNode,
      prefix: 'evo',
    });
    view.querySelector('#evolutionSide').innerHTML = renderEvolutionSide(graph, appState.selectedGraphNode);
    hydrateIcons(view.querySelector('#evolutionSide'));
    view.querySelectorAll('[data-evolution-scale]').forEach((el) => el.classList.toggle('is-active', el.dataset.evolutionScale === appState.graphScale));
    const label = view.querySelector('#graphStepLabel');
    if (label) label.innerHTML = `${iconSvg('clock')}T+${appState.graphStep}`;
  };
  view.querySelectorAll('[data-evolution-scale]').forEach((el) => {
    el.addEventListener('click', () => {
      appState.graphScale = el.dataset.evolutionScale;
      refresh();
      toast('推演尺度已切换', `当前展示${appState.graphScale}尺度的节点概率与转移边权。`, 'info');
    });
  });
  const stepBtn = view.querySelector('#stepGraphBtn');
  if (stepBtn) {
    stepBtn.addEventListener('click', () => {
      if (appState.graphStep >= 8) {
        toast('已到达推演窗口末端', '可切换时间尺度或重新开始推演。', 'info');
        return;
      }
      appState.graphStep += 1;
      refresh();
      toast('推演完成', `已进入 T+${appState.graphStep}，图谱节点概率与边权完成增量更新。`, 'info');
    });
  }
  view.querySelector('#evolutionGraphMount').addEventListener('click', (e) => {
    const node = e.target.closest('[data-gnode]');
    if (!node) return;
    appState.selectedGraphNode = node.dataset.gnode;
    refresh();
  });
  view.querySelector('#evolutionSide').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="to-scenarios"]');
    if (!btn) return;
    appState.scenario = appState.selectedGraphNode;
    location.hash = '#/scenarios';
  });
}

/* ----------------------------- 场景推演 ----------------------------- */

function scenarioFocusHtml(s) {
  return `<div class="scenario-focus">
    <div class="scenario-focus-head">
      <span class="scenario-code" style="--s-color:${s.color}">${s.id}</span>
      <div class="scenario-focus-title"><span>当前选中场景</span><h3>${s.name}</h3></div>
      ${pill(`风险 ${s.risk}`, riskTone(s.risk))}
    </div>
    <p class="scenario-desc">${s.desc}</p>
    <div class="scenario-prob">
      <div class="scenario-prob-value">${(s.prob * 100).toFixed(0)}<small>%</small></div>
      <div class="scenario-prob-bar"><i style="width:${(s.prob / 0.3) * 100}%;background:${s.color}"></i></div>
      <span>场景概率</span>
    </div>
    <div class="feature-chips">${s.features.map((f) => `<span>${f}</span>`).join('')}</div>
    <div class="scenario-metrics-mini">
      <div><span>日成本</span><strong>${s.cost.toFixed(1)}<small>万元</small></strong></div>
      <div><span>碳排放</span><strong>${s.carbon.toFixed(0)}<small>t</small></strong></div>
      <div><span>衍生能源</span><strong>${s.renewable.toFixed(1)}<small>%</small></strong></div>
      <div><span>平滑度</span><strong>${s.smoothness.toFixed(2)}</strong></div>
    </div>
    <button type="button" class="btn btn-primary btn-block" data-action="to-optimization">${iconSvg('cpu')}送入稳态优化</button>
  </div>`;
}

function renderScenarios() {
  const graph = getScenarioGraph();
  const s = scenarioById(appState.scenario);
  const pipeline = [
    { icon: 'share', title: '动态贝叶斯网络', desc: '学习多模态变量联合概率分布', meta: '42 变量 · 68 条件依赖' },
    { icon: 'database', title: '吉布斯采样', desc: '生成带概率权重的状态轨迹', meta: '2,000 条轨迹' },
    { icon: 'git-branch', title: 'DTW 轨迹聚类', desc: '基于动态时间规整的轨迹降维', meta: '聚类数 K = 7' },
    { icon: 'layers', title: '典型场景图', desc: '节点、转移路径与概率的结构化表达', meta: '7 节点 · 12 边' },
  ];
  return `<div class="page scenarios-page">
    ${leadBar({
      icon: 'layers',
      title: '场景集合已生成',
      text: '从动态贝叶斯网络采样 2,000 条状态演化轨迹，经 DTW 轨迹聚类提取 7 个典型场景与 12 条转移路径。',
      aside: `<button type="button" class="btn btn-soft btn-sm" id="resampleBtn">${iconSvg('refresh')}重新采样</button><span data-scenario-version-pill>${pill(`v${appState.scenarioVersion.toFixed(2)} · ${appState.scenarioGeneratedAt}`, 'good')}</span>`,
    })}
    <section class="card pipeline-card">
      <div class="pipeline-head">
        <div><span class="card-eyebrow">FROM DISTRIBUTION TO SCENARIO GRAPH</span><h3>场景降维生成链路</h3></div>
        <span class="pipeline-note">${iconSvg('info')}联合概率分布 → 结构化场景图，压缩比 22.4×</span>
      </div>
      <div class="pipeline-steps">
        ${pipeline
          .map(
            (p, i) => `<div class="pipe-step is-done">
              <span class="pipe-no">0${i + 1}</span>
              <span class="pipe-icon">${iconSvg(p.icon)}</span>
              <div class="pipe-copy"><strong>${p.title}</strong><p>${p.desc}</p><small>${p.meta}</small></div>
              ${i < pipeline.length - 1 ? `<span class="pipe-arrow">${iconSvg('arrow-right')}</span>` : ''}
            </div>`
          )
          .join('')}
      </div>
    </section>

    <div class="grid-12">
      <section class="card span-8 graph-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">REPRESENTATIVE SCENARIO GRAPH</span>
            <h3>典型场景图</h3>
            <p>节点大小表示场景概率，边表示场景间转移路径</p>
          </div>
          <div class="card-tools"><span class="chip" data-scenario-version>${iconSvg('layers')}v${appState.scenarioVersion.toFixed(2)}</span></div>
        </div>
        <div class="graph-legend">
          <span>${iconSvg('info')}节点大小 ∝ 概率</span>
          <span>${iconSvg('route')}边宽 ∝ 转移概率</span>
          <span>${iconSvg('scan')}点击节点查看场景画像</span>
        </div>
        <div class="graph-wrap" id="scenarioGraphMount">${renderFlowGraph({ nodes: graph.nodes, edges: graph.edges, selected: appState.scenario, prefix: 'scg' })}</div>
        <div class="graph-foot"><span><i class="live-dot"></i>概率归一校验通过</span><span>最大概率误差 1.2%</span></div>
      </section>

      <div class="span-4 stack-2">
        <section class="card scenario-focus-card">
          <div class="card-head">
            <div><span class="card-eyebrow">SCENARIO PROFILE</span><h3>场景画像</h3></div>
          </div>
          <div id="scenarioFocus">${scenarioFocusHtml(s)}</div>
        </section>
        <section class="card quality-card">
          <div class="card-head">
            <div><span class="card-eyebrow">SET QUALITY</span><h3>集合质量</h3></div>
            <div class="card-tools">${pill('高代表性', 'good')}</div>
          </div>
          <div class="quality-grid">
            <div><span>场景覆盖度</span><strong>0.91</strong><i class="progress"><em width="91%" style="width:91%" class="bg-good"></em></i></div>
            <div><span>代表性得分</span><strong>0.94</strong><i class="progress"><em style="width:94%" class="bg-good"></em></i></div>
            <div><span>轨迹压缩比</span><strong>22.4×</strong><i class="progress"><em style="width:88%" class="bg-info"></em></i></div>
            <div><span>生成耗时</span><strong>3.8 s</strong><i class="progress"><em style="width:43%" class="bg-info"></em></i></div>
          </div>
          <div class="quality-note">${iconSvg('shield')}KL 散度 0.018 · 概率校准误差 1.2%</div>
        </section>
      </div>
    </div>

    <section class="card">
      <div class="card-head">
        <div>
          <span class="card-eyebrow">SCENARIO SET</span>
          <h3>典型场景集</h3>
          <p>7 个代表性场景覆盖常规、极端与设备退化等演化分支</p>
        </div>
        <div class="card-tools">${pill('2,000 条轨迹 → 7 个场景', 'info')}</div>
      </div>
      <div class="table-wrap">
        <table class="data-table scenario-table">
          <thead><tr><th>场景</th><th>概率</th><th>关键特征</th><th>日成本 / 万元</th><th>碳排 / tCO₂e</th><th>平滑度</th><th>风险</th></tr></thead>
          <tbody>
            ${scenarios
              .map(
                (sc) => `<tr class="clickable-row ${appState.scenario === sc.id ? 'is-selected' : ''}" data-scenario-row="${sc.id}">
                  <td><span class="scenario-id"><i style="background:${sc.color}"></i><b>${sc.id}</b>${sc.name}</span></td>
                  <td>${(sc.prob * 100).toFixed(0)}%</td>
                  <td><span class="feature-inline">${sc.features.slice(0, 2).join(' · ')}</span></td>
                  <td>${sc.cost.toFixed(1)}</td>
                  <td>${sc.carbon.toFixed(1)}</td>
                  <td>${sc.smoothness.toFixed(2)}</td>
                  <td>${pill(sc.risk, riskTone(sc.risk))}</td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div class="table-foot"><span><i class="live-dot"></i>场景集已锁定，可供稳态进化求解器调用</span><span>覆盖 7 类典型演化分支</span></div>
    </section>
  </div>`;
}

function bindScenarios(view) {
  const refresh = () => {
    const graph = getScenarioGraph();
    view.querySelector('#scenarioGraphMount').innerHTML = renderFlowGraph({ nodes: graph.nodes, edges: graph.edges, selected: appState.scenario, prefix: 'scg' });
    view.querySelector('#scenarioFocus').innerHTML = scenarioFocusHtml(scenarioById(appState.scenario));
    hydrateIcons(view.querySelector('#scenarioFocus'));
    view.querySelectorAll('[data-scenario-row]').forEach((row) => row.classList.toggle('is-selected', row.dataset.scenarioRow === appState.scenario));
  };
  view.querySelector('#scenarioGraphMount').addEventListener('click', (e) => {
    const node = e.target.closest('[data-gnode]');
    if (!node) return;
    appState.scenario = node.dataset.gnode;
    refresh();
  });
  view.querySelectorAll('[data-scenario-row]').forEach((row) => {
    row.addEventListener('click', () => {
      appState.scenario = row.dataset.scenarioRow;
      refresh();
    });
  });
  view.querySelector('#scenarioFocus').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="to-optimization"]');
    if (!btn) return;
    appState.planScenario = appState.scenario;
    location.hash = '#/optimization';
  });

  const resampleBtn = view.querySelector('#resampleBtn');
  if (resampleBtn) {
    resampleBtn.addEventListener('click', () => {
      resampleBtn.disabled = true;
      resampleBtn.innerHTML = `${iconSvg('refresh')}重采样中…`;
      setTimeout(() => {
        appState.scenarioVersion = Number((appState.scenarioVersion + 0.01).toFixed(2));
        const now = new Date();
        appState.scenarioGeneratedAt = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        resampleBtn.disabled = false;
        resampleBtn.innerHTML = `${iconSvg('refresh')}重新采样`;
        view.querySelectorAll('[data-scenario-version]').forEach((el) => {
          el.innerHTML = `${iconSvg('layers')}v${appState.scenarioVersion.toFixed(2)}`;
        });
        view.querySelectorAll('[data-scenario-version-pill]').forEach((el) => {
          el.innerHTML = pill(`v${appState.scenarioVersion.toFixed(2)} · ${appState.scenarioGeneratedAt}`, 'good');
        });
        toast('场景集已更新', `已基于图谱版本 v${appState.scenarioVersion.toFixed(2)} 重新采样 2,000 条轨迹，场景概率完成校准。`, 'good');
      }, 1100);
    });
  }
}
