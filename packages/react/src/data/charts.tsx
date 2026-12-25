"use client";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { classes } from "../primitives/primitives.js";

/**
 * 通用数据图表（与 Vue 版对等）：桑基 / 热力日历 / 蜂群 / 坡度 / 子弹 / 矩形树图 / 河流 / 玫瑰。
 *
 * 统一契约：
 * - 根节点 class `ui-chart ui-chart-{kind}`，kind ∈ sankey | heatmap-calendar |
 *   beeswarm | slope | bullet | treemap | river | rose。
 * - 系列色只用 class `ui-chart-series-0..5`（形状 fill/stroke=currentColor 继承），
 *   状态 `ui-chart-positive|negative|warning`，热力 `ui-chart-heat-0..4`，禁止硬编码颜色。
 * - 文字 `ui-chart-label|value|axis`；tooltip 为 `div.ui-chart-tooltip`，跟随鼠标，
 *   hover 与键盘 focus 同效；入场 `ui-chart-enter` + `--ui-chart-delay`，
 *   描绘动画 `ui-chart-draw`（pathLength=1），数据切换 `ui-chart-transition`。
 * - 微交互：`highlightKey`/`onHighlight` 联动高亮（元素带 `data-key`，匹配
 *   `ui-chart-highlighted`、非匹配 `ui-chart-dimmed`）；点击锁定/下钻 `onSelect`
 *   （锁定态 `ui-chart-locked`，再点取消并回调 null）；河流/蜂群/坡度十字线
 *   `ui-chart-crosshair`；图例 hover/focus 隔离系列。空数据渲染 `ui-chart-empty`。
 */

export type UiChartFormatValue = (value: number) => string;

export interface UiChartBaseProps {
  /** 图表绘图区高度（px），默认 320。 */
  height?: number;
  title?: string;
  ariaLabel?: string;
  formatValue?: UiChartFormatValue;
  /** 空数据文案，默认「暂无数据」。 */
  emptyText?: string;
  className?: string;
  /** 受控联动高亮 key（与元素 data-key 对应）；本地 hover/锁定时临时优先。 */
  highlightKey?: string | null;
  onHighlight?: (key: string | null) => void;
}

/* ------------------------------------------------------------------ */
/* 内部工具                                                            */
/* ------------------------------------------------------------------ */

const VIEW_W = 640;

const defaultFormat: UiChartFormatValue = (value) =>
  new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 }).format(value);

const seriesClass = (index: number) => `ui-chart-series-${((index % 6) + 6) % 6}`;

const enterStyle = (index: number): CSSProperties =>
  ({ "--ui-chart-delay": `${Math.min(index, 24) * 40}ms` }) as CSSProperties;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

interface TooltipState {
  x: number;
  y: number;
  content: ReactNode;
}

/** hover/focus 高亮、点击锁定、跟随鼠标的 tooltip 的共享状态机。 */
function useChartInteraction<T>(props: UiChartBaseProps, onSelect?: (item: T | null) => void) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [lockedKey, setLockedKey] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const highlight = lockedKey ?? hoverKey ?? props.highlightKey ?? null;

  const setHighlight = useCallback(
    (key: string | null) => {
      setHoverKey(key);
      props.onHighlight?.(key);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.onHighlight],
  );

  const relativePoint = useCallback((clientX: number, clientY: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const showTooltip = useCallback(
    (content: ReactNode, clientX: number, clientY: number) => {
      setTooltip({ content, ...relativePoint(clientX, clientY) });
    },
    [relativePoint],
  );

  /** tooltip 跟随鼠标：在根节点 pointermove 时更新位置（内容不变）。 */
  const moveTooltip = useCallback(
    (event: ReactPointerEvent) => {
      setTooltip((prev) =>
        prev ? { ...prev, ...relativePoint(event.clientX, event.clientY) } : prev,
      );
    },
    [relativePoint],
  );

  const hideTooltip = useCallback(() => setTooltip(null), []);

  const toggleLock = useCallback(
    (key: string, item: T) => {
      setLockedKey((prev) => {
        const next = prev === key ? null : key;
        onSelect?.(next === null ? null : item);
        return next;
      });
    },
    [onSelect],
  );

  /** 某个元素在当前高亮态下应带的联动 class。match 表示它与高亮 key 关联。 */
  const stateClass = useCallback(
    (key: string, match?: boolean) => {
      const matched = match ?? key === highlight;
      return classes(
        highlight !== null && (matched ? "ui-chart-highlighted" : "ui-chart-dimmed"),
        lockedKey === key && "ui-chart-locked",
      );
    },
    [highlight, lockedKey],
  );

  /** 可交互元素（hover + focus 同效、Enter/Space 锁定、Esc 取消）的事件 props。 */
  const interactiveProps = useCallback(
    (key: string, item: T, tooltipContent: ReactNode, label: string) => ({
      tabIndex: 0,
      role: "button" as const,
      "aria-label": label,
      "aria-pressed": lockedKey === key,
      "data-key": key,
      onPointerEnter: (event: ReactPointerEvent) => {
        setHighlight(key);
        showTooltip(tooltipContent, event.clientX, event.clientY);
      },
      onPointerLeave: () => {
        setHighlight(null);
        hideTooltip();
      },
      onFocus: (event: { currentTarget: Element }) => {
        setHighlight(key);
        const rect = event.currentTarget.getBoundingClientRect();
        showTooltip(tooltipContent, rect.left + rect.width / 2, rect.top);
      },
      onBlur: () => {
        setHighlight(null);
        hideTooltip();
      },
      onClick: () => toggleLock(key, item),
      onKeyDown: (event: ReactKeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleLock(key, item);
        } else if (event.key === "Escape") {
          setLockedKey(null);
          setHighlight(null);
          hideTooltip();
          onSelect?.(null);
        }
      },
    }),
    [hideTooltip, lockedKey, onSelect, setHighlight, showTooltip, toggleLock],
  );

  return {
    rootRef,
    highlight,
    lockedKey,
    tooltip,
    setHighlight,
    showTooltip,
    moveTooltip,
    hideTooltip,
    toggleLock,
    stateClass,
    interactiveProps,
  };
}

type ChartInteraction<T> = ReturnType<typeof useChartInteraction<T>>;

