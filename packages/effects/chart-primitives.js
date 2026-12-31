// Zero-dependency editorial precision data-visualization layout & SVG geometry math.
// Shared identically by Vue 3 (@ai-design-system/ui) and React 18/19 (@ai-design-system/react).

import { describeArcPath } from "./interaction.js";

export const CHART_TONE_VARS = Object.freeze({
  ink: "var(--ui-text)",
  accent: "var(--ui-accent)",
  info: "var(--ui-info)",
  muted: "var(--ui-muted)",
  neutral: "var(--ui-muted)",
  slate: "color-mix(in srgb, var(--ui-text) 46%, var(--ui-surface))",
  soft: "color-mix(in srgb, var(--ui-text) 24%, var(--ui-surface))",
  success: "var(--ui-success)",
  warning: "var(--ui-warning)",
  danger: "var(--ui-danger)",
  teal: "var(--ui-category-teal-solid, var(--ui-success))",
  amber: "var(--ui-category-amber-solid, var(--ui-warning))",
  blue: "var(--ui-category-blue-solid, var(--ui-accent))",
  rose: "var(--ui-category-rose-solid, var(--ui-danger))",
  violet: "var(--ui-category-violet-solid, var(--ui-accent))",
  lime: "var(--ui-category-lime-solid, var(--ui-success))",
});

export const EDITORIAL_TONE_ORDER = Object.freeze([
  "ink",
  "accent",
  "slate",
  "teal",
  "amber",
  "muted",
]);

export function resolveChartToneColor(tone, index = 0, explicitColor) {
  if (explicitColor) return explicitColor;
  if (tone && tone in CHART_TONE_VARS) return CHART_TONE_VARS[tone];
  const fallbackKey = EDITORIAL_TONE_ORDER[index % EDITORIAL_TONE_ORDER.length];
  return CHART_TONE_VARS[fallbackKey];
}

