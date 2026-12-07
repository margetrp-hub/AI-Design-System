"use client";
import {
  useRef,
  useState,
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { computeMagneticOffset, resolveSlideProgress } from "@ai-design-system/effects";

function cx(...parts: Array<string | undefined | false>) {
  return parts.filter(Boolean).join(" ");
}

export interface UiSlideToConfirmProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange"> {
  label?: string;
  confirmedLabel?: string;
  threshold?: number;
  disabled?: boolean;
  resettable?: boolean;
  confirmed?: boolean;
  defaultConfirmed?: boolean;
  onConfirmedChange?: (confirmed: boolean) => void;
  onConfirm?: () => void;
  onReset?: () => void;
}

export function UiSlideToConfirm({
  label = "向右滑动确认执行",
  confirmedLabel = "已确认",
  threshold = 0.86,
  disabled = false,
  resettable = true,
  confirmed: controlledConfirmed,
  defaultConfirmed = false,
  onConfirmedChange,
  onConfirm,
  onReset,
  className,
  style,
  ...rest
}: UiSlideToConfirmProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const startXRef = useRef(0);
  const maxTravelRef = useRef(180);
  const [internalConfirmed, setInternalConfirmed] = useState(defaultConfirmed);
  const [dragging, setDragging] = useState(false);
  const [dragRatio, setDragRatio] = useState(0);

  const isConfirmed = controlledConfirmed ?? internalConfirmed;
  const effectiveProgress = isConfirmed ? 1 : dragRatio;

  const setConfirmed = (next: boolean) => {
    if (controlledConfirmed === undefined) setInternalConfirmed(next);
    onConfirmedChange?.(next);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled || isConfirmed) return;
    const track = trackRef.current;
    if (!track) return;
    maxTravelRef.current = Math.max(48, track.clientWidth - 42 - 8);
    startXRef.current = e.clientX - dragRatio * maxTravelRef.current;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!dragging || disabled || isConfirmed) return;
    const res = resolveSlideProgress(
      e.clientX - startXRef.current,
      maxTravelRef.current,
      threshold,
    );
    setDragRatio(res.progress);
    if (res.confirmed) {
      setDragging(false);
      setConfirmed(true);
      onConfirm?.();
    }
  };

  const handlePointerEnd = () => {
    if (!dragging) return;
    setDragging(false);
    if (!isConfirmed) setDragRatio(0);
  };

  const handleReset = () => {
    if (disabled || !resettable) return;
    setConfirmed(false);
    setDragRatio(0);
    onReset?.();
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!isConfirmed && (e.key === "Enter" || e.key === " " || e.key === "ArrowRight")) {
      e.preventDefault();
      setDragRatio(1);
      setConfirmed(true);
      onConfirm?.();
    } else if (isConfirmed && resettable && (e.key === "ArrowLeft" || e.key === "Escape")) {
      e.preventDefault();
      handleReset();
    }
  };

  return (
    <div
      ref={trackRef}
      className={cx("ui-slide-confirm", className)}
      data-confirmed={isConfirmed ? "true" : "false"}
      data-dragging={dragging ? "true" : "false"}
      data-disabled={disabled ? "true" : "false"}
      style={{ ...style, "--ui-slide-p": String(effectiveProgress) } as CSSProperties}
      {...rest}
    >
      <div className="ui-slide-confirm-fill" aria-hidden="true" />
      <span className="ui-slide-confirm-label">
        {isConfirmed ? confirmedLabel : label}
      </span>
      <button
        type="button"
        className="ui-slide-confirm-thumb"
        role="slider"
        aria-label={isConfirmed ? confirmedLabel : label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(effectiveProgress * 100)}
        disabled={disabled || isConfirmed}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
      >
        {isConfirmed ? (
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M3.5 8.2 6.6 11.2 12.5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M5 3.5 9.5 8 5 12.5M9.5 3.5 14 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      {isConfirmed && resettable && !disabled ? (
        <button
          type="button"
          className="ui-slide-confirm-reset"
          aria-label="重置滑动确认"
          onClick={handleReset}
        >
          重置
        </button>
      ) : null}
    </div>
  );
}

export interface UiLiquidActionButtonProps
  extends ComponentPropsWithoutRef<"button"> {
  variant?: "primary" | "glass" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function UiLiquidActionButton({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className,
  style,
  children,
  onPointerMove,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  ...rest
}: UiLiquidActionButtonProps) {
  const [spot, setSpot] = useState({ x: "50%", y: "50%" });
  const [pressed, setPressed] = useState(false);

  return (
    <button
      type={type}
      className={cx("ui-liquid-btn", className)}
      data-variant={variant}
      data-size={size}
      data-loading={loading ? "true" : undefined}
      data-pressed={pressed ? "true" : undefined}
      disabled={disabled || loading}
      style={{ ...style, "--ui-spot-x": spot.x, "--ui-spot-y": spot.y } as CSSProperties}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setSpot({
            x: `${(((e.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`,
            y: `${(((e.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`,
          });
        }
        onPointerMove?.(e);
      }}
      onPointerDown={(e) => {
        setPressed(true);
        onPointerDown?.(e);
      }}
      onPointerUp={(e) => {
        setPressed(false);
        onPointerUp?.(e);
      }}
      onPointerCancel={(e) => {
        setPressed(false);
        onPointerCancel?.(e);
      }}
      onPointerLeave={(e) => {
        setPressed(false);
        onPointerLeave?.(e);
      }}
      {...rest}
    >
      <span className="ui-liquid-btn-sheen" aria-hidden="true" />
      {loading ? <span className="ui-liquid-btn-spinner" aria-hidden="true" /> : null}
      <span className="ui-liquid-btn-content">{children}</span>
    </button>
  );
}

