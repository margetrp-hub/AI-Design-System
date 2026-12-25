"use client";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiProgress } from "../primitives/feedback.js";

export interface UiReconcileDiffProps {
  title: string;
  ledgerTotal: number;
  statementTotal: number;
  currency?: string;
  period?: string;
  className?: string;
}

export function UiReconcileDiff({
  title,
  ledgerTotal,
  statementTotal,
  currency = "CNY",
  period,
  className,
}: UiReconcileDiffProps) {
  const diff = Number((ledgerTotal - statementTotal).toFixed(2));
  const matched = Math.abs(diff) < 0.005;

  return (
    <article
      className={classes("ui-reconcile-diff", className)}
      data-matched={matched ? "true" : "false"}
      aria-label={title}
    >
      <header className="ui-endpoint-head">
        <div className="ui-actions">
          <strong>{title}</strong>
          {period ? <small style={{ color: "var(--ui-muted)" }}>{period}</small> : null}
        </div>
        <span className="ui-badge" data-tone={matched ? "success" : "warning"}>
          {matched ? "平账一致" : `差额 ${diff > 0 ? "+" : ""}${diff} ${currency}`}
        </span>
      </header>
      <div className="ui-model-meta">
        <span>
          系统账面：{ledgerTotal.toLocaleString()} {currency}
        </span>
        <span>
          对账单：{statementTotal.toLocaleString()} {currency}
        </span>
      </div>
    </article>
  );
}

export interface InvoiceLine {
  label: string;
  amount: string;
}

export interface UiInvoiceSummaryProps {
  invoiceNo: string;
  period: string;
  total: string;
  status?: "paid" | "due" | "overdue" | "draft";
  lines?: ReadonlyArray<InvoiceLine>;
  onDownload?: () => void;
  className?: string;
}

export function UiInvoiceSummary({
  invoiceNo,
  period,
  total,
  status = "due",
  lines = [],
  onDownload,
  className,
}: UiInvoiceSummaryProps) {
  const tone =
    status === "paid"
      ? "success"
      : status === "overdue"
        ? "danger"
        : status === "due"
          ? "warning"
          : "neutral";
  const label =
    status === "paid"
      ? "已结清"
      : status === "overdue"
        ? "已逾期"
        : status === "due"
          ? "待支付"
          : "草稿";

  return (
    <article className={classes("ui-invoice-summary", className)} aria-label={invoiceNo}>
      <header className="ui-endpoint-head">
        <div>
          <strong>{invoiceNo}</strong>
          <small style={{ marginLeft: "var(--ui-space-2)", color: "var(--ui-muted)" }}>{period}</small>
        </div>
        <span className="ui-badge" data-tone={tone}>
          {label}
        </span>
      </header>
      {lines.map((line) => (
        <div
          key={line.label}
          className="ui-endpoint-head"
          style={{ fontSize: "var(--ui-font-caption)" }}
        >
          <span style={{ color: "var(--ui-muted)" }}>{line.label}</span>
          <span style={{ fontFamily: "var(--ui-font-mono)" }}>{line.amount}</span>
        </div>
      ))}
      <footer
        className="ui-endpoint-head"
        style={{ borderTop: "1px solid var(--ui-border)", paddingTop: "var(--ui-space-2)" }}
      >
        <strong>应付合计 {total}</strong>
        <UiButton size="sm" variant="secondary" onClick={onDownload}>
          下载账单
        </UiButton>
      </footer>
    </article>
  );
}

export interface UiBalanceCardProps {
  label: string;
  available: string | number;
  frozen?: string | number;
  currency?: string;
  lowThresholdHint?: string;
  onTopUp?: () => void;
  className?: string;
}

export function UiBalanceCard({
  label,
  available,
  frozen,
  currency = "CNY",
  lowThresholdHint,
  onTopUp,
  className,
}: UiBalanceCardProps) {
  return (
    <article className={classes("ui-balance-card", className)} aria-label={label}>
      <header className="ui-endpoint-head">
        <span style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {label}
        </span>
        <UiButton size="sm" variant="primary" onClick={onTopUp}>
          充值额度
        </UiButton>
      </header>
      <div className="ui-balance-amount">
        {available} <small style={{ fontSize: "0.5em", color: "var(--ui-muted)" }}>{currency}</small>
      </div>
      <div className="ui-model-meta">
        {frozen !== undefined ? (
          <span>
            冻结中：{frozen} {currency}
          </span>
        ) : null}
        {lowThresholdHint ? <span>{lowThresholdHint}</span> : null}
      </div>
    </article>
  );
}

