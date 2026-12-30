"use client";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  computeDumbbellLayout,
  computeKineticRingLayout,
  computeSpreadRibbonLayout,
  computeWaffleMatrixLayout,
  computeWaterfallLayout,
  formatCompactMetric,
  sampleSmoothSeries,
  type DumbbellItemInput,
  type KineticFeel,
  type KineticRingSliceInput,
  type SpreadRibbonPointInput,
  type WaterfallStepInput,
} from "@ai-design-system/effects";
import { classes } from "../primitives/primitives.js";
import { UiRollingNumber } from "./kinetic-cards.js";

function defaultMoneyAxis(val: number) {
  if (!Number.isFinite(val)) return "0";
  const sign = val < 0 ? "-" : "";
  return `${sign}${formatCompactMetric(Math.abs(val))}`;
}

export interface UiLiveSpreadChartProps {
  points: ReadonlyArray<SpreadRibbonPointInput>;
  primaryLabel?: string;
  secondaryLabel?: string;
  diffLabel?: string;
  summaryTag?: string;
  formatValue?: (val: number) => string;
  formatAxis?: (val: number) => string;
  height?: number;
  feel?: KineticFeel;
  emptyText?: string;
  className?: string;
}

export function UiLiveSpreadChart({
  points,
  primaryLabel = "主指标",
  secondaryLabel = "对比基线",
  diffLabel = "净差",
  summaryTag = "划过曲线实时追焦",
  formatValue = (v) => formatCompactMetric(v, 2),
  formatAxis = defaultMoneyAxis,
  height = 240,
  feel = "fluid",
  emptyText = "暂无趋势数据",
  className,
}: UiLiveSpreadChartProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [scrubU, setScrubU] = useState<number | null>(null);
  const [showRibbon, setShowRibbon] = useState(true);
  const [showSecondary, setShowSecondary] = useState(true);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(760);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateW = (w: number) => {
      if (w > 0) setStageWidth(Math.max(300, Math.min(760, Math.round(w))));
    };
    updateW(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width ?? 0;
      updateW(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const layout = useMemo(
    () => computeSpreadRibbonLayout(points, { width: stageWidth, height }),
    [points, stageWidth, height],
  );
  const visibleXTicks = useMemo(() => {
    const ticks = layout.xTicks;
    if (stageWidth >= 440 || ticks.length <= 4) return ticks;
    const step = Math.ceil((ticks.length - 1) / 3);
    return ticks.filter((_, i) => i === 0 || i === ticks.length - 1 || i % step === 0);
  }, [layout.xTicks, stageWidth]);

  const primarySeries = useMemo(() => layout.points.map((p) => p.primary), [layout.points]);
  const secondarySeries = useMemo(() => layout.points.map((p) => p.secondary), [layout.points]);

  const activeReadout = useMemo(() => {
    if (layout.points.length === 0) return null;
    if (scrubU == null) {
      const diff = layout.avgPrimary - layout.avgSecondary;
      const rate = layout.avgPrimary > 0 ? (diff / layout.avgPrimary) * 100 : null;
      return {
        tag: summaryTag,
        primary: layout.avgPrimary,
        secondary: layout.avgSecondary,
        diff,
        rate,
        x: null as number | null,
        py: null as number | null,
        sy: null as number | null,
      };
    }
    const maxIdx = Math.max(0, layout.points.length - 1);
    const idxFloat = scrubU * maxIdx;
    const pVal = sampleSmoothSeries(primarySeries, idxFloat);
    const sVal = sampleSmoothSeries(secondarySeries, idxFloat);
    const nearest = layout.points[Math.round(idxFloat)] ?? layout.points[0];
    const syMap = (v: number) =>
      layout.pad.top + layout.plotH - ((v - layout.minY) / Math.max(1e-6, layout.maxY - layout.minY)) * layout.plotH;
    const diff = pVal - sVal;
    const rate = pVal > 0 ? (diff / pVal) * 100 : null;
    return {
      tag: nearest.meta ? `${nearest.label} · ${nearest.meta}` : nearest.label,
      primary: pVal,
      secondary: sVal,
      diff,
      rate,
      x: layout.pad.left + scrubU * layout.plotW,
      py: syMap(pVal),
      sy: syMap(sVal),
    };
  }, [layout, primarySeries, secondarySeries, scrubU, summaryTag]);

  const stageRectRef = useRef<DOMRect | null>(null);
  const scrubRafRef = useRef(0);
  const pendingClientXRef = useRef(0);

  const handleEnter = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    stageRectRef.current = e.currentTarget.getBoundingClientRect();
  }, []);

  const handleMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (layout.points.length === 0) return;
      const el = e.currentTarget;
      pendingClientXRef.current = e.clientX;
      if (scrubRafRef.current) return;
      scrubRafRef.current = window.requestAnimationFrame(() => {
        scrubRafRef.current = 0;
        const rect = stageRectRef.current ?? (stageRectRef.current = el.getBoundingClientRect());
        const svgX = ((pendingClientXRef.current - rect.left) / Math.max(1, rect.width)) * layout.width;
        const u = Math.max(0, Math.min(1, (svgX - layout.pad.left) / Math.max(1, layout.plotW)));
        setScrubU(u);
      });
    },
    [layout.pad.left, layout.plotW, layout.points.length, layout.width],
  );

  const handleLeave = useCallback(() => {
    stageRectRef.current = null;
    if (scrubRafRef.current) {
      window.cancelAnimationFrame(scrubRafRef.current);
      scrubRafRef.current = 0;
    }
    setScrubU(null);
  }, []);

  useEffect(() => {
    return () => {
      if (scrubRafRef.current) {
        window.cancelAnimationFrame(scrubRafRef.current);
        scrubRafRef.current = 0;
      }
    };
  }, []);

  if (layout.points.length === 0) {
    return (
      <div className={classes("ui-spread-chart", className)} data-feel={feel}>
        <div style={{ padding: "var(--ui-space-8) 0", textAlign: "center", fontSize: "var(--ui-space-3)", color: "var(--ui-muted)" }}>
          {emptyText}
        </div>
      </div>
    );
  }

  const isNeg = (activeReadout?.diff ?? 0) < 0;

  return (
    <div className={classes("ui-spread-chart", className)} data-feel={feel}>
      {activeReadout ? (
        <div className="ui-spread-header">
          <div className="ui-spread-readouts">
            <div>
              <div className="ui-spread-readout-lbl">{primaryLabel}</div>
              <div className="ui-spread-readout-val">
                <UiRollingNumber value={formatValue(activeReadout.primary)} />
              </div>
            </div>
            <div>
              <div className="ui-spread-readout-lbl">{secondaryLabel}</div>
              <div className="ui-spread-readout-val" style={{ color: "var(--ui-muted)" }}>
                <UiRollingNumber value={formatValue(activeReadout.secondary)} />
              </div>
            </div>
            <div>
              <div className="ui-spread-readout-lbl">{diffLabel}</div>
              <div
                className="ui-spread-readout-val"
                style={{ color: isNeg ? "var(--ui-danger)" : "var(--ui-success)" }}
              >
                <UiRollingNumber
                  value={`${activeReadout.diff >= 0 ? "+" : ""}${formatValue(activeReadout.diff)}`}
                />
                {activeReadout.rate != null ? (
                  <span style={{ fontSize: "var(--ui-font-caption)", marginLeft: "var(--ui-space-15)", opacity: 0.85 }}>
                    {activeReadout.rate.toFixed(1)}%
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--ui-space-15)" }}>
            <span className="ui-stacked-deck-badge">{activeReadout.tag}</span>
            <button
              type="button"
              className="ui-k-btn"
              style={{ padding: "var(--ui-space-1) var(--ui-space-25)", opacity: showRibbon ? 1 : 0.45 }}
              onClick={() => setShowRibbon((v) => !v)}
            >
              差值带
            </button>
            <button
              type="button"
              className="ui-k-btn"
              style={{ padding: "var(--ui-space-1) var(--ui-space-25)", opacity: showSecondary ? 1 : 0.45 }}
              onClick={() => setShowSecondary((v) => !v)}
            >
              {secondaryLabel}
            </button>
          </div>
        </div>
      ) : null}

      <div
        ref={stageRef}
        className="ui-spread-stage"
        onPointerEnter={handleEnter}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        role="img"
        aria-label={`${primaryLabel}与${secondaryLabel}差值趋势图`}
      >
        <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="ui-spread-svg">
          <defs>
            <linearGradient id={`${uid}-pos`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--ui-success)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--ui-success)" stopOpacity="0.03" />
            </linearGradient>
            <linearGradient id={`${uid}-neg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--ui-danger)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--ui-danger)" stopOpacity="0.05" />
            </linearGradient>
            <clipPath id={`${uid}-above`}>
              <path d={layout.aboveSecondaryClip} />
            </clipPath>
            <clipPath id={`${uid}-below`}>
              <path d={layout.belowSecondaryClip} />
            </clipPath>
          </defs>

          {layout.yTicks.map((tick) => (
            <g key={tick.value}>
              <line
                x1={layout.pad.left}
                y1={tick.y}
                x2={layout.width - layout.pad.right}
                y2={tick.y}
                stroke="var(--ui-border)"
                strokeOpacity="0.55"
                strokeDasharray="2 4"
              />
              <text
                x={layout.pad.left - 8}
                y={tick.y + 4}
                textAnchor="end"
                fontSize="11"
                fontFamily="var(--ui-font-mono, ui-monospace, monospace)"
                fill="var(--ui-muted)"
              >
                {formatAxis(tick.value)}
              </text>
            </g>
          ))}

          {showRibbon && layout.bandPath ? (
            <g>
              <path d={layout.bandPath} fill={`url(#${uid}-pos)`} clipPath={`url(#${uid}-above)`} />
              <path d={layout.bandPath} fill={`url(#${uid}-neg)`} clipPath={`url(#${uid}-below)`} />
            </g>
          ) : null}

          {showSecondary && layout.secondaryPath ? (
            <path
              d={layout.secondaryPath}
              fill="none"
              stroke="var(--ui-muted)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              strokeOpacity="0.72"
              strokeLinecap="round"
            />
          ) : null}

          {layout.primaryPath ? (
            <path
              d={layout.primaryPath}
              fill="none"
              stroke="var(--ui-accent)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ) : null}

          {activeReadout?.x != null && activeReadout.py != null && activeReadout.sy != null ? (
            <g>
              <line
                x1={activeReadout.x}
                y1={layout.pad.top}
                x2={activeReadout.x}
                y2={layout.pad.top + layout.plotH}
                stroke="var(--ui-text)"
                strokeOpacity="0.22"
                strokeWidth="1"
              />
              <line
                x1={activeReadout.x}
                y1={activeReadout.py}
                x2={activeReadout.x}
                y2={activeReadout.sy}
                stroke={isNeg ? "var(--ui-danger)" : "var(--ui-success)"}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              <circle
                cx={activeReadout.x}
                cy={activeReadout.sy}
                r="4"
                fill="var(--ui-surface)"
                stroke="var(--ui-muted)"
                strokeWidth="1.8"
              />
              <circle
                cx={activeReadout.x}
                cy={activeReadout.py}
                r="9"
                fill={isNeg ? "var(--ui-danger)" : "var(--ui-accent)"}
                className="ui-spread-pulse"
              />
              <circle
                cx={activeReadout.x}
                cy={activeReadout.py}
                r="4.8"
                fill={isNeg ? "var(--ui-danger)" : "var(--ui-accent)"}
                stroke="var(--ui-surface)"
                strokeWidth="2"
              />
            </g>
          ) : null}

          {visibleXTicks.map((xt, xi) => (
            <text
              key={xt.index}
              x={xt.x}
              y={layout.height - 8}
              textAnchor={xi === 0 ? "start" : xi === visibleXTicks.length - 1 ? "end" : "middle"}
              fontSize="11"
              fontFamily="var(--ui-font-mono, ui-monospace, monospace)"
              fill="var(--ui-muted)"
            >
              {xt.label}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}

export interface UiTactileDumbbellProps {
  items: ReadonlyArray<DumbbellItemInput>;
  actualLabel?: string;
  baselineLabel?: string;
  inversionLabel?: string;
  columnLabel?: string;
  rightColumnLabel?: string;
  formatValue?: (val: number) => string;
  formatAxis?: (val: number) => string;
  showTotals?: boolean;
  feel?: KineticFeel;
  emptyText?: string;
  className?: string;
}

export function UiTactileDumbbell({
  items,
  actualLabel = "主值",
  baselineLabel = "基线",
  inversionLabel = "倒挂",
  columnLabel = "项目",
  rightColumnLabel = "实值 / 净差",
  formatValue = (v) => formatCompactMetric(v, 2),
  formatAxis = defaultMoneyAxis,
  showTotals = true,
  feel = "fluid",
  emptyText = "暂无对照数据",
  className,
}: UiTactileDumbbellProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const layout = useMemo(() => computeDumbbellLayout(items), [items]);

  const focusedRow = useMemo(() => {
    const id = hoveredId ?? pinnedId;
    if (!id) return null;
    return layout.rows.find((r) => r.id === id) ?? null;
  }, [hoveredId, layout.rows, pinnedId]);

  if (layout.rows.length === 0) {
    return (
      <div className={classes("ui-dumbbell", className)} data-feel={feel}>
        <div style={{ padding: "var(--ui-space-7) 0", textAlign: "center", fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {emptyText}
        </div>
      </div>
    );
  }

  return (
    <div
      className={classes("ui-dumbbell", className)}
      data-feel={feel}
      onPointerLeave={() => setHoveredId(null)}
    >
      <div className="ui-dumbbell-legend">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "var(--ui-space-35)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-15)" }}>
            <span
              style={{
                width: "9px",
                height: "9px",
                borderRadius: "var(--ui-radius-pill)",
                border: "2px solid var(--ui-muted)",
              }}
            />
            {baselineLabel}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-15)" }}>
            <span
              style={{
                width: "9px",
                height: "9px",
                borderRadius: "var(--ui-radius-pill)",
                background: "var(--ui-accent)",
              }}
            />
            {actualLabel}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-15)", color: "var(--ui-danger)" }}>
            <span
              style={{
                width: "12px",
                height: "3px",
                borderRadius: "var(--ui-radius-pill)",
                background: "var(--ui-danger)",
              }}
            />
            {inversionLabel}
          </span>
        </div>
        <span style={{ fontFamily: "var(--ui-font-mono, ui-monospace, monospace)", fontSize: "var(--ui-font-micro)" }}>
          上限 {formatAxis(layout.max)}
        </span>
      </div>

      <div className="ui-dumbbell-ruler">
        <span>{columnLabel}</span>
        <div className="ui-dumbbell-ticks">
          {layout.ticks.map((tk, idx) => (
            <span
              key={tk.value}
              className="ui-dumbbell-tick"
              style={{
                left: `${tk.pct}%`,
                transform:
                  idx === 0
                    ? "translateX(0)"
                    : idx === layout.ticks.length - 1
                      ? "translateX(-100%)"
                      : "translateX(-50%)",
              }}
            >
              {formatAxis(tk.value)}
            </span>
          ))}
        </div>
        <span style={{ textAlign: "right" }}>{rightColumnLabel}</span>
      </div>

      <div className="ui-dumbbell-rows">
        {layout.rows.map((row) => {
          const isPinned = pinnedId === row.id;
          const isDim = hoveredId !== null && hoveredId !== row.id;
          const bridgeColor = row.inverted ? "var(--ui-danger)" : "var(--ui-success)";
          return (
            <button
              key={row.id}
              type="button"
              className="ui-dumbbell-row"
              data-dim={isDim ? "true" : undefined}
              data-pinned={isPinned ? "true" : undefined}
              onPointerEnter={() => setHoveredId(row.id)}
              onClick={() => setPinnedId((cur) => (cur === row.id ? null : row.id))}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: "var(--ui-font-small)",
                    fontWeight: 500,
                    color: "var(--ui-text)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={row.label}
                >
                  {row.label}
                </div>
                <div
                  style={{
                    marginTop: "var(--ui-space-05)",
                    fontSize: "var(--ui-font-micro)",
                    fontFamily: "var(--ui-font-mono, ui-monospace, monospace)",
                    color: row.inverted ? "var(--ui-danger)" : "var(--ui-muted)",
                  }}
                >
                  {row.sublabel ||
                    (row.inverted
                      ? inversionLabel
                      : row.rate != null
                        ? `毛利 ${(row.rate * 100).toFixed(1)}%`
                        : "实时对照")}
                </div>
              </div>

              <div className="ui-dumbbell-track">
                {layout.ticks.map((tk) => (
                  <span key={tk.value} className="ui-dumbbell-gridline" style={{ left: `${tk.pct}%` }} />
                ))}
                <div className="ui-dumbbell-rail" />
                <span
                  className="ui-dumbbell-bridge"
                  style={{
                    left: `${row.bridgeLeftPct}%`,
                    width: `${row.bridgeWidthPct}%`,
                    background: bridgeColor,
                    color: bridgeColor,
                  }}
                />
                <span
                  className="ui-dumbbell-dot"
                  style={{
                    left: `${row.baselinePct}%`,
                    background: "var(--ui-surface)",
                    border: `2px solid ${row.inverted ? "var(--ui-danger)" : "var(--ui-muted)"}`,
                  }}
                />
                <span
                  className="ui-dumbbell-dot"
                  style={{
                    left: `${row.actualPct}%`,
                    background: row.inverted ? "var(--ui-danger)" : "var(--ui-accent)",
                    boxShadow: "0 0 0 2px var(--ui-surface)",
                  }}
                />
              </div>

              <div
                style={{
                  textAlign: "right",
                  fontFamily: "var(--ui-font-mono, ui-monospace, monospace)",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <div style={{ fontSize: "var(--ui-font-caption)", fontWeight: 500, color: "var(--ui-text)" }}>
                  {formatValue(row.actual)}
                  <span style={{ margin: "0 var(--ui-space-05)", opacity: 0.45 }}>/</span>
                  <span style={{ color: "var(--ui-muted)", fontWeight: 400 }}>{formatValue(row.baseline)}</span>
                </div>
                <div
                  style={{
                    marginTop: "var(--ui-space-05)",
                    fontSize: "var(--ui-font-micro)",
                    fontWeight: 500,
                    color: row.delta < 0 ? "var(--ui-danger)" : "var(--ui-success)",
                  }}
                >
                  {row.delta > 0 ? "+" : ""}
                  {formatValue(row.delta)}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {focusedRow ? (
        <div className="ui-dumbbell-detail">
          <span>
            <strong style={{ color: "var(--ui-text)", fontWeight: 500 }}>{focusedRow.label}</strong>
            {focusedRow.detail ? ` · ${focusedRow.detail}` : ` · ${actualLabel} ${formatValue(focusedRow.actual)} / ${baselineLabel} ${formatValue(focusedRow.baseline)}`}
          </span>
          <span style={{ fontFamily: "var(--ui-font-mono, ui-monospace, monospace)", color: "var(--ui-text)" }}>
            {focusedRow.meta || `${focusedRow.delta >= 0 ? "+" : ""}${formatValue(focusedRow.delta)}`}
          </span>
        </div>
      ) : showTotals ? (
        <div className="ui-dumbbell-detail">
          <span>展示合计（{layout.rows.length} 项）</span>
          <span style={{ fontFamily: "var(--ui-font-mono, ui-monospace, monospace)" }}>
            <span style={{ color: "var(--ui-text)" }}>{formatValue(layout.totalActual)}</span>
            <span style={{ margin: "0 var(--ui-space-15)", opacity: 0.45 }}>/</span>
            <span>{formatValue(layout.totalBaseline)}</span>
            <span style={{ margin: "0 var(--ui-space-15)", opacity: 0.45 }}>/</span>
            <span style={{ color: layout.totalDelta < 0 ? "var(--ui-danger)" : "var(--ui-success)", fontWeight: 500 }}>
              {layout.totalDelta >= 0 ? "+" : ""}
              {formatValue(layout.totalDelta)}
            </span>
          </span>
        </div>
      ) : null}
    </div>
  );
}

export interface UiKineticRingProps {
  slices: ReadonlyArray<KineticRingSliceInput>;
  centerLabel?: string;
  centerValue?: string;
  centerSub?: string;
  formatValue?: (val: number) => string;
  feel?: KineticFeel;
  emptyText?: string;
  className?: string;
}

export function UiKineticRing({
  slices,
  centerLabel = "合计",
  centerValue,
  centerSub,
  formatValue = (v) => formatCompactMetric(v, 2),
  feel = "fluid",
  emptyText = "暂无结构数据",
  className,
}: UiKineticRingProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const layout = useMemo(() => computeKineticRingLayout(slices, { radius: 72, gap: 5 }), [slices]);
  const activeArc = useMemo(() => layout.arcs.find((a) => a.id === activeId) ?? null, [activeId, layout.arcs]);

  if (layout.total <= 0) {
    return (
      <div className={classes("ui-kring", className)} data-feel={feel}>
        <div style={{ width: "100%", padding: "var(--ui-space-6) 0", textAlign: "center", fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {emptyText}
        </div>
      </div>
    );
  }

  const shownLabel = activeArc ? activeArc.label : centerLabel;
  const shownVal = activeArc ? `${activeArc.pct.toFixed(1)}%` : (centerValue ?? formatValue(layout.total));
  const shownSub = activeArc ? formatValue(activeArc.value) : (centerSub ?? formatValue(layout.total));

  return (
    <div
      className={classes("ui-kring", className)}
      data-feel={feel}
      onPointerLeave={() => setActiveId(null)}
    >
      <div className="ui-kring-visual" role="img" aria-label={`${centerLabel}占比环图`}>
        <svg viewBox="0 0 192 192" className="ui-kring-svg">
          <circle cx="96" cy="96" r={layout.radius} fill="none" stroke="var(--ui-border)" strokeWidth="6" strokeOpacity="0.35" />
          {layout.arcs.map((arc) => {
            if (arc.dashLength <= 0) return null;
            const hot = activeId === arc.id;
            const dim = activeId !== null && !hot;
            return (
              <circle
                key={arc.id}
                className="ui-kring-arc"
                cx="96"
                cy="96"
                r={layout.radius}
                fill="none"
                stroke={arc.color}
                strokeWidth={hot ? 12 : 7}
                strokeLinecap="round"
                strokeDasharray={`${arc.dashLength.toFixed(2)} ${arc.dashGap.toFixed(2)}`}
                strokeDashoffset={arc.dashOffset.toFixed(2)}
                transform="rotate(-90 96 96)"
                style={{
                  opacity: dim ? 0.25 : 1,
                  filter: hot ? `drop-shadow(0 0 7px ${arc.color})` : undefined,
                  transform: hot ? "scale(1.035)" : "scale(1)",
                }}
                onPointerEnter={() => setActiveId(arc.id)}
              />
            );
          })}
        </svg>
        <div className="ui-kring-center">
          <span style={{ fontSize: "var(--ui-font-micro)", color: "var(--ui-muted)" }}>{shownLabel}</span>
          <div
            className="ui-kring-center-val"
            style={{ color: activeArc ? activeArc.color : "var(--ui-text)" }}
          >
            <UiRollingNumber value={shownVal} />
          </div>
          {shownSub ? (
            <span
              style={{
                fontSize: "var(--ui-font-micro)",
                fontFamily: "var(--ui-font-mono, ui-monospace, monospace)",
                color: "var(--ui-muted)",
                marginTop: "var(--ui-space-05)",
              }}
            >
              {shownSub}
            </span>
          ) : null}
        </div>
      </div>

      <ul className="ui-kring-legend">
        {layout.arcs.map((arc) => {
          const hot = activeId === arc.id;
          const dim = activeId !== null && !hot;
          return (
            <li
              key={arc.id}
              className="ui-kring-row"
              data-hot={hot ? "true" : undefined}
              data-dim={dim ? "true" : undefined}
              onPointerEnter={() => setActiveId(arc.id)}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-2)", minWidth: 0 }}>
                <span style={{ width: "8px", height: "8px", borderRadius: "var(--ui-radius-pill)", background: arc.color, flexShrink: 0 }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--ui-text)" }}>
                  {arc.label}
                </span>
              </span>
              <span style={{ fontFamily: "var(--ui-font-mono, ui-monospace, monospace)", fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
                <span style={{ color: "var(--ui-text)" }}>{formatValue(arc.value)}</span>
                <span style={{ color: "var(--ui-muted)", marginLeft: "var(--ui-space-15)" }}>{arc.pct.toFixed(1)}%</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface UiMagneticWaffleProps {
  slices: ReadonlyArray<KineticRingSliceInput>;
  heroLabel?: string;
  heroValue?: string;
  totalLabel?: string;
  formatValue?: (val: number) => string;
  feel?: KineticFeel;
  emptyText?: string;
  className?: string;
}

export function UiMagneticWaffle({
  slices,
  heroLabel,
  heroValue,
  totalLabel = "统计总额",
  formatValue = (v) => formatCompactMetric(v, 2),
  feel = "fluid",
  emptyText = "暂无构成数据",
  className,
}: UiMagneticWaffleProps) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [hoveredCat, setHoveredCat] = useState<number | null>(null);
  const [lockedCat, setLockedCat] = useState<number | null>(null);
  const layout = useMemo(() => computeWaffleMatrixLayout(slices, 100), [slices]);

  const activeCatIdx = lockedCat ?? hoveredCat;
  const activeCat = activeCatIdx != null ? layout.categories[activeCatIdx] : null;

  const gridRectRef = useRef<DOMRect | null>(null);
  const rippleRafRef = useRef(0);
  const pendingPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleGridEnter = useCallback(() => {
    const grid = gridRef.current;
    if (grid) gridRectRef.current = grid.getBoundingClientRect();
  }, []);

  const handleGridMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const grid = gridRef.current;
    if (!grid) return;
    pendingPointerRef.current.x = e.clientX;
    pendingPointerRef.current.y = e.clientY;
    if (rippleRafRef.current) return;
    rippleRafRef.current = window.requestAnimationFrame(() => {
      rippleRafRef.current = 0;
      const nodeGrid = gridRef.current;
      if (!nodeGrid) return;
      const rect = gridRectRef.current ?? (gridRectRef.current = nodeGrid.getBoundingClientRect());
      const mx = pendingPointerRef.current.x - rect.left;
      const my = pendingPointerRef.current.y - rect.top;
      const step = rect.width / 10;
      const children = nodeGrid.children;
      for (let i = 0; i < children.length; i += 1) {
        const node = children[i] as HTMLElement;
        const col = i % 10;
        const row = Math.floor(i / 10);
        const dist = Math.hypot(mx - (col + 0.5) * step, my - (row + 0.5) * step);
        const influence = Math.exp(-(dist * dist) / (2 * 30 * 30));
        node.style.transform = `scale(${(1 + influence * 0.3).toFixed(3)})`;
        node.style.borderRadius = `${(4.5 + influence * 3.5).toFixed(1)}px`;
      }
    });
  }, []);

  const resetRipple = useCallback(() => {
    gridRectRef.current = null;
    if (rippleRafRef.current) {
      window.cancelAnimationFrame(rippleRafRef.current);
      rippleRafRef.current = 0;
    }
    const grid = gridRef.current;
    if (grid) {
      const children = grid.children;
      for (let i = 0; i < children.length; i += 1) {
        const node = children[i] as HTMLElement;
        node.style.transform = "scale(1)";
        node.style.borderRadius = "4.5px";
      }
    }
    setHoveredCat(null);
  }, []);

  useEffect(() => {
    return () => {
      if (rippleRafRef.current) {
        window.cancelAnimationFrame(rippleRafRef.current);
        rippleRafRef.current = 0;
      }
    };
  }, []);

  if (layout.total <= 0) {
    return (
      <div className={classes("ui-waffle", className)} data-feel={feel}>
        <div style={{ width: "100%", padding: "var(--ui-space-6) 0", textAlign: "center", fontSize: "var(--ui-font-caption)", color: "var(--ui-muted)" }}>
          {emptyText}
        </div>
      </div>
    );
  }

  const displayLabel = activeCat ? activeCat.label : (heroLabel ?? layout.categories[0]?.label ?? "");
  const displayVal = activeCat
    ? `${activeCat.pct.toFixed(1)}%`
    : (heroValue ?? `${(layout.categories[0]?.pct ?? 0).toFixed(1)}%`);

  return (
    <div className={classes("ui-waffle", className)} data-feel={feel}>
      <div
        ref={gridRef}
        className="ui-waffle-grid"
        role="img"
        aria-label={`${displayLabel} 10x10 占比点阵`}
        onPointerEnter={handleGridEnter}
        onPointerMove={handleGridMove}
        onPointerLeave={resetRipple}
      >
        {layout.cells.map((cell) => {
          const dim = activeCatIdx != null && cell.catIndex !== activeCatIdx;
          return (
            <button
              key={cell.index}
              type="button"
              className="ui-waffle-cell"
              style={{ background: cell.color, opacity: dim ? 0.18 : 1 }}
              aria-label={`${cell.label}`}
              onPointerEnter={() => setHoveredCat(cell.catIndex)}
              onClick={() => setLockedCat((cur) => (cur === cell.catIndex ? null : cell.catIndex))}
            />
          );
        })}
      </div>

      <div className="ui-waffle-side">
        <div className="ui-waffle-hero">
          <div>
            <div style={{ fontSize: "var(--ui-font-micro)", color: "var(--ui-muted)" }}>{displayLabel}</div>
            <div className="ui-waffle-hero-val">
              <UiRollingNumber value={displayVal} />
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "var(--ui-font-micro)", color: "var(--ui-muted)" }}>{totalLabel}</div>
            <div style={{ fontSize: "var(--ui-font-small)", fontFamily: "var(--ui-font-mono, ui-monospace, monospace)", fontWeight: 500 }}>
              {formatValue(layout.total)}
            </div>
          </div>
        </div>

        <div className="ui-waffle-cats">
          {layout.categories.map((cat, idx) => {
            const dim = activeCatIdx != null && activeCatIdx !== idx;
            return (
              <button
                key={cat.id}
                type="button"
                className="ui-waffle-cat"
                data-dim={dim ? "true" : undefined}
                onPointerEnter={() => setHoveredCat(idx)}
                onPointerLeave={() => setHoveredCat(null)}
                onClick={() => setLockedCat((cur) => (cur === idx ? null : idx))}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--ui-space-2)", minWidth: 0 }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "var(--ui-radius-bar)", background: cat.color, flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{cat.label}</span>
                </span>
                <span style={{ fontFamily: "var(--ui-font-mono, ui-monospace, monospace)", fontVariantNumeric: "tabular-nums", flexShrink: 0 }}>
                  {formatValue(cat.value)}
                  <span style={{ color: "var(--ui-muted)", marginLeft: "var(--ui-space-15)" }}>{cat.pct.toFixed(1)}%</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export interface UiWaterfallBridgeProps {
  steps: ReadonlyArray<WaterfallStepInput>;
  formatValue?: (val: number) => string;
  formatAxis?: (val: number) => string;
  height?: number;
  feel?: KineticFeel;
  emptyText?: string;
  className?: string;
}

export function UiWaterfallBridge({
  steps,
  formatValue = (v) => `${v > 0 ? "+" : v < 0 ? "-" : ""}${formatCompactMetric(Math.abs(v), 2)}`,
  formatAxis = defaultMoneyAxis,
  height = 200,
  feel = "fluid",
  emptyText = "暂无流向数据",
  className,
}: UiWaterfallBridgeProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const layout = useMemo(() => computeWaterfallLayout(steps, { width: 520, height }), [steps, height]);

  if (layout.bars.length === 0) {
    return (
      <div className={classes("ui-waterfall", className)} data-feel={feel}>
        <div style={{ padding: "var(--ui-space-6) 0", textAlign: "center", fontSize: "var(--ui-space-3)", color: "var(--ui-muted)" }}>
          {emptyText}
        </div>
      </div>
    );
  }

  return (
    <div
      className={classes("ui-waterfall", className)}
      data-feel={feel}
      onPointerLeave={() => setHoveredId(null)}
    >
      <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="ui-waterfall-svg" role="img" aria-label="财务流向瀑布桥">
        {layout.yTicks.map((tk) => (
          <g key={tk.value}>
            <line
              x1={layout.pad.left}
              y1={tk.y}
              x2={layout.width - layout.pad.right}
              y2={tk.y}
              stroke={tk.value === 0 ? "var(--ui-text)" : "var(--ui-border)"}
              strokeOpacity={tk.value === 0 ? 0.5 : 0.55}
              strokeDasharray={tk.value === 0 ? undefined : "2 4"}
            />
            <text
              x={layout.pad.left - 8}
              y={tk.y + 4}
              textAnchor="end"
              fontSize="11"
              fontFamily="var(--ui-font-mono, ui-monospace, monospace)"
              fill={tk.value < 0 ? "var(--ui-danger)" : "var(--ui-muted)"}
            >
              {formatAxis(tk.value)}
            </text>
          </g>
        ))}

        {layout.connectors.map((c, idx) => (
          <line
            key={idx}
            x1={c.x1}
            y1={c.y}
            x2={c.x2}
            y2={c.y}
            stroke="var(--ui-muted)"
            strokeOpacity="0.45"
            strokeDasharray="2 3"
          />
        ))}

        {layout.bars.map((bar) => {
          const dim = hoveredId !== null && hoveredId !== bar.id;
          return (
            <g key={bar.id} onPointerEnter={() => setHoveredId(bar.id)}>
              <rect
                className="ui-waterfall-bar"
                x={bar.x}
                y={bar.y}
                width={bar.width}
                height={bar.height}
                rx="5"
                fill={bar.delta === 0 ? "var(--ui-border)" : bar.color}
                fillOpacity={dim ? 0.35 : bar.delta === 0 ? 0.6 : 0.9}
              />
              <text
                x={bar.cx}
                y={bar.labelY}
                textAnchor="middle"
                fontSize="11"
                fontFamily="var(--ui-font-mono, ui-monospace, monospace)"
                fontWeight="500"
                fill={bar.delta < 0 ? "var(--ui-danger)" : bar.delta === 0 ? "var(--ui-muted)" : "var(--ui-text)"}
              >
                {bar.formattedValue || formatValue(bar.delta)}
              </text>
              <text
                x={bar.cx}
                y={layout.height - 6}
                textAnchor="middle"
                fontSize="11"
                fill="var(--ui-muted)"
              >
                {bar.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
