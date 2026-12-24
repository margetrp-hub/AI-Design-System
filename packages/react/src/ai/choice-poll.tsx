"use client";
import {
  useCallback,
  useMemo,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface ChoicePollOption {
  id: string;
  label: string;
  description?: string;
  recommended?: boolean;
  votes?: number;
  disabled?: boolean;
}

export interface UiChoicePollProps {
  title: string;
  description?: string;
  options: ReadonlyArray<ChoicePollOption>;
  multiple?: boolean;
  value?: ReadonlyArray<string>;
  defaultValue?: ReadonlyArray<string>;
  onValueChange?: (next: string[]) => void;
  onSubmit?: (selected: string[]) => void;
  submitted?: boolean;
  showResults?: boolean;
  submitLabel?: string;
  submittedNote?: string;
  busy?: boolean;
  disabled?: boolean;
  footer?: ReactNode;
  className?: string;
}

export function UiChoicePoll({
  title,
  description,
  options,
  multiple = false,
  value,
  defaultValue = [],
  onValueChange,
  onSubmit,
  submitted = false,
  showResults = false,
  submitLabel = "确认选择",
  submittedNote,
  busy = false,
  disabled = false,
  footer,
  className,
}: UiChoicePollProps) {
  const [innerSelected, setInnerSelected] = useState<string[]>(() => [...defaultValue]);
  const selected = value ? [...value] : innerSelected;
  const locked = disabled || busy || submitted;
  const revealResults = showResults || submitted;

  const totalVotes = useMemo(() => {
    const base = options.reduce((sum, opt) => sum + (opt.votes ?? 0), 0);
    if (base > 0) return base;
    return submitted && selected.length > 0 ? selected.length : 0;
  }, [options, selected.length, submitted]);

  const toggleOption = useCallback(
    (id: string) => {
      if (locked) return;
      const next = multiple
        ? selected.includes(id)
          ? selected.filter((item) => item !== id)
          : [...selected, id]
        : [id];
      if (value === undefined) setInnerSelected(next);
      onValueChange?.(next);
    },
    [locked, multiple, onValueChange, selected, value],
  );

  const handleKeyDown = useCallback(
    (ev: ReactKeyboardEvent<HTMLDivElement>) => {
      const enabled = options.filter((o) => !o.disabled);
      if (!enabled.length) return;
      const buttons = Array.from(
        ev.currentTarget.querySelectorAll<HTMLButtonElement>(".ui-choice-poll-option:not(:disabled)"),
      );
      const activeIdx = buttons.indexOf(document.activeElement as HTMLButtonElement);
      let nextIdx = -1;
      if (ev.key === "ArrowDown") nextIdx = (activeIdx + 1) % buttons.length;
      else if (ev.key === "ArrowUp") nextIdx = (activeIdx - 1 + buttons.length) % buttons.length;
      else if (ev.key === "Home") nextIdx = 0;
      else if (ev.key === "End") nextIdx = buttons.length - 1;
      if (nextIdx >= 0) {
        ev.preventDefault();
        buttons[nextIdx]?.focus();
      }
    },
    [options],
  );

  return (
    <article
      className={classes("ui-choice-poll", className)}
      data-multiple={multiple ? "true" : undefined}
      data-submitted={submitted ? "true" : undefined}
      aria-label={title}
    >
      <header className="ui-choice-poll-head">
        <div className="ui-choice-poll-title-row">
          <h4 className="ui-choice-poll-title">{title}</h4>
          <span className="ui-choice-poll-mode">{multiple ? "可多选" : "单选"}</span>
        </div>
        {description ? <p className="ui-choice-poll-desc">{description}</p> : null}
      </header>

      <div
        className="ui-choice-poll-options"
        role={multiple ? "group" : "radiogroup"}
        aria-label={title}
        onKeyDown={handleKeyDown}
      >
        {options.map((opt) => {
          const isSelected = selected.includes(opt.id);
          const count = opt.votes ?? (submitted && isSelected ? 1 : 0);
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          return (
            <button
              key={opt.id}
              type="button"
              role={multiple ? "checkbox" : "radio"}
              aria-checked={isSelected}
              disabled={locked || opt.disabled}
              className="ui-choice-poll-option"
              data-selected={isSelected ? "true" : undefined}
              onClick={() => toggleOption(opt.id)}
            >
              {revealResults ? (
                <span
                  className="ui-choice-poll-bar"
                  aria-hidden="true"
                  style={{ width: `${pct}%` }}
                />
              ) : null}
              <span className="ui-choice-poll-option-content">
                <span className="ui-choice-poll-indicator" aria-hidden="true">
                  {isSelected ? "✓" : ""}
                </span>
                <span className="ui-choice-poll-copy">
                  <span className="ui-choice-poll-label-row">
                    <span className="ui-choice-poll-label">{opt.label}</span>
                    {opt.recommended ? <span className="ui-choice-poll-rec">推荐</span> : null}
                  </span>
                  {opt.description ? <small className="ui-choice-poll-opt-desc">{opt.description}</small> : null}
                </span>
                {revealResults ? (
                  <span className="ui-choice-poll-pct">{pct}%</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      {onSubmit || submittedNote || footer ? (
        <footer className="ui-choice-poll-foot">
          {submitted ? (
            <span className="ui-choice-poll-status">
              {submittedNote || `已确认 ${selected.length} 项选择`}
            </span>
          ) : onSubmit ? (
            <UiButton
              type="button"
              size="sm"
              variant="primary"
              disabled={locked || selected.length === 0}
              onClick={() => onSubmit(selected)}
            >
              {busy ? "提交中…" : submitLabel}
            </UiButton>
          ) : null}
          {footer ? <div className="ui-choice-poll-extra">{footer}</div> : null}
        </footer>
      ) : null}
    </article>
  );
}
