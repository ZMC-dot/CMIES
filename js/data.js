/* 稳态智擎 · 演示数据与全局状态
 * 说明：页面中的数值均基于典型矿山算例的仿真数据构造，用于系统功能演示，
 * 不代表现场实测结果。所有数据均在前端生成，不依赖后端服务。
 */

const HOURS = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const fmt = (v, digits = 1) => Number(v).toFixed(digits);
const fmtInt = (v) => Math.round(v).toLocaleString('zh-CN');

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const appState = {
  page: 'overview',
  theme: document.documentElement.dataset.theme || 'dark',
  horizon: '日前',
  energy: '电',
  graphScale: '日前',
  graphStep: 0,
  selectedGraphNode: 'S1',
  selectedAsset: 'vam',
  scenario: 'S1',
  planScenario: 'S1',
  planHour: 16,
  knowledgeNode: 'P2',
  knowledgeFilter: 'all',
  knowledgeTransferDone: false,
  scenarioVersion: 3.14,
  scenarioGeneratedAt: '16:14',
  optimization: { gen: 180, maxGen: 180, running: false, complete: true, hv: 0.847 },
  lab: {
    load: 1.05,
    heat: 1.05,
    pv: 0.95,
    water: 21.6,
    vam: 0.42,
    degrade: 0.08,
    fault: 'none',
  },
  injectedScenarios: [
    {
      id: 'X-01', name: '寒潮保供', risk: 73.1, riskLabel: '高', prob: 0.052, time: '15:48',
      params: { load: 1.10, heat: 1.34, pv: 0.82, water: 17.8, vam: 0.46, degrade: 0.12, fault: 'none' },
    },
    {
      id: 'X-02', name: '水源衰减', risk: 50.3, riskLabel: '中', prob: 0.098, time: '15:20',
      params: { load: 1.02, heat: 1.06, pv: 0.95, water: 15.2, vam: 0.43, degrade: 0.12, fault: 'none' },
    },
    {
      id: 'X-03', name: '乏风异常', risk: 73.2, riskLabel: '高', prob: 0.047, time: '14:56',
      params: { load: 1.04, heat: 1.02, pv: 0.93, water: 20.8, vam: 0.74, degrade: 0.10, fault: 'none' },
    },
  ],
  tour: false,
};

/* ----------------------------- 调度基础数据 ----------------------------- */

const electricityDemand = [19.8, 19.2, 18.9, 19.1, 20.0, 21.6, 23.4, 24.8, 26.0, 27.2, 27.8, 28.0, 27.5, 27.1, 27.4, 28.0, 29.2, 30.6, 30.1, 28.7, 26.9, 24.8, 22.9, 21.0];
const heatDemand = [8.2, 8.1, 8.0, 8.2, 8.7, 9.3, 9.8, 10.0, 9.6, 9.1, 8.7, 8.3, 8.0, 7.8, 7.9, 8.2, 8.8, 9.6, 10.4, 11.0, 11.4, 11.2, 10.4, 9.3];
const coolingDemand = [2.9, 2.8, 2.8, 3.0, 3.3, 3.7, 4.1, 4.4, 4.6, 4.8, 5.0, 5.2, 5.4, 5.5, 5.4, 5.2, 4.9, 4.6, 4.3, 4.0, 3.8, 3.6, 3.3, 3.0];
const pvOutput = [0, 0, 0, 0, 0, 0, 0, 0.2, 0.8, 1.8, 3.1, 4.4, 5.4, 5.9, 5.8, 5.0, 3.8, 2.2, 0.8, 0, 0, 0, 0, 0];
const priceCurve = [0.28, 0.25, 0.24, 0.25, 0.28, 0.33, 0.42, 0.56, 0.72, 0.88, 1.02, 1.08, 0.98, 0.92, 0.90, 0.96, 1.05, 1.12, 1.10, 1.00, 0.86, 0.70, 0.52, 0.38];
const vamOutput = [0.9, 0.9, 0.9, 0.9, 0.9, 0.95, 1.0, 1.0, 1.0, 0.95, 0.9, 0.9, 0.9, 0.9, 0.9, 0.95, 1.0, 1.0, 1.0, 0.95, 0.9, 0.9, 0.9, 0.9];
const gasOutput = [1.8, 1.8, 1.8, 1.8, 1.8, 1.9, 2.1, 2.1, 2.1, 2.0, 1.9, 1.9, 1.9, 1.9, 1.9, 2.0, 2.2, 2.3, 2.2, 2.1, 1.9, 1.9, 1.8, 1.8];
const storageNetElectric = [-1.1, -1.2, -1.2, -1.2, -1.1, -1.0, -0.8, 0, 0, 0, 1.2, 1.4, 1.2, 0, 0, 0, 0.8, 1.6, 1.7, 1.6, 1.6, 0.4, 0, 0];
const gridImport = electricityDemand.map((d, i) =>
  r1(d - pvOutput[i] - vamOutput[i] - gasOutput[i] - storageNetElectric[i])
);
const electricSupply = {
  labels: HOURS,
  demand: electricityDemand,
  series: [
    { name: '电网购电', color: 'var(--c-electric)', values: gridImport },
    { name: '光伏阵列', color: 'var(--c-solar)', values: pvOutput },
    { name: '瓦斯发电', color: 'var(--c-gas)', values: gasOutput },
    { name: '乏风氧化', color: 'var(--c-mint)', values: vamOutput },
    { name: '储能净出力', color: 'var(--c-amber)', values: storageNetElectric },
  ],
};

