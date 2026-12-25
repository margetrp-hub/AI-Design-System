import { computeNiceAxisTicks, formatCompactMetric, resolveChartToneColor } from "./chart-primitives.js";

export const KINETIC_SPRING_PRESETS = Object.freeze({
  crisp: Object.freeze({ stiffness: 0.28, damping: 0.72, durationMs: 210, easing: "cubic-bezier(0.2, 1.08, 0.32, 1)" }),
  fluid: Object.freeze({ stiffness: 0.16, damping: 0.7, durationMs: 340, easing: "cubic-bezier(0.22, 1.28, 0.36, 1)" }),
  gelatin: Object.freeze({ stiffness: 0.12, damping: 0.58, durationMs: 460, easing: "cubic-bezier(0.18, 1.56, 0.34, 1)" }),
});

/**
 * Fritsch-Carlson monotone cubic Bezier SVG path builder.
 * Produces smooth organic curves without overshoot in both increasing and decreasing X order.
 */
export function monotoneCubicPath(points = []) {
  const n = Array.isArray(points) ? points.length : 0;
  if (n === 0) return "";
  if (n === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  const dx = [];
  const dy = [];
  const m = [];
  for (let i = 0; i < n - 1; i += 1) {
    const dxi = points[i + 1].x - points[i].x;
    const dyi = points[i + 1].y - points[i].y;
    dx.push(dxi);
    dy.push(dyi);
    m.push(Math.abs(dxi) < 1e-6 ? 0 : dyi / dxi);
  }
  const tangents = [m[0]];
  for (let i = 1; i < n - 1; i += 1) {
    if (m[i - 1] * m[i] <= 0) {
      tangents.push(0);
    } else {
      const w1 = dx[i - 1] + 2 * dx[i];
      const w2 = 2 * dx[i - 1] + dx[i];
      const denom = w1 / m[i - 1] + w2 / m[i];
      tangents.push(Math.abs(denom) < 1e-9 ? 0 : (w1 + w2) / denom);
    }
  }
  tangents.push(m[n - 2]);

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const h = dx[i] / 3;
    const cp1x = points[i].x + h;
    const cp1y = points[i].y + tangents[i] * h;
    const cp2x = points[i + 1].x - h;
    const cp2y = points[i + 1].y - tangents[i + 1] * h;
    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`;
  }
  return path;
}

/**
 * Smooth Catmull-Rom continuous sample along a numeric series for fractional index u in [0, len - 1].
 */
export function sampleSmoothSeries(values = [], u = 0) {
  const n = Array.isArray(values) ? values.length : 0;
  if (n === 0) return 0;
  if (n === 1) return Number.isFinite(values[0]) ? values[0] : 0;
  const clamped = Math.max(0, Math.min(n - 1, Number.isFinite(u) ? u : 0));
  const i = Math.min(n - 2, Math.floor(clamped));
  const t = clamped - i;
  const p0 = Number(values[Math.max(0, i - 1)]) || 0;
  const p1 = Number(values[i]) || 0;
  const p2 = Number(values[i + 1]) || 0;
  const p3 = Number(values[Math.min(n - 1, i + 2)]) || 0;
  const t2 = t * t;
  const t3 = t2 * t;
  const sampled =
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  const lo = Math.min(p1, p2);
  const hi = Math.max(p1, p2);
  const margin = (hi - lo) * 0.15;
  return Math.max(lo - margin, Math.min(hi + margin, sampled));
}

/**
 * Computes geometry for UiLiveSpreadChart (smooth dual Bezier curves + clipped positive/negative spread band).
 */
export function computeSpreadRibbonLayout(points = [], options = {}) {
  const width = options.width ?? 760;
  const height = options.height ?? 240;
  const pad = { top: 18, right: 18, bottom: 34, left: 54, ...(options.pad ?? {}) };
  const plotW = Math.max(40, width - pad.left - pad.right);
  const plotH = Math.max(40, height - pad.top - pad.bottom);

  const safePoints = (Array.isArray(points) ? points : []).map((pt, idx) => ({
    label: String(pt?.label ?? idx + 1),
    primary: Number.isFinite(pt?.primary) ? Number(pt.primary) : 0,
    secondary: Number.isFinite(pt?.secondary) ? Number(pt.secondary) : 0,
    meta: pt?.meta ?? "",
  }));

  if (safePoints.length === 0) {
    return {
      width,
      height,
      pad,
      plotW,
      plotH,
      minY: 0,
      maxY: 1,
      yTicks: [],
      xTicks: [],
      points: [],
      primaryPath: "",
      secondaryPath: "",
      bandPath: "",
      aboveSecondaryClip: "",
      belowSecondaryClip: "",
      avgPrimary: 0,
      avgSecondary: 0,
    };
  }

  let rawMin = Infinity;
  let rawMax = -Infinity;
  for (const pt of safePoints) {
    rawMin = Math.min(rawMin, pt.primary, pt.secondary);
    rawMax = Math.max(rawMax, pt.primary, pt.secondary);
  }
  const span = Math.max(1e-3, rawMax - rawMin);
  const paddedMin = rawMin >= 0 ? Math.max(0, rawMin - span * 0.18) : rawMin - span * 0.12;
  const paddedMax = rawMax + span * 0.14;
  const axis = computeNiceAxisTicks(paddedMax, paddedMin, options.yTickCount ?? 4);
  const minY = axis.min;
  const maxY = axis.max > minY ? axis.max : minY + 1;

  const sx = (idx) =>
    safePoints.length <= 1 ? pad.left + plotW / 2 : pad.left + (idx / (safePoints.length - 1)) * plotW;
  const sy = (val) => pad.top + plotH - ((val - minY) / (maxY - minY)) * plotH;

  const primaryCoords = safePoints.map((pt, i) => ({ x: sx(i), y: sy(pt.primary) }));
  const secondaryCoords = safePoints.map((pt, i) => ({ x: sx(i), y: sy(pt.secondary) }));

  const primaryPath = monotoneCubicPath(primaryCoords);
  const secondaryPath = monotoneCubicPath(secondaryCoords);
  const revSecondaryPath = monotoneCubicPath([...secondaryCoords].reverse()).replace(/^M/, "L");
  const bandPath = primaryCoords.length > 1 ? `${primaryPath} ${revSecondaryPath} Z` : "";

  const xEnd = pad.left + plotW;
  const aboveSecondaryClip = secondaryPath
    ? `${secondaryPath} L ${xEnd.toFixed(2)} ${pad.top} L ${pad.left} ${pad.top} Z`
    : "";
  const belowSecondaryClip = secondaryPath
    ? `${secondaryPath} L ${xEnd.toFixed(2)} ${(pad.top + plotH).toFixed(2)} L ${pad.left} ${(pad.top + plotH).toFixed(2)} Z`
    : "";

  const yTicks = axis.ticks.map((value) => ({ value, y: sy(value) }));
  const maxXLabels = options.maxXLabels ?? 7;
  const step = Math.max(1, Math.ceil(safePoints.length / maxXLabels));
  const rawXTicks = safePoints
    .map((pt, index) => ({ index, label: pt.label, x: sx(index) }))
    .filter((_, idx) => idx % step === 0 || idx === safePoints.length - 1);
  // Prevent the forced terminal tick from colliding with the penultimate tick.
  const minTickGap = Math.max(56, plotW / (maxXLabels + 1.5));
  const xTicks = [];
  for (let i = 0; i < rawXTicks.length; i++) {
    const tick = rawXTicks[i];
    const isLast = i === rawXTicks.length - 1;
    if (isLast && xTicks.length > 0 && tick.x - xTicks[xTicks.length - 1].x < minTickGap) {
      if (xTicks.length > 1) {
        xTicks[xTicks.length - 1] = tick;
      } else {
        xTicks.push(tick);
      }
    } else {
      xTicks.push(tick);
    }
  }

  const avgPrimary = safePoints.reduce((s, p) => s + p.primary, 0) / safePoints.length;
  const avgSecondary = safePoints.reduce((s, p) => s + p.secondary, 0) / safePoints.length;

  return {
    width,
    height,
    pad,
    plotW,
    plotH,
    minY,
    maxY,
    yTicks,
    xTicks,
    points: safePoints.map((pt, index) => ({
      ...pt,
      index,
      x: sx(index),
      primaryY: sy(pt.primary),
      secondaryY: sy(pt.secondary),
      diff: pt.primary - pt.secondary,
    })),
    primaryPath,
    secondaryPath,
    bandPath,
    aboveSecondaryClip,
    belowSecondaryClip,
    avgPrimary,
    avgSecondary,
  };
}

/**
 * Computes shared-axis layout for UiTactileDumbbell (baseline vs actual vector bridges).
 */
export function computeDumbbellLayout(items = [], options = {}) {
  const safe = (Array.isArray(items) ? items : []).map((it, idx) => {
    const actual = Number.isFinite(it?.actual) ? Number(it.actual) : 0;
    const baseline = Number.isFinite(it?.baseline) ? Number(it.baseline) : 0;
    const delta = actual - baseline;
    const rate = actual > 0 ? delta / actual : null;
    const inverted = options.invert ? actual > baseline + 1e-6 : baseline > actual + 1e-6;
    return {
      id: String(it?.id ?? it?.label ?? idx),
      label: String(it?.label ?? `Item ${idx + 1}`),
      sublabel: it?.sublabel ? String(it.sublabel) : "",
      detail: it?.detail ? String(it.detail) : "",
      meta: it?.meta ? String(it.meta) : "",
      actual,
      baseline,
      delta,
      rate,
      inverted,
    };
  });

  const peak = safe.reduce((m, row) => Math.max(m, row.actual, row.baseline), 0);
  const axis = computeNiceAxisTicks(peak > 0 ? peak : 1, 0, options.tickCount ?? 4);
  const max = axis.max > 0 ? axis.max : 1;

  const rows = safe.map((row) => {
    const actualPct = Math.max(0, Math.min(100, (row.actual / max) * 100));
    const baselinePct = Math.max(0, Math.min(100, (row.baseline / max) * 100));
    return {
      ...row,
      actualPct,
      baselinePct,
      bridgeLeftPct: Math.min(actualPct, baselinePct),
      bridgeWidthPct: Math.max(0.8, Math.abs(actualPct - baselinePct)),
    };
  });

  return {
    max,
    ticks: axis.ticks.map((value) => ({ value, pct: (value / max) * 100 })),
    rows,
    totalActual: safe.reduce((s, r) => s + r.actual, 0),
    totalBaseline: safe.reduce((s, r) => s + r.baseline, 0),
    totalDelta: safe.reduce((s, r) => s + r.delta, 0),
  };
}

/**
 * Computes multi-arc SVG dash geometry for UiKineticRing.
 */
export function computeKineticRingLayout(slices = [], options = {}) {
  const radius = options.radius ?? 72;
  const gap = options.gap ?? 5;
  const circumference = 2 * Math.PI * radius;
  const safe = (Array.isArray(slices) ? slices : []).map((s, idx) => ({
    id: String(s?.id ?? s?.label ?? idx),
    label: String(s?.label ?? `Slice ${idx + 1}`),
    value: Math.max(0, Number.isFinite(s?.value) ? Number(s.value) : 0),
    formattedValue: s?.formattedValue ? String(s.formattedValue) : "",
    hint: s?.hint ? String(s.hint) : "",
    color: resolveChartToneColor(s?.tone, idx, s?.color),
  }));
  const total = safe.reduce((acc, s) => acc + s.value, 0);
  const nonZeroCount = safe.filter((s) => s.value > 0).length;
  const effectiveGap = nonZeroCount > 1 ? gap : 0;

  let offset = 0;
  const arcs = safe.map((slice) => {
    const pct = total > 0 ? (slice.value / total) * 100 : 0;
    const rawLen = (pct / 100) * circumference;
    const dashLength = slice.value > 0 ? Math.max(2, rawLen - effectiveGap) : 0;
    const arc = {
      ...slice,
      formattedValue: slice.formattedValue || formatCompactMetric(slice.value),
      pct,
      dashLength,
      dashGap: Math.max(0, circumference - dashLength),
      dashOffset: -offset,
    };
    offset += rawLen;
    return arc;
  });

  return { radius, circumference, total, arcs };
}

/**
 * Deterministic Hamilton largest-remainder allocator for 10x10 UiMagneticWaffle.
 */
export function computeWaffleMatrixLayout(slices = [], totalCells = 100) {
  const count = Math.max(10, Math.round(totalCells));
  const safe = (Array.isArray(slices) ? slices : []).map((s, idx) => ({
    id: String(s?.id ?? s?.label ?? idx),
    label: String(s?.label ?? `Item ${idx + 1}`),
    value: Math.max(0, Number.isFinite(s?.value) ? Number(s.value) : 0),
    formattedValue: s?.formattedValue ? String(s.formattedValue) : "",
    color: resolveChartToneColor(s?.tone, idx, s?.color),
  }));
  const total = safe.reduce((acc, s) => acc + s.value, 0);
  if (total <= 0 || safe.length === 0) {
    return { total: 0, categories: safe.map((s) => ({ ...s, pct: 0, cells: 0 })), cells: [] };
  }

  const quotas = safe.map((s, index) => {
    const exact = (s.value / total) * count;
    const floor = Math.floor(exact);
    return { index, floor, rem: exact - floor };
  });
  let remainder = count - quotas.reduce((s, q) => s + q.floor, 0);
  const byRem = [...quotas].sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < remainder && i < byRem.length; i += 1) {
    byRem[i].floor += 1;
  }

  const counts = new Array(safe.length).fill(0);
  for (const q of quotas) counts[q.index] = q.floor;

  const categories = safe.map((s, idx) => ({
    ...s,
    formattedValue: s.formattedValue || formatCompactMetric(s.value),
    pct: (s.value / total) * 100,
    cells: counts[idx],
  }));

  const cells = [];
  categories.forEach((cat, catIndex) => {
    for (let k = 0; k < cat.cells; k += 1) {
      cells.push({ index: cells.length, catIndex, id: cat.id, color: cat.color, label: cat.label });
    }
  });

  return { total, categories, cells };
}

/**
 * Computes accounting step-bridge geometry for UiWaterfallBridge (with $0 waterline crossing).
 */
export function computeWaterfallLayout(steps = [], options = {}) {
  const width = options.width ?? 520;
  const height = options.height ?? 214;
  const pad = { top: 24, right: 14, bottom: 30, left: 48, ...(options.pad ?? {}) };
  const plotW = Math.max(40, width - pad.left - pad.right);
  const plotH = Math.max(40, height - pad.top - pad.bottom);

  let running = 0;
  const computed = (Array.isArray(steps) ? steps : []).map((step, idx) => {
    const value = Number.isFinite(step?.value) ? Number(step.value) : 0;
    const isTotal = Boolean(step?.isTotal);
    const start = isTotal ? 0 : running;
    const end = isTotal ? (step?.value != null ? value : running) : running + value;
    const delta = isTotal ? end : value;
    if (!isTotal) running = end;
    return {
      id: String(step?.id ?? step?.label ?? idx),
      label: String(step?.label ?? `Step ${idx + 1}`),
      formattedValue: step?.formattedValue ? String(step.formattedValue) : "",
      isTotal,
      tone: step?.tone ?? (delta < 0 ? "danger" : isTotal ? "success" : "accent"),
      color: resolveChartToneColor(step?.tone ?? (delta < 0 ? "danger" : isTotal ? "success" : "accent"), idx, step?.color),
      start,
      end,
      delta,
    };
  });

  if (computed.length === 0) {
    return { width, height, pad, zeroY: pad.top + plotH, yTicks: [], bars: [], connectors: [] };
  }

  let rawMin = 0;
  let rawMax = 0;
  for (const item of computed) {
    rawMin = Math.min(rawMin, item.start, item.end);
    rawMax = Math.max(rawMax, item.start, item.end);
  }
  const span = Math.max(1, rawMax - rawMin);
  const axis = computeNiceAxisTicks(rawMax + span * 0.14, rawMin < 0 ? rawMin - span * 0.14 : 0, options.yTickCount ?? 4);
  const minY = axis.min;
  const maxY = axis.max > minY ? axis.max : minY + 1;
  const sy = (v) => pad.top + plotH - ((v - minY) / (maxY - minY)) * plotH;

  const colW = plotW / computed.length;
  const barW = Math.min(54, colW * 0.54);

  const bars = computed.map((item, idx) => {
    const cx = pad.left + idx * colW + colW / 2;
    const yTop = sy(Math.max(item.start, item.end));
    const yBot = sy(Math.min(item.start, item.end));
    return {
      ...item,
      cx,
      x: cx - barW / 2,
      width: barW,
      y: yTop,
      height: Math.max(item.delta === 0 ? 3 : 5, yBot - yTop),
      labelY: item.delta >= 0 ? yTop - 7 : yBot + 15,
    };
  });

  const connectors = bars.slice(0, -1).map((bar, idx) => ({
    x1: bar.x + bar.width,
    x2: bars[idx + 1].x,
    y: sy(bar.end),
  }));

  return {
    width,
    height,
    pad,
    zeroY: sy(0),
    yTicks: axis.ticks.map((value) => ({ value, y: sy(value) })),
    bars,
    connectors,
  };
}

export const BOTTOM_NAV_KINETIC_VARIANTS = Object.freeze([
  { id: "expand-pill", index: "01", name: "伸缩标签", english: "Expanding Pill", summary: "选中项横向展开胶囊并显现标签，其余保持纯图标" },
  { id: "notch-island", index: "02", name: "浮岛让位", english: "Notched Island", summary: "动态贝塞尔凹槽跟随滑动，选中图标化作发光浮岛跃起" },
  { id: "elastic-line", index: "03", name: "弹线落点", english: "Elastic Line", summary: "底部弹性指示线跨距拉伸后回弹收束为精致落点" },
  { id: "frosted-lens", index: "04", name: "磨砂透镜", english: "Frosted Lens", summary: "凸面折射玻璃透镜沿底座平滑滑动并微幅放大选中图标" },
  { id: "flip-tile", index: "05", name: "翻面选中", english: "3D Flip Tile", summary: "托盘内分段圆角磁贴 3D 翻面展示高亮选中态" },
  { id: "orbit-center", index: "06", name: "环轨居中", english: "Orbital Center", summary: "循环轨道将选中项平滑旋至正中舞台并同步底部分页点" },
  { id: "drawer-bookmark", index: "07", name: "抽屉书签", english: "Drawer Bookmark", summary: "分色圆角书签藏于前袋，选中项轻盈上抽展开完整标签" },
  { id: "spotlight", index: "08", name: "聚光追踪", english: "Spotlight Beam", summary: "深色精密底座顶部灯带投射体积光锥横向追踪选中项" },
  { id: "split-island", index: "09", name: "双岛开合", english: "Dual Island", summary: "底栏随选中项位置动态裂分为左右双岛并弹出独立圆钮" },
  { id: "ink-metaball", index: "10", name: "墨滴相连", english: "Ink Metaball", summary: "双速水滴通过 SVG 熔合滤镜拉丝相连并落位当前图标" },
]);

const BOTTOM_NAV_KINETIC_SET = new Set(BOTTOM_NAV_KINETIC_VARIANTS.map((v) => v.id));

const BOTTOM_NAV_KNOWN_ICONS = new Set([
  "home", "task", "book", "sparkles", "gauge", "activity",
  "search", "settings", "bell", "folder", "chart", "shield",
  "bot", "key", "layers", "receipt", "server", "grid",
  "message", "calendar", "user", "users", "mail", "phone",
  "map-pin", "clock", "star", "heart", "bookmark", "download",
  "upload", "trash", "edit", "copy", "share", "link",
  "lock", "unlock", "eye", "eye-off", "plus", "minus",
  "x", "check", "chevron-down", "arrow-right", "arrow-up", "refresh",
  "filter", "sort", "database", "cloud", "wifi", "battery",
  "credit-card", "wallet", "shopping-cart", "image", "file", "mic",
]);

const BOTTOM_NAV_FALLBACK_ICONS = ["home", "sparkles", "message", "bookmark", "user"];

const BOTTOM_NAV_ICON_RULES = [
  [/home|index|dash|overview|workbench|首页|总览|工作台|仪表盘/i, "home"],
  [/discover|explore|market|model|广场|发现|模型|探索/i, "sparkles"],
  [/msg|inbox|chat|mail|消息|对话|通知|会话/i, "message"],
  [/fav|star|book|save|memory|收藏|记忆|书签/i, "bookmark"],
  [/mine|me\b|profile|account|我的|账号/i, "user"],
  [/users|member|用户|成员/i, "users"],
  [/key|token|secret|密钥/i, "key"],
  [/usage|chart|analys|stat|trend|用量|分析|统计|趋势/i, "chart"],
  [/ops|monitor|runtime|health|status|运维|监控|运行|巡检/i, "activity"],
  [/channel|group|layer|plugin|渠道|分组|插件/i, "layers"],
  [/bill|order|wallet|pay|ledger|充值|订单|账单|财务/i, "wallet"],
  [/sec|shield|guard|安全|防护/i, "shield"],
  [/bot|agent|role|助手|角色/i, "bot"],
  [/server|node|instance|节点|实例/i, "server"],
  [/set|conf|gear|theme|appear|外观|设置|配置/i, "settings"],
  [/more|menu|all|更多|菜单/i, "grid"],
];

export function isKineticBottomNavVariant(variant) {
  return typeof variant === "string" && BOTTOM_NAV_KINETIC_SET.has(variant);
}

export function inferBottomNavIconName(item, index = 0) {
  if (typeof item?.icon === "string" && BOTTOM_NAV_KNOWN_ICONS.has(item.icon)) {
    return item.icon;
  }
  const hay = `${item?.id ?? ""} ${item?.label ?? ""}`;
  for (const [re, name] of BOTTOM_NAV_ICON_RULES) {
    if (re.test(hay)) return name;
  }
  return BOTTOM_NAV_FALLBACK_ICONS[Math.abs(index) % BOTTOM_NAV_FALLBACK_ICONS.length];
}

export function computeBottomNavOrbitSlot(index, activeIndex, count) {
  const safeCount = Math.max(1, count);
  const centerSlot = Math.floor(Math.max(1, safeCount - 1) / 2);
  const slot = (index - activeIndex + centerSlot + safeCount * 4) % safeCount;
  const dist = Math.min(2, Math.abs(slot - centerSlot));
  return { slot, dist, centerSlot };
}
