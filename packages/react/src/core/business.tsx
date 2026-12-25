"use client";
import { useId, useMemo, useState, type ReactNode } from "react";
import type { CategoryColor } from "@ai-design-system/tokens";
import { sampleSparkSeries } from "@ai-design-system/effects";
import { classes, UiButton, UiEmptyState } from "../primitives/primitives.js";
import { UiSkeleton } from "../primitives/feedback.js";

export interface UiStatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  period?: string;
  delta?: string;
  deltaTone?: "neutral" | "success" | "warning" | "danger";
  hint?: string;
  loading?: boolean;
  emphasis?: "default" | "primary" | "inverse";
  variant?: "card" | "strip";
  sparkline?: ReadonlyArray<number>;
  color?: CategoryColor;
  meta?: ReactNode;
  className?: string;
}

export function UiStatCard({
  label,
  value,
  unit,
  period,
  delta,
  deltaTone = "neutral",
  hint,
  loading = false,
  emphasis = "default",
  variant = "card",
  sparkline,
  color,
  meta,
  className,
}: UiStatCardProps) {
  const sparkGradId = useId();
  const spark = useMemo(
    () => (sparkline && sparkline.length >= 2 ? sampleSparkSeries(sparkline, 68, 22, 3) : null),
    [sparkline],
  );
  const sparkEnd = spark && spark.points.length ? spark.points[spark.points.length - 1] : null;

  return (
    <article
      className={classes("ui-stat-card", className)}
      data-emphasis={emphasis}
      data-variant={variant}
      data-ui-color={color}
      aria-busy={loading || undefined}
    >
      <header className="ui-stat-head">
        <p className="ui-stat-label">{label}</p>
        {spark && !loading ? (
          <svg
            className="ui-stat-spark"
            data-tone={deltaTone}
            width={68}
            height={22}
            viewBox="0 0 68 22"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={sparkGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity={0.24} />
                <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            {spark.areaPath ? <path d={spark.areaPath} fill={`url(#${sparkGradId})`} /> : null}
            {spark.linePath ? (
              <path
                d={spark.linePath}
                stroke="currentColor"
                strokeWidth={1.65}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            {sparkEnd ? <circle cx={sparkEnd.x} cy={sparkEnd.y} r={2.2} fill="currentColor" /> : null}
          </svg>
        ) : period ? (
          <span className="ui-stat-period">{period}</span>
        ) : null}
      </header>
      {loading ? (
        <UiSkeleton lines={2} />
      ) : (
        <>
          <div className="ui-stat-body">
            <span className="ui-stat-value">{value}</span>
            {unit ? <span className="ui-stat-unit">{unit}</span> : null}
          </div>
          {delta || hint || meta ? (
            <div className="ui-stat-meta">
              {delta ? (
                <span className="ui-stat-delta" data-tone={deltaTone}>
                  {delta}
                </span>
              ) : null}
              {meta}
              {hint ? <p className="ui-stat-hint">{hint}</p> : null}
            </div>
          ) : null}
        </>
      )}
    </article>
  );
}

export interface ActiveFilterChip {
  id: string;
  label: string;
  value: string;
}

export interface UiFilterBarProps {
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchLabel?: string;
  activeFilters?: ReadonlyArray<ActiveFilterChip>;
  moreLabel?: string;
  clearLabel?: string;
  label?: string;
  filters?: ReactNode;
  more?: ReactNode;
  actions?: ReactNode;
  onRemoveFilter?: (id: string) => void;
  onClearFilters?: () => void;
  className?: string;
}

export function UiFilterBar({
  search,
  defaultSearch = "",
  onSearchChange,
  searchPlaceholder = "搜索…",
  searchLabel = "筛选搜索",
  activeFilters = [],
  moreLabel = "筛选",
  clearLabel = "清空",
  label = "筛选",
  filters,
  more,
  actions,
  onRemoveFilter,
  onClearFilters,
  className,
}: UiFilterBarProps) {
  const [internalSearch, setInternalSearch] = useState(defaultSearch);
  const [moreOpen, setMoreOpen] = useState(false);
  const resolvedSearch = search !== undefined ? search : internalSearch;

  function updateSearch(next: string) {
    if (search === undefined) {
      setInternalSearch(next);
    }
    onSearchChange?.(next);
  }

  return (
    <section className={classes("ui-filter-bar", className)} aria-label={label}>
      <div className="ui-filter-row">
        <div className="ui-filter-search">
          <input
            type="search"
            className="ui-input"
            value={resolvedSearch}
            placeholder={searchPlaceholder}
            aria-label={searchLabel}
            onChange={(event) => updateSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && resolvedSearch) {
                event.preventDefault();
                updateSearch("");
              }
            }}
          />
        </div>
        {filters ? <div className="ui-filter-group">{filters}</div> : null}
        {more || actions ? (
          <div className="ui-filter-actions">
            {more ? (
              <UiButton
                variant="secondary"
                size="sm"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((prev) => !prev)}
              >
                {moreLabel}
              </UiButton>
            ) : null}
            {actions}
          </div>
        ) : null}
      </div>
      {more && moreOpen ? <div className="ui-filter-more">{more}</div> : null}
      {activeFilters.length ? (
        <div className="ui-filter-chips">
          {activeFilters.map((chip) => (
            <button
              key={chip.id}
              type="button"
              className="ui-filter-chip"
              aria-label={`移除筛选：${chip.label} ${chip.value}`}
              onClick={() => onRemoveFilter?.(chip.id)}
            >
              <span>
                {chip.label}: {chip.value}
              </span>
              <span aria-hidden="true">×</span>
            </button>
          ))}
          <button
            type="button"
            className="ui-filter-clear"
            onClick={() => onClearFilters?.()}
          >
            {clearLabel}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export interface DateRangePreset {
  id: string;
  label: string;
  start: string;
  end: string;
}

export interface UiDateRangePickerProps {
  label: string;
  start?: string;
  defaultStart?: string;
  onStartChange?: (value: string) => void;
  end?: string;
  defaultEnd?: string;
  onEndChange?: (value: string) => void;
  min?: string;
  max?: string;
  presets?: ReadonlyArray<DateRangePreset>;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function UiDateRangePicker({
  label,
  start,
  defaultStart = "",
  onStartChange,
  end,
  defaultEnd = "",
  onEndChange,
  min,
  max,
  presets = [],
  error,
  disabled = false,
  className,
}: UiDateRangePickerProps) {
  const id = useId();
  const [internalStart, setInternalStart] = useState(defaultStart);
  const [internalEnd, setInternalEnd] = useState(defaultEnd);
  const resolvedStart = start !== undefined ? start : internalStart;
  const resolvedEnd = end !== undefined ? end : internalEnd;

  const resolvedError =
    error ||
    (resolvedStart && resolvedEnd && resolvedStart > resolvedEnd
      ? "开始日期不能晚于结束日期"
      : "");

  function updateStart(next: string) {
    if (start === undefined) {
      setInternalStart(next);
    }
    onStartChange?.(next);
  }

  function updateEnd(next: string) {
    if (end === undefined) {
      setInternalEnd(next);
    }
    onEndChange?.(next);
  }

  function applyPreset(preset: DateRangePreset) {
    if (disabled) return;
    updateStart(preset.start);
    updateEnd(preset.end);
  }

  return (
    <fieldset
      className={classes("ui-date-range", className)}
      disabled={disabled || undefined}
    >
      <legend className="ui-date-range-label">{label}</legend>
      <div className="ui-date-range-inputs">
        <input
          id={`${id}-start`}
          type="date"
          className="ui-input"
          value={resolvedStart}
          min={min}
          max={max}
          aria-label={`${label}开始日期`}
          aria-invalid={Boolean(resolvedError)}
          onChange={(event) => updateStart(event.target.value)}
        />
        <span className="ui-date-range-sep" aria-hidden="true">
          至
        </span>
        <input
          id={`${id}-end`}
          type="date"
          className="ui-input"
          value={resolvedEnd}
          min={min}
          max={max}
          aria-label={`${label}结束日期`}
          aria-invalid={Boolean(resolvedError)}
          onChange={(event) => updateEnd(event.target.value)}
        />
      </div>
      {presets.length ? (
        <div className="ui-date-range-presets">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="ui-date-range-preset"
              data-active={
                resolvedStart === preset.start && resolvedEnd === preset.end
                  ? "true"
                  : undefined
              }
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : null}
      {resolvedError ? (
        <p className="ui-date-range-error" role="alert">
          {resolvedError}
        </p>
      ) : null}
    </fieldset>
  );
}

export interface ChartLegendItem {
  label: string;
  color: string;
}

export interface UiChartCardProps {
  title: string;
  subtitle?: string;
  loading?: boolean;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  error?: string;
  legend?: ReadonlyArray<ChartLegendItem>;
  controls?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  onRetry?: () => void;
  children?: ReactNode;
  className?: string;
}

export function UiChartCard({
  title,
  subtitle,
  loading = false,
  empty = false,
  emptyTitle = "暂无数据",
  emptyDescription = "",
  error,
  legend = [],
  controls,
  actions,
  footer,
  onRetry,
  children,
  className,
}: UiChartCardProps) {
  return (
    <section
      className={classes("ui-chart-card", className)}
      aria-label={title}
      aria-busy={loading || undefined}
    >
      <header className="ui-chart-card-head">
        <div>
          <h3 className="ui-chart-card-title">{title}</h3>
          {subtitle ? <p className="ui-chart-card-sub">{subtitle}</p> : null}
        </div>
        {controls || actions ? (
          <div className="ui-chart-card-controls">
            {controls}
            {actions}
          </div>
        ) : null}
      </header>
      <div className="ui-chart-card-body">
        {error ? (
          <div className="ui-chart-card-error" role="alert">
            <span>{error}</span>
            <UiButton size="sm" variant="secondary" onClick={() => onRetry?.()}>
              重试
            </UiButton>
          </div>
        ) : loading ? (
          <UiSkeleton lines={4} />
        ) : empty ? (
          <UiEmptyState
            illustration="empty"
            title={emptyTitle}
            description={emptyDescription}
          />
        ) : (
          children
        )}
      </div>
      {legend.length || footer ? (
        <footer className="ui-chart-card-legend">
          {legend.map((item) => (
            <span
              key={item.label}
              style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-15)" }}
            >
              <i
                aria-hidden="true"
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "var(--ui-radius-pill)",
                  display: "inline-block",
                  background: item.color,
                }}
              />
              <span>{item.label}</span>
            </span>
          ))}
          {footer}
        </footer>
      ) : null}
    </section>
  );
}

export interface KeyValueEntry {
  id?: string;
  key: string;
  value: string;
  masked?: boolean;
  disabled?: boolean;
}

export interface UiKeyValueEditorProps {
  value?: ReadonlyArray<KeyValueEntry>;
  defaultValue?: ReadonlyArray<KeyValueEntry>;
  onValueChange?: (entries: KeyValueEntry[]) => void;
  label?: string;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  addLabel?: string;
  readonly?: boolean;
  maxItems?: number;
  className?: string;
}

export function UiKeyValueEditor({
  value,
  defaultValue = [],
  onValueChange,
  label = "键值对配置",
  keyPlaceholder = "键名 (如 API_ENDPOINT)",
  valuePlaceholder = "值",
  addLabel = "新增一行",
  readonly = false,
  maxItems = 50,
  className,
}: UiKeyValueEditorProps) {
  const [internal, setInternal] = useState<KeyValueEntry[]>(() => [...defaultValue]);
  const entries = value !== undefined ? value : internal;

  function commit(next: KeyValueEntry[]) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  let duplicateKey = "";
  const seen = new Set<string>();
  for (const item of entries) {
    const k = item.key.trim();
    if (!k) continue;
    if (seen.has(k)) {
      duplicateKey = k;
      break;
    }
    seen.add(k);
  }

  return (
    <section className={classes("ui-kv-editor", className)} aria-label={label}>
      <header className="ui-kv-head">
        <span className="ui-kv-label">{label}</span>
        {!readonly ? (
          <UiButton
            size="sm"
            variant="secondary"
            disabled={entries.length >= maxItems}
            onClick={() =>
              commit([
                ...entries,
                { id: `kv-${Date.now()}-${entries.length}`, key: "", value: "" },
              ])
            }
          >
            {addLabel}
          </UiButton>
        ) : null}
      </header>
      <div className="ui-kv-list">
        {entries.map((item, idx) => (
          <div key={item.id || idx} className="ui-kv-row">
            <input
              type="text"
              className="ui-input"
              value={item.key}
              placeholder={keyPlaceholder}
              aria-label={`${label} 第 ${idx + 1} 行键名`}
              readOnly={readonly || item.disabled}
              onChange={(e) =>
                commit(
                  entries.map((row, rIdx) =>
                    rIdx === idx ? { ...row, key: e.target.value } : row,
                  ),
                )
              }
            />
            <input
              type={item.masked ? "password" : "text"}
              className="ui-input"
              value={item.value}
              placeholder={valuePlaceholder}
              aria-label={`${label} 第 ${idx + 1} 行值`}
              readOnly={readonly || item.disabled}
              onChange={(e) =>
                commit(
                  entries.map((row, rIdx) =>
                    rIdx === idx ? { ...row, value: e.target.value } : row,
                  ),
                )
              }
            />
            {!readonly ? (
              <UiButton
                size="sm"
                variant="ghost"
                aria-label={`删除第 ${idx + 1} 行`}
                disabled={item.disabled}
                onClick={() =>
                  commit(entries.filter((_, rIdx) => rIdx !== idx))
                }
              >
                移除
              </UiButton>
            ) : null}
          </div>
        ))}
      </div>
      {duplicateKey ? (
        <p className="ui-kv-error" role="alert">
          检测到重复键名：{duplicateKey}
        </p>
      ) : null}
    </section>
  );
}

export interface UiBulkActionBarProps {
  selectedCount: number;
  unitLabel?: string;
  sticky?: boolean;
  clearLabel?: string;
  label?: string;
  actions?: ReactNode;
  children?: ReactNode;
  onClear?: () => void;
  className?: string;
}

export function UiBulkActionBar({
  selectedCount,
  unitLabel = "项",
  sticky = false,
  clearLabel = "清空",
  label = "批量操作",
  actions,
  children,
  onClear,
  className,
}: UiBulkActionBarProps) {
  if (selectedCount <= 0) return null;

  return (
    <aside
      className={classes("ui-bulk-bar", className)}
      data-sticky={sticky ? "true" : undefined}
      aria-label={label}
    >
      <span className="ui-bulk-bar-count">
        已选 {selectedCount} {unitLabel}
      </span>
      <div className="ui-bulk-bar-actions">
        {actions}
        {children}
        <UiButton size="sm" variant="ghost" onClick={() => onClear?.()}>
          {clearLabel}
        </UiButton>
      </div>
    </aside>
  );
}
