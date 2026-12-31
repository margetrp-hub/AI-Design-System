"use client";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  computeCalendarMonthGrid,
  computeDotMatrixLayout,
  formatCalendarMonthTitle,
  getCalendarWeekdays,
  resolveChartToneColor,
  type ChartTone,
} from "@ai-design-system/effects";
import { classes, UiButton } from "../primitives/primitives.js";
import { UiCheckbox } from "../forms/forms.js";
import { UiPopover } from "../overlay/overlays.js";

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

export type CalendarMarkTone = ChartTone;

export interface CalendarDayMark {
  date: string;
  count?: number;
  label?: string;
  tone?: CalendarMarkTone;
  color?: string;
  series?: string;
  meta?: string;
}

export interface CalendarLegendItem {
  id?: string;
  label: string;
  meta?: string;
  tone?: CalendarMarkTone;
  color?: string;
  date?: string;
  series?: string;
}

export interface UiCalendarMonthProps {
  year: number;
  month: number;
  selected?: string;
  defaultSelected?: string;
  onSelectedChange?: (date: string) => void;
  activeSeries?: string | null;
  defaultActiveSeries?: string | null;
  onActiveSeriesChange?: (series: string | null) => void;
  marks?: ReadonlyArray<CalendarDayMark>;
  legend?: ReadonlyArray<CalendarLegendItem>;
  label?: string;
  subtitle?: string;
  monthLabel?: string;
  locale?: "zh" | "en";
  weekStartsOn?: 0 | 1;
  weekdays?: ReadonlyArray<string>;
  variant?: "grid" | "schedule";
  today?: string;
  showNavigation?: boolean;
  fixedWeeks?: boolean;
  onChangeMonth?: (payload: { year: number; month: number }) => void;
  onSelectDay?: (payload: { date: string; marks: CalendarDayMark[] }) => void;
  onSelectLegend?: (item: CalendarLegendItem) => void;
  className?: string;
}

function resolveCalendarTone(tone?: CalendarMarkTone, color?: string, idx = 0) {
  return resolveChartToneColor(tone || "accent", idx, color);
}

