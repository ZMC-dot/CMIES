/* 稳态智擎 · 应用壳层、路由与全局交互 */

const PAGES = {
  overview: { title: '系统总览', eyebrow: '运行决策 / OVERVIEW', render: renderOverview, bind: bindOverview },
  perception: { title: '多模态感知', eyebrow: '运行决策 / PERCEPTION', render: renderPerception, bind: bindPerception },
  evolution: { title: '动态演化图谱', eyebrow: '运行决策 / EVOLUTION GRAPH', render: renderEvolution, bind: bindEvolution },
  scenarios: { title: '场景推演', eyebrow: '运行决策 / SCENARIO GRAPH', render: renderScenarios, bind: bindScenarios },
  optimization: { title: '稳态进化优化', eyebrow: '运行决策 / STEADY OPTIMIZATION', render: renderOptimization, bind: bindOptimization },
  dispatch: { title: '调度方案', eyebrow: '运行决策 / DISPATCH', render: renderDispatch, bind: bindDispatch },
  knowledge: { title: '优化知识图谱', eyebrow: '知识进化 / KNOWLEDGE GRAPH', render: renderKnowledge, bind: bindKnowledge },
  evaluation: { title: '性能评估', eyebrow: '知识进化 / EVALUATION', render: renderEvaluation, bind: bindEvaluation },
  lab: { title: '仿真实验室', eyebrow: '验证平台 / SIMULATION LAB', render: renderLab, bind: bindLab },
  about: { title: '项目概览', eyebrow: '验证平台 / PROJECT OVERVIEW', render: renderAbout, bind: bindAbout },
};

const TOUR_ORDER = ['overview', 'perception', 'evolution', 'scenarios', 'optimization', 'dispatch', 'knowledge', 'evaluation', 'lab', 'about'];
let pageTimers = [];
let tourTimer = null;
let toastCount = 0;

function addPageTimer(id) {
  pageTimers.push(id);
}

function clearPageTimers() {
  pageTimers.forEach((id) => {
    clearInterval(id);
    clearTimeout(id);
  });
  pageTimers = [];
}

function parsePage() {
  const raw = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
  return PAGES[raw] ? raw : 'overview';
}

function updateClock() {
  const now = new Date();
  const timeEl = document.querySelector('#clockTime');
  const dateEl = document.querySelector('#clockDate');
  if (timeEl) timeEl.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (dateEl) dateEl.textContent = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
}

