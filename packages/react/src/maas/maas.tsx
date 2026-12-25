"use client";
import { useMemo, useState } from "react";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiCopyButton, UiProgress } from "../primitives/feedback.js";

export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  contextWindow?: string;
  pricingLabel?: string;
  capabilities?: ReadonlyArray<string>;
  status?: "available" | "degraded" | "unavailable";
}

export interface UiModelSelectorProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  models: ReadonlyArray<ModelOption>;
  searchable?: boolean;
  label?: string;
  className?: string;
}

export function UiModelSelector({
  value,
  defaultValue = "",
  onValueChange,
  models,
  searchable = true,
  label = "模型选择",
  className,
}: UiModelSelectorProps) {
  const [internal, setInternal] = useState(defaultValue);
  const [query, setQuery] = useState("");
  const current = value !== undefined ? value : internal;

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<string, ModelOption[]>();
    for (const item of models) {
      if (
        q &&
        ![item.name, item.provider, ...(item.capabilities ?? [])]
          .join(" ")
          .toLowerCase()
          .includes(q)
      ) {
        continue;
      }
      const list = map.get(item.provider) ?? [];
      list.push(item);
      map.set(item.provider, list);
    }
    return Array.from(map.entries());
  }, [models, query]);

  const choose = (id: string) => {
    if (value === undefined) setInternal(id);
    onValueChange?.(id);
  };

  return (
    <section className={classes("ui-model-selector", className)} aria-label={label}>
      {searchable ? (
        <input
          type="search"
          className="ui-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="筛选模型名称或能力…"
          aria-label={`${label}搜索`}
        />
      ) : null}
      {grouped.map(([provider, list]) => (
        <div key={provider} className="ui-model-group">
          <h4 className="ui-model-group-title">{provider}</h4>
          {list.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ui-model-option"
              aria-pressed={current === item.id}
              disabled={item.status === "unavailable"}
              onClick={() => choose(item.id)}
            >
              <div>
                <strong>{item.name}</strong>
                <div className="ui-model-caps">
                  {(item.capabilities ?? []).map((cap) => (
                    <span key={cap} className="ui-badge" data-tone="neutral">
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
              <div className="ui-model-meta">
                {item.contextWindow ? <span>{item.contextWindow}</span> : null}
                {item.pricingLabel ? <span>{item.pricingLabel}</span> : null}
                {item.status && item.status !== "available" ? (
                  <span
                    className="ui-badge"
                    data-tone={item.status === "degraded" ? "warning" : "danger"}
                  >
                    {item.status === "degraded" ? "降级" : "不可用"}
                  </span>
                ) : null}
              </div>
            </button>
          ))}
        </div>
      ))}
    </section>
  );
}

export interface PricingRow {
  id: string;
  model: string;
  provider: string;
  inputPrice: string;
  outputPrice: string;
  cachePrice?: string;
  multiplier?: string;
  unit?: string;
  effectiveAt?: string;
}

export interface UiPricingMatrixProps {
  rows: ReadonlyArray<PricingRow>;
  searchable?: boolean;
  label?: string;
  className?: string;
}

