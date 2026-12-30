"use client";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import {
  observeScrollCollapse,
  observeSmartHeader,
  resolveHeaderContrast,
} from "@ai-design-system/effects";
import {
  SUPPORTED_LOCALES,
  normalizeLocale,
  type LocaleOption,
  type UiLocale,
} from "@ai-design-system/tokens/i18n";
import type { SidebarVariant } from "@ai-design-system/tokens/appearance-presets";
import { classes, UiButton, useUiLocale } from "../primitives/primitives.js";

export interface UiPageHeaderProps {
  title: string;
  eyebrow?: string;
  description?: string;
  filters?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  sticky?: boolean;
  frosted?: boolean;
  collapsible?: boolean;
  autoHide?: boolean;
  windowDrag?: boolean;
  collapseThreshold?: number;
  collapseProgress?: number;
  tintColor?: string;
  contrastThreshold?: number;
  className?: string;
}

export function UiPageHeader({
  title,
  eyebrow,
  description,
  filters,
  status,
  actions,
  sticky = false,
  frosted = false,
  collapsible = false,
  autoHide = false,
  windowDrag = false,
  collapseThreshold = 96,
  collapseProgress,
  tintColor,
  contrastThreshold = 0.35,
  className,
}: UiPageHeaderProps) {
  const headerRef = useRef<HTMLElement | null>(null);
  const contrast = tintColor ? resolveHeaderContrast(tintColor, contrastThreshold) : null;
  const clampedProgress =
    collapseProgress !== undefined && Number.isFinite(collapseProgress)
      ? Math.min(1, Math.max(0, collapseProgress))
      : undefined;

  useEffect(() => {
    if (!collapsible || clampedProgress !== undefined || !headerRef.current) return;
    return observeScrollCollapse(headerRef.current, { threshold: collapseThreshold });
  }, [collapsible, collapseThreshold, clampedProgress]);

  useEffect(() => {
    if (!autoHide || !headerRef.current) return;
    return observeSmartHeader(headerRef.current);
  }, [autoHide]);

  const headerStyle: Record<string, string> = {};
  if (tintColor && contrast) {
    headerStyle["--ui-header-tint"] = tintColor;
    headerStyle["--ui-header-fg"] = contrast.foreground;
    headerStyle["--ui-header-muted"] = contrast.muted;
    headerStyle["--ui-header-border"] = contrast.border;
  }
  if (clampedProgress !== undefined) {
    headerStyle["--ui-header-progress"] = clampedProgress.toFixed(3);
  }

  return (
    <header
      ref={headerRef}
      className={classes("ui-page-header", windowDrag && "ui-window-drag", className)}
      data-sticky={sticky || autoHide ? "true" : undefined}
      data-frosted={frosted ? "true" : undefined}
      data-collapsible={collapsible ? "true" : undefined}
      data-window-drag={windowDrag ? "true" : undefined}
      data-collapsed={
        clampedProgress !== undefined
          ? clampedProgress >= 0.85
            ? "true"
            : "false"
          : undefined
      }
      data-tinted={tintColor && contrast ? "true" : undefined}
      data-contrast={contrast?.tone}
      style={Object.keys(headerStyle).length ? (headerStyle as CSSProperties) : undefined}
    >
      <div className="ui-page-header-meta">
        {eyebrow ? <small className="ui-page-header-eyebrow">{eyebrow}</small> : null}
        <h2 className="ui-page-header-title">{title}</h2>
        {description ? <p className="ui-page-header-desc">{description}</p> : null}
      </div>
      {filters || status ? (
        <div
          className="ui-page-header-row"
          data-has-filters={filters ? "true" : undefined}
        >
          {filters ? <div className="ui-page-header-filters">{filters}</div> : null}
          {status || actions ? (
            <div
              className="ui-page-header-right"
              data-has-status={status ? "true" : undefined}
              data-has-actions={actions ? "true" : undefined}
            >
              {status ? (
                <div className="ui-page-header-status" role="status">
                  {status}
                </div>
              ) : null}
              {actions ? (
                <div className="ui-page-header-actions ui-actions">{actions}</div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : actions ? (
        <div className="ui-actions">{actions}</div>
      ) : null}
    </header>
  );
}

export type SidebarNavIconMotion =
  | "swing"
  | "rise"
  | "twinkle"
  | "draw"
  | "bounce"
  | "wiggle"
  | "spin";

export type SidebarIconMotion = SidebarNavIconMotion;

export interface SidebarNavItem {
  id: string;
  label: string;
  badge?: string | number;
  icon?: ReactNode | string;
  iconMotion?: SidebarNavIconMotion;
}

export type SidebarNavVariant = SidebarVariant;

export interface UiSidebarNavProps {
  items: ReadonlyArray<SidebarNavItem>;
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  label?: string;
  collapsed?: boolean;
  variant?: SidebarNavVariant;
  className?: string;
}

function SidebarNavButton({
  item,
  active,
  collapsed,
  onChoose,
}: {
  item: SidebarNavItem;
  active: boolean;
  collapsed: boolean;
  onChoose: (id: string) => void;
}) {
  const [badgePopping, setBadgePopping] = useState(false);
  const prevBadgeRef = useRef(item.badge);

  useEffect(() => {
    const prev = prevBadgeRef.current;
    prevBadgeRef.current = item.badge;
    if (prev === undefined || prev === item.badge) return;
    setBadgePopping(true);
    const timer = window.setTimeout(() => setBadgePopping(false), 500);
    return () => window.clearTimeout(timer);
  }, [item.badge]);

  return (
    <button
      type="button"
      className="ui-sidebar-link"
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.label : undefined}
      title={collapsed ? item.label : undefined}
      onClick={() => onChoose(item.id)}
    >
      {item.icon !== undefined ? (
        <span
          className="ui-sidebar-icon"
          data-motion={item.iconMotion}
          aria-hidden="true"
        >
          {item.icon}
        </span>
      ) : null}
      <span className="ui-sidebar-label">{item.label}</span>
      {item.badge !== undefined ? (
        <span
          className="ui-badge ui-sidebar-badge"
          data-tone="neutral"
          data-pop={badgePopping ? "true" : undefined}
          onAnimationEnd={() => setBadgePopping(false)}
        >
          {item.badge}
        </span>
      ) : null}
      {collapsed ? (
        <span className="ui-sidebar-tooltip" aria-hidden="true">
          {item.label}
        </span>
      ) : null}
    </button>
  );
}

export function UiSidebarNav({
  items,
  activeId,
  defaultActiveId = "",
  onActiveChange,
  label = "侧边导航",
  collapsed = false,
  variant = "classic",
  className,
}: UiSidebarNavProps) {
  const [internal, setInternal] = useState(defaultActiveId);
  const current = activeId !== undefined ? activeId : internal;

  const choose = (id: string) => {
    if (activeId === undefined) setInternal(id);
    onActiveChange?.(id);
  };

  return (
    <nav
      className={classes("ui-sidebar-nav", className)}
      data-collapsed={collapsed ? "true" : undefined}
      data-variant={variant !== "classic" ? variant : undefined}
      aria-label={label}
    >
      {items.map((item) => (
        <SidebarNavButton
          key={item.id}
          item={item}
          active={current === item.id}
          collapsed={collapsed}
          onChoose={choose}
        />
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
        <div style={{ display: "grid", gap: "var(--ui-space-15)" }}>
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
                <div style={{ fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>{item.body}</div>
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

export interface UiExpandableSearchProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  label?: string;
  expandedWidth?: string;
  clearable?: boolean;
  collapseOnBlur?: boolean;
  className?: string;
}

export function UiExpandableSearch({
  value,
  defaultValue = "",
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  onSubmit,
  placeholder = "搜索...",
  label = "展开搜索",
  expandedWidth,
  clearable = true,
  collapseOnBlur = true,
  className,
}: UiExpandableSearchProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const isOpen = open !== undefined ? open : internalOpen;
  const prevOpenRef = useRef(isOpen);

  const setOpenState = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const setTextValue = (next: string) => {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };

  useEffect(() => {
    if (isOpen && !prevOpenRef.current) {
      inputRef.current?.focus();
    }
    prevOpenRef.current = isOpen;
  }, [isOpen]);

  const handleTrigger = () => {
    if (!isOpen) {
      setOpenState(true);
      return;
    }
    if (currentValue.trim()) {
      onSubmit?.(currentValue);
      return;
    }
    setOpenState(false);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpenState(false);
      triggerRef.current?.focus();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLFormElement>) => {
    if (!collapseOnBlur || !isOpen || currentValue.trim()) return;
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
      setOpenState(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.(currentValue);
  };

  return (
    <form
      className={classes("ui-expandable-search", className)}
      data-open={isOpen ? "true" : "false"}
      style={
        expandedWidth
          ? ({ "--ui-search-expanded-width": expandedWidth } as CSSProperties)
          : undefined
      }
      onSubmit={handleSubmit}
      onBlur={handleBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        className="ui-expandable-search-trigger"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={handleTrigger}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </button>
      <input
        ref={inputRef}
        type="search"
        className="ui-expandable-search-input"
        value={currentValue}
        placeholder={placeholder}
        aria-label={placeholder}
        tabIndex={isOpen ? 0 : -1}
        onChange={(event) => setTextValue(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {clearable && isOpen && currentValue ? (
        <button
          type="button"
          className="ui-expandable-search-clear"
          aria-label="清空搜索"
          onClick={() => {
            setTextValue("");
            inputRef.current?.focus();
          }}
        >
          ×
        </button>
      ) : null}
    </form>
  );
}

export interface FocusCardItem {
  id: string;
  title: string;
  summary: string;
  eyebrow?: string;
  actionLabel?: string;
  primary?: boolean;
}

export interface UiFocusCardsProps {
  items: ReadonlyArray<FocusCardItem>;
  onSelect?: (id: string) => void;
  label?: string;
  className?: string;
}

export function UiFocusCards({
  items,
  onSelect,
  label = "焦点推荐卡片",
  className,
}: UiFocusCardsProps) {
  const hasExplicitPrimary = items.some((item) => item.primary);
  return (
    <section className={classes("ui-focus-cards", className)} aria-label={label}>
      {items.map((item, index) => {
        const primary = Boolean(item.primary || (!hasExplicitPrimary && index === 0));
        return (
          <button
            key={item.id}
            type="button"
            className="ui-focus-card"
            data-primary={primary ? "true" : undefined}
            onClick={() => onSelect?.(item.id)}
          >
            <div style={{ display: "grid", gap: "var(--ui-space-15)" }}>
              {item.eyebrow ? (
                <small
                  style={{
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--ui-muted)",
                  }}
                >
                  {item.eyebrow}
                </small>
              ) : null}
              <h3 className="ui-focus-card-title">{item.title}</h3>
              <p className="ui-focus-card-summary">{item.summary}</p>
            </div>
            {item.actionLabel ? (
              <span
                style={{
                  fontSize: "var(--ui-font-caption)",
                  color: "var(--ui-accent)",
                  fontWeight: 600,
                }}
              >
                {item.actionLabel} →
              </span>
            ) : null}
          </button>
        );
      })}
    </section>
  );
}

export interface UiLocaleSwitcherProps {
  value?: UiLocale;
  defaultValue?: UiLocale;
  locales?: ReadonlyArray<LocaleOption>;
  variant?: "segmented" | "select" | "pill";
  ariaLabel?: string;
  onValueChange?: (value: UiLocale) => void;
  className?: string;
}

export function UiLocaleSwitcher({
  value,
  defaultValue,
  locales = SUPPORTED_LOCALES,
  variant = "segmented",
  ariaLabel,
  onValueChange,
  className,
}: UiLocaleSwitcherProps) {
  const { locale: themeLocale, t } = useUiLocale();
  const [internal, setInternal] = useState<UiLocale | undefined>(defaultValue);
  const currentLocale = normalizeLocale(value ?? internal ?? themeLocale);
  const resolvedLabel = ariaLabel ?? t("locale.switcherLabel");

  const choose = (next: UiLocale) => {
    const normalized = normalizeLocale(next);
    if (value === undefined) setInternal(normalized);
    onValueChange?.(normalized);
  };

  if (variant === "select") {
    return (
      <select
        className={classes("ui-select ui-locale-switcher-select", className)}
        value={currentLocale}
        aria-label={resolvedLabel}
        onChange={(e) => choose(e.target.value as UiLocale)}
      >
        {locales.map((item) => (
          <option key={item.code} value={item.code}>
            {item.nativeLabel}
          </option>
        ))}
      </select>
    );
  }

  return (
    <div
      className={classes("ui-locale-switcher", className)}
      data-variant={variant}
      role="group"
      aria-label={resolvedLabel}
    >
      {locales.map((item) => (
        <button
          key={item.code}
          type="button"
          className="ui-locale-switcher-btn"
          lang={item.code}
          aria-pressed={currentLocale === item.code}
          onClick={() => choose(item.code)}
        >
          {variant === "pill" ? item.shortLabel : item.nativeLabel}
        </button>
      ))}
    </div>
  );
}
