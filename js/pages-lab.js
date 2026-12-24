/* 稳态智擎 · 仿真实验室与项目概览 */

const LAB_FAULT_NAME = { none: '无故障', ws: '水源热泵降效', pv: '光伏逆变器故障', vam: '乏风氧化装置停机' };

function labMetrics(p) {
  const elec = 27.8 * p.load;
  const heat = 10.5 * p.heat;
  const pv = 5.9 * p.pv;
  const faultPenalty = { none: 0, ws: 24, pv: 18, vam: 26 }[p.fault] || 0;
  let risk =
    8 +
    Math.max(0, p.load - 1) * 80 +
    Math.max(0, p.heat - 1) * 80 +
    Math.max(0, 1 - p.pv) * 50 +
    Math.max(0, 22 - p.water) * 1.2 +
    Math.max(0, p.vam - 0.45) * 150 +
    p.degrade * 120 +
    faultPenalty;
  risk = clamp(risk, 8, 98);
  let label = '常规稳态';
  if (p.fault === 'ws') label = '设备故障场景';
  else if (p.fault === 'pv') label = '光伏故障场景';
  else if (p.fault === 'vam') label = '乏风装置停机';
  else if (p.heat >= 1.25) label = '寒潮高负荷';
  else if (p.load >= 1.2) label = '高负荷场景';
  else if (p.water <= 16) label = '水源低温';
  else if (p.vam >= 0.7) label = '乏风异常';
  else if (p.load > 1.15 && p.heat > 1.15) label = '复合扰动';
  const riskLabel = risk < 35 ? '低' : risk < 55 ? '中' : risk < 75 ? '高' : '极高';
  const color = risk < 35 ? 'var(--c-1)' : risk < 55 ? 'var(--c-2)' : risk < 75 ? 'var(--c-4)' : 'var(--danger)';
  const margin = clamp(1 - Math.max(p.load / 1.4, p.heat / 1.4), 0.02, 0.55);
  const prob = clamp(0.04 + (1 - risk / 100) * 0.18, 0.03, 0.22);
  return {
    elec,
    heat,
    pv,
    risk,
    riskLabel,
    color,
    label,
    margin,
    prob,
    radar: [
      clamp(((p.load - 0.7) / 0.7) * 100, 0, 100),
      clamp(((p.heat - 0.7) / 0.7) * 100, 0, 100),
      clamp(((1.15 - p.pv) / 0.85) * 100, 0, 100),
      clamp(((22 - p.water) / 10) * 55 + ((p.vam - 0.3) / 0.7) * 45, 0, 100),
      clamp((p.degrade / 0.25) * 100, 0, 100),
    ],
  };
}

function labPreviewHtml(p) {
  const m = labMetrics(p);
  const radar = chartRadar({
    axes: ['负荷强度', '热需求', '光伏波动', '环境扰动', '设备退化'],
    series: [{ name: '场景特征', color: m.color, values: m.radar }],
    max: 100,
    width: 430,
    height: 300,
  });
  return `<div class="lab-preview">
    <div class="lab-preview-head">
      <div class="lab-risk-ring">${chartRing(m.risk, { color: m.color, label: '风险指数', digits: 0 })}</div>
      <div class="lab-preview-copy">
        <span>场景识别结果</span>
        <h3>${m.label}</h3>
        <p>${p.fault !== 'none' ? `故障注入：${LAB_FAULT_NAME[p.fault]}，系统将自动收缩安全边界并调用备用策略。` : '根据当前参数，系统将沿对应场景节点推演并生成适配方案。'}</p>
        <div class="feature-chips">
          <span>概率 ${(m.prob * 100).toFixed(1)}%</span>
          <span>风险 ${m.riskLabel}</span>
          <span>调节裕度 ${(m.margin * 100).toFixed(0)}%</span>
        </div>
      </div>
    </div>
    <div class="lab-metrics">
      <div><span>电负荷</span><strong>${m.elec.toFixed(1)}<small>MW</small></strong></div>
      <div><span>热负荷</span><strong>${m.heat.toFixed(1)}<small>MWth</small></strong></div>
      <div><span>光伏预测</span><strong>${m.pv.toFixed(1)}<small>MW</small></strong></div>
      <div><span>调节裕度</span><strong>${(m.margin * 100).toFixed(0)}<small>%</small></strong></div>
    </div>
    <div class="mini-chart-head"><span>场景特征画像</span><span>五维归一化</span></div>
    <div class="lab-radar">${radar}</div>
    <button type="button" class="btn btn-primary btn-block" data-action="inject-scenario">${iconSvg('upload')}生成并注入场景</button>
    <p class="lab-preview-note">${iconSvg('info')}注入后将进入图谱推演与稳态优化队列</p>
  </div>`;
}

