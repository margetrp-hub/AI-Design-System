"use client";
import { useState } from "react";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiCopyButton } from "../primitives/feedback.js";

export interface PermissionResourceRow {
  resource: string;
  label: string;
  permissions: Record<string, boolean>;
}

export interface UiPermissionMatrixProps {
  roles: ReadonlyArray<string>;
  rows: ReadonlyArray<PermissionResourceRow>;
  editable?: boolean;
  label?: string;
  onToggle?: (resource: string, role: string, granted: boolean) => void;
  className?: string;
}

export function UiPermissionMatrix({
  roles,
  rows,
  editable = false,
  label = "角色权限矩阵",
  onToggle,
  className,
}: UiPermissionMatrixProps) {
  return (
    <section className={classes("ui-perm-matrix", className)} aria-label={label}>
      <table className="ui-perm-table">
        <thead>
          <tr>
            <th>资源域</th>
            {roles.map((role) => (
              <th key={role}>{role}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.resource}>
              <td>
                <strong>{row.label}</strong>
              </td>
              {roles.map((role) => (
                <td key={role}>
                  <input
                    type="checkbox"
                    checked={!!row.permissions[role]}
                    disabled={!editable}
                    aria-label={`${row.label} - ${role}`}
                    onChange={(e) => onToggle?.(row.resource, role, e.target.checked)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export interface AccountAction {
  id: string;
  label: string;
  danger?: boolean;
}

export interface UiAccountMenuProps {
  name: string;
  email: string;
  role?: string;
  actions?: ReadonlyArray<AccountAction>;
  onAction?: (id: string) => void;
  onSignOut?: () => void;
  className?: string;
}

export function UiAccountMenu({
  name,
  email,
  role,
  actions = [],
  onAction,
  onSignOut,
  className,
}: UiAccountMenuProps) {
  return (
    <section className={classes("ui-account-menu", className)} aria-label={name}>
      <div
        style={{
          display: "grid",
          gap: "var(--ui-space-05)",
          borderBottom: "1px solid var(--ui-border)",
          paddingBottom: "var(--ui-space-2)",
        }}
      >
        <div className="ui-actions">
          <strong>{name}</strong>
          {role ? (
            <span className="ui-badge" data-tone="neutral">
              {role}
            </span>
          ) : null}
        </div>
        <small style={{ color: "var(--ui-muted)" }}>{email}</small>
      </div>
      <div className="ui-actions" style={{ flexDirection: "column", alignItems: "stretch" }}>
        {actions.map((act) => (
          <UiButton
            key={act.id}
            size="sm"
            variant={act.danger ? "danger" : "ghost"}
            onClick={() => onAction?.(act.id)}
          >
            {act.label}
          </UiButton>
        ))}
        <UiButton size="sm" variant="secondary" onClick={onSignOut}>
          退出登录
        </UiButton>
      </div>
    </section>
  );
}

export interface TenantOption {
  id: string;
  name: string;
  plan?: string;
  membersCount?: number;
}

export interface UiTenantSwitcherProps {
  tenants: ReadonlyArray<TenantOption>;
  currentId?: string;
  defaultCurrentId?: string;
  onCurrentChange?: (id: string) => void;
  label?: string;
  className?: string;
}

export function UiTenantSwitcher({
  tenants,
  currentId,
  defaultCurrentId = "",
  onCurrentChange,
  label = "切换工作区",
  className,
}: UiTenantSwitcherProps) {
  const [internal, setInternal] = useState(defaultCurrentId);
  const current = currentId !== undefined ? currentId : internal;

  const choose = (id: string) => {
    if (currentId === undefined) setInternal(id);
    onCurrentChange?.(id);
  };

  return (
    <nav className={classes("ui-tenant-switcher", className)} aria-label={label}>
      {tenants.map((tenant) => (
        <button
          key={tenant.id}
          type="button"
          className="ui-tenant-btn"
          aria-current={current === tenant.id ? "true" : undefined}
          onClick={() => choose(tenant.id)}
        >
          <div>
            <strong>{tenant.name}</strong>
            {tenant.membersCount !== undefined ? (
              <small style={{ marginLeft: "var(--ui-space-15)", color: "var(--ui-muted)" }}>
                {tenant.membersCount} 人
              </small>
            ) : null}
          </div>
          {tenant.plan ? (
            <span className="ui-badge" data-tone="neutral">
              {tenant.plan}
            </span>
          ) : null}
        </button>
      ))}
    </nav>
  );
}

export interface UiSessionDeviceRowProps {
  id: string;
  device: string;
  location: string;
  ip: string;
  lastActive: string;
  current?: boolean;
  onRevoke?: (id: string) => void;
  className?: string;
}

export function UiSessionDeviceRow({
  id,
  device,
  location,
  ip,
  lastActive,
  current = false,
  onRevoke,
  className,
}: UiSessionDeviceRowProps) {
  return (
    <article className={classes("ui-session-row", className)} aria-label={device}>
      <div style={{ display: "grid", gap: "var(--ui-space-05)" }}>
        <div className="ui-actions">
          <strong>{device}</strong>
          {current ? (
            <span className="ui-badge" data-tone="success">
              当前会话
            </span>
          ) : null}
        </div>
        <small style={{ color: "var(--ui-muted)" }}>
          {location} · {ip} · 活跃 {lastActive}
        </small>
      </div>
      {!current ? (
        <UiButton size="sm" variant="danger" onClick={() => onRevoke?.(id)}>
          强制下线
        </UiButton>
      ) : null}
    </article>
  );
}

export interface UiShareInvitePanelProps {
  title?: string;
  inviteLink?: string;
  defaultRole?: string;
  roleOptions?: ReadonlyArray<string>;
  onInvite?: (email: string, role: string) => void;
  className?: string;
}

export function UiShareInvitePanel({
  title = "邀请团队成员",
  inviteLink,
  defaultRole = "member",
  roleOptions = ["admin", "member", "viewer"],
  onInvite,
  className,
}: UiShareInvitePanelProps) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(defaultRole);

  return (
    <section className={classes("ui-share-invite", className)} aria-label={title}>
      <strong>{title}</strong>
      <form
        className="ui-actions"
        onSubmit={(e) => {
          e.preventDefault();
          const clean = email.trim();
          if (!clean) return;
          onInvite?.(clean, role);
          setEmail("");
        }}
      >
        <input
          type="email"
          className="ui-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          aria-label="邀请邮箱"
        />
        <select
          className="ui-select"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          aria-label="默认角色"
        >
          {roleOptions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <UiButton type="submit" variant="primary" size="sm">
          发送邀请
        </UiButton>
      </form>
      {inviteLink ? (
        <div className="ui-actions" style={{ justifyContent: "space-between" }}>
          <code style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>{inviteLink}</code>
          <UiCopyButton text={inviteLink} label="复制链接" />
        </div>
      ) : null}
    </section>
  );
}

export interface UiRoleBadgeProps {
  role: string;
  tier?: "owner" | "admin" | "member" | "guest";
  className?: string;
}

export function UiRoleBadge({ role, tier = "member", className }: UiRoleBadgeProps) {
  return (
    <span className={classes("ui-role-badge", className)} data-tier={tier}>
      {role}
    </span>
  );
}
