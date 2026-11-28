"use client";
import {
  forwardRef,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { classes } from "./primitives.js";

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
        <small id={describedby} className={error ? "ui-error" : undefined}>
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
    { className, label, hint, error, id, onValueChange, onChange, ...props },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const describedby =
      props["aria-describedby"] ??
      (label && (error || hint) ? `${inputId}-help` : undefined);
    const inputEl = (
      <input
        {...props}
        ref={ref}
        id={label ? inputId : id}
        className={classes("ui-input", className)}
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
          {current === "indeterminate" ? "−" : current ? "✓" : null}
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
  className?: string;
}

export function UiSwitch({
  label,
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
    <label className={classes("ui-switch", className)}>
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
        <span />
      </span>
      <span>{label}</span>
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
