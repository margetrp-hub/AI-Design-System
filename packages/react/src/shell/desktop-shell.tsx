"use client";
import type { ReactNode } from "react";
import {
  DESKTOP_AUTONOMY_MODES,
  type DesktopAutonomyMode,
  type DesktopLayoutMode,
  type DesktopMotionMode,
  type DesktopSurfaceTone,
} from "@ai-design-system/tokens/desktop-shell";
import { classes } from "../primitives/primitives.js";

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
  children,
  className,
}: UiDesktopShellProps) {
  return (
    <section
      className={classes("ui-desktop-shell", className)}
      data-ui-desktop-layout={layout}
      data-ui-motion={motion}
      data-ui-desktop-surface={surface}
      aria-label={label}
    >
      {topbar ? <header className="ui-desktop-topbar">{topbar}</header> : null}
      <div className="ui-desktop-body">
        {rail ? (
          <nav className="ui-desktop-rail" aria-label="主导航栏">
            {rail}
          </nav>
        ) : null}
        {sidebar ? (
          <aside className="ui-desktop-sidebar" aria-label="侧栏">
            {sidebar}
          </aside>
        ) : null}
        {list ? (
          <section className="ui-desktop-list" aria-label="会话或列表">
            {list}
          </section>
        ) : null}
        <main className="ui-desktop-main">{children}</main>
        {inspector ? (
          <aside className="ui-desktop-inspector" aria-label="检查器">
            {inspector}
          </aside>
        ) : null}
      </div>
    </section>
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
        <div
          className="ui-desktop-autonomy"
          role="group"
          aria-label="自治模式"
        >
          {DESKTOP_AUTONOMY_MODES.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className="ui-desktop-autonomy-btn"
              data-mode={opt.id}
              aria-pressed={autonomyMode === opt.id}
              title={opt.description}
              onClick={() => onAutonomyChange?.(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}
    </aside>
  );
}