const heatSupply = (() => {
  const ws = [], gs = [], wh = [], air = [], gas = [], storage = [];
  heatDemand.forEach((h, i) => {
    const a = r1(h * 0.3);
    const b = r1(h * 0.16);
    const c = r1(h * 0.17);
    const d = r1(h * 0.09);
    const s = i < 6 ? -0.6 : i >= 17 && i <= 20 ? 0.7 : 0;
    ws.push(a);
    gs.push(b);
    wh.push(c);
    air.push(d);
    storage.push(s);
    gas.push(r1(Math.max(0, h - a - b - c - d - s)));
  });
  return {
    labels: HOURS,
    demand: heatDemand,
    series: [
      { name: '水源热泵', color: 'var(--c-water)', values: ws },
      { name: '地源热泵', color: 'var(--c-mint)', values: gs },
      { name: '乏风余热', color: 'var(--c-amber)', values: wh },
      { name: '空气源热泵', color: 'var(--c-sky)', values: air },
      { name: '燃气锅炉', color: 'var(--c-gas)', values: gas },
      { name: '储热净出力', color: 'var(--c-rose)', values: storage },
    ],
  };
})();

const coolingSupply = (() => {
  const gs = [], elec = [], storage = [];
  coolingDemand.forEach((c, i) => {
    const s = i < 7 ? -0.2 : i >= 12 && i <= 16 ? 0.3 : 0;
    const g = r1(c * 0.52);
    storage.push(s);
    gs.push(g);
    elec.push(r1(Math.max(0, c - g - s)));
  });
  return {
    labels: HOURS,
    demand: coolingDemand,
    series: [
      { name: '地源热泵制冷', color: 'var(--c-mint)', values: gs },
      { name: '电制冷', color: 'var(--c-sky)', values: elec },
      { name: '蓄冷净出力', color: 'var(--c-rose)', values: storage },
    ],
  };
})();

const socElectric = [72, 70, 68, 66, 64, 62, 61, 63, 65, 67, 69, 72, 74, 74, 73, 72, 71, 70, 68, 67, 66, 68, 70, 72];
const socHeat = [64, 62, 59, 57, 55, 53, 52, 54, 56, 58, 60, 62, 63, 62, 61, 60, 59, 60, 62, 64, 66, 67, 66, 65];

/* ----------------------------- 场景数据 ----------------------------- */

const scenarios = [
  {
    id: 'S1', name: '常规稳态', short: '常规', prob: 0.30, color: 'var(--c-1)',
    tag: '基准工况', risk: '低',
    desc: '设备、负荷与环境参数围绕日前预测小幅波动，系统调节裕度充足。',
    features: ['电负荷 1.00×', '热负荷 1.00×', '设备健康 0.93'],
    cost: 38.6, carbon: 286.4, renewable: 78.6, smoothness: 0.94, reliability: 99.98,
  },
  {
    id: 'S2', name: '高负荷', short: '高负荷', prob: 0.20, color: 'var(--c-2)',
    tag: '负荷上浮', risk: '中',
    desc: '生产任务集中导致电、热负荷同步抬升，晚高峰调节裕度收窄。',
    features: ['电负荷 1.22×', '热负荷 1.10×', '晚高峰承压'],
    cost: 42.8, carbon: 318.2, renewable: 74.1, smoothness: 0.91, reliability: 99.96,
  },
  {
    id: 'S3', name: '寒潮低温', short: '寒潮', prob: 0.16, color: 'var(--c-3)',
    tag: '极端天气', risk: '高',
    desc: '环境温度骤降，井筒保温与建筑采暖需求上升，热泵 COP 有所下降。',
    features: ['热负荷 1.34×', '环境温度 −14°C', '热泵 COP 下降'],
    cost: 44.1, carbon: 331.5, renewable: 71.8, smoothness: 0.90, reliability: 99.95,
  },
  {
    id: 'S4', name: '水源温度下降', short: '水源衰减', prob: 0.12, color: 'var(--c-4)',
    tag: '伴生能源', risk: '中',
    desc: '矿井涌水温度下降，水源热泵出力受限，余热回收效率降低。',
    features: ['矿井水 15.9°C', '热泵出力受限', '余热利用率下降'],
    cost: 40.9, carbon: 298.7, renewable: 76.4, smoothness: 0.92, reliability: 99.97,
  },
  {
    id: 'S5', name: '乏风浓度异常', short: '乏风异常', prob: 0.10, color: 'var(--c-5)',
    tag: '瓦斯波动', risk: '中',
    desc: '乏风甲烷浓度上升，氧化装置需调整风量与运行区间，热出力波动。',
    features: ['乏风浓度 0.68%', '氧化装置调节', '安全边界收紧'],
    cost: 39.8, carbon: 289.1, renewable: 79.8, smoothness: 0.93, reliability: 99.96,
  },
  {
    id: 'S6', name: '设备性能退化', short: '设备退化', prob: 0.08, color: 'var(--c-6)',
    tag: '设备状态', risk: '高',
    desc: '热泵机组性能衰减，需提高备用设备出力并增加滚动校正频次。',
    features: ['健康度 0.78', '热泵效率 −7%', '备用设备投入'],
    cost: 41.6, carbon: 309.8, renewable: 72.9, smoothness: 0.89, reliability: 99.95,
  },
  {
    id: 'S7', name: '复合扰动', short: '复合扰动', prob: 0.04, color: 'var(--c-7)',
    tag: '极端复合', risk: '极高',
    desc: '寒潮、高负荷与设备退化叠加，系统安全边界与平稳过渡同时承压。',
    features: ['寒潮 + 高负荷', '设备退化叠加', '安全裕度不足'],
    cost: 47.2, carbon: 352.6, renewable: 68.7, smoothness: 0.87, reliability: 99.91,
  },
];

