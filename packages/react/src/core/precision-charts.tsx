"use client";
import {
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  computeBarChartLayout,
  computeBulletLayout,
  computeFunnelLayout,
  computeProportionLayout,
  computeSplitArcLayout,
  computeTrendChartLayout,
  formatCompactMetric,
  resolveChartToneColor,
  type ChartTone,
  type FunnelStageComputed,
  type FunnelStageInput,
  type SplitArcComputed,
  type SplitArcItemInput,
} from "@ai-design-system/effects";
import { classes } from "../primitives/primitives.js";

export interface UiBulletBarProps {
  label: string;
  value: number;
  max?: number;
  min?: number;
  target?: number | null;
  targetLabel?: string;
  unit?: string;
  invert?: boolean;
  tone?: "auto" | ChartTone;
  formattedValue?: string;
  deltaLabel?: string;
  ranges?: ReadonlyArray<number>;
  hint?: string;
  compact?: boolean;
  className?: string;
}

export function UiBulletBar({
  label,
  value,
  max,
  min = 0,
  target,
  targetLabel,
  unit = "",
  invert = false,
  tone = "auto",
  formattedValue,
  deltaLabel,
  ranges,
  hint,
  compact = false,
  className,
}: UiBulletBarProps) {
  const layout = useMemo(
    () => computeBulletLayout({ value, target, max, min, invert, ranges, tone }),
    [value, target, max, min, invert, ranges, tone],
  );
  const fillColor = resolveChartToneColor(layout.tone, 0);
  const displayValue = formattedValue ?? `${formatCompactMetric(layout.value)}${unit}`;
  const displayTarget =
    targetLabel ??
    (layout.target !== null
      ? `${invert ? "≤" : "≥"}${formatCompactMetric(layout.target)}${unit}`
      : "");
  const autoDelta =
    deltaLabel !== undefined
      ? deltaLabel
      : layout.delta !== null
        ? `${layout.delta > 0 ? "+" : ""}${formatCompactMetric(layout.delta)}${unit}`
        : "";
  const deltaTone =
    layout.tone === "success" || layout.tone === "warning" || layout.tone === "danger"
      ? layout.tone
      : undefined;

  return (
    <div
      className={classes("ui-bullet", className)}
      data-compact={compact ? "true" : undefined}
      role="meter"
      aria-label={label}
      aria-valuemin={layout.min}
      aria-valuemax={layout.max}
      aria-valuenow={layout.value}
    >
      <div className="ui-bullet-head">
        <span className="ui-bullet-label">{label}</span>
        <span className="ui-bullet-nums">
          <span className="ui-bullet-val">{displayValue}</span>
          {displayTarget ? <span className="ui-bullet-target">{displayTarget}</span> : null}
          {autoDelta ? (
            <span className="ui-bullet-delta" data-tone={deltaTone}>
              {autoDelta}
            </span>
          ) : null}
        </span>
      </div>
      <div className="ui-bullet-track">
        {layout.ranges.map((pct, idx) => (
          <span key={idx} className="ui-bullet-band" style={{ width: `${pct}%` }} aria-hidden="true" />
        ))}
        <span
          className="ui-bullet-fill"
          style={{ width: `${layout.valuePct}%`, "--ui-bullet-color": fillColor } as CSSProperties}
        />
        {layout.targetPct !== null ? (
          <span
            className="ui-bullet-marker"
            style={{ left: `${layout.targetPct}%` }}
            title={displayTarget}
            aria-hidden="true"
          />
        ) : null}
      </div>
      {hint ? <span className="ui-mbar-hint">{hint}</span> : null}
    </div>
  );
}

export interface ProportionItem {
  id?: string;
  label: string;
  value: number;
  formattedValue?: string;
  hint?: string;
  tone?: ChartTone;
  color?: string;
}

export interface UiProportionBarProps {
  items: ReadonlyArray<ProportionItem>;
  title?: string;
  totalLabel?: string;
  totalValue?: string;
  unit?: string;
  showList?: boolean;
  showPercent?: boolean;
  barHeight?: number;
  columns?: 1 | 2;
  emptyText?: string;
  ariaLabel?: string;
  className?: string;
}

