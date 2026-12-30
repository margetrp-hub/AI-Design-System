"use client";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  DESKTOP_AUTONOMY_MODES,
  type DesktopAutonomyMode,
  type DesktopLayoutMode,
  type DesktopMotionMode,
  type DesktopSurfaceTone,
} from "@ai-design-system/tokens/desktop-shell";
import { classes } from "../primitives/primitives.js";

function clampWidth(value: number, min: number, max: number): number {
  return Math.round(Math.min(max, Math.max(min, value)));
}

export interface UiPaneResizerProps {
  side: "left" | "right";
  width: number;
  minWidth?: number;
  maxWidth?: number;
  defaultWidth?: number;
  label?: string;
  onWidthChange?: (nextWidth: number) => void;
  onResizeEnd?: (finalWidth: number) => void;
  className?: string;
}

export function UiPaneResizer({
  side,
  width,
  minWidth = 188,
  maxWidth = 560,
  defaultWidth = side === "left" ? 240 : 320,
  label = side === "left" ? "调整左侧栏宽度" : "调整右侧面板宽度",
  onWidthChange,
  onResizeEnd,
  className,
}: UiPaneResizerProps) {
  const dragRef = useRef<{ startX: number; startWidth: number; latestWidth: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const handlePointerDown = useCallback(
    (ev: ReactPointerEvent<HTMLDivElement>) => {
      if (ev.button !== 0) return;
      ev.preventDefault();
      ev.currentTarget.setPointerCapture?.(ev.pointerId);
      dragRef.current = { startX: ev.clientX, startWidth: width, latestWidth: width };
      setDragging(true);
      if (typeof document !== "undefined") {
        document.body.dataset.uiResizing = "true";
      }

      let raf = 0;
      let pendingX = ev.clientX;
      const commit = () => {
        const state = dragRef.current;
        if (!state) return;
        const delta = side === "left" ? pendingX - state.startX : state.startX - pendingX;
        const next = clampWidth(state.startWidth + delta, minWidth, maxWidth);
        if (next !== state.latestWidth) {
          state.latestWidth = next;
          onWidthChange?.(next);
        }
      };
      const onMove = (moveEv: PointerEvent) => {
        pendingX = moveEv.clientX;
        if (raf) return;
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          commit();
        });
      };

      const onFinish = () => {
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = 0;
          commit();
        }
        const state = dragRef.current;
        dragRef.current = null;
        setDragging(false);
        if (typeof document !== "undefined") {
          delete document.body.dataset.uiResizing;
        }
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onFinish);
        window.removeEventListener("pointercancel", onFinish);
        if (state) {
          onResizeEnd?.(state.latestWidth);
        }
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerup", onFinish);
      window.addEventListener("pointercancel", onFinish);
    },
    [maxWidth, minWidth, onResizeEnd, onWidthChange, side, width],
  );

  const handleDoubleClick = useCallback(() => {
    const next = clampWidth(defaultWidth, minWidth, maxWidth);
    onWidthChange?.(next);
    onResizeEnd?.(next);
  }, [defaultWidth, maxWidth, minWidth, onResizeEnd, onWidthChange]);

  const handleKeyDown = useCallback(
    (ev: ReactKeyboardEvent<HTMLDivElement>) => {
      const step = ev.shiftKey ? 32 : 16;
      if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
        ev.preventDefault();
        const dir = ev.key === "ArrowRight" ? 1 : -1;
        const signed = side === "left" ? dir : -dir;
        const next = clampWidth(width + signed * step, minWidth, maxWidth);
        onWidthChange?.(next);
        onResizeEnd?.(next);
      } else if (ev.key === "Home") {
        ev.preventDefault();
        const next = clampWidth(defaultWidth, minWidth, maxWidth);
        onWidthChange?.(next);
        onResizeEnd?.(next);
      }
    },
    [defaultWidth, maxWidth, minWidth, onResizeEnd, onWidthChange, side, width],
  );

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      aria-valuemin={minWidth}
      aria-valuemax={maxWidth}
      data-side={side}
      data-dragging={dragging ? "true" : undefined}
      className={classes("ui-desktop-resizer", className)}
      title="左右拖拽调整宽度（双击还原默认）"
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
      onKeyDown={handleKeyDown}
    />
  );
}

