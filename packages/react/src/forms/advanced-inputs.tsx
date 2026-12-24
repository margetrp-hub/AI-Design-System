"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { classes, UiButton } from "../primitives/primitives.js";
import type { UiOption } from "./forms.js";

export interface UiStackedTagsProps {
  tags: ReadonlyArray<string>;
  maxVisible?: number;
  className?: string;
}

export function UiStackedTags({
  tags,
  maxVisible = 4,
  className,
}: UiStackedTagsProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? tags : tags.slice(0, maxVisible);
  const hiddenCount = Math.max(0, tags.length - maxVisible);

  return (
    <div className={classes("ui-stacked-tags", className)}>
      {visible.map((tag) => (
        <span key={tag} className="ui-badge" data-tone="neutral">
          {tag}
        </span>
      ))}
      {hiddenCount > 0 ? (
        <UiButton size="sm" variant="ghost" onClick={() => setExpanded((v) => !v)}>
          {expanded ? "收起" : `+${hiddenCount}`}
        </UiButton>
      ) : null}
    </div>
  );
}

export interface ViewOption {
  id: string;
  label: string;
}

export interface UiViewSwitcherProps {
  views: ReadonlyArray<ViewOption>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label?: string;
  className?: string;
}

export function UiViewSwitcher({
  views,
  value,
  defaultValue = "",
  onValueChange,
  label = "视图切换",
  className,
}: UiViewSwitcherProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const choose = (id: string) => {
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
  };

  return (
    <div className={classes("ui-view-switcher", className)} role="group" aria-label={label}>
      {views.map((item) => (
        <button
          key={item.id}
          type="button"
          className="ui-seg-btn"
          aria-pressed={current === item.id}
          onClick={() => choose(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export interface UiSearchCommandBarProps {
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (q: string) => void;
  onSubmit?: (q: string) => void;
  placeholder?: string;
  shortcutHint?: string;
  label?: string;
  className?: string;
}

export function UiSearchCommandBar({
  query,
  defaultQuery = "",
  onQueryChange,
  onSubmit,
  placeholder = "搜索或输入指令…",
  shortcutHint = "Ctrl K",
  label = "命令检索",
  className,
}: UiSearchCommandBarProps) {
  const [internal, setInternal] = useState(defaultQuery);
  const current = query !== undefined ? query : internal;

  const update = (val: string) => {
    if (query === undefined) setInternal(val);
    onQueryChange?.(val);
  };

  return (
    <form
      className={classes("ui-search-cmdbar", className)}
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.(current);
      }}
    >
      <input
        type="search"
        value={current}
        placeholder={placeholder}
        aria-label={label}
        onChange={(e) => update(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && current) {
            e.preventDefault();
            update("");
          }
        }}
      />
      {shortcutHint ? <kbd className="ui-kbd">{shortcutHint}</kbd> : null}
    </form>
  );
}

export interface UiMultiSelectProps {
  label: string;
  options: ReadonlyArray<UiOption>;
  value?: ReadonlyArray<string>;
  defaultValue?: ReadonlyArray<string>;
  onValueChange?: (vals: string[]) => void;
  className?: string;
}

export function UiMultiSelect({
  label,
  options,
  value,
  defaultValue = [],
  onValueChange,
  className,
}: UiMultiSelectProps) {
  const [internal, setInternal] = useState<string[]>([...defaultValue]);
  const current = value !== undefined ? value : internal;

  const toggle = (itemVal: string) => {
    const next = current.includes(itemVal)
      ? current.filter((v) => v !== itemVal)
      : [...current, itemVal];
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <section className={classes("ui-multi-select", className)} aria-label={label}>
      <header className="ui-endpoint-head">
        <strong style={{ fontSize: "var(--ui-font-caption)" }}>{label}</strong>
        <small style={{ color: "var(--ui-muted)" }}>已选 {current.length}</small>
      </header>
      <div className="ui-multi-options">
        {options.map((opt) => (
          <button
            key={String(opt.value)}
            type="button"
            className="ui-seg-btn"
            style={{ border: "1px solid var(--ui-border)" }}
            aria-pressed={current.includes(String(opt.value))}
            onClick={() => toggle(String(opt.value))}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </section>
  );
}

export interface UiRangeSliderProps {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  start?: number;
  end?: number;
  defaultStart?: number;
  defaultEnd?: number;
  showTicks?: boolean;
  tickCount?: number;
  alwaysShowValue?: boolean;
  disabled?: boolean;
  onRangeChange?: (start: number, end: number) => void;
  className?: string;
}

export function UiRangeSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  start,
  end,
  defaultStart = 20,
  defaultEnd = 80,
  showTicks = true,
  tickCount = 21,
  alwaysShowValue = false,
  disabled = false,
  onRangeChange,
  className,
}: UiRangeSliderProps) {
  const [intStart, setIntStart] = useState(defaultStart);
  const [intEnd, setIntEnd] = useState(defaultEnd);
  const [dragging, setDragging] = useState<null | "start" | "end">(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const curStart = Math.max(min, Math.min(max, start !== undefined ? start : intStart));
  const curEnd = Math.max(curStart, Math.min(max, end !== undefined ? end : intEnd));
  const span = Math.max(1e-6, max - min);
  const startPct = ((curStart - min) / span) * 100;
  const endPct = ((curEnd - min) / span) * 100;

  function snap(raw: number) {
    const safeStep = step > 0 ? step : 1;
    const snapped = min + Math.round((raw - min) / safeStep) * safeStep;
    const decimals = String(safeStep).includes(".") ? String(safeStep).split(".")[1].length : 0;
    const clamped = Math.max(min, Math.min(max, snapped));
    return decimals > 0 ? Number(clamped.toFixed(decimals)) : clamped;
  }

  function emitRange(nextStart: number, nextEnd: number) {
    if (start === undefined) setIntStart(nextStart);
    if (end === undefined) setIntEnd(nextEnd);
    onRangeChange?.(nextStart, nextEnd);
  }

  function valueFromClientX(clientX: number) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return curStart;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return snap(min + ratio * span);
  }

  function updateThumb(which: "start" | "end", nextVal: number) {
    if (which === "start") {
      emitRange(Math.min(nextVal, curEnd), curEnd);
    } else {
      emitRange(curStart, Math.max(nextVal, curStart));
    }
  }

  function onTrackPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled) return;
    const val = valueFromClientX(event.clientX);
    const which: "start" | "end" =
      Math.abs(val - curStart) <= Math.abs(val - curEnd) ? "start" : "end";
    setDragging(which);
    event.currentTarget.setPointerCapture?.(event.pointerId);
    updateThumb(which, val);
  }

  function onTrackPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging || disabled) return;
    updateThumb(dragging, valueFromClientX(event.clientX));
  }

  function onTrackPointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    setDragging(null);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }

  function onThumbKeyDown(which: "start" | "end", event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    const cur = which === "start" ? curStart : curEnd;
    const page = step * 10;
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = snap(cur + step);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = snap(cur - step);
    else if (event.key === "PageUp") next = snap(cur + page);
    else if (event.key === "PageDown") next = snap(cur - page);
    else if (event.key === "Home") next = min;
    else if (event.key === "End") next = max;
    if (next === null) return;
    event.preventDefault();
    updateThumb(which, next);
  }

  const ticks = useMemo(() => {
    const count = Math.max(5, Math.min(41, Math.floor(tickCount) || 21));
    const majorEvery = Math.max(1, Math.round((count - 1) / 4));
    return Array.from({ length: count }, (_, idx) => {
      const val = min + (span * idx) / (count - 1);
      return {
        idx,
        major: idx === 0 || idx === count - 1 || idx % majorEvery === 0,
        inRange: val >= curStart - 1e-6 && val <= curEnd + 1e-6,
      };
    });
  }, [curEnd, curStart, min, span, tickCount]);

  return (
    <section className={classes("ui-range-slider", className)} aria-label={label}>
      <div className="ui-progress-label">
        <span>{label}</span>
        <output>
          {curStart}
          {unit} – {curEnd}
          {unit}
        </output>
      </div>
      <div className="ui-slider-wrap">
        <div
          ref={trackRef}
          className="ui-slider"
          data-disabled={disabled || undefined}
          data-always-bubble={alwaysShowValue || undefined}
          onPointerDown={onTrackPointerDown}
          onPointerMove={onTrackPointerMove}
          onPointerUp={onTrackPointerUp}
          onPointerCancel={onTrackPointerUp}
        >
          <div className="ui-slider-track">
            <div
              className="ui-slider-range"
              style={{ left: `${startPct}%`, width: `${Math.max(0, endPct - startPct)}%` }}
            />
          </div>
          <div
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={`${label} 下限`}
            aria-valuemin={min}
            aria-valuemax={curEnd}
            aria-valuenow={curStart}
            aria-valuetext={`${curStart}${unit}`}
            className="ui-slider-thumb ui-slider-react-thumb"
            data-dragging={dragging === "start" || undefined}
            style={{ left: `${startPct}%` }}
            onPointerDown={(e) => {
              if (disabled) return;
              e.stopPropagation();
              setDragging("start");
              trackRef.current?.setPointerCapture?.(e.pointerId);
            }}
            onKeyDown={(e) => onThumbKeyDown("start", e)}
          >
            <span className="ui-slider-bubble" aria-hidden="true">
              {curStart}
              {unit}
            </span>
          </div>
          <div
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={`${label} 上限`}
            aria-valuemin={curStart}
            aria-valuemax={max}
            aria-valuenow={curEnd}
            aria-valuetext={`${curEnd}${unit}`}
            className="ui-slider-thumb ui-slider-react-thumb"
            data-dragging={dragging === "end" || undefined}
            style={{ left: `${endPct}%` }}
            onPointerDown={(e) => {
              if (disabled) return;
              e.stopPropagation();
              setDragging("end");
              trackRef.current?.setPointerCapture?.(e.pointerId);
            }}
            onKeyDown={(e) => onThumbKeyDown("end", e)}
          >
            <span className="ui-slider-bubble" aria-hidden="true">
              {curEnd}
              {unit}
            </span>
          </div>
        </div>
        {showTicks ? (
          <>
            <div className="ui-slider-ticks" aria-hidden="true">
              {ticks.map((tk) => (
                <span
                  key={tk.idx}
                  className="ui-slider-tick"
                  data-major={tk.major || undefined}
                  data-in-range={tk.inRange || undefined}
                />
              ))}
            </div>
            <div className="ui-slider-scale-labels" aria-hidden="true">
              <span>
                {min}
                {unit}
              </span>
              <span>
                {Math.round((min + max) / 2)}
                {unit}
              </span>
              <span>
                {max}
                {unit}
              </span>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

export interface UiTimePickerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (t: string) => void;
  label?: string;
  presets?: ReadonlyArray<string>;
  className?: string;
}

export function UiTimePicker({
  value,
  defaultValue = "09:00",
  onValueChange,
  label = "时间选择",
  presets = ["09:00", "12:00", "18:00", "23:59"],
  className,
}: UiTimePickerProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const setVal = (t: string) => {
    if (value === undefined) setInternal(t);
    onValueChange?.(t);
  };

  return (
    <section className={classes("ui-time-picker", className)} aria-label={label}>
      <div className="ui-endpoint-head">
        <strong style={{ fontSize: "var(--ui-font-caption)" }}>{label}</strong>
        <input
          type="time"
          className="ui-input"
          value={current}
          aria-label={label}
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
      <div className="ui-actions">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className="ui-seg-btn"
            style={{ border: "1px solid var(--ui-border)" }}
            aria-pressed={current === preset}
            onClick={() => setVal(preset)}
          >
            {preset}
          </button>
        ))}
      </div>
    </section>
  );
}

