"use client";
import { useId, useMemo, useState, type ReactNode } from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface UiToolbarProps {
  label?: string;
  sticky?: boolean;
  density?: "comfortable" | "compact";
  start?: ReactNode;
  end?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function UiToolbar({
  label = "工作台工具栏",
  sticky = false,
  density = "comfortable",
  start,
  end,
  children,
  className,
}: UiToolbarProps) {
  return (
    <div
      className={classes("ui-toolbar", className)}
      role="toolbar"
      aria-label={label}
      data-sticky={sticky ? "true" : undefined}
      data-density={density}
    >
      {start ? <div className="ui-toolbar-group">{start}</div> : null}
      {children ? <div className="ui-toolbar-group">{children}</div> : null}
      {end ? <div className="ui-toolbar-group">{end}</div> : null}
    </div>
  );
}

export interface UiSplitInspectorProps {
  inspectorTitle?: string;
  collapsible?: boolean;
  inspectorOpen?: boolean;
  defaultInspectorOpen?: boolean;
  onInspectorOpenChange?: (open: boolean) => void;
  label?: string;
  inspector?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function UiSplitInspector({
  inspectorTitle = "详情检查器",
  collapsible = true,
  inspectorOpen,
  defaultInspectorOpen = true,
  onInspectorOpenChange,
  label = "主从分栏工作区",
  inspector,
  children,
  className,
}: UiSplitInspectorProps) {
  const [internal, setInternal] = useState(defaultInspectorOpen);
  const open = inspectorOpen !== undefined ? inspectorOpen : internal;

  function setOpen(next: boolean) {
    if (inspectorOpen === undefined) setInternal(next);
    onInspectorOpenChange?.(next);
  }

  return (
    <section className={classes("ui-split-inspector", className)} aria-label={label}>
      <div className="ui-split-main">{children}</div>
      {open ? (
        <aside className="ui-split-aside" aria-label={inspectorTitle}>
          <header
            className="ui-actions"
            style={{ justifyContent: "space-between", marginBottom: "var(--ui-space-25)" }}
          >
            <strong style={{ fontSize: "var(--ui-font-caption)" }}>{inspectorTitle}</strong>
            {collapsible ? (
              <UiButton size="sm" variant="ghost" onClick={() => setOpen(false)}>
                收起
              </UiButton>
            ) : null}
          </header>
          {inspector}
        </aside>
      ) : null}
    </section>
  );
}

export interface CalendarDayMark {
  date: string;
  count?: number;
  label?: string;
}

export interface UiCalendarMonthProps {
  year: number;
  month: number;
  selected?: string;
  defaultSelected?: string;
  onSelectedChange?: (date: string) => void;
  marks?: ReadonlyArray<CalendarDayMark>;
  label?: string;
  onChangeMonth?: (payload: { year: number; month: number }) => void;
  className?: string;
}

const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"] as const;

export function UiCalendarMonth({
  year,
  month,
  selected,
  defaultSelected = "",
  onSelectedChange,
  marks = [],
  label = "月度日历",
  onChangeMonth,
  className,
}: UiCalendarMonthProps) {
  const [internalSel, setInternalSel] = useState(defaultSelected);
  const resolvedSel = selected !== undefined ? selected : internalSel;

  const markMap = useMemo(() => {
    const m = new Map<string, CalendarDayMark>();
    for (const item of marks) m.set(item.date, item);
    return m;
  }, [marks]);

  const cells = useMemo(() => {
    const first = new Date(year, month - 1, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month, 0).getDate();
    const out: Array<{ iso: string; day: number; outside: boolean; mark?: CalendarDayMark }> = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(year, month - 1, i - startOffset + 1);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const outside = i < startOffset || i >= startOffset + daysInMonth;
      out.push({ iso, day: d.getDate(), outside, mark: markMap.get(iso) });
    }
    return out;
  }, [year, month, markMap]);

  function stepMonth(delta: number) {
    const d = new Date(year, month - 1 + delta, 1);
    onChangeMonth?.({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }

  return (
    <section className={classes("ui-calendar-month", className)} aria-label={label}>
      <header className="ui-calendar-head">
        <UiButton size="sm" variant="ghost" aria-label="上一月" onClick={() => stepMonth(-1)}>
          ‹
        </UiButton>
        <strong>
          {year} 年 {month} 月
        </strong>
        <UiButton size="sm" variant="ghost" aria-label="下一月" onClick={() => stepMonth(1)}>
          ›
        </UiButton>
      </header>
      <div className="ui-calendar-grid">
        {WEEKDAYS.map((w) => (
          <span key={w} className="ui-calendar-weekday">
            {w}
          </span>
        ))}
        {cells.map((cell) => (
          <button
            key={cell.iso}
            type="button"
            className="ui-calendar-day"
            data-outside={cell.outside ? "true" : undefined}
            aria-pressed={resolvedSel === cell.iso}
            onClick={() => {
              if (selected === undefined) setInternalSel(cell.iso);
              onSelectedChange?.(cell.iso);
            }}
          >
            <span>{cell.day}</span>
            {cell.mark?.label || cell.mark?.count ? (
              <span className="ui-calendar-badge">
                {cell.mark.label || `${cell.mark.count}项`}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </section>
  );
}

export interface PropertyField {
  key: string;
  label: string;
  value: string;
  type?: "text" | "number" | "select";
  options?: ReadonlyArray<{ value: string; label: string }>;
  readonly?: boolean;
}

export interface UiPropertySheetProps {
  title?: string;
  fields: ReadonlyArray<PropertyField>;
  label?: string;
  onChangeField?: (payload: { key: string; value: string }) => void;
  className?: string;
}

export function UiPropertySheet({
  title = "属性检查面板",
  fields,
  label = "属性面板",
  onChangeField,
  className,
}: UiPropertySheetProps) {
  const uid = useId();
  return (
    <section className={classes("ui-property-sheet", className)} aria-label={label || title}>
      {title ? (
        <header>
          <strong style={{ fontSize: "var(--ui-font-caption)" }}>{title}</strong>
        </header>
      ) : null}
      <div>
        {fields.map((field) => (
          <div key={field.key} className="ui-property-row">
            <label htmlFor={`${uid}-${field.key}`} style={{ color: "var(--ui-muted)" }}>
              {field.label}
            </label>
            {field.type === "select" && field.options?.length ? (
              <select
                id={`${uid}-${field.key}`}
                className="ui-select"
                value={field.value}
                disabled={field.readonly}
                onChange={(e) => onChangeField?.({ key: field.key, value: e.target.value })}
              >
                {field.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={`${uid}-${field.key}`}
                type={field.type === "number" ? "number" : "text"}
                className="ui-input"
                value={field.value}
                readOnly={field.readonly}
                onChange={(e) => onChangeField?.({ key: field.key, value: e.target.value })}
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export interface SectionNavItem {
  id: string;
  label: string;
  href?: string;
  level?: 1 | 2;
}

export interface UiSectionNavProps {
  items: ReadonlyArray<SectionNavItem>;
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  title?: string;
  label?: string;
  className?: string;
}

export function UiSectionNav({
  items,
  activeId,
  defaultActiveId = "",
  onActiveIdChange,
  title = "页面目录",
  label = "页内目录导航",
  className,
}: UiSectionNavProps) {
  const [internal, setInternal] = useState(defaultActiveId || items[0]?.id || "");
  const current = activeId !== undefined ? activeId : internal;

  return (
    <nav className={classes("ui-section-nav", className)} aria-label={label}>
      {title ? (
        <strong
          style={{
            padding: "var(--ui-space-1) var(--ui-space-25)",
            fontSize: "var(--ui-font-micro)",
            color: "var(--ui-muted)",
            textTransform: "uppercase",
          }}
        >
          {title}
        </strong>
      ) : null}
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href || `#${item.id}`}
          aria-current={current === item.id ? "location" : undefined}
          style={item.level === 2 ? { paddingLeft: "var(--ui-space-5)" } : undefined}
          onClick={() => {
            if (activeId === undefined) setInternal(item.id);
            onActiveIdChange?.(item.id);
          }}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export interface WorkspaceTabItem {
  id: string;
  title: string;
  closable?: boolean;
  dirty?: boolean;
}

export interface UiWorkspaceTabsProps {
  tabs: ReadonlyArray<WorkspaceTabItem>;
  activeId?: string;
  defaultActiveId?: string;
  onActiveIdChange?: (id: string) => void;
  onClose?: (id: string) => void;
  onAdd?: () => void;
  label?: string;
  edgeFade?: boolean;
  className?: string;
}

export function UiWorkspaceTabs({
  tabs,
  activeId,
  defaultActiveId = "",
  onActiveIdChange,
  onClose,
  onAdd,
  label = "工作区多文档标签栏",
  edgeFade = true,
  className,
}: UiWorkspaceTabsProps) {
  const [internal, setInternal] = useState(defaultActiveId || tabs[0]?.id || "");
  const current = activeId !== undefined ? activeId : internal;

  return (
    <div
      className={classes("ui-workspace-tabs", edgeFade && "ui-scroll-x", className)}
      data-edge-fade={edgeFade ? "true" : undefined}
      role="tablist"
      aria-label={label}
    >
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className="ui-workspace-tab"
          data-active={current === tab.id ? "true" : undefined}
        >
          <button
            type="button"
            role="tab"
            aria-selected={current === tab.id}
            style={{
              border: 0,
              background: "transparent",
              padding: 0,
              font: "inherit",
              color: "inherit",
              cursor: "pointer",
            }}
            onClick={() => {
              if (activeId === undefined) setInternal(tab.id);
              onActiveIdChange?.(tab.id);
            }}
          >
            {tab.title}
            {tab.dirty ? " •" : ""}
          </button>
          {tab.closable ? (
            <button
              type="button"
              aria-label={`关闭 ${tab.title}`}
              style={{
                border: 0,
                background: "transparent",
                padding: "0 var(--ui-space-05)",
                color: "var(--ui-muted)",
                cursor: "pointer",
              }}
              onClick={() => onClose?.(tab.id)}
            >
              ×
            </button>
          ) : null}
        </div>
      ))}
      <button
        type="button"
        className="ui-button"
        data-variant="ghost"
        data-size="sm"
        aria-label="新建标签页"
        onClick={() => onAdd?.()}
      >
        +
      </button>
    </div>
  );
}
