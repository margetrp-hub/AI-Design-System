"use client";
import { useState } from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface ContextSegment {
  label: string;
  tokens: number;
  tone?: "accent" | "info" | "warning" | "neutral";
}

export interface UiContextMeterProps {
  used: number;
  limit: number;
  segments?: ReadonlyArray<ContextSegment>;
  label?: string;
  className?: string;
}

export function UiContextMeter({
  used,
  limit,
  segments = [],
  label = "上下文窗口占用",
  className,
}: UiContextMeterProps) {
  const safeLimit = Math.max(1, limit);
  const ratio = Math.min(100, Math.round((used / safeLimit) * 100));
  const resolvedSegments: ReadonlyArray<ContextSegment> = segments.length
    ? segments
    : [{ label: "已占用", tokens: used, tone: ratio >= 85 ? "warning" : "accent" }];

  return (
    <section className={classes("ui-context-meter", className)} aria-label={label}>
      <div className="ui-context-head">
        <strong>{label}</strong>
        <span>
          {used.toLocaleString()} / {limit.toLocaleString()} tokens ({ratio}%)
        </span>
      </div>
      <div className="ui-context-bar" role="progressbar" aria-valuenow={used} aria-valuemax={safeLimit}>
        {resolvedSegments.map((seg, idx) => (
          <span
            key={idx}
            className="ui-context-seg"
            data-tone={seg.tone ?? "accent"}
            style={{ width: `${Math.min(100, (seg.tokens / safeLimit) * 100)}%` }}
            title={`${seg.label}: ${seg.tokens.toLocaleString()}`}
          />
        ))}
      </div>
      <div className="ui-context-legend">
        {resolvedSegments.map((seg, idx) => (
          <span key={idx}>
            {seg.label} {seg.tokens.toLocaleString()}
          </span>
        ))}
      </div>
    </section>
  );
}

export interface AgentQueueItem {
  id: string;
  agent: string;
  task: string;
  status: "queued" | "running" | "approval" | "done" | "error";
  elapsed?: string;
}

export interface UiAgentQueueProps {
  title?: string;
  items: ReadonlyArray<AgentQueueItem>;
  onSelect?: (id: string) => void;
  className?: string;
}

const QUEUE_STATUS_LABEL = {
  queued: "排队中",
  running: "执行中",
  approval: "待审批",
  done: "已完成",
  error: "异常",
} as const;

const QUEUE_STATUS_TONE = {
  queued: "neutral",
  running: "info",
  approval: "warning",
  done: "success",
  error: "danger",
} as const;

export function UiAgentQueue({
  title = "并发 Agent 任务队列",
  items,
  onSelect,
  className,
}: UiAgentQueueProps) {
  return (
    <section className={classes("ui-agent-queue", className)} aria-label={title}>
      <header className="ui-agent-queue-head">
        <span>{title}</span>
        <span className="ui-badge" data-tone="neutral">
          {items.length} 项
        </span>
      </header>
      <ul className="ui-agent-queue-list">
        {items.map((item) => (
          <li
            key={item.id}
            className="ui-agent-queue-item"
            data-status={item.status}
          >
            <div>
              <strong>{item.agent}</strong> · <span>{item.task}</span>
              {item.elapsed ? (
                <small style={{ marginLeft: "var(--ui-space-2)", color: "var(--ui-muted)" }}>{item.elapsed}</small>
              ) : null}
            </div>
            <div className="ui-actions">
              <span className="ui-badge" data-tone={QUEUE_STATUS_TONE[item.status]}>
                {QUEUE_STATUS_LABEL[item.status]}
              </span>
              {onSelect ? (
                <UiButton size="sm" variant="ghost" onClick={() => onSelect(item.id)}>
                  查看
                </UiButton>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface UiAgentHandoffCardProps {
  fromAgent: string;
  toAgent: string;
  reason: string;
  contextSummary?: string;
  timestamp?: string;
  onInspect?: () => void;
  className?: string;
}

export function UiAgentHandoffCard({
  fromAgent,
  toAgent,
  reason,
  contextSummary,
  timestamp,
  onInspect,
  className,
}: UiAgentHandoffCardProps) {
  return (
    <article className={classes("ui-handoff-card", className)} aria-label={`${fromAgent} 转交 ${toAgent}`}>
      <header className="ui-handoff-route">
        <span>
          {fromAgent} → {toAgent}
        </span>
        {timestamp ? <small style={{ color: "var(--ui-muted)" }}>{timestamp}</small> : null}
      </header>
      <div>
        <strong style={{ fontSize: "var(--ui-font-caption)" }}>{reason}</strong>
        {contextSummary ? <p className="ui-handoff-summary">{contextSummary}</p> : null}
      </div>
      {onInspect ? (
        <div className="ui-actions">
          <UiButton size="sm" variant="ghost" onClick={onInspect}>
            查看交接上下文
          </UiButton>
        </div>
      ) : null}
    </article>
  );
}

export interface PromptCompareVariant {
  id: string;
  title: string;
  model?: string;
  output: string;
  latencyMs?: number;
  tokens?: number;
}

export interface UiPromptCompareProps {
  variants: ReadonlyArray<PromptCompareVariant>;
  selected?: string;
  defaultSelected?: string;
  onSelectedChange?: (id: string) => void;
  label?: string;
  className?: string;
}

export function UiPromptCompare({
  variants,
  selected,
  defaultSelected = "",
  onSelectedChange,
  label = "输出对比评估",
  className,
}: UiPromptCompareProps) {
  const [internal, setInternal] = useState(defaultSelected);
  const current = selected !== undefined ? selected : internal;

  const choose = (id: string) => {
    if (selected === undefined) setInternal(id);
    onSelectedChange?.(id);
  };

  return (
    <section className={classes("ui-prompt-compare", className)} aria-label={label}>
      <div className="ui-prompt-compare-grid">
        {variants.map((item) => {
          const isSelected = current === item.id;
          return (
            <article
              key={item.id}
              className="ui-prompt-compare-col"
              data-selected={isSelected ? "true" : undefined}
            >
              <header className="ui-endpoint-head">
                <strong>{item.title}</strong>
                {item.model ? (
                  <span className="ui-badge" data-tone="neutral">
                    {item.model}
                  </span>
                ) : null}
              </header>
              <p style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: "0.92em" }}>
                {item.output}
              </p>
              <div className="ui-model-meta">
                {item.latencyMs !== undefined ? <span>耗时 {item.latencyMs} ms</span> : null}
                {item.tokens !== undefined ? <span>{item.tokens} tokens</span> : null}
              </div>
              <div className="ui-actions">
                <UiButton
                  size="sm"
                  variant={isSelected ? "primary" : "secondary"}
                  onClick={() => choose(item.id)}
                >
                  {isSelected ? "已选定" : "采纳此版本"}
                </UiButton>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
