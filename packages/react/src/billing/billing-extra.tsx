"use client";
import { useState } from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface UiPaymentMethodTileProps {
  brand: string;
  last4?: string;
  expiresAt?: string;
  selected?: boolean;
  isDefault?: boolean;
  onSelect?: () => void;
  className?: string;
}

export function UiPaymentMethodTile({
  brand,
  last4,
  expiresAt,
  selected = false,
  isDefault = false,
  onSelect,
  className,
}: UiPaymentMethodTileProps) {
  return (
    <button
      type="button"
      className={classes("ui-payment-tile", className)}
      aria-pressed={selected}
      style={{ width: "100%", cursor: "pointer", textAlign: "left" }}
      onClick={onSelect}
    >
      <div className="ui-actions">
        <strong>{brand}</strong>
        {last4 ? (
          <code style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>•••• {last4}</code>
        ) : null}
        {isDefault ? (
          <span className="ui-badge" data-tone="info">
            默认方式
          </span>
        ) : null}
      </div>
      {expiresAt ? <small style={{ color: "var(--ui-muted)" }}>有效期 {expiresAt}</small> : null}
    </button>
  );
}

export interface UiCurrencyInputProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (val: string) => void;
  currencySymbol?: string;
  label?: string;
  placeholder?: string;
  className?: string;
}

export function UiCurrencyInput({
  value,
  defaultValue = "",
  onValueChange,
  currencySymbol = "¥",
  label = "金额",
  placeholder = "0.00",
  className,
}: UiCurrencyInputProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  return (
    <label className={classes("ui-currency-input", className)} aria-label={label}>
      <span style={{ color: "var(--ui-muted)", fontWeight: 600 }}>{currencySymbol}</span>
      <input
        type="text"
        inputMode="decimal"
        value={current}
        placeholder={placeholder}
        aria-label={label}
        onChange={(e) => {
          if (value === undefined) setInternal(e.target.value);
          onValueChange?.(e.target.value);
        }}
      />
    </label>
  );
}

export interface CostSlice {
  label: string;
  amount: number;
  colorToken?: string;
}

export interface UiCostAttributionBarProps {
  title?: string;
  slices: ReadonlyArray<CostSlice>;
  currency?: string;
  className?: string;
}

const FALLBACK_COLORS = [
  "var(--ui-category-blue-solid)",
  "var(--ui-category-teal-solid)",
  "var(--ui-category-violet-solid)",
  "var(--ui-category-amber-solid)",
];

export function UiCostAttributionBar({
  title = "成本归因拆分",
  slices,
  currency = "CNY",
  className,
}: UiCostAttributionBarProps) {
  const sum = slices.reduce((s, i) => s + i.amount, 0);
  const safeTotal = Math.max(0.01, sum);

  return (
    <section className={classes("ui-cost-bar", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <span style={{ fontFamily: "var(--ui-font-mono)" }}>
          {sum.toLocaleString()} {currency}
        </span>
      </header>
      <div className="ui-token-bar" role="img" aria-label={`${title} 比例`}>
        {slices.map((item, idx) => (
          <span
            key={item.label}
            style={{
              width: `${(item.amount / safeTotal) * 100}%`,
              background: item.colorToken || FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
            }}
          />
        ))}
      </div>
      <div className="ui-model-meta">
        {slices.map((item) => (
          <span key={item.label}>
            {item.label}：{item.amount.toLocaleString()} {currency}
          </span>
        ))}
      </div>
    </section>
  );
}

export interface OrderStage {
  id: string;
  label: string;
  time?: string;
  status: "done" | "current" | "pending";
}

export interface UiOrderStatusTrackProps {
  orderNo: string;
  stages: ReadonlyArray<OrderStage>;
  className?: string;
}

export function UiOrderStatusTrack({
  orderNo,
  stages,
  className,
}: UiOrderStatusTrackProps) {
  return (
    <section className={classes("ui-order-track", className)} aria-label={`订单 ${orderNo} 进度`}>
      <strong style={{ marginRight: "var(--ui-space-15)" }}>#{orderNo}</strong>
      {stages.map((stage, idx) => (
        <span key={stage.id} style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-2)" }}>
          <span
            className="ui-badge"
            data-tone={
              stage.status === "done"
                ? "success"
                : stage.status === "current"
                  ? "info"
                  : "neutral"
            }
          >
            {stage.label}
            {stage.time ? ` (${stage.time})` : ""}
          </span>
          {idx < stages.length - 1 ? (
            <span aria-hidden="true" style={{ color: "var(--ui-muted)" }}>
              →
            </span>
          ) : null}
        </span>
      ))}
    </section>
  );
}

export interface UiReceiptCardProps {
  receiptNo: string;
  merchant: string;
  paidAt: string;
  amount: string;
  method?: string;
  onPrint?: () => void;
  className?: string;
}

export function UiReceiptCard({
  receiptNo,
  merchant,
  paidAt,
  amount,
  method,
  onPrint,
  className,
}: UiReceiptCardProps) {
  return (
    <article className={classes("ui-receipt-card", className)} aria-label={receiptNo}>
      <header className="ui-endpoint-head">
        <strong>电子凭证 #{receiptNo}</strong>
        <span className="ui-badge" data-tone="success">
          已核验
        </span>
      </header>
      <div className="ui-model-meta">
        <span>收款方：{merchant}</span>
        <span>时间：{paidAt}</span>
        {method ? <span>渠道：{method}</span> : null}
      </div>
      <footer
        className="ui-endpoint-head"
        style={{ borderTop: "1px dashed var(--ui-border)", paddingTop: "var(--ui-space-2)" }}
      >
        <strong style={{ fontFamily: "var(--ui-font-mono)" }}>实付 {amount}</strong>
        <UiButton size="sm" variant="ghost" onClick={onPrint}>
          导出回执
        </UiButton>
      </footer>
    </article>
  );
}

export interface UiThresholdRuleRowProps {
  id: string;
  metric: string;
  threshold: string;
  channel: string;
  enabled?: boolean;
  onToggle?: (id: string) => void;
  className?: string;
}

export function UiThresholdRuleRow({
  id,
  metric,
  threshold,
  channel,
  enabled = true,
  onToggle,
  className,
}: UiThresholdRuleRowProps) {
  return (
    <div className={classes("ui-threshold-row", className)}>
      <div className="ui-actions">
        <strong>{metric}</strong>
        <span className="ui-badge" data-tone="warning">
          {threshold}
        </span>
        <small style={{ color: "var(--ui-muted)" }}>通知：{channel}</small>
      </div>
      <UiButton size="sm" variant="ghost" onClick={() => onToggle?.(id)}>
        {enabled ? "启用中" : "已暂停"}
      </UiButton>
    </div>
  );
}
