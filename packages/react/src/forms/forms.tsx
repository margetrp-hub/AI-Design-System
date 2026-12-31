"use client";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { classes, useUiPortalThemeProps } from "../primitives/primitives.js";

export interface UiOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
  badge?: string | number;
}

export interface UiFieldContext {
  id: string;
  describedby?: string;
  invalid: boolean;
}

export interface UiFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  hideLabel?: boolean;
  htmlFor?: string;
  className?: string;
  children: ReactNode | ((ctx: UiFieldContext) => ReactNode);
}

export function UiField({
  label,
  hint,
  error,
  required,
  hideLabel,
  htmlFor,
  className,
  children,
}: UiFieldProps) {
  const generatedId = useId();
  const id = htmlFor ?? generatedId;
  const describedby = error || hint ? `${id}-help` : undefined;
  const invalid = Boolean(error);
  return (
    <div className={classes("ui-field", className)}>
      <label htmlFor={id} className={hideLabel ? "ui-sr-only" : undefined}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {typeof children === "function"
        ? children({ id, describedby, invalid })
        : children}
      {(error || hint) && (
        <small
          key={error ?? "hint"}
          id={describedby}
          className={error ? "ui-error ui-error-enter" : undefined}
        >
          {error || hint}
        </small>
      )}
    </div>
  );
}

export interface UiInputProps extends ComponentPropsWithoutRef<"input"> {
  label?: string;
  hint?: string;
  error?: string;
  onValueChange?: (value: string) => void;
}

export const UiInput = forwardRef<HTMLInputElement, UiInputProps>(
  function UiInput(
    {
      className,
      label,
      hint,
      error,
      id,
      onValueChange,
      onChange,
      onAnimationEnd,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const describedby =
      props["aria-describedby"] ??
      (label && (error || hint) ? `${inputId}-help` : undefined);
    // Shake once when an error appears or changes. The input element itself
    // is never remounted, so focus and selection are preserved.
    const [shaking, setShaking] = useState(false);
    const prevErrorRef = useRef<string | undefined>(undefined);
    useEffect(() => {
      const prev = prevErrorRef.current;
      prevErrorRef.current = error;
      if (!error || error === prev) return;
      setShaking(true);
      const timer = window.setTimeout(() => setShaking(false), 500);
      return () => window.clearTimeout(timer);
    }, [error]);
    const inputEl = (
      <input
        {...props}
        ref={ref}
        id={label ? inputId : id}
        className={classes("ui-input", shaking && "ui-shake", className)}
        onAnimationEnd={(event) => {
          setShaking(false);
          onAnimationEnd?.(event);
        }}
        aria-describedby={describedby}
        aria-invalid={props["aria-invalid"] ?? (error ? true : undefined)}
        onChange={(event) => {
          onChange?.(event);
          onValueChange?.(event.target.value);
        }}
      />
    );
    if (!label) return inputEl;
    return (
      <UiField
        label={label}
        hint={hint}
        error={error}
        required={props.required}
        htmlFor={inputId}
      >
        {inputEl}
      </UiField>
    );
  },
);

export interface UiTextareaProps extends ComponentPropsWithoutRef<"textarea"> {
  label?: string;
  hint?: string;
  error?: string;
  onValueChange?: (value: string) => void;
}

export const UiTextarea = forwardRef<HTMLTextAreaElement, UiTextareaProps>(
  function UiTextarea(
    { className, label, hint, error, id, onValueChange, onChange, ...props },
    ref,
  ) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const describedby =
      props["aria-describedby"] ??
      (label && (error || hint) ? `${textareaId}-help` : undefined);
    const areaEl = (
      <textarea
        {...props}
        ref={ref}
        id={label ? textareaId : id}
        className={classes("ui-input ui-textarea", className)}
        aria-describedby={describedby}
        aria-invalid={props["aria-invalid"] ?? (error ? true : undefined)}
        onChange={(event) => {
          onChange?.(event);
          onValueChange?.(event.target.value);
        }}
      />
    );
    if (!label) return areaEl;
    return (
      <UiField
        label={label}
        hint={hint}
        error={error}
        required={props.required}
        htmlFor={textareaId}
      >
        {areaEl}
      </UiField>
    );
  },
);

