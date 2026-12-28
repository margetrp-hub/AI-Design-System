"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  createDelayedLoading,
  isUndoHotkeyEvent,
  type DelayedLoadingController,
} from "@ai-design-system/effects";
import type { CategoryColor } from "@ai-design-system/tokens";
import { classes, UiButton, useUiPortalThemeProps } from "./primitives.js";

export interface ToastAction {
  label: string;
  onClick: () => void;
  shortcut?: string;
}

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: "neutral" | "info" | "success" | "warning" | "danger";
  duration?: number;
  action?: ToastAction;
  onUndo?: () => void;
  undo?: (() => void) | ToastAction;
  undoLabel?: string;
  showProgress?: boolean;
}

export interface ToastApi {
  notify: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  clear: () => void;
  undoLast?: () => boolean;
}

function defaultUndoShortcut(): string {
  if (
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "")
  ) {
    return "⌘Z";
  }
  return "Ctrl+Z";
}

function resolveToastAction(options: ToastOptions): ToastAction | undefined {
  if (typeof options.undo === "function") {
    return {
      label: options.undoLabel || "撤销",
      onClick: options.undo,
      shortcut: defaultUndoShortcut(),
    };
  }
  if (options.undo && typeof options.undo === "object") {
    return {
      ...options.undo,
      shortcut:
        options.undo.shortcut !== undefined
          ? options.undo.shortcut
          : defaultUndoShortcut(),
    };
  }
  if (typeof options.onUndo === "function") {
    return {
      label: options.undoLabel || "撤销",
      onClick: options.onUndo,
      shortcut: defaultUndoShortcut(),
    };
  }
  return options.action;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("useToast must be used inside UiToastProvider");
  return api;
}

export interface UiToastProviderProps {
  duration?: number;
  label?: string;
  children?: ReactNode | ((api: ToastApi) => ReactNode);
}

interface ToastEntry extends ToastOptions {
  id: string;
  ttl: number;
  resolvedAction?: ToastAction;
  hasProgress: boolean;
}

interface ToastTimerRecord {
  remaining: number;
  startedAt: number;
  timerId?: ReturnType<typeof setTimeout>;
}