export interface UiDesktopShellProps {
  layout?: DesktopLayoutMode;
  motion?: DesktopMotionMode;
  surface?: DesktopSurfaceTone;
  label?: string;
  topbar?: ReactNode;
  rail?: ReactNode;
  sidebar?: ReactNode;
  list?: ReactNode;
  inspector?: ReactNode;
  leftCollapsed?: boolean;
  rightCollapsed?: boolean;
  resizable?: boolean;
  leftWidth?: number;
  defaultLeftWidth?: number;
  minLeftWidth?: number;
  maxLeftWidth?: number;
  onLeftWidthChange?: (width: number) => void;
  rightWidth?: number;
  defaultRightWidth?: number;
  minRightWidth?: number;
  maxRightWidth?: number;
  onRightWidthChange?: (width: number) => void;
  children?: ReactNode;
  className?: string;
}

export function UiDesktopShell({
  layout = "islands",
  motion = "system",
  surface = "cool-neutral",
  label = "桌面工作台",
  topbar,
  rail,
  sidebar,
  list,
  inspector,
  leftCollapsed = false,
  rightCollapsed = false,
  resizable = false,
  leftWidth,
  defaultLeftWidth = 236,
  minLeftWidth = 188,
  maxLeftWidth = 420,
  onLeftWidthChange,
  rightWidth,
  defaultRightWidth = 320,
  minRightWidth = 260,
  maxRightWidth = 620,
  onRightWidthChange,
  children,
  className,
}: UiDesktopShellProps) {
  const [innerLeftW, setInnerLeftW] = useState(defaultLeftWidth);
  const [innerRightW, setInnerRightW] = useState(defaultRightWidth);
  const activeLeftW = leftWidth ?? innerLeftW;
  const activeRightW = rightWidth ?? innerRightW;

  const setLeftW = useCallback(
    (next: number) => {
      if (leftWidth === undefined) setInnerLeftW(next);
      onLeftWidthChange?.(next);
    },
    [leftWidth, onLeftWidthChange],
  );

  const setRightW = useCallback(
    (next: number) => {
      if (rightWidth === undefined) setInnerRightW(next);
      onRightWidthChange?.(next);
    },
    [onRightWidthChange, rightWidth],
  );

  const showSidebar = Boolean(sidebar) && !leftCollapsed;
  const showInspector = Boolean(inspector) && !rightCollapsed;

  return (
    <section
      className={classes("ui-desktop-shell", className)}
      data-ui-desktop-layout={layout}
      data-ui-motion={motion}
      data-ui-desktop-surface={surface}
      data-left-collapsed={leftCollapsed ? "true" : undefined}
      data-right-collapsed={rightCollapsed ? "true" : undefined}
      aria-label={label}
    >
      {topbar ? <header className="ui-desktop-topbar">{topbar}</header> : null}
      <div className="ui-desktop-body">
        {rail ? (
          <nav className="ui-desktop-rail" aria-label="主导航栏">
            {rail}
          </nav>
        ) : null}
        {showSidebar ? (
          <aside
            className="ui-desktop-sidebar"
            aria-label="侧栏"
            style={
              resizable || leftWidth !== undefined
                ? ({ "--ui-desk-sidebar-w": `${activeLeftW}px`, width: `${activeLeftW}px` } as CSSProperties)
                : undefined
            }
          >
            {sidebar}
          </aside>
        ) : null}
        {resizable && showSidebar ? (
          <UiPaneResizer
            side="left"
            width={activeLeftW}
            minWidth={minLeftWidth}
            maxWidth={maxLeftWidth}
            defaultWidth={defaultLeftWidth}
            onWidthChange={setLeftW}
          />
        ) : null}
        {list ? (
          <section className="ui-desktop-list" aria-label="会话或列表">
            {list}
          </section>
        ) : null}
        <main className="ui-desktop-main">{children}</main>
        {resizable && showInspector ? (
          <UiPaneResizer
            side="right"
            width={activeRightW}
            minWidth={minRightWidth}
            maxWidth={maxRightWidth}
            defaultWidth={defaultRightWidth}
            onWidthChange={setRightW}
          />
        ) : null}
        {showInspector ? (
          <aside
            className="ui-desktop-inspector"
            aria-label="检查器"
            style={
              resizable || rightWidth !== undefined
                ? ({ width: `${activeRightW}px` } as CSSProperties)
                : undefined
            }
          >
            {inspector}
          </aside>
        ) : null}
      </div>
    </section>
  );
}