export interface UiSelectProps
  extends Omit<ComponentPropsWithoutRef<"select">, "onChange"> {
  label: string;
  options: ReadonlyArray<UiOption>;
  hint?: string;
  error?: string;
  placeholder?: string;
  hideLabel?: boolean;
  portal?: boolean;
  align?: "start" | "end";
  renderOption?: (
    option: UiOption,
    state: { selected: boolean; highlighted: boolean },
  ) => ReactNode;
  renderValue?: (option: UiOption | undefined, value: string) => ReactNode;
  onValueChange?: (value: string) => void;
  onChange?: ComponentPropsWithoutRef<"select">["onChange"];
}

function computeSelectPortalStyle(
  anchor: HTMLElement | null,
  align: "start" | "end",
): CSSProperties {
  if (!anchor || typeof window === "undefined") {
    return { position: "fixed", top: 0, left: 0, zIndex: 1400 };
  }
  const rect = anchor.getBoundingClientRect();
  const margin = 12;
  const width = Math.max(180, Math.round(rect.width));
  const belowSpace = window.innerHeight - rect.bottom - margin;
  const placeAbove = belowSpace < 200 && rect.top > belowSpace;
  const top = placeAbove
    ? Math.max(margin, rect.top - Math.min(280, rect.top - margin) - 6)
    : Math.min(window.innerHeight - 60, rect.bottom + 6);
  const rawLeft = align === "end" ? rect.right - width : rect.left;
  const left = Math.max(margin, Math.min(window.innerWidth - width - margin, rawLeft));
  return {
    position: "fixed",
    top: Math.round(top),
    left: Math.round(left),
    width,
    zIndex: 1400,
  };
}

