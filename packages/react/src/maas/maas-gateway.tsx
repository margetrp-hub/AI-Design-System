"use client";
import { useState } from "react";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiCopyButton } from "../primitives/feedback.js";

export interface UiRateLimitBadgeProps {
  metric?: "RPM" | "TPM" | "RPD" | "CONCURRENCY";
  remaining: number;
  limit: number;
  resetSeconds?: number;
  className?: string;
}

export function UiRateLimitBadge({
  metric = "RPM",
  remaining,
  limit,
  resetSeconds,
  className,
}: UiRateLimitBadgeProps) {
  const status =
    remaining <= 0
      ? "exhausted"
      : limit > 0 && remaining / limit <= 0.15
        ? "throttled"
        : "ok";

  return (
    <span className={classes("ui-ratelimit-badge", className)} data-status={status}>
      <strong>{metric}</strong>
      <span>
        {remaining} / {limit}
      </span>
      {resetSeconds !== undefined ? <small>{resetSeconds}s 后重置</small> : null}
    </span>
  );
}

export interface UiTokenBreakdownProps {
  inputTokens: number;
  outputTokens: number;
  cachedTokens?: number;
  label?: string;
  className?: string;
}

export function UiTokenBreakdown({
  inputTokens,
  outputTokens,
  cachedTokens = 0,
  label = "Token 用量构成",
  className,
}: UiTokenBreakdownProps) {
  const total = Math.max(1, inputTokens + outputTokens + cachedTokens);

  return (
    <section className={classes("ui-token-breakdown", className)} aria-label={label}>
      <div className="ui-quota-numbers">
        <strong>{label}</strong>
        <span>合计 {(inputTokens + outputTokens + cachedTokens).toLocaleString()} tokens</span>
      </div>
      <div className="ui-token-bar" role="img" aria-label={`${label} 分布条`}>
        <span
          style={{
            width: `${(inputTokens / total) * 100}%`,
            background: "var(--ui-category-blue-solid)",
          }}
        />
        <span
          style={{
            width: `${(outputTokens / total) * 100}%`,
            background: "var(--ui-category-teal-solid)",
          }}
        />
        {cachedTokens > 0 ? (
          <span
            style={{
              width: `${(cachedTokens / total) * 100}%`,
              background: "var(--ui-category-amber-solid)",
            }}
          />
        ) : null}
      </div>
      <div className="ui-model-meta">
        <span>输入：{inputTokens.toLocaleString()}</span>
        <span>输出：{outputTokens.toLocaleString()}</span>
        {cachedTokens > 0 ? <span>缓存命中：{cachedTokens.toLocaleString()}</span> : null}
      </div>
    </section>
  );
}

export interface UiWebhookLogRowProps {
  eventId: string;
  eventName: string;
  statusCode: number;
  latencyMs?: number;
  timestamp: string;
  payload?: string;
  onReplay?: (id: string) => void;
  className?: string;
}

export function UiWebhookLogRow({
  eventId,
  eventName,
  statusCode,
  latencyMs,
  timestamp,
  payload = "",
  onReplay,
  className,
}: UiWebhookLogRowProps) {
  const [open, setOpen] = useState(false);
  const tone =
    statusCode >= 200 && statusCode < 300
      ? "success"
      : statusCode >= 400
        ? "danger"
        : "warning";

  return (
    <article className={classes("ui-webhook-row", className)} aria-label={eventName}>
      <div className="ui-webhook-summary">
        <div className="ui-actions">
          <span className="ui-badge" data-tone={tone}>
            HTTP {statusCode}
          </span>
          <strong>{eventName}</strong>
          <small style={{ color: "var(--ui-muted)" }}>{timestamp}</small>
        </div>
        <div className="ui-actions">
          {latencyMs !== undefined ? (
            <small style={{ color: "var(--ui-muted)" }}>{latencyMs} ms</small>
          ) : null}
          {payload ? (
            <UiButton
              size="sm"
              variant="ghost"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "收起载荷" : "查看载荷"}
            </UiButton>
          ) : null}
          <UiButton size="sm" variant="secondary" onClick={() => onReplay?.(eventId)}>
            重放
          </UiButton>
        </div>
      </div>
      {open && payload ? (
        <pre className="ui-webhook-payload">
          <code>{payload}</code>
        </pre>
      ) : null}
    </article>
  );
}

