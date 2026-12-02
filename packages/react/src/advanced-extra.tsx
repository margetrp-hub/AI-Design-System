"use client";
import { useState } from "react";
import { classes, UiButton } from "./primitives.js";

export interface UiRatingInputProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (val: number) => void;
  max?: number;
  label?: string;
  className?: string;
}

export function UiRatingInput({
  value,
  defaultValue = 0,
  onValueChange,
  max = 5,
  label = "评分选择",
  className,
}: UiRatingInputProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const choose = (val: number) => {
    const next = Math.min(max, Math.max(1, val));
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <div
      className={classes("ui-rating-input", className)}
      role="radiogroup"
      aria-label={label}
    >
      {Array.from({ length: max }, (_, idx) => {
        const starVal = idx + 1;
        return (
          <button
            key={starVal}
            type="button"
            role="radio"
            className="ui-rating-star"
            data-active={starVal <= current ? "true" : "false"}
            aria-checked={current === starVal}
            aria-label={`${starVal} 星`}
            onClick={() => choose(starVal)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                e.preventDefault();
                choose((current || 1) + 1);
              } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                e.preventDefault();
                choose((current || 1) - 1);
              }
            }}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}

export interface UiInlineEditableTextProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  label?: string;
  className?: string;
}

export function UiInlineEditableText({
  value,
  defaultValue = "",
  onValueChange,
  label = "行内编辑",
  className,
}: UiInlineEditableTextProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const startEdit = () => {
    setDraft(current);
    setEditing(true);
  };

  const saveEdit = () => {
    const next = draft.trim() || current;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    setEditing(false);
  };

  return (
    <div className={classes("ui-inline-edit", className)} aria-label={label}>
      {editing ? (
        <>
          <input
            type="text"
            className="ui-input"
            value={draft}
            aria-label={label}
            onChange={(e) => setDraft(e.target.value)}
          />
          <UiButton size="sm" variant="primary" onClick={saveEdit}>
            保存
          </UiButton>
          <UiButton size="sm" variant="ghost" onClick={() => setEditing(false)}>
            取消
          </UiButton>
        </>
      ) : (
        <>
          <span>{current}</span>
          <UiButton size="sm" variant="ghost" onClick={startEdit}>
            编辑
          </UiButton>
        </>
      )}
    </div>
  );
}

export interface UiShortcutKeyProps {
  keys: ReadonlyArray<string>;
  className?: string;
}

export function UiShortcutKey({ keys, className }: UiShortcutKeyProps) {
  return (
    <span className={classes("ui-actions", className)} style={{ gap: 4 }}>
      {keys.map((k, idx) => (
        <kbd key={k + idx} className="ui-kbd">
          {k}
        </kbd>
      ))}
    </span>
  );
}

export interface UiHoverDetailCardProps {
  triggerLabel: string;
  title: string;
  description: string;
  meta?: string;
  className?: string;
}

export function UiHoverDetailCard({
  triggerLabel,
  title,
  description,
  meta,
  className,
}: UiHoverDetailCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={classes("ui-hover-card-wrap", className)}>
      <UiButton
        size="sm"
        variant="ghost"
        aria-expanded={open}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
      >
        {triggerLabel}
      </UiButton>
      {open ? (
        <aside className="ui-hover-card-pop" role="region" aria-label={title}>
          <strong style={{ fontSize: "var(--ui-font-caption)" }}>{title}</strong>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--ui-muted)" }}>
            {description}
          </p>
          {meta ? (
            <small style={{ display: "block", marginTop: 6, color: "var(--ui-muted)" }}>
              {meta}
            </small>
          ) : null}
        </aside>
      ) : null}
    </div>
  );
}