export type DynamicIslandStatus = "idle" | "live" | "progress" | "success" | "error";

export interface UiDynamicIslandProps extends ComponentPropsWithoutRef<"aside"> {
  status?: DynamicIslandStatus;
  title: string;
  subtitle?: string;
  progress?: number;
  expandable?: boolean;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  detail?: ReactNode;
  actions?: ReactNode;
}

export function UiDynamicIsland({
  status = "idle",
  title,
  subtitle,
  progress,
  expandable = true,
  expanded: controlledExpanded,
  defaultExpanded = false,
  onExpandedChange,
  detail,
  actions,
  className,
  ...rest
}: UiDynamicIslandProps) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = controlledExpanded ?? internalExpanded;
  const clampedProgress =
    progress !== undefined && Number.isFinite(progress)
      ? Math.max(0, Math.min(100, Math.round(progress)))
      : undefined;
  const dashOffset = Number(
    (2 * Math.PI * 8 * (1 - (clampedProgress ?? 0) / 100)).toFixed(2),
  );

  const toggle = () => {
    const next = !isExpanded;
    if (controlledExpanded === undefined) setInternalExpanded(next);
    onExpandedChange?.(next);
  };

  return (
    <aside
      className={cx("ui-dynamic-island", className)}
      data-status={status}
      data-expanded={isExpanded ? "true" : "false"}
      aria-label={title}
      {...rest}
    >
      <div className="ui-dynamic-island-pill">
        <span className="ui-dynamic-island-indicator" aria-hidden="true">
          {status === "progress" && clampedProgress !== undefined ? (
            <svg viewBox="0 0 22 22" width="18" height="18">
              <circle cx="11" cy="11" r="8" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="2.4" />
              <circle
                cx="11"
                cy="11"
                r="8"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray="50.27"
                strokeDashoffset={dashOffset}
                transform="rotate(-90 11 11)"
              />
            </svg>
          ) : status === "live" ? (
            <span className="ui-dynamic-island-bars">
              <i /><i /><i />
            </span>
          ) : (
            <span className="ui-dynamic-island-dot" />
          )}
        </span>
        <div className="ui-dynamic-island-copy">
          <strong>{title}</strong>
          {subtitle ? <small>{subtitle}</small> : null}
        </div>
        {status === "progress" && clampedProgress !== undefined ? (
          <span className="ui-dynamic-island-pct ui-tabular-nums">
            {clampedProgress}%
          </span>
        ) : null}
        {expandable ? (
          <button
            type="button"
            className="ui-dynamic-island-toggle"
            aria-expanded={isExpanded}
            onClick={toggle}
          >
            {isExpanded ? "收起" : "详情"}
          </button>
        ) : null}
      </div>
      {isExpanded ? (
        <div className="ui-dynamic-island-panel">
          {detail ? <div className="ui-dynamic-island-detail">{detail}</div> : null}
          {actions ? <div className="ui-dynamic-island-actions">{actions}</div> : null}
        </div>
      ) : null}
    </aside>
  );
}

export type PaymentSealStatus = "idle" | "processing" | "sealed" | "failed";

