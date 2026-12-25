"use client";
import { useMemo, type CSSProperties } from "react";
import type { KineticFeel, KineticSurface } from "@ai-design-system/effects";
import { toQuietLuxuryCssVars, type QuietLuxuryPaletteId } from "@ai-design-system/tokens";
import { UiCraftCard } from "../core/kinetic-cards.js";
import { classes } from "../primitives/primitives.js";

export type ReleasePipelineStepStatus = "pending" | "running" | "completed" | "failed";
export type ReleasePipelineStatus = "idle" | "running" | "completed" | "failed";

export interface ReleasePipelineStep {
  id: string;
  label: string;
  status: ReleasePipelineStepStatus;
  duration?: string;
  activeLabel?: string;
  activeDuration?: string;
}

export interface ReleasePipelineMetric {
  label: string;
  value: string;
  mono?: boolean;
  href?: string;
}

export interface UiReleasePipelineCardProps {
  title: string;
  subtitle?: string;
  status?: ReleasePipelineStatus;
  statusLabel?: string;
  steps: ReadonlyArray<ReleasePipelineStep>;
  activeStepLabel?: string;
  activeStepDuration?: string;
  summaryTitle?: string;
  summaryMetrics?: ReadonlyArray<ReleasePipelineMetric>;
  environments?: ReadonlyArray<string>;
  environment?: string;
  onEnvironmentChange?: (env: string) => void;
  alertCount?: number;
  alertLabel?: string;
  onAlert?: () => void;
  actionLabel?: string;
  onAction?: (status: ReleasePipelineStatus) => void;
  onStepSelect?: (step: ReleasePipelineStep) => void;
  surface?: KineticSurface;
  feel?: KineticFeel;
  quietLuxury?: QuietLuxuryPaletteId;
  className?: string;
}

function safeHref(raw?: string): string | undefined {
  if (!raw) return undefined;
  return /^(https?:\/\/|\/)/i.test(raw) ? raw : undefined;
}