export interface UiLedgerRowProps {
  id: string;
  summary: string;
  direction: "in" | "out";
  amount: string;
  balanceAfter?: string;
  timestamp: string;
  className?: string;
}

export function UiLedgerRow({
  id,
  summary,
  direction,
  amount,
  balanceAfter,
  timestamp,
  className,
}: UiLedgerRowProps) {
  return (
    <div className={classes("ui-ledger-row", className)}>
      <div>
        <strong>{summary}</strong>
        <div style={{ fontSize: "var(--ui-font-micro)", color: "var(--ui-muted)" }}>
          {id} · {timestamp}
        </div>
      </div>
      <div style={{ textAlign: "right", fontFamily: "var(--ui-font-mono)" }}>
        <strong style={{ color: direction === "in" ? "var(--ui-success)" : "var(--ui-text)" }}>
          {direction === "in" ? "+" : "-"}
          {amount}
        </strong>
        {balanceAfter ? (
          <div style={{ fontSize: "var(--ui-font-micro)", color: "var(--ui-muted)" }}>余 {balanceAfter}</div>
        ) : null}
      </div>
    </div>
  );
}

export interface UiCouponBatchCardProps {
  code: string;
  discountLabel: string;
  redeemed: number;
  total: number;
  expiresAt: string;
  onExportCodes?: () => void;
  className?: string;
}

export function UiCouponBatchCard({
  code,
  discountLabel,
  redeemed,
  total,
  expiresAt,
  onExportCodes,
  className,
}: UiCouponBatchCardProps) {
  return (
    <article className={classes("ui-coupon-card", className)} aria-label={code}>
      <header className="ui-endpoint-head">
        <div className="ui-actions">
          <strong>{code}</strong>
          <span className="ui-badge" data-tone="accent">
            {discountLabel}
          </span>
        </div>
        <small style={{ color: "var(--ui-muted)" }}>有效期至 {expiresAt}</small>
      </header>
      <UiProgress label="核销进度" value={redeemed} max={Math.max(1, total)} />
      <div className="ui-endpoint-head">
        <small style={{ color: "var(--ui-muted)" }}>
          已领 {redeemed} / {total}
        </small>
        <UiButton size="sm" variant="ghost" onClick={onExportCodes}>
          导出批次
        </UiButton>
      </div>
    </article>
  );
}

export interface UiPricingTierCardProps {
  name: string;
  price: string;
  period?: string;
  description?: string;
  features: ReadonlyArray<string>;
  recommended?: boolean;
  ctaLabel?: string;
  onSelect?: () => void;
  className?: string;
}

export function UiPricingTierCard({
  name,
  price,
  period = "/ 月",
  description,
  features,
  recommended = false,
  ctaLabel = "选择方案",
  onSelect,
  className,
}: UiPricingTierCardProps) {
  return (
    <article
      className={classes("ui-pricing-tier", className)}
      style={recommended ? { borderColor: "var(--ui-accent)" } : undefined}
      aria-label={name}
    >
      <header className="ui-endpoint-head">
        <strong>{name}</strong>
        {recommended ? (
          <span className="ui-badge" data-tone="accent">
            推荐方案
          </span>
        ) : null}
      </header>
      <div>
        <strong className="ui-balance-amount">{price}</strong>
        <small style={{ color: "var(--ui-muted)" }}> {period}</small>
      </div>
      {description ? (
        <p style={{ margin: 0, fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {description}
        </p>
      ) : null}
      <ul
        style={{
          margin: 0,
          paddingLeft: "var(--ui-space-4)",
          display: "grid",
          gap: "var(--ui-space-1)",
          fontSize: "var(--ui-font-caption)",
        }}
      >
        {features.map((feat) => (
          <li key={feat}>{feat}</li>
        ))}
      </ul>
      <UiButton variant={recommended ? "primary" : "secondary"} size="sm" onClick={onSelect}>
        {ctaLabel}
      </UiButton>
    </article>
  );
}
