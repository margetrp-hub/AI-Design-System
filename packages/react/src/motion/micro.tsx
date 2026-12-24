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
            zIndex: 1000,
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

export interface UiBackToTopProps {
  threshold?: number;
  label?: string;
  className?: string;
}

export function UiBackToTop({
  threshold = 400,
  label = "回到顶部",
  className,
}: UiBackToTopProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return (
    <button
      type="button"
      className={classes("ui-back-to-top", className)}
      data-visible={visible ? "true" : undefined}
      aria-label={label}
      aria-hidden={!visible || undefined}
      tabIndex={visible ? 0 : -1}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        })
      }
    >
      <svg
        className="ui-back-to-top-icon"
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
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
  | "message" | "calendar";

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