export interface UiJsonEditorFieldProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  label?: string;
  className?: string;
}

export function UiJsonEditorField({
  value,
  defaultValue = "{}",
  onValueChange,
  label = "JSON 配置编辑",
  className,
}: UiJsonEditorFieldProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const parseError = useMemo(() => {
    try {
      JSON.parse(current || "{}");
      return "";
    } catch (err) {
      return err instanceof Error ? err.message : "JSON 语法错误";
    }
  }, [current]);

  const setText = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  const formatJson = () => {
    try {
      setText(JSON.stringify(JSON.parse(current || "{}"), null, 2));
    } catch {
      // preserve draft on invalid json
    }
  };

  return (
    <section className={classes("ui-json-editor", className)} aria-label={label}>
      <header className="ui-endpoint-head">
        <strong style={{ fontSize: "var(--ui-font-caption)" }}>{label}</strong>
        <div className="ui-actions">
          <span className="ui-badge" data-tone={parseError ? "danger" : "success"}>
            {parseError ? "格式有误" : "JSON 有效"}
          </span>
          <UiButton size="sm" variant="ghost" onClick={formatJson}>
            格式化
          </UiButton>
        </div>
      </header>
      <textarea
        value={current}
        aria-label={label}
        spellCheck={false}
        onChange={(e) => setText(e.target.value)}
      />
      {parseError ? <small style={{ color: "var(--ui-danger)" }}>{parseError}</small> : null}
    </section>
  );
}

