"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  monotoneCubicPath,
  resolveChartToneColor,
  type ChartTone,
  type KineticFeel,
  type KineticSurface,
} from "@ai-design-system/effects";
import { classes } from "../primitives/primitives.js";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

export interface UiRollingNumberProps {
  value: string | number;
  align?: "start" | "center" | "end";
  className?: string;
  style?: CSSProperties;
  ariaLabel?: string;
}

export function UiRollingNumber({
  value,
  align = "start",
  className,
  style,
  ariaLabel,
}: UiRollingNumberProps) {
  const text = String(value ?? "");
  const chars = useMemo(() => Array.from(text), [text]);

  return (
    <span
      className={classes("ui-rolling-num", className)}
      data-align={align}
      style={style}
      aria-label={ariaLabel ?? text}
    >
      {chars.map((ch, idx) => {
        const revIdx = chars.length - 1 - idx;
        const isDigit = ch >= "0" && ch <= "9";
        if (!isDigit) {
          return (
            <span key={`s-${revIdx}-${ch}`} className="ui-rolling-static" aria-hidden="true">
              {ch}
            </span>
          );
        }
        const digitNum = Number(ch);
        return (
          <span key={`d-${revIdx}`} className="ui-rolling-slot" aria-hidden="true">
            <span
              className="ui-rolling-ribbon"
              style={{ transform: `translateY(-${digitNum * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export interface UiCraftCardProps {
  surface?: KineticSurface;
  feel?: KineticFeel;
  interactive?: boolean;
  className?: string;
  innerClassName?: string;
  style?: CSSProperties;
  onClick?: () => void;
  ariaLabel?: string;
  role?: string;
  children?: ReactNode;
}

export function UiCraftCard({
  surface = "porcelain",
  feel = "fluid",
  interactive = false,
  className,
  innerClassName,
  style,
  onClick,
  ariaLabel,
  role,
  children,
}: UiCraftCardProps) {
  const ptrRef = useRef<{
    el: HTMLDivElement | null;
    rect: DOMRect | null;
    raf: number;
    px: number;
    py: number;
    lx: number;
    ly: number;
  }>({ el: null, rect: null, raf: 0, px: 0, py: 0, lx: -999, ly: -999 });

  const flushPointer = useCallback(() => {
    const st = ptrRef.current;
    st.raf = 0;
    if (!st.el || !st.rect) return;
    const x = Math.round(st.px - st.rect.left);
    const y = Math.round(st.py - st.rect.top);
    if (Math.abs(x - st.lx) + Math.abs(y - st.ly) < 6) return;
    st.lx = x;
    st.ly = y;
    st.el.style.setProperty("--ui-kx", `${x}px`);
    st.el.style.setProperty("--ui-ky", `${y}px`);
  }, []);

  const handlePointerEnter = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (surface !== "porcelain" || e.pointerType === "touch") return;
      const st = ptrRef.current;
      st.el = e.currentTarget;
      st.rect = e.currentTarget.getBoundingClientRect();
      st.px = e.clientX;
      st.py = e.clientY;
      if (!st.raf && typeof window !== "undefined") {
        st.raf = window.requestAnimationFrame(flushPointer);
      }
    },
    [flushPointer, surface],
  );

  const handlePointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (surface !== "porcelain" || e.pointerType === "touch") return;
      if (typeof document !== "undefined" && document.documentElement.dataset.uiScrolling === "true") return;
      const st = ptrRef.current;
      if (st.el !== e.currentTarget || !st.rect) {
        st.el = e.currentTarget;
        st.rect = e.currentTarget.getBoundingClientRect();
      }
      st.px = e.clientX;
      st.py = e.clientY;
      if (!st.raf && typeof window !== "undefined") {
        st.raf = window.requestAnimationFrame(flushPointer);
      }
    },
    [flushPointer, surface],
  );

  const handlePointerLeave = useCallback(() => {
    const st = ptrRef.current;
    st.rect = null;
    st.el = null;
    st.lx = -999;
    st.ly = -999;
    if (st.raf && typeof window !== "undefined") {
      window.cancelAnimationFrame(st.raf);
      st.raf = 0;
    }
  }, []);

  useEffect(() => handlePointerLeave, [handlePointerLeave]);

  const handleKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>) => {
      if (!onClick) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onClick();
      }
    },
    [onClick],
  );

  return (
    <div
      className={classes("ui-craft-card", className)}
      data-surface={surface}
      data-feel={feel}
      data-interactive={interactive || Boolean(onClick) ? "true" : undefined}
      style={style}
      role={role ?? (onClick ? "button" : undefined)}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={onClick}
      onKeyDown={handleKeyDown}
    >
      <div className={classes("ui-craft-card-inner", innerClassName)}>
        {children}
      </div>
    </div>
  );
}

export interface MetricBentoPoint {
  label: string;
  value: number;
  formatted?: string;
}

export interface UiMetricBentoCardProps {
  label: string;
  value: string;
  delta?: string;
  tone?: "default" | "success" | "warning" | "danger";
  sparkline?: ReadonlyArray<MetricBentoPoint | number>;
  sparkTone?: ChartTone;
  formatPoint?: (val: number) => string;
  formula?: ReactNode;
  hint?: string;
  surface?: KineticSurface;
  feel?: KineticFeel;
  className?: string;
}

export function UiMetricBentoCard({
  label,
  value,
  delta,
  tone = "default",
  sparkline,
  sparkTone = "accent",
  formatPoint,
  formula,
  hint,
  surface = "porcelain",
  feel = "fluid",
  className,
}: UiMetricBentoCardProps) {
  const [scrubIdx, setScrubIdx] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const normalizedSpark = useMemo(() => {
    if (!sparkline?.length) return [];
    return sparkline.map((pt, idx) =>
      typeof pt === "number"
        ? { label: `#${idx + 1}`, value: pt, formatted: formatPoint ? formatPoint(pt) : String(pt) }
        : {
            label: pt.label,
            value: pt.value,
            formatted: pt.formatted ?? (formatPoint ? formatPoint(pt.value) : String(pt.value)),
          },
    );
  }, [sparkline, formatPoint]);

  const sparkGeo = useMemo(() => {
    if (normalizedSpark.length < 2) return null;
    const w = 104;
    const h = 38;
    const pad = 5;
    const vals = normalizedSpark.map((p) => p.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = Math.max(1e-4, max - min);
    const pts = vals.map((v, i) => ({
      x: pad + (i / (vals.length - 1)) * (w - pad * 2),
      y: pad + (h - pad * 2) - ((v - min) / span) * (h - pad * 2),
    }));
    return { w, h, pts, path: monotoneCubicPath(pts) };
  }, [normalizedSpark]);

  const activePoint = scrubIdx != null ? normalizedSpark[scrubIdx] : null;
  const shownValue = activePoint ? activePoint.formatted : value;
  const shownTime = activePoint ? activePoint.label : hint;
  const strokeColor = resolveChartToneColor(sparkTone, 0);
  const activeCoord = sparkGeo
    ? sparkGeo.pts[scrubIdx != null ? scrubIdx : sparkGeo.pts.length - 1]
    : null;

  const handleSparkMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!normalizedSpark.length) return;
      e.stopPropagation();
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      setScrubIdx(Math.round(ratio * (normalizedSpark.length - 1)));
    },
    [normalizedSpark.length],
  );

  return (
    <UiCraftCard
      surface={surface}
      feel={feel}
      interactive={Boolean(formula)}
      className={classes("ui-metric-bento", className)}
      onClick={formula ? () => setExpanded((prev) => !prev) : undefined}
    >
      <div className="ui-metric-bento-body">
        <div className="ui-metric-bento-top">
          <div className="ui-metric-bento-meta">
            <div className="ui-metric-bento-head">
              <span>{label}</span>
              {shownTime ? <span className="ui-metric-bento-time">{shownTime}</span> : null}
            </div>
            <div
              className="ui-metric-bento-val"
              data-tone={tone === "danger" || tone === "success" ? tone : undefined}
            >
              <UiRollingNumber value={shownValue} />
            </div>
          </div>

          {sparkGeo && activeCoord ? (
            <div
              className="ui-metric-bento-spark"
              onPointerMove={handleSparkMove}
              onPointerLeave={() => setScrubIdx(null)}
              onClick={(e) => e.stopPropagation()}
              aria-hidden="true"
            >
              <svg viewBox={`0 0 ${sparkGeo.w} ${sparkGeo.h}`} width={sparkGeo.w} height={sparkGeo.h}>
                <path
                  d={sparkGeo.path}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle
                  cx={activeCoord.x}
                  cy={activeCoord.y}
                  r="3.4"
                  fill={strokeColor}
                  stroke="var(--ui-surface)"
                  strokeWidth="1.8"
                />
              </svg>
            </div>
          ) : null}
        </div>

        {delta || formula ? (
          <div className="ui-metric-bento-foot">
            {delta ? (
              <span className="ui-metric-bento-delta" data-tone={tone !== "default" ? tone : undefined}>
                {delta}
              </span>
            ) : (
              <span />
            )}
            {formula ? <span>{expanded ? "收起明细" : "展开口径"}</span> : null}
          </div>
        ) : null}

        {formula ? (
          <div className="ui-k-drawer" data-open={expanded ? "true" : "false"}>
            <div>
              <div className="ui-metric-bento-formula">{formula}</div>
            </div>
          </div>
        ) : null}
      </div>
    </UiCraftCard>
  );
}

export interface StackedDeckItem {
  id?: string;
  title: string;
  meta?: string;
  value?: string;
  tone?: "default" | "success" | "warning" | "danger";
}

export interface UiStackedDeckCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  expandLabel?: string;
  collapseLabel?: string;
  items: ReadonlyArray<StackedDeckItem>;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: KineticSurface;
  feel?: KineticFeel;
  className?: string;
  children?: ReactNode;
}

export function UiStackedDeckCard({
  title,
  subtitle,
  badge,
  expandLabel = "展开明细",
  collapseLabel = "收起明细",
  items,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  surface = "porcelain",
  feel = "fluid",
  className,
  children,
}: UiStackedDeckCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? uncontrolledOpen;

  const toggle = useCallback(() => {
    const next = !isOpen;
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }, [controlledOpen, isOpen, onOpenChange]);

  return (
    <div
      className={classes("ui-stacked-deck", className)}
      data-open={isOpen ? "true" : "false"}
      data-feel={feel}
    >
      <UiCraftCard
        surface={surface}
        feel={feel}
        interactive
        className="ui-stacked-deck-head"
        onClick={toggle}
        ariaLabel={title}
      >
        <div className="ui-stacked-deck-head-body">
          <div style={{ minWidth: 0 }}>
            <div className="ui-stacked-deck-title">
              <span>{title}</span>
              {badge ? <span className="ui-stacked-deck-badge">{badge}</span> : null}
            </div>
            {subtitle ? <div className="ui-stacked-deck-sub">{subtitle}</div> : null}
          </div>
          <span className="ui-stacked-deck-cta" aria-expanded={isOpen}>
            <span>{isOpen ? collapseLabel : expandLabel}</span>
            <span className="ui-stacked-deck-chev" aria-hidden="true">
              ↓
            </span>
          </span>
        </div>
      </UiCraftCard>

      {items.length > 0 ? (
        <div className="ui-stacked-deck-layers">
          {items.map((item, idx) => {
            const visibleWhenClosed = idx < 3;
            const layerStyle: CSSProperties = isOpen
              ? {
                  zIndex: 20 - idx,
                  marginTop: "8px",
                  transform: "translateY(0) scale(1)",
                  opacity: 1,
                  transitionDelay: `${idx * 36}ms`,
                }
              : visibleWhenClosed
                ? {
                    zIndex: 20 - idx,
                    marginTop: idx === 0 ? "-42px" : "-48px",
                    transform: `translateY(${(idx + 1) * 7}px) scale(${1 - (idx + 1) * 0.032})`,
                    opacity: Math.max(0.24, 0.74 - idx * 0.22),
                    pointerEvents: "none",
                    transitionDelay: `${idx * 24}ms`,
                  }
                : { display: "none" };

            const valColor =
              item.tone === "danger"
                ? "var(--ui-danger)"
                : item.tone === "success"
                  ? "var(--ui-success)"
                  : item.tone === "warning"
                    ? "var(--ui-warning)"
                    : "var(--ui-text)";

            return (
              <div key={item.id ?? `${item.title}-${idx}`} className="ui-stacked-deck-layer" style={layerStyle}>
                <UiCraftCard surface={surface} feel={feel}>
                  <div className="ui-stacked-deck-item">
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 500, color: "var(--ui-text)" }}>{item.title}</div>
                      {item.meta ? (
                        <div style={{ fontSize: "var(--ui-font-micro)", color: "var(--ui-muted)", marginTop: "var(--ui-space-05)" }}>
                          {item.meta}
                        </div>
                      ) : null}
                    </div>
                    {item.value ? (
                      <span
                        style={{
                          fontFamily: "var(--ui-font-mono, ui-monospace, monospace)",
                          fontVariantNumeric: "tabular-nums",
                          color: valColor,
                          flexShrink: 0,
                        }}
                      >
                        {item.value}
                      </span>
                    ) : null}
                  </div>
                </UiCraftCard>
              </div>
            );
          })}
        </div>
      ) : null}

      {isOpen && children ? <div style={{ marginTop: "var(--ui-space-25)" }}>{children}</div> : null}
    </div>
  );
}

