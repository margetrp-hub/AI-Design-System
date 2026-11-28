"use client";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { classes, useUiThemeAttributes, UiButton } from "./primitives.js";

export interface UiTabItem {
  value: string;
  label: string;
  disabled?: boolean;
  content?: ReactNode;
}

export interface UiTabsProps {
  items: ReadonlyArray<UiTabItem>;
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: "line" | "segment";
  activationMode?: "automatic" | "manual";
  renderPanel?: (value: string) => ReactNode;
  children?: ReactNode;
  className?: string;
}

export function UiTabs({
  items,
  label,
  value,
  defaultValue,
  onValueChange,
  variant = "line",
  activationMode = "automatic",
  renderPanel,
  children,
  className,
}: UiTabsProps) {
  const baseId = useId();
  const initial = defaultValue ?? items.find((item) => !item.disabled)?.value ?? items[0]?.value ?? "";
  const [internal, setInternal] = useState(initial);
  const current = value !== undefined ? value : internal;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function selectTab(nextValue: string) {
    if (value === undefined) setInternal(nextValue);
    onValueChange?.(nextValue);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const enabled = items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => !item.disabled);
    if (!enabled.length) return;
    const pos = enabled.findIndex(({ idx }) => idx === index);
    let targetPos = -1;
    if (event.key === "ArrowRight") targetPos = (pos + 1) % enabled.length;
    else if (event.key === "ArrowLeft")
      targetPos = (pos - 1 + enabled.length) % enabled.length;
    else if (event.key === "Home") targetPos = 0;
    else if (event.key === "End") targetPos = enabled.length - 1;
    if (targetPos < 0) return;
    event.preventDefault();
    const target = enabled[targetPos];
    tabRefs.current[target.idx]?.focus();
    if (activationMode === "automatic") selectTab(target.item.value);
  }

  return (
    <div className={classes("ui-tabs", className)} data-variant={variant}>
      <div className="ui-tabs-list" role="tablist" aria-label={label}>
        {items.map((item, index) => {
          const active = current === item.value;
          return (
            <button
              key={item.value}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`${baseId}-tab-${item.value}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`${baseId}-panel-${item.value}`}
              tabIndex={active ? 0 : -1}
              disabled={item.disabled}
              data-state={active ? "active" : "inactive"}
              className="ui-tab"
              onClick={() => selectTab(item.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map((item) => {
        const active = current === item.value;
        const body = renderPanel
          ? renderPanel(item.value)
          : (item.content ?? (active ? children : null));
        return (
          <div
            key={item.value}
            id={`${baseId}-panel-${item.value}`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${item.value}`}
            hidden={!active}
            tabIndex={0}
            data-state={active ? "active" : "inactive"}
            className="ui-tab-content"
          >
            {active ? body : null}
          </div>
        );
      })}
    </div>
  );
}

export interface UiDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  preventClose?: boolean;
  onCloseRequest?: () => void;
  placement?: "center" | "right" | "bottom";
  returnFocus?: HTMLElement | null;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function UiDialog({
  open,
  onOpenChange,
  title,
  description,
  preventClose = false,
  onCloseRequest,
  placement = "center",
  returnFocus,
  footer,
  children,
  className,
}: UiDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const themeAttrs = useUiThemeAttributes();
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);

  function requestClose() {
    if (preventClose) {
      onCloseRequest?.();
      return;
    }
    onOpenChange(false);
  }

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (open && !wasOpen.current) {
      openerRef.current = document.activeElement as HTMLElement | null;
      wasOpen.current = true;
      const timer = requestAnimationFrame(() => {
        const focusable = dialogRef.current?.querySelector<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        (focusable ?? dialogRef.current)?.focus();
      });
      return () => cancelAnimationFrame(timer);
    }
    if (!open && wasOpen.current) {
      wasOpen.current = false;
      const target = returnFocus ?? openerRef.current;
      if (target?.isConnected) target.focus();
    }
  }, [open, returnFocus]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (preventClose) onCloseRequest?.();
        else onOpenChange(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, preventClose, onCloseRequest, onOpenChange]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="ui-theme ui-portal" {...themeAttrs}>
      <div className="ui-overlay" onClick={requestClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        data-placement={placement}
        data-state="open"
        className={classes("ui-dialog", className)}
      >
        <div className="ui-dialog-heading">
          <div>
            <h2 id={titleId} className="ui-dialog-title">
              {title}
            </h2>
            <p id={descriptionId} className="ui-dialog-description">
              {description}
            </p>
          </div>
          <UiButton
            type="button"
            variant="ghost"
            aria-label="关闭对话框"
            onClick={requestClose}
          >
            ×
          </UiButton>
        </div>
        {children}
        {footer && <div className="ui-dialog-footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export interface UiDrawerProps extends Omit<UiDialogProps, "placement"> {
  side?: "right" | "bottom";
}

export function UiDrawer({ side = "right", ...props }: UiDrawerProps) {
  return <UiDialog {...props} placement={side} />;
}