export interface UiSegmentedOption extends UiOption {
  badge?: string | number;
}

export interface UiSegmentedControlProps {
  options: ReadonlyArray<UiSegmentedOption>;
  value?: string | number;
  defaultValue?: string | number;
  onValueChange?: (val: string | number) => void;
  label?: string;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

export function UiSegmentedControl({
  options,
  value,
  defaultValue = "",
  onValueChange,
  label = "分段选择",
  size = "md",
  fullWidth = false,
  disabled = false,
  className,
}: UiSegmentedControlProps) {
  const [internal, setInternal] = useState<string | number>(defaultValue);
  const current = value !== undefined ? value : internal;
  const rootRef = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState({ x: 0, w: 0, ready: false, animated: false });

  const choose = (val: string | number) => {
    if (disabled) return;
    if (value === undefined) setInternal(val);
    onValueChange?.(val);
  };

  const measure = (animate: boolean) => {
    const root = rootRef.current;
    if (!root) return;
    const active = root.querySelector<HTMLElement>('.ui-seg-btn[data-active="true"]');
    if (!active || active.offsetWidth <= 0) {
      setThumb((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    setThumb((prev) => ({
      x: active.offsetLeft,
      w: active.offsetWidth,
      ready: true,
      animated: prev.ready ? animate : false,
    }));
  };

  useLayoutEffect(() => {
    measure(true);
  }, [current, options, size, fullWidth]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measure(false));
    ro.observe(root);
    return () => ro.disconnect();
  }, [current, options]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const enabledIndices = options
      .map((o, i) => (!disabled && !o.disabled ? i : -1))
      .filter((i) => i >= 0);
    if (!enabledIndices.length) return;
    const pos = enabledIndices.indexOf(idx);
    let targetIdx: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      targetIdx = enabledIndices[(pos + 1) % enabledIndices.length];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      targetIdx = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
    } else if (event.key === "Home") {
      event.preventDefault();
      targetIdx = enabledIndices[0];
    } else if (event.key === "End") {
      event.preventDefault();
      targetIdx = enabledIndices[enabledIndices.length - 1];
    }
    if (targetIdx !== undefined) {
      choose(options[targetIdx].value);
      const btns = rootRef.current?.querySelectorAll<HTMLButtonElement>(".ui-seg-btn");
      btns?.[targetIdx]?.focus();
    }
  };

  return (
    <div
      ref={rootRef}
      className={classes("ui-segmented-ctrl", className)}
      role="radiogroup"
      aria-label={label}
      data-size={size}
      data-full-width={fullWidth || undefined}
      data-thumb-ready={thumb.ready || undefined}
    >
      <span
        className="ui-seg-thumb"
        aria-hidden="true"
        data-ready={thumb.ready || undefined}
        data-animated={thumb.animated || undefined}
        style={{
          width: `${thumb.w}px`,
          transform: `translate3d(${thumb.x}px, 0, 0)`,
        }}
      />
      {options.map((opt, idx) => {
        const active = String(current) === String(opt.value);
        return (
          <button
            key={String(opt.value)}
            type="button"
            role="radio"
            className="ui-seg-btn"
            aria-checked={active}
            data-active={active || undefined}
            tabIndex={active ? 0 : -1}
            disabled={disabled || opt.disabled}
            onClick={() => choose(opt.value)}
            onKeyDown={(e) => onKeyDown(e, idx)}
          >
            <span>{opt.label}</span>
            {opt.badge !== undefined ? (
              <span className="ui-seg-badge">{opt.badge}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
