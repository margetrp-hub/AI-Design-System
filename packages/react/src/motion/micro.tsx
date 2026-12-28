"use client";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

// Local copy of the primitives `classes` helper: primitives.tsx consumes
// UiSuccessCheck (UiButton success state), so importing from it here would
// create a module cycle.
const classes = (...values: (string | undefined | false)[]) =>
  values.filter(Boolean).join(" ");

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/* ------------------------------------------------------------------ */
/* UiSuccessCheck                                                      */
/* ------------------------------------------------------------------ */

export interface UiSuccessCheckProps {
  size?: number;
  /** Accessible label. Pass "" to render decoratively (aria-hidden). */
  label?: string;
  tone?: "success" | "accent" | "info" | "neutral";
  className?: string;
}

export function UiSuccessCheck({
  size = 48,
  label,
  tone = "success",
  className,
}: UiSuccessCheckProps) {
  const decorative = label === "";
  return (
    <span
      className={classes("ui-success-check", className)}
      data-tone={tone}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : (label ?? "成功")}
      aria-hidden={decorative || undefined}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 52 52"
        width={size}
        height={size}
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle
          className="ui-success-check-ring"
          cx="26"
          cy="26"
          r="24"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={1}
        />
        <path
          className="ui-success-check-mark"
          d="M15 27.5 L23 35.5 L38 18.5"
          stroke="currentColor"
          strokeWidth="3"
          pathLength={1}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* UiFlipGroup                                                         */
/* ------------------------------------------------------------------ */

export interface UiFlipItem {
  id: string;
  label?: string;
}

export interface UiFlipGroupProps<T extends UiFlipItem = UiFlipItem> {
  items: ReadonlyArray<T>;
  renderItem?: (item: T, index: number) => ReactNode;
  className?: string;
}

export function UiFlipGroup<T extends UiFlipItem = UiFlipItem>({
  items,
  renderItem,
  className,
}: UiFlipGroupProps<T>) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const prevRectsRef = useRef<Map<string, { left: number; top: number }> | null>(
    null,
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>("[data-flip-id]"),
    );
    // Clear any in-flight invert so measurements reflect the new layout.
    for (const node of nodes) {
      node.style.transition = "none";
      node.style.transform = "";
    }
    const nextRects = new Map<string, { left: number; top: number }>();
    for (const node of nodes) {
      const id = node.dataset.flipId;
      if (id) nextRects.set(id, { left: node.offsetLeft, top: node.offsetTop });
    }

    const prevRects = prevRectsRef.current;
    prevRectsRef.current = nextRects;
    if (!prevRects || prefersReducedMotion()) {
      for (const node of nodes) node.style.transition = "";
      return;
    }

    const timers: number[] = [];
    for (const node of nodes) {
      const id = node.dataset.flipId;
      if (!id) continue;
      const prev = prevRects.get(id);
      if (!prev) {
        // Newly added item: enter animation.
        node.classList.add("ui-flip-enter-active");
        const clearEnter = () => node.classList.remove("ui-flip-enter-active");
        node.addEventListener("animationend", clearEnter, { once: true });
        timers.push(window.setTimeout(clearEnter, 600));
        continue;
      }
      const next = nextRects.get(id);
      if (!next) continue;
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      if (dx === 0 && dy === 0) {
        node.style.transition = "";
        continue;
      }
      // Invert, then play via the shared .ui-flip-move transition.
      node.style.transform = `translate(${dx}px, ${dy}px)`;
      // Force reflow so the inverted position is committed before playing.
      void node.offsetWidth;
      node.style.transition = "";
      node.classList.add("ui-flip-move");
      node.style.transform = "";
      const clear = () => {
        node.classList.remove("ui-flip-move");
        node.style.transition = "";
        node.style.transform = "";
      };
      node.addEventListener("transitionend", clear, { once: true });
      timers.push(window.setTimeout(clear, 450));
    }
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [items]);

  return (
    <div ref={rootRef} className={classes("ui-flip-group", className)}>
      {items.map((item, index) => (
        <div key={item.id} className="ui-flip-item" data-flip-id={item.id}>
          {renderItem ? renderItem(item, index) : (item.label ?? item.id)}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiSortableList                                                      */
/* ------------------------------------------------------------------ */

export interface UiSortableItem {
  id: string;
  label?: string;
  disabled?: boolean;
}

export interface UiSortableListProps<T extends UiSortableItem = UiSortableItem> {
  items: ReadonlyArray<T>;
  onReorder?: (items: T[]) => void;
  renderItem?: (item: T, index: number) => ReactNode;
  className?: string;
  label?: string;
}

export function UiSortableList<T extends UiSortableItem = UiSortableItem>({
  items,
  onReorder,
  renderItem,
  className,
  label = "可排序列表",
}: UiSortableListProps<T>) {
  const [order, setOrder] = useState<ReadonlyArray<T>>(items);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);

  // Sync when the parent replaces the item set/order, without reverting a
  // local reorder the parent has not echoed back yet.
  const itemsSignature = items.map((item) => item.id).join("\u0000");
  const [prevSignature, setPrevSignature] = useState(itemsSignature);
  if (itemsSignature !== prevSignature) {
    setPrevSignature(itemsSignature);
    setOrder(items);
  }

  const commit = (next: T[]) => {
    setOrder(next);
    onReorder?.(next);
  };

  const move = (fromId: string, toIndex: number) => {
    const fromIndex = order.findIndex((item) => item.id === fromId);
    if (fromIndex < 0) return;
    const clamped = Math.max(0, Math.min(order.length - 1, toIndex));
    if (clamped === fromIndex) return;
    const next = [...order];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(clamped, 0, moved);
    commit(next);
  };

  const onDragStart = (event: ReactDragEvent, item: T) => {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    setDraggingId(item.id);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.id);
  };

  const onDragOver = (event: ReactDragEvent, item: T) => {
    if (!draggingId || draggingId === item.id) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dropTargetId !== item.id) setDropTargetId(item.id);
  };

  const onDrop = (event: ReactDragEvent, item: T) => {
    event.preventDefault();
    const draggedId = draggingId ?? event.dataTransfer.getData("text/plain");
    const targetIndex = order.findIndex((entry) => entry.id === item.id);
    if (draggedId && targetIndex >= 0) move(draggedId, targetIndex);
    setDraggingId(null);
    setDropTargetId(null);
  };

  const onKeyDown = (event: ReactKeyboardEvent, item: T, index: number) => {
    if (item.disabled || !event.altKey) return;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      move(item.id, index - 1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      move(item.id, index + 1);
    }
  };

  return (
    <div
      className={classes("ui-sortable", className)}
      role="list"
      aria-label={label}
    >
      {order.map((item, index) => (
        <div
          key={item.id}
          className="ui-sortable-item"
          role="listitem"
          data-sortable-id={item.id}
          data-dragging={draggingId === item.id ? "true" : undefined}
          data-drop-target={dropTargetId === item.id ? "true" : undefined}
          data-disabled={item.disabled ? "true" : undefined}
          aria-disabled={item.disabled || undefined}
          draggable={!item.disabled}
          tabIndex={item.disabled ? -1 : 0}
          onDragStart={(event) => onDragStart(event, item)}
          onDragOver={(event) => onDragOver(event, item)}
          onDragLeave={() => {
            if (dropTargetId === item.id) setDropTargetId(null);
          }}
          onDrop={(event) => onDrop(event, item)}
          onDragEnd={() => {
            setDraggingId(null);
            setDropTargetId(null);
          }}
          onKeyDown={(event) => onKeyDown(event, item, index)}
        >
          <span className="ui-sortable-handle" aria-hidden="true">
            ⠿
          </span>
          {renderItem ? renderItem(item, index) : (item.label ?? item.id)}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiThemeToggle                                                       */
/* ------------------------------------------------------------------ */

export type UiThemeMode = "light" | "dark";

export interface UiThemeToggleProps {
  mode?: UiThemeMode;
  defaultMode?: UiThemeMode;
  onModeChange?: (mode: UiThemeMode) => void;
  label?: string;
  viewTransition?: boolean;
  className?: string;
}

export function UiThemeToggle({
  mode,
  defaultMode = "light",
  onModeChange,
  label,
  viewTransition = true,
  className,
}: UiThemeToggleProps) {
  const [internal, setInternal] = useState<UiThemeMode>(defaultMode);
  const current = mode !== undefined ? mode : internal;

  const toggle = () => {
    const next: UiThemeMode = current === "dark" ? "light" : "dark";
    const apply = () => {
      flushSync(() => {
        if (mode === undefined) setInternal(next);
        onModeChange?.(next);
      });
    };
    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => unknown;
    };
    if (
      viewTransition &&
      typeof doc.startViewTransition === "function" &&
      !prefersReducedMotion()
    ) {
      doc.startViewTransition(apply);
    } else {
      apply();
    }
  };

  return (
    <button
      type="button"
      className={classes("ui-theme-toggle", className)}
      data-mode={current}
      aria-label={label ?? (current === "dark" ? "切换到浅色模式" : "切换到深色模式")}
      aria-pressed={current === "dark"}
      onClick={toggle}
    >
      <span className="ui-theme-toggle-icon" aria-hidden="true">
        <svg
          className="ui-theme-toggle-sun"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          focusable="false"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        <svg
          className="ui-theme-toggle-moon"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* UiContextMenu                                                       */
/* ------------------------------------------------------------------ */

export interface UiContextMenuItem {
  id: string;
  label: string;
  danger?: boolean;
  disabled?: boolean;
  shortcut?: string;
}

export interface UiContextMenuProps {
  items: ReadonlyArray<UiContextMenuItem>;
  onSelect?: (id: string) => void;
  children?: ReactNode;
  className?: string;
  menuClassName?: string;
  label?: string;
}

export function UiContextMenu({
  items,
  onSelect,
  children,
  className,
  menuClassName,
  label = "上下文菜单",
}: UiContextMenuProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [activeIndex, setActiveIndex] = useState(-1);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  const firstEnabled = () => items.findIndex((item) => !item.disabled);

  const close = (restoreFocus = false) => {
    setOpen(false);
    setActiveIndex(-1);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const openAt = (x: number, y: number) => {
    setPosition({ x, y });
    setActiveIndex(firstEnabled());
    setOpen(true);
  };

  const onContextMenu = (event: ReactMouseEvent) => {
    event.preventDefault();
    openAt(event.clientX, event.clientY);
  };

  // Clamp the fixed-position menu inside the viewport once it is measured,
  // then move focus into it for keyboard navigation.
  useLayoutEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    if (menu) {
      const rect = menu.getBoundingClientRect();
      const x = Math.max(8, Math.min(position.x, window.innerWidth - rect.width - 8));
      const y = Math.max(8, Math.min(position.y, window.innerHeight - rect.height - 8));
      if (x !== position.x || y !== position.y) setPosition({ x, y });
      menu.focus();
    }
    // position is intentionally read once per open; re-running on clamp
    // would loop. eslint exhaustive-deps is not enforced in this package.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target)) return;
      close();
    };
    const onResize = () => close();
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const select = (item: UiContextMenuItem) => {
    if (item.disabled) return;
    close(true);
    onSelect?.(item.id);
  };

  const moveActive = (delta: number) => {
    if (items.length === 0) return;
    let next = activeIndex;
    for (let step = 0; step < items.length; step += 1) {
      next = (next + delta + items.length) % items.length;
      if (!items[next].disabled) break;
    }
    setActiveIndex(next);
  };

  const onMenuKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(firstEnabled());
    } else if (event.key === "End") {
      event.preventDefault();
      for (let i = items.length - 1; i >= 0; i -= 1) {
        if (!items[i].disabled) {
          setActiveIndex(i);
          break;
        }
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const item = items[activeIndex];
      if (item) select(item);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    }
  };

  return (
    <div
      ref={triggerRef}
      className={classes("ui-context-menu-area ui-context-menu-trigger", className)}
      tabIndex={-1}
      onContextMenu={onContextMenu}
    >
      {children}
      {open ? (
        <div
          ref={menuRef}
          className={classes("ui-context-menu", menuClassName)}
          data-open="true"
          role="menu"
          aria-orientation="vertical"
          aria-label={label}
          tabIndex={-1}
          style={{
            position: "fixed",
            left: position.x,
            top: position.y,
          }}
          onKeyDown={onMenuKeyDown}
          onContextMenu={(event) => event.preventDefault()}
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="ui-context-menu-item"
              role="menuitem"
              data-danger={item.danger ? "true" : undefined}
              data-highlighted={index === activeIndex ? "true" : undefined}
              data-active={index === activeIndex ? "true" : undefined}
              disabled={item.disabled || undefined}
              aria-disabled={item.disabled || undefined}
              tabIndex={-1}
              onMouseEnter={() => {
                if (!item.disabled) setActiveIndex(index);
              }}
              onClick={() => select(item)}
            >
              <span className="ui-context-menu-label">{item.label}</span>
              {item.shortcut ? (
                <span className="ui-context-menu-shortcut">{item.shortcut}</span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiBackToTop                                                         */
/* ------------------------------------------------------------------ */

const BTT_RING_RADIUS = 19;
const BTT_RING_CIRCUMFERENCE = Number((2 * Math.PI * BTT_RING_RADIUS).toFixed(2));

export interface UiBackToTopProps {
  threshold?: number;
  label?: string;
  showProgress?: boolean;
  className?: string;
}

export function UiBackToTop({
  threshold = 400,
  label = "回到顶部",
  showProgress = true,
  className,
}: UiBackToTopProps) {
  const [visible, setVisible] = useState(false);
  const [launching, setLaunching] = useState(false);
  const progressRef = useRef<SVGCircleElement | null>(null);
  const launchTimerRef = useRef(0);

  useEffect(() => {
    let frame = 0;
    let lastOffset = BTT_RING_CIRCUMFERENCE;
    const sync = () => {
      frame = 0;
      const top = window.scrollY || document.documentElement.scrollTop || 0;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      setVisible(top > threshold);
      if (showProgress && progressRef.current) {
        const ratio = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
        const nextOffset = Number((BTT_RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2));
        if (nextOffset !== lastOffset) {
          lastOffset = nextOffset;
          progressRef.current.style.strokeDashoffset = String(nextOffset);
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      if (launchTimerRef.current) window.clearTimeout(launchTimerRef.current);
    };
  }, [threshold, showProgress]);

  const handleClick = () => {
    const reduced = prefersReducedMotion();
    if (!reduced) {
      setLaunching(true);
      if (launchTimerRef.current) window.clearTimeout(launchTimerRef.current);
      launchTimerRef.current = window.setTimeout(() => {
        launchTimerRef.current = 0;
        setLaunching(false);
      }, 460);
    }
    window.scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <button
      type="button"
      className={classes("ui-back-to-top", "ui-circle", className)}
      data-ui-shape="circle"
      data-visible={visible ? "true" : undefined}
      data-launching={launching ? "true" : undefined}
      aria-label={label}
      aria-hidden={!visible || undefined}
      tabIndex={visible ? 0 : -1}
      onClick={handleClick}
    >
      {showProgress ? (
        <svg
          className="ui-back-to-top-ring"
          viewBox="0 0 44 44"
          aria-hidden="true"
          focusable="false"
        >
          <circle className="ui-back-to-top-track" cx="22" cy="22" r={BTT_RING_RADIUS} />
          <circle
            ref={progressRef}
            className="ui-back-to-top-progress"
            cx="22"
            cy="22"
            r={BTT_RING_RADIUS}
            strokeDasharray={BTT_RING_CIRCUMFERENCE}
            strokeDashoffset={BTT_RING_CIRCUMFERENCE}
          />
        </svg>
      ) : null}
      <span className="ui-back-to-top-arrows" aria-hidden="true">
        <svg
          className="ui-back-to-top-icon"
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
        <svg
          className="ui-back-to-top-icon"
          data-relay="true"
          viewBox="0 0 24 24"
          width="17"
          height="17"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </span>
      <span className="ui-back-to-top-label">{label}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* UiReveal                                                            */
/* ------------------------------------------------------------------ */

export interface UiRevealProps {
  delay?: number;
  once?: boolean;
  children?: ReactNode;
  className?: string;
}

export function UiReveal({
  delay = 0,
  once = true,
  children,
  className,
}: UiRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setRevealed(false);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      className={classes("ui-reveal", className)}
      data-revealed={revealed ? "true" : undefined}
      style={{ "--ui-reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiScrollProgress                                                    */
/* ------------------------------------------------------------------ */

export interface UiScrollProgressProps {
  className?: string;
}

export function UiScrollProgress({ className }: UiScrollProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      setProgress(Math.max(0, Math.min(1, ratio)));
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div className={classes("ui-scroll-progress", className)} aria-hidden="true">
      <span
        className="ui-scroll-progress-bar"
        style={{
          transform: `scaleX(${progress})`,
          transformOrigin: "left center",
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* UiIcon — semantic part-level nav icons                              */
/* ------------------------------------------------------------------ */

export type UiIconName =
  | "home" | "task" | "book" | "sparkles" | "gauge" | "activity"
  | "search" | "settings" | "bell" | "folder" | "chart" | "shield"
  | "bot" | "key" | "layers" | "receipt" | "server" | "grid"
  | "message" | "calendar"
  | "user" | "users" | "mail" | "phone" | "map-pin" | "clock"
  | "star" | "heart" | "bookmark" | "download" | "upload" | "trash"
  | "edit" | "copy" | "share" | "link" | "lock" | "unlock"
  | "eye" | "eye-off" | "plus" | "minus" | "x" | "check"
  | "chevron-down" | "arrow-right" | "arrow-up" | "refresh" | "filter"
  | "sort" | "database" | "cloud" | "wifi" | "battery" | "credit-card"
  | "wallet" | "shopping-cart" | "image" | "file" | "mic";

export interface UiIconProps {
  name: UiIconName;
  size?: number;
  label?: string;
  className?: string;
}

const ICON_PARTS: Record<UiIconName, ReactNode> = {
  home: (<><path className="ui-icon-part-lift" d="M4 11.5 12 4l8 7.5" /><path d="M6.5 9.5V20h11V9.5" /><path className="ui-icon-part-flip" d="M10 20v-5h4v5" /></>),
  task: (<><rect x="4" y="4" width="16" height="16" rx="4" /><path className="ui-icon-part-draw" pathLength={1} d="m8.5 12.5 2.5 2.5 4.5-5.5" /></>),
  book: (<><path d="M12 6c-1.8-1.4-4.2-2-7-2v14c2.8 0 5.2.6 7 2 1.8-1.4 4.2-2 7-2V4c-2.8 0-5.2.6-7 2Z" /><path d="M12 6v14" /><path className="ui-icon-part-page" d="M12 6c1.8-1.4 4.2-2 7-2v14c-2.8 0-5.2.6-7 2Z" /></>),
  sparkles: (<><path className="ui-icon-part-sparkle" d="M11 4l1.2 3.8L16 9l-3.8 1.2L11 14l-1.2-3.8L6 9l3.8-1.2Z" /><path className="ui-icon-part-sparkle-2" d="M18.5 13.5l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7Z" /><circle className="ui-icon-part-sparkle-3" cx="6" cy="17.5" r="1.1" /></>),
  gauge: (<><path d="M4.5 18a8.5 8.5 0 1 1 15 0" /><path className="ui-icon-part-gauge" d="M12 17.5 15.5 10" /><circle cx="12" cy="17.5" r="1.3" /></>),
  activity: (<path className="ui-icon-part-draw" pathLength={1} d="M3 12h4l2.5-6 4 12 2.5-6h5" />),
  search: (<><circle className="ui-icon-part-lift" cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>),
  settings: (<g className="ui-icon-part-turn"><circle cx="12" cy="12" r="3.2" /><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18" /></g>),
  bell: (<g className="ui-icon-part-bell"><path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15Z" /><path className="ui-icon-part-sparkle-2" d="M10 21a2.2 2.2 0 0 0 4 0" /></g>),
  folder: (<><path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" /><path className="ui-icon-part-flap" d="M3.5 10h17l-1.6 8.2a2 2 0 0 1-2 1.8H5.6a2 2 0 0 1-2-1.6Z" /></>),
  chart: (<><path d="M4 4v16h16" /><path className="ui-icon-part-bar" d="M8.5 16v-5" /><path className="ui-icon-part-bar-2" d="M12.5 16V8" /><path className="ui-icon-part-bar-3" d="M16.5 16v-7" /></>),
  shield: (<><path d="M12 3.5 5 6v5.5c0 4.6 3 7.7 7 9 4-1.3 7-4.4 7-9V6Z" /><path className="ui-icon-part-draw" pathLength={1} d="m9 11.8 2.2 2.2 4-4.4" /></>),
  bot: (<><path className="ui-icon-part-lift" d="M12 7V4M12 4h.01" /><rect x="4.5" y="7" width="15" height="12" rx="3.5" /><circle className="ui-icon-part-eye" cx="9" cy="13" r="1.15" fill="currentColor" stroke="none" /><circle className="ui-icon-part-eye" cx="15" cy="13" r="1.15" fill="currentColor" stroke="none" /></>),
  key: (<g className="ui-icon-part-turn"><circle cx="8" cy="15" r="4.5" /><path d="m11.2 11.8 8.3-8.3M16 7l3 3M13 10l2.5 2.5" /></g>),
  layers: (<><path className="ui-icon-part-layer-top" d="m12 4 8.5 4.5L12 13 3.5 8.5Z" /><path d="m4.5 12.5 7.5 4 7.5-4" /><path className="ui-icon-part-layer-bottom" d="m4.5 16.5 7.5 4 7.5-4" /></>),
  receipt: (<><path d="M6 3.5h12V20l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 20Z" /><path className="ui-icon-part-draw" pathLength={1} d="M9 8h6M9 12h6" /></>),
  server: (<><rect x="4" y="4.5" width="16" height="6.5" rx="2" /><rect x="4" y="13" width="16" height="6.5" rx="2" /><circle className="ui-icon-part-light" cx="7.5" cy="7.8" r="1" fill="currentColor" stroke="none" /><circle className="ui-icon-part-light-2" cx="7.5" cy="16.3" r="1" fill="currentColor" stroke="none" /></>),
  grid: (<><rect className="ui-icon-part-flip" x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect className="ui-icon-part-flip" x="13" y="13" width="7" height="7" rx="2" /></>),
  message: (<><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H12l-5 4v-4H6.5A2.5 2.5 0 0 1 4 14.5Z" /><path className="ui-icon-part-draw" pathLength={1} d="M8 9.5h8M8 13h5" /></>),
  calendar: (<><rect x="4" y="5.5" width="16" height="15" rx="2.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /><path className="ui-icon-part-page" d="M14 20.5v-4h4.5" /></>),
  user: (<><circle className="ui-icon-part-lift" cx="12" cy="8" r="3.6" /><path d="M5 20c1.2-3.2 3.8-4.8 7-4.8s5.8 1.6 7 4.8" /></>),
  users: (<><circle className="ui-icon-part-lift" cx="9" cy="8.5" r="3.2" /><path d="M3.5 19.5c.9-2.8 3-4.2 5.5-4.2s4.6 1.4 5.5 4.2" /><path className="ui-icon-part-sparkle-2" d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.8 15.6c1.4.7 2.3 2 2.7 3.9" /></>),
  mail: (<><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path className="ui-icon-part-flap" d="m4.5 7.5 7.5 5.5 7.5-5.5" /></>),
  phone: (<path className="ui-icon-part-bell" d="M5.5 4h3l1.5 4.5L8 10a12.5 12.5 0 0 0 6 6l1.5-2L20 15.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 6.2 2 2 0 0 1 5.5 4Z" />),
  "map-pin": (<><path className="ui-icon-part-lift" d="M12 21s-6.5-5.4-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.6 12 21 12 21Z" /><circle className="ui-icon-part-light" cx="12" cy="10.5" r="2.2" /></>),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path className="ui-icon-part-turn" d="M12 7.5V12l3 2" /></>),
  star: (<path className="ui-icon-part-sparkle" d="m12 3.8 2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-4 5.6-.8Z" />),
  heart: (<path className="ui-icon-part-sparkle" d="M12 20.2S4 15.3 4 9.6A4.4 4.4 0 0 1 12 6.8a4.4 4.4 0 0 1 8 2.8c0 5.7-8 10.6-8 10.6Z" />),
  bookmark: (<path className="ui-icon-part-flap" d="M7 4h10v16l-5-3.8L7 20Z" />),
  download: (<><path className="ui-icon-part-lift" d="M12 4v10.5M7.5 10.5 12 15l4.5-4.5" /><path d="M4.5 19.5h15" /></>),
  upload: (<><path className="ui-icon-part-lift" d="M12 14.5V4M7.5 8.5 12 4l4.5 4.5" /><path d="M4.5 19.5h15" /></>),
  trash: (<><path className="ui-icon-part-flap" d="M4 6.5h16M9.5 6V4.5h5V6" /><path d="M6 6.5 7 20h10l1-13.5" /><path className="ui-icon-part-draw" pathLength={1} d="M10 10.5v6M14 10.5v6" /></>),
  edit: (<><path className="ui-icon-part-lift" d="m14.5 5.5 4 4L9 19l-4.5 1L5.5 15.5Z" /><path className="ui-icon-part-draw" pathLength={1} d="m12.8 7.2 4 4" /></>),
  copy: (<><rect className="ui-icon-part-layer-bottom" x="9" y="9" width="11" height="11" rx="2.5" /><path className="ui-icon-part-layer-top" d="M15 9V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h4" /></>),
  share: (<><circle className="ui-icon-part-light" cx="6" cy="12" r="2.6" /><circle className="ui-icon-part-light-2" cx="17.5" cy="5.5" r="2.6" /><circle className="ui-icon-part-sparkle-3" cx="17.5" cy="18.5" r="2.6" /><path d="m8.3 10.8 6.9-4M8.3 13.2l6.9 4" /></>),
  link: (<g className="ui-icon-part-turn"><path d="M10.5 13.5a4.2 4.2 0 0 0 6 0l3-3a4.24 4.24 0 1 0-6-6l-1.6 1.6" /><path d="M13.5 10.5a4.2 4.2 0 0 0-6 0l-3 3a4.24 4.24 0 1 0 6 6l1.6-1.6" /></g>),
  lock: (<><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" /><path className="ui-icon-part-flap" d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /><circle className="ui-icon-part-light" cx="12" cy="15.2" r="1.3" fill="currentColor" stroke="none" /></>),
  unlock: (<><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5" /><path className="ui-icon-part-flap" d="M8.5 10.5V8a3.5 3.5 0 0 1 6.8-1" /><circle className="ui-icon-part-light" cx="12" cy="15.2" r="1.3" fill="currentColor" stroke="none" /></>),
  eye: (<><path d="M2.8 12S6 5.5 12 5.5 21.2 12 21.2 12 18 18.5 12 18.5 2.8 12 2.8 12Z" /><circle className="ui-icon-part-eye" cx="12" cy="12" r="3" /></>),
  "eye-off": (<><path className="ui-icon-part-draw" pathLength={1} d="M9.9 6.1A9.4 9.4 0 0 1 12 6c6 0 9.2 6 9.2 6a17.6 17.6 0 0 1-3 3.7M6.6 7.4A16.9 16.9 0 0 0 2.8 12S6 18 12 18c1.5 0 2.9-.4 4.1-1" /><path d="M9.5 9.7a3 3 0 0 0 4.3 4.3" /><path d="M4 4l16 16" /></>),
  plus: (<path className="ui-icon-part-draw" pathLength={1} d="M12 5v14M5 12h14" />),
  minus: (<path className="ui-icon-part-draw" pathLength={1} d="M5 12h14" />),
  x: (<path className="ui-icon-part-draw" pathLength={1} d="m6 6 12 12M18 6 6 18" />),
  check: (<path className="ui-icon-part-draw" pathLength={1} d="m4.5 12.5 5 5L19.5 7" />),
  "chevron-down": (<path className="ui-icon-part-flip" d="m5.5 9.5 6.5 6.5 6.5-6.5" />),
  "arrow-right": (<path className="ui-icon-part-lift" d="M4.5 12h15M14 6l6 6-6 6" />),
  "arrow-up": (<path className="ui-icon-part-lift" d="M12 19.5v-15M6 10l6-6 6 6" />),
  refresh: (<g className="ui-icon-part-turn"><path d="M20 12a8 8 0 1 1-2.3-5.7" /><path d="M20.5 3.8v4.4h-4.4" /></g>),
  filter: (<path className="ui-icon-part-flap" d="M4 5h16l-6.2 7.2V19l-3.6 1.8v-8.6Z" />),
  sort: (<><path className="ui-icon-part-bar" d="M8 5v13M5 15.5 8 18.5l3-3" /><path className="ui-icon-part-bar-2" d="M16 19V6M13 8.5l3-3 3 3" /></>),
  database: (<><ellipse className="ui-icon-part-layer-top" cx="12" cy="5.8" rx="7" ry="2.8" /><path d="M5 5.8v12.4c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V5.8" /><path className="ui-icon-part-layer-bottom" d="M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" /></>),
  cloud: (<path className="ui-icon-part-lift" d="M6.5 18.5a4 4 0 1 1 .7-7.9A5.5 5.5 0 0 1 17.8 9a3.8 3.8 0 0 1-.3 9.5Z" />),
  wifi: (<><path className="ui-icon-part-sparkle" d="M3.5 9.5a13 13 0 0 1 17 0" /><path className="ui-icon-part-sparkle-2" d="M6.8 13a8.5 8.5 0 0 1 10.4 0" /><circle className="ui-icon-part-light" cx="12" cy="17.4" r="1.4" fill="currentColor" stroke="none" /></>),
  battery: (<><rect x="3" y="8" width="15.5" height="8.5" rx="2.5" /><path d="M21.2 11v2.5" /><rect className="ui-icon-part-bar" x="5.4" y="10.4" width="7" height="3.7" rx="1" fill="currentColor" stroke="none" /></>),
  "credit-card": (<><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path className="ui-icon-part-draw" pathLength={1} d="M3.5 10h17" /><path className="ui-icon-part-light" d="M7 14.8h4" /></>),
  wallet: (<><path d="M4 7a2 2 0 0 1 2-2h13v3" /><path className="ui-icon-part-flap" d="M4 7v10a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H6a2 2 0 0 1-2-2Z" /><circle className="ui-icon-part-light" cx="16.8" cy="14" r="1.2" fill="currentColor" stroke="none" /></>),
  "shopping-cart": (<><path className="ui-icon-part-lift" d="M3 4h2.2l2.3 11.5a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6" /><circle className="ui-icon-part-light" cx="9.5" cy="20.3" r="1.3" fill="currentColor" stroke="none" /><circle className="ui-icon-part-light-2" cx="17.5" cy="20.3" r="1.3" fill="currentColor" stroke="none" /></>),
  image: (<><rect x="3.5" y="5" width="17" height="14.5" rx="2.5" /><circle className="ui-icon-part-light" cx="9" cy="10" r="1.7" /><path className="ui-icon-part-page" d="m4.8 18 4.7-4.7 3.4 3.4 3-3 4.3 4.3" /></>),
  file: (<><path d="M7 3.5h7L19 8.5V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5A1.5 1.5 0 0 1 6.5 3.5Z" /><path className="ui-icon-part-page" d="M14 3.5v5h5" /><path className="ui-icon-part-draw" pathLength={1} d="M9 13h6M9 16.5h6" /></>),
  mic: (<><rect className="ui-icon-part-lift" x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5" /></>),
};

export function UiIcon({ name, size = 20, label, className }: UiIconProps) {
  return (
    <span
      className={classes("ui-icon", className)}
      data-icon={name}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {ICON_PARTS[name]}
      </svg>
    </span>
  );
}