const scenarioById = (id) => scenarios.find((s) => s.id === id) || scenarios[0];

const evolutionEdgesBase = [
  ['S1', 'S2', 0.26], ['S1', 'S3', 0.18], ['S1', 'S7', 0.08],
  ['S2', 'S3', 0.16], ['S2', 'S5', 0.14],
  ['S3', 'S4', 0.30],
  ['S4', 'S6', 0.12], ['S4', 'S5', 0.16],
  ['S5', 'S1', 0.09],
  ['S6', 'S1', 0.18], ['S6', 'S5', 0.13],
  ['S7', 'S4', 0.19],
].map(([source, target, prob]) => ({ source, target, prob }));

const evolutionPositions = {
  S1: [150, 120], S2: [470, 76], S3: [790, 142], S4: [760, 388],
  S5: [510, 500], S6: [220, 476], S7: [96, 304],
};

const scenarioPositions = {
  S1: [450, 278], S2: [234, 112], S3: [674, 126], S4: [756, 378],
  S5: [552, 494], S6: [238, 466], S7: [104, 262],
};

const scenarioAttributes = {
  S1: { health: 0.93, elec: 1.00, heat: 1.00, water: 21.6, vam: 0.42 },
  S2: { health: 0.91, elec: 1.22, heat: 1.10, water: 21.0, vam: 0.45 },
  S3: { health: 0.89, elec: 1.10, heat: 1.34, water: 18.7, vam: 0.48 },
  S4: { health: 0.88, elec: 1.05, heat: 1.06, water: 15.9, vam: 0.43 },
  S5: { health: 0.90, elec: 1.07, heat: 1.03, water: 20.8, vam: 0.68 },
  S6: { health: 0.78, elec: 1.04, heat: 1.08, water: 20.1, vam: 0.46 },
  S7: { health: 0.76, elec: 1.19, heat: 1.28, water: 15.4, vam: 0.64 },
};

function getEvolutionGraph(scale = '日前', step = 0) {
  const shift = { 日前: 0, 日内: 1, 实时: 2 }[scale] || 0;
  const base = scenarios.map((s) => s.prob);
  const raw = base.map((p, i) => p * (1 + Math.sin(step * 0.72 + i * 1.13 + shift * 0.6) * 0.045));
  const total = sum(raw);
  const nodes = scenarios.map((s, i) => ({
    id: s.id,
    code: s.id,
    name: s.name,
    color: s.color,
    x: evolutionPositions[s.id][0],
    y: evolutionPositions[s.id][1],
    prob: r2(raw[i] / total),
    risk: s.risk,
    attrs: {
      health: clamp(scenarioAttributes[s.id].health - shift * 0.006 - Math.sin(step + i) * 0.004, 0.65, 0.99),
      elec: clamp(scenarioAttributes[s.id].elec + shift * 0.004 + Math.cos(step + i) * 0.008, 0.8, 1.4),
      heat: clamp(scenarioAttributes[s.id].heat + shift * 0.006 + Math.sin(step * 0.8 + i) * 0.01, 0.8, 1.45),
      water: clamp(scenarioAttributes[s.id].water - shift * 0.15 + Math.sin(step + i * 0.5) * 0.18, 12, 26),
      vam: clamp(scenarioAttributes[s.id].vam + shift * 0.01 + Math.sin(step * 0.9 + i) * 0.025, 0.25, 0.85),
    },
  }));
  const edges = evolutionEdgesBase.map((e, i) => ({
    ...e,
    prob: clamp(e.prob * (0.94 + Math.sin(step * 0.5 + i) * 0.06), 0.04, 0.42),
  }));
  return { nodes, edges };
}

function getScenarioGraph() {
  const nodes = scenarios.map((s) => ({
    id: s.id,
    code: s.id,
    name: s.name,
    color: s.color,
    x: scenarioPositions[s.id][0],
    y: scenarioPositions[s.id][1],
    prob: s.prob,
    risk: s.risk,
  }));
  return { nodes, edges: evolutionEdgesBase };
}