export function UiPricingMatrix({
  rows,
  searchable = true,
  label = "模型价格与倍率矩阵",
  className,
}: UiPricingMatrixProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.model, r.provider, r.unit ?? ""].join(" ").toLowerCase().includes(q),
    );
  }, [rows, query]);

  return (
    <section className={classes("ui-pricing-matrix", className)} aria-label={label}>
      {searchable ? (
        <input
          type="search"
          className="ui-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="筛选模型或计费供应商…"
          aria-label={`${label}过滤`}
        />
      ) : null}
      <table className="ui-pricing-table">
        <thead>
          <tr>
            <th>模型</th>
            <th>供应商</th>
            <th className="ui-pricing-num">输入</th>
            <th className="ui-pricing-num">输出</th>
            <th className="ui-pricing-num">缓存</th>
            <th className="ui-pricing-num">倍率</th>
            <th>单位</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((row) => (
            <tr key={row.id}>
              <td>
                <strong>{row.model}</strong>
                {row.effectiveAt ? (
                  <small style={{ display: "block", color: "var(--ui-muted)" }}>
                    生效 {row.effectiveAt}
                  </small>
                ) : null}
              </td>
              <td>{row.provider}</td>
              <td className="ui-pricing-num">{row.inputPrice}</td>
              <td className="ui-pricing-num">{row.outputPrice}</td>
              <td className="ui-pricing-num">{row.cachePrice || "—"}</td>
              <td className="ui-pricing-num">{row.multiplier || "1.0x"}</td>
              <td>{row.unit || "/ 1M tokens"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export interface UiSecretFieldProps {
  label: string;
  secret: string;
  maskedPreview?: string;
  scopes?: ReadonlyArray<string>;
  lastUsed?: string;
  rotatable?: boolean;
  revokable?: boolean;
  onRotate?: () => void;
  onRevoke?: () => void;
  className?: string;
}

export function UiSecretField({
  label,
  secret,
  maskedPreview,
  scopes = [],
  lastUsed,
  rotatable = false,
  revokable = false,
  onRotate,
  onRevoke,
  className,
}: UiSecretFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const maskedText = useMemo(() => {
    if (maskedPreview) return maskedPreview;
    if (secret.length <= 8) return "••••••••";
    return `${secret.slice(0, 4)}••••${secret.slice(-4)}`;
  }, [maskedPreview, secret]);

  return (
    <section className={classes("ui-secret-field", className)} aria-label={label}>
      <header className="ui-secret-row">
        <strong>{label}</strong>
        <div className="ui-actions">
          <UiButton size="sm" variant="ghost" onClick={() => setRevealed((v) => !v)}>
            {revealed ? "隐藏" : "显示"}
          </UiButton>
          <UiCopyButton text={secret} label="复制凭据" />
          {rotatable ? (
            <UiButton size="sm" variant="secondary" onClick={onRotate}>
              轮换
            </UiButton>
          ) : null}
          {revokable ? (
            <UiButton size="sm" variant="danger" onClick={onRevoke}>
              吊销
            </UiButton>
          ) : null}
        </div>
      </header>
      <code className="ui-secret-value">{revealed ? secret : maskedText}</code>
      {scopes.length || lastUsed ? (
        <div className="ui-secret-scopes">
          {scopes.map((scope) => (
            <span key={scope} className="ui-badge" data-tone="neutral">
              {scope}
            </span>
          ))}
          {lastUsed ? <span className="ui-secret-meta">最近使用：{lastUsed}</span> : null}
        </div>
      ) : null}
    </section>
  );
}

export interface UiEndpointCardProps {
  name: string;
  baseUrl: string;
  region?: string;
  status?: "healthy" | "degraded" | "offline" | "unknown";
  latencyMs?: number;
  modelsCount?: number;
  onTest?: () => void;
  onConfigure?: () => void;
  className?: string;
}

const ENDPOINT_TONE = {
  healthy: "success",
  degraded: "warning",
  offline: "danger",
  unknown: "neutral",
} as const;

const ENDPOINT_LABEL = {
  healthy: "健康",
  degraded: "延迟升高",
  offline: "离线",
  unknown: "未探测",
} as const;

export function UiEndpointCard({
  name,
  baseUrl,
  region,
  status = "unknown",
  latencyMs,
  modelsCount,
  onTest,
  onConfigure,
  className,
}: UiEndpointCardProps) {
  return (
    <article className={classes("ui-endpoint-card", className)} aria-label={name}>
      <header className="ui-endpoint-head">
        <strong>{name}</strong>
        <span className="ui-badge" data-tone={ENDPOINT_TONE[status]}>
          {ENDPOINT_LABEL[status]}
        </span>
      </header>
      <p className="ui-endpoint-url">{baseUrl}</p>
      <div className="ui-model-meta">
        {region ? <span>区域：{region}</span> : null}
        {latencyMs !== undefined ? <span>延迟：{latencyMs} ms</span> : null}
        {modelsCount !== undefined ? <span>模型数：{modelsCount}</span> : null}
      </div>
      <div className="ui-actions">
        <UiButton size="sm" variant="secondary" onClick={onTest}>
          连通探测
        </UiButton>
        <UiButton size="sm" variant="ghost" onClick={onConfigure}>
          配置
        </UiButton>
      </div>
    </article>
  );
}

export interface RoutingTarget {
  id: string;
  name: string;
  weight: number;
  fallback?: boolean;
}

export interface UiRoutingRuleCardProps {
  name: string;
  strategy: "weighted" | "failover" | "latency" | "cost";
  enabled?: boolean;
  targets: ReadonlyArray<RoutingTarget>;
  onToggle?: () => void;
  onEdit?: () => void;
  className?: string;
}

export function UiRoutingRuleCard({
  name,
  strategy,
  enabled = true,
  targets,
  onToggle,
  onEdit,
  className,
}: UiRoutingRuleCardProps) {
  return (
    <article className={classes("ui-routing-card", className)} aria-label={name}>
      <header className="ui-endpoint-head">
        <div className="ui-actions">
          <strong>{name}</strong>
          <span className="ui-badge" data-tone="info">
            {strategy}
          </span>
        </div>
        <span className="ui-badge" data-tone={enabled ? "success" : "neutral"}>
          {enabled ? "启用" : "停用"}
        </span>
      </header>
      <ul
        style={{
          margin: 0,
          paddingLeft: "var(--ui-space-4)",
          display: "grid",
          gap: "var(--ui-space-1)",
          fontSize: "var(--ui-font-caption)",
        }}
      >
        {targets.map((target) => (
          <li key={target.id}>
            {target.name} · 权重 {target.weight}%{" "}
            {target.fallback ? (
              <span className="ui-badge" data-tone="warning">
                备援
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="ui-actions">
        <UiButton size="sm" variant="secondary" onClick={onToggle}>
          {enabled ? "暂停规则" : "启用规则"}
        </UiButton>
        <UiButton size="sm" variant="ghost" onClick={onEdit}>
          编辑路由
        </UiButton>
      </div>
    </article>
  );
}

export interface UiQuotaGaugeProps {
  label: string;
  used: number;
  limit: number;
  unit?: string;
  resetHint?: string;
  className?: string;
}

export function UiQuotaGauge({
  label,
  used,
  limit,
  unit = "",
  resetHint,
  className,
}: UiQuotaGaugeProps) {
  const toneColor = useMemo(() => {
    if (limit <= 0) return undefined;
    const ratio = used / limit;
    if (ratio >= 0.9) return "rose" as const;
    if (ratio >= 0.75) return "amber" as const;
    return "teal" as const;
  }, [used, limit]);

  return (
    <section className={classes("ui-quota-gauge", className)} aria-label={label}>
      <UiProgress label={label} value={used} max={limit} color={toneColor} />
      <div className="ui-quota-numbers">
        <span>
          已用 {used.toLocaleString()} {unit}
        </span>
        <span>
          配额上限 {limit.toLocaleString()} {unit}
        </span>
      </div>
      {resetHint ? <small style={{ color: "var(--ui-muted)" }}>{resetHint}</small> : null}
    </section>
  );
}
