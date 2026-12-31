"use client";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  trackDualSpringIndicator,
  trackFolderTabsIndicator,
} from "@ai-design-system/effects";
import { classes, useUiPortalThemeProps, UiButton } from "../primitives/primitives.js";

const overlayStack: symbol[] = [];
let bodyScrollLockCount = 0;
let savedBodyOverflow = "";

function pushOverlay(id: symbol) {
  const idx = overlayStack.indexOf(id);
  if (idx >= 0) overlayStack.splice(idx, 1);
  overlayStack.push(id);
}

function removeOverlay(id: symbol) {
  const idx = overlayStack.indexOf(id);
  if (idx >= 0) overlayStack.splice(idx, 1);
}

function isTopOverlay(id: symbol) {
  return overlayStack.length === 0 || overlayStack[overlayStack.length - 1] === id;
}

function lockBodyScroll() {
  if (typeof document === "undefined") return () => {};
  if (bodyScrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  bodyScrollLockCount += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    bodyScrollLockCount = Math.max(0, bodyScrollLockCount - 1);
    if (bodyScrollLockCount === 0 && typeof document !== "undefined") {
      document.body.style.overflow = savedBodyOverflow;
    }
  };
}

export interface UiTabItem {
  value: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  content?: ReactNode;
}

export interface UiTabsProps {
  items: ReadonlyArray<UiTabItem>;
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: "line" | "segment" | "folder";
  size?: "sm" | "md";
  block?: boolean | "responsive";
  hidePanels?: boolean;
  activationMode?: "automatic" | "manual";
  elastic?: boolean;
  edgeFade?: boolean;
  fadeSize?: string;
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
  size = "md",
  block = false,
  hidePanels = false,
  activationMode = "automatic",
  elastic = true,
  edgeFade = true,
  fadeSize,
  renderPanel,
  children,
  className,
}: UiTabsProps) {
  const baseId = useId();
  const initial = defaultValue ?? items.find((item) => !item.disabled)?.value ?? items[0]?.value ?? "";
  const [internal, setInternal] = useState(initial);
  const current = value !== undefined ? value : internal;
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!listRef.current) return;
    if (variant === "folder") {
      return trackFolderTabsIndicator(
        listRef.current,
        elastic ? {} : { leadMs: 0, trailMs: 0 },
      );
    }
    if (!elastic) return;
    return trackDualSpringIndicator(listRef.current);
  }, [elastic, variant, items, block, size]);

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
    <div
      className={classes("ui-tabs", className)}
      data-variant={variant}
      data-size={size}
      data-block={block === "responsive" ? "responsive" : block ? "true" : undefined}
    >
      <div
        ref={listRef}
        className={classes("ui-tabs-list", edgeFade && variant !== "folder" && "ui-scroll-x")}
        data-edge-fade={edgeFade && variant !== "folder" ? "true" : undefined}
        style={
          fadeSize
            ? ({ "--ui-tabs-fade-size": fadeSize } as CSSProperties)
            : undefined
        }
        role="tablist"
        aria-label={label}
      >
        {variant === "folder" ? (
          <>
            <span className="ui-tab-folder-active" aria-hidden="true" />
            <span className="ui-tab-folder-flank" data-side="left" aria-hidden="true" />
            <span className="ui-tab-folder-flank" data-side="right" aria-hidden="true" />
          </>
        ) : null}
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
              aria-controls={hidePanels ? undefined : `${baseId}-panel-${item.value}`}
              tabIndex={active ? 0 : -1}
              disabled={item.disabled}
              data-state={active ? "active" : "inactive"}
              className="ui-tab"
              onClick={() => selectTab(item.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {item.label}
              {item.badge !== undefined ? (
                <span className="ui-tab-badge">{item.badge}</span>
              ) : null}
            </button>
          );
        })}
        {elastic && variant !== "folder" ? (
          <span className="ui-tabs-indicator" aria-hidden="true" />
        ) : null}
      </div>
      {!hidePanels
        ? items.map((item) => {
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
          })
        : null}
    </div>
  );
}

