"use client";
import { useMemo, useState, type CSSProperties } from "react";
import { classes, UiButton } from "../primitives/primitives.js";

export interface TreeNode {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  children?: ReadonlyArray<TreeNode>;
}

export interface UiTreeViewProps {
  nodes: ReadonlyArray<TreeNode>;
  selected?: string;
  defaultSelected?: string;
  onSelectedChange?: (id: string) => void;
  expanded?: ReadonlyArray<string>;
  defaultExpanded?: ReadonlyArray<string>;
  onExpandedChange?: (ids: string[]) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
  label?: string;
  className?: string;
}

function filterTreeNodes(list: ReadonlyArray<TreeNode>, q: string): TreeNode[] {
  if (!q) return [...list];
  const out: TreeNode[] = [];
  for (const item of list) {
    const matchedChildren = item.children ? filterTreeNodes(item.children, q) : [];
    if (item.label.toLowerCase().includes(q) || matchedChildren.length) {
      out.push({ ...item, children: matchedChildren });
    }
  }
  return out;
}

export function UiTreeView({
  nodes,
  selected,
  defaultSelected = "",
  onSelectedChange,
  expanded,
  defaultExpanded = [],
  onExpandedChange,
  searchable = false,
  searchPlaceholder = "搜索节点…",
  label = "层级树",
  className,
}: UiTreeViewProps) {
  const [internalSel, setInternalSel] = useState(defaultSelected);
  const [internalExp, setInternalExp] = useState<string[]>([...defaultExpanded]);
  const [query, setQuery] = useState("");
  const currentSel = selected !== undefined ? selected : internalSel;
  const currentExp = expanded !== undefined ? expanded : internalExp;

  const flatRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = filterTreeNodes(nodes, q);
    const rows: Array<{
      node: TreeNode;
      depth: number;
      hasChildren: boolean;
      isExpanded: boolean;
    }> = [];
    function walk(list: ReadonlyArray<TreeNode>, depth: number) {
      for (const node of list) {
        const hasChildren = Boolean(node.children?.length);
        const isExpanded = q ? hasChildren : currentExp.includes(node.id);
        rows.push({ node, depth, hasChildren, isExpanded });
        if (hasChildren && isExpanded && node.children) walk(node.children, depth + 1);
      }
    }
    walk(filtered, 0);
    return rows;
  }, [nodes, query, currentExp]);

  function toggleExpand(id: string) {
    const next = currentExp.includes(id)
      ? currentExp.filter((x) => x !== id)
      : [...currentExp, id];
    if (expanded === undefined) setInternalExp(next);
    onExpandedChange?.(next);
  }

  function selectNode(id: string) {
    if (selected === undefined) setInternalSel(id);
    onSelectedChange?.(id);
  }

  return (
    <section className={classes("ui-tree", className)} aria-label={label}>
      {searchable ? (
        <input
          type="search"
          className="ui-input ui-tree-search"
          value={query}
          placeholder={searchPlaceholder}
          aria-label={`${label}搜索`}
          onChange={(e) => setQuery(e.target.value)}
        />
      ) : null}
      <ul className="ui-tree-list" role="tree" aria-label={label}>
        {flatRows.map((row) => (
          <li
            key={row.node.id}
            className="ui-tree-row"
            role="treeitem"
            aria-level={row.depth + 1}
            aria-selected={currentSel === row.node.id}
            aria-expanded={row.hasChildren ? row.isExpanded : undefined}
            style={{ paddingLeft: `${row.depth * 18}px` }}
          >
            {row.hasChildren ? (
              <button
                type="button"
                className="ui-tree-toggle"
                aria-label={row.isExpanded ? `收起 ${row.node.label}` : `展开 ${row.node.label}`}
                onClick={() => toggleExpand(row.node.id)}
              >
                {row.isExpanded ? "▾" : "▸"}
              </button>
            ) : (
              <span className="ui-tree-toggle" aria-hidden="true" />
            )}
            <button
              type="button"
              className="ui-tree-item"
              aria-selected={currentSel === row.node.id}
              disabled={row.node.disabled}
              onClick={() => selectNode(row.node.id)}
            >
              <span>{row.node.label}</span>
              {row.node.badge !== undefined ? (
                <span className="ui-badge" data-tone="neutral">
                  {row.node.badge}
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  tag?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  assignee?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  wipLimit?: number;
  cards: ReadonlyArray<KanbanCard>;
}

export interface UiKanbanBoardProps {
  columns: ReadonlyArray<KanbanColumn>;
  label?: string;
  onMove?: (payload: { cardId: string; fromColumnId: string; toColumnId: string }) => void;
  onSelectCard?: (cardId: string) => void;
  className?: string;
}

export function UiKanbanBoard({
  columns,
  label = "状态看板",
  onMove,
  onSelectCard,
  className,
}: UiKanbanBoardProps) {
  function moveCard(cardId: string, fromIdx: number, dir: -1 | 1) {
    const from = columns[fromIdx];
    const target = columns[fromIdx + dir];
    if (!from || !target) return;
    onMove?.({ cardId, fromColumnId: from.id, toColumnId: target.id });
  }

  return (
    <section className={classes("ui-kanban", className)} aria-label={label}>
      {columns.map((col, colIdx) => {
        const overWip = col.wipLimit !== undefined && col.cards.length > col.wipLimit;
        return (
          <div
            key={col.id}
            className="ui-kanban-col"
            data-over-wip={overWip ? "true" : undefined}
          >
            <header className="ui-kanban-head">
              <span>{col.title}</span>
              <span className="ui-badge" data-tone={overWip ? "warning" : "neutral"}>
                {col.wipLimit !== undefined
                  ? `${col.cards.length}/${col.wipLimit}`
                  : col.cards.length}
              </span>
            </header>
            <div className="ui-kanban-cards">
              {col.cards.map((card) => (
                <article key={card.id} className="ui-kanban-card">
                  <button
                    type="button"
                    className="ui-kanban-card-title"
                    style={{
                      border: 0,
                      background: "transparent",
                      padding: 0,
                      textAlign: "left",
                      color: "inherit",
                      cursor: "pointer",
                    }}
                    onClick={() => onSelectCard?.(card.id)}
                  >
                    {card.title}
                  </button>
                  {card.description ? (
                    <p className="ui-kanban-card-desc">{card.description}</p>
                  ) : null}
                  <div className="ui-kanban-card-actions">
                    <div className="ui-actions">
                      {card.tag ? (
                        <span className="ui-badge" data-tone={card.tone || "neutral"}>
                          {card.tag}
                        </span>
                      ) : null}
                      {card.assignee ? (
                        <small style={{ color: "var(--ui-muted)" }}>{card.assignee}</small>
                      ) : null}
                    </div>
                    <div className="ui-actions">
                      {colIdx > 0 ? (
                        <button
                          type="button"
                          className="ui-button"
                          data-variant="ghost"
                          data-size="sm"
                          aria-label={`将 ${card.title} 移至上一列`}
                          onClick={() => moveCard(card.id, colIdx, -1)}
                        >
                          ←
                        </button>
                      ) : null}
                      {colIdx < columns.length - 1 ? (
                        <button
                          type="button"
                          className="ui-button"
                          data-variant="ghost"
                          data-size="sm"
                          aria-label={`将 ${card.title} 移至下一列`}
                          onClick={() => moveCard(card.id, colIdx, 1)}
                        >
                          →
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

export interface ScheduleLane {
  id: string;
  label: string;
  subtitle?: string;
}

export interface ScheduleEvent {
  id: string;
  laneId: string;
  title: string;
  startHour: number;
  endHour: number;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  meta?: string;
}

export interface UiScheduleTimelineProps {
  lanes: ReadonlyArray<ScheduleLane>;
  items: ReadonlyArray<ScheduleEvent>;
  startHour?: number;
  endHour?: number;
  label?: string;
  onSelectEvent?: (id: string) => void;
  className?: string;
}

export function UiScheduleTimeline({
  lanes,
  items,
  startHour = 8,
  endHour = 20,
  label = "排期时间轴",
  onSelectEvent,
  className,
}: UiScheduleTimelineProps) {
  const span = Math.max(1, endHour - startHour);
  const ticks = useMemo(() => {
    const step = Math.max(1, Math.round(span / 4));
    const out: number[] = [];
    for (let h = startHour; h <= endHour; h += step) out.push(h);
    return out;
  }, [startHour, endHour, span]);

  function barStyle(ev: ScheduleEvent): CSSProperties {
    const s = Math.max(startHour, Math.min(endHour, ev.startHour));
    const e = Math.max(s + 0.5, Math.min(endHour, ev.endHour));
    const left = Math.min(96, ((s - startHour) / span) * 100);
    const width = Math.min(100 - left, Math.max(4, ((e - s) / span) * 100));
    return {
      left: `${left}%`,
      width: `${width}%`,
    };
  }

  return (
    <section className={classes("ui-timeline-grid", className)} aria-label={label}>
      <header className="ui-timeline-header">
        <span>资源泳道</span>
        <div className="ui-timeline-ticks">
          {ticks.map((hour) => (
            <span key={hour}>{String(hour).padStart(2, "0")}:00</span>
          ))}
        </div>
      </header>
      {lanes.map((lane) => (
        <div key={lane.id} className="ui-timeline-lane">
          <div className="ui-timeline-lane-label">
            <strong>{lane.label}</strong>
            {lane.subtitle ? <small>{lane.subtitle}</small> : null}
          </div>
          <div className="ui-timeline-track">
            {items
              .filter((i) => i.laneId === lane.id)
              .map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className="ui-timeline-bar"
                  data-tone={ev.tone || "neutral"}
                  style={barStyle(ev)}
                  title={ev.meta ? `${ev.title} (${ev.meta})` : ev.title}
                  onClick={() => onSelectEvent?.(ev.id)}
                >
                  {ev.title}
                </button>
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}

export interface UiDiffViewerProps {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
  view?: "split" | "unified";
  title?: string;
  className?: string;
}

export function UiDiffViewer({
  before,
  after,
  beforeLabel = "变更前",
  afterLabel = "变更后",
  view = "split",
  title = "文本差异对比",
  className,
}: UiDiffViewerProps) {
  const [currentView, setCurrentView] = useState(view);
  const diff = useMemo(() => {
    const oldLines = before.split(/\r?\n/);
    const newLines = after.split(/\r?\n/);
    const oldSet = new Set(oldLines);
    const newSet = new Set(newLines);
    const removed = oldLines.map((text) => ({
      kind: newSet.has(text) ? ("same" as const) : ("remove" as const),
      text,
    }));
    const added = newLines.map((text) => ({
      kind: oldSet.has(text) ? ("same" as const) : ("add" as const),
      text,
    }));
    return {
      removed,
      added,
      addCount: added.filter((l) => l.kind === "add").length,
      removeCount: removed.filter((l) => l.kind === "remove").length,
    };
  }, [before, after]);

  return (
    <section className={classes("ui-diff", className)} aria-label={title}>
      <header className="ui-diff-head">
        <div className="ui-actions">
          <strong>{title}</strong>
          <span className="ui-diff-stats">
            <span style={{ color: "var(--ui-success)" }}>+{diff.addCount}</span>
            <span style={{ color: "var(--ui-danger)" }}>-{diff.removeCount}</span>
          </span>
        </div>
        <div className="ui-actions">
          <UiButton
            size="sm"
            variant={currentView === "split" ? "primary" : "ghost"}
            onClick={() => setCurrentView("split")}
          >
            双栏
          </UiButton>
          <UiButton
            size="sm"
            variant={currentView === "unified" ? "primary" : "ghost"}
            onClick={() => setCurrentView("unified")}
          >
            合并
          </UiButton>
        </div>
      </header>
      <div className="ui-diff-grid" data-view={currentView}>
        <pre className="ui-diff-pane" aria-label={beforeLabel}>
          <code>
            {diff.removed.map((line, idx) => (
              <span key={`r-${idx}`} className="ui-diff-line" data-kind={line.kind}>
                {line.kind === "remove" ? "- " : "  "}
                {line.text}
              </span>
            ))}
          </code>
        </pre>
        <pre className="ui-diff-pane" aria-label={afterLabel}>
          <code>
            {diff.added.map((line, idx) => (
              <span key={`a-${idx}`} className="ui-diff-line" data-kind={line.kind}>
                {line.kind === "add" ? "+ " : "  "}
                {line.text}
              </span>
            ))}
          </code>
        </pre>
      </div>
    </section>
  );
}

export interface StepperItem {
  id: string;
  title: string;
  description?: string;
  status?: "pending" | "current" | "done" | "error";
}

export interface UiStepperProps {
  steps: ReadonlyArray<StepperItem>;
  current?: string;
  defaultCurrent?: string;
  onCurrentChange?: (id: string) => void;
  orientation?: "horizontal" | "vertical";
  clickable?: boolean;
  label?: string;
  className?: string;
}

export function UiStepper({
  steps,
  current,
  defaultCurrent = "",
  onCurrentChange,
  orientation = "horizontal",
  clickable = false,
  label = "流程步骤",
  className,
}: UiStepperProps) {
  const [internal, setInternal] = useState(defaultCurrent || steps[0]?.id || "");
  const resolved = current !== undefined ? current : internal;
  const currentIdx = steps.findIndex((s) => s.id === resolved);

  function selectStep(id: string) {
    if (current === undefined) setInternal(id);
    onCurrentChange?.(id);
  }

  return (
    <ol
      className={classes("ui-stepper", className)}
      data-orientation={orientation}
      aria-label={label}
    >
      {steps.map((step, idx) => {
        const st =
          step.status || (resolved === step.id ? "current" : currentIdx > idx ? "done" : "pending");
        return (
          <li
            key={step.id}
            className="ui-stepper-step"
            data-status={st}
            aria-current={st === "current" ? "step" : undefined}
          >
            <span className="ui-stepper-marker" aria-hidden="true">
              {st === "done" ? "✓" : st === "error" ? "!" : idx + 1}
            </span>
            <div style={{ display: "grid", gap: "var(--ui-space-05)" }}>
              {clickable ? (
                <button
                  type="button"
                  style={{
                    border: 0,
                    background: "transparent",
                    padding: 0,
                    font: "inherit",
                    fontWeight: 600,
                    textAlign: "left",
                    color: "inherit",
                    cursor: "pointer",
                  }}
                  onClick={() => selectStep(step.id)}
                >
                  {step.title}
                </button>
              ) : (
                <strong style={{ fontSize: "var(--ui-font-caption)" }}>{step.title}</strong>
              )}
              {step.description ? (
                <small style={{ color: "var(--ui-muted)" }}>{step.description}</small>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export interface AvatarStackItem {
  id: string;
  name: string;
  src?: string;
  role?: string;
}

export interface UiAvatarStackProps {
  items: ReadonlyArray<AvatarStackItem>;
  max?: number;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

export function UiAvatarStack({
  items,
  max = 4,
  size = "md",
  label = "协作成员",
  className,
}: UiAvatarStackProps) {
  const visible = items.slice(0, max);
  const overflow = Math.max(0, items.length - max);
  return (
    <div
      className={classes("ui-avatar-stack", className)}
      data-size={size}
      role="group"
      aria-label={label}
    >
      {visible.map((item) => (
        <span
          key={item.id}
          className="ui-avatar-stack-item"
          title={item.role ? `${item.name} · ${item.role}` : item.name}
        >
          {item.src ? (
            <img src={item.src} alt={item.name} />
          ) : (
            <span>{Array.from(item.name.trim()).slice(0, 2).join("")}</span>
          )}
        </span>
      ))}
      {overflow > 0 ? (
        <span className="ui-avatar-stack-more" aria-label={`还有 ${overflow} 位成员`}>
          +{overflow}
        </span>
      ) : null}
    </div>
  );
}