/* ----------------------------- 资产与设备 ----------------------------- */

const assets = [
  {
    id: 'grid', name: '公共电网', group: '能源输入', status: '并网运行', tone: 'info',
    value: '18.4 MW', metricLabel: '供电保障', health: 99, efficiency: '—', runHours: '连续运行',
    note: '作为区域电力互济通道，承担夜间充电与晚高峰保供任务。',
    signals: [{ label: '当前购电', value: '18.4 MW' }, { label: '峰谷价差', value: '0.88 元/kWh' }, { label: '并网功率因数', value: '0.98' }],
    trend: [96, 97, 96, 98, 97, 99, 98, 99],
  },
  {
    id: 'pv', name: '光伏阵列', group: '能源输入', status: '运行', tone: 'good',
    value: '4.2 MW', metricLabel: '健康度', health: 97, efficiency: '21.6%', runHours: '8,420 h',
    note: '冬季日出 07:20 / 日落 17:10，当前处于爬坡后段，逆变器效率稳定。',
    signals: [{ label: '组串电流', value: '42.8 A' }, { label: '背板温度', value: '8.4°C' }, { label: '逆变器效率', value: '97.9%' }],
    trend: [96, 97, 96, 97, 95, 96, 97, 97],
  },
  {
    id: 'gas', name: '瓦斯发电', group: '能源输入', status: '运行', tone: 'good',
    value: '2.1 MW', metricLabel: '健康度', health: 93, efficiency: '41.2%', runHours: '6,180 h',
    note: '采用低浓度瓦斯发电机组，当前按晚高峰调度指令平稳增加出力。',
    signals: [{ label: '瓦斯流量', value: '1,236 m³/h' }, { label: '缸套水温', value: '78.3°C' }, { label: '发电效率', value: '41.2%' }],
    trend: [92, 93, 94, 93, 93, 92, 93, 93],
  },
  {
    id: 'minewater', name: '矿井水余热', group: '能源输入', status: '运行', tone: 'good',
    value: '21.6°C', metricLabel: '可用率', health: 96, efficiency: '—', runHours: '连续运行',
    note: '矿井涌水经换热器进入水源热泵，当前流量与温度处于近三月均值。',
    signals: [{ label: '涌水温度', value: '21.6°C' }, { label: '处理流量', value: '1,860 m³/h' }, { label: '取热量', value: '9.6 MWth' }],
    trend: [95, 96, 95, 94, 95, 96, 96, 96],
  },
  {
    id: 'vam', name: '乏风氧化装置', group: '能源转换', status: '运行', tone: 'good',
    value: '3.2 MWth', metricLabel: '健康度', health: 94, efficiency: '98.1%', runHours: '2,184 h',
    note: '氧化床温度 912°C，甲烷转化率 98.1%，当前运行区间平稳。',
    signals: [{ label: '氧化床温度', value: '912°C' }, { label: '甲烷转化率', value: '98.1%' }, { label: '乏风浓度', value: '0.42%' }],
    trend: [94, 94, 95, 94, 93, 94, 94, 94],
  },
  {
    id: 'ws', name: '水源热泵', group: '能源转换', status: '运行', tone: 'good',
    value: '2.8 MWth', metricLabel: '健康度', health: 88, efficiency: 'COP 3.8', runHours: '5,402 h',
    note: '承担基础热负荷，近 30 天 COP 缓降 3.6%，已进入健康度观察区间。',
    signals: [{ label: '蒸发器温度', value: '9.4°C' }, { label: '冷凝器温度', value: '44.8°C' }, { label: 'COP', value: '3.8' }],
    trend: [90, 89, 90, 89, 88, 88, 87, 88],
  },
  {
    id: 'gs', name: '地源热泵', group: '能源转换', status: '运行', tone: 'good',
    value: '1.6 MWth', metricLabel: '健康度', health: 91, efficiency: 'COP 4.2', runHours: '4,210 h',
    note: '地埋管换热稳定，承担尖峰时段调节，启停次数略高于设计均值。',
    signals: [{ label: '地埋管出口', value: '14.8°C' }, { label: '冷凝器温度', value: '43.6°C' }, { label: 'COP', value: '4.2' }],
    trend: [91, 92, 91, 91, 90, 91, 91, 91],
  },
  {
    id: 'boiler', name: '燃气锅炉', group: '能源转换', status: '备用', tone: 'warn',
    value: '1.2 MWth', metricLabel: '健康度', health: 96, efficiency: '92.4%', runHours: '1,960 h',
    note: '作为寒潮与设备退化场景的刚性热源备用，当前热待机。',
    signals: [{ label: '排烟温度', value: '132°C' }, { label: '热效率', value: '92.4%' }, { label: '待机状态', value: '热备' }],
    trend: [96, 96, 96, 97, 96, 96, 96, 96],
  },
  {
    id: 'ess', name: '储能系统', group: '能源存储', status: '充电', tone: 'info',
    value: 'SOC 74%', metricLabel: '健康度', health: 86, efficiency: '91.8%', runHours: '3,480 h',
    note: '储电 4 MWh / 储热 8 MWh，当前处于低谷充电窗口，承担跨时段平滑。',
    signals: [{ label: '储电 SOC', value: '74%' }, { label: '储热 SOC', value: '64%' }, { label: '可用容量', value: '9.6 MWh' }],
    trend: [87, 86, 87, 86, 85, 86, 86, 86],
  },
  {
    id: 'hub', name: '矿山综合能源站', group: '决策中枢', status: '稳态运行', tone: 'good',
    value: '92.6', metricLabel: '稳态指数', health: 93, efficiency: '82.4%', runHours: '连续运行',
    note: '多能转换、存储与梯级利用的协同中枢，由“状态感知—图谱推演—方案优化—知识沉淀”闭环驱动。',
    signals: [{ label: '供电负荷', value: '27.8 MW' }, { label: '供热负荷', value: '10.2 MWth' }, { label: '衍生能源利用率', value: '78.6%' }],
    trend: [89, 90, 91, 91, 92, 92, 93, 93],
  },
  {
    id: 'production', name: '生产用电', group: '用能终端', status: '保障供电', tone: 'info',
    value: '16.8 MW', metricLabel: '供能保障', health: 99, efficiency: '—', runHours: '连续运行',
    note: '采掘、运输、通风、排水等生产负荷，属于刚性用电需求。',
    signals: [{ label: '当前负荷', value: '16.8 MW' }, { label: '可调潜力', value: '1.2 MW' }, { label: '保障率', value: '99.98%' }],
    trend: [99, 99, 99, 99, 99, 99, 99, 99],
  },
  {
    id: 'shaft', name: '井筒保温', group: '用能终端', status: '保障供热', tone: 'warn',
    value: '4.2 MWth', metricLabel: '供能保障', health: 99, efficiency: '—', runHours: '连续运行',
    note: '井筒防冻属于刚性热需求，寒潮场景下优先保障。',
    signals: [{ label: '当前热负荷', value: '4.2 MWth' }, { label: '井筒进风温度', value: '2.4°C' }, { label: '保障率', value: '99.99%' }],
    trend: [99, 99, 99, 99, 99, 99, 99, 99],
  },
  {
    id: 'bath', name: '洗浴热水', group: '用能终端', status: '保障供热', tone: 'warn',
    value: '3.4 MWth', metricLabel: '供能保障', health: 99, efficiency: '—', runHours: '连续运行',
    note: '矿井生产人员洗浴热水需求，具有明显的班次性波动。',
    signals: [{ label: '当前热负荷', value: '3.4 MWth' }, { label: '水箱温度', value: '55.2°C' }, { label: '保障率', value: '99.97%' }],
    trend: [99, 99, 99, 99, 99, 99, 99, 99],
  },
  {
    id: 'building', name: '建筑采暖', group: '用能终端', status: '保障供热', tone: 'info',
    value: '2.6 MWth', metricLabel: '供能保障', health: 99, efficiency: '—', runHours: '连续运行',
    note: '矿区办公与生活建筑采暖，具备一定柔性调节能力。',
    signals: [{ label: '当前热负荷', value: '2.6 MWth' }, { label: '室内平均温度', value: '20.4°C' }, { label: '保障率', value: '99.96%' }],
    trend: [99, 99, 99, 99, 99, 99, 99, 99],
  },
];

