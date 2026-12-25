"use client";
import { useState, type ReactNode } from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface EntityFact {
  label: string;
  value: string;
}

export interface UiEntityBannerProps {
  title: string;
  subtitle?: string;
  identifier?: string;
  status?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  facts?: ReadonlyArray<EntityFact>;
  actions?: ReactNode;
  className?: string;
}

export function UiEntityBanner({
  title,
  subtitle,
  identifier,
  status,
  tone = "neutral",
  facts = [],
  actions,
  className,
}: UiEntityBannerProps) {
  return (
    <section className={classes("ui-entity-banner", className)} aria-label={title}>
      <div style={{ display: "grid", gap: "var(--ui-space-1)" }}>
        <div className="ui-actions">
          <strong>{title}</strong>
          {identifier ? (
            <span className="ui-badge" data-tone="neutral">
              {identifier}
            </span>
          ) : null}
          {status ? (
            <span className="ui-badge" data-tone={tone}>
              {status}
            </span>
          ) : null}
        </div>
        {subtitle || facts.length ? (
          <div className="ui-entity-meta">
            {subtitle ? <span>{subtitle}</span> : null}
            {facts.map((fact) => (
              <span key={fact.label}>
                {fact.label}：<strong>{fact.value}</strong>
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {actions ? <div className="ui-actions">{actions}</div> : null}
    </section>
  );
}

export interface UiTelemetryTileProps {
  label: string;
  value: string | number;
  unit?: string;
  severity?: "normal" | "warning" | "critical";
  rangeHint?: string;
  updatedAt?: string;
  className?: string;
}

export function UiTelemetryTile({
  label,
  value,
  unit = "",
  severity = "normal",
  rangeHint,
  updatedAt,
  className,
}: UiTelemetryTileProps) {
  return (
    <article
      className={classes("ui-telemetry-tile", className)}
      data-severity={severity}
      aria-label={label}
    >
      <div className="ui-endpoint-head">
        <span style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {label}
        </span>
        {severity !== "normal" ? (
          <span
            className="ui-badge"
            data-tone={severity === "warning" ? "warning" : "danger"}
          >
            {severity === "warning" ? "预警" : "越限"}
          </span>
        ) : null}
      </div>
      <div className="ui-telemetry-val">
        {value}
        {unit ? (
          <small style={{ fontSize: "0.55em", fontWeight: 500, color: "var(--ui-muted)" }}>
            {" "}
            {unit}
          </small>
        ) : null}
      </div>
      {rangeHint || updatedAt ? (
        <div className="ui-model-meta">
          {rangeHint ? <span>阈值 {rangeHint}</span> : null}
          {updatedAt ? <span>{updatedAt}</span> : null}
        </div>
      ) : null}
    </article>
  );
}

export interface ChecklistEntry {
  id: string;
  label: string;
  checked?: boolean;
  required?: boolean;
}

export interface UiChecklistCardProps {
  title: string;
  items: ReadonlyArray<ChecklistEntry>;
  onToggle?: (id: string, checked: boolean) => void;
  className?: string;
}

export function UiChecklistCard({
  title,
  items,
  onToggle,
  className,
}: UiChecklistCardProps) {
  return (
    <section className={classes("ui-checklist-card", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <span className="ui-badge" data-tone="neutral">
          {items.filter((i) => i.checked).length} / {items.length}
        </span>
      </header>
      <ul className="ui-checklist-items">
        {items.map((item) => (
          <li key={item.id} className="ui-checklist-item">
            <label>
              <input
                type="checkbox"
                checked={!!item.checked}
                onChange={(e) => onToggle?.(item.id, e.target.checked)}
              />
              <span>{item.label}</span>
            </label>
            {item.required ? (
              <span className="ui-badge" data-tone="warning">
                必检
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface UiRuleAlertBannerProps {
  ruleName: string;
  message: string;
  severity?: "info" | "warning" | "critical";
  ackText?: string;
  onAcknowledge?: () => void;
  className?: string;
}

export function UiRuleAlertBanner({
  ruleName,
  message,
  severity = "info",
  ackText = "确认知悉",
  onAcknowledge,
  className,
}: UiRuleAlertBannerProps) {
  return (
    <div
      className={classes("ui-rule-alert", className)}
      data-severity={severity}
      role="alert"
    >
      <div style={{ display: "grid", gap: "var(--ui-space-05)" }}>
        <strong>{ruleName}</strong>
        <span style={{ fontSize: "var(--ui-font-caption)" }}>{message}</span>
      </div>
      <UiButton size="sm" variant="secondary" onClick={onAcknowledge}>
        {ackText}
      </UiButton>
    </div>
  );
}

export interface LineageNode {
  id: string;
  name: string;
  kind?: string;
}

export interface UiDataLineagePathProps {
  nodes: ReadonlyArray<LineageNode>;
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  label?: string;
  className?: string;
}

export function UiDataLineagePath({
  nodes,
  activeId,
  defaultActiveId = "",
  onActiveChange,
  label = "数据血缘链路",
  className,
}: UiDataLineagePathProps) {
  const [internal, setInternal] = useState(defaultActiveId);
  const current = activeId !== undefined ? activeId : internal;

  const choose = (id: string) => {
    if (activeId === undefined) setInternal(id);
    onActiveChange?.(id);
  };

  return (
    <nav className={classes("ui-lineage-path", className)} aria-label={label}>
      {nodes.map((node, idx) => (
        <span key={node.id} style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-2)" }}>
          <button
            type="button"
            className="ui-lineage-node"
            aria-current={current === node.id ? "true" : undefined}
            onClick={() => choose(node.id)}
          >
            <strong>{node.name}</strong>
            {node.kind ? <small style={{ color: "var(--ui-muted)" }}>{node.kind}</small> : null}
          </button>
          {idx < nodes.length - 1 ? (
            <span className="ui-lineage-arrow" aria-hidden="true">
              →
            </span>
          ) : null}
        </span>
      ))}
    </nav>
  );
}

export interface UiSchemaFieldRowProps {
  name: string;
  fieldType: string;
  nullable?: boolean;
  primaryKey?: boolean;
  description?: string;
  className?: string;
}

export function UiSchemaFieldRow({
  name,
  fieldType,
  nullable = false,
  primaryKey = false,
  description,
  className,
}: UiSchemaFieldRowProps) {
  return (
    <div className={classes("ui-schema-row", className)}>
      <div className="ui-actions">
        <code className="ui-schema-name">{name}</code>
        <span className="ui-badge" data-tone="info">
          {fieldType}
        </span>
        {primaryKey ? (
          <span className="ui-badge" data-tone="accent">
            PK
          </span>
        ) : null}
        {nullable ? (
          <span className="ui-badge" data-tone="neutral">
            Nullable
          </span>
        ) : null}
      </div>
      {description ? <small style={{ color: "var(--ui-muted)" }}>{description}</small> : null}
    </div>
  );
}