export function UiReleasePipelineCard({
  title,
  subtitle,
  status,
  statusLabel,
  steps,
  activeStepLabel,
  activeStepDuration,
  summaryTitle,
  summaryMetrics,
  environments,
  environment,
  onEnvironmentChange,
  alertCount = 0,
  alertLabel = "Pipeline warnings",
  onAlert,
  actionLabel,
  onAction,
  onStepSelect,
  surface = "porcelain",
  feel = "fluid",
  quietLuxury,
  className,
}: UiReleasePipelineCardProps) {
  const resolvedStatus = useMemo<ReleasePipelineStatus>(() => {
    if (status) return status;
    if (steps.some((s) => s.status === "failed")) return "failed";
    if (steps.some((s) => s.status === "running")) return "running";
    if (steps.length > 0 && steps.every((s) => s.status === "completed")) return "completed";
    return "idle";
  }, [status, steps]);

  const activeStepIndex = useMemo(() => {
    const runningIdx = steps.findIndex((s) => s.status === "running");
    if (runningIdx >= 0) return runningIdx;
    const failedIdx = steps.findIndex((s) => s.status === "failed");
    if (failedIdx >= 0) return failedIdx;
    const doneCount = steps.filter((s) => s.status === "completed").length;
    return Math.min(Math.max(0, doneCount), Math.max(0, steps.length - 1));
  }, [steps]);

  const activeStep = steps[activeStepIndex];
  const resolvedEnvironment = environment || environments?.[0] || "";

  const resolvedStatusLabel =
    statusLabel ??
    (resolvedStatus === "completed"
      ? "Released"
      : resolvedStatus === "failed"
        ? "Failed"
        : resolvedStatus === "running"
          ? `Step ${activeStepIndex + 1}/${Math.max(1, steps.length)}`
          : "Ready");

  const resolvedActionLabel =
    actionLabel ??
    (resolvedStatus === "running"
      ? "Cancel"
      : resolvedStatus === "completed" || resolvedStatus === "failed"
        ? "Reset"
        : "Deploy");

  const detailTitle =
    resolvedStatus === "running"
      ? activeStepLabel || activeStep?.activeLabel || activeStep?.label || "Running"
      : summaryTitle ||
        (resolvedStatus === "completed"
          ? resolvedEnvironment
            ? `Live on ${resolvedEnvironment.toLowerCase()}`
            : "Release live"
          : resolvedStatus === "failed"
            ? activeStep
              ? `Failed at ${activeStep.label}`
              : "Release failed"
            : "Ready to deploy");

  const detailDuration = activeStepDuration || activeStep?.activeDuration || activeStep?.duration || "";
  const cardStyle = useMemo<CSSProperties | undefined>(
    () => (quietLuxury ? (toQuietLuxuryCssVars(quietLuxury) as CSSProperties) : undefined),
    [quietLuxury],
  );
  const showSummary = resolvedStatus !== "running" && Boolean(summaryMetrics?.length);

  return (
    <UiCraftCard surface={surface} feel={feel} ariaLabel={title} className={className} style={cardStyle}>
      <article className={classes("ui-rpc")} data-status={resolvedStatus} data-feel={feel}>
        <header className="ui-rpc-head">
          <div style={{ minWidth: 0 }}>
            <h3 className="ui-rpc-title">{title}</h3>
            {subtitle ? <div className="ui-rpc-sub">{subtitle}</div> : null}
          </div>
          <span className="ui-rpc-pill" data-status={resolvedStatus} role="status" aria-live="polite">
            {resolvedStatus === "completed" ? (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path d="M2.5 6.2 4.8 8.5 9.5 3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : resolvedStatus === "running" ? (
              <svg className="ui-rpc-spin" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <circle cx="6" cy="6" r="4.4" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.5" />
                <path d="M6 1.6A4.4 4.4 0 0 1 10.4 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            ) : null}
            <span>{resolvedStatusLabel}</span>
          </span>
        </header>

        <div className="ui-rpc-steps" role="list">
          {steps.map((step) => (
            <button
              key={step.id}
              type="button"
              className="ui-rpc-step"
              role="listitem"
              data-status={step.status}
              onClick={() => onStepSelect?.(step)}
            >
              <span className="ui-rpc-dot" aria-hidden="true">
                {step.status === "completed" ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6.2 4.8 8.5 9.5 3.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : step.status === "running" ? (
                  <svg className="ui-rpc-spin" width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="6" cy="6" r="4.2" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.5" />
                    <path d="M6 1.8A4.2 4.2 0 0 1 10.2 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                ) : step.status === "failed" ? (
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                    <path d="M3.2 3.2 8.8 8.8M8.8 3.2 3.2 8.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                ) : (
                  <span style={{ width: 5, height: 5, borderRadius: "var(--ui-radius-pill)", background: "currentColor", opacity: 0.45 }} />
                )}
              </span>
              <span className="ui-rpc-lbl">{step.label}</span>
              {step.duration ? <span className="ui-rpc-dur">{step.duration}</span> : null}
            </button>
          ))}
        </div>

        <section className="ui-rpc-panel" data-status={resolvedStatus}>
          <div className="ui-rpc-live">
            <strong style={{ fontWeight: 500 }}>{detailTitle}</strong>
            {resolvedStatus === "running" && detailDuration ? <span className="ui-rpc-dur">{detailDuration}</span> : null}
          </div>
          <div className="ui-k-drawer" data-open={String(showSummary)}>
            <div>
              {summaryMetrics?.length ? (
                <div className="ui-rpc-grid">
                  {summaryMetrics.map((m) => {
                    const href = safeHref(m.href);
                    const valStyle = m.mono
                      ? { fontFamily: "var(--ui-font-mono, ui-monospace, monospace)" }
                      : undefined;
                    return (
                      <div key={m.label} className="ui-rpc-metric">
                        <span>{m.label}</span>
                        {href ? (
                          <a href={href} target="_blank" rel="noopener noreferrer" style={valStyle}>
                            {m.value}
                          </a>
                        ) : (
                          <strong style={valStyle}>{m.value}</strong>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <footer className="ui-rpc-foot">
          {environments?.length ? (
            <div className="ui-rpc-envs" role="group" aria-label="Target environment">
              {environments.map((env) => (
                <button
                  key={env}
                  type="button"
                  className="ui-rpc-env"
                  aria-pressed={resolvedEnvironment === env}
                  onClick={() => onEnvironmentChange?.(env)}
                >
                  {env}
                </button>
              ))}
            </div>
          ) : null}
          <div className="ui-rpc-acts">
            {alertCount > 0 ? (
              <button type="button" className="ui-k-btn" aria-label={alertLabel} onClick={onAlert}>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 2.4 14 13.2H2L8 2.4Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                  <path d="M8 6.4v3.2M8 11.4h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                {alertCount > 1 ? <span>{alertCount}</span> : null}
              </button>
            ) : null}
            <button type="button" className="ui-k-btn" data-variant="solid" onClick={() => onAction?.(resolvedStatus)}>
              {resolvedActionLabel}
            </button>
          </div>
        </footer>
      </article>
    </UiCraftCard>
  );
}