function renderInjectedHtml() {
  if (!appState.injectedScenarios.length) {
    return `<div class="empty-state">${iconSvg('flask')}<strong>暂无注入场景</strong><span>在左侧调整参数并生成场景后，将出现在这里。</span></div>`;
  }
  return appState.injectedScenarios
    .map(
      (s) => `<button type="button" class="injected-item" data-injected="${s.id}">
        <span class="injected-id">${s.id}</span>
        <div class="injected-copy"><strong>${s.name}</strong><small>${s.time} · 电 ${s.params.load.toFixed(2)}× · 热 ${s.params.heat.toFixed(2)}× · 水 ${s.params.water.toFixed(1)}°C</small></div>
        <span class="injected-risk ${s.risk >= 70 ? 'is-high' : s.risk >= 50 ? 'is-mid' : 'is-low'}">${s.riskLabel}风险</span>
        <b>${(s.prob * 100).toFixed(1)}%</b>
      </button>`
    )
    .join('');
}

function renderLab() {
  const sliders = [
    { key: 'load', label: '电负荷系数', min: 0.7, max: 1.4, step: 0.01, unit: '×', digits: 2 },
    { key: 'heat', label: '热负荷系数', min: 0.7, max: 1.4, step: 0.01, unit: '×', digits: 2 },
    { key: 'pv', label: '光伏出力系数', min: 0.3, max: 1.2, step: 0.01, unit: '×', digits: 2 },
    { key: 'water', label: '矿井水温度', min: 12, max: 28, step: 0.1, unit: '°C', digits: 1 },
    { key: 'vam', label: '乏风瓦斯浓度', min: 0.2, max: 1.0, step: 0.01, unit: '%', digits: 2 },
    { key: 'degrade', label: '设备退化程度', min: 0, max: 0.25, step: 0.01, unit: '%', digits: 0, percent: true },
  ];
  return `<div class="page lab-page">
    ${leadBar({
      icon: 'flask',
      title: '可配置的仿真环境',
      text: '集成设备退化、负荷随机性与环境演化模型，支持常规、极端与故障工况的动态场景序列注入，为算法验证提供逼近真实的实验环境。',
      aside: `${pill('仿真时钟 16:00', 'info')}${pill('场景注入器', 'good')}`,
    })}

    <div class="grid-12">
      <section class="card span-7 lab-control-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">SCENARIO BUILDER</span>
            <h3>场景参数配置</h3>
            <p>调整负荷、伴生能源与环境参数，实时生成场景画像</p>
          </div>
          <div class="card-tools"><button type="button" class="btn btn-ghost btn-sm" id="resetLabBtn">${iconSvg('refresh')}重置参数</button></div>
        </div>
        <div class="preset-grid">
          ${labPresets
            .map((p) => `<button type="button" class="preset-card" data-preset="${p.id}"><strong>${p.name}</strong><small>${p.note}</small></button>`)
            .join('')}
        </div>
        <div class="lab-controls">
          ${sliders
            .map(
              (s) => `<div class="lab-control">
                <div class="lab-control-head"><span>${s.label}</span><output data-lab-out="${s.key}">${s.percent ? Math.round(appState.lab[s.key] * 100) : appState.lab[s.key].toFixed(s.digits)}${s.unit}</output></div>
                <input type="range" class="lab-slider" data-lab="${s.key}" min="${s.min}" max="${s.max}" step="${s.step}" value="${appState.lab[s.key]}" aria-label="${s.label}"/>
                <div class="lab-scale"><span>${s.min}${s.unit}</span><span>${s.max}${s.unit}</span></div>
              </div>`
            )
            .join('')}
        </div>
        <div class="lab-fault-row">
          <label for="labFault">${iconSvg('alert')}故障注入</label>
          <select id="labFault">${labFaults.map((f) => `<option value="${f.id}" ${appState.lab.fault === f.id ? 'selected' : ''}>${f.name}</option>`).join('')}</select>
          <span>故障会收缩设备安全边界，并触发备用策略与滚动校正。</span>
        </div>
        <div class="lab-hint-panel">
          <div><span>01</span><strong>配置参数</strong><small>调整负荷、伴生能源与环境条件</small></div>
          <div><span>02</span><strong>生成场景</strong><small>实时映射风险、概率与特征画像</small></div>
          <div><span>03</span><strong>注入序列库</strong><small>进入图谱推演与稳态优化队列</small></div>
        </div>
      </section>

      <section class="card span-5 lab-preview-card">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">LIVE SCENARIO PROFILE</span>
            <h3>实时场景画像</h3>
            <p>参数变化即时映射为场景标签、风险与特征</p>
          </div>
          <div class="card-tools"><span class="chip"><i class="live-dot"></i>实时</span></div>
        </div>
        <div id="labPreview">${labPreviewHtml(appState.lab)}</div>
      </section>
    </div>

    <div class="grid-12">
      <section class="card span-6">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">SYSTEM CONFIGURATION</span>
            <h3>典型矿山系统配置</h3>
            <p>设备容量与当前运行基准</p>
          </div>
          <div class="card-tools"><span class="chip">${iconSvg('database')}数值仿真</span></div>
        </div>
        <div class="table-wrap">
          <table class="data-table config-table">
            <thead><tr><th>设备</th><th>额定容量</th><th>当前运行</th></tr></thead>
            <tbody>
              ${assetCapacities.map((a) => `<tr><td><b>${a[0]}</b></td><td>${a[1]}</td><td>${a[2]}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="table-foot"><span><i class="live-dot"></i>仿真引擎已就绪</span><span>步长 1 h · 滚动窗口 15 min</span></div>
      </section>

      <section class="card span-6">
        <div class="card-head">
          <div>
            <span class="card-eyebrow">INJECTED SCENARIOS</span>
            <h3>场景序列库</h3>
            <p>点击场景可回载参数，进入推演与优化队列</p>
          </div>
          <div class="card-tools"><span class="chip" id="injectedCount">${appState.injectedScenarios.length} 个场景</span></div>
        </div>
        <div class="injected-list" id="injectedList">${renderInjectedHtml()}</div>
        <div class="table-foot"><span><i class="live-dot"></i>场景序列已接入图谱推演</span><span>支持常规 / 极端 / 故障工况</span></div>
      </section>
    </div>
  </div>`;
}

function syncLabControls(view) {
  view.querySelectorAll('[data-lab]').forEach((input) => {
    const key = input.dataset.lab;
    input.value = appState.lab[key];
    const out = view.querySelector(`[data-lab-out="${key}"]`);
    if (out) {
      if (key === 'degrade') out.textContent = `${Math.round(appState.lab[key] * 100)}%`;
      else if (key === 'water') out.textContent = `${appState.lab[key].toFixed(1)}°C`;
      else if (key === 'vam') out.textContent = `${appState.lab[key].toFixed(2)}%`;
      else out.textContent = `${appState.lab[key].toFixed(2)}×`;
    }
  });
  const select = view.querySelector('#labFault');
  if (select) select.value = appState.lab.fault;
  view.querySelectorAll('[data-preset]').forEach((btn) => {
    const preset = labPresets.find((p) => p.id === btn.dataset.preset);
    const match = preset && ['load', 'heat', 'pv', 'water', 'vam', 'degrade', 'fault'].every((k) => {
      const a = appState.lab[k];
      const b = preset.params[k];
      return typeof a === 'number' ? Math.abs(a - b) < 1e-6 : a === b;
    });
    btn.classList.toggle('is-active', !!match);
  });
}

function paintLab(view) {
  const preview = view.querySelector('#labPreview');
  if (preview) {
    preview.innerHTML = labPreviewHtml(appState.lab);
    hydrateIcons(preview);
  }
  syncLabControls(view);
}

function bindLab(view) {
  view.querySelectorAll('.lab-slider').forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.dataset.lab;
      appState.lab[key] = Number(input.value);
      paintLab(view);
    });
  });
  view.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = labPresets.find((p) => p.id === btn.dataset.preset);
      if (!preset) return;
      appState.lab = { ...preset.params };
      paintLab(view);
      toast('场景模板已载入', `已载入“${preset.name}”参数，可在右侧查看场景画像。`, 'info');
    });
  });
  const resetBtn = view.querySelector('#resetLabBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      appState.lab = { ...labPresets[0].params };
      paintLab(view);
      toast('参数已重置', '已恢复至常规稳态工况参数。', 'info');
    });
  }
  const select = view.querySelector('#labFault');
  if (select) {
    select.addEventListener('change', () => {
      appState.lab.fault = select.value;
      paintLab(view);
    });
  }
  view.querySelector('#labPreview').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="inject-scenario"]');
    if (!btn) return;
    const m = labMetrics(appState.lab);
    const max = appState.injectedScenarios.reduce((acc, s) => Math.max(acc, Number(s.id.replace(/\D/g, '')) || 0), 0);
    const now = new Date();
    appState.injectedScenarios.unshift({
      id: `X-${String(max + 1).padStart(2, '0')}`,
      name: m.label,
      risk: m.risk,
      riskLabel: m.riskLabel,
      prob: m.prob,
      time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      params: { ...appState.lab },
    });
    view.querySelector('#injectedList').innerHTML = renderInjectedHtml();
    const count = view.querySelector('#injectedCount');
    if (count) count.textContent = `${appState.injectedScenarios.length} 个场景`;
    hydrateIcons(view);
    toast('场景已注入', `“${m.label}”已进入场景序列库，等待图谱推演与稳态优化。`, 'good');
  });
  view.querySelector('#injectedList').addEventListener('click', (e) => {
    const item = e.target.closest('[data-injected]');
    if (!item) return;
    const found = appState.injectedScenarios.find((s) => s.id === item.dataset.injected);
    if (!found) return;
    appState.lab = { ...found.params };
    paintLab(view);
    toast('参数已回载', `已载入 ${found.id} ${found.name} 的场景参数。`, 'info');
  });
}

/* ----------------------------- 项目概览 ----------------------------- */

function renderAbout() {
  return `<div class="page about-page">
    <section class="about-hero">
      <div class="about-hero-copy">
        <div class="hero-kicker"><span></span>NSFC 面上项目 · 配套原型系统</div>
        <h2>面向多模态协同演化的<br><span class="hero-em">矿山综合能源系统</span><br>稳态运行优化</h2>
        <p>以“演化建模、进化求解、知识学习、应用验证”为主线，回应“设备—负荷—环境”多模态协同演化带来的稳态运行挑战。</p>
        <div class="about-meta">
          <span><b>2027</b>—<b>2030</b></span>
          <span><b>4</b> 项研究内容</span>
          <span><b>2</b> 个关键科学问题</span>
          <span><b>1</b> 套原型系统</span>
        </div>
      </div>
      <div class="about-hero-side">
        <div class="about-emblem">${iconSvg('route')}</div>
        <div class="about-side-label">SCENARIO → ALGORITHM → KNOWLEDGE</div>
        <h3>场景驱动搜索<br>搜索凝练知识<br>知识反哺搜索</h3>
        <p>动态演化图谱 · 稳态进化算法 · 双层优化知识图谱</p>
      </div>
    </section>

    <section class="card about-goal">
      <div class="about-goal-head">
        <span class="card-eyebrow">RESEARCH OBJECTIVE</span>
        <h3>研究目标</h3>
      </div>
      <p>为矿山综合能源系统在复杂动态环境下的稳态运行提供理论基础。融合设备状态、负荷需求、环境参数等多源异构数据，构建动态演化图谱；设计面向场景图拓扑的种群协同进化机制；构建拓扑同构的双层优化知识图谱；最终完成典型矿山集成验证与示范应用。</p>
      <div class="goal-tags">
        <span>演化建模</span><span>进化求解</span><span>知识学习</span><span>应用验证</span>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div>
          <span class="card-eyebrow">RESEARCH CONTENTS</span>
          <h3>四条研究内容</h3>
          <p>层层递进：图谱为索引，算法生成方案，知识反哺搜索，集成验证闭环</p>
        </div>
        <div class="card-tools">${pill('4 个研究模块', 'info')}</div>
      </div>
      <div class="research-grid">
        ${researchContents
          .map(
            (r) => `<article class="research-card">
              <div class="research-top"><span class="research-no">${r.no}</span><span class="research-line"></span></div>
              <span class="research-en">${r.en}</span>
              <h4>${r.title}</h4>
              <p>${r.text}</p>
              <div class="research-tags">${r.tags.map((t) => `<span>${t}</span>`).join('')}</div>
            </article>`
          )
          .join('')}
      </div>
    </section>

    <section class="card closed-loop-card">
      <div class="card-head">
        <div><span class="card-eyebrow">CLOSED-LOOP DECISION</span><h3>“场景—算法—知识”协同决策闭环</h3></div>
      </div>
      <div class="closed-loop">
        ${[
          ['radio', '状态感知', '多模态数据对齐'],
          ['share', '图谱推演', '概率场景生成'],
          ['cpu', '方案优化', '稳态协同进化'],
          ['book', '知识沉淀', '置信度演化'],
          ['refresh', '滚动执行', '平滑切换与反馈'],
        ]
          .map(
            (x, i) => `<div class="loop-step"><span class="loop-icon">${iconSvg(x[0])}</span><strong>${x[1]}</strong><small>${x[2]}</small>${i < 4 ? `<span class="loop-arrow">${iconSvg('arrow-right')}</span>` : ''}</div>`
          )
          .join('')}
      </div>
    </section>

    <div class="grid-12">
      <section class="card span-6">
        <div class="card-head">
          <div><span class="card-eyebrow">KEY SCIENTIFIC QUESTIONS</span><h3>两个关键科学问题</h3></div>
        </div>
        <div class="question-list">
          <div class="question-item">
            <span class="question-no">Q1</span>
            <div><h4>多模态协同演化动态对算法稳态收敛进程的破坏机理</h4><p>揭示非周期性、强耦合、网状演化的问题环境如何导致搜索方向失准、种群多样性丧失与历史经验失效。</p></div>
          </div>
          <div class="question-item">
            <span class="question-no">Q2</span>
            <div><h4>稳态进化中内生性知识的自主积累与跨场景迁移机制</h4><p>在动态演化网络中建立知识自主积累、组织、调用与更新的闭环，使算法具备伴随系统持续学习与自我进化的能力。</p></div>
          </div>
        </div>
      </section>

      <section class="card span-6">
        <div class="card-head">
          <div><span class="card-eyebrow">INNOVATIONS</span><h3>三点创新</h3></div>
        </div>
        <div class="innovation-list">
          ${innovations
            .map(
              (x) => `<div class="innovation-item"><span class="innovation-no">${x.no}</span><div><h4>${x.title}</h4><p>${x.text}</p></div></div>`
            )
            .join('')}
        </div>
      </section>
    </div>

    <section class="card">
      <div class="card-head">
        <div><span class="card-eyebrow">RESEARCH PLAN</span><h3>年度研究计划</h3><p>2027—2030 分阶段推进，逐步形成理论与技术闭环</p></div>
      </div>
      <div class="timeline">
        ${planYears
          .map(
            (p) => `<div class="timeline-item">
              <div class="timeline-year"><strong>${p.year}</strong><span>${p.label}</span></div>
              <div class="timeline-card"><p>${p.text}</p><small>${p.output}</small></div>
            </div>`
          )
          .join('')}
      </div>
    </section>

    <section class="card outcomes-card">
      <div class="card-head">
        <div><span class="card-eyebrow">EXPECTED OUTCOMES</span><h3>预期成果</h3></div>
        <div class="card-tools">${pill('理论 · 技术 · 应用', 'good')}</div>
      </div>
      <div class="outcome-grid">
        ${[
          ['20', '篇', '高水平论文', '其中一区 / Top / CCF-A 不少于 10 篇'],
          ['10', '项', '国家发明专利', '围绕图谱、算法与知识调控布局'],
          ['5', '项', '软件著作权', '形成自主知识产权软件原型'],
          ['1', '套', '原型系统', '“矿山综合能源系统稳态运行优化软件”'],
          ['1', '个', '示范应用', '在典型矿山完成集成验证'],
          ['4 / 20', '名', '人才培养', '博士研究生 4 名 · 硕士研究生 20 名'],
        ]
          .map(
            (o) => `<div class="outcome-item"><div class="outcome-value">${o[0]}<small>${o[1]}</small></div><strong>${o[2]}</strong><p>${o[3]}</p></div>`
          )
          .join('')}
      </div>
    </section>

    <div class="about-disclaimer">${iconSvg('info')}本原型系统为项目申请书配套演示，页面数值由典型矿山算例仿真生成，仅用于系统功能展示，不代表现场实测结果。</div>
  </div>`;
}

function bindAbout() {}