function ChartShell<T>({
  kind,
  props,
  interaction,
  empty,
  defaultLabel,
  legend,
  children,
}: {
  kind: string;
  props: UiChartBaseProps;
  interaction: ChartInteraction<T>;
  empty: boolean;
  defaultLabel: string;
  legend?: ReactNode;
  children: ReactNode;
}) {
  const height = props.height ?? 320;
  return (
    <div
      ref={interaction.rootRef}
      className={classes("ui-chart", `ui-chart-${kind}`, props.className)}
      role="group"
      aria-label={props.ariaLabel ?? props.title ?? defaultLabel}
      style={{ position: "relative" }}
      onPointerMove={interaction.moveTooltip}
      onPointerLeave={interaction.hideTooltip}
    >
      {props.title ? <div className="ui-chart-title">{props.title}</div> : null}
      {empty ? (
        <div
          className="ui-chart-empty"
          role="status"
          style={{ height, display: "grid", placeItems: "center" }}
        >
          {props.emptyText ?? "暂无数据"}
        </div>
      ) : (
        children
      )}
      {legend}
      {interaction.tooltip ? (
        <div
          className="ui-chart-tooltip"
          role="tooltip"
          style={{
            position: "absolute",
            left: interaction.tooltip.x,
            top: interaction.tooltip.y,
            transform: "translate(-50%, calc(-100% - 10px))",
            pointerEvents: "none",
            zIndex: 2,
          }}
        >
          {interaction.tooltip.content}
        </div>
      ) : null}
    </div>
  );
}

/** 图例：hover/focus 隔离对应系列，点击锁定。 */
function ChartLegend<T>({
  items,
  interaction,
}: {
  items: { key: string; label: string; seriesIndex: number; item: T }[];
  interaction: ChartInteraction<T>;
}) {
  if (items.length < 2) return null;
  return (
    <div className="ui-chart-legend">
      {items.map(({ key, label, seriesIndex, item }) => (
        <button
          key={key}
          type="button"
          data-key={key}
          className={classes(
            "ui-chart-legend-item",
            interaction.stateClass(key),
          )}
          aria-pressed={interaction.lockedKey === key}
          onPointerEnter={() => interaction.setHighlight(key)}
          onPointerLeave={() => interaction.setHighlight(null)}
          onFocus={() => interaction.setHighlight(key)}
          onBlur={() => interaction.setHighlight(null)}
          onClick={() => interaction.toggleLock(key, item)}
        >
          <span
            className={classes("ui-chart-legend-swatch", seriesClass(seriesIndex))}
            aria-hidden="true"
          />
          <span className="ui-chart-label">{label}</span>
        </button>
      ))}
    </div>
  );
}

function tooltipBody(label: string, value: string, extra?: string): ReactNode {
  return (
    <>
      <span className="ui-chart-label">{label}</span>{" "}
      <span className="ui-chart-value">{value}</span>
      {extra ? <span className="ui-chart-axis"> {extra}</span> : null}
    </>
  );
}

/** 把指针事件换算成 SVG viewBox 坐标。 */
function svgPoint(
  event: ReactPointerEvent<SVGSVGElement>,
  height: number,
): { x: number; y: number } {
  const rect = event.currentTarget.getBoundingClientRect();
  return {
    x: rect.width ? ((event.clientX - rect.left) / rect.width) * VIEW_W : 0,
    y: rect.height ? ((event.clientY - rect.top) / rect.height) * height : 0,
  };
}

