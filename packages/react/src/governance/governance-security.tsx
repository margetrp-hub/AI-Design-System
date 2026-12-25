"use client";
import { useState } from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface UiAuditDiffRowProps {
  actor: string;
  target: string;
  timestamp: string;
  beforeValue: string;
  afterValue: string;
  className?: string;
}

export function UiAuditDiffRow({
  actor,
  target,
  timestamp,
  beforeValue,
  afterValue,
  className,
}: UiAuditDiffRowProps) {
  return (
    <article className={classes("ui-audit-diff", className)} aria-label={target}>
      <div className="ui-endpoint-head">
        <span>
          <strong>{actor}</strong> 修改 <code>{target}</code>
        </span>
        <small style={{ color: "var(--ui-muted)" }}>{timestamp}</small>
      </div>
      <div className="ui-audit-values">
        <div
          style={{
            padding: "var(--ui-space-15) var(--ui-space-2)",
            borderRadius: "var(--ui-radius)",
            background: "var(--ui-danger-soft)",
          }}
        >
          - {beforeValue}
        </div>
        <div
          style={{
            padding: "var(--ui-space-15) var(--ui-space-2)",
            borderRadius: "var(--ui-radius)",
            background: "var(--ui-success-soft)",
          }}
        >
          + {afterValue}
        </div>
      </div>
    </article>
  );
}

export interface UiDangerZoneCardProps {
  title: string;
  description: string;
  confirmKeyword?: string;
  actionLabel?: string;
  onConfirm?: () => void;
  className?: string;
}

export function UiDangerZoneCard({
  title,
  description,
  confirmKeyword,
  actionLabel = "确认执行",
  onConfirm,
  className,
}: UiDangerZoneCardProps) {
  const [typed, setTyped] = useState("");
  const canConfirm = !confirmKeyword || typed.trim() === confirmKeyword;

  return (
    <section className={classes("ui-danger-zone", className)} aria-label={title}>
      <strong>{title}</strong>
      <p style={{ margin: 0, fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
        {description}
      </p>
      <div className="ui-actions">
        {confirmKeyword ? (
          <input
            type="text"
            className="ui-input"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={`输入 ${confirmKeyword} 以确认`}
            aria-label="高危确认口令"
          />
        ) : null}
        <UiButton variant="danger" size="sm" disabled={!canConfirm} onClick={onConfirm}>
          {actionLabel}
        </UiButton>
      </div>
    </section>
  );
}

export interface UiTwoFactorSetupProps {
  title?: string;
  setupKey: string;
  recoveryCodes?: ReadonlyArray<string>;
  verified?: boolean;
  onVerify?: (code: string) => void;
  className?: string;
}

export function UiTwoFactorSetup({
  title = "双因素认证 (2FA)",
  setupKey,
  recoveryCodes = [],
  verified = false,
  onVerify,
  className,
}: UiTwoFactorSetupProps) {
  const [code, setCode] = useState("");

  return (
    <section className={classes("ui-two-factor", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <span className="ui-badge" data-tone={verified ? "success" : "warning"}>
          {verified ? "已保护" : "待验证"}
        </span>
      </header>
      <div style={{ fontSize: "var(--ui-font-caption)" }}>
        密钥：<code className="ui-secret-value">{setupKey}</code>
      </div>
      <form
        className="ui-actions"
        onSubmit={(e) => {
          e.preventDefault();
          onVerify?.(code.trim());
        }}
      >
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          className="ui-input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="输入 6 位动态验证码"
          aria-label="6 位动态验证码"
        />
        <UiButton type="submit" size="sm" variant="primary">
          验证启用
        </UiButton>
      </form>
      {recoveryCodes.length ? (
        <div className="ui-recovery-codes" aria-label="备用恢复码">
          {recoveryCodes.map((item) => (
            <code key={item}>{item}</code>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export interface UiAccessPolicyRowProps {
  id: string;
  name: string;
  effect: "allow" | "deny";
  cidrOrScope: string;
  enabled?: boolean;
  onToggle?: (id: string) => void;
  className?: string;
}

export function UiAccessPolicyRow({
  id,
  name,
  effect,
  cidrOrScope,
  enabled = true,
  onToggle,
  className,
}: UiAccessPolicyRowProps) {
  return (
    <div className={classes("ui-access-policy", className)}>
      <div className="ui-actions">
        <span className="ui-badge" data-tone={effect === "allow" ? "success" : "danger"}>
          {effect === "allow" ? "允许" : "拒绝"}
        </span>
        <strong>{name}</strong>
        <code style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>{cidrOrScope}</code>
      </div>
      <UiButton size="sm" variant="ghost" onClick={() => onToggle?.(id)}>
        {enabled ? "已启用" : "已停用"}
      </UiButton>
    </div>
  );
}

export interface UiMemberListRowProps {
  id: string;
  name: string;
  email: string;
  role: string;
  status?: "active" | "invited" | "suspended";
  onChangeRole?: (id: string) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

export function UiMemberListRow({
  id,
  name,
  email,
  role,
  status = "active",
  onChangeRole,
  onRemove,
  className,
}: UiMemberListRowProps) {
  return (
    <article className={classes("ui-member-row", className)} aria-label={name}>
      <div>
        <div className="ui-actions">
          <strong>{name}</strong>
          <span className="ui-badge" data-tone="neutral">
            {role}
          </span>
          {status !== "active" ? (
            <span className="ui-badge" data-tone={status === "invited" ? "info" : "danger"}>
              {status === "invited" ? "待接受" : "已冻结"}
            </span>
          ) : null}
        </div>
        <small style={{ color: "var(--ui-muted)" }}>{email}</small>
      </div>
      <div className="ui-actions">
        <UiButton size="sm" variant="ghost" onClick={() => onChangeRole?.(id)}>
          调整角色
        </UiButton>
        <UiButton size="sm" variant="danger" onClick={() => onRemove?.(id)}>
          移除
        </UiButton>
      </div>
    </article>
  );
}

export interface UiConsentBannerProps {
  title?: string;
  description: string;
  acceptLabel?: string;
  essentialOnlyLabel?: string;
  onAcceptAll?: () => void;
  onAcceptEssential?: () => void;
  className?: string;
}

export function UiConsentBanner({
  title = "数据合规与偏好确认",
  description,
  acceptLabel = "全部接受",
  essentialOnlyLabel = "仅必要项",
  onAcceptAll,
  onAcceptEssential,
  className,
}: UiConsentBannerProps) {
  return (
    <aside className={classes("ui-consent-banner", className)} aria-label={title}>
      <div style={{ display: "grid", gap: "var(--ui-space-05)", maxWidth: "60ch" }}>
        <strong>{title}</strong>
        <small style={{ color: "var(--ui-muted)" }}>{description}</small>
      </div>
      <div className="ui-actions">
        <UiButton size="sm" variant="ghost" onClick={onAcceptEssential}>
          {essentialOnlyLabel}
        </UiButton>
        <UiButton size="sm" variant="primary" onClick={onAcceptAll}>
          {acceptLabel}
        </UiButton>
      </div>
    </aside>
  );
}
