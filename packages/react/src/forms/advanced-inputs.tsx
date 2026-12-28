"use client";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ClipboardEvent as ReactClipboardEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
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

interface SegItem {
  key: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
}

/** 分段外壳：无灰底衬、选中白浮起、FLIP 滑动指示器、方向键导航、溢出滚动。 */
function SegmentedShell({
  items,
  currentKey,
  onChoose,
  label,
  size = "md",
  block = false,
  rootClass,
  className,
}: {
  items: SegItem[];
  currentKey: string;
  onChoose: (key: string) => void;
  label: string;
  size?: "sm" | "md";
  block?: boolean | "responsive";
  rootClass: string;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef(new Map<string, HTMLButtonElement>());
  const [indicator, setIndicator] = useState<{
    x: number;
    w: number;
    y: number;
    h: number;
    ready: boolean;
  }>({ x: 0, w: 0, y: 0, h: 0, ready: false });

  const measure = useCallback(() => {
    const btn = btnRefs.current.get(currentKey);
    if (!btn) {
      setIndicator((prev) => ({ ...prev, ready: false }));
      return;
    }
    setIndicator({
      x: btn.offsetLeft,
      w: btn.offsetWidth,
      y: btn.offsetTop,
      h: btn.offsetHeight,
      ready: true,
    });
  }, [currentKey]);

  useEffect(() => {
    measure();
    const host = hostRef.current;
    if (!host || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    return () => observer.disconnect();
  }, [measure, items, size, block]);

  const enabled = items.filter((item) => !item.disabled);
  const tabbableKey =
    enabled.find((item) => item.key === currentKey)?.key ?? enabled[0]?.key;

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    if (!enabled.length) return;
    event.preventDefault();
    const current = enabled.findIndex((item) => item.key === currentKey);
    const next =
      event.key === "Home"
        ? enabled[0]
        : event.key === "End"
          ? enabled[enabled.length - 1]
          : enabled[
              (current + (event.key === "ArrowRight" ? 1 : -1) + enabled.length) %
                enabled.length
            ];
    onChoose(next.key);
    btnRefs.current.get(next.key)?.focus();
    btnRefs.current
      .get(next.key)
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div
      ref={hostRef}
      className={classes(rootClass, className)}
      role="group"
      aria-label={label}
      data-size={size}
      data-block={block === "responsive" ? "responsive" : block ? "true" : undefined}
      data-flip="css"
      data-indicator-ready={indicator.ready || undefined}
      onKeyDown={onKeyDown}
      style={
        {
          "--ui-tab-indicator-x": `${indicator.x}px`,
          "--ui-tab-indicator-w": `${indicator.w}px`,
          "--ui-tab-indicator-y": `${indicator.y}px`,
          "--ui-tab-indicator-h": `${indicator.h}px`,
          "--ui-tab-indicator-opacity": indicator.ready ? "1" : "0",
        } as CSSProperties
      }
    >
      {items.map((item) => (
        <button
          key={item.key}
          ref={(el) => {
            if (el) btnRefs.current.set(item.key, el);
            else btnRefs.current.delete(item.key);
          }}
          type="button"
          className="ui-seg-btn"
          aria-pressed={currentKey === item.key}
          disabled={item.disabled}
          tabIndex={tabbableKey === item.key ? 0 : -1}
          onClick={() => onChoose(item.key)}
        >
          {item.label}
          {item.badge !== undefined ? (
            <span className="ui-tab-badge">{item.badge}</span>
          ) : null}
        </button>
      ))}
      <span className="ui-seg-indicator" aria-hidden="true" />
    </div>
  );
}

export interface ViewOption {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
}

export interface UiViewSwitcherProps {
  views: ReadonlyArray<ViewOption>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label?: string;
  size?: "sm" | "md";
  block?: boolean | "responsive";
  className?: string;
}

export function UiViewSwitcher({
  views,
  value,
  defaultValue = "",
  onValueChange,
  label = "视图切换",
  size = "md",
  block = false,
  className,
}: UiViewSwitcherProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;
  return (
    <SegmentedShell
      rootClass="ui-view-switcher"
      className={className}
      label={label}
      size={size}
      block={block}
      currentKey={current}
      items={views.map((view) => ({
        key: view.id,
        label: view.label,
        badge: view.badge,
        disabled: view.disabled,
      }))}
      onChoose={(id) => {
        if (value === undefined) setInternal(id);
        onValueChange?.(id);
      }}
    />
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

export interface UiSliderProps {
  label: string;
  value?: ReadonlyArray<number>;
  defaultValue?: ReadonlyArray<number>;
  onValueChange?: (value: number[]) => void;
  onCommit?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  name?: string;
  ticks?: boolean | number;
  tickLabels?: boolean;
  showScale?: boolean;
  bubble?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
}

function snapSliderValue(raw: number, min: number, max: number, step: number) {
  const safeStep = step > 0 ? step : 1;
  const snapped = min + Math.round((raw - min) / safeStep) * safeStep;
  const decimals = String(safeStep).includes(".")
    ? String(safeStep).split(".")[1].length
    : 0;
  const fixed = decimals ? Number(snapped.toFixed(decimals)) : snapped;
  return Math.min(max, Math.max(min, fixed));
}

/** 单/双端点滑块：纯白滑块、深渐变填充、刻度吸附、值气泡、键盘步进。 */
export function UiSlider({
  label,
  value,
  defaultValue = [50],
  onValueChange,
  onCommit,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  disabled = false,
  name,
  ticks,
  tickLabels = false,
  showScale = false,
  bubble = true,
  formatValue,
  className,
}: UiSliderProps) {
  const [internal, setInternal] = useState<number[]>([...defaultValue]);
  const values = value !== undefined ? [...value] : internal;
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  const format = (v: number) => (formatValue ? formatValue(v) : `${v}${unit}`);
  const pct = (v: number) => ((v - min) / (max - min || 1)) * 100;

  function commit(next: number[], final = false) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (final) onCommit?.(next);
  }
  function setThumb(index: number, raw: number, final = false) {
    const snapped = snapSliderValue(raw, min, max, step);
    const next = [...values];
    const low = index > 0 ? next[index - 1] : min;
    const high = index < next.length - 1 ? next[index + 1] : max;
    next[index] = Math.min(high, Math.max(low, snapped));
    commit(next, final);
    return next;
  }
  function valueFromPointer(clientX: number) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return min;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return min + ratio * (max - min);
  }
  function nearestThumb(raw: number) {
    let best = 0;
    values.forEach((v, i) => {
      if (Math.abs(v - raw) < Math.abs(values[best] - raw)) best = i;
    });
    return best;
  }
  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || event.button !== 0) return;
    const raw = valueFromPointer(event.clientX);
    const thumbEl = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-thumb-index]",
    );
    const index = thumbEl
      ? Number(thumbEl.dataset.thumbIndex)
      : nearestThumb(raw);
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(index);
    setThumb(index, raw);
    (thumbEl ??
      event.currentTarget.querySelector<HTMLElement>(
        `[data-thumb-index="${index}"]`,
      ))?.focus();
  }
  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragging === null || disabled) return;
    setThumb(dragging, valueFromPointer(event.clientX));
  }
  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragging === null) return;
    const next = setThumb(dragging, valueFromPointer(event.clientX), true);
    void next;
    setDragging(null);
  }
  function onThumbKeyDown(
    event: ReactKeyboardEvent<HTMLSpanElement>,
    index: number,
  ) {
    if (disabled) return;
    const page = Math.max(step * 10, (max - min) / 10);
    const moves: Record<string, number> = {
      ArrowRight: values[index] + step,
      ArrowUp: values[index] + step,
      ArrowLeft: values[index] - step,
      ArrowDown: values[index] - step,
      PageUp: values[index] + page,
      PageDown: values[index] - page,
      Home: min,
      End: max,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    setThumb(index, moves[event.key], true);
  }

  const tickValues = useMemo<number[]>(() => {
    if (!ticks) return [];
    const span = max - min;
    if (!(span > 0)) return [];
    const segments =
      typeof ticks === "number"
        ? Math.max(1, Math.min(40, Math.floor(ticks)))
        : Math.max(1, Math.min(20, step > 0 ? Math.round(span / step) : 10));
    return Array.from({ length: segments + 1 }, (_, i) =>
      Number((min + (span * i) / segments).toFixed(6)),
    );
  }, [ticks, min, max, step]);
  const rangeLeft = values.length > 1 ? pct(Math.min(...values)) : 0;
  const rangeWidth =
    values.length > 1
      ? pct(Math.max(...values)) - rangeLeft
      : pct(values[0] ?? min);

  return (
    <div className={classes("ui-field ui-slider-field", className)}>
      <div className="ui-progress-label">
        <span>{label}</span>
        <output>{values.map(format).join(" – ")}</output>
      </div>
      <div className="ui-slider-wrap">
        <div
          className="ui-slider"
          data-disabled={disabled || undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDragging(null)}
        >
          <div ref={trackRef} className="ui-slider-track">
            <div
              className="ui-slider-range"
              style={{ left: `${rangeLeft}%`, width: `${rangeWidth}%` }}
            />
          </div>
          {values.map((v, i) => (
            <span
              key={i}
              role="slider"
              data-thumb-index={i}
              data-dragging={dragging === i || undefined}
              className="ui-slider-thumb"
              tabIndex={disabled ? -1 : 0}
              aria-label={
                values.length > 2
                  ? `${label} 第${i + 1}个值`
                  : values.length > 1
                    ? `${label} ${i === 0 ? "下限" : "上限"}`
                    : label
              }
              aria-valuemin={min}
              aria-valuemax={max}
              aria-valuenow={v}
              aria-valuetext={format(v)}
              aria-disabled={disabled || undefined}
              style={{
                position: "absolute",
                left: `calc(${pct(v)}% - 11px)`,
              }}
              onKeyDown={(event) => onThumbKeyDown(event, i)}
            >
              {bubble ? (
                <span className="ui-slider-bubble" aria-hidden="true">
                  {format(v)}
                </span>
              ) : null}
            </span>
          ))}
        </div>
        {tickValues.length ? (
          <div className="ui-slider-ticks" aria-hidden="true">
            {tickValues.map((tick) => (
              <span key={tick}>
                <span
                  className="ui-slider-tick"
                  data-active={
                    tick >= Math.min(...values) && tick <= Math.max(...values)
                      ? "true"
                      : undefined
                  }
                  style={{ left: `${pct(tick)}%` }}
                />
                {tickLabels ? (
                  <span
                    className="ui-slider-tick-label"
                    style={{ left: `${pct(tick)}%` }}
                  >
                    {format(tick)}
                  </span>
                ) : null}
              </span>
            ))}
          </div>
        ) : showScale ? (
          <div className="ui-slider-scale" aria-hidden="true">
            <span>{format(min)}</span>
            <span>{format(max)}</span>
          </div>
        ) : null}
        {name
          ? values.map((v, i) => (
              <input key={i} type="hidden" name={name} value={v} />
            ))
          : null}
      </div>
    </div>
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
  disabled?: boolean;
  ticks?: boolean | number;
  bubble?: boolean;
  className?: string;
}

/** 双端区间滑块薄壳；亦可直接用 UiSlider 双端点。 */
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
  disabled = false,
  ticks,
  bubble = true,
  className,
}: UiRangeSliderProps) {
  const [internal, setInternal] = useState<[number, number]>([
    defaultStart,
    defaultEnd,
  ]);
  const curStart = start !== undefined ? start : internal[0];
  const curEnd = end !== undefined ? end : internal[1];
  return (
    <UiSlider
      label={label}
      className={classes("ui-range-slider", className)}
      min={min}
      max={max}
      step={step}
      unit={unit}
      disabled={disabled}
      ticks={ticks}
      bubble={bubble}
      value={[Math.min(curStart, curEnd), Math.max(curStart, curEnd)]}
      onValueChange={(next) => {
        const [nextStart, nextEnd] = [Math.min(next[0], next[1]), Math.max(next[0], next[1])];
        if (start === undefined || end === undefined) {
          setInternal([
            start === undefined ? nextStart : internal[0],
            end === undefined ? nextEnd : internal[1],
          ]);
        }
        onRangeChange?.(nextStart, nextEnd);
      }}
    />
  );
}

