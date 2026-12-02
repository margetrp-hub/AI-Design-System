"use client";
import { useId, useState, type ReactNode } from "react";
import type { CategoryColor } from "@ai-design-system/tokens";
import { classes, UiButton } from "./primitives.js";
import { UiSkeleton } from "./feedback.js";

export interface UiStatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  period?: string;
  delta?: string;
  deltaTone?: "neutral" | "success" | "warning" | "danger";
  hint?: string;
  loading?: boolean;
  emphasis?: "default" | "primary";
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
  color,
  meta,
  className,
}: UiStatCardProps) {
  return (
    <article
      className={classes("ui-stat-card", className)}
      data-emphasis={emphasis}
      data-ui-color={color}
      aria-busy={loading || undefined}
    >
      <header className="ui-stat-head">
        <p className="ui-stat-label">{label}</p>
        {period ? <span className="ui-stat-period">{period}</span> : null}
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
  searchPlaceholder = "搜索关键词…",
  searchLabel = "筛选搜索",
  activeFilters = [],
  moreLabel = "更多筛选",
  clearLabel = "清空筛选",
  label = "筛选工具栏",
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