export function UiToastProvider({
  duration = 5000,
  label = "通知",
  children,
}: UiToastProviderProps) {
  const [items, setItems] = useState<ToastEntry[]>([]);
  const [paused, setPaused] = useState(false);
  const itemsRef = useRef<ToastEntry[]>([]);
  itemsRef.current = items;
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const seqRef = useRef(0);
  const timersRef = useRef<Map<string, ToastTimerRecord>>(new Map());
  const portalProps = useUiPortalThemeProps();

  const clearTimer = useCallback((id: string) => {
    const rec = timersRef.current.get(id);
    if (rec) {
      if (rec.timerId !== undefined) clearTimeout(rec.timerId);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    },
    [clearTimer],
  );

  const scheduleTimer = useCallback(
    (id: string, ms: number) => {
      if (!(ms > 0 && Number.isFinite(ms))) return;
      const prev = timersRef.current.get(id);
      if (prev?.timerId !== undefined) clearTimeout(prev.timerId);
      const record: ToastTimerRecord = {
        remaining: ms,
        startedAt: Date.now(),
        timerId: pausedRef.current
          ? undefined
          : setTimeout(() => dismiss(id), ms),
      };
      timersRef.current.set(id, record);
    },
    [dismiss],
  );

  const pauseAll = useCallback(() => {
    if (pausedRef.current) return;
    pausedRef.current = true;
    setPaused(true);
    const now = Date.now();
    for (const rec of timersRef.current.values()) {
      if (rec.timerId !== undefined) {
        clearTimeout(rec.timerId);
        rec.timerId = undefined;
        rec.remaining = Math.max(120, rec.remaining - (now - rec.startedAt));
      }
    }
  }, []);

  const resumeAll = useCallback(() => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    setPaused(false);
    const now = Date.now();
    for (const [id, rec] of timersRef.current.entries()) {
      if (rec.timerId === undefined && rec.remaining > 0) {
        rec.startedAt = now;
        rec.timerId = setTimeout(() => dismiss(id), rec.remaining);
      }
    }
  }, [dismiss]);

  const clear = useCallback(() => {
    for (const rec of timersRef.current.values()) {
      if (rec.timerId !== undefined) clearTimeout(rec.timerId);
    }
    timersRef.current.clear();
    setItems([]);
  }, []);

  const notify = useCallback(
    (options: ToastOptions) => {
      const id = `toast-${++seqRef.current}`;
      const ttl = options.duration ?? duration;
      const resolvedAction = resolveToastAction(options);
      const hasProgress =
        (options.showProgress ?? Boolean(resolvedAction)) &&
        ttl > 0 &&
        Number.isFinite(ttl);
      setItems((prev) => [
        ...prev,
        { ...options, id, ttl, resolvedAction, hasProgress },
      ]);
      scheduleTimer(id, ttl);
      return id;
    },
    [duration, scheduleTimer],
  );

  const undoLast = useCallback(() => {
    const list = itemsRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const entry = list[i];
      if (entry.resolvedAction) {
        const fn = entry.resolvedAction.onClick;
        dismiss(entry.id);
        fn();
        return true;
      }
    }
    return false;
  }, [dismiss]);

  const latestUndoId = useMemo(() => {
    for (let i = items.length - 1; i >= 0; i--) {
      if (items[i].resolvedAction) return items[i].id;
    }
    return null;
  }, [items]);

  useEffect(() => {
    if (!latestUndoId || typeof window === "undefined") return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!isUndoHotkeyEvent(event)) return;
      if (undoLast()) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [latestUndoId, undoLast]);

  useEffect(() => clear, [clear]);

  const api = useMemo<ToastApi>(
    () => ({ notify, dismiss, clear, undoLast }),
    [notify, dismiss, clear, undoLast],
  );

  return (
    <ToastContext.Provider value={api}>
      {typeof children === "function" ? children(api) : children}
      {typeof document !== "undefined" &&
        createPortal(
          <div {...portalProps} className={classes("ui-portal", portalProps.className)}>
            <ol
              className="ui-toast-viewport"
              aria-label={label}
              role="region"
              onPointerEnter={pauseAll}
              onPointerLeave={resumeAll}
              onFocus={pauseAll}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  resumeAll();
                }
              }}
            >
              {items.map((item) => (
                <li
                  key={item.id}
                  className="ui-toast"
                  data-tone={item.tone || "neutral"}
                  data-state="open"
                  data-paused={paused ? "true" : undefined}
                  role={item.tone === "danger" ? "alert" : "status"}
                  style={
                    item.hasProgress
                      ? ({ "--ui-toast-ttl": `${item.ttl}ms` } as CSSProperties)
                      : undefined
                  }
                >
                  <div className="ui-toast-body">
                    <div className="ui-toast-title">{item.title}</div>
                    {item.description ? (
                      <div className="ui-toast-description">{item.description}</div>
                    ) : null}
                  </div>
                  <div className="ui-toast-controls">
                    {item.resolvedAction ? (
                      <button
                        type="button"
                        className="ui-toast-action"
                        aria-label={item.resolvedAction.label}
                        aria-keyshortcuts={
                          item.id === latestUndoId ? "Control+Z Meta+Z" : undefined
                        }
                        onClick={() => {
                          const fn = item.resolvedAction?.onClick;
                          dismiss(item.id);
                          fn?.();
                        }}
                      >
                        <span>{item.resolvedAction.label}</span>
                        {item.resolvedAction.shortcut ? (
                          <kbd className="ui-kbd" aria-hidden="true">
                            {item.resolvedAction.shortcut}
                          </kbd>
                        ) : null}
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="ui-toast-close"
                      aria-label="关闭通知"
                      onClick={() => dismiss(item.id)}
                    >
                      ×
                    </button>
                  </div>
                  {item.hasProgress ? (
                    <span className="ui-toast-progress" aria-hidden="true" />
                  ) : null}
                </li>
              ))}
            </ol>
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export interface UiAvatarProps extends ComponentPropsWithoutRef<"span"> {
  name: string;
  fallback?: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  color?: CategoryColor;
}

export function UiAvatar({
  name,
  fallback,
  src,
  size = "md",
  color,
  className,
  ...props
}: UiAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const showImage = Boolean(src) && failedSrc !== src;
  const initials =
    fallback?.trim() || Array.from(name.trim()).slice(0, 2).join("") || "?";

  return (
    <span
      {...props}
      className={classes("ui-avatar", className)}
      data-size={size}
      data-ui-color={color}
      data-dense={Array.from(initials).length > 2 ? "true" : undefined}
      role={showImage ? undefined : "img"}
      aria-label={showImage ? undefined : name}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          className="ui-avatar-image"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        initials
      )}
    </span>
  );
}