const smoothPath = (points: { x: number; y: number }[]): string => {
  if (points.length < 2) return points.length ? `M${points[0].x},${points[0].y}` : "";
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += `C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
  }
  return d;
};

/* ------------------------------------------------------------------ */
/* UiSankeyChart 桑基图                                                */
/* ------------------------------------------------------------------ */

export interface UiSankeyNode {
  id: string;
  label: string;
  column: number;
}
export interface UiSankeyLink {
  source: string;
  target: string;
  value: number;
}
export interface UiSankeyChartProps extends UiChartBaseProps {
  nodes: readonly UiSankeyNode[];
  links: readonly UiSankeyLink[];
  onSelect?: (item: UiSankeyNode | UiSankeyLink | null) => void;
}

export function UiSankeyChart(props: UiSankeyChartProps) {
  const { nodes, links, onSelect } = props;
  const height = props.height ?? 320;
  const format = props.formatValue ?? defaultFormat;
  const ix = useChartInteraction<UiSankeyNode | UiSankeyLink>(props, onSelect);

  const layout = useMemo(() => {
    const columns = [...new Set(nodes.map((n) => n.column))].sort((a, b) => a - b);
    const totals = new Map<string, number>();
    const inflow = new Map<string, number>();
    const outflow = new Map<string, number>();
    for (const link of links) {
      outflow.set(link.source, (outflow.get(link.source) ?? 0) + link.value);
      inflow.set(link.target, (inflow.get(link.target) ?? 0) + link.value);
    }
    for (const node of nodes) {
      totals.set(
        node.id,
        Math.max(inflow.get(node.id) ?? 0, outflow.get(node.id) ?? 0),
      );
    }
    const padX = 84;
    const padY = 14;
    const gap = 14;
    const nodeW = 14;
    const colX = new Map<number, number>();
    columns.forEach((col, i) => {
      colX.set(
        col,
        columns.length === 1
          ? VIEW_W / 2 - nodeW / 2
          : padX + (i * (VIEW_W - padX * 2 - nodeW)) / (columns.length - 1),
      );
    });
    let scale = Infinity;
    for (const col of columns) {
      const inCol = nodes.filter((n) => n.column === col);
      const sum = inCol.reduce((s, n) => s + (totals.get(n.id) ?? 0), 0);
      if (sum > 0) {
        scale = Math.min(scale, (height - padY * 2 - gap * (inCol.length - 1)) / sum);
      }
    }
    if (!Number.isFinite(scale) || scale <= 0) scale = 1;
    const placed = new Map<
      string,
      { node: UiSankeyNode; x: number; y: number; h: number; total: number; colIndex: number }
    >();
    columns.forEach((col, colIndex) => {
      const inCol = nodes.filter((n) => n.column === col);
      const totalH =
        inCol.reduce((s, n) => s + (totals.get(n.id) ?? 0) * scale, 0) +
        gap * Math.max(0, inCol.length - 1);
      let y = (height - totalH) / 2;
      for (const node of inCol) {
        const h = Math.max(2, (totals.get(node.id) ?? 0) * scale);
        placed.set(node.id, {
          node,
          x: colX.get(col) ?? padX,
          y,
          h,
          total: totals.get(node.id) ?? 0,
          colIndex,
        });
        y += h + gap;
      }
    });
    const outCursor = new Map<string, number>();
    const inCursor = new Map<string, number>();
    const ribbons = links.flatMap((link) => {
      const s = placed.get(link.source);
      const t = placed.get(link.target);
      if (!s || !t || link.value <= 0) return [];
      const thickness = link.value * scale;
      const sy = s.y + (outCursor.get(link.source) ?? 0);
      const ty = t.y + (inCursor.get(link.target) ?? 0);
      outCursor.set(link.source, (outCursor.get(link.source) ?? 0) + thickness);
      inCursor.set(link.target, (inCursor.get(link.target) ?? 0) + thickness);
      const x1 = s.x + nodeW;
      const x2 = t.x;
      const mx = (x1 + x2) / 2;
      const d =
        `M${x1},${sy}C${mx},${sy} ${mx},${ty} ${x2},${ty}` +
        `L${x2},${ty + thickness}C${mx},${ty + thickness} ${mx},${sy + thickness} ${x1},${sy + thickness}Z`;
      return [{ link, d, colIndex: s.colIndex, sourceLabel: s.node.label, targetLabel: t.node.label }];
    });
    return { placed: [...placed.values()], ribbons, columns };
  }, [nodes, links, height]);

  const empty = nodes.length === 0 || links.length === 0;
  const linkedIds = useMemo(() => {
    if (!ix.highlight) return null;
    const ids = new Set<string>([ix.highlight]);
    for (const link of links) {
      if (link.source === ix.highlight) ids.add(link.target);
      if (link.target === ix.highlight) ids.add(link.source);
    }
    return ids;
  }, [ix.highlight, links]);

  return (
    <ChartShell kind="sankey" props={props} interaction={ix} empty={empty} defaultLabel="桑基图">
      <svg
        className="ui-chart-svg"
        viewBox={`0 0 ${VIEW_W} ${height}`}
        width="100%"
        height={height}
        role="group"
        aria-label={props.ariaLabel ?? props.title ?? "桑基图"}
      >
        {layout.ribbons.map(({ link, d, colIndex, sourceLabel, targetLabel }, i) => {
          const key = `${link.source}->${link.target}`;
          const match =
            ix.highlight === key ||
            link.source === ix.highlight ||
            link.target === ix.highlight;
          return (
            <path
              key={key}
              d={d}
              fill="currentColor"
              fillOpacity={0.32}
              pathLength={1}
              className={classes(
                "ui-chart-enter",
                "ui-chart-draw",
                "ui-chart-transition",
                seriesClass(colIndex),
                ix.stateClass(key, match),
              )}
              style={enterStyle(i)}
              {...ix.interactiveProps(
                key,
                link,
                tooltipBody(`${sourceLabel} → ${targetLabel}`, format(link.value)),
                `${sourceLabel} 到 ${targetLabel}：${format(link.value)}`,
              )}
            />
          );
        })}
        {layout.placed.map(({ node, x, y, h, total, colIndex }, i) => {
          const isFirst = colIndex === 0;
          const isLast = colIndex === layout.columns.length - 1;
          const labelX = isFirst ? x - 8 : isLast ? x + 22 : x + 7;
          const anchor = isFirst ? "end" : isLast ? "start" : "middle";
          const labelY = isFirst || isLast ? y + h / 2 : y - 6;
          return (
            <g
              key={node.id}
              className={classes(
                "ui-chart-enter",
                "ui-chart-transition",
                ix.stateClass(node.id, linkedIds?.has(node.id) ?? false),
              )}
              style={enterStyle(i)}
              {...ix.interactiveProps(
                node.id,
                node,
                tooltipBody(node.label, format(total)),
                `${node.label}：${format(total)}`,
              )}
            >
              <rect
                x={x}
                y={y}
                width={14}
                height={h}
                rx={3}
                fill="currentColor"
                className={seriesClass(colIndex)}
              />
              <text
                x={labelX}
                y={labelY}
                textAnchor={anchor}
                dominantBaseline="middle"
                fill="currentColor"
                className="ui-chart-label"
              >
                {node.label}
              </text>
              <text
                x={labelX}
                y={labelY + 14}
                textAnchor={anchor}
                dominantBaseline="middle"
                fill="currentColor"
                className="ui-chart-value"
              >
                {format(total)}
              </text>
            </g>
          );
        })}
      </svg>
    </ChartShell>
  );
}

/* ------------------------------------------------------------------ */
/* UiHeatmapCalendar 热力日历                                          */
/* ------------------------------------------------------------------ */

export interface UiHeatmapValue {
  /** ISO 日期，如 2026-12-24。 */
  date: string;
  value: number;
}
export interface UiHeatmapCalendarProps extends UiChartBaseProps {
  values: readonly UiHeatmapValue[];
  onSelect?: (item: UiHeatmapValue | null) => void;
}

const DAY_MS = 86_400_000;
const parseDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, (m ?? 1) - 1, d ?? 1);
};
const isoDate = (time: number) => new Date(time).toISOString().slice(0, 10);

export function UiHeatmapCalendar(props: UiHeatmapCalendarProps) {
  const { values, onSelect } = props;
  const height = props.height ?? 320;
  const format = props.formatValue ?? defaultFormat;
  const ix = useChartInteraction<UiHeatmapValue>(props, onSelect);

  const layout = useMemo(() => {
    if (!values.length) return null;
    const byDate = new Map(values.map((v) => [v.date, v.value]));
    const times = values.map((v) => parseDate(v.date)).filter(Number.isFinite);
    if (!times.length) return null;
    const min = Math.min(...times);
    const max = Math.max(...times);
    // 对齐到周一（UTC getUTCDay: 0=周日）
    const startOffset = (new Date(min).getUTCDay() + 6) % 7;
    const start = min - startOffset * DAY_MS;
    const weeks = Math.ceil(((max - start) / DAY_MS + 1) / 7);
    const maxValue = Math.max(...values.map((v) => v.value), 0);
    const padL = 34;
    const padT = 22;
    const cell = Math.min(
      (VIEW_W - padL - 8) / Math.max(weeks, 1),
      (height - padT - 8) / 7,
    );
    const cells: {
      date: string;
      value: number;
      x: number;
      y: number;
      level: number;
      has: boolean;
    }[] = [];
    const months: { x: number; label: string }[] = [];
    let lastMonth = -1;
    for (let w = 0; w < weeks; w += 1) {
      const weekStart = start + w * 7 * DAY_MS;
      const month = new Date(weekStart).getUTCMonth();
      if (month !== lastMonth) {
        months.push({ x: padL + w * cell, label: `${month + 1}月` });
        lastMonth = month;
      }
      for (let d = 0; d < 7; d += 1) {
        const time = weekStart + d * DAY_MS;
        if (time < min - startOffset * DAY_MS || time > max) continue;
        const date = isoDate(time);
        const value = byDate.get(date) ?? 0;
        const ratio = maxValue > 0 ? value / maxValue : 0;
        const level = value <= 0 ? 0 : clamp(Math.ceil(ratio * 4), 1, 4);
        cells.push({
          date,
          value,
          x: padL + w * cell,
          y: padT + d * cell,
          level,
          has: byDate.has(date),
        });
      }
    }
    return { cells, months, cell, padL, padT };
  }, [values, height]);

  const weekdays = ["一", "二", "三", "四", "五", "六", "日"];
  return (
    <ChartShell
      kind="heatmap-calendar"
      props={props}
      interaction={ix}
      empty={!layout}
      defaultLabel="热力日历"
    >
      {layout ? (
        <svg
          className="ui-chart-svg"
          viewBox={`0 0 ${VIEW_W} ${height}`}
          width="100%"
          height={height}
          role="group"
          aria-label={props.ariaLabel ?? props.title ?? "热力日历"}
        >
          {layout.months.map((m, i) => (
            <text
              key={`${m.label}-${i}`}
              x={m.x}
              y={12}
              fill="currentColor"
              className="ui-chart-axis"
            >
              {m.label}
            </text>
          ))}
          {weekdays.map((label, d) =>
            d % 2 === 0 ? (
              <text
                key={label}
                x={layout.padL - 8}
                y={layout.padT + d * layout.cell + layout.cell / 2}
                textAnchor="end"
                dominantBaseline="middle"
                fill="currentColor"
                className="ui-chart-axis"
              >
                {label}
              </text>
            ) : null,
          )}
          {layout.cells.map((cell, i) => (
            <rect
              key={cell.date}
              x={cell.x + 1}
              y={cell.y + 1}
              width={Math.max(2, layout.cell - 2)}
              height={Math.max(2, layout.cell - 2)}
              rx={2}
              fill="currentColor"
              className={classes(
                "ui-chart-enter",
                "ui-chart-transition",
                `ui-chart-heat-${cell.level}`,
                ix.stateClass(cell.date),
              )}
              style={enterStyle(i)}
              {...ix.interactiveProps(
                cell.date,
                { date: cell.date, value: cell.value },
                tooltipBody(cell.date, format(cell.value)),
                `${cell.date}：${format(cell.value)}`,
              )}
            />
          ))}
        </svg>
      ) : null}
    </ChartShell>
  );
}

/* ------------------------------------------------------------------ */
/* UiBeeswarmChart 蜂群图                                              */
/* ------------------------------------------------------------------ */

export interface UiBeeswarmPoint {
  label: string;
  value: number;
  group?: string;
}
export interface UiBeeswarmChartProps extends UiChartBaseProps {
  points: readonly UiBeeswarmPoint[];
  onSelect?: (item: UiBeeswarmPoint | null) => void;
}

export function UiBeeswarmChart(props: UiBeeswarmChartProps) {
  const { points, onSelect } = props;
  const height = props.height ?? 320;
  const format = props.formatValue ?? defaultFormat;
  const ix = useChartInteraction<UiBeeswarmPoint>(props, onSelect);
  const [crosshair, setCrosshair] = useState<{ x: number; value: number } | null>(null);

  const layout = useMemo(() => {
    const groups = [...new Set(points.map((p) => p.group ?? "全部"))];
    const values = points.map((p) => p.value);
    let min = Math.min(...values, 0);
    let max = Math.max(...values, 0);
    if (min === max) {
      min -= 1;
      max += 1;
    }
    const pad = (max - min) * 0.06;
    min -= pad;
    max += pad;
    const padL = 76;
    const padR = 20;
    const padT = 16;
    const padB = 30;
    const plotW = VIEW_W - padL - padR;
    const rowH = (height - padT - padB) / Math.max(groups.length, 1);
    const xOf = (v: number) => padL + ((v - min) / (max - min)) * plotW;
    const valueOf = (x: number) => min + ((x - padL) / plotW) * (max - min);
    const r = 6;
    const placed: {
      point: UiBeeswarmPoint;
      group: string;
      groupIndex: number;
      x: number;
      y: number;
    }[] = [];
    groups.forEach((group, groupIndex) => {
      const inGroup = points
        .filter((p) => (p.group ?? "全部") === group)
        .sort((a, b) => a.value - b.value);
      const lanes: number[][] = [];
      const centerY = padT + rowH * (groupIndex + 0.5);
      for (const point of inGroup) {
        const x = xOf(point.value);
        let lane = 0;
        // 贪心找最近中心且不与已放置点重叠的泳道
        outer: for (let step = 0; step < 12; step += 1) {
          for (const candidate of step === 0 ? [0] : [step, -step]) {
            const occupied = lanes[candidate + 12] ?? [];
            if (occupied.every((ox) => Math.abs(ox - x) >= r * 2 + 1)) {
              lane = candidate;
              break outer;
            }
          }
        }
        (lanes[lane + 12] ??= []).push(x);
        const maxOffset = Math.max(0, rowH / 2 - r - 2);
        placed.push({
          point,
          group,
          groupIndex,
          x,
          y: centerY + clamp(lane * (r * 2 + 1), -maxOffset, maxOffset),
        });
      }
    });
    const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) * i) / 4);
    return { groups, placed, ticks, xOf, valueOf, padL, padT, padB, rowH };
  }, [points, height]);

  const empty = points.length === 0;
  return (
    <ChartShell
      kind="beeswarm"
      props={props}
      interaction={ix}
      empty={empty}
      defaultLabel="蜂群图"
      legend={
        <ChartLegend
          interaction={ix}
          items={layout.groups.map((group, i) => ({
            key: group,
            label: group,
            seriesIndex: i,
            item: points.find((p) => (p.group ?? "全部") === group) ?? points[0],
          }))}
        />
      }
    >
      <svg
        className="ui-chart-svg"
        viewBox={`0 0 ${VIEW_W} ${height}`}
        width="100%"
        height={height}
        role="group"
        aria-label={props.ariaLabel ?? props.title ?? "蜂群图"}
        onPointerMove={(event) => {
          const { x } = svgPoint(event, height);
          setCrosshair({ x, value: layout.valueOf(x) });
        }}
        onPointerLeave={() => setCrosshair(null)}
      >
        {layout.groups.map((group, i) => (
          <g key={group}>
            <line
              x1={layout.padL}
              x2={VIEW_W - 20}
              y1={layout.padT + layout.rowH * (i + 0.5)}
              y2={layout.padT + layout.rowH * (i + 0.5)}
              stroke="currentColor"
              strokeOpacity={0.14}
              className="ui-chart-axis"
            />
            <text
              x={layout.padL - 10}
              y={layout.padT + layout.rowH * (i + 0.5)}
              textAnchor="end"
              dominantBaseline="middle"
              fill="currentColor"
              className="ui-chart-label"
            >
              {group}
            </text>
          </g>
        ))}
        {layout.ticks.map((tick, i) => (
          <text
            key={i}
            x={layout.xOf(tick)}
            y={height - 8}
            textAnchor="middle"
            fill="currentColor"
            className="ui-chart-axis"
          >
            {format(tick)}
          </text>
        ))}
        {crosshair ? (
          <g className="ui-chart-crosshair" aria-hidden="true">
            <line
              x1={crosshair.x}
              x2={crosshair.x}
              y1={layout.padT}
              y2={height - layout.padB}
              stroke="currentColor"
              strokeDasharray="4 4"
            />
            <text
              x={crosshair.x}
              y={layout.padT - 4}
              textAnchor="middle"
              fill="currentColor"
              className="ui-chart-value"
            >
              {format(crosshair.value)}
            </text>
          </g>
        ) : null}
        {layout.placed.map(({ point, group, groupIndex, x, y }, i) => (
          <circle
            key={`${point.label}-${i}`}
            cx={x}
            cy={y}
            r={6}
            fill="currentColor"
            fillOpacity={0.85}
            className={classes(
              "ui-chart-enter",
              "ui-chart-transition",
              seriesClass(groupIndex),
              ix.stateClass(
                point.label,
                ix.highlight === point.label || ix.highlight === group,
              ),
            )}
            style={enterStyle(i)}
            {...ix.interactiveProps(
              point.label,
              point,
              tooltipBody(point.label, format(point.value), group),
              `${point.label}（${group}）：${format(point.value)}`,
            )}
          />
        ))}
      </svg>
    </ChartShell>
  );
}

/* ------------------------------------------------------------------ */
/* UiSlopeChart 坡度图                                                 */
/* ------------------------------------------------------------------ */

export interface UiSlopeItem {
  label: string;
  before: number;
  after: number;
}
export interface UiSlopeChartProps extends UiChartBaseProps {
  items: readonly UiSlopeItem[];
  beforeLabel?: string;
  afterLabel?: string;
  onSelect?: (item: UiSlopeItem | null) => void;
}

export function UiSlopeChart(props: UiSlopeChartProps) {
  const { items, onSelect } = props;
  const beforeLabel = props.beforeLabel ?? "期初";
  const afterLabel = props.afterLabel ?? "期末";
  const height = props.height ?? 320;
  const format = props.formatValue ?? defaultFormat;
  const ix = useChartInteraction<UiSlopeItem>(props, onSelect);
  const [crosshairY, setCrosshairY] = useState<number | null>(null);

  const layout = useMemo(() => {
    const values = items.flatMap((i) => [i.before, i.after]);
    let min = Math.min(...values, 0);
    let max = Math.max(...values, 0);
    if (min === max) {
      min -= 1;
      max += 1;
    }
    const pad = (max - min) * 0.08;
    min -= pad;
    max += pad;
    const x1 = 150;
    const x2 = VIEW_W - 150;
    const padT = 34;
    const padB = 18;
    const yOf = (v: number) =>
      padT + (1 - (v - min) / (max - min)) * (height - padT - padB);
    const valueOf = (y: number) =>
      min + (1 - (y - padT) / (height - padT - padB)) * (max - min);
    return { x1, x2, yOf, valueOf, padT, padB };
  }, [items, height]);

  const empty = items.length === 0;
  return (
    <ChartShell
      kind="slope"
      props={props}
      interaction={ix}
      empty={empty}
      defaultLabel="坡度图"
      legend={
        <ChartLegend
          interaction={ix}
          items={items.map((item, i) => ({
            key: item.label,
            label: item.label,
            seriesIndex: i,
            item,
          }))}
        />
      }
    >
      <svg
        className="ui-chart-svg"
        viewBox={`0 0 ${VIEW_W} ${height}`}
        width="100%"
        height={height}
        role="group"
        aria-label={props.ariaLabel ?? props.title ?? "坡度图"}
        onPointerMove={(event) => setCrosshairY(svgPoint(event, height).y)}
        onPointerLeave={() => setCrosshairY(null)}
      >
        <text x={layout.x1} y={18} textAnchor="middle" fill="currentColor" className="ui-chart-axis">
          {beforeLabel}
        </text>
        <text x={layout.x2} y={18} textAnchor="middle" fill="currentColor" className="ui-chart-axis">
          {afterLabel}
        </text>
        {crosshairY !== null ? (
          <g className="ui-chart-crosshair" aria-hidden="true">
            <line
              x1={layout.x1 - 90}
              x2={layout.x2 + 90}
              y1={crosshairY}
              y2={crosshairY}
              stroke="currentColor"
              strokeDasharray="4 4"
            />
            <text
              x={layout.x2 + 96}
              y={crosshairY}
              dominantBaseline="middle"
              fill="currentColor"
              className="ui-chart-value"
            >
              {format(layout.valueOf(crosshairY))}
            </text>
          </g>
        ) : null}
        {items.map((item, i) => {
          const y1 = layout.yOf(item.before);
          const y2 = layout.yOf(item.after);
          const delta = item.after - item.before;
          const status =
            delta > 0
              ? "ui-chart-positive"
              : delta < 0
                ? "ui-chart-negative"
                : "ui-chart-warning";
          return (
            <g
              key={item.label}
              className={classes(
                "ui-chart-enter",
                "ui-chart-transition",
                ix.stateClass(item.label),
              )}
              style={enterStyle(i)}
              {...ix.interactiveProps(
                item.label,
                item,
                tooltipBody(
                  item.label,
                  `${format(item.before)} → ${format(item.after)}`,
                  `${delta >= 0 ? "+" : ""}${format(delta)}`,
                ),
                `${item.label}：${beforeLabel} ${format(item.before)}，${afterLabel} ${format(item.after)}`,
              )}
            >
              <line
                x1={layout.x1}
                y1={y1}
                x2={layout.x2}
                y2={y2}
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                pathLength={1}
                className={classes("ui-chart-draw", seriesClass(i))}
              />
              <circle cx={layout.x1} cy={y1} r={5} fill="currentColor" className={seriesClass(i)} />
              <circle cx={layout.x2} cy={y2} r={5} fill="currentColor" className={seriesClass(i)} />
              <text
                x={layout.x1 - 14}
                y={y1}
                textAnchor="end"
                dominantBaseline="middle"
                fill="currentColor"
                className="ui-chart-label"
              >
                {item.label} {format(item.before)}
              </text>
              <text
                x={layout.x2 + 14}
                y={y2}
                dominantBaseline="middle"
                fill="currentColor"
                className="ui-chart-label"
              >
                {format(item.after)}{" "}
                <tspan className={classes("ui-chart-value", status)}>
                  {delta >= 0 ? "+" : ""}
                  {format(delta)}
                </tspan>
              </text>
            </g>
          );
        })}
      </svg>
    </ChartShell>
  );
}

/* ------------------------------------------------------------------ */
/* UiBulletChart 子弹图                                                */
/* ------------------------------------------------------------------ */

export interface UiBulletItem {
  label: string;
  value: number;
  target: number;
  max?: number;
  /** 背景区间阈值（升序），如 [60, 80] 表示三段区间。 */
  ranges?: readonly number[];
}
export interface UiBulletChartProps extends UiChartBaseProps {
  items: readonly UiBulletItem[];
  onSelect?: (item: UiBulletItem | null) => void;
}

export function UiBulletChart(props: UiBulletChartProps) {
  const { items, onSelect } = props;
  const height = props.height ?? 320;
  const format = props.formatValue ?? defaultFormat;
  const ix = useChartInteraction<UiBulletItem>(props, onSelect);
  const empty = items.length === 0;

  return (
    <ChartShell kind="bullet" props={props} interaction={ix} empty={empty} defaultLabel="子弹图">
      <div
        className="ui-chart-bullet-list"
        style={{
          height,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-evenly",
          gap: "var(--ui-space-3)",
          overflowY: "auto",
        }}
      >
        {items.map((item, i) => {
          const max =
            item.max ??
            Math.max(item.value, item.target, ...(item.ranges ?? []), 1) * 1.1;
          const pct = (v: number) => `${clamp((v / max) * 100, 0, 100)}%`;
          const status =
            item.value >= item.target
              ? "ui-chart-positive"
              : item.value >= item.target * 0.8
                ? "ui-chart-warning"
                : "ui-chart-negative";
          const ranges = [...(item.ranges ?? [])].sort((a, b) => a - b);
          let prev = 0;
          const bands = ranges.map((edge) => {
            const band = { left: pct(prev), width: pct(edge - prev) };
            prev = edge;
            return band;
          });
          bands.push({ left: pct(prev), width: pct(max - prev) });
          return (
            <div
              key={item.label}
              className={classes(
                "ui-chart-bullet-row",
                "ui-chart-enter",
                "ui-chart-transition",
                ix.stateClass(item.label),
              )}
              style={enterStyle(i)}
              {...ix.interactiveProps(
                item.label,
                item,
                tooltipBody(
                  item.label,
                  format(item.value),
                  `目标 ${format(item.target)}`,
                ),
                `${item.label}：${format(item.value)}，目标 ${format(item.target)}`,
              )}
            >
              <div
                className="ui-chart-bullet-head"
                style={{ display: "flex", justifyContent: "space-between", gap: "var(--ui-space-3)" }}
              >
                <span className="ui-chart-label">{item.label}</span>
                <span>
                  <span className={classes("ui-chart-value", status)}>
                    {format(item.value)}
                  </span>{" "}
                  <span className="ui-chart-axis">/ 目标 {format(item.target)}</span>
                </span>
              </div>
              <div
                className="ui-chart-bullet-track"
                style={{ position: "relative", height: 18 }}
                aria-hidden="true"
              >
                {bands.map((band, bandIndex) => (
                  <span
                    key={bandIndex}
                    className={classes(
                      "ui-chart-bullet-band",
                      `ui-chart-heat-${clamp(bandIndex + 1, 0, 4)}`,
                    )}
                    style={{
                      position: "absolute",
                      left: band.left,
                      width: band.width,
                      top: 0,
                      bottom: 0,
                    }}
                  />
                ))}
                <span
                  className={classes(
                    "ui-chart-bullet-bar",
                    "ui-chart-transition",
                    seriesClass(i),
                    status,
                  )}
                  style={{
                    position: "absolute",
                    left: 0,
                    width: pct(item.value),
                    top: 4,
                    bottom: 4,
                    background: "currentColor",
                    transition: "width 0.45s ease",
                  }}
                />
                <span
                  className="ui-chart-bullet-target"
                  style={{
                    position: "absolute",
                    left: pct(item.target),
                    top: -2,
                    bottom: -2,
                    width: 3,
                    transform: "translateX(-50%)",
                    background: "currentColor",
                    transition: "left 0.45s ease",
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ChartShell>
  );
}

/* ------------------------------------------------------------------ */
/* UiTreemapChart 矩形树图（squarified）                               */
/* ------------------------------------------------------------------ */

export interface UiTreemapItem {
  label: string;
  value: number;
}
export interface UiTreemapChartProps extends UiChartBaseProps {
  items: readonly UiTreemapItem[];
  onSelect?: (item: UiTreemapItem | null) => void;
}

interface TreemapRect {
  item: UiTreemapItem;
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

function squarify(
  entries: { item: UiTreemapItem; index: number; area: number }[],
  x: number,
  y: number,
  w: number,
  h: number,
  out: TreemapRect[],
): void {
  if (!entries.length || w <= 0 || h <= 0) return;
  if (entries.length === 1) {
    out.push({ item: entries[0].item, index: entries[0].index, x, y, w, h });
    return;
  }
  const total = entries.reduce((s, e) => s + e.area, 0);
  const side = Math.min(w, h);
  const worst = (row: typeof entries) => {
    const rowArea = row.reduce((s, e) => s + e.area, 0);
    const thickness = rowArea / side;
    return Math.max(
      ...row.map((e) => {
        const len = e.area / thickness;
        return Math.max(thickness / len, len / thickness);
      }),
    );
  };
  let row: typeof entries = [];
  let rest = entries;
  while (rest.length) {
    const candidate = [...row, rest[0]];
    if (!row.length || worst(candidate) <= worst(row)) {
      row = candidate;
      rest = rest.slice(1);
    } else break;
  }
  const rowArea = row.reduce((s, e) => s + e.area, 0);
  const fraction = total > 0 ? rowArea / total : 0;
  if (w >= h) {
    const rowW = w * fraction;
    let cy = y;
    for (const entry of row) {
      const cellH = rowArea > 0 ? (entry.area / rowArea) * h : 0;
      out.push({ item: entry.item, index: entry.index, x, y: cy, w: rowW, h: cellH });
      cy += cellH;
    }
    squarify(rest, x + rowW, y, w - rowW, h, out);
  } else {
    const rowH = h * fraction;
    let cx = x;
    for (const entry of row) {
      const cellW = rowArea > 0 ? (entry.area / rowArea) * w : 0;
      out.push({ item: entry.item, index: entry.index, x: cx, y, w: cellW, h: rowH });
      cx += cellW;
    }
    squarify(rest, x, y + rowH, w, h - rowH, out);
  }
}

export function UiTreemapChart(props: UiTreemapChartProps) {
  const { items, onSelect } = props;
  const height = props.height ?? 320;
  const format = props.formatValue ?? defaultFormat;
  const ix = useChartInteraction<UiTreemapItem>(props, onSelect);

  const rects = useMemo(() => {
    const positive = items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => item.value > 0)
      .sort((a, b) => b.item.value - a.item.value);
    const total = positive.reduce((s, e) => s + e.item.value, 0);
    if (!total) return [];
    const out: TreemapRect[] = [];
    squarify(
      positive.map((e) => ({ ...e, area: (e.item.value / total) * VIEW_W * height })),
      0,
      0,
      VIEW_W,
      height,
      out,
    );
    return out;
  }, [items, height]);

  const total = items.reduce((s, i) => s + Math.max(i.value, 0), 0);
  return (
    <ChartShell
      kind="treemap"
      props={props}
      interaction={ix}
      empty={rects.length === 0}
      defaultLabel="矩形树图"
    >
      <svg
        className="ui-chart-svg"
        viewBox={`0 0 ${VIEW_W} ${height}`}
        width="100%"
        height={height}
        role="group"
        aria-label={props.ariaLabel ?? props.title ?? "矩形树图"}
      >
        {rects.map(({ item, index, x, y, w, h }, i) => {
          const share = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0";
          return (
            <g
              key={item.label}
              className={classes(
                "ui-chart-enter",
                "ui-chart-transition",
                ix.stateClass(item.label),
              )}
              style={enterStyle(i)}
              {...ix.interactiveProps(
                item.label,
                item,
                tooltipBody(item.label, format(item.value), `${share}%`),
                `${item.label}：${format(item.value)}，占 ${share}%`,
              )}
            >
              <rect
                x={x + 1.5}
                y={y + 1.5}
                width={Math.max(0, w - 3)}
                height={Math.max(0, h - 3)}
                rx={4}
                fill="currentColor"
                fillOpacity={0.78}
                className={seriesClass(index)}
              />
              {w > 56 && h > 34 ? (
                <>
                  <text
                    x={x + 10}
                    y={y + 20}
                    fill="currentColor"
                    className="ui-chart-label"
                  >
                    {item.label}
                  </text>
                  <text
                    x={x + 10}
                    y={y + 38}
                    fill="currentColor"
                    className="ui-chart-value"
                  >
                    {format(item.value)} · {share}%
                  </text>
                </>
              ) : null}
            </g>
          );
        })}
      </svg>
    </ChartShell>
  );
}

/* ------------------------------------------------------------------ */
/* UiRiverChart 河流图（主题河流 / streamgraph）                       */
/* ------------------------------------------------------------------ */

export interface UiRiverSeries {
  label: string;
  values: readonly number[];
}
export interface UiRiverChartProps extends UiChartBaseProps {
  series: readonly UiRiverSeries[];
  labels?: readonly string[];
  onSelect?: (item: UiRiverSeries | null) => void;
}

export function UiRiverChart(props: UiRiverChartProps) {
  const { series, labels, onSelect } = props;
  const height = props.height ?? 320;
  const format = props.formatValue ?? defaultFormat;
  const ix = useChartInteraction<UiRiverSeries>(props, onSelect);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const layout = useMemo(() => {
    const count = Math.max(...series.map((s) => s.values.length), 0);
    const padL = 16;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const totals = Array.from({ length: count }, (_, i) =>
      series.reduce((s, item) => s + Math.max(item.values[i] ?? 0, 0), 0),
    );
    const maxTotal = Math.max(...totals, 1);
    const plotH = height - padT - padB;
    const scale = plotH / maxTotal;
    const centerY = padT + plotH / 2;
    const xOf = (i: number) =>
      count <= 1 ? VIEW_W / 2 : padL + (i * (VIEW_W - padL - padR)) / (count - 1);
    // 每条河流的上下边界（居中堆叠）
    const bands = series.map((item, seriesIndex) => {
      const top: { x: number; y: number }[] = [];
      const bottom: { x: number; y: number }[] = [];
      const mid: { x: number; y: number }[] = [];
      for (let i = 0; i < count; i += 1) {
        let below = 0;
        for (let j = 0; j < seriesIndex; j += 1) {
          below += Math.max(series[j].values[i] ?? 0, 0);
        }
        const value = Math.max(item.values[i] ?? 0, 0);
        const base = centerY + (totals[i] * scale) / 2 - below * scale;
        const yBottom = base;
        const yTop = base - value * scale;
        top.push({ x: xOf(i), y: yTop });
        bottom.push({ x: xOf(i), y: yBottom });
        mid.push({ x: xOf(i), y: (yTop + yBottom) / 2 });
      }
      const d =
        smoothPath(top) +
        smoothPath([...bottom].reverse()).replace(/^M/, "L") +
        "Z";
      return { item, seriesIndex, d, mid };
    });
    return { count, bands, xOf, padT, padB };
  }, [series, height]);

  const empty = series.length === 0 || layout.count === 0;
  const labelAt = (i: number) => labels?.[i] ?? `#${i + 1}`;

  return (
    <ChartShell
      kind="river"
      props={props}
      interaction={ix}
      empty={empty}
      defaultLabel="河流图"
      legend={
        <ChartLegend
          interaction={ix}
          items={series.map((item, i) => ({
            key: item.label,
            label: item.label,
            seriesIndex: i,
            item,
          }))}
        />
      }
    >
      <svg
        className="ui-chart-svg"
        viewBox={`0 0 ${VIEW_W} ${height}`}
        width="100%"
        height={height}
        role="group"
        aria-label={props.ariaLabel ?? props.title ?? "河流图"}
        onPointerMove={(event) => {
          if (!layout.count) return;
          const { x } = svgPoint(event, height);
          let nearest = 0;
          for (let i = 1; i < layout.count; i += 1) {
            if (Math.abs(layout.xOf(i) - x) < Math.abs(layout.xOf(nearest) - x)) {
              nearest = i;
            }
          }
          setActiveIndex(nearest);
          ix.showTooltip(
            <>
              <span className="ui-chart-label">{labelAt(nearest)}</span>
              {series.map((item) => (
                <span key={item.label} style={{ display: "block" }}>
                  <span className="ui-chart-label">{item.label}</span>{" "}
                  <span className="ui-chart-value">
                    {format(item.values[nearest] ?? 0)}
                  </span>
                </span>
              ))}
            </>,
            event.clientX,
            event.clientY,
          );
        }}
        onPointerLeave={() => {
          setActiveIndex(null);
          ix.hideTooltip();
        }}
      >
        {layout.bands.map(({ item, seriesIndex, d }) => (
          <path
            key={item.label}
            d={d}
            fill="currentColor"
            fillOpacity={0.72}
            pathLength={1}
            className={classes(
              "ui-chart-enter",
              "ui-chart-draw",
              "ui-chart-transition",
              seriesClass(seriesIndex),
              ix.stateClass(item.label),
            )}
            style={enterStyle(seriesIndex)}
            {...ix.interactiveProps(
              item.label,
              item,
              tooltipBody(
                item.label,
                format(item.values.reduce((s, v) => s + v, 0)),
              ),
              item.label,
            )}
          />
        ))}
        {activeIndex !== null ? (
          <g className="ui-chart-crosshair" aria-hidden="true">
            <line
              x1={layout.xOf(activeIndex)}
              x2={layout.xOf(activeIndex)}
              y1={layout.padT}
              y2={height - layout.padB}
              stroke="currentColor"
              strokeDasharray="4 4"
            />
            {layout.bands.map(({ item, seriesIndex, mid }) => (
              <circle
                key={item.label}
                cx={mid[activeIndex]?.x}
                cy={mid[activeIndex]?.y}
                r={4}
                fill="currentColor"
                className={seriesClass(seriesIndex)}
              />
            ))}
          </g>
        ) : null}
        {Array.from({ length: layout.count }, (_, i) =>
          labels?.[i] && (layout.count <= 12 || i % Math.ceil(layout.count / 12) === 0) ? (
            <text
              key={i}
              x={layout.xOf(i)}
              y={height - 8}
              textAnchor="middle"
              fill="currentColor"
              className="ui-chart-axis"
            >
              {labels[i]}
            </text>
          ) : null,
        )}
      </svg>
    </ChartShell>
  );
}

