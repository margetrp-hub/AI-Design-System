"use client";
import { useMemo } from "react";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiProgress } from "../primitives/feedback.js";

export interface LogStreamLine {
  id: string;
  time: string;
  level: "info" | "warn" | "error";
  message: string;
}

export interface UiLogStreamPanelProps {
  lines: ReadonlyArray<LogStreamLine>;
  title?: string;
  className?: string;
}

export function UiLogStreamPanel({
  lines,
  title = "实时日志流",
  className,
}: UiLogStreamPanelProps) {
  return (
    <section className={classes("ui-log-stream", className)} aria-label={title}>
      {lines.map((line) => (
        <div key={line.id} className="ui-log-line" data-level={line.level}>
          <span style={{ color: "var(--ui-muted)", flexShrink: 0 }}>{line.time}</span>
          <span style={{ fontWeight: 600, minWidth: 44 }}>
            [{line.level.toUpperCase()}]
          </span>
          <span>{line.message}</span>
        </div>
      ))}
    </section>
  );
}

export interface UiMetricSparkCardProps {
  label: string;
  value: string | number;
  points: ReadonlyArray<number>;
  delta?: string;
  tone?: "neutral" | "success" | "warning" | "danger";
  className?: string;
}

export function UiMetricSparkCard({
  label,
  value,
  points,
  delta,
  tone = "neutral",
  className,
}: UiMetricSparkCardProps) {
  const polylinePoints = useMemo(() => {
    if (!points.length) return "";
    const min = Math.min(...points);
    const max = Math.max(...points);
    const span = Math.max(1e-6, max - min);
    return points
      .map((p, idx) => {
        const x = (idx / Math.max(1, points.length - 1)) * 120;
        const y = 26 - ((p - min) / span) * 22;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [points]);

  return (
    <article className={classes("ui-spark-card", className)} aria-label={label}>
      <div className="ui-endpoint-head">
        <span style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {label}
        </span>
        {delta ? (
          <span className="ui-badge" data-tone={tone}>
            {delta}
          </span>
        ) : null}
      </div>
      <div className="ui-endpoint-head">
        <strong style={{ fontFamily: "var(--ui-font-mono)", fontSize: "var(--ui-font-xl)" }}>
          {value}
        </strong>
        <svg width="120" height="28" viewBox="0 0 120 28" aria-hidden="true">
          <polyline
            fill="none"
            stroke="var(--ui-accent)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        </svg>
      </div>
    </article>
  );
}

export interface PipelineStage {
  id: string;
  name: string;
  status: "pending" | "running" | "success" | "failed";
  duration?: string;
}

export interface UiPipelineStageBarProps {
  title: string;
  stages: ReadonlyArray<PipelineStage>;
  className?: string;
}

export function UiPipelineStageBar({
  title,
  stages,
  className,
}: UiPipelineStageBarProps) {
  return (
    <section className={classes("ui-pipeline-bar", className)} aria-label={title}>
      <strong>{title}</strong>
      <div className="ui-pipeline-stages">
        {stages.map((stage) => (
          <div key={stage.id} className="ui-pipeline-stage" data-status={stage.status}>
            <span>{stage.name}</span>
            {stage.duration ? (
              <small style={{ color: "var(--ui-muted)" }}>{stage.duration}</small>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

export interface UiBatchProgressCardProps {
  jobName: string;
  completed: number;
  failed?: number;
  total: number;
  cancellable?: boolean;
  onCancel?: () => void;
  className?: string;
}

export function UiBatchProgressCard({
  jobName,
  completed,
  failed,
  total,
  cancellable = false,
  onCancel,
  className,
}: UiBatchProgressCardProps) {
  return (
    <article className={classes("ui-batch-card", className)} aria-label={jobName}>
      <header className="ui-endpoint-head">
        <strong>{jobName}</strong>
        {cancellable ? (
          <UiButton size="sm" variant="ghost" onClick={onCancel}>
            中止批次
          </UiButton>
        ) : null}
      </header>
      <UiProgress label={jobName} value={completed} max={Math.max(1, total)} />
      <div className="ui-model-meta">
        <span>
          已完成 {completed} / {total}
        </span>
        {failed ? <span style={{ color: "var(--ui-danger)" }}>失败 {failed}</span> : null}
      </div>
    </article>
  );
}

export interface DiagnosticBucket {
  label: string;
  count: number;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
}

export interface UiDiagnosticBucketsProps {
  title?: string;
  buckets: ReadonlyArray<DiagnosticBucket>;
  className?: string;
}

export function UiDiagnosticBuckets({
  title = "诊断分布统计",
  buckets,
  className,
}: UiDiagnosticBucketsProps) {
  return (
    <section className={classes("ui-diag-buckets", className)} aria-label={title}>
      <strong>{title}</strong>
      <div className="ui-actions">
        {buckets.map((item) => (
          <span
            key={item.label}
            className="ui-badge"
            data-tone={item.tone ?? "neutral"}
          >
            {item.label} · {item.count}
          </span>
        ))}
      </div>
    </section>
  );
}

export interface UiHeartbeatDotProps {
  label: string;
  status?: "alive" | "degraded" | "dead";
  className?: string;
}

export function UiHeartbeatDot({
  label,
  status = "alive",
  className,
}: UiHeartbeatDotProps) {
  return (
    <span className={classes("ui-heartbeat-dot", className)} data-status={status}>
      {label}
    </span>
  );
}

export interface UiIncidentBannerProps {
  incidentId: string;
  title: string;
  impact: string;
  startedAt: string;
  onViewStatus?: (id: string) => void;
  className?: string;
}

export function UiIncidentBanner({
  incidentId,
  title,
  impact,
  startedAt,
  onViewStatus,
  className,
}: UiIncidentBannerProps) {
  return (
    <aside className={classes("ui-incident-banner", className)} aria-label={title} role="alert">
      <div style={{ display: "grid", gap: "var(--ui-space-05)" }}>
        <strong>
          {title} ({incidentId})
        </strong>
        <small>
          影响范围：{impact} · 开始时间 {startedAt}
        </small>
      </div>
      <UiButton size="sm" variant="danger" onClick={() => onViewStatus?.(incidentId)}>
        查看通告
      </UiButton>
    </aside>
  );
}

export interface UiCronPreviewProps {
  expression: string;
  humanSummary: string;
  nextRunAt?: string;
  className?: string;
}

export function UiCronPreview({
  expression,
  humanSummary,
  nextRunAt,
  className,
}: UiCronPreviewProps) {
  return (
    <div className={classes("ui-cron-preview", className)}>
      <div className="ui-actions">
        <code>{expression}</code>
        <span>{humanSummary}</span>
      </div>
      {nextRunAt ? (
        <small style={{ color: "var(--ui-muted)" }}>下次触发：{nextRunAt}</small>
      ) : null}
    </div>
  );
}

export interface UiQuotaAlertStripProps {
  resource: string;
  percentUsed: number;
  ctaLabel?: string;
  onUpgrade?: () => void;
  className?: string;
}

export function UiQuotaAlertStrip({
  resource,
  percentUsed,
  ctaLabel = "扩容配额",
  onUpgrade,
  className,
}: UiQuotaAlertStripProps) {
  return (
    <div className={classes("ui-quota-strip", className)} role="status">
      <span>
        <strong>{resource}</strong> 配额已使用 <strong>{percentUsed}%</strong>
      </span>
      <UiButton size="sm" variant="secondary" onClick={onUpgrade}>
        {ctaLabel}
      </UiButton>
    </div>
  );
}

export interface HealthCheckItem {
  id: string;
  name: string;
  status: "pass" | "warn" | "fail";
  latencyMs?: number;
}

export interface UiHealthCheckListProps {
  title?: string;
  checks: ReadonlyArray<HealthCheckItem>;
  className?: string;
}

export function UiHealthCheckList({
  title = "系统健康检查",
  checks,
  className,
}: UiHealthCheckListProps) {
  return (
    <section className={classes("ui-health-list", className)} aria-label={title}>
      <strong>{title}</strong>
      {checks.map((item) => (
        <div
          key={item.id}
          className="ui-endpoint-head"
          style={{ fontSize: "var(--ui-font-caption)" }}
        >
          <span>{item.name}</span>
          <div className="ui-actions">
            {item.latencyMs !== undefined ? (
              <small style={{ color: "var(--ui-muted)" }}>{item.latencyMs} ms</small>
            ) : null}
            <span
              className="ui-badge"
              data-tone={
                item.status === "pass"
                  ? "success"
                  : item.status === "warn"
                    ? "warning"
                    : "danger"
              }
            >
              {item.status === "pass" ? "正常" : item.status === "warn" ? "预警" : "故障"}
            </span>
          </div>
        </div>
      ))}
    </section>
  );
}