export interface UiSeparatorProps extends ComponentPropsWithoutRef<"div"> {
  label?: string;
}

export function UiSeparator({ label, className, ...props }: UiSeparatorProps) {
  return (
    <div
      {...props}
      className={classes("ui-divider", className)}
      role={label ? undefined : "separator"}
    >
      {label ? <span>{label}</span> : null}
    </div>
  );
}

export interface UiCopyButtonProps {
  text: string;
  label?: string;
  onCopied?: () => void;
  onError?: (error: unknown) => void;
  className?: string;
}

export function UiCopyButton({
  text,
  label = "复制",
  onCopied,
  onError,
  className,
}: UiCopyButtonProps) {
  const [state, setState] = useState<"idle" | "copying" | "copied" | "error">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const revRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    revRef.current += 1;
    clearTimeout(timerRef.current);
    setState("idle");
  }, [text]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(timerRef.current);
    };
  }, []);

  async function copy() {
    if (state === "copying") return;
    const rev = ++revRef.current;
    clearTimeout(timerRef.current);
    setState("copying");
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else if (typeof document !== "undefined" && typeof document.execCommand === "function") {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (!ok) throw new Error("Fallback copy command failed");
      } else {
        throw new Error("Clipboard unavailable");
      }
      if (!mountedRef.current || rev !== revRef.current) return;
      setState("copied");
      onCopied?.();
      timerRef.current = setTimeout(() => {
        if (mountedRef.current && rev === revRef.current) setState("idle");
      }, 2000);
    } catch (error) {
      if (mountedRef.current && rev === revRef.current) {
        setState("error");
        onError?.(error);
      }
    }
  }

  return (
    <span className={classes("ui-copy", className)} data-state={state}>
      <UiButton loading={state === "copying"} onClick={copy}>
        {state !== "copying" ? (
          <svg
            className="ui-copy-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {state === "copied" ? (
              <polyline points="20 6 9 17 4 12" />
            ) : state === "error" ? (
              <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
            ) : (
              <>
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </>
            )}
          </svg>
        ) : null}
        {state === "copied" ? "已复制" : state === "error" ? "重试复制" : label}
      </UiButton>
      <span className="ui-sr-only" role="status">
        {state === "copied"
          ? "复制成功"
          : state === "error"
            ? "复制失败，请重试或手动复制"
            : ""}
      </span>
    </span>
  );
}

export type UiSkeletonVariant = "lines" | "block" | "card" | "table" | "page";

export interface UiSkeletonProps extends ComponentPropsWithoutRef<"div"> {
  variant?: UiSkeletonVariant;
  lines?: number;
  avatar?: boolean;
  cards?: number;
  panels?: number;
  rows?: number;
  columns?: number;
  width?: string | number;
  height?: string | number;
  label?: string;
  loading?: boolean;
  delayMs?: number;
  minDurationMs?: number;
}

