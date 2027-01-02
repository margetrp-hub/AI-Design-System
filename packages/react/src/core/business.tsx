"use client";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { CategoryColor } from "@ai-design-system/tokens";
import { sampleSparkSeries } from "@ai-design-system/effects";
import {
  classes,
  UiButton,
  UiEmptyState,
  useUiPortalThemeProps,
} from "../primitives/primitives.js";
import { UiSkeleton } from "../primitives/feedback.js";

export interface UiStatSubMetric {
  label: string;
  value: string | number;
  tone?: "neutral" | "success" | "warning" | "danger";
}

export interface UiStatCardProps {
  label: string;
  value?: string | number | null;
  prefix?: string;
  unit?: string;
  period?: string;
  delta?: string;
  baseline?: string;
  deltaTone?: "neutral" | "success" | "warning" | "danger";
  status?: "ready" | "uncollected" | "error";
  statusBadge?: string;
  subMetrics?: ReadonlyArray<UiStatSubMetric>;
  syncedAt?: string;
  hint?: string;
  loading?: boolean;
  emphasis?: "default" | "primary" | "inverse";
  variant?: "card" | "strip";
  sparkline?: ReadonlyArray<number>;
  sparkVariant?: "area" | "dots" | "ticks";
  sparkFocusRange?: readonly [number, number];
  sparkNote?: string;
  color?: CategoryColor;
  meta?: ReactNode;
  className?: string;
}

