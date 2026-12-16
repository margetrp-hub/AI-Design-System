"use client";
import { useState, type ReactNode } from "react";
import { classes, UiButton, useUiLocale } from "../primitives/primitives.js";

export interface UptimeSlice {
  date: string;
  status: "up" | "degraded" | "down";
  note?: string;
}

export interface UiUptimeCardProps {
  service: string;
  uptimePercent: string | number;
  status?: "up" | "degraded" | "down";
  variant?: "flat" | "stepped";
  slices: ReadonlyArray<UptimeSlice>;
  className?: string;
}

export function UiUptimeCard({
  service,
  uptimePercent,
  status = "up",
  variant = "flat",
  slices,
  className,
}: UiUptimeCardProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const currentSlice = activeIndex !== null ? slices[activeIndex] : undefined;
  const tone = status === "up" ? "success" : status === "degraded" ? "warning" : "danger";
  const statusLabel = status === "up" ? "运行正常" : status === "degraded" ? "部分降级" : "中断";

  return (
    <article
      className={classes("ui-uptime-card", className)}
      data-variant={variant}
      aria-label={service}
    >
      <header className="ui-uptime-head">
        <div className="ui-actions">
          <strong>{service}</strong>
          <span className="ui-badge" data-tone={tone}>
            {statusLabel}
          </span>
        </div>
        <span style={{ fontFamily: "var(--ui-font-mono)", fontWeight: 600 }}>
          {uptimePercent}%
        </span>
      </header>
      <div className="ui-uptime-bars" role="group" aria-label={`${service} 可用性切片`}>
        {slices.map((slice, idx) => (
          <button
            key={slice.date + idx}
            type="button"
            className="ui-uptime-bar"
            data-status={slice.status}
            aria-label={`${slice.date} ${slice.status}`}
            onClick={() => setActiveIndex(idx === activeIndex ? null : idx)}
          />
        ))}
      </div>
      <p className="ui-uptime-detail">
        {currentSlice
          ? `${currentSlice.date} · ${currentSlice.note || currentSlice.status}`
          : "点击任意切片查看当日明细"}
      </p>
    </article>
  );
}

export interface UiStatusIslandProps {
  title: string;
  status?: "idle" | "running" | "success" | "error";
  summary?: string;
  defaultExpanded?: boolean;
  actions?: ReactNode;
  className?: string;
}

export function UiStatusIsland({
  title,
  status = "idle",
  summary,
  defaultExpanded = false,
  actions,
  className,
}: UiStatusIslandProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <aside
      className={classes("ui-status-island", className)}
      data-expanded={expanded ? "true" : "false"}
      data-status={status}
      aria-label={title}
    >
      <div className="ui-status-island-pill">
        <span>{title}</span>
        <UiButton
          size="sm"
          variant="ghost"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "收起" : "详情"}
        </UiButton>
      </div>
      {expanded && (summary || actions) ? (
        <div className="ui-status-island-body">
          {summary ? <span>{summary}</span> : null}
          {actions ? <div className="ui-actions">{actions}</div> : null}
        </div>
      ) : null}
    </aside>
  );
}

export type TaskLifecycleStatus =
  | "ready"
  | "queued"
  | "running"
  | "succeeded"
  | "failed"
  | "unknown"
  | "manual"
  | "interrupted";

export interface UiTaskLifecycleBadgeProps {
  status: TaskLifecycleStatus;
  label?: string;
  nextAction?: string;
  evidence?: string;
  onAction?: () => void;
  className?: string;
}

export function UiTaskLifecycleBadge({
  status,
  label,
  nextAction,
  evidence,
  onAction,
  className,
}: UiTaskLifecycleBadgeProps) {
  const { t } = useUiLocale();
  const resolvedLabel = label ?? t(`taskLifecycle.${status}`);

  return (
    <span className={classes("ui-task-lifecycle", className)} data-status={status} role="status">
      <span className="ui-task-lifecycle-dot" aria-hidden="true" />
      <span className="ui-task-lifecycle-label">{resolvedLabel}</span>
      {evidence ? <code className="ui-task-lifecycle-evidence">{evidence}</code> : null}
      {nextAction ? (
        <button type="button" className="ui-task-lifecycle-action" onClick={onAction}>
          {nextAction}
        </button>
      ) : null}
    </span>
  );
}
