"use client";
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  describeArcPath,
  encodeQrMatrix,
  sampleSparkSeries,
  type QrEccLevel,
} from "@ai-design-system/effects";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

// Token exception: QR modules need fixed light/dark contrast to stay
// scannable in both themes, so they do not follow var(--ui-surface/text).
const QR_PALETTE = Object.freeze({ background: "#ffffff", foreground: "#0f172a" });

export interface UiQrCodeProps extends ComponentPropsWithoutRef<"figure"> {
  value: string;
  size?: number;
  ecc?: QrEccLevel;
  label?: string;
  scanline?: boolean;
  caption?: string;
}

export function UiQrCode({
  value,
  size = 160,
  ecc = "M",
  label = "二维码",
  scanline = false,
  caption,
  className,
  ...rest
}: UiQrCodeProps) {
  const qr = useMemo(() => {
    const { size: modules, modules: grid } = encodeQrMatrix(value, { ecc });
    const quiet = 4;
    const parts: string[] = [];
    for (let r = 0; r < modules; r++) {
      let c = 0;
      while (c < modules) {
        if (!grid[r * modules + c]) {
          c++;
          continue;
        }
        const start = c;
        while (c < modules && grid[r * modules + c]) c++;
        parts.push(`M${start + quiet} ${r + quiet}h${c - start}v1h-${c - start}z`);
      }
    }
    return { total: modules + quiet * 2, path: parts.join("") };
  }, [value, ecc]);

  return (
    <figure
      className={cx("ui-qr-card", className)}
      data-scanline={scanline ? "true" : undefined}
      {...rest}
    >
      <div className="ui-qr-frame" style={{ width: size, height: size }}>
        {scanline ? <span className="ui-qr-corners" aria-hidden="true" /> : null}
        {scanline ? <span className="ui-qr-beam" aria-hidden="true" /> : null}
        <svg
          className="ui-qr-svg"
          width={size}
          height={size}
          viewBox={`0 0 ${qr.total} ${qr.total}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={label}
        >
          <rect x={0} y={0} width={qr.total} height={qr.total} fill={QR_PALETTE.background} />
          <path d={qr.path} fill={QR_PALETTE.foreground} />
        </svg>
      </div>
      {caption ? <figcaption className="ui-qr-caption">{caption}</figcaption> : null}
    </figure>
  );
}

export interface UiSparkAreaChartProps extends ComponentPropsWithoutRef<"figure"> {
  data: ReadonlyArray<number>;
  labels?: ReadonlyArray<string>;
  title?: string;
  unit?: string;
  tone?: "accent" | "success" | "warning" | "danger";
  height?: number;
  streaming?: boolean;
}

export function UiSparkAreaChart({
  data,
  labels,
  title,
  unit = "",
  tone = "accent",
  height = 120,
  streaming = true,
  className,
  ...rest
}: UiSparkAreaChartProps) {
  const gradId = useId();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const width = 320;
  const series = useMemo(
    () => sampleSparkSeries(data, width, height, 12),
    [data, height],
  );

  const displayIdx =
    series.points.length === 0
      ? -1
      : activeIdx !== null && activeIdx < series.points.length
        ? activeIdx
        : series.points.length - 1;
  const activePoint = displayIdx >= 0 ? series.points[displayIdx] : undefined;

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLElement>) => {
    const len = series.points.length;
    if (!len) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIdx(Math.max(0, (activeIdx ?? len - 1) - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIdx(Math.min(len - 1, (activeIdx ?? 0) + 1));
    }
  };

  return (
    <figure
      className={cx("ui-spark-area-card", className)}
      data-tone={tone}
      data-streaming={streaming ? "true" : undefined}
      tabIndex={0}
      aria-label={title || "趋势面积图"}
      onKeyDown={handleKeyDown}
      onPointerLeave={() => setActiveIdx(null)}
      {...rest}
    >
      <header className="ui-spark-area-head">
        <span className="ui-spark-area-title">{title || "趋势监测"}</span>
        {activePoint ? (
          <strong className="ui-spark-area-value ui-tabular-nums">
            {labels?.[activePoint.index] ? <small>{labels[activePoint.index]} · </small> : null}
            {activePoint.value}
            {unit}
          </strong>
        ) : null}
      </header>
      <svg
        className="ui-spark-area-svg"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={title || "折线面积趋势"}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity={0.24} />
            <stop offset="100%" stopColor="currentColor" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <line className="ui-spark-area-grid" x1={12} y1={height * 0.25} x2={width - 12} y2={height * 0.25} />
        <line className="ui-spark-area-grid" x1={12} y1={height * 0.5} x2={width - 12} y2={height * 0.5} />
        <line className="ui-spark-area-grid" x1={12} y1={height * 0.75} x2={width - 12} y2={height * 0.75} />
        {series.areaPath ? <path d={series.areaPath} fill={`url(#${gradId})`} /> : null}
        {series.linePath ? (
          <path
            className="ui-spark-area-line"
            d={series.linePath}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          />
        ) : null}
        {activePoint ? (
          <line
            className="ui-spark-area-guide"
            x1={activePoint.x}
            y1={8}
            x2={activePoint.x}
            y2={height - 8}
          />
        ) : null}
        {series.points.map((pt) => (
          <circle
            key={pt.index}
            className="ui-spark-area-hit"
            cx={pt.x}
            cy={pt.y}
            r={12}
            fill="transparent"
            onPointerEnter={() => setActiveIdx(pt.index)}
          />
        ))}
        {activePoint ? (
          <circle
            className="ui-spark-area-halo"
            cx={activePoint.x}
            cy={activePoint.y}
            r={8}
          />
        ) : null}
        {activePoint ? (
          <circle
            className="ui-spark-area-dot"
            cx={activePoint.x}
            cy={activePoint.y}
            r={3.8}
          />
        ) : null}
      </svg>
    </figure>
  );
}

export interface UiArcGaugeProps extends ComponentPropsWithoutRef<"figure"> {
  value: number;
  min?: number;
  max?: number;
  unit?: string;
  label: string;
  safeRange?: [number, number];
  warningAt?: number;
  dangerAt?: number;
  size?: number;
}

export function UiArcGauge({
  value,
  min = 0,
  max = 100,
  unit = "",
  label,
  safeRange,
  warningAt,
  dangerAt,
  size = 160,
  className,
  ...rest
}: UiArcGaugeProps) {
  const START = -130;
  const END = 130;
  const SPAN = END - START;
  const toDeg = (v: number) => {
    const denom = Math.max(1e-6, max - min);
    const ratio = Math.max(0, Math.min(1, (v - min) / denom));
    return START + ratio * SPAN;
  };
  const trackPath = describeArcPath(80, 82, 58, START, END);
  const valuePath = describeArcPath(80, 82, 58, START, toDeg(value));
  const safePath = safeRange
    ? describeArcPath(80, 82, 66, toDeg(safeRange[0]), toDeg(safeRange[1]))
    : "";
  const needleDeg = toDeg(value);

  const tone =
    (dangerAt !== undefined && value >= dangerAt) ||
    (safeRange && (value < safeRange[0] || value > safeRange[1]))
      ? "danger"
      : warningAt !== undefined && value >= warningAt
        ? "warning"
        : "success";

  return (
    <figure className={cx("ui-arc-gauge", className)} data-tone={tone} aria-label={label} {...rest}>
      <svg
        width={size}
        height={Math.round(size * 0.84)}
        viewBox="0 0 160 134"
        role="img"
        aria-label={`${label}: ${value}${unit}`}
      >
        <path className="ui-arc-gauge-track" d={trackPath} fill="none" strokeWidth={10} strokeLinecap="round" />
        {safePath ? (
          <path className="ui-arc-gauge-safe" d={safePath} fill="none" strokeWidth={3} strokeLinecap="round" />
        ) : null}
        <path className="ui-arc-gauge-fill" d={valuePath} fill="none" strokeWidth={10} strokeLinecap="round" />
        <g transform={`rotate(${needleDeg} 80 82)`}>
          <line x1={80} y1={82} x2={80} y2={34} stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={80} cy={82} r={4.5} fill="currentColor" />
        </g>
        <text x={80} y={108} textAnchor="middle" className="ui-arc-gauge-val ui-tabular-nums">
          {value}
          {unit}
        </text>
        <text x={80} y={124} textAnchor="middle" className="ui-arc-gauge-lbl">
          {label}
        </text>
      </svg>
    </figure>
  );
}

export interface HeartbeatMatrixItem {
  id: string;
  label: string;
  status: "ok" | "warn" | "error" | "unknown";
  latencyMs?: number;
  detail?: string;
}

export interface UiHeartbeatMatrixProps extends ComponentPropsWithoutRef<"section"> {
  items: ReadonlyArray<HeartbeatMatrixItem>;
  title?: string;
  columns?: number;
}

export function UiHeartbeatMatrix({
  items,
  title = "服务心跳矩阵",
  columns,
  className,
  ...rest
}: UiHeartbeatMatrixProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = items.find((item) => item.id === selectedId) ?? null;

  let ok = 0;
  let warn = 0;
  let err = 0;
  for (const item of items) {
    if (item.status === "ok") ok++;
    else if (item.status === "warn") warn++;
    else if (item.status === "error") err++;
  }

  return (
    <section className={cx("ui-heartbeat-matrix", className)} aria-label={title} {...rest}>
      <header className="ui-heartbeat-matrix-head">
        <strong>{title}</strong>
        <div className="ui-actions">
          <span className="ui-badge" data-tone="success">
            正常 {ok}
          </span>
          {warn ? (
            <span className="ui-badge" data-tone="warning">
              波动 {warn}
            </span>
          ) : null}
          {err ? (
            <span className="ui-badge" data-tone="danger">
              异常 {err}
            </span>
          ) : null}
        </div>
      </header>

      <div
        className="ui-heartbeat-matrix-grid"
        style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
        role="group"
        aria-label={`${title} 节点格`}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className="ui-heartbeat-cell"
            data-status={item.status}
            aria-pressed={selectedId === item.id}
            aria-label={`${item.label} ${item.status}${item.latencyMs !== undefined ? ` ${item.latencyMs}ms` : ""}`}
            onClick={() => setSelectedId(selectedId === item.id ? null : item.id)}
          >
            <span className="ui-heartbeat-cell-dot" aria-hidden="true" />
            <span className="ui-heartbeat-cell-name">{item.label}</span>
            {item.latencyMs !== undefined ? (
              <small className="ui-tabular-nums">{item.latencyMs}ms</small>
            ) : null}
          </button>
        ))}
      </div>

      <p className="ui-heartbeat-matrix-foot">
        {selected ? (
          <>
            <strong>{selected.label}</strong>
            {selected.latencyMs !== undefined ? <span> · {selected.latencyMs} ms</span> : null}
            {selected.detail ? <span> · {selected.detail}</span> : null}
          </>
        ) : (
          "点选任意节点查看最近心跳采样与延迟说明"
        )}
      </p>
    </section>
  );
}