export function UiStatCard({
  label,
  value,
  prefix,
  unit,
  period,
  delta,
  baseline,
  deltaTone = "neutral",
  status = "ready",
  statusBadge,
  subMetrics,
  syncedAt,
  hint,
  loading = false,
  emphasis = "default",
  variant = "card",
  sparkline,
  sparkVariant = "area",
  sparkFocusRange,
  sparkNote,
  color,
  meta,
  className,
}: UiStatCardProps) {
  const sparkGradId = useId();
  const hasSpark = Boolean(sparkline && sparkline.length >= 2);
  const spark = useMemo(
    () => (hasSpark && sparkVariant === "area" ? sampleSparkSeries(sparkline!, 68, 22, 3) : null),
    [hasSpark, sparkVariant, sparkline],
  );
  const sparkEnd = spark && spark.points.length ? spark.points[spark.points.length - 1] : null;
  const isFocusedIndex = (idx: number) =>
    !sparkFocusRange || (idx >= sparkFocusRange[0] && idx <= sparkFocusRange[1]);
  const dotItems = useMemo(() => {
    if (!hasSpark || sparkVariant !== "dots" || !sparkline) return [];
    const max = Math.max(...sparkline, 1);
    const rows = 5;
    const gap = 5;
    const dots: Array<{ key: string; cx: number; cy: number; focused: boolean }> = [];
    sparkline.forEach((v, i) => {
      const count = v > 0 ? Math.max(1, Math.round((v / max) * rows)) : 0;
      const focused = isFocusedIndex(i);
      for (let k = 0; k < count; k += 1) {
        dots.push({
          key: `${i}-${k}`,
          cx: i * gap + gap / 2,
          cy: rows * gap - k * gap - gap / 2,
          focused,
        });
      }
    });
    return dots;
  }, [hasSpark, sparkVariant, sparkline, sparkFocusRange]);
  const tickItems = useMemo(() => {
    if (!hasSpark || sparkVariant !== "ticks" || !sparkline) return [];
    const max = Math.max(...sparkline, 1);
    const gap = 5.5;
    const height = 22;
    return sparkline.map((v, i) => {
      const h = Math.max(2, (v / max) * (height - 2));
      return {
        key: i,
        x: i * gap + gap / 2,
        y1: height,
        y2: height - h,
        focused: isFocusedIndex(i),
      };
    });
  }, [hasSpark, sparkVariant, sparkline, sparkFocusRange]);
  const dotWidth = Math.max(20, (sparkline?.length ?? 0) * 5);
  const tickWidth = Math.max(22, (sparkline?.length ?? 0) * 5.5);
  const isUncollected =
    status === "uncollected" || value === null || value === undefined || value === "";
  const resolvedStatus = status === "error" ? "error" : isUncollected ? "uncollected" : "ready";
  const displayValue = isUncollected ? "—" : value;
  const formattedDelta = delta ? (baseline ? `${baseline} ${delta}` : delta) : "";
  const resolvedSyncedAt = syncedAt ?? (resolvedStatus === "uncollected" ? "尚未同步" : "");

  return (
    <article
      className={classes("ui-stat-card", className)}
      data-emphasis={emphasis}
      data-variant={variant}
      data-status={resolvedStatus}
      data-ui-color={color}
      aria-busy={loading || undefined}
    >
      <header className="ui-stat-head">
        <p className="ui-stat-label">{label}</p>
        {statusBadge ? (
          <span
            className="ui-stat-status-badge"
            data-tone={resolvedStatus === "error" ? "danger" : deltaTone}
          >
            {statusBadge}
          </span>
        ) : hasSpark && !loading ? (
          <div className="ui-stat-spark-wrap">
            {sparkNote ? <span className="ui-stat-spark-note">{sparkNote}</span> : null}
            {sparkVariant === "dots" ? (
              <svg
                className="ui-stat-spark"
                data-spark-variant="dots"
                data-tone={deltaTone}
                width={dotWidth}
                height={25}
                viewBox={`0 0 ${dotWidth} 25`}
                fill="none"
                aria-hidden="true"
              >
                {dotItems.map((d) => (
                  <circle
                    key={d.key}
                    cx={d.cx}
                    cy={d.cy}
                    r={1.6}
                    fill="currentColor"
                    opacity={d.focused ? 1 : 0.26}
                  />
                ))}
              </svg>
            ) : sparkVariant === "ticks" ? (
              <svg
                className="ui-stat-spark"
                data-spark-variant="ticks"
                data-tone={deltaTone}
                width={tickWidth}
                height={22}
                viewBox={`0 0 ${tickWidth} 22`}
                fill="none"
                aria-hidden="true"
              >
                {tickItems.map((tk) => (
                  <line
                    key={tk.key}
                    x1={tk.x}
                    x2={tk.x}
                    y1={tk.y1}
                    y2={tk.y2}
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    opacity={tk.focused ? 1 : 0.26}
                  />
                ))}
              </svg>
            ) : spark ? (
              <svg
                className="ui-stat-spark"
                data-spark-variant="area"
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
            ) : null}
          </div>
        ) : period ? (
          <span className="ui-stat-period">{period}</span>
        ) : null}
      </header>
      {loading ? (
        <UiSkeleton lines={2} />
      ) : (
        <>
          <div className="ui-stat-body">
            {prefix && !isUncollected ? <span className="ui-stat-prefix">{prefix}</span> : null}
            <span className="ui-stat-value" data-status={resolvedStatus}>
              {displayValue}
            </span>
            {unit && !isUncollected ? <span className="ui-stat-unit">{unit}</span> : null}
          </div>
          {subMetrics && subMetrics.length > 0 ? (
            <div className="ui-stat-submetrics">
              {subMetrics.map((item) => (
                <span
                  key={item.label}
                  className="ui-stat-submetric"
                  data-tone={item.tone || "neutral"}
                >
                  <span className="ui-stat-submetric-label">{item.label}</span>
                  <span className="ui-stat-submetric-value">{item.value}</span>
                </span>
              ))}
            </div>
          ) : null}
          {formattedDelta || hint || meta || resolvedSyncedAt ? (
            <div className="ui-stat-meta">
              {formattedDelta ? (
                <span className="ui-stat-delta" data-tone={deltaTone}>
                  {formattedDelta}
                </span>
              ) : null}
              {meta}
              {hint ? <p className="ui-stat-hint">{hint}</p> : null}
              {resolvedSyncedAt ? <span className="ui-stat-synced">{resolvedSyncedAt}</span> : null}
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
  matchedCount?: number;
  totalCount?: number;
  countUnit?: string;
  moreLabel?: string;
  clearLabel?: string;
  label?: string;
  tabs?: ReactNode;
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
  matchedCount,
  totalCount,
  countUnit = "条",
  moreLabel = "筛选",
  clearLabel = "清空",
  label = "筛选",
  tabs,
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
      {tabs ? <div className="ui-filter-tabs">{tabs}</div> : null}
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
        {matchedCount !== undefined || more || actions ? (
          <div className="ui-filter-actions">
            {matchedCount !== undefined ? (
              <span className="ui-filter-count" aria-live="polite">
                匹配 <strong>{matchedCount}</strong>
                {totalCount !== undefined ? ` / ${totalCount}` : ""} {countUnit}
              </span>
            ) : null}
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
  mode?: "popover" | "native";
  placeholder?: string;
  align?: "start" | "end";
  error?: string;
  disabled?: boolean;
  className?: string;
}

const DATE_RANGE_WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"] as const;

function parseIsoDate(iso?: string): Date | null {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(y, mo, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildMonthGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Monday = 0
  const gridStart = new Date(year, month, 1 - startOffset);
  const cells: Array<{ iso: string; day: number; outside: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const dt = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    );
    cells.push({
      iso: formatIsoDate(dt),
      day: dt.getDate(),
      outside: dt.getMonth() !== month,
    });
  }
  return cells;
}

function computeDatePopoverPos(
  anchor: HTMLElement | null,
  align: "start" | "end",
): CSSProperties {
  if (!anchor || typeof window === "undefined") {
    return { position: "fixed", top: 0, left: 0, zIndex: 1400 };
  }
  const rect = anchor.getBoundingClientRect();
  const popW = Math.min(336, Math.max(280, window.innerWidth - 24));
  const margin = 12;
  const belowSpace = window.innerHeight - rect.bottom - margin;
  const placeAbove = belowSpace < 340 && rect.top > belowSpace;
  const top = placeAbove
    ? Math.max(margin, rect.top - Math.min(380, rect.top - margin) - 8)
    : Math.min(window.innerHeight - 120, rect.bottom + 8);
  const rawLeft = align === "end" ? rect.right - popW : rect.left;
  const left = Math.max(margin, Math.min(window.innerWidth - popW - margin, rawLeft));
  return {
    position: "fixed",
    top: Math.round(top),
    left: Math.round(left),
    width: popW,
    zIndex: 1400,
  };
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
  mode = "popover",
  placeholder = "选择日期范围",
  align = "start",
  error,
  disabled = false,
  className,
}: UiDateRangePickerProps) {
  const id = useId();
  const dialogId = `${id}-calendar`;
  const [internalStart, setInternalStart] = useState(defaultStart);
  const [internalEnd, setInternalEnd] = useState(defaultEnd);
  const resolvedStart = start !== undefined ? start : internalStart;
  const resolvedEnd = end !== undefined ? end : internalEnd;

  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState<string | null>(null);
  const [hoverIso, setHoverIso] = useState<string | null>(null);
  const initialMonth = useMemo(() => {
    const parsed = parseIsoDate(resolvedStart) ?? parseIsoDate(resolvedEnd) ?? new Date();
    return { year: parsed.getFullYear(), month: parsed.getMonth() };
  }, []);
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const portalProps = useUiPortalThemeProps();
  const [posStyle, setPosStyle] = useState<CSSProperties>(() =>
    computeDatePopoverPos(null, align),
  );

  const todayIso = useMemo(() => formatIsoDate(new Date()), []);
  const gridCells = useMemo(
    () => buildMonthGrid(viewMonth.year, viewMonth.month),
    [viewMonth.year, viewMonth.month],
  );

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
    setDraftStart(null);
    setHoverIso(null);
    updateStart(preset.start);
    updateEnd(preset.end);
    const parsed = parseIsoDate(preset.start);
    if (parsed) {
      setViewMonth({ year: parsed.getFullYear(), month: parsed.getMonth() });
    }
    setOpen(false);
  }

  const updatePos = useCallback(() => {
    setPosStyle(computeDatePopoverPos(triggerRef.current, align));
  }, [align]);

  useEffect(() => {
    if (mode !== "popover" || !open || typeof document === "undefined") return;
    updatePos();
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
        setDraftStart(null);
        setHoverIso(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        setDraftStart(null);
        setHoverIso(null);
        triggerRef.current?.focus();
      }
    };
    let raf = 0;
    const schedulePos = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          updatePos();
        });
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", schedulePos, { passive: true });
    window.addEventListener("scroll", schedulePos, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", schedulePos);
      window.removeEventListener("scroll", schedulePos, true);
    };
  }, [mode, open, updatePos]);

  function stepMonth(delta: number) {
    setViewMonth((prev) => {
      const dt = new Date(prev.year, prev.month + delta, 1);
      return { year: dt.getFullYear(), month: dt.getMonth() };
    });
  }

  function handleDayClick(iso: string) {
    if (disabled) return;
    if (min && iso < min) return;
    if (max && iso > max) return;
    if (draftStart === null) {
      setDraftStart(iso);
      updateStart(iso);
      updateEnd(iso);
    } else {
      const [nextStart, nextEnd] =
        iso < draftStart ? [iso, draftStart] : [draftStart, iso];
      setDraftStart(null);
      setHoverIso(null);
      updateStart(nextStart);
      updateEnd(nextEnd);
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  const previewStart =
    draftStart && hoverIso
      ? hoverIso < draftStart
        ? hoverIso
        : draftStart
      : resolvedStart;
  const previewEnd =
    draftStart && hoverIso
      ? hoverIso < draftStart
        ? draftStart
        : hoverIso
      : resolvedEnd;

  const formattedSummary =
    resolvedStart || resolvedEnd
      ? `${resolvedStart || "开始日期"} 至 ${resolvedEnd || "结束日期"}`
      : placeholder;

  return (
    <fieldset
      className={classes("ui-date-range", className)}
      disabled={disabled || undefined}
    >
      <legend className="ui-date-range-label">{label}</legend>
      {mode === "native" ? (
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
      ) : (
        <>
          <button
            ref={triggerRef}
            id={`${id}-trigger`}
            type="button"
            className="ui-input ui-date-range-trigger"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? dialogId : undefined}
            aria-invalid={Boolean(resolvedError)}
            disabled={disabled}
            onClick={() => {
              if (disabled) return;
              if (open) {
                setOpen(false);
                setDraftStart(null);
                setHoverIso(null);
              } else {
                const baseDate =
                  parseIsoDate(resolvedStart) ??
                  parseIsoDate(resolvedEnd) ??
                  new Date();
                setViewMonth({
                  year: baseDate.getFullYear(),
                  month: baseDate.getMonth(),
                });
                updatePos();
                setOpen(true);
              }
            }}
          >
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="3" width="12" height="11" rx="2" />
              <path d="M5 1.8V4M11 1.8V4M2 6.5h12" />
            </svg>
            <span
              className="ui-dr-text"
              data-placeholder={!resolvedStart && !resolvedEnd ? "true" : undefined}
            >
              {formattedSummary}
            </span>
          </button>
          {open &&
            typeof document !== "undefined" &&
            createPortal(
              <div {...portalProps}>
                <div style={posStyle}>
                  <div
                    ref={popoverRef}
                    id={dialogId}
                    role="dialog"
                    aria-label={`${label}日历`}
                    data-state="open"
                    className="ui-popover ui-dr-pop"
                  >
                    <div className="ui-calendar-head">
                      <button
                        type="button"
                        className="ui-dr-nav"
                        aria-label="上个月"
                        onClick={() => stepMonth(-1)}
                      >
                        ‹
                      </button>
                      <strong className="ui-dr-title">
                        {viewMonth.year} 年 {viewMonth.month + 1} 月
                      </strong>
                      <button
                        type="button"
                        className="ui-dr-nav"
                        aria-label="下个月"
                        onClick={() => stepMonth(1)}
                      >
                        ›
                      </button>
                    </div>
                    <div className="ui-calendar-grid" role="grid">
                      {DATE_RANGE_WEEKDAYS.map((wd) => (
                        <span key={wd} className="ui-calendar-weekday" aria-hidden="true">
                          {wd}
                        </span>
                      ))}
                      {gridCells.map((cell) => {
                        const outOfBounds = Boolean(
                          (min && cell.iso < min) || (max && cell.iso > max),
                        );
                        const isStart = Boolean(previewStart && cell.iso === previewStart);
                        const isEnd = Boolean(previewEnd && cell.iso === previewEnd);
                        const inRange = Boolean(
                          previewStart &&
                            previewEnd &&
                            cell.iso > previewStart &&
                            cell.iso < previewEnd,
                        );
                        const isToday = cell.iso === todayIso;
                        return (
                          <button
                            key={cell.iso}
                            type="button"
                            className="ui-dr-day"
                            disabled={outOfBounds}
                            aria-label={cell.iso}
                            aria-pressed={isStart || isEnd}
                            data-date={cell.iso}
                            data-outside={cell.outside ? "true" : undefined}
                            data-today={isToday ? "true" : undefined}
                            data-range-start={isStart ? "true" : undefined}
                            data-range-end={isEnd ? "true" : undefined}
                            data-in-range={inRange ? "true" : undefined}
                            onMouseEnter={() => {
                              if (draftStart !== null) setHoverIso(cell.iso);
                            }}
                            onClick={() => handleDayClick(cell.iso)}
                          >
                            {cell.day}
                          </button>
                        );
                      })}
                    </div>
                    <div className="ui-dr-foot">
                      <div className="ui-date-range-inputs">
                        <input
                          id={`${id}-start`}
                          type="date"
                          className="ui-input"
                          value={resolvedStart}
                          min={min}
                          max={max}
                          aria-label={`${label}开始日期`}
                          onChange={(event) => {
                            setDraftStart(null);
                            updateStart(event.target.value);
                          }}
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
                          onChange={(event) => {
                            setDraftStart(null);
                            updateEnd(event.target.value);
                          }}
                        />
                      </div>
                      <div className="ui-dr-act">
                        <button
                          type="button"
                          className="ui-date-range-preset"
                          onClick={() => {
                            setDraftStart(null);
                            setHoverIso(null);
                            updateStart(todayIso);
                            updateEnd(todayIso);
                            setOpen(false);
                            triggerRef.current?.focus();
                          }}
                        >
                          今天
                        </button>
                        <button
                          type="button"
                          className="ui-date-range-preset"
                          onClick={() => {
                            setDraftStart(null);
                            setHoverIso(null);
                            updateStart("");
                            updateEnd("");
                            setOpen(false);
                            triggerRef.current?.focus();
                          }}
                        >
                          清空
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>,
              document.body,
            )}
        </>
      )}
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
