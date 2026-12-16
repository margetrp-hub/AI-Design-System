"use client";
import { useState } from "react";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiProgress } from "../primitives/feedback.js";

export interface UiVariableChipProps {
  name: string;
  sampleValue?: string;
  required?: boolean;
  onSelect?: (name: string) => void;
  className?: string;
}

export function UiVariableChip({
  name,
  sampleValue,
  required = false,
  onSelect,
  className,
}: UiVariableChipProps) {
  return (
    <button
      type="button"
      className={classes("ui-var-chip", className)}
      onClick={() => onSelect?.(name)}
    >
      <span>{`{{${name}}}`}</span>
      {sampleValue ? <small style={{ color: "var(--ui-muted)" }}>= {sampleValue}</small> : null}
      {required ? <span style={{ color: "var(--ui-danger)" }}>*</span> : null}
    </button>
  );
}

export interface PromptVersionEntry {
  version: string;
  note: string;
  updatedAt: string;
  author?: string;
  published?: boolean;
}

export interface UiPromptVersionListProps {
  versions: ReadonlyArray<PromptVersionEntry>;
  activeVersion?: string;
  defaultActiveVersion?: string;
  onActiveChange?: (version: string) => void;
  label?: string;
  className?: string;
}

export function UiPromptVersionList({
  versions,
  activeVersion,
  defaultActiveVersion = "",
  onActiveChange,
  label = "提示词版本历史",
  className,
}: UiPromptVersionListProps) {
  const [internal, setInternal] = useState(defaultActiveVersion);
  const current = activeVersion !== undefined ? activeVersion : internal;

  const choose = (ver: string) => {
    if (activeVersion === undefined) setInternal(ver);
    onActiveChange?.(ver);
  };

  return (
    <section className={classes("ui-prompt-versions", className)} aria-label={label}>
      {versions.map((item) => (
        <button
          key={item.version}
          type="button"
          className="ui-prompt-version-row"
          aria-current={current === item.version ? "true" : undefined}
          onClick={() => choose(item.version)}
        >
          <div style={{ textAlign: "left" }}>
            <div className="ui-actions">
              <strong>{item.version}</strong>
              {item.published ? (
                <span className="ui-badge" data-tone="success">
                  线上版本
                </span>
              ) : null}
            </div>
            <small style={{ color: "var(--ui-muted)" }}>{item.note}</small>
          </div>
          <small style={{ color: "var(--ui-muted)" }}>{item.updatedAt}</small>
        </button>
      ))}
    </section>
  );
}

export interface UiEvalScoreCardProps {
  suiteName: string;
  score: number;
  passedCount: number;
  totalCount: number;
  delta?: string;
  className?: string;
}

export function UiEvalScoreCard({
  suiteName,
  score,
  passedCount,
  totalCount,
  delta,
  className,
}: UiEvalScoreCardProps) {
  const tone = score >= 85 ? "success" : score >= 65 ? "warning" : "danger";

  return (
    <article className={classes("ui-eval-card", className)} aria-label={suiteName}>
      <header className="ui-endpoint-head">
        <strong>{suiteName}</strong>
        <div className="ui-actions">
          {delta ? (
            <span className="ui-badge" data-tone="info">
              {delta}
            </span>
          ) : null}
          <span className="ui-badge" data-tone={tone}>
            {score} 分
          </span>
        </div>
      </header>
      <UiProgress
        label={`${suiteName} 通过率`}
        value={passedCount}
        max={Math.max(1, totalCount)}
      />
      <small style={{ color: "var(--ui-muted)" }}>
        通过 {passedCount} / {totalCount} 用例
      </small>
    </article>
  );
}

export interface UiMemoryItemCardProps {
  id: string;
  content: string;
  category?: string;
  confidence?: number;
  updatedAt?: string;
  onPin?: (id: string) => void;
  onForget?: (id: string) => void;
  className?: string;
}

export function UiMemoryItemCard({
  id,
  content,
  category,
  confidence,
  updatedAt,
  onPin,
  onForget,
  className,
}: UiMemoryItemCardProps) {
  return (
    <article
      className={classes("ui-memory-card", className)}
      aria-label={category || "长期记忆"}
    >
      <header className="ui-endpoint-head">
        <div className="ui-actions">
          {category ? (
            <span className="ui-badge" data-tone="info">
              {category}
            </span>
          ) : null}
          {confidence !== undefined ? (
            <small style={{ color: "var(--ui-muted)" }}>
              置信度 {Math.round(confidence * 100)}%
            </small>
          ) : null}
        </div>
        {updatedAt ? <small style={{ color: "var(--ui-muted)" }}>{updatedAt}</small> : null}
      </header>
      <p style={{ margin: 0, fontSize: "0.92em" }}>{content}</p>
      <div className="ui-actions">
        <UiButton size="sm" variant="ghost" onClick={() => onPin?.(id)}>
          置顶保留
        </UiButton>
        <UiButton size="sm" variant="danger" onClick={() => onForget?.(id)}>
          遗忘删除
        </UiButton>
      </div>
    </article>
  );
}

export interface UiWorkflowNodeCardProps {
  id: string;
  title: string;
  nodeType: string;
  status?: "idle" | "running" | "done" | "error";
  durationMs?: number;
  onInspect?: (id: string) => void;
  className?: string;
}

export function UiWorkflowNodeCard({
  id,
  title,
  nodeType,
  status = "idle",
  durationMs,
  onInspect,
  className,
}: UiWorkflowNodeCardProps) {
  const tone =
    status === "done"
      ? "success"
      : status === "running"
        ? "info"
        : status === "error"
          ? "danger"
          : "neutral";
  const label =
    status === "done"
      ? "完成"
      : status === "running"
        ? "运行"
        : status === "error"
          ? "失败"
          : "待执行";

  return (
    <article
      className={classes("ui-workflow-node", className)}
      data-status={status}
      aria-label={title}
    >
      <header className="ui-endpoint-head">
        <div className="ui-actions">
          <span className="ui-badge" data-tone="neutral">
            {nodeType}
          </span>
          <strong>{title}</strong>
        </div>
        <span className="ui-badge" data-tone={tone}>
          {label}
        </span>
      </header>
      <div className="ui-endpoint-head">
        <small style={{ color: "var(--ui-muted)" }}>
          {durationMs !== undefined ? `耗时 ${durationMs} ms` : "未触发"}
        </small>
        <UiButton size="sm" variant="ghost" onClick={() => onInspect?.(id)}>
          节点配置
        </UiButton>
      </div>
    </article>
  );
}

export interface UiKnowledgeChunkCardProps {
  source: string;
  snippet: string;
  similarity: number;
  chunkIndex?: number;
  className?: string;
}

export function UiKnowledgeChunkCard({
  source,
  snippet,
  similarity,
  chunkIndex,
  className,
}: UiKnowledgeChunkCardProps) {
  return (
    <article className={classes("ui-knowledge-chunk", className)} aria-label={source}>
      <header className="ui-endpoint-head">
        <strong>{source}</strong>
        <div className="ui-actions">
          {chunkIndex !== undefined ? (
            <small style={{ color: "var(--ui-muted)" }}>#{chunkIndex}</small>
          ) : null}
          <span className="ui-badge" data-tone="accent">
            相似度 {Math.round(similarity * 100)}%
          </span>
        </div>
      </header>
      <p style={{ margin: 0, fontSize: "0.9em", color: "var(--ui-muted)" }}>{snippet}</p>
    </article>
  );
}