const assetById = (id) => assets.find((a) => a.id === id) || assets[0];

const perceptionDeviceIds = ['vam', 'ws', 'gs', 'boiler', 'pv', 'ess'];

/* ----------------------------- 事件与运行日志 ----------------------------- */

const events = [
  { time: '16:12', tag: '图谱', tone: 'info', title: '场景 S3 转移概率上调', text: '寒潮路径概率由 0.14 升至 0.17，图谱触发局部重推演。' },
  { time: '16:08', tag: '优化', tone: 'good', title: '跨种群精英迁移完成', text: 'S1 → S3 迁移精英解 12 个，骨干结构相似度保持 0.91。' },
  { time: '15:56', tag: '感知', tone: 'warn', title: '乏风浓度接近预警线', text: '当前 0.68%，高于观察阈值 0.60%，氧化装置进入调节预备。' },
  { time: '15:42', tag: '知识', tone: 'good', title: '知识条目 K-041 得到强化', text: '“寒潮—相似交叉”置信度由 0.81 提升至 0.87。' },
  { time: '15:30', tag: '决策', tone: 'info', title: '日内滚动优化完成', text: '方案簇通过 6 项运行约束校验，稳态指数 92.6。' },
  { time: '15:18', tag: '感知', tone: 'info', title: '多模态时间对齐完成', text: '318 个测点完成 1 分钟级对齐，最大时延 42 ms。' },
];

/* ----------------------------- 知识图谱 ----------------------------- */