export interface UiDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  preventClose?: boolean;
  onCloseRequest?: () => void;
  placement?: "center" | "right" | "bottom";
  returnFocus?: HTMLElement | null;
  headerActions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function UiDialog({
  open,
  onOpenChange,
  title,
  description,
  preventClose = false,
  onCloseRequest,
  placement = "center",
  returnFocus,
  headerActions,
  footer,
  children,
  className,
}: UiDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const portalProps = useUiPortalThemeProps();
  const overlayIdRef = useRef<symbol>(Symbol("ui-dialog"));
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
        const focusable = dialogRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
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
    const overlayId = overlayIdRef.current;
    pushOverlay(overlayId);
    const unlockScroll = lockBodyScroll();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!isTopOverlay(overlayId)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (preventClose) onCloseRequest?.();
        else onOpenChange(false);
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);
        if (!focusables.length) {
          event.preventDefault();
          dialogRef.current.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      removeOverlay(overlayId);
      unlockScroll();
    };
  }, [open, preventClose, onCloseRequest, onOpenChange]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div {...portalProps}>
      <div className="ui-overlay" onClick={requestClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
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
            {description ? (
              <p id={descriptionId} className="ui-dialog-description">
                {description}
              </p>
            ) : null}
          </div>
          <div className="ui-dialog-head-actions">
            {headerActions}
            <UiButton
              type="button"
              variant="ghost"
              aria-label="关闭对话框"
              onClick={requestClose}
            >
              ×
            </UiButton>
          </div>
        </div>
        {children}
        {footer && <div className="ui-dialog-footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export interface DrawerPager {
  current: number;
  total: number;
  prevLabel?: string;
  nextLabel?: string;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export interface UiDrawerProps extends Omit<UiDialogProps, "placement"> {
  side?: "right" | "bottom";
  pager?: DrawerPager;
  onPrev?: () => void;
  onNext?: () => void;
}

export function UiDrawer({
  side = "right",
  pager,
  onPrev,
  onNext,
  headerActions,
  open,
  ...props
}: UiDrawerProps) {
  const canPrev = pager ? (pager.hasPrev ?? pager.current > 1) : false;
  const canNext = pager ? (pager.hasNext ?? pager.current < pager.total) : false;

  useEffect(() => {
    if (!open || !pager || typeof document === "undefined") return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.isComposing) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if ((event.key === "[" || (event.altKey && event.key === "ArrowUp")) && canPrev) {
        event.preventDefault();
        onPrev?.();
      } else if ((event.key === "]" || (event.altKey && event.key === "ArrowDown")) && canNext) {
        event.preventDefault();
        onNext?.();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, pager, canPrev, canNext, onPrev, onNext]);

  const pagerNode = pager ? (
    <div className="ui-drawer-pager" role="group" aria-label="记录切换">
      <UiButton
        type="button"
        size="sm"
        variant="ghost"
        disabled={!canPrev}
        aria-label={pager.prevLabel || "上一条"}
        onClick={onPrev}
      >
        ↑ {pager.prevLabel || "上一条"}
      </UiButton>
      <span className="ui-drawer-pager-pos">
        {pager.current} / {pager.total}
      </span>
      <UiButton
        type="button"
        size="sm"
        variant="ghost"
        disabled={!canNext}
        aria-label={pager.nextLabel || "下一条"}
        onClick={onNext}
      >
        {pager.nextLabel || "下一条"} ↓
      </UiButton>
    </div>
  ) : null;

  return (
    <UiDialog
      {...props}
      open={open}
      placement={side}
      headerActions={
        pagerNode || headerActions ? (
          <>
            {pagerNode}
            {headerActions}
          </>
        ) : undefined
      }
    />
  );
}

export type FloatingSide = "top" | "right" | "bottom" | "left";
export type FloatingAlign = "start" | "center" | "end";

export function computeFloatingStyle(
  anchor: HTMLElement | null,
  side: FloatingSide,
  align: FloatingAlign,
  widthHint = 280,
): CSSProperties {
  const base: CSSProperties = {
    position: "fixed",
    top: 12,
    left: 12,
    zIndex: "calc(var(--ui-overlay-z) + 10)" as unknown as number,
  };
  if (!anchor || typeof window === "undefined") return base;
  const r = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gap = 8;
  let top = r.bottom + gap;
  let left = r.left;
  let tx = "0";
  let ty = "0";

  if (side === "top") {
    top = Math.max(12, r.top - gap);
    ty = "-100%";
  } else if (side === "bottom") {
    top = Math.min(vh - 60, r.bottom + gap);
  } else if (side === "left") {
    left = Math.max(12, r.left - gap);
    top = r.top + r.height / 2;
    tx = "-100%";
    ty = "-50%";
  } else if (side === "right") {
    left = Math.min(vw - widthHint - 12, r.right + gap);
    top = r.top + r.height / 2;
    ty = "-50%";
  }

  if (side === "top" || side === "bottom") {
    if (align === "start") {
      left = Math.max(12, Math.min(vw - widthHint - 12, r.left));
    } else if (align === "end") {
      left = Math.max(widthHint + 12, Math.min(vw - 12, r.right));
      tx = "-100%";
    } else {
      left = Math.max(widthHint / 2 + 12, Math.min(vw - widthHint / 2 - 12, r.left + r.width / 2));
      tx = "-50%";
    }
  }

  return {
    ...base,
    top: Math.round(top),
    left: Math.round(left),
    transform: tx !== "0" || ty !== "0" ? `translate(${tx}, ${ty})` : undefined,
  };
}

export function focusTriggerTarget(anchor: HTMLElement | null) {
  const target = anchor?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? anchor;
  if (target?.isConnected) target.focus();
}

export interface UiTooltipProps {
  text: string;
  side?: FloatingSide;
  delay?: number;
  children: ReactNode;
  className?: string;
}

export function UiTooltip({
  text,
  side = "top",
  delay = 0,
  children,
  className,
}: UiTooltipProps) {
  const tipId = useId();
  const [open, setOpen] = useState(false);
  const [floatingStyle, setFloatingStyle] = useState<CSSProperties>(() =>
    computeFloatingStyle(null, side, "center", 220),
  );
  const anchorRef = useRef<HTMLSpanElement>(null);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const portalProps = useUiPortalThemeProps();

  const updatePos = useCallback(() => {
    setFloatingStyle(computeFloatingStyle(anchorRef.current, side, "center", 220));
  }, [side]);

  const clearTimer = useCallback(() => {
    if (delayTimerRef.current !== null) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
  }, []);

  const showTip = useCallback(() => {
    clearTimer();
    const wait = Number.isFinite(delay) && delay > 0 ? delay : 0;
    if (wait === 0) {
      updatePos();
      setOpen(true);
      return;
    }
    delayTimerRef.current = setTimeout(() => {
      delayTimerRef.current = null;
      updatePos();
      setOpen(true);
    }, wait);
  }, [clearTimer, delay, updatePos]);

  const hideTip = useCallback(() => {
    clearTimer();
    setOpen(false);
  }, [clearTimer]);

  useEffect(() => clearTimer, [clearTimer]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    updatePos();
    let posRaf = 0;
    const schedulePos = () => {
      if (!posRaf) {
        posRaf = requestAnimationFrame(() => {
          posRaf = 0;
          updatePos();
        });
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") hideTip();
    };
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", schedulePos, { passive: true });
    window.addEventListener("scroll", schedulePos, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(posRaf);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", schedulePos);
      window.removeEventListener("scroll", schedulePos, true);
    };
  }, [open, updatePos, hideTip]);

  return (
    <span
      ref={anchorRef}
      style={{ display: "inline-flex" }}
      aria-describedby={open ? tipId : undefined}
      onMouseEnter={showTip}
      onMouseLeave={hideTip}
      onFocus={showTip}
      onBlur={hideTip}
    >
      {children}
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div {...portalProps}>
            <div style={floatingStyle}>
              <div
                id={tipId}
                role="tooltip"
                data-side={side}
                data-state="delayed-open"
                className={classes("ui-tooltip", className)}
              >
                {text}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </span>
  );
}

export interface UiPopoverProps {
  label: string;
  trigger: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: FloatingSide;
  align?: FloatingAlign;
  children?: ReactNode | ((controls: { close: () => void }) => ReactNode);
  className?: string;
}

export function UiPopover({
  label,
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  side = "bottom",
  align = "start",
  children,
  className,
}: UiPopoverProps) {
  const titleId = useId();
  const [internal, setInternal] = useState(defaultOpen);
  const currentOpen = open !== undefined ? open : internal;
  const [floatingStyle, setFloatingStyle] = useState<CSSProperties>(() =>
    computeFloatingStyle(null, side, align, 320),
  );
  const anchorRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const overlayIdRef = useRef<symbol>(Symbol("ui-popover"));
  const portalProps = useUiPortalThemeProps();

  const setOpenState = useCallback(
    (next: boolean, restore = false) => {
      if (open === undefined) setInternal(next);
      onOpenChange?.(next);
      if (!next && restore) focusTriggerTarget(anchorRef.current);
    },
    [open, onOpenChange],
  );

  const updatePos = useCallback(() => {
    setFloatingStyle(computeFloatingStyle(anchorRef.current, side, align, 320));
  }, [side, align]);

  useEffect(() => {
    if (!currentOpen || typeof document === "undefined") return;
    const overlayId = overlayIdRef.current;
    pushOverlay(overlayId);
    updatePos();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!isTopOverlay(overlayId)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation?.();
        setOpenState(false, true);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!isTopOverlay(overlayId)) return;
      const target = event.target as Node | null;
      if (
        target &&
        !anchorRef.current?.contains(target) &&
        !contentRef.current?.contains(target)
      ) {
        setOpenState(false, false);
      }
    };
    let posRaf = 0;
    const schedulePos = () => {
      if (!posRaf) {
        posRaf = requestAnimationFrame(() => {
          posRaf = 0;
          updatePos();
        });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", schedulePos, { passive: true });
    window.addEventListener("scroll", schedulePos, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(posRaf);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", schedulePos);
      window.removeEventListener("scroll", schedulePos, true);
      removeOverlay(overlayId);
    };
  }, [currentOpen, updatePos, setOpenState]);

  return (
    <>
      <span
        ref={anchorRef}
        style={{ display: "inline-flex" }}
        aria-expanded={currentOpen}
        onClick={() => setOpenState(!currentOpen, currentOpen)}
      >
        {trigger}
      </span>
      {currentOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div {...portalProps}>
            <div style={floatingStyle}>
              <div
                ref={contentRef}
                role="dialog"
                aria-labelledby={titleId}
                data-side={side}
                data-state="open"
                className={classes("ui-popover", className)}
              >
                <span id={titleId} className="ui-sr-only">
                  {label}
                </span>
                {typeof children === "function"
                  ? children({ close: () => setOpenState(false, true) })
                  : children}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export interface UiPopconfirmProps {
  title: string;
  description?: string;
  trigger: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "warning" | "danger";
  side?: FloatingSide;
  align?: FloatingAlign;
  loading?: boolean;
  disabled?: boolean;
  closeOnConfirm?: boolean;
  onConfirm?: () => void;
  onCancel?: () => void;
  children?: ReactNode;
  className?: string;
}

export function UiPopconfirm({
  title,
  description,
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  confirmLabel = "确认",
  cancelLabel = "取消",
  tone = "danger",
  side = "top",
  align = "center",
  loading = false,
  disabled = false,
  closeOnConfirm = true,
  onConfirm,
  onCancel,
  children,
  className,
}: UiPopconfirmProps) {
  const titleId = useId();
  const descId = useId();
  const [internal, setInternal] = useState(defaultOpen);
  const currentOpen = open !== undefined ? open : internal;
  const [floatingStyle, setFloatingStyle] = useState<CSSProperties>(() =>
    computeFloatingStyle(null, side, align, 296),
  );
  const anchorRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const overlayIdRef = useRef<symbol>(Symbol("ui-popconfirm"));
  const portalProps = useUiPortalThemeProps();

  const setOpenState = useCallback(
    (next: boolean, restore = false) => {
      if (open === undefined) setInternal(next);
      onOpenChange?.(next);
      if (!next && restore) focusTriggerTarget(anchorRef.current);
    },
    [open, onOpenChange],
  );

  const updatePos = useCallback(() => {
    setFloatingStyle(computeFloatingStyle(anchorRef.current, side, align, 296));
  }, [side, align]);

  useEffect(() => {
    if (!currentOpen || typeof document === "undefined") return;
    const overlayId = overlayIdRef.current;
    pushOverlay(overlayId);
    updatePos();
    const timer = requestAnimationFrame(() => cancelBtnRef.current?.focus());
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!isTopOverlay(overlayId)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation?.();
        onCancel?.();
        setOpenState(false, true);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!isTopOverlay(overlayId)) return;
      const target = event.target as Node | null;
      if (
        target &&
        !anchorRef.current?.contains(target) &&
        !contentRef.current?.contains(target)
      ) {
        setOpenState(false, false);
      }
    };
    let posRaf = 0;
    const schedulePos = () => {
      if (!posRaf) {
        posRaf = requestAnimationFrame(() => {
          posRaf = 0;
          updatePos();
        });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", schedulePos, { passive: true });
    window.addEventListener("scroll", schedulePos, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(timer);
      cancelAnimationFrame(posRaf);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", schedulePos);
      window.removeEventListener("scroll", schedulePos, true);
      removeOverlay(overlayId);
    };
  }, [currentOpen, updatePos, onCancel, setOpenState]);

  return (
    <>
      <span
        ref={anchorRef}
        style={{ display: "inline-flex" }}
        aria-expanded={currentOpen}
        onClick={() => setOpenState(!currentOpen, currentOpen)}
      >
        {trigger}
      </span>
      {currentOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div {...portalProps}>
            <div style={floatingStyle}>
              <div
                ref={contentRef}
                role="alertdialog"
                aria-labelledby={titleId}
                aria-describedby={description ? descId : undefined}
                data-tone={tone}
                data-side={side}
                data-state="open"
                className={classes("ui-popconfirm", className)}
              >
                <div className="ui-popconfirm-head">
                  <span className="ui-popconfirm-icon" aria-hidden="true">
                    {tone === "default" ? "i" : "!"}
                  </span>
                  <div className="ui-popconfirm-copy">
                    <strong id={titleId}>{title}</strong>
                    {description && <p id={descId}>{description}</p>}
                    {children}
                  </div>
                </div>
                <div className="ui-popconfirm-actions">
                  <UiButton
                    ref={cancelBtnRef}
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={loading}
                    onClick={() => {
                      onCancel?.();
                      setOpenState(false, true);
                    }}
                  >
                    {cancelLabel}
                  </UiButton>
                  <UiButton
                    type="button"
                    size="sm"
                    variant={tone === "danger" ? "danger" : "primary"}
                    loading={loading}
                    disabled={disabled}
                    onClick={() => {
                      if (disabled || loading) return;
                      onConfirm?.();
                      if (closeOnConfirm) setOpenState(false, true);
                    }}
                  >
                    {confirmLabel}
                  </UiButton>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