export function UiProportionBar({
  items,
  title,
  totalLabel,
  totalValue,
  unit = "",
  showList = true,
  showPercent = true,
  barHeight = 10,
  columns = 1,
  emptyText = "暂无分布数据",
  ariaLabel,
  className,
}: UiProportionBarProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const layout = useMemo(() => computeProportionLayout(items), [items]);
  const resolvedTotal = totalValue ?? `${formatCompactMetric(layout.total)}${unit}`;

  return (
    <figure className={classes("ui-proportion", className)} aria-label={ariaLabel || title || "占比拆解"}>
      {title || totalLabel || totalValue ? (
        <header className="ui-viz-head">
          <span className="ui-viz-title">{title || totalLabel}</span>
          <span className="ui-mbar-val">{resolvedTotal}</span>
        </header>
      ) : null}

      {layout.total <= 0 ? (
        <div className="ui-viz-empty" role="status">
          {emptyText}
        </div>
      ) : (
        <>
          <div
            className="ui-prop-rail"
            style={{ height: `${barHeight}px` }}
            role="img"
            aria-label={`${ariaLabel || title || "占比"} 总计 ${resolvedTotal}`}
            onPointerLeave={() => setActiveId(null)}
          >
            {layout.segments
              .filter((s) => s.widthPct > 0)
              .map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  className="ui-prop-seg"
                  data-dim={activeId && activeId !== seg.id ? "true" : undefined}
                  style={{ width: `${seg.widthPct}%`, background: seg.color }}
                  title={`${seg.label}: ${seg.formattedValue}${unit} (${seg.pct}%)`}
                  aria-label={`${seg.label} ${seg.formattedValue}${unit} ${seg.pct}%`}
                  onPointerEnter={() => setActiveId(seg.id)}
                  onFocus={() => setActiveId(seg.id)}
                  onBlur={() => setActiveId(null)}
                />
              ))}
          </div>

          {showList ? (
            <ul
              className="ui-prop-list"
              data-cols={columns === 2 ? "2" : undefined}
              onPointerLeave={() => setActiveId(null)}
            >
              {layout.segments.map((seg) => (
                <li
                  key={seg.id}
                  className="ui-prop-row"
                  data-dim={activeId && activeId !== seg.id ? "true" : undefined}
                  onPointerEnter={() => setActiveId(seg.id)}
                >
                  <span className="ui-prop-swatch" style={{ background: seg.color }} aria-hidden="true" />
                  <span className="ui-mbar-label">
                    {seg.label}
                    {seg.hint ? <span className="ui-mbar-hint"> {seg.hint}</span> : null}
                  </span>
                  <span className="ui-prop-val">
                    {seg.formattedValue}
                    {unit}
                  </span>
                  {showPercent ? <span className="ui-prop-pct">{seg.pct.toFixed(1)}%</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      )}
    </figure>
  );
}

export interface MetricBarSeries {
  key: string;
  label: string;
  tone?: ChartTone;
  color?: string;
}

export interface MetricBarItem {
  id?: string;
  label: string;
  value?: number;
  values?: ReadonlyArray<number>;
  formattedValue?: string;
  hint?: string;
  tone?: ChartTone;
  color?: string;
}

export interface UiMetricBarChartProps {
  items: ReadonlyArray<MetricBarItem>;
  series?: ReadonlyArray<MetricBarSeries>;
  orientation?: "horizontal" | "vertical";
  sort?: "none" | "desc" | "asc";
  colorMode?: "semantic" | "monochrome";
  tone?: ChartTone;
  height?: number;
  prefix?: string;
  unit?: string;
  showValues?: boolean;
  showLegend?: boolean;
  emptyText?: string;
  ariaLabel?: string;
  className?: string;
}

export function UiMetricBarChart({
  items,
  series = [],
  orientation = "horizontal",
  sort = "none",
  colorMode = "semantic",
  tone,
  height = 176,
  prefix = "",
  unit = "",
  showValues = true,
  showLegend = true,
  emptyText = "暂无对比数据",
  ariaLabel,
  className,
}: UiMetricBarChartProps) {
  const [activeRow, setActiveRow] = useState<number | null>(null);
  const layout = useMemo(
    () => computeBarChartLayout(items, series, { sort, colorMode, tone }),
    [items, series, sort, colorMode, tone],
  );
  const fmt = (raw: number, explicit?: string) =>
    explicit ?? `${prefix}${formatCompactMetric(raw)}${unit}`;

  const width = 520;
  const h = Math.max(120, height);
  const pad = { top: 20, right: 12, bottom: 26, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const groupW = plotW / Math.max(1, layout.rows.length);
  const sCount = Math.max(1, layout.series.length);
  const barW = Math.min(34, Math.max(6, (groupW * 0.62 - (sCount - 1) * 3) / sCount));

  return (
    <figure className={classes("ui-mbar", className)} aria-label={ariaLabel || "柱状对比图"}>
      {showLegend && layout.series.length > 1 ? (
        <div className="ui-viz-legend">
          {layout.series.map((s) => (
            <span key={s.key} className="ui-viz-legend-item">
              <span className="ui-viz-swatch" style={{ background: s.color }} aria-hidden="true" />
              <span>{s.label}</span>
            </span>
          ))}
        </div>
      ) : null}

      {!layout.rows.length ? (
        <div className="ui-viz-empty" role="status">
          {emptyText}
        </div>
      ) : orientation === "horizontal" ? (
        <div className="ui-mbar-hlist">
          {layout.rows.map((row, rIdx) => (
            <div key={row.id} className="ui-mbar-hrow">
              <div className="ui-mbar-row-head">
                <span className="ui-mbar-label">
                  {row.label}
                  {row.hint ? <span className="ui-mbar-hint"> {row.hint}</span> : null}
                </span>
                {showValues ? (
                  <span className="ui-mbar-val">
                    {row.bars.length === 1
                      ? fmt(row.bars[0].value, row.bars[0].formattedValue)
                      : row.bars.map((b) => fmt(b.value)).join(" / ")}
                  </span>
                ) : null}
              </div>
              <div className="ui-mbar-bars">
                {row.bars.map((bar) => (
                  <div
                    key={`${rIdx}-${bar.key}`}
                    className="ui-mbar-track"
                    title={`${row.label}${bar.label ? ` · ${bar.label}` : ""}: ${fmt(bar.value, bar.formattedValue)}`}
                  >
                    <span
                      className="ui-mbar-fill"
                      style={{ width: `${bar.pct}%`, background: bar.color }}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <svg
          className="ui-mbar-vsvg"
          viewBox={`0 0 ${width} ${h}`}
          role="img"
          aria-label={ariaLabel || "柱状分布图"}
          onPointerLeave={() => setActiveRow(null)}
        >
          {layout.ticks.map((t) => {
            const y = pad.top + plotH - (t / layout.max) * plotH;
            return (
              <g key={t}>
                <line className="ui-viz-grid" x1={pad.left} x2={width - pad.right} y1={y} y2={y} />
                <text className="ui-viz-axis" x={pad.left - 6} y={y + 3.5} textAnchor="end">
                  {`${prefix}${formatCompactMetric(t)}`}
                </text>
              </g>
            );
          })}
          {layout.rows.map((row, rIdx) => {
            const startX =
              pad.left + rIdx * groupW + (groupW - (sCount * barW + (sCount - 1) * 3)) / 2;
            return (
              <g
                key={row.id}
                opacity={activeRow !== null && activeRow !== rIdx ? 0.42 : 1}
                onPointerEnter={() => setActiveRow(rIdx)}
              >
                {row.bars.map((bar, bIdx) => {
                  const bh = Math.max(bar.value > 0 ? 2 : 0, (bar.pct / 100) * plotH);
                  const bx = startX + bIdx * (barW + 3);
                  const by = pad.top + plotH - bh;
                  return (
                    <g key={bar.key}>
                      <rect x={bx} y={by} width={barW} height={bh} rx={2} fill={bar.color}>
                        <title>{`${row.label}${bar.label ? ` · ${bar.label}` : ""}: ${fmt(bar.value, bar.formattedValue)}`}</title>
                      </rect>
                      {showValues && bar.value > 0 && (row.bars.length === 1 || activeRow === rIdx) ? (
                        <text className="ui-viz-vlabel" x={bx + barW / 2} y={by - 5} textAnchor="middle">
                          {fmt(bar.value, bar.formattedValue)}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
                <text className="ui-viz-axis" x={pad.left + rIdx * groupW + groupW / 2} y={h - 6} textAnchor="middle">
                  {row.label}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </figure>
  );
}

export interface TrendSeries {
  id?: string;
  label: string;
  data: ReadonlyArray<number>;
  tone?: ChartTone;
  color?: string;
  dashed?: boolean;
  area?: boolean;
  yAxis?: "left" | "right";
  unit?: string;
}

export interface UiTrendChartProps {
  labels: ReadonlyArray<string>;
  series: ReadonlyArray<TrendSeries>;
  height?: number;
  curve?: "crisp" | "smooth" | "step";
  referenceLine?: { value: number; label?: string };
  showGrid?: boolean;
  showLegend?: boolean;
  emptyText?: string;
  ariaLabel?: string;
  className?: string;
}

export function UiTrendChart({
  labels,
  series,
  height = 184,
  curve = "crisp",
  referenceLine,
  showGrid = true,
  showLegend = true,
  emptyText = "暂无趋势数据",
  ariaLabel,
  className,
}: UiTrendChartProps) {
  const uid = useId();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const layout = useMemo(
    () =>
      computeTrendChartLayout(series, labels, {
        width: 560,
        height,
        curve,
        referenceValue: referenceLine?.value,
      }),
    [series, labels, height, curve, referenceLine?.value],
  );
  const focusIdx =
    !layout.count
      ? -1
      : activeIdx !== null && activeIdx < layout.count
        ? activeIdx
        : layout.count - 1;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (!layout.count) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveIdx((cur) => Math.max(0, (cur ?? layout.count - 1) - 1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveIdx((cur) => Math.min(layout.count - 1, (cur ?? 0) + 1));
    }
  };

  const onPointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (layout.count <= 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const relX = ((event.clientX - rect.left) / rect.width) * layout.width;
    const ratio = (relX - layout.pad.left) / layout.plotW;
    setActiveIdx(Math.max(0, Math.min(layout.count - 1, Math.round(ratio * (layout.count - 1)))));
  };

  const guidePt = activeIdx !== null ? layout.series[0]?.points[activeIdx] : undefined;
  const denseLegend = layout.series.length > 4;

  return (
    <figure
      className={classes("ui-trend", className)}
      tabIndex={0}
      aria-label={ariaLabel || "时序趋势图"}
      onKeyDown={onKeyDown}
      onPointerLeave={() => setActiveIdx(null)}
    >
      {showLegend && layout.series.length > 0 ? (
        <header className="ui-viz-head" data-dense-legend={denseLegend ? "true" : undefined}>
          {denseLegend && focusIdx >= 0 && labels[focusIdx] ? (
            <div className="ui-viz-head-meta">
              <span className="ui-viz-muted">{labels[focusIdx]}</span>
            </div>
          ) : null}
          <div className="ui-viz-legend">
            {layout.series.map((s) => {
              const value = focusIdx >= 0 ? (s.points[focusIdx]?.value ?? s.latest) : s.latest;
              return (
                <span
                  key={s.id}
                  className="ui-viz-legend-item"
                  data-dim={denseLegend && activeIdx !== null && value <= 0 ? "true" : undefined}
                  data-active={denseLegend && activeIdx !== null && value > 0 ? "true" : undefined}
                >
                  <span
                    className="ui-viz-legend-line"
                    data-dashed={s.dashed ? "true" : undefined}
                    style={{ color: s.color }}
                    aria-hidden="true"
                  />
                  <span className="ui-viz-legend-label" title={s.label}>
                    {s.label}
                  </span>
                  <strong>{`${formatCompactMetric(value)}${s.unit}`}</strong>
                </span>
              );
            })}
          </div>
          {!denseLegend && focusIdx >= 0 && labels[focusIdx] ? (
            <span className="ui-viz-muted">{labels[focusIdx]}</span>
          ) : null}
        </header>
      ) : null}

      {!layout.count || !layout.series.length ? (
        <div className="ui-viz-empty" role="status">
          {emptyText}
        </div>
      ) : (
        <svg
          className="ui-trend-svg"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          role="img"
          aria-label={ariaLabel || "时序折线图"}
          onPointerMove={onPointerMove}
        >
          <defs>
            {layout.series
              .filter((x) => x.area)
              .map((s) => (
                <linearGradient key={`g-${s.id}`} id={`${uid}-${s.id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={s.color} stopOpacity="0.11" />
                  <stop offset="100%" stopColor={s.color} stopOpacity="0" />
                </linearGradient>
              ))}
          </defs>
          {showGrid ? (
            <g>
              {layout.gridLines.map((g) => (
                <g key={g.value}>
                  <line
                    className="ui-viz-grid"
                    x1={layout.pad.left}
                    x2={layout.width - layout.pad.right}
                    y1={g.y}
                    y2={g.y}
                  />
                  <text className="ui-viz-axis" x={layout.pad.left - 6} y={g.y + 3.5} textAnchor="end">
                    {g.label}
                  </text>
                </g>
              ))}
              {layout.rightTicks.map((rt) => (
                <text
                  key={`r-${rt.value}`}
                  className="ui-viz-axis"
                  x={layout.width - layout.pad.right + 6}
                  y={rt.y + 3.5}
                  textAnchor="start"
                >
                  {rt.label}
                </text>
              ))}
            </g>
          ) : null}
          {layout.referenceY !== null ? (
            <g>
              <line
                className="ui-trend-ref"
                x1={layout.pad.left}
                x2={layout.width - layout.pad.right}
                y1={layout.referenceY}
                y2={layout.referenceY}
              />
              {referenceLine?.label ? (
                <text
                  className="ui-viz-axis"
                  x={layout.width - layout.pad.right}
                  y={layout.referenceY - 4}
                  textAnchor="end"
                >
                  {referenceLine.label}
                </text>
              ) : null}
            </g>
          ) : null}
          {layout.series
            .filter((x) => x.areaPath)
            .map((s) => (
              <path key={`a-${s.id}`} d={s.areaPath} fill={`url(#${uid}-${s.id})`} />
            ))}
          {layout.series.map((s) => (
            <path
              key={`l-${s.id}`}
              d={s.linePath}
              fill="none"
              stroke={s.color}
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={s.dashed ? "4 3" : undefined}
            />
          ))}
          {guidePt && activeIdx !== null ? (
            <g>
              <line
                className="ui-trend-guide"
                x1={guidePt.x}
                x2={guidePt.x}
                y1={layout.pad.top}
                y2={layout.height - layout.pad.bottom}
              />
              {layout.series
                .filter((x) => x.points[activeIdx])
                .map((s) => (
                  <circle
                    key={`d-${s.id}`}
                    cx={s.points[activeIdx].x}
                    cy={s.points[activeIdx].y}
                    r={3.2}
                    fill="var(--ui-surface)"
                    stroke={s.color}
                    strokeWidth={1.75}
                  />
                ))}
            </g>
          ) : null}
          {layout.xTicks.map((xt) => (
            <text key={xt.index} className="ui-viz-axis" x={xt.x} y={layout.height - 6} textAnchor="middle">
              {xt.label}
            </text>
          ))}
        </svg>
      )}
    </figure>
  );
}

export type SplitArcItem = SplitArcItemInput;

export interface UiSplitArcChartProps {
  title?: string;
  subtitle?: string;
  arcs: ReadonlyArray<SplitArcItem>;
  size?: number;
  strokeWidth?: number;
  gapDeg?: number;
  showInnerRing?: boolean;
  showTray?: boolean;
  variant?: "card" | "bare";
  active?: boolean;
  interactive?: boolean;
  centerLabel?: string;
  centerValue?: string;
  center?: ReactNode;
  footer?: ReactNode;
  thresholdMode?: "remaining" | "usage";
  label?: string;
  onSelect?: () => void;
  onSelectArc?: (payload: { arc: SplitArcComputed; index: number }) => void;
  onHoverArc?: (payload: { arc: SplitArcComputed | null; index: number | null }) => void;
  className?: string;
}

export function UiSplitArcChart({
  title,
  subtitle,
  arcs,
  size = 124,
  strokeWidth = 8.5,
  gapDeg = 22,
  showInnerRing = true,
  showTray = true,
  variant = "card",
  active = false,
  interactive = true,
  centerLabel,
  centerValue,
  center,
  footer,
  thresholdMode = "remaining",
  label,
  onSelect,
  onSelectArc,
  onHoverArc,
  className,
}: UiSplitArcChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const layout = useMemo(
    () => computeSplitArcLayout(arcs, { gapDeg, thresholdMode }),
    [arcs, gapDeg, thresholdMode],
  );
  const hasAnyMeta = useMemo(() => layout.arcs.some((a) => Boolean(a.meta)), [layout.arcs]);
  const ariaLabel = label || title || "分段环形图";

  function setHover(idx: number | null) {
    if (!interactive) return;
    setHoveredIndex((prev) => {
      if (prev === idx) return prev;
      onHoverArc?.({ arc: idx === null ? null : (layout.arcs[idx] ?? null), index: idx });
      return idx;
    });
  }

  return (
    <figure
      className={classes("ui-split-arc", className)}
      data-variant={variant}
      data-active={active ? "true" : undefined}
      data-interactive={interactive ? "true" : undefined}
      aria-label={ariaLabel}
      onPointerLeave={() => setHover(null)}
      onClick={() => interactive && onSelect?.()}
    >
      <div className="ui-split-arc-visual" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={layout.viewBox}
          className="ui-split-arc-svg"
          role="img"
          aria-label={ariaLabel}
        >
          {showInnerRing ? (
            <circle className="ui-split-arc-inner" cx={layout.cx} cy={layout.cy} r={layout.innerRadius} />
          ) : null}
          {layout.arcs.map((arc) => (
            <g key={arc.id}>
              <path
                className="ui-split-arc-track"
                d={arc.trackPath}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
              />
              {arc.hasFill ? (
                <path
                  className="ui-split-arc-fill"
                  d={arc.trackPath}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={arc.dashArray}
                  strokeDashoffset={arc.dashOffset.toFixed(2)}
                  style={{ "--_arc-color": arc.color } as CSSProperties}
                  data-hot={hoveredIndex === arc.index ? "true" : undefined}
                  data-dim={hoveredIndex !== null && hoveredIndex !== arc.index ? "true" : undefined}
                  onPointerEnter={() => setHover(arc.index)}
                  onClick={(e) => {
                    if (!interactive) return;
                    e.stopPropagation();
                    onSelectArc?.({ arc, index: arc.index });
                  }}
                />
              ) : null}
            </g>
          ))}
        </svg>
        <div className="ui-split-arc-center">
          {center !== undefined ? (
            center
          ) : centerValue || centerLabel ? (
            <div className="ui-split-arc-center-stack">
              {centerValue ? <span className="ui-split-arc-center-val">{centerValue}</span> : null}
              {centerLabel ? <span className="ui-split-arc-center-lbl">{centerLabel}</span> : null}
            </div>
          ) : null}
        </div>
      </div>

      {title || subtitle ? (
        <figcaption className="ui-split-arc-head">
          {title ? <strong className="ui-split-arc-title">{title}</strong> : null}
          {subtitle ? <span className="ui-split-arc-sub">{subtitle}</span> : null}
        </figcaption>
      ) : null}

      {showTray && layout.arcs.length > 0 ? (
        <div className="ui-split-arc-tray">
          {layout.arcs.map((arc) => (
            <div
              key={`row-${arc.id}`}
              className="ui-split-arc-row"
              data-has-meta={hasAnyMeta ? "true" : "false"}
              data-hot={hoveredIndex === arc.index ? "true" : undefined}
              data-dim={hoveredIndex !== null && hoveredIndex !== arc.index ? "true" : undefined}
              style={{ "--_arc-color": arc.color } as CSSProperties}
              tabIndex={interactive ? 0 : undefined}
              role={interactive ? "button" : undefined}
              onPointerEnter={() => setHover(arc.index)}
              onFocus={() => setHover(arc.index)}
              onBlur={() => setHover(null)}
              onClick={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                onSelectArc?.({ arc, index: arc.index });
              }}
              onKeyDown={(e) => {
                if (!interactive) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  e.stopPropagation();
                  onSelectArc?.({ arc, index: arc.index });
                }
              }}
            >
              <span className="ui-split-arc-badge">{arc.label}</span>
              <span className="ui-split-arc-pct">{arc.displayValue}</span>
              {hasAnyMeta ? (
                <>
                  <span className="ui-split-arc-sep" aria-hidden="true" />
                  <span className="ui-split-arc-meta">{arc.meta}</span>
                </>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      {footer}
    </figure>
  );
}

export type FunnelStage = FunnelStageInput;

export interface UiFunnelChartProps {
  stages: ReadonlyArray<FunnelStage>;
  title?: string;
  subtitle?: string;
  colorMode?: "monochrome" | "semantic";
  tone?: ChartTone;
  showStepRate?: boolean;
  showOverallRate?: boolean;
  interactive?: boolean;
  emptyText?: string;
  label?: string;
  onSelectStage?: (payload: { stage: FunnelStageComputed; index: number }) => void;
  onHoverStage?: (payload: { stage: FunnelStageComputed | null; index: number | null }) => void;
  className?: string;
}

function funnelTrapezoidPoints(stage: FunnelStageComputed): string {
  const tw = stage.widthRatio * 100;
  const bw = stage.nextWidthRatio * 100;
  const x1 = (100 - tw) / 2;
  const x2 = 100 - x1;
  const x3 = 100 - (100 - bw) / 2;
  const x4 = (100 - bw) / 2;
  return `${x1.toFixed(2)},1 ${x2.toFixed(2)},1 ${x3.toFixed(2)},27 ${x4.toFixed(2)},27`;
}

export function UiFunnelChart({
  stages,
  title,
  subtitle,
  colorMode = "monochrome",
  tone = "accent",
  showStepRate = true,
  showOverallRate = false,
  interactive = true,
  emptyText = "暂无转化数据",
  label,
  onSelectStage,
  onHoverStage,
  className,
}: UiFunnelChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const layout = useMemo(
    () => computeFunnelLayout(stages, { colorMode, tone }),
    [stages, colorMode, tone],
  );
  const ariaLabel = label || title || "转化漏斗图";

  function setHover(idx: number | null) {
    if (!interactive) return;
    setHoveredIndex((prev) => {
      if (prev === idx) return prev;
      onHoverStage?.({ stage: idx === null ? null : (layout.stages[idx] ?? null), index: idx });
      return idx;
    });
  }

  return (
    <figure
      className={classes("ui-funnel", className)}
      data-interactive={interactive ? "true" : undefined}
      aria-label={ariaLabel}
      onPointerLeave={() => setHover(null)}
    >
      {title || subtitle || layout.stages.length > 0 ? (
        <figcaption className="ui-funnel-head">
          <div className="ui-funnel-title-wrap">
            {title ? <strong className="ui-funnel-title">{title}</strong> : null}
            {subtitle ? <span className="ui-funnel-sub">{subtitle}</span> : null}
          </div>
          {layout.stages.length > 1 ? (
            <span className="ui-funnel-total">总转化 {layout.totalConversionPct}%</span>
          ) : null}
        </figcaption>
      ) : null}

      {!layout.stages.length ? (
        <div className="ui-viz-empty" role="status">
          {emptyText}
        </div>
      ) : (
        <ol className="ui-funnel-list">
          {layout.stages.map((stage) => (
            <li
              key={stage.id}
              className="ui-funnel-row"
              data-hot={hoveredIndex === stage.index ? "true" : undefined}
              data-dim={hoveredIndex !== null && hoveredIndex !== stage.index ? "true" : undefined}
              tabIndex={interactive ? 0 : undefined}
              role={interactive ? "button" : undefined}
              aria-label={`${stage.label} ${stage.formattedValue}${stage.index > 0 ? `，转化 ${stage.stepPct}%` : ""}`}
              onPointerEnter={() => setHover(stage.index)}
              onFocus={() => setHover(stage.index)}
              onBlur={() => setHover(null)}
              onClick={() => interactive && onSelectStage?.({ stage, index: stage.index })}
              onKeyDown={(e) => {
                if (!interactive) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectStage?.({ stage, index: stage.index });
                }
              }}
            >
              <span className="ui-funnel-label">
                <span>{stage.label}</span>
                {stage.hint ? <small className="ui-funnel-hint">{stage.hint}</small> : null}
              </span>
              <span className="ui-funnel-band-wrap" aria-hidden="true">
                <svg className="ui-funnel-band" viewBox="0 0 100 28" preserveAspectRatio="none">
                  <polygon points={funnelTrapezoidPoints(stage)} fill={stage.color} />
                </svg>
              </span>
              <span className="ui-funnel-metrics">
                <strong className="ui-funnel-val">{stage.formattedValue}</strong>
                {showStepRate && stage.index > 0 ? (
                  <span className="ui-funnel-rate">{stage.stepPct}%</span>
                ) : showOverallRate ? (
                  <span className="ui-funnel-rate">{stage.overallPct}%</span>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      )}
    </figure>
  );
}