export interface UiProxyNodeCardProps {
  name: string;
  protocol: string;
  exitIp?: string;
  region?: string;
  status?: "online" | "slow" | "down" | "unknown";
  latencyMs?: number;
  onProbe?: () => void;
  className?: string;
}

export function UiProxyNodeCard({
  name,
  protocol,
  exitIp,
  region,
  status = "unknown",
  latencyMs,
  onProbe,
  className,
}: UiProxyNodeCardProps) {
  const tone =
    status === "online"
      ? "success"
      : status === "slow"
        ? "warning"
        : status === "down"
          ? "danger"
          : "neutral";
  const label =
    status === "online"
      ? "畅通"
      : status === "slow"
        ? "高延迟"
        : status === "down"
          ? "不可达"
          : "未检测";

  return (
    <article className={classes("ui-proxy-card", className)} aria-label={name}>
      <header className="ui-endpoint-head">
        <div className="ui-actions">
          <strong>{name}</strong>
          <span className="ui-badge" data-tone="neutral">
            {protocol}
          </span>
        </div>
        <span className="ui-badge" data-tone={tone}>
          {label}
        </span>
      </header>
      <div className="ui-model-meta">
        {region ? <span>区域：{region}</span> : null}
        {exitIp ? <span>出口：{exitIp}</span> : null}
        {latencyMs !== undefined ? <span>握手：{latencyMs} ms</span> : null}
      </div>
      <div className="ui-actions">
        <UiButton size="sm" variant="secondary" onClick={onProbe}>
          探测节点
        </UiButton>
      </div>
    </article>
  );
}

export interface UiProviderBadgeProps {
  provider: string;
  status?: "active" | "degraded" | "paused";
  region?: string;
  className?: string;
}

export function UiProviderBadge({
  provider,
  status,
  region,
  className,
}: UiProviderBadgeProps) {
  return (
    <span className={classes("ui-provider-badge", className)}>
      <span>{provider}</span>
      {region ? (
        <span style={{ fontWeight: 400, color: "var(--ui-muted)" }}>· {region}</span>
      ) : null}
      {status ? (
        <span
          className="ui-badge"
          data-tone={
            status === "active" ? "success" : status === "degraded" ? "warning" : "neutral"
          }
        >
          {status === "active" ? "正常" : status === "degraded" ? "受限" : "暂停"}
        </span>
      ) : null}
    </span>
  );
}

export interface CodeSnippetTab {
  id: string;
  label: string;
  code: string;
}

export interface UiCurlPreviewProps {
  title?: string;
  snippets: ReadonlyArray<CodeSnippetTab>;
  className?: string;
}

export function UiCurlPreview({
  title = "SDK 调用示例",
  snippets,
  className,
}: UiCurlPreviewProps) {
  const [activeId, setActiveId] = useState(snippets[0]?.id ?? "");
  const current = snippets.find((s) => s.id === activeId) ?? snippets[0];

  return (
    <section className={classes("ui-curl-preview", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <div className="ui-actions">
          {snippets.map((tab) => (
            <UiButton
              key={tab.id}
              size="sm"
              variant={current?.id === tab.id ? "primary" : "ghost"}
              onClick={() => setActiveId(tab.id)}
            >
              {tab.label}
            </UiButton>
          ))}
          {current ? <UiCopyButton text={current.code} label="复制示例" /> : null}
        </div>
      </header>
      {current ? (
        <pre className="ui-curl-pre">
          <code>{current.code}</code>
        </pre>
      ) : null}
    </section>
  );
}
