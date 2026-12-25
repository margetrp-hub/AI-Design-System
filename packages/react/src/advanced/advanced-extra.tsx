"use client";
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import {
  createHoverIntent,
  type HoverIntentController,
} from "@ai-design-system/effects";
import { classes, UiButton } from "../primitives/primitives.js";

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
  label?: string;
  className?: string;
}

export function UiShortcutKey({ keys, label, className }: UiShortcutKeyProps) {
  return (
    <span className={classes("ui-actions", className)} style={{ gap: "var(--ui-space-1)" }} aria-label={label}>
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
  openDelay?: number;
  closeDelay?: number;
  className?: string;
}

export function UiHoverDetailCard({
  triggerLabel,
  title,
  description,
  meta,
  openDelay = 140,
  closeDelay = 180,
  className,
}: UiHoverDetailCardProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const controllerRef = useRef<HoverIntentController | null>(null);

  useEffect(() => {
    const ctrl = createHoverIntent({
      openDelay,
      closeDelay,
      getTargetRect: () => cardRef.current?.getBoundingClientRect() ?? null,
      onOpenChange: setOpen,
    });
    controllerRef.current = ctrl;
    const onDocDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        ctrl.closeNow();
      }
    };
    document.addEventListener("pointerdown", onDocDown, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onDocDown);
      ctrl.destroy();
      controllerRef.current = null;
    };
  }, [openDelay, closeDelay]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      controllerRef.current?.closeNow();
      wrapRef.current?.querySelector<HTMLElement>("button")?.focus();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && wrapRef.current?.contains(next)) return;
    if (open) controllerRef.current?.closeNow();
  };

  return (
    <div
      ref={wrapRef}
      className={classes("ui-hover-card-wrap", className)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <UiButton
        size="sm"
        variant="ghost"
        aria-expanded={open}
        onPointerEnter={() => controllerRef.current?.onEnterTrigger()}
        onPointerLeave={(e) => controllerRef.current?.onLeaveTrigger(e.nativeEvent)}
        onFocus={() => controllerRef.current?.openNow()}
        onClick={() =>
          open
            ? controllerRef.current?.closeNow()
            : controllerRef.current?.openNow()
        }
      >
        {triggerLabel}
      </UiButton>
      {open ? (
        <aside
          ref={cardRef}
          className="ui-hover-card-pop"
          role="region"
          aria-label={title}
          onPointerEnter={() => controllerRef.current?.onEnterContent()}
          onPointerLeave={() => controllerRef.current?.onLeaveContent()}
        >
          <strong style={{ fontSize: "var(--ui-font-caption)" }}>{title}</strong>
          <p style={{ margin: "var(--ui-space-1) 0 0", fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
            {description}
          </p>
          {meta ? (
            <small style={{ display: "block", marginTop: "var(--ui-space-15)", color: "var(--ui-muted)" }}>
              {meta}
            </small>
          ) : null}
        </aside>
      ) : null}
    </div>
  );
}
