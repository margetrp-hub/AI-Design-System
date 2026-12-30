"use client";
import {
  createElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type ElementType,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type ThHTMLAttributes,
} from "react";
import { flushSync } from "react-dom";
import { UiIcon } from "./micro.js";

// Local copy of the primitives `classes` helper (same convention as micro.tsx,
// avoids pulling the primitives module into the motion bundle).
const classes = (...values: (string | undefined | false)[]) =>
  values.filter(Boolean).join(" ");

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/* ------------------------------------------------------------------ */
/* Haptics                                                             */
/* ------------------------------------------------------------------ */

export type HapticLevel =
  | "selection"
  | "light"
  | "medium"
  | "heavy"
  | "success"
  | "warning"
  | "error";

const HAPTIC_PATTERNS: Record<HapticLevel, number | number[]> = {
  selection: 8,
  light: 12,
  medium: 24,
  heavy: 40,
  success: [12, 40, 18],
  warning: [24, 50, 24],
  error: [36, 50, 36, 50, 36],
};

/**
 * Fire a short vibration pattern where the platform supports it
 * (`navigator.vibrate`, mainly Android Chrome). No-op on iOS/desktop and
 * during SSR. Returns whether a pattern was dispatched.
 */
export function haptic(level: HapticLevel = "light"): boolean {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return false;
  }
  if (prefersReducedMotion()) return false;
  try {
    return navigator.vibrate(HAPTIC_PATTERNS[level]);
  } catch {
    return false;
  }
}

export interface UseHapticsResult {
  /** Whether this device exposes the Vibration API. */
  supported: boolean;
  trigger: (level?: HapticLevel) => boolean;
  /** Alias of `trigger`, matching the Vue composable's shape. */
  haptic: (level?: HapticLevel) => boolean;
  selection: () => boolean;
  light: () => boolean;
  medium: () => boolean;
  heavy: () => boolean;
  success: () => boolean;
  warning: () => boolean;
  error: () => boolean;
}

export function useHaptics(): UseHapticsResult {
  const [supported] = useState(
    () =>
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function",
  );
  return useMemo<UseHapticsResult>(
    () => ({
      supported,
      trigger: haptic,
      haptic,
      selection: () => haptic("selection"),
      light: () => haptic("light"),
      medium: () => haptic("medium"),
      heavy: () => haptic("heavy"),
      success: () => haptic("success"),
      warning: () => haptic("warning"),
      error: () => haptic("error"),
    }),
    [supported],
  );
}

/* ------------------------------------------------------------------ */
/* UiSharedElement + startSharedTransition                             */
/* ------------------------------------------------------------------ */

export interface UiSharedElementProps {
  /** view-transition-name shared between the outgoing/incoming elements. */
  name: string;
  as?: ElementType;
  children?: ReactNode;
  className?: string;
}

export function UiSharedElement({
  name,
  as = "div",
  children,
  className,
}: UiSharedElementProps) {
  return createElement(
    as,
    {
      className: classes("ui-shared-element", className),
      "data-shared-name": name,
      style: { viewTransitionName: name } as CSSProperties,
    },
    children,
  );
}

export type SharedTransitionCallback = () => void | Promise<void>;

interface ViewTransitionLike {
  finished: Promise<void>;
  ready: Promise<void>;
  updateCallbackDone: Promise<void>;
  skipTransition: () => void;
}

/**
 * Run a state change inside `document.startViewTransition` so elements
 * wrapped in UiSharedElement morph between layouts. Falls back to running
 * the callback directly when unsupported or reduced motion is preferred.
 * The callback's synchronous part is flushed so React commits the new
 * layout before the browser captures the "after" snapshot.
 */
export function startSharedTransition(
  callback: SharedTransitionCallback,
): ViewTransitionLike | undefined {
  if (typeof document === "undefined" || prefersReducedMotion()) {
    void callback();
    return undefined;
  }
  const doc = document as Document & {
    startViewTransition?: (
      update: () => void | Promise<void>,
    ) => ViewTransitionLike;
  };
  if (typeof doc.startViewTransition !== "function") {
    void callback();
    return undefined;
  }
  return doc.startViewTransition(() => {
    let result: void | Promise<void> = undefined;
    flushSync(() => {
      result = callback();
    });
    return result;
  });
}

/* ------------------------------------------------------------------ */
/* UiPullToRefresh                                                     */
/* ------------------------------------------------------------------ */

export interface UiPullToRefreshProps {
  /** Pull distance (px, after resistance) that triggers onRefresh. */
  threshold?: number;
  disabled?: boolean;
  /** Controlled refreshing state; keeps the indicator pinned while true. */
  refreshing?: boolean;
  onRefresh: () => void | Promise<void>;
  children?: ReactNode;
  className?: string;
  label?: string;
}