const knowledgeFeatures = [
  { id: 'F1', layer: 'feature', name: '高负荷', confidence: 0.91, uses: 412, description: '电、热负荷同步上浮，晚高峰调节裕度收窄。', trend: [0.78, 0.8, 0.82, 0.84, 0.86, 0.88, 0.9, 0.91] },
  { id: 'F2', layer: 'feature', name: '寒潮低温', confidence: 0.89, uses: 338, description: '极端低温导致热需求抬升与热泵 COP 下降。', trend: [0.75, 0.78, 0.8, 0.82, 0.84, 0.86, 0.88, 0.89] },
  { id: 'F3', layer: 'feature', name: '设备退化', confidence: 0.86, uses: 296, description: '关键设备健康度下降，可用出力与效率同步衰减。', trend: [0.72, 0.75, 0.77, 0.78, 0.8, 0.82, 0.84, 0.86] },
  { id: 'F4', layer: 'feature', name: '水源衰减', confidence: 0.84, uses: 248, description: '矿井水温度与流量下降，余热利用边界收缩。', trend: [0.7, 0.72, 0.74, 0.76, 0.78, 0.8, 0.82, 0.84] },
  { id: 'F5', layer: 'feature', name: '乏风异常', confidence: 0.87, uses: 265, description: '乏风甲烷浓度波动，氧化装置运行区间收紧。', trend: [0.73, 0.76, 0.78, 0.8, 0.82, 0.84, 0.85, 0.87] },
  { id: 'F6', layer: 'feature', name: '复合扰动', confidence: 0.82, uses: 182, description: '多类扰动叠加，安全边界与平稳过渡同时承压。', trend: [0.66, 0.69, 0.71, 0.74, 0.76, 0.79, 0.8, 0.82] },
  { id: 'F7', layer: 'feature', name: '低碳约束', confidence: 0.88, uses: 304, description: '碳价、排放配额与衍生能源利用率形成复合约束。', trend: [0.76, 0.78, 0.8, 0.82, 0.84, 0.85, 0.87, 0.88] },
];

const knowledgePatterns = [
  { id: 'P1', layer: 'pattern', name: '精英迁移', confidence: 0.87, uses: 326, status: '核心', description: '在高概率转移节点间建立精英迁移通道，保留骨干基因片段。', trend: [0.72, 0.75, 0.78, 0.8, 0.83, 0.85, 0.86, 0.87] },
  { id: 'P2', layer: 'pattern', name: '相似交叉', confidence: 0.83, uses: 287, status: '核心', description: '基于解结构相似性的交叉算子，提升关联路径方案的连贯性。', trend: [0.68, 0.71, 0.73, 0.76, 0.78, 0.8, 0.82, 0.83] },
  { id: 'P3', layer: 'pattern', name: '约束修复', confidence: 0.89, uses: 358, status: '核心', description: '面向刚性供能需求与设备安全边界的可行性修复策略。', trend: [0.78, 0.8, 0.82, 0.84, 0.86, 0.87, 0.88, 0.89] },
  { id: 'P4', layer: 'pattern', name: '知识注入', confidence: 0.79, uses: 214, status: '观察', description: '将历史高效搜索模式注入初始种群，缩短新场景启动阶段。', trend: [0.64, 0.67, 0.7, 0.72, 0.74, 0.76, 0.78, 0.79] },
  { id: 'P5', layer: 'pattern', name: '局部搜索', confidence: 0.76, uses: 176, status: '观察', description: '在关键设备出力区间内进行精细调节，降低指令切换幅度。', trend: [0.6, 0.63, 0.65, 0.68, 0.71, 0.73, 0.75, 0.76] },
  { id: 'P6', layer: 'pattern', name: '种群重启', confidence: 0.71, uses: 128, status: '休眠', description: '检测到显著分布漂移时，局部重启子种群以恢复多样性。', trend: [0.58, 0.6, 0.62, 0.64, 0.66, 0.68, 0.69, 0.71] },
];

const knowledgeNodes = [...knowledgeFeatures, ...knowledgePatterns];
const knowledgeById = (id) => knowledgeNodes.find((n) => n.id === id) || knowledgePatterns[0];

const knowledgeEdges = [
  ['F1', 'P1', 0.84], ['F1', 'P2', 0.78], ['F1', 'P4', 0.66],
  ['F2', 'P2', 0.88], ['F2', 'P3', 0.58], ['F2', 'P1', 0.62],
  ['F3', 'P3', 0.85], ['F3', 'P5', 0.73],
  ['F4', 'P5', 0.79], ['F4', 'P2', 0.54],
  ['F5', 'P3', 0.69], ['F5', 'P6', 0.63],
  ['F6', 'P6', 0.87], ['F6', 'P4', 0.74],
  ['F7', 'P3', 0.72], ['F7', 'P1', 0.59],
].map(([source, target, weight]) => ({ source, target, weight }));