export interface UiPinInputProps {
  label: string;
  value?: ReadonlyArray<string>;
  defaultValue?: ReadonlyArray<string>;
  onValueChange?: (value: string[]) => void;
  onComplete?: (value: string) => void;
  length?: number;
  disabled?: boolean;
  mask?: boolean;
  name?: string;
  error?: string;
  hint?: string;
  size?: "sm" | "md" | "lg";
  separatorAfter?: number;
  className?: string;
}

/** OTP 分格验证码：自动前进/退格回退、粘贴整串、完成回调、错误抖动。 */
export function UiPinInput({
  label,
  value,
  defaultValue = [],
  onValueChange,
  onComplete,
  length = 6,
  disabled = false,
  mask = false,
  name,
  error,
  hint,
  size = "md",
  separatorAfter,
  className,
}: UiPinInputProps) {
  const id = useId();
  const count = Math.max(1, Math.min(12, Math.floor(length) || 6));
  const [internal, setInternal] = useState<string[]>([...defaultValue]);
  const digits = value !== undefined ? value : internal;
  const inputRefs = useRef(new Map<number, HTMLInputElement>());
  const [shaking, setShaking] = useState(false);
  const prevErrorRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const prev = prevErrorRef.current;
    prevErrorRef.current = error;
    if (!error || error === prev) return;
    setShaking(true);
    const timer = window.setTimeout(() => setShaking(false), 460);
    return () => window.clearTimeout(timer);
  }, [error]);

  function commit(next: string[]) {
    const padded = Array.from({ length: count }, (_, i) => next[i] ?? "");
    if (value === undefined) setInternal(padded);
    onValueChange?.(padded);
    if (padded.every(Boolean)) onComplete?.(padded.join(""));
  }
  function focusAt(index: number) {
    const target = inputRefs.current.get(
      Math.min(count - 1, Math.max(0, index)),
    );
    target?.focus();
    target?.select();
  }
  function onChange(index: number, raw: string) {
    const digit = raw.replace(/\D/g, "").slice(-1);
    const next = Array.from({ length: count }, (_, i) => digits[i] ?? "");
    next[index] = digit;
    commit(next);
    if (digit && index < count - 1) focusAt(index + 1);
  }
  function onKeyDown(
    event: ReactKeyboardEvent<HTMLInputElement>,
    index: number,
  ) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      const next = Array.from({ length: count }, (_, i) => digits[i] ?? "");
      next[index - 1] = "";
      commit(next);
      focusAt(index - 1);
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight" && index < count - 1) {
      event.preventDefault();
      focusAt(index + 1);
    }
  }
  function onPaste(event: ReactClipboardEvent<HTMLInputElement>, index: number) {
    const text = event.clipboardData?.getData("text") || "";
    const pasted = text.replace(/\D/g, "");
    if (!pasted) return;
    event.preventDefault();
    const next = Array.from({ length: count }, (_, i) => digits[i] ?? "");
    pasted
      .slice(0, count - index)
      .split("")
      .forEach((digit, offset) => {
        next[index + offset] = digit;
      });
    commit(next);
    focusAt(Math.min(count - 1, index + pasted.length));
  }

  return (
    <div className={classes("ui-field", className)}>
      <label htmlFor={`${id}-pin-0`}>{label}</label>
      <div
        className={classes("ui-pin-input", shaking && "ui-shake")}
        data-size={size}
        data-invalid={error ? "true" : undefined}
        data-disabled={disabled || undefined}
      >
        {Array.from({ length: count }, (_, i) => (
          <span key={i} style={{ display: "contents" }}>
            <input
              ref={(el) => {
                if (el) inputRefs.current.set(i, el);
                else inputRefs.current.delete(i);
              }}
              id={`${id}-pin-${i}`}
              className="ui-input ui-pin-digit"
              data-filled={digits[i] ? "true" : undefined}
              type={mask ? "password" : "text"}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digits[i] ?? ""}
              disabled={disabled}
              aria-label={`${label}，第${i + 1}位`}
              aria-invalid={error ? true : undefined}
              aria-describedby={
                error ? `${id}-error` : hint ? `${id}-hint` : undefined
              }
              onChange={(event) => onChange(i, event.target.value)}
              onKeyDown={(event) => onKeyDown(event, i)}
              onPaste={(event) => onPaste(event, i)}
              onFocus={(event) => event.target.select()}
            />
            {separatorAfter === i + 1 && i < count - 1 ? (
              <span className="ui-pin-separator" aria-hidden="true" />
            ) : null}
          </span>
        ))}
        {name ? (
          <input type="hidden" name={name} value={digits.join("")} />
        ) : null}
      </div>
      {error ? (
        <small id={`${id}-error`} className="ui-error" role="alert">
          {error}
        </small>
      ) : hint ? (
        <small id={`${id}-hint`}>{hint}</small>
      ) : null}
    </div>
  );
}