function route() {
  clearPageTimers();
  closeDrawer();
  closeMobileNav();
  const page = parsePage();
  const meta = PAGES[page];
  appState.page = page;
  document.body.dataset.page = page;
  document.querySelectorAll('.nav-item').forEach((item) => {
    const active = item.dataset.page === page;
    item.classList.toggle('is-active', active);
    if (active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });
  document.querySelector('#pageTitle').textContent = meta.title;
  document.querySelector('#eyebrow').textContent = meta.eyebrow;
  document.title = `${meta.title} · 稳态智擎`;
  const view = document.querySelector('#view');
  try {
    view.innerHTML = meta.render();
    hydrateIcons(view);
    meta.bind(view);
    view.classList.remove('page-enter');
    void view.offsetWidth;
    view.classList.add('page-enter');
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="error-state"><span>${iconSvg('alert')}</span><h2>页面渲染出现异常</h2><p>${esc(err.message || String(err))}</p></div>`;
  }
  const main = document.querySelector('.main');
  if (main) main.scrollTo({ top: 0, behavior: 'auto' });
}

function setTheme(theme) {
  appState.theme = theme;
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('cmies-theme', theme);
  } catch (e) {
    /* 本地存储不可用不影响演示 */
  }
  const btn = document.querySelector('#themeBtn');
  if (btn) {
    btn.innerHTML = theme === 'dark' ? iconSvg('sun') : iconSvg('moon');
    btn.setAttribute('aria-label', theme === 'dark' ? '切换到浅色主题' : '切换到深色主题');
    btn.title = theme === 'dark' ? '切换到浅色主题' : '切换到深色主题';
  }
}

function openDrawer({ kicker, title, body }) {
  const drawer = document.querySelector('#drawer');
  const scrim = document.querySelector('#scrim');
  const drawerBody = document.querySelector('#drawerBody');
  document.querySelector('#drawerKicker').textContent = kicker || '';
  document.querySelector('#drawerTitle').textContent = title || '';
  drawerBody.innerHTML = body || '';
  drawerBody.scrollTop = 0;
  hydrateIcons(drawerBody);
  drawer.classList.add('is-open');
  drawer.setAttribute('aria-hidden', 'false');
  scrim.classList.add('is-open');
  const close = document.querySelector('#drawerClose');
  if (close) setTimeout(() => close.focus({ preventScroll: true }), 80);
}

function closeDrawer() {
  const drawer = document.querySelector('#drawer');
  const scrim = document.querySelector('#scrim');
  if (drawer) {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
  }
  if (scrim && !document.querySelector('#app')?.classList.contains('nav-open')) scrim.classList.remove('is-open');
}

function closeMobileNav() {
  const app = document.querySelector('#app');
  if (app) app.classList.remove('nav-open');
  const scrim = document.querySelector('#scrim');
  if (scrim && !document.querySelector('#drawer')?.classList.contains('is-open')) scrim.classList.remove('is-open');
}

function assetDrawerHtml(asset) {
  const labels = ['8 周前', '7 周前', '6 周前', '5 周前', '4 周前', '3 周前', '2 周前', '本周'];
  const minTrend = Math.max(0, Math.floor((Math.min(...asset.trend) - 6) / 5) * 5);
  const color = asset.health >= 90 ? 'var(--c-1)' : asset.health >= 86 ? 'var(--c-3)' : 'var(--c-2)';
  const chart = chartLine({
    labels,
    series: [{ name: asset.metricLabel || '健康度', color, values: asset.trend, area: true }],
    min: minTrend,
    max: 100,
    width: 520,
    height: 190,
    yTicks: 3,
    showPoints: false,
    xTickEvery: 2,
  });
  const advice =
    asset.health >= 92
      ? '设备状态良好，建议保持当前运行策略，并持续跟踪关键退化特征。'
      : asset.health >= 86
        ? '设备进入观察区间，建议缩短巡检周期，并在下一调度周期预留备用容量。'
        : '设备健康度偏低，建议立即触发预测性维护建议，并提高备用设备预置比例。';
  return `<div class="drawer-asset">
    <div class="drawer-asset-head">
      <span class="drawer-asset-icon tone-${asset.tone}">${iconSvg(assetIcon(asset))}</span>
      <div><span>${asset.group}</span><h3>${asset.name}</h3></div>
      ${pill(asset.status, asset.tone)}
    </div>
    <p class="drawer-asset-note">${asset.note}</p>
    <div class="drawer-metrics">
      <div><span>当前状态</span><strong class="small">${asset.status}</strong></div>
      <div><span>当前值</span><strong class="small">${asset.value}</strong></div>
      <div><span>运行效率</span><strong class="small">${asset.efficiency}</strong></div>
      <div><span>累计运行</span><strong class="small">${asset.runHours}</strong></div>
    </div>
    <div class="drawer-health">
      <div class="drawer-ring">${chartRing(asset.health, { color, label: asset.metricLabel || '健康度', digits: 0 })}</div>
      <div class="drawer-health-copy">
        <span>多模态健康评估</span>
        <h4>${asset.health >= 90 ? '状态良好' : asset.health >= 86 ? '进入观察区间' : '建议维护'}</h4>
        <p>健康度由振动、电气、热工与环境信号融合评估，随在线数据增量更新。</p>
      </div>
    </div>
    <div class="drawer-section">
      <h4>实时感知信号</h4>
      <div class="signal-grid">
        ${asset.signals.map((s) => `<div class="signal-chip"><span>${s.label}</span><strong>${s.value}</strong></div>`).join('')}
      </div>
    </div>
    <div class="drawer-section">
      <h4>近 8 周趋势</h4>
      <div class="drawer-chart">${chart}</div>
    </div>
    <div class="drawer-section">
      <h4>运行建议</h4>
      <div class="drawer-advice">${iconSvg('shield')}<p>${advice}</p></div>
    </div>
  </div>`;
}

function openAssetDrawer(assetId) {
  const asset = assetById(assetId);
  openDrawer({
    kicker: `${asset.group} / DEVICE PROFILE`,
    title: asset.name,
    body: assetDrawerHtml(asset),
  });
}

function openNotifications() {
  const body = `<div class="notification-list">
    ${demoNotifications
      .map(
        (n) => `<div class="notification-item">
          <span class="notification-icon tone-${n.tone}">${iconSvg(n.tone === 'warn' ? 'alert' : n.tone === 'good' ? 'circle-check' : 'radio')}</span>
          <div><div class="notification-head"><strong>${n.title}</strong><span>${n.time}</span></div><p>${n.text}</p></div>
        </div>`
      )
      .join('')}
  </div>
  <div class="drawer-note">${iconSvg('info')}通知由图谱推演、优化求解与知识演化事件实时生成。</div>`;
  openDrawer({ kicker: 'NOTIFICATIONS', title: '运行通知', body });
  const badge = document.querySelector('.badge-dot');
  if (badge) badge.classList.add('is-hidden');
}

function toast(title, text, tone = 'info') {
  const root = document.querySelector('#toastRoot');
  if (!root) return;
  const item = document.createElement('div');
  item.className = `toast-item toast-${tone}`;
  item.innerHTML = `<span class="toast-icon">${iconSvg(tone === 'good' ? 'check' : tone === 'warn' ? 'alert' : 'radio')}</span>
    <div class="toast-copy"><strong>${title}</strong><p>${text}</p></div>
    <button type="button" class="toast-close" aria-label="关闭通知">${iconSvg('close')}</button>`;
  root.appendChild(item);
  toastCount += 1;
  const remove = () => {
    item.classList.add('is-leaving');
    setTimeout(() => item.remove(), 240);
  };
  item.querySelector('.toast-close').addEventListener('click', remove);
  setTimeout(remove, 4200);
  while (root.children.length > 3) root.firstElementChild.remove();
}

function downloadText(filename, text) {
  const blob = new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function setTour(active) {
  appState.tour = active;
  const btn = document.querySelector('#tourBtn');
  const pillEl = document.querySelector('#tourPill');
  if (btn) {
    btn.innerHTML = active ? iconSvg('pause') : iconSvg('play');
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.title = active ? '停止自动演示' : '自动演示';
  }
  if (pillEl) pillEl.classList.toggle('is-visible', active);
  if (tourTimer) {
    clearInterval(tourTimer);
    tourTimer = null;
  }
  if (active) {
    toast('自动演示已开启', '将每 10 秒切换到下一个功能模块，可随时暂停。', 'info');
    tourTimer = setInterval(() => {
      const i = TOUR_ORDER.indexOf(appState.page);
      location.hash = `#/${TOUR_ORDER[(i + 1) % TOUR_ORDER.length]}`;
    }, 10000);
  }
}

