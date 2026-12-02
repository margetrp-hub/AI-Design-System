"use client";
import { useEffect, useState, type ReactNode } from "react";
import { classes, UiButton } from "./primitives.js";

export interface UiPageHeaderProps {
  title: string;
  eyebrow?: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function UiPageHeader({
  title,
  eyebrow,
  description,
  actions,
  className,
}: UiPageHeaderProps) {
  return (
    <header className={classes("ui-page-header", className)}>
      <div style={{ display: "grid", gap: 4 }}>
        {eyebrow ? (
          <small
            style={{
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: "var(--ui-muted)",
            }}
          >
            {eyebrow}
          </small>
        ) : null}
        <h2 style={{ margin: 0 }}>{title}</h2>
        {description ? (
          <p style={{ margin: 0, fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="ui-actions">{actions}</div> : null}
    </header>
  );
}

export interface SidebarNavItem {
  id: string;
  label: string;
  badge?: string | number;
}

export interface UiSidebarNavProps {
  items: ReadonlyArray<SidebarNavItem>;
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  label?: string;
  className?: string;
}

export function UiSidebarNav({
  items,
  activeId,
  defaultActiveId = "",
  onActiveChange,
  label = "侧边导航",
  className,
}: UiSidebarNavProps) {
  const [internal, setInternal] = useState(defaultActiveId);
  const current = activeId !== undefined ? activeId : internal;

  const choose = (id: string) => {
    if (activeId === undefined) setInternal(id);
    onActiveChange?.(id);
  };

  return (
    <nav className={classes("ui-sidebar-nav", className)} aria-label={label}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className="ui-sidebar-link"
          aria-current={current === item.id ? "page" : undefined}
          onClick={() => choose(item.id)}
        >
          <span>{item.label}</span>
          {item.badge !== undefined ? (
            <span className="ui-badge" data-tone="neutral">
              {item.badge}
            </span>
          ) : null}
        </button>
      ))}
    </nav>
  );
}

export interface UiMobileSheetProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  children?: ReactNode;
  className?: string;
}

export function UiMobileSheet({
  open,
  onOpenChange,
  title,
  children,
  className,
}: UiMobileSheetProps) {
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange?.(false);
    };
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, [open, onOpenChange]);

  if (!open) return null;
  return (
    <aside
      className={classes("ui-mobile-sheet", className)}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <UiButton size="sm" variant="ghost" onClick={() => onOpenChange?.(false)}>
          关闭
        </UiButton>
      </header>
      <div className="ui-scroll-y" style={{ maxHeight: "55vh" }}>
        {children}
      </div>
    </aside>
  );
}

export interface NotificationEntry {
  id: string;
  title: string;
  body: string;
  time: string;
  unread?: boolean;
}

export interface UiNotificationCenterProps {
  title?: string;
  items: ReadonlyArray<NotificationEntry>;
  onMarkAllRead?: () => void;
  onSelect?: (id: string) => void;
  className?: string;
}

export function UiNotificationCenter({
  title = "消息通知中心",
  items,
  onMarkAllRead,
  onSelect,
  className,
}: UiNotificationCenterProps) {
  return (
    <section className={classes("ui-notif-center", className)} aria-label={title}>
      <header className="ui-endpoint-head">
        <strong>{title}</strong>
        <UiButton size="sm" variant="ghost" onClick={onMarkAllRead}>
          全部已读
        </UiButton>
      </header>
      <div className="ui-scroll-y" style={{ maxHeight: 240 }}>
        <div style={{ display: "grid", gap: 6 }}>
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ui-inbox-row"
              data-unread={item.unread ? "true" : "false"}
              style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
              onClick={() => onSelect?.(item.id)}
            >
              <div>
                <strong style={{ fontSize: "var(--ui-font-caption)" }}>{item.title}</strong>
                <div style={{ fontSize: 12, color: "var(--ui-muted)" }}>{item.body}</div>
              </div>
              <small style={{ color: "var(--ui-muted)" }}>{item.time}</small>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export interface BentoTile {
  id: string;
  title: string;
  summary: string;
  tag?: string;
}

export interface UiBentoGridProps {
  tiles: ReadonlyArray<BentoTile>;
  label?: string;
  className?: string;
}

export function UiBentoGrid({
  tiles,
  label = "特性网格",
  className,
}: UiBentoGridProps) {
  return (
    <section className={classes("ui-bento-grid", className)} aria-label={label}>
      {tiles.map((tile) => (
        <article key={tile.id} className="ui-bento-tile">
          <div className="ui-endpoint-head">
            <strong>{tile.title}</strong>
            {tile.tag ? (
              <span className="ui-badge" data-tone="neutral">
                {tile.tag}
              </span>
            ) : null}
          </div>
          <p style={{ margin: 0, fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
            {tile.summary}
          </p>
        </article>
      ))}
    </section>
  );
}

export interface FeatureCompareRow {
  feature: string;
  tiers: Record<string, string | boolean>;
}

export interface UiFeatureCompareTableProps {
  tierNames: ReadonlyArray<string>;
  rows: ReadonlyArray<FeatureCompareRow>;
  label?: string;
  className?: string;
}

export function UiFeatureCompareTable({
  tierNames,
  rows,
  label = "方案能力对比表",
  className,
}: UiFeatureCompareTableProps) {
  return (
    <section
      className={classes("ui-feature-compare ui-scroll-x", className)}
      aria-label={label}
    >
      <table className="ui-feature-table">
        <thead>
          <tr>
            <th>能力项</th>
            {tierNames.map((tier) => (
              <th key={tier}>{tier}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.feature}>
              <td>
                <strong>{row.feature}</strong>
              </td>
              {tierNames.map((tier) => {
                const val = row.tiers[tier];
                return (
                  <td key={tier}>
                    {typeof val === "boolean" ? (val ? "✓" : "—") : (val ?? "—")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
