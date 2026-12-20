"use client";
import { useMemo, useState } from "react";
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
  defaultStart = 0,
  defaultEnd = 100,
  onRangeChange,
  className,
}: UiRangeSliderProps) {
  const [intStart, setIntStart] = useState(defaultStart);
  const [intEnd, setIntEnd] = useState(defaultEnd);
  const curStart = start !== undefined ? start : intStart;
  const curEnd = end !== undefined ? end : intEnd;

  return (
    <section className={classes("ui-range-slider", className)} aria-label={label}>
      <div className="ui-endpoint-head">
        <strong style={{ fontSize: "var(--ui-font-caption)" }}>{label}</strong>
        <span style={{ fontFamily: "var(--ui-font-mono)", fontSize: 12 }}>
          {curStart}
          {unit} ~ {curEnd}
          {unit}
        </span>
      </div>
      <div className="ui-range-inputs">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={curStart}
          aria-label={`${label} 最小值`}
          onChange={(e) => {
            const nextStart = Math.min(Number(e.target.value), curEnd);
            if (start === undefined) setIntStart(nextStart);
            onRangeChange?.(nextStart, curEnd);
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={curEnd}
          aria-label={`${label} 最大值`}
          onChange={(e) => {
            const nextEnd = Math.max(Number(e.target.value), curStart);
            if (end === undefined) setIntEnd(nextEnd);
            onRangeChange?.(curStart, nextEnd);
          }}
        />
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

export interface UiSegmentedControlProps {
  options: ReadonlyArray<UiOption>;
  value?: string | number;
  defaultValue?: string | number;
  onValueChange?: (val: string | number) => void;
  label?: string;
  className?: string;
}

export function UiSegmentedControl({
  options,
  value,
  defaultValue = "",
  onValueChange,
  label = "分段选择",
  className,
}: UiSegmentedControlProps) {
  const [internal, setInternal] = useState<string | number>(defaultValue);
  const current = value !== undefined ? value : internal;

  const choose = (val: string | number) => {
    if (value === undefined) setInternal(val);
    onValueChange?.(val);
  };

  return (
    <div className={classes("ui-segmented-ctrl", className)} role="group" aria-label={label}>
      {options.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          className="ui-seg-btn"
          aria-pressed={current === opt.value}
          onClick={() => choose(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