export function formatCompactMetric(value, decimals) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (typeof decimals === "number") return n.toFixed(decimals);
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1)}M`;
  if (abs >= 10_000) return `${(n / 1_000).toFixed(abs >= 100_000 ? 0 : 1)}k`;
  if (Number.isInteger(n)) return n.toLocaleString("en-US");
  if (abs >= 100) return n.toFixed(1);
  if (abs >= 1) return n.toFixed(2).replace(/\.?0+$/, "");
  return n.toFixed(3).replace(/\.?0+$/, "");
}

/**
 * Generates clean human-readable axis ticks covering [minVal, maxVal].
 */
export function computeNiceAxisTicks(maxVal, minVal = 0, tickCount = 4) {
  const hi = Number.isFinite(maxVal) ? maxVal : 0;
  const lo = Number.isFinite(minVal) ? minVal : 0;
  const count = Math.max(2, Math.min(8, Math.round(tickCount)));
  if (hi <= lo) {
    const top = hi > 0 ? hi : 1;
    return { min: 0, max: top, ticks: [0, top] };
  }
  const span = hi - lo;
  const roughStep = span / (count - 1);
  const mag = 10 ** Math.floor(Math.log10(roughStep));
  const norm = roughStep / mag;
  const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  const step = niceNorm * mag;
  const niceMin = lo >= 0 ? Math.max(0, Math.floor(lo / step) * step) : Math.floor(lo / step) * step;
  const niceMax = Math.ceil(hi / step) * step;
  const ticks = [];
  const steps = Math.max(1, Math.round((niceMax - niceMin) / step));
  for (let i = 0; i <= steps && i <= 10; i++) {
    const raw = niceMin + i * step;
    ticks.push(Math.abs(raw) < 1e-12 ? 0 : Number(raw.toPrecision(10)));
  }
  return { min: niceMin, max: ticks[ticks.length - 1] || niceMax, ticks };
}

/**
 * Stephen Few Bullet Chart geometry & benchmark evaluation.
 */
export function computeBulletLayout({
  value = 0,
  target,
  max,
  min = 0,
  invert = false,
  ranges,
  tone = "auto",
} = {}) {
  const v = Number.isFinite(Number(value)) ? Number(value) : 0;
  const lo = Number.isFinite(Number(min)) ? Number(min) : 0;
  const hasTarget = target !== undefined && target !== null && Number.isFinite(Number(target));
  const t = hasTarget ? Number(target) : null;
  const autoMax = Math.max(v, t ?? 0, ...(Array.isArray(ranges) ? ranges : []), lo + 1);
  const hi = Number.isFinite(Number(max)) && Number(max) > lo ? Number(max) : autoMax;
  const span = Math.max(1e-9, hi - lo);
  const clampPct = (x) => Math.max(0, Math.min(100, ((x - lo) / span) * 100));

  const valuePct = clampPct(v);
  const targetPct = t !== null ? clampPct(t) : null;
  const met = t === null ? null : invert ? v <= t : v >= t;
  const delta = t === null ? null : Number((v - t).toFixed(4));
  const resolvedTone =
    tone && tone !== "auto"
      ? tone
      : met === null
        ? "ink"
        : met
          ? "success"
          : invert
            ? v > t * 1.25
              ? "danger"
              : "warning"
            : v < t * 0.75
              ? "danger"
              : "warning";

  const normalizedRanges = Array.isArray(ranges)
    ? ranges
        .map((r) => clampPct(Number(r)))
        .filter((r) => Number.isFinite(r) && r > 0)
        .sort((a, b) => a - b)
    : [];

  return {
    value: v,
    min: lo,
    max: hi,
    target: t,
    valuePct,
    targetPct,
    met,
    delta,
    tone: resolvedTone,
    ranges: normalizedRanges,
  };
}

/**
 * Editorial proportion bar & hairline breakdown computation (replaces thick rainbow donuts).
 */
export function computeProportionLayout(items = [], options = {}) {
  const minSegmentPct = Number.isFinite(options.minSegmentPct) ? options.minSegmentPct : 0.8;
  const list = Array.isArray(items) ? items : [];
  const total = list.reduce((sum, item) => sum + Math.max(0, Number(item?.value) || 0), 0);
  const segments = list.map((item, idx) => {
    const val = Math.max(0, Number(item?.value) || 0);
    const pct = total > 0 ? (val / total) * 100 : 0;
    const widthPct = val > 0 ? Math.max(minSegmentPct, pct) : 0;
    return {
      id: item?.id ?? `seg-${idx}`,
      label: String(item?.label ?? ""),
      value: val,
      formattedValue: item?.formattedValue ?? formatCompactMetric(val),
      hint: item?.hint ? String(item.hint) : "",
      pct: Number(pct.toFixed(1)),
      widthPct,
      color: resolveChartToneColor(item?.tone, idx, item?.color),
    };
  });
  const widthSum = segments.reduce((s, x) => s + x.widthPct, 0);
  if (widthSum > 100) {
    for (const seg of segments) {
      seg.widthPct = (seg.widthPct / widthSum) * 100;
    }
  }
  return { total, segments };
}

/**
 * Matte precision bar chart layout (single or grouped comparison, horizontal or vertical).
 */
export function computeBarChartLayout(items = [], series = [], options = {}) {
  const rawList = Array.isArray(items) ? [...items] : [];
  if (options.sort === "desc" || options.sort === "asc") {
    const dir = options.sort === "asc" ? 1 : -1;
    const score = (row) =>
      Array.isArray(row?.values)
        ? row.values.reduce((acc, v) => acc + (Number(v) || 0), 0)
        : Number(row?.value) || 0;
    rawList.sort((a, b) => (score(a) - score(b)) * dir);
  }
  const list = rawList;
  const monoRamp = options.colorMode === "monochrome";
  const monoWeights = [96, 82, 68, 56, 44, 34, 26];
  const baseMono = resolveChartToneColor(options.tone || "accent", 0, options.color);
  const resolvedSeries =
    Array.isArray(series) && series.length > 0
      ? series.map((s, idx) => ({
          key: String(s?.key ?? `s${idx}`),
          label: String(s?.label ?? ""),
          color: resolveChartToneColor(s?.tone, idx, s?.color),
        }))
      : [
          {
            key: "value",
            label: String(options.defaultSeriesLabel ?? ""),
            color: resolveChartToneColor(options.tone, 0, options.color),
          },
        ];

  let rawMax = 0;
  for (const row of list) {
    const vals = Array.isArray(row?.values) ? row.values : [row?.value ?? 0];
    for (const v of vals) {
      const n = Math.max(0, Number(v) || 0);
      if (n > rawMax) rawMax = n;
    }
  }
  const axis = computeNiceAxisTicks(rawMax, 0, options.tickCount ?? 4);
  const scaleMax = axis.max > 0 ? axis.max : 1;

  const rows = list.map((row, idx) => {
    const rawVals = Array.isArray(row?.values) ? row.values : [row?.value ?? 0];
    const bars = resolvedSeries.map((s, sIdx) => {
      const v = Math.max(0, Number(rawVals[sIdx]) || 0);
      return {
        key: s.key,
        label: s.label,
        value: v,
        formattedValue:
          !Array.isArray(row?.values) && row?.formattedValue
            ? String(row.formattedValue)
            : formatCompactMetric(v),
        pct: Math.min(100, (v / scaleMax) * 100),
        color:
          !Array.isArray(row?.values) && (row?.color || row?.tone)
            ? resolveChartToneColor(row.tone, idx, row.color)
            : monoRamp && !Array.isArray(row?.values)
              ? `color-mix(in srgb, ${baseMono} ${monoWeights[Math.min(idx, monoWeights.length - 1)]}%, var(--ui-surface))`
              : s.color,
      };
    });
    return {
      id: row?.id ?? `row-${idx}`,
      label: String(row?.label ?? ""),
      hint: row?.hint ? String(row.hint) : "",
      bars,
    };
  });

  return { max: scaleMax, ticks: axis.ticks, series: resolvedSeries, rows };
}

function buildCurvePath(points, curve) {
  if (!points.length) return "";
  if (points.length === 1) return `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  if (curve === "step") {
    let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 1; i < points.length; i++) {
      d += `H${points[i].x.toFixed(1)}V${points[i].y.toFixed(1)}`;
    }
    return d;
  }
  if (curve === "smooth") {
    // Monotone cubic Hermite spline (Fritsch-Carlson): zero overshoot below baseline!
    const n = points.length;
    const dx = [];
    const dy = [];
    const m = [];
    for (let i = 0; i < n - 1; i++) {
      dx.push(points[i + 1].x - points[i].x || 1);
      dy.push(points[i + 1].y - points[i].y);
      m.push(dy[i] / dx[i]);
    }
    const tangents = [m[0]];
    for (let i = 1; i < n - 1; i++) {
      tangents.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2);
    }
    tangents.push(m[n - 2]);
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) {
        tangents[i] = 0;
        tangents[i + 1] = 0;
      } else {
        const a = tangents[i] / m[i];
        const b = tangents[i + 1] / m[i];
        const h = Math.hypot(a, b);
        if (h > 3) {
          const s = 3 / h;
          tangents[i] = s * a * m[i];
          tangents[i + 1] = s * b * m[i];
        }
      }
    }
    let d = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) {
      const seg = dx[i] / 3;
      const c1x = points[i].x + seg;
      const c1y = points[i].y + tangents[i] * seg;
      const c2x = points[i + 1].x - seg;
      const c2y = points[i + 1].y - tangents[i + 1] * seg;
      d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)},${c2x.toFixed(1)} ${c2y.toFixed(1)},${points[i + 1].x.toFixed(1)} ${points[i + 1].y.toFixed(1)}`;
    }
    return d;
  }
  return points
    .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join("");
}

/**
 * Editorial multi-series trend chart SVG geometry (supports dual Y-axis & zero-overshoot curves).
 */
export function computeTrendChartLayout(series = [], labels = [], options = {}) {
  const width = Math.max(240, Number(options.width) || 560);
  const height = Math.max(100, Number(options.height) || 180);
  const curve = options.curve || "crisp";
  const list = Array.isArray(series) ? series : [];
  const hasRightAxis = list.some((s) => s?.yAxis === "right");
  const pad = {
    top: 12,
    bottom: 24,
    left: 42,
    right: hasRightAxis ? 42 : 12,
  };
  const plotW = Math.max(20, width - pad.left - pad.right);
  const plotH = Math.max(20, height - pad.top - pad.bottom);

  const count = Math.max(
    Array.isArray(labels) ? labels.length : 0,
    ...list.map((s) => (Array.isArray(s?.data) ? s.data.length : 0)),
  );
  const xAt = (idx) =>
    count <= 1 ? pad.left + plotW / 2 : pad.left + (idx / (count - 1)) * plotW;

  const leftVals = [];
  const rightVals = [];
  for (const s of list) {
    const bucket = s?.yAxis === "right" ? rightVals : leftVals;
    for (const raw of Array.isArray(s?.data) ? s.data : []) {
      const n = Number(raw);
      if (Number.isFinite(n)) bucket.push(n);
    }
  }
  if (Number.isFinite(options.referenceValue)) leftVals.push(Number(options.referenceValue));

  const leftAxis = computeNiceAxisTicks(
    leftVals.length ? Math.max(...leftVals) : 1,
    leftVals.length ? Math.min(0, ...leftVals) : 0,
    4,
  );
  const rightAxis = hasRightAxis
    ? computeNiceAxisTicks(
        rightVals.length ? Math.max(...rightVals) : 1,
        rightVals.length ? Math.min(0, ...rightVals) : 0,
        4,
      )
    : null;

  const yAt = (val, axis) => {
    const span = Math.max(1e-9, axis.max - axis.min);
    const ratio = (val - axis.min) / span;
    return pad.top + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
  };

  const baselineY = pad.top + plotH;
  const computedSeries = list.map((s, sIdx) => {
    const axis = s?.yAxis === "right" && rightAxis ? rightAxis : leftAxis;
    const raw = Array.isArray(s?.data) ? s.data : [];
    const points = raw.map((val, idx) => {
      const n = Number.isFinite(Number(val)) ? Number(val) : 0;
      return { index: idx, value: n, x: xAt(idx), y: yAt(n, axis) };
    });
    const linePath = buildCurvePath(points, curve);
    const areaPath =
      s?.area && points.length > 1
        ? `${linePath}L${points[points.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)}L${points[0].x.toFixed(1)} ${baselineY.toFixed(1)}Z`
        : "";
    let peak = -Infinity;
    let peakIndex = 0;
    let sum = 0;
    for (const p of points) {
      sum += p.value;
      if (p.value > peak) {
        peak = p.value;
        peakIndex = p.index;
      }
    }
    const latest = points.length ? points[points.length - 1].value : 0;
    const avg = points.length ? sum / points.length : 0;
    return {
      id: String(s?.id ?? `s-${sIdx}`),
      label: String(s?.label ?? ""),
      unit: s?.unit ? String(s.unit) : "",
      yAxis: s?.yAxis === "right" ? "right" : "left",
      dashed: Boolean(s?.dashed),
      area: Boolean(s?.area),
      color: resolveChartToneColor(s?.tone, sIdx, s?.color),
      points,
      linePath,
      areaPath,
      latest,
      peak: points.length ? peak : 0,
      peakIndex,
      avg,
    };
  });

  const gridLines = leftAxis.ticks.map((val) => ({
    value: val,
    label: formatCompactMetric(val),
    y: yAt(val, leftAxis),
  }));
  const rightTicks = rightAxis
    ? rightAxis.ticks.map((val) => ({
        value: val,
        label: formatCompactMetric(val),
        y: yAt(val, rightAxis),
      }))
    : [];

  // Select up to 5 evenly spaced X labels to avoid crowding
  const xTicks = [];
  if (count > 0 && Array.isArray(labels) && labels.length) {
    const maxLabels = Math.min(5, count);
    const step = maxLabels > 1 ? (count - 1) / (maxLabels - 1) : 1;
    const seen = new Set();
    for (let i = 0; i < maxLabels; i++) {
      const idx = Math.min(count - 1, Math.round(i * step));
      if (seen.has(idx)) continue;
      seen.add(idx);
      xTicks.push({ index: idx, x: xAt(idx), label: String(labels[idx] ?? "") });
    }
  }

  const referenceY = Number.isFinite(options.referenceValue)
    ? yAt(Number(options.referenceValue), leftAxis)
    : null;

  return {
    width,
    height,
    pad,
    plotW,
    plotH,
    count,
    hasRightAxis,
    series: computedSeries,
    gridLines,
    rightTicks,
    xTicks,
    referenceY,
  };
}

const SPLIT_ARC_FALLBACK_TONES = Object.freeze(["blue", "teal", "amber", "violet"]);

/**
 * Computes geometry for UiSplitArcChart: independent multi-arc circular gauges
 * (hero 2-arc split: top arc sweeps L->R clockwise, bottom arc sweeps L->R counter-clockwise).
 */
export function computeSplitArcLayout(items = [], options = {}) {
  const cx = 64;
  const cy = 64;
  const radius = Number.isFinite(Number(options.radius)) ? Math.max(20, Number(options.radius)) : 46;
  const innerRadius = Number.isFinite(Number(options.innerRadius))
    ? Math.max(10, Number(options.innerRadius))
    : 33;
  const gapDeg = Number.isFinite(Number(options.gapDeg))
    ? Math.max(4, Math.min(60, Number(options.gapDeg)))
    : 22;
  const thresholdMode = options.thresholdMode === "usage" ? "usage" : "remaining";
  const list = Array.isArray(items) ? items : [];
  const count = list.length;

  const arcs = list.map((item, idx) => {
    const rawVal = Number(item?.value);
    const value = Number.isFinite(rawVal) ? rawVal : 0;
    const rawMax = Number(item?.max);
    const max = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : 100;
    const ratio = Math.max(0, Math.min(1, value / max));
    const pct = Number((ratio * 100).toFixed(1));

    let startDeg = 0;
    let endDeg = 359.8;
    if (count === 2) {
      const halfGap = gapDeg / 2;
      if (idx === 0) {
        // Top arc: upper-left -> 12 o'clock -> upper-right (L->R clockwise)
        startDeg = -90 + halfGap;
        endDeg = 90 - halfGap;
      } else {
        // Bottom arc: lower-left -> 6 o'clock -> lower-right (L->R counter-clockwise)
        startDeg = 270 - halfGap;
        endDeg = 90 + halfGap;
      }
    } else if (count >= 3) {
      const step = 360 / count;
      const halfGap = Math.min(gapDeg / 2, step * 0.32);
      startDeg = idx * step + halfGap;
      endDeg = (idx + 1) * step - halfGap;
    }

    const spanDeg = endDeg - startDeg;
    const arcLength = (Math.abs(spanDeg) * Math.PI * radius) / 180;
    const hasFill = ratio > 0.0005;
    const visualRatio = hasFill ? Math.max(0.015, ratio) : 0;
    const dashOffset = hasFill ? arcLength * (1 - visualRatio) : arcLength;
    const dashArray = `${arcLength.toFixed(2)} ${(arcLength + 6).toFixed(2)}`;
    const trackPath = describeArcPath(cx, cy, radius, startDeg, endDeg);

    let resolvedTone = item?.tone;
    if (resolvedTone === "auto") {
      if (thresholdMode === "usage") {
        resolvedTone = pct >= 85 ? "danger" : pct >= 70 ? "warning" : "accent";
      } else {
        resolvedTone = pct <= 15 ? "danger" : pct <= 35 ? "warning" : "success";
      }
    } else if (!resolvedTone && !item?.color) {
      resolvedTone = SPLIT_ARC_FALLBACK_TONES[idx % SPLIT_ARC_FALLBACK_TONES.length];
    }

    const color = resolveChartToneColor(resolvedTone, idx, item?.color);
    const displayValue =
      item?.displayValue !== undefined && item?.displayValue !== null
        ? String(item.displayValue)
        : `${Math.round(pct)}%`;

    return {
      id: String(item?.id ?? `arc-${idx}`),
      index: idx,
      label: String(item?.label ?? ""),
      value,
      max,
      ratio,
      pct,
      displayValue,
      meta: item?.meta ? String(item.meta) : "",
      tone: resolvedTone || "accent",
      color,
      startDeg,
      endDeg,
      spanDeg,
      arcLength,
      dashArray,
      dashOffset,
      hasFill,
      trackPath,
    };
  });

  return {
    viewBox: "0 0 128 128",
    cx,
    cy,
    radius,
    innerRadius,
    arcs,
  };
}

const EN_MONTHS = Object.freeze([
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]);
const ZH_WEEKDAYS_MON = Object.freeze(["一", "二", "三", "四", "五", "六", "日"]);
const EN_WEEKDAYS_MON = Object.freeze(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);

export function formatCalendarMonthTitle(year, month, locale = "zh") {
  const m = Math.max(1, Math.min(12, Math.round(Number(month) || 1)));
  if (locale === "en") return `${EN_MONTHS[m - 1]} ${year}`;
  return `${year} 年 ${m} 月`;
}

export function getCalendarWeekdays(locale = "zh", weekStartsOn = 1) {
  const base = locale === "en" ? EN_WEEKDAYS_MON : ZH_WEEKDAYS_MON;
  if (weekStartsOn === 0) return [base[6], ...base.slice(0, 6)];
  return [...base];
}

export function computeCalendarMonthGrid(year, month, options = {}) {
  const y = Math.round(Number(year) || 2026);
  const m = Math.max(1, Math.min(12, Math.round(Number(month) || 1)));
  const weekStartsOn = options.weekStartsOn === 0 ? 0 : 1;
  const fixedWeeks = Boolean(options.fixedWeeks);
  const first = new Date(y, m - 1, 1);
  const startOffset = (first.getDay() - weekStartsOn + 7) % 7;
  const daysInMonth = new Date(y, m, 0).getDate();
  const totalCells = fixedWeeks ? 42 : Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const cells = [];
  for (let i = 0; i < totalCells; i += 1) {
    const d = new Date(y, m - 1, i - startOffset + 1);
    const cy = d.getFullYear();
    const cm = d.getMonth() + 1;
    const cd = d.getDate();
    const iso = `${cy}-${String(cm).padStart(2, "0")}-${String(cd).padStart(2, "0")}`;
    const outside = i < startOffset || i >= startOffset + daysInMonth;
    cells.push({ iso, year: cy, month: cm, day: cd, outside });
  }
  return {
    year: y,
    month: m,
    rows: totalCells / 7,
    cells,
  };
}

const FUNNEL_MONO_WEIGHTS = Object.freeze([96, 80, 64, 50, 38, 28, 22]);

export function computeFunnelLayout(stages = [], options = {}) {
  const list = Array.isArray(stages) ? stages : [];
  const colorMode = options.colorMode === "semantic" ? "semantic" : "monochrome";
  const baseColor = resolveChartToneColor(options.tone || "accent", 0, options.color);
  const minWidthRatio = Math.max(0.08, Math.min(0.45, Number(options.minWidthRatio) || 0.16));
  const maxVal = Math.max(1, ...list.map((s) => Math.max(0, Number(s?.value) || 0)));
  const topVal = Math.max(1, Number(list[0]?.value) || maxVal);

  const items = list.map((stage, idx) => {
    const value = Math.max(0, Number(stage?.value) || 0);
    const prevVal = idx > 0 ? Math.max(0, Number(list[idx - 1]?.value) || 0) : value;
    const widthRatio =
      value <= 0 ? minWidthRatio : Math.max(minWidthRatio, Math.min(1, value / maxVal));
    const overallPct = Number(((value / topVal) * 100).toFixed(1));
    const stepPct =
      idx === 0
        ? 100
        : prevVal > 0
          ? Number(((value / prevVal) * 100).toFixed(1))
          : 0;
    const dropPct = Number(Math.max(0, 100 - stepPct).toFixed(1));
    const formattedValue =
      stage?.formattedValue !== undefined && stage?.formattedValue !== null
        ? String(stage.formattedValue)
        : formatCompactMetric(value);

    let color;
    if (stage?.color) {
      color = String(stage.color);
    } else if (colorMode === "semantic" || stage?.tone) {
      color = resolveChartToneColor(stage?.tone, idx);
    } else {
      const w = FUNNEL_MONO_WEIGHTS[Math.min(idx, FUNNEL_MONO_WEIGHTS.length - 1)];
      color = `color-mix(in srgb, ${baseColor} ${w}%, var(--ui-surface))`;
    }

    return {
      id: String(stage?.id ?? `stage-${idx}`),
      index: idx,
      label: String(stage?.label ?? ""),
      hint: stage?.hint ? String(stage.hint) : "",
      value,
      formattedValue,
      widthRatio,
      nextWidthRatio: widthRatio,
      overallPct,
      stepPct,
      dropPct,
      color,
    };
  });

  for (let i = 0; i < items.length; i += 1) {
    items[i].nextWidthRatio =
      i < items.length - 1
        ? items[i + 1].widthRatio
        : Math.max(minWidthRatio * 0.85, items[i].widthRatio * 0.86);
  }

  return {
    max: maxVal,
    totalConversionPct: items.length > 0 ? items[items.length - 1].overallPct : 0,
    stages: items,
  };
}

const DOT_MATRIX_GLYPHS = Object.freeze({
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["01110", "10001", "00001", "00110", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  ".": ["00", "00", "00", "00", "00", "11", "11"],
  ",": ["00", "00", "00", "00", "01", "01", "10"],
  ":": ["00", "11", "11", "00", "11", "11", "00"],
  "%": ["11001", "11010", "00100", "00100", "01011", "10011", "00000"],
  "°": ["0110", "1001", "1001", "0110", "0000", "0000", "0000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "/": ["00001", "00010", "00100", "00100", "01000", "10000", "00000"],
  " ": ["00", "00", "00", "00", "00", "00", "00"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
});

export function computeDotMatrixLayout(value = "", options = {}) {
  const text = String(value ?? "").toUpperCase();
  const dotSize = Math.max(2, Math.min(12, Number(options.dotSize) || 4));
  const gap = Math.max(1, Math.min(6, Number(options.gap) || 2));
  const charGap = Math.max(1, Math.min(3, Number(options.charGap) || 1));
  const step = dotSize + gap;
  const rows = 7;
  const cells = [];
  let colCursor = 0;

  for (let i = 0; i < text.length; i += 1) {
    const glyph = DOT_MATRIX_GLYPHS[text[i]] || DOT_MATRIX_GLYPHS[" "];
    const glyphCols = glyph[0].length;
    for (let r = 0; r < rows; r += 1) {
      const rowStr = glyph[r];
      for (let c = 0; c < glyphCols; c += 1) {
        cells.push({
          col: colCursor + c,
          row: r,
          cx: (colCursor + c) * step + dotSize / 2,
          cy: r * step + dotSize / 2,
          on: rowStr[c] === "1",
        });
      }
    }
    colCursor += glyphCols + (i < text.length - 1 ? charGap : 0);
  }

  const totalCols = Math.max(1, colCursor);
  const width = totalCols * step - gap;
  const height = rows * step - gap;
  return {
    text,
    cols: totalCols,
    rows,
    dotSize,
    radius: dotSize / 2,
    width,
    height,
    viewBox: `0 0 ${width} ${height}`,
    cells,
  };
}
