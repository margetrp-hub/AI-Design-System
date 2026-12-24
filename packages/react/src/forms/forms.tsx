"use client";
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { classes } from "../primitives/primitives.js";

export interface UiOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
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
  htmlFor?: string;
  className?: string;
  children: ReactNode | ((ctx: UiFieldContext) => ReactNode);
}

export function UiField({
  label,
  hint,
  error,
  required,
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
      <label htmlFor={id}>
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
  options: ReadonlyArray<Pick<UiOption, "value" | "label" | "disabled">>;
  hint?: string;
  error?: string;
  placeholder?: string;
  onValueChange?: (value: string) => void;
  onChange?: ComponentPropsWithoutRef<"select">["onChange"];
}

export const UiSelect = forwardRef<HTMLSelectElement, UiSelectProps>(
  function UiSelect(
    {
      label,
      options,
      hint,
      error,
      placeholder,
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
    const describedby = error || hint ? `${selectId}-help` : undefined;
    return (
      <UiField
        label={label}
        hint={hint}
        error={error}
        required={props.required}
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
  description?: string;
  size?: "sm" | "md" | "lg";
  showGlyphs?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
  className?: string;
}

export function UiSwitch({
  label,
  description,
  size = "md",
  showGlyphs = true,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  name,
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
        onChange={(event) => {
          const next = event.target.checked;
          if (checked === undefined) setInternal(next);
          onCheckedChange?.(next);
        }}
      />
      <span className="ui-switch-track" aria-hidden="true">
        {showGlyphs ? (
          <>
            <i className="ui-switch-glyph ui-switch-glyph-on" />
            <i className="ui-switch-glyph ui-switch-glyph-off" />
          </>
        ) : null}
        <span className="ui-switch-knob" />
      </span>
      {description ? (
        <span className="ui-switch-text">
          <span>{label}</span>
          <span className="ui-switch-desc">{description}</span>
        </span>
      ) : (
        <span>{label}</span>
      )}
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
  className,
}: UiNumberInputProps) {
  const [internal, setInternal] = useState<number | undefined>(defaultValue);
  const current = value !== undefined ? value : internal;
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(
    current === undefined ? "" : String(current),
  );
  const [stepDir, setStepDir] = useState<"" | "up" | "down">("");
  const stepTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (stepTimerRef.current) window.clearTimeout(stepTimerRef.current);
    };
  }, []);

  function triggerStepKick(dir: "up" | "down") {
    setStepDir("");
    if (stepTimerRef.current) window.clearTimeout(stepTimerRef.current);
    requestAnimationFrame(() => {
      setStepDir(dir);
      stepTimerRef.current = window.setTimeout(() => setStepDir(""), 240);
    });
  }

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
    if (clamped !== current) {
      triggerStepKick(delta > 0 ? "up" : "down");
    }
    commitNumber(clamped);
    if (focused) setDraft(clamped === undefined ? "" : String(clamped));
  }

  const formatted =
    current === undefined
      ? ""
      : new Intl.NumberFormat(locale, formatOptions).format(current);

  return (
    <UiField label={label} hint={hint} error={error} required={required}>
      {(field) => (
        <div
          className={classes("ui-number-input", className)}
          data-invalid={field.invalid || undefined}
          data-disabled={disabled || undefined}
          data-step-dir={stepDir || undefined}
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
            onClick={() => stepBy(-step)}
          >
            <svg viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
              <path d="M3 7h8" />
            </svg>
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
            onClick={() => stepBy(step)}
          >
            <svg viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
              <path d="M7 3v8M3 7h8" />
            </svg>
          </button>
        </div>
      )}
    </UiField>
  );
}