export interface UiDualCompareProps extends ComponentPropsWithoutRef<"section"> {
  beforeLabel?: string;
  afterLabel?: string;
  beforeSrc?: string;
  afterSrc?: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeSlot?: ReactNode;
  afterSlot?: ReactNode;
  mode?: "split" | "side-by-side";
  defaultMode?: "split" | "side-by-side";
  onModeChange?: (mode: "split" | "side-by-side") => void;
  position?: number;
  defaultPosition?: number;
  onPositionChange?: (position: number) => void;
}

export function UiDualCompare({
  beforeLabel = "优化前",
  afterLabel = "优化后",
  beforeSrc,
  afterSrc,
  beforeAlt = "对比前画面",
  afterAlt = "对比后画面",
  beforeSlot,
  afterSlot,
  mode: controlledMode,
  defaultMode = "split",
  onModeChange,
  position: controlledPosition,
  defaultPosition = 50,
  onPositionChange,
  className,
  ...rest
}: UiDualCompareProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [internalMode, setInternalMode] = useState(defaultMode);
  const [internalPos, setInternalPos] = useState(defaultPosition);
  const [dragging, setDragging] = useState(false);
  const [holdingBefore, setHoldingBefore] = useState(false);

  const activeMode = controlledMode ?? internalMode;
  const activePos = controlledPosition ?? internalPos;
  const effectivePos = holdingBefore ? 100 : Math.max(0, Math.min(100, activePos));

  const setMode = (next: "split" | "side-by-side") => {
    if (controlledMode === undefined) setInternalMode(next);
    onModeChange?.(next);
  };
  const setPos = (next: number) => {
    const clamped = Math.round(Math.max(0, Math.min(100, next)));
    if (controlledPosition === undefined) setInternalPos(clamped);
    onPositionChange?.(clamped);
  };

  const updateFromPointer = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    setPos(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activeMode !== "split") return;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromPointer(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging || activeMode !== "split") return;
    updateFromPointer(e.clientX);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (activeMode !== "split") return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPos(activePos - 4);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPos(activePos + 4);
    }
  };

  const renderBefore = () =>
    beforeSlot ??
    (beforeSrc ? (
      <img src={beforeSrc} alt={beforeAlt} />
    ) : (
      <div className="ui-dual-compare-placeholder">{beforeLabel}</div>
    ));

  const renderAfter = () =>
    afterSlot ??
    (afterSrc ? (
      <img src={afterSrc} alt={afterAlt} />
    ) : (
      <div className="ui-dual-compare-placeholder">{afterLabel}</div>
    ));

  return (
    <section
      className={cx("ui-dual-compare", className)}
      data-mode={activeMode}
      aria-label="双模式视觉对比"
      {...rest}
    >
      <header className="ui-dual-compare-bar">
        <div className="ui-actions">
          <button
            type="button"
            className="ui-button"
            data-size="sm"
            data-variant={activeMode === "split" ? "primary" : "ghost"}
            onClick={() => setMode("split")}
          >
            滑动分屏
          </button>
          <button
            type="button"
            className="ui-button"
            data-size="sm"
            data-variant={activeMode === "side-by-side" ? "primary" : "ghost"}
            onClick={() => setMode("side-by-side")}
          >
            并排对照
          </button>
        </div>
        {activeMode === "split" ? (
          <div className="ui-actions">
            <span className="ui-badge ui-tabular-nums">{effectivePos}%</span>
            <button
              type="button"
              className="ui-button"
              data-size="sm"
              data-variant="secondary"
              onPointerDown={() => setHoldingBefore(true)}
              onPointerUp={() => setHoldingBefore(false)}
              onPointerLeave={() => setHoldingBefore(false)}
              onPointerCancel={() => setHoldingBefore(false)}
              onKeyDown={(e) => {
                if (e.key === " ") {
                  e.preventDefault();
                  setHoldingBefore(true);
                }
              }}
              onKeyUp={(e) => {
                if (e.key === " ") setHoldingBefore(false);
              }}
            >
              按住看原样
            </button>
          </div>
        ) : null}
      </header>

      {activeMode === "side-by-side" ? (
        <div className="ui-dual-compare-grid">
          <figure className="ui-dual-compare-pane">
            <span className="ui-dual-compare-tag">{beforeLabel}</span>
            {renderBefore()}
          </figure>
          <figure className="ui-dual-compare-pane">
            <span className="ui-dual-compare-tag">{afterLabel}</span>
            {renderAfter()}
          </figure>
        </div>
      ) : (
        <div
          ref={stageRef}
          className="ui-dual-compare-stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        >
          <div className="ui-dual-compare-layer">
            <span className="ui-dual-compare-tag" data-side="after">
              {afterLabel}
            </span>
            {renderAfter()}
          </div>
          <div
            className="ui-dual-compare-layer ui-dual-compare-overlay"
            style={{ clipPath: `inset(0 ${100 - effectivePos}% 0 0)` }}
          >
            <span className="ui-dual-compare-tag" data-side="before">
              {beforeLabel}
            </span>
            {renderBefore()}
          </div>
          <button
            type="button"
            className="ui-dual-compare-handle"
            role="slider"
            aria-label="左右对比分割线"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={effectivePos}
            style={{ left: `${effectivePos}%` }}
            onKeyDown={handleKeyDown}
          >
            <span className="ui-dual-compare-knob" aria-hidden="true">
              ↔
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