/* ------------------------------------------------------------------ */
/* UiRoseChart 玫瑰图（南丁格尔）                                      */
/* ------------------------------------------------------------------ */

export interface UiRoseItem {
  label: string;
  value: number;
  max?: number;
}
export interface UiRoseChartProps extends UiChartBaseProps {
  items: readonly UiRoseItem[];
  onSelect?: (item: UiRoseItem | null) => void;
}

export function UiRoseChart(props: UiRoseChartProps) {
  const { items, onSelect } = props;
  const height = props.height ?? 320;
  const format = props.formatValue ?? defaultFormat;
  const ix = useChartInteraction<UiRoseItem>(props, onSelect);

  const layout = useMemo(() => {
    const cx = VIEW_W / 2;
    const cy = height / 2;
    const maxR = Math.min(VIEW_W, height) / 2 - 44;
    const globalMax = Math.max(...items.map((i) => i.max ?? i.value), 1);
    const step = items.length ? (Math.PI * 2) / items.length : 0;
    const gapAngle = Math.min(0.03, step * 0.08);
    return items.map((item, i) => {
      const max = item.max ?? globalMax;
      const ratio = max > 0 ? clamp(item.value / max, 0, 1) : 0;
      // 半径按面积编码：r ∝ sqrt(value)
      const r = Math.max(2, Math.sqrt(ratio) * maxR);
      const a0 = -Math.PI / 2 + i * step + gapAngle;
      const a1 = -Math.PI / 2 + (i + 1) * step - gapAngle;
      const p = (angle: number, radius: number) => ({
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius,
      });
      const start = p(a0, r);
      const end = p(a1, r);
      const largeArc = a1 - a0 > Math.PI ? 1 : 0;
      const d = `M${cx},${cy}L${start.x},${start.y}A${r},${r} 0 ${largeArc} 1 ${end.x},${end.y}Z`;
      const midAngle = (a0 + a1) / 2;
      const labelPos = p(midAngle, maxR + 18);
      return { item, index: i, d, labelPos, anchor: Math.cos(midAngle) };
    });
  }, [items, height]);

  const empty = items.length === 0;
  return (
    <ChartShell kind="rose" props={props} interaction={ix} empty={empty} defaultLabel="玫瑰图">
      <svg
        className="ui-chart-svg"
        viewBox={`0 0 ${VIEW_W} ${height}`}
        width="100%"
        height={height}
        role="group"
        aria-label={props.ariaLabel ?? props.title ?? "玫瑰图"}
      >
        {layout.map(({ item, index, d, labelPos, anchor }) => (
          <g
            key={item.label}
            className={classes(
              "ui-chart-enter",
              "ui-chart-transition",
              ix.stateClass(item.label),
            )}
            style={enterStyle(index)}
            {...ix.interactiveProps(
              item.label,
              item,
              tooltipBody(item.label, format(item.value)),
              `${item.label}：${format(item.value)}`,
            )}
          >
            <path
              d={d}
              fill="currentColor"
              fillOpacity={0.8}
              pathLength={1}
              className={classes("ui-chart-draw", seriesClass(index))}
            />
            <text
              x={labelPos.x}
              y={labelPos.y}
              textAnchor={anchor > 0.3 ? "start" : anchor < -0.3 ? "end" : "middle"}
              dominantBaseline="middle"
              fill="currentColor"
              className="ui-chart-label"
            >
              {item.label}{" "}
              <tspan className="ui-chart-value">{format(item.value)}</tspan>
            </text>
          </g>
        ))}
      </svg>
    </ChartShell>
  );
}