export interface UiSegmentedOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  badge?: string | number;
}

export interface UiSegmentedControlProps {
  options: ReadonlyArray<UiSegmentedOption>;
  value?: string | number;
  defaultValue?: string | number;
  onValueChange?: (val: string | number) => void;
  label?: string;
  size?: "sm" | "md";
  block?: boolean | "responsive";
  disabled?: boolean;
  className?: string;
}

/** 分段控件：无灰底衬、选中白浮起、FLIP 指示器、徽章计数、溢出收纳滚动。 */
export function UiSegmentedControl({
  options,
  value,
  defaultValue = "",
  onValueChange,
  label = "分段选择",
  size = "md",
  block = false,
  disabled = false,
  className,
}: UiSegmentedControlProps) {
  const [internal, setInternal] = useState<string | number>(defaultValue);
  const current = value !== undefined ? value : internal;
  return (
    <SegmentedShell
      rootClass="ui-segmented-ctrl"
      className={className}
      label={label}
      size={size}
      block={block}
      currentKey={String(current)}
      items={options.map((opt) => ({
        key: String(opt.value),
        label: opt.label,
        badge: opt.badge,
        disabled: disabled || opt.disabled,
      }))}
      onChoose={(key) => {
        const matched = options.find((opt) => String(opt.value) === key);
        const next = matched ? matched.value : key;
        if (value === undefined) setInternal(next);
        onValueChange?.(next);
      }}
    />
  );
}