export interface UiAutonomySwitchProps {
  value: DesktopAutonomyMode;
  onChange?: (mode: DesktopAutonomyMode) => void;
  size?: "sm" | "md";
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function UiAutonomySwitch({
  value,
  onChange,
  size = "sm",
  label = "自治模式",
  disabled = false,
  className,
}: UiAutonomySwitchProps) {
  return (
    <div
      className={classes("ui-desktop-autonomy", size === "sm" && "is-inline", className)}
      role="group"
      aria-label={label}
      data-size={size}
    >
      {DESKTOP_AUTONOMY_MODES.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className="ui-desktop-autonomy-btn"
          data-mode={opt.id}
          aria-pressed={value === opt.id}
          disabled={disabled}
          title={opt.description}
          onClick={() => onChange?.(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export interface RuntimeStatusMetric {
  label: string;
  value: string | number;
}

export type RuntimeStatusState = "online" | "syncing" | "degraded" | "offline";

export interface UiRuntimeStatusPillProps {
  title: string;
  status?: RuntimeStatusState;
  statusLabel?: string;
  metrics?: ReadonlyArray<RuntimeStatusMetric>;
  autonomyMode?: DesktopAutonomyMode;
  showAutonomy?: boolean;
  compact?: boolean;
  onAutonomyChange?: (mode: DesktopAutonomyMode) => void;
  onInspect?: () => void;
  className?: string;
}

export function UiRuntimeStatusPill({
  title,
  status = "online",
  statusLabel,
  metrics = [],
  autonomyMode = "approve",
  showAutonomy = false,
  compact = false,
  onAutonomyChange,
  onInspect,
  className,
}: UiRuntimeStatusPillProps) {
  const headBody = (
    <>
      <span className="ui-desktop-runtime-title">
        <span className="ui-desktop-runtime-led" aria-hidden="true" />
        <span>{title}</span>
      </span>
      {statusLabel ? (
        <span className="ui-desktop-runtime-status">{statusLabel}</span>
      ) : null}
    </>
  );

  return (
    <aside
      className={classes("ui-desktop-runtime-pill", className)}
      data-status={status}
      data-compact={compact ? "true" : undefined}
      aria-label="运行时状态"
    >
      <div className="ui-desktop-runtime-head">
        {onInspect ? (
          <button
            type="button"
            className="ui-desktop-runtime-trigger"
            onClick={onInspect}
          >
            {headBody}
          </button>
        ) : (
          headBody
        )}
      </div>

      {metrics.length > 0 ? (
        <ul className="ui-desktop-runtime-metrics">
          {metrics.map((item, idx) => (
            <li
              key={`${item.label}-${idx}`}
              className="ui-desktop-runtime-metric"
            >
              <span>{item.label}</span>
              <span className="ui-desktop-runtime-metric-val">
                {item.value}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {showAutonomy ? (
        <UiAutonomySwitch
          value={autonomyMode}
          size="md"
          onChange={onAutonomyChange}
        />
      ) : null}
    </aside>
  );
}

export interface SidePanelOverviewItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  deltaAdd?: number;
  deltaRemove?: number;
  active?: boolean;
  hasSubmenu?: boolean;
  onSelect?: () => void;
}

export interface SidePanelOverviewStat {
  id: string;
  label: string;
  count: string | number;
  onSelect?: () => void;
}

export interface UiSidePanelOverviewProps {
  title?: string;
  panelOpen: boolean;
  toggleLabel?: string;
  toggleShortcut?: string;
  overviewLabel?: string;
  items: ReadonlyArray<SidePanelOverviewItem>;
  stats?: ReadonlyArray<SidePanelOverviewStat>;
  footer?: ReactNode;
  onTogglePanel: () => void;
  onSelectItem?: (id: string) => void;
  onMoreClick?: () => void;
  className?: string;
}

export function UiSidePanelOverview({
  title = "概览",
  panelOpen,
  toggleLabel = "切换侧边面板",
  toggleShortcut = "Ctrl+Shift+B",
  overviewLabel = "打开面板概览",
  items,
  stats = [],
  footer,
  onTogglePanel,
  onSelectItem,
  onMoreClick,
  className,
}: UiSidePanelOverviewProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (ev: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(ev.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.stopPropagation();
        setMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className={classes("ui-sidepanel-overview", className)} ref={wrapRef}>
      <button
        type="button"
        className="ui-sidepanel-icon-btn"
        data-active={menuOpen ? "true" : undefined}
        aria-label={overviewLabel}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls={menuOpen ? menuId : undefined}
        title={overviewLabel}
        onClick={() => setMenuOpen((v) => !v)}
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.45" />
          <path d="M5 6h6M5 9h6M5 11.5h3.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      </button>

      <button
        type="button"
        className="ui-sidepanel-icon-btn is-toggle"
        data-active={panelOpen ? "true" : undefined}
        aria-label={toggleLabel}
        aria-pressed={panelOpen}
        title={toggleShortcut ? `${toggleLabel} ${toggleShortcut}` : toggleLabel}
        onClick={onTogglePanel}
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2" y="2.5" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.45" />
          <rect
            x="9.5"
            y="3.2"
            width="3.8"
            height="9.6"
            rx="1"
            fill="currentColor"
            fillOpacity={panelOpen ? 0.92 : 0.28}
          />
          <path d="M9.5 2.5v11" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </button>

      {menuOpen ? (
        <div id={menuId} className="ui-sidepanel-popover" role="menu" aria-label={title}>
          <div className="ui-sidepanel-popover-head">
            <span>{title}</span>
            {onMoreClick ? (
              <button
                type="button"
                className="ui-sidepanel-more-btn"
                aria-label="更多操作"
                onClick={() => {
                  setMenuOpen(false);
                  onMoreClick();
                }}
              >
                <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  <circle cx="8" cy="3.5" r="1.2" />
                  <circle cx="8" cy="8" r="1.2" />
                  <circle cx="8" cy="12.5" r="1.2" />
                </svg>
              </button>
            ) : null}
          </div>

          <div className="ui-sidepanel-popover-list">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitem"
                className="ui-sidepanel-popover-item"
                data-active={item.active ? "true" : undefined}
                onClick={() => {
                  setMenuOpen(false);
                  item.onSelect?.();
                  onSelectItem?.(item.id);
                }}
              >
                <span className="ui-sidepanel-popover-item-main">
                  {item.icon ? <span className="ui-sidepanel-popover-ic" aria-hidden="true">{item.icon}</span> : null}
                  <span>{item.label}</span>
                  {item.deltaAdd !== undefined || item.deltaRemove !== undefined ? (
                    <span className="ui-sidepanel-delta">
                      {item.deltaAdd !== undefined ? <em className="is-add">+{item.deltaAdd}</em> : null}
                      {item.deltaRemove !== undefined ? <em className="is-del">-{item.deltaRemove}</em> : null}
                    </span>
                  ) : null}
                </span>
                {item.badge !== undefined ? (
                  <span className="ui-sidepanel-count">{item.badge}</span>
                ) : item.hasSubmenu ? (
                  <span className="ui-sidepanel-caret" aria-hidden="true">›</span>
                ) : null}
              </button>
            ))}
          </div>

          {stats.length > 0 ? (
            <div className="ui-sidepanel-popover-stats">
              {stats.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  role="menuitem"
                  className="ui-sidepanel-stat-row"
                  onClick={() => {
                    setMenuOpen(false);
                    st.onSelect?.();
                    onSelectItem?.(st.id);
                  }}
                >
                  <span>{st.label}</span>
                  <span className="ui-sidepanel-count">{st.count}</span>
                </button>
              ))}
            </div>
          ) : null}

          {footer ? <div className="ui-sidepanel-popover-foot">{footer}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

export interface DirectionTabItem {
  id: string;
  label: string;
  badge?: string | number;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface UiDirectionTabsProps {
  items: ReadonlyArray<DirectionTabItem>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  variant?: "pill" | "underline";
  size?: "sm" | "md";
  label?: string;
  children?: ReactNode;
  className?: string;
}

export function UiDirectionTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = "pill",
  size = "sm",
  label = "视图切换",
  children,
  className,
}: UiDirectionTabsProps) {
  const [innerValue, setInnerValue] = useState(defaultValue ?? items[0]?.id ?? "");
  const activeValue = value ?? innerValue;
  const prevIdxRef = useRef(Math.max(0, items.findIndex((i) => i.id === activeValue)));
  const [direction, setDirection] = useState<"left" | "right">("right");

  const selectTab = useCallback(
    (nextId: string) => {
      const nextIdx = items.findIndex((i) => i.id === nextId);
      if (nextIdx >= 0 && nextIdx !== prevIdxRef.current) {
        setDirection(nextIdx > prevIdxRef.current ? "right" : "left");
        prevIdxRef.current = nextIdx;
      }
      if (value === undefined) setInnerValue(nextId);
      onValueChange?.(nextId);
    },
    [items, onValueChange, value],
  );

  const handleKeyDown = useCallback(
    (ev: ReactKeyboardEvent<HTMLDivElement>) => {
      const enabled = items.filter((i) => !i.disabled);
      if (!enabled.length) return;
      const curIdx = enabled.findIndex((i) => i.id === activeValue);
      let targetIdx = -1;
      if (ev.key === "ArrowRight") targetIdx = (curIdx + 1) % enabled.length;
      else if (ev.key === "ArrowLeft") targetIdx = (curIdx - 1 + enabled.length) % enabled.length;
      else if (ev.key === "Home") targetIdx = 0;
      else if (ev.key === "End") targetIdx = enabled.length - 1;
      if (targetIdx >= 0) {
        ev.preventDefault();
        selectTab(enabled[targetIdx].id);
      }
    },
    [activeValue, items, selectTab],
  );

  return (
    <div
      className={classes("ui-direction-tabs", className)}
      data-variant={variant}
      data-size={size}
      data-direction={direction}
    >
      <div className="ui-direction-tabs-list" role="tablist" aria-label={label} onKeyDown={handleKeyDown}>
        {items.map((item) => {
          const selected = item.id === activeValue;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              className="ui-direction-tab"
              onClick={() => selectTab(item.id)}
            >
              {item.icon ? <span className="ui-direction-tab-ic" aria-hidden="true">{item.icon}</span> : null}
              <span>{item.label}</span>
              {item.badge !== undefined ? <span className="ui-direction-tab-badge">{item.badge}</span> : null}
            </button>
          );
        })}
      </div>
      {children ? (
        <div key={activeValue} className="ui-direction-tabs-panel" role="tabpanel" data-direction={direction}>
          {children}
        </div>
      ) : null}
    </div>
  );
}

export interface FamilyDrawerView {
  id: string;
  title: string;
  content: ReactNode;
}

export interface UiFamilyDrawerProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: string;
  views?: ReadonlyArray<FamilyDrawerView>;
  activeView?: string;
  onViewChange?: (viewId: string) => void;
  canGoBack?: boolean;
  onBack?: () => void;
  children?: ReactNode;
  className?: string;
}

export function UiFamilyDrawer({
  open,
  onOpenChange,
  title = "工作区面板",
  views,
  activeView,
  onViewChange,
  canGoBack = false,
  onBack,
  children,
  className,
}: UiFamilyDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.stopPropagation();
        onOpenChange?.(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpenChange, open]);

  if (!open) return null;

  const currentView = views?.length
    ? views.find((v) => v.id === activeView) ?? views[0]
    : undefined;
  const resolvedTitle = currentView?.title || title;

  return (
    <div
      className={classes("ui-family-drawer-backdrop", className)}
      role="presentation"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onOpenChange?.(false);
      }}
    >
      <section
        className="ui-family-drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={resolvedTitle}
      >
        <div className="ui-family-drawer-grab" aria-hidden="true" />
        <header className="ui-family-drawer-head">
          <div className="ui-family-drawer-title-wrap">
            {canGoBack && onBack ? (
              <button
                type="button"
                className="ui-family-drawer-icon-btn"
                aria-label="返回上一级"
                onClick={onBack}
              >
                ‹
              </button>
            ) : null}
            <strong className="ui-family-drawer-title">{resolvedTitle}</strong>
          </div>
          <button
            type="button"
            className="ui-family-drawer-icon-btn"
            aria-label="关闭抽屉"
            onClick={() => onOpenChange?.(false)}
          >
            ×
          </button>
        </header>

        {views && views.length > 1 && onViewChange ? (
          <div className="ui-family-drawer-tabs" role="tablist" aria-label="切换面板视图">
            {views.map((view) => (
              <button
                key={view.id}
                type="button"
                role="tab"
                aria-selected={view.id === currentView?.id}
                className="ui-family-drawer-tab"
                onClick={() => onViewChange(view.id)}
              >
                {view.title}
              </button>
            ))}
          </div>
        ) : null}

        <div key={currentView?.id ?? "body"} className="ui-family-drawer-body">
          {currentView ? currentView.content : children}
        </div>
      </section>
    </div>
  );
}