function initTooltip() {
  const tip = document.querySelector('#tooltip');
  let current = null;
  if (!tip) return;
  const move = (e) => {
    const pad = 14;
    let x = e.clientX + pad;
    let y = e.clientY - 12;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    if (x + w > window.innerWidth - 10) x = e.clientX - w - pad;
    if (y - h < 10) y = e.clientY + pad + h;
    tip.style.left = `${Math.max(8, x)}px`;
    tip.style.top = `${Math.max(8, y - h)}px`;
  };
  document.addEventListener('pointerover', (e) => {
    const target = e.target.closest('[data-tip]');
    if (!target) return;
    current = target;
    tip.textContent = target.dataset.tip;
    tip.classList.add('is-visible');
    move(e);
  });
  document.addEventListener('pointermove', (e) => {
    if (current && tip.classList.contains('is-visible')) move(e);
  });
  document.addEventListener('pointerout', (e) => {
    if (!e.target.closest('[data-tip]')) return;
    current = null;
    tip.classList.remove('is-visible');
  });
  window.addEventListener('scroll', () => {
    current = null;
    tip.classList.remove('is-visible');
  }, true);
}

function initShell() {
  hydrateIcons(document);
  setTheme(document.documentElement.dataset.theme || 'dark');
  updateClock();
  setInterval(updateClock, 1000);

  document.querySelector('#menuBtn')?.addEventListener('click', () => {
    const app = document.querySelector('#app');
    const isOpen = app.classList.toggle('nav-open');
    document.querySelector('#scrim').classList.toggle('is-open', isOpen);
  });
  document.querySelector('#themeBtn')?.addEventListener('click', () => {
    setTheme(appState.theme === 'dark' ? 'light' : 'dark');
  });
  document.querySelector('#bellBtn')?.addEventListener('click', openNotifications);
  document.querySelector('#drawerClose')?.addEventListener('click', closeDrawer);
  document.querySelector('#scrim')?.addEventListener('click', () => {
    const drawerOpen = document.querySelector('#drawer')?.classList.contains('is-open');
    if (drawerOpen) closeDrawer();
    else closeMobileNav();
  });
  document.querySelector('#tourBtn')?.addEventListener('click', () => setTour(!appState.tour));
  document.querySelectorAll('.nav-item').forEach((item) => {
    item.addEventListener('click', () => {
      if (appState.tour) setTour(false);
      closeMobileNav();
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeMobileNav();
      if (appState.tour) setTour(false);
    }
  });
  initTooltip();
  window.addEventListener('hashchange', route);
  route();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initShell);
} else {
  initShell();
}