export function UiPullToRefresh({
  threshold = 64,
  disabled = false,
  refreshing = false,
  onRefresh,
  children,
  className,
  label = "下拉刷新",
}: UiPullToRefreshProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ pointerId: number; startY: number } | null>(null);
  const movedRef = useRef(false);
  const refreshingRef = useRef(refreshing);
  refreshingRef.current = refreshing;
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [internalRefreshing, setInternalRefreshing] = useState(false);
  const busy = refreshing || internalRefreshing;

  // Pin the indicator open while refreshing, release it afterwards.
  useEffect(() => {
    if (busy) setPull((current) => Math.max(current, threshold));
    else if (!dragRef.current) setPull(0);
  }, [busy, threshold]);

  // While a pull is in progress, stop the browser from taking the gesture
  // over as a native scroll/overscroll (needs a non-passive listener).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onTouchMove = (event: TouchEvent) => {
      if (dragRef.current && movedRef.current) event.preventDefault();
    };
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => root.removeEventListener("touchmove", onTouchMove);
  }, []);

  const finish = useCallback(async () => {
    setInternalRefreshing(true);
    haptic("medium");
    try {
      await onRefresh();
    } catch {
      // Refresh errors belong to the caller; the indicator just releases.
    } finally {
      setInternalRefreshing(false);
      if (!refreshingRef.current) setPull(0);
    }
  }, [onRefresh]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || busy || dragRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const root = rootRef.current;
    if (!root || root.scrollTop > 0) return;
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select")) return;
    dragRef.current = { pointerId: event.pointerId, startY: event.clientY };
    movedRef.current = false;
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dy = event.clientY - drag.startY;
    if (dy <= 0) {
      if (movedRef.current) setPull(0);
      return;
    }
    if (!movedRef.current) {
      movedRef.current = true;
      setDragging(true);
      rootRef.current?.setPointerCapture?.(event.pointerId);
    }
    // 1:1 until the threshold, then elastic resistance past it.
    setPull(
      dy <= threshold
        ? dy
        : Math.min(threshold * 1.8, threshold + (dy - threshold) * 0.35),
    );
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (pull >= threshold && !busy) void finish();
    else if (!busy) setPull(0);
  };

  const state = busy
    ? "refreshing"
    : pull >= threshold
      ? "ready"
      : pull > 0
        ? "pulling"
        : "idle";
  const statusText = busy
    ? "正在刷新"
    : pull >= threshold
      ? "释放刷新"
      : "下拉刷新";

  return (
    <div
      ref={rootRef}
      className={classes("ui-pull-to-refresh", className)}
      data-state={state}
      data-dragging={dragging ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      aria-label={label}
      style={{ "--ui-pull-distance": `${pull}px` } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(event) => {
        // A completed pull should not also click whatever is underneath.
        if (movedRef.current && pull > 8) {
          event.preventDefault();
          event.stopPropagation();
          movedRef.current = false;
        }
      }}
    >
      <div
        className="ui-pull-indicator"
        data-state={state}
        role="status"
        aria-live="polite"
        style={{
          height: pull,
          opacity: pull > 0 || busy ? 1 : 0,
        }}
      >
        <span
          className="ui-pull-indicator-icon"
          aria-hidden="true"
          style={{
            transform: busy
              ? undefined
              : `rotate(${clamp(pull / threshold, 0, 1) * 180}deg)`,
          }}
        >
          <UiIcon name="refresh" size={18} />
        </span>
        <span className="ui-pull-indicator-label">{statusText}</span>
      </div>
      <div className="ui-pull-content">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiSwipeAction                                                       */
/* ------------------------------------------------------------------ */

export interface UiSwipeActionProps {
  actionLabel?: string;
  /** Reveal width (px) of the action button; overswiping past it fires. */
  threshold?: number;
  disabled?: boolean;
  onAction: () => void | Promise<void>;
  children?: ReactNode;
  className?: string;
}

export function UiSwipeAction({
  actionLabel = "删除",
  threshold = 72,
  disabled = false,
  onAction,
  children,
  className,
}: UiSwipeActionProps) {
  const revealWidth = threshold;
  const triggerWidth = threshold * 1.5;
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startOffset: number;
    horizontal: boolean | null;
  } | null>(null);
  const movedRef = useRef(false);
  const open = offset >= revealWidth - 1;

  const close = useCallback(() => setOffset(0), []);

  const fire = useCallback(() => {
    if (disabled) return;
    close();
    haptic("medium");
    void onAction();
  }, [close, disabled, onAction]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || dragRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffset: offset,
      horizontal: null,
    };
    movedRef.current = false;
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (drag.horizontal === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      drag.horizontal = Math.abs(dx) > Math.abs(dy);
      if (!drag.horizontal) {
        dragRef.current = null;
        return;
      }
      setDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    movedRef.current = Math.abs(dx) > 8;
    const raw = drag.startOffset - dx;
    // Resistance beyond the reveal width so overswiping feels elastic.
    const next =
      raw <= revealWidth
        ? Math.max(0, raw)
        : revealWidth + (raw - revealWidth) * 0.4;
    setOffset(next);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (!drag.horizontal) return;
    if (offset >= triggerWidth) fire();
    else if (offset >= revealWidth / 2) setOffset(revealWidth);
    else setOffset(0);
  };

  return (
    <div
      className={classes("ui-swipe-action", className)}
      data-open={open ? "true" : undefined}
      data-dragging={dragging ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      style={{ "--ui-swipe-offset": `${offset}px` } as CSSProperties}
    >
      <button
        type="button"
        className="ui-swipe-action-btn"
        style={{ width: revealWidth }}
        disabled={disabled}
        aria-label={actionLabel}
        tabIndex={disabled ? -1 : 0}
        onFocus={() => {
          // Keyboard users tabbing to the hidden action reveal it first.
          if (!disabled) setOffset(revealWidth);
        }}
        onBlur={() => {
          if (!dragRef.current) close();
        }}
        onClick={fire}
      >
        {actionLabel}
      </button>
      <div
        className="ui-swipe-action-content"
        style={{ touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(event) => {
          if (movedRef.current) {
            event.preventDefault();
            event.stopPropagation();
            movedRef.current = false;
            return;
          }
          // Tapping an open row closes it instead of activating content.
          if (open) {
            event.preventDefault();
            event.stopPropagation();
            close();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && offset > 0) {
            event.preventDefault();
            close();
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiBottomSheet                                                       */
/* ------------------------------------------------------------------ */

export interface UiBottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** Snap heights as viewport fractions, e.g. [0.5, 0.92]. */
  snapPoints?: number[];
  children?: ReactNode;
  className?: string;
  closeLabel?: string;
}

export function UiBottomSheet({
  open,
  onClose,
  title,
  snapPoints = [0.5, 0.92],
  children,
  className,
  closeLabel = "关闭",
}: UiBottomSheetProps) {
  const titleId = useId();
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    startHeight: number;
    moved: boolean;
  } | null>(null);
  const snaps = useMemo(() => {
    const cleaned = [...new Set(snapPoints.map((p) => clamp(p, 0.1, 1)))].sort(
      (a, b) => a - b,
    );
    return cleaned.length > 0 ? cleaned : [0.5, 0.92];
  }, [snapPoints]);
  const [snapIndex, setSnapIndex] = useState(0);
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const suppressHandleClickRef = useRef(false);

  // Reset to the first snap point each time the sheet opens.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setSnapIndex(0);
      setDragHeight(null);
    }
  }

  // Focus the sheet on open, restore focus and scroll lock on close.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheetRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : 800;
  const snap = snaps[clamp(snapIndex, 0, snaps.length - 1)];
  const height =
    dragHeight !== null ? `${dragHeight}px` : `${snap * 100}dvh`;

  const onHandlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startHeight: snap * viewportHeight,
      moved: false,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onHandlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dy) > 4) drag.moved = true;
    setDragHeight(clamp(drag.startHeight - dy, 0, viewportHeight * 0.98));
  };

  const onHandlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;
    dragRef.current = null;
    const finalHeight = dragHeight ?? drag.startHeight;
    setDragHeight(null);
    suppressHandleClickRef.current = drag.moved;
    if (!drag.moved) return; // plain click cycles via onClick below
    // Dragged well below the smallest snap point: dismiss.
    if (finalHeight < snaps[0] * viewportHeight * 0.6) {
      onClose();
      return;
    }
    let nearest = 0;
    let best = Infinity;
    snaps.forEach((point, index) => {
      const distance = Math.abs(point * viewportHeight - finalHeight);
      if (distance < best) {
        best = distance;
        nearest = index;
      }
    });
    setSnapIndex(nearest);
  };

  const cycleSnap = (delta: number) =>
    setSnapIndex((current) => clamp(current + delta, 0, snaps.length - 1));

  // Keep Tab focus inside the sheet while it is modal.
  const onSheetKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const sheet = sheetRef.current;
    if (!sheet) return;
    const focusable = Array.from(
      sheet.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((node) => node.offsetParent !== null || node === document.activeElement);
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="ui-bottom-sheet-backdrop"
      data-open="true"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={sheetRef}
        className={classes("ui-bottom-sheet", className)}
        data-open="true"
        data-dragging={dragHeight !== null ? "true" : undefined}
        data-snap={snap}
        role="dialog"
        aria-modal="true"
        aria-label={title ? undefined : "底部面板"}
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        style={{ height, maxHeight: "98dvh" }}
        onKeyDown={onSheetKeyDown}
      >
        <button
          type="button"
          className="ui-bottom-sheet-handle"
          aria-label="拖拽调整面板高度"
          style={{ touchAction: "none" }}
          onPointerDown={onHandlePointerDown}
          onPointerMove={onHandlePointerMove}
          onPointerUp={onHandlePointerUp}
          onPointerCancel={onHandlePointerUp}
          onClick={() => {
            // Click (no drag) toggles between snap points; the click that
            // trails a drag release is suppressed.
            if (suppressHandleClickRef.current) {
              suppressHandleClickRef.current = false;
              return;
            }
            setSnapIndex((current) => (current + 1) % snaps.length);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp") {
              event.preventDefault();
              cycleSnap(1);
            } else if (event.key === "ArrowDown") {
              event.preventDefault();
              if (snapIndex === 0) onClose();
              else cycleSnap(-1);
            }
          }}
        >
          <span className="ui-bottom-sheet-grip" aria-hidden="true" />
        </button>
        {title ? (
          <div className="ui-bottom-sheet-header">
            <h2 id={titleId} className="ui-bottom-sheet-title">
              {title}
            </h2>
            <button
              type="button"
              className="ui-bottom-sheet-close"
              aria-label={closeLabel}
              onClick={onClose}
            >
              <UiIcon name="x" size={18} />
            </button>
          </div>
        ) : null}
        <div className="ui-bottom-sheet-body">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiDeltaBadge                                                        */
/* ------------------------------------------------------------------ */

export interface UiDeltaBadgeProps {
  /** Current value. Without `previous`/`delta` it is shown as the delta. */
  value: number;
  previous?: number;
  /** Explicit delta; wins over the value/previous computation. */
  delta?: number;
  suffix?: string;
  precision?: number;
  /** Invert tone: down is good (e.g. latency, cost). */
  invert?: boolean;
  className?: string;
}

export function UiDeltaBadge({
  value,
  previous,
  delta,
  suffix = "%",
  precision = 1,
  invert = false,
  className,
}: UiDeltaBadgeProps) {
  const places = clamp(Math.round(precision), 0, 4);
  const computed =
    delta ??
    (previous !== undefined
      ? previous !== 0
        ? ((value - previous) / Math.abs(previous)) * 100
        : value
      : value);
  const rounded = Number(computed.toFixed(places));
  const direction = rounded > 0 ? "up" : rounded < 0 ? "down" : "flat";
  const tone =
    direction === "flat"
      ? "neutral"
      : (direction === "up") !== invert
        ? "good"
        : "bad";
  const sign = rounded > 0 ? "+" : rounded < 0 ? "-" : "";
  const text = `${sign}${Math.abs(rounded).toFixed(places)}${suffix}`;
  const arrow = direction === "up" ? "↑" : direction === "down" ? "↓" : "→";
  const directionLabel =
    direction === "up" ? "上升" : direction === "down" ? "下降" : "持平";

  // Re-trigger the float-up ghost whenever the displayed value changes.
  const [floatKey, setFloatKey] = useState(0);
  const [showFloat, setShowFloat] = useState(false);
  const [prevText, setPrevText] = useState(text);
  if (text !== prevText) {
    setPrevText(text);
    setFloatKey((key) => key + 1);
    setShowFloat(true);
  }

  return (
    <span
      className={classes("ui-delta-badge", className)}
      data-direction={direction}
      data-tone={tone}
      role="status"
      aria-label={`较前期${directionLabel} ${text}`}
    >
      <span className="ui-delta-arrow" aria-hidden="true">
        {arrow}
      </span>
      <span className="ui-delta-value" aria-hidden="true">
        {text}
      </span>
      {showFloat ? (
        <span
          key={floatKey}
          className="ui-delta-float"
          aria-hidden="true"
          onAnimationEnd={() => setShowFloat(false)}
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* UiSearchField                                                       */
/* ------------------------------------------------------------------ */

export interface UiSearchSuggestion {
  id?: string;
  label: string;
  value?: string;
  hint?: string;
}

export interface UiSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Shortcut hint; "⌘K" style values also bind Cmd/Ctrl+key to focus. */
  shortcut?: string;
  suggestions?: ReadonlyArray<string | UiSearchSuggestion>;
  loading?: boolean;
  label?: string;
  onSearch?: (value: string) => void;
  onSelect?: (suggestion: UiSearchSuggestion) => void;
  onClear?: () => void;
  className?: string;
}

export function UiSearchField({
  value,
  onChange,
  placeholder = "搜索…",
  shortcut = "⌘K",
  suggestions,
  loading = false,
  label,
  onSearch,
  onSelect,
  onClear,
  className,
}: UiSearchFieldProps) {
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const normalized = useMemo<UiSearchSuggestion[]>(() => {
    const query = value.trim().toLowerCase();
    return (suggestions ?? [])
      .map((item) =>
        typeof item === "string"
          ? { label: item, value: item, plain: true }
          : { ...item, plain: false },
      )
      // Plain string suggestions filter by the query (Vue parity);
      // object suggestions are assumed pre-filtered by the caller.
      .filter(
        (item) =>
          !item.plain ||
          !query ||
          item.label.toLowerCase().includes(query),
      )
      .map(({ plain: _plain, ...item }) => item);
  }, [suggestions, value]);
  const showDropdown =
    open && focused && suggestions !== undefined && (loading || value.length > 0 || normalized.length > 0);

  // Bind Cmd/Ctrl + the shortcut's final key to focus the field.
  useEffect(() => {
    if (!shortcut) return;
    const key = shortcut.slice(-1).toLowerCase();
    if (!/^[a-z0-9]$/.test(key)) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === key) {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [shortcut]);

  const select = (suggestion: UiSearchSuggestion) => {
    onChange(suggestion.value ?? suggestion.label);
    onSelect?.(suggestion);
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const clear = () => {
    onChange("");
    onClear?.();
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && normalized.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => (current + 1) % normalized.length);
    } else if (event.key === "ArrowUp" && normalized.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex(
        (current) => (current - 1 + normalized.length) % normalized.length,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const active = normalized[activeIndex];
      if (showDropdown && active) select(active);
      else {
        onSearch?.(value);
        setOpen(false);
      }
    } else if (event.key === "Escape") {
      if (showDropdown) {
        event.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
      } else if (value) {
        event.preventDefault();
        clear();
      }
    }
  };

  return (
    <div
      className={classes("ui-search-field", className)}
      data-open={showDropdown ? "true" : undefined}
      data-focused={focused ? "true" : undefined}
      data-loading={loading ? "true" : undefined}
      role="search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setFocused(false);
          setOpen(false);
          setActiveIndex(-1);
        }
      }}
    >
      <span className="ui-search-icon" aria-hidden="true">
        <UiIcon name="search" size={16} />
      </span>
      <input
        ref={inputRef}
        className="ui-search-input"
        type="text"
        role="combobox"
        aria-label={label ?? placeholder}
        aria-expanded={showDropdown}
        aria-controls={listboxId}
        aria-activedescendant={
          showDropdown && activeIndex >= 0
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        aria-autocomplete="list"
        aria-busy={loading || undefined}
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => {
          setFocused(true);
          setOpen(true);
        }}
        onKeyDown={onInputKeyDown}
      />
      {loading ? (
        <span className="ui-search-spinner" role="status" aria-label="加载中" />
      ) : null}
      {value ? (
        <button
          type="button"
          className="ui-search-clear"
          aria-label="清除搜索"
          onClick={clear}
        >
          <UiIcon name="x" size={14} />
        </button>
      ) : shortcut ? (
        <kbd className="ui-search-shortcut" aria-hidden="true">
          {shortcut}
        </kbd>
      ) : null}
      {showDropdown ? (
        <ul
          id={listboxId}
          className="ui-search-suggestions"
          role="listbox"
          aria-label={label ?? "搜索建议"}
        >
          {loading && normalized.length === 0 ? (
            <li className="ui-search-suggestion ui-search-loading" role="option" aria-selected="false" aria-disabled="true">
              加载中…
            </li>
          ) : normalized.length === 0 ? (
            <li className="ui-search-suggestion ui-search-empty" role="option" aria-selected="false" aria-disabled="true">
              无匹配结果
            </li>
          ) : (
            normalized.map((suggestion, index) => (
              <li
                key={suggestion.id ?? `${suggestion.label}-${index}`}
                id={`${listboxId}-option-${index}`}
                className="ui-search-suggestion"
                role="option"
                aria-selected={index === activeIndex}
                data-active={index === activeIndex ? "true" : undefined}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => {
                  // mousedown (not click) so selection wins over input blur.
                  event.preventDefault();
                  select(suggestion);
                }}
              >
                <span className="ui-search-suggestion-label">{suggestion.label}</span>
                {suggestion.hint ? (
                  <span className="ui-search-suggestion-hint">{suggestion.hint}</span>
                ) : null}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiCoachMark                                                         */
/* ------------------------------------------------------------------ */

export interface UiCoachStep {
  title: string;
  body: string;
  /** CSS selector of the element to spotlight; omit to center the card. */
  target?: string;
}

export interface UiCoachMarkProps {
  open: boolean;
  steps: ReadonlyArray<UiCoachStep>;
  /** Controlled step index; omit for internal state. */
  step?: number;
  onStepChange?: (step: number) => void;
  onFinish?: () => void;
  onClose?: () => void;
  className?: string;
}

interface CoachRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function UiCoachMark({
  open,
  steps,
  step,
  onStepChange,
  onFinish,
  onClose,
  className,
}: UiCoachMarkProps) {
  const titleId = useId();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [internalStep, setInternalStep] = useState(0);
  const [rect, setRect] = useState<CoachRect | null>(null);
  const current = clamp(step ?? internalStep, 0, Math.max(0, steps.length - 1));
  const currentStep = steps[current];
  const targetSelector = currentStep?.target;

  // Restart from the first step whenever the tour (re)opens uncontrolled.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open && step === undefined) setInternalStep(0);
  }

  const goTo = useCallback(
    (next: number) => {
      const clamped = clamp(next, 0, Math.max(0, steps.length - 1));
      if (step === undefined) setInternalStep(clamped);
      onStepChange?.(clamped);
    },
    [onStepChange, step, steps.length],
  );

  const finish = useCallback(() => {
    // Parity with Vue: finishing emits finish only; the parent closes.
    onFinish?.();
  }, [onFinish]);

  const next = useCallback(() => {
    if (current >= steps.length - 1) finish();
    else goTo(current + 1);
  }, [current, finish, goTo, steps.length]);

  // Track the spotlight target across layout, scroll and resize.
  useEffect(() => {
    if (!open || !targetSelector) {
      setRect(null);
      return;
    }
    let raf = 0;
    const measure = () => {
      let node: Element | null = null;
      try {
        node = document.querySelector(targetSelector);
      } catch {
        node = null;
      }
      if (!node) {
        setRect(null);
        return;
      }
      const box = node.getBoundingClientRect();
      setRect((prev) =>
        prev &&
        Math.abs(prev.left - box.left) < 0.5 &&
        Math.abs(prev.top - box.top) < 0.5 &&
        Math.abs(prev.width - box.width) < 0.5 &&
        Math.abs(prev.height - box.height) < 0.5
          ? prev
          : {
              left: box.left,
              top: box.top,
              width: box.width,
              height: box.height,
            },
      );
    };
    const scheduleMeasure = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };
    measure();
    window.addEventListener("resize", scheduleMeasure, { passive: true });
    window.addEventListener("scroll", scheduleMeasure, { capture: true, passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure, true);
    };
  }, [open, targetSelector, current]);

  // Focus the card on open; Esc closes, arrows navigate.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    cardRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        next();
      } else if (event.key === "ArrowLeft" && current > 0) {
        event.preventDefault();
        goTo(current - 1);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [current, goTo, next, onClose, open]);

  if (!open || !currentStep) return null;

  const isLast = current >= steps.length - 1;
  // Place the card under the target when there is room, above otherwise.
  const cardStyle: CSSProperties = rect
    ? {
        position: "fixed",
        left: clamp(rect.left, 12, Math.max(12, window.innerWidth - 332)),
        top:
          rect.top + rect.height + 220 < window.innerHeight
            ? rect.top + rect.height + 12
            : undefined,
        bottom:
          rect.top + rect.height + 220 < window.innerHeight
            ? undefined
            : Math.max(12, window.innerHeight - rect.top + 12),
        maxWidth: "min(320px, calc(100vw - 24px))",
      }
    : { maxWidth: "min(320px, calc(100vw - 24px))" };

  return (
    <div
      className="ui-coach-backdrop"
      data-open="true"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      {rect ? (
        <div
          className="ui-coach-highlight"
          aria-hidden="true"
          style={{
            position: "fixed",
            left: rect.left - 6,
            top: rect.top - 6,
            width: rect.width + 12,
            height: rect.height + 12,
            pointerEvents: "none",
          }}
        />
      ) : null}
      <div
        ref={cardRef}
        className={classes("ui-coach-card", className)}
        data-step={current}
        data-placement={rect ? "anchored" : "bottom-center"}
        data-has-target={rect ? "true" : undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={cardStyle}
      >
        <div className="ui-coach-progress" aria-hidden="true">
          {current + 1} / {steps.length}
        </div>
        <h2 id={titleId} className="ui-coach-title">
          {currentStep.title}
        </h2>
        <p className="ui-coach-body">{currentStep.body}</p>
        <div className="ui-coach-dots" role="tablist" aria-label="引导进度">
          {steps.map((item, index) => (
            <button
              key={`${item.title}-${index}`}
              type="button"
              className="ui-coach-dot"
              role="tab"
              data-active={index === current ? "true" : undefined}
              aria-label={`第 ${index + 1} 步：${item.title}`}
              aria-selected={index === current}
              aria-current={index === current ? "step" : undefined}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
        <div className="ui-coach-actions">
          <button
            type="button"
            className="ui-coach-skip"
            onClick={() => onClose?.()}
          >
            跳过
          </button>
          {current > 0 ? (
            <button
              type="button"
              className="ui-coach-prev"
              onClick={() => goTo(current - 1)}
            >
              上一步
            </button>
          ) : null}
          <button type="button" className="ui-coach-next" onClick={next}>
            {isLast ? "完成" : "下一步"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* useTableColumns                                                     */
/* ------------------------------------------------------------------ */

export interface TableColumnState {
  key: string;
  width: number;
}

export interface UseTableColumnsOptions {
  /** Persist order + widths to localStorage under this key. */
  storageKey?: string;
  /** Minimum column width in px (resize + setWidth clamp). */
  minWidth?: number;
  /** Width for columns that do not declare one. */
  defaultWidth?: number;
}

export interface UseTableColumnsResult {
  columns: TableColumnState[];
  order: string[];
  widths: Record<string, number>;
  moveColumn: (from: string | number, to: string | number) => void;
  setWidth: (key: string, width: number) => void;
  reset: () => void;
  headerProps: (
    key: string,
  ) => ThHTMLAttributes<HTMLTableCellElement> & {
    "data-column-key": string;
  };
  resizeHandleProps: (
    key: string,
  ) => HTMLAttributes<HTMLSpanElement> & { "data-column-key": string };
}

function loadStoredColumns(
  storageKey: string | undefined,
  fallback: TableColumnState[],
  minWidth: number,
): TableColumnState[] {
  if (!storageKey || typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;
    const known = new Map(fallback.map((column) => [column.key, column]));
    const restored: TableColumnState[] = [];
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === "object" &&
        "key" in entry &&
        typeof (entry as TableColumnState).key === "string" &&
        known.has((entry as TableColumnState).key) &&
        !restored.some((column) => column.key === (entry as TableColumnState).key)
      ) {
        const stored = entry as TableColumnState;
        restored.push({
          key: stored.key,
          width: clamp(
            typeof stored.width === "number" && Number.isFinite(stored.width)
              ? stored.width
              : (known.get(stored.key)?.width ?? minWidth),
            minWidth,
            4096,
          ),
        });
      }
    }
    // Columns added since the state was stored keep their initial place
    // at the end instead of disappearing.
    for (const column of fallback) {
      if (!restored.some((entry) => entry.key === column.key)) {
        restored.push(column);
      }
    }
    return restored.length > 0 ? restored : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Column order + width state for data tables: drag headers to reorder,
 * drag the resize handle (or focus it and use ←/→) to resize, optionally
 * persisted to localStorage.
 *
 * ```tsx
 * const table = useTableColumns([{ key: "name", width: 200 }, { key: "age" }], {
 *   storageKey: "users-table",
 * });
 * <th {...table.headerProps("name")}>
 *   姓名 <span {...table.resizeHandleProps("name")} />
 * </th>
 * ```
 */
export function useTableColumns(
  initial: ReadonlyArray<{ key: string; width?: number }>,
  options: UseTableColumnsOptions = {},
): UseTableColumnsResult {
  const { storageKey, minWidth = 64, defaultWidth = 160 } = options;
  const initialColumns = useMemo<TableColumnState[]>(
    () =>
      initial.map((column) => ({
        key: column.key,
        width: clamp(column.width ?? defaultWidth, minWidth, 4096),
      })),
    // `initial` is a mount-time definition; later identities are ignored so
    // reset() and persistence have a stable baseline.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [columns, setColumns] = useState<TableColumnState[]>(() =>
    loadStoredColumns(storageKey, initialColumns, minWidth),
  );
  const dragKeyRef = useRef<string | null>(null);
  const [resizingKey, setResizingKey] = useState<string | null>(null);

  useEffect(() => {
    if (!storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(columns));
    } catch {
      // Storage full/blocked: column state simply stops persisting.
    }
  }, [columns, storageKey]);

  const moveColumn = useCallback(
    (from: string | number, to: string | number) => {
      setColumns((current) => {
        const fromIndex =
          typeof from === "number"
            ? from
            : current.findIndex((column) => column.key === from);
        const toIndex =
          typeof to === "number"
            ? to
            : current.findIndex((column) => column.key === to);
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= current.length ||
          toIndex >= current.length ||
          fromIndex === toIndex
        ) {
          return current;
        }
        const next = [...current];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return next;
      });
    },
    [],
  );

  const setWidth = useCallback(
    (key: string, width: number) => {
      if (!Number.isFinite(width)) return;
      const clamped = clamp(Math.round(width), minWidth, 4096);
      setColumns((current) =>
        current.map((column) =>
          column.key === key && column.width !== clamped
            ? { ...column, width: clamped }
            : column,
        ),
      );
    },
    [minWidth],
  );

  const reset = useCallback(() => {
    setColumns(initialColumns);
    if (storageKey) {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore: the save effect will rewrite the reset state anyway.
      }
    }
  }, [initialColumns, storageKey]);

  const headerProps = useCallback<UseTableColumnsResult["headerProps"]>(
    (key) => {
      const column = columns.find((entry) => entry.key === key);
      return {
        "data-column-key": key,
        draggable: true,
        style: column
          ? { width: column.width, minWidth: column.width }
          : undefined,
        onDragStart: (event: ReactDragEvent<HTMLTableCellElement>) => {
          dragKeyRef.current = key;
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", key);
        },
        onDragOver: (event: ReactDragEvent<HTMLTableCellElement>) => {
          if (dragKeyRef.current && dragKeyRef.current !== key) {
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
          }
        },
        onDrop: (event: ReactDragEvent<HTMLTableCellElement>) => {
          event.preventDefault();
          const from = dragKeyRef.current ?? event.dataTransfer.getData("text/plain");
          if (from) moveColumn(from, key);
          dragKeyRef.current = null;
        },
        onDragEnd: () => {
          dragKeyRef.current = null;
        },
      };
    },
    [columns, moveColumn],
  );

  const resizeHandleProps = useCallback<
    UseTableColumnsResult["resizeHandleProps"]
  >(
    (key) => ({
      "data-column-key": key,
      className: "ui-col-resize-handle ui-table-resize-handle",
      "data-resizing": resizingKey === key ? "true" : undefined,
      role: "separator",
      "aria-orientation": "vertical",
      "aria-label": "调整列宽",
      tabIndex: 0,
      style: { touchAction: "none" },
      onPointerDown: (event: ReactPointerEvent<HTMLSpanElement>) => {
        event.preventDefault();
        event.stopPropagation();
        const startX = event.clientX;
        const startWidth =
          columns.find((column) => column.key === key)?.width ?? defaultWidth;
        let raf = 0;
        let pendingX = startX;
        const onMove = (moveEvent: PointerEvent) => {
          pendingX = moveEvent.clientX;
          if (raf) return;
          raf = window.requestAnimationFrame(() => {
            raf = 0;
            setWidth(key, startWidth + (pendingX - startX));
          });
        };
        setResizingKey(key);
        const onUp = () => {
          if (raf) {
            window.cancelAnimationFrame(raf);
            raf = 0;
            setWidth(key, startWidth + (pendingX - startX));
          }
          setResizingKey(null);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      },
      onKeyDown: (event: ReactKeyboardEvent<HTMLSpanElement>) => {
        const step = event.shiftKey ? 32 : 8;
        const current =
          columns.find((column) => column.key === key)?.width ?? defaultWidth;
        if (event.key === "ArrowRight") {
          event.preventDefault();
          setWidth(key, current + step);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          setWidth(key, current - step);
        }
      },
      onDoubleClick: () => {
        const original = initialColumns.find((column) => column.key === key);
        if (original) setWidth(key, original.width);
      },
    }),
    [columns, defaultWidth, initialColumns, resizingKey, setWidth],
  );

  const widths = useMemo<Record<string, number>>(() => {
    const record: Record<string, number> = {};
    for (const column of columns) record[column.key] = column.width;
    return record;
  }, [columns]);

  return {
    columns,
    order: columns.map((column) => column.key),
    widths,
    moveColumn,
    setWidth,
    reset,
    headerProps,
    resizeHandleProps,
  };
}