export const UiSelect = forwardRef<HTMLSelectElement, UiSelectProps>(
  function UiSelect(
    {
      label,
      options,
      hint,
      error,
      placeholder,
      hideLabel,
      portal = false,
      align = "start",
      renderOption,
      renderValue,
      className,
      id,
      onValueChange,
      onChange,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const listId = `${selectId}-listbox`;
    const describedby = error || hint ? `${selectId}-help` : undefined;
    const usePortalMode = Boolean(portal || renderOption || renderValue);
    const controlledValue = props.value !== undefined ? String(props.value) : undefined;
    const initialDefault =
      props.defaultValue !== undefined
        ? String(props.defaultValue)
        : placeholder !== undefined
          ? ""
          : (options[0]?.value ?? "");
    const [internalVal, setInternalVal] = useState<string>(initialDefault);
    const currentValue = controlledValue !== undefined ? controlledValue : internalVal;
    const [open, setOpen] = useState(false);
    const [highlighted, setHighlighted] = useState(-1);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const portalProps = useUiPortalThemeProps();
    const [menuStyle, setMenuStyle] = useState<CSSProperties>(() =>
      computeSelectPortalStyle(null, align),
    );

    const updatePos = useCallback(() => {
      setMenuStyle(computeSelectPortalStyle(triggerRef.current, align));
    }, [align]);

    useEffect(() => {
      if (!usePortalMode || !open || typeof document === "undefined") return;
      updatePos();
      const onPointerDown = (event: PointerEvent) => {
        const target = event.target as Node | null;
        if (
          target &&
          !triggerRef.current?.contains(target) &&
          !menuRef.current?.contains(target)
        ) {
          setOpen(false);
        }
      };
      const onKey = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setOpen(false);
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
      document.addEventListener("keydown", onKey);
      window.addEventListener("resize", schedulePos, { passive: true });
      window.addEventListener("scroll", schedulePos, { capture: true, passive: true });
      return () => {
        cancelAnimationFrame(raf);
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", schedulePos);
        window.removeEventListener("scroll", schedulePos, true);
      };
    }, [usePortalMode, open, updatePos]);

    if (usePortalMode) {
      const selectedOption = options.find((o) => o.value === currentValue);
      const commitOption = (nextVal: string) => {
        if (controlledValue === undefined) setInternalVal(nextVal);
        onValueChange?.(nextVal);
        setOpen(false);
        triggerRef.current?.focus();
      };
      const stepOption = (delta: 1 | -1 | "home" | "end") => {
        const enabled: number[] = [];
        options.forEach((o, idx) => {
          if (!o.disabled) enabled.push(idx);
        });
        if (!enabled.length) return;
        if (delta === "home") {
          setHighlighted(enabled[0]);
          return;
        }
        if (delta === "end") {
          setHighlighted(enabled[enabled.length - 1]);
          return;
        }
        const cur = enabled.indexOf(highlighted);
        const nextPos =
          cur < 0
            ? delta > 0
              ? 0
              : enabled.length - 1
            : (cur + delta + enabled.length) % enabled.length;
        setHighlighted(enabled[nextPos]);
      };
      const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
        if (props.disabled) return;
        if (event.key === "ArrowDown") {
          event.preventDefault();
          if (!open) {
            updatePos();
            setOpen(true);
          }
          stepOption(1);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          if (!open) {
            updatePos();
            setOpen(true);
          }
          stepOption(-1);
        } else if (event.key === "Home" && open) {
          event.preventDefault();
          stepOption("home");
        } else if (event.key === "End" && open) {
          event.preventDefault();
          stepOption("end");
        } else if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!open) {
            updatePos();
            const selIdx = options.findIndex((o) => o.value === currentValue && !o.disabled);
            setHighlighted(selIdx >= 0 ? selIdx : options.findIndex((o) => !o.disabled));
            setOpen(true);
          } else if (highlighted >= 0) {
            const opt = options[highlighted];
            if (opt && !opt.disabled) commitOption(opt.value);
          }
        } else if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
        }
      };

      return (
        <UiField
          label={label}
          hint={hint}
          error={error}
          required={props.required}
          hideLabel={hideLabel}
          htmlFor={selectId}
        >
          {props.name ? (
            <input type="hidden" name={props.name} value={currentValue} />
          ) : null}
          <button
            ref={triggerRef}
            id={selectId}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-describedby={describedby}
            aria-invalid={error ? true : undefined}
            disabled={props.disabled}
            className={classes("ui-input", "ui-combobox-select-trigger", className)}
            onClick={() => {
              if (props.disabled) return;
              if (open) {
                setOpen(false);
              } else {
                updatePos();
                const selIdx = options.findIndex((o) => o.value === currentValue && !o.disabled);
                setHighlighted(selIdx >= 0 ? selIdx : options.findIndex((o) => !o.disabled));
                setOpen(true);
              }
            }}
            onKeyDown={handleTriggerKeyDown}
          >
            <span className="ui-combobox-value">
              {renderValue ? (
                renderValue(selectedOption, currentValue)
              ) : selectedOption ? (
                selectedOption.label
              ) : (
                <span className="ui-combobox-placeholder">
                  {placeholder ?? ""}
                </span>
              )}
            </span>
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m4 6 4 4 4-4" />
            </svg>
          </button>
          {open &&
            typeof document !== "undefined" &&
            createPortal(
              <div {...portalProps}>
                <div style={menuStyle}>
                  <div
                    ref={menuRef}
                    id={listId}
                    role="listbox"
                    aria-label={label}
                    data-state="open"
                    className="ui-menu ui-combobox-menu"
                  >
                    {options.map((option, idx) => {
                      const isSelected = option.value === currentValue;
                      const isHighlighted = highlighted === idx;
                      return (
                        <div
                          key={option.value}
                          role="option"
                          aria-selected={isSelected}
                          aria-disabled={option.disabled || undefined}
                          data-disabled={option.disabled || undefined}
                          data-highlighted={isHighlighted || undefined}
                          className="ui-menu-item"
                          onMouseEnter={() => setHighlighted(idx)}
                          onClick={() => {
                            if (option.disabled) return;
                            commitOption(option.value);
                          }}
                        >
                          {renderOption ? (
                            renderOption(option, {
                              selected: isSelected,
                              highlighted: isHighlighted,
                            })
                          ) : (
                            <>
                              <span>
                                {option.label}
                                {option.description ? (
                                  <small>{option.description}</small>
                                ) : null}
                              </span>
                              {isSelected ? <span aria-hidden="true">✓</span> : null}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>,
              document.body,
            )}
        </UiField>
      );
    }

    return (
      <UiField
        label={label}
        hint={hint}
        error={error}
        required={props.required}
        hideLabel={hideLabel}
        htmlFor={selectId}
      >
        <select
          {...props}
          ref={ref}
          id={selectId}
          className={classes("ui-input", className)}
          aria-describedby={describedby}
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            onChange?.(event);
            onValueChange?.(event.target.value);
          }}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
      </UiField>
    );
  },
);

export type CheckedState = boolean | "indeterminate";

export interface UiCheckboxProps {
  label: string;
  hideLabel?: boolean;
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
  value?: string;
  required?: boolean;
  className?: string;
}

export function UiCheckbox({
  label,
  hideLabel = false,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  name,
  value = "on",
  required = false,
  className,
}: UiCheckboxProps) {
  const id = useId();
  const [internal, setInternal] = useState<CheckedState>(defaultChecked);
  const current = checked !== undefined ? checked : internal;
  const state =
    current === "indeterminate"
      ? "indeterminate"
      : current
        ? "checked"
        : "unchecked";

  function toggle() {
    if (disabled) return;
    const next = current !== true;
    if (checked === undefined) setInternal(next);
    onCheckedChange?.(next);
  }

  return (
    <div className={classes("ui-check-field", className)}>
      <button
        id={id}
        type="button"
        role="checkbox"
        aria-checked={current === "indeterminate" ? "mixed" : Boolean(current)}
        aria-required={required || undefined}
        data-state={state}
        disabled={disabled}
        className="ui-checkbox"
        onClick={toggle}
      >
        <span aria-hidden="true">
          {current === "indeterminate" ? (
            <svg viewBox="0 0 12 12" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 6h7" />
            </svg>
          ) : current ? (
            <svg viewBox="0 0 12 12" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.2 6.2 4.8 8.8 9.8 3.2" />
            </svg>
          ) : null}
        </span>
      </button>
      {name && (
        <input
          type="checkbox"
          name={name}
          value={value}
          checked={current === true}
          disabled={disabled}
          required={required}
          tabIndex={-1}
          aria-hidden="true"
          readOnly
          style={{
            position: "absolute",
            opacity: 0,
            pointerEvents: "none",
            width: 0,
            height: 0,
          }}
        />
      )}
      <label htmlFor={id} className={hideLabel ? "ui-sr-only" : undefined}>
        {label}
      </label>
    </div>
  );
}

export interface UiSwitchProps {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
  size?: "sm" | "md" | "lg";
  showState?: boolean;
  onLabel?: string;
  offLabel?: string;
  hideLabel?: boolean;
  className?: string;
}

export function UiSwitch({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  name,
  size = "md",
  showState = false,
  onLabel = "开",
  offLabel = "关",
  hideLabel = false,
  className,
}: UiSwitchProps) {
  const [internal, setInternal] = useState(defaultChecked);
  const current = checked !== undefined ? checked : internal;
  return (
    <label className={classes("ui-switch", className)} data-size={size}>
      <input
        type="checkbox"
        role="switch"
        name={name}
        checked={current}
        disabled={disabled}
        aria-label={hideLabel ? label : undefined}
        onChange={(event) => {
          const next = event.target.checked;
          if (checked === undefined) setInternal(next);
          onCheckedChange?.(next);
        }}
      />
      <span className="ui-switch-track" aria-hidden="true">
        {showState ? (
          <i className="ui-switch-state" data-on="">
            {onLabel}
          </i>
        ) : null}
        {showState ? (
          <i className="ui-switch-state" data-off="">
            {offLabel}
          </i>
        ) : null}
        <span className="ui-switch-thumb" />
      </span>
      {hideLabel ? null : <span className="ui-switch-label">{label}</span>}
    </label>
  );
}

export interface UiRadioGroupProps {
  label: string;
  options: ReadonlyArray<UiOption>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  variant?: "list" | "cards" | "segment";
  className?: string;
}

export function UiRadioGroup({
  label,
  options,
  value,
  defaultValue = "",
  onValueChange,
  name,
  disabled = false,
  required = false,
  variant = "list",
  className,
}: UiRadioGroupProps) {
  const id = useId();
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const groupName = name || id;

  return (
    <fieldset
      className={classes("ui-fieldset", className)}
      disabled={disabled}
      data-choice={variant}
    >
      <legend>{label}</legend>
      <div className="ui-radio-group">
        {options.map((option, index) => {
          const optId = `${id}-${index}`;
          const optDisabled = disabled || Boolean(option.disabled);
          const selected = current === option.value;
          return (
            <div
              key={option.value}
              className="ui-radio-option"
              data-selected={selected || undefined}
              data-disabled={optDisabled || undefined}
            >
              <input
                id={optId}
                type="radio"
                name={groupName}
                value={option.value}
                checked={selected}
                disabled={optDisabled}
                required={required}
                className="ui-radio"
                onChange={() => {
                  if (value === undefined) setInternal(option.value);
                  onValueChange?.(option.value);
                }}
              />
              <label htmlFor={optId}>
                <span>{option.label}</span>
                {option.description && <small>{option.description}</small>}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

export interface UiSettingsSectionProps {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
}

export function UiSettingsSection({
  title,
  description,
  children,
  className,
}: UiSettingsSectionProps) {
  const id = useId();
  return (
    <section
      className={classes("ui-settings-section", className)}
      aria-labelledby={id}
    >
      <div className="ui-settings-section-heading">
        <h3 id={id}>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      <div className="ui-settings-section-fields">{children}</div>
    </section>
  );
}

export interface UiNumberInputProps {
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number | undefined) => void;
  hint?: string;
  error?: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  locale?: string;
  formatOptions?: Intl.NumberFormatOptions;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function snapAndClampNumber(
  raw: number,
  min?: number,
  max?: number,
  step = 1,
): number | undefined {
  if (!Number.isFinite(raw)) return undefined;
  const safeStep = step > 0 ? step : 1;
  const stepStr = String(safeStep);
  const decimals = stepStr.includes(".") ? stepStr.split(".")[1].length : 0;
  const base = min ?? 0;
  let next = base + Math.round((raw - base) / safeStep) * safeStep;
  if (decimals > 0) next = Number(next.toFixed(decimals));
  if (min !== undefined && next < min) next = min;
  if (max !== undefined && next > max) next = max;
  return next;
}

export function UiNumberInput({
  label,
  value,
  defaultValue,
  onValueChange,
  hint,
  error,
  min,
  max,
  step = 1,
  unit,
  locale = "zh-CN",
  formatOptions,
  name,
  disabled = false,
  readOnly = false,
  required = false,
  size = "md",
  className,
}: UiNumberInputProps) {
  const [internal, setInternal] = useState<number | undefined>(defaultValue);
  const current = value !== undefined ? value : internal;
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(
    current === undefined ? "" : String(current),
  );

  function commitNumber(next: number | undefined) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  function commitDraft(text: string) {
    const cleaned = text.trim().replace(/,/g, "");
    if (!cleaned) {
      commitNumber(undefined);
      return;
    }
    const parsed = Number(cleaned);
    if (!Number.isFinite(parsed)) {
      setDraft(current === undefined ? "" : String(current));
      return;
    }
    const clamped = snapAndClampNumber(parsed, min, max, step);
    commitNumber(clamped);
    setDraft(clamped === undefined ? "" : String(clamped));
  }

  function stepBy(delta: number) {
    if (disabled || readOnly) return;
    const origin = current ?? min ?? 0;
    const clamped = snapAndClampNumber(origin + delta, min, max, step);
    commitNumber(clamped);
    if (focused) setDraft(clamped === undefined ? "" : String(clamped));
  }

  const formatted =
    current === undefined
      ? ""
      : new Intl.NumberFormat(locale, formatOptions).format(current);

  const [roll, setRoll] = useState<"up" | "down" | undefined>(undefined);
  const prevValueRef = useRef<number | undefined>(current);
  const rollTimerRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    const prev = prevValueRef.current;
    prevValueRef.current = current;
    if (current === undefined || prev === undefined || current === prev) return;
    setRoll(current > prev ? "up" : "down");
    window.clearTimeout(rollTimerRef.current);
    rollTimerRef.current = window.setTimeout(() => setRoll(undefined), 420);
  }, [current]);

  // 长按连发：按下先走一步，380ms 后以 70ms 间隔连发，松开/离开即停。
  const holdTimersRef = useRef<{ delay?: number; repeat?: number }>({});
  const stepByRef = useRef(stepBy);
  stepByRef.current = stepBy;
  function stopHold() {
    window.clearTimeout(holdTimersRef.current.delay);
    window.clearInterval(holdTimersRef.current.repeat);
    holdTimersRef.current = {};
  }
  useEffect(() => stopHold, []);
  function holdProps(delta: number) {
    return {
      onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0) return;
        stepBy(delta);
        stopHold();
        holdTimersRef.current.delay = window.setTimeout(() => {
          holdTimersRef.current.repeat = window.setInterval(
            () => stepByRef.current(delta),
            70,
          );
        }, 380);
      },
      onPointerUp: stopHold,
      onPointerLeave: stopHold,
      onPointerCancel: stopHold,
      onClick: (event: ReactMouseEvent<HTMLButtonElement>) => {
        // 指针路径已在 pointerdown 步进；仅键盘触发（detail=0）走 click。
        if (event.detail === 0) stepBy(delta);
      },
    };
  }

  return (
    <UiField label={label} hint={hint} error={error} required={required}>
      {(field) => (
        <div
          className={classes("ui-number-input", className)}
          data-size={size}
          data-roll={roll}
          data-invalid={field.invalid || undefined}
          data-disabled={disabled || undefined}
        >
          <button
            type="button"
            className="ui-number-step"
            aria-label={`减少${label}`}
            disabled={
              disabled ||
              readOnly ||
              (min !== undefined && current !== undefined && current <= min)
            }
            {...holdProps(-step)}
          >
            −
          </button>
          <input
            id={field.id}
            name={name}
            type="text"
            inputMode="decimal"
            role="spinbutton"
            className="ui-number-value"
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            aria-invalid={field.invalid || undefined}
            aria-required={required || undefined}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={current}
            aria-valuetext={
              current === undefined
                ? undefined
                : unit
                  ? `${formatted} ${unit}`
                  : formatted
            }
            aria-describedby={
              [field.describedby, unit ? `${field.id}-unit` : undefined]
                .filter(Boolean)
                .join(" ") || undefined
            }
            value={focused ? draft : formatted}
            onFocus={() => {
              setFocused(true);
              setDraft(current === undefined ? "" : String(current));
            }}
            onChange={(event) => {
              setDraft(event.target.value);
            }}
            onBlur={() => {
              setFocused(false);
              if (!readOnly) commitDraft(draft);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowUp") {
                event.preventDefault();
                stepBy(step);
              } else if (event.key === "ArrowDown") {
                event.preventDefault();
                stepBy(-step);
              } else if (event.key === "PageUp") {
                event.preventDefault();
                stepBy(step * 10);
              } else if (event.key === "PageDown") {
                event.preventDefault();
                stepBy(-step * 10);
              } else if (event.key === "Home" && min !== undefined) {
                event.preventDefault();
                if (!disabled && !readOnly) {
                  const clamped = snapAndClampNumber(min, min, max, step);
                  commitNumber(clamped);
                  if (focused)
                    setDraft(clamped === undefined ? "" : String(clamped));
                }
              } else if (event.key === "End" && max !== undefined) {
                event.preventDefault();
                if (!disabled && !readOnly) {
                  const clamped = snapAndClampNumber(max, min, max, step);
                  commitNumber(clamped);
                  if (focused)
                    setDraft(clamped === undefined ? "" : String(clamped));
                }
              } else if (event.key === "Enter" && !readOnly) {
                event.preventDefault();
                commitDraft(draft);
              }
            }}
          />
          {unit && (
            <span id={`${field.id}-unit`} className="ui-number-unit">
              {unit}
            </span>
          )}
          <button
            type="button"
            className="ui-number-step"
            aria-label={`增加${label}`}
            disabled={
              disabled ||
              readOnly ||
              (max !== undefined && current !== undefined && current >= max)
            }
            {...holdProps(step)}
          >
            +
          </button>
        </div>
      )}
    </UiField>
  );
}