export interface UiActionTriageCardProps {
  title: string;
  resolvedTitle?: string;
  description?: string;
  badge?: string;
  resolvedBadge?: string;
  tone?: "danger" | "warning" | "info" | "success";
  actionLabel: string;
  resolvedLabel?: string;
  undoLabel?: string;
  resolved?: boolean;
  pending?: boolean;
  onAction?: () => void;
  onUndo?: () => void;
  surface?: KineticSurface;
  feel?: KineticFeel;
  className?: string;
}

export function UiActionTriageCard({
  title,
  resolvedTitle,
  description,
  badge,
  resolvedBadge = "已处理",
  tone = "danger",
  actionLabel,
  resolvedLabel = "已生效",
  undoLabel = "撤销",
  resolved: controlledResolved,
  pending = false,
  onAction,
  onUndo,
  surface = "porcelain",
  feel = "fluid",
  className,
}: UiActionTriageCardProps) {
  const [localResolved, setLocalResolved] = useState(false);
  const isResolved = controlledResolved ?? localResolved;
  const activeTone = isResolved ? "success" : tone;

  const handleAct = () => {
    if (pending || isResolved) return;
    if (controlledResolved === undefined) setLocalResolved(true);
    onAction?.();
  };

  const handleUndo = () => {
    if (controlledResolved === undefined) setLocalResolved(false);
    onUndo?.();
  };

  return (
    <UiCraftCard
      surface={surface}
      feel={feel}
      className={classes("ui-action-triage", className)}
      style={{}}
    >
      <div className="ui-action-triage-body" data-tone={activeTone}>
        <div className="ui-action-triage-row">
          <div className="ui-action-triage-filament" aria-hidden="true" />
          <div className="ui-action-triage-main">
            <div className="ui-action-triage-head">
              <span className="ui-action-triage-title">
                {isResolved && resolvedTitle ? resolvedTitle : title}
              </span>
              {badge || isResolved ? (
                <span className="ui-metric-bento-delta" data-tone={activeTone === "info" ? undefined : activeTone}>
                  {isResolved ? resolvedBadge : badge}
                </span>
              ) : null}
            </div>
            {description ? <p className="ui-action-triage-desc">{description}</p> : null}
          </div>
        </div>
        <div className="ui-action-triage-actions">
          {isResolved && (onUndo || controlledResolved === undefined) ? (
            <button type="button" className="ui-k-btn" onClick={handleUndo}>
              {undoLabel}
            </button>
          ) : null}
          <button
            type="button"
            className="ui-k-btn"
            data-variant={isResolved ? "resolved" : "solid"}
            disabled={pending}
            onClick={handleAct}
          >
            {pending ? "处理中…" : isResolved ? resolvedLabel : actionLabel}
          </button>
        </div>
      </div>
    </UiCraftCard>
  );
}
