import { clampNumber } from "./index.js";

/**
 * Compute bounded magnetic pull offset and tilt from pointer coordinates.
 */
export function computeMagneticOffset(pointerX, pointerY, rect, options = {}) {
  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return { x: 0, y: 0, rx: 0, ry: 0, active: false };
  }
  const strength = clampNumber(options.strength, 0, 48, 12);
  const radius = Math.max(16, clampNumber(options.radius, 16, 600, 140));
  const maxTilt = clampNumber(options.maxTilt, 0, 24, 8);
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const dx = pointerX - cx;
  const dy = pointerY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > radius || dist === 0) {
    return { x: 0, y: 0, rx: 0, ry: 0, active: dist === 0 };
  }
  const falloff = 1 - dist / radius;
  const normX = dx / Math.max(1, rect.width * 0.5 + radius * 0.35);
  const normY = dy / Math.max(1, rect.height * 0.5 + radius * 0.35);
  const nx = Math.max(-1, Math.min(1, normX));
  const ny = Math.max(-1, Math.min(1, normY));
  return {
    x: Number((nx * strength * falloff).toFixed(2)),
    y: Number((ny * strength * falloff).toFixed(2)),
    rx: Number((-ny * maxTilt * falloff).toFixed(2)),
    ry: Number((nx * maxTilt * falloff).toFixed(2)),
    active: true,
  };
}

/**
 * Resolve normalized slide-to-confirm progress [0, 1] and confirmation threshold.
 */
export function resolveSlideProgress(deltaX, maxTrackPx, threshold = 0.86) {
  const track = Math.max(1, Number(maxTrackPx) || 1);
  const t = clampNumber(deltaX / track, 0, 1, 0);
  const gate = clampNumber(threshold, 0.5, 0.99, 0.86);
  return {
    progress: t,
    confirmed: t >= gate,
  };
}

/**
 * Normalize numeric values into SVG polyline & area paths plus coordinate points.
 */
export function sampleSparkSeries(values, width = 320, height = 120, pad = 12) {
  const list = Array.isArray(values)
    ? values.map((v) => Number(v)).filter((v) => Number.isFinite(v))
    : [];
  const w = Math.max(40, Number(width) || 320);
  const h = Math.max(32, Number(height) || 120);
  const p = clampNumber(pad, 0, Math.min(w, h) * 0.25, 12);
  if (list.length === 0) {
    return { linePath: "", areaPath: "", points: [], min: 0, max: 0 };
  }
  const min = Math.min(...list);
  const max = Math.max(...list);
  const span = Math.max(1e-6, max - min);
  const innerW = w - p * 2;
  const innerH = h - p * 2;

  const points = list.map((value, index) => {
    const x =
      list.length === 1 ? w * 0.5 : p + (index / (list.length - 1)) * innerW;
    const y = p + innerH - ((value - min) / span) * innerH;
    return {
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      value,
      index,
    };
  });

  if (points.length === 1) {
    const pt = points[0];
    const linePath = `M ${p} ${pt.y} L ${w - p} ${pt.y}`;
    const areaPath = `${linePath} L ${w - p} ${h - p} L ${p} ${h - p} Z`;
    return { linePath, areaPath, points, min, max };
  }

  let linePath = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cx = Number(((prev.x + curr.x) * 0.5).toFixed(2));
    linePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  const last = points[points.length - 1];
  const areaPath = `${linePath} L ${last.x} ${h - p} L ${points[0].x} ${h - p} Z`;

  return { linePath, areaPath, points, min, max };
}

/**
 * Describe a circular arc SVG path in degrees (0 deg at 12 o'clock, clockwise positive).
 */
export function describeArcPath(cx, cy, radius, startDeg, endDeg) {
  const r = Math.max(1, Number(radius) || 1);
  const s = Number(startDeg) || 0;
  const e = Number(endDeg) || 0;
  const clampSpan = Math.min(359.9, Math.max(-359.9, e - s));
  const actualEnd = s + clampSpan;
  const toRad = (deg) => ((deg - 90) * Math.PI) / 180;
  const sx = cx + r * Math.cos(toRad(s));
  const sy = cy + r * Math.sin(toRad(s));
  const ex = cx + r * Math.cos(toRad(actualEnd));
  const ey = cy + r * Math.sin(toRad(actualEnd));
  const largeArc = Math.abs(clampSpan) > 180 ? 1 : 0;
  const sweep = clampSpan >= 0 ? 1 : 0;
  return `M ${sx.toFixed(2)} ${sy.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${largeArc} ${sweep} ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}