export function UiCalendarMonth({
  year,
  month,
  selected,
  defaultSelected = "",
  onSelectedChange,
  activeSeries,
  defaultActiveSeries = null,
  onActiveSeriesChange,
  marks = [],
  legend = [],
  label = "月度日历",
  subtitle,
  monthLabel,
  locale = "zh",
  weekStartsOn = 1,
  weekdays,
  variant = "grid",
  today,
  showNavigation = true,
  fixedWeeks,
  onChangeMonth,
  onSelectDay,
  onSelectLegend,
  className,
}: UiCalendarMonthProps) {
  const [internalSel, setInternalSel] = useState(defaultSelected);
  const [internalSeries, setInternalSeries] = useState<string | null>(defaultActiveSeries);
  const [hoveredSeries, setHoveredSeries] = useState<string | null>(null);
  const resolvedSel = selected !== undefined ? selected : internalSel;
  const controlledSeries = activeSeries !== undefined ? activeSeries : internalSeries;
  const effectiveSeries = hoveredSeries ?? controlledSeries ?? null;

  const resolvedWeekdays = useMemo(
    () => (weekdays && weekdays.length === 7 ? weekdays : getCalendarWeekdays(locale, weekStartsOn)),
    [weekdays, locale, weekStartsOn],
  );

  const resolvedMonthTitle = monthLabel || formatCalendarMonthTitle(year, month, locale);

  const markMap = useMemo(() => {
    const m = new Map<string, CalendarDayMark[]>();
    for (const item of marks) {
      const list = m.get(item.date);
      if (list) list.push(item);
      else m.set(item.date, [item]);
    }
    return m;
  }, [marks]);

  const cells = useMemo(() => {
    const useFixed = fixedWeeks !== undefined ? fixedWeeks : variant !== "schedule";
    const grid = computeCalendarMonthGrid(year, month, { weekStartsOn, fixedWeeks: useFixed });
    return grid.cells.map((c) => {
      const dayMarks = markMap.get(c.iso) ?? [];
      const primary = dayMarks[0];
      const primaryColor = primary ? resolveCalendarTone(primary.tone, primary.color, 0) : undefined;
      const seriesList = dayMarks.map((x) => x.series).filter(Boolean) as string[];
      const tooltip = dayMarks
        .map((x) => [x.label, x.meta].filter(Boolean).join(" · "))
        .filter(Boolean)
        .join(" / ");
      return {
        ...c,
        marks: dayMarks,
        primary,
        primaryColor,
        seriesList,
        tooltip,
        isToday: Boolean(today && today === c.iso),
      };
    });
  }, [year, month, weekStartsOn, fixedWeeks, variant, markMap, today]);

  function stepMonth(delta: number) {
    const d = new Date(year, month - 1 + delta, 1);
    onChangeMonth?.({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }

  function selectDate(iso: string, dayMarks: CalendarDayMark[]) {
    if (selected === undefined) setInternalSel(iso);
    onSelectedChange?.(iso);
    onSelectDay?.({ date: iso, marks: dayMarks });
  }

  function handleLegendClick(item: CalendarLegendItem) {
    const key = item.series ?? item.id ?? item.label;
    const next = controlledSeries === key ? null : key;
    if (activeSeries === undefined) setInternalSeries(next);
    onActiveSeriesChange?.(next);
    if (item.date) {
      if (selected === undefined) setInternalSel(item.date);
      onSelectedChange?.(item.date);
    }
    onSelectLegend?.(item);
  }

  return (
    <section
      className={classes("ui-calendar-month", className)}
      data-variant={variant}
      aria-label={label}
    >
      <header className="ui-calendar-head">
        <div className="ui-calendar-title-group">
          <strong className="ui-calendar-title">{resolvedMonthTitle}</strong>
          {showNavigation ? (
            <span className="ui-calendar-nav">
              <UiButton className="ui-calendar-nav-prev" size="sm" variant="ghost" aria-label="上一月" onClick={() => stepMonth(-1)}>
                ‹
              </UiButton>
              <UiButton className="ui-calendar-nav-next" size="sm" variant="ghost" aria-label="下一月" onClick={() => stepMonth(1)}>
                ›
              </UiButton>
            </span>
          ) : null}
        </div>
        {subtitle ? <span className="ui-calendar-subtitle">{subtitle}</span> : null}
      </header>
      <div className="ui-calendar-grid">
        {resolvedWeekdays.map((w) => (
          <span key={w} className="ui-calendar-weekday">
            {w}
          </span>
        ))}
        {cells.map((cell) => {
          const match = Boolean(effectiveSeries && cell.seriesList.length && cell.seriesList.includes(effectiveSeries));
          const dim = Boolean(effectiveSeries && cell.seriesList.length && !cell.seriesList.includes(effectiveSeries));
          return (
            <button
              key={cell.iso}
              type="button"
              className="ui-calendar-day"
              data-outside={cell.outside ? "true" : undefined}
              data-today={cell.isToday ? "true" : undefined}
              data-has-mark={cell.marks.length ? "true" : undefined}
              data-series-match={match ? "true" : undefined}
              data-series-dim={dim ? "true" : undefined}
              style={cell.primaryColor ? ({ "--_cal-tone": cell.primaryColor } as CSSProperties) : undefined}
              title={cell.tooltip || undefined}
              aria-pressed={resolvedSel === cell.iso}
              aria-current={cell.isToday ? "date" : undefined}
              onClick={() => selectDate(cell.iso, cell.marks)}
            >
              <span className="ui-calendar-day-num">{cell.day}</span>
              {variant === "schedule" ? (
                <span className="ui-calendar-dots" aria-hidden="true">
                  {cell.marks.length ? (
                    cell.marks.slice(0, 3).map((mk, mIdx) => (
                      <span
                        key={mIdx}
                        className="ui-calendar-dot"
                        style={{ "--_dot-color": resolveCalendarTone(mk.tone, mk.color, mIdx) } as CSSProperties}
                      />
                    ))
                  ) : cell.isToday ? (
                    <span className="ui-calendar-dot" data-today="true" />
                  ) : null}
                </span>
              ) : cell.primary?.label || cell.primary?.count ? (
                <span className="ui-calendar-badge">
                  {cell.primary.label || `${cell.primary.count}项`}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      {legend.length ? (
        <footer className="ui-calendar-legend" onPointerLeave={() => setHoveredSeries(null)}>
          {legend.map((item, idx) => {
            const key = item.series ?? item.id ?? item.label;
            const active = effectiveSeries === key;
            const dim = effectiveSeries !== null && !active;
            return (
              <button
                key={item.id ?? item.series ?? item.label}
                type="button"
                className="ui-calendar-legend-item"
                data-active={active ? "true" : undefined}
                data-dim={dim ? "true" : undefined}
                onPointerEnter={() => setHoveredSeries(key)}
                onClick={() => handleLegendClick(item)}
              >
                <span
                  className="ui-calendar-legend-dot"
                  style={{ "--_dot-color": resolveCalendarTone(item.tone, item.color, idx) } as CSSProperties}
                  aria-hidden="true"
                />
                <span className="ui-calendar-legend-label">{item.label}</span>
                {item.meta ? <span className="ui-calendar-legend-meta">{item.meta}</span> : null}
              </button>
            );
          })}
        </footer>
      ) : null}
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

export interface WorkspaceSection {
  id: string;
  label: string;
  locked?: boolean;
  defaultHidden?: boolean;
}

export interface UiWorkspaceCustomizerProps {
  sections: ReadonlyArray<WorkspaceSection>;
  visibleIds?: string[];
  defaultVisibleIds?: string[];
  onVisibleIdsChange?: (ids: string[]) => void;
  order?: string[];
  defaultOrder?: string[];
  onOrderChange?: (ids: string[]) => void;
  density?: "comfortable" | "compact";
  defaultDensity?: "comfortable" | "compact";
  onDensityChange?: (density: "comfortable" | "compact") => void;
  showDensity?: boolean;
  triggerLabel?: string;
  label?: string;
  onReset?: () => void;
  className?: string;
}

export function UiWorkspaceCustomizer({
  sections,
  visibleIds,
  defaultVisibleIds,
  onVisibleIdsChange,
  order,
  defaultOrder,
  onOrderChange,
  density,
  defaultDensity = "comfortable",
  onDensityChange,
  showDensity = true,
  triggerLabel = "自定义工作台",
  label = "自定义工作台布局",
  onReset,
  className,
}: UiWorkspaceCustomizerProps) {
  const [open, setOpen] = useState(false);
  const [internalOrder, setInternalOrder] = useState<string[]>(() =>
    defaultOrder?.length ? [...defaultOrder] : sections.map((s) => s.id),
  );
  const [internalVisible, setInternalVisible] = useState<string[]>(() =>
    defaultVisibleIds?.length
      ? [...defaultVisibleIds]
      : sections.filter((s) => s.locked || !s.defaultHidden).map((s) => s.id),
  );
  const [internalDensity, setInternalDensity] = useState<"comfortable" | "compact">(
    defaultDensity,
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const curOrder = order !== undefined ? order : internalOrder;
  const curVisible = visibleIds !== undefined ? visibleIds : internalVisible;
  const curDensity = density !== undefined ? density : internalDensity;

  const setOrder = (next: string[]) => {
    if (order === undefined) setInternalOrder(next);
    onOrderChange?.(next);
  };
  const setVisible = (next: string[]) => {
    if (visibleIds === undefined) setInternalVisible(next);
    onVisibleIdsChange?.(next);
  };
  const setDensityVal = (next: "comfortable" | "compact") => {
    if (density === undefined) setInternalDensity(next);
    onDensityChange?.(next);
  };

  const orderedSections = useMemo(() => {
    const byId = new Map(sections.map((s) => [s.id, s]));
    const out: WorkspaceSection[] = [];
    for (const id of curOrder) {
      const sec = byId.get(id);
      if (sec) out.push(sec);
    }
    for (const sec of sections) {
      if (!out.includes(sec)) out.push(sec);
    }
    return out;
  }, [sections, curOrder]);

  const visibleCount = orderedSections.filter(
    (s) => s.locked || curVisible.includes(s.id),
  ).length;

  function toggleSection(sec: WorkspaceSection, checked: boolean) {
    if (sec.locked) return;
    if (checked) {
      if (!curVisible.includes(sec.id)) setVisible([...curVisible, sec.id]);
    } else if (visibleCount > 1) {
      setVisible(curVisible.filter((id) => id !== sec.id));
    }
  }

  function moveSection(id: string, delta: -1 | 1) {
    const list = orderedSections.map((s) => s.id);
    const idx = list.indexOf(id);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= list.length) return;
    const next = [...list];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    setOrder(next);
  }

  function dropSection(targetId: string) {
    const sourceId = draggingId;
    setDraggingId(null);
    setDragOverId(null);
    if (!sourceId || sourceId === targetId) return;
    const list = orderedSections.map((s) => s.id);
    const from = list.indexOf(sourceId);
    const to = list.indexOf(targetId);
    if (from < 0 || to < 0) return;
    list.splice(from, 1);
    list.splice(to, 0, sourceId);
    setOrder(list);
  }

  function resetLayout() {
    setOrder(sections.map((s) => s.id));
    setVisible(sections.filter((s) => s.locked || !s.defaultHidden).map((s) => s.id));
    setDensityVal("comfortable");
    onReset?.();
  }

  return (
    <div className={classes("ui-ws-customizer", className)}>
      <UiPopover
        label={label}
        open={open}
        onOpenChange={setOpen}
        side="bottom"
        align="end"
        trigger={
          <UiButton type="button" size="sm" variant="secondary">
            {triggerLabel} {visibleCount}/{sections.length}
          </UiButton>
        }
      >
        <div className="ui-ws-customizer-panel">
          <div className="ui-ws-customizer-head">
            <span>
              已显示 {visibleCount}/{sections.length} 个模块
            </span>
            <UiButton type="button" size="sm" variant="ghost" onClick={resetLayout}>
              恢复默认
            </UiButton>
          </div>
          {showDensity ? (
            <div className="ui-ws-customizer-density" role="group" aria-label="布局密度">
              <button
                type="button"
                aria-pressed={curDensity === "comfortable"}
                onClick={() => setDensityVal("comfortable")}
              >
                舒展布局
              </button>
              <button
                type="button"
                aria-pressed={curDensity === "compact"}
                onClick={() => setDensityVal("compact")}
              >
                紧凑布局
              </button>
            </div>
          ) : null}
          <ul className="ui-ws-customizer-list">
            {orderedSections.map((sec, idx) => {
              const isOn = sec.locked || curVisible.includes(sec.id);
              return (
                <li
                  key={sec.id}
                  className="ui-ws-customizer-row"
                  draggable
                  data-drag-over={dragOverId === sec.id || undefined}
                  onDragStart={() => setDraggingId(sec.id)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverId(sec.id);
                  }}
                  onDragLeave={() => {
                    if (dragOverId === sec.id) setDragOverId(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    dropSection(sec.id);
                  }}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDragOverId(null);
                  }}
                >
                  <UiCheckbox
                    checked={isOn}
                    label={sec.label}
                    disabled={sec.locked || (isOn && visibleCount <= 1)}
                    onCheckedChange={(checked) => toggleSection(sec, checked)}
                  />
                  <span className="ui-ws-customizer-move">
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={`上移 ${sec.label}`}
                      onClick={() => moveSection(sec.id, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedSections.length - 1}
                      aria-label={`下移 ${sec.label}`}
                      onClick={() => moveSection(sec.id, 1)}
                    >
                      ↓
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </UiPopover>
    </div>
  );
}

export interface UiExpandableCardProps {
  title: string;
  subtitle?: string;
  mode?: "overlay" | "inline";
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  expandLabel?: string;
  collapseLabel?: string;
  actions?: ReactNode;
  detail?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function UiExpandableCard({
  title,
  subtitle,
  mode = "overlay",
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  expandLabel = "展开详情",
  collapseLabel = "收起",
  actions,
  detail,
  children,
  className,
}: UiExpandableCardProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const triggerWrapRef = useRef<HTMLDivElement>(null);
  const isExpanded = expanded !== undefined ? expanded : internalExpanded;

  const setOpen = (next: boolean) => {
    if (expanded === undefined) setInternalExpanded(next);
    onExpandedChange?.(next);
  };

  const collapse = () => {
    if (!isExpanded) return;
    setOpen(false);
    requestAnimationFrame(() => {
      triggerWrapRef.current?.querySelector<HTMLElement>("button")?.focus();
    });
  };

  useEffect(() => {
    if (!isExpanded || typeof document === "undefined") return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        collapse();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isExpanded]);

  return (
    <>
      {isExpanded && mode === "overlay" ? (
        <div className="ui-expand-card-backdrop" aria-hidden="true" onClick={collapse} />
      ) : null}
      <article
        className={classes("ui-expand-card", className)}
        data-expanded={isExpanded ? "true" : undefined}
        data-mode={mode}
        role={isExpanded && mode === "overlay" ? "dialog" : undefined}
        aria-modal={isExpanded && mode === "overlay" ? "true" : undefined}
        aria-label={title}
      >
        <header className="ui-expand-card-head">
          <div className="ui-expand-card-copy">
            <h3 className="ui-expand-card-title">{title}</h3>
            {subtitle ? <p className="ui-expand-card-sub">{subtitle}</p> : null}
          </div>
          <div ref={triggerWrapRef} className="ui-expand-card-actions">
            {actions}
            <UiButton
              type="button"
              size="sm"
              variant={isExpanded ? "secondary" : "ghost"}
              aria-expanded={isExpanded}
              onClick={() => (isExpanded ? collapse() : setOpen(true))}
            >
              {isExpanded ? `${collapseLabel} · Esc` : expandLabel}
            </UiButton>
          </div>
        </header>
        <div className="ui-expand-card-body">{children}</div>
        {isExpanded && detail ? <div className="ui-expand-card-detail">{detail}</div> : null}
      </article>
    </>
  );
}

export interface UiDotMatrixNumberProps {
  value: string | number;
  label?: string;
  unit?: string;
  dotSize?: number;
  gap?: number;
  showGhost?: boolean;
  tone?: "text" | ChartTone;
  ariaLabel?: string;
  className?: string;
}

export function UiDotMatrixNumber({
  value,
  label,
  unit,
  dotSize = 4,
  gap = 2,
  showGhost = true,
  tone = "text",
  ariaLabel,
  className,
}: UiDotMatrixNumberProps) {
  const layout = useMemo(
    () => computeDotMatrixLayout(value, { dotSize, gap }),
    [value, dotSize, gap],
  );
  const activeColor = tone === "text" ? "var(--ui-text)" : resolveChartToneColor(tone, 0);
  const acc = ariaLabel || `${label ? `${label} ` : ""}${value}${unit || ""}`.trim();

  return (
    <figure className={classes("ui-dot-matrix", className)} aria-label={acc}>
      {label ? (
        <figcaption className="ui-dot-matrix-head">
          <span className="ui-dot-matrix-label">{label}</span>
        </figcaption>
      ) : null}
      <div className="ui-dot-matrix-row">
        <svg
          className="ui-dot-matrix-svg"
          width={layout.width}
          height={layout.height}
          viewBox={layout.viewBox}
          role="img"
          aria-label={acc}
          style={{ "--_dm-color": activeColor } as CSSProperties}
        >
          {layout.cells.map((cell, idx) =>
            cell.on || showGhost ? (
              <circle
                key={idx}
                className={cell.on ? "ui-dot-matrix-dot" : "ui-dot-matrix-ghost"}
                cx={cell.cx}
                cy={cell.cy}
                r={layout.radius}
              />
            ) : null,
          )}
        </svg>
        {unit ? <span className="ui-dot-matrix-unit">{unit}</span> : null}
      </div>
    </figure>
  );
}