export interface UiPaymentSealProps extends ComponentPropsWithoutRef<"article"> {
  status?: PaymentSealStatus;
  amount: string | number;
  currency?: string;
  title?: string;
  subtitle?: string;
  referenceId?: string;
  sealLabel?: string;
  actions?: ReactNode;
}

export function UiPaymentSeal({
  status = "idle",
  amount,
  currency = "¥",
  title = "交易核验印章",
  subtitle,
  referenceId,
  sealLabel = "VERIFIED",
  actions,
  className,
  ...rest
}: UiPaymentSealProps) {
  const statusText =
    status === "processing"
      ? "核验签名中"
      : status === "sealed"
        ? "印章已落定"
        : status === "failed"
          ? "核验未通过"
          : "等待签章确认";
  const badgeTone =
    status === "sealed"
      ? "success"
      : status === "failed"
        ? "danger"
        : status === "processing"
          ? "accent"
          : "neutral";

  return (
    <article
      className={cx("ui-payment-seal", className)}
      data-status={status}
      aria-label={title}
      {...rest}
    >
      <div className="ui-payment-seal-main">
        <div className="ui-payment-seal-meta">
          <span className="ui-payment-seal-kicker">{title}</span>
          <strong className="ui-payment-seal-amount ui-tabular-nums">
            {currency}{amount}
          </strong>
          {subtitle ? <p className="ui-payment-seal-sub">{subtitle}</p> : null}
          <div className="ui-payment-seal-foot">
            <span className="ui-badge" data-tone={badgeTone}>
              {statusText}
            </span>
            {referenceId ? <code>{referenceId}</code> : null}
          </div>
        </div>
        <div className="ui-payment-seal-stamp" aria-hidden="true">
          <svg viewBox="0 0 88 88" width="84" height="84">
            <circle className="ui-seal-outer" cx="44" cy="44" r="36" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
            <circle className="ui-seal-inner" cx="44" cy="44" r="28" fill="none" stroke="currentColor" strokeWidth="1.5" />
            {status === "sealed" ? (
              <path
                className="ui-seal-check"
                d="M32 39.5 40 47.5 56 30.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : status === "failed" ? (
              <path
                className="ui-seal-check"
                d="M35 30.5 53 48.5M53 30.5 35 48.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            ) : null}
            <text x="44" y="62" textAnchor="middle" fontSize="7" fontWeight="700" letterSpacing="1.2" fill="currentColor">
              {sealLabel}
            </text>
          </svg>
        </div>
      </div>
      {actions ? <div className="ui-payment-seal-actions">{actions}</div> : null}
    </article>
  );
}

export interface UiMagneticFieldProps extends ComponentPropsWithoutRef<"div"> {
  strength?: number;
  radius?: number;
  tilt?: boolean;
  disabled?: boolean;
}

export function UiMagneticField({
  strength = 12,
  radius = 140,
  tilt = false,
  disabled = false,
  className,
  style,
  children,
  onPointerMove,
  onPointerLeave,
  onPointerCancel,
  ...rest
}: UiMagneticFieldProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0, rx: 0, ry: 0, active: false });

  const reset = () => setOffset({ x: 0, y: 0, rx: 0, ry: 0, active: false });

  return (
    <div
      className={cx("ui-magnetic-field", className)}
      data-active={offset.active ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
      style={{
        ...style,
        "--ui-mag-x": `${offset.x}px`,
        "--ui-mag-y": `${offset.y}px`,
        "--ui-mag-rx": `${offset.rx}deg`,
        "--ui-mag-ry": `${offset.ry}deg`,
      } as CSSProperties}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (disabled || e.pointerType === "touch") return;
        if (
          typeof window !== "undefined" &&
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        ) {
          return;
        }
        const next = computeMagneticOffset(
          e.clientX,
          e.clientY,
          e.currentTarget.getBoundingClientRect(),
          { strength, radius },
        );
        setOffset({
          x: next.x,
          y: next.y,
          rx: tilt ? next.rx : 0,
          ry: tilt ? next.ry : 0,
          active: next.active,
        });
      }}
      onPointerLeave={(e) => {
        reset();
        onPointerLeave?.(e);
      }}
      onPointerCancel={(e) => {
        reset();
        onPointerCancel?.(e);
      }}
      {...rest}
    >
      <div className="ui-magnetic-field-inner">{children}</div>
    </div>
  );
}