const knowledgeEntries = [
  { id: 'K-041', pattern: '精英迁移', feature: '寒潮低温', calls: 86, confidence: 0.91, status: '高效', tone: 'good' },
  { id: 'K-038', pattern: '约束修复', feature: '设备退化', calls: 74, confidence: 0.88, status: '高效', tone: 'good' },
  { id: 'K-044', pattern: '相似交叉', feature: '高负荷', calls: 63, confidence: 0.84, status: '高效', tone: 'good' },
  { id: 'K-027', pattern: '知识注入', feature: '复合扰动', calls: 41, confidence: 0.78, status: '观察', tone: 'info' },
  { id: 'K-019', pattern: '局部搜索', feature: '水源衰减', calls: 28, confidence: 0.72, status: '观察', tone: 'info' },
  { id: 'K-012', pattern: '种群重启', feature: '乏风异常', calls: 11, confidence: 0.61, status: '休眠', tone: 'muted' },
];

const knowledgeTransferLog = [
  { time: '16:08', text: '场景 S3 匹配 3 条模式，注入初始种群 64 个个体。', tag: '迁移' },
  { time: '15:42', text: 'K-041 置信度 0.81 → 0.87，进入高效知识集。', tag: '强化' },
  { time: '14:26', text: 'K-012 连续 7 次调用未见增益，转入休眠。', tag: '休眠' },
  { time: '10:12', text: '新增“寒潮—相似交叉”关联，权重 0.88。', tag: '新建' },
];

/* ----------------------------- 评估数据 ----------------------------- */

const evalRadar = {
  axes: ['经济性', '低碳性', '可靠性', '平稳性', '衍生能源利用', '求解效率'],
  max: 100,
  series: [
    { name: '本方法', color: 'var(--c-1)', values: [92, 89, 97, 93, 88, 91] },
    { name: '多场景鲁棒优化', color: 'var(--c-3)', values: [80, 78, 92, 76, 78, 65] },
    { name: '传统动态优化', color: 'var(--c-5)', values: [78, 74, 86, 68, 75, 72] },
    { name: '确定性优化', color: 'var(--c-6)', values: [75, 70, 88, 62, 72, 80] },
  ],
};

const longTermDays = Array.from({ length: 30 }, (_, i) => `D${i + 1}`);
const longTermSeries = [
  { name: '本方法', color: 'var(--c-1)', values: longTermDays.map((_, i) => r1(91.2 + Math.sin(i * 0.6) * 1.5 + Math.cos(i * 0.17) * 0.8)) },
  { name: '多场景鲁棒优化', color: 'var(--c-3)', values: longTermDays.map((_, i) => r1(81.4 + Math.sin(i * 0.45) * 3.1 + Math.cos(i * 0.2) * 1.2)) },
  { name: '传统动态优化', color: 'var(--c-5)', values: longTermDays.map((_, i) => r1(77.6 + Math.sin(i * 0.55) * 4.6 + Math.cos(i * 0.25) * 2.1)) },
];

const ablation = [
  { name: '完整方法', value: 92.6, tone: 'good' },
  { name: '去掉知识迁移', value: 85.4, tone: 'info' },
  { name: '去掉双图谱协同', value: 83.1, tone: 'info' },
  { name: '去掉跨种群协同', value: 80.8, tone: 'warn' },
  { name: '静态确定性优化', value: 76.3, tone: 'warn' },
];

const robustnessCases = [
  { name: '电负荷 +20%', proposed: 2.1, baseline: 6.8 },
  { name: '矿井水温度 −5°C', proposed: 2.8, baseline: 7.4 },
  { name: '乏风浓度 −30%', proposed: 1.9, baseline: 5.9 },
  { name: '设备退化 +15%', proposed: 3.2, baseline: 8.1 },
];

const annualBenefits = [
  { value: '386', unit: '万元', label: '年运行成本节省', sub: '较多场景鲁棒优化', icon: 'trend-down' },
  { value: '1.26', unit: '万吨', label: '年碳减排量', sub: 'CO₂ 当量', icon: 'leaf' },
  { value: '2.4', unit: '万 MWh', label: '年衍生能源利用', sub: '矿井水 / 乏风 / 地热', icon: 'waves' },
  { value: '99.98', unit: '%', label: '供能可靠率', sub: '刚性需求保障', icon: 'shield' },
];

/* ----------------------------- 仿真实验室 ----------------------------- */

const labPresets = [
  { id: 'normal', name: '常规工况', note: '基准负荷与环境', params: { load: 1.05, heat: 1.05, pv: 0.95, water: 21.6, vam: 0.42, degrade: 0.08, fault: 'none' } },
  { id: 'cold', name: '寒潮保供', note: '热负荷抬升、热泵 COP 下降', params: { load: 1.10, heat: 1.34, pv: 0.82, water: 17.8, vam: 0.46, degrade: 0.12, fault: 'none' } },
  { id: 'peak', name: '高负荷', note: '生产任务集中、晚高峰承压', params: { load: 1.28, heat: 1.16, pv: 0.92, water: 21.0, vam: 0.45, degrade: 0.10, fault: 'none' } },
  { id: 'water', name: '水源衰减', note: '涌水温度下降、余热受限', params: { load: 1.02, heat: 1.06, pv: 0.95, water: 15.2, vam: 0.43, degrade: 0.12, fault: 'none' } },
  { id: 'vam', name: '乏风异常', note: '甲烷浓度升高、安全边界收紧', params: { load: 1.04, heat: 1.02, pv: 0.93, water: 20.8, vam: 0.74, degrade: 0.10, fault: 'none' } },
  { id: 'fault', name: '设备故障', note: '水源热泵降效运行', params: { load: 1.06, heat: 1.18, pv: 0.90, water: 19.4, vam: 0.46, degrade: 0.18, fault: 'ws' } },
];