export function UiSkeleton({
  variant = "lines",
  lines = 3,
  avatar = false,
  cards = 4,
  panels = 2,
  rows = 5,
  columns = 4,
  width,
  height,
  label = "正在加载…",
  loading = true,
  delayMs = 0,
  minDurationMs = 320,
  children,
  className,
  style,
  ...props
}: UiSkeletonProps) {
  const [visible, setVisible] = useState(delayMs <= 0 ? loading : false);
  const ctrlRef = useRef<DelayedLoadingController | null>(null);

  useEffect(() => {
    if (delayMs <= 0) {
      ctrlRef.current?.destroy();
      ctrlRef.current = null;
      setVisible(loading);
      return;
    }
    const ctrl = createDelayedLoading({
      delayMs,
      minDurationMs,
      onChange: setVisible,
    });
    ctrlRef.current = ctrl;
    ctrl.setLoading(loading);
    return () => {
      ctrl.destroy();
      ctrlRef.current = null;
    };
  }, [delayMs, minDurationMs]);

  useEffect(() => {
    if (delayMs <= 0) {
      setVisible(loading);
    } else {
      ctrlRef.current?.setLoading(loading);
    }
  }, [loading, delayMs]);

  if (!visible) {
    if (children === undefined || children === null) return null;
    return <div className="ui-skeleton-content">{children}</div>;
  }

  const count = Math.max(0, Math.floor(lines));

  if (variant === "block") {
    const dimStyle: CSSProperties = {
      ...(width !== undefined ? { width: typeof width === "number" ? `${width}px` : width } : {}),
      ...(height !== undefined ? { height: typeof height === "number" ? `${height}px` : height } : {}),
      ...style,
    };
    return (
      <span
        {...(props as ComponentPropsWithoutRef<"span">)}
        className={classes("ui-skeleton", "ui-skel-block", className)}
        style={dimStyle}
        aria-hidden="true"
      />
    );
  }

  if (variant === "card") {
    return (
      <div
        {...props}
        className={classes("ui-skel-card", className)}
        style={style}
        role="status"
        aria-busy="true"
        aria-label={label}
      >
        <div className="ui-skel-card-head" aria-hidden="true">
          {avatar ? <span className="ui-skeleton ui-skeleton-avatar" /> : null}
          <span className="ui-skeleton ui-skel-title" />
        </div>
        <span className="ui-skeleton ui-skel-kpi" aria-hidden="true" />
        {count > 0 ? (
          <div className="ui-skeleton-lines" aria-hidden="true">
            {Array.from({ length: count }, (_, idx) => (
              <span key={idx} className="ui-skeleton" />
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  if (variant === "table") {
    const rowCount = Math.max(1, Math.floor(rows));
    const colCount = Math.max(1, Math.floor(columns));
    return (
      <div
        {...props}
        className={classes("ui-skel-card", "ui-skel-table", className)}
        style={style}
        role="status"
        aria-busy="true"
        aria-label={label}
      >
        <div className="ui-skel-table-head" aria-hidden="true">
          {Array.from({ length: colCount }, (_, c) => (
            <span key={c} className="ui-skeleton" />
          ))}
        </div>
        {Array.from({ length: rowCount }, (_, r) => (
          <div key={r} className="ui-skel-table-row" aria-hidden="true">
            {Array.from({ length: colCount }, (_, c) => (
              <span key={c} className="ui-skeleton" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (variant === "page") {
    const kpiCount = Math.max(0, Math.floor(cards));
    const panelCount = Math.max(0, Math.floor(panels));
    const panelLines = Math.max(3, count);
    return (
      <div
        {...props}
        className={classes("ui-skel-page", className)}
        style={style}
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label={label}
      >
        <div className="ui-skel-card ui-skel-bar" aria-hidden="true">
          <span className="ui-skeleton ui-skel-title" />
          <span className="ui-skeleton ui-skel-pill" />
        </div>
        {kpiCount > 0 ? (
          <div className="ui-skel-kpis" aria-hidden="true">
            {Array.from({ length: kpiCount }, (_, c) => (
              <div key={c} className="ui-skel-card">
                <span className="ui-skeleton ui-skel-title" />
                <span className="ui-skeleton ui-skel-kpi" />
                <span className="ui-skeleton ui-skel-meta" />
              </div>
            ))}
          </div>
        ) : null}
        {panelCount > 0 ? (
          <div className="ui-skel-panels" aria-hidden="true">
            {Array.from({ length: panelCount }, (_, p) => (
              <div key={p} className="ui-skel-card ui-skel-panel">
                <span className="ui-skeleton ui-skel-title" />
                <div className="ui-skeleton-lines">
                  {Array.from({ length: panelLines }, (_, l) => (
                    <span key={l} className="ui-skeleton" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      {...props}
      className={classes("ui-skeleton-group", className)}
      style={style}
      aria-hidden="true"
    >
      {avatar ? <span className="ui-skeleton ui-skeleton-avatar" /> : null}
      <div className="ui-skeleton-lines">
        {Array.from({ length: count }, (_, idx) => (
          <span key={idx} className="ui-skeleton" />
        ))}
      </div>
    </div>
  );
}

export interface UiProgressProps extends ComponentPropsWithoutRef<"div"> {
  label: string;
  value?: number | null;
  max?: number;
  color?: CategoryColor;
}

export function UiProgress({
  label,
  value = null,
  max = 100,
  color,
  className,
  ...props
}: UiProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : undefined;
  const current =
    limit !== undefined && typeof value === "number" && Number.isFinite(value)
      ? Math.min(limit, Math.max(0, value))
      : undefined;
  const percent =
    current === undefined || limit === undefined
      ? undefined
      : (current / limit) * 100;

  return (
    <div
      {...props}
      className={classes("ui-progress", className)}
      data-ui-color={color}
    >
      <div className="ui-progress-label">
        <span>{label}</span>
        <span>{percent === undefined ? "处理中" : `${Math.round(percent)}%`}</span>
      </div>
      <div
        className="ui-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={limit}
        data-indeterminate={current === undefined || undefined}
      >
        <div
          className="ui-progress-fill"
          style={
            percent === undefined
              ? undefined
              : ({ "--ui-progress-scale": String(percent / 100) } as CSSProperties)
          }
        />
      </div>
    </div>
  );
}

export type AsyncStateStatus =
  | "idle"
  | "pending"
  | "refreshing"
  | "success"
  | "error"
  | "cancelled";

export interface UiAsyncStateProps extends ComponentPropsWithoutRef<"section"> {
  status: AsyncStateStatus;
  label: string;
  message?: string;
  progress?: number;
  retainContent?: boolean;
  cancellable?: boolean;
  cancelLabel?: string;
  retryLabel?: string;
  minHeight?: number | string;
  onRetry?: () => void;
  onCancel?: () => void;
  loading?: ReactNode;
  error?: ReactNode;
}

export function UiAsyncState({
  status,
  label,
  message,
  progress,
  retainContent = false,
  cancellable = false,
  cancelLabel = "取消等待",
  retryLabel = "重试加载",
  minHeight,
  onRetry,
  onCancel,
  loading,
  error,
  children,
  className,
  style,
  ...props
}: UiAsyncStateProps) {
  const defaultMsg =
    status === "pending"
      ? "加载中…"
      : status === "refreshing"
        ? "同步中…"
        : status === "error"
          ? "加载未完成，可重试。"
          : status === "cancelled"
            ? "已取消，可重新开始。"
            : "";

  const showStatusRow =
    status !== "idle" && (status !== "success" || Boolean(message));

  const mergedStyle: CSSProperties | undefined =
    minHeight !== undefined
      ? ({
          ...style,
          "--ui-async-min-h":
            typeof minHeight === "number" ? `${minHeight}px` : minHeight,
        } as CSSProperties)
      : style;

  return (
    <section
      {...props}
      style={mergedStyle}
      data-status={status}
      className={classes("ui-async-state", className)}
      aria-label={label}
      aria-busy={status === "pending" || status === "refreshing"}
    >
      {showStatusRow ? (
        <div className="ui-async-status">
          <p role={status === "error" ? "alert" : "status"}>
            {message || defaultMsg}
          </p>
          {(status === "pending" || status === "refreshing") && cancellable ? (
            <UiButton size="sm" variant="ghost" onClick={() => onCancel?.()}>
              {cancelLabel}
            </UiButton>
          ) : null}
          {status === "error" || status === "cancelled" ? (
            <UiButton size="sm" variant="secondary" onClick={() => onRetry?.()}>
              {retryLabel}
            </UiButton>
          ) : null}
        </div>
      ) : null}
      {status === "pending" || status === "refreshing" ? (
        <UiProgress label={`${label}进度`} value={progress} />
      ) : null}
      <div className="ui-async-stage">
        {retainContent || status === "success" || status === "idle" ? (
          children
        ) : status === "pending" ? (
          loading ?? <UiSkeleton lines={3} />
        ) : null}
        {status === "error" ? error : null}
      </div>
    </section>
  );
}