const labFaults = [
  { id: 'none', name: '无故障' },
  { id: 'ws', name: '水源热泵降效' },
  { id: 'pv', name: '光伏逆变器故障' },
  { id: 'vam', name: '乏风氧化装置停机' },
];

const assetCapacities = [
  ['光伏阵列', '6.2 MWp', '4.2 MW'],
  ['瓦斯发电', '3.0 MW', '2.1 MW'],
  ['乏风氧化装置', '4.5 MWth', '3.2 MWth'],
  ['水源热泵', '3.5 MWth', '2.8 MWth'],
  ['地源热泵', '2.4 MWth', '1.6 MWth'],
  ['燃气锅炉', '6.0 MWth', '1.2 MWth'],
  ['储电 / 储热', '4 MWh / 8 MWh', '9.6 MWh'],
];

/* ----------------------------- 项目概览 ----------------------------- */

const researchContents = [
  {
    no: '01', title: '矿山多模态协同演化规律与动态图谱构建',
    en: 'MULTIMODAL CO-EVOLUTION & DYNAMIC GRAPH',
    text: '分析设备退化、负荷波动与环境变化之间的驱动关系、统计关联和时序共变模式；构建轻量化、多时间尺度的动态演化图谱，并实现在线增量更新。',
    tags: ['因果发现', '动态图神经网络', '在线贝叶斯'],
  },
  {
    no: '02', title: '面向协同演化动态的稳态进化优化算法设计',
    en: 'STEADY-STATE EVOLUTIONARY OPTIMIZATION',
    text: '将联合概率分布降维为典型场景图，为场景节点分配子种群，设计跨种群精英迁移与解结构相似性保持机制，生成平滑衔接的运行方案簇。',
    tags: ['场景图', '种群协同', '平稳过渡'],
  },
  {
    no: '03', title: '稳态进化优化知识的自主积累与搜索引导',
    en: 'KNOWLEDGE ACCUMULATION & TRANSFER',
    text: '构建与演化图谱拓扑同构的双层优化知识图谱，凝练可迁移搜索模式，基于图拓扑主动迁移，并建立置信度评估与自主演化规则。',
    tags: ['双层知识图谱', '知识迁移', '置信度演化'],
  },
  {
    no: '04', title: '典型矿山综合能源系统的集成验证与示范应用',
    en: 'INTEGRATED VALIDATION & DEMONSTRATION',
    text: '构建多模态耦合仿真环境，集成动态图谱、稳态优化与知识管理模块，形成“状态感知—图谱推演—方案优化—知识沉淀”闭环。',
    tags: ['数值仿真', '闭环决策', '示范验证'],
  },
];

const innovations = [
  { no: '01', title: '演化知识图谱驱动的多模态协同建模方法', text: '以轻量化、多时间尺度的动态演化知识图谱，对“设备—负荷—环境”非线性耦合与延时反馈进行可解释、可推演的结构化表征。' },
  { no: '02', title: '动态场景图引导的稳态协同进化优化范式', text: '将概率场景图直接作为搜索环境，为状态节点关联子种群，协同优化多条演化路径，实现长期动态中的搜索连续性与平滑过渡。' },
  { no: '03', title: '模态与知识双图谱拓扑同构的调控机制', text: '构建与演化图谱拓扑同构的双层优化知识图谱，将优化经验锚定于物理场景节点，形成“场景驱动搜索、搜索凝练知识、知识反哺搜索”的闭环。' },
];

const planYears = [
  { year: '2027', label: '演化建模', text: '多源数据融合与标准化；多模态耦合分析；动态演化图谱原型；在线增量更新验证。', output: '论文 5 篇 · 专利 1 项' },
  { year: '2028', label: '进化求解', text: '典型场景图生成；种群协同进化框架；跨种群精英迁移；多场景并行求解器。', output: '论文 5 篇 · 专利 2 项 · 软著 2 项' },
  { year: '2029', label: '知识进化', text: '双层知识图谱；图神经网络主动迁移；置信度评估与自主演化；知识引导搜索。', output: '论文 6 篇 · 专利 3 项' },
  { year: '2030', label: '集成验证', text: '多模态仿真环境；协同决策软件架构；长周期对比实验；典型矿山示范应用。', output: '论文 4 篇 · 专利 4 项 · 软著 3 项' },
];

const demoNotifications = [
  { title: 'S3 寒潮路径概率上调', text: '转移概率 0.14 → 0.17，建议关注供热裕度。', time: '16:12', tone: 'info' },
  { title: '知识条目 K-041 已强化', text: '置信度提升至 0.87，Auto 选择为高概率路径。', time: '15:42', tone: 'good' },
  { title: '乏风浓度接近观察阈值', text: '当前 0.68%，氧化装置进入调节预备。', time: '15:56', tone: 'warn' },
];
